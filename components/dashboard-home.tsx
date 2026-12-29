'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Brain, Calendar, CheckCircle2, ClipboardCheck, Loader2, Target } from 'lucide-react'
import type { EnrollmentWithCourse } from '@/services/enrollments'
import type { CourseWithHierarchy } from '@/types/database'
import { getCourseBySlug } from '@/services/courses'
import { MODULE_GUIDES } from '@/lib/module-content'
import { calendarLink } from '@/lib/calendar'

const INGRESO_ID = '2aac8ece-e71b-4c7c-99be-9b4fe37879da'

/** Encuentros en vivo del curso de ingreso, en orden de fecha. */
const SESSIONS = Object.entries(MODULE_GUIDES)
  .flatMap(([id, g]) => (g.sesiones || []).map((s) => ({ ...s, module: Number(id.match(/^les-m(\d+)/)?.[1] || 0) })))
  .sort((a, b) => a.inicio.localeCompare(b.inicio))

const cleanStep = (t: string) => t.replace(/^paso\s+\d+\s*[·:.-]\s*/i, '')
const cleanModule = (t: string) => t.replace(/\s*\(\d+\s*horas?\)\s*$/i, '')

interface Row {
  course: CourseWithHierarchy
  done: number
  total: number
  next?: { title: string; module: string }
}

/** Inicio del aula: retomar el curso, próximos encuentros y accesos directos. */
export default function DashboardHome({
  name,
  userId,
  enrollments,
  loading,
  isEnrolled,
  onOpenCourse,
  onOpenTab,
  onNavigate,
}: {
  name: string
  userId?: string
  enrollments: EnrollmentWithCourse[]
  loading: boolean
  isEnrolled: boolean
  onOpenCourse: (slug: string) => void
  onOpenTab: (tab: string) => void
  onNavigate: (view: string) => void
}) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const slugs = useMemo(() => enrollments.map((e) => e.course?.slug).filter(Boolean).join('|'), [enrollments])

  useEffect(() => {
    if (loading) return
    let alive = true
    Promise.all(
      slugs
        .split('|')
        .filter(Boolean)
        .map(async (slug) => {
          const { data } = await getCourseBySlug(slug, userId)
          if (!data) return null
          const all = data.modules.flatMap((m) => m.lessons.map((l) => ({ m, l })))
          const next = all.find((x) => !x.l.progress?.completed)
          return {
            course: data,
            total: all.length,
            done: all.filter((x) => x.l.progress?.completed).length,
            next: next ? { title: cleanStep(next.l.title), module: cleanModule(next.m.title) } : undefined,
          } as Row
        })
    ).then((r) => alive && setRows(r.filter((x): x is Row => Boolean(x))))
    return () => {
      alive = false
    }
  }, [slugs, userId, loading])

  const first = name.split(' ')[0]
  // Primero el curso que ya empezó y no ha terminado
  const sorted = [...(rows || [])].sort((a, b) => {
    const w = (r: Row) => (r.done > 0 && r.done < r.total ? 0 : r.done === 0 ? 1 : 2)
    return w(a) - w(b)
  })
  const main = sorted[0]
  const others = sorted.slice(1)
  const hasIngreso = enrollments.some((e) => e.course_id === INGRESO_ID)
  const upcoming = hasIngreso ? SESSIONS.filter((s) => new Date(s.fin).getTime() > Date.now()).slice(0, 3) : []
  const pct = (r: Row) => (r.total ? Math.round((r.done / r.total) * 100) : 0)
  const card = 'rounded-2xl bg-white border border-[#E2E8F0]'

  return (
    <div className="space-y-6">
      <h1 className="text-[28px] sm:text-4xl font-extrabold tracking-tight text-[#002299]">Hola, {first}</h1>

      {loading || rows === null ? (
        <div className={`${card} p-14 grid place-items-center`}>
          <Loader2 className="w-6 h-6 animate-spin text-[#0038DF]" aria-label="Cargando" />
        </div>
      ) : main ? (
        <section className="rounded-3xl bg-[#0038DF] text-white p-6 sm:p-9 grid lg:grid-cols-[1fr_auto] gap-8 items-end">
          <div>
            <p className="font-bold text-[#E6C565]">{main.done === 0 ? 'Empiece aquí' : main.next ? 'Continúe donde quedó' : 'Curso terminado'}</p>
            <h2 className="mt-2 text-2xl sm:text-[34px] font-extrabold leading-tight tracking-tight">{main.next?.title || main.course.title}</h2>
            <p className="mt-2 text-white/85 text-[16px]">{main.next ? main.next.module : 'Ya completó todas las actividades. Descargue su certificado desde el curso.'}</p>
            <button
              onClick={() => onOpenCourse(main.course.slug)}
              className="mt-6 btn-gold-cta btn-gold-pill px-7 py-3.5 text-base font-extrabold text-[#1A1A1A] inline-flex items-center gap-2 cursor-pointer"
            >
              {main.done === 0 ? 'Empezar' : main.next ? 'Continuar' : 'Abrir el curso'} <ArrowRight className="w-5 h-5" />
            </button>
          </div>
          <div className="lg:w-64">
            <p className="text-5xl font-extrabold tracking-tight">{pct(main)} %</p>
            <div className="mt-3 h-2.5 rounded-full bg-white/20 overflow-hidden">
              <div className="h-full rounded-full bg-[#E6C565]" style={{ width: `${pct(main)}%` }} />
            </div>
            <p className="mt-2 text-[15px] text-white/85">
              {main.done} de {main.total} actividades
            </p>
          </div>
        </section>
      ) : (
        <section className={`${card} p-6 sm:p-9`}>
          <h2 className="text-2xl font-extrabold text-[#1E293B]">
            {isEnrolled ? 'Todavía no tiene cursos en su aula' : 'Conozca su nivel antes de matricularse'}
          </h2>
          <p className="mt-2 text-[16px] text-[#475569] max-w-[62ch] leading-relaxed">
            {isEnrolled
              ? 'Abra el catálogo para ver las rutas disponibles.'
              : 'Presente la prueba diagnóstica gratuita. Le muestra qué competencias domina y por dónde conviene empezar.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {!isEnrolled && (
              <button onClick={() => onNavigate('exam')} className="btn-gold-cta btn-gold-pill px-6 py-3 font-extrabold text-[#1A1A1A] cursor-pointer">
                Presentar la prueba gratuita
              </button>
            )}
            <button onClick={() => onNavigate('courses')} className="rounded-full border-2 border-[#0038DF] px-6 py-3 font-bold text-[#0038DF] cursor-pointer">
              Ver los cursos
            </button>
          </div>
        </section>
      )}

      <div className="grid lg:grid-cols-[1.25fr_1fr] gap-6 items-start">
        <div className="space-y-6">
          {others.length > 0 && (
            <section className={`${card} p-5 sm:p-6`}>
              <h2 className="text-lg font-extrabold text-[#002299]">Sus otras rutas</h2>
              <ul className="mt-2 divide-y divide-[#EEF2F7]">
                {others.map((r) => (
                  <li key={r.course.id}>
                    <button onClick={() => onOpenCourse(r.course.slug)} className="w-full flex items-center gap-4 py-3.5 text-left cursor-pointer group">
                      <span className="flex-1 min-w-0">
                        <span className="block font-bold text-[#1E293B] leading-snug group-hover:text-[#0038DF]">{r.course.title}</span>
                        <span className="mt-2 flex items-center gap-3">
                          <span className="flex-1 max-w-56 h-2 rounded-full bg-[#E9EEF7] overflow-hidden">
                            <span className="block h-full bg-[#C99E32] rounded-full" style={{ width: `${pct(r)}%` }} />
                          </span>
                          <span className="text-[14px] font-semibold text-[#64748B]">{pct(r)} %</span>
                        </span>
                      </span>
                      {r.total > 0 && r.done === r.total ? <CheckCircle2 className="w-5 h-5 text-[#16A34A]" /> : <ArrowRight className="w-5 h-5 text-[#94A3B8] group-hover:text-[#0038DF]" />}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className={`${card} p-5 sm:p-6`}>
            <h2 className="text-lg font-extrabold text-[#002299]">Para practicar</h2>
            <ul className="mt-2 divide-y divide-[#EEF2F7]">
              {[
                { icon: Target, t: 'Simulador', d: 'Preguntas como las del concurso, con explicación.', go: () => onNavigate('exam') },
                { icon: Brain, t: 'Mentor pedagógico', d: 'Pregúntele por una norma o por un caso de su institución.', go: () => onOpenTab('ai') },
                { icon: ClipboardCheck, t: 'Mis resultados', d: 'Cómo va por competencia y en qué insistir.', go: () => onOpenTab('analytics') },
              ].map((x) => (
                <li key={x.t}>
                  <button onClick={x.go} className="w-full flex items-center gap-4 py-3.5 text-left cursor-pointer group">
                    <x.icon className="w-6 h-6 shrink-0 text-[#0038DF]" />
                    <span className="flex-1">
                      <span className="block font-bold text-[#1E293B] group-hover:text-[#0038DF]">{x.t}</span>
                      <span className="block text-[15px] text-[#64748B]">{x.d}</span>
                    </span>
                    <ArrowRight className="w-5 h-5 text-[#94A3B8] group-hover:text-[#0038DF]" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {upcoming.length > 0 && (
          <section className={`${card} p-5 sm:p-6`}>
            <h2 className="text-lg font-extrabold text-[#002299]">Próximos encuentros en vivo</h2>
            <ol className="mt-2 divide-y divide-[#EEF2F7]">
              {upcoming.map((s) => {
                const d = new Date(s.inicio)
                const opt = { timeZone: 'America/Bogota' } as const
                return (
                  <li key={s.inicio} className="flex gap-4 py-4">
                    <span className="w-14 shrink-0 text-center">
                      <span className="block text-[26px] leading-none font-extrabold text-[#0038DF]">{d.toLocaleDateString('es-CO', { day: 'numeric', ...opt })}</span>
                      <span className="block mt-1 text-[14px] font-semibold text-[#64748B]">{d.toLocaleDateString('es-CO', { month: 'short', ...opt })}</span>
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-bold text-[#1E293B] leading-snug">
                        Módulo {s.module}. {s.nombre}
                      </span>
                      <span className="block text-[15px] text-[#64748B] first-letter:uppercase">{s.texto.replace(/ \d+ de \w+ de \d{4}/, '')}</span>
                      <a
                        href={calendarLink(`Módulo ${s.module}. ${s.nombre}`, s.inicio, s.fin)}
                        target="_blank"
                        rel="noopener"
                        className="mt-1 inline-flex items-center gap-1.5 text-[14.5px] font-bold text-[#0038DF] hover:underline"
                      >
                        <Calendar className="w-4 h-4" /> Agregar a mi calendario
                      </a>
                    </span>
                  </li>
                )
              })}
            </ol>
          </section>
        )}
      </div>
    </div>
  )
}
