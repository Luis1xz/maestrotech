import { NextRequest, NextResponse } from 'next/server'
import { getRequestUser } from '@/lib/supabase/request-user'
import { getSupabaseAdminClient } from '@/lib/supabase/server'
import { hydrateStore, readStore, mutateStore, flushStore } from '@/lib/platform-store-server'
import { hasCourseAccess } from '@/lib/access'
import { courseCompletion, newCertificateCode } from '@/lib/certificates'
import { notifyCertificateIssued } from '@/lib/email/notify'
import { sendTransactionalEmail } from '@/lib/email/transactional'

/** Emite el certificado del curso solo si el estudiante lo terminó por completo. */
export async function POST(req: NextRequest) {
  const me = await getRequestUser(req.headers.get('authorization'))
  if (!me) return NextResponse.json({ error: 'Inicie sesión.' }, { status: 401 })
  const { courseId } = await req.json().catch(() => ({}))
  if (typeof courseId !== 'string') return NextResponse.json({ error: 'Curso no válido.' }, { status: 400 })

  await hydrateStore(true)
  const state = readStore()
  const existing = (state.certificates || []).find((c) => c.user_id === me.id && c.course_id === courseId)
  if (existing) return NextResponse.json({ certificate: existing })

  if (!hasCourseAccess(state, me, courseId)) {
    return NextResponse.json({ error: 'El certificado es para estudiantes matriculados en el curso.' }, { status: 403 })
  }
  const status = courseCompletion(state, me.id, courseId)
  if (!status.complete) {
    const msg =
      status.emptyModules > 0
        ? `El certificado se entrega al terminar todo el curso. Lleva ${status.completed} de ${status.total} pasos y aún hay ${status.emptyModules} módulos por publicarse.`
        : `El certificado se entrega al terminar todo el curso. Lleva ${status.completed} de ${status.total} pasos.`
    return NextResponse.json({ error: msg, progress: status }, { status: 409 })
  }

  // Nombre de la persona tal como está en su perfil
  let fullName = state.users.find((u) => u.id === me.id)?.full_name || ''
  if (!fullName) {
    try {
      const { data } = (await getSupabaseAdminClient()?.from('profiles').select('full_name').eq('id', me.id).maybeSingle()) || {}
      fullName = (data as { full_name?: string } | null)?.full_name || ''
    } catch {
      // sin perfil
    }
  }

  const code = newCertificateCode()
  const course = state.courses.find((c) => c.id === courseId)
  const cert = {
    id: `cert_${code}`,
    user_id: me.id,
    course_id: courseId,
    certificate_number: code,
    issued_at: new Date().toISOString(),
    pdf_url: `/api/certificates/${code}/pdf`,
    student_name: fullName || me.email.split('@')[0],
    course_title: course?.title || 'Curso Legado Docente',
    hours: course?.duration_hours || 140,
  }
  mutateStore((s) => {
    if (!s.certificates.some((c) => c.user_id === me.id && c.course_id === courseId)) s.certificates.unshift(cert)
  })
  await flushStore()

  await sendTransactionalEmail({
    templateId: 'course-completed',
    to: me.email,
    data: {
      userName: cert.student_name.split(' ')[0],
      courseName: cert.course_title,
      completionDate: new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Bogota' }),
    },
    idempotencyKey: `done_${me.id}_${courseId}`,
  }).catch(() => null)
  await notifyCertificateIssued({ userId: me.id, email: me.email, name: cert.student_name, courseName: cert.course_title, certificateCode: code })

  return NextResponse.json({ certificate: cert })
}
