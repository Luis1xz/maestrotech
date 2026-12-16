/**
 * Lo que la persona quería hacer antes de registrarse. Se guarda en el navegador
 * para retomarlo al volver del registro, incluso si confirma la cuenta desde el correo.
 */
export type AfterAuthIntent = 'diagnostic' | 'buy_pro' | 'buy_course'

const KEY = 'ld_after_auth'
const MAX_AGE_MS = 2 * 60 * 60 * 1000

export function setAfterAuth(intent: AfterAuthIntent) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ intent, at: Date.now() }))
  } catch {
    // sin almacenamiento: se pierde solo la continuación automática
  }
}

export function peekAfterAuth(): AfterAuthIntent | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const { intent, at } = JSON.parse(raw)
    if (Date.now() - at > MAX_AGE_MS) {
      localStorage.removeItem(KEY)
      return null
    }
    return intent === 'diagnostic' || intent === 'buy_pro' || intent === 'buy_course' ? intent : null
  } catch {
    return null
  }
}

export function takeAfterAuth(): AfterAuthIntent | null {
  const intent = peekAfterAuth()
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignorar
  }
  return intent
}

/** Vista a la que hay que volver después del registro, según la intención guardada. */
export function afterAuthView(): 'exam' | 'pricing' | null {
  const intent = peekAfterAuth()
  return intent === 'diagnostic' ? 'exam' : intent === 'buy_pro' ? 'pricing' : null
}

/** Curso que la persona está comprando (para activar la matrícula correcta al volver del pago). */
const PURCHASE_KEY = 'ld_pending_purchase'

export function setPendingPurchase(courseId: string) {
  try {
    localStorage.setItem(PURCHASE_KEY, JSON.stringify({ courseId, at: Date.now() }))
  } catch {
    // ignorar
  }
}

export function getPendingPurchase(): string | null {
  try {
    const raw = localStorage.getItem(PURCHASE_KEY)
    if (!raw) return null
    const { courseId, at } = JSON.parse(raw)
    if (Date.now() - at > 24 * 60 * 60 * 1000) return null
    return typeof courseId === 'string' ? courseId : null
  } catch {
    return null
  }
}

/** Dirección a la que vuelve quien confirmó su correo con una compra pendiente de un curso. */
export function afterAuthPath(): string | null {
  return peekAfterAuth() === 'buy_course' ? '/cursos/ingles' : null
}
