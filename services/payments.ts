import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client'
import { Payment } from '@/types/database'

/** Sesión actual para que el servidor verifique que quien consulta o confirma pagos es administrador. */
async function sessionHeaders(): Promise<Record<string, string>> {
  try {
    if (!isSupabaseConfigured()) return {}
    const { data } = await getSupabase().auth.getSession()
    const token = data?.session?.access_token
    return token ? { Authorization: `Bearer ${token}` } : {}
  } catch {
    return {}
  }
}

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

export const PAYMENT_CONFIG = {
  merchantName: 'Legado Docente Colombia',
  paymentUrl: process.env.NEXT_PUBLIC_PAYMENT_URL || 'https://checkout.nequi.wompi.co/l/4X0ger',
  defaultAmountProMonthly: 49900,
  defaultAmountProAnnual: 39900,
  supportWhatsapp: 'https://wa.me/573108924512?text=Hola,%20acabo%20de%20realizar%20mi%20pago%20para%20Legado%20Docente',
}

/** Lista de pagos (solo administradores). */
export async function getAllPayments(): Promise<PaymentRecord[]> {
  try {
    const res = await fetch('/api/payments', { cache: 'no-store', headers: await sessionHeaders() })
    if (res.ok) {
      const json = await res.json()
      if (Array.isArray(json.data)) return json.data
    }
  } catch {
    // sin red
  }
  return []
}

/** Confirma un pago pendiente: el servidor activa la matrícula y avisa al estudiante por correo. */
export async function confirmPayment(
  paymentId: string,
  confirmedBy: string = 'Superusuario Legado Docente'
): Promise<{ success: boolean; error?: string; payment?: PaymentRecord }> {
  try {
    const res = await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(await sessionHeaders()) },
      body: JSON.stringify({ action: 'confirm', payload: { paymentId, confirmedBy } }),
    })
    const json = await res.json().catch(() => ({}))
    if (res.ok && json.success) return { success: true, payment: json.data }
    return { success: false, error: json.error || 'No se pudo confirmar el pago' }
  } catch {
    return { success: false, error: 'Sin conexión con el servidor' }
  }
}

export async function getUserPayments(
  userId: string
): Promise<{ data: Payment[] | null; error: Error | null }> {
  if (!isSupabaseConfigured()) {
    return { data: [], error: null }
  }

  try {
    const client = getSupabase()
    const { data, error } = await client
      .from('payments')
      .select('*, course:courses(title, thumbnail_url)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return { data: (data as Payment[]) || [], error: null }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error al obtener pagos'
    return { data: null, error: new Error(msg) }
  }
}

export async function createPaymentOrder(params: {
  userId: string
  courseId: string
  amount: number
  currency?: string
  provider: 'wompi' | 'stripe' | 'mercadopago' | 'manual'
  providerPaymentId?: string
}): Promise<{ data: Payment | null; error: Error | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: new Error('El servicio no está disponible en este momento') }
  }

  try {
    const client = getSupabase()
    const { data, error } = await client
      .from('payments')
      .insert({
        user_id: params.userId,
        course_id: params.courseId,
        amount: params.amount,
        currency: params.currency || 'COP',
        provider: params.provider,
        provider_payment_id: params.providerPaymentId || null,
        status: 'pending',
      })
      .select()
      .single()

    if (error) throw error
    return { data: data as Payment, error: null }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error al registrar orden de pago'
    return { data: null, error: new Error(msg) }
  }
}
