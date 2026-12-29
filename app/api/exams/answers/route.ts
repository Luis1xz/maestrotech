import { NextRequest, NextResponse } from 'next/server'
import { getRequestUser } from '@/lib/supabase/request-user'
import { hydrateStore, readStore } from '@/lib/platform-store-server'
import { hasCourseAccess, courseIdOfModule } from '@/lib/access'
import moduleExams from '@/content/examenes-ingreso.json'

/** Simulacros de módulo del curso de ingreso: viven en el servidor y solo se entregan a matriculados. */
interface ModuleExam {
  minutes: number
  questions: {
    id: string
    number: number
    context?: { t: string; p: string[] }
    text: string
    options: string[]
    correct: number
    feedback?: string[]
    norm?: string
    competency?: string
    transfer?: boolean
  }[]
}
const EXAMS = moduleExams as unknown as Record<string, ModuleExam>
const INGRESO_COURSE_ID = '2aac8ece-e71b-4c7c-99be-9b4fe37879da'
const noStore = { headers: { 'Cache-Control': 'no-store' } }

/**
 * Clave de respuestas de un simulacro. Se pide al entregar (simulacros de módulo) o al
 * iniciar la práctica del simulador. Solo para el equipo o para estudiantes matriculados.
 * Con `want: 'questions'` devuelve las preguntas del simulacro de módulo, sin la clave.
 */
export async function POST(req: NextRequest) {
  const me = await getRequestUser(req.headers.get('authorization'))
  if (!me) return NextResponse.json({ error: 'Inicie sesión.' }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  const ids: string[] = Array.isArray(body.ids) ? body.ids.filter((x: unknown) => typeof x === 'string').slice(0, 300) : []
  const exam: string | null = typeof body.exam === 'string' ? body.exam : null

  await hydrateStore()
  const state = readStore()

  const moduleExam = exam && Object.prototype.hasOwnProperty.call(EXAMS, exam) ? EXAMS[exam] : null
  if (moduleExam) {
    if (!hasCourseAccess(state, me, INGRESO_COURSE_ID)) {
      return NextResponse.json({ error: 'Los simulacros son exclusivos para estudiantes matriculados.' }, { status: 403 })
    }
    if (body.want === 'questions') {
      const questions = moduleExam.questions.map(({ id, number, context, text, options, competency }) => ({ id, number, context, text, options, competency }))
      return NextResponse.json({ minutes: moduleExam.minutes, questions }, noStore)
    }
    const key = Object.fromEntries(
      moduleExam.questions.map((q) => [q.id, { correct: q.correct, feedback: q.feedback, norm: q.norm, transfer: q.transfer }])
    )
    return NextResponse.json({ key }, noStore)
  }
  if (body.want === 'questions') return NextResponse.json({ questions: [] }, noStore)

  const pool = (state.exam_questions || []).filter((q) => (exam ? (q as { exam?: string }).exam === exam : ids.includes(q.id)))
  const key: Record<string, { correct: number; explanation?: string }> = {}
  for (const q of pool) {
    const courseId = q.course_id || courseIdOfModule(state, (q as { module_id?: string }).module_id)
    if (!hasCourseAccess(state, me, courseId)) {
      return NextResponse.json({ error: 'Los simulacros son exclusivos para estudiantes matriculados.' }, { status: 403 })
    }
    key[q.id] = { correct: typeof q.correct === 'number' ? q.correct : 0, explanation: q.explanation }
  }
  return NextResponse.json({ key }, noStore)
}
