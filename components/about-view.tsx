'use client'

import { ArrowRight, Mail } from 'lucide-react'

/**
 * Quiénes somos — fuente: «Horizonte institucional» y «Presentación institucional».
 * Tratamiento de usted en todo el texto. El ciclo de cinco pasos del módulo y las
 * rutas de formación ya están en la portada; aquí no se repiten.
 */

const PRINCIPIOS = [
  {
    nombre: 'Fidelidad normativa',
    significa: 'Cada contenido se apoya en su fuente oficial y señala lo que todavía no está definido.',
    practica: 'Cada respuesta de un simulacro cita la norma y el artículo que la sustentan.',
  },
  {
    nombre: 'Pedagogía situada',
    significa: 'La formación parte de los territorios y reconoce su diversidad.',
    practica: 'Casos de escuelas rurales, urbanas, étnicas y de frontera, pensados para una conectividad desigual.',
  },
  {
    nombre: 'Comunidad que comparte',
    significa: 'Quien aprende hoy acompaña mañana a sus colegas.',
    practica: 'Talleres colaborativos, mentoría entre pares y recursos creados por los propios docentes.',
  },
  {
    nombre: 'Honestidad académica',
    significa: 'Preparación rigurosa y transparente, sin promesas de resultados.',
    practica: 'Ninguna pieza garantiza un puntaje, y a usted se le explican los límites de cada simulacro.',
  },
  {
    nombre: 'Mérito con equidad',
    significa: 'El mérito es el criterio de acceso, y la preparación debe estar al alcance de todos.',
    practica: 'Precios accesibles, convenios institucionales y materiales descargables para zonas con baja conectividad.',
  },
  {
    nombre: 'Aprendizaje a lo largo de la carrera',
    significa: 'El desarrollo profesional no termina con el ingreso.',
    practica: 'Rutas encadenadas: ingreso, periodo de prueba, desempeño, ascenso y liderazgo.',
  },
]

const CALIDAD = [
  ['Fuente oficial siempre', 'Toda afirmación normativa cita su fuente y se revisa cuando cambia la regulación o se publica una nueva convocatoria.'],
  ['Simulacros con estándares psicométricos', 'Cada ítem se analiza después de cada cohorte, y se corrige o se retira si no funciona.'],
  ['Revisión experta', 'Los contenidos sensibles pasan por expertos antes de publicarse.'],
  ['Sin promesas de resultados', 'Le explicamos qué mide y qué no mide cada instrumento.'],
  ['Accesibilidad', 'Subtítulos, transcripciones, materiales descargables y ajustes razonables para personas con discapacidad.'],
]

const HOJA_DE_RUTA = [
  ['2027', 'Consolidar la Ruta Ingreso como la preparación más rigurosa para el concurso docente.'],
  ['2027–2028', 'Que quienes se preparan para el ingreso continúen con nosotros en la Membresía Legado.'],
  ['2028', 'Lanzar las rutas de Reubicación y ascenso, Directivos y Práctica.'],
  ['2027–2031', 'Llegar a las regiones rurales y a los territorios con menor oferta formativa.'],
  ['2027–2031', 'Establecer alianzas con secretarías de educación, escuelas normales, universidades y colegios.'],
  ['2029–2031', 'Construir una red de mentores y de recursos creados por la comunidad.'],
]

export default function AboutView() {
  return (
    <div className="bg-white text-[#1E293B]">
      {/* Apertura: quiénes somos y misión */}
      <section className="px-6 pt-16 pb-20 lg:pt-24 border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.15fr_1fr] gap-12 lg:gap-20 items-start">
          <div>
            <h1 className="font-display font-black text-5xl sm:text-6xl lg:text-7xl text-[#0038DF] leading-[0.95] tracking-tight">
              Quiénes somos
            </h1>
            <p className="mt-8 text-xl sm:text-2xl leading-snug text-[#1E293B] max-w-xl text-pretty">
              Legado Docente no prepara solo para un examen: acompaña una carrera, desde el ingreso por mérito hasta el
              liderazgo y la mentoría.
            </p>
            <p className="mt-6 text-base text-[#475569] leading-relaxed max-w-xl">
              Somos una plataforma de desarrollo profesional para educadores colombianos del sector oficial y privado.
              Nacimos con el curso de preparación para el concurso de méritos docente 2026–2027 y nos proyectamos como
              una red que lo acompaña en cada etapa: los primeros años en el cargo, el ascenso, la reubicación y la
              dirección escolar.
            </p>
          </div>

          <div className="lg:pt-4">
            <h2 className="font-display font-extrabold text-sm text-[#9C7316]">Misión</h2>
            <p className="mt-3 text-lg leading-relaxed text-[#1E293B]">
              Acompañar a los educadores colombianos en toda su carrera con rutas de formación rigurosas, fieles a la
              norma vigente y situadas en los territorios, que integran diagnóstico, microcontenidos, lectura de fuentes
              oficiales, práctica evaluada y comunidad.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#475569]">
              Formamos docentes que aprenden, comparten lo que saben y dejan huella en sus estudiantes y en sus colegas.
            </p>
          </div>
        </div>
      </section>

      {/* Visión 2031 */}
      <section className="px-6 py-20 bg-[#F6F8FC]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end gap-6 lg:gap-16">
            <p className="font-display font-black text-[5.5rem] sm:text-[7rem] leading-none text-[#C99E32] tracking-tighter shrink-0">
              2031
            </p>
            <div className="pb-2">
              <h2 className="font-display font-extrabold text-sm text-[#9C7316]">Visión</h2>
              <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0038DF] leading-tight text-balance max-w-2xl">
                Ser la red de desarrollo profesional docente de referencia en Colombia.
              </p>
            </div>
          </div>
          <dl className="mt-12 grid sm:grid-cols-3 gap-x-10 gap-y-8 border-t border-[#D9E0EC] pt-10">
            {[
              ['Calidad y honestidad', 'Reconocida por el rigor y la honestidad académica de su formación.'],
              ['Presencia territorial', 'Presente en las regiones rurales y urbanas del país.'],
              ['Comunidad de mentores', 'Sostenida por educadores que, después de formarse, acompañan a quienes empiezan.'],
            ].map(([t, d]) => (
              <div key={t}>
                <dt className="font-extrabold text-lg text-[#1E293B]">{t}</dt>
                <dd className="mt-2 text-[15px] text-[#475569] leading-relaxed">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Principios */}
      <section className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0038DF]">Lo que orienta cada decisión</h2>
          <p className="mt-3 text-base text-[#475569] max-w-2xl">Seis principios, y la manera en que usted los encuentra en la plataforma.</p>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
            {PRINCIPIOS.map((p) => (
              <article key={p.nombre} className="border-t-[3px] border-[#C99E32] pt-5">
                <h3 className="font-extrabold text-xl text-[#1E293B] leading-snug">{p.nombre}</h3>
                <p className="mt-2 text-[15px] text-[#1E293B] leading-relaxed">{p.significa}</p>
                <p className="mt-3 text-sm text-[#64748B] leading-relaxed">
                  <span className="font-semibold text-[#0038DF]">En la práctica: </span>
                  {p.practica}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Política de calidad académica */}
      <section className="relative px-6 py-20 bg-royal-depth text-white overflow-hidden">
        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.4fr] gap-12">
          <div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight text-balance">
              Contenido verificable, pertinente y honesto
            </h2>
            <p className="mt-4 text-white/80 leading-relaxed">
              Nuestra política de calidad académica fija cinco compromisos con usted.
            </p>
          </div>
          <ol className="space-y-6">
            {CALIDAD.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2.25rem_1fr] gap-4">
                <span className="font-display font-black text-2xl text-[#E6C565] leading-none pt-0.5">{i + 1}</span>
                <div>
                  <p className="font-bold text-lg">{t}</p>
                  <p className="mt-1 text-white/80 leading-relaxed">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Hoja de ruta 2027–2031 */}
      <section className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0038DF]">Hoja de ruta 2027–2031</h2>
          <p className="mt-3 text-base text-[#475569] max-w-2xl">
            Las metas numéricas se fijarán con los datos de la primera cohorte.
          </p>
          <ol className="mt-12 border-l-2 border-[#E2E8F0] ml-2">
            {HOJA_DE_RUTA.map(([anio, objetivo]) => (
              <li key={objetivo} className="relative pl-8 pb-9 last:pb-0">
                <span className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-white border-[3px] border-[#C99E32]" />
                <p className="font-display font-extrabold text-sm text-[#9C7316] tabular-nums">{anio}</p>
                <p className="mt-1 text-lg text-[#1E293B] leading-snug max-w-2xl">{objetivo}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Cierre */}
      <section className="px-6 py-20 bg-[#F6F8FC] border-t border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.2fr_1fr] gap-10 items-center">
          <div>
            <p className="font-display font-black text-3xl sm:text-5xl text-[#0038DF] leading-tight">
              Aprende, comparte, deja huella.
            </p>
            <p className="mt-4 text-lg text-[#475569]">Un legado se construye cuando el conocimiento circula.</p>
          </div>
          <div className="flex flex-col gap-3 lg:items-end">
            <a
              href="/cursos/pilcd"
              target="_blank"
              rel="noopener"
              className="btn-gold-cta btn-gold-pill px-7 py-3.5 text-sm font-bold text-[#1A1A1A] inline-flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
            >
              Ver el curso de ingreso (140 h) <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="mailto:info@legadodocente.com?subject=Convenio%20institucional"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-[#0038DF]/30 text-[#0038DF] text-sm font-bold hover:bg-white transition-colors w-full sm:w-auto"
            >
              <Mail className="w-4 h-4" /> Convenios para su institución
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
