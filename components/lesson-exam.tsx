'use client'

import { useEffect, useMemo, useState } from 'react'
import { AlarmClock, Check, ChevronDown, X } from 'lucide-react'
import { fetchPlatformState, authHeaders } from '@/lib/platform-state-client'
import { loadNotebook, saveNotebook } from '@/services/notebooks'

/**
 * Simulacro interactivo dentro de una lección (Paso 1 «Simulacro de entrada» y Paso 5 «Simulacro de salida»).
 * Las preguntas de los módulos del curso de ingreso llegan de /api/exams/answers; las demás, del banco (exam_questions).
 * Un intento por persona: el avance y el resultado quedan en su cuenta y en este navegador.
 * Las respuestas correctas no llegan al navegador hasta que el estudiante entrega.
 */

interface Q {
  id: string
  number?: number
  context?: { t: string; p: string[] }
  text: string
  options: string[]
  competency?: string
  exam?: string
}

type KeyItem = { correct: number; explanation?: string; feedback?: string[]; norm?: string; transfer?: boolean }
type AnswerKey = Record<string, KeyItem>

interface Saved {
  phase: 'intro' | 'run' | 'done'
  ans: Record<number, number>
  cur: number
  start?: number
  end?: number
  timeout?: boolean
  entry?: number | null
  /** Porcentaje de aciertos, para comparar entrada y salida */
  pct?: number
  key?: AnswerKey
}

const L = 'ABCD'

/** Texto con formato básico (negrita, tablas). Cualquier otra etiqueta o atributo se descarta. */
const TAGS = 'b|i|em|strong|br|sub|sup|table|caption|thead|tbody|tr|th|td|p|ul|ol|li|q|small'
const clean = (x: string) =>
  x.replace(new RegExp(`<(?!\\/?(?:${TAGS})\\b)`, 'gi'), '&lt;').replace(new RegExp(`<(\\/?)(${TAGS})\\b[^>]*>`, 'gi'), '<$1$2>')
function Html({ x, className }: { x: string; className?: string }) {
  return <span className={`ld-html ${className || ''}`} dangerouslySetInnerHTML={{ __html: clean(x) }} />
}
const EMPTY: Saved = { phase: 'intro', ans: {}, cur: 0 }

/** Devuelve el nombre del examen si la lección es un simulacro de módulo, o null. */
export function examNameFor(lessonTitle?: string | null, moduleTitle?: string | null): string | null {
  if (!lessonTitle || !moduleTitle) return null
  const kind = /simulacro de entrada/i.test(lessonTitle) ? 'entrada' : /simulacro de salida/i.test(lessonTitle) ? 'salida' : null
  const mod = moduleTitle.match(/m[oó]dulo\s+(\d+)/i)
  if (!kind || !mod) return null
  return `M${mod[1]} · Simulacro de ${kind}`
}

const storeKey = (user: string | null | undefined, exam: string) => `ld_exam_${user || 'anon'}_${exam}`
const rowId = (exam: string) => `examen:${exam}`

function readLocal(key: string): Saved | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as Saved) : null
  } catch {
    return null
  }
}

/** El intento más avanzado entre este navegador y la cuenta. */
async function loadAttempt(user: string | null | undefined, exam: string): Promise<Saved> {
  const local = readLocal(storeKey(user, exam))
  if (!user) return local || EMPTY
  try {
    const { answers } = await loadNotebook(user, rowId(exam))
    const remote = answers.intento ? (JSON.parse(answers.intento) as Saved) : null
    const rank = (s: Saved | null) => (!s ? 0 : s.phase === 'done' ? 3 : s.phase === 'run' ? 2 : 1)
    if (rank(remote) > rank(local)) return remote!
    if (remote && local && rank(remote) === rank(local) && Object.keys(remote.ans).length > Object.keys(local.ans).length) return remote
  } catch {
    // sin conexión: se usa la copia de este navegador
  }
  return local || EMPTY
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
  const [minutes, setMinutes] = useState(/salida/.test(examName) ? 40 : 25)
  const storageKey = storeKey(userKey, examName)
  const kind = /salida/.test(examName) ? 'salida' : 'entrada'
  const [st, setSt] = useState<Saved | null>(null)
  const [warn, setWarn] = useState(false)
  const [now, setNow] = useState(Date.now())
  const [onlyWrong, setOnlyWrong] = useState(false)
  const [keyError, setKeyError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    setSt(null)
    setQuestions(null)
    ;(async () => {
      let qs: Q[] = []
      try {
        const res = await fetch('/api/exams/answers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
          body: JSON.stringify({ exam: examName, want: 'questions' }),
        })
        const j = await res.json().catch(() => ({}))
        if (res.ok && Array.isArray(j.questions)) {
          qs = j.questions
          if (alive && j.minutes) setMinutes(j.minutes)
        }
      } catch {
        // se intenta con el banco
      }
      if (!qs.length) {
        const s = (await fetchPlatformState().catch(() => null)) as { exam_questions?: Q[] } | null
        qs = (s?.exam_questions || []).filter((q) => q.exam === examName).sort((a, b) => (a.number || 0) - (b.number || 0))
      }
      const attempt = await loadAttempt(userKey, examName)
      if (kind === 'salida' && attempt.entry == null) {
        const entry = await loadAttempt(userKey, examName.replace('salida', 'entrada'))
        if (entry.phase === 'done' && typeof entry.pct === 'number') attempt.entry = entry.pct
      }
      if (!alive) return
      setQuestions(qs)
      setSt({ ...attempt })
    })()
    return () => {
      alive = false
    }
  }, [examName, userKey, kind])

  const save = (next: Saved, toAccount = false) => {
    setSt(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      /* sin almacenamiento */
    }
    if (userKey && toAccount) {
      const { key: _key, ...rest } = next
      void _key
      void saveNotebook(userKey, rowId(examName), { intento: JSON.stringify(rest) })
    }
  }

  const left = st?.phase === 'run' && st.start ? Math.max(0, minutes * 60 - Math.floor((now - st.start) / 1000)) : minutes * 60

  useEffect(() => {
    if (st?.phase !== 'run') return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [st?.phase])

  useEffect(() => {
    if (st?.phase === 'run' && questions?.length && left <= 0) finish(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, st?.phase, questions?.length])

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

  const score = (key: AnswerKey, ans: Record<number, number>) =>
    Math.round(((questions || []).filter((q, i) => key[q.id]?.correct === ans[i]).length / Math.max(1, questions?.length || 1)) * 100)

  const finish = async (timeout = false, force = false) => {
    if (!questions || !st) return
    const missing = questions.length - Object.keys(st.ans).length
    if (!timeout && !force && missing > 0) {
      setWarn(true)
      return
    }
    setWarn(false)
    const key = await fetchKey()
    save({ ...st, phase: 'done', end: Date.now(), timeout, key: key || undefined, pct: key ? score(key, st.ans) : undefined }, true)
    onFinished?.()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Si el intento ya terminó pero aún no tiene la clave (otro dispositivo o sin conexión al entregar), se pide de nuevo.
  useEffect(() => {
    if (st?.phase === 'done' && !st.key && questions?.length) {
      fetchKey().then((key) => key && save({ ...st, key, pct: score(key, st.ans) }, st.pct == null))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st?.phase, !!st?.key, questions?.length])

  const graded = useMemo(
    () => (questions || []).map((q) => ({ ...q, ...(st?.key?.[q.id] || { correct: -1 }) }) as Q & KeyItem),
    [questions, st?.key]
  )

  const result = useMemo(() => {
    if (!questions || !st?.key) return null
    const ok = graded.filter((q, i) => st.ans[i] === q.correct).length
    const comp: Record<string, [number, number]> = {}
    graded.forEach((q, i) => {
      const k = q.competency || 'General'
      comp[k] = comp[k] || [0, 0]
      comp[k][1]++
      if (st.ans[i] === q.correct) comp[k][0]++
    })
    return { ok, pct: Math.round((ok / Math.max(1, questions.length)) * 100), comp }
  }, [questions, graded, st?.key, st?.ans])

  const card = 'bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-8'
  const btn = 'px-5 py-3 rounded-xl font-bold text-[15px] cursor-pointer transition-colors'

  if (!questions || !st) return <div className={`${card} text-center text-[#64748B]`}>Cargando el simulacro…</div>
  if (questions.length === 0) return <div className={`${card} text-center text-[#64748B]`}>Este simulacro todavía no tiene preguntas.</div>

  if (st.phase === 'intro') {
    return (
      <div className={card}>
        <h2 className="font-extrabold text-2xl text-[#002299]">{kind === 'entrada' ? 'Descubra desde dónde parte' : 'Compruebe cuánto avanzó'}</h2>
        <p className="mt-3 text-[16px] text-[#334155] leading-relaxed max-w-[68ch]">
          {kind === 'entrada'
            ? 'No suma a la nota. Responda con lo que sabe hoy, sin consultar, para que el resultado muestre qué conviene estudiar primero.'
            : 'Parte de las preguntas miden lo mismo que el simulacro de entrada, con casos distintos. Las demás le piden aplicar lo aprendido. Al final verá su ganancia de aprendizaje.'}
        </p>
        <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
          {[
            [String(questions.length), 'preguntas'],
            [String(minutes), 'minutos'],
            ['1', 'intento'],
          ].map(([v, l]) => (
            <div key={l}>
              <dd className="text-3xl font-extrabold text-[#0038DF]">{v}</dd>
              <dt className="text-sm text-[#64748B]">{l}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-[15px] text-[#475569] max-w-[68ch]">
          Puede moverse entre preguntas y cambiar sus respuestas antes de entregar. Si se acaba el tiempo, se entrega lo que haya respondido.
        </p>
        <button
          className={`${btn} mt-6 bg-[#0038DF] hover:bg-[#002299] text-white`}
          onClick={() => {
            setNow(Date.now())
            save({ phase: 'run', ans: {}, cur: 0, start: Date.now(), entry: st.entry }, true)
          }}
        >
          Comenzar el simulacro
        </button>
      </div>
    )
  }

  if (st.phase === 'run') {
    const q = questions[Math.min(st.cur, questions.length - 1)]
    const answered = Object.keys(st.ans).length
    const go = (i: number) => {
      save({ ...st, cur: i }, true)
      document.getElementById('ld-exam')?.scrollIntoView({ block: 'start', behavior: 'smooth' })
    }
    return (
      <div id="ld-exam" className={`${card} scroll-mt-20`}>
        <div className="sticky top-14 z-10 bg-white -mx-1 px-1 py-2">
          <div className="flex items-center justify-between gap-3 text-[15px]">
            <span className="font-bold text-[#1E293B]">
              Pregunta {st.cur + 1} de {questions.length}
              <span className="hidden sm:inline font-medium text-[#64748B]"> ({answered} respondidas)</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-extrabold tabular-nums ${
                left < 300 ? 'bg-[#FEF2F2] text-[#B42318]' : 'bg-[#EEF2FF] text-[#002299]'
              }`}
            >
              <AlarmClock className="w-4 h-4" />
              {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
            </span>
          </div>
          <div className="mt-2 h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
            <div className="h-full bg-[#C99E32] transition-all" style={{ width: `${(answered / questions.length) * 100}%` }} />
          </div>
        </div>
        {q.context && q.context.p.length > 0 && (
          <div className="mt-4 rounded-xl bg-[#F6F8FC] p-5 text-[16px] text-[#334155] leading-relaxed space-y-3">
            {q.context.t && <p className="font-extrabold text-[#1E293B]">{q.context.t}</p>}
            {q.context.p.map((x, i) => (
              <Html key={i} x={x} className="block overflow-x-auto" />
            ))}
          </div>
        )}
        <Html x={q.text} className="block text-[17.5px] font-bold text-[#1E293B] mt-5 mb-4 leading-relaxed" />
        <div className="space-y-2.5" role="radiogroup">
          {q.options.map((o, i) => {
            const sel = st.ans[st.cur] === i
            return (
              <button
                key={i}
                role="radio"
                aria-checked={sel}
                onClick={() => {
                  setWarn(false)
                  save({ ...st, ans: { ...st.ans, [st.cur]: i } })
                }}
                className={`w-full text-left flex gap-3.5 items-start p-4 rounded-xl border-2 text-[16px] leading-relaxed cursor-pointer transition-colors ${
                  sel ? 'border-[#0038DF] bg-[#EEF2FF]' : 'border-[#E2E8F0] hover:border-[#B9C7F5] bg-white'
                }`}
              >
                <span
                  className={`w-8 h-8 shrink-0 rounded-full grid place-items-center font-extrabold text-sm ${
                    sel ? 'bg-[#0038DF] text-white' : 'bg-[#F1F5F9] text-[#002299]'
                  }`}
                >
                  {L[i]}
                </span>
                <Html x={o} className="pt-0.5" />
              </button>
            )
          })}
        </div>
        <div className="flex flex-wrap justify-between gap-2 mt-6">
          <button disabled={st.cur === 0} onClick={() => go(st.cur - 1)} className={`${btn} bg-[#EEF2FF] text-[#0038DF] disabled:opacity-40`}>
            Anterior
          </button>
          {st.cur < questions.length - 1 ? (
            <button onClick={() => go(st.cur + 1)} className={`${btn} bg-[#0038DF] hover:bg-[#002299] text-white`}>
              Siguiente
            </button>
          ) : (
            <button onClick={() => finish()} className={`${btn} btn-gold-cta text-[#1A1A1A]`}>
              Entregar el simulacro
            </button>
          )}
        </div>
        {warn && (
          <div className="mt-4 p-4 rounded-xl bg-[#FFFBEB] border border-[#E6C565] text-[15px]">
            Le {questions.length - answered === 1 ? 'falta 1 pregunta' : `faltan ${questions.length - answered} preguntas`} por responder.
            <div className="flex flex-wrap gap-2 mt-3">
              <button onClick={() => setWarn(false)} className={`${btn} bg-[#0038DF] text-white`}>
                Seguir respondiendo
              </button>
              <button onClick={() => finish(false, true)} className={`${btn} bg-white border border-[#CBD5E1] text-[#1E293B]`}>
                Entregar así
              </button>
            </div>
          </div>
        )}
        <div className="flex flex-wrap gap-1.5 mt-6" aria-label="Ir a una pregunta">
          {questions.map((_, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              aria-label={`Pregunta ${i + 1}${st.ans[i] != null ? ', respondida' : ''}`}
              className={`w-10 h-10 rounded-lg text-sm font-extrabold cursor-pointer ${
                st.ans[i] != null ? 'bg-[#E0E7FF] text-[#0038DF]' : 'bg-[#F1F5F9] text-[#64748B]'
              } ${i === st.cur ? 'ring-2 ring-[#C99E32]' : ''}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (!result) {
    return (
      <div className={card}>
        <p className="font-bold text-[#1E293B]">Su simulacro quedó entregado.</p>
        <p className="text-[#64748B] mt-1">{keyError || 'Calculando su resultado…'}</p>
      </div>
    )
  }

  const r = result
  const mins = st.start && st.end ? Math.max(1, Math.round((st.end - st.start) / 60000)) : 0
  const entry = st.entry
  const gain = entry != null && entry < 100 ? (r.pct - entry) / (100 - entry) : null
  const weak = Object.entries(r.comp)
    .sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])
    .filter(([, [a, b]]) => a < b)
    .slice(0, 2)
    .map(([k]) => k)
  const list = graded.map((q, i) => ({ q, i })).filter(({ q, i }) => !onlyWrong || st.ans[i] !== q.correct)
  return (
    <div className="space-y-4">
      <div className={card}>
        <div className="grid md:grid-cols-[auto_1fr] gap-6 md:gap-10 items-start">
          <div>
            <p className="font-extrabold text-6xl text-[#0038DF] tracking-tight">{r.pct} %</p>
            <p className="mt-1 text-[15px] text-[#475569]">
              {r.ok} de {questions.length} aciertos en {mins} min
              {st.timeout ? '. Se entregó al terminar el tiempo' : ''}
            </p>
            {kind === 'salida' && entry != null && (
              <div className="mt-5 rounded-xl bg-[#F6F8FC] px-4 py-3">
                <p className="text-[15px] text-[#334155]">
                  De <b>{entry} %</b> en la entrada a <b>{r.pct} %</b> en la salida.
                </p>
                {gain != null && (
                  <p className="mt-1 text-[15px] text-[#334155]">
                    Ganancia de aprendizaje: <b className={gain >= 0.3 ? 'text-[#15803D]' : 'text-[#9C7316]'}>{gain.toFixed(2).replace('.', ',')}</b>. La
                    meta es 0,30.
                  </p>
                )}
              </div>
            )}
          </div>
          <div>
            <h3 className="font-extrabold text-[#002299]">Resultados por competencia</h3>
            <div className="mt-3 space-y-3">
              {Object.entries(r.comp).map(([k, [a, b]]) => (
                <div key={k}>
                  <div className="flex justify-between gap-3 text-[15px]">
                    <span className="font-semibold text-[#1E293B]">{k}</span>
                    <span className="font-extrabold tabular-nums">
                      {a} de {b}
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 bg-[#E9EEF7] rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(a / b) * 100}%`, background: a / b >= 0.6 ? '#0038DF' : '#C99E32' }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[15px] text-[#475569] leading-relaxed">
              {weak.length === 0
                ? 'Respondió bien todas las competencias. Siga con el módulo para sostener ese nivel.'
                : `Empiece por ${weak.map((w) => `«${w}»`).join(' y ')}. ${
                    kind === 'entrada' ? 'Este resultado señala qué estudiar primero; no predice su puntaje en el concurso.' : 'Repase esas unidades antes de seguir.'
                  }`}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
        <h3 className="font-extrabold text-xl text-[#002299]">Revise cada pregunta</h3>
        <label className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#475569] cursor-pointer">
          <input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} className="w-4 h-4 accent-[#0038DF]" />
          Ver solo las que fallé
        </label>
      </div>
      {list.map(({ q, i }) => {
        const s = st.ans[i]
        const good = s === q.correct
        return (
          <details key={q.id} open={!good} className="group bg-white rounded-2xl border border-[#E2E8F0]">
            <summary className="flex items-start gap-3 p-4 sm:p-5 cursor-pointer list-none">
              <span className={`mt-0.5 w-7 h-7 shrink-0 rounded-full grid place-items-center ${good ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEE2E2] text-[#B42318]'}`}>
                {good ? <Check className="w-4 h-4" strokeWidth={3} /> : <X className="w-4 h-4" strokeWidth={3} />}
                <span className="sr-only">{good ? 'Correcta' : s == null ? 'Sin responder' : 'Incorrecta'}</span>
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-sm text-[#64748B]">
                  Pregunta {i + 1}
                  {q.competency ? `, ${q.competency}` : ''}
                </span>
                <Html x={q.context?.t ? `${q.context.t}. ${q.text}` : q.text} className="block font-bold text-[16px] text-[#1E293B] leading-snug mt-0.5" />
              </span>
              <ChevronDown className="w-5 h-5 mt-1 shrink-0 text-[#94A3B8] transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-4 sm:px-5 pb-5 space-y-3">
              {q.context && q.context.p.length > 0 && (
                <div className="rounded-xl bg-[#F6F8FC] p-4 text-[15px] text-[#475569] leading-relaxed space-y-2">
                  {q.context.p.map((x, j) => (
                    <Html key={j} x={x} className="block overflow-x-auto" />
                  ))}
                </div>
              )}
              {q.options.map((o, j) => {
                const right = j === q.correct
                const mine = j === s
                return (
                  <div
                    key={j}
                    className={`p-3.5 rounded-xl border-2 text-[15.5px] leading-relaxed ${
                      right ? 'border-[#16A34A] bg-[#F0FDF4]' : mine ? 'border-[#DC2626] bg-[#FEF2F2]' : 'border-[#EEF2F7]'
                    }`}
                  >
                    <p>
                      <b className="text-[#002299]">{L[j]}. </b>
                      <Html x={o} />
                      {(right || mine) && <b className={right ? 'text-[#15803D]' : 'text-[#B42318]'}>{right ? (mine ? ' Su respuesta, correcta.' : ' Respuesta correcta.') : ' Su respuesta.'}</b>}
                    </p>
                    {q.feedback?.[j] && <Html x={q.feedback[j]} className="block mt-1.5 text-[#475569]" />}
                  </div>
                )
              })}
              {q.explanation && <p className="p-3.5 rounded-xl bg-[#FFFBEB] text-[15.5px] leading-relaxed text-[#334155]">{q.explanation}</p>}
              {q.norm && <p className="text-sm text-[#64748B] leading-relaxed">Sustento: {q.norm}</p>}
            </div>
          </details>
        )
      })}
    </div>
  )
}
