'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, ExternalLink, Laptop, Lock, Mail, Loader2, BookOpenText } from 'lucide-react'
import Navigation from '@/components/navigation'
import Footer from '@/components/footer'
import { useAuth } from '@/hooks/use-auth'
import { authHeaders } from '@/lib/platform-state-client'
import { getCourseBySlug } from '@/services/courses'
import { getUserLessonProgressList, markLessonCompleted } from '@/services/progress'
import { setAfterAuth, peekAfterAuth, takeAfterAuth, setPendingPurchase } from '@/lib/after-auth'
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client'
import { packagePageFromPath, type PackageCourse, type PackagePage, type PackageProfile } from '@/lib/package-courses'
import type { Course } from '@/types/database'

const WHATSAPP = '573108924512'
type Access = 'checking' | 'guest' | 'locked' | 'enrolled'

interface Props {
  config: PackageCourse
  initialPage?: string
  onPageChange: (seg?: string) => void
  onNavigate: (v: string) => void
  onOpenAuth: (mode?: 'signin' | 'signup') => void
}

/* El contenido guarda su avance en este navegador; aquí se copia a la cuenta y se restaura al entrar. */
const nbId = (pkg: string, key: string) => `${pkg}:${key}`

async function restoreAnswers(userId: string, c: PackageCourse) {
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

async function pushAnswers(userId: string, c: PackageCourse) {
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

export default function PackageCourseView({ config: c, initialPage, onPageChange, onNavigate, onOpenAuth }: Props) {
  const { user, profile: account } = useAuth()
  const profileName = account?.full_name
  const [access, setAccess] = useState<Access>('checking')
  const [base, setBase] = useState<string | null>(null)
  const [course, setCourse] = useState<Course | null>(null)
  const [page, setPage] = useState<PackagePage | null>(packagePageFromPath(c, initialPage))
  const [done, setDone] = useState<Set<string>>(new Set())
  const readLocal = (k?: string) => {
    if (!k) return null
    try {
      return localStorage.getItem(k)
    } catch {
      return null
    }
  }
  const [profile, setProfile] = useState<string | null>(() => (c.profiles ? readLocal(c.profileKey) : null))
  const [area, setArea] = useState<string | null>(() => (c.areaKey ? readLocal(c.areaKey) : null))
  const saveLocal = (k: string | undefined, v: string | null) => {
    if (!k) return
    try {
      // vacío (no borrado) para que el cambio también llegue a la cuenta
      localStorage.setItem(k, v || '')
    } catch {
      // nada
    }
  }
  const chooseProfile = (id: string | null) => {
    saveLocal(c.profileKey, id)
    setProfile(id)
    openPage(null)
  }
  const chooseArea = (id: string | null) => {
    saveLocal(c.areaKey, id)
    setArea(id)
  }
  // Páginas que ve esta persona: las de su versión y, en el módulo 12, solo su área
  const pages = c.profiles
    ? c.pages.filter((p) => p.profile === profile && (p.group !== 'area' || p.area === area))
    : c.pages

  useEffect(() => {
    const t = window.setTimeout(() => {
      document.title = page && c.pages.length > 1 ? `${page.label} · ${c.title} · Legado Docente` : `${c.title} · Legado Docente`
    }, 50)
    return () => window.clearTimeout(t)
  }, [page, c])

  useEffect(() => {
    getCourseBySlug(c.slug).then((r) => setCourse((r.data as unknown as Course) || null))
  }, [c.slug])

  const requestPass = useCallback(async () => {
    if (!user) {
      setAccess('guest')
      return
    }
    try {
      const res = await fetch('/api/paquetes/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify({ package: c.pkg }),
      })
      if (res.ok) {
        const j = await res.json()
        await restoreAnswers(user.id, c)
        if (c.profiles) {
          setProfile(readLocal(c.profileKey))
          setArea(readLocal(c.areaKey))
        }
        setBase(j.base)
        setAccess('enrolled')
      } else {
        setAccess(res.status === 401 ? 'guest' : 'locked')
      }
    } catch {
      setAccess('locked')
    }
  }, [user, c])

  useEffect(() => {
    setAccess('checking')
    requestPass()
  }, [requestPass])

  useEffect(() => {
    if (access !== 'enrolled') return
    const t = window.setInterval(requestPass, 5 * 3600 * 1000)
    return () => window.clearInterval(t)
  }, [access, requestPass])

  useEffect(() => {
    if (!user || access !== 'enrolled') return
    const ids = new Set(c.pages.map((p) => p.lessonId))
    getUserLessonProgressList(user.id).then(({ data }) => setDone(new Set(data.filter((p) => p.completed && ids.has(p.lesson_id)).map((p) => p.lesson_id))))
  }, [user, access, c])

  useEffect(() => {
    if (!user || access !== 'enrolled') return
    const t = window.setInterval(() => pushAnswers(user.id, c), 5000)
    const onHide = () => document.visibilityState === 'hidden' && pushAnswers(user.id, c)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.clearInterval(t)
      document.removeEventListener('visibilitychange', onHide)
      pushAnswers(user.id, c)
    }
  }, [user, access, c])

  const openPage = (p: PackagePage | null) => {
    setPage(p)
    onPageChange(p ? p.slug : undefined)
    window.scrollTo({ top: 0 })
  }

  const markDone = async (p: PackagePage) => {
    if (!user) return
    setDone((d) => new Set(d).add(p.lessonId))
    await markLessonCompleted(user.id, p.lessonId)
  }

  const paymentUrl = (course as (Course & { payment_url?: string | null }) | null)?.payment_url || ''
  const buy = useCallback(() => {
    if (!user) {
      setAfterAuth('buy_course')
      setPendingPurchase(c.courseId)
      onOpenAuth('signup')
      return
    }
    if (paymentUrl) {
      setPendingPurchase(c.courseId)
      const w = window.open(paymentUrl, '_blank')
      if (!w) window.location.href = paymentUrl
    } else {
      const msg = encodeURIComponent(`Hola, quiero matricularme en el curso «${c.title}» de Legado Docente. Mi correo es ${user.email || ''}.`)
      window.open(`https://wa.me/${WHATSAPP}?text=${msg}`, '_blank')
    }
  }, [user, paymentUrl, onOpenAuth, c])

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
    const name = profileName || ''
    if (c.profiles && !profile && !page) {
      return (
        <>
          {nav}
          <ProfilePicker c={c} name={name} onPick={chooseProfile} />
          <Footer onNavigate={onNavigate} />
        </>
      )
    }
    // Un curso de una sola página se abre directamente
    const current = page || (pages.length === 1 ? pages[0] : null)
    const viewerPages = current && !pages.some((p) => p.slug === current.slug) ? [current] : pages
    return current ? (
      <PageViewer c={c} pages={viewerPages} base={base} page={current} done={done} onOpen={openPage} onDone={markDone} nav={nav} />
    ) : (
      <>
        {nav}
        <ClassroomHome
          c={c}
          pages={pages}
          done={done}
          onOpen={openPage}
          name={name}
          profile={c.profiles?.find((x) => x.id === profile) || null}
          onChangeProfile={() => chooseProfile(null)}
          area={area}
          onChooseArea={chooseArea}
        />
        <Footer onNavigate={onNavigate} />
      </>
    )
  }

  return (
    <>
      {nav}
      <Promo c={c} course={course} onBuy={buy} hasPaymentLink={Boolean(paymentUrl)} locked={access === 'locked'} />
      <Footer onNavigate={onNavigate} />
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Aula del curso (cursos con varias páginas)                          */
/* ------------------------------------------------------------------ */
const badge = (p: PackagePage, i: number) => {
  if (p.group === 'simulacro') return `S${p.label.replace(/\D/g, '')}`
  if (p.group === 'practica') return 'P'
  if (!p.group) return p.label.replace(/\D/g, '') || i
  return p.label.replace(/^Módulos? /, '').replace(' · su área', '').replace(/,? y |, /g, '·')
}

function ProfilePicker({ c, name, onPick }: { c: PackageCourse; name: string; onPick: (id: string) => void }) {
  return (
    <main className="pt-16 lg:pt-[76px] bg-[#F6F8FC] min-h-screen">
      <section className="text-white" style={{ background: 'linear-gradient(150deg, #0038DF 0%, #002299 100%)' }}>
        <div className="max-w-6xl mx-auto px-6 py-12 lg:py-16">
          <p className="text-sm font-bold text-[#E6C565]">Mi curso{name ? ` · ${name.split(' ')[0]}` : ''}</p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight">{c.title}</h1>
          <p className="mt-3 text-white/85 max-w-2xl">¿A qué cargo aspira? Elija su versión del curso. Puede cambiarla después desde su aula.</p>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-6 py-10 grid md:grid-cols-3 gap-5">
        {(c.profiles || []).map((p) => (
          <button
            key={p.id}
            onClick={() => onPick(p.id)}
            className="text-left rounded-2xl bg-white border-2 border-[#E2E8F0] hover:border-[#C99E32] p-6 shadow-xs hover:shadow-lg transition-all cursor-pointer flex flex-col"
          >
            <span className="text-xl font-extrabold text-[#0038DF]">{p.label}</span>
            <span className="mt-2 text-[15px] text-[#475569] leading-relaxed flex-1">{p.detail}</span>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#9C7316]">
              Elegir esta versión <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        ))}
      </section>
    </main>
  )
}

function AreaChooser({ c, onChoose }: { c: PackageCourse; onChoose: (id: string) => void }) {
  const areas = c.pages.filter((p) => p.group === 'area')
  const [sel, setSel] = useState('')
  return (
    <div className="px-5 py-4 bg-[#FFFBF0]">
      <p className="font-bold text-[#0038DF]">Módulo 12 · su área</p>
      <p className="text-sm text-[#64748B]">Elija el área en la que se presenta. Verá solo esa ruta y queda guardada en su cuenta.</p>
      <div className="mt-3 flex flex-col sm:flex-row gap-2">
        <label className="sr-only" htmlFor="ld-area">Área</label>
        <select
          id="ld-area"
          value={sel}
          onChange={(e) => setSel(e.target.value)}
          className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm font-bold text-[#1E293B] cursor-pointer"
        >
          <option value="">Elija su área…</option>
          {areas.map((a) => (
            <option key={a.area} value={a.area}>
              {a.title}
            </option>
          ))}
        </select>
        <button
          onClick={() => sel && onChoose(sel)}
          disabled={!sel}
          className="rounded-lg bg-[#0038DF] hover:bg-[#002299] disabled:opacity-50 px-4 py-2.5 text-sm font-bold text-white cursor-pointer"
        >
          Guardar mi área
        </button>
      </div>
    </div>
  )
}

function ClassroomHome({
  c,
  pages,
  done,
  onOpen,
  name,
  profile,
  onChangeProfile,
  area,
  onChooseArea,
}: {
  c: PackageCourse
  pages: PackagePage[]
  done: Set<string>
  onOpen: (p: PackagePage) => void
  name: string
  profile?: PackageProfile | null
  onChangeProfile?: () => void
  area?: string | null
  onChooseArea?: (id: string | null) => void
}) {
  const units = pages
  const needsArea = Boolean(c.areaKey && profile?.id === 'aula' && !area)
  const areaAfter = needsArea ? units.findIndex((p) => p.slug === 'aula-m12') : -1
  const completed = units.filter((p) => done.has(p.lessonId)).length
  const next = units.find((p) => !done.has(p.lessonId)) || units[units.length - 1]
  return (
    <main className="pt-16 lg:pt-[76px] bg-[#F6F8FC] min-h-screen">
      <section className="text-white" style={{ background: 'linear-gradient(150deg, #0038DF 0%, #002299 100%)' }}>
        <div className="max-w-6xl mx-auto px-6 py-12 lg:py-16 grid lg:grid-cols-[1fr_auto] gap-8 items-end">
          <div>
            <p className="text-sm font-bold text-[#E6C565]">Mi curso{name ? ` · ${name.split(' ')[0]}` : ''}</p>
            <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight">{c.title}</h1>
            <p className="mt-3 text-white/85 max-w-xl">
              {profile ? `Versión: ${profile.label}. ` : `${c.subtitle}. `}Su avance se guarda en su cuenta.
            </p>
            {profile && onChangeProfile && (
              <button onClick={onChangeProfile} className="mt-2 text-sm font-bold text-[#E6C565] underline underline-offset-4 cursor-pointer">
                Cambiar de versión
              </button>
            )}
            <button
              onClick={() => onOpen(next)}
              className="mt-7 btn-gold-cta btn-gold-pill px-7 py-3.5 font-extrabold text-[#1A1A1A] inline-flex items-center gap-2 cursor-pointer"
            >
              {completed === 0 ? `Empezar: ${next.label}` : `Continuar: ${next.label}`}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="lg:text-right">
            <p className="text-5xl font-extrabold">
              {completed}
              <span className="text-2xl text-white/70"> / {units.length}</span>
            </p>
            <p className="text-sm text-white/80">partes completadas</p>
            <div className="mt-3 h-2 w-56 rounded-full bg-white/15 overflow-hidden lg:ml-auto">
              <div className="h-full bg-[#E6C565] rounded-full" style={{ width: `${(completed / units.length) * 100}%` }} />
            </div>
          </div>
        </div>
      </section>
      <section className="max-w-4xl mx-auto px-6 py-10">
        <ol className="rounded-2xl bg-white border border-[#E2E8F0] divide-y divide-[#EEF2F7] overflow-hidden">
          {units.map((p, i) => {
            const ok = done.has(p.lessonId)
            return (
              <li key={p.slug}>
                {p.group === 'area' && onChooseArea && (
                  <button
                    onClick={() => onChooseArea(null)}
                    className="float-right mr-5 mt-4 text-xs font-bold text-[#9C7316] underline underline-offset-2 cursor-pointer"
                  >
                    Cambiar de área
                  </button>
                )}
                <button onClick={() => onOpen(p)} className="w-full text-left px-5 py-4 flex items-start gap-4 hover:bg-[#F8FAFC] cursor-pointer">
                  <span
                    className={`mt-0.5 w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-extrabold ${
                      ok ? 'bg-[#15803D] text-white' : 'bg-[#EEF2FF] text-[#0038DF]'
                    }`}
                  >
                    {ok ? <Check className="w-4 h-4" /> : i === 0 && p.slug === 'presentacion' ? <BookOpenText className="w-4 h-4" /> : badge(p, i)}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-bold text-[#0038DF]">
                      {p.label} · {p.title}
                    </span>
                    <span className="block text-sm text-[#64748B]">
                      {p.group === 'pendiente' && (
                        <span className="mr-1.5 inline-block rounded-full bg-[#FFF8E1] px-2 py-0.5 text-[11px] font-bold text-[#9C7316]">En revisión</span>
                      )}
                      {p.detail}
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#0038DF] mt-1.5 shrink-0" />
                </button>
                {i === areaAfter && onChooseArea && <AreaChooser c={c} onChoose={onChooseArea} />}
              </li>
            )
          })}
        </ol>
      </section>
    </main>
  )
}

function PageViewer({
  c,
  pages,
  base,
  page,
  done,
  onOpen,
  onDone,
  nav,
}: {
  c: PackageCourse
  pages: PackagePage[]
  base: string
  page: PackagePage
  done: Set<string>
  onOpen: (p: PackagePage | null) => void
  onDone: (p: PackagePage) => void
  nav: React.ReactNode
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [src, setSrc] = useState(base + page.file)
  const [loading, setLoading] = useState(true)
  const many = pages.length > 1

  useEffect(() => {
    const target = base + page.file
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
  }, [base, page])

  // Si la persona usa los enlaces internos (módulo siguiente, presentación), se refleja arriba y en la dirección.
  const onLoad = () => {
    setLoading(false)
    // El logo y la franja dorada ya están en la barra del curso: dentro del módulo se ocultan.
    try {
      const d = frame.current?.contentDocument
      if (d && !d.getElementById('ld-embebido')) {
        const st = d.createElement('style')
        st.id = 'ld-embebido'
        st.textContent =
          '.strip,a.logo,header .logo,header .ld-logo{display:none!important}header.site,header{top:0!important}header .top{justify-content:center!important}'
        d.head.appendChild(st)
      }
    } catch {
      // nada
    }
    try {
      const p = packagePageFromPath(c, frame.current?.contentWindow?.location?.pathname || '')
      if (p && p.slug !== page.slug) onOpen(p)
    } catch {
      // nada
    }
  }

  const idx = pages.findIndex((p) => p.slug === page.slug)
  const prev = idx > 0 ? pages[idx - 1] : null
  const next = idx >= 0 && idx < pages.length - 1 ? pages[idx + 1] : null
  const isDone = done.has(page.lessonId)
  const doneLabel = many ? (isDone ? 'Completado' : 'Marcar como completado') : isDone ? 'Curso completado' : 'Marcar el curso como completado'

  void nav
  return (
    <div className="min-h-screen bg-white">
      <div>
        {/* Una sola barra: el logo de Legado Docente y los controles del curso. Las pestañas del módulo van debajo. */}
        <div className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0] border-t-[3px] border-t-[#C99E32]">
          <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-14 flex items-center gap-2 sm:gap-3">
            <a href="/" aria-label="Legado Docente, inicio" className="shrink-0 flex items-center gap-2 pr-1 sm:pr-3 sm:border-r sm:border-[#E2E8F0]">
              <img src="/logo-icon.png" alt="" width={36} height={36} className="w-9 h-9" />
              <span className="hidden lg:block leading-none">
                <span className="block text-[15px] font-extrabold text-[#0038DF]">LEGADO DOCENTE</span>
                <span className="block text-[10px] italic font-medium text-[#9C7316] mt-0.5">«Aprende, comparte, deja huella»</span>
              </span>
            </a>
            {many ? (
              <>
                <button
                  onClick={() => onOpen(null)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0038DF] hover:text-[#002299] px-2 py-2 rounded-lg cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Mi curso</span>
                </button>
                <div className="relative">
                  <select
                    aria-label="Elegir parte del curso"
                    value={page.slug}
                    onChange={(e) => onOpen(pages.find((p) => p.slug === e.target.value) || null)}
                    className="appearance-none rounded-lg border border-[#E2E8F0] bg-white pl-3 pr-8 py-2 text-sm font-bold text-[#1E293B] max-w-[52vw] sm:max-w-none truncate cursor-pointer"
                  >
                    {pages.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.label} · {p.title}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none" />
                </div>
              </>
            ) : (
              <p className="px-2 text-sm font-extrabold text-[#1E293B] truncate">{c.title}</p>
            )}
            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => onDone(page)}
                disabled={isDone}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-bold cursor-pointer ${
                  isDone ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#0038DF] text-white hover:bg-[#002299]'
                }`}
              >
                <Check className="w-4 h-4" />
                <span className="hidden sm:inline">{doneLabel}</span>
              </button>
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
              <Loader2 className="w-6 h-6 animate-spin text-[#0038DF]" aria-label="Cargando" />
            </div>
          )}
          <iframe
            ref={frame}
            src={src}
            onLoad={onLoad}
            title={`${c.title}: ${page.title}`}
            allow="autoplay; fullscreen; clipboard-write"
            className="w-full border-0 block"
            style={{ height: many ? 'calc(100svh - 3.5rem - 3rem)' : 'calc(100svh - 3.5rem)' }}
          />
        </div>
        {many && (
          <div className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3 text-sm font-bold">
              {prev ? (
                <button onClick={() => onOpen(prev)} className="inline-flex items-center gap-1.5 text-[#0038DF] cursor-pointer">
                  <ArrowLeft className="w-4 h-4" /> {prev.label}
                </button>
              ) : (
                <span />
              )}
              {next && (
                <button onClick={() => onOpen(next)} className="inline-flex items-center gap-1.5 text-[#0038DF] cursor-pointer">
                  {next.label} <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Página pública: qué es, por qué importa y cómo matricularse          */
/* ------------------------------------------------------------------ */
function Promo({
  c,
  course,
  onBuy,
  hasPaymentLink,
  locked,
}: {
  c: PackageCourse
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
    <div className="rounded-3xl bg-white border-2 border-[#C99E32] p-7 sm:p-8 shadow-[0_20px_50px_-25px_rgba(0,34,153,0.35)]">
      <p className="text-sm font-bold text-[#9C7316]">Matrícula</p>
      <p className="mt-1 text-2xl font-extrabold text-[#0038DF] leading-tight">{c.title}</p>
      <p className="mt-3 text-4xl font-extrabold tracking-tight text-[#1E293B]">
        {priceText || <span className="text-2xl">Consulte el valor de la próxima cohorte</span>}
      </p>
      <ul className="mt-5 space-y-2.5 text-[15px] text-[#1E293B]">
        {c.includes.map((x) => (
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
        href={`mailto:info@legadodocente.com?subject=${encodeURIComponent(`Convenio: ${c.title}`)}`}
        className="mt-4 flex items-center justify-center gap-1.5 text-sm font-bold text-[#0038DF]"
      >
        <Mail className="w-4 h-4" /> ¿Es una institución o secretaría? Escríbanos
      </a>
    </div>
  )

  return (
    <main className="pt-16 lg:pt-[76px]">
      <section className="relative overflow-hidden text-white" style={{ background: 'linear-gradient(150deg, #0038DF 0%, #002299 100%)' }}>
        <div className="max-w-[1280px] mx-auto px-6 sm:px-10 py-14 lg:py-20 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
          <div>
            <p className="text-sm font-bold text-[#E6C565]">{c.kicker}</p>
            <h1 className="mt-3 text-[2.4rem] sm:text-[3.4rem] font-extrabold leading-[1.05] tracking-tight">{c.title}</h1>
            <p className="mt-3 text-lg italic text-[#E6C565]">{c.tagline}</p>
            <p className="mt-5 text-lg text-white/90 leading-relaxed max-w-xl">{c.description}</p>
            {locked && (
              <p className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-sm">
                <Lock className="w-4 h-4" /> Su cuenta aún no tiene este curso. Matricúlese para abrirlo.
              </p>
            )}
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <button
                onClick={onBuy}
                className="btn-gold-cta btn-gold-pill px-8 py-4 text-base font-extrabold text-[#1A1A1A] inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                {ctaText} <ArrowRight className="w-4 h-4" />
              </button>
              <a href="#modulos" className="px-8 py-4 rounded-full border-[1.5px] border-white/45 hover:bg-white/10 text-white text-base font-bold text-center">
                Ver los módulos
              </a>
            </div>
            <dl className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-5">
              {c.stats.map(([v, l]) => (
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
          <div className="rounded-3xl bg-white/[0.07] border border-[#E6C565]/60 p-6 sm:p-7">
            <p className="text-sm font-bold text-[#E6C565]">{c.subtitle}</p>
            <ol className="mt-4 space-y-3">
              {c.modules.map((m) => (
                <li key={m.n} className="flex gap-3">
                  <span className="text-xs font-extrabold text-[#E6C565] w-16 shrink-0 pt-0.5">{m.n.replace('Módulo', 'Mód.')}</span>
                  <span className="flex-1 text-[15px] font-bold leading-snug">{m.t}</span>
                  <span className="text-xs text-white/70 shrink-0 pt-0.5">{m.h}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 bg-white">
        <div className="max-w-[1180px] mx-auto">
          <p className="text-sm font-bold text-[#9C7316]">Por qué importa</p>
          <div className="mt-8 grid md:grid-cols-3 gap-5">
            {c.why.map((e) => (
              <article key={e.t} className="rounded-2xl border border-[#E2E8F0] p-6">
                <h3 className="text-lg font-extrabold text-[#1E293B] leading-snug">{e.t}</h3>
                <p className="mt-3 text-[15px] text-[#475569] leading-relaxed">{e.d}</p>
              </article>
            ))}
          </div>
          <div className="mt-14 grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0038DF]">Al terminar, usted podrá…</h2>
              <ul className="mt-7 space-y-3.5">
                {c.goals.map((m) => (
                  <li key={m} className="flex gap-3 text-[16px] text-[#1E293B] leading-snug">
                    <span className="mt-1 w-5 h-5 rounded-full bg-[#C99E32] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    {m}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-[#FFFBF0] border border-[#F0E3BC] p-7 self-start">
              <p className="font-extrabold text-[#1E293B]">¿Para quién es?</p>
              <p className="mt-2 text-[15px] text-[#475569] leading-relaxed">{c.audience}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="modulos" className="px-6 py-20 bg-[#F6F8FC] scroll-mt-20">
        <div className="max-w-[1180px] mx-auto">
          <p className="text-sm font-bold text-[#9C7316]">La ruta</p>
          <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0038DF]">
            {c.modulesHeading || `${c.modules.length} módulos, ${c.hours} horas`}
          </h2>
          <ol className="mt-10 grid md:grid-cols-2 gap-4">
            {c.modules.map((m) => (
              <li key={m.n} className="rounded-2xl bg-white border border-[#E2E8F0] p-5">
                <p className="text-xs font-bold text-[#9C7316]">
                  {m.n} · {m.h}
                </p>
                <p className="mt-1 font-extrabold text-[#0038DF] leading-snug">{m.t}</p>
                <p className="mt-1.5 text-sm text-[#64748B] leading-relaxed">{m.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-6 py-20 bg-white">
        <div className="max-w-[1180px] mx-auto grid lg:grid-cols-[1.15fr_1fr] gap-12 items-start">
          <div>
            <p className="text-sm font-bold text-[#9C7316]">Cómo funciona</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0038DF]">Así se aprende en este curso</h2>
            <div className="mt-8 space-y-6">
              {c.how.map(({ t, d }) => (
                <div key={t} className="flex gap-4">
                  <span className="w-2 rounded-full bg-[#C99E32] shrink-0" />
                  <div>
                    <p className="font-extrabold text-[#1E293B]">{t}</p>
                    <p className="text-[15px] text-[#475569] leading-relaxed">{d}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-10 rounded-2xl bg-[#F6F8FC] border border-[#E2E8F0] p-6">
              <p className="font-extrabold text-[#1E293B] flex items-center gap-2">
                <Laptop className="w-5 h-5 text-[#0038DF]" /> Lo que necesita
              </p>
              <p className="mt-2 text-[15px] text-[#475569]">
                Celular o computador con internet. El curso se abre dentro de su aula virtual y su avance queda guardado en su cuenta.
              </p>
            </div>
          </div>
          <div className="lg:sticky lg:top-24">{buyBox}</div>
        </div>
      </section>

      <section className="px-6 py-20 bg-[#F6F8FC]">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0038DF]">Preguntas frecuentes</h2>
          <div className="mt-8 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            {c.faq.map(([q, a], i) => (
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
