import { NextRequest, NextResponse } from 'next/server'
import { getRequestUser } from '@/lib/supabase/request-user'
import { hydrateStore, readStore } from '@/lib/platform-store-server'
import { hasCourseAccess } from '@/lib/access'
import { issuePackageToken } from '@/lib/package-token'
import { EFMC_COURSE_ID } from '@/lib/english-course'
import { PACKAGE_COURSES } from '@/lib/package-courses'

const PACKAGES: Record<string, string> = {
  efmc: EFMC_COURSE_ID,
  ...Object.fromEntries(PACKAGE_COURSES.map((c) => [c.pkg, c.courseId])),
}

/** Entrega el pase temporal de un paquete interactivo a quien está matriculado en su curso. */
export async function POST(req: NextRequest) {
  const me = await getRequestUser(req.headers.get('authorization'))
  if (!me) return NextResponse.json({ error: 'Inicie sesión para abrir el curso.' }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  const pkg = typeof body.package === 'string' ? body.package : 'efmc'
  const courseId = PACKAGES[pkg]
  if (!courseId) return NextResponse.json({ error: 'Curso no encontrado.' }, { status: 404 })

  await hydrateStore()
  if (!hasCourseAccess(readStore(), me, courseId)) {
    return NextResponse.json({ error: 'Este curso es exclusivo para docentes matriculados.' }, { status: 403 })
  }
  const token = issuePackageToken(me.id, pkg)
  if (!token) return NextResponse.json({ error: 'El servicio no está disponible.' }, { status: 503 })
  const base =
    pkg === 'efmc' ? `/api/paquetes/efmc/${token}/` : pkg === 'ingreso' ? `/api/paquetes/ingreso/${token}/` : `/api/paquetes/ruta/${pkg}/${token}/`
  return NextResponse.json({ base })
}
