/**
 * Cuadernos de trabajo de las lecturas: las preguntas guía de cada ficha y el producto del paso
 * (ficha o matriz). El estudiante escribe en la web y sus respuestas quedan en su cuenta
 * (tabla lesson_notebooks). El PDF de la lectura es la guía; aquí se responde.
 */

export interface NotebookQuestion {
  id: string
  text: string
}

export interface NotebookSection {
  id: string
  number: number
  title: string
  note?: string
  questions: NotebookQuestion[]
}

export interface NotebookMatrix {
  kind: 'matrix'
  title: string
  intro: string
  columns: { id: string; label: string }[]
  rows: { id: string; label: string }[]
  criteria: string
}

export interface NotebookForm {
  kind: 'form'
  title: string
  intro: string
  fields: { id: string; label: string; short?: boolean }[]
  criteria: string
}

export interface Notebook {
  lessonId: string
  module: string
  advice: string
  sections: NotebookSection[]
  product: NotebookMatrix | NotebookForm
}

const q = (id: string, text: string): NotebookQuestion => ({ id, text })

export const NOTEBOOKS: Record<string, Notebook> = {
  'les-m0-p3': {
    lessonId: 'les-m0-p3',
    module: 'Módulo 0',
    advice:
      'Tenga a mano las preguntas guía de cada ficha, subraye la respuesta en el texto y anote el número del artículo. Escriba aquí con sus palabras: lo que escriba se guarda en su cuenta.',
    sections: [
      {
        id: 'f1',
        number: 1,
        title: 'Decreto Ley 1278 de 2002, Estatuto de Profesionalización Docente',
        questions: [
          q('f1q1', '¿Qué evalúa el concurso, según el artículo 8?'),
          q('f1q2', '¿Cuánto tiempo de servicio se necesita para ser evaluado en periodo de prueba y qué porcentaje hay que obtener?'),
          q('f1q3', '¿Qué debe acreditar un profesional no licenciado al terminar el periodo de prueba?'),
          q('f1q4', '¿En qué grado del escalafón ingresaría usted con su título actual?'),
        ],
      },
      {
        id: 'f2',
        number: 2,
        title: 'Resolución MEN 003842 de 2022, Manual de funciones, requisitos y competencias',
        questions: [
          q('f2q1', '¿Figura su título como habilitante para el cargo y el área que le interesan?'),
          q('f2q2', '¿Qué competencias espera el manual de ese cargo? ¿Cuáles ya ejerce en su práctica?'),
        ],
      },
      {
        id: 'f3',
        number: 3,
        title: 'Comunicado del Ministerio de Educación sobre el nuevo proceso',
        questions: [
          q('f3q1', '¿Qué información queda pendiente hasta la publicación de la convocatoria?'),
          q('f3q2', '¿Por dónde se hará la inscripción?'),
        ],
      },
      {
        id: 'f4',
        number: 4,
        title: 'Decreto 2035 de 2005, programa de pedagogía para profesionales no licenciados',
        note: 'Solo si usted no es licenciado ni normalista.',
        questions: [
          q('f4q1', '¿Qué objetivos debe lograr el programa de pedagogía?'),
          q('f4q2', '¿Puede cursarlo antes de estar vinculado en periodo de prueba?'),
        ],
      },
      {
        id: 'f5',
        number: 5,
        title: 'Constitución Política, artículo 125',
        note: 'Complementaria.',
        questions: [
          q('f5q1', '¿Qué relación hay entre este artículo y la situación de los docentes provisionales? La retomaremos en el taller.'),
        ],
      },
    ],
    product: {
      kind: 'form',
      title: 'Mi ficha de lectura de la OPEC',
      intro:
        'Complete esta ficha con el empleo al que piensa inscribirse. Si la OPEC del nuevo proceso aún no está publicada, use un empleo equivalente del concurso anterior o el que el tutor publique como ejemplo. Llévela al taller: allí un compañero la revisará con usted.',
      fields: [
        { id: 'entidad', label: 'Entidad territorial (secretaría de educación)', short: true },
        { id: 'cargo', label: 'Cargo (docente de aula, docente orientador, otro)', short: true },
        { id: 'area', label: 'Área o nivel', short: true },
        { id: 'zona', label: 'Zona: rural o no rural', short: true },
        { id: 'vacantes', label: 'Número de vacantes', short: true },
        { id: 'titulos', label: 'Títulos habilitantes según el Manual de funciones' },
        { id: 'mi_titulo', label: 'Mi título, ¿está entre los habilitantes? (sí / no / no estoy seguro)' },
        { id: 'grado', label: 'Grado del escalafón en que ingresaría (1, 2 o 3)', short: true },
        { id: 'pedagogia', label: '¿Debo acreditar programa de pedagogía? (solo profesionales no licenciados)' },
        { id: 'docs_listos', label: 'Documentos que ya tengo listos para cargar en SIMO' },
        { id: 'docs_pendientes', label: 'Documentos pendientes y fecha en que los tendré' },
        { id: 'etnico', label: '¿La vacante está en un territorio étnico con posible régimen especial?' },
        { id: 'duda', label: 'Una duda que llevaré al taller' },
      ],
      criteria:
        'El título habilitante está verificado contra el Manual; el grado de ingreso es coherente con el título; los documentos pendientes tienen fecha anterior a la inscripción.',
    },
  },

  'les-m1-p3': {
    lessonId: 'les-m1-p3',
    module: 'Módulo 1',
    advice:
      'Lea con las preguntas guía abiertas. Para cada norma, anote qué regula, qué le obliga a la institución y a usted como docente, y un caso de su contexto donde aplique. Lo que escriba aquí se guarda en su cuenta.',
    sections: [
      {
        id: 'f1',
        number: 1,
        title: 'Constitución Política de 1991',
        questions: [
          q('f1q1', '¿Entre qué edades es obligatoria la educación y qué grados comprende como mínimo?'),
          q('f1q2', '¿Qué dice el artículo 68 sobre la educación religiosa en los establecimientos del Estado?'),
          q('f1q3', '¿Qué implica el artículo 10 para una escuela en una comunidad con lengua propia?'),
        ],
      },
      {
        id: 'f2',
        number: 2,
        title: 'Ley 115 de 1994, Ley General de Educación',
        questions: [
          q('f2q1', '¿Cuáles son los tres niveles de la educación formal y cuántos grados tiene cada uno? (art. 11)'),
          q('f2q2', '¿Qué temas de enseñanza obligatoria no exigen asignatura específica? (art. 14)'),
          q('f2q3', '¿Qué puede decidir una institución en ejercicio de su autonomía escolar? (art. 77)'),
          q('f2q4', '¿Qué ordena el artículo 72 sobre el plan decenal?'),
        ],
      },
      {
        id: 'f3',
        number: 3,
        title: 'Ley 715 de 2001',
        questions: [
          q('f3q1', '¿Qué hace la Nación, qué hace un departamento y qué hace un municipio no certificado? (arts. 5, 6 y 8)'),
          q('f3q2', '¿Qué diferencia hay entre institución educativa y centro educativo? (art. 9)'),
          q('f3q3', '¿Qué funciones del rector (art. 10) tienen que ver con el PEI y con los docentes?'),
        ],
      },
      {
        id: 'f4',
        number: 4,
        title: 'Ley 1098 de 2006, Código de la Infancia y la Adolescencia',
        questions: [
          q('f4q1', '¿Qué dice el artículo 28 sobre el derecho a la educación?'),
          q('f4q2', '¿Qué sanciones prohíbe el artículo 45?'),
        ],
      },
      {
        id: 'f5',
        number: 5,
        title: 'Decreto 4807 de 2011, gratuidad educativa',
        questions: [q('f5q1', '¿Qué cobros quedan prohibidos y qué responsabilidad tiene el rector?')],
      },
      {
        id: 'f6',
        number: 6,
        title: 'Decreto 1122 de 1998, Cátedra de Estudios Afrocolombianos',
        questions: [q('f6q1', '¿En qué grupo de áreas se integra la Cátedra y cómo podría trabajarse en su institución?')],
      },
      {
        id: 'f7',
        number: 7,
        title: 'Resolución MEN 21598 de 2021, Plan Especial de Educación Rural',
        questions: [
          q('f7q1', '¿Qué problema de la educación rural busca atender el plan?'),
          q('f7q2', '¿Qué líneas de acción se relacionan con su contexto?'),
        ],
      },
      {
        id: 'f8',
        number: 8,
        title: 'Planes nacionales decenales de educación',
        questions: [
          q('f8q1', '¿Qué continuidades y qué cambios observa entre ambos planes?'),
          q('f8q2', '¿Cómo aparece la educación rural en cada uno?'),
        ],
      },
    ],
    product: {
      kind: 'matrix',
      title: 'Mi matriz normativa',
      intro:
        'Complete una fila por norma. La matriz es su herramienta de estudio para la prueba y la base del trabajo en el taller.',
      columns: [
        { id: 'regula', label: 'Qué regula (en una frase)' },
        { id: 'institucion', label: 'Qué obliga a la institución' },
        { id: 'docente', label: 'Qué me obliga como docente' },
        { id: 'caso', label: 'Un caso de mi contexto' },
      ],
      rows: [
        { id: 'r1', label: 'Constitución, arts. 44, 67 y 68' },
        { id: 'r2', label: 'Constitución, arts. 7, 10 y 41' },
        { id: 'r3', label: 'Ley 115 de 1994, arts. 11, 14 y 23' },
        { id: 'r4', label: 'Ley 115 de 1994, arts. 55, 64 y 77' },
        { id: 'r5', label: 'Ley 115 de 1994, art. 72' },
        { id: 'r6', label: 'Ley 715 de 2001, arts. 5 a 10' },
        { id: 'r7', label: 'Ley 1098 de 2006, arts. 28 y 41 a 45' },
        { id: 'r8', label: 'Decreto 4807 de 2011' },
        { id: 'r9', label: 'Decreto 1122 de 1998' },
        { id: 'r10', label: 'Resolución 21598 de 2021 (PEER)' },
        { id: 'r11', label: 'Plan Nacional Decenal de Educación' },
      ],
      criteria:
        'Cada fila cita el artículo exacto; distingue entre la obligación de la institución y la del docente; el caso es concreto y verificable; al menos dos casos se refieren a contextos rurales o étnicos.',
    },
  },
}

/** Claves de todas las respuestas posibles de un cuaderno (para el avance). */
export function notebookKeys(nb: Notebook): string[] {
  const keys = nb.sections.flatMap((s) => s.questions.map((qq) => qq.id))
  if (nb.product.kind === 'matrix') {
    for (const r of nb.product.rows) for (const c of nb.product.columns) keys.push(`m_${r.id}_${c.id}`)
  } else {
    for (const f of nb.product.fields) keys.push(`p_${f.id}`)
  }
  return keys
}
