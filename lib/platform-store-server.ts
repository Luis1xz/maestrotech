import fs from 'fs'
import path from 'path'
import os from 'os'
import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { INITIAL_PLATFORM_STATE, PlatformStateData } from '@/lib/platform-store'

/**
 * Almacén del estado de la plataforma.
 *
 * Orden de lectura:
 *   1. Tabla public.platform_state de Supabase (persistente; requiere la migración 20261210_platform_state.sql
 *      y SUPABASE_SERVICE_ROLE_KEY en el servidor).
 *   2. Copia en /tmp de esta instancia (se pierde cuando Vercel recicla la instancia).
 *   3. data/platform-store.json versionado en el repositorio (contenido real del curso).
 *   4. INITIAL_PLATFORM_STATE.
 *
 * Las funciones síncronas (readStore, writeStore, mutateStore) se mantienen para no cambiar a quienes las usan.
 * Cada ruta llama `await hydrateStore()` al empezar y `await flushStore()` antes de responder.
 */

const DATA_FILE_PATH = path.join(process.cwd(), 'data', 'platform-store.json')
const TMP_FILE_PATH = path.join(os.tmpdir(), 'legadodocente-platform-store.json')
const STATE_ROW_ID = 'main'
const HYDRATE_TTL_MS = 3000

let memoryCache: PlatformStateData | null = null
let lastHydrated = 0
let pendingWrite: Promise<void> | null = null
let remoteAvailable = true

function adminClient(): SupabaseClient | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL)?.trim()?.replace(/\/+$/, '')
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SERVICE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SERVICE_ROLE_KEY
  )
    ?.trim()
    ?.replace(/^['"]|['"]$/g, '')
  if (!url || !key) return null
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
}

function readLocal(): PlatformStateData {
  for (const file of [TMP_FILE_PATH, DATA_FILE_PATH]) {
    try {
      if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8')) as PlatformStateData
    } catch {
      // probar la siguiente fuente
    }
  }
  return structuredClone(INITIAL_PLATFORM_STATE)
}

function writeTmp(state: PlatformStateData) {
  try {
    fs.writeFileSync(TMP_FILE_PATH, JSON.stringify(state), 'utf8')
  } catch {
    // sin /tmp disponible
  }
}

/** Carga el estado más reciente desde Supabase (si está configurado) a la memoria de esta instancia. */
export async function hydrateStore(force = false): Promise<PlatformStateData> {
  if (pendingWrite) await pendingWrite
  if (!force && memoryCache && Date.now() - lastHydrated < HYDRATE_TTL_MS) return memoryCache
  const sb = remoteAvailable ? adminClient() : null
  if (sb) {
    try {
      const { data, error } = await sb.from('platform_state').select('data').eq('id', STATE_ROW_ID).maybeSingle()
      if (error) {
        // Tabla inexistente (migración sin aplicar): seguir con el respaldo local sin reintentar en cada petición.
        if (/relation|does not exist|schema cache/i.test(error.message)) remoteAvailable = false
      } else if (data?.data) {
        memoryCache = data.data as PlatformStateData
        lastHydrated = Date.now()
        writeTmp(memoryCache)
        return memoryCache
      } else {
        // Primera vez: sembrar la tabla con el estado local (data/platform-store.json).
        const seed = memoryCache || readLocal()
        await sb.from('platform_state').upsert({ id: STATE_ROW_ID, data: seed, updated_at: new Date().toISOString() })
        memoryCache = seed
        lastHydrated = Date.now()
        return seed
      }
    } catch {
      // red caída: usar respaldo local
    }
  }
  if (!memoryCache) memoryCache = readLocal()
  lastHydrated = Date.now()
  return memoryCache
}

/** Espera a que termine la última escritura en Supabase. */
export async function flushStore(): Promise<void> {
  if (pendingWrite) await pendingWrite
}

export function readStore(): PlatformStateData {
  if (!memoryCache) memoryCache = readLocal()
  return memoryCache
}

export function writeStore(state: PlatformStateData): void {
  memoryCache = state
  lastHydrated = Date.now()
  writeTmp(state)
  const sb = remoteAvailable ? adminClient() : null
  if (!sb) return
  const previous = pendingWrite
  pendingWrite = (async () => {
    if (previous) await previous
    try {
      const { error } = await sb
        .from('platform_state')
        .upsert({ id: STATE_ROW_ID, data: state, updated_at: new Date().toISOString() })
      if (error && /relation|does not exist|schema cache/i.test(error.message)) remoteAvailable = false
    } catch {
      // se reintenta en la próxima escritura
    }
  })()
}

export function mutateStore(mutator: (state: PlatformStateData) => void): PlatformStateData {
  const state = readStore()
  mutator(state)
  writeStore(state)
  return state
}
