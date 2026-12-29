'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  BookOpen,
  Brain,
  Target,
  Award,
  BarChart3,
  Search,
  ChevronRight,
  Flame,
  Clock,
  Play,
  TrendingUp,
  CheckCircle2,
  Zap,
  Star,
  Menu,
  X,
  Trophy,
  LogOut,
  AlertCircle,
  Shield,
  Printer,
  Lightbulb,
  Sparkles,
  Lock,
  User,
} from 'lucide-react'
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
} from 'recharts'
import { useAuth } from '@/hooks/use-auth'
import { useCourses } from '@/hooks/use-courses'
import { getUserEnrollments, EnrollmentWithCourse } from '@/services/enrollments'
import { getUserGlobalProgress, UserGlobalProgress } from '@/services/progress'
import { getUserCertificates, CertificateWithCourse } from '@/services/certificates'
import { getAvatarUrl } from '@/lib/supabase/storage'
import AIMentor from '@/components/ai-mentor'
import MaTechChat from '@/components/matech-chat'
import DashboardCoursesPanel from '@/components/dashboard-courses-panel'
import DashboardHome from '@/components/dashboard-home'
import ProfileModal from '@/components/profile-modal'
import {
  getUserGamification,
  getCompetencyRadarData,
  getUserProgressCurve,
  syncGamificationFromServer,
} from '@/services/gamification'
import { Badge, TopicPerformance, UserGamificationState } from '@/types/gamification'
import Link from 'next/link'

interface DashboardProps {
  onNavigate: (view: string) => void
  onOpenAuth?: () => void
  onSelectCourse?: (slug: string) => void
  onTabChange?: (tab: string) => void
  initialTab?: string
}

const SIDEBAR_ITEMS = [
  { icon: LayoutDashboard, label: 'Mi aula', view: 'dashboard' },
  { icon: BookOpen, label: 'Mis rutas', view: 'courses' },
  { icon: Target, label: 'Simulador', view: 'exam' },
  { icon: Brain, label: 'Mentor pedagógico', view: 'ai' },
  { icon: Award, label: 'Mis certificados', view: 'achievements' },
  { icon: BarChart3, label: 'Mis resultados', view: 'analytics' },
]

const ACHIEVEMENTS = [
  { icon: Flame, label: 'Racha de estudio activa', color: 'text-orange-500 bg-orange-500/10' },
  { icon: Star, label: 'Ruta de ascenso docente 1278', color: 'text-amber-500 bg-amber-500/10' },
  { icon: Trophy, label: 'Especialista en Evaluación MEN', color: 'text-violet-500 bg-violet-500/10' },
]

export default function Dashboard({
  onNavigate,
  onOpenAuth,
  onSelectCourse,
  onTabChange,
  initialTab = 'dashboard',
}: DashboardProps) {
  const { user, profile, isAuthenticated, role, signOut } = useAuth()
  const { courses: availableCourses } = useCourses()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeView, setActiveView] = useState(initialTab)

  // Cada pestaña del aula virtual tiene su URL (/aulavirtual/cursos, /aulavirtual/mentor…)
  useEffect(() => {
    if (activeView) onTabChange?.(activeView)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView])
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    if (initialTab) {
      setActiveView(initialTab)
    }
  }, [initialTab])

  const [enrollments, setEnrollments] = useState<EnrollmentWithCourse[]>([])
  const [stats, setStats] = useState<UserGlobalProgress | null>(null)
  const [certificates, setCertificates] = useState<CertificateWithCourse[]>([])
  const [selectedCert, setSelectedCert] = useState<CertificateWithCourse | null>(null)
  const [profileModalOpen, setProfileModalOpen] = useState(false)
  const [selectedAiCourseId, setSelectedAiCourseId] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [gamification, setGamification] = useState<UserGamificationState>(() => getUserGamification())

  useEffect(() => {
    if (user?.id) syncGamificationFromServer(user.id).then(setGamification)
  }, [user?.id])

  useEffect(() => {
    setGamification(getUserGamification(user?.id))
  }, [user?.id, activeView])

  const isEnrolled = enrollments.length > 0 || role === 'admin' || role === 'instructor'

  const { hasDiagnosticData, radarData } = useMemo(
    () => getCompetencyRadarData(gamification),
    [gamification]
  )

  const { hasProgressData, progressData } = useMemo(
    () => getUserProgressCurve(gamification, stats?.totalStudyHours || 0),
    [gamification, stats?.totalStudyHours]
  )

  const [aiMessage, setAiMessage] = useState('')
  const [aiHistory, setAiHistory] = useState([
    {
      role: 'ai',
      text: '¡Hola! Hoy es un excelente día para repasar el Decreto 1278, Evaluación por Competencias y Pedagogía Crítica. ¿En qué tema quiere profundizar?',
    },
  ])

  const loadDashboardData = useCallback(async () => {
    if (!user?.id) {
      setEnrollments([])
      setStats(null)
      setCertificates([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const userId = user.id
      const [enrollRes, statsRes, certsRes] = await Promise.all([
        getUserEnrollments(userId),
        getUserGlobalProgress(userId),
        getUserCertificates(userId),
      ])

      if (enrollRes.error) {
        setError(enrollRes.error.message)
      } else {
        setEnrollments(enrollRes.data || [])
      }

      if (statsRes.data) {
        setStats(statsRes.data)
      }
      if (certsRes.data) {
        setCertificates(certsRes.data)
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al cargar dashboard'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  const navigate = (view: string) => {
    setActiveView(view)
    setSidebarOpen(false)
    if (view === 'exam') {
      onNavigate('exam')
    } else if (view === 'learning') {
      onNavigate('learning')
    }
  }

  // El cuadro de preguntas rápidas abre el Mentor Pedagógico real (MaTech), no respuestas fijas.
  const sendMessage = () => {
    if (!aiMessage.trim()) return
    try {
      sessionStorage.setItem('matech_pending_question', aiMessage.trim())
    } catch {
      /* sin almacenamiento */
    }
    setAiMessage('')
    navigate('ai')
  }


  const displayName =
    profile?.full_name || (user?.email ? user.email.split('@')[0] : 'Docente')
  const userInitials =
    displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0].toUpperCase())
      .join('') || 'LD'
  const userAvatar = getAvatarUrl(profile?.avatar_url)

  const filteredEnrollments = enrollments.filter((enr) => {
    if (!searchTerm.trim()) return true
    const q = searchTerm.toLowerCase()
    return (
      (enr.course?.title || '').toLowerCase().includes(q) ||
      (enr.course?.category || '').toLowerCase().includes(q)
    )
  })

  return (
    <div className="flex h-screen bg-[#F8FAFC] text-[#1E293B] overflow-hidden">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          x:
            sidebarOpen || (typeof window !== 'undefined' && window.innerWidth >= 1024)
              ? 0
              : -280,
        }}
        className={`fixed lg:relative z-40 flex flex-col w-72 h-full bg-white border-r border-[#E2E8F0] transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E2E8F0]">
          <button onClick={() => onNavigate('home')} className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 shrink-0 group-hover:scale-105 transition-transform duration-300">
              <img src="/logo-icon.png" alt="Legado Docente" className="w-full h-full object-contain" />
            </div>
            <span className="leading-none"><span className="block font-extrabold font-display text-[#0038DF]">LEGADO DOCENTE</span><span className="block text-[10px] text-[#9C7316] italic font-medium tracking-tight mt-0.5">«Aprende, comparte, deja huella»</span></span>
          </button>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-[#F8FAFC] text-[#64748B] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* User Card */}
        <div className="px-6 py-5 border-b border-[#E2E8F0]">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-3">
                {userAvatar ? (
                  <img
                    src={userAvatar}
                    alt={displayName}
                    className="w-10 h-10 rounded-2xl object-cover border border-[#E2E8F0]"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-2xl bg-[#0038DF] text-white flex items-center justify-center text-xs font-bold shrink-0">
                    {userInitials}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#1E293B] truncate">{displayName}</p>
                  <div className="text-[11px] font-semibold truncate mt-0.5">
                    {role === 'admin' ? (
                      <span className="text-[#0038DF] font-bold">Superusuario Admin</span>
                    ) : role === 'instructor' ? (
                      <span className="text-[#9C7316] font-bold">Docente Formador</span>
                    ) : enrollments.length > 0 ? (
                      <span className="text-emerald-700 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                        Matrícula activa
                      </span>
                    ) : (
                      <span className="text-[#64748B] font-semibold flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                        Aspirante Registrado
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs pt-3 border-t border-[#E2E8F0]">
                <span className="text-[#64748B]">Cursos matriculados</span>
                <span className={`font-bold ${enrollments.length > 0 ? 'text-emerald-700' : 'text-[#64748B]'}`}>
                  {enrollments.length} {enrollments.length === 1 ? "activo" : "activos"}
                </span>
              </div>
              <button
                onClick={() => setProfileModalOpen(true)}
                className="w-full mt-2.5 py-1.5 px-3 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0038DF] text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <User className="w-3 h-3 text-[#C99E32]" />
                <span>Editar mi perfil</span>
              </button>
              {enrollments.length === 0 && (
                <button
                  onClick={() => onNavigate('pricing')}
                  className="w-full mt-2.5 py-1.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Lock className="w-3 h-3 text-amber-700" />
                  <span>Activar matrícula</span>
                </button>
              )}
            </>
          ) : (
            <div className="text-center py-2">
              <p className="text-xs text-[#64748B] mb-3">
                Inicie sesión para ver sus cursos matriculados
              </p>
              <button
                onClick={onOpenAuth}
                className="w-full py-2 btn-gold-cta btn-gold-pill text-xs font-bold text-[#1A1A1A] cursor-pointer"
              >
                Iniciar sesión
              </button>
            </div>
          )}
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto no-scrollbar space-y-1.5">
          {SIDEBAR_ITEMS.map(({ icon: Icon, label, view }) => {
            const isActive = activeView === view
            return (
              <button
                key={view}
                onClick={() => navigate(view)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-bold cursor-pointer transition-colors ${
                  isActive ? 'bg-[#EEF2FF] text-[#0038DF]' : 'text-[#475569] hover:bg-[#F6F8FC] hover:text-[#0038DF]'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" strokeWidth={isActive ? 2.2 : 1.9} />
                <span className="truncate">{label}</span>
              </button>
            )
          })}

          {(role === 'instructor' || role === 'admin') && (
            <div className="pt-4 mt-4 border-t border-[#E2E8F0] space-y-1.5">
              <p className="px-4 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                Gestión Académica
              </p>
              <Link
                href="/panel-docente"
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#0038DF]/10 text-[#0038DF] text-xs font-bold hover:bg-[#0038DF]/15 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> Panel Docente
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
              {role === 'admin' && (
                <Link
                  href="/superusuario"
                  className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#002299]/10 text-[#002299] text-xs font-bold hover:bg-[#002299]/15 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#0038DF]" /> Panel Superusuario
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          )}
        </nav>

        {/* Bottom items */}
        <div className="px-3 py-4 border-t border-[#E2E8F0] space-y-1">
          {isAuthenticated && (
            <button
              onClick={async () => {
                await signOut()
                onNavigate('home')
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="w-4.5 h-4.5" strokeWidth={1.8} />
              Cerrar sesión
            </button>
          )}
        </div>
      </motion.aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Container */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Topbar */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-[#F8FAFC] text-[#1E293B] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-[17px] font-extrabold text-[#1E293B]">{SIDEBAR_ITEMS.find((x) => x.view === activeView)?.label || 'Mi aula virtual'}</p>
          </div>
          <div className="flex items-center gap-3">
            {activeView !== 'courses' && (
              <button
                onClick={() => setActiveView('courses')}
                className="px-3.5 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#C99E32] text-[#0038DF] text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#C99E32]" />
                <span className="hidden md:inline">Mis rutas</span>
              </button>
            )}
            <button
              onClick={() => onNavigate('exam')}
              className="px-3.5 py-1.5 rounded-xl bg-[#0038DF] hover:bg-[#002299] text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Play className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Simulador CNSC</span>
            </button>
            {isAuthenticated ? (
              <button
                onClick={() => setProfileModalOpen(true)}
                title="Ver y editar mi perfil"
                className="flex items-center gap-3 pl-2 border-l border-[#E2E8F0] hover:opacity-85 transition-opacity cursor-pointer text-left"
              >
                <div className="hidden md:block">
                  <span className="text-xs font-bold text-[#1E293B] block leading-tight">
                    {displayName}
                  </span>
                  <span className="text-[10px] text-[#0038DF] font-semibold block">
                    Ver perfil
                  </span>
                </div>
                <div className="w-9 h-9 rounded-2xl bg-[#0038DF] text-white flex items-center justify-center text-xs font-bold shadow-xs">
                  {userInitials}
                </div>
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="btn-gold-cta btn-gold-pill px-4 py-2 text-xs font-bold cursor-pointer"
              >
                Iniciar sesión
              </button>
            )}
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto no-scrollbar">
          <div className="p-6 max-w-7xl mx-auto space-y-6">
            <AnimatePresence mode="wait">
              {activeView === 'courses' ? (
                <motion.div
                  key="courses"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <DashboardCoursesPanel
                    enrollments={enrollments}
                    availableCourses={availableCourses}
                    userId={user?.id}
                    userEmail={user?.email || undefined}
                    userName={displayName}
                    onSelectCourse={(slug) => {
                      if (onSelectCourse) onSelectCourse(slug)
                      else onNavigate('learning')
                    }}
                    onNavigateToExam={() => onNavigate('exam')}
                    onNavigateToPricing={() => onNavigate('pricing')}
                    onRefreshEnrollments={loadDashboardData}
                  />
                </motion.div>
              ) : activeView === 'ai' ? (
                <motion.div
                  key="ai"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  {!isEnrolled ? (
                    <div className="p-8 sm:p-12 rounded-3xl bg-white border-2 border-[#C99E32] shadow-2xl text-center max-w-3xl mx-auto space-y-6 relative overflow-hidden card-gold">
                      {/* Ambient background glow */}
                      <div className="absolute -top-24 -right-24 w-60 h-60 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
                      <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-[#C99E32]/10 rounded-full blur-3xl pointer-events-none" />

                      <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-[#7C3AED] via-[#4F46E5] to-[#0038DF] text-white flex items-center justify-center mx-auto shadow-2xl shadow-purple-600/30 glow-ring-purple">
                        <Brain className="w-10 h-10 text-[#E6C565] animate-sparkle" />
                        <Sparkles className="w-5 h-5 text-[#E6C565] absolute -top-1 -right-1 animate-sparkle" />
                      </div>

                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-50 via-amber-50/60 to-purple-50 border border-purple-200 text-[#7C3AED] text-xs font-extrabold uppercase tracking-wider shadow-2xs">
                        <Sparkles className="w-3.5 h-3.5 text-[#C99E32] animate-sparkle" />
                        Herramienta Exclusiva para Estudiantes Matriculados
                      </div>

                      <div>
                        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0038DF] mb-2">
                          Mentor Pedagógico con Inteligencia Artificial
                        </h2>
                        <p className="text-sm text-[#1E293B] max-w-xl mx-auto leading-relaxed">
                          El tutor inteligente entrenado en el marco normativo colombiano (Ley 115 de 1994, Decreto Ley 1278 de 2002, Decreto 1290 de 2009 y casos situacionales de la CNSC) está reservado exclusivamente para los estudiantes del <strong>Curso de Preparación Ingreso a la Carrera Docente (140 Horas)</strong>.
                        </p>
                      </div>

                      <div className="grid sm:grid-cols-3 gap-4 text-left max-w-2xl mx-auto">
                        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#7C3AED]/40 hover:shadow-md transition-all duration-300">
                          <Sparkles className="w-5 h-5 text-[#7C3AED] mb-2 animate-sparkle" />
                          <h4 className="text-xs font-bold text-[#0038DF]">Dudas Normativas 24/7</h4>
                          <p className="text-[11px] text-[#64748B] mt-1">
                            Aclaraciones sobre estatutos, escalafón docente y gobierno escolar al instante.
                          </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#0038DF]/40 hover:shadow-md transition-all duration-300">
                          <Target className="w-5 h-5 text-[#0038DF] mb-2" />
                          <h4 className="text-xs font-bold text-[#0038DF]">Casos Situacionales</h4>
                          <p className="text-[11px] text-[#64748B] mt-1">
                            Entrenamiento guiado para responder casos de convivencia escolar (Ley 1620).
                          </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#C99E32]/40 hover:shadow-md transition-all duration-300">
                          <Award className="w-5 h-5 text-[#9C7316] mb-2" />
                          <h4 className="text-xs font-bold text-[#0038DF]">Estrategias de Descarte</h4>
                          <p className="text-[11px] text-[#64748B] mt-1">
                            Técnicas para identificar opciones distractoras en preguntas tipo CNSC.
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                        <button
                          onClick={() => onNavigate('pricing')}
                          className="btn-gold-cta btn-gold-pill px-8 py-3.5 text-sm font-extrabold cursor-pointer shadow-lg flex items-center gap-2"
                        >
                          <span>Ver Planes y Realizar Matrícula</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onNavigate('exam')}
                          className="px-6 py-3 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#0038DF] hover:bg-white text-[#0038DF] text-xs font-bold cursor-pointer transition-all shadow-2xs hover:shadow-sm"
                        >
                          Presentar Prueba Diagnóstica Gratuita
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {enrollments.length > 1 && (
                        <div className="flex items-center justify-between p-3.5 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
                          <div className="flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-[#0038DF]" />
                            <span className="text-xs font-bold text-[#1E293B]">
                              Base de Conocimiento del Curso:
                            </span>
                          </div>
                          <select
                            value={
                              selectedAiCourseId ||
                              enrollments[0]?.course_id ||
                              'preparacion-ingreso-carrera-docente'
                            }
                            onChange={(e) => setSelectedAiCourseId(e.target.value)}
                            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0038DF]"
                          >
                            {enrollments.map((enr) => (
                              <option key={enr.course_id} value={enr.course_id}>
                                {enr.course?.title || enr.course_id}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <MaTechChat
                        courseId={
                          selectedAiCourseId ||
                          enrollments[0]?.course_id ||
                          'preparacion-ingreso-carrera-docente'
                        }
                        courseTitle={
                          (
                            enrollments.find(
                              (e) =>
                                e.course_id ===
                                (selectedAiCourseId || enrollments[0]?.course_id)
                            )?.course?.title ||
                            'Curso de Preparación Ingreso a la Carrera Docente'
                          )
                        }
                        studentName={
                          profile?.first_name || profile?.full_name || 'Estudiante'
                        }
                      />
                    </div>
                  )}
                </motion.div>
              ) : activeView === 'achievements' ? (
                <motion.div
                  key="achievements"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  <div className="p-8 rounded-3xl bg-white border-2 border-[#C99E32] shadow-xl space-y-6">
                    <div className="flex items-center justify-between pb-6 border-b border-[#E2E8F0]">
                      <div>
                        <span className="eyebrow-white-pill mb-2">CERTIFICADOS</span>
                        <h2 className="title-h1 text-2xl font-extrabold text-[#0038DF]">
                          Sus certificados y reconocimientos
                        </h2>
                        <p className="text-xs text-[#64748B] font-medium">
                          Certificaciones verificables emitidas con código de registro único de Legado Docente
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-gold-metallic text-[#1A1A1A] flex items-center justify-center font-bold shadow-md">
                        <Award className="w-6 h-6" />
                      </div>
                    </div>

                    {certificates.length === 0 ? (
                      <div className="text-center py-12 px-6 rounded-2xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0] space-y-3">
                        <Award className="w-12 h-12 text-[#C99E32] mx-auto" />
                        <h4 className="font-extrabold text-[#0038DF] text-base">
                          Aún no tiene certificados emitidos
                        </h4>
                        <p className="text-xs text-[#1E293B] max-w-md mx-auto">
                          Su certificado se emite al completar todos los pasos de los 13 módulos del curso.
                        </p>
                        <button
                          onClick={() => setActiveView('courses')}
                          className="btn-gold-cta btn-gold-pill px-6 py-2.5 text-xs font-bold inline-flex items-center gap-2 cursor-pointer mt-2"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Ir al Plan de 140 Horas</span>
                        </button>
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-4">
                        {certificates.map((cert) => (
                          <div
                            key={cert.id}
                            className="p-5 rounded-2xl bg-[#F8FAFC] border-2 border-[#C99E32] hover:shadow-lg flex items-center justify-between gap-4 transition-all"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="w-12 h-12 rounded-xl bg-gold-metallic text-[#1A1A1A] flex items-center justify-center shrink-0 shadow-sm">
                                <Award className="w-6 h-6" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-extrabold text-[#0038DF] truncate">
                                  {cert.course?.title || 'Certificación de Formación Docente'}
                                </p>
                                <p className="text-xs font-mono font-bold text-[#9C7316] mt-0.5">
                                  Código: {cert.certificate_number}
                                </p>
                                <p className="text-[11px] text-[#64748B]">
                                  Emitido: {new Date(cert.issued_at).toLocaleDateString('es-CO')}
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => setSelectedCert(cert)}
                              className="px-4 py-2 rounded-xl bg-[#0038DF] hover:bg-[#002299] text-white text-xs font-bold shrink-0 shadow-xs cursor-pointer"
                            >
                              Ver Diploma
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-6 border-t border-[#E2E8F0]">
                      <h3 className="font-extrabold text-sm text-[#0038DF] uppercase tracking-wider mb-4 flex items-center gap-2">
                        <Flame className="w-4 h-4 text-[#C99E32]" />
                        Insignias de Maestría Docente ({gamification.unlockedBadges.length})
                      </h3>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {gamification.unlockedBadges.map((badge: Badge) => (
                          <div
                            key={badge.id}
                            className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3"
                          >
                            <span className="text-2xl p-2 rounded-xl bg-white border border-[#E2E8F0] shadow-2xs">
                              {badge.icon}
                            </span>
                            <div>
                              <p className="text-xs font-bold text-[#1E293B]">{badge.title}</p>
                              <p className="text-[11px] text-[#64748B] line-clamp-1">{badge.description}</p>
                              <span className="text-[10px] font-mono text-[#0038DF] font-bold">+{badge.xpReward} XP</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : activeView === 'analytics' ? (
                <motion.div
                  key="analytics"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  <div className="grid lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 p-6 rounded-3xl bg-white border-2 border-[#C99E32] shadow-xl">
                      <div className="flex items-center justify-between mb-5">
                        <div>
                          <span className="eyebrow-white-pill mb-1">MÉTRICAS COGNITIVAS</span>
                          <h3 className="font-extrabold text-xl text-[#0038DF]">
                            Evolución de Rendimiento
                          </h3>
                          <p className="text-xs text-[#64748B] mt-0.5">
                            Puntuaciones estimadas en respuestas y simulacros CNSC
                          </p>
                        </div>
                        {hasProgressData && (
                          <div className="flex items-center gap-1.5 text-xs text-[#0038DF] font-extrabold bg-[#0038DF]/10 px-3 py-1.5 rounded-full border border-[#0038DF]/20">
                            <TrendingUp className="w-4 h-4 text-[#0038DF]" />
                            {gamification.xp} XP acumulados
                          </div>
                        )}
                      </div>
                      {!hasProgressData ? (
                        <div className="h-64 flex flex-col items-center justify-center text-center p-6 rounded-2xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0]">
                          <div className="w-12 h-12 rounded-2xl bg-[#0038DF]/10 text-[#0038DF] flex items-center justify-center mb-3">
                            <TrendingUp className="w-6 h-6" />
                          </div>
                          <p className="text-sm font-extrabold text-[#0038DF]">Sin actividad de estudio registrada</p>
                          <p className="text-xs text-[#64748B] max-w-sm mt-1 leading-relaxed">
                            Sus horas de estudio y puntajes en simulacros se registrarán automáticamente a medida que complete lecciones o presente su prueba diagnóstica.
                          </p>
                          <button
                            onClick={() => onNavigate('exam')}
                            className="btn-gold-cta btn-gold-pill px-5 py-2 text-xs font-bold cursor-pointer mt-3 shadow-xs"
                          >
                            Presentar Prueba Diagnóstica Gratuita
                          </button>
                        </div>
                      ) : (
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                              data={progressData}
                              margin={{ top: 10, right: 10, bottom: 0, left: -20 }}
                            >
                              <defs>
                                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#0038DF" stopOpacity={0.3} />
                                  <stop offset="95%" stopColor="#C99E32" stopOpacity={0.02} />
                                </linearGradient>
                              </defs>
                              <XAxis
                                dataKey="day"
                                tick={{ fontSize: 12, fill: '#64748B' }}
                                axisLine={false}
                                tickLine={false}
                              />
                              <Tooltip
                                contentStyle={{
                                  background: '#FFFFFF',
                                  border: '1.5px solid #C99E32',
                                  borderRadius: '14px',
                                  fontSize: 12,
                                  color: '#1E293B',
                                  boxShadow: '0 8px 24px rgba(0, 56, 223, 0.12)',
                                }}
                                labelStyle={{ color: '#0038DF', fontWeight: 700 }}
                                itemStyle={{ color: '#0038DF' }}
                              />
                              <Area
                                type="monotone"
                                dataKey="score"
                                stroke="#0038DF"
                                strokeWidth={3}
                                fill="url(#scoreGrad)"
                                dot={{ stroke: '#C99E32', strokeWidth: 2, r: 4, fill: '#FFFFFF' }}
                              />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>

                    <div className="p-6 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm">
                      <h3 className="font-extrabold text-lg text-[#0038DF] mb-1">
                        Radar de Competencias
                      </h3>
                      <p className="text-xs text-[#64748B] mb-4">Alineación con el Decreto 1278</p>
                      {!hasDiagnosticData ? (
                        <div className="h-64 flex flex-col items-center justify-center text-center p-6 rounded-2xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0]">
                          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-[#9C7316] flex items-center justify-center mb-3">
                            <Target className="w-6 h-6" />
                          </div>
                          <p className="text-sm font-extrabold text-[#0038DF]">Diagnóstico Pedagógico Pendiente</p>
                          <p className="text-xs text-[#64748B] max-w-xs mt-1 leading-relaxed">
                            Presente la prueba de 5 preguntas del Decreto 1278 para calcular su radar de competencias en tiempo real.
                          </p>
                          <button
                            onClick={() => onNavigate('exam')}
                            className="btn-gold-cta btn-gold-pill px-5 py-2 text-xs font-bold cursor-pointer mt-3 shadow-xs"
                          >
                            Presentar Prueba Diagnóstica Gratuita
                          </button>
                        </div>
                      ) : (
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={radarData}>
                              <PolarGrid stroke="#E2E8F0" />
                              <PolarAngleAxis
                                dataKey="subject"
                                tick={{ fontSize: 11, fill: '#1E293B', fontWeight: 600 }}
                              />
                              <Radar
                                dataKey="A"
                                stroke="#0038DF"
                                fill="#0038DF"
                                fillOpacity={0.25}
                                strokeWidth={2.5}
                              />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ) : (
                /* VISTA DEFAULT: OVERVIEW */
                <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                  <DashboardHome
                    name={displayName}
                    userId={user?.id}
                    enrollments={enrollments}
                    loading={loading}
                    isEnrolled={isEnrolled}
                    onOpenCourse={(slug) => {
                      if (onSelectCourse) onSelectCourse(slug)
                      else onNavigate('learning')
                    }}
                    onOpenTab={setActiveView}
                    onNavigate={onNavigate}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Modal de Certificado */}
      <AnimatePresence>
        {selectedCert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl rounded-3xl bg-card border-2 border-amber-500/40 shadow-2xl p-8 text-center space-y-6"
            >
              <button
                onClick={() => setSelectedCert(null)}
                className="absolute top-5 right-5 p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-16 h-16 rounded-2xl bg-amber-500/15 text-amber-500 border border-amber-500/30 flex items-center justify-center mx-auto">
                <Award className="w-9 h-9" />
              </div>

              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-widest text-amber-500">
                  Certificación Académica Verificada • Legado Docente Colombia
                </p>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-foreground">
                  Certificado de Formación Docente
                </h2>
              </div>

              <div className="p-6 rounded-2xl bg-muted/40 border border-border/60 space-y-3">
                <p className="text-xs text-muted-foreground">Se otorga el presente certificado a:</p>
                <p className="font-display font-bold text-xl text-primary">{displayName}</p>
                <p className="text-xs text-muted-foreground">
                  Por haber cursado el programa de cualificación docente:
                </p>
                <p className="font-display font-bold text-base text-foreground">
                  {selectedCert.course?.title || 'Curso Legado Docente'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-[11px] text-muted-foreground font-mono">
                  <span>Código: {selectedCert.certificate_number}</span>
                  <span>•</span>
                  <span>
                    Fecha: {new Date(selectedCert.issued_at).toLocaleDateString('es-CO')}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href={selectedCert.pdf_url || `/api/certificates/${selectedCert.certificate_number}/pdf`}
                  target="_blank"
                  rel="noopener"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold shadow-lg flex items-center justify-center gap-2"
                >
                  <Printer className="w-4 h-4" /> Descargar certificado (PDF)
                </a>
                <button
                  onClick={() => setSelectedCert(null)}
                  className="px-6 py-2.5 rounded-xl glass border border-border/70 text-xs font-semibold text-foreground"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de Perfil del Estudiante */}
      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        enrolledCoursesCount={enrollments.length}
      />
    </div>
  )
}
