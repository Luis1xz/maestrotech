'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Clock,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Trophy,
  Brain,
  Target,
  Flag,
  RotateCcw,
  Home,
  Sparkles,
  Lightbulb,
  Zap,
  Award,
  BookOpen,
  Lock,
  ShieldAlert,
} from 'lucide-react'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts'
import { getExamQuestions } from '@/services/exams'
import AIMentor, { MentorMood } from '@/components/ai-mentor'
import CelebrationParticles from '@/components/celebration-particles'
import {
  recordQuestionAnswer,
  getUserGamification,
  syncGamificationFromServer,
} from '@/services/gamification'
import {
  UserGamificationState,
  Badge,
  TopicPerformance,
} from '@/types/gamification'
import { useAuth } from '@/context/auth-context'
import { setAfterAuth, peekAfterAuth, takeAfterAuth } from '@/lib/after-auth'
import { getUserEnrollments } from '@/services/enrollments'

interface ExamProps {
  onNavigate: (view: string) => void
}

interface SimulatorQuestion {
  id: string
  text: string
  options: string[]
  correct: number
  explanation: string
  competency: string
}

export const DIAGNOSTIC_QUESTIONS: SimulatorQuestion[] = [
  {
    id: 'diag-1',
    text: 'De acuerdo con el Decreto Ley 1278 de 2002, ¿cuál de las siguientes opciones describe con exactitud el periodo de prueba para los docentes que superan el concurso de méritos?',
    options: [
      'Tiene una duración de cuatro meses y es calificado exclusivamente por los padres de familia del consejo directivo.',
      'Corresponde a la totalidad del año escolar lectivo y culmina con una evaluación de desempeño que requiere un puntaje mínimo del sesenta por ciento (60%) para ser inscrito en el Escalafón Docente.',
      'Dura dos años consecutivos y el docente no percibe salario completo hasta que apruebe la evaluación del MEN.',
      'Es un periodo opcional que solo aplica a profesionales no licenciados antes de entrar a carrera.',
    ],
    correct: 1,
    explanation:
      'El Decreto Ley 1278 de 2002 (artículos 12 y 31) establece que el periodo de prueba comprende el año académico lectivo y debe ser evaluado con un puntaje mínimo de 60 puntos para lograr la inscripción definitiva en la carrera docente.',
    competency: 'Legislación 1278',
  },
  {
    id: 'diag-2',
    text: 'Un docente observa que varios de sus estudiantes resuelven problemas complejos cuando trabajan en parejas guiadas por compañeros, pero se bloquean de manera individual. Desde la teoría sociocultural de Lev Vygotsky, este fenómeno evidencia que:',
    options: [
      'Los estudiantes presentan un déficit de memoria operativa que les impide automatizar los algoritmos.',
      'La tarea se encuentra en la Zona de Desarrollo Próximo (ZDP), donde la mediación y el andamiaje social permiten alcanzar el nivel potencial.',
      'El modelo pedagógico constructivista exige que la evaluación nunca sea individual.',
      'Los estudiantes se ubican en la etapa sensoriomotriz según la epistemología genética de Jean Piaget.',
    ],
    correct: 1,
    explanation:
      'Vygotsky define la Zona de Desarrollo Próximo (ZDP) como la distancia entre el nivel real de desarrollo (resolución independiente) y el potencial alcanzable bajo la guía de un mediador o en colaboración con pares más avanzados.',
    competency: 'Pedagogía',
  },
  {
    id: 'diag-3',
    text: 'En el marco del Decreto 1290 de 2009 que reglamenta el Sistema Institucional de Evaluación de los Estudiantes (SIEE), ¿cuál es el propósito prioritario de la evaluación en el aula de clases?',
    options: [
      'Clasificar a los educandos en un ranking cuantitativo para determinar sanciones y promociones condicionadas.',
      'Servir como instrumento sancionatorio que condicione la disciplina escolar.',
      'Identificar las características personales, ritmos y estilos de aprendizaje para valorar avances y diseñar estrategias pedagógicas de apoyo.',
      'Asegurar que ningún estudiante apruebe el año si no alcanza una calificación mínima del 95% en la prueba final.',
    ],
    correct: 2,
    explanation:
      'El Decreto 1290 de 2009 define la evaluación como un proceso formativo, integral y continuo cuyo fin primordial es retroalimentar oportunamente y diseñar planes de mejoramiento que atiendan la diversidad de ritmos de aprendizaje.',
    competency: 'Evaluación Formativa',
  },
  {
    id: 'diag-4',
    text: 'Durante el descanso pedagógico, dos estudiantes discuten acaloradamente por un desacuerdo en un juego deportivo, generándose agravios verbales mutuos sin que existan agresiones físicas ni afectación a la integridad corporal. De acuerdo con la Ley 1620 de 2013, ¿a qué tipo de situación corresponde y cuál es la actuación correcta del docente?',
    options: [
      'Situación Tipo III: El docente debe denunciar inmediatamente ante la Fiscalía y solicitar la expulsión preventiva.',
      'Situación Tipo I: El docente debe intervenir oportunamente, propiciar la mediación pedagógica mediante el diálogo reflexivo y concertar compromisos de reconciliación.',
      'Situación Tipo II: Debe convocarse en menos de dos horas al Comité Municipal de Convivencia Escolar.',
      'No constituye una situación de convivencia y por tanto el docente no debe intervenir.',
    ],
    correct: 1,
    explanation:
      'Las situaciones Tipo I son conflictos cotidianos manejados de forma inadecuada que no generan daño al cuerpo ni a la salud física o mental. Su protocolo demanda intervención inmediata del docente mediante mediación y acuerdos pedagógicos.',
    competency: 'Juicio Situacional',
  },
  {
    id: 'diag-5',
    text: 'Considere la siguiente premisa del MEN: "La educación inclusiva transforma las instituciones y sus prácticas para responder a la diversidad de todos los estudiantes (Decreto 1421 de 2017)". A partir de esto, se infiere que en el aula de clases:',
    options: [
      'Los educandos con discapacidad deben asistir exclusivamente a aulas especiales aisladas del grupo regular.',
      'El currículo debe mantenerse inalterable, delegando la totalidad de adaptaciones al orientador escolar.',
      'El Diseño Universal para el Aprendizaje (DUA) y los Planes Individuales de Ajustes Razonables (PIAR) son herramientas clave para eliminar barreras formativas.',
      'La evaluación debe suprimirse de manera general para evitar la frustración de los aprendices.',
    ],
    correct: 2,
    explanation:
      'El Decreto 1421 de 2017 fundamenta la inclusión en el marco del DUA y el PIAR como compromisos institucionales y pedagógicos del docente para garantizar el acceso, permanencia y promoción equitativa de todos los estudiantes.',
    competency: 'Lectura Crítica',
  },
]

const DEFAULT_QUESTIONS = DIAGNOSTIC_QUESTIONS

const RADAR_DATA = [
  { subject: 'Pedagogía', A: 0, fullMark: 100 },
  { subject: 'Legislación', A: 0, fullMark: 100 },
  { subject: 'Evaluación', A: 0, fullMark: 100 },
  { subject: 'Juicio Situacional', A: 0, fullMark: 100 },
  { subject: 'Lectura Crítica', A: 0, fullMark: 100 },
]

type Phase = 'intro' | 'exam' | 'result'
type ExamMode = 'diagnostic' | 'official'

export default function ExamSimulator({ onNavigate }: ExamProps) {
  const { user, role } = useAuth()
  const [isEnrolled, setIsEnrolled] = useState(false)
  const [examMode, setExamMode] = useState<ExamMode>('diagnostic')

  const [questions, setQuestions] = useState<SimulatorQuestion[]>(DIAGNOSTIC_QUESTIONS)
  const [phase, setPhase] = useState<Phase>('intro')
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<(number | null)[]>(
    Array(DIAGNOSTIC_QUESTIONS.length).fill(null)
  )
  const [flagged, setFlagged] = useState<boolean[]>(Array(DIAGNOSTIC_QUESTIONS.length).fill(false))
  const [timeLeft, setTimeLeft] = useState(15 * 60)
  const [answered, setAnswered] = useState(false)

  // Estados Pedagógicos & Gamificación
  const [gamification, setGamification] = useState<UserGamificationState>(() => getUserGamification(user?.id))
  const [mentorMood, setMentorMood] = useState<MentorMood>('thinking')
  const [showParticles, setShowParticles] = useState(false)
  const [retriedQuestions, setRetriedQuestions] = useState<Record<number, boolean>>({})
  const [showHintForQuestion, setShowHintForQuestion] = useState<Record<number, boolean>>({})
  const [sessionXp, setSessionXp] = useState(0)

  useEffect(() => {
    if (role === 'admin' || role === 'instructor') {
      setIsEnrolled(true)
      return
    }
    if (!user?.id) {
      setIsEnrolled(false)
      return
    }
    getUserEnrollments(user.id).then((res) => {
      if (res.data && res.data.length > 0) {
        setIsEnrolled(true)
      } else {
        setIsEnrolled(false)
      }
    })
  }, [user?.id, role])

  useEffect(() => {
    if (user?.id) syncGamificationFromServer(user.id).then(setGamification)
  }, [user?.id])

  useEffect(() => {
    setGamification(getUserGamification(user?.id))
  }, [user?.id])

  // Sin sesión, el diagnóstico pide primero el registro y luego arranca solo.
  const requestDiagnostic = () => {
    if (!user) {
      setAfterAuth('diagnostic')
      onNavigate('onboarding')
      return
    }
    startDiagnosticExam()
  }

  useEffect(() => {
    if (user && peekAfterAuth() === 'diagnostic') {
      takeAfterAuth()
      startDiagnosticExam()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const startDiagnosticExam = () => {
    setExamMode('diagnostic')
    setQuestions(DIAGNOSTIC_QUESTIONS)
    setSelected(Array(DIAGNOSTIC_QUESTIONS.length).fill(null))
    setFlagged(Array(DIAGNOSTIC_QUESTIONS.length).fill(false))
    setCurrent(0)
    setTimeLeft(15 * 60) // 15 min
    setAnswered(false)
    setSessionXp(0)
    setRetriedQuestions({})
    setShowHintForQuestion({})
    setMentorMood('thinking')
    setPhase('exam')
  }

  const startOfficialExam = async () => {
    if (!isEnrolled) return
    setExamMode('official')
    const { data } = await getExamQuestions()
    let pool = DIAGNOSTIC_QUESTIONS
    if (data && data.length > 0) {
      // Las respuestas se piden al servidor (solo estudiantes matriculados)
      let key: Record<string, { correct: number; explanation?: string }> = {}
      try {
        const { authHeaders } = await import('@/lib/platform-state-client')
        const res = await fetch('/api/exams/answers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
          body: JSON.stringify({ ids: data.map((q) => q.id) }),
        })
        const json = await res.json().catch(() => ({}))
        if (res.ok && json.key) key = json.key
      } catch {
        // sin clave: se usa el diagnóstico gratuito
      }
      const mapped: SimulatorQuestion[] = data
        .filter((q) => key[q.id])
        .map((q) => ({
          id: q.id,
          text: q.text,
          options: q.options,
          correct: key[q.id].correct,
          explanation: key[q.id].explanation || '',
          competency: q.competency,
        }))
      if (mapped.length > 0) pool = mapped
    }
    setQuestions(pool)
    setSelected(Array(pool.length).fill(null))
    setFlagged(Array(pool.length).fill(false))
    setCurrent(0)
    setTimeLeft(120 * 60) // 120 min
    setAnswered(false)
    setSessionXp(0)
    setRetriedQuestions({})
    setShowHintForQuestion({})
    setMentorMood('thinking')
    setPhase('exam')
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const isRed = timeLeft < 300

  useEffect(() => {
    if (phase !== 'exam') return
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval)
          setPhase('result')
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [phase])

  const selectAnswer = (idx: number) => {
    if (answered) return
    const newSelected = [...selected]
    newSelected[current] = idx
    setSelected(newSelected)
    setAnswered(true)

    const isCorrect = idx === questions[current]?.correct
    const isRetry = Boolean(retriedQuestions[current])

    const res = recordQuestionAnswer({
      competency: questions[current]?.competency || 'Pedagogía',
      isCorrect,
      isRetry,
      userId: user?.id,
    })

    setGamification(res.state)
    setSessionXp((prev) => prev + res.xpGained)

    if (isCorrect) {
      setShowParticles(true)
      setMentorMood(isRetry ? 'encouraging' : 'celebrating')
    } else {
      setMentorMood('empathic')
    }
  }

  const handleRetryQuestion = () => {
    setRetriedQuestions((prev) => ({ ...prev, [current]: true }))
    setShowHintForQuestion((prev) => ({ ...prev, [current]: true }))
    const newSelected = [...selected]
    newSelected[current] = null
    setSelected(newSelected)
    setAnswered(false)
    setMentorMood('thinking')
  }

  const goNext = () => {
    setShowParticles(false)
    if (current < questions.length - 1) {
      setCurrent(current + 1)
      const nextAnswered = selected[current + 1] !== null
      setAnswered(nextAnswered)
      if (!nextAnswered) {
        setMentorMood('thinking')
      } else {
        const wasCorrect = selected[current + 1] === questions[current + 1]?.correct
        setMentorMood(wasCorrect ? 'happy' : 'empathic')
      }
    } else {
      setPhase('result')
    }
  }

  const goPrev = () => {
    setShowParticles(false)
    if (current > 0) {
      setCurrent(current - 1)
      const prevAnswered = selected[current - 1] !== null
      setAnswered(prevAnswered)
      if (!prevAnswered) {
        setMentorMood('thinking')
      } else {
        const wasCorrect = selected[current - 1] === questions[current - 1]?.correct
        setMentorMood(wasCorrect ? 'happy' : 'empathic')
      }
    }
  }

  const score = selected.filter((s, i) => s === questions[i]?.correct).length
  const pct = Math.round((score / Math.max(1, questions.length)) * 100)
  const passed = pct >= 60

  const radarData = RADAR_DATA.map((d) => {
    const keyword = d.subject.split(' ')[0].toLowerCase()
    const matching = questions.filter(
      (q, i) => q.competency.toLowerCase().includes(keyword) && selected[i] === q.correct
    )
    const total = questions.filter((q) => q.competency.toLowerCase().includes(keyword)).length
    return {
      ...d,
      A: total > 0 ? Math.round((matching.length / total) * 100) : pct,
    }
  })

  if (phase === 'intro') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center px-4 sm:px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-4xl mx-auto space-y-6"
        >
          <button
            onClick={() => onNavigate(user ? 'dashboard' : 'home')}
            className="flex items-center gap-2 text-sm text-[#64748B] hover:text-[#0038DF] transition-colors font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {user ? 'Volver a Mi Aula Virtual' : 'Volver al Inicio'}
          </button>

          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="eyebrow-white-pill">
              CENTRO DE EVALUACIÓN Y SIMULACROS • CNSC
            </span>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0038DF]">
              Entrenamiento para el Concurso Docente
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] font-medium leading-relaxed">
              Elija entre la prueba diagnóstica gratuita para medir su nivel o el simulacro completo con cronómetro de alta exigencia.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 items-stretch">
            {/* OPCION 1: PRUEBA DIAGNOSTICA GRATUITA */}
            <div className="p-8 rounded-3xl bg-white border-2 border-[#0038DF] shadow-lg flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-[#0038DF] text-white text-[10px] font-extrabold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                Gratis • Para Todos
              </div>

              <div className="space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-[#0038DF]/10 text-[#0038DF] flex items-center justify-center">
                  <Target className="w-7 h-7" />
                </div>

                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0038DF]">
                    Diagnóstico Inicial de Entrada
                  </span>
                  <h3 className="text-xl font-extrabold text-[#1E293B] mt-1">
                    Prueba Diagnóstica Gratuita
                  </h3>
                  <p className="text-xs text-[#64748B] mt-2 leading-relaxed">
                    5 preguntas situacionales representativas para evaluar su nivel en las 5 competencias del Decreto 1278 y calibrar su radar de fortalezas y debilidades.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#E2E8F0] text-center">
                  <div>
                    <p className="text-sm font-extrabold text-[#0038DF]">5</p>
                    <p className="text-[10px] text-[#64748B] font-semibold">Preguntas</p>
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0038DF]">15 min</p>
                    <p className="text-[10px] text-[#64748B] font-semibold">Tiempo</p>
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0038DF]">100%</p>
                    <p className="text-[10px] text-[#64748B] font-semibold">Real</p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-[#1E293B]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Calcule su radar de competencias</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Detecta fortalezas y ejes normativos a reforzar</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Retroalimentación pedagógica paso a paso</span>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <button
                  onClick={requestDiagnostic}
                  className="btn-gold-cta btn-gold-pill w-full py-3.5 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <span>Comenzar Prueba Diagnóstica</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* OPCION 2: SIMULACRO OFICIAL CNSC (100 PREGUNTAS) */}
            <div className={`p-8 rounded-3xl bg-white border-2 ${isEnrolled ? 'border-[#C99E32]' : 'border-[#E2E8F0]'} shadow-lg flex flex-col justify-between relative overflow-hidden`}>
              <div className={`absolute top-0 right-0 ${isEnrolled ? 'bg-[#9C7316]' : 'bg-[#64748B]'} text-white text-[10px] font-extrabold px-3 py-1 rounded-bl-xl uppercase tracking-wider`}>
                {isEnrolled ? 'Plan 140h • Habilitado' : 'Exclusivo Matriculados'}
              </div>

              <div className="space-y-5">
                <div className={`w-14 h-14 rounded-2xl ${isEnrolled ? 'bg-[#C99E32]/15 text-[#9C7316]' : 'bg-[#F1F5F9] text-[#64748B]'} flex items-center justify-center`}>
                  {isEnrolled ? <Brain className="w-7 h-7" /> : <Lock className="w-7 h-7" />}
                </div>

                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#9C7316]">
                    Práctica con tiempo
                  </span>
                  <h3 className="text-xl font-extrabold text-[#1E293B] mt-1">
                    Simulacro de práctica del curso
                  </h3>
                  <p className="text-xs text-[#64748B] mt-2 leading-relaxed">
                    Practique con el banco de preguntas de los simulacros del curso, con tiempo límite y la explicación de cada respuesta. Exclusivo para estudiantes matriculados.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#E2E8F0] text-center">
                  <div>
                    <p className="text-sm font-extrabold text-[#0038DF]">Banco</p>
                    <p className="text-[10px] text-[#64748B] font-semibold">Preguntas</p>
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0038DF]">120 min</p>
                    <p className="text-[10px] text-[#64748B] font-semibold">Tiempo</p>
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0038DF]">60%</p>
                    <p className="text-[10px] text-[#64748B] font-semibold">Aprobación</p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-[#1E293B]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Con tiempo límite y sin pausas</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Juicio situacional, lectura crítica y razonamiento</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Emisión de Certificado Verificable si superas el 60%</span>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                {isEnrolled ? (
                  <button
                    onClick={startOfficialExam}
                    className="w-full py-3.5 rounded-full bg-[#0038DF] hover:bg-[#002299] text-white text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
                  >
                    <span>Iniciar simulacro de práctica</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="space-y-2">
                    <button
                      onClick={() => onNavigate('pricing')}
                      className="btn-gold-cta btn-gold-pill w-full py-3.5 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-md"
                    >
                      <Lock className="w-4 h-4" />
                      <span>Ver Planes y Realizar Matrícula</span>
                    </button>
                    <p className="text-[11px] text-center text-[#64748B]">
                      Disponible con matrícula activa en el Curso de 140 Horas
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  if (phase === 'result') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] px-6 py-16 flex items-center justify-center">
        <CelebrationParticles trigger={passed} />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-3xl space-y-6"
        >
          {/* Main Score Card */}
          <div className="p-8 sm:p-10 rounded-3xl bg-white border-2 border-[#C99E32] shadow-xl text-center">
            <div
              className={`w-20 h-20 rounded-3xl ${
                passed ? 'bg-emerald-600 shadow-emerald-600/20' : 'bg-gradient-to-r from-[#9C7316] to-[#C99E32]'
              } flex items-center justify-center mx-auto mb-5 shadow-lg`}
            >
              {passed ? (
                <Trophy className="w-10 h-10 text-white" strokeWidth={1.5} />
              ) : (
                <Target className="w-10 h-10 text-white" strokeWidth={1.5} />
              )}
            </div>

            <p
              className={`text-xs font-bold uppercase tracking-widest mb-1.5 ${
                passed ? 'text-emerald-600' : 'text-[#9C7316]'
              }`}
            >
              {examMode === 'diagnostic'
                ? 'Diagnóstico Pedagógico Inicial • Decreto 1278'
                : passed
                ? '¡Simulacro Superado con Éxito!'
                : '¡Buen Esfuerzo! Cada Intento Suma'}
            </p>
            <h2 className="font-display font-extrabold text-5xl md:text-6xl text-[#0038DF] mb-2">
              {pct}%
            </h2>
            <p className="text-[#64748B] text-xs sm:text-sm mb-6 font-medium">
              {score} de {questions.length} respuestas acertadas · {sessionXp} XP obtenidos en esta sesión
            </p>

            <div className="h-2.5 bg-[#E2E8F0] rounded-full overflow-hidden max-w-sm mx-auto mb-6">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
                className={`h-full rounded-full ${
                  passed
                    ? 'bg-gradient-to-r from-emerald-500 to-[#0038DF]'
                    : 'bg-gradient-to-r from-[#9C7316] to-[#C99E32]'
                }`}
              />
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
              {[
                { label: 'Correctas', value: score, color: 'text-emerald-600' },
                { label: 'Incorrectas', value: questions.length - score, color: 'text-rose-600' },
                {
                  label: 'Sin responder',
                  value: selected.filter((s) => s === null).length,
                  color: 'text-[#9C7316]',
                },
              ].map(({ label, value, color }) => (
                <div key={label} className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className={`text-xl font-extrabold font-display ${color}`}>{value}</p>
                  <p className="text-[10px] text-[#64748B] font-semibold">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* AI Mentor Pedagogical Summary */}
          <AIMentor
            mood={passed ? 'celebrating' : 'encouraging'}
            variant="card"
            message={
              passed
                ? `¡Extraordinario desempeño, colega! Obtuvo un ${pct}%. Su criterio para abordar situaciones de aula, evaluación y convivencia refleja un sólido dominio del marco pedagógico y normativo del MEN.`
                : `¡Muy buen esfuerzo! Logró un ${pct}%. Recuerde que en pedagogía no hay respuestas fallidas, sino hipótesis de aprendizaje. Revise los ejes recomendados para afianzar sus competencias.`
            }
            hint={
              passed
                ? 'Consejo pedagógico: Profundiza ahora en los modelos de gestión directiva y liderazgo comunitario.'
                : 'Pista pedagógica: recuerde que el Decreto 1290 prioriza la autorregulación formativa y la flexibilización curricular.'
            }
          />

          {/* Gamification & Badges Card */}
          <div className="p-6 rounded-3xl bg-white border border-[#E2E8F0] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0038DF] text-white flex items-center justify-center shadow-xs">
                  <Zap className="w-5 h-5 text-[#E6C565]" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-sm text-[#0038DF]">
                    Nivel de Dominio Docente: {gamification.levelTitle}
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Nivel {gamification.level} · {gamification.xp} XP totales acumulados
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#0038DF]/10 text-[#0038DF] font-bold text-xs border border-[#0038DF]/20">
                +{sessionXp} XP ganados
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] text-[#64748B]">
                <span>Progreso hacia el siguiente nivel</span>
                <span>{gamification.xp} / {gamification.nextLevelXp} XP</span>
              </div>
              <div className="h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#0038DF] to-[#C99E32] rounded-full"
                  style={{
                    width: `${Math.min(100, Math.round((gamification.xp / gamification.nextLevelXp) * 100))}%`,
                  }}
                />
              </div>
            </div>

            {/* Badges unlocked */}
            <div className="pt-2">
              <p className="text-xs font-bold text-[#1E293B] mb-2 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#C99E32]" /> Insignias Obtenidas ({gamification.unlockedBadges.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {gamification.unlockedBadges.map((badge: Badge) => (
                  <span
                    key={badge.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-bold text-[#1E293B]"
                    title={badge.description}
                  >
                    <span>{badge.icon}</span>
                    <span>{badge.title}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Seguimiento de Progreso: Fortalezas y Ejes a Fortalecer */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Fortalezas */}
            <div className="p-6 rounded-3xl bg-white border border-emerald-200 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <h4 className="font-display font-bold text-sm text-[#0038DF]">
                  Fortalezas Detectadas
                </h4>
              </div>
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                Sus respuestas evidencian gran solvencia y comprensión pedagógica en:
              </p>
              <div className="space-y-2">
                {gamification.strengths.map((str: TopicPerformance) => (
                  <div key={str.topic} className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <p className="text-xs font-bold text-emerald-600">{str.topic}</p>
                    <p className="text-[10px] text-[#64748B] mt-0.5">{str.suggestion}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Ejes a Fortalecer y Recomendaciones */}
            <div className="p-6 rounded-3xl bg-white border-2 border-[#C99E32] shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-[#C99E32]" />
                <h4 className="font-display font-bold text-sm text-[#0038DF]">
                  Ejes por Reforzar
                </h4>
              </div>
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                Recomendaciones personalizadas para elevar su puntaje en el concurso:
              </p>
              <div className="space-y-2">
                {gamification.improvementAreas.map((imp: TopicPerformance) => (
                  <div key={imp.topic} className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <p className="text-xs font-bold text-[#9C7316]">{imp.topic}</p>
                    <p className="text-[10px] text-[#64748B] mt-0.5">{imp.suggestion}</p>
                  </div>
                ))}
              </div>
              <button
                onClick={() => onNavigate('courses')}
                className="btn-gold-cta btn-gold-pill w-full mt-2 py-2.5 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Ver Módulos de Apoyo (140h)
              </button>
            </div>
          </div>

          {/* Competency Radar Chart */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E2E8F0] shadow-xs">
            <h3 className="font-display font-extrabold text-[#0038DF] mb-1 text-sm sm:text-base">
              Radar de Competencias CNSC
            </h3>
            <p className="text-xs text-[#64748B] mb-4">
              Alineación y dominio por cada eje evaluado por el Ministerio de Educación Nacional
            </p>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                  />
                  <Radar
                    dataKey="A"
                    stroke="#0038DF"
                    fill="#0038DF"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Upsell for unmatriculated */}
          {!isEnrolled && (
            <div className="p-6 rounded-3xl bg-amber-50/70 border-2 border-amber-300 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6 text-amber-700" />
              </div>
              <div>
                <h4 className="font-extrabold text-[#0038DF] text-base">
                  Matricúlese para acceder al curso completo de 140 horas y a sus simulacros
                </h4>
                <p className="text-xs text-[#64748B] max-w-lg mx-auto mt-1 leading-relaxed">
                  Completó su diagnóstico inicial. Para profundizar en los ejes por reforzar y acceder a los 13 módulos y al Mentor Pedagógico IA, matricúlese en el curso.
                </p>
              </div>
              <button
                onClick={() => onNavigate('pricing')}
                className="btn-gold-cta btn-gold-pill px-6 py-3 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-md"
              >
                <BookOpen className="w-4 h-4" />
                <span>Ver Planes y Realizar Matrícula</span>
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => {
                setPhase('intro')
                setCurrent(0)
                setSelected(Array(questions.length).fill(null))
                setFlagged(Array(questions.length).fill(false))
                setTimeLeft(15 * 60)
                setAnswered(false)
                setSessionXp(0)
                setRetriedQuestions({})
                setShowHintForQuestion({})
                setMentorMood('thinking')
              }}
              className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#C99E32] text-[#0038DF] font-bold text-sm transition-all shadow-xs cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {examMode === 'diagnostic' ? 'Repetir Diagnóstico' : 'Repetir Simulacro'}
            </button>
            <button
              onClick={() => onNavigate(user ? 'dashboard' : 'home')}
              className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-[#0038DF] hover:bg-[#002299] text-white font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              <Home className="w-4 h-4" />
              {user ? 'Volver a Mi Aula Virtual' : 'Volver al Inicio'}
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  const q = questions[current] || questions[0]
  const sel = selected[current]

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Exam header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] shadow-xs">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => onNavigate(user ? 'dashboard' : 'home')}
            className="flex items-center gap-2 text-sm text-[#64748B] hover:text-[#0038DF] transition-colors font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:block">{user ? 'Salir a Mi Aula' : 'Volver al Inicio'}</span>
          </button>

          <div className="flex-1 max-w-sm">
            <div className="h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
              <motion.div
                animate={{ width: `${((current + 1) / questions.length) * 100}%` }}
                transition={{ duration: 0.4 }}
                className="h-full bg-gradient-to-r from-[#0038DF] to-[#C99E32] rounded-full"
              />
            </div>
            <p className="text-xs text-[#64748B] text-center mt-1 font-semibold">
              Pregunta {current + 1} de {questions.length}
            </p>
          </div>

          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-mono font-bold text-sm transition-all ${
              isRed
                ? 'border-rose-300 bg-rose-50 text-rose-600'
                : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0038DF]'
            }`}
          >
            <Clock className="w-4 h-4 text-[#C99E32]" />
            {formatTime(timeLeft)}
          </div>
        </div>
      </header>

      {/* Celebration burst */}
      <CelebrationParticles trigger={showParticles} onComplete={() => setShowParticles(false)} />

      {/* Question Container */}
      <div className="flex-1 flex flex-col max-w-3xl mx-auto w-full px-6 py-8">
        {/* AI Mentor Companion Bar */}
        <div className="mb-6">
          <AIMentor
            mood={mentorMood}
            variant="inline"
            message={
              !answered
                ? retriedQuestions[current]
                  ? '¡Gran actitud! Revise las opciones con calma teniendo presente la pista pedagógica.'
                  : 'Analiza la situación contextual. ¿Cuál opción prioriza el aprendizaje activo y la convivencia armónica?'
                : sel === q.correct
                  ? retriedQuestions[current]
                    ? '¡Bravo! Logró la respuesta correcta en el segundo intento. ¡Eso demuestra su capacidad reflexiva y resiliencia pedagógica!'
                    : '¡Magistral! Su análisis es acertado y se alinea plenamente con los lineamientos del MEN.'
                  : '¡Tranquilo(a), no pasa nada! Equivocarse es el punto de partida del aprendizaje significativo. Lea la retroalimentación e intente de nuevo.'
            }
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 flex flex-col"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0038DF] px-3 py-1 rounded-full bg-[#0038DF]/10 border border-[#0038DF]/20">
                {q.competency}
              </span>
              <button
                onClick={() => {
                  const f = [...flagged]
                  f[current] = !f[current]
                  setFlagged(f)
                }}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  flagged[current]
                    ? 'text-[#C99E32] bg-[#C99E32]/10'
                    : 'text-[#64748B] hover:bg-[#F8FAFC]'
                }`}
              >
                <Flag className="w-4 h-4" />
              </button>
            </div>

            {/* Tarjeta Contenedora de Pregunta — Estilo Oficial */}
            <div className="p-7 sm:p-8 rounded-[16px] bg-white border-2 border-[#C99E32] shadow-sm mb-6">
              <p className="text-base sm:text-lg font-bold text-[#0038DF] leading-relaxed">
                {q.text}
              </p>
            </div>

            {/* Hint if retrying */}
            {showHintForQuestion[current] && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-4 rounded-2xl bg-[#C99E32]/15 border border-[#C99E32]/30 flex items-start gap-3 text-xs text-[#1E293B]"
              >
                <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-[#9C7316]" />
                <div>
                  <span className="font-bold block text-[#9C7316]">Pista Pedagógica Orientadora:</span>
                  <span className="text-[#64748B]">
                    En el marco del Decreto 1278 y 1290, se privilegian las acciones formativas, concertadas y dialógicas por encima de sanciones punitivas o enfoques meramente memorísticos.
                  </span>
                </div>
              </motion.div>
            )}

            {/* Opciones de Respuesta — Cajas blancas con letra inicial en azul rey */}
            <div className="space-y-3 mb-6">
              {q.options.map((opt, i) => {
                const isSelected = sel === i
                const isCorrect = i === q.correct

                return (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={!answered ? { scale: 1.012, x: 4 } : {}}
                    whileTap={!answered ? { scale: 0.99 } : {}}
                    transition={{ delay: i * 0.05, duration: 0.2 }}
                    onClick={() => selectAnswer(i)}
                    disabled={answered}
                    className={`w-full flex items-center gap-4 p-4 sm:p-5 rounded-2xl border-[1.5px] text-left transition-all duration-200 group ${
                      !answered
                        ? 'border-[#E2E8F0] hover:border-[#C99E32] hover:shadow-md bg-white cursor-pointer text-[#1E293B] shadow-2xs'
                        : isCorrect
                          ? 'border-emerald-500 bg-emerald-50/90 text-emerald-950 shadow-sm ring-1 ring-emerald-400'
                          : isSelected && !isCorrect
                            ? 'border-rose-500 bg-rose-50/90 text-rose-950 shadow-sm ring-1 ring-rose-400'
                            : 'border-[#E2E8F0] bg-white text-[#64748B] opacity-60'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-extrabold shrink-0 transition-all duration-200 shadow-2xs ${
                        !answered
                          ? 'bg-[#0038DF]/10 text-[#0038DF] group-hover:bg-[#0038DF] group-hover:text-white group-hover:shadow-xs'
                          : isCorrect
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : isSelected
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0]'
                      }`}
                    >
                      {answered ? (
                        isCorrect ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : isSelected ? (
                          <XCircle className="w-5 h-5" />
                        ) : (
                          String.fromCharCode(65 + i)
                        )
                      ) : (
                        String.fromCharCode(65 + i)
                      )}
                    </span>
                    <span className="text-sm font-medium leading-relaxed flex-1">{opt}</span>
                    {!answered && (
                      <span className="opacity-0 group-hover:opacity-100 text-[#C99E32] transition-opacity">
                        <Sparkles className="w-4 h-4 animate-sparkle" />
                      </span>
                    )}
                  </motion.button>
                )
              })}
            </div>

            {/* Retroalimentación Pedagógica Personalizada */}
            <AnimatePresence>
              {answered && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 overflow-hidden"
                >
                  {sel === q.correct ? (
                    /* Acierto */
                    <div className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          <span className="text-sm font-bold text-emerald-800">
                            ¡Respuesta Correcta! {retriedQuestions[current] ? '🏆 Superado al Reintentar' : '🎉'}
                          </span>
                        </div>
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                          +{retriedQuestions[current] ? 15 : 25} XP
                        </span>
                      </div>
                      <p className="text-xs text-[#1E293B] leading-relaxed pt-1">
                        {q.explanation}
                      </p>
                    </div>
                  ) : (
                    /* Error pedagógico constructivo y reintento */
                    <div className="p-5 rounded-2xl border border-[#0038DF]/25 bg-[#F8FAFC] space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-[#0038DF] font-bold text-sm">
                          <Brain className="w-5 h-5 text-[#0038DF]" />
                          <span>Oportunidad de Aprendizaje Reflexivo</span>
                        </div>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#0038DF]/10 text-[#0038DF]">
                          +5 XP por perseverancia
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] leading-relaxed">
                        ¡Tranquilo(a), no pasa nada! No hay respuestas fallidas sino momentos formativos.
                        <br />
                        <span className="text-[#1E293B] font-medium">{q.explanation}</span>
                      </p>

                      <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                        <button
                          onClick={handleRetryQuestion}
                          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0038DF] hover:bg-[#002299] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Ver pista y reintentar pregunta
                        </button>
                        <span className="text-[11px] text-[#64748B]">
                          Aprender de los errores fortalece la memoria a largo plazo.
                        </span>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center justify-between mt-auto pt-4">
              <button
                onClick={goPrev}
                disabled={current === 0}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#0038DF]/40 text-[#1E293B] text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-xs cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Anterior
              </button>

              <div className="hidden sm:flex items-center gap-2">
                {questions.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setCurrent(i)
                      setAnswered(selected[i] !== null)
                    }}
                    className={`transition-all ${
                      i === current
                        ? 'w-6 h-2.5 rounded-full bg-[#0038DF]'
                        : selected[i] !== null
                          ? 'w-2.5 h-2.5 rounded-full bg-[#0038DF]/40'
                          : 'w-2.5 h-2.5 rounded-full bg-[#E2E8F0] hover:bg-[#64748B]/30'
                    }`}
                  />
                ))}
              </div>

              <button
                onClick={goNext}
                className="btn-gold-cta btn-gold-pill flex items-center gap-2 px-6 py-3 text-sm font-extrabold shadow-md transition-all cursor-pointer"
              >
                <span>{current === questions.length - 1 ? 'Ver resultados' : 'Siguiente'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
