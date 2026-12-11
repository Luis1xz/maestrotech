import { NextRequest, NextResponse } from 'next/server';
import { sendTransactionalEmail } from '@/lib/email/transactional';
import { getRequestUser } from '@/lib/supabase/request-user';

export async function POST(req: NextRequest) {
  try {
    // Solo se envía a la cuenta que tiene la sesión abierta (evita usar el formulario para enviar spam).
    const me = await getRequestUser(req.headers.get('authorization'));
    if (!me) {
      return NextResponse.json({ success: false, error: 'Sesión requerida' }, { status: 401 });
    }
    const body = await req.json();
    const { name } = body || {};
    const userId = me.id;
    const email = me.email;

    if (!email) {
      return NextResponse.json({ success: false, error: 'Email requerido' }, { status: 400 });
    }

    const studentName = name || email.split('@')[0] || 'Docente';

    // Enviar correo de bienvenida con clave de idempotencia única por usuario
    const result = await sendTransactionalEmail({
      templateId: 'welcome',
      to: email,
      data: {
        userName: studentName,
      },
      idempotencyKey: `welcome_${userId || email}`,
    });

    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.warn('[api/auth/welcome] Error enviando bienvenida:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Error enviando bienvenida' },
      { status: 500 }
    );
  }
}
