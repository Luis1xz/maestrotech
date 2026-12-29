'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ExternalLink, Loader2 } from 'lucide-react'
import { authHeaders } from '@/lib/platform-state-client'
import { MODULE_ACTIVITIES } from '@/lib/module-content'
import { PACKAGE_COURSES } from '@/lib/package-courses'
import { pushAnswers, restoreAnswers } from '@/lib/package-answers'
import { EMBED_FLOW_CSS, EMBED_FULL_CSS } from '@/lib/embed-style'

const COURSE = PACKAGE_COURSES.find((c) => c.pkg === 'ingreso')!
const AREAS = COURSE.pages.filter((p) => p.group === 'area')

export const hasActivity = (lessonId?: string | null) => Boolean(lessonId && MODULE_ACTIVITIES[lessonId])

/* El pase dura varias horas: se pide una vez por persona y sirve para todos los pasos. */
let pass: { user: string; base: string; at: number } | null = null
async function getBase(userId: string): Promise<string> {
  if (pass && pass.user === userId && Date.now() - pass.at < 4 * 3600 * 1000) return pass.base
  const res = await fetch('/api/paquetes/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
    body: JSON.stringify({ package: 'ingreso' }),
  })
  const j = await res.json().catch(() => ({}))
  if (!res.ok || !j.base) throw new Error(j.error || 'No se pudo abrir la actividad.')
  await restoreAnswers(userId, COURSE)
  pass = { user: userId, base: j.base, at: Date.now() }
  return j.base
}

/** Cambia la vista dentro de la página (una dirección relativa se resolvería contra el aula, no contra la página). */
const goHash = (win: Window, v: string) => win.location.replace(`${win.location.href.split('#')[0]}#${v}`)

const readArea = () => {
  try {
    return localStorage.getItem(COURSE.areaKey || '') || ''
  } catch {
    return ''
  }
}

/**
 * Actividad interactiva del módulo (lectura, repaso, encuentros, taller, cápsulas o ruta por área) dentro del paso.
 * Usa las páginas del paquete con el estilo de la plataforma; lo que se escribe queda en la cuenta.
 */
export default function ModuleActivity({
  lessonId,
  userId,
  onGo,
}: {
  lessonId: string
  userId?: string | null
  /** El contenido pide otra parte del módulo (entrada, videos, lectura, taller, salida…) */
  onGo?: (view: string) => void
}) {
  const def = MODULE_ACTIVITIES[lessonId]
  const isArea = def?.slug === 'area'
  const [area, setArea] = useState('')
  const [pick, setPick] = useState('')
  const [base, setBase] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [view, setView] = useState(def?.views[0]?.[0] || '')
  const [height, setHeight] = useState(700)
  const frame = useRef<HTMLIFrameElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const viewRef = useRef(view)
  const goRef = useRef(onGo)
  goRef.current = onGo

  const page = isArea ? AREAS.find((p) => p.area === area) : COURSE.pages.find((p) => p.slug === def?.slug)

  useEffect(() => {
    const first = MODULE_ACTIVITIES[lessonId]?.views[0]?.[0] || ''
    viewRef.current = first
    setView(first)
    setReady(false)
    setError(null)
    if (!userId) return
    let alive = true
    getBase(userId)
      .then((b) => {
        if (!alive) return
        setArea(readArea())
        setBase(b)
      })
      .catch((e) => alive && setError(e.message))
    return () => {
      alive = false
    }
  }, [lessonId, userId])

  useEffect(() => {
    if (!userId || !base) return
    const save = () => void pushAnswers(userId, COURSE)
    const t = window.setInterval(save, 5000)
    const onHide = () => document.visibilityState === 'hidden' && save()
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.clearInterval(t)
      document.removeEventListener('visibilitychange', onHide)
      save()
    }
  }, [userId, base])

  const src = useMemo(() => {
    if (!base || !page) return null
    const v = MODULE_ACTIVITIES[lessonId]?.views[0]?.[0]
    return `${base}${page.file}${v ? `#${v}` : ''}`
  }, [base, page, lessonId])

  useEffect(() => setReady(false), [src])

  const onLoad = useCallback(() => {
    const win = frame.current?.contentWindow
    const doc = frame.current?.contentDocument
    if (!win || !doc?.body || !def) return
    const style = doc.createElement('style')
    style.textContent = def.full ? EMBED_FULL_CSS : EMBED_FLOW_CSS
    doc.head.appendChild(style)
    // Lo que se escribe sí llega a la cuenta: el aviso original hablaba solo del dispositivo.
    const tidy = () => {
      doc.querySelectorAll('textarea[placeholder*="este dispositivo"]').forEach((t) => {
        const el = t as HTMLTextAreaElement
        el.placeholder = el.placeholder.replace(/(Solo queda|Se guarda) en este dispositivo/i, 'Se guarda en su cuenta')
      })
    }
    tidy()
    const allowed = def.views.map((v) => v[0])
    win.addEventListener('hashchange', () => {
      const v = win.location.hash.slice(1).split('-')[0]
      tidy()
      if (def.full) return
      if (allowed.includes(v)) {
        if (v !== viewRef.current) {
          viewRef.current = v
          setView(v)
          top.current?.scrollIntoView({ block: 'start' })
        }
      } else if (v) {
        goHash(win, viewRef.current)
        goRef.current?.(v)
      }
    })
    if (!def.full) {
      const measure = () => setHeight(Math.max(320, Math.ceil(doc.body.getBoundingClientRect().height)))
      const Observer = (win as unknown as { ResizeObserver: typeof ResizeObserver }).ResizeObserver || ResizeObserver
      new Observer(measure).observe(doc.body)
      measure()
    }
    setReady(true)
  }, [def])

  const show = (v: string) => {
    viewRef.current = v
    setView(v)
    if (frame.current?.contentWindow) goHash(frame.current.contentWindow, v)
  }

  const chooseArea = (id: string) => {
    try {
      localStorage.setItem(COURSE.areaKey || '', id)
    } catch {
      // sin almacenamiento
    }
    setArea(id)
    if (userId) void pushAnswers(userId, COURSE)
  }

  if (!def) return null
  if (error) return <div className="rounded-2xl bg-white border border-[#E2E8F0] p-8 text-center text-[#475569]">{error}</div>

  if (isArea && base && !page) {
    return (
      <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold text-[#002299]">¿A qué área aspira?</h2>
        <p className="mt-2 text-[#475569]">Verá solo la ruta de su área. La elección queda en su cuenta y puede cambiarla cuando quiera.</p>
        <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {AREAS.map((a) => (
            <button
              key={a.area}
              onClick={() => setPick(a.area!)}
              aria-pressed={pick === a.area}
              className={`text-left rounded-xl border-2 px-4 py-3 text-[15px] font-bold cursor-pointer transition-colors ${
                pick === a.area ? 'border-[#0038DF] bg-[#EEF2FF] text-[#0038DF]' : 'border-[#E2E8F0] text-[#1E293B] hover:border-[#B9C7F5]'
              }`}
            >
              {a.title}
            </button>
          ))}
        </div>
        <button
          onClick={() => pick && chooseArea(pick)}
          disabled={!pick}
          className="mt-6 btn-gold-cta btn-gold-pill px-7 py-3 font-extrabold text-[#1A1A1A] disabled:opacity-50 cursor-pointer"
        >
          Abrir la ruta de mi área
        </button>
      </div>
    )
  }

  return (
    <div ref={top} className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden scroll-mt-20">
      {(def.views.length > 1 || def.full) && (
        <div className="flex flex-wrap items-center gap-2 px-4 sm:px-6 py-3 border-b border-[#E2E8F0]">
          {def.full ? (
            <p className="font-bold text-[#1E293B] text-[15px]">{page?.title}</p>
          ) : (
            <div role="tablist" className="inline-flex flex-wrap rounded-xl bg-[#F1F5F9] p-1">
              {def.views.map(([v, label]) => (
                <button
                  key={v}
                  role="tab"
                  aria-selected={view === v}
                  onClick={() => show(v)}
                  className={`rounded-lg px-4 py-2 text-[14.5px] font-bold cursor-pointer transition-colors ${
                    view === v ? 'bg-white text-[#0038DF] shadow-sm' : 'text-[#475569] hover:text-[#1E293B]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          {def.full && (
            <span className="ml-auto flex items-center gap-4 text-sm font-bold text-[#0038DF]">
              {isArea && (
                <button onClick={() => setArea('')} className="hover:underline cursor-pointer">
                  Cambiar de área
                </button>
              )}
              {src && (
                <a href={src} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 hover:underline">
                  <ExternalLink className="w-4 h-4" /> Pantalla completa
                </a>
              )}
            </span>
          )}
        </div>
      )}
      <div className="relative" style={{ minHeight: 320 }}>
        {!ready && (
          <div className="absolute inset-0 grid place-items-center bg-white z-10">
            <Loader2 className="w-6 h-6 animate-spin text-[#0038DF]" aria-label="Cargando" />
          </div>
        )}
        {src && (
          <iframe
            key={src}
            ref={frame}
            src={src}
            onLoad={onLoad}
            title={page?.title || 'Actividad del módulo'}
            allow="autoplay; fullscreen; clipboard-write"
            className="w-full border-0 block"
            style={{ height: def.full ? 'max(560px, calc(100svh - 9rem))' : height }}
          />
        )}
      </div>
    </div>
  )
}
