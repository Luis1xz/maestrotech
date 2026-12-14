import { NextRequest, NextResponse } from 'next/server'
import { getRequestUser } from '@/lib/supabase/request-user'
import { getSupabaseAdminClient } from '@/lib/supabase/server'
import { hydrateStore, readStore } from '@/lib/platform-store-server'
import { hasCourseAccess, courseIdOfStoragePath, storagePathFromUrl } from '@/lib/access'

/**
 * Entrega un enlace temporal a un video o PDF del curso (bucket privado course-materials).
 * Solo para el equipo o para quien tiene matrícula activa en el curso dueño del archivo.
 */
export async function POST(req: NextRequest) {
  const me = await getRequestUser(req.headers.get('authorization'))
  if (!me) return NextResponse.json({ error: 'Inicie sesión para ver este contenido.' }, { status: 401 })

  const body = await req.json().catch(() => ({}))
  const raw = typeof body.path === 'string' ? body.path.trim() : ''
  const path = (raw.startsWith('http') ? storagePathFromUrl(raw) : raw)?.replace(/^\/+/, '')
  if (!path || path.includes('..')) return NextResponse.json({ error: 'Archivo no válido.' }, { status: 400 })

  await hydrateStore()
  const courseId = courseIdOfStoragePath(path)
  if (!hasCourseAccess(readStore(), me, courseId)) {
    return NextResponse.json({ error: 'Este contenido es exclusivo para estudiantes matriculados en el curso.' }, { status: 403 })
  }

  const admin = getSupabaseAdminClient()
  if (!admin) return NextResponse.json({ error: 'El servicio de archivos no está disponible.' }, { status: 503 })
  const isVideo = path.startsWith('videos/') || /\.(mp4|webm|mov|ogg)$/i.test(path)
  const { data, error } = await admin.storage.from('course-materials').createSignedUrl(path, isVideo ? 4 * 3600 : 3600)
  if (error || !data?.signedUrl) return NextResponse.json({ error: 'No se encontró el archivo.' }, { status: 404 })
  return NextResponse.json({ url: data.signedUrl }, { headers: { 'Cache-Control': 'no-store' } })
}
