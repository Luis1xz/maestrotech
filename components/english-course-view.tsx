'use client'

import { PACKAGE_STYLE_CSS } from '@/lib/embed-style'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Ear,
  ExternalLink,
  Headphones,
  Laptop,
  Lock,
  Mail,
  MessageCircle,
  Mic,
  NotebookPen,
  PenLine,
  BookOpenText,
  Users,
  Loader2,
} from 'lucide-react'
import Navigation from '@/components/navigation'
import Footer from '@/components/footer'
import { useAuth } from '@/hooks/use-auth'
import { authHeaders } from '@/lib/platform-state-client'
import { getCourseBySlug } from '@/services/courses'
import { getUserLessonProgressList, markLessonCompleted } from '@/services/progress'
import { setAfterAuth, peekAfterAuth, takeAfterAuth, setPendingPurchase } from '@/lib/after-auth'
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client'
import {
  EFMC_ALL,
  EFMC_COURSE_ID,
  EFMC_INTRO,
  EFMC_SLUG,
  EFMC_TITLE,
  EFMC_UNITS,
  EFMC_WEEKS,
  efmcWeekFromPath,
  type EfmcWeek,
} from '@/lib/english-course'
import type { Course } from '@/types/database'

const WHATSAPP = '573108924512'
type Access = 'checking' | 'guest' | 'locked' | 'enrolled'

interface Props {
  initialWeek?: string
  onWeekChange: (seg?: string) => void
  onNavigate: (v: string) => void
  onOpenAuth: (mode?: 'signin' | 'signup') => void
}

/* ------------------------------------------------------------------ */
/* Respuestas del curso: el contenido guarda en localStorage (ld-en-wN); */
/* aquí se copian a la cuenta (lesson_notebooks) y se restauran al entrar. */
/* ------------------------------------------------------------------ */
// ld-en-wN: actividades del paquete · ld-en-x-wN: tarjetas, pronunciación, repaso y preguntas de video
const ANSWER_KEYS = EFMC_WEEKS.flatMap((w) => [`ld-en-w${w.n}`, `ld-en-x-w${w.n}`])
const nbId = (k: string) => `efmc-${k.replace('ld-en-', '')}`

async function restoreAnswers(userId: string) {
  if (!isSupabaseConfigured()) return
  try {
    const { data } = await getSupabase()
      .from('lesson_notebooks')
      .select('lesson_id, answers, updated_at')
      .eq('user_id', userId)
      .like('lesson_id', 'efmc-%')
    for (const row of data || []) {
      const key = `ld-en-${String(row.lesson_id).replace('efmc-', '')}`
      const remote = (row.answers as { data?: string })?.data
      if (typeof remote !== 'string') continue
      const syncedAt = localStorage.getItem(`${key}:sync`) || ''
      const local = localStorage.getItem(key)
      // La copia de la cuenta gana si este navegador no tiene nada o si es más reciente que lo último sincronizado aquí.
      if (!local || (row.updated_at > syncedAt && local === localStorage.getItem(`${key}:sent`))) {
        localStorage.setItem(key, remote)
        localStorage.setItem(`${key}:sent`, remote)
        localStorage.setItem(`${key}:sync`, row.updated_at)
      }
    }
  } catch {
    // sin conexión: se usa lo que hay en este navegador
  }
}

async function pushAnswers(userId: string) {
  if (!isSupabaseConfigured()) return
  for (const key of ANSWER_KEYS) {
    const value = localStorage.getItem(key)
    if (value == null || value === localStorage.getItem(`${key}:sent`) || value.length > 150000) continue
    try {
      const { data, error } = await getSupabase()
        .from('lesson_notebooks')
        .upsert({ user_id: userId, lesson_id: nbId(key), answers: { data: value } }, { onConflict: 'user_id,lesson_id' })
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

export default function EnglishCourseView({ initialWeek, onWeekChange, onNavigate, onOpenAuth }: Props) {
  const { user, profile } = useAuth()
  const [access, setAccess] = useState<Access>('checking')
  const [base, setBase] = useState<string | null>(null)
  const [course, setCourse] = useState<Course | null>(null)
  const [week, setWeek] = useState<EfmcWeek | null>(efmcWeekFromPath(initialWeek))
  const [done, setDone] = useState<Set<string>>(new Set())

  useEffect(() => {
    // Se fija después del título general que pone la aplicación al cambiar de vista
    const t = window.setTimeout(() => {
      document.title = week ? `${week.n === 0 ? 'Presentación' : `Semana ${week.n}`} · ${EFMC_TITLE} · Legado Docente` : `${EFMC_TITLE} · Legado Docente`
    }, 50)
    return () => window.clearTimeout(t)
  }, [week])

  useEffect(() => {
    getCourseBySlug(EFMC_SLUG).then((r) => setCourse((r.data as unknown as Course) || null))
  }, [])

  // ¿Puede abrir el curso? Lo decide el servidor al entregar el pase temporal.
  const requestPass = useCallback(async () => {
    if (!user) {
      setAccess('guest')
      return
    }
    try {
      const res = await fetch('/api/paquetes/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify({ package: 'efmc' }),
      })
      if (res.ok) {
        const j = await res.json()
        await restoreAnswers(user.id)
        setBase(j.base)
        setAccess('enrolled')
      } else {
        setAccess(res.status === 401 ? 'guest' : 'locked')
      }
    } catch {
      setAccess('locked')
    }
  }, [user])

  useEffect(() => {
    setAccess('checking')
    requestPass()
  }, [requestPass])

  // El pase dura 6 horas: se renueva antes de que venza.
  useEffect(() => {
    if (access !== 'enrolled') return
    const t = window.setInterval(requestPass, 5 * 3600 * 1000)
    return () => window.clearInterval(t)
  }, [access, requestPass])

  // Progreso de las semanas
  useEffect(() => {
    if (!user || access !== 'enrolled') return
    getUserLessonProgressList(user.id).then(({ data }) =>
      setDone(new Set(data.filter((p) => p.completed && p.lesson_id.startsWith('les-efmc-')).map((p) => p.lesson_id)))
    )
  }, [user, access])

  // Las respuestas se copian a la cuenta mientras estudia
  useEffect(() => {
    if (!user || access !== 'enrolled') return
    const t = window.setInterval(() => pushAnswers(user.id), 5000)
    const onHide = () => document.visibilityState === 'hidden' && pushAnswers(user.id)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.clearInterval(t)
      document.removeEventListener('visibilitychange', onHide)
      pushAnswers(user.id)
    }
  }, [user, access])

  const openWeek = (w: EfmcWeek | null) => {
    setWeek(w)
    onWeekChange(w ? w.slug : undefined)
    window.scrollTo({ top: 0 })
  }

  const toggleDone = async (w: EfmcWeek) => {
    if (!user) return
    const next = new Set(done)
    next.add(w.lessonId)
    setDone(next)
    await markLessonCompleted(user.id, w.lessonId)
  }

  // Compra: primero la cuenta, luego el pago (o el contacto si aún no hay enlace de pago).
  const paymentUrl = (course as (Course & { payment_url?: string | null }) | null)?.payment_url || ''
  const buy = useCallback(() => {
    if (!user) {
      setAfterAuth('buy_course')
      setPendingPurchase(EFMC_COURSE_ID)
      onOpenAuth('signup')
      return
    }
    if (paymentUrl) {
      setPendingPurchase(EFMC_COURSE_ID)
      const w = window.open(paymentUrl, '_blank')
      if (!w) window.location.href = paymentUrl
    } else {
      const msg = encodeURIComponent(
        `Hola, quiero matricularme en ${EFMC_TITLE} de Legado Docente. Mi correo es ${user.email || ''}.`
      )
      window.open(`https://wa.me/${WHATSAPP}?text=${msg}`, '_blank')
    }
  }, [user, paymentUrl, onOpenAuth])

  // Quien se registró para comprar sigue directo al pago
  useEffect(() => {
    if (user && course && peekAfterAuth() === 'buy_course') {
      takeAfterAuth()
      buy()
    }
  }, [user, course, buy])

  const nav = <Navigation onNavigate={onNavigate} currentView="courses" onOpenAuth={onOpenAuth} />

  if (access === 'checking') {
    return (
      <>
        {nav}
        <main className="min-h-[70vh] flex items-center justify-center pt-16 lg:pt-[76px] text-[#64748B]">
          <Loader2 className="w-6 h-6 animate-spin" aria-label="Cargando" />
        </main>
      </>
    )
  }

  if (access === 'enrolled' && base) {
    return week ? (
      <WeekViewer
        base={base}
        week={week}
        done={done}
        onOpen={openWeek}
        onDone={toggleDone}
        nav={nav}
      />
    ) : (
      <>
        {nav}
        <ClassroomHome done={done} onOpen={openWeek} name={profile?.full_name || ''} />
        <Footer onNavigate={onNavigate} />
      </>
    )
  }

  return (
    <>
      {nav}
      <Promo course={course} onBuy={buy} hasPaymentLink={Boolean(paymentUrl)} locked={access === 'locked'} />
      <Footer onNavigate={onNavigate} />
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Aula del curso                                                       */
/* ------------------------------------------------------------------ */
function ClassroomHome({ done, onOpen, name }: { done: Set<string>; onOpen: (w: EfmcWeek) => void; name: string }) {
  const completed = EFMC_WEEKS.filter((w) => done.has(w.lessonId)).length
  const next = EFMC_WEEKS.find((w) => !done.has(w.lessonId)) || EFMC_WEEKS[EFMC_WEEKS.length - 1]
  return (
    <main className="pt-16 lg:pt-[76px] bg-[#F6F8FC] min-h-screen">
      <section className="text-white" style={{ background: 'linear-gradient(150deg, #0038DF 0%, #002299 100%)' }}>
        <div className="max-w-6xl mx-auto px-6 py-12 lg:py-16 grid lg:grid-cols-[1fr_auto] gap-8 items-end">
          <div>
            <p className="text-sm font-bold text-[#E6C565]">Mi curso{name ? ` · ${name.split(' ')[0]}` : ''}</p>
            <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight">{EFMC_TITLE}</h1>
            <p className="mt-3 text-white/85 max-w-xl">Doce semanas para usar el inglés en su aula. Sus respuestas se guardan en su cuenta.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={() => onOpen(completed === 0 ? EFMC_INTRO : next)}
                className="btn-gold-cta btn-gold-pill px-7 py-3.5 font-extrabold text-[#1A1A1A] inline-flex items-center gap-2 cursor-pointer"
              >
                {completed === 0 ? 'Empezar por la presentación' : `Continuar con la semana ${next.n}`}
                <ArrowRight className="w-4 h-4" />
              </button>
              {completed === 0 && (
                <button
                  onClick={() => onOpen(EFMC_WEEKS[0])}
                  className="px-6 py-3.5 rounded-full border border-white/40 hover:bg-white/10 font-bold cursor-pointer"
                >
                  Ir a la semana 1
                </button>
              )}
            </div>
          </div>
          <div className="lg:text-right">
            <p className="text-5xl font-extrabold">{completed}<span className="text-2xl text-white/70"> / 12</span></p>
            <p className="text-sm text-white/80">semanas completadas</p>
            <div className="mt-3 h-2 w-56 rounded-full bg-white/15 overflow-hidden lg:ml-auto">
              <div className="h-full bg-[#E6C565] rounded-full" style={{ width: `${(completed / 12) * 100}%` }} />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        <button
          onClick={() => onOpen(EFMC_INTRO)}
          className="w-full text-left rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#0038DF]/40 p-5 flex items-center gap-4 cursor-pointer transition-colors"
        >
          <span className="w-11 h-11 rounded-xl bg-[#FFF7E0] text-[#9C7316] flex items-center justify-center shrink-0">
            <BookOpenText className="w-5 h-5" />
          </span>
          <span className="flex-1">
            <span className="block font-extrabold text-[#1E293B]">Presentación del curso</span>
            <span className="block text-sm text-[#64748B]">Contexto, metas, metodología y los cuatro acuerdos.</span>
          </span>
          <ArrowRight className="w-4 h-4 text-[#0038DF]" />
        </button>

        <div className="grid md:grid-cols-2 gap-5">
          {EFMC_UNITS.map((u) => (
            <div key={u.n} className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden">
              <div className="px-5 py-4 text-white" style={{ background: 'linear-gradient(150deg, #0038DF 0%, #002299 100%)' }}>
                <p className="text-xs font-bold text-[#E6C565]">Unidad {u.n}</p>
                <p className="font-extrabold text-lg leading-tight">{u.title}</p>
                <p className="text-sm text-white/75">{u.titleEs}</p>
              </div>
              <ol className="divide-y divide-[#EEF2F7]">
                {u.weeks.map((n) => {
                  const w = EFMC_WEEKS[n - 1]
                  const ok = done.has(w.lessonId)
                  return (
                    <li key={n}>
                      <button
                        onClick={() => onOpen(w)}
                        className="w-full text-left px-5 py-3.5 flex items-start gap-3 hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs font-extrabold ${
                            ok ? 'bg-[#15803D] text-white' : 'bg-[#EEF2FF] text-[#0038DF]'
                          }`}
                        >
                          {ok ? <Check className="w-4 h-4" /> : n}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block font-bold text-[#0038DF]">Semana {n} · {w.title}</span>
                          <span className="block text-sm text-[#64748B]">{w.goalEs}</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

function WeekViewer({
  base,
  week,
  done,
  onOpen,
  onDone,
  nav,
}: {
  base: string
  week: EfmcWeek
  done: Set<string>
  onOpen: (w: EfmcWeek | null) => void
  onDone: (w: EfmcWeek) => void
  nav: React.ReactNode
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [src, setSrc] = useState(base + week.file)
  const [loading, setLoading] = useState(true)

  // Cambio desde el selector: se carga la nueva semana
  useEffect(() => {
    const target = base + week.file
    let current = ''
    try {
      current = frame.current?.contentWindow?.location?.pathname || ''
    } catch {
      current = ''
    }
    if (current !== target) {
      setSrc(target)
      setLoading(true)
    }
  }, [base, week])

  // Si la persona usa los enlaces de dentro (siguiente semana, presentación), se refleja arriba y en la dirección.
  const onLoad = () => {
    try {
      const d = frame.current?.contentDocument
      if (d && !d.getElementById('ld-estilo')) {
        const st = d.createElement('style')
        st.id = 'ld-estilo'
        st.textContent = PACKAGE_STYLE_CSS + '.strip,a.logo,header .logo,header .ld-logo{display:none!important}'
        d.head.appendChild(st)
      }
    } catch {
      // nada
    }
    setLoading(false)
    try {
      const w = efmcWeekFromPath(frame.current?.contentWindow?.location?.pathname || '')
      if (w && w.slug !== week.slug) onOpen(w)
    } catch {
      // nada
    }
  }

  const idx = EFMC_ALL.findIndex((w) => w.slug === week.slug)
  const prev = idx > 0 ? EFMC_ALL[idx - 1] : null
  const next = idx < EFMC_ALL.length - 1 ? EFMC_ALL[idx + 1] : null
  const isDone = done.has(week.lessonId)

  return (
    <div className="min-h-screen bg-white">
      <div>
        <div className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0]">
          <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-14 flex items-center gap-2 sm:gap-3">
            <a href="/" className="flex items-center gap-2 shrink-0" aria-label="Legado Docente, inicio">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-icon.png" alt="" className="w-9 h-9" />
              <span className="hidden lg:block text-[15px] font-extrabold text-[#0038DF] leading-none">LEGADO DOCENTE</span>
            </a>
            <button
              onClick={() => onOpen(null)}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0038DF] hover:text-[#002299] px-2 py-2 rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Mi curso</span>
            </button>
            <div className="relative">
              <select
                aria-label="Elegir semana"
                value={week.slug}
                onChange={(e) => onOpen(EFMC_ALL.find((w) => w.slug === e.target.value) || null)}
                className="appearance-none rounded-lg border border-[#E2E8F0] bg-white pl-3 pr-8 py-2 text-sm font-bold text-[#1E293B] max-w-[52vw] sm:max-w-none truncate cursor-pointer"
              >
                {EFMC_ALL.map((w) => (
                  <option key={w.slug} value={w.slug}>
                    {w.n === 0 ? w.title : `Semana ${w.n} · ${w.title}`}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none" />
            </div>
            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              {week.n > 0 && (
                <button
                  onClick={() => onDone(week)}
                  disabled={isDone}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-bold cursor-pointer ${
                    isDone ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#0038DF] text-white hover:bg-[#002299]'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span className="hidden sm:inline">{isDone ? 'Semana completada' : 'Marcar como completada'}</span>
                </button>
              )}
              <a
                href={src}
                target="_blank"
                rel="noopener"
                className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm font-bold text-[#1E293B] hover:border-[#0038DF]"
              >
                <ExternalLink className="w-4 h-4" /> Pantalla completa
              </a>
            </div>
          </div>
        </div>
        <div className="relative">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white z-10">
              <Loader2 className="w-6 h-6 animate-spin text-[#0038DF]" aria-label="Cargando la semana" />
            </div>
          )}
          <iframe
            ref={frame}
            src={src}
            onLoad={onLoad}
            title={week.n === 0 ? `${EFMC_TITLE}: presentación` : `${EFMC_TITLE}: semana ${week.n}`}
            allow="microphone; autoplay; fullscreen; clipboard-write"
            className="w-full border-0 block"
            style={{ height: 'calc(100svh - 3.5rem - 3rem)' }}
          />
        </div>
        <div className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3 text-sm font-bold">
            {prev ? (
              <button onClick={() => onOpen(prev)} className="inline-flex items-center gap-1.5 text-[#0038DF] cursor-pointer">
                <ArrowLeft className="w-4 h-4" /> {prev.n === 0 ? 'Presentación' : `Semana ${prev.n}`}
              </button>
            ) : <span />}
            {next && (
              <button onClick={() => onOpen(next)} className="inline-flex items-center gap-1.5 text-[#0038DF] cursor-pointer">
                Semana {next.n} <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Página pública: qué es, por qué importa y cómo matricularse          */
/* ------------------------------------------------------------------ */
const EVIDENCIA = [
  {
    t: 'Una política que llegó a todas las aulas',
    d: 'El Ministerio de Educación Nacional fijó estándares de competencias en inglés para toda la educación básica y media. En muchas escuelas públicas, sobre todo en primaria, esa tarea quedó en manos de docentes formados en otras áreas.',
    src: 'Ministerio de Educación Nacional (2006)',
    href: 'https://www.mineducacion.gov.co/1621/w3-article-115174.html',
  },
  {
    t: 'No está solo: muchos colegas parten del mismo lugar',
    d: 'Según datos de 2013 reportados por el British Council, tres de cada cuatro docentes de inglés del país no alcanzaban el nivel B2 y el 14 % no había llegado a A1.',
    src: 'British Council (2015)',
    href: 'https://www.britishcouncil.co/sites/default/files/colombia_version_final_-_espanol.pdf',
  },
  {
    t: 'Docentes comprometidos que necesitan apoyo',
    d: 'En escuelas públicas de primaria cercanas a Medellín se encontraron docentes que enseñaban inglés sin formación específica: dispuestos y comprometidos, pero necesitados de apoyo en el idioma y en la pedagogía.',
    src: 'Cadavid Múnera et al. (2004)',
    href: 'https://revistas.unal.edu.co/index.php/profile/article/view/11213',
  },
]

const METAS = [
  'Presentarse y hablar de su escuela durante un minuto.',
  'Abrir, organizar y cerrar una clase con al menos 15 instrucciones.',
  'Decir 60 palabras clave de su área con la claridad suficiente para ser comprendido.',
  'Pedir ayuda, repetición o aclaración cuando no entiende.',
  'Crear un recurso bilingüe sencillo sobre su contexto.',
  'Dirigir una microclase de cinco minutos en inglés.',
]

const RAZONES = [
  ['Nadie llega en cero', 'Usted ya reconoce cientos de palabras transparentes: map, energy, community, science.'],
  ['La meta es ser comprendido', 'No sonar nativo. Su acento caribeño no es un defecto: es la huella de quien habla.'],
  ['Su experiencia es su ventaja', 'Ya sabe abrir una clase, dar instrucciones y animar. El curso le ayuda a hacerlo en inglés.'],
]

const COMO = [
  { icon: Users, t: 'Sesiones en vivo', d: 'Tres sesiones de 45 minutos por semana, en grupos de 10 a 15 docentes.' },
  { icon: Headphones, t: 'Audio y video en cada actividad', d: 'Cada frase tiene audio, con versión lenta. Las escenas animadas van en alta definición, con transcripción y preguntas que aparecen mientras las ve.' },
  { icon: Mic, t: 'Práctica por su cuenta', d: 'Tarjetas de vocabulario, práctica de pronunciación frase por frase y un repaso rápido con corrección inmediata.' },
  { icon: MessageCircle, t: 'El español como apoyo', d: 'Las instrucciones vienen también en español; usted lo oculta cuando se sienta preparado.' },
  { icon: NotebookPen, t: 'Evaluación que orienta', d: 'Autoevaluación semanal, tres audios privados para ver su progreso y una microclase final. Sin notas públicas.' },
]

const HABILIDADES = [
  { icon: Ear, t: 'Escuchar' },
  { icon: Mic, t: 'Hablar' },
  { icon: BookOpenText, t: 'Leer' },
  { icon: PenLine, t: 'Escribir' },
]

function Promo({
  course,
  onBuy,
  hasPaymentLink,
  locked,
}: {
  course: Course | null
  onBuy: () => void
  hasPaymentLink: boolean
  locked: boolean
}) {
  const price = Number(course?.price || 0)
  const priceText = price > 0 ? `$${price.toLocaleString('es-CO')} COP` : null
  const ctaText = hasPaymentLink ? 'Matricularme' : 'Quiero matricularme'
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const buyBox = (
    <div id="matricula" className="rounded-3xl bg-white border-2 border-[#C99E32] p-7 sm:p-8 shadow-[0_20px_50px_-25px_rgba(0,34,153,0.35)] scroll-mt-24">
      <p className="text-sm font-bold text-[#9C7316]">Matrícula</p>
      <p className="mt-1 text-2xl font-extrabold text-[#0038DF]">{EFMC_TITLE}</p>
      <p className="mt-3 text-4xl font-extrabold tracking-tight text-[#1E293B]">
        {priceText || <span className="text-2xl">Consulte el valor de la próxima cohorte</span>}
      </p>
      <ul className="mt-5 space-y-2.5 text-[15px] text-[#1E293B]">
        {[
          '12 semanas, 36 sesiones en vivo de 45 minutos',
          'Las 12 semanas de material interactivo con audio y video',
          'Retos semanales para llevar a su aula',
          'Sus respuestas guardadas en su cuenta',
          'Microclase final con retroalimentación de colegas',
        ].map((x) => (
          <li key={x} className="flex gap-2.5">
            <Check className="w-5 h-5 shrink-0 text-[#C99E32]" />
            {x}
          </li>
        ))}
      </ul>
      <button
        onClick={onBuy}
        className="mt-7 w-full btn-gold-cta btn-gold-pill px-6 py-4 text-base font-extrabold text-[#1A1A1A] inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg"
      >
        {ctaText} <ArrowRight className="w-4 h-4" />
      </button>
      <p className="mt-3 text-xs text-[#64748B] text-center">
        {hasPaymentLink
          ? 'Primero crea su cuenta; después paga en línea y la matrícula se activa sola.'
          : 'Primero crea su cuenta; después le escribimos para confirmar la cohorte y el pago.'}
      </p>
      <a
        href={`mailto:info@legadodocente.com?subject=${encodeURIComponent(`Convenio: ${EFMC_TITLE}`)}`}
        className="mt-4 flex items-center justify-center gap-1.5 text-sm font-bold text-[#0038DF]"
      >
        <Mail className="w-4 h-4" /> ¿Es una institución? Escríbanos para un convenio
      </a>
    </div>
  )

  return (
    <main className="pt-16 lg:pt-[76px]">
      {/* Portada del curso */}
      <section className="relative overflow-hidden text-white" style={{ background: 'linear-gradient(150deg, #0038DF 0%, #002299 100%)' }}>
        <div className="max-w-[1280px] mx-auto px-6 sm:px-10 py-14 lg:py-20 grid lg:grid-cols-[1.05fr_1fr] gap-12 items-center">
          <div>
            <p className="text-sm font-bold text-[#E6C565]">Nueva ruta · Inglés para docentes en ejercicio</p>
            <h1 className="mt-3 text-[2.6rem] sm:text-6xl font-extrabold leading-[1.03] tracking-tight">{EFMC_TITLE}</h1>
            <p className="mt-5 text-lg sm:text-xl text-white/90 leading-relaxed max-w-xl">
              Un curso de doce semanas para usar el inglés con sus estudiantes, aunque nunca lo haya dominado, sin renunciar a su
              voz ni a su contexto.
            </p>
            <p className="mt-3 text-lg italic text-[#E6C565]">Welcome. You are in the right place.</p>
            {locked && (
              <p className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-sm">
                <Lock className="w-4 h-4" /> Su cuenta aún no tiene este curso. Matricúlese para abrir las 12 semanas.
              </p>
            )}
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <button
                onClick={onBuy}
                className="btn-gold-cta btn-gold-pill px-8 py-4 text-base font-extrabold text-[#1A1A1A] inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                {ctaText} <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#ruta"
                className="px-8 py-4 rounded-full border-[1.5px] border-white/45 hover:bg-white/10 text-white text-base font-bold text-center"
              >
                Ver las 12 semanas
              </a>
            </div>
            <dl className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-5">
              {[
                ['12', 'semanas'],
                ['36', 'sesiones en vivo de 45 min'],
                ['4', 'habilidades en cada sesión'],
                ['A1', 'nivel de llegada (MCER)'],
              ].map(([v, l]) => (
                <div key={l} className="border-l-2 border-[#E6C565] pl-3">
                  <dt className="sr-only">{l}</dt>
                  <dd>
                    <span className="block text-3xl font-extrabold">{v}</span>
                    <span className="block text-xs text-white/80 leading-snug mt-0.5">{l}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/ingles/aula.webp"
            alt="Rosa y Carlos, docentes del curso, frente al tablero"
            width={1137}
            height={895}
            className="w-full h-auto rounded-3xl border-4 border-[#E6C565] shadow-2xl"
          />
        </div>
      </section>

      {/* Por qué importa */}
      <section className="px-6 py-20 bg-white">
        <div className="max-w-[1180px] mx-auto">
          <p className="text-sm font-bold text-[#9C7316]">Por qué importa</p>
          <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0038DF] max-w-3xl">
            Hoy más que nunca la escuela colombiana abre las puertas al inglés en todas las aulas.
          </h2>
          <p className="mt-4 text-lg text-[#334155] max-w-2xl">
            ¡Aprenderlo junto a sus estudiantes también es enseñar!
          </p>
          <div className="mt-10 grid md:grid-cols-3 gap-5">
            {EVIDENCIA.map((e) => (
              <article key={e.t} className="rounded-2xl border border-[#E2E8F0] p-6 flex flex-col">
                <h3 className="text-lg font-extrabold text-[#1E293B] leading-snug">{e.t}</h3>
                <p className="mt-3 text-[15px] text-[#475569] leading-relaxed flex-1">{e.d}</p>
                <a href={e.href} target="_blank" rel="noopener noreferrer" className="mt-4 text-sm font-bold text-[#0038DF] inline-flex items-center gap-1">
                  {e.src} <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </article>
            ))}
          </div>
          <div className="mt-12 grid md:grid-cols-3 gap-8 border-t border-[#E2E8F0] pt-10">
            {RAZONES.map(([t, d]) => (
              <div key={t}>
                <p className="font-extrabold text-[#9C7316]">{t}</p>
                <p className="mt-1.5 text-[15px] text-[#334155] leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 text-[15px] text-[#475569] max-w-3xl leading-relaxed">
            El curso nace en el Caribe colombiano: el río, la ciénaga, la gaita o el sancocho no son adornos, son contenidos
            legítimos de una clase en inglés. El idioma no reemplaza su contexto; le ayuda a ponerlo a circular.
          </p>
        </div>
      </section>

      {/* Lo que podrá hacer */}
      <section className="px-6 py-20 bg-[#FFFBF0]">
        <div className="max-w-[1180px] mx-auto grid lg:grid-cols-[1fr_1fr] gap-12 items-start">
          <div>
            <p className="text-sm font-bold text-[#9C7316]">Al terminar las 12 semanas</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0038DF]">Usted podrá, en su aula…</h2>
            <ul className="mt-7 space-y-3.5">
              {METAS.map((m) => (
                <li key={m} className="flex gap-3 text-[16px] text-[#1E293B] leading-snug">
                  <span className="mt-1 w-5 h-5 rounded-full bg-[#C99E32] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  {m}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-2.5">
              {HABILIDADES.map(({ icon: I, t }) => (
                <span key={t} className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E9DDBA] px-4 py-2 text-sm font-bold text-[#1E293B]">
                  <I className="w-4 h-4 text-[#0038DF]" /> {t}
                </span>
              ))}
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/ingles/escuela.webp"
            alt="Dos docentes frente a una escuela del Caribe colombiano"
            width={1174}
            height={924}
            loading="lazy"
            className="w-full h-auto rounded-3xl border-4 border-[#E6C565]"
          />
        </div>
      </section>

      {/* Ruta */}
      <section id="ruta" className="px-6 py-20 bg-white scroll-mt-20">
        <div className="max-w-[1180px] mx-auto">
          <p className="text-sm font-bold text-[#9C7316]">La ruta</p>
          <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0038DF]">Cuatro unidades, doce semanas</h2>
          <p className="mt-4 text-lg text-[#334155] max-w-2xl">
            Primero su voz, luego su clase, después su área y su contexto, y al final su microclase en inglés. Cada semana se
            cierra con una meta del tipo «Puedo…».
          </p>
          <div className="mt-10 grid md:grid-cols-2 gap-5">
            {EFMC_UNITS.map((u) => (
              <div key={u.n} className="rounded-2xl border border-[#E2E8F0] overflow-hidden">
                <div className="px-5 py-4 text-white" style={{ background: 'linear-gradient(150deg, #0038DF 0%, #002299 100%)' }}>
                  <p className="text-xs font-bold text-[#E6C565]">Unidad {u.n}</p>
                  <p className="font-extrabold text-lg leading-tight">{u.title}</p>
                  <p className="text-sm text-white/75">{u.titleEs}</p>
                </div>
                <ol className="divide-y divide-[#EEF2F7]">
                  {u.weeks.map((n) => {
                    const w = EFMC_WEEKS[n - 1]
                    return (
                      <li key={n} className="px-5 py-3.5">
                        <p className="font-bold text-[#0038DF]">Semana {n} · {w.title}</p>
                        <p className="text-sm text-[#64748B]">{w.goalEs}</p>
                      </li>
                    )
                  })}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cómo funciona + compra */}
      <section className="px-6 py-20 bg-[#F6F8FC]">
        <div className="max-w-[1180px] mx-auto grid lg:grid-cols-[1.15fr_1fr] gap-12 items-start">
          <div>
            <p className="text-sm font-bold text-[#9C7316]">Cómo funciona</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0038DF]">Entre tres y cuatro horas por semana</h2>
            <div className="mt-8 space-y-6">
              {COMO.map(({ icon: I, t, d }) => (
                <div key={t} className="flex gap-4">
                  <span className="w-11 h-11 rounded-xl bg-white border border-[#E2E8F0] text-[#0038DF] flex items-center justify-center shrink-0">
                    <I className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="font-extrabold text-[#1E293B]">{t}</p>
                    <p className="text-[15px] text-[#475569] leading-relaxed">{d}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-10 rounded-2xl bg-white border border-[#E2E8F0] p-6">
              <p className="font-extrabold text-[#1E293B] flex items-center gap-2">
                <Laptop className="w-5 h-5 text-[#0038DF]" /> Lo que necesita
              </p>
              <ul className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-[15px] text-[#475569]">
                <li>Celular o computador con sonido y micrófono</li>
                <li>Un cuaderno y un lápiz</li>
                <li>Conexión para una videollamada</li>
                <li>Quince minutos al día para escuchar y repetir</li>
              </ul>
              <p className="mt-3 text-sm text-[#64748B]">
                Para docentes de cualquier área y nivel, desde principiante absoluto (A0). No es un curso de gramática ni de
                preparación para exámenes.
              </p>
            </div>
          </div>
          <div className="lg:sticky lg:top-24">{buyBox}</div>
        </div>
      </section>

      {/* Preguntas frecuentes */}
      <section className="px-6 py-20 bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0038DF]">Preguntas frecuentes</h2>
          <div className="mt-8 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            {[
              ['¿Necesito saber inglés para empezar?', 'No. El curso parte del nivel principiante absoluto (A0) y comienza por las palabras que usted ya reconoce.'],
              ['¿Sirve si no soy docente de inglés?', 'Sí. Está pensado para docentes de cualquier área que quieren usar el inglés en su aula, con su propia asignatura y su contexto.'],
              ['¿Cuánto tiempo debo dedicar?', 'Entre tres y cuatro horas por semana: tres sesiones en vivo de 45 minutos, un reto semanal y práctica corta de escucha y habla.'],
              ['¿Qué pasa si me equivoco o me da vergüenza hablar?', 'El curso tiene cuatro acuerdos: podemos repetir, podemos ceder el turno, podemos usar el español y nunca nos burlamos de un acento. Sus grabaciones son privadas.'],
              ['¿Dónde quedan mis respuestas?', 'En su cuenta de Legado Docente. Puede retomarlas desde el celular o el computador.'],
            ].map(([q, a], i) => (
              <div key={q}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  aria-expanded={openFaq === i}
                  className="w-full flex items-center justify-between gap-4 py-5 text-left font-bold text-[#1E293B] cursor-pointer"
                >
                  {q}
                  <ChevronDown className={`w-5 h-5 shrink-0 text-[#64748B] transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && <p className="pb-5 -mt-1 text-[15px] text-[#475569] leading-relaxed">{a}</p>}
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <button
              onClick={onBuy}
              className="btn-gold-cta btn-gold-pill px-8 py-4 text-base font-extrabold text-[#1A1A1A] inline-flex items-center gap-2 cursor-pointer shadow-lg"
            >
              {ctaText} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
