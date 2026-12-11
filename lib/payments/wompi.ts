/**
 * Verificación de pagos contra la API de Wompi. Ninguna matrícula se activa solo porque el
 * navegador o un aviso sin firma digan «APPROVED»: se consulta la transacción en Wompi.
 */

/** Monto mínimo aceptado (COP) para activar el plan pago. Configurable con PAYMENT_MIN_AMOUNT. */
export const PAYMENT_MIN_AMOUNT = Number(process.env.PAYMENT_MIN_AMOUNT || 39900)

export interface WompiCheck {
  approved: boolean
  amount: number
  email?: string
  reference?: string
}

export async function verifyWompiTransaction(transactionId?: string | null): Promise<WompiCheck> {
  const id = String(transactionId || '').trim()
  if (!id || !/^[\w-]+$/.test(id)) return { approved: false, amount: 0 }
  const base = process.env.WOMPI_API_URL || 'https://production.wompi.co/v1'
  try {
    const res = await fetch(`${base}/transactions/${encodeURIComponent(id)}`, {
      headers: process.env.WOMPI_PUBLIC_KEY ? { Authorization: `Bearer ${process.env.WOMPI_PUBLIC_KEY}` } : {},
      cache: 'no-store',
    })
    if (!res.ok) return { approved: false, amount: 0 }
    const json = await res.json()
    const tx = json?.data
    const amount = tx?.amount_in_cents ? Math.round(tx.amount_in_cents / 100) : 0
    return {
      approved: tx?.status === 'APPROVED' && amount >= PAYMENT_MIN_AMOUNT,
      amount,
      email: tx?.customer_email || undefined,
      reference: tx?.reference || undefined,
    }
  } catch {
    return { approved: false, amount: 0 }
  }
}
