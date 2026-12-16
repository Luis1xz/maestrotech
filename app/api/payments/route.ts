import { DEFAULT_COURSE_SLUG } from '@/lib/routes'
import { NextRequest, NextResponse } from 'next/server'
import { readStore, mutateStore, hydrateStore, flushStore } from '@/lib/platform-store-server'
import { getRequestUser } from '@/lib/supabase/request-user'
import { verifyWompiTransaction } from '@/lib/payments/wompi'
import { notifyEnrollmentActive } from '@/lib/email/notify'

export interface PaymentRecord {
  id: string
  userId: string
  userEmail: string
  userName: string
  courseId: string
  courseTitle: string
  planName?: string
  amount: number
  currency: string
  reference: string
  provider: 'wompi'
  status: 'pending' | 'completed' | 'rejected'
  createdAt: string
  confirmedAt?: string
  confirmedBy?: string
  notes?: string
}

// Los pagos se guardan en el estado de la plataforma (persistido en Supabase).
type StoreWithPayments = { payment_records?: PaymentRecord[] }
function paymentsOf(state: unknown): PaymentRecord[] {
  const st = state as StoreWithPayments
  if (!st.payment_records) st.payment_records = []
  return st.payment_records
}

export async function GET(req: NextRequest) {
  await hydrateStore()
  // La lista de pagos (nombres y correos) es solo para administradores.
  const me = await getRequestUser(req.headers.get('authorization'))
  if (me?.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Solo administradores' }, { status: 403 })
  }
  await flushStore()
    return NextResponse.json({
    success: true,
    data: paymentsOf(readStore()),
  })
}

export async function POST(req: NextRequest) {
  await hydrateStore()
  try {
    const body = await req.json()
    const { action, payload } = body

    if (action === 'create') {
      const newPayment: PaymentRecord = {
        id: `pay_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        userId: payload.userId || 'guest_user',
        userEmail: payload.userEmail || '',
        userName: payload.userName || 'Docente Aspirante',
        courseId: payload.courseId || 'plan_pro',
        courseTitle: payload.courseTitle || 'Plan Docente Pro Legado Docente',
        planName: payload.planName || 'Docente Pro',
        amount: payload.amount || 39900,
        currency: 'COP',
        reference: String(payload.reference || ''),
        provider: 'wompi',
        status: 'pending',
        createdAt: new Date().toISOString(),
        notes: payload.notes || 'Comprobante reportado por el estudiante',
      }

      mutateStore((state) => {
        paymentsOf(state).unshift(newPayment)
      })

      await flushStore()
    return NextResponse.json({
        success: true,
        data: newPayment,
      })
    }

    if (action === 'confirm') {
      // Confirmar un pago manual (y matricular) es solo para administradores.
      const me = await getRequestUser(req.headers.get('authorization'))
      if (me?.role !== 'admin') {
        return NextResponse.json({ success: false, error: 'Solo un administrador puede confirmar pagos' }, { status: 403 })
      }
      const { paymentId, confirmedBy } = payload
      if (!paymentsOf(readStore()).some((p) => p.id === paymentId)) {
        await flushStore()
        return NextResponse.json({ success: false, error: 'Pago no encontrado' }, { status: 404 })
      }

      // Confirmar el pago y activar la matrícula en un solo cambio (con control de versión)
      const confirmedAt = new Date().toISOString()
      const state = mutateStore((state) => {
        const p = paymentsOf(state).find((x) => x.id === paymentId)
        if (!p) return
        p.status = 'completed'
        p.confirmedAt = confirmedAt
        p.confirmedBy = confirmedBy || 'Superusuario Legado Docente'
        const existingEnroll = state.enrollments.find((e) => e.user_id === p.userId && e.course_id === p.courseId)
        if (existingEnroll) {
          existingEnroll.status = 'active'
        } else {
          state.enrollments.unshift({
            id: `enr_pay_${paymentId}`,
            user_id: p.userId,
            course_id: p.courseId,
            enrolled_at: confirmedAt,
            status: 'active',
            student_name: p.userName,
            student_email: p.userEmail,
          })
        }
      })
      const payment = paymentsOf(state).find((x) => x.id === paymentId)!
      const list = paymentsOf(state)
      const idx = list.findIndex((x) => x.id === paymentId)

      await flushStore()
      await notifyEnrollmentActive({
        userId: payment.userId,
        email: payment.userEmail,
        name: payment.userName,
        courseName: payment.courseTitle,
        amount: payment.amount,
        reference: payment.reference || payment.id,
      })
      return NextResponse.json({
        success: true,
        data: list[idx],
        message: 'Pago confirmado y estudiante matriculado con éxito',
      })
    }

    if (action === 'auto_enroll_payment') {
      let { userEmail, userId, userName, reference, courseId, secretKey } = payload

      // SEGURIDAD: Se auto-activa si:
      // 1. Proviene de un Webhook autenticado con secretKey
      // 2. O la API en vivo de Wompi confirma que la transacción está APROBADA (status === 'APPROVED')
      // SEGURIDAD: se activa solo si (1) lo pide el webhook con el secreto configurado en el servidor
      // o (2) Wompi confirma en vivo que la transacción está APROBADA y por el monto mínimo.
      let isVerifiedByGateway = Boolean(
        secretKey && process.env.PAYMENT_WEBHOOK_SECRET && secretKey === process.env.PAYMENT_WEBHOOK_SECRET
      )
      let transactionAmount = 0
      let transactionConfirmedBy: string | undefined = undefined

      if (reference) {
        const check = await verifyWompiTransaction(reference)
        if (check.approved) {
          isVerifiedByGateway = true
          transactionConfirmedBy = 'Verificado en vivo con Wompi'
          if (check.email && !userEmail) userEmail = check.email
        } else if (!isVerifiedByGateway) {
          isVerifiedByGateway = false
        }
        transactionAmount = check.amount
      }

      mutateStore((state) => {
        let targetUserId = userId
        if (!targetUserId && userEmail) {
          const found = state.users.find(
            (u) => Boolean(u.email) && u.email!.toLowerCase() === userEmail.toLowerCase()
          )
          if (found) {
            targetUserId = found.id
          } else {
            targetUserId = `usr_${Date.now()}`
            state.users.push({
              id: targetUserId,
              email: userEmail,
              full_name: userName || userEmail.split('@')[0],
              first_name: (userName || userEmail).split(' ')[0],
              last_name: '',
              role: 'student',
              avatar_url: null,
              created_at: new Date().toISOString(),
            })
          }
        }

        if (!targetUserId) targetUserId = 'guest_user'

        // Una transacción solo puede activar la matrícula de una persona.
        const refUsedByOther = Boolean(reference) && state.enrollments.some(
          (e) => (e as { payment_ref?: string }).payment_ref === reference && e.user_id !== targetUserId
        )
        if (refUsedByOther) isVerifiedByGateway = false

        let enrolledCourse: { id: string; title: string } | null = null
        // Solo matricular si está verificado por pasarela/administrador
        if (isVerifiedByGateway) {
          // Un pago activa un solo curso: el elegido, el que cuesta exactamente lo pagado o, si no, el curso de 140 horas.
          const specific = courseId && courseId !== 'all' && courseId !== 'plan_pro'
          const byPrice = !specific && transactionAmount > 0
            ? state.courses.filter((c) => Number(c.price) > 0 && Number(c.price) === transactionAmount)
            : []
          let coursesToEnroll = specific
            ? state.courses.filter((c) => c.id === courseId)
            : byPrice.length === 1
              ? byPrice
              : state.courses.filter((c) => c.slug === DEFAULT_COURSE_SLUG)
          // El monto debe cubrir el valor del curso (salvo confirmación del administrador o del webhook firmado).
          const paidByGatewayOnly = !(secretKey && process.env.PAYMENT_WEBHOOK_SECRET && secretKey === process.env.PAYMENT_WEBHOOK_SECRET)
          if (paidByGatewayOnly && transactionAmount > 0) {
            coursesToEnroll = coursesToEnroll.filter((c) => !(Number(c.price) > 0) || transactionAmount >= Number(c.price))
          }

          if (coursesToEnroll[0]) enrolledCourse = { id: coursesToEnroll[0].id, title: coursesToEnroll[0].title }
          for (const c of coursesToEnroll) {
            const existing = state.enrollments.find(
              (e) => e.user_id === targetUserId && e.course_id === c.id
            )
            if (existing) {
              existing.status = 'active'
            } else {
              state.enrollments.unshift({
                id: `enr_${Date.now()}_${c.id.slice(0, 4)}`,
                user_id: targetUserId,
                course_id: c.id,
                enrolled_at: new Date().toISOString(),
                status: 'active',
                student_name: userName || userEmail || 'Estudiante Matriculado',
                student_email: userEmail,
                payment_ref: reference || undefined,
              } as typeof state.enrollments[number])
            }
          }
        }

        // Registrar el pago en la lista de pagos para el Superusuario
        const paymentRecord: PaymentRecord = {
          id: `pay_${Date.now()}`,
          userId: targetUserId,
          userEmail: userEmail || '',
          userName: userName || 'Docente Aspirante',
          courseId: enrolledCourse?.id || courseId || 'plan_pro',
          courseTitle: enrolledCourse?.title || 'Plan Docente Pro',
          planName: enrolledCourse?.title || 'Docente Pro',
          amount: transactionAmount,
          currency: 'COP',
          reference: reference || '',
          provider: 'wompi',
          status: isVerifiedByGateway ? 'completed' : 'pending',
          createdAt: new Date().toISOString(),
          confirmedAt: isVerifiedByGateway ? new Date().toISOString() : undefined,
          confirmedBy: isVerifiedByGateway
            ? transactionConfirmedBy || 'Webhook de Wompi'
            : undefined,
          notes: isVerifiedByGateway
            ? (transactionConfirmedBy || 'Confirmado automáticamente por Wompi')
            : 'Comprobante reportado. Requiere confirmación del superusuario.',
        }
        paymentsOf(state).unshift(paymentRecord)
      })

      await flushStore()
      if (isVerifiedByGateway) {
        await notifyEnrollmentActive({
          userId: userId || undefined,
          email: userEmail,
          name: userName,
          amount: transactionAmount,
          reference: reference || undefined,
        })
      }
      return NextResponse.json({
        success: true,
        verified: isVerifiedByGateway,
        message: isVerifiedByGateway
          ? 'Pago verificado y matrícula activada automáticamente'
          : 'Comprobante registrado. Queda en cola de verificación del Administrador.',
      })
    }

    await flushStore()
    return NextResponse.json({ success: false, error: 'Acción no soportada' }, { status: 400 })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error al procesar el pago'
    await flushStore()
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
