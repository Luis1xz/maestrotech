import { createClient } from '@supabase/supabase-js'
import { getSupabaseAdminClient } from '@/lib/supabase/server'

/**
 * Identifica en el servidor a quien hace la petición a partir del token de Supabase
 * (cabecera Authorization: Bearer …). El rol se toma de la tabla profiles, que el usuario
 * no puede modificar (ver migración 20261211_protect_profile_role.sql), o de la lista de
 * superusuarios. Nunca de user_metadata ni de datos enviados por el navegador.
 */

export type RequestRole = 'admin' | 'instructor' | 'student'

export interface RequestUser {
  id: string
  email: string
  role: RequestRole
}

export const SUPERUSER_EMAILS = ['luisalfonso1818@gmail.com', 'patriciajhon@gmail.com', 'patriciajohnt@gmail.com']

export async function getRequestUser(authHeader: string | null): Promise<RequestUser | null> {
  const token = authHeader?.replace(/^Bearer\s+/i, '').trim()
  if (!token || token.startsWith('custom-session:')) return null

  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL)?.trim()?.replace(/\/+$/, '')
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!url || !anonKey) return null

  try {
    const sb = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
    const {
      data: { user },
    } = await sb.auth.getUser(token)
    if (!user) return null

    const email = (user.email || '').trim().toLowerCase()
    let role: RequestRole = 'student'
    if (SUPERUSER_EMAILS.includes(email) || user.app_metadata?.role === 'admin') {
      role = 'admin'
    } else {
      const admin = getSupabaseAdminClient()
      if (admin) {
        const { data } = await admin.from('profiles').select('role').eq('id', user.id).maybeSingle()
        if (data?.role === 'admin' || data?.role === 'instructor') role = data.role
      }
    }
    return { id: user.id, email, role }
  } catch {
    return null
  }
}

export const isStaff = (u: RequestUser | null) => !!u && (u.role === 'admin' || u.role === 'instructor')
