import { NextRequest, NextResponse } from 'next/server'
import { getRequestUser } from '@/lib/supabase/request-user'
import { sendTransactionalEmail } from '@/lib/email/transactional'

/** Aviso de seguridad: se envía a la cuenta con sesión abierta justo después de cambiar su contraseña. */
export async function POST(req: NextRequest) {
  const me = await getRequestUser(req.headers.get('authorization'))
  if (!me?.email) return NextResponse.json({ error: 'Sesión requerida' }, { status: 401 })
  const { name } = await req.json().catch(() => ({}))
  const now = new Date()
  const res = await sendTransactionalEmail({
    templateId: 'password-changed',
    to: me.email,
    data: {
      studentName: String(name || me.email.split('@')[0]).split(' ')[0],
      date: now.toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Bogota' }),
    },
    // como máximo un aviso por minuto
    idempotencyKey: `pwd_${me.id}_${now.toISOString().slice(0, 16)}`,
  })
  return NextResponse.json({ success: res.success, status: res.status })
}
