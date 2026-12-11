'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  Play,
  BookOpen,
  Brain,
  FileText,
  CheckCircle2,
  Lock,
  Clock,
  ChevronRight,
  ChevronDown,
  Star,
  Download,
  Zap,
  AlertCircle,
  Sparkles,
  Award,
  PenTool,
  Save,
  X,
  Printer,
  ClipboardCheck,
  Users,
  Calendar,
  ArrowRight,
  Eye,
  Target,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { useCourse } from '@/hooks/use-course'
import { updateLessonProgress, markLessonCompleted } from '@/services/progress'
import { getMaterialAccess } from '@/services/materials'
import { issueCourseCertificate, CertificateWithCourse } from '@/services/certificates'
import VideoPlayer from '@/components/video-player'
import LessonExam, { examNameFor } from '@/components/lesson-exam'
import PdfViewerModal, { PdfPages } from '@/components/pdf-viewer'
import { stepTypeOf, stepGuideFor, STEP_LABELS, lessonThumbnail, StepType } from '@/lib/lesson-steps'
import { Material } from '@/types/database'
import MaTechChat from '@/components/matech-chat'

interface LearningProps {
  onNavigate: (view: string) => void
  courseSlug?: string
  onOpenAuth?: () => void
  initialLessonId?: string
  onLessonChange?: (lessonId: string) => void
}

const AI_SUGGESTIONS = [
  'Explícame la diferencia entre Piaget y Vygotsky',
  '¿Cómo se evalúa el Decreto 1278 en la prueba CNSC?',
  '¿Cómo aplico la pedagogía crítica en mi clase?',
  'Crea un quiz rápido sobre esta lección',
]

function buildContextualAIResponse(question: string, lessonTitle?: string, courseTitle?: string): string {
  const q = question.toLowerCase()
  if (q.includes('piaget') || q.includes('vygotsky')) {
    return 'En las pruebas CNSC/ICFES, la diferencia clave radica en el origen del aprendizaje: para Jean Piaget (Constructivismo Psicogenético), el desarrollo cognitivo ocurre de adentro hacia afuera por etapas evolutivas mediante asimilación y acomodación. En cambio, para Lev Vygotsky (Constructivismo Social), el aprendizaje precede al desarrollo a través de la interacción social y el andamiaje en la Zona de Desarrollo Próximo (ZDP).'
  }
  if (q.includes('1278') || q.includes('decreto') || q.includes('escalafón') || q.includes('cnsc')) {
    return 'El Decreto Ley 1278 de 2002 rige el Estatuto de Profesionalización Docente. En el concurso CNSC se evalúa mediante casos situacionales donde debes priorizar: 1) El debido proceso pedagógico (Ley 115 y Decreto 1290), 2) La evaluación formativa continua, y 3) La articulación con el PEI y el Gobierno Escolar.'
  }
  if (q.includes('crítica') || q.includes('freire') || q.includes('clase')) {
    return 'Desde la Pedagogía Crítica de Paulo Freire, aplicar este enfoque en el aula implica reemplazar la "educación bancaria" (memorística y unidireccional) por una educación problematizadora y dialógica, vinculando los contenidos curriculares con las problemáticas reales de la comunidad educativa.'
  }
  if (q.includes('quiz') || q.includes('pregunta')) {
    return `¡Claro! Pregunta de entrenamiento sobre "${lessonTitle || 'esta unidad'}": Si un estudiante presenta dificultades persistentes para alcanzar un desempeño básico, según el Decreto 1290 la acción pedagógica correcta del docente es: A) Reprobarlo inmediatamente, B) Diseñar e implementar planes de apoyo y superación continua durante el periodo, C) Reducir la exigencia curricular. Respuesta correcta: B (evaluación formativa y continua).`
  }
  return `Sobre "${lessonTitle || courseTitle || 'esta sesión'}": En el marco de competencias del Ministerio de Educación Nacional (MEN), recuerda analizar siempre el contexto institucional (PEI), privilegiar la mediación pedagógica dialógica y garantizar el enfoque inclusivo (DUA - Decreto 1421). ¿Deseas profundizar en algún caso situacional o descargar la guía PDF de apoyo?`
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
  const [aiInput, setAiInput] = useState('')
  const [aiChat, setAiChat] = useState([
    {
      role: 'ai',
      text: '¡Hola profe! Soy MaTech, tu Tutor IA pedagógico de Legado Docente. Estoy conectado al contenido de esta lección y a las guías oficiales del curso. ¿Qué duda pedagógica o normativa deseas resolver?',
    },
  ])
  const [note, setNote] = useState('')
  const [noteSaved, setNoteSaved] = useState(false)
  const [downloadingMatId, setDownloadingMatId] = useState<string | null>(null)
  const [materialError, setMaterialError] = useState<string | null>(null)
  const [viewer, setViewer] = useState<{ url: string; title: string } | null>(null)
  const [readingUrl, setReadingUrl] = useState<string | null>(null)

  // Certificado modal
  const [certModalOpen, setCertModalOpen] = useState(false)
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

  // Desplegar todos los módulos
  const expandAllModules = () => {
    if (!course) return
    const allOpen: Record<string, boolean> = {}
    course.modules.forEach((m) => {
      allOpen[m.id] = true
    })
    setExpandedModules(allOpen)
  }

  // Plegar todos los módulos
  const collapseAllModules = () => {
    if (!course) return
    const allClosed: Record<string, boolean> = {}
    course.modules.forEach((m) => {
      allClosed[m.id] = false
    })
    setExpandedModules(allClosed)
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
      const firstMod = course.modules[0]
      setActiveModuleId((prev) =>
        course.modules.some((m) => m.id === prev) ? prev : firstMod.id
      )
      if (firstMod.lessons.length > 0) {
        setActiveLessonId((prev) => {
          const allLessons = course.modules.flatMap((m) => m.lessons)
          return allLessons.some((l) => l.id === prev) ? prev : firstMod.lessons[0].id
        })
      }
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

  // Todos los materiales del curso (combinando la lección activa + el resto del curso para acceso total)
  const allCourseMaterials = useMemo(() => {
    if (!course) return []
    const map = new Map<string, Material & { lessonTitle?: string }>()
    for (const mod of course.modules) {
      for (const les of mod.lessons) {
        for (const mat of les.materials || []) {
          if (!map.has(mat.id)) {
            map.set(mat.id, { ...mat, lessonTitle: les.title })
          }
        }
      }
    }
    return Array.from(map.values())
  }, [course])

  // Cargar notas guardadas para la lección activa
  useEffect(() => {
    if (!activeLesson?.id || typeof window === 'undefined') return
    const saved = window.localStorage.getItem(`maestro_note_${activeLesson.id}`)
    setNote(saved || '')
    setNoteSaved(false)
  }, [activeLesson?.id])

  const handleSaveNote = () => {
    if (!activeLesson?.id || typeof window === 'undefined') return
    window.localStorage.setItem(`maestro_note_${activeLesson.id}`, note)
    setNoteSaved(true)
    setTimeout(() => setNoteSaved(false), 2000)
  }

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
    const { data } = await issueCourseCertificate(user.id, course.id)
    setIssuingCert(false)
    if (data) {
      setIssuedCert(data)
      setCertModalOpen(true)
    }
  }

  // Descarga segura de material (requiere matrícula activa o rol docente/admin)
  const handleDownloadMaterial = async (mat: Material) => {
    setMaterialError(null)
    if (!hasCourseAccess) {
      setMaterialError(
        'Acceso restringido: Un administrador debe activar tu matrícula manualmente para descargar los recursos de este curso.'
      )
      return
    }
    setDownloadingMatId(mat.id)

    const { url, error: err } = await getMaterialAccess(mat, true)
    setDownloadingMatId(null)

    if (err || !url) {
      setMaterialError(err?.message || 'No tienes permisos para descargar este archivo')
      return
    }

    setViewer({ url, title: mat.title })
  }

  const sendAI = (customPrompt?: string) => {
    const textToSend = (customPrompt ?? aiInput).trim()
    if (!textToSend) return
    const reply = buildContextualAIResponse(textToSend, activeLesson?.title, course?.title)
    setAiChat((prev) => [
      ...prev,
      { role: 'user', text: textToSend },
      { role: 'ai', text: reply },
    ])
    setAiInput('')
  }

  const formatFileSize = (bytes?: number) => {
    if (!bytes || bytes <= 0) return '2.5 KB'
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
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

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Sidebar — Course outline */}
      <aside className="w-full lg:w-80 xl:w-96 lg:border-r border-[#E2E8F0] bg-white lg:overflow-y-auto no-scrollbar shrink-0 shadow-xs">
        <div className="p-6 border-b border-[#E2E8F0]">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 text-sm text-[#64748B] hover:text-[#0038DF] mb-4 transition-colors font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a Mi Aula Virtual
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#0038DF]/10 text-[#0038DF] border border-[#0038DF]/20">
              {course.category || 'Concurso Docente'}
            </span>
            {isEnrolled && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                ✓ Matrícula Activa
              </span>
            )}
          </div>

          <h2 className="font-display font-extrabold text-[#0038DF] mb-1 line-clamp-2">
            {course.title}
          </h2>
          <p className="text-xs text-[#64748B] mb-4 font-medium">
            {course.modules.length} módulos · {totalLessons} pasos · {allCourseMaterials.length}{' '}
            recursos oficiales
          </p>

          {/* Barra de progreso real */}
          <div className="h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#0038DF] to-[#C99E32] rounded-full transition-all duration-500"
              style={{ width: `${percentComplete}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-2">
            <p className="text-xs text-[#64748B] font-semibold">
              {completedLessons} de {totalLessons} pasos · {percentComplete}%
            </p>
            {isEnrolled && (
              <button
                type="button"
                onClick={handleOpenCertificate}
                disabled={issuingCert}
                className="text-[11px] font-bold text-[#9C7316] hover:underline flex items-center gap-1"
              >
                <Award className="w-3.5 h-3.5 text-[#C99E32]" />
                {issuingCert ? 'Generando...' : 'Ver Certificado'}
              </button>
            )}
          </div>
        </div>

        {/* Controles para Desplegar / Plegar Módulos a elección del alumno */}
        <div className="px-4 py-2.5 flex items-center justify-between text-xs border-b border-[#E2E8F0]/70 bg-[#F8FAFC]">
          <span className="font-extrabold text-[#1E293B] text-[11px] uppercase tracking-wider flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-[#0038DF]" />
            Módulos ({course.modules.length})
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={expandAllModules}
              className="text-[11px] font-bold text-[#0038DF] hover:underline px-1.5 py-0.5 rounded cursor-pointer"
            >
              Desplegar todo
            </button>
            <span className="text-[#CBD5E1]">·</span>
            <button
              type="button"
              onClick={collapseAllModules}
              className="text-[11px] font-bold text-[#64748B] hover:text-[#1E293B] px-1.5 py-0.5 rounded cursor-pointer"
            >
              Plegar todo
            </button>
          </div>
        </div>

        {/* Módulos y Clases con Acordeón Desplegable */}
        <div className="p-4 space-y-3">
          {course.modules.map((mod, modIdx) => {
            const isExpanded =
              expandedModules[mod.id] !== undefined
                ? expandedModules[mod.id]
                : mod.id === activeModuleId
            const hasActiveLesson = mod.lessons.some((l) => l.id === activeLesson?.id)
            const completedCount = mod.lessons.filter((l) => l.progress?.completed).length

            return (
              <div
                key={mod.id}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden shadow-xs ${
                  hasActiveLesson
                    ? 'border-[#0038DF]/40 bg-white ring-1 ring-[#0038DF]/20 shadow-sm'
                    : 'border-[#E2E8F0] bg-white hover:border-[#C99E32]/50'
                }`}
              >
                {/* Cabecera del Módulo Clickeable para Desplegar o Plegar su Contenido */}
                <button
                  type="button"
                  onClick={() => toggleModule(mod.id)}
                  aria-expanded={isExpanded}
                  className="w-full p-3.5 bg-[#F8FAFC] hover:bg-[#F1F5F9] transition-colors flex items-center justify-between text-left cursor-pointer group select-none"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider ${
                          hasActiveLesson ? 'text-[#0038DF]' : 'text-[#64748B]'
                        }`}
                      >
                        Módulo {(mod.title.match(/m[oó]dulo\s+(\d+)/i) || [])[1] ?? mod.order_index ?? modIdx}
                      </span>
                      {completedCount > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                          {completedCount}/{mod.lessons.length}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-[#1E293B] truncate max-w-[210px] mt-0.5 group-hover:text-[#0038DF] transition-colors">
                      {mod.title.replace(/^m[oó]dulo\s+\d+\s*[:·.-]\s*/i, '')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {mod.lessons.length > 0 ? (
                      <span className="text-[10px] text-[#64748B] font-mono">
                        {mod.lessons.length} {mod.lessons.length === 1 ? 'paso' : 'pasos'}
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold text-[#9C7316] bg-[#C99E32]/10 px-1.5 py-0.5 rounded-full border border-[#C99E32]/25">
                        Próximamente
                      </span>
                    )}
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center bg-white border border-[#E2E8F0] text-[#1E293B] transition-transform duration-200 ${
                        isExpanded ? 'rotate-180 text-[#0038DF] border-[#0038DF]/40 shadow-xs' : ''
                      }`}
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </button>

                {/* Contenido de Clases Desplegable con Animación Suave */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="p-1.5 space-y-1 border-t border-[#E2E8F0]/70 bg-white">
                        {mod.lessons.map((lesson) => {
                          const isCurrent = lesson.id === activeLesson?.id
                          const isLocked = !hasCourseAccess
                          const isCompleted = lesson.progress?.completed

                          return (
                            <button
                              key={lesson.id}
                              onClick={() => {
                                setActiveModuleId(mod.id)
                                setActiveLessonId(lesson.id)
                              }}
                              className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all ${
                                isCurrent
                                  ? 'bg-[#0038DF]/5 border-2 border-[#C99E32] text-[#0038DF] font-bold shadow-xs'
                                  : isLocked
                                    ? 'opacity-60 hover:opacity-80'
                                    : 'hover:bg-[#F8FAFC] text-[#1E293B]'
                              }`}
                            >
                              <div
                                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs ${
                                  isCompleted
                                    ? 'bg-emerald-50 text-emerald-600'
                                    : isCurrent
                                      ? 'bg-[#0038DF] text-white shadow-xs'
                                      : 'bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0]'
                                }`}
                              >
                                {isCompleted ? (
                                  <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />
                                ) : isLocked ? (
                                  <Lock className="w-3.5 h-3.5 text-[#64748B]" />
                                ) : (
                                  (() => {
                                    const t = stepTypeOf(lesson)
                                    const cls = `w-3.5 h-3.5 ${isCurrent ? 'text-white' : 'text-[#0038DF]'}`
                                    if (t === 'exam') return <ClipboardCheck className={cls} />
                                    if (t === 'reading') return <FileText className={cls} />
                                    if (t === 'workshop') return <Users className={cls} />
                                    return <Play className={`w-3 h-3 fill-current ${isCurrent ? 'text-white' : 'text-[#0038DF]'}`} />
                                  })()
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <p
                                  className={`text-xs truncate ${
                                    isCurrent ? 'text-[#0038DF] font-bold' : 'text-[#1E293B] font-medium'
                                  }`}
                                >
                                  {lesson.title}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[10px] font-semibold text-[#9C7316]">{STEP_LABELS[stepTypeOf(lesson)]}</span>
                                  <span className="text-[10px] text-[#64748B]">
                                    {Math.round((lesson.duration_seconds || 1800) / 60)} min
                                  </span>
                                  {lesson.materials && lesson.materials.length > 0 && (
                                    <span className="text-[9px] font-bold text-[#9C7316] bg-[#C99E32]/10 px-1.5 py-0.2 rounded border border-[#C99E32]/20">
                                      {lesson.materials.length} PDF
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Banner de matrícula si el usuario no está matriculado */}
        {!hasCourseAccess && (
          <div className="bg-gradient-to-r from-[#C99E32]/15 via-[#0038DF]/5 to-transparent border-b border-[#C99E32]/40 px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#1E293B] font-medium">
              <Lock className="w-4 h-4 text-[#C99E32] shrink-0" />
              <span>
                Acceso exclusivo para estudiantes matriculados. La inscripción a este curso es gestionada conforme a tu postulación.
              </span>
            </div>
            {!isAuthenticated ? (
              <button
                onClick={() => onOpenAuth?.()}
                className="btn-gold-cta btn-gold-pill px-4 py-1.5 text-xs font-bold cursor-pointer shrink-0"
              >
                Iniciar Sesión
              </button>
            ) : (
              <span className="px-3 py-1 rounded-full bg-[#C99E32]/15 text-[#9C7316] border border-[#C99E32]/30 font-bold text-[11px] shrink-0">
                Requiere activación de matrícula
              </span>
            )}
          </div>
        )}

        {/* Video Player Area */}
        <div className="p-4 sm:p-6 pb-0">
          {isCurrentLessonLocked ? (
            <div className="relative bg-white aspect-video w-full rounded-2xl flex flex-col items-center justify-center p-6 text-center border-2 border-[#C99E32]/40 shadow-sm">
              <div className="w-16 h-16 rounded-2xl bg-[#C99E32]/15 text-[#C99E32] border border-[#C99E32]/30 flex items-center justify-center mb-4">
                <Lock className="w-8 h-8" />
              </div>
              <h3 className="font-display font-extrabold text-lg text-[#0038DF] mb-2">
                Curso exclusivo para estudiantes matriculados
              </h3>
              <p className="text-xs text-[#64748B] max-w-md mb-5 leading-relaxed">
                Para acceder a las videoclases, guías descargables, simulacros y certificación de{' '}
                <strong className="text-[#0038DF]">{course.title}</strong>, accede con tu cuenta autorizada.
              </p>
              {!isAuthenticated ? (
                <button
                  onClick={() => onOpenAuth?.()}
                  className="btn-gold-cta btn-gold-pill px-6 py-3 text-xs font-bold cursor-pointer"
                >
                  Iniciar Sesión con mi Cuenta
                </button>
              ) : (
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <div className="px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#64748B]">
                    Cuenta activa: <strong className="text-[#0038DF]">{user?.email}</strong>
                  </div>
                  <button
                    onClick={() => onNavigate('dashboard')}
                    className="px-5 py-2.5 rounded-xl bg-[#0038DF] hover:bg-[#002299] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                  >
                    Ir a Mi Aula Virtual
                  </button>
                </div>
              )}
            </div>
          ) : examName ? (
            <LessonExam
              key={activeLesson?.id}
              examName={examName}
              userKey={user?.id || user?.email || null}
              onFinished={handleMarkComplete}
            />
          ) : stepType === 'reading' ? (
            <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E2E8F0]">
                <div className="w-10 h-10 rounded-xl bg-[#0038DF]/10 text-[#0038DF] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9C7316]">Lectura del paso</p>
                  <p className="font-bold text-sm text-[#1E293B] truncate">
                    {activeLesson?.materials?.[0]?.title || 'Material de lectura'}
                  </p>
                </div>
              </div>
              {readingUrl ? (
                <PdfPages url={readingUrl} maxHeight="70vh" />
              ) : (
                <div className="p-10 text-center text-sm text-[#64748B]">
                  {activeLesson?.materials?.length ? 'Abriendo la lectura…' : 'La lectura de este paso aún no está disponible.'}
                </div>
              )}
            </div>
          ) : stepType === 'workshop' ? (
            <div className="rounded-2xl bg-gradient-to-br from-[#002299] to-[#0038DF] text-white p-6 sm:p-8 shadow-md">
              <div className="flex items-center gap-2 text-[#E6C565] text-xs font-extrabold uppercase tracking-wider">
                <Users className="w-4 h-4" /> Taller sincrónico · en vivo
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl mt-2">{activeLesson?.title}</h2>
              {stepGuide.cuando && (
                <p className="mt-4 flex items-start gap-2 text-sm text-white/90">
                  <Calendar className="w-4 h-4 mt-0.5 shrink-0 text-[#E6C565]" />
                  <span>{stepGuide.cuando}</span>
                </p>
              )}
              <p className="mt-3 text-sm text-white/80">
                El enlace de conexión se publicará en este paso antes del encuentro. Abra la guía del taller para prepararse.
              </p>
              {lessonMaterials[0] && (
                <button
                  onClick={() => handleDownloadMaterial(lessonMaterials[0])}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#002299] text-sm font-extrabold hover:bg-[#FFF7E0] cursor-pointer"
                >
                  <Eye className="w-4 h-4" /> Ver la guía del taller
                </button>
              )}
            </div>
          ) : (
            <VideoPlayer
              videoProvider={activeLesson?.video_provider}
              videoId={activeLesson?.video_id}
              title={activeLesson?.title}
              thumbnailUrl={lessonThumbnail(activeLesson as any) || course.thumbnail_url}
              durationSeconds={activeLesson?.duration_seconds || 2400}
              initialPositionSeconds={activeLesson?.progress?.last_position_seconds || 0}
              onProgress={handleVideoProgress}
              onEnded={handleMarkComplete}
            />
          )}
        </div>

        {/* Content area */}
        <div className="flex-1 overflow-y-auto no-scrollbar">
          <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    {activeModule?.title || 'Contenido'}
                  </span>
                  <ChevronRight className="w-3 h-3 text-[#64748B]" />
                  <span className="text-xs text-[#0038DF] font-bold">
                    {/^paso\s+\d+/i.test(activeLesson?.title || '')
                      ? STEP_LABELS[stepType]
                      : `Paso ${activeLesson?.order_index || 1} · ${STEP_LABELS[stepType]}`}
                  </span>
                </div>
                <h1 className="font-display font-extrabold text-2xl text-[#0038DF]">
                  {activeLesson?.title || course.title}
                </h1>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-[#64748B]">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-[#C99E32]" />
                    {Math.round((activeLesson?.duration_seconds || 1800) / 60)} min
                  </span>
                  <span className="text-[#1E293B] font-bold">
                    Docente: {course.instructor_name || 'Comité Académico Legado Docente'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setShowAI(!showAI)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    showAI
                      ? 'bg-[#0038DF] text-white shadow-sm'
                      : 'bg-white border border-[#E2E8F0] hover:border-[#C99E32] text-[#0038DF] shadow-xs'
                  }`}
                >
                  <Brain className="w-4 h-4 text-[#C99E32]" />
                  <span>Mentor Pedagógico IA</span>
                </button>

                {isEnrolled && (
                  <button
                    onClick={handleOpenCertificate}
                    disabled={issuingCert}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C99E32]/15 hover:bg-[#C99E32]/25 border border-[#C99E32]/30 text-[#9C7316] text-xs font-bold transition-all shadow-xs cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-[#C99E32]" />
                    <span>Certificado</span>
                  </button>
                )}
              </div>
            </div>

            {/* AI Assistant MaTech (RAG Oficial) */}
            <AnimatePresence>
              {showAI && course && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden mb-6"
                >
                  <MaTechChat
                    courseId={course.id}
                    courseTitle={course.title}
                    studentName={profile?.first_name || profile?.full_name || 'Profe'}
                    lessonContext={
                      activeLesson
                        ? {
                            id: activeLesson.id,
                            title: activeLesson.title,
                            moduleTitle: activeModule?.title,
                          }
                        : undefined
                    }
                    compact={true}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tarea de este paso */}
            <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] border-l-4 border-l-[#C99E32] shadow-xs space-y-4">
              <h3 className="font-display font-extrabold text-sm text-[#0038DF] flex items-center gap-2">
                <Target className="w-4 h-4 text-[#C99E32]" />
                Su tarea en este paso
              </h3>
              <p className="text-sm text-[#1E293B] leading-relaxed">
                <strong>Objetivo:</strong> {stepGuide.objetivo}
              </p>
              <ol className="space-y-2">
                {stepGuide.tareas.map((t, i) => (
                  <li key={i} className="flex gap-3 text-sm text-[#1E293B] leading-relaxed">
                    <span className="w-6 h-6 shrink-0 rounded-full bg-[#0038DF]/10 text-[#0038DF] text-xs font-extrabold grid place-items-center">
                      {i + 1}
                    </span>
                    <span>{t}</span>
                  </li>
                ))}
              </ol>
              {(stepGuide.producto || (stepGuide.cuando && stepType !== 'workshop')) && (
                <div className="grid sm:grid-cols-2 gap-3 pt-1">
                  {stepGuide.producto && (
                    <div className="p-3 rounded-xl bg-[#FFF7E0] border border-[#C99E32]/30 text-xs text-[#5B4511]">
                      <p className="font-extrabold uppercase tracking-wider text-[10px] text-[#9C7316] mb-1">Producto</p>
                      {stepGuide.producto}
                    </div>
                  )}
                  {stepGuide.cuando && stepType !== 'workshop' && (
                    <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#1E293B]">
                      <p className="font-extrabold uppercase tracking-wider text-[10px] text-[#64748B] mb-1">Fechas</p>
                      {stepGuide.cuando}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Materiales de este paso (solo los de la lección activa; se ven en el navegador) */}
            {lessonMaterials.length > 0 && stepType !== 'reading' && (
              <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-3">
                <h3 className="font-display font-extrabold text-sm text-[#0038DF] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#0038DF]" />
                  Materiales de este paso
                </h3>
                {materialError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs">{materialError}</div>
                )}
                {lessonMaterials.map((mat) => (
                  <div key={mat.id} className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E2E8F0] text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#0038DF]/10 text-[#0038DF] flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-[#1E293B] truncate">{mat.title}</p>
                        <span className="text-[10px] text-[#64748B] uppercase">
                          {mat.file_type || 'PDF'} · {formatFileSize(mat.file_size)}
                        </span>
                      </div>
                    </div>
                    {hasCourseAccess ? (
                      <button
                        onClick={() => handleDownloadMaterial(mat)}
                        disabled={downloadingMatId === mat.id}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0038DF] hover:bg-[#002299] text-white text-xs font-bold shrink-0 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{downloadingMatId === mat.id ? 'Abriendo…' : 'Ver documento'}</span>
                      </button>
                    ) : (
                      <span className="flex items-center gap-1.5 text-[11px] text-[#9C7316] px-3 py-1.5 rounded-lg bg-[#C99E32]/10 border border-[#C99E32]/25 font-bold shrink-0">
                        <Lock className="w-3.5 h-3.5" /> Solo matriculados
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Descripción de la lección */}
            <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs">
              <h3 className="font-display font-extrabold text-sm text-[#0038DF] mb-3">
                De qué trata este paso
              </h3>
              <p className="text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                {activeLesson?.description || stepGuide.objetivo}
              </p>
            </div>

            {/* Mis Apuntes de Clase */}
            <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-extrabold text-sm text-[#0038DF] flex items-center gap-2">
                  <PenTool className="w-4 h-4 text-[#0038DF]" />
                  Mis apuntes de este paso
                </h3>
                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0038DF]/10 hover:bg-[#0038DF]/20 text-[#0038DF] text-xs font-bold transition-colors cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{noteSaved ? '¡Apuntes guardados!' : 'Guardar apuntes'}</span>
                </button>
              </div>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Escribe aquí tus ideas clave, artículos normativos o recordatorios para el concurso..."
                className="w-full p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#0038DF] text-xs text-[#1E293B] outline-none resize-none leading-relaxed placeholder-[#64748B]"
              />
            </div>

            {/* Botones de acción inferior */}
            <div className="grid sm:grid-cols-2 gap-4">
              <button
                onClick={handleMarkComplete}
                className="btn-gold-cta btn-gold-banner py-3.5 px-6 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {activeLesson?.progress?.completed
                    ? '✓ Paso completado'
                    : 'Marcar paso como completado'}
                </span>
              </button>

              {nextStep ? (
                <button
                  onClick={() => goToLesson(nextStep.moduleId, nextStep.lesson.id)}
                  className="w-full py-3.5 px-4 rounded-2xl bg-white border-2 border-[#E2E8F0] hover:border-[#C99E32] text-[#0038DF] hover:text-[#002299] text-xs sm:text-sm font-extrabold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="truncate">Siguiente: {nextStep.lesson.title}</span>
                  <ArrowRight className="w-4 h-4 text-[#C99E32] shrink-0" />
                </button>
              ) : (
                <button
                  onClick={() => onNavigate('exam')}
                  className="w-full py-3.5 rounded-2xl bg-white border-2 border-[#E2E8F0] hover:border-[#C99E32] text-[#0038DF] text-xs sm:text-sm font-extrabold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#C99E32]" />
                  <span>Practicar en el Simulador CNSC</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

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
                <button
                  onClick={() => window.print()}
                  className="btn-gold-cta btn-gold-pill px-6 py-2.5 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <Printer className="w-4 h-4" /> Imprimir / Guardar como PDF
                </button>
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
