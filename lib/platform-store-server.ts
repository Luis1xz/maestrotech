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
/** Marca de versión de la fila (columna updated_at) sobre la que se hicieron los cambios en memoria. */
let memoryVersion: string | null = null
/** Cambios aplicados en memoria que aún no se confirman en Supabase (se reaplican si otra instancia escribió antes). */
type Mutator = (state: PlatformStateData) => void
let unsynced: Mutator[] = []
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
      if (fs.existsSync(/* turbopackIgnore: true */ file)) return JSON.parse(fs.readFileSync(/* turbopackIgnore: true */ file, 'utf8')) as PlatformStateData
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
      const { data, error } = await sb.from('platform_state').select('data, updated_at').eq('id', STATE_ROW_ID).maybeSingle()
      if (error) {
        // Tabla inexistente (migración sin aplicar): seguir con el respaldo local sin reintentar en cada petición.
        if (/relation|does not exist|schema cache/i.test(error.message)) remoteAvailable = false
      } else if (data?.data) {
        memoryCache = data.data as PlatformStateData
        // Cambios locales que no alcanzaron a guardarse (p. ej., red caída): se reaplican sobre lo leído.
        for (const m of unsynced) {
          try {
            m(memoryCache)
          } catch {
            // ignorar
          }
        }
        memoryVersion = (data as { updated_at?: string }).updated_at || null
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

/**
 * Escritura con control de versión: solo se guarda si nadie escribió desde la versión leída.
 * Si otra instancia escribió antes, se relee la versión más reciente, se reaplican los cambios
 * pendientes y se reintenta. Así dos escrituras simultáneas no se pisan.
 */
async function persist(sb: SupabaseClient): Promise<void> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const batch = unsynced.length
    const snapshot = memoryCache
    const now = new Date().toISOString()
    try {
      let query = sb.from('platform_state').update({ data: snapshot, updated_at: now }).eq('id', STATE_ROW_ID)
      if (memoryVersion) query = query.eq('updated_at', memoryVersion)
      const { data, error } = await query.select('updated_at')
      if (error) {
        if (/relation|does not exist|schema cache/i.test(error.message)) remoteAvailable = false
        return
      }
      if (data && data.length > 0) {
        memoryVersion = (data[0] as { updated_at: string }).updated_at
        unsynced = unsynced.slice(batch)
        return
      }
      // Conflicto: otra instancia guardó primero. Releer y reaplicar los cambios pendientes.
      const { data: latest } = await sb.from('platform_state').select('data, updated_at').eq('id', STATE_ROW_ID).maybeSingle()
      if (!latest?.data) {
        memoryVersion = null
        continue
      }
      const base = latest.data as PlatformStateData
      for (const m of unsynced) {
        try {
          m(base)
        } catch {
          // un cambio que ya no aplica se descarta
        }
      }
      memoryCache = base
      memoryVersion = (latest as { updated_at?: string }).updated_at || null
      writeTmp(base)
    } catch {
      return // red caída: se reintenta en la próxima escritura
    }
  }
}

function schedule() {
  const sb = remoteAvailable ? adminClient() : null
  if (!sb) {
    unsynced = []
    return
  }
  const previous = pendingWrite
  pendingWrite = (async () => {
    if (previous) await previous
    if (unsynced.length) await persist(sb)
  })()
}

/** Reemplaza el estado completo (uso excepcional; preferir mutateStore). */
export function writeStore(state: PlatformStateData): void {
  memoryCache = state
  lastHydrated = Date.now()
  writeTmp(state)
  const snapshot = structuredClone(state)
  unsynced.push((s) => {
    Object.assign(s, structuredClone(snapshot))
  })
  schedule()
}

export function mutateStore(mutator: (state: PlatformStateData) => void): PlatformStateData {
  const state = readStore()
  mutator(state)
  memoryCache = state
  lastHydrated = Date.now()
  writeTmp(state)
  unsynced.push(mutator)
  schedule()
  return state
}
