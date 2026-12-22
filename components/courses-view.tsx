'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Clock, ArrowRight, AlertCircle, RefreshCw, TrendingUp } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { packageBySlug } from '@/lib/package-courses'
import { useCourses } from '@/hooks/use-courses'
import { Course } from '@/types/database'
import { getThumbnailUrl } from '@/lib/supabase/storage'

interface CoursesViewProps {
  onSelectCourse: (slug: string) => void
  onNavigate: (view: string) => void
}

const EFMC = 'english-for-my-classroom'
const INGRESO = 'curso-preparacion-ingreso-carrera-docente-140h'

/** Rutas en el orden de la carrera docente; cada filtro muestra su curso. */
const FILTROS = [
  { id: 'todas', label: 'Todas', slug: '' },
  { id: 'ingreso', label: 'Ingreso', slug: INGRESO },
  { id: 'pp', label: 'Período de prueba', slug: 'evaluacion-periodo-de-prueba' },
  { id: 'anual', label: 'Evaluación anual', slug: 'evaluacion-anual-desempeno' },
  { id: 'ascenso', label: 'Ascenso y reubicación', slug: 'evaluacion-ascenso-reubicacion-1278' },
  { id: 'ingles', label: 'Inglés para el aula', slug: EFMC },
  { id: 'directivos', label: 'Directivos', slug: 'directivos-mejoramiento-institucional' },
] as const
type Filtro = (typeof FILTROS)[number]['id']
const ORDEN = [INGRESO, 'evaluacion-periodo-de-prueba', 'evaluacion-anual-desempeno', 'evaluacion-ascenso-reubicacion-1278', EFMC, 'directivos-mejoramiento-institucional']
const NUEVAS = new Set(ORDEN.slice(1))
const etiqueta = (slug: string, horas?: number | null) =>
  slug === EFMC ? '12 semanas' : `${horas || packageBySlug(slug)?.hours || 140} horas`

/** Rutas en preparación; vacía mientras todas estén abiertas. */
const PROXIMAS: { icon: typeof TrendingUp; title: string; description: string; tags: string[] }[] = []

export default function CoursesView({ onSelectCourse, onNavigate }: CoursesViewProps) {
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const { isAuthenticated } = useAuth()
  const { courses: todos, loading, error, refetch } = useCourses()
  const ordenados = [...todos].sort((a, b) => (ORDEN.indexOf(a.slug) + 99) % 99 - (ORDEN.indexOf(b.slug) + 99) % 99)
  const elegido = FILTROS.find((f) => f.id === filtro)?.slug
  const courses = elegido ? ordenados.filter((c) => c.slug === elegido) : ordenados
  const verProximas = filtro === 'todas' && PROXIMAS.length > 0

  return (
    <div className="min-h-screen bg-white py-24 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="title-h1 text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#0038DF] mb-3">
            {isAuthenticated ? 'Mis rutas' : 'Rutas de formación'}
          </h1>
          <div className="gold-divider mx-auto mb-6" />
          <p className="text-[#1E293B] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Cada ruta acompaña un momento de la carrera docente, del ingreso por mérito al liderazgo institucional: ingreso, período de prueba, evaluación anual, ascenso y reubicación, inglés para el aula y directivos.
          </p>
        </motion.div>

        {/* Category filters */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {FILTROS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setFiltro(id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                filtro === id
                  ? 'bg-[#0038DF] text-white shadow-sm'
                  : 'bg-white border border-[#E2E8F0] text-[#1E293B] hover:text-[#0038DF] hover:border-[#C99E32]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Loading state */}
        {loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 rounded-3xl bg-white border border-[#E5EDF5] shadow-xs animate-pulse p-6 flex flex-col justify-between"
              >
                <div className="w-full h-40 bg-[#F3F8FD] rounded-2xl mb-4" />
                <div className="space-y-2">
                  <div className="h-4 bg-[#F3F8FD] rounded w-3/4" />
                  <div className="h-3 bg-[#F3F8FD] rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="max-w-md mx-auto text-center p-8 rounded-3xl bg-white border border-rose-200 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="font-display font-semibold text-[#1E293B] mb-2">
              No pudimos cargar los cursos
            </h3>
            <p className="text-xs text-[#64748B] mb-6 leading-relaxed">
              {error}
            </p>
            <button
              onClick={() => refetch()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0038DF] hover:bg-[#002299] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reintentar
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && courses.length === 0 && (
          <div className="max-w-md mx-auto text-center p-12 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-[#F8FAFC] flex items-center justify-center mx-auto mb-4 text-[#0038DF]">
              <BookOpen className="w-7 h-7" />
            </div>
            <h3 className="font-display font-semibold text-lg text-[#1E293B] mb-2">
              No hay cursos disponibles todavía
            </h3>
            <p className="text-xs text-[#64748B] mb-6 leading-relaxed">
              Todavía no hay cursos publicados en esta ruta. Puede consultar el simulador o volver más tarde.
            </p>
            <button
              onClick={() => onNavigate('exam')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0038DF] hover:bg-[#002299] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              Ir al Simulador de Examen
            </button>
          </div>
        )}

        {/* Course Grid */}
        {!loading && !error && courses.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course: Course, i) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                onClick={() => onSelectCourse(course.slug)}
                className={`group relative p-6 rounded-2xl border-2 hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                  course.slug === INGRESO
                    ? 'bg-gradient-to-b from-[#FFF8E1] to-white border-[#C99E32] ring-4 ring-[#E6C565]/45 shadow-[0_16px_40px_rgba(201,158,50,0.28)]'
                    : 'bg-white border-[#C99E32]'
                }`}
              >
                {course.slug === INGRESO && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap rounded-full bg-[#0038DF] px-4 py-1 text-xs font-extrabold text-white shadow-md ring-2 ring-[#E6C565]">
                    ★ Curso del momento
                  </span>
                )}
                <div>
                  {/* Thumbnail / Header */}
                  <div className="relative aspect-video rounded-xl overflow-hidden mb-5 bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center">
                    <img
                      src={getThumbnailUrl(course.thumbnail_url)}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        ;(e.target as HTMLElement).style.display = 'none'
                      }}
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      {course.category && (
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-lg bg-[#0038DF] text-white">
                          {course.category}
                        </span>
                      )}
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-gold-metallic text-[#1A1A1A] shadow-xs">
                        {NUEVAS.has(course.slug) ? 'Nueva ruta' : `${course.duration_hours || 140} Horas Certificables`}
                      </span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="title-h1 text-xl font-extrabold text-[#0038DF] mb-2 group-hover:text-[#002299] transition-colors line-clamp-2">
                    {course.title}
                  </h3>
                  <p className="text-xs text-[#1E293B]/80 leading-relaxed mb-4 line-clamp-3">
                    {course.short_description || course.description}
                  </p>
                </div>

                {/* Footer details */}
                <div className="pt-4 border-t border-[#E2E8F0]">
                  <div className="flex items-center justify-between text-xs text-[#64748B] mb-4">
                    {course.instructor_name && (
                      <span className="truncate max-w-[180px] font-bold text-[#1E293B]">
                        {course.instructor_name}
                      </span>
                    )}
                    <span className="flex items-center gap-1 font-bold text-[#9C7316]">
                      <Clock className="w-3.5 h-3.5 text-[#C99E32]" />
                      {etiqueta(course.slug, course.duration_hours)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="title-h1 text-base font-extrabold text-[#0038DF]">
                      {Number(course.price) === 0
                        ? 'Matrícula abierta'
                        : `$${Number(course.price).toLocaleString('es-CO')} COP`}
                    </span>
                    <span className="btn-gold-cta btn-gold-pill px-4 py-1.5 text-xs font-bold text-[#1A1A1A] inline-flex items-center gap-1">
                      Ver contenido <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Próximas rutas */}
        {!loading && verProximas && (
          <section className={filtro === 'todas' ? 'mt-20' : ''}>
            {filtro === 'todas' && (
              <div className="text-center mb-10">
                <h2 className="title-h1 text-2xl sm:text-3xl font-extrabold text-[#0038DF] mb-2">Próximas rutas</h2>
                <p className="text-sm text-[#64748B] max-w-xl mx-auto">Las estamos preparando para acompañar las siguientes etapas de la carrera docente.</p>
              </div>
            )}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PROXIMAS.map(({ icon: Icon, title, description, tags }) => (
                <div key={title} className="p-6 rounded-2xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] flex flex-col">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-white border border-[#E2E8F0] text-[#9C7316] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-semibold text-[#64748B] bg-white px-3 py-1 rounded-full border border-[#E2E8F0]">En preparación</span>
                  </div>
                  <h3 className="title-h1 text-lg font-extrabold text-[#1E293B] mb-2">{title}</h3>
                  <p className="text-sm text-[#64748B] leading-relaxed mb-4">{description}</p>
                  <div className="flex flex-wrap gap-2 mt-auto">
                    {tags.map((t) => (
                      <span key={t} className="text-xs px-2.5 py-1 rounded-lg bg-white text-[#1E293B] border border-[#E2E8F0]">{t}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
