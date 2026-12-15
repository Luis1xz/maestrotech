/**
 * Tipo de cada paso de la ruta del módulo y su guía (objetivo, tareas y producto).
 * Ruta de cada módulo: 1 simulacro de entrada · 2 videos interactivos · 3 lectura · 4 taller · 5 simulacro de salida.
 */

export type StepType = 'exam' | 'video' | 'reading' | 'workshop' | 'other'

export interface StepGuide {
  objetivo: string
  tareas: string[]
  producto?: string
  cuando?: string
}

export function stepTypeOf(lesson?: { title?: string | null; video_id?: string | null } | null): StepType {
  const t = (lesson?.title || '').toLowerCase()
  if (/simulacro/.test(t)) return 'exam'
  if (/taller/.test(t)) return 'workshop'
  if (/lectura|material de/.test(t)) return 'reading'
  if (/video/.test(t) || lesson?.video_id) return 'video'
  return 'other'
}

export const STEP_LABELS: Record<StepType, string> = {
  exam: 'Simulacro',
  video: 'Video interactivo',
  reading: 'Lectura',
  workshop: 'Taller sincrónico',
  other: 'Actividad',
}

const GUIDES: Record<string, StepGuide> = {
  // ── Módulo 0 ──
  'les-m0-p1': {
    objetivo: 'Conocer su punto de partida en las cuatro competencias del módulo antes de estudiar.',
    tareas: [
      'Presente el simulacro sin consultar: 10 preguntas, 25 minutos, un intento.',
      'Anote su porcentaje total y las dos competencias con menor resultado.',
      'Lleve ese diagnóstico al Video 3 y al taller: con él armará su plan de estudio.',
    ],
    producto: 'Diagnóstico inicial por competencia (no suma a la nota).',
    cuando: 'Abre el jueves 17 de diciembre de 2026.',
  },
  'les-m0-v1': {
    objetivo: 'Entender la carrera docente del Decreto Ley 1278: ingreso por concurso, periodo de prueba y escalafón.',
    tareas: [
      'Vea el video completo con Patricia, Carolina y Alberto.',
      'Pausa 1: clasifique los tres casos (provisional, periodo de prueba, propiedad).',
      'Pausa 2: identifique en qué grado del escalafón ingresaría según su título.',
      'Escriba sus respuestas en «Mis apuntes» antes de seguir.',
    ],
    producto: 'Respuestas de las dos pausas interactivas.',
  },
  'les-m0-v2': {
    objetivo: 'Recorrer las etapas del concurso, saber quién hace qué y leer una OPEC sin equivocarse.',
    tareas: [
      'Vea el video y ubique las siete etapas del proceso y cuáles dan puntaje.',
      'Pausa 1: ordene las etapas del concurso.',
      'Pausa 2: revise los tres perfiles y decida qué debe verificar cada uno en el Manual de funciones.',
      'Busque en SIMO una OPEC de su interés: la usará en la lectura y en el taller.',
    ],
    producto: 'OPEC elegida y respuestas de las pausas.',
  },
  'les-m0-v3': {
    objetivo: 'Leer su diagnóstico, calcular su ganancia de aprendizaje y preparar un plan de estudio realista.',
    tareas: [
      'Vea el video y practique el cálculo de la ganancia de aprendizaje.',
      'Pausa 1: calcule la ganancia para el caso del video.',
      'Pausa 2: marque sus dos competencias más débiles y cuántas horas reales tiene por semana.',
    ],
    producto: 'Tablero con competencias prioritarias y horas semanales (lo usará en el taller).',
  },
  'les-m0-p3': {
    objetivo: 'Consultar las fuentes oficiales que rigen el concurso y la carrera docente.',
    tareas: [
      'Lea las lecturas sugeridas: Decreto Ley 1278, Resolución 003842 de 2022 del MEN y los demás referentes.',
      'Responda las preguntas guía en su cuaderno de trabajo, aquí mismo en la plataforma.',
      'Diligencie en el cuaderno la ficha de su OPEC y verifique su título habilitante contra el Manual de funciones.',
    ],
    producto: 'Ficha de lectura de su OPEC en el cuaderno de trabajo (la revisará un compañero en el taller).',
    cuando: 'Tiempo estimado: 40 minutos.',
  },
  'les-m0-p4': {
    objetivo: 'Revisar entre pares su ficha OPEC, discutir un caso y construir su plan de estudio.',
    tareas: [
      'Traiga su ficha de lectura de la OPEC, el resultado del simulacro de entrada y sus horas semanales.',
      'Actividad 1: revisión entre pares de la ficha OPEC.',
      'Actividad 2: caso «La plaza de la profe Marleny».',
      'Actividad 3: diligencie su plan de estudio personal.',
    ],
    producto: 'Ficha OPEC revisada, postura sobre el caso y plan de estudio.',
    cuando: 'Sábado 19 de diciembre de 2026 · 2 horas en vivo. Si no puede asistir, entregue la actividad compensatoria antes del domingo 20.',
  },
  'les-m0-p5': {
    objetivo: 'Comprobar lo aprendido en el módulo y medir su ganancia frente al simulacro de entrada.',
    tareas: [
      'Presente el simulacro: 15 preguntas (10 paralelas y 5 de transferencia), 40 minutos, un intento.',
      'Escriba el porcentaje que obtuvo en la entrada para calcular su ganancia de aprendizaje.',
      'Revise la explicación de las preguntas que falló antes de pasar al Módulo 1.',
    ],
    producto: 'Resultado de salida y ganancia de aprendizaje.',
    cuando: 'Sábado 19 y domingo 20 de diciembre de 2026. Requisito: taller o actividad compensatoria.',
  },
  // ── Módulo 1 ──
  'les-m1-p1': {
    objetivo: 'Conocer su punto de partida en el marco normativo y la política educativa.',
    tareas: [
      'Presente el simulacro sin consultar: 10 preguntas, 25 minutos, un intento.',
      'Anote su porcentaje y las competencias (M1-C1 a M1-C4) con menor resultado.',
    ],
    producto: 'Diagnóstico inicial del módulo (no suma a la nota).',
    cuando: 'Abre el lunes 4 de enero de 2027.',
  },
  'les-m1-v1': {
    objetivo: 'Comprender el derecho a la educación: Constitución, gratuidad y sanciones que respetan la dignidad.',
    tareas: [
      'Vea el video y relacione cada artículo constitucional con un caso del colegio.',
      'Pausa 1: decida si las tres afirmaciones son verdaderas o falsas.',
      'Pausa 2: evalúe si cada medida del caso respeta la Ley 1098 de 2006.',
      'Lleve lo aprendido a su matriz normativa.',
    ],
    producto: 'Respuestas de las pausas y primeras filas de la matriz normativa.',
  },
  'les-m1-v2': {
    objetivo: 'Entender cómo se organiza el servicio educativo según la Ley 115 de 1994.',
    tareas: [
      'Vea el video: niveles y grados, áreas obligatorias, enseñanza obligatoria, etnoeducación, PEI.',
      'Resuelva las dos pausas interactivas.',
      'Complete en su matriz normativa las filas de la Ley 115.',
    ],
    producto: 'Matriz normativa actualizada.',
  },
  'les-m1-v3': {
    objetivo: 'Saber quién hace qué: Ley 715 de 2001, planes decenales y educación rural.',
    tareas: [
      'Vea el video: competencias de la Nación y de las entidades territoriales, institución y centro educativo.',
      'Resuelva las dos pausas interactivas.',
      'Escriba una necesidad educativa rural de su región: la llevará al taller.',
    ],
    producto: 'Necesidad rural escrita y matriz normativa actualizada.',
  },
  'les-m1-p3': {
    objetivo: 'Leer las normas y planes que estructuran la educación en Colombia.',
    tareas: [
      'Lea las lecturas sugeridas: Constitución, Ley 115, Ley 715, Ley 1098, Decreto 4807 y planes decenales.',
      'Responda las preguntas guía en su cuaderno de trabajo, aquí mismo en la plataforma.',
      'Complete en el cuaderno la matriz normativa, citando el artículo exacto de cada norma.',
    ],
    producto: 'Matriz normativa en el cuaderno de trabajo (la revisará un compañero en el taller).',
    cuando: 'Tiempo estimado: 230 minutos.',
  },
  'les-m1-p4': {
    objetivo: 'Revisar su matriz normativa y resolver casos con el método «actor, norma, decisión».',
    tareas: [
      'Traiga su matriz normativa y la necesidad rural del Video 3.',
      'Actividad 1: revisión entre pares de la matriz.',
      'Actividad 2: estaciones de casos con el método «actor, norma, decisión».',
    ],
    producto: 'Matriz revisada y cuatro casos resueltos con su fundamento normativo.',
    cuando: 'Sábado 16 de enero de 2027 · 2 horas en vivo. Si no puede asistir, entregue la actividad compensatoria antes del domingo 17.',
  },
  'les-m1-p5': {
    objetivo: 'Comprobar lo aprendido en el Módulo 1 y medir su ganancia de aprendizaje.',
    tareas: [
      'Presente el simulacro: 15 preguntas, 40 minutos, un intento.',
      'Calcule su ganancia con el porcentaje del simulacro de entrada.',
      'Revise las explicaciones de las preguntas que falló.',
    ],
    producto: 'Resultado de salida y ganancia de aprendizaje.',
    cuando: 'Sábado 16 y domingo 17 de enero de 2027. Requisito: taller o actividad compensatoria.',
  },
}

const GENERIC: Record<StepType, StepGuide> = {
  exam: {
    objetivo: 'Medir su dominio de las competencias del módulo.',
    tareas: ['Presente el simulacro en el tiempo indicado.', 'Revise la explicación de cada pregunta al terminar.'],
  },
  video: {
    objetivo: 'Comprender los conceptos clave del módulo.',
    tareas: ['Vea el video completo.', 'Resuelva las pausas interactivas y anote sus respuestas.'],
  },
  reading: {
    objetivo: 'Consultar las fuentes oficiales del tema.',
    tareas: ['Lea el material del paso.', 'Tome apuntes de los artículos y conceptos clave.'],
  },
  workshop: {
    objetivo: 'Aplicar lo aprendido con sus compañeros.',
    tareas: ['Prepare los productos de los pasos anteriores.', 'Participe en el encuentro en vivo.'],
  },
  other: { objetivo: 'Avanzar en la ruta del módulo.', tareas: ['Complete la actividad del paso.'] },
}

export function stepGuideFor(lesson?: { id?: string; title?: string | null; video_id?: string | null } | null): StepGuide {
  if (lesson?.id && GUIDES[lesson.id]) return GUIDES[lesson.id]
  return GENERIC[stepTypeOf(lesson)]
}

/** Miniatura propia de cada video (fotograma real del video, en /public/thumbnails). */
const THUMBS: Record<string, string> = {
  'les-m0-v1': '/thumbnails/m0-v1.jpg',
  'les-m0-v2': '/thumbnails/m0-v2.jpg',
  'les-m0-v3': '/thumbnails/m0-v3.jpg',
}

export function lessonThumbnail(lesson?: { id?: string; thumbnail_url?: string | null } | null): string | null {
  if (!lesson) return null
  return lesson.thumbnail_url || (lesson.id ? THUMBS[lesson.id] : null) || null
}
