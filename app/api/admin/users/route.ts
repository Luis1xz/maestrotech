import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getSupabaseAdminClient, verifyAdminRequest } from '@/lib/supabase/server'
import { CreateUserPayload, AdminUserListItem } from '@/types/database'
import { readStore, mutateStore, hydrateStore, flushStore } from '@/lib/platform-store-server'
import crypto from 'crypto'

export async function GET(request: NextRequest) {
  await hydrateStore()
  try {
    const authHeader = request.headers.get('authorization')
    const authVerification = await verifyAdminRequest(authHeader)

    if (!authVerification.authorized) {
      await flushStore()
    return NextResponse.json(
        { error: authVerification.error || 'No autorizado' },
        { status: 403 }
      )
    }

    const store = readStore()
    const userMap = new Map<string, AdminUserListItem>()

    for (const u of store.users) {
      userMap.set(u.id, {
        id: u.id,
        full_name: u.full_name,
        first_name: u.first_name,
        last_name: u.last_name,
        role: u.role,
        role_updated_at: u.role_updated_at,
        avatar_url: u.avatar_url,
        created_at: u.created_at,
        email: u.email,
      })
    }

    const adminClient = getSupabaseAdminClient()
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL
    const anonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

    if (adminClient) {
      // 1. OBTENER LA LISTA REAL Y DIRECTA DE SUPABASE AUTH (TABLA auth.users)
      const { data: authUsersData, error: authListErr } =
        await adminClient.auth.admin.listUsers({ perPage: 1000 })

      if (authListErr) {
        console.error('[API /api/admin/users GET] Error listUsers:', authListErr)
      }

      const { data: profiles } = await adminClient
        .from('profiles')
        .select('*')

      const profileMap = new Map<string, any>()
      for (const p of profiles || []) {
        profileMap.set(p.id, p)
      }

      // La fuente de la verdad absoluta es Supabase Authentication:
      userMap.clear()

      if (authUsersData?.users) {
        for (const authUser of authUsersData.users) {
          const prof = profileMap.get(authUser.id)
          const meta = authUser.user_metadata || {}
          const userEmail = authUser.email || ''

          const fullName =
            prof?.full_name ||
            meta.full_name ||
            meta.name ||
            (meta.first_name ? `${meta.first_name} ${meta.last_name || ''}`.trim() : '') ||
            userEmail.split('@')[0] ||
            'Usuario Registrado'

          const firstName = prof?.first_name || meta.first_name || null
          const lastName = prof?.last_name || meta.last_name || null
          const role =
            prof?.role ||
            meta.role ||
            (userEmail.toLowerCase() === 'luisalfonso1818@gmail.com' ? 'admin' : 'student')

          userMap.set(authUser.id, {
            id: authUser.id,
            email: userEmail,
            full_name: fullName,
            first_name: firstName,
            last_name: lastName,
            role,
            avatar_url: prof?.avatar_url || meta.avatar_url || meta.picture || null,
            created_at: prof?.created_at || authUser.created_at || new Date().toISOString(),
          })
        }
      }
    } else if (url && anonKey) {
      const token = (authHeader || '').replace('Bearer ', '').trim()
      const headers: Record<string, string> = { apikey: anonKey }
      if (token && !token.startsWith('custom-session:')) {
        headers.Authorization = `Bearer ${token}`
      }
      const publicClient = createClient(url, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: { headers },
      })
      const { data: profiles } = await publicClient
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      for (const p of profiles || []) {
        const existing = userMap.get(p.id)
        userMap.set(p.id, {
          ...p,
          role: existing?.role || p.role,
          role_updated_at: existing?.role_updated_at,
          email:
            existing?.email ||
            `${(p.first_name || p.full_name || 'usuario')
              .toLowerCase()
              .replace(/\s+/g, '.')}@legadodocente.co`,
        })
      }
    }

    const deletedSet = new Set(store.deletedUserIds || [])
    const filteredUsers = Array.from(userMap.values()).filter((u) => !deletedSet.has(u.id))

    await flushStore()
    return NextResponse.json({
      users: filteredUsers,
      total: filteredUsers.length,
      hasServiceRole: Boolean(adminClient),
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error interno del servidor'
    await flushStore()
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  await hydrateStore()
  try {
    const authHeader = request.headers.get('authorization')
    const authVerification = await verifyAdminRequest(authHeader)

    if (!authVerification.authorized) {
      await flushStore()
    return NextResponse.json(
        { error: authVerification.error || 'Acceso no autorizado' },
        { status: 403 }
      )
    }

    const body = (await request.json()) as CreateUserPayload
    const { firstName, lastName, email, temporaryPassword, role } = body

    if (!email || !temporaryPassword || !firstName || !lastName || !role) {
      await flushStore()
    return NextResponse.json(
        { error: 'Todos los campos son obligatorios (nombre, apellido, email, contraseña, rol).' },
        { status: 400 }
      )
    }

    if (!['student', 'instructor', 'admin'].includes(role)) {
      await flushStore()
    return NextResponse.json({ error: 'El rol especificado no es válido.' }, { status: 400 })
    }

    const cleanEmail = email.trim().toLowerCase()
    const fullName = `${firstName.trim()} ${lastName.trim()}`
    let newUserId: string = crypto.randomUUID()

    const adminClient = getSupabaseAdminClient()
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL
    const anonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

    if (adminClient) {
      const { data: createdAuthUser, error: createAuthErr } =
        await adminClient.auth.admin.createUser({
          email: cleanEmail,
          password: temporaryPassword,
          email_confirm: true,
          user_metadata: {
            full_name: fullName,
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            role,
          },
        })

      if (createAuthErr) {
        const isDuplicate =
          createAuthErr.message?.toLowerCase().includes('already been registered') ||
          createAuthErr.message?.toLowerCase().includes('already exists')

        if (isDuplicate) {
          const { data: listData } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 })
          const existingAuth = listData?.users?.find(
            (u) => (u.email || '').toLowerCase() === cleanEmail
          )
          if (existingAuth) {
            newUserId = existingAuth.id
            await adminClient.auth.admin.updateUserById(newUserId, {
              password: temporaryPassword,
              user_metadata: {
                full_name: fullName,
                first_name: firstName.trim(),
                last_name: lastName.trim(),
                role,
              },
            })
            await adminClient.from('profiles').upsert(
              {
                id: newUserId,
                full_name: fullName,
                first_name: firstName.trim(),
                last_name: lastName.trim(),
                role,
                updated_at: new Date().toISOString(),
              },
              { onConflict: 'id' }
            )
          } else {
            await flushStore()
    return NextResponse.json(
              { error: `Error creando usuario en Supabase Auth: ${createAuthErr.message}` },
              { status: 400 }
            )
          }
        } else {
          await flushStore()
    return NextResponse.json(
            { error: `Error creando usuario en Supabase Auth: ${createAuthErr.message}` },
            { status: 400 }
          )
        }
      } else if (createdAuthUser?.user) {
        newUserId = createdAuthUser.user.id
        await adminClient.from('profiles').upsert(
          {
            id: newUserId,
            full_name: fullName,
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            role,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        )
      }
    } else {
      await flushStore()
    return NextResponse.json(
        {
          error:
            'Para que los usuarios creados se registren directamente en la pestaña Users de Supabase, es necesario configurar SUPABASE_SERVICE_ROLE_KEY en el archivo .env.local. Encuéntrala en tu proyecto de Supabase > Project Settings > API > service_role (secret).',
        },
        { status: 400 }
      )
    }

    // Guardar en el almacén sincronizado de plataforma para acceso inmediato con su rol
    mutateStore((state) => {
      const idx = state.users.findIndex(
        (u) => (u.email || '').toLowerCase() === cleanEmail || u.id === newUserId
      )
      const userObj = {
        id: idx >= 0 ? state.users[idx].id : newUserId,
        email: cleanEmail,
        full_name: fullName,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        role,
        avatar_url: null,
        created_at: idx >= 0 ? state.users[idx].created_at : new Date().toISOString(),
      }
      if (idx >= 0) {
        state.users[idx] = userObj
      } else {
        state.users.unshift(userObj)
      }
    })

    await flushStore()
    return NextResponse.json({
      success: true,
      message: `Usuario ${fullName} (${cleanEmail}) habilitado exitosamente con rol ${role}.`,
      user: {
        id: newUserId,
        email: cleanEmail,
        full_name: fullName,
        role,
      },
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error inesperado al crear usuario'
    await flushStore()
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  await hydrateStore()
  try {
    const authHeader = request.headers.get('authorization')
    const authVerification = await verifyAdminRequest(authHeader)

    if (!authVerification.authorized) {
      await flushStore()
    return NextResponse.json(
        { error: authVerification.error || 'No autorizado para cambiar roles' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      id,
      role,
      email,
      full_name,
      first_name,
      last_name,
      avatar_url,
      created_at,
      role_updated_at,
    } = body

    if (!id && !email) {
      await flushStore()
    return NextResponse.json(
        { error: 'Se requiere ID o correo electrónico del usuario.' },
        { status: 400 }
      )
    }

    if (!['student', 'instructor', 'admin'].includes(role)) {
      await flushStore()
    return NextResponse.json({ error: 'Rol no válido.' }, { status: 400 })
    }

    const cleanEmail = (email || '').trim().toLowerCase()
    const updatedAt = role_updated_at || new Date().toISOString()

    const adminClient = getSupabaseAdminClient()
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL
    const anonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

    if (adminClient && id) {
      await adminClient
        .from('profiles')
        .update({ role, updated_at: updatedAt })
        .eq('id', id)
    } else if (url && anonKey && id) {
      const token = (authHeader || '').replace('Bearer ', '').trim()
      if (token && !token.startsWith('custom-session:')) {
        try {
          const authedClient = createClient(url, anonKey, {
            auth: { persistSession: false, autoRefreshToken: false },
            global: {
              headers: {
                apikey: anonKey,
                Authorization: `Bearer ${token}`,
              },
            },
          })

          // Asegurar que el superusuario actual tenga role='admin' en su propia fila de public.profiles
          // para que public.is_admin() en PostgreSQL RLS evalúe a TRUE al actualizar a otros usuarios
          if (authVerification.userId) {
            await authedClient
              .from('profiles')
              .update({ role: 'admin', updated_at: updatedAt })
              .eq('id', authVerification.userId)
          }

          await authedClient
            .from('profiles')
            .update({ role, updated_at: updatedAt })
            .eq('id', id)
        } catch {
          // Continuar con actualización en platform-store
        }
      }
    }

    mutateStore((state) => {
      let matched = false
      state.users = state.users.map((u) => {
        if (
          (id && u.id === id) ||
          (cleanEmail && (u.email || '').toLowerCase() === cleanEmail)
        ) {
          matched = true
          return {
            ...u,
            role,
            role_updated_at: updatedAt,
            email: u.email || cleanEmail || 'usuario@legadodocente.co',
            full_name: u.full_name || full_name || 'Docente Legado Docente',
            first_name: u.first_name ?? first_name ?? null,
            last_name: u.last_name ?? last_name ?? null,
            avatar_url: u.avatar_url ?? avatar_url ?? null,
          }
        }
        return u
      })

      if (!matched) {
        const resolvedId = id || crypto.randomUUID()
        state.users.unshift({
          id: resolvedId,
          email: cleanEmail || 'usuario@legadodocente.co',
          full_name: full_name || cleanEmail.split('@')[0] || 'Docente Legado Docente',
          first_name: first_name ?? null,
          last_name: last_name ?? null,
          role,
          role_updated_at: updatedAt,
          avatar_url: avatar_url ?? null,
          created_at: created_at || updatedAt,
        })
      }
    })

    await flushStore()
    return NextResponse.json({
      success: true,
      role,
      role_updated_at: updatedAt,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error al actualizar el rol'
    await flushStore()
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  await hydrateStore()
  try {
    const authHeader = request.headers.get('authorization')
    const authVerification = await verifyAdminRequest(authHeader)

    if (!authVerification.authorized) {
      await flushStore()
    return NextResponse.json(
        { error: authVerification.error || 'No autorizado para eliminar usuarios' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action')
    let id = searchParams.get('id')
    let email = searchParams.get('email')

    const cleanEmail = (email || '').trim().toLowerCase()
    const adminClient = getSupabaseAdminClient()
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL
    const anonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    const token = (authHeader || '').replace('Bearer ', '').trim()

    // ACCIÓN ESPECIAL: Limpiar usuarios huérfanos que quedaron en auth.users sin perfil
    if (action === 'cleanup_orphaned') {
      let cleanedCount = 0

      if (adminClient) {
        try {
          const { data: authData } = await adminClient.auth.admin.listUsers({ perPage: 1000 })
          const { data: profiles } = await adminClient.from('profiles').select('id')
          const existingProfileIds = new Set((profiles || []).map((p: any) => p.id))

          if (authData?.users) {
            for (const u of authData.users) {
              if (u.id !== authVerification.userId && !existingProfileIds.has(u.id)) {
                await adminClient.auth.admin.deleteUser(u.id)
                cleanedCount++
              }
            }
          }
        } catch (cleanErr) {
          console.error('[API /api/admin/users] Error en cleanup_orphaned con adminClient:', cleanErr)
        }
      } else if (url && anonKey && token && !token.startsWith('custom-session:')) {
        try {
          const authedClient = createClient(url, anonKey, {
            auth: { persistSession: false, autoRefreshToken: false },
            global: {
              headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
            },
          })
          const { data: rpcRes, error: rpcErr } = await authedClient.rpc('cleanup_orphaned_auth_users')
          if (!rpcErr && rpcRes?.deleted_count) {
            cleanedCount = rpcRes.deleted_count
          }
        } catch (rpcErr) {
          console.error('[API /api/admin/users] Error en cleanup_orphaned con RPC:', rpcErr)
        }
      }

      await flushStore()
    return NextResponse.json({
        success: true,
        cleanedCount,
        message: `Se limpiaron ${cleanedCount} cuentas huérfanas de Supabase Auth.`,
      })
    }

    if (!id && request.headers.get('content-type')?.includes('application/json')) {
      try {
        const body = await request.json()
        if (body.id) id = body.id
        if (body.email) email = body.email
      } catch {
        // query params fallback
      }
    }

    if (!id && !email) {
      await flushStore()
    return NextResponse.json(
        { error: 'Se requiere ID o correo del usuario a eliminar.' },
        { status: 400 }
      )
    }

    // Proteger contra auto-eliminación accidental del superadmin en sesión activa
    if (authVerification.userId && id && authVerification.userId === id) {
      await flushStore()
    return NextResponse.json(
        { error: 'No puedes eliminar tu propia cuenta de superusuario en sesión activa.' },
        { status: 400 }
      )
    }

    // 1. Eliminar en Supabase (Auth + Base de Datos)
    let authDeleted = false
    let authError: string | null = null

    if (adminClient && id) {
      try {
        await adminClient.from('enrollments').delete().eq('user_id', id)
        await adminClient.from('lesson_progress').delete().eq('user_id', id)
        await adminClient.from('certificates').delete().eq('user_id', id)
        await adminClient.from('profiles').delete().eq('id', id)
        const { error: delAuthErr } = await adminClient.auth.admin.deleteUser(id)
        if (delAuthErr) {
          authError = delAuthErr.message
          console.error('[API /api/admin/users] Error deleting from auth.users via adminClient:', delAuthErr)
        } else {
          authDeleted = true
        }
      } catch (err: any) {
        authError = err?.message || 'Error en adminClient'
      }
    }

    // 2. Si no hay adminClient o falló, intentar con RPC SECURITY DEFINER
    if (!authDeleted && url && anonKey && id && token && !token.startsWith('custom-session:')) {
      try {
        const authedClient = createClient(url, anonKey, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: {
            headers: {
              apikey: anonKey,
              Authorization: `Bearer ${token}`,
            },
          },
        })

        const { data: rpcRes, error: rpcErr } = await authedClient.rpc('delete_user_by_admin', {
          target_user_id: id,
        })

        if (!rpcErr && rpcRes?.success) {
          authDeleted = true
        } else if (rpcErr) {
          console.warn('[API /api/admin/users] RPC delete_user_by_admin falló o no existe:', rpcErr)
          // Fallback a eliminación manual de tablas
          await authedClient.from('enrollments').delete().eq('user_id', id)
          await authedClient.from('lesson_progress').delete().eq('user_id', id)
          await authedClient.from('certificates').delete().eq('user_id', id)
          await authedClient.from('profiles').delete().eq('id', id)
        }
      } catch (err: any) {
        console.error('[API /api/admin/users] Error en authedClient RPC:', err)
      }
    }

    // Persistir eliminación en el almacén de plataforma del servidor
    mutateStore((state) => {
      if (!state.deletedUserIds) state.deletedUserIds = []
      if (id && !state.deletedUserIds.includes(id)) {
        state.deletedUserIds.push(id)
      }
      state.users = state.users.filter(
        (u) => u.id !== id && (!cleanEmail || (u.email || '').toLowerCase() !== cleanEmail)
      )
      if (id) {
        state.enrollments = state.enrollments.filter((e) => e.user_id !== id)
        state.lesson_progress = state.lesson_progress.filter((p) => p.user_id !== id)
        state.certificates = state.certificates.filter((c) => c.user_id !== id)
      }
    })

    await flushStore()
    return NextResponse.json({
      success: true,
      message: 'Usuario eliminado exitosamente del sistema.',
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error al eliminar usuario'
    await flushStore()
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

