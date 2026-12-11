import {
  Course,
  Module,
  Lesson,
  Material,
  Enrollment,
  LessonProgress,
  Certificate,
  AdminUserListItem,
} from '@/types/database'
import { CandidateProfile } from '@/types/candidate'

export interface ExamQuestionItem {
  id: string
  course_id?: string | null
  text: string
  options: string[]
  correct: number
  correctAnswer?: string
  explanation: string
  competency: string
  difficulty?: 'Básico' | 'Intermedio' | 'Avanzado'
  created_at: string
  // Simulacros por módulo: «M0 · Simulacro de entrada», etc.
  module_id?: string | null
  exam?: string
  form?: string
  number?: number
  code?: string
  level?: string
}

export type ExamQuestionRecord = ExamQuestionItem

export interface PlatformStateData {
  users: (AdminUserListItem & { password?: string })[]
  courses: Course[]
  deletedCourseIds: string[]
  deletedUserIds?: string[]
  modules: Module[]
  lessons: Lesson[]
  materials: Material[]
  enrollments: (Enrollment & { student_name?: string; student_email?: string })[]
  lesson_progress: LessonProgress[]
  certificates: Certificate[]
  exam_questions: ExamQuestionItem[]
  candidate_profiles?: CandidateProfile[]
}

export const STUDENT_TEST_USER_ID = 'b5ccdb90-a6c0-4b99-add5-c93fac47ee84'
export const INSTRUCTOR_TEST_USER_ID = 'c7ddfa12-b8d1-4c88-bee6-d04fbd58ff95'
export const ADMIN_TEST_USER_ID = 'a1b2c3d4-0000-4000-8000-000000000001'

export const FLAGSHIP_COURSE_ID = '2aac8ece-e71b-4c7c-99be-9b4fe37879da'
export const FLAGSHIP_COURSE_SLUG = 'curso-preparacion-ingreso-carrera-docente-140h'

export const INITIAL_PLATFORM_STATE: PlatformStateData = {
  users: [],
  deletedCourseIds: [
    'e2b4f9e1-2b4a-4a6c-9c3f-7e8a9b0c1d2e',
    'e2b4f9e1-2b4a-4a6c-9c3f-7e8a9b0c1d2f',
    'c1-pedagogia-critica',
    // Sesiones, materiales y pregunta de demostración retirados
    'les-0-1',
    'les-0-2',
    'les-1-1',
    'les-1-2',
    'les-2-1',
    'les-2-2',
    'les-3-1',
    'les-3-2',
    'les-4-1',
    'les-4-2',
    'les-5-1',
    'les-5-2',
    'les-6-1',
    'les-6-2',
    'les-7-1',
    'les-7-2',
    'les-8-1',
    'les-8-2',
    'les-9-1',
    'les-9-2',
    'les-10-1',
    'les-10-2',
    'les-11-1',
    'les-11-2',
    'les-12-1',
    'les-12-2',
    'mat-1',
    'mat-2',
    'mat-3',
    'mat-4',
    'q-demo-1',
  ],
  deletedUserIds: [],
  courses: [
    {
      id: FLAGSHIP_COURSE_ID,
      title: 'CURSO DE PREPARACIÓN INGRESO A LA CARRERA DOCENTE - 140 horas',
      slug: FLAGSHIP_COURSE_SLUG,
      description:
        'LEGADO DOCENTE «Aprende, comparte, deja huella» — Programa oficial de formación integral de 140 horas para superar el Concurso de Méritos Docente en Colombia. Estructurado rigurosamente en tres núcleos formativos: 1. Aptitudes y Competencias Básicas, 2. Conocimientos Pedagógicos y 3. Conocimientos Disciplinares.',
      short_description:
        '140 horas de formación oficial: Aptitudes básicas, conocimientos pedagógicos, simulacros y componentes disciplinares.',
      thumbnail_url:
        'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80',
      price: 0,
      published: true,
      featured: true,
      level: 'Avanzado',
      category: 'Concurso Docente CNSC',
      instructor_id: INSTRUCTOR_TEST_USER_ID,
      instructor_name: 'Equipo Pedagógico Legado Docente',
      instructor_role: 'Especialistas en Méritos Docentes CNSC y Decreto Ley 1278',
      duration_hours: 140,
      created_at: '2026-11-09T00:00:00.000Z',
      updated_at: '2026-11-09T00:00:00.000Z',
    },
  ],
  modules: [
    // 1. APTITUDES Y COMPETENCIAS BÁSICAS
    {
      id: 'mod-0-induccion',
      course_id: FLAGSHIP_COURSE_ID,
      title: 'Módulo 0: Inducción, generalidades del concurso docente (4 horas)',
      description:
        'Aptitudes y Competencias Básicas — Estructura general de las convocatorias CNSC, etapas clasificatorias y eliminatorias, plataforma SIMO y acuerdos oficiales.',
      order_index: 0,
      created_at: '2026-11-09T00:00:00.000Z',
    },
    {
      id: 'mod-1-marco-normativo',
      course_id: FLAGSHIP_COURSE_ID,
      title: 'Módulo 1: La educación en Colombia: marco normativo y política educativa (8 horas)',
      description:
        'Aptitudes y Competencias Básicas — Ley 115 de 1994, Decreto Ley 1278 de 2002, fines del sistema educativo y estatuto de profesionalización docente.',
      order_index: 1,
      created_at: '2026-11-09T00:00:00.000Z',
    },

    // 2. CONOCIMIENTOS PEDAGÓGICOS
    {
      id: 'mod-2-institucion-gestion',
      course_id: FLAGSHIP_COURSE_ID,
      title: 'Módulo 2: Institución educativa y gestión escolar (8 horas)',
      description:
        'Conocimientos Pedagógicos — El PEI, áreas de gestión escolar (directiva, académica, comunitaria y administrativa) y gobierno escolar.',
      order_index: 2,
      created_at: '2026-11-09T00:00:00.000Z',
    },
    {
      id: 'mod-3-desarrollo-aprendizaje',
      course_id: FLAGSHIP_COURSE_ID,
      title: 'Módulo 3: Desarrollo y aprendizaje (10 horas)',
      description:
        'Conocimientos Pedagógicos — Psicología del desarrollo infantil y juvenil, teorías de Piaget, Vygotsky, Bruner, Ausubel y aprendizaje significativo.',
      order_index: 3,
      created_at: '2026-11-09T00:00:00.000Z',
    },
    {
      id: 'mod-4-pedagogia-didactica',
      course_id: FLAGSHIP_COURSE_ID,
      title: 'Módulo 4: Pedagogía y didáctica (10 horas)',
      description:
        'Conocimientos Pedagógicos — Modelos pedagógicos tradicionales, activos, constructivistas y críticos. Transposición didáctica en el aula colombiana.',
      order_index: 4,
      created_at: '2026-11-09T00:00:00.000Z',
    },
    {
      id: 'mod-5-curriculo',
      course_id: FLAGSHIP_COURSE_ID,
      title: 'Módulo 5: Currículo (10 horas)',
      description:
        'Conocimientos Pedagógicos — Lineamientos Curriculares del MEN, Estándares Básicos de Competencias (EBC), Derechos Básicos de Aprendizaje (DBA) y mallas curriculares.',
      order_index: 5,
      created_at: '2026-11-09T00:00:00.000Z',
    },
    {
      id: 'mod-6-evaluacion',
      course_id: FLAGSHIP_COURSE_ID,
      title: 'Módulo 6: Evaluación (10 horas)',
      description:
        'Conocimientos Pedagógicos — Decreto 1290 de 2009, Sistema Institucional de Evaluación de Estudiantes (SIEE), evaluación formativa, diagnóstica y sumativa.',
      order_index: 6,
      created_at: '2026-11-09T00:00:00.000Z',
    },
    {
      id: 'mod-7-inclusion-diversidad',
      course_id: FLAGSHIP_COURSE_ID,
      title: 'Módulo 7: Inclusión y diversidad (10 horas)',
      description:
        'Conocimientos Pedagógicos — Decreto 1421 de 2017, Diseño Universal para el Aprendizaje (DUA), ajustes razonables y Plan Individual de Ajustes Razonables (PIAR).',
      order_index: 7,
      created_at: '2026-11-09T00:00:00.000Z',
    },
    {
      id: 'mod-8-convivencia-ciudadania',
      course_id: FLAGSHIP_COURSE_ID,
      title: 'Módulo 8: Convivencia y ciudadanía (10 horas)',
      description:
        'Conocimientos Pedagógicos — Ley 1620 de 2013 y Decreto 1965, manuales de convivencia, rutas de atención integral para situaciones Tipo I, II y III.',
      order_index: 8,
      created_at: '2026-11-09T00:00:00.000Z',
    },
    {
      id: 'mod-9-lectura-critica',
      course_id: FLAGSHIP_COURSE_ID,
      title: 'Módulo 9: Lectura crítica (10 horas)',
      description:
        'Conocimientos Pedagógicos — Niveles de comprensión literal, inferencial y crítico. Análisis de textos continuos, argumentativos, narrativos y discontinuos.',
      order_index: 9,
      created_at: '2026-11-09T00:00:00.000Z',
    },
    {
      id: 'mod-10-razonamiento-cuantitativo',
      course_id: FLAGSHIP_COURSE_ID,
      title: 'Módulo 10: Razonamiento cuantitativo (10 horas)',
      description:
        'Conocimientos Pedagógicos — Competencias de interpretación y representación, formulación y ejecución, y argumentación matemática aplicada.',
      order_index: 10,
      created_at: '2026-11-09T00:00:00.000Z',
    },
    {
      id: 'mod-11-competencias-blandas-simulacros',
      course_id: FLAGSHIP_COURSE_ID,
      title: 'Módulo 11: Competencias blandas y simulacros (18 horas)',
      description:
        'Conocimientos Pedagógicos — Competencias comportamentales (10 horas) + Batería de Simulacros situacionales oficiales (8 horas).',
      order_index: 11,
      created_at: '2026-11-09T00:00:00.000Z',
    },

    // 3. CONOCIMIENTOS DISCIPLINARES
    {
      id: 'mod-12-conocimientos-disciplinares',
      course_id: FLAGSHIP_COURSE_ID,
      title: 'Módulo 12: CONOCIMIENTOS DISCIPLINARES (22 horas)',
      description:
        'Conocimientos Disciplinares — Fundamentos específicos por área de concurso (Preescolar, Primaria, Matemáticas, Ciencias, Humanidades, Orientación, Directivos).',
      order_index: 12,
      created_at: '2026-11-09T00:00:00.000Z',
    },
  ],
  // Contenido real del curso (Módulos 0 y 1). Las sesiones de demostración se eliminaron el 10/12/2026.
  lessons: [
    {
      "id": "les-m0-p1",
      "module_id": "mod-0-induccion",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "title": "Paso 1 · Simulacro de entrada (diagnóstico)",
      "description": "10 preguntas de selección múltiple (A, B, C) · 25 minutos · 1 intento. Abre el jueves 17 de diciembre de 2026. Es su punto de partida: no suma a la nota. Competencias: M0-C1 marco normativo, actores y modalidades; M0-C2 inscripción, OPEC y requisitos; M0-C3 pruebas y criterios de calificación; M0-C4 resultados, reclamaciones y provisión de vacantes.",
      "duration_seconds": 1500,
      "order_index": 1,
      "published": true,
      "is_preview": true,
      "video_id": null,
      "video_provider": null,
      "created_at": "2026-12-10T07:15:00.000Z"
    },
    {
      "id": "les-m0-v1",
      "module_id": "mod-0-induccion",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "title": "Paso 2 · Video 1: La carrera docente del Decreto Ley 1278",
      "description": "Ingreso, periodo de prueba y escalafón. Con Patricia, Carolina y Alberto. Incluye 2 pausas interactivas: clasificar tres tipos de nombramiento e identificar su grado de ingreso. Competencia M0-C1.",
      "duration_seconds": 444,
      "order_index": 2,
      "published": true,
      "is_preview": false,
      "video_id": "https://eklolnecteffjzbjbjmr.supabase.co/storage/v1/object/sign/course-materials/videos/2aac8ece-e71b-4c7c-99be-9b4fe37879da/les-m0-v1/m0-video-1-logo-oficial.mp4?token=eyJraWQiOiJkYWQ4MjA3Ni1hODk3LTQwNmMtOGQyOC1iYjY4OWU0NWNlZWIiLCJhbGciOiJIUzUxMiJ9.eyJ1cmwiOiJjb3Vyc2UtbWF0ZXJpYWxzL3ZpZGVvcy8yYWFjOGVjZS1lNzFiLTRjN2MtOTliZS05YjRmZTM3ODc5ZGEvbGVzLW0wLXYxL20wLXZpZGVvLTEtbG9nby1vZmljaWFsLm1wNCIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3OTY5MjE5NTUsImV4cCI6MjExMjI4MTk1NX0.yqVoplQPbJ6oRBvfCT_AWSfuEmOCOa8ejf1AC4lMuAC8Y8bI-YLUscW-CjY8XR-tZT28OX_4gSrexyOQWQcvWQ",
      "video_provider": "custom",
      "created_at": "2026-12-10T07:15:00.000Z"
    },
    {
      "id": "les-m0-v2",
      "module_id": "mod-0-induccion",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "title": "Paso 2 · Video 2: El concurso paso a paso y cómo leer una OPEC",
      "description": "Actores del concurso, las siete etapas, lo que ya se sabe del proceso 2026 y los seis datos clave de la OPEC. Incluye 2 pausas interactivas. Competencias M0-C2 y M0-C3.",
      "duration_seconds": 441,
      "order_index": 3,
      "published": true,
      "is_preview": false,
      "video_id": "https://eklolnecteffjzbjbjmr.supabase.co/storage/v1/object/sign/course-materials/videos/2aac8ece-e71b-4c7c-99be-9b4fe37879da/les-m0-v2/m0-video-2-concurso-paso-a-paso.mp4?token=eyJraWQiOiJkYWQ4MjA3Ni1hODk3LTQwNmMtOGQyOC1iYjY4OWU0NWNlZWIiLCJhbGciOiJIUzUxMiJ9.eyJ1cmwiOiJjb3Vyc2UtbWF0ZXJpYWxzL3ZpZGVvcy8yYWFjOGVjZS1lNzFiLTRjN2MtOTliZS05YjRmZTM3ODc5ZGEvbGVzLW0wLXYyL20wLXZpZGVvLTItY29uY3Vyc28tcGFzby1hLXBhc28ubXA0Iiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc5NjkyMzIxMiwiZXhwIjoyMTEyMjgzMjEyfQ.deGGq8qpQwSo74JVaLPlYDXyK-VCVbbtH6LHV1-LkUrBlHtucAvr8BQPEHm_KlDzvyavog4XSG0kysbqndscqA",
      "video_provider": "custom",
      "created_at": "2026-12-10T07:15:00.000Z"
    },
    {
      "id": "les-m0-v3",
      "module_id": "mod-0-induccion",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "title": "Paso 2 · Video 3: Su diagnóstico y su ruta en Legado Docente",
      "description": "Cómo leer el diagnóstico, la ganancia de aprendizaje y un plan de estudio que se pueda cumplir. Incluye 2 pausas interactivas. Competencia M0-C4.",
      "duration_seconds": 303,
      "order_index": 4,
      "published": true,
      "is_preview": false,
      "video_id": "https://eklolnecteffjzbjbjmr.supabase.co/storage/v1/object/sign/course-materials/videos/2aac8ece-e71b-4c7c-99be-9b4fe37879da/les-m0-v3/m0-video-3-diagnostico-y-ruta.mp4?token=eyJraWQiOiJkYWQ4MjA3Ni1hODk3LTQwNmMtOGQyOC1iYjY4OWU0NWNlZWIiLCJhbGciOiJIUzUxMiJ9.eyJ1cmwiOiJjb3Vyc2UtbWF0ZXJpYWxzL3ZpZGVvcy8yYWFjOGVjZS1lNzFiLTRjN2MtOTliZS05YjRmZTM3ODc5ZGEvbGVzLW0wLXYzL20wLXZpZGVvLTMtZGlhZ25vc3RpY28teS1ydXRhLm1wNCIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3OTY5MjM4OTYsImV4cCI6MjExMjI4Mzg5Nn0.icheQg43Kmdweh5IzsDnJ-kWpnoX1NB2BxGJx0M20A9vzagp7RrNx5QKRnatbe-2ERu96_lUiMpt4salPbMxzQ",
      "video_provider": "custom",
      "created_at": "2026-12-10T07:15:00.000Z"
    },
    {
      "id": "les-m0-p3",
      "module_id": "mod-0-induccion",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "title": "Paso 3 · Material de lectura: referentes oficiales",
      "description": "Decreto Ley 1278 de 2002, Resolución MEN 003842 de 2022, comunicado del MEN (julio de 2026), Decreto 2035 de 2005, Constitución art. 125 y sentencias C-208/2007 y C-666/2016. Tiempo: 40 minutos de lecturas obligatorias. Producto: ficha de lectura de la OPEC propia para el taller.",
      "duration_seconds": 2400,
      "order_index": 5,
      "published": true,
      "is_preview": false,
      "video_id": null,
      "video_provider": null,
      "created_at": "2026-12-10T07:15:00.000Z"
    },
    {
      "id": "les-m0-p4",
      "module_id": "mod-0-induccion",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "title": "Paso 4 · Taller sincrónico (sábado 19 de diciembre)",
      "description": "Encuentro en vivo de 2 horas: revisión entre pares de la ficha OPEC, caso «La plaza de la profe Marleny» y construcción del plan de estudio. Si no puede asistir, entregue la actividad compensatoria antes del domingo 20 de diciembre.",
      "duration_seconds": 7200,
      "order_index": 6,
      "published": true,
      "is_preview": false,
      "video_id": null,
      "video_provider": null,
      "created_at": "2026-12-10T07:15:00.000Z"
    },
    {
      "id": "les-m0-p5",
      "module_id": "mod-0-induccion",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "title": "Paso 5 · Simulacro de salida",
      "description": "15 preguntas (10 paralelas a la entrada y 5 de transferencia) · 40 minutos · 1 intento. Ventana: sábado 19 y domingo 20 de diciembre de 2026. Requisito: haber asistido al taller o entregado la actividad compensatoria. Al final verá su ganancia de aprendizaje.",
      "duration_seconds": 2400,
      "order_index": 7,
      "published": true,
      "is_preview": false,
      "video_id": null,
      "video_provider": null,
      "created_at": "2026-12-10T07:15:00.000Z"
    },
    {
      "id": "les-m1-p1",
      "module_id": "mod-1-marco-normativo",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "title": "Paso 1 · Simulacro de entrada (diagnóstico)",
      "description": "10 preguntas de selección múltiple (A, B, C) · 25 minutos · 1 intento. Abre el lunes 4 de enero de 2027. No suma a la nota. Competencias: M1-C1 derecho a la educación; M1-C2 estructura del servicio educativo; M1-C3 competencias territoriales e instituciones; M1-C4 política educativa.",
      "duration_seconds": 1500,
      "order_index": 1,
      "published": true,
      "is_preview": false,
      "video_id": null,
      "video_provider": null,
      "created_at": "2026-12-10T07:15:00.000Z"
    },
    {
      "id": "les-m1-v1",
      "module_id": "mod-1-marco-normativo",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "title": "Paso 2 · Video 1: El derecho a la educación: Constitución, gratuidad y dignidad",
      "description": "Constitución arts. 7, 10, 41, 44, 67 y 68; gratuidad (Decreto 4807 de 2011); Ley 1098 de 2006 y sanciones que respetan la dignidad. Incluye 2 pausas interactivas. Competencia M1-C1.",
      "duration_seconds": 780,
      "order_index": 2,
      "published": false,
      "is_preview": false,
      "video_id": null,
      "video_provider": null,
      "created_at": "2026-12-10T07:15:00.000Z"
    },
    {
      "id": "les-m1-v2",
      "module_id": "mod-1-marco-normativo",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "title": "Paso 2 · Video 2: Cómo se organiza el servicio educativo (Ley 115 de 1994)",
      "description": "Niveles y grados, comunidad educativa, áreas obligatorias, enseñanza obligatoria, etnoeducación, educación rural, PEI y autonomía escolar. Incluye 2 pausas interactivas. Competencia M1-C2.",
      "duration_seconds": 780,
      "order_index": 3,
      "published": false,
      "is_preview": false,
      "video_id": null,
      "video_provider": null,
      "created_at": "2026-12-10T07:15:00.000Z"
    },
    {
      "id": "les-m1-v3",
      "module_id": "mod-1-marco-normativo",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "title": "Paso 2 · Video 3: Quién hace qué: Ley 715, planes decenales y educación rural",
      "description": "Competencias de la Nación y las entidades territoriales, institución y centro educativo, funciones del rector, Plan Nacional Decenal y Plan Especial de Educación Rural. Incluye 2 pausas interactivas. Competencias M1-C3 y M1-C4.",
      "duration_seconds": 780,
      "order_index": 4,
      "published": false,
      "is_preview": false,
      "video_id": null,
      "video_provider": null,
      "created_at": "2026-12-10T07:15:00.000Z"
    },
    {
      "id": "les-m1-p3",
      "module_id": "mod-1-marco-normativo",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "title": "Paso 3 · Material de lectura: referentes oficiales",
      "description": "Constitución, Ley 115 de 1994, Ley 715 de 2001, Ley 1098 de 2006, Decreto 4807 de 2011, Decreto 1122 de 1998, Resolución 21598 de 2021 y planes decenales. Tiempo estimado: 230 minutos entre el 4 y el 17 de enero de 2027. Producto: matriz normativa para el taller.",
      "duration_seconds": 13800,
      "order_index": 5,
      "published": true,
      "is_preview": false,
      "video_id": null,
      "video_provider": null,
      "created_at": "2026-12-10T07:15:00.000Z"
    },
    {
      "id": "les-m1-p4",
      "module_id": "mod-1-marco-normativo",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "title": "Paso 4 · Taller sincrónico (sábado 16 de enero)",
      "description": "Encuentro en vivo de 2 horas: revisión de la matriz normativa y estaciones de casos con el método «actor, norma, decisión». Si no puede asistir, entregue la actividad compensatoria antes del domingo 17 de enero.",
      "duration_seconds": 7200,
      "order_index": 6,
      "published": true,
      "is_preview": false,
      "video_id": null,
      "video_provider": null,
      "created_at": "2026-12-10T07:15:00.000Z"
    },
    {
      "id": "les-m1-p5",
      "module_id": "mod-1-marco-normativo",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "title": "Paso 5 · Simulacro de salida",
      "description": "15 preguntas (10 paralelas a la entrada y 5 de transferencia) · 40 minutos · 1 intento. Ventana: sábado 16 y domingo 17 de enero de 2027. Requisito: haber asistido al taller o entregado la actividad compensatoria.",
      "duration_seconds": 2400,
      "order_index": 7,
      "published": true,
      "is_preview": false,
      "video_id": null,
      "video_provider": null,
      "created_at": "2026-12-10T07:15:00.000Z"
    }
  ],
  materials: [
    {
      "id": "mat-les-m0-p3",
      "lesson_id": "les-m0-p3",
      "title": "M0 · Material de lectura: referentes oficiales (PDF)",
      "file_url": "2aac8ece-e71b-4c7c-99be-9b4fe37879da/les-2-1/1796887016221_m0-3-material-de-lectura.pdf",
      "file_type": "pdf",
      "file_size": 128250,
      "is_free": false,
      "created_at": "2026-12-10T00:00:00.000Z"
    },
    {
      "id": "mat-les-m0-p4",
      "lesson_id": "les-m0-p4",
      "title": "M0 · Taller sincrónico: guía del estudiante (PDF)",
      "file_url": "2aac8ece-e71b-4c7c-99be-9b4fe37879da/les-2-1/1796887054041_m0-4-taller-sincronico.pdf",
      "file_type": "pdf",
      "file_size": 215664,
      "is_free": false,
      "created_at": "2026-12-10T00:00:00.000Z"
    },
    {
      "id": "mat-les-m1-p3",
      "lesson_id": "les-m1-p3",
      "title": "M1 · Material de lectura: referentes oficiales (PDF)",
      "file_url": "2aac8ece-e71b-4c7c-99be-9b4fe37879da/les-2-1/1796887074508_m1-3-material-de-lectura.pdf",
      "file_type": "pdf",
      "file_size": 144155,
      "is_free": false,
      "created_at": "2026-12-10T00:00:00.000Z"
    },
    {
      "id": "mat-les-m1-p4",
      "lesson_id": "les-m1-p4",
      "title": "M1 · Taller sincrónico: guía del estudiante (PDF)",
      "file_url": "2aac8ece-e71b-4c7c-99be-9b4fe37879da/les-2-1/1796887092414_m1-4-taller-sincronico.pdf",
      "file_type": "pdf",
      "file_size": 207699,
      "is_free": false,
      "created_at": "2026-12-10T00:00:00.000Z"
    }
  ],
  enrollments: [],
  lesson_progress: [],
  certificates: [],
  exam_questions: [
    {
      "id": "q-m0-c1-a-01",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de entrada",
      "form": "A",
      "number": 1,
      "code": "M0-C1-A-01",
      "text": "Rosa es docente provisional en Sincelejo (Sucre) y planea inscribirse en el proceso de selección docente 2026. En un grupo de WhatsApp de aspirantes circula un mensaje que asegura que el puntaje mínimo de la prueba escrita bajará a 50 puntos y que las fechas cambiarán. Otros compañeros reenvían audios de un líder sindical y de una academia de preparación con versiones distintas. Rosa no quiere tomar decisiones con información falsa y busca la fuente que rige el proceso. ¿Dónde debe verificar las reglas del concurso?",
      "options": [
        "En el Acuerdo de convocatoria de su entidad territorial y en el Anexo Técnico publicados por la CNSC.",
        "En las circulares que expide la secretaría de educación de Sucre para los docentes provisionales.",
        "En los comunicados de la organización sindical, que participa en la elaboración de las reglas."
      ],
      "correct": 0,
      "correctAnswer": "En el Acuerdo de convocatoria de su entidad territorial y en el Anexo Técnico publicados por la CNSC.",
      "explanation": "A. Correcta. Las reglas del proceso están en el Acuerdo de convocatoria de cada entidad territorial certificada y en el Anexo Técnico común, publicados por la CNSC; los cambios de fechas se anuncian en su página web y en SIMO. B. Incorrecta. Las secretarías reportan las vacantes y nombran, pero no fijan las reglas del concurso. C. Incorrecta. Los sindicatos pueden opinar sobre el proceso, pero sus comunicados no son fuente normativa.",
      "competency": "M0-C1 · Marco normativo, actores y modalidades del proceso",
      "level": "comprender",
      "difficulty": "Básico",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c1-a-02",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de entrada",
      "form": "A",
      "number": 2,
      "code": "M0-C1-A-02",
      "text": "Andrés es licenciado en Ciencias Sociales, vive en Pereira y tiene una discapacidad visual certificada. Escuchó que el concurso 2026 tiene vacantes «con reserva» y que hubo una etapa de inscripción aparte, antes de la inscripción general, pero no sabe qué implica. Un compañero le asegura que la reserva significa que las personas con discapacidad reciben puntos adicionales en la prueba escrita. Antes de decidir, Andrés quiere entender bien la figura. ¿Qué implica para él la modalidad de vacantes con reserva?",
      "options": [
        "Que recibe puntos adicionales en la prueba de aptitudes por acreditar su condición de discapacidad.",
        "Que puede inscribirse sin costo a vacantes reservadas, adjuntando en SIMO su certificado de discapacidad.",
        "Que queda eximido de la prueba escrita y pasa directamente a la valoración de antecedentes."
      ],
      "correct": 1,
      "correctAnswer": "Que puede inscribirse sin costo a vacantes reservadas, adjuntando en SIMO su certificado de discapacidad.",
      "explanation": "A. Incorrecta. La reserva no suma puntos en las pruebas; todos los aspirantes se califican con las mismas reglas. B. Correcta. Las vacantes reservadas se destinan a personas con discapacidad; la inscripción a ellas no tiene costo si se adjunta el certificado. También debe revisar en la OPEC las categorías de discapacidad señaladas para cada vacante. C. Incorrecta. Las personas con discapacidad presentan las mismas pruebas, con los ajustes razonables que requieran.",
      "competency": "M0-C1 · Marco normativo, actores y modalidades del proceso",
      "level": "comprender",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c2-a-03",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de entrada",
      "form": "A",
      "number": 3,
      "code": "M0-C2-A-03",
      "text": "Julio es licenciado en Matemáticas y vive en Montería. Revisando la OPEC en SIMO, encuentra vacantes de su área tanto en la secretaría de educación de Montería como en la del departamento de Córdoba. Para aumentar sus posibilidades, piensa inscribirse a los dos empleos y pagar dos veces los derechos de participación. Un amigo le advierte que eso podría traerle problemas, pero Julio cree que, si paga ambos, no hay inconveniente. ¿Qué establecen las reglas del proceso 2026?",
      "options": [
        "Puede inscribirse a los dos empleos si paga los derechos de participación de cada uno.",
        "Puede inscribirse a varios empleos siempre que todos correspondan a la misma área.",
        "Solo puede inscribirse a un empleo; inscribirse a más de uno es causal de exclusión."
      ],
      "correct": 2,
      "correctAnswer": "Solo puede inscribirse a un empleo; inscribirse a más de uno es causal de exclusión.",
      "explanation": "A. Incorrecta. Pagar varias veces no habilita más de una inscripción. B. Incorrecta. La regla no depende del área: es un solo empleo en todo el proceso. C. Correcta. El Anexo Técnico permite inscribirse a un solo empleo (un número OPEC) en todo el proceso; hacerlo a más de uno es causal de exclusión. Las pruebas de todos los empleos se aplican el mismo día.",
      "competency": "M0-C2 · Inscripción, OPEC y requisitos",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c2-a-04",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de entrada",
      "form": "A",
      "number": 4,
      "code": "M0-C2-A-04",
      "text": "María Fernanda, licenciada en Lengua Castellana de Pasto (Nariño), se inscribe en el concurso y carga sus documentos en SIMO. Está terminando una especialización y recibe el acta de grado tres semanas después del último día de inscripciones. Una compañera le dice que no se preocupe: quienes superan la prueba escrita tienen una etapa de cargue y actualización de documentos, y allí podrá añadir el nuevo título para la valoración de antecedentes. ¿Se le tendrá en cuenta la especialización?",
      "options": [
        "Sí, porque la etapa de actualización de documentos permite incorporar títulos nuevos.",
        "No, porque solo valen los títulos obtenidos hasta el último día de inscripciones.",
        "Sí, si envía el acta por correo certificado a la CNSC antes de la entrevista."
      ],
      "correct": 1,
      "correctAnswer": "No, porque solo valen los títulos obtenidos hasta el último día de inscripciones.",
      "explanation": "A. Incorrecta. La etapa de actualización no sirve para acreditar títulos o experiencia obtenidos después del cierre de inscripciones. B. Correcta. Según el Anexo Técnico, los títulos y la experiencia deben haberse obtenido hasta el último día de inscripciones. C. Incorrecta. Los documentos solo se reciben por SIMO; lo que llega por otro medio no se analiza.",
      "competency": "M0-C2 · Inscripción, OPEC y requisitos",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c2-a-05",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de entrada",
      "form": "A",
      "number": 5,
      "code": "M0-C2-A-05",
      "text": "Camilo es psicólogo, trabajó dos años como profesor de biología en un colegio privado de Villavicencio (Meta) y quiere presentarse como docente de aula de Ciencias Naturales y Educación Ambiental. También le interesa el cargo de docente orientador, pero cree que tendrá más oportunidades en Ciencias Naturales por su experiencia en aula. Antes de pagar los derechos de participación, quiere saber qué debe comprobar primero para no quedar inadmitido. ¿Qué debe verificar Camilo antes de inscribirse?",
      "options": [
        "Que su experiencia en aula supere la mínima exigida para docentes de Ciencias Naturales.",
        "Que haya cursado materias de biología suficientes, aunque su título no sea del área.",
        "Que la denominación de su título figure en el perfil del empleo según el Manual de funciones."
      ],
      "correct": 2,
      "correctAnswer": "Que la denominación de su título figure en el perfil del empleo según el Manual de funciones.",
      "explanation": "A. Incorrecta. La experiencia es requisito mínimo de los empleos de directivo docente, no del docente de aula. B. Incorrecta. El criterio es la denominación del título habilitante, no las asignaturas cursadas. C. Correcta. La denominación del título debe estar en la lista del perfil del empleo, según el Manual de funciones adoptado por la Resolución MEN 3842 de 2022, que la OPEC concreta para cada empleo.",
      "competency": "M0-C2 · Inscripción, OPEC y requisitos",
      "level": "analizar",
      "difficulty": "Avanzado",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c3-a-06",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de entrada",
      "form": "A",
      "number": 6,
      "code": "M0-C3-A-06",
      "text": "En la jornada pedagógica de una institución oficial del oriente de Cali, varios docentes provisionales conversan sobre la prueba escrita del concurso 2026. Uno sostiene que la prueba «solo mide cuánto sabe uno de su materia» y que por eso no vale la pena preparar otros temas. Otra docente recuerda que el Anexo Técnico describe varios componentes en la Prueba de Aptitudes y Competencias Básicas, y propone revisarlo antes de organizar el grupo de estudio. ¿Qué componentes evalúa esa prueba para los empleos docentes?",
      "options": [
        "Solo conocimientos disciplinares del área del empleo, con preguntas de selección múltiple.",
        "Lectura crítica, razonamiento cuantitativo, competencias blandas, y saberes disciplinares y pedagógicos.",
        "Conocimientos pedagógicos generales y una prueba de inglés común a todos los empleos."
      ],
      "correct": 1,
      "correctAnswer": "Lectura crítica, razonamiento cuantitativo, competencias blandas, y saberes disciplinares y pedagógicos.",
      "explanation": "A. Incorrecta. Lo disciplinar es solo uno de los componentes de la prueba. B. Correcta. Según el Anexo Técnico, la prueba incluye lectura crítica, razonamiento cuantitativo, competencias blandas, y conocimientos disciplinares y competencias pedagógicas; este último componente se ajusta al área del empleo. C. Incorrecta. El inglés no es un componente común de la prueba; el nivel B2 es requisito solo para los empleos que lo exigen.",
      "competency": "M0-C3 · Pruebas y criterios de calificación",
      "level": "comprender",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c3-a-07",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de entrada",
      "form": "A",
      "number": 7,
      "code": "M0-C3-A-07",
      "text": "Diana, licenciada en Educación Infantil de Quibdó (Chocó), presentó la prueba escrita para docente de aula de preescolar. Al publicarse los resultados, obtiene 58,40 puntos en la Prueba de Aptitudes y Competencias Básicas y 92,00 en la prueba psicotécnica. Hace cuentas y concluye que, como el promedio de ambas supera los 60 puntos, seguirá a la valoración de antecedentes, donde su maestría le dará ventaja. Antes de celebrar, revisa las reglas del Acuerdo. ¿Qué ocurre con Diana en el proceso?",
      "options": [
        "Continúa, porque el promedio de la prueba de aptitudes y la psicotécnica supera los 60 puntos.",
        "No continúa, porque no alcanzó el mínimo de 60 puntos en la prueba eliminatoria.",
        "Continúa a la entrevista, donde puede compensar los puntos que le faltaron en la prueba escrita."
      ],
      "correct": 1,
      "correctAnswer": "No continúa, porque no alcanzó el mínimo de 60 puntos en la prueba eliminatoria.",
      "explanation": "A. Incorrecta. Las pruebas no se promedian para superar el mínimo: la psicotécnica es clasificatoria y no compensa. B. Correcta. La Prueba de Aptitudes y Competencias Básicas es eliminatoria; quien no obtiene al menos 60,00 puntos (docentes) no continúa en el proceso. C. Incorrecta. La entrevista solo la presentan quienes superan la prueba eliminatoria.",
      "competency": "M0-C3 · Pruebas y criterios de calificación",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c3-a-08",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de entrada",
      "form": "A",
      "number": 8,
      "code": "M0-C3-A-08",
      "text": "Cuatro aspirantes de Villavicencio (Meta) organizan su preparación para el concurso 2026. Una propone dedicar el tiempo a conseguir certificados de cursos, porque cree que los antecedentes valen tanto como la prueba escrita. Otro opina que la entrevista pesa lo mismo que las demás etapas. Para decidir con datos, revisan cómo ponderan los Acuerdos las distintas etapas en el puntaje final de los empleos docentes. ¿Cuál es la ponderación establecida?",
      "options": [
        "Aptitudes 55 %, psicotécnica 5 %, antecedentes 30 % y entrevista 10 %.",
        "Aptitudes 65 %, psicotécnica 10 %, antecedentes 25 % y sin entrevista.",
        "Aptitudes 40 %, psicotécnica 20 %, antecedentes 20 % y entrevista 20 %."
      ],
      "correct": 0,
      "correctAnswer": "Aptitudes 55 %, psicotécnica 5 %, antecedentes 30 % y entrevista 10 %.",
      "explanation": "A. Correcta. Para los empleos docentes, los Acuerdos fijan 55 % para la Prueba de Aptitudes y Competencias Básicas, 5 % para la psicotécnica, 30 % para la valoración de antecedentes y 10 % para la entrevista. La prueba escrita sigue siendo decisiva: además de pesar más, es eliminatoria. B. Incorrecta. Esta distribución se parece a la de procesos anteriores y no corresponde al proceso 2026, que incluye entrevista. C. Incorrecta. La ponderación no es equilibrada entre las etapas.",
      "competency": "M0-C3 · Pruebas y criterios de calificación",
      "level": "analizar",
      "difficulty": "Avanzado",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c4-a-09",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de entrada",
      "form": "A",
      "number": 9,
      "code": "M0-C4-A-09",
      "text": "Yesenia, docente de Tierralta (Córdoba), revisa en SIMO el resultado de su prueba escrita y considera que su puntaje no corresponde con su desempeño, porque recuerda con seguridad varias respuestas. Una colega le aconseja radicar un derecho de petición en la secretaría de educación cuando tenga tiempo; otro le dice que escriba al operador y adjunte certificados para mejorar su puntaje. Yesenia quiere usar el mecanismo correcto sin perder la oportunidad. ¿Cómo debe presentar su reclamación?",
      "options": [
        "Por SIMO, dentro de los cinco días hábiles siguientes a la publicación de los resultados.",
        "Mediante derecho de petición ante la secretaría, en cualquier momento antes de la lista de elegibles.",
        "Por correo electrónico al operador, adjuntando certificados que mejoren su puntaje."
      ],
      "correct": 0,
      "correctAnswer": "Por SIMO, dentro de los cinco días hábiles siguientes a la publicación de los resultados.",
      "explanation": "A. Correcta. Las reclamaciones contra los resultados de las pruebas se presentan únicamente por SIMO, dentro de los cinco días hábiles siguientes a la publicación. También puede solicitar acceso a su prueba en los términos que fije la CNSC. B. Incorrecta. La secretaría no resuelve reclamaciones sobre las pruebas y el plazo no es abierto. C. Incorrecta. Las reclamaciones no se reciben por correo y no sirven para aportar documentos nuevos.",
      "competency": "M0-C4 · Resultados, reclamaciones y provisión de vacantes",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c4-a-10",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de entrada",
      "form": "A",
      "number": 10,
      "code": "M0-C4-A-10",
      "text": "Hernán, normalista superior de Popayán (Cauca), revisa la OPEC y se inscribe a un empleo de docente de aula de básica primaria de la secretaría de educación del Cauca. Le preocupa que lo envíen a un municipio lejano y escribe a la CNSC para pedir que, desde ya, lo asignen a la escuela de su vereda, donde ha trabajado como provisional. Un compañero le explica que el colegio no se elige en la inscripción. ¿En qué momento y con qué criterio se escoge el establecimiento educativo?",
      "options": [
        "En la inscripción en SIMO, cuando el aspirante marca el colegio de su preferencia.",
        "Al final del proceso, cuando la secretaría asigna según la cercanía a la residencia.",
        "En la audiencia pública de escogencia, en estricto orden de puntaje de la lista de elegibles."
      ],
      "correct": 2,
      "correctAnswer": "En la audiencia pública de escogencia, en estricto orden de puntaje de la lista de elegibles.",
      "explanation": "A. Incorrecta. En SIMO se elige un empleo de una entidad territorial, no un establecimiento. B. Incorrecta. La residencia no es criterio de asignación. C. Correcta. Con la lista de elegibles en firme, cada elegible escoge su vacante en audiencia pública, en estricto orden de mérito.",
      "competency": "M0-C4 · Resultados, reclamaciones y provisión de vacantes",
      "level": "comprender",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c1-b-01",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 1,
      "code": "M0-C1-B-01",
      "text": "Pedro, licenciado en Educación Física de El Banco (Magdalena), ya se inscribió en el concurso 2026. Una semana antes de la fecha que tenía prevista para las pruebas, recibe en un grupo de aspirantes una captura de pantalla que anuncia un aplazamiento de la prueba escrita. Algunos compañeros dicen que la noticia la publicó la secretaría de educación departamental; otros, que salió de una academia de preparación. Pedro no quiere faltar a la prueba ni viajar en vano. ¿Dónde debe confirmar si la fecha cambió?",
      "options": [
        "En la página de la academia de preparación, que sigue de cerca el cronograma del concurso.",
        "En los avisos de la CNSC en su página web y en su cuenta de SIMO.",
        "En el comunicado de la secretaría de educación departamental del Magdalena."
      ],
      "correct": 1,
      "correctAnswer": "En los avisos de la CNSC en su página web y en su cuenta de SIMO.",
      "explanation": "A. Incorrecta. Las academias pueden informar, pero no son fuente oficial del proceso. B. Correcta. La CNSC administra el proceso y anuncia por su página web y por SIMO cualquier cambio de fechas, horas y lugares de las pruebas, con antelación. C. Incorrecta. Las secretarías reportan vacantes y hacen nombramientos, pero no fijan el cronograma de las pruebas.",
      "competency": "M0-C1 · Marco normativo, actores y modalidades del proceso",
      "level": "comprender",
      "difficulty": "Básico",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c1-b-02",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 2,
      "code": "M0-C1-B-02",
      "text": "Liliana es licenciada en Biología de Bucaramanga (Santander) y no tiene ninguna discapacidad. Al revisar la OPEC, nota que algunas vacantes aparecen «con reserva» y que su inscripción no tiene costo. Un conocido le sugiere inscribirse en una de ellas, porque así se ahorra los derechos de participación y, según él, tendrá menos competencia. Liliana duda de que eso esté permitido y revisa las reglas de la convocatoria antes de decidir. ¿Qué debe saber Liliana?",
      "options": [
        "Puede inscribirse sin costo en esas vacantes, porque están abiertas a todos los aspirantes.",
        "Puede inscribirse en ellas si paga los derechos de participación ordinarios.",
        "No puede: son para personas con discapacidad, y hacerlo sin certificado es causal de exclusión."
      ],
      "correct": 2,
      "correctAnswer": "No puede: son para personas con discapacidad, y hacerlo sin certificado es causal de exclusión.",
      "explanation": "A. Incorrecta. Las vacantes reservadas no están abiertas a todos los aspirantes. B. Incorrecta. Pagar no habilita a inscribirse en una vacante reservada. C. Correcta. La modalidad con reserva está destinada a personas con discapacidad que adjuntan el certificado; inscribirse en ella sin él es causal de exclusión.",
      "competency": "M0-C1 · Marco normativo, actores y modalidades del proceso",
      "level": "comprender",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c2-b-03",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 3,
      "code": "M0-C2-B-03",
      "text": "Marcela, licenciada en Ciencias Económicas de Sincelejo (Sucre), pagó los derechos de participación y seleccionó en SIMO un empleo de la secretaría de educación de Sucre. Antes de formalizar la inscripción, revisa de nuevo la OPEC y encuentra un empleo de su área en la secretaría de Sincelejo, que le conviene más por cercanía. Una amiga le dice que ya no puede cambiar porque pagó; otra, que puede formalizar los dos empleos con el mismo pago. ¿Qué puede hacer Marcela?",
      "options": [
        "Cambiar de empleo antes de formalizar, dentro del mismo proceso, y quedar inscrita solo en uno.",
        "Formalizar los dos empleos, porque ya pagó los derechos de participación del proceso.",
        "Pagar unos nuevos derechos y formalizar ambos empleos con distintos pagos."
      ],
      "correct": 0,
      "correctAnswer": "Cambiar de empleo antes de formalizar, dentro del mismo proceso, y quedar inscrita solo en uno.",
      "explanation": "A. Correcta. Según el Anexo Técnico, antes de formalizar se puede cambiar de empleo dentro del mismo proceso y costo; en todo caso, solo puede quedar inscrita en un empleo. B. Incorrecta. Inscribirse a más de un empleo es causal de exclusión. C. Incorrecta. Un nuevo pago no habilita una segunda inscripción.",
      "competency": "M0-C2 · Inscripción, OPEC y requisitos",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c2-b-04",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 4,
      "code": "M0-C2-B-04",
      "text": "Jorge, licenciado en Filosofía de Tunja (Boyacá), trabaja en un colegio privado y carga en SIMO un certificado laboral. Meses después supera la prueba escrita y, en la etapa de cargue y actualización de documentos, sube un certificado nuevo que incluye los meses que siguió trabajando después del cierre de inscripciones. Espera que ese tiempo adicional le sume puntos en la valoración de antecedentes. ¿Qué experiencia se le tendrá en cuenta?",
      "options": [
        "Solo la experiencia adquirida hasta el último día de inscripciones.",
        "Toda la experiencia certificada hasta el día en que cargó el nuevo documento.",
        "Toda la experiencia certificada hasta la fecha de la valoración de antecedentes."
      ],
      "correct": 0,
      "correctAnswer": "Solo la experiencia adquirida hasta el último día de inscripciones.",
      "explanation": "A. Correcta. Según el Anexo Técnico, los títulos y la experiencia valen si se obtuvieron hasta el último día de inscripciones; la etapa de actualización no sirve para acreditar lo causado después. B. Incorrecta. La fecha de cargue del documento no amplía el corte. C. Incorrecta. La fecha de la valoración no es el corte de la experiencia.",
      "competency": "M0-C2 · Inscripción, OPEC y requisitos",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c2-b-05",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 5,
      "code": "M0-C2-B-05",
      "text": "Katherine es normalista superior, egresada de la Escuela Normal de Riohacha (La Guajira), y lleva tres años enseñando en primaria. Le gustan las matemáticas y ha preparado a estudiantes para olimpiadas, así que piensa inscribirse como docente de Matemáticas para secundaria y media. Una amiga le asegura que el título de normalista habilita para cualquier nivel si la persona demuestra dominio del área. Antes de pagar la inscripción, Katherine quiere estar segura de que no será inadmitida. ¿Qué debe hacer?",
      "options": [
        "Inscribirse, porque su experiencia en olimpiadas demuestra idoneidad para secundaria.",
        "Verificar que la denominación de su título figure en el perfil del empleo según el Manual de funciones.",
        "Inscribirse y acreditar después un curso de profundización en Matemáticas."
      ],
      "correct": 1,
      "correctAnswer": "Verificar que la denominación de su título figure en el perfil del empleo según el Manual de funciones.",
      "explanation": "A. Incorrecta. La experiencia no reemplaza el título habilitante. B. Correcta. La denominación del título debe estar en la lista del perfil del empleo, según el Manual de funciones adoptado por la Resolución MEN 3842 de 2022, que la OPEC concreta. C. Incorrecta. Los requisitos se cumplen al cierre de inscripciones; un curso posterior no habilita.",
      "competency": "M0-C2 · Inscripción, OPEC y requisitos",
      "level": "analizar",
      "difficulty": "Avanzado",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c3-b-06",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 6,
      "code": "M0-C3-B-06",
      "text": "Un grupo de estudio de Barranquilla reúne a una licenciada en Lengua Castellana, un licenciado en Matemáticas y una licenciada en Educación Infantil. Quieren preparar juntos la Prueba de Aptitudes y Competencias Básicas, pero discuten si les conviene estudiar los mismos contenidos o separarse. Uno afirma que toda la prueba es idéntica para todos los empleos; otra, que cambia por completo según el área. Deciden revisar el Anexo Técnico antes de organizarse. ¿Qué establece el Anexo sobre los componentes de la prueba?",
      "options": [
        "Todos los componentes son idénticos para todos los empleos, sin importar el área.",
        "Solo la lectura crítica cambia según el área; los demás componentes son comunes.",
        "Lectura crítica, razonamiento cuantitativo y competencias blandas son comunes; lo disciplinar y pedagógico varía."
      ],
      "correct": 2,
      "correctAnswer": "Lectura crítica, razonamiento cuantitativo y competencias blandas son comunes; lo disciplinar y pedagógico varía.",
      "explanation": "A. Incorrecta. El componente de conocimientos disciplinares y competencias pedagógicas se ajusta al área del empleo. B. Incorrecta. La lectura crítica es común a todos los empleos. C. Correcta. Según el Anexo Técnico, los tres primeros componentes son comunes y el de conocimientos disciplinares y competencias pedagógicas corresponde al área del empleo. El grupo puede estudiar junto lo común y separarse para lo disciplinar.",
      "competency": "M0-C3 · Pruebas y criterios de calificación",
      "level": "comprender",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c3-b-07",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 7,
      "code": "M0-C3-B-07",
      "text": "Óscar, licenciado en Ciencias Sociales de Leticia (Amazonas), revisa sus resultados en SIMO: obtuvo 71,20 puntos en la Prueba de Aptitudes y Competencias Básicas y 41,00 en la prueba psicotécnica. Se alarma, porque cree que la psicotécnica también exige un mínimo de 60 puntos y que quedará por fuera del concurso. Un compañero le dice que no se preocupe, pero no sabe explicarle por qué. Óscar revisa el Acuerdo para entender su situación. ¿Qué ocurre con Óscar?",
      "options": [
        "Continúa, porque la psicotécnica es clasificatoria y no tiene puntaje mínimo.",
        "No continúa, porque no alcanzó 60 puntos en la prueba psicotécnica.",
        "Continúa solo si en la entrevista recupera los puntos que le faltaron en la psicotécnica."
      ],
      "correct": 0,
      "correctAnswer": "Continúa, porque la psicotécnica es clasificatoria y no tiene puntaje mínimo.",
      "explanation": "A. Correcta. La única prueba eliminatoria es la de Aptitudes y Competencias Básicas, que Óscar superó. La psicotécnica es clasificatoria: no tiene mínimo y aporta el 5 % del puntaje final. B. Incorrecta. La psicotécnica no excluye del proceso. C. Incorrecta. No hay que recuperar puntos de la psicotécnica para continuar.",
      "competency": "M0-C3 · Pruebas y criterios de calificación",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c3-b-08",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 8,
      "code": "M0-C3-B-08",
      "text": "Natalia, licenciada en Lenguas Modernas de Ibagué (Tolima), ya domina los contenidos de la prueba escrita y quiere decidir en qué invertir el resto de su preparación. Duda entre organizar sus certificados para la valoración de antecedentes y entrenarse para la entrevista, porque una colega le aseguró que la entrevista pesa el doble que los antecedentes. Para decidir con datos, revisa cómo ponderan los Acuerdos cada etapa en el puntaje final de los empleos docentes. Después de la prueba escrita, ¿qué etapa tiene mayor peso?",
      "options": [
        "La entrevista, con el 20 % del puntaje final.",
        "La valoración de antecedentes, con el 30 % del puntaje final.",
        "La prueba psicotécnica, con el 15 % del puntaje final."
      ],
      "correct": 1,
      "correctAnswer": "La valoración de antecedentes, con el 30 % del puntaje final.",
      "explanation": "A. Incorrecta. La entrevista pesa el 10 %. B. Correcta. Para los empleos docentes, los Acuerdos asignan 55 % a la prueba de aptitudes, 30 % a la valoración de antecedentes, 10 % a la entrevista y 5 % a la psicotécnica. C. Incorrecta. La psicotécnica pesa el 5 %.",
      "competency": "M0-C3 · Pruebas y criterios de calificación",
      "level": "analizar",
      "difficulty": "Avanzado",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c4-b-09",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 9,
      "code": "M0-C4-B-09",
      "text": "Luis, docente de Buenaventura (Valle del Cauca), revisa en SIMO el resultado de su valoración de antecedentes y descubre que no le sumaron una especialización. Al revisar su perfil, se da cuenta de que olvidó cargar el diploma durante la inscripción, aunque lo obtuvo dos años antes. Piensa presentar una reclamación y adjuntar el diploma para que lo tengan en cuenta. Un compañero le advierte que la reclamación tiene límites. ¿Qué debe saber Luis?",
      "options": [
        "Puede adjuntar el diploma en la reclamación, porque lo obtuvo antes del cierre de inscripciones.",
        "Puede enviarlo a la secretaría de educación para que lo remita a la CNSC antes de la lista.",
        "La reclamación, por SIMO y dentro del plazo, no sirve para aportar documentos nuevos."
      ],
      "correct": 2,
      "correctAnswer": "La reclamación, por SIMO y dentro del plazo, no sirve para aportar documentos nuevos.",
      "explanation": "A. Incorrecta. Aunque el título sea anterior al cierre, la reclamación no es la oportunidad para cargar documentos. B. Incorrecta. Los documentos solo se reciben por SIMO y en los plazos fijados; lo que llega por otro medio no se analiza. C. Correcta. Las reclamaciones se presentan por SIMO, dentro de los cinco días hábiles siguientes a la publicación, y se refieren a la valoración hecha con los documentos cargados; no sirven para aportar documentos nuevos.",
      "competency": "M0-C4 · Resultados, reclamaciones y provisión de vacantes",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c4-b-10",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 10,
      "code": "M0-C4-B-10",
      "text": "En la lista de elegibles para docente de aula de primaria de una entidad territorial del Cauca están María, con 78,35 puntos, y Esteban, con 74,10. Ambos quieren la misma vacante, en una escuela cercana a Popayán. Esteban argumenta que debe quedarse con ella porque fue el primero en inscribirse en SIMO y porque lleva más años como provisional en la región. María vive más lejos, pero también la prefiere. En la audiencia pública de escogencia, ¿quién escoge primero?",
      "options": [
        "María, porque la escogencia se hace en estricto orden de puntaje de la lista.",
        "Esteban, porque se inscribió primero en SIMO y tiene prelación por orden de llegada.",
        "Esteban, porque su experiencia como provisional en la región le da prioridad."
      ],
      "correct": 0,
      "correctAnswer": "María, porque la escogencia se hace en estricto orden de puntaje de la lista.",
      "explanation": "A. Correcta. En la audiencia pública, los elegibles escogen vacante en estricto orden de mérito, según el puntaje de la lista. B. Incorrecta. La fecha de inscripción no da prelación. C. Incorrecta. La experiencia ya se valoró en antecedentes; no da prioridad adicional en la escogencia.",
      "competency": "M0-C4 · Resultados, reclamaciones y provisión de vacantes",
      "level": "comprender",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c3-t-01",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 11,
      "code": "M0-C3-T-01",
      "text": "Gustavo es licenciado en Ciencias Naturales de Neiva (Huila), tiene maestría en Educación y diez años de experiencia como docente en colegios privados. Confía en que sus antecedentes le darán un puntaje alto y por eso decide no prepararse para la prueba escrita: piensa dedicar los próximos meses a organizar certificados y a ensayar la entrevista. Su hermana, que participó en un concurso anterior, le advierte que esa estrategia es riesgosa. Teniendo en cuenta las reglas del proceso 2026, ¿qué debería priorizar Gustavo?",
      "options": [
        "Organizar sus certificados, porque los antecedentes valen el 30 % del puntaje final.",
        "Prepararse para la prueba escrita, porque sin 60 puntos en ella no llegará a antecedentes.",
        "Entrenarse para la entrevista, porque allí puede compensar un resultado escrito bajo."
      ],
      "correct": 1,
      "correctAnswer": "Prepararse para la prueba escrita, porque sin 60 puntos en ella no llegará a antecedentes.",
      "explanation": "A. Incorrecta. Los antecedentes solo se valoran a quienes superan la prueba eliminatoria. B. Correcta. La Prueba de Aptitudes y Competencias Básicas es eliminatoria (mínimo 60,00 para docentes) y además pesa el 55 %; sin superarla, la maestría y la experiencia no se valoran. C. Incorrecta. La entrevista no compensa la prueba eliminatoria: solo llega a ella quien la supera.",
      "competency": "M0-C3 · Pruebas y criterios de calificación",
      "level": "evaluar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c2-t-02",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 12,
      "code": "M0-C2-T-02",
      "text": "Ana Lucía es licenciada en Etnoeducación, no pertenece a ningún pueblo indígena y lleva dos años trabajando con una fundación en la Alta Guajira. Quiere trabajar en un centro etnoeducativo de un resguardo wayuu de Uribia, que atiende exclusivamente a niñas y niños wayuu, y busca esa plaza en la OPEC del concurso 2026 para inscribirse como en cualquier otro empleo. Un líder comunitario le comenta que esas plazas «no se manejan igual». ¿Qué debe hacer Ana Lucía primero?",
      "options": [
        "Inscribirse al empleo de la secretaría de La Guajira y pedir esa sede en la audiencia de escogencia.",
        "Inscribirse a una vacante urbana de Uribia y pedir el traslado al resguardo después de posesionarse.",
        "Verificar si la vacante se provee por el concurso general o por el régimen especial de territorios indígenas."
      ],
      "correct": 2,
      "correctAnswer": "Verificar si la vacante se provee por el concurso general o por el régimen especial de territorios indígenas.",
      "explanation": "A. Incorrecta. Supone que esa sede está en la oferta del concurso general sin haberlo verificado. B. Incorrecta. Usa el traslado como atajo y desconoce la participación de las autoridades indígenas en la vinculación de sus docentes. C. Correcta. La Corte Constitucional, en la Sentencia C-208 de 2007, excluyó del Decreto Ley 1278 de 2002 la vinculación de docentes en establecimientos ubicados en territorios indígenas que atienden población indígena; la Sentencia C-666 de 2016 aplicó ese precedente a las comunidades negras, afrocolombianas, raizales y palenqueras.",
      "competency": "M0-C2 · Inscripción, OPEC y requisitos",
      "level": "analizar",
      "difficulty": "Avanzado",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c3-t-03",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 13,
      "code": "M0-C3-T-03",
      "text": "Claudia, aspirante a docente de aula en Sucre, recibe sus resultados de todas las etapas: 70,00 en la Prueba de Aptitudes y Competencias Básicas, 80,00 en la prueba psicotécnica, 50,00 en la valoración de antecedentes y 90,00 en la entrevista. Una compañera le dice que su puntaje final es el promedio simple de las cuatro pruebas; otra, que es el de la prueba escrita. Claudia decide calcularlo ella misma con la ponderación de los Acuerdos para docentes (55 %, 5 %, 30 % y 10 %). ¿Cuál es su puntaje final?",
      "options": [
        "66,50",
        "70,00",
        "72,50"
      ],
      "correct": 0,
      "correctAnswer": "66,50",
      "explanation": "A. Correcta. (70 × 0,55) + (80 × 0,05) + (50 × 0,30) + (90 × 0,10) = 38,50 + 4,00 + 15,00 + 9,00 = 66,50. B. Incorrecta. Es solo el puntaje de la prueba escrita, sin ponderar las demás etapas. C. Incorrecta. Es el promedio simple de las cuatro pruebas, que ignora la ponderación.",
      "competency": "M0-C3 · Pruebas y criterios de calificación",
      "level": "aplicar",
      "difficulty": "Avanzado",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c2-t-04",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 14,
      "code": "M0-C2-T-04",
      "text": "Jair es licenciado en Básica Primaria y vive en una vereda de Itsmina (Chocó), donde solo tiene señal de internet algunas horas al día. Va a inscribirse en el concurso y debe cargar en SIMO su cédula, su título y sus certificados de experiencia. Sus diplomas están en papel y no tiene escáner; piensa tomarles fotos con el celular y subirlas el último día, cuando viaje al casco urbano. Un colega le advierte que podría tener problemas. ¿Qué estrategia es más adecuada?",
      "options": [
        "Pedir a la secretaría de educación que reciba los documentos en físico y los cargue por él.",
        "Digitalizarlos con anticipación en PDF legible y del tamaño permitido, y cargarlos antes del cierre.",
        "Cargar las fotos del celular el último día, porque la plataforma tiene menos congestión."
      ],
      "correct": 1,
      "correctAnswer": "Digitalizarlos con anticipación en PDF legible y del tamaño permitido, y cargarlos antes del cierre.",
      "explanation": "A. Incorrecta. Los documentos solo se reciben por SIMO y los carga el propio aspirante. B. Correcta. El Anexo Técnico exige documentos en PDF legibles, sin contraseña y de máximo 2 MB; lo que no se cargue por SIMO dentro del plazo no se analiza. C. Incorrecta. Las fotos pueden quedar ilegibles o exceder el tamaño, y dejar el cargue para el último día aumenta el riesgo con una conexión inestable.",
      "competency": "M0-C2 · Inscripción, OPEC y requisitos",
      "level": "evaluar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m0-c1-t-05",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-0-induccion",
      "exam": "M0 · Simulacro de salida",
      "form": "B",
      "number": 15,
      "code": "M0-C1-T-05",
      "text": "Mirta es docente provisional desde hace ocho años en la sede rural La Ciénaga, en la Depresión Momposina, y su plaza aparece en la OPEC del concurso 2026. Laura, licenciada de Barranquilla con maestría, piensa inscribirse a ese empleo. En el foro del curso, unos defienden el mérito medido por pruebas; otros reclaman que el arraigo de Mirta debería contar, aunque las reglas del proceso no prevén puntaje por residir o haber trabajado en el municipio. Se pide una postura crítica que no desconozca el marco jurídico. ¿Qué argumento la sostiene mejor?",
      "options": [
        "Mirta debe recibir puntos por residencia, porque los Acuerdos los otorgan en zonas rurales.",
        "La plaza de Mirta no puede ofertarse, porque su antigüedad como provisional lo impide.",
        "El mérito es el criterio constitucional de ingreso; el diseño del concurso puede debatirse con argumentos."
      ],
      "correct": 2,
      "correctAnswer": "El mérito es el criterio constitucional de ingreso; el diseño del concurso puede debatirse con argumentos.",
      "explanation": "A. Incorrecta. Las reglas del proceso 2026 no prevén puntaje por residencia. B. Incorrecta. La provisionalidad no impide ofertar la vacante en el concurso. C. Correcta. El artículo 125 de la Constitución establece el ingreso a la carrera por méritos. Que el concurso no reconozca el arraigo es una decisión de diseño que puede discutirse con argumentos pedagógicos y territoriales, sin desconocer las reglas vigentes.",
      "competency": "M0-C1 · Marco normativo, actores y modalidades del proceso",
      "level": "evaluar",
      "difficulty": "Avanzado",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c1-a-01",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de entrada",
      "form": "A",
      "number": 1,
      "code": "M1-C1-A-01",
      "text": "En una institución educativa oficial de Soledad (Atlántico), la secretaria del colegio informa a las familias de tercer grado que, para renovar la matrícula, deben pagar un valor por «derechos académicos» y otro por el carné estudiantil. Una madre, que trabaja como vendedora informal, dice que no puede pagar y pregunta si su hija perderá el cupo. La secretaria responde que el cobro fue aprobado por el consejo directivo y que es obligatorio para todos. ¿Qué establece el marco normativo sobre estos cobros en una institución estatal?",
      "options": [
        "Son válidos si el consejo directivo los aprueba por mayoría y los publica a tiempo.",
        "No proceden: la gratuidad exime del pago de derechos académicos y servicios complementarios.",
        "Solo pueden cobrarse a las familias que no pertenezcan a los estratos uno y dos."
      ],
      "correct": 1,
      "correctAnswer": "No proceden: la gratuidad exime del pago de derechos académicos y servicios complementarios.",
      "explanation": "A. Incorrecta. El consejo directivo no puede autorizar cobros que la norma prohíbe. B. Correcta. La gratuidad educativa, reglamentada por el Decreto 4807 de 2011 (hoy compilado en el Decreto 1075 de 2015), cubre a los estudiantes de las instituciones estatales entre transición y undécimo grado y se entiende como la exención del pago de derechos académicos y servicios complementarios. C. Incorrecta. La gratuidad no se limita a ciertos estratos en las instituciones estatales.",
      "competency": "M1-C1 · Fundamentos constitucionales y legales del derecho a la educación",
      "level": "comprender",
      "difficulty": "Básico",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c1-a-02",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de entrada",
      "form": "A",
      "number": 2,
      "code": "M1-C1-A-02",
      "text": "En una institución oficial de Riohacha (La Guajira), la familia de Yuliana, estudiante de séptimo grado, pertenece a una comunidad religiosa distinta de la que orienta la clase de Educación Religiosa. Los padres envían una carta pidiendo que su hija no reciba esa clase. El coordinador responde que no es posible, porque la Educación Religiosa es un área obligatoria y fundamental de la Ley General de Educación y, si Yuliana no asiste, perderá el área. ¿Qué debe hacer la institución?",
      "options": [
        "Exigir la asistencia, porque la Educación Religiosa está entre las áreas obligatorias y fundamentales.",
        "Aceptar la solicitud solo si la familia presenta una certificación de la comunidad religiosa a la que pertenece.",
        "Respetar la decisión, porque en los establecimientos del Estado nadie puede ser obligado a recibir educación religiosa."
      ],
      "correct": 2,
      "correctAnswer": "Respetar la decisión, porque en los establecimientos del Estado nadie puede ser obligado a recibir educación religiosa.",
      "explanation": "A. Incorrecta. Que el área sea obligatoria significa que la institución debe ofrecerla, no que cada estudiante deba cursarla. B. Incorrecta. La norma no condiciona el derecho a una certificación religiosa. C. Correcta. El artículo 68 de la Constitución dispone que en los establecimientos del Estado ninguna persona puede ser obligada a recibir educación religiosa. La institución debe prever una actividad alternativa para la estudiante.",
      "competency": "M1-C1 · Fundamentos constitucionales y legales del derecho a la educación",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c1-a-03",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de entrada",
      "form": "A",
      "number": 3,
      "code": "M1-C1-A-03",
      "text": "En una sede rural de Planeta Rica (Córdoba), un docente sorprende a dos estudiantes de quinto grado copiando en una evaluación. Como castigo, los deja de pie frente al grupo durante toda la jornada, con un letrero que dice «tramposos», y les prohíbe salir al descanso. Algunos padres lo felicitan porque «así aprenden»; otros se quejan ante la rectora. El docente se defiende diciendo que la copia es una falta grave según el manual de convivencia. Según el Código de la Infancia y la Adolescencia, ¿cómo debe valorarse la sanción?",
      "options": [
        "Es improcedente, porque los educadores no pueden imponer sanciones que afecten la dignidad de los estudiantes.",
        "Es válida, porque la copia está tipificada como falta grave en el manual de convivencia.",
        "Es válida si los padres de los estudiantes la autorizan por escrito antes de aplicarla."
      ],
      "correct": 0,
      "correctAnswer": "Es improcedente, porque los educadores no pueden imponer sanciones que afecten la dignidad de los estudiantes.",
      "explanation": "A. Correcta. El artículo 45 de la Ley 1098 de 2006 prohíbe a directivos y educadores imponer sanciones que conlleven maltrato físico o psicológico o que afecten la dignidad de los estudiantes. La falta debe tratarse con el procedimiento del manual de convivencia y con garantías. B. Incorrecta. Que la conducta sea una falta no autoriza una sanción humillante. C. Incorrecta. La autorización de los padres no vuelve lícita una sanción que la ley prohíbe.",
      "competency": "M1-C1 · Fundamentos constitucionales y legales del derecho a la educación",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c2-a-04",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de entrada",
      "form": "A",
      "number": 4,
      "code": "M1-C2-A-04",
      "text": "En una vereda de los Montes de María, una sede rural ofrece el grado de transición y la básica primaria completa. Al terminar quinto, muchos estudiantes abandonan porque el colegio más cercano queda a dos horas a pie. La junta de acción comunal quiere pedir a la secretaría de educación que la sede amplíe su oferta para que los jóvenes completen al menos la educación básica en la vereda, y necesita precisar qué grados está solicitando. Según la Ley 115 de 1994, ¿qué debe pedir la comunidad?",
      "options": [
        "La básica secundaria, que comprende los grados sexto a noveno.",
        "La básica secundaria, que comprende los grados sexto a undécimo.",
        "La educación media, que comprende los grados sexto a noveno."
      ],
      "correct": 0,
      "correctAnswer": "La básica secundaria, que comprende los grados sexto a noveno.",
      "explanation": "A. Correcta. Según el artículo 11 de la Ley 115 de 1994, la educación básica dura nueve grados en dos ciclos: primaria (cinco grados) y secundaria (cuatro grados, de sexto a noveno). La media comprende décimo y undécimo. B. Incorrecta. Décimo y undécimo corresponden a la educación media, no a la básica secundaria. C. Incorrecta. Confunde la básica secundaria con la media.",
      "competency": "M1-C2 · Estructura y organización del servicio educativo",
      "level": "comprender",
      "difficulty": "Básico",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c2-a-05",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de entrada",
      "form": "A",
      "number": 5,
      "code": "M1-C2-A-05",
      "text": "La rectora de una institución oficial de Sincelejo (Sucre) quiere cumplir la «enseñanza obligatoria» del artículo 14 de la Ley 115 de 1994. Propone crear tres asignaturas nuevas, cada una con dos horas semanales: Educación Ambiental, Educación Sexual y Educación para la Paz. Los docentes advierten que eso alargaría la jornada y quitaría tiempo a otras áreas, y uno sostiene que la ley no exige crear asignaturas para esos temas. ¿Qué establece la norma?",
      "options": [
        "No exigen asignatura propia: se trabajan como proyectos pedagógicos a lo largo del plan de estudios.",
        "Cada tema exige una asignatura propia, con la intensidad horaria semanal que fije el Ministerio.",
        "Son temas opcionales, que cada institución decide si incluye o no en su Proyecto Educativo Institucional."
      ],
      "correct": 0,
      "correctAnswer": "No exigen asignatura propia: se trabajan como proyectos pedagógicos a lo largo del plan de estudios.",
      "explanation": "A. Correcta. El parágrafo 1 del artículo 14 de la Ley 115 de 1994 (modificado por la Ley 1029 de 2006) establece que, salvo los literales a) y b), estos temas no exigen asignatura específica; el Decreto 1075 de 2015 dispone que esta enseñanza se cumpla mediante proyectos pedagógicos. B. Incorrecta. La ley no exige asignaturas específicas para estos temas. C. Incorrecta. Son de enseñanza obligatoria en todos los establecimientos que ofrecen educación formal.",
      "competency": "M1-C2 · Estructura y organización del servicio educativo",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c2-a-06",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de entrada",
      "form": "A",
      "number": 6,
      "code": "M1-C2-A-06",
      "text": "Un centro etnoeducativo de la zona rural de Manaure (La Guajira) atiende a niñas y niños wayuu. El equipo docente, en acuerdo con las autoridades tradicionales, quiere enseñar en wayuunaiki y en español, incorporar el conocimiento propio sobre el territorio en Ciencias Naturales y Sociales, y organizar algunas actividades según los tiempos de la comunidad. Un funcionario afirma que eso no es posible, porque las áreas obligatorias deben enseñarse igual en todo el país y en español. ¿Qué respalda jurídicamente la propuesta del equipo?",
      "options": [
        "Nada: cualquier cambio en las áreas obligatorias requiere autorización previa del Ministerio de Educación.",
        "Solo la autonomía escolar, siempre que la enseñanza se imparta exclusivamente en español.",
        "La enseñanza bilingüe en comunidades con lengua propia, la etnoeducación y la autonomía escolar."
      ],
      "correct": 2,
      "correctAnswer": "La enseñanza bilingüe en comunidades con lengua propia, la etnoeducación y la autonomía escolar.",
      "explanation": "A. Incorrecta. La autonomía escolar permite adaptar las áreas a las necesidades regionales dentro de los lineamientos del Ministerio, sin autorización previa caso por caso. B. Incorrecta. La Constitución ordena que la enseñanza sea bilingüe en las comunidades con tradiciones lingüísticas propias. C. Correcta. El artículo 10 de la Constitución establece la enseñanza bilingüe en comunidades con lengua propia; la Ley 115 regula la etnoeducación (artículos 55 y siguientes) y la autonomía escolar para adaptar áreas a necesidades regionales (artículo 77).",
      "competency": "M1-C2 · Estructura y organización del servicio educativo",
      "level": "analizar",
      "difficulty": "Avanzado",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c3-a-07",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de entrada",
      "form": "A",
      "number": 7,
      "code": "M1-C3-A-07",
      "text": "En una vereda de San Jacinto (Bolívar), una escuela rural ofrece transición y primaria, con dos docentes y 38 estudiantes. La secretaría de educación anuncia que la escuela dejará de funcionar de forma independiente y pasará a ser una sede de la institución educativa del corregimiento, con un solo rector y un solo Proyecto Educativo Institucional. Los padres temen que «cierren la escuela». Según la Ley 715 de 2001, ¿qué explica esta decisión?",
      "options": [
        "La escuela es una institución educativa completa y la integración responde solo a razones presupuestales.",
        "La escuela es un centro educativo, porque no ofrece la básica completa, y debe asociarse con una institución.",
        "La escuela debe cerrarse por no ofrecer la educación media y sus estudiantes deben trasladarse."
      ],
      "correct": 1,
      "correctAnswer": "La escuela es un centro educativo, porque no ofrece la básica completa, y debe asociarse con una institución.",
      "explanation": "A. Incorrecta. Una escuela que no ofrece la básica completa no es una institución educativa en los términos de la ley. B. Correcta. Según el artículo 9 de la Ley 715 de 2001, la institución educativa presta al menos un año de preescolar y nueve grados de básica; los establecimientos que no los ofrecen son centros educativos y deben asociarse para garantizar el ciclo completo. La escuela no se cierra: se convierte en sede. C. Incorrecta. La ley no ordena cerrar estos establecimientos, sino asociarlos.",
      "competency": "M1-C3 · Competencias territoriales e instituciones educativas",
      "level": "comprender",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c3-a-08",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de entrada",
      "form": "A",
      "number": 8,
      "code": "M1-C3-A-08",
      "text": "En una institución de Santa Cruz de Mompós (Bolívar), municipio no certificado en educación, falta un docente de Matemáticas desde hace dos meses. Los padres van a la alcaldía a pedir que nombren a un profesor, pero el secretario de gobierno municipal les dice que el municipio no puede hacerlo. Los padres creen que el alcalde no quiere ayudar y piensan escribir directamente al Ministerio de Educación. Según la distribución de competencias de la Ley 715 de 2001, ¿a quién le corresponde administrar la planta docente de esa institución?",
      "options": [
        "Al departamento de Bolívar, como entidad territorial certificada que presta el servicio en los municipios no certificados.",
        "Al municipio de Mompós, porque la institución funciona en su territorio y atiende a su población escolar.",
        "Al Ministerio de Educación Nacional, que nombra directamente a los docentes oficiales de todo el país."
      ],
      "correct": 0,
      "correctAnswer": "Al departamento de Bolívar, como entidad territorial certificada que presta el servicio en los municipios no certificados.",
      "explanation": "A. Correcta. Según la Ley 715 de 2001, los departamentos dirigen, planifican y prestan el servicio educativo y administran el personal docente en los municipios no certificados de su jurisdicción. B. Incorrecta. Los municipios no certificados no administran la planta docente; pueden, por ejemplo, cofinanciar infraestructura y calidad. C. Incorrecta. El Ministerio formula políticas y regula, pero no nombra docentes en las entidades territoriales.",
      "competency": "M1-C3 · Competencias territoriales e instituciones educativas",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c4-a-09",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de entrada",
      "form": "A",
      "number": 9,
      "code": "M1-C4-A-09",
      "text": "En una reunión de docentes de Valledupar (Cesar) se discute el nuevo Plan Nacional Decenal de Educación. Un docente sostiene que el plan es una ley aprobada por el Congreso y que cada colegio debe cumplir sus metas al pie de la letra. Otra docente afirma que es un documento opcional que cada gobierno decide si elabora. Una tercera propone revisar qué dice la Ley 115 de 1994 sobre este instrumento antes de seguir discutiendo. Según esa ley, ¿qué es el Plan Nacional Decenal de Educación?",
      "options": [
        "Una ley de la República que fija metas obligatorias para cada institución educativa del país.",
        "Un documento opcional que cada gobierno decide si elabora al iniciar su periodo.",
        "Un plan indicativo que el Ministerio prepara al menos cada diez años con las entidades territoriales."
      ],
      "correct": 2,
      "correctAnswer": "Un plan indicativo que el Ministerio prepara al menos cada diez años con las entidades territoriales.",
      "explanation": "A. Incorrecta. El plan decenal no es una ley ni fija metas obligatorias para cada colegio. B. Incorrecta. Elaborarlo es un deber legal del Ministerio, no una opción del gobierno. C. Correcta. Según el artículo 72 de la Ley 115 de 1994, el Ministerio de Educación, en coordinación con las entidades territoriales, prepara por lo menos cada diez años el plan; este tiene carácter indicativo y debe considerarse en los planes nacionales y territoriales de desarrollo.",
      "competency": "M1-C4 · Política educativa",
      "level": "comprender",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c4-a-10",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de entrada",
      "form": "A",
      "number": 10,
      "code": "M1-C4-A-10",
      "text": "La secretaría de educación de un departamento con varios municipios PDET quiere formular un programa para mejorar el acceso y la permanencia en las zonas rurales: transporte escolar, residencias escolares, modelos educativos flexibles y formación de docentes rurales. El equipo técnico necesita citar el instrumento de política nacional que orienta específicamente la educación rural en el marco de los compromisos del Acuerdo de Paz. ¿Cuál es ese instrumento?",
      "options": [
        "La Ley 1620 de 2013, que crea el Sistema Nacional de Convivencia Escolar.",
        "El Plan Especial de Educación Rural, adoptado por la Resolución 21598 de 2021.",
        "El Decreto 1290 de 2009, que reglamenta la evaluación del aprendizaje de los estudiantes."
      ],
      "correct": 1,
      "correctAnswer": "El Plan Especial de Educación Rural, adoptado por la Resolución 21598 de 2021.",
      "explanation": "A. Incorrecta. La Ley 1620 de 2013 regula la convivencia escolar, no la política de educación rural. B. Correcta. El Ministerio de Educación adoptó el Plan Especial de Educación Rural (PEER) mediante la Resolución 21598 de 2021, en cumplimiento del punto 1.3.2.2 del Acuerdo Final para la Terminación del Conflicto. C. Incorrecta. El Decreto 1290 de 2009 regula la evaluación de los estudiantes, no la política rural.",
      "competency": "M1-C4 · Política educativa",
      "level": "analizar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c1-b-01",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 1,
      "code": "M1-C1-B-01",
      "text": "En una institución educativa oficial de Ciénaga (Magdalena), la rectora informa a los estudiantes que pasan a décimo grado que deben pagar unos «derechos académicos de la media». Explica que la educación obligatoria termina en noveno y que, por eso, la gratuidad ya no los cubre. Un padre de familia, pescador artesanal, duda de que eso sea legal y consulta con la personera estudiantil, que propone revisar las normas antes de pagar. ¿Qué establece el marco normativo sobre este cobro?",
      "options": [
        "Procede, porque la gratuidad solo cubre la educación obligatoria, que termina en noveno grado.",
        "Procede si la asociación de padres de familia lo aprueba en asamblea general.",
        "No procede: la gratuidad cubre a los estudiantes de instituciones estatales hasta undécimo."
      ],
      "correct": 2,
      "correctAnswer": "No procede: la gratuidad cubre a los estudiantes de instituciones estatales hasta undécimo.",
      "explanation": "A. Incorrecta. Confunde obligatoriedad con gratuidad: la obligatoriedad abarca preescolar y básica, pero la gratuidad llega hasta la media. B. Incorrecta. Ninguna instancia de la comunidad educativa puede autorizar cobros que la norma prohíbe. C. Correcta. La gratuidad educativa (Decreto 4807 de 2011, compilado en el Decreto 1075 de 2015) cubre a los estudiantes de las instituciones estatales entre transición y undécimo.",
      "competency": "M1-C1 · Fundamentos constitucionales y legales del derecho a la educación",
      "level": "comprender",
      "difficulty": "Básico",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c1-b-02",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 2,
      "code": "M1-C1-B-02",
      "text": "En una institución oficial de Sahagún (Córdoba), varias familias han pedido que sus hijos no reciban la clase de Educación Religiosa. El rector, cansado de las solicitudes, propone en el consejo directivo eliminar el área del plan de estudios para todos los estudiantes, con el argumento de que, si nadie está obligado a recibirla, tampoco hay por qué ofrecerla. Una docente advierte que la propuesta podría contradecir la ley. ¿Qué debe hacer la institución?",
      "options": [
        "Ofrecer el área y garantizar que ningún estudiante sea obligado a recibirla.",
        "Eliminar el área, porque en los establecimientos del Estado nadie está obligado a recibirla.",
        "Impartir el área a todos los estudiantes, sin excepción, por ser obligatoria y fundamental."
      ],
      "correct": 0,
      "correctAnswer": "Ofrecer el área y garantizar que ningún estudiante sea obligado a recibirla.",
      "explanation": "A. Correcta. La Educación Religiosa está entre las áreas obligatorias y fundamentales del artículo 23 de la Ley 115, que la institución debe ofrecer; el artículo 68 de la Constitución garantiza que nadie sea obligado a recibirla en un establecimiento del Estado. B. Incorrecta. La libertad del estudiante no elimina el deber de la institución de ofrecer el área. C. Incorrecta. Desconoce la garantía constitucional de no ser obligado a recibir educación religiosa.",
      "competency": "M1-C1 · Fundamentos constitucionales y legales del derecho a la educación",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c1-b-03",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 3,
      "code": "M1-C1-B-03",
      "text": "En una institución de Barrancabermeja (Santander), una docente de octavo decomisa el celular de una estudiante que lo usaba en clase. Al día siguiente, como escarmiento para el grupo, lee en voz alta algunos mensajes privados de la estudiante y advierte que lo hará con cualquiera que vuelva a usar el teléfono. Varios estudiantes se ríen; la estudiante sale llorando del salón. La docente sostiene que el manual de convivencia prohíbe el uso del celular en clase. ¿Cómo debe valorarse su actuación?",
      "options": [
        "Es válida, porque el manual de convivencia prohíbe usar el celular durante las clases.",
        "Es improcedente, porque los educadores no pueden adoptar medidas que afecten la dignidad del estudiante.",
        "Es válida, porque la docente actúa como autoridad del aula y busca un fin formativo."
      ],
      "correct": 1,
      "correctAnswer": "Es improcedente, porque los educadores no pueden adoptar medidas que afecten la dignidad del estudiante.",
      "explanation": "A. Incorrecta. Que la conducta esté prohibida no autoriza una medida que exponga y humille a la estudiante. B. Correcta. El artículo 45 de la Ley 1098 de 2006 prohíbe a educadores y directivos adoptar medidas que afecten la dignidad de los estudiantes. La falta se atiende con el manual de convivencia y con debido proceso. C. Incorrecta. La autoridad del docente no justifica medidas que la ley prohíbe.",
      "competency": "M1-C1 · Fundamentos constitucionales y legales del derecho a la educación",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c2-b-04",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 4,
      "code": "M1-C2-B-04",
      "text": "Daniela está terminando noveno grado en una institución oficial de Montería (Córdoba). Su familia quiere que estudie en un colegio con énfasis agropecuario, pero un vecino le dice que la educación media dura tres años y que solo puede ser académica, porque lo técnico se estudia después del bachillerato. Daniela le pide a su orientadora que le explique cómo está organizada la media según la Ley General de Educación. ¿Qué debe responderle la orientadora?",
      "options": [
        "Que la media tiene dos grados, décimo y undécimo, y puede ser académica o técnica.",
        "Que la media tiene tres grados, de noveno a undécimo, y es solo académica.",
        "Que la media tiene dos grados, décimo y undécimo, y es solo técnica."
      ],
      "correct": 0,
      "correctAnswer": "Que la media tiene dos grados, décimo y undécimo, y puede ser académica o técnica.",
      "explanation": "A. Correcta. Según los artículos 11 y 27 a 28 de la Ley 115 de 1994, la educación media comprende los grados décimo y undécimo y tiene carácter académico o técnico. B. Incorrecta. Noveno pertenece a la básica secundaria, y la media puede ser técnica. C. Incorrecta. La media también puede ser académica.",
      "competency": "M1-C2 · Estructura y organización del servicio educativo",
      "level": "comprender",
      "difficulty": "Básico",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c2-b-05",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 5,
      "code": "M1-C2-B-05",
      "text": "En el consejo académico de una institución de Valledupar (Cesar), un docente sostiene que la única forma de cumplir con la educación sexual que exige la ley es crear una asignatura de una hora semanal en todos los grados, con su propio docente y su propia calificación. Otra docente propone, en cambio, un proyecto que articule Ciencias Naturales, Ética y Lengua Castellana, con actividades a lo largo del año. La rectora pide aclarar qué exige la norma antes de decidir. ¿Qué establece la Ley 115?",
      "options": [
        "Que la educación sexual exige una asignatura con intensidad horaria propia en todos los grados.",
        "Que la educación sexual solo es obligatoria en la media, por la edad de los estudiantes.",
        "Que no exige asignatura propia y puede desarrollarse como proyecto pedagógico transversal."
      ],
      "correct": 2,
      "correctAnswer": "Que no exige asignatura propia y puede desarrollarse como proyecto pedagógico transversal.",
      "explanation": "A. Incorrecta. La ley no exige una asignatura específica para la educación sexual. B. Incorrecta. La enseñanza obligatoria del artículo 14 aplica en preescolar, básica y media. C. Correcta. El parágrafo 1 del artículo 14 de la Ley 115 de 1994 establece que estos temas, salvo los literales a) y b), no exigen asignatura específica; se cumplen mediante proyectos pedagógicos en el plan de estudios.",
      "competency": "M1-C2 · Estructura y organización del servicio educativo",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c2-b-06",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 6,
      "code": "M1-C2-B-06",
      "text": "La institución etnoeducativa de San Basilio de Palenque, en Mahates (Bolívar), quiere fortalecer la enseñanza de la lengua palenquera en los primeros grados, incorporar la historia de la comunidad en Ciencias Sociales y vincular a sabedores y sabedoras en algunas actividades. Un funcionario que visita la institución afirma que en un colegio oficial todo debe enseñarse en español y con los mismos contenidos que en cualquier otro lugar del país. ¿Qué respalda jurídicamente la propuesta de la institución?",
      "options": [
        "Ninguna norma: en las instituciones oficiales la enseñanza se imparte en español y con contenidos uniformes.",
        "La enseñanza bilingüe en comunidades con lengua propia, la etnoeducación y la autonomía escolar.",
        "Solo la Cátedra de Estudios Afrocolombianos, que no autoriza enseñar en lengua palenquera."
      ],
      "correct": 1,
      "correctAnswer": "La enseñanza bilingüe en comunidades con lengua propia, la etnoeducación y la autonomía escolar.",
      "explanation": "A. Incorrecta. Desconoce el artículo 10 de la Constitución y las normas de etnoeducación. B. Correcta. El artículo 10 de la Constitución establece la enseñanza bilingüe en comunidades con tradición lingüística propia; la Ley 115 regula la etnoeducación (artículos 55 y siguientes) y la autonomía escolar (artículo 77). La Cátedra de Estudios Afrocolombianos complementa este marco. C. Incorrecta. La Cátedra es obligatoria, pero no es el único respaldo ni excluye la enseñanza bilingüe.",
      "competency": "M1-C2 · Estructura y organización del servicio educativo",
      "level": "analizar",
      "difficulty": "Avanzado",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c3-b-07",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 7,
      "code": "M1-C3-B-07",
      "text": "Luz Marina trabaja desde hace doce años en una escuela rural de Ovejas (Sucre) que ofrece preescolar y primaria. Hace unos años, la escuela pasó a depender de una institución educativa del corregimiento vecino: ahora tiene el mismo rector, el mismo PEI y el mismo fondo de servicios educativos que esa institución, y en los documentos oficiales figura como «sede». Una docente recién llegada le pregunta por qué ocurrió ese cambio. Según la Ley 715 de 2001, ¿qué lo explica?",
      "options": [
        "La escuela, al no ofrecer la básica completa, era un centro educativo que debía asociarse a una institución.",
        "La escuela fue clausurada y sus estudiantes fueron trasladados a la institución del corregimiento.",
        "La integración fue una decisión discrecional del alcalde, sin relación con la oferta de grados."
      ],
      "correct": 0,
      "correctAnswer": "La escuela, al no ofrecer la básica completa, era un centro educativo que debía asociarse a una institución.",
      "explanation": "A. Correcta. Según el artículo 9 de la Ley 715 de 2001, los establecimientos que no ofrecen al menos un año de preescolar y nueve grados de básica son centros educativos y deben asociarse para garantizar el ciclo completo. B. Incorrecta. La escuela sigue funcionando como sede. C. Incorrecta. La asociación responde a un mandato legal, no a una decisión discrecional del alcalde.",
      "competency": "M1-C3 · Competencias territoriales e instituciones educativas",
      "level": "comprender",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c3-b-08",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 8,
      "code": "M1-C3-B-08",
      "text": "En una institución oficial de Soledad (Atlántico), municipio certificado en educación, se pensiona la docente de Ciencias Naturales de séptimo grado. Los padres de familia, preocupados porque el año escolar avanza, discuten a quién deben dirigirse: unos proponen ir a la gobernación del Atlántico; otros, escribir al Ministerio de Educación. El representante de los padres en el consejo directivo pide que primero se aclare qué entidad administra la planta docente. Según la Ley 715 de 2001, ¿a quién corresponde?",
      "options": [
        "A la secretaría de educación del departamento del Atlántico, que administra todos sus municipios.",
        "Al Ministerio de Educación Nacional, que nombra a los docentes oficiales de todo el país.",
        "A la secretaría de educación de Soledad, porque el municipio es una entidad territorial certificada."
      ],
      "correct": 2,
      "correctAnswer": "A la secretaría de educación de Soledad, porque el municipio es una entidad territorial certificada.",
      "explanation": "A. Incorrecta. El departamento administra el servicio en los municipios no certificados, no en los certificados. B. Incorrecta. El Ministerio formula políticas y regula, pero no nombra docentes en las entidades territoriales. C. Correcta. Los municipios certificados dirigen y prestan el servicio educativo y administran la planta docente de su jurisdicción, según la Ley 715 de 2001.",
      "competency": "M1-C3 · Competencias territoriales e instituciones educativas",
      "level": "aplicar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c4-b-09",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 9,
      "code": "M1-C4-B-09",
      "text": "En julio de 2026 el Ministerio de Educación presentó el IV Plan Nacional Decenal de Educación 2026–2035, y en noviembre del mismo año anunció su reformulación mediante una agenda participativa. En un grupo de estudio de Santa Marta, un aspirante concluye que, con cada cambio de gobierno, el plan decenal deja de existir; otra afirma que solo el Congreso puede modificarlo. Deciden revisar qué establece la Ley 115 de 1994 sobre este instrumento, con independencia de los cambios de gobierno. ¿Qué establece esa ley?",
      "options": [
        "Que el plan solo puede modificarse mediante una ley aprobada por el Congreso de la República.",
        "Que el Ministerio debe preparar, con las entidades territoriales y al menos cada diez años, un plan indicativo.",
        "Que el plan pierde su vigencia cada vez que cambia el gobierno nacional y debe elaborarse otro."
      ],
      "correct": 1,
      "correctAnswer": "Que el Ministerio debe preparar, con las entidades territoriales y al menos cada diez años, un plan indicativo.",
      "explanation": "A. Incorrecta. El plan decenal no es una ley; lo prepara el Ministerio. B. Correcta. El artículo 72 de la Ley 115 de 1994 ordena al Ministerio preparar, en coordinación con las entidades territoriales y por lo menos cada diez años, un plan de carácter indicativo, que debe considerarse en los planes de desarrollo. C. Incorrecta. La ley no vincula la vigencia del plan a los periodos de gobierno.",
      "competency": "M1-C4 · Política educativa",
      "level": "comprender",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c4-b-10",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 10,
      "code": "M1-C4-B-10",
      "text": "En un foro sobre educación rural en El Carmen de Bolívar, un líder campesino menciona el Plan Especial de Educación Rural y pregunta de dónde surgió y qué tan obligatorio es para los gobiernos. Un funcionario responde que es un capítulo de la Ley General de Educación; otro asistente asegura que es un programa de construcción de escuelas. Una docente de la región pide la palabra para precisar el origen del plan. ¿Qué debe aclarar la docente?",
      "options": [
        "Que es un plan derivado del punto 1 del Acuerdo Final, adoptado por el Ministerio de Educación en 2021.",
        "Que es el capítulo de la Ley 115 de 1994 dedicado a la educación campesina y rural.",
        "Que es un programa del Fondo de Infraestructura Educativa para construir sedes rurales."
      ],
      "correct": 0,
      "correctAnswer": "Que es un plan derivado del punto 1 del Acuerdo Final, adoptado por el Ministerio de Educación en 2021.",
      "explanation": "A. Correcta. El Plan Especial de Educación Rural fue adoptado por la Resolución 21598 de 2021 en cumplimiento del punto 1.3.2.2 del Acuerdo Final, que hace parte de la Reforma Rural Integral. B. Incorrecta. La Ley 115 tiene un capítulo sobre educación campesina y rural (artículos 64 y siguientes), pero el PEER es un instrumento distinto y posterior. C. Incorrecta. El PEER abarca mucho más que infraestructura: acceso, permanencia, modelos flexibles y formación docente, entre otros.",
      "competency": "M1-C4 · Política educativa",
      "level": "analizar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c1-t-01",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 11,
      "code": "M1-C1-T-01",
      "text": "Una familia venezolana llega a Maicao (La Guajira) con un niño de nueve años que cursaba tercero en su país. No tienen documentos de identidad colombianos ni certificados de estudio apostillados. Al solicitar el cupo en la institución oficial más cercana, la secretaría del colegio les responde que sin documentos no es posible matricularlo y que deben regresar cuando regularicen su situación migratoria. Una docente de la institución considera que esa respuesta vulnera un derecho. Desde el marco constitucional y legal estudiado, ¿qué debería hacer la institución?",
      "options": [
        "Negar la matrícula hasta que la familia regularice su situación migratoria y presente los certificados.",
        "Permitir que el niño asista como oyente, sin registrarlo en el sistema de matrícula oficial.",
        "Matricularlo y orientar a la familia en su regularización, porque la falta de documentos no puede impedir el acceso."
      ],
      "correct": 2,
      "correctAnswer": "Matricularlo y orientar a la familia en su regularización, porque la falta de documentos no puede impedir el acceso.",
      "explanation": "A. Incorrecta. Condicionar el acceso a la regularización migratoria vulnera el derecho a la educación del niño. B. Incorrecta. Asistir sin matrícula deja al niño sin reconocimiento de sus estudios ni garantías. C. Correcta. La educación es un derecho fundamental de niñas y niños (Constitución, art. 44; Ley 1098 de 2006, art. 28). La institución debe garantizar el acceso y orientar a la familia según las directrices vigentes del Ministerio de Educación para población migrante.",
      "competency": "M1-C1 · Fundamentos constitucionales y legales del derecho a la educación",
      "level": "evaluar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c2-t-02",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 12,
      "code": "M1-C2-T-02",
      "text": "Docentes de una institución de Santa Cruz de Mompós (Bolívar) quieren que sus estudiantes comprendan la vida anfibia de la Depresión Momposina: las crecientes del río Magdalena, la pesca, los cultivos de temporada y el riesgo de inundación. Proponen trabajar el tema durante todo el año, con aportes de Ciencias Naturales, Sociales, Matemáticas y Lengua Castellana, y con la participación de pescadores de la comunidad. El consejo académico debe decidir cómo incorporarlo. Según la Ley 115 y su reglamentación, ¿cuál es la mejor opción?",
      "options": [
        "Crear un área obligatoria nueva de Educación Anfibia que reemplace a Ciencias Naturales en la básica.",
        "Formularlo como proyecto pedagógico transversal articulado al PEI, que integre varias áreas.",
        "Desarrollarlo solo como club extracurricular, porque el plan de estudios no admite contenidos regionales."
      ],
      "correct": 1,
      "correctAnswer": "Formularlo como proyecto pedagógico transversal articulado al PEI, que integre varias áreas.",
      "explanation": "A. Incorrecta. La institución no puede suprimir un área obligatoria y fundamental. B. Correcta. La educación ambiental es enseñanza obligatoria que se desarrolla mediante proyectos pedagógicos (Ley 115, art. 14; Decreto 1075 de 2015), y la autonomía escolar permite adaptar las áreas a las necesidades regionales (art. 77). C. Incorrecta. La autonomía escolar permite precisamente incorporar contenidos regionales al plan de estudios.",
      "competency": "M1-C2 · Estructura y organización del servicio educativo",
      "level": "evaluar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c3-t-03",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 13,
      "code": "M1-C3-T-03",
      "text": "Un vendaval destruyó el techo de una sede rural de Chimá (Córdoba), municipio no certificado en educación. Al mismo tiempo, la sede lleva un mes sin el docente de primaria, que fue trasladado. La junta de acción comunal prepara una carta para pedir ayuda, pero no sabe a qué entidad dirigir cada solicitud. Un concejal asegura que todo le corresponde al alcalde; otro vecino cree que el Ministerio debe resolverlo por tratarse de una emergencia. Según la Ley 715 de 2001, ¿a quién deben dirigirse?",
      "options": [
        "Al departamento, por el docente; al municipio, que puede cofinanciar la reparación de la sede.",
        "Solo al municipio de Chimá, responsable de ambos asuntos porque la sede está en su territorio.",
        "Solo al Ministerio de Educación, porque las emergencias le corresponden directamente."
      ],
      "correct": 0,
      "correctAnswer": "Al departamento, por el docente; al municipio, que puede cofinanciar la reparación de la sede.",
      "explanation": "A. Correcta. En los municipios no certificados, el departamento administra la planta docente; el municipio puede participar con recursos propios en infraestructura, calidad y dotación (Ley 715 de 2001, arts. 6 y 8). B. Incorrecta. El municipio no certificado no administra la planta docente. C. Incorrecta. El Ministerio puede cofinanciar programas, pero no reemplaza a las entidades territoriales en sus competencias.",
      "competency": "M1-C3 · Competencias territoriales e instituciones educativas",
      "level": "analizar",
      "difficulty": "Avanzado",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c4-t-04",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 14,
      "code": "M1-C4-T-04",
      "text": "Una secretaría de educación del Caribe publica un informe que muestra que los estudiantes de sedes rurales obtienen resultados más bajos que los urbanos en las pruebas externas y tienen mayores tasas de deserción. En la reunión de rectores, uno concluye que el problema son los docentes rurales; otro, que la brecha es inevitable por la geografía. Una rectora pide analizar el informe desde el enfoque de derechos y los instrumentos de política rural estudiados. ¿Qué análisis es más coherente con ese enfoque?",
      "options": [
        "Atribuir la brecha a la preparación de los docentes rurales y proponer su reemplazo gradual.",
        "Considerar la brecha inevitable por la geografía y concentrar los recursos en las sedes urbanas.",
        "Examinar acceso, permanencia, conectividad y pertinencia, y contrastarlos con la política rural vigente."
      ],
      "correct": 2,
      "correctAnswer": "Examinar acceso, permanencia, conectividad y pertinencia, y contrastarlos con la política rural vigente.",
      "explanation": "A. Incorrecta. Reduce un problema estructural a una sola causa sin evidencia. B. Incorrecta. Renuncia a garantizar el derecho a la educación en condiciones de equidad. C. Correcta. El enfoque de derechos exige analizar las condiciones que explican la brecha y relacionarlas con instrumentos como el Plan Especial de Educación Rural, que orienta acciones de acceso, permanencia y calidad en el campo.",
      "competency": "M1-C4 · Política educativa",
      "level": "evaluar",
      "difficulty": "Intermedio",
      "created_at": "2026-12-10T07:20:00.000Z"
    },
    {
      "id": "q-m1-c1-t-05",
      "course_id": "2aac8ece-e71b-4c7c-99be-9b4fe37879da",
      "module_id": "mod-1-marco-normativo",
      "exam": "M1 · Simulacro de salida",
      "form": "B",
      "number": 15,
      "code": "M1-C1-T-05",
      "text": "En un foro de docentes de Cartagena se discute el proyecto de ley estatutaria sobre el derecho fundamental a la educación, radicado en 2023, que no completó su trámite en el Congreso en 2024. Un participante concluye que, por eso, en Colombia la educación no es un derecho fundamental y no puede exigirse por vía judicial. Otra participante sostiene que la situación es distinta para niñas, niños y adolescentes. Se pide la afirmación jurídicamente correcta. ¿Cuál es?",
      "options": [
        "La educación solo será un derecho fundamental cuando el Congreso apruebe una ley estatutaria.",
        "Para los niños, la educación es un derecho fundamental por el artículo 44, aun sin ley estatutaria.",
        "La educación es únicamente un servicio público, sin carácter de derecho de la persona."
      ],
      "correct": 1,
      "correctAnswer": "Para los niños, la educación es un derecho fundamental por el artículo 44, aun sin ley estatutaria.",
      "explanation": "A. Incorrecta. El carácter fundamental del derecho para niñas y niños proviene directamente de la Constitución. B. Correcta. El artículo 44 de la Constitución incluye la educación entre los derechos fundamentales de los niños. Una ley estatutaria regularía su alcance, pero no es condición para que exista. C. Incorrecta. El artículo 67 define la educación como derecho de la persona y como servicio público.",
      "competency": "M1-C1 · Fundamentos constitucionales y legales del derecho a la educación",
      "level": "evaluar",
      "difficulty": "Avanzado",
      "created_at": "2026-12-10T07:20:00.000Z"
    }
  ],
  candidate_profiles: [],
}
