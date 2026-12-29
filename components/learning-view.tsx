'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Download,
  Eye,
  FileText,
  Lock,
  Menu,
  Play,
  Printer,
  Sparkles,
  Target,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { useCourse } from '@/hooks/use-course'
import { updateLessonProgress, markLessonCompleted } from '@/services/progress'
import { getMaterialAccess } from '@/services/materials'
import { issueCourseCertificate, CertificateWithCourse } from '@/services/certificates'
import VideoPlayer from '@/components/video-player'
import LessonExam, { examNameFor } from '@/components/lesson-exam'
import PdfViewerModal, { PdfPages, downloadPdf } from '@/components/pdf-viewer'
import ReadingNotebook from '@/components/reading-notebook'
import { useNotebook } from '@/components/use-notebook'
import { NOTEBOOKS } from '@/lib/notebooks'
import { APUNTES } from '@/services/notebooks'
import ModuleActivity, { hasActivity } from '@/components/module-activity'
import { stepTypeOf, stepGuideFor, lessonThumbnail, StepType } from '@/lib/lesson-steps'
import type { CourseWithHierarchy, Material } from '@/types/database'
import MaTechChat from '@/components/matech-chat'

/** En el celular, el recorrido se desliza hasta el paso abierto. */
function keepInView(el: HTMLLIElement | null) {
  const list = el?.parentElement
  if (el && list && list.scrollWidth > list.clientWidth) list.scrollLeft = el.offsetLeft - list.offsetLeft - 16
}

type CourseLesson = CourseWithHierarchy['modules'][number]['lessons'][number]

/** Enlace para agregar un encuentro a Google Calendar. */
function calendarLink(title: string, start: string, end: string) {
  const f = (d: string) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, '')
  const q = new URLSearchParams({ action: 'TEMPLATE', text: `Legado Docente. ${title}`, dates: `${f(start)}/${f(end)}`, details: 'Entre a su aula en legadodocente.com para conectarse.' })
  return `https://calendar.google.com/calendar/render?${q}`
}

function formatMinutes(seconds?: number | null) {
  const m = Math.max(1, Math.round((seconds || 1800) / 60))
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  return m % 60 ? `${h} h ${m % 60} min` : `${h} ${h === 1 ? 'hora' : 'horas'}`
}

interface LearningProps {
  onNavigate: (view: string) => void
  courseSlug?: string
  onOpenAuth?: () => void
  initialLessonId?: string
  onLessonChange?: (lessonId: string) => void
}

export default function LearningView({
  onNavigate,
  courseSlug = 'curso-preparacion-ingreso-carrera-docente-140h',
  onOpenAuth,
  initialLessonId,
  onLessonChange,
}: LearningProps) {
  const { user, profile, isAuthenticated, role } = useAuth()
  const { course, loading, error, isEnrolled, refetch } = useCourse(
    courseSlug,
    user?.id
  )

  const hasCourseAccess = isEnrolled || role === 'admin' || role === 'instructor'

  const [activeModuleId, setActiveModuleId] = useState<string | null>(null)
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null)
  const [showAI, setShowAI] = useState(false)
  const [outlineOpen, setOutlineOpen] = useState(false)
  const [downloadingMatId, setDownloadingMatId] = useState<string | null>(null)
  const [materialError, setMaterialError] = useState<string | null>(null)
  const [viewer, setViewer] = useState<{ url: string; title: string } | null>(null)
  const [readingUrl, setReadingUrl] = useState<string | null>(null)

  // Certificado modal
  const [certModalOpen, setCertModalOpen] = useState(false)
  const [certNotice, setCertNotice] = useState<string | null>(null)
  const [issuedCert, setIssuedCert] = useState<CertificateWithCourse | null>(null)
  const [issuingCert, setIssuingCert] = useState(false)

  // Estado para desplegar o plegar módulos individualmente (acordeón interactivo)
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({})

  // Toggle de un módulo individual
  const toggleModule = (modId: string) => {
    setExpandedModules((prev) => {
      const isCurrentlyOpen =
        prev[modId] !== undefined ? prev[modId] : modId === activeModuleId
      return {
        ...prev,
        [modId]: !isCurrentlyOpen,
      }
    })
  }

  // Asegurar que el módulo activo esté desplegado al seleccionarlo
  useEffect(() => {
    if (activeModuleId) {
      setExpandedModules((prev) => ({
        ...prev,
        [activeModuleId]: true,
      }))
    }
  }, [activeModuleId])

  // Seleccionar primer módulo y primera lección disponible al cambiar de curso
  useEffect(() => {
    if (course && course.modules.length > 0) {
      const wanted = initialLessonId
        ? course.modules.find((m) => m.lessons.some((l) => l.id === initialLessonId))
        : null
      if (wanted) {
        setActiveModuleId(wanted.id)
        setActiveLessonId(initialLessonId!)
        return
      }
      // Sin paso en la dirección: se retoma en la primera actividad pendiente
      const all = course.modules.flatMap((m) => m.lessons.map((l) => ({ m: m.id, l })))
      const pending = all.find((x) => !x.l.progress?.completed) || all[0]
      setActiveModuleId((prev) => (course.modules.some((m) => m.id === prev) ? prev : pending?.m || course.modules[0].id))
      if (pending) setActiveLessonId((prev) => (all.some((x) => x.l.id === prev) ? prev : pending.l.id))
    }
  }, [course])

  // Obtener módulo y lección activos
  const activeModule = useMemo(() => {
    if (!course) return null
    return course.modules.find((m) => m.id === activeModuleId) || course.modules[0] || null
  }, [course, activeModuleId])

  const activeLesson = useMemo(() => {
    if (!activeModule) return null
    return (
      activeModule.lessons.find((l) => l.id === activeLessonId) ||
      activeModule.lessons[0] ||
      null
    )
  }, [activeModule, activeLessonId])

  // Tipo de paso (simulacro, video, lectura, taller) y su guía
  const stepType: StepType = stepTypeOf(activeLesson)
  const stepGuide = stepGuideFor(activeLesson)
  const examName = examNameFor(activeLesson?.title, activeModule?.title)
  const orderedLessons = useMemo(
    () => (course ? course.modules.flatMap((m) => m.lessons.map((l) => ({ lesson: l, moduleId: m.id }))) : []),
    [course]
  )
  const nextStep = useMemo(() => {
    const i = orderedLessons.findIndex((x) => x.lesson.id === activeLesson?.id)
    return i >= 0 ? orderedLessons[i + 1] || null : null
  }, [orderedLessons, activeLesson])

  const goToLesson = (moduleId: string, lessonId: string) => {
    setActiveModuleId(moduleId)
    setActiveLessonId(lessonId)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // La URL sigue a la lección abierta (/cursos/pilcd/m0-v1)
  useEffect(() => {
    if (activeLesson?.id) onLessonChange?.(activeLesson.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLesson?.id])

  // En los pasos de lectura, el PDF se muestra directamente en la página
  useEffect(() => {
    let alive = true
    setReadingUrl(null)
    const mat = activeLesson?.materials?.[0]
    if (stepType === 'reading' && mat && hasCourseAccess) {
      getMaterialAccess(mat, true).then(({ url }) => alive && setReadingUrl(url))
    }
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLesson?.id, stepType, hasCourseAccess])

  // Apuntes libres de cada paso: se guardan solos en la cuenta
  const apuntes = useNotebook(user?.id, activeLesson?.id ? `${activeLesson.id}${APUNTES}` : null)
  const note = apuntes.answers.apuntes || ''

  // Solo estudiantes matriculados manualmente por un Administrador (o docentes/admins) pueden ver el contenido
  const isCurrentLessonLocked = !hasCourseAccess

  // Manejar guardado silencioso de progreso de video (sin recargar la vista)
  const handleVideoProgress = async (watchedSeconds: number, totalSeconds: number) => {
    if (!user || !activeLesson || isCurrentLessonLocked) return
    const isFinished = watchedSeconds >= totalSeconds * 0.9

    await updateLessonProgress(user.id, activeLesson.id, {
      watched_seconds: watchedSeconds,
      last_position_seconds: watchedSeconds,
      completed: isFinished,
    })

    if (isFinished && !activeLesson.progress?.completed) {
      await refetch()
    }
  }

  // Marcar manualmente como completada
  const handleMarkComplete = async () => {
    if (!user || !activeLesson) {
      if (!isAuthenticated) onOpenAuth?.()
      return
    }
    if (!hasCourseAccess) return
    await markLessonCompleted(user.id, activeLesson.id)
    await refetch()
  }

  // Emitir o abrir certificado del curso
  const handleOpenCertificate = async () => {
    if (!user || !course || !hasCourseAccess) {
      if (!isAuthenticated) onOpenAuth?.()
      return
    }
    setIssuingCert(true)
    setCertNotice(null)
    const { data, error: certErr } = await issueCourseCertificate(user.id, course.id)
    setIssuingCert(false)
    if (data) {
      setIssuedCert(data)
      setCertModalOpen(true)
    } else if (certErr) {
      setCertNotice(certErr.message)
    }
  }

  // Descarga segura de material (requiere matrícula activa o rol docente/admin)
  const handleDownloadMaterial = async (mat: Material) => {
    setMaterialError(null)
    if (!hasCourseAccess) {
      setMaterialError(
        'Acceso restringido: Un administrador debe activar su matrícula manualmente para descargar los recursos de este curso.'
      )
      return
    }
    setDownloadingMatId(mat.id)

    const { url, error: err } = await getMaterialAccess(mat, true)
    setDownloadingMatId(null)

    if (err || !url) {
      setMaterialError(err?.message || 'No tiene permisos para abrir este archivo')
      return
    }

    setViewer({ url, title: mat.title })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center p-8">
          <div className="w-12 h-12 rounded-2xl bg-primary/20 text-primary flex items-center justify-center mx-auto mb-4 animate-spin">
            <Sparkles className="w-6 h-6" />
          </div>
          <p className="font-display font-medium text-foreground text-sm">
            Cargando contenido del curso...
          </p>
        </div>
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-md w-full p-8 rounded-3xl glass border border-rose-500/20 text-center">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-4" />
          <h2 className="font-display font-bold text-lg text-foreground mb-2">
            Error al cargar el curso
          </h2>
          <p className="text-xs text-muted-foreground mb-6 leading-relaxed">
            {error || 'No fue posible encontrar el curso seleccionado.'}
          </p>
          <button
            onClick={() => onNavigate('courses')}
            className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold"
          >
            Volver al catálogo
          </button>
        </div>
      </div>
    )
  }

  const totalLessons = course.stats?.totalLessons || 0
  const completedLessons = course.stats?.completedLessons || 0
  const percentComplete = course.stats?.percentComplete || 0
  const lessonMaterials = activeLesson?.materials || []

  const moduleNumber = (t?: string | null, fallback?: number) => (t || '').match(/m[oó]dulo\s+(\d+)/i)?.[1] ?? String(fallback ?? '')
  const moduleName = (t?: string | null) => (t || '').replace(/^m[oó]dulo\s+\d+\s*[:·.-]\s*/i, '').replace(/\s*\(\d+\s*horas?\)\s*$/i, '')
  const stepName = (t?: string | null) => (t || '').replace(/^paso\s+\d+\s*[·:.-]\s*/i, '')
  const stepNumber = (t?: string | null) => (t || '').match(/^paso\s+(\d+)/i)?.[1] || null
  const stepIcon = (t: StepType, cls: string) =>
    t === 'exam' ? (
      <ClipboardCheck className={cls} />
    ) : t === 'reading' ? (
      <BookOpen className={cls} />
    ) : t === 'workshop' ? (
      <Users className={cls} />
    ) : t === 'video' ? (
      <Play className={`${cls} fill-current`} />
    ) : (
      <Target className={cls} />
    )

  // Pasos del módulo abierto: los videos se agrupan en un solo paso
  const steps: { key: string; label: string; type: StepType; lessons: CourseLesson[] }[] = []
  for (const l of (activeModule?.lessons || []) as CourseLesson[]) {
    const type = stepTypeOf(l)
    const n = stepNumber(l.title)
    const same = n ? steps.find((s) => s.key === n) : null
    if (same) same.lessons.push(l)
    else {
      const label = !n
        ? stepName(l.title)
        : type === 'exam'
          ? /entrada/i.test(l.title) ? 'Simulacro de entrada' : 'Simulacro de salida'
          : type === 'video' ? 'Videos' : type === 'reading' ? 'Lectura' : type === 'workshop' ? 'Encuentro y taller' : stepName(l.title)
      steps.push({ key: n || l.id, label, type, lessons: [l] })
    }
  }
  const activeStep = steps.find((s) => s.lessons.some((l) => l.id === activeLesson?.id))
  const videoList = activeStep?.type === 'video' && activeStep.lessons.length > 1 ? activeStep.lessons : []
  const activity = hasActivity(activeLesson?.id)

  // El contenido interactivo puede pedir otra parte del módulo (por ejemplo, «ir al simulacro de salida»)
  const goToPart = (view: string) => {
    const find = (re: RegExp) => activeModule?.lessons.find((l) => re.test(l.title))
    const target =
      view === 'entrada' ? find(/simulacro de entrada/i)
      : view === 'salida' || view === 'resultados' ? find(/simulacro de salida/i)
      : view === 'videos' ? activeModule?.lessons.find((l) => stepTypeOf(l) === 'video')
      : view === 'lectura' || view === 'repaso' ? find(/lectura/i)
      : view === 'encuentro' || view === 'taller' ? find(/taller/i)
      : activeModule?.lessons[0]
    if (target && activeModule) goToLesson(activeModule.id, target.id)
  }

  const outline = (
    <nav aria-label="Contenido del curso" className="py-2">
      {course.modules.map((mod, modIdx) => {
        const open = expandedModules[mod.id] !== undefined ? expandedModules[mod.id] : mod.id === activeModuleId
        const doneCount = mod.lessons.filter((l) => l.progress?.completed).length
        const total = mod.lessons.length
        const isActive = mod.id === activeModule?.id
        return (
          <div key={mod.id} className="border-b border-[#EEF2F7] last:border-0">
            <button
              type="button"
              onClick={() => toggleModule(mod.id)}
              aria-expanded={open}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-[#F6F8FC] cursor-pointer"
            >
              <span
                className={`w-9 h-9 shrink-0 rounded-xl grid place-items-center text-[15px] font-extrabold ${
                  total > 0 && doneCount === total
                    ? 'bg-[#DCFCE7] text-[#15803D]'
                    : isActive
                      ? 'bg-[#0038DF] text-white'
                      : 'bg-[#EEF2FF] text-[#0038DF]'
                }`}
              >
                {total > 0 && doneCount === total ? <CheckCircle2 className="w-5 h-5" /> : moduleNumber(mod.title, modIdx)}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14.5px] font-bold text-[#1E293B] leading-snug">{moduleName(mod.title)}</span>
                <span className="block text-[13px] text-[#64748B]">{total ? `${doneCount} de ${total} actividades` : 'Se abrirá pronto'}</span>
              </span>
              <ChevronDown className={`w-4 h-4 shrink-0 text-[#94A3B8] transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && total > 0 && (
              <ul className="pb-3 pl-4 pr-3">
                {mod.lessons.map((lesson) => {
                  const current = lesson.id === activeLesson?.id
                  const t = stepTypeOf(lesson)
                  return (
                    <li key={lesson.id}>
                      <button
                        onClick={() => {
                          goToLesson(mod.id, lesson.id)
                          setOutlineOpen(false)
                        }}
                        aria-current={current ? 'step' : undefined}
                        className={`w-full flex items-start gap-3 rounded-xl px-3 py-2.5 text-left cursor-pointer ${
                          current ? 'bg-[#EEF2FF]' : 'hover:bg-[#F6F8FC]'
                        } ${hasCourseAccess ? '' : 'opacity-60'}`}
                      >
                        <span className={`mt-0.5 shrink-0 ${lesson.progress?.completed ? 'text-[#16A34A]' : current ? 'text-[#0038DF]' : 'text-[#94A3B8]'}`}>
                          {lesson.progress?.completed ? (
                            <CheckCircle2 className="w-[18px] h-[18px]" />
                          ) : !hasCourseAccess ? (
                            <Lock className="w-[18px] h-[18px]" />
                          ) : (
                            stepIcon(t, 'w-[18px] h-[18px]')
                          )}
                        </span>
                        <span className={`text-[14px] leading-snug ${current ? 'font-bold text-[#0038DF]' : 'text-[#334155]'}`}>{stepName(lesson.title)}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )
      })}
    </nav>
  )

  const readingGuide = activeLesson?.materials?.[0]
  const cardCls = 'rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-7'

  return (
    <div className="min-h-screen bg-[#F6F8FC]">
      {/* Barra única del aula */}
      <header className="sticky top-0 z-40 h-14 bg-white border-b border-[#E2E8F0]">
        <div className="h-full max-w-[1480px] mx-auto px-3 sm:px-5 flex items-center gap-2 sm:gap-4">
          <button onClick={() => onNavigate('dashboard')} className="flex items-center gap-2 cursor-pointer shrink-0" title="Volver a mi aula">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-icon.png" alt="" className="w-9 h-9" />
            <span className="hidden sm:block text-left leading-none">
              <span className="block text-[15px] font-extrabold text-[#0038DF]">LEGADO DOCENTE</span>
              <span className="block text-[12.5px] text-[#64748B] mt-0.5">Volver a mi aula</span>
            </span>
          </button>
          <button
            onClick={() => setOutlineOpen(true)}
            className="lg:hidden flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-2 text-[14px] font-bold text-[#1E293B] cursor-pointer"
          >
            <Menu className="w-4 h-4 text-[#0038DF]" />
            <span className="truncate">Módulo {moduleNumber(activeModule?.title)}</span>
          </button>
          <p className="hidden lg:block flex-1 min-w-0 truncate text-[15px] font-bold text-[#1E293B]">{course.title}</p>
          <div className="flex items-center gap-2 shrink-0">
            {hasCourseAccess && (
              <div className="hidden md:flex items-center gap-2.5" title={`${completedLessons} de ${totalLessons} actividades`}>
                <div className="w-28 h-2 rounded-full bg-[#E9EEF7] overflow-hidden">
                  <div className="h-full bg-[#C99E32] rounded-full" style={{ width: `${percentComplete}%` }} />
                </div>
                <span className="text-[14px] font-bold text-[#475569] tabular-nums">{percentComplete} %</span>
              </div>
            )}
            <button
              onClick={() => setShowAI(!showAI)}
              aria-pressed={showAI}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[14px] font-bold cursor-pointer ${
                showAI ? 'bg-[#0038DF] text-white' : 'bg-[#EEF2FF] text-[#0038DF] hover:bg-[#E0E7FF]'
              }`}
            >
              <Brain className="w-4 h-4" />
              <span className="hidden sm:inline">Mentor IA</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1480px] mx-auto lg:grid lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="hidden lg:block border-r border-[#E2E8F0] bg-white">
          <div className="sticky top-14 max-h-[calc(100svh-3.5rem)] overflow-y-auto">
            {outline}
            {isEnrolled && (
              <div className="p-4 border-t border-[#EEF2F7]">
                <button
                  onClick={handleOpenCertificate}
                  disabled={issuingCert}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#E6C565] bg-[#FFFBF0] px-4 py-2.5 text-[14px] font-bold text-[#7A5B10] cursor-pointer"
                >
                  <Award className="w-4 h-4 text-[#C99E32]" />
                  {issuingCert ? 'Generando…' : 'Mi certificado'}
                </button>
                {certNotice && <p className="mt-2 text-[13.5px] leading-snug text-[#7A5B10]">{certNotice}</p>}
              </div>
            )}
          </div>
        </aside>

        {outlineOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Contenido del curso">
            <button className="absolute inset-0 bg-[#0B1333]/50" aria-label="Cerrar" onClick={() => setOutlineOpen(false)} />
            <div className="relative w-[88%] max-w-sm bg-white h-full overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-[#E2E8F0] px-4 h-14 flex items-center justify-between">
                <p className="font-extrabold text-[#1E293B]">Contenido del curso</p>
                <button onClick={() => setOutlineOpen(false)} aria-label="Cerrar" className="p-2 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {outline}
              {isEnrolled && (
                <button onClick={handleOpenCertificate} className="m-4 inline-flex items-center gap-2 text-[14px] font-bold text-[#7A5B10] cursor-pointer">
                  <Award className="w-4 h-4 text-[#C99E32]" /> Mi certificado
                </button>
              )}
              {certNotice && <p className="px-4 pb-6 text-[13.5px] text-[#7A5B10]">{certNotice}</p>}
            </div>
          </div>
        )}

        <main className="min-w-0 px-4 sm:px-7 py-6 sm:py-8">
          <div className="max-w-[1040px] mx-auto space-y-6">
            {/* Dónde está: módulo, paso y recorrido */}
            <div>
              <p className="text-[15px] font-semibold text-[#64748B]">
                Módulo {moduleNumber(activeModule?.title)}. {moduleName(activeModule?.title)}
              </p>
              <h1 className="mt-1 text-[26px] sm:text-[34px] font-extrabold tracking-tight text-[#002299] leading-tight">
                {stepName(activeLesson?.title) || course.title}
              </h1>
              {steps.length > 1 && (
                <ol className="mt-5 flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
                  {steps.map((s, i) => {
                    const on = s === activeStep
                    const ok = s.lessons.every((l) => l.progress?.completed)
                    return (
                      <li key={s.key} ref={on ? keepInView : undefined} className="flex-1 min-w-[132px]">
                        <button
                          onClick={() => activeModule && goToLesson(activeModule.id, (s.lessons.find((l) => !l.progress?.completed) || s.lessons[0]).id)}
                          aria-current={on ? 'step' : undefined}
                          className={`w-full h-full text-left rounded-xl px-3 py-2.5 border-2 cursor-pointer transition-colors ${
                            on ? 'border-[#0038DF] bg-white' : 'border-transparent bg-white hover:border-[#D5DEF5]'
                          }`}
                        >
                          <span className={`flex items-center gap-2 text-[13px] font-bold ${ok ? 'text-[#15803D]' : on ? 'text-[#0038DF]' : 'text-[#64748B]'}`}>
                            {ok ? <CheckCircle2 className="w-4 h-4" /> : stepIcon(s.type, 'w-4 h-4')}
                            {stepNumber(s.lessons[0].title) ? `Paso ${stepNumber(s.lessons[0].title)}` : `Extra ${i - steps.filter((x) => stepNumber(x.lessons[0].title)).length + 1}`}
                          </span>
                          <span className={`block mt-0.5 text-[14px] leading-snug ${on ? 'font-extrabold text-[#1E293B]' : 'font-semibold text-[#475569]'}`}>{s.label}</span>
                        </button>
                      </li>
                    )
                  })}
                </ol>
              )}
            </div>

            <AnimatePresence>
              {showAI && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <MaTechChat
                    courseId={course.id}
                    courseTitle={course.title}
                    studentName={profile?.first_name || profile?.full_name || 'Profe'}
                    lessonContext={activeLesson ? { id: activeLesson.id, title: activeLesson.title, moduleTitle: activeModule?.title } : undefined}
                    compact={true}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actividad del paso */}
            {isCurrentLessonLocked ? (
              <div className={`${cardCls} text-center py-14`}>
                <Lock className="w-10 h-10 mx-auto text-[#C99E32]" />
                <h2 className="mt-4 text-xl font-extrabold text-[#002299]">Este contenido es para docentes matriculados</h2>
                <p className="mt-2 text-[#475569] max-w-md mx-auto">
                  {isAuthenticated
                    ? `Su cuenta ${user?.email || ''} todavía no tiene la matrícula activa. La activamos en cuanto se confirme su inscripción.`
                    : 'Inicie sesión con la cuenta que usó al matricularse.'}
                </p>
                <button
                  onClick={() => (isAuthenticated ? onNavigate('dashboard') : onOpenAuth?.())}
                  className="mt-6 btn-gold-cta btn-gold-pill px-7 py-3 font-extrabold text-[#1A1A1A] cursor-pointer"
                >
                  {isAuthenticated ? 'Ir a mi aula' : 'Iniciar sesión'}
                </button>
              </div>
            ) : examName ? (
              <LessonExam key={activeLesson?.id} examName={examName} userKey={user?.id || null} onFinished={handleMarkComplete} />
            ) : (
              <>
                {stepType === 'workshop' && stepGuide.sesiones && (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {stepGuide.sesiones.map((s) => (
                      <div key={s.inicio} className="rounded-2xl bg-[#002299] text-white p-5 sm:p-6 flex flex-col">
                        <p className="flex items-center gap-2 font-bold text-[#E6C565]">
                          <Calendar className="w-4 h-4" /> {s.nombre}
                        </p>
                        <p className="mt-2 text-[17px] font-bold leading-snug first-letter:uppercase">{s.texto}</p>
                        <p className="mt-1 text-[14.5px] text-white/80 flex-1">
                          {new Date(s.fin).getTime() < Date.now()
                            ? 'Este encuentro ya pasó. Haga las actividades a su ritmo.'
                            : 'El enlace para conectarse se publica aquí antes del encuentro.'}
                        </p>
                        {new Date(s.fin).getTime() >= Date.now() && (
                          <a
                            href={calendarLink(`${s.nombre}. Módulo ${moduleNumber(activeModule?.title)}: ${moduleName(activeModule?.title)}`, s.inicio, s.fin)}
                            target="_blank"
                            rel="noopener"
                            className="mt-4 self-start rounded-lg bg-white/12 hover:bg-white/20 px-4 py-2 text-[14px] font-bold"
                          >
                            Agregar a mi calendario
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {activity && activeLesson && !(stepType === 'video' && activeLesson.video_id) && (
                  <ModuleActivity key={activeLesson.id} lessonId={activeLesson.id} userId={user?.id} onGo={goToPart} />
                )}
                {stepType === 'video' && !(activity && !activeLesson?.video_id) && (
                  <div>
                    <VideoPlayer
                      key={activeLesson?.id}
                      onNext={nextStep ? () => goToLesson(nextStep.moduleId, nextStep.lesson.id) : undefined}
                      nextLabel={nextStep ? (stepTypeOf(nextStep.lesson) === 'video' ? 'Siguiente video' : 'Siguiente paso') : undefined}
                      videoProvider={activeLesson?.video_provider}
                      videoId={activeLesson?.video_id}
                      title={activeLesson?.title}
                      thumbnailUrl={lessonThumbnail(activeLesson as any) || course.thumbnail_url}
                      durationSeconds={activeLesson?.duration_seconds || 2400}
                      initialPositionSeconds={activeLesson?.progress?.last_position_seconds || 0}
                      onProgress={handleVideoProgress}
                      onEnded={handleMarkComplete}
                    />
                    {activeLesson?.description && <p className="mt-4 text-[16px] text-[#334155] leading-relaxed max-w-[75ch]">{activeLesson.description}</p>}
                  </div>
                )}
                {videoList.length > 1 && (
                  <section aria-label="Videos de este paso">
                    <h2 className="text-lg font-extrabold text-[#002299]">Videos de este módulo</h2>
                    <div className="mt-3 grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                      {videoList.map((l) => {
                        const on = l.id === activeLesson?.id
                        const thumb = lessonThumbnail(l as any)
                        return (
                          <button
                            key={l.id}
                            onClick={() => activeModule && goToLesson(activeModule.id, l.id)}
                            aria-current={on ? 'true' : undefined}
                            className={`text-left rounded-xl overflow-hidden bg-white border-2 cursor-pointer transition-colors ${on ? 'border-[#0038DF]' : 'border-[#E2E8F0] hover:border-[#B9C7F5]'}`}
                          >
                            <span className="relative block aspect-video bg-[#E0E7FF]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              {thumb && <img src={thumb} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />}
                              {!thumb && <Play className="absolute inset-0 m-auto w-8 h-8 text-[#0038DF]" />}
                              <span className="absolute right-2 bottom-2 rounded-md bg-[#0B1333]/80 text-white text-[12.5px] font-bold px-1.5 py-0.5 tabular-nums">
                                {Math.floor((l.duration_seconds || 0) / 60)}:{String((l.duration_seconds || 0) % 60).padStart(2, '0')}
                              </span>
                              {l.progress?.completed && <CheckCircle2 className="absolute left-2 top-2 w-6 h-6 text-white fill-[#16A34A]" />}
                            </span>
                            <span className={`block px-3 py-2.5 text-[14.5px] leading-snug ${on ? 'font-extrabold text-[#0038DF]' : 'font-bold text-[#1E293B]'}`}>
                              {stepName(l.title).replace(/^video\s+\d+\s*[:·.-]\s*/i, '')}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </section>
                )}
                {!activity && stepType === 'other' && <p className={cardCls}>Esta actividad se abrirá pronto.</p>}
                {stepType === 'reading' && readingGuide && (
                  <details className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden" open={!activity}>
                    <summary className="flex items-center gap-3 px-5 sm:px-7 py-4 cursor-pointer list-none">
                      <FileText className="w-5 h-5 text-[#0038DF] shrink-0" />
                      <span className="flex-1 min-w-0">
                        <span className="block font-extrabold text-[#1E293B]">Guía de fuentes oficiales, en PDF</span>
                        <span className="block text-[14.5px] text-[#64748B]">Lecturas sugeridas para consultar las normas en su fuente. Lea lo que necesite según su cargo.</span>
                      </span>
                      <ChevronDown className="w-5 h-5 text-[#94A3B8]" />
                    </summary>
                    {readingUrl ? (
                      <PdfPages url={readingUrl} title={readingGuide.title} maxHeight="75vh" onFullscreen={() => setViewer({ url: readingUrl, title: readingGuide.title || 'Material de lectura' })} />
                    ) : (
                      <p className="p-8 text-center text-[#64748B]">Abriendo la lectura…</p>
                    )}
                  </details>
                )}
                {stepType === 'reading' && activeLesson?.id && NOTEBOOKS[activeLesson.id] && (
                  <ReadingNotebook notebook={NOTEBOOKS[activeLesson.id]} userId={user?.id} studentName={profile?.full_name || undefined} />
                )}
              </>
            )}

            {/* Qué hacer en este paso */}
            <section className={cardCls}>
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg font-extrabold text-[#002299]">Qué hacer en este paso</h2>
                <span className="inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-[#64748B] shrink-0">
                  <Clock className="w-4 h-4 text-[#C99E32]" />
                  {formatMinutes(activeLesson?.duration_seconds)}
                </span>
              </div>
              <p className="mt-2 text-[16px] text-[#334155] leading-relaxed max-w-[75ch]">{stepGuide.objetivo}</p>
              <ol className="mt-4 space-y-3">
                {stepGuide.tareas.map((t, i) => (
                  <li key={i} className="flex gap-3 text-[16px] text-[#1E293B] leading-relaxed">
                    <span className="mt-0.5 w-6 h-6 shrink-0 rounded-full bg-[#EEF2FF] text-[#0038DF] text-[13px] font-extrabold grid place-items-center">{i + 1}</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ol>
              {(stepGuide.producto || (stepGuide.cuando && !stepGuide.sesiones)) && (
                <dl className="mt-5 pt-4 border-t border-[#EEF2F7] grid sm:grid-cols-2 gap-x-8 gap-y-3 text-[15.5px]">
                  {stepGuide.producto && (
                    <div>
                      <dt className="font-bold text-[#7A5B10]">Lo que le queda</dt>
                      <dd className="text-[#334155] leading-relaxed">{stepGuide.producto}</dd>
                    </div>
                  )}
                  {stepGuide.cuando && !stepGuide.sesiones && (
                    <div>
                      <dt className="font-bold text-[#7A5B10]">Cuándo</dt>
                      <dd className="text-[#334155] leading-relaxed">{stepGuide.cuando}</dd>
                    </div>
                  )}
                </dl>
              )}
            </section>

            {lessonMaterials.length > 0 && stepType !== 'reading' && (
              <section className={cardCls}>
                <h2 className="text-lg font-extrabold text-[#002299]">Documentos de apoyo</h2>
                {materialError && <p className="mt-2 text-[#B42318]">{materialError}</p>}
                <ul className="mt-3 divide-y divide-[#EEF2F7]">
                  {lessonMaterials.map((mat) => (
                    <li key={mat.id} className="py-3 flex flex-wrap items-center gap-3">
                      <FileText className="w-5 h-5 text-[#0038DF] shrink-0" />
                      <span className="flex-1 min-w-[180px] font-semibold text-[#1E293B] leading-snug">{mat.title}</span>
                      {hasCourseAccess && (
                        <span className="flex items-center gap-2">
                          <button
                            onClick={() => handleDownloadMaterial(mat)}
                            disabled={downloadingMatId === mat.id}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0038DF] hover:bg-[#002299] text-white text-[14px] font-bold cursor-pointer"
                          >
                            <Eye className="w-4 h-4" /> {downloadingMatId === mat.id ? 'Abriendo…' : 'Ver'}
                          </button>
                          <button
                            onClick={async () => {
                              const { url } = await getMaterialAccess(mat, true)
                              if (url) await downloadPdf(url, mat.title)
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CBD5E1] text-[#0038DF] text-[14px] font-bold cursor-pointer"
                          >
                            <Download className="w-4 h-4" /> Descargar
                          </button>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {hasCourseAccess && (
              <section className={cardCls}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-[#002299]">Mis apuntes</h2>
                  <span className="text-[14px] text-[#64748B]">
                    {apuntes.status === 'saving'
                      ? 'Guardando…'
                      : apuntes.status === 'saved'
                        ? 'Guardados en su cuenta'
                        : apuntes.status === 'offline'
                          ? 'Sin conexión: se guardarán al volver'
                          : 'Se guardan solos'}
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={note}
                  onChange={(e) => apuntes.setAnswer('apuntes', e.target.value)}
                  onBlur={() => void apuntes.flush()}
                  aria-label="Mis apuntes de este paso"
                  placeholder="Escriba aquí sus ideas, los artículos clave o lo que quiera recordar para la prueba."
                  className="mt-3 w-full p-4 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0] focus:border-[#0038DF] text-[16px] text-[#1E293B] outline-none resize-y leading-relaxed placeholder-[#64748B]"
                />
              </section>
            )}

            {/* Avanzar */}
            {hasCourseAccess && (
              <div className="flex flex-col sm:flex-row gap-3 pb-10">
                <button
                  onClick={handleMarkComplete}
                  disabled={Boolean(activeLesson?.progress?.completed)}
                  className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-[15.5px] font-extrabold ${
                    activeLesson?.progress?.completed ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-white border-2 border-[#C99E32] text-[#7A5B10] hover:bg-[#FFFBF0] cursor-pointer'
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5" />
                  {activeLesson?.progress?.completed ? 'Completado' : 'Marcar como completado'}
                </button>
                {nextStep ? (
                  <button
                    onClick={() => goToLesson(nextStep.moduleId, nextStep.lesson.id)}
                    className="flex-[1.4] min-w-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0038DF] hover:bg-[#002299] px-5 py-3.5 text-[15.5px] font-extrabold text-white cursor-pointer"
                  >
                    <span className="truncate">Siguiente: {stepName(nextStep.lesson.title)}</span>
                    <ArrowRight className="w-5 h-5 shrink-0" />
                  </button>
                ) : (
                  <button
                    onClick={() => onNavigate('exam')}
                    className="flex-[1.4] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0038DF] hover:bg-[#002299] px-5 py-3.5 text-[15.5px] font-extrabold text-white cursor-pointer"
                  >
                    Practicar en el simulador <ArrowRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {viewer && <PdfViewerModal url={viewer.url} title={viewer.title} onClose={() => setViewer(null)} />}

      {/* Modal de Certificado Oficial */}
      <AnimatePresence>
        {certModalOpen && issuedCert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl rounded-3xl bg-white border-2 border-[#C99E32] shadow-2xl p-8 text-center space-y-6"
            >
              <button
                onClick={() => setCertModalOpen(false)}
                className="absolute top-5 right-5 p-2 rounded-xl text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-16 h-16 rounded-2xl bg-[#C99E32]/15 text-[#C99E32] border border-[#C99E32]/30 flex items-center justify-center mx-auto">
                <Award className="w-9 h-9" />
              </div>

              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#9C7316]">
                  Certificación Académica Verificada • Legado Docente Colombia
                </p>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0038DF]">
                  Certificado de Formación Docente
                </h2>
              </div>

              <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                <p className="text-xs text-[#64748B]">Se otorga el presente certificado a:</p>
                <p className="font-display font-bold text-xl text-[#0038DF]">
                  {profile?.full_name || user?.email || 'Docente Aspirante'}
                </p>
                <p className="text-xs text-[#64748B]">
                  Por cursar y aprobar satisfactoriamente el programa de formación:
                </p>
                <p className="font-display font-extrabold text-base text-[#1E293B]">{course.title}</p>
                <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-[11px] text-[#64748B] font-mono">
                  <span>Intensidad: {course.duration_hours || 140} horas</span>
                  <span>•</span>
                  <span>Código: {issuedCert.certificate_number}</span>
                  <span>•</span>
                  <span>
                    Fecha: {new Date(issuedCert.issued_at).toLocaleDateString('es-CO')}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href={issuedCert.pdf_url || `/api/certificates/${issuedCert.certificate_number}/pdf`}
                  target="_blank"
                  rel="noopener"
                  className="btn-gold-cta btn-gold-pill px-6 py-2.5 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <Printer className="w-4 h-4" /> Descargar certificado (PDF)
                </a>
                <button
                  onClick={() => setCertModalOpen(false)}
                  className="px-6 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs font-bold text-[#1E293B] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
