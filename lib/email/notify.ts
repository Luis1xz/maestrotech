import { sendTransactionalEmail } from '@/lib/email/transactional'
import { getSupabaseAdminClient } from '@/lib/supabase/server'

const fechaHoy = () =>
  new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Bogota' })

/** Correo de la persona: el que trae el registro o, si falta, el de Supabase Auth. */
export async function resolveUserEmail(userId?: string, fallback?: string): Promise<string | null> {
  if (fallback && /@/.test(fallback) && !fallback.endsWith('@legadodocente.co')) return fallback
  if (!userId) return null
  try {
    const admin = getSupabaseAdminClient()
    const { data } = (await admin?.auth.admin.getUserById(userId)) || { data: null }
    return data?.user?.email || null
  } catch {
    return null
  }
}

/** Avisa al estudiante que su matrícula quedó activa (y, si hubo pago, que se aprobó). */
export async function notifyEnrollmentActive(opts: {
  userId?: string
  email?: string
  name?: string
  courseName?: string
  amount?: number
  reference?: string
}): Promise<void> {
  try {
    const to = await resolveUserEmail(opts.userId, opts.email)
    if (!to) return
    const userName = (opts.name || to.split('@')[0]).split(' ')[0]
    const courseName = opts.courseName || 'Ingreso a la carrera docente (140 h)'
    const key = opts.reference || `${opts.userId || to}_${courseName}`
    if (opts.amount && opts.amount > 0) {
      await sendTransactionalEmail({
        templateId: 'payment-approved',
        to,
        data: {
          userName,
          courseName,
          amount: `$${Math.round(opts.amount).toLocaleString('es-CO')} COP`,
          paymentDate: fechaHoy(),
          reference: opts.reference || '',
        },
        idempotencyKey: `pay_${key}`,
      })
    }
    await sendTransactionalEmail({
      templateId: 'enrollment-success',
      to,
      data: { userName, courseName, enrollmentDate: fechaHoy() },
      idempotencyKey: `enr_${key}`,
    })
  } catch (err) {
    console.warn('[notifyEnrollmentActive] No se pudo enviar el aviso:', err)
  }
}

/** Avisa que el certificado del curso está disponible. */
export async function notifyCertificateIssued(opts: {
  userId?: string
  email?: string
  name?: string
  courseName?: string
  certificateCode?: string
}): Promise<void> {
  try {
    const to = await resolveUserEmail(opts.userId, opts.email)
    if (!to) return
    await sendTransactionalEmail({
      templateId: 'certificate-available',
      to,
      data: {
        userName: (opts.name || to.split('@')[0]).split(' ')[0],
        courseName: opts.courseName || 'Ingreso a la carrera docente (140 h)',
        duration: '140 horas',
        certificateCode: opts.certificateCode || '',
        certificateUrl: 'https://www.legadodocente.com/aulavirtual/certificados',
      },
      idempotencyKey: `cert_${opts.certificateCode || opts.userId}`,
    })
  } catch (err) {
    console.warn('[notifyCertificateIssued] No se pudo enviar el aviso:', err)
  }
}
