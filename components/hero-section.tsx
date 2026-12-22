'use client'

import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Shield, LayoutDashboard } from 'lucide-react'
import Link from 'next/link'
import { UserRole, canAccessAdmin, canAccessTeacher } from '@/types/database'

/** Etapas de la carrera docente que acompaña Legado Docente (Horizonte institucional). */
const ETAPAS = [
  { nombre: 'Ingreso por mérito', estado: 'Inscríbase hoy', abierta: true, destacada: true, href: '/cursos/pilcd' },
  { nombre: 'Primeros años en el cargo', estado: 'Ruta abierta hoy', abierta: true, href: '/cursos/periodo-de-prueba' },
  { nombre: 'Evaluación anual de desempeño', estado: 'Ruta abierta hoy', abierta: true, href: '/cursos/evaluacion-anual' },
  { nombre: 'Ascenso y reubicación', estado: 'Ruta abierta hoy', abierta: true, href: '/cursos/ascenso-y-reubicacion' },
  { nombre: 'Inglés para el aula', estado: 'Ruta abierta hoy', abierta: true, href: '/cursos/ingles' },
  { nombre: 'Liderazgo y dirección', estado: 'Ruta abierta hoy', abierta: true, href: '/cursos/directivos' },
] as { nombre: string; estado: string; abierta: boolean; destacada?: boolean; href: string }[]

/** Los tres arcos del isotipo, de afuera hacia adentro. */
const ARCOS = [
  { inset: '0%', color: '#9C7316' },
  { inset: '8.6%', color: '#C99E32' },
  { inset: '17.2%', color: '#E6C565' },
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
    <section
      className="relative overflow-hidden text-white"
      style={{ background: 'linear-gradient(150deg, #0038DF 0%, #002299 100%)' }}
    >
      <div className="relative max-w-[1440px] mx-auto px-6 sm:px-10 lg:pl-10 lg:pr-16 xl:pr-[120px] pt-24 lg:pt-20 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,640px)] gap-x-10 gap-y-10 items-center lg:min-h-[calc(100svh-162px)]">
        {/* Personajes dentro de los arcos del isotipo */}
        <div className="order-2 lg:order-1 relative mx-auto lg:mx-0 w-full max-w-[330px] sm:max-w-[420px] lg:max-w-[580px] aspect-[580/630] self-end">
          <div className="absolute inset-x-0 top-0 aspect-square" aria-hidden="true">
            {ARCOS.map((a) => (
              <div
                key={a.color}
                className="absolute rounded-full border-[9px] sm:border-[12px] lg:border-[14px]"
                style={{ inset: a.inset, borderColor: a.color, opacity: 0.95 }}
              />
            ))}
          </div>
          <motion.img
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            src="/brand/personajes.webp"
            alt="Carolina, Patricia y Alberto, los docentes que acompañan nuestras rutas"
            width={430}
            height={484}
            className="absolute bottom-0 left-[14.5%] w-[71%] h-auto drop-shadow-[0_18px_30px_rgba(0,20,90,0.35)]"
            loading="eager"
          />
        </div>

        {/* Texto */}
        <div className="order-1 lg:order-2 lg:pb-16">
          <h1 className="title-h1 text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-[3.4rem] xl:text-[62px] font-extrabold tracking-[-0.03em] text-white">
            <span className="lg:block">Plataforma de</span>{' '}
            <span className="lg:block lg:whitespace-nowrap">desarrollo profesional</span>{' '}
            <span className="lg:block">docente</span>
          </h1>
          <blockquote className="mt-6 border-l-[3px] border-[#E6C565] pl-5 py-1 text-lg italic leading-normal text-[#E6C565]">
            Acompañamos a directivos y docentes que aprenden, comparten lo que saben y dejan huella en sus estudiantes, en
            sus colegas y en sus instituciones.
          </blockquote>

          <div className="mt-8 flex flex-col sm:flex-row gap-[18px]">
            <button
              onClick={() => document.getElementById('rutas')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="btn-gold-cta btn-gold-pill px-[30px] py-[17px] text-base font-extrabold text-[#1A1A1A] inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg whitespace-nowrap"
            >
              Conozca nuestras rutas
              <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
            </button>
            <button
              onClick={() => onNavigate('about')}
              className="px-7 py-4 rounded-full border-[1.5px] border-white/45 hover:border-white hover:bg-white/10 text-white text-base font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              Quiénes somos
            </button>
          </div>

          {isAuthenticated && (
            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold text-white/70">Accesos directos:</span>
              <button
                onClick={() => onNavigate('dashboard')}
                className="px-3.5 py-2 rounded-xl bg-white text-[#002299] text-xs font-bold hover:bg-[#FFF7E0] transition-colors flex items-center gap-1.5"
              >
                <LayoutDashboard className="w-3.5 h-3.5" /> Mi aula virtual
              </button>
              {canAccessTeacher(role) && (
                <Link
                  href="/panel-docente"
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Panel docente
                </Link>
              )}
              {canAccessAdmin(role) && (
                <Link
                  href="/superusuario"
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <Shield className="w-3.5 h-3.5" /> Panel superusuario
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Etapas de la carrera */}
      <div className="relative border-t border-[#E6C565]/45" style={{ background: 'rgba(0,14,70,0.42)' }}>
        <ol
          aria-label="Etapas de la carrera docente que acompañamos"
          className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 xl:px-[120px] py-6 lg:py-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-6 gap-x-3"
        >
          {ETAPAS.map((e, i) => (
            <li
              key={e.nombre}
              className={
                e.destacada
                  ? 'relative -ml-3 mr-4 -my-3 px-3 py-3 rounded-2xl bg-[#E6C565]/[0.14] ring-1 ring-[#E6C565]/70 shadow-[0_0_32px_rgba(230,197,101,0.22)]'
                  : 'pr-4'
              }
            >
              <div className="flex items-center" aria-hidden="true">
                <span
                  className={`w-[18px] h-[18px] rounded-full shrink-0 ${
                    e.destacada
                      ? 'bg-[#E6C565] ring-[6px] ring-[#E6C565]/35 motion-safe:animate-pulse'
                      : e.abierta
                        ? 'bg-[#E6C565] ring-[5px] ring-[#E6C565]/25'
                        : 'border-[3px] border-[#E6C565]'
                  }`}
                />
                {i < ETAPAS.length - 1 && (
                  <span className="hidden lg:block flex-1 h-0.5 ml-2 bg-[#E6C565]/55" />
                )}
              </div>
              {e.abierta ? (
                <button onClick={() => window.open(e.href, '_blank', 'noopener')} className="mt-3 text-left group cursor-pointer">
                  <span className="block text-[15px] sm:text-[16px] font-extrabold leading-snug text-white group-hover:text-[#E6C565] transition-colors">
                    {e.nombre}
                  </span>
                  {e.destacada && (
                    <span className="mt-1.5 inline-block rounded-full bg-gold-metallic px-2.5 py-0.5 text-[11px] font-extrabold text-[#1A1A1A]">
                      Curso del momento
                    </span>
                  )}
                  <span className="mt-1 flex w-fit items-center gap-1 text-[13px] font-bold text-[#E6C565]">
                    {e.estado} <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </button>
              ) : (
                <div className="mt-3">
                  <span className="block text-[15px] sm:text-[16px] font-extrabold leading-snug text-white">{e.nombre}</span>
                  <span className="mt-0.5 block text-[13px] font-bold text-white/65">{e.estado}</span>
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
