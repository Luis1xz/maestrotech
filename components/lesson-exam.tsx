'use client'

import { useEffect, useMemo, useState } from 'react'
import { fetchPlatformState, authHeaders } from '@/lib/platform-state-client'

/**
 * Simulacro interactivo dentro de una lección (Paso 1 «Simulacro de entrada» y Paso 5 «Simulacro de salida»).
 * Toma las preguntas del banco (exam_questions) cuyo campo `exam` coincide, p. ej. «M0 · Simulacro de entrada».
 * Un intento por dispositivo; el resultado queda guardado en localStorage.
 * Las respuestas correctas no llegan al navegador hasta que el estudiante entrega (/api/exams/answers).
 */

interface Q {
  id: string
  number?: number
  text: string
  options: string[]
  correct?: number
  explanation?: string
  competency?: string
  exam?: string
}

type AnswerKey = Record<string, { correct: number; explanation?: string }>

interface Saved {
  phase: 'intro' | 'run' | 'done'
  ans: Record<number, number>
  cur: number
  start?: number
  end?: number
  timeout?: boolean
  entry?: number | null
  key?: AnswerKey
}

const L = 'ABCD'

/** Devuelve el nombre del examen si la lección es un simulacro de módulo, o null. */
export function examNameFor(lessonTitle?: string | null, moduleTitle?: string | null): string | null {
  if (!lessonTitle || !moduleTitle) return null
  const kind = /simulacro de entrada/i.test(lessonTitle) ? 'entrada' : /simulacro de salida/i.test(lessonTitle) ? 'salida' : null
  const mod = moduleTitle.match(/m[oó]dulo\s+(\d+)/i)
  if (!kind || !mod) return null
  return `M${mod[1]} · Simulacro de ${kind}`
}

export default function LessonExam({
  examName,
  userKey,
  onFinished,
}: {
  examName: string
  userKey?: string | null
  onFinished?: () => void
}) {
  const [questions, setQuestions] = useState<Q[] | null>(null)
  const storageKey = `ld_exam_${userKey || 'anon'}_${examName}`
  const kind = /salida/.test(examName) ? 'salida' : 'entrada'
  const minutes = kind === 'entrada' ? 25 : 40
  const [st, setSt] = useState<Saved>({ phase: 'intro', ans: {}, cur: 0 })
  const [warn, setWarn] = useState(false)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    let alive = true
    fetchPlatformState()
      .then((s: any) => {
        if (!alive) return
        const qs = ((s?.exam_questions || []) as Q[])
          .filter((q) => q.exam === examName)
          .sort((a, b) => (a.number || 0) - (b.number || 0))
        setQuestions(qs)
      })
      .catch(() => alive && setQuestions([]))
    try {
      const raw = localStorage.getItem(storageKey)
      setSt(raw ? JSON.parse(raw) : { phase: 'intro', ans: {}, cur: 0 })
    } catch {
      setSt({ phase: 'intro', ans: {}, cur: 0 })
    }
    return () => {
      alive = false
    }
  }, [examName, storageKey])

  const save = (next: Saved) => {
    setSt(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      /* sin almacenamiento */
    }
  }

  const left = st.phase === 'run' && st.start ? Math.max(0, minutes * 60 - Math.floor((now - st.start) / 1000)) : minutes * 60

  useEffect(() => {
    if (st.phase !== 'run') return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [st.phase])

  useEffect(() => {
    if (st.phase === 'run' && left <= 0) finish(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, st.phase])

  const [keyError, setKeyError] = useState<string | null>(null)
  const fetchKey = async (): Promise<AnswerKey | null> => {
    try {
      const res = await fetch('/api/exams/answers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify({ exam: examName }),
      })
      const json = await res.json().catch(() => ({}))
      if (res.ok && json.key) return json.key as AnswerKey
      setKeyError(json.error || 'No se pudieron cargar las respuestas.')
    } catch {
      setKeyError('Sin conexión: las respuestas se mostrarán cuando vuelva a abrir este paso.')
    }
    return null
  }

  const finish = async (timeout = false, force = false) => {
    if (!questions) return
    const missing = questions.length - Object.keys(st.ans).length
    if (!timeout && !force && missing > 0) {
      setWarn(true)
      return
    }
    setWarn(false)
    const key = await fetchKey()
    save({ ...st, phase: 'done', end: Date.now(), timeout, key: key || undefined })
    onFinished?.()
  }

  // Si el intento ya terminó pero aún no tiene la clave (p. ej., sin conexión al entregar), se pide de nuevo.
  useEffect(() => {
    if (st.phase === 'done' && !st.key && questions?.length) {
      fetchKey().then((key) => key && save({ ...st, key }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st.phase, !!st.key, questions?.length])

  // Preguntas con su respuesta correcta (solo después de entregar)
  const graded = useMemo(
    () => (questions || []).map((q) => ({ ...q, correct: st.key?.[q.id]?.correct ?? -1, explanation: st.key?.[q.id]?.explanation })),
    [questions, st.key]
  )

  const result = useMemo(() => {
    if (!questions || !st.key) return null
    const ok = graded.filter((q, i) => st.ans[i] === q.correct).length
    const comp: Record<string, [number, number]> = {}
    graded.forEach((q, i) => {
      const k = q.competency || 'General'
      comp[k] = comp[k] || [0, 0]
      comp[k][1]++
      if (st.ans[i] === q.correct) comp[k][0]++
    })
    return { ok, pct: Math.round((ok / Math.max(1, questions.length)) * 100), comp }
  }, [questions, graded, st.key, st.ans])

  if (!questions) {
    return <div className="bg-white rounded-2xl p-8 text-center text-sm text-[#64748B] border border-[#E2E8F0]">Cargando simulacro…</div>
  }
  if (questions.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center text-sm text-[#64748B] border border-[#E2E8F0]">
        Este simulacro aún no tiene preguntas cargadas.
      </div>
    )
  }

  const card = 'bg-white rounded-2xl border border-[#E2E8F0] border-t-4 border-t-[#C99E32] p-5 sm:p-7 shadow-xs'
  const btn = 'px-5 py-3 rounded-xl font-bold text-sm cursor-pointer transition-colors'

  if (st.phase === 'intro') {
    return (
      <div className={card}>
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9C7316]">{examName}</p>
        <h3 className="font-display font-extrabold text-2xl text-[#002299] mt-1 mb-3">
          Simulacro de {kind}
        </h3>
        <p className="text-sm text-[#1E293B] mb-2">
          {questions.length} preguntas de selección múltiple con única respuesta · {minutes} minutos · un intento.
        </p>
        <p className="text-sm text-[#475569] mb-4">
          {kind === 'entrada'
            ? 'Es su punto de partida: no suma a la nota. Responda con lo que sabe hoy, sin consultar, para que el diagnóstico muestre dónde están sus brechas.'
            : 'Diez preguntas miden lo mismo que el simulacro de entrada, con casos distintos; las demás le piden aplicar lo aprendido. Al final verá su ganancia de aprendizaje.'}
        </p>
        <ul className="text-sm text-[#475569] list-disc pl-5 mb-5 space-y-1">
          <li>Puede moverse entre preguntas y cambiar sus respuestas antes de entregar.</li>
          <li>Si se acaba el tiempo, se entrega con lo que haya respondido.</li>
          <li>Al entregar verá su puntaje, sus resultados por competencia y la explicación de cada pregunta.</li>
        </ul>
        <button
          className={`${btn} bg-[#0038DF] hover:bg-[#002299] text-white`}
          onClick={() => save({ phase: 'run', ans: {}, cur: 0, start: Date.now() })}
        >
          Comenzar simulacro
        </button>
      </div>
    )
  }

  if (st.phase === 'run') {
    const q = questions[st.cur]
    const answered = Object.keys(st.ans).length
    return (
      <div className={card}>
        <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
          <span>
            Pregunta {st.cur + 1} de {questions.length} · {answered} respondidas
          </span>
          <span className="px-3 py-1 rounded-full bg-[#002299] text-white font-extrabold tabular-nums">
            ⏱ {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
          </span>
        </div>
        <div className="h-2 bg-[#E2E8F0] rounded-full overflow-hidden my-4">
          <div className="h-full bg-[#C99E32] transition-all" style={{ width: `${(answered / questions.length) * 100}%` }} />
        </div>
        {q.competency && <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9C7316]">{q.competency}</p>}
        <p className="text-base text-[#1E293B] my-3 leading-relaxed">{q.text}</p>
        <div className="space-y-2">
          {q.options.map((o, i) => {
            const sel = st.ans[st.cur] === i
            return (
              <button
                key={i}
                onClick={() => {
                  setWarn(false)
                  save({ ...st, ans: { ...st.ans, [st.cur]: i } })
                }}
                className={`w-full text-left flex gap-3 items-start p-3.5 rounded-xl border-2 text-sm cursor-pointer transition-colors ${
                  sel ? 'border-[#0038DF] bg-[#EEF2FF]' : 'border-[#E2E8F0] hover:border-[#B9C7F5] bg-white'
                }`}
              >
                <span
                  className={`w-7 h-7 shrink-0 rounded-full grid place-items-center font-extrabold text-xs ${
                    sel ? 'bg-[#0038DF] text-white' : 'bg-[#F1F5F9] text-[#002299]'
                  }`}
                >
                  {L[i]}
                </span>
                <span className="pt-1">{o}</span>
              </button>
            )
          })}
        </div>
        <div className="flex flex-wrap justify-between gap-2 mt-5">
          <button
            disabled={st.cur === 0}
            onClick={() => save({ ...st, cur: st.cur - 1 })}
            className={`${btn} bg-[#E8EEFF] text-[#0038DF] disabled:opacity-40`}
          >
            ← Anterior
          </button>
          {st.cur < questions.length - 1 ? (
            <button onClick={() => save({ ...st, cur: st.cur + 1 })} className={`${btn} bg-[#0038DF] hover:bg-[#002299] text-white`}>
              Siguiente →
            </button>
          ) : (
            <button onClick={() => finish()} className={`${btn} bg-[#C99E32] hover:bg-[#9C7316] text-white`}>
              Entregar simulacro
            </button>
          )}
        </div>
        {warn && (
          <div className="mt-4 p-3 rounded-xl bg-[#FFFBEB] border-l-4 border-[#C99E32] text-sm">
            Tiene {questions.length - answered} pregunta(s) sin responder.
            <div className="flex gap-2 mt-2">
              <button onClick={() => finish(false, true)} className={`${btn} bg-[#C99E32] text-white`}>
                Entregar de todos modos
              </button>
              <button onClick={() => setWarn(false)} className={`${btn} bg-white border border-[#E2E8F0]`}>
                Seguir respondiendo
              </button>
            </div>
          </div>
        )}
        <div className="flex flex-wrap gap-1.5 mt-5">
          {questions.map((_, i) => (
            <button
              key={i}
              onClick={() => save({ ...st, cur: i })}
              className={`w-8 h-8 rounded-lg text-xs font-extrabold cursor-pointer ${
                st.ans[i] != null ? 'bg-[#E8EEFF] text-[#0038DF]' : 'bg-[#F1F5F9] text-[#64748B]'
              } ${i === st.cur ? 'ring-2 ring-[#C99E32]' : ''}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    )
  }

  // Resultados
  if (!result) {
    return (
      <div className={card}>
        <p className="text-sm text-[#1E293B]">Su intento quedó entregado.</p>
        <p className="text-sm text-[#64748B] mt-1">{keyError || 'Calculando su resultado…'}</p>
      </div>
    )
  }
  const r = result
  const mins = st.start && st.end ? Math.max(1, Math.round((st.end - st.start) / 60000)) : 0
  const gain = (e: number) => (e >= 100 ? null : (r.pct - e) / (100 - e))
  return (
    <div className="space-y-4">
      <div className={card}>
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9C7316]">Resultado · {examName}</p>
        <p className="font-display font-extrabold text-5xl text-[#0038DF] mt-2">
          {r.ok} / {questions.length}
        </p>
        <p className="text-sm font-bold text-[#1E293B] mt-1">
          {r.pct} % de aciertos · {mins} min{st.timeout ? ' · entregado al terminar el tiempo' : ''}
        </p>
        <p className="text-xs text-[#64748B] mt-2">
          {kind === 'entrada'
            ? 'Úselo como una brújula, no como un veredicto: señala brechas, pero no predice su puntaje en el concurso.'
            : 'Compare este resultado con su simulacro de entrada.'}
        </p>
        <h4 className="font-extrabold text-[#002299] mt-5 mb-2">Por competencia</h4>
        {Object.entries(r.comp).map(([k, [a, b]]) => (
          <div key={k} className="flex items-center gap-3 my-2 text-sm">
            <span className="w-40 sm:w-64 font-semibold text-[#1E293B] text-xs sm:text-sm">{k}</span>
            <span className="flex-1 h-5 bg-[#F1F5F9] rounded-full overflow-hidden">
              <span
                className="block h-full rounded-full"
                style={{ width: `${(a / b) * 100}%`, background: a / b >= 0.6 ? '#0038DF' : '#C99E32' }}
              />
            </span>
            <span className="w-10 text-right font-extrabold">
              {a}/{b}
            </span>
          </div>
        ))}
        <p className="text-xs text-[#64748B] mt-3">Anote su porcentaje y sus dos competencias más débiles: los usará en el taller y en su plan.</p>
      </div>

      {kind === 'salida' && (
        <div className={card}>
          <h4 className="font-extrabold text-[#002299] mb-1">Su ganancia de aprendizaje</h4>
          <p className="text-sm text-[#475569] mb-3">g = (salida − entrada) / (100 − entrada)</p>
          <label className="text-sm flex flex-wrap items-center gap-2">
            Su porcentaje en el simulacro de entrada:
            <input
              type="number"
              min={0}
              max={100}
              value={st.entry ?? ''}
              onChange={(e) => {
                const v = e.target.value === '' ? null : Math.max(0, Math.min(100, Number(e.target.value)))
                save({ ...st, entry: v })
              }}
              className="w-24 px-3 py-2 rounded-lg border-2 border-[#E2E8F0] text-base"
            />
          </label>
          {st.entry != null && gain(st.entry) != null && (
            <p className="font-display font-extrabold text-3xl text-[#0038DF] mt-3">
              g = {gain(st.entry)!.toFixed(2).replace('.', ',')}
            </p>
          )}
        </div>
      )}

      <h4 className="font-extrabold text-[#002299] pt-2">Revisión pregunta por pregunta</h4>
      {graded.map((q, i) => {
        const s = st.ans[i]
        const good = s === q.correct
        return (
          <div key={q.id} className={`bg-white rounded-2xl border border-[#E2E8F0] border-t-4 p-5 ${good ? 'border-t-[#16A34A]' : 'border-t-[#DC2626]'}`}>
            <div className="flex justify-between gap-2 text-[11px] font-extrabold uppercase tracking-wider">
              <span className="text-[#9C7316]">
                Pregunta {i + 1}
                {q.competency ? ` · ${q.competency}` : ''}
              </span>
              <span className={good ? 'text-[#166534]' : 'text-[#991B1B]'}>
                {good ? 'Correcta' : s == null ? 'Sin responder' : 'Incorrecta'}
              </span>
            </div>
            <p className="text-sm text-[#1E293B] my-3 leading-relaxed">{q.text}</p>
            <div className="space-y-1.5">
              {q.options.map((o, j) => (
                <div
                  key={j}
                  className={`flex gap-3 p-2.5 rounded-lg border-2 text-sm ${
                    j === q.correct ? 'border-[#16A34A] bg-[#F0FDF4]' : j === s ? 'border-[#DC2626] bg-[#FEF2F2]' : 'border-[#F1F5F9]'
                  }`}
                >
                  <b className="text-[#002299]">{L[j]}.</b>
                  <span>{o}</span>
                </div>
              ))}
            </div>
            {q.explanation && (
              <div className="mt-3 p-3 rounded-lg bg-[#FFFBEB] border-l-4 border-[#C99E32] text-sm">
                <b>Respuesta correcta: {L[q.correct as number]}.</b> {q.explanation}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
