import { NextRequest, NextResponse } from 'next/server'
import { notifyEnrollmentActive } from '@/lib/email/notify'
import { readStore, mutateStore, hydrateStore, flushStore } from '@/lib/platform-store-server'
import { getRequestUser, isStaff, RequestUser } from '@/lib/supabase/request-user'
import type { PlatformStateData } from '@/lib/platform-store'
import { hasCourseAccess, courseIdOfModule } from '@/lib/access'

// ── Permisos por acción ──
// Contenido del curso: equipo docente (admin o instructor).
const STAFF_ACTIONS = new Set([
  'upsert_course', 'delete_course', 'upsert_module', 'delete_module', 'upsert_lesson', 'delete_lesson',
  'upsert_material', 'delete_material', 'upsert_exam_question', 'delete_exam_question',
])
// Matrículas y cuentas de otras personas: solo administradores.
const ADMIN_ACTIONS = new Set(['upsert_enrollment', 'update_user_role', 'delete_user'])
// Datos propios del estudiante: solo sobre su propio user_id.
// Los certificados los emite solo el servidor (/api/certificates/issue) al terminar el curso.
const SELF_ACTIONS = new Set(['upsert_progress', 'upsert_lesson_progress', 'upsert_candidate_profile', 'upsert_gamification', 'upsert_user'])

/** Quita contraseñas y, para quien no es del equipo, deja solo sus propios datos personales. */
function sanitizeFor(state: PlatformStateData, me: RequestUser | null): PlatformStateData {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const users = (state.users || []).map(({ password, ...u }) => u)
  // Los pagos solo los ve un administrador (se consultan por /api/payments).
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { payment_records, matech_usage, email_logs, welcome_sent, ...rest } = state as PlatformStateData & { payment_records?: unknown; matech_usage?: unknown; email_logs?: unknown; welcome_sent?: unknown }
  state = rest as PlatformStateData
  if (me?.role === 'admin') return { ...state, users }
  if (isStaff(me)) return { ...state, users }
  const mine = <T extends { user_id?: string }>(arr?: T[]) => (me ? (arr || []).filter((x) => x.user_id === me.id) : [])
  // Contenido pagado: el video solo viaja a quien tiene acceso al curso (y como ruta, que se firma en /api/media/sign).
  const access = new Map<string, boolean>()
  const can = (courseId: string | null) => {
    if (!courseId) return false
    if (!access.has(courseId)) access.set(courseId, hasCourseAccess(state, me, courseId))
    return access.get(courseId)!
  }
  const lessons = (state.lessons || []).map((l) =>
    can((l as { course_id?: string | null }).course_id || courseIdOfModule(state, l.module_id)) ? l : { ...l, video_id: null }
  )
  // Las respuestas de los simulacros nunca viajan al navegador del estudiante (se piden al entregar: /api/exams/answers).
  const exam_questions = (state.exam_questions || []).map((q) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { correct, correctAnswer, explanation, ...rest } = q as typeof q & { correctAnswer?: string }
    return rest as typeof q
  })
  return {
    ...state,
    lessons,
    exam_questions,
    users: me ? users.filter((u) => u.id === me.id) : [],
    enrollments: mine(state.enrollments),
    lesson_progress: mine(state.lesson_progress),
    certificates: mine(state.certificates),
    candidate_profiles: mine(state.candidate_profiles),
    gamification: mine((state as unknown as { gamification?: { user_id: string }[] }).gamification),
  } as PlatformStateData
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store, max-age=0' } })
}

export async function GET(request: NextRequest) {
  await hydrateStore()
  const me = await getRequestUser(request.headers.get('authorization'))
  const state = readStore()
  await flushStore()
  return json(sanitizeFor(state, me))
}

export async function POST(request: NextRequest) {
  await hydrateStore()
  try {
    const body = await request.json()
    const { action } = body
    let { payload } = body
    const me = await getRequestUser(request.headers.get('authorization'))

    if (STAFF_ACTIONS.has(action) && !isStaff(me)) {
      return json({ error: 'Solo el equipo docente puede modificar el contenido del curso.' }, 403)
    }
    if (ADMIN_ACTIONS.has(action) && me?.role !== 'admin') {
      return json({ error: 'Solo un administrador puede hacer este cambio.' }, 403)
    }
    if (SELF_ACTIONS.has(action) && me?.role !== 'admin') {
      if (!me) return json({ error: 'Inicie sesión para guardar sus datos.' }, 401)
      const ownerId = action === 'upsert_user' ? payload?.id : payload?.user_id
      if (ownerId !== me.id) return json({ error: 'Solo puede modificar sus propios datos.' }, 403)
      if (action === 'upsert_user') {
        // El rol nunca lo decide el navegador; el correo es el de la sesión.
        const existing = readStore().users.find((u) => u.id === me.id)
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, role, role_updated_at, ...rest } = payload || {}
        payload = { ...rest, id: me.id, email: me.email, role: existing?.role || me.role, role_updated_at: existing?.role_updated_at }
      }
    }
    if (!STAFF_ACTIONS.has(action) && !ADMIN_ACTIONS.has(action) && !SELF_ACTIONS.has(action)) {
      return json({ error: `Acción desconocida: ${action}` }, 400)
    }
    if (payload && typeof payload === 'object' && 'password' in payload) {
      // Las contraseñas viven solo en Supabase Auth, nunca en el estado de la plataforma.
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...clean } = payload
      payload = clean
    }
    const before = readStore()
    // Para avisar por correo cuando un administrador activa una matrícula
    const prevEnrollmentStatus =
      action === 'upsert_enrollment'
        ? before.enrollments.find(
            (e) => e.id === payload?.id || (e.user_id === payload?.user_id && e.course_id === payload?.course_id)
          )?.status || null
        : null

    // El cambio se aplica con control de versión: si otra petición guardó antes, se reaplica sobre lo más reciente.
    const state = mutateStore((state) => {
    switch (action) {
      case 'upsert_course': {
        const course = payload
        const idx = state.courses.findIndex((c) => c.id === course.id || c.slug === course.slug)
        if (idx >= 0) {
          state.courses[idx] = { ...state.courses[idx], ...course }
        } else {
          state.courses.unshift(course)
        }
        state.deletedCourseIds = (state.deletedCourseIds || []).filter((id) => id !== course.id)
        break
      }

      case 'delete_course': {
        const { id } = payload
        state.courses = state.courses.filter((c) => c.id !== id)
        if (!state.deletedCourseIds) state.deletedCourseIds = []
        if (!state.deletedCourseIds.includes(id)) state.deletedCourseIds.push(id)
        break
      }

      case 'upsert_module': {
        const mod = payload
        const idx = state.modules.findIndex((m) => m.id === mod.id)
        if (idx >= 0) {
          state.modules[idx] = { ...state.modules[idx], ...mod }
        } else {
          state.modules.push(mod)
        }
        break
      }

      case 'delete_module': {
        const { id } = payload
        const lessonIds = state.lessons.filter((l) => l.module_id === id).map((l) => l.id)
        state.modules = state.modules.filter((m) => m.id !== id)
        state.lessons = state.lessons.filter((l) => l.module_id !== id)
        state.materials = state.materials.filter((mat) => !lessonIds.includes(mat.lesson_id))
        break
      }

      case 'upsert_lesson': {
        const lesson = payload
        const idx = state.lessons.findIndex((l) => l.id === lesson.id)
        if (idx >= 0) {
          state.lessons[idx] = { ...state.lessons[idx], ...lesson }
        } else {
          state.lessons.push(lesson)
        }
        break
      }

      case 'delete_lesson': {
        const { id } = payload
        state.lessons = state.lessons.filter((l) => l.id !== id)
        state.materials = state.materials.filter((m) => m.lesson_id !== id)
        break
      }

      case 'upsert_material': {
        const mat = payload
        const idx = state.materials.findIndex((m) => m.id === mat.id)
        if (idx >= 0) {
          state.materials[idx] = { ...state.materials[idx], ...mat }
        } else {
          state.materials.push(mat)
        }
        break
      }

      case 'delete_material': {
        const { id } = payload
        state.materials = state.materials.filter((m) => m.id !== id)
        break
      }

      case 'upsert_enrollment': {
        const enr = payload
        const idx = state.enrollments.findIndex(
          (e) => e.id === enr.id || (e.user_id === enr.user_id && e.course_id === enr.course_id)
        )
        if (idx >= 0) {
          state.enrollments[idx] = { ...state.enrollments[idx], ...enr }
        } else {
          state.enrollments.unshift(enr)
        }
        break
      }

      case 'upsert_progress':
      case 'upsert_lesson_progress': {
        const prog = payload
        const idx = state.lesson_progress.findIndex(
          (p) => p.id === prog.id || (p.user_id === prog.user_id && p.lesson_id === prog.lesson_id)
        )
        if (idx >= 0) {
          state.lesson_progress[idx] = {
            ...state.lesson_progress[idx],
            ...prog,
            watched_seconds: Math.max(
              state.lesson_progress[idx].watched_seconds || 0,
              prog.watched_seconds || 0
            ),
          }
        } else {
          state.lesson_progress.push(prog)
        }
        break
      }

      case 'upsert_user': {
        const usr = payload
        const idx = state.users.findIndex(
          (u) =>
            u.id === usr.id ||
            (usr.email && (u.email || '').toLowerCase() === usr.email.toLowerCase())
        )
        if (idx >= 0) {
          const existing = state.users[idx]
          const keepExistingRole =
            existing.role_updated_at &&
            (!usr.role_updated_at || existing.role_updated_at > usr.role_updated_at)
          state.users[idx] = {
            ...existing,
            ...usr,
            role: keepExistingRole ? existing.role : usr.role || existing.role,
            role_updated_at: keepExistingRole
              ? existing.role_updated_at
              : usr.role_updated_at || existing.role_updated_at,
          }
        } else {
          state.users.unshift(usr)
        }
        break
      }

      case 'update_user_role': {
        const {
          id,
          role,
          email,
          full_name,
          first_name,
          last_name,
          avatar_url,
          created_at,
          role_updated_at,
        } = payload
        const cleanEmail = (email || '').trim().toLowerCase()
        const updatedAt = role_updated_at || new Date().toISOString()
        let matched = false

        state.users = state.users.map((u) => {
          if (u.id === id || (cleanEmail && (u.email || '').toLowerCase() === cleanEmail)) {
            matched = true
            return {
              ...u,
              role,
              role_updated_at: updatedAt,
              email: u.email || email || '',
              full_name: u.full_name || full_name || 'Docente',
              first_name: u.first_name ?? first_name ?? null,
              last_name: u.last_name ?? last_name ?? null,
              avatar_url: u.avatar_url ?? avatar_url ?? null,
            }
          }
          return u
        })

        if (!matched && id) {
          state.users.unshift({
            id,
            email: email || '',
            full_name: full_name || 'Docente',
            first_name: first_name ?? null,
            last_name: last_name ?? null,
            role,
            role_updated_at: updatedAt,
            avatar_url: avatar_url ?? null,
            created_at: created_at || new Date().toISOString(),
          })
        }
        break
      }

      case 'upsert_exam_question': {
        const q = payload
        const idx = state.exam_questions.findIndex((item) => item.id === q.id)
        if (idx >= 0) {
          state.exam_questions[idx] = { ...state.exam_questions[idx], ...q }
        } else {
          state.exam_questions.push(q)
        }
        break
      }

      case 'delete_exam_question': {
        const { id } = payload
        state.exam_questions = state.exam_questions.filter((q) => q.id !== id)
        break
      }

      case 'delete_user': {
        const { id, email } = payload
        const cleanEmail = (email || '').trim().toLowerCase()
        if (!state.deletedUserIds) state.deletedUserIds = []
        if (id && !state.deletedUserIds.includes(id)) {
          state.deletedUserIds.push(id)
        }
        state.users = state.users.filter(
          (u) => u.id !== id && (!cleanEmail || (u.email || '').toLowerCase() !== cleanEmail)
        )
        if (id) {
          state.enrollments = state.enrollments.filter((e) => e.user_id !== id)
          state.lesson_progress = state.lesson_progress.filter((p) => p.user_id !== id)
          state.certificates = state.certificates.filter((c) => c.user_id !== id)
        }
        break
      }

      case 'upsert_candidate_profile': {
        const candidate = payload
        if (!state.candidate_profiles) state.candidate_profiles = []
        const idx = state.candidate_profiles.findIndex(
          (c) => c.user_id === candidate.user_id || c.id === candidate.id
        )
        if (idx >= 0) {
          state.candidate_profiles[idx] = { ...state.candidate_profiles[idx], ...candidate }
        } else {
          state.candidate_profiles.unshift(candidate)
        }
        break
      }

      case 'upsert_gamification': {
        const st = state as unknown as { gamification?: { user_id: string; data: unknown; updated_at: string }[] }
        st.gamification = st.gamification || []
        const row = { user_id: payload.user_id, data: payload.data, updated_at: new Date().toISOString() }
        const idx = st.gamification.findIndex((g) => g.user_id === payload.user_id)
        if (idx >= 0) st.gamification[idx] = row
        else st.gamification.push(row)
        break
      }

      default:
        break
    }
    })
    await flushStore()
    if (action === 'upsert_enrollment' && payload?.status === 'active' && prevEnrollmentStatus !== 'active') {
      const course = state.courses.find((c) => c.id === payload.course_id)
      const user = state.users.find((u) => u.id === payload.user_id)
      await notifyEnrollmentActive({
        userId: payload.user_id,
        email: payload.student_email || user?.email,
        name: payload.student_name || user?.full_name,
        courseName: course?.title,
        reference: `manual_${payload.user_id}_${payload.course_id}`,
      })
    }
    return json({ success: true, state: sanitizeFor(state, me) })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error al actualizar estado'
    await flushStore()
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
