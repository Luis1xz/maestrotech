'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import {
  BookOpen, Brain, Award, Users, BarChart3, Clock,
  CheckCircle2, Star, ArrowRight, Layers, Target,
  FileText, Lightbulb, Globe, Flame, TrendingUp, Sparkles,
  Languages, ShieldCheck, ClipboardCheck, School,
} from 'lucide-react'

/* =====================
   FEATURES SECTION
   ===================== */
const FEATURES = [
  {
    icon: Brain,
    title: 'Mentor pedagógico MaTech',
    description: 'Resuelve sus dudas con base en las lecturas y los videos de su ruta, y le indica la fuente.',
    iconBg: 'bg-[#0038DF]/10 text-[#0038DF]',
  },
  {
    icon: Target,
    title: 'Simulacros con explicación',
    description: 'Simulacros de entrada y salida en cada módulo, con la explicación de cada opción y la norma que la sustenta.',
    iconBg: 'bg-[#9C7316]/10 text-[#9C7316]',
  },
  {
    icon: BarChart3,
    title: 'Resultados por competencia',
    description: 'Vea su resultado en cada competencia y su ganancia de aprendizaje entre el simulacro de entrada y el de salida.',
    iconBg: 'bg-[#0038DF]/10 text-[#0038DF]',
  },
  {
    icon: Users,
    title: 'Talleres en vivo',
    description: 'En cada módulo, un encuentro sincrónico para resolver casos escolares con colegas y un tutor.',
    iconBg: 'bg-[#0038DF]/10 text-[#0038DF]',
  },
  {
    icon: Award,
    title: 'Certificado verificable',
    description: 'Al terminar una ruta recibe un certificado con un código que cualquiera puede verificar.',
    iconBg: 'bg-gold-metallic text-[#1A1A1A]',
  },
  {
    icon: FileText,
    title: 'Lectura de la fuente oficial',
    description: 'Guías de lectura de cada norma con su cuaderno de trabajo en la plataforma: lo que usted escribe queda guardado en su cuenta.',
    iconBg: 'bg-[#9C7316]/10 text-[#9C7316]',
  },
]

function FadeIn({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function FeaturesSection() {
  return (
    <section className="relative py-28 px-6 overflow-hidden bg-white">
      <div className="max-w-7xl mx-auto">
        <FadeIn className="text-center mb-20">
          <div className="mb-4">
            <span className="eyebrow-white-pill shadow-xs">
              <Lightbulb className="w-4 h-4 text-[#C99E32]" />
              En todas nuestras rutas
            </span>
          </div>
          <h2 className="title-h1 text-4xl md:text-5xl lg:text-6xl text-[#0038DF] text-balance mb-3">
            Lo que encuentra en la plataforma
          </h2>
          <div className="gold-divider mx-auto mb-6" />
          <p className="text-base sm:text-lg text-[#1E293B] max-w-2xl mx-auto leading-relaxed">
            Herramientas pensadas para el docente colombiano, siempre con la fuente oficial citada.
          </p>
        </FadeIn>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, description, iconBg }, i) => (
            <FadeIn key={title} delay={i * 0.08}>
              <div className="group relative h-full p-8 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#C99E32] transition-all duration-300 shadow-sm hover:shadow-xl overflow-hidden">
                <div className="w-12 h-12 rounded-2xl bg-[#0038DF]/10 text-[#0038DF] flex items-center justify-center mb-5 group-hover:bg-gold-metallic group-hover:text-[#1A1A1A] transition-colors">
                  <Icon className="w-6 h-6" strokeWidth={2} />
                </div>
                <h3 className="title-h1 text-xl font-extrabold text-[#0038DF] mb-3">{title}</h3>
                <p className="text-sm text-[#1E293B]/80 leading-relaxed">{description}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

/* =====================
   EXAM PREVIEW
   ===================== */
const EXAM_QUESTIONS = [
  { competency: 'Pedagogía y Constructivismo', progress: 85, color: 'bg-[#0038DF]' },
  { competency: 'Legislación Educativa (Decreto 1290/1278)', progress: 72, color: 'bg-[#9C7316]' },
  { competency: 'Juicio Situacional en Aula', progress: 80, color: 'bg-[#0038DF]' },
  { competency: 'Evaluación Formativa y Continua', progress: 68, color: 'bg-gold-metallic' },
]

export function ExamPreviewSection({ onNavigate }: { onNavigate: (v: string) => void }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} className="relative py-28 px-6 overflow-hidden bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Text */}
          <FadeIn>
            <div className="mb-4">
              <span className="eyebrow-white-pill shadow-xs">
                <Target className="w-4 h-4 text-[#C99E32]" />
                Simulador de Exámenes CNSC
              </span>
            </div>
            <h2 className="title-h1 text-4xl md:text-5xl font-extrabold text-[#0038DF] text-balance mb-3">
              Practique con casos del estilo de la prueba.
            </h2>
            <div className="gold-divider mb-6" />
            <p className="text-base sm:text-lg text-[#1E293B] leading-relaxed mb-8">
              Preguntas de juicio situacional con tiempo límite y la explicación de cada opción.
            </p>
            <ul className="space-y-3 mb-10">
              {[
                'Modalidad examen cronometrado con temporizador real',
                'Retroalimentación con justificación pedagógica y Decreto 1290',
                'Radar de competencias y puntos prioritarios de refuerzo',
                'Historial de evolución y reconocimiento formativo',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-[#1E293B] font-medium">
                  <CheckCircle2 className="w-5 h-5 text-[#0038DF] shrink-0 mt-0.5" strokeWidth={2.2} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => onNavigate('exam')}
              className="btn-gold-cta btn-gold-pill inline-flex items-center gap-2 px-8 py-3.5 text-sm font-bold text-[#1A1A1A] cursor-pointer"
            >
              <span>Iniciar simulacro ahora</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </FadeIn>

          {/* Preview card */}
          <motion.div
            initial={{ opacity: 0, x: 32 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="float"
          >
            <div className="relative p-8 rounded-2xl bg-white border-2 border-[#C99E32] shadow-xl">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs text-[#9C7316] uppercase tracking-widest font-extrabold mb-1">Simulacro en progreso</p>
                  <p className="title-h1 font-extrabold text-base text-[#0038DF]">Concurso Méritos Docente 2026</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <Clock className="w-4 h-4 text-[#0038DF]" />
                  <span className="text-sm font-mono font-bold text-[#1E293B]">42:15</span>
                </div>
              </div>

              {/* Question */}
              <div className="p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] mb-6">
                <p className="text-xs text-[#0038DF] font-extrabold uppercase tracking-wide mb-2">Pregunta 18 / 60</p>
                <p className="text-sm font-bold text-[#1E293B] leading-relaxed">
                  De acuerdo con el Decreto 1290 y el modelo constructivista, ¿cuál es el principio orientador de la evaluación en el aula?
                </p>
              </div>

              {/* Options */}
              <div className="space-y-2.5 mb-6">
                {[
                  { label: 'A', text: 'La evaluación debe ser sumativa y primordialmente punitiva', selected: false },
                  { label: 'B', text: 'La evaluación es un proceso continuo, formativo e integral', selected: true },
                  { label: 'C', text: 'Solo se evalúan contenidos conceptuales memorísticos', selected: false },
                  { label: 'D', text: 'La evaluación la determina cada institución sin planes de apoyo', selected: false },
                ].map(({ label, text, selected }) => (
                  <div
                    key={label}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-sm transition-all ${
                      selected
                        ? 'border-2 border-[#C99E32] bg-[#FFFBEB] text-[#1E293B] font-bold shadow-xs'
                        : 'border-[#E2E8F0] bg-white text-[#1E293B] hover:border-[#C99E32]'
                    }`}
                  >
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                      selected ? 'bg-[#0038DF] text-white' : 'bg-[#F1F5F9] text-[#0038DF]'
                    }`}>
                      {label}
                    </span>
                    <span className="leading-snug">{text}</span>
                  </div>
                ))}
              </div>

              {/* Competencies */}
              <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
                <p className="text-xs text-[#64748B] font-bold">Dominio por competencia (ejemplo de reporte)</p>
                {EXAM_QUESTIONS.map(({ competency, progress, color }) => (
                  <div key={competency}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-[#64748B] font-medium">{competency}</span>
                      <span className="text-xs font-mono font-bold text-[#0038DF]">{progress}%</span>
                    </div>
                    <div className="h-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={inView ? { width: `${progress}%` } : {}}
                        transition={{ duration: 1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className={`h-full ${color} rounded-full`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* =====================
   LA RUTA DE CADA MÓDULO (reemplaza testimonios de ejemplo)
   ===================== */
const ROUTE_STEPS = [
  {
    title: 'Simulacro de entrada',
    what: 'Diez preguntas para saber de dónde parte. No suma a la nota.',
    time: '25 min',
  },
  {
    title: 'Videos interactivos',
    what: 'Patricia, Carolina y Alberto explican la norma con casos del colegio. Usted responde en las pausas.',
    time: '3 videos',
  },
  {
    title: 'Lectura de fuentes oficiales',
    what: 'Decretos, leyes y acuerdos en su propia letra, con una ficha para llevar al taller.',
    time: '40 min o más',
  },
  {
    title: 'Taller en vivo',
    what: 'Dos horas con su grupo: revisión entre pares, un caso real y su plan de estudio.',
    time: 'Sábado',
  },
  {
    title: 'Simulacro de salida',
    what: 'Quince preguntas y su ganancia de aprendizaje frente a la entrada.',
    time: '40 min',
  },
]

export function TestimonialsSection() {
  return (
    <section className="relative py-24 px-6 bg-[#F4F7FC]" aria-labelledby="ruta-titulo">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-14">
          <h2 id="ruta-titulo" className="title-h1 font-extrabold text-4xl md:text-5xl text-[#0038DF] text-balance">
            Así se aprende en Legado Docente
          </h2>
          <p className="mt-4 text-base text-[#475569] leading-relaxed">
            Cada módulo de nuestras rutas sigue un ciclo breve y verificable de cinco pasos: usted mide su avance entre la
            entrada y la salida, y cada respuesta remite a la norma que la sustenta.
          </p>
        </div>

        <ol className="grid gap-4 md:grid-cols-5">
          {ROUTE_STEPS.map(({ title, what, time }, i) => (
            <li key={title} className="relative flex md:flex-col gap-4 md:gap-0">
              <div className="flex md:items-center md:mb-5 shrink-0">
                <span className="w-11 h-11 rounded-full bg-[#0038DF] text-white font-extrabold grid place-items-center shadow-sm">
                  {i + 1}
                </span>
                {i < ROUTE_STEPS.length - 1 && (
                  <span className="hidden md:block flex-1 h-1 ml-3 rounded-full bg-gradient-to-r from-[#C99E32] to-[#E6C565]" aria-hidden="true" />
                )}
              </div>
              <div className="pb-2">
                <h3 className="font-extrabold text-lg text-[#1E293B] leading-snug">{title}</h3>
                <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">{what}</p>
                <p className="mt-2 text-sm font-bold text-[#9C7316]">{time}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* =====================
   PATHS SECTION
   ===================== */
const PATHS = [
  {
    icon: FileText,
    title: 'Ingreso a la carrera docente',
    description: 'Para licenciados, normalistas, profesionales y docentes provisionales: preparación integral para el concurso de méritos docente.',
    tags: ['140 horas', 'Núcleo común', 'Saberes específicos'],
    stripeColor: 'bg-[#0038DF]',
    iconColor: 'bg-[#0038DF]/10 text-[#0038DF]',
    students: 'Curso del momento',
    href: '/cursos/pilcd',
    destacada: true,
  },
  {
    icon: ShieldCheck,
    title: 'Evaluación del período de prueba',
    description: 'Del nombramiento a la propiedad: la norma que rige su evaluación, la entrevista de inicio, el portafolio de evidencias y sus garantías.',
    tags: ['16 horas', '7 módulos', 'Portafolio'],
    stripeColor: 'bg-gold-metallic',
    iconColor: 'bg-[#C99E32]/15 text-[#9C7316]',
    students: 'Abierta hoy',
    href: '/cursos/periodo-de-prueba',
  },
  {
    icon: ClipboardCheck,
    title: 'Evaluación anual de desempeño',
    description: 'Para docentes y directivos docentes en propiedad: la evaluación de cada año, sus evidencias y su relación con el plan de desarrollo profesional.',
    tags: ['20 horas', '6 módulos', 'Evidencias'],
    stripeColor: 'bg-[#002299]',
    iconColor: 'bg-[#002299]/10 text-[#002299]',
    students: 'Abierta hoy',
    href: '/cursos/evaluacion-anual',
  },
  {
    icon: TrendingUp,
    title: 'Ascenso de grado y reubicación salarial',
    description: 'Ruta ECDF 1278: para educadores del Decreto Ley 1278 de 2002 que se presentarán a la evaluación para avanzar en el escalafón.',
    tags: ['52 horas', '150 casos de simulacro', 'Por cargo'],
    stripeColor: 'bg-[#9C7316]',
    iconColor: 'bg-[#9C7316]/10 text-[#9C7316]',
    students: 'Abierta hoy',
    href: '/cursos/ascenso-y-reubicacion',
  },
  {
    icon: Languages,
    title: 'Inglés para el aula',
    description: 'English for My Classroom: doce semanas para que docentes de cualquier área usen el inglés con sus estudiantes, desde cero.',
    tags: ['Nivel A1', '36 sesiones en vivo', '12 semanas'],
    stripeColor: 'bg-gold-metallic',
    iconColor: 'bg-[#C99E32]/15 text-[#9C7316]',
    students: 'Abierta hoy',
    href: '/cursos/ingles',
  },
  {
    icon: School,
    title: 'Directivos: hacia el mejoramiento institucional',
    description: 'Para equipos directivos y docentes: la Guía No. 34 actualizada, la autoevaluación institucional y un PMI anual construido con liderazgo distribuido.',
    tags: ['20 horas', 'Guía No. 34 (2026)', 'PMI anual'],
    stripeColor: 'bg-[#1E293B]',
    iconColor: 'bg-[#1E293B]/10 text-[#1E293B]',
    students: 'Abierta hoy',
    href: '/cursos/directivos',
  },
]

export function PathsSection({ onNavigate }: { onNavigate: (v: string) => void }) {
  return (
    <section id="rutas" className="relative py-28 px-6 bg-white scroll-mt-20">
      <div className="max-w-7xl mx-auto">
        <FadeIn className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-[#0038DF] text-xs sm:text-sm font-semibold mb-6 shadow-2xs">
            <BookOpen className="w-4 h-4 text-[#0038DF]" />
            Líneas de formación
          </div>
          <h2 className="title-h1 font-extrabold text-4xl md:text-6xl text-[#0038DF] text-balance mb-4">
            Seis rutas
            <br />
            <span className="text-[#9C7316]">para toda la carrera.</span>
          </h2>
          <div className="gold-divider mx-auto mb-6" />
          <p className="text-base sm:text-lg text-[#64748B] max-w-2xl mx-auto">
            Cada ruta acompaña una etapa o una necesidad de la carrera docente, del ingreso por mérito al liderazgo institucional. Hoy están abiertas las seis.
          </p>
        </FadeIn>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {PATHS.map(({ icon: Icon, title, description, tags, stripeColor, iconColor, students, href, destacada }, i) => (
            <FadeIn key={title} delay={i * 0.08}>
              {destacada ? (
                <div
                  onClick={() => window.open(href, '_blank', 'noopener')}
                  className="group relative h-full p-8 rounded-3xl bg-gradient-to-br from-[#0038DF] to-[#002299] text-white ring-2 ring-[#E6C565] shadow-[0_18px_48px_rgba(0,34,153,0.35)] card-lift cursor-pointer overflow-hidden"
                >
                  <div className="absolute -right-20 -bottom-20 w-52 h-52 rounded-full border-[10px] border-[#C99E32]/50 pointer-events-none" aria-hidden="true" />
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-gold-metallic" />
                  <div className="relative flex items-start justify-between mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-white/15 text-[#E6C565] flex items-center justify-center">
                      <Icon className="w-6 h-6" strokeWidth={2} />
                    </div>
                    <span className="text-xs font-extrabold text-[#1A1A1A] bg-gold-metallic px-3 py-1 rounded-full shadow-xs">
                      {students}
                    </span>
                  </div>
                  <h3 className="relative title-h1 font-extrabold text-xl text-white mb-3">{title}</h3>
                  <p className="relative text-sm text-white/85 leading-relaxed mb-5">{description}</p>
                  <div className="relative flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <span key={tag} className="text-xs px-3 py-1.5 rounded-lg bg-white/10 text-white border border-white/25 font-semibold">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="relative mt-6 inline-flex items-center gap-1.5 rounded-full bg-gold-metallic px-5 py-2 text-sm font-extrabold text-[#1A1A1A]">
                    Ver el curso <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              ) : (
              <div
                onClick={() => (href ? window.open(href, '_blank', 'noopener') : undefined)}
                className={`group relative h-full p-8 rounded-3xl bg-white border border-[#E2E8F0] transition-all duration-300 overflow-hidden shadow-xs ${href ? 'hover:border-[#C99E32] card-lift cursor-pointer hover:shadow-lg' : 'opacity-90'}`}
              >
                <div className={`absolute top-0 left-0 w-full h-1.5 ${stripeColor}`} />
                <div className="flex items-start justify-between mb-5">
                  <div className={`w-12 h-12 rounded-2xl ${iconColor} flex items-center justify-center`}>
                    <Icon className="w-6 h-6" strokeWidth={2} />
                  </div>
                  <span className="text-xs text-[#64748B] font-semibold bg-[#F8FAFC] px-3 py-1 rounded-full border border-[#E2E8F0]">
                    {students}
                  </span>
                </div>
                <h3 className="title-h1 font-bold text-xl text-[#0038DF] mb-3">{title}</h3>
                <p className="text-sm text-[#64748B] leading-relaxed mb-5">{description}</p>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span key={tag} className="text-xs px-3 py-1.5 rounded-lg bg-[#F8FAFC] text-[#1E293B] border border-[#E2E8F0] font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-1.5 mt-5 text-[#0038DF] text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  {href ? <>Ver el curso <ArrowRight className="w-4 h-4" /></> : 'Próximamente'}
                </div>
              </div>
              )}
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

/* =====================
   CTA SECTION (Full-bleed Royal Blue con Aros Dorados)
   ===================== */
export function CTASection({ onNavigate }: { onNavigate: (v: string) => void }) {
  return (
    <section className="relative py-28 px-6 overflow-hidden bg-royal-depth text-white">
      {/* Aros geométricos decorativos dorados en esquinas (border: 12px solid #C99E32) */}
      <div
        className="absolute -top-28 -right-28 w-96 h-96 rounded-full pointer-events-none"
        style={{ border: '12px solid #C99E32', opacity: 0.85 }}
      />
      <div
        className="absolute -bottom-32 -left-32 w-[420px] h-[420px] rounded-full pointer-events-none"
        style={{ border: '12px solid #C99E32', opacity: 0.75 }}
      />

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <FadeIn>
          <div className="mb-4">
            <span className="eyebrow-blue inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#E6C565]" />
              Legado Docente
            </span>
          </div>

          <h2 className="title-h1 text-4xl sm:text-5xl md:text-6xl font-extrabold text-white text-balance mb-4">
            Un legado se construye
            <br />
            <span className="text-[#E6C565]">cuando el conocimiento circula.</span>
          </h2>

          <div className="gold-divider mx-auto mb-8" />

          <p className="text-base sm:text-xl text-white/90 max-w-2xl mx-auto leading-relaxed mb-10 text-pretty">
            Empiece hoy con la Ruta Ingreso y acompáñenos en las siguientes etapas de su carrera.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
            <button
              onClick={() => onNavigate('courses')}
              className="btn-gold-cta btn-gold-pill px-8 py-4 text-sm sm:text-base font-bold text-[#1A1A1A] flex items-center justify-center gap-2 cursor-pointer shadow-xl w-full sm:w-auto"
            >
              <span>Ver la Ruta Ingreso</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('about')}
              className="px-7 py-4 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm sm:text-base font-bold transition-all border border-white/25 cursor-pointer w-full sm:w-auto"
            >
              Quiénes somos
            </button>
          </div>

          <p className="mt-8 text-xs italic text-[#E6C565] font-medium tracking-wide">
            «Aprende, comparte, deja huella»
          </p>
        </FadeIn>
      </div>
    </section>
  )
}


/* =====================
   QUIÉNES SOMOS, EN BREVE (fuente: Horizonte institucional)
   ===================== */
const PRINCIPIOS_BREVES = [
  ['Fidelidad normativa', 'Cada contenido cita su fuente oficial y señala lo que aún no está definido.'],
  ['Pedagogía situada', 'Casos de escuelas rurales, urbanas, étnicas y de frontera.'],
  ['Comunidad que comparte', 'Quien aprende hoy acompaña mañana a sus colegas.'],
  ['Honestidad académica', 'Preparación rigurosa y transparente, sin promesas de resultados.'],
  ['Mérito con equidad', 'Una preparación rigurosa al alcance de educadores de todas las regiones.'],
  ['Aprendizaje a lo largo de la carrera', 'El desarrollo profesional no termina con el ingreso.'],
]

export function AboutSummarySection({ onNavigate }: { onNavigate: (v: string) => void }) {
  return (
    <section className="relative px-6 py-24 bg-[#F6F8FC] border-b border-[#E2E8F0]" aria-labelledby="somos-titulo">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-20">
          <FadeIn>
            <h2 id="somos-titulo" className="title-h1 font-extrabold text-4xl md:text-5xl text-[#0038DF] text-balance">
              Quiénes somos
            </h2>
            <p className="mt-6 text-xl sm:text-2xl leading-snug text-[#1E293B] text-pretty">
              Una plataforma que no prepara solo para un examen: acompaña una carrera.
            </p>
            <p className="mt-5 text-base text-[#475569] leading-relaxed max-w-xl">
              Nacimos con la preparación para el concurso de méritos docente y nos proyectamos como una red que acompaña
              a los educadores en cada etapa: el ingreso por mérito, los primeros años en el cargo, el ascenso y la
              reubicación, y el liderazgo.
            </p>
            <button
              onClick={() => onNavigate('about')}
              className="mt-8 inline-flex items-center gap-2 text-base font-bold text-[#0038DF] hover:text-[#002299] cursor-pointer group"
            >
              <span className="underline decoration-[#C99E32] decoration-2 underline-offset-4">Conozca nuestra historia y política de calidad</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </FadeIn>

          <FadeIn delay={0.1} className="space-y-8">
            <div>
              <h3 className="text-sm font-extrabold text-[#9C7316]">Misión</h3>
              <p className="mt-2 text-lg leading-relaxed text-[#1E293B]">
                Acompañar a cada educador en toda su carrera, con formación rigurosa, situada y fiel a la norma.
              </p>
            </div>
            <div className="flex items-start gap-5">
              <p className="font-display font-black text-6xl leading-none text-[#C99E32] tracking-tighter shrink-0">2031</p>
              <div>
                <h3 className="text-sm font-extrabold text-[#9C7316]">Visión</h3>
                <p className="mt-1 text-lg font-extrabold leading-snug text-[#0038DF]">
                  Ser la red de desarrollo profesional docente de referencia en Colombia.
                </p>
              </div>
            </div>
          </FadeIn>
        </div>

        <FadeIn delay={0.15}>
          <h3 className="mt-16 text-sm font-extrabold text-[#9C7316]">Lo que orienta cada decisión</h3>
          <dl className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-7 border-t border-[#D9E0EC] pt-8">
            {PRINCIPIOS_BREVES.map(([t, d]) => (
              <div key={t}>
                <dt className="font-extrabold text-[17px] text-[#1E293B]">{t}</dt>
                <dd className="mt-1.5 text-[15px] text-[#475569] leading-relaxed">{d}</dd>
              </div>
            ))}
          </dl>
        </FadeIn>
      </div>
    </section>
  )
}

/* =====================
   RUTA INGRESO: la oferta abierta hoy
   ===================== */
export function IngresoSection({ onNavigate }: { onNavigate: (v: string) => void }) {
  return (
    <section className="relative px-6 py-24 bg-white" aria-labelledby="ingreso-titulo">
      <div className="max-w-7xl mx-auto">
        <FadeIn>
          <div className="relative overflow-hidden rounded-[28px] bg-royal-depth text-white px-7 sm:px-12 py-12 lg:py-14 grid lg:grid-cols-[1.4fr_1fr] gap-10 items-center">
            <div
              className="absolute -top-28 -right-24 w-80 h-80 rounded-full pointer-events-none"
              style={{ border: '12px solid #C99E32', opacity: 0.8 }}
              aria-hidden="true"
            />
            <div className="relative">
              <p className="text-sm font-bold text-[#E6C565]">Ruta Ingreso · Abierta hoy</p>
              <h2 id="ingreso-titulo" className="title-h1 mt-3 text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-balance">
                Curso de preparación para el concurso docente
              </h2>
              <p className="mt-5 text-base sm:text-lg text-white/90 leading-relaxed max-w-2xl">
                140 horas en 13 módulos, con videos, lecturas de la fuente oficial, talleres en vivo y simulacros. Prepara
                para el concurso sin reducir la formación docente a entrenamiento para la prueba.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => onNavigate('courses')}
                  className="btn-gold-cta btn-gold-pill px-7 py-3.5 text-base font-extrabold text-[#1A1A1A] inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  Ver el curso <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                </button>
                <button
                  onClick={() => onNavigate('exam')}
                  className="px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-base font-bold cursor-pointer transition-colors"
                >
                  Hacer el diagnóstico gratuito
                </button>
              </div>
            </div>
            <dl className="relative grid grid-cols-2 gap-x-6 gap-y-7">
              {[
                ['140 h', 'de formación'],
                ['13', 'módulos'],
                ['5', 'pasos en cada módulo'],
                ['1', 'certificado verificable'],
              ].map(([v, l]) => (
                <div key={l} className="border-l-2 border-[#E6C565] pl-4">
                  <dt className="sr-only">{l}</dt>
                  <dd>
                    <span className="block text-4xl font-extrabold tracking-tight">{v}</span>
                    <span className="block mt-1 text-sm text-white/80">{l}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}

/* =====================
   NUEVA RUTA: ENGLISH FOR MY CLASSROOM
   ===================== */
export function EnglishPromoSection() {
  return (
    <section className="relative px-6 py-24 bg-[#FFFBF0] border-y border-[#F1E6C8]" aria-labelledby="ingles-titulo">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-[1fr_1.05fr] gap-12 items-center">
        <FadeIn>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/ingles/escuela.webp"
            alt="Dos docentes frente a una escuela del Caribe colombiano"
            width={1174}
            height={924}
            loading="lazy"
            className="w-full h-auto rounded-3xl border-4 border-[#E6C565] shadow-xl"
          />
        </FadeIn>
        <FadeIn delay={0.1}>
          <p className="text-sm font-bold text-[#9C7316]">Nueva ruta · Abierta hoy</p>
          <h2 id="ingles-titulo" className="title-h1 mt-2 text-4xl md:text-5xl font-extrabold text-[#0038DF] leading-tight">
            English for My Classroom
          </h2>
          <p className="mt-4 text-lg text-[#1E293B] leading-relaxed">
            Doce semanas para usar el inglés con sus estudiantes, aunque nunca lo haya dominado. Para docentes de cualquier área,
            desde el nivel principiante.
          </p>
          <blockquote className="mt-6 border-l-[3px] border-[#C99E32] pl-5 text-[#334155] leading-relaxed">
            Según datos de 2013, tres de cada cuatro docentes de inglés del país no alcanzaban el nivel B2 y el 14 % no había
            llegado a A1. Si usted empieza desde cero, comparte el punto de partida de miles de colegas.
            <a
              href="https://www.britishcouncil.co/sites/default/files/colombia_version_final_-_espanol.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="block mt-1 text-sm font-bold text-[#0038DF]"
            >
              British Council (2015)
            </a>
          </blockquote>
          <ul className="mt-6 grid sm:grid-cols-2 gap-x-6 gap-y-2.5 text-[15px] text-[#1E293B]">
            {['36 sesiones en vivo de 45 minutos', 'Audio y video en cada actividad', 'Apoyo en español que usted puede ocultar', 'Microclase final en inglés'].map((x) => (
              <li key={x} className="flex gap-2">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#C99E32] shrink-0" />
                {x}
              </li>
            ))}
          </ul>
          <a
            href="/cursos/ingles"
            target="_blank"
            rel="noopener"
            className="mt-8 btn-gold-cta btn-gold-pill px-8 py-4 text-base font-extrabold text-[#1A1A1A] inline-flex items-center gap-2 shadow-lg"
          >
            Conocer el curso <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
          </a>
        </FadeIn>
      </div>
    </section>
  )
}
