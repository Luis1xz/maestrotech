'use client'

import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Shield, LayoutDashboard } from 'lucide-react'
import Link from 'next/link'
import { UserRole, canAccessAdmin, canAccessTeacher } from '@/types/database'

/** Etapas de la carrera docente que acompaña Legado Docente (Horizonte institucional). */
const ETAPAS = [
  { nombre: 'Ingreso por mérito', estado: 'Ruta abierta', abierta: true },
  { nombre: 'Primeros años en el cargo', estado: 'En preparación', abierta: false },
  { nombre: 'Ascenso y reubicación', estado: 'En preparación', abierta: false },
  { nombre: 'Liderazgo y dirección', estado: 'En preparación', abierta: false },
]

interface HeroProps {
  onNavigate: (view: string) => void
  onOpenAuth?: (mode?: 'signin' | 'signup') => void
  isAuthenticated?: boolean
  role?: UserRole | null
  userName?: string
}

export default function HeroSection({ onNavigate, isAuthenticated, role }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-white border-b border-[#E2E8F0]">
      <div className="relative w-full flex flex-col lg:flex-row lg:min-h-[88vh]">
        {/* Columna institucional */}
        <div className="w-full lg:w-[68%] xl:w-[70%] bg-white px-6 sm:px-10 md:px-16 lg:px-20 pt-28 pb-12 lg:pt-32 lg:pb-16 flex flex-col justify-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-3xl">
            <h1 className="title-h1 text-[2.4rem] leading-[1.04] sm:text-6xl lg:text-[4.1rem] xl:text-7xl font-extrabold text-[#0038DF] text-balance">
              Plataforma de desarrollo profesional para educadores colombianos
            </h1>

            <p className="mt-5 text-2xl sm:text-3xl font-extrabold leading-snug text-[#9C7316] text-balance">
              Acompañamos su carrera docente, del ingreso al liderazgo.
            </p>

            <div className="gold-divider mt-7 mb-7" />

            <p className="text-[#1E293B] text-lg sm:text-xl leading-relaxed max-w-2xl text-pretty">
              Legado Docente no prepara solo para un examen: está con docentes y directivos del sector oficial y privado
              en cada etapa, con formación rigurosa, fiel a la norma vigente y pensada desde los territorios.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
              <button
                onClick={() => document.getElementById('rutas')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="btn-gold-cta btn-gold-pill px-7 py-4 text-base font-extrabold text-[#1A1A1A] flex items-center gap-2 cursor-pointer shadow-lg w-full sm:w-auto justify-center"
              >
                Conozca nuestras rutas
                <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
              </button>
              <button
                onClick={() => onNavigate('about')}
                className="text-base font-bold text-[#0038DF] hover:text-[#002299] underline decoration-[#C99E32] decoration-2 underline-offset-4 py-2 cursor-pointer"
              >
                Quiénes somos
              </button>
            </div>

            {isAuthenticated && (
              <div className="mt-8 p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-[#64748B]">Accesos directos:</span>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="px-4 py-2 rounded-xl bg-[#0038DF] text-white text-xs font-bold hover:bg-[#002299] transition-colors flex items-center gap-1.5"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" /> Mi aula virtual
                </button>
                {canAccessTeacher(role) && (
                  <Link
                    href="/panel-docente"
                    className="px-4 py-2 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#0038DF] text-[#0038DF] text-xs font-bold transition-colors flex items-center gap-1.5"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> Panel docente
                  </Link>
                )}
                {canAccessAdmin(role) && (
                  <Link
                    href="/superusuario"
                    className="px-4 py-2 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#1E293B] text-[#1E293B] text-xs font-bold transition-colors flex items-center gap-1.5"
                  >
                    <Shield className="w-3.5 h-3.5 text-[#0038DF]" /> Panel superusuario
                  </Link>
                )}
              </div>
            )}
          </motion.div>

          {/* Línea de la carrera: el elemento propio de la portada */}
          <motion.ol
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.35 }}
            aria-label="Etapas de la carrera docente que acompañamos"
            className="mt-12 lg:mt-16 grid grid-cols-2 sm:grid-cols-4 gap-y-6 max-w-4xl"
          >
            {ETAPAS.map((e, i) => (
              <li key={e.nombre} className="relative pr-3">
                <div className="flex items-center">
                  <span
                    className={`relative z-10 w-5 h-5 rounded-full shrink-0 ${
                      e.abierta ? 'bg-[#0038DF] ring-4 ring-[#0038DF]/15' : 'bg-white border-[3px] border-[#C99E32]'
                    }`}
                    aria-hidden="true"
                  />
                  {i < ETAPAS.length - 1 && (
                    <span
                      className={`h-[3px] flex-1 ml-1 rounded-full ${i === 1 ? 'hidden sm:block' : ''} ${
                        e.abierta ? 'bg-gradient-to-r from-[#0038DF] to-[#C99E32]' : 'bg-[#E6C565]'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </div>
                {e.abierta ? (
                  <button onClick={() => onNavigate('courses')} className="mt-3 text-left group cursor-pointer">
                    <span className="block text-[15px] font-extrabold text-[#1E293B] leading-snug group-hover:text-[#0038DF]">
                      {e.nombre}
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#0038DF]">
                      {e.estado} <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </button>
                ) : (
                  <div className="mt-3">
                    <span className="block text-[15px] font-extrabold text-[#1E293B] leading-snug">{e.nombre}</span>
                    <span className="mt-1 block text-xs font-semibold text-[#64748B]">{e.estado}</span>
                  </div>
                )}
              </li>
            ))}
          </motion.ol>
        </div>

        <div className="w-full h-1 lg:w-1 lg:h-auto bg-gradient-to-r lg:bg-gradient-to-b from-[#9C7316] via-[#E6C565] to-[#8F6812] shrink-0" />

        {/* Columna de marca */}
        <div className="w-full lg:w-[32%] xl:w-[30%] bg-royal-depth p-8 lg:p-12 lg:pt-32 relative overflow-hidden flex flex-col justify-between text-white shrink-0 min-h-[380px]">
          <div
            className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full pointer-events-none"
            style={{ border: '12px solid #C99E32', opacity: 0.85 }}
            aria-hidden="true"
          />
          <div className="relative z-10">
            <p className="text-3xl sm:text-4xl font-extrabold leading-[1.05] tracking-tight text-balance">
              Aprende, comparte, <span className="text-[#E6C565]">deja huella.</span>
            </p>
            <p className="mt-4 text-sm text-white/85 leading-relaxed max-w-xs">
              Formamos docentes que aprenden, comparten lo que saben y dejan huella en sus estudiantes y en sus colegas.
            </p>
          </div>
          <figure className="relative z-10 mt-6 mb-2 flex flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/personajes.webp"
              alt="Carolina, Patricia y Alberto, los docentes que acompañan nuestras rutas"
              width={430}
              height={484}
              className="w-full max-w-[320px] h-auto drop-shadow-[0_18px_30px_rgba(0,20,90,0.45)]"
              loading="eager"
            />
            <figcaption className="mt-3 text-xs text-white/75 text-center max-w-[260px]">
              Patricia, Carolina y Alberto acompañan nuestras rutas con casos de la escuela real.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
