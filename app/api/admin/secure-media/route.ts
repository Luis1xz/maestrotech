import { NextRequest, NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { getRequestUser } from '@/lib/supabase/request-user'
import { getSupabaseAdminClient } from '@/lib/supabase/server'
import { hydrateStore, mutateStore, readStore, flushStore } from '@/lib/platform-store-server'
import { storagePathFromUrl } from '@/lib/access'

/**
 * Mantenimiento (solo administradores): los videos que quedaron guardados como enlaces
 * firmados de larga duración se mueven a una ruta nueva —con lo que esos enlaces dejan de
 * funcionar— y la lección pasa a guardar solo la ruta. Los enlaces se firman al reproducir.
 */
export async function POST(req: NextRequest) {
  const me = await getRequestUser(req.headers.get('authorization'))
  if (me?.role !== 'admin') return NextResponse.json({ error: 'Solo administradores.' }, { status: 403 })
  const admin = getSupabaseAdminClient()
  if (!admin) return NextResponse.json({ error: 'Servicio de archivos no disponible.' }, { status: 503 })

  await hydrateStore(true)
  const moved: { lesson: string; from: string; to: string }[] = []
  const failed: { lesson: string; error: string }[] = []
  for (const l of readStore().lessons) {
    const v = l.video_id || ''
    const oldPath = v.startsWith('http') ? storagePathFromUrl(v) : null
    if (!oldPath) continue
    const dir = oldPath.split('/').slice(0, -1).join('/')
    const file = oldPath.split('/').pop() || 'video.mp4'
    const newPath = `${dir}/${randomBytes(6).toString('hex')}-${file.replace(/^[0-9a-f]{12}-/, '')}`
    const { error } = await admin.storage.from('course-materials').move(oldPath, newPath)
    if (error) {
      failed.push({ lesson: l.id, error: error.message })
      continue
    }
    moved.push({ lesson: l.id, from: oldPath, to: newPath })
  }
  if (moved.length) {
    mutateStore((state) => {
      for (const m of moved) {
        const lesson = state.lessons.find((x) => x.id === m.lesson)
        if (lesson) {
          lesson.video_id = m.to
          lesson.video_provider = 'supabase'
        }
      }
    })
    await flushStore()
  }
  return NextResponse.json({ moved: moved.map((m) => ({ lesson: m.lesson, to: m.to })), failed })
}
