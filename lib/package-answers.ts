import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client'

/** Lo que el contenido interactivo guarda en el navegador y debe viajar con la cuenta. */
export interface AnswerStore {
  pkg: string
  storageKeys: string[]
}

/* El contenido guarda su avance en este navegador; aquí se copia a la cuenta y se restaura al entrar. */
const nbId = (pkg: string, key: string) => `${pkg}:${key}`

export async function restoreAnswers(userId: string, c: AnswerStore) {
  if (!isSupabaseConfigured()) return
  try {
    const { data } = await getSupabase()
      .from('lesson_notebooks')
      .select('lesson_id, answers, updated_at')
      .eq('user_id', userId)
      .like('lesson_id', `${c.pkg}:%`)
    for (const row of data || []) {
      const key = String(row.lesson_id).slice(c.pkg.length + 1)
      if (!c.storageKeys.includes(key)) continue
      const remote = (row.answers as { data?: string })?.data
      if (typeof remote !== 'string') continue
      const syncedAt = localStorage.getItem(`${key}:sync`) || ''
      const local = localStorage.getItem(key)
      if (local == null || (row.updated_at > syncedAt && local === localStorage.getItem(`${key}:sent`))) {
        localStorage.setItem(key, remote)
        localStorage.setItem(`${key}:sent`, remote)
        localStorage.setItem(`${key}:sync`, row.updated_at)
      }
    }
  } catch {
    // sin conexión: se usa lo que hay en este navegador
  }
}

export async function pushAnswers(userId: string, c: AnswerStore) {
  if (!isSupabaseConfigured()) return
  for (const key of c.storageKeys) {
    const value = localStorage.getItem(key)
    if (value == null || value === localStorage.getItem(`${key}:sent`) || value.length > 150000) continue
    if (value === '' && localStorage.getItem(`${key}:sent`) == null) continue
    try {
      const { data, error } = await getSupabase()
        .from('lesson_notebooks')
        .upsert({ user_id: userId, lesson_id: nbId(c.pkg, key), answers: { data: value } }, { onConflict: 'user_id,lesson_id' })
        .select('updated_at')
        .single()
      if (!error) {
        localStorage.setItem(`${key}:sent`, value)
        localStorage.setItem(`${key}:sync`, (data?.updated_at as string) || new Date().toISOString())
      }
    } catch {
      // se reintenta en el siguiente ciclo
    }
  }
}

