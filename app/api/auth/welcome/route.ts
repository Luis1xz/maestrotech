import { NextRequest, NextResponse } from 'next/server';
import { sendTransactionalEmail } from '@/lib/email/transactional';
import { getRequestUser } from '@/lib/supabase/request-user';
import { hydrateStore, flushStore, mutateStore, readStore } from '@/lib/platform-store-server';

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

    const studentName = String(name || email.split('@')[0] || 'Docente').split(' ')[0];

    // Una sola bienvenida por persona, aunque vuelva a entrar por el enlace de confirmación o con Google.
    await hydrateStore();
    const welcomed = (readStore() as unknown as { welcome_sent?: Record<string, string> }).welcome_sent || {};
    if (welcomed[userId]) {
      return NextResponse.json({ success: true, result: { status: 'already-sent' } });
    }

    // Enviar correo de bienvenida con clave de idempotencia única por usuario
    const result = await sendTransactionalEmail({
      templateId: 'welcome',
      to: email,
      data: {
        userName: studentName,
      },
      idempotencyKey: `welcome_${userId || email}`,
    });

    if (result.status === 'sent') {
      mutateStore((state) => {
        const st = state as unknown as { welcome_sent?: Record<string, string> };
        st.welcome_sent = { ...(st.welcome_sent || {}), [userId]: new Date().toISOString() };
      });
      await flushStore();
    }

    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.warn('[api/auth/welcome] Error enviando bienvenida:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Error enviando bienvenida' },
      { status: 500 }
    );
  }
}
