import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client'
import { Profile, UserRole } from '@/types/database'
import { DEMO_PROFILE } from './demo-data'
import { fetchPlatformState, mutatePlatformState } from '@/lib/platform-state-client'

export async function getProfile(
  userId: string,
  emailHint?: string
): Promise<{ data: Profile | null; error: Error | null; isDemo?: boolean }> {
  try {
    const state = await fetchPlatformState()
    const cleanEmail = (emailHint || '').trim().toLowerCase()
    const stateUser = (state?.users || []).find(
      (u) => u.id === userId || (cleanEmail && (u.email || '').toLowerCase() === cleanEmail)
    )

    let dbProfile: Profile | null = null
    if (isSupabaseConfigured()) {
      try {
        const client = getSupabase()
        const { data, error } = await client
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle()

        if (!error && data) {
          dbProfile = data as Profile
        }
      } catch {
        // Fallback to stateUser
      }
    }

    if (dbProfile || stateUser || cleanEmail === 'luisalfonso1818@gmail.com') {
      const isKnownAdmin =
        ['luisalfonso1818@gmail.com', 'patriciajhon@gmail.com', 'patriciajohnt@gmail.com'].includes(cleanEmail)

      const resolvedRole: UserRole = isKnownAdmin
        ? 'admin'
        : dbProfile?.role || stateUser?.role || 'student'

      const merged: Profile = {
        id: userId,
        full_name: dbProfile?.full_name || stateUser?.full_name || 'Docente Legado Docente',
        first_name: dbProfile?.first_name || stateUser?.first_name || null,
        last_name: dbProfile?.last_name || stateUser?.last_name || null,
        role: resolvedRole,
        avatar_url: dbProfile?.avatar_url || stateUser?.avatar_url || null,
        created_at: dbProfile?.created_at || stateUser?.created_at || new Date().toISOString(),
      }

      // Sincronizar rol hacia public.profiles cuando el propio usuario inicia sesión (permitido por RLS auth.uid() = id)
      if (isSupabaseConfigured() && dbProfile && dbProfile.role !== resolvedRole) {
        try {
          const client = getSupabase()
          await client
            .from('profiles')
            .update({ role: resolvedRole, updated_at: new Date().toISOString() })
            .eq('id', userId)
        } catch {
          // Ignore RLS/network errors
        }
      }

      // Registrar en state.users si aún no estaba o si faltaba su correo real
      if (!stateUser || (cleanEmail && stateUser.email !== cleanEmail) || stateUser.role !== resolvedRole) {
        await mutatePlatformState('upsert_user', {
          ...merged,
          email: cleanEmail || stateUser?.email || 'usuario@legadodocente.co',
          role_updated_at: stateUser?.role_updated_at,
        })
      }

      return { data: merged, error: null, isDemo: false }
    }

    if (!isSupabaseConfigured()) {
      return { data: { ...DEMO_PROFILE, id: userId }, error: null, isDemo: true }
    }

    return { data: null, error: null, isDemo: false }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error al obtener perfil'
    return { data: null, error: new Error(msg) }
  }
}

export async function updateProfile(
  userId: string,
  updates: Partial<Omit<Profile, 'id' | 'created_at'>>
): Promise<{ data: Profile | null; error: Error | null }> {
  try {
    let dbUpdated: Profile | null = null
    if (isSupabaseConfigured()) {
      try {
        const client = getSupabase()
        const { data } = await client
          .from('profiles')
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq('id', userId)
          .select()
          .single()
        if (data) dbUpdated = data as Profile
      } catch {
        // Continue to platform-state
      }
    }

    const state = await fetchPlatformState()
    const existing = (state?.users || []).find((u) => u.id === userId)

    const updatedUser = {
      id: userId,
      email: existing?.email || 'usuario@legadodocente.co',
      full_name: updates.full_name || existing?.full_name || dbUpdated?.full_name || 'Usuario',
      first_name: updates.first_name ?? existing?.first_name ?? null,
      last_name: updates.last_name ?? existing?.last_name ?? null,
      role: (updates.role || existing?.role || dbUpdated?.role || 'student') as UserRole,
      role_updated_at: existing?.role_updated_at,
      avatar_url: updates.avatar_url ?? existing?.avatar_url ?? null,
      created_at: existing?.created_at || new Date().toISOString(),
    }

    await mutatePlatformState('upsert_user', updatedUser)

    return {
      data: {
        id: updatedUser.id,
        full_name: updatedUser.full_name,
        first_name: updatedUser.first_name,
        last_name: updatedUser.last_name,
        role: updatedUser.role,
        avatar_url: updatedUser.avatar_url,
        created_at: updatedUser.created_at,
      },
      error: null,
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error al actualizar perfil'
    return { data: null, error: new Error(msg) }
  }
}

export async function ensureProfile(
  userId: string,
  initialData: {
    email?: string
    full_name?: string
    first_name?: string
    last_name?: string
    avatar_url?: string
    role?: 'student' | 'instructor' | 'admin'
  }
): Promise<{ data: Profile | null; error: Error | null }> {
  try {
    const cleanEmail = (initialData.email || '').trim().toLowerCase()
    const state = await fetchPlatformState()
    const stateUser = (state?.users || []).find(
      (u) => u.id === userId || (cleanEmail && (u.email || '').toLowerCase() === cleanEmail)
    )

    let resolvedRole: UserRole = stateUser?.role || initialData.role || 'student'
    if (['luisalfonso1818@gmail.com', 'patriciajhon@gmail.com', 'patriciajohnt@gmail.com'].includes(cleanEmail)) {
      resolvedRole = 'admin'
    }

    const fullName =
      stateUser?.full_name ||
      initialData.full_name ||
      `${initialData.first_name || ''} ${initialData.last_name || ''}`.trim() ||
      'Docente Legado Docente'

    if (isSupabaseConfigured()) {
      try {
        const client = getSupabase()
        const { data: existing } = await client
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle()

        if (existing) {
          resolvedRole =
            ['luisalfonso1818@gmail.com', 'patriciajhon@gmail.com', 'patriciajohnt@gmail.com'].includes(cleanEmail)
              ? 'admin'
              : existing.role || 'student'

          if (existing.role !== resolvedRole) {
            await client
              .from('profiles')
              .update({ role: resolvedRole, updated_at: new Date().toISOString() })
              .eq('id', userId)
          }
        } else {
          await client.from('profiles').insert({
            id: userId,
            full_name: fullName,
            first_name: initialData.first_name || null,
            last_name: initialData.last_name || null,
            avatar_url: initialData.avatar_url || null,
            role: resolvedRole,
          })
        }
      } catch {
        // Fallback to platform-state
      }
    }

    const userRecord = {
      id: userId,
      email: cleanEmail || stateUser?.email || 'usuario@legadodocente.co',
      full_name: fullName,
      first_name: initialData.first_name || stateUser?.first_name || null,
      last_name: initialData.last_name || stateUser?.last_name || null,
      role: resolvedRole,
      role_updated_at: stateUser?.role_updated_at,
      avatar_url: initialData.avatar_url || stateUser?.avatar_url || null,
      created_at: stateUser?.created_at || new Date().toISOString(),
    }

    await mutatePlatformState('upsert_user', userRecord)

    return {
      data: {
        id: userRecord.id,
        full_name: userRecord.full_name,
        first_name: userRecord.first_name,
        last_name: userRecord.last_name,
        role: userRecord.role,
        avatar_url: userRecord.avatar_url,
        created_at: userRecord.created_at,
      },
      error: null,
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error al asegurar perfil'
    return { data: null, error: new Error(msg) }
  }
}
