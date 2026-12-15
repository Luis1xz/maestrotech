import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client'

/**
 * Respuestas del cuaderno de trabajo y apuntes de cada paso.
 * Se guardan en la cuenta (tabla lesson_notebooks, una fila por estudiante y paso) y, como respaldo,
 * en el navegador: si no hay conexión, lo escrito no se pierde y se sube al volver.
 */

export type NotebookAnswers = Record<string, string>

interface LocalCopy {
  answers: NotebookAnswers
  updated_at: string
  pending: boolean
}

const MAX_ANSWER = 6000

/** Los apuntes libres de cada paso van en su propia fila para no pisar el cuaderno. */
export const APUNTES = '#apuntes'

const localKey = (userId: string, lessonId: string) => `ld_cuaderno_${userId}_${lessonId}`

function readLocal(userId: string, lessonId: string): LocalCopy | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(localKey(userId, lessonId))
    return raw ? (JSON.parse(raw) as LocalCopy) : null
  } catch {
    return null
  }
}

function writeLocal(userId: string, lessonId: string, copy: LocalCopy) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(localKey(userId, lessonId), JSON.stringify(copy))
  } catch {
    // almacenamiento del navegador lleno o bloqueado: la cuenta sigue siendo la copia principal
  }
}

function clean(answers: NotebookAnswers): NotebookAnswers {
  const out: NotebookAnswers = {}
  for (const [k, v] of Object.entries(answers)) {
    if (typeof v !== 'string') continue
    const t = v.slice(0, MAX_ANSWER)
    if (t.trim()) out[k.slice(0, 60)] = t
  }
  return out
}

/** Carga las respuestas: la copia más reciente entre la cuenta y el navegador. */
export async function loadNotebook(
  userId: string,
  lessonId: string
): Promise<{ answers: NotebookAnswers; updatedAt: string | null; pending: boolean }> {
  const local = readLocal(userId, lessonId)
  // Apuntes antiguos que solo vivían en este navegador
  let legacyNote = ''
  const legacyKey = lessonId.endsWith(APUNTES) ? `maestro_note_${lessonId.slice(0, -APUNTES.length)}` : ''
  if (legacyKey && typeof window !== 'undefined') {
    try {
      legacyNote = window.localStorage.getItem(legacyKey) || ''
    } catch {
      legacyNote = ''
    }
  }

  let remote: { answers: NotebookAnswers; updated_at: string } | null = null
  if (isSupabaseConfigured()) {
    try {
      const { data } = await getSupabase()
        .from('lesson_notebooks')
        .select('answers, updated_at')
        .eq('user_id', userId)
        .eq('lesson_id', lessonId)
        .maybeSingle()
      if (data) remote = { answers: (data.answers || {}) as NotebookAnswers, updated_at: data.updated_at }
    } catch {
      remote = null
    }
  }

  let chosen: { answers: NotebookAnswers; updatedAt: string | null; pending: boolean }
  if (local?.pending && (!remote || local.updated_at > remote.updated_at)) {
    chosen = { answers: local.answers, updatedAt: local.updated_at, pending: true }
  } else if (remote) {
    chosen = { answers: remote.answers, updatedAt: remote.updated_at, pending: false }
  } else if (local) {
    chosen = { answers: local.answers, updatedAt: local.updated_at, pending: local.pending }
  } else {
    chosen = { answers: {}, updatedAt: null, pending: false }
  }
  if (legacyNote && !chosen.answers.apuntes) {
    chosen = { ...chosen, answers: { ...chosen.answers, apuntes: legacyNote }, pending: true }
  }
  return chosen
}

/** Guarda en la cuenta. Devuelve la hora del guardado, o null si quedó pendiente (sin conexión). */
export async function saveNotebook(
  userId: string,
  lessonId: string,
  answers: NotebookAnswers
): Promise<string | null> {
  const payload = clean(answers)
  const now = new Date().toISOString()
  writeLocal(userId, lessonId, { answers: payload, updated_at: now, pending: true })
  if (!isSupabaseConfigured()) return null
  try {
    const { data, error } = await getSupabase()
      .from('lesson_notebooks')
      .upsert({ user_id: userId, lesson_id: lessonId, answers: payload }, { onConflict: 'user_id,lesson_id' })
      .select('updated_at')
      .single()
    if (error) return null
    const saved = (data?.updated_at as string) || now
    writeLocal(userId, lessonId, { answers: payload, updated_at: saved, pending: false })
    if (lessonId.endsWith(APUNTES) && typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(`maestro_note_${lessonId.slice(0, -APUNTES.length)}`)
      } catch {
        // nada
      }
    }
    return saved
  } catch {
    return null
  }
}
