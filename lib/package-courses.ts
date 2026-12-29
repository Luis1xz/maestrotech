import { INGRESO_KEYS, INGRESO_PAGES } from '@/lib/ingreso-pages'

/**
 * Rutas cuyo contenido son páginas interactivas propias (content/rutas/<pkg>), entregadas solo a matriculados.
 * English for My Classroom tiene su propia vista (lib/english-course.ts); estas comparten una vista común.
 */

export interface PackagePage {
  /** Segmento de la URL dentro del curso */
  slug: string
  /** Archivo dentro del paquete */
  file: string
  lessonId: string
  label: string
  title: string
  detail: string
  /** Cursos con varias versiones: a cuál pertenece la página */
  profile?: string
  /** modulo, area, practica, simulacro o pendiente */
  group?: string
  /** Ruta por área (curso de aula): solo se muestra la elegida */
  area?: string
}

export interface PackageProfile {
  id: string
  label: string
  detail: string
}

export interface PackageCourse {
  pkg: 'pp' | 'ecdf' | 'hmi' | 'ead' | 'ingreso'
  courseId: string
  slug: string
  alias: string
  title: string
  subtitle: string
  kicker: string
  /** Etiqueta corta para tarjetas y filtros */
  short: string
  hours: number
  tagline: string
  description: string
  stats: [string, string][]
  /** Qué guarda el contenido en este navegador; se copia a la cuenta del estudiante. */
  storageKeys: string[]
  pages: PackagePage[]
  goals: string[]
  why: { t: string; d: string }[]
  how: { t: string; d: string }[]
  audience: string
  includes: string[]
  faq: [string, string][]
  modules: { n: string; t: string; h: string; d: string }[]
  /** Versiones del curso que la persona elige al entrar (se guarda en profileKey). */
  profiles?: PackageProfile[]
  profileKey?: string
  /** Clave donde se guarda el área elegida (curso de aula, módulo 12). */
  areaKey?: string
  /** Título de la sección de módulos en la página pública */
  modulesHeading?: string
}

export const PACKAGE_COURSES: PackageCourse[] = [
  {
    pkg: 'ingreso',
    courseId: '2aac8ece-e71b-4c7c-99be-9b4fe37879da',
    slug: 'curso-preparacion-ingreso-carrera-docente-140h',
    alias: 'pilcd',
    title: 'Curso de preparación para el ingreso a la carrera docente',
    subtitle: 'Tres versiones: docente de aula, directivo docente y docente orientador',
    kicker: 'Ruta · Ingreso por mérito · Curso del momento',
    short: 'Ingreso',
    hours: 140,
    tagline: 'Prepárese para el concurso de méritos con el curso hecho para el cargo al que aspira.',
    description:
      'Un núcleo común de doce temas y una formación propia para cada perfil: el saber de su área si aspira a docente de aula, las cuatro gestiones si aspira a directivo docente y el ejercicio del cargo si aspira a docente orientador. Al entrar, usted elige su versión.',
    stats: [
      ['140', 'horas en total'],
      ['3', 'versiones del curso'],
      ['14', 'áreas para docentes de aula'],
      ['2', 'simulacros de 100 preguntas'],
    ],
    storageKeys: INGRESO_KEYS,
    pages: INGRESO_PAGES,
    profiles: [
      { id: 'aula', label: 'Docente de aula', detail: 'Trece módulos, del 0 al 12. En el módulo 12 estudia la parte común y la ruta de su área, entre catorce.' },
      { id: 'directivos', label: 'Directivo docente', detail: 'Quince módulos: once del núcleo y cuatro de gestión. Casos distintos para rector, coordinador y director rural.' },
      { id: 'orientadores', label: 'Docente orientador', detail: 'Dieciséis módulos: diez del núcleo y seis sobre el ejercicio del cargo de orientación escolar.' },
    ],
    profileKey: 'ld-ingreso-perfil',
    areaKey: 'ld-ingreso-area',
    modulesHeading: 'Tres versiones, 140 horas',
    goals: [
      'Entender las reglas del concurso: inscripción, empleos, requisitos, pruebas, puntajes, reclamaciones y escogencia de plaza.',
      'Responder con criterio preguntas de lectura crítica, razonamiento cuantitativo y competencias blandas.',
      'Dominar el componente de su perfil: pedagogía y su área, gestión directiva u orientación escolar.',
      'Leer casos de la escuela colombiana y decidir con base en la norma, la pedagogía y la ética profesional.',
      'Medir su avance con simulacros de entrada, de salida y dos simulacros generales de 100 preguntas.',
    ],
    why: [
      { t: 'Un curso para cada cargo', d: 'Docentes de aula, directivos y orientadores presentan pruebas distintas. Cada versión prepara para la suya, con el núcleo común compartido.' },
      { t: 'Práctica con casos reales', d: 'Cada módulo trae casos de instituciones colombianas, rurales y urbanas, con preguntas como las del concurso y su explicación.' },
      { t: 'Sabe dónde está', d: 'Los simulacros entregan resultados por competencia para que usted dedique su tiempo a lo que más necesita.' },
    ],
    how: [
      { t: 'Simulacro de entrada', d: 'Diez preguntas para reconocer su punto de partida en cada módulo.' },
      { t: 'Videos con preguntas y lectura por unidades', d: 'Voces naturales, juego y tarjetas de repaso para fijar lo importante.' },
      { t: 'Taller y simulacro de salida', d: 'Un taller de aplicación y casos con entre 15 y 25 preguntas, con resultados por competencia.' },
    ],
    audience: 'Licenciados, profesionales y normalistas que se presentan al concurso de méritos para docente de aula, directivo docente (rector, coordinador o director rural) o docente orientador.',
    includes: [
      '140 horas de formación',
      'Tres versiones: aula, directivos y orientadores',
      '14 rutas por área para docentes de aula',
      'Dos simulacros generales de 100 preguntas',
      'Su avance guardado en su cuenta',
    ],
    faq: [
      ['¿Cómo elijo mi versión?', 'Al entrar al curso elige si aspira a docente de aula, directivo docente o docente orientador. Puede cambiarla después desde su aula.'],
      ['¿Qué pasa con el área en el curso de aula?', 'Al llegar al módulo 12 elige su área una sola vez. Queda guardada en su cuenta y ve solo esa ruta.'],
      ['¿Los simulacros son la prueba oficial?', 'No. Son material de formación independiente, con una distribución de preguntas de diseño propio, no oficial.'],
      ['¿Incluye la entrevista?', 'La preparación para la entrevista se ofrece aparte y no forma parte de este curso.'],
    ],
    modules: [
      { n: 'Núcleo', h: '12 temas', t: 'Inducción, normas, institución, desarrollo, pedagogía, currículo y evaluación', d: 'Compartido por las tres versiones, adaptado a cada cargo.' },
      { n: 'Núcleo', h: '', t: 'Inclusión, convivencia, lectura crítica, razonamiento cuantitativo y competencias blandas', d: 'Con casos y preguntas propias para cada perfil.' },
      { n: 'Aula', h: '13 módulos', t: 'Saber su área y saber enseñarla', d: 'Parte común y una ruta entre catorce áreas.' },
      { n: 'Directivos', h: '15 módulos', t: 'Gestión directiva, académica, administrativa y comunitaria', d: 'Casos para rector, coordinador y director rural.' },
      { n: 'Orientadores', h: '16 módulos', t: 'El cargo, atención individual, prevención, orientación vocacional y familias', d: 'El módulo O3, protección y rutas, se publicará tras su revisión profesional.' },
      { n: 'Simulacros', h: '2', t: 'Dos simulacros generales de 100 preguntas', d: '200 minutos cada uno, con resultados por competencia.' },
    ],
  },
  {
    pkg: 'pp',
    courseId: '5a956706-0715-431e-a71a-f16481256457',
    slug: 'evaluacion-periodo-de-prueba',
    alias: 'periodo-de-prueba',
    title: 'Evaluación del período de prueba',
    subtitle: 'Del nombramiento a la propiedad',
    kicker: 'Ruta · Primeros años en el cargo',
    short: 'Período de prueba',
    hours: 16,
    tagline: 'La evaluación del período de prueba, conducida por quien es evaluado.',
    description:
      'Para quienes ganaron el concurso de méritos: conozca la norma que rige su evaluación, concierte evidencias pertinentes para su contexto, ejerza sus garantías y llegue al nombramiento en propiedad con un portafolio que dé cuenta de su trabajo.',
    stats: [
      ['16', 'horas en total'],
      ['7', 'módulos, del 0 al 6'],
      ['4', 'meses mínimos de servicio'],
      ['60', 'puntos para superar el período'],
    ],
    storageKeys: ['legado-pp-visto'],
    pages: [
      {
        slug: 'curso',
        file: 'index.html',
        lessonId: 'les-pp-curso',
        label: 'Curso completo',
        title: 'Del nombramiento a la propiedad',
        detail: 'Los siete módulos, las cápsulas narradas y el portafolio.',
      },
    ],
    goals: [
      'Ubicar la norma que rige su caso en sus tres niveles: la ley, el reglamento nacional y la resolución de su secretaría.',
      'Reconocer las competencias de su cargo tal como las observará el protocolo de evaluación.',
      'Llegar a la entrevista de inicio con una propuesta de acta de acuerdo y evidencias pertinentes para su contexto.',
      'Sostener durante el año un portafolio que muestre efectos en el aprendizaje, no solo actividades.',
      'Leer su calificación y ejercer sus garantías: notificación, impedimentos, recursos y firmeza del acto.',
    ],
    why: [
      { t: 'Sesenta puntos separan el retiro de la propiedad', d: 'Con menos de 60 el docente es separado del servicio; desde 60, ingresa a la carrera y se inscribe en el escalafón (Decreto Ley 1278 de 2002).' },
      { t: 'Las fechas cambian de una secretaría a otra', d: 'Cada entidad territorial fija cada año su cronograma, sus evaluadores y su plataforma. El curso enseña a leer la resolución propia en lugar de memorizar fechas.' },
      { t: 'Un solo evaluador acompaña, observa y califica', d: 'El acta de acuerdo, los impedimentos y los recursos son garantías que se ejercen, no trámites que se firman.' },
    ],
    how: [
      { t: 'Siete módulos a su ritmo', d: 'Cada módulo acompaña uno o más momentos entre la posesión y la propiedad, con cápsulas narradas, lecturas y un producto.' },
      { t: 'Un producto por módulo', d: 'Ficha personal, mapa normativo, matriz de competencias, acta de acuerdo, portafolio, guía de recurso y plan de cierre.' },
      { t: 'Casos de su contexto', d: 'Instituciones y personas ficticias de distintos lugares del país, para concertar evidencias que tengan sentido en su escuela.' },
    ],
    audience: 'Docentes, docentes orientadores y directivos docentes nombrados en período de prueba. Se recomienda empezar apenas se conozca la fecha de posesión, para llegar preparado a la entrevista de inicio.',
    includes: [
      '16 horas de formación en 7 módulos',
      'Cápsulas narradas y casos por cargo',
      'Plantillas para el acta de acuerdo y el portafolio',
      'Su avance guardado en su cuenta',
      'Certificado de Legado Docente al entregar el portafolio',
    ],
    faq: [
      ['¿Cuándo conviene empezar?', 'En cuanto conozca su fecha de posesión: la entrevista de inicio debe hacerse dentro de los 30 días siguientes.'],
      ['¿Sirve para directivos docentes?', 'Sí. El curso diferencia los casos de docentes, orientadores, coordinadores, rectores y directores rurales.'],
      ['¿Reemplaza la información de mi secretaría?', 'No. Le enseña a leer la resolución de su entidad territorial, que es la que fija sus fechas y su plataforma.'],
      ['¿Es un curso oficial?', 'No. Legado Docente no tiene vínculo con la CNSC ni con el Ministerio de Educación; las normas se citan con fines formativos.'],
    ],
    modules: [
      { n: 'Módulo 0', h: '1 h', t: 'Punto de partida: qué está en juego', d: 'Ficha personal: cargo, fecha de posesión, evaluador, entidad territorial y cómputo de los cuatro meses.' },
      { n: 'Módulo 1', h: '2 h', t: 'La norma en tres niveles', d: 'Mapa normativo propio con el cronograma de la secretaría.' },
      { n: 'Módulo 2', h: '2 h', t: 'El cargo y sus competencias', d: 'Matriz de competencias funcionales y comportamentales del cargo, con los desempeños esperados.' },
      { n: 'Módulo 3', h: '3 h', t: 'La entrevista de inicio', d: 'Propuesta de acta de acuerdo para llevar a la entrevista.' },
      { n: 'Módulo 4', h: '4 h', t: 'Seguimiento y portafolio de evidencias', d: 'Portafolio organizado por competencia y registro del seguimiento.' },
      { n: 'Módulo 5', h: '2 h', t: 'Calificación, notificación y recursos', d: 'Lectura comentada de un protocolo calificado y guía para presentar un recurso.' },
      { n: 'Módulo 6', h: '2 h', t: 'Situaciones especiales y continuidad', d: 'Plan personal de cierre y preparación de la primera evaluación anual.' },
    ],
  },
  {
    pkg: 'ecdf',
    courseId: '634f23d1-d1f4-4300-a3dc-04097ac6049a',
    slug: 'evaluacion-ascenso-reubicacion-1278',
    alias: 'ascenso-y-reubicacion',
    title: 'Evaluación para el ascenso de grado y la reubicación salarial',
    subtitle: 'Ruta ECDF 1278',
    kicker: 'Ruta · Ascenso y reubicación',
    short: 'Ascenso y reubicación',
    hours: 52,
    tagline: 'Avanzar en el escalafón es reflexionar sobre la propia práctica.',
    description:
      'Para educadores regidos por el Decreto Ley 1278 de 2002 que se presentarán a la evaluación para ascender de grado o reubicarse en un nivel salarial superior. La prueba no evalúa la memoria de la norma: evalúa la praxis situada. Por eso el curso trabaja con casos de la escuela pública colombiana.',
    stats: [
      ['52', 'horas en total'],
      ['9', 'módulos, del 0 al 8'],
      ['150', 'casos de simulacro'],
      ['4', 'cargos: aula, rectoría, coordinación y orientación'],
    ],
    storageKeys: ['legado-ascenso-1278-v2', 'legado-ascenso-1278-auto'],
    pages: [
      {
        slug: 'curso',
        file: 'index.html',
        lessonId: 'les-ecdf-curso',
        label: 'Curso completo',
        title: 'Ruta ECDF 1278: Ascenso y Reubicación',
        detail: 'Los nueve módulos, la calculadora, las cápsulas y los simulacros.',
      },
    ],
    goals: [
      'Explicar la diferencia entre ascenso de grado y reubicación de nivel salarial en el escalafón del Decreto Ley 1278.',
      'Conocer los instrumentos, el puntaje y el formato de la prueba vigente (Resolución 018987 de 2025).',
      'Analizar el contexto de su práctica y planearla con intención pedagógica.',
      'Revisar su praxis y el ambiente de aula e institucional con los criterios y niveles de desempeño de la evaluación.',
      'Autoevaluar su desempeño y practicar con casos según su cargo.',
    ],
    why: [
      { t: 'Una prueba sobre la práctica, no sobre la memoria', d: 'La evaluación observa cómo el educador lee su contexto, planea, actúa en el aula y construye un ambiente de aprendizaje.' },
      { t: 'Organizada por cargo', d: 'Docente de aula, rector o director rural, coordinador y orientador tienen énfasis distintos; el curso los trabaja por separado.' },
      { t: 'Práctica con casos reales', d: '150 casos de la escuela pública colombiana en los simulacros, con retroalimentación para cada respuesta.' },
    ],
    how: [
      { t: 'Nueve módulos', d: 'Del sentido de la evaluación a los énfasis por cargo, con propósito, resultados de aprendizaje, caso y taller en cada uno.' },
      { t: 'Cápsulas narradas', d: 'Explicaciones breves que se escuchan con la voz en español del navegador.' },
      { t: 'Simulacros y calculadora', d: 'Bancos de casos para practicar, con comentario para cada opción, y una calculadora que estima cuánto necesita en la prueba pedagógica según su trayectoria.' },
    ],
    audience: 'Educadores regidos por el Decreto Ley 1278 de 2002 —docentes de aula, rectores y directores rurales, coordinadores y orientadores— que se presentarán a la próxima convocatoria de ascenso o reubicación.',
    includes: [
      '52 horas de formación en 9 módulos',
      'Simulacros con 150 casos y retroalimentación',
      'Calculadora de lo que necesita en la prueba y autoevaluación',
      'Énfasis por cargo',
      'Su avance guardado en su cuenta',
    ],
    faq: [
      ['¿Para quién es este curso?', 'Para educadores del Decreto Ley 1278 de 2002 que quieren ascender de grado o reubicarse en un nivel salarial superior.'],
      ['¿Sirve para rectores, coordinadores y orientadores?', 'Sí. El Módulo 8 y los simulacros trabajan los énfasis de cada cargo.'],
      ['¿Dónde queda mi progreso en los simulacros?', 'En su cuenta de Legado Docente. Puede retomarlo desde otro equipo.'],
      ['¿Es un curso oficial?', 'No. Legado Docente no tiene vínculo con el Ministerio de Educación; las normas se citan con fines formativos.'],
    ],
    modules: [
      { n: 'Módulo 0', h: '4 h', t: 'La evaluación como reflexión sobre la práctica', d: 'Sentido, historia y enfoque de la evaluación para el ascenso y la reubicación.' },
      { n: 'Módulo 1', h: '4 h', t: 'Requisitos, etapas y derechos del educador', d: 'Quién puede presentarse, cómo avanza el proceso y qué garantías tiene.' },
      { n: 'Módulo 2', h: '3 h', t: 'Instrumentos, puntaje y formato de la prueba', d: 'Cómo se califica y cómo se presenta la evaluación vigente.' },
      { n: 'Módulo 3', h: '8 h', t: 'Contexto de la práctica educativa y pedagógica', d: 'Leer el contexto de la escuela y de los estudiantes.' },
      { n: 'Módulo 4', h: '8 h', t: 'Reflexión y planeación de la práctica', d: 'Planear con intención pedagógica y evaluar lo planeado.' },
      { n: 'Módulo 5', h: '8 h', t: 'Praxis pedagógica', d: 'Lo que ocurre en el aula y cómo se observa.' },
      { n: 'Módulo 6', h: '8 h', t: 'Ambiente en el aula e institucional', d: 'Convivencia, participación y clima para aprender.' },
      { n: 'Módulo 7', h: '3 h', t: 'La autoevaluación del desempeño', d: 'Mirar la propia práctica con los criterios de la evaluación.' },
      { n: 'Módulo 8', h: '6 h', t: 'Énfasis por cargo', d: 'Docente de aula, rectoría, coordinación y orientación.' },
    ],
  },
  {
    pkg: 'hmi',
    courseId: '60bd5931-4c59-4e68-859a-cee179f90484',
    slug: 'directivos-mejoramiento-institucional',
    alias: 'directivos',
    title: 'Directivos: hacia el mejoramiento institucional',
    subtitle: 'Guía No. 34 actualizada (MEN, 2026)',
    kicker: 'Ruta · Directivos',
    short: 'Directivos',
    hours: 20,
    tagline: 'Su producto no es un certificado: es un Plan de Mejoramiento Institucional.',
    description:
      'Para que los equipos directivos y docentes apropien críticamente la actualización de la Guía No. 34 y la conviertan, con su comunidad, en una autoevaluación rigurosa y en un PMI anual construido bajo liderazgo distribuido.',
    stats: [
      ['20', 'horas en total'],
      ['6', 'módulos, del 0 al 5'],
      ['45', 'componentes, antes 93'],
      ['1', 'PMI anual por equipo'],
    ],
    storageKeys: [0, 1, 2, 3, 4, 5].map((i) => `hmi-m${i}-v2`),
    pages: [
      { slug: 'presentacion', file: 'presentacion.html', lessonId: 'les-hmi-p', label: 'Presentación', title: 'Presentación del curso', detail: 'Contexto, metas, metodología y producto.' },
      { slug: 'modulo-0', file: 'modulo-0.html', lessonId: 'les-hmi-m0', label: 'Módulo 0', title: 'Punto de partida: por qué cambia la Guía', detail: 'Ficha del equipo de mejoramiento y mapa de cambios de la institución.' },
      { slug: 'modulo-1', file: 'modulo-1.html', lessonId: 'les-hmi-m1', label: 'Módulo 1', title: 'Principios que reorganizan la gestión', detail: 'Matriz de liderazgo distribuido y plan de uso de las semanas de desarrollo institucional.' },
      { slug: 'modulo-2', file: 'modulo-2.html', lessonId: 'les-hmi-m2', label: 'Módulo 2', title: 'La gestión integral', detail: 'Inventario de evidencias de los procesos priorizados.' },
      { slug: 'modulo-3', file: 'modulo-3.html', lessonId: 'les-hmi-m3', label: 'Módulo 3', title: 'Autoevaluación institucional', detail: 'Lectura de contexto, valoración de componentes y perfil institucional.' },
      { slug: 'modulo-4', file: 'modulo-4.html', lessonId: 'les-hmi-m4', label: 'Módulo 4', title: 'Formulación anual del PMI', detail: 'Objetivo, metas, indicadores, acciones, programación y recursos del PMI.' },
      { slug: 'modulo-5', file: 'modulo-5.html', lessonId: 'les-hmi-m5', label: 'Módulo 5', title: 'Seguimiento y nuevo ciclo', detail: 'Ruta participativa de seguimiento y PMI final consolidado.' },
    ],
    goals: [
      'Explicar los giros de la actualización de 2026 frente a la Guía de 2008 y argumentar sus alcances y límites.',
      'Interpretar la formación integral, el liderazgo distribuido y la evaluación formativa como principios que reorganizan la gestión.',
      'Hacer una lectura de contexto que identifique problemas socialmente relevantes, con estudiantes, familias, egresados y docentes.',
      'Valorar los 45 componentes con la escala de cuatro niveles, sustentando cada juicio en evidencias.',
      'Formular un PMI anual coherente y diseñar una ruta participativa de seguimiento.',
    ],
    why: [
      { t: 'Cambió la Guía No. 34', d: 'La actualización conserva las cuatro áreas de gestión y la ruta de tres etapas, pero reduce los componentes de 93 a 45 y vuelve anual el PMI (MEN, 2026).' },
      { t: 'El cambio documental no basta', d: 'Menos componentes pueden significar más foco o una lista más corta que se diligencia igual. El curso pregunta qué se abandona.' },
      { t: 'Liderazgo distribuido', d: 'La Guía lo declara como fundamento de la gobernanza escolar. El curso lo ejercita desde la matrícula, con equipos de tres a cinco personas.' },
    ],
    how: [
      { t: 'Explorar, comprender, aplicar, evidenciar', d: 'Cada módulo empieza por lo que el equipo ya sabe, lo confronta con la Guía, lo aplica a la institución y entrega un avance del PMI.' },
      { t: 'Trabajo de equipo', d: 'Talleres con los instrumentos de la Guía y datos reales de la institución, más encuentros sincrónicos.' },
      { t: 'Un producto real', d: 'Al final, un PMI listo para presentarse al Consejo Directivo e incorporarse al Plan Operativo Anual.' },
    ],
    audience: 'Rectores, coordinadores, docentes orientadores, integrantes de los consejos Directivo y Académico, y docentes que lideran la autoevaluación. Se recomienda inscribir equipos de tres a cinco personas por institución.',
    includes: [
      '20 horas en 6 módulos y la presentación',
      'Videos, lecturas guiadas y talleres de equipo',
      'Instrumentos de la Guía No. 34 actualizada',
      'Su avance guardado en su cuenta',
      'Un PMI anual construido por su equipo',
    ],
    faq: [
      ['¿Puedo hacerlo solo?', 'Sí, pero el curso está pensado para equipos de tres a cinco personas por institución, porque la Guía exige liderazgo distribuido.'],
      ['¿Qué produce mi institución?', 'Un Plan de Mejoramiento Institucional anual, construido a lo largo de los módulos.'],
      ['¿Sirve para instituciones rurales o étnicas?', 'Sí. Los casos recogen situaciones de escuelas urbanas y rurales, étnicas y de frontera.'],
      ['¿Hay convenios con secretarías o colegios?', 'Sí. Escríbanos para ofrecer el curso a varias instituciones.'],
    ],
    modules: [
      { n: 'Módulo 0', h: '2,5 h', t: 'Punto de partida: por qué cambia la Guía', d: 'Ficha del equipo de mejoramiento y mapa de cambios de la institución.' },
      { n: 'Módulo 1', h: '2,5 h', t: 'Principios que reorganizan la gestión', d: 'Matriz de liderazgo distribuido y plan de uso de las semanas de desarrollo institucional.' },
      { n: 'Módulo 2', h: '2,5 h', t: 'La gestión integral', d: 'Inventario de evidencias de los procesos priorizados.' },
      { n: 'Módulo 3', h: '5 h', t: 'Autoevaluación institucional', d: 'Lectura de contexto, valoración de componentes y perfil institucional.' },
      { n: 'Módulo 4', h: '5 h', t: 'Formulación anual del PMI', d: 'Objetivo, metas, indicadores, acciones, programación y recursos del PMI.' },
      { n: 'Módulo 5', h: '2,5 h', t: 'Seguimiento y nuevo ciclo', d: 'Ruta participativa de seguimiento y PMI final consolidado.' },
    ],
  },
  {
    pkg: 'ead',
    courseId: 'c7eb1c90-f128-4cea-9dcf-8d0a3fb7c8de',
    slug: 'evaluacion-anual-desempeno',
    alias: 'evaluacion-anual',
    title: 'Evidenciar el oficio: evaluación anual de desempeño',
    subtitle: 'Decreto Ley 1278 · Guía 31 (MEN) con las reglas vigentes',
    kicker: 'Ruta · Evaluación anual de desempeño',
    short: 'Evaluación anual',
    hours: 20,
    tagline: 'La evaluación se decide al comienzo del año, no en la carpeta de noviembre.',
    description:
      'Para docentes y directivos docentes en propiedad: entender para qué existe la evaluación anual y qué reglas la rigen hoy, concertar contribuciones verificables, reunir evidencias pertinentes, calificar y reclamar con fundamento, y convertir el resultado en un plan de desarrollo profesional.',
    stats: [
      ['20', 'horas en total'],
      ['6', 'módulos, del 0 al 5'],
      ['12', 'cápsulas dialogadas'],
      ['70 / 30', 'peso de las competencias'],
    ],
    storageKeys: ['ld-evidenciar-curso-v1', 'ld-evidenciar-m0'],
    pages: [
      { slug: 'curso', file: 'index.html', lessonId: 'les-ead-curso', label: 'Curso completo', title: 'Evidenciar el oficio', detail: 'Los seis módulos, sus cápsulas, talleres y productos.' },
    ],
    goals: [
      'Explicar para qué existe la evaluación anual de desempeño y qué reglas la rigen hoy, más allá de lo que dice la Guía 31.',
      'Nombrar el propio trabajo con el lenguaje de las competencias funcionales, comportamentales y sus actuaciones intencionales.',
      'Concertar al inicio del año una ponderación argumentada y contribuciones con verbo, objeto y condición de calidad.',
      'Reunir evidencias pertinentes, de fuentes documentales y testimoniales, sin convertir la carpeta en un archivo de papeles.',
      'Calificar con criterio, conocer los recursos de reposición y apelación, y transformar el resultado en un plan de desarrollo.',
    ],
    why: [
      { t: 'La carpeta de noviembre no es la evaluación', d: 'Lo que no se concierta al comienzo del año no puede exigirse ni demostrarse al final.' },
      { t: 'Las reglas cambiaron', d: 'Desde 2010 hay una sola calificación al cierre del año. El curso lee la Guía 31 con lo que hoy está vigente y recuerda revisar cada año la circular de su secretaría.' },
      { t: 'Una evaluación que puede formar', d: 'Bien llevada, la evaluación anual deja de ser un trámite de firmas y orienta el desarrollo profesional del docente.' },
    ],
    how: [
      { t: 'Cápsulas dialogadas', d: 'Doce conversaciones entre una docente rural, un docente de media, un rector, una coordinadora y una formadora, con voces naturales.' },
      { t: 'Lecturas en paralelo y casos', d: 'La Guía 31 leída junto a lo que cambió, con ejemplos y contraejemplos de contribuciones y evidencias.' },
      { t: 'Un producto por módulo', d: 'Ficha de situación, mapa de competencias, Anexo 5 en borrador, plan de evidencias, autovaloración razonada y plan de desarrollo.' },
    ],
    audience: 'Docentes y directivos docentes en propiedad regidos por el Decreto Ley 1278 de 2002, y rectores o coordinadores que actúan como evaluadores.',
    includes: [
      '20 horas en 6 módulos',
      '12 cápsulas dialogadas con voces naturales',
      'Herramientas interactivas, lecturas y cuestionarios',
      'Su avance guardado en su cuenta',
      'Seis productos para su propia evaluación',
    ],
    faq: [
      ['¿A quién evalúan cada año?', 'A docentes y directivos docentes que superaron el periodo de prueba y llevan al menos tres meses en el establecimiento. El curso explica los detalles.'],
      ['¿Sirve si soy evaluador?', 'Sí. Cada módulo incluye lo que necesita el rector o coordinador para conducir la concertación, la valoración y la retroalimentación.'],
      ['¿Reemplaza la orientación de mi secretaría?', 'No. El curso tiene fines formativos; revise siempre la circular anual de su secretaría de educación.'],
      ['¿Qué produzco?', 'Seis productos, entre ellos el Anexo 5 en borrador, el plan de evidencias y su Plan de Desarrollo Personal y Profesional.'],
    ],
    modules: [
      { n: 'Módulo 0', h: '2,5 h', t: 'Punto de partida: sentido y régimen vigente', d: 'Ficha de situación.' },
      { n: 'Módulo 1', h: '2,5 h', t: 'Qué se evalúa: competencias y actuaciones intencionales', d: 'Mapa de competencias del cargo.' },
      { n: 'Módulo 2', h: '5 h', t: 'Concertar: la entrevista de inicio', d: 'Anexo 5 en borrador.' },
      { n: 'Módulo 3', h: '5 h', t: 'Evidenciar: la carpeta como relato del año', d: 'Plan de evidencias y Tabla resumen.' },
      { n: 'Módulo 4', h: '2,5 h', t: 'Calificar, notificar, reclamar', d: 'Autovaloración razonada y ruta de recursos.' },
      { n: 'Módulo 5', h: '2,5 h', t: 'Del resultado al desarrollo profesional', d: 'Plan de Desarrollo Personal y Profesional.' },
    ],
  },
]

/** El curso de ingreso sigue en su formato de 5 pasos mientras se adaptan los paquetes nuevos; su configuración queda lista. */
const ROUTED = (c: PackageCourse) => c.pkg !== 'ingreso'
export const packageBySlug = (slug: string) => PACKAGE_COURSES.find((c) => ROUTED(c) && c.slug === slug) || null
export const packageByPkg = (pkg: string) => PACKAGE_COURSES.find((c) => c.pkg === pkg) || null
export const packagePageFromPath = (c: PackageCourse, seg?: string | null): PackagePage | null => {
  if (!seg) return null
  const path = seg.replace(/\/+$/, '')
  const byFile = c.pages.find((p) => p.file.includes('/') && (path === p.file || path.endsWith('/' + p.file)))
  if (byFile) return byFile
  const last = path.split('/').filter(Boolean).pop() || ''
  const clean = last.replace(/\.html$/, '')
  return c.pages.find((p) => p.slug === clean || (!p.file.includes('/') && p.file.replace(/\.html$/, '') === clean)) || null
}
