'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import Navigation from '@/components/navigation'
import HeroSection from '@/components/hero-section'
import { FeaturesSection, TestimonialsSection, PathsSection, CTASection, AboutSummarySection, IngresoSection, EnglishPromoSection } from '@/components/landing-sections'
import Footer from '@/components/footer'
import { AuthProvider, useAuth } from '@/hooks/use-auth'
import AuthModal from '@/components/auth-modal'
import WelcomeCaseModal from '@/components/welcome-case-modal'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client'

import ParticleCanvas from '@/components/particle-canvas'
import { AppRoute, AppView, buildPath, parsePath, PAGE_TITLES, DEFAULT_COURSE_SLUG, resolveCourseSlug } from '@/lib/routes'
import { afterAuthView } from '@/lib/after-auth'
import EnglishCourseView from '@/components/english-course-view'
import { EFMC_SLUG } from '@/lib/english-course'
import PackageCourseView from '@/components/package-course-view'
import { packageBySlug } from '@/lib/package-courses'

// Dynamic imports for view components
const Dashboard = dynamic(() => import('@/components/dashboard'))
const ExamSimulator = dynamic(() => import('@/components/exam-simulator'))
const LearningView = dynamic(() => import('@/components/learning-view'))
const PricingView = dynamic(() => import('@/components/pricing-view'))
const AboutView = dynamic(() => import('@/components/about-view'))
const CoursesView = dynamic(() => import('@/components/courses-view'))

type View =
  | 'home'
  | 'dashboard'
  | 'exam'
  | 'learning'
  | 'courses'
  | 'pricing'
  | 'about'
  | 'login'
  | 'teachers'
  | 'leadership'
  | 'onboarding'

function MainApp({ initialRoute }: { initialRoute: AppRoute }) {
  const [view, setViewState] = useState<View>(initialRoute.view as View)
  const [selectedCourseSlug, setSelectedCourseSlug] = useState(initialRoute.courseSlug || DEFAULT_COURSE_SLUG)
  const [selectedLessonId, setSelectedLessonId] = useState<string | undefined>(initialRoute.lessonId)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin')
  const [pendingViewAfterAuth, setPendingViewAfterAuth] = useState<View | null>(null)
  const [dashboardTab, setDashboardTabState] = useState<string>(initialRoute.dashboardTab || 'dashboard')
  const [authErrorBanner, setAuthErrorBanner] = useState<string | null>(null)
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null)

  const { user, profile, isAuthenticated, isDemo, role, isLoading } = useAuth()

  // ── Rutas: cada vista tiene su URL (/cursos, /cursos/pilcd, /aulavirtual, /simulador, /pagos…) ──
  const currentRoute = (): AppRoute => ({
    view: view as AppView,
    courseSlug: selectedCourseSlug,
    lessonId: selectedLessonId,
    dashboardTab,
  })
  const pushRoute = (route: AppRoute, replace = false) => {
    if (typeof window === 'undefined') return
    const path = buildPath(route)
    if (window.location.pathname !== path) {
      if (replace) window.history.replaceState(null, '', path)
      else window.history.pushState(null, '', path)
    }
    document.title = PAGE_TITLES[route.view] || PAGE_TITLES.home
  }
  const applyRoute = (route: AppRoute) => {
    setViewState(route.view as View)
    if (route.courseSlug) setSelectedCourseSlug(route.courseSlug)
    setSelectedLessonId(route.lessonId)
    if (route.dashboardTab) setDashboardTabState(route.dashboardTab)
  }
  const setView = (v: View) => {
    setViewState(v)
    const known = ['home', 'dashboard', 'exam', 'learning', 'courses', 'pricing', 'about']
    if (known.includes(v)) pushRoute({ ...currentRoute(), view: v as AppView, lessonId: v === 'learning' ? selectedLessonId : undefined })
  }
  const setDashboardTab = (tab: string) => {
    setDashboardTabState(tab)
  }
  const handleDashboardTabChange = (tab: string) => {
    setDashboardTabState(tab)
    if (tab === 'exam') return
    pushRoute({ view: 'dashboard', dashboardTab: tab })
  }
  const handleLessonChange = (lessonId: string) => {
    setSelectedLessonId(lessonId)
    pushRoute({ view: 'learning', courseSlug: selectedCourseSlug, lessonId }, true)
  }

  useEffect(() => {
    document.title = PAGE_TITLES[view as AppView] || PAGE_TITLES.home
    if (initialRoute.auth) {
      setAuthModalMode(initialRoute.auth)
      setAuthModalOpen(true)
    }
    const onPop = () => {
      const r = parsePath(window.location.pathname)
      if (r) applyRoute(r)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Manejo de parámetros tras retorno de OAuth o errores
  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const authError = params.get('auth_error') || params.get('error_description')
    const viewParam = params.get('view')
    const codeParam = params.get('code')
    const paymentSuccess = params.get('payment_success')
    const refParam = params.get('ref')

    if (paymentSuccess) {
      setPaymentNotice(
        `¡Pago recibido! Su comprobante (${refParam || 'Referencia de pago'}) quedó registrado. Su cuenta se activará en breve.`
      )
      window.history.replaceState({}, document.title, window.location.pathname)
    } else if (authError) {
      setAuthErrorBanner(decodeURIComponent(authError))
      window.history.replaceState({}, document.title, window.location.pathname)
    } else if (codeParam) {
      if (isSupabaseConfigured()) {
        getSupabase()
          .auth.exchangeCodeForSession(codeParam)
          .then(({ data }) => {
            if (data?.session) {
              setView('dashboard')
            }
          })
          .catch((err) => {
            console.error('[page] Error al intercambiar código PKCE:', err)
          })
          .finally(() => {
            setTimeout(() => {
              window.history.replaceState({}, document.title, window.location.pathname)
            }, 600)
          })
      } else {
        setView('dashboard')
        setTimeout(() => {
          window.history.replaceState({}, document.title, window.location.pathname)
        }, 600)
      }
    } else if (viewParam === 'onboarding') {
      setAuthModalMode('signup')
      setAuthModalOpen(true)
      setTimeout(() => {
        window.history.replaceState({}, document.title, window.location.pathname)
      }, 600)
    } else if (viewParam === 'pricing' || viewParam === 'courses' || viewParam === 'exam') {
      setView(viewParam as View)
    } else if (viewParam === 'dashboard') {
      setView('dashboard')
      setTimeout(() => {
        window.history.replaceState({}, document.title, window.location.pathname)
      }, 600)
    }
  }, [])

  const openAuth = (mode: 'signin' | 'signup' = 'signin', nextView?: View) => {
    setAuthModalMode(mode)
    if (nextView) setPendingViewAfterAuth(nextView)
    setAuthModalOpen(true)
  }

  // Cambiar de curso o ir al catálogo, al simulador o a pagos abre una pestaña nueva;
  // inicio, aula virtual y los pasos dentro del curso siguen en la misma pestaña.
  const openInNewTab = (route: AppRoute) => {
    if (typeof window === 'undefined') return false
    const path = buildPath(route)
    if (window.location.pathname === path) return false
    // Si el navegador bloquea la ventana, se navega en la misma pestaña.
    const w = window.open(path, '_blank')
    if (w) w.opener = null
    return w !== null
  }

  const navigate = (v: string) => {
    if (v === 'courses' || v === 'exam' || v === 'pricing') {
      const target: AppRoute =
        v === 'courses' && isAuthenticated ? { view: 'dashboard', dashboardTab: 'courses' } : { view: v as AppView }
      if (openInNewTab(target)) return
    }
    if (v === 'login') {
      openAuth('signin')
      return
    }
    if (v === 'onboarding') {
      openAuth('signup')
      return
    }

    // Si el usuario ya está autenticado y pide ver cursos, no devolverlo al inicio público
    // sino abrir directamente el Panel de Cursos dentro de su sesión en el Dashboard
    if (v === 'courses' && isAuthenticated) {
      setDashboardTabState('courses')
      setViewState('dashboard')
      pushRoute({ view: 'dashboard', dashboardTab: 'courses' })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    // Proteger sección de Dashboard si no está autenticado
    if (v === 'dashboard') {
      if (!isAuthenticated) {
        openAuth('signin', 'dashboard')
        return
      }
      setDashboardTabState('dashboard')
      setViewState('dashboard')
      pushRoute({ view: 'dashboard', dashboardTab: 'dashboard' })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setView(v as View)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSelectCourse = (slug: string) => {
    if (openInNewTab({ view: 'learning', courseSlug: slug })) return
    setSelectedCourseSlug(slug)
    setSelectedLessonId(undefined)
    setViewState('learning')
    pushRoute({ view: 'learning', courseSlug: slug })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAuthSuccess = () => {
    const resume = afterAuthView()
    if (resume) {
      // El simulador o la página de planes retoman solos lo que la persona quería hacer.
      setPendingViewAfterAuth(null)
      if (view !== resume) setView(resume)
      return
    }
    if (pendingViewAfterAuth) {
      if (pendingViewAfterAuth === 'courses') {
        setDashboardTabState('courses')
        setViewState('dashboard')
        pushRoute({ view: 'dashboard', dashboardTab: 'courses' })
      } else {
        setView(pendingViewAfterAuth)
      }
      setPendingViewAfterAuth(null)
    } else {
      setDashboardTabState('dashboard')
      setViewState('dashboard')
      pushRoute({ view: 'dashboard', dashboardTab: 'dashboard' })
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F3F8FD] flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-2 border-[#176FC1] border-t-transparent rounded-full animate-spin mb-4" />
        <span className="font-display font-bold text-[#142D49] text-sm tracking-tight animate-pulse">
          Legado Docente
        </span>
      </div>
    )
  }

  // Dashboard view
  if (view === 'dashboard') {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Dashboard
          initialTab={dashboardTab}
          onTabChange={handleDashboardTabChange}
          onNavigate={navigate}
          onOpenAuth={() => openAuth('signin')}
          onSelectCourse={handleSelectCourse}
        />
        <AuthModal
          isOpen={authModalOpen}
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
        <WelcomeCaseModal onContinue={() => navigate('exam')} />
      </div>
    )
  }

  // Exam simulator view
  if (view === 'exam') {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <ExamSimulator onNavigate={navigate} />
        <AuthModal
          isOpen={authModalOpen}
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      </div>
    )
  }

  // Rutas en paquete: período de prueba, ascenso y reubicación, directivos
  const pkgCourse = view === 'learning' ? packageBySlug(resolveCourseSlug(selectedCourseSlug || '')) : null
  if (pkgCourse) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <PackageCourseView
          key={`${pkgCourse.pkg}-${user?.id || 'anon'}`}
          config={pkgCourse}
          initialPage={selectedLessonId}
          onPageChange={(seg) => {
            setSelectedLessonId(seg)
            pushRoute({ view: 'learning', courseSlug: pkgCourse.slug, lessonId: seg })
          }}
          onNavigate={navigate}
          onOpenAuth={(mode) => openAuth(mode || 'signin')}
        />
        <AuthModal
          isOpen={authModalOpen}
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      </div>
    )
  }

  // Learning / Course detail view
  if (view === 'learning' && resolveCourseSlug(selectedCourseSlug || '') === EFMC_SLUG) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <EnglishCourseView
          key={user?.id || 'anon'}
          initialWeek={selectedLessonId}
          onWeekChange={(seg) => {
            setSelectedLessonId(seg)
            pushRoute({ view: 'learning', courseSlug: EFMC_SLUG, lessonId: seg })
          }}
          onNavigate={navigate}
          onOpenAuth={(mode) => openAuth(mode || 'signin')}
        />
        <AuthModal
          isOpen={authModalOpen}
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      </div>
    )
  }

  if (view === 'learning') {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <LearningView
          courseSlug={selectedCourseSlug}
          initialLessonId={selectedLessonId}
          onLessonChange={handleLessonChange}
          onNavigate={navigate}
          onOpenAuth={() => openAuth('signin')}
        />
        <AuthModal
          isOpen={authModalOpen}
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      </div>
    )
  }

  // Courses catalog view
  if (view === 'courses') {
    return (
      <>
        <ParticleCanvas />
        <Navigation onNavigate={navigate} currentView={view} onOpenAuth={openAuth} />
        <main className="pt-16 lg:pt-[76px]">
          <CoursesView onSelectCourse={handleSelectCourse} onNavigate={navigate} />
        </main>
        <Footer onNavigate={navigate} />
        <AuthModal
          isOpen={authModalOpen}
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      </>
    )
  }

  // Pricing view
  if (view === 'pricing') {
    return (
      <>
        <ParticleCanvas />
        <Navigation onNavigate={navigate} currentView={view} onOpenAuth={openAuth} />
        <main className="pt-16 lg:pt-[76px]">
          <PricingView onNavigate={navigate} />
        </main>
        <Footer onNavigate={navigate} />
        <AuthModal
          isOpen={authModalOpen}
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      </>
    )
  }

  // Quiénes somos
  if (view === 'about') {
    return (
      <>
        <Navigation onNavigate={navigate} currentView={view} onOpenAuth={openAuth} />
        <main className="pt-16 lg:pt-[76px]">
          <AboutView />
        </main>
        <Footer onNavigate={navigate} />
        <AuthModal
          isOpen={authModalOpen}
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      </>
    )
  }

  // Home / Landing page
  return (
    <>
      <ParticleCanvas />
      {paymentNotice && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="p-4 rounded-2xl glass border border-emerald-500/40 bg-card/95 backdrop-blur-md shadow-2xl flex items-center justify-between gap-3 text-xs text-emerald-400">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
              <span>{paymentNotice}</span>
            </div>
            <button
              onClick={() => setPaymentNotice(null)}
              className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Cerrar aviso"
            >
              ✕
            </button>
          </div>
        </div>
      )}
      {authErrorBanner && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="p-3.5 rounded-2xl glass border border-amber-500/40 bg-card/95 backdrop-blur-md shadow-2xl flex items-center justify-between gap-3 text-xs text-amber-400">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>{authErrorBanner}</span>
            </div>
            <button
              onClick={() => setAuthErrorBanner(null)}
              className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Cerrar aviso"
            >
              ✕
            </button>
          </div>
        </div>
      )}
      <Navigation onNavigate={navigate} currentView={view} onOpenAuth={openAuth} />
      <main>
        <HeroSection
          onNavigate={navigate}
          onOpenAuth={openAuth}
          isAuthenticated={isAuthenticated}
          role={role}
          userName={profile?.full_name || user?.email?.split('@')[0]}
        />
        <AboutSummarySection onNavigate={navigate} />
        <PathsSection onNavigate={navigate} />
        <TestimonialsSection />
        <FeaturesSection />
        <IngresoSection onNavigate={navigate} />
        <EnglishPromoSection />
        <CTASection onNavigate={navigate} />
      </main>
      <Footer onNavigate={navigate} />
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />
      <WelcomeCaseModal onContinue={() => navigate('exam')} />
    </>
  )
}

export default function AppShell({ initialRoute }: { initialRoute: AppRoute }) {
  return (
    <AuthProvider>
      <MainApp initialRoute={initialRoute} />
    </AuthProvider>
  )
}
