'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { loadNotebook, saveNotebook, type NotebookAnswers } from '@/services/notebooks'

export type SaveStatus = 'loading' | 'idle' | 'saving' | 'saved' | 'offline'

/**
 * Respuestas de un cuaderno con guardado automático en la cuenta:
 * se guarda un segundo después de dejar de escribir, al salir del campo y al recuperar la conexión.
 */
export function useNotebook(userId: string | null | undefined, lessonId: string | null | undefined) {
  const [answers, setAnswers] = useState<NotebookAnswers>({})
  const [status, setStatus] = useState<SaveStatus>('loading')
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const latest = useRef<NotebookAnswers>({})
  const dirty = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const key = userId && lessonId ? `${userId}|${lessonId}` : ''

  const flush = useCallback(async () => {
    if (!userId || !lessonId || !dirty.current) return
    if (timer.current) clearTimeout(timer.current)
    dirty.current = false
    setStatus('saving')
    const at = await saveNotebook(userId, lessonId, latest.current)
    if (at) {
      setSavedAt(at)
      setStatus(dirty.current ? 'saving' : 'saved')
    } else {
      dirty.current = true
      setStatus('offline')
    }
  }, [userId, lessonId])

  useEffect(() => {
    let alive = true
    latest.current = {}
    dirty.current = false
    setAnswers({})
    setSavedAt(null)
    if (!userId || !lessonId) {
      setStatus('idle')
      return
    }
    setStatus('loading')
    loadNotebook(userId, lessonId).then((res) => {
      if (!alive) return
      latest.current = res.answers
      setAnswers(res.answers)
      setSavedAt(res.pending ? null : res.updatedAt)
      if (res.pending) {
        dirty.current = true
        void flush()
      } else {
        setStatus(res.updatedAt ? 'saved' : 'idle')
      }
    })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  // Al salir del paso o cerrar la pestaña, se guarda lo pendiente
  useEffect(() => {
    const onOnline = () => void flush()
    const onHide = () => {
      if (document.visibilityState === 'hidden') void flush()
    }
    window.addEventListener('online', onOnline)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('online', onOnline)
      document.removeEventListener('visibilitychange', onHide)
      void flush()
    }
  }, [flush])

  const setAnswer = useCallback(
    (id: string, value: string) => {
      latest.current = { ...latest.current, [id]: value }
      setAnswers(latest.current)
      dirty.current = true
      setStatus('saving')
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => void flush(), 1000)
    },
    [flush]
  )

  return { answers, setAnswer, status, savedAt, flush }
}
