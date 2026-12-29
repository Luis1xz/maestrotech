import { NextRequest, NextResponse } from 'next/server'
import path from 'path'
import { servePackageFile } from '@/lib/package-serve'
import { packageByPkg } from '@/lib/package-courses'

export const runtime = 'nodejs'

/** Páginas de las rutas en paquete (período de prueba, ascenso y reubicación, directivos), solo con pase válido. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ pkg: string; path: string[] }> }) {
  const { pkg, path: parts } = await ctx.params
  if (pkg !== 'efmc' && !packageByPkg(pkg)) return new NextResponse('No encontrado', { status: 404 })
  const [token, ...rest] = parts || []
  // El curso de ingreso vive aparte (content/ingreso); las demás rutas, en content/rutas/<pkg>
  // English for My Classroom (content/efmc) llega aquí por la redirección de /api/paquetes/efmc
  const root =
    pkg === 'ingreso' || pkg === 'efmc' ? path.join(process.cwd(), 'content', pkg) : path.join(process.cwd(), 'content', 'rutas', pkg)
  return servePackageFile(req, root, pkg, token, rest)
}
