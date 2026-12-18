import { NextRequest, NextResponse } from 'next/server'
import path from 'path'
import { servePackageFile } from '@/lib/package-serve'
import { packageByPkg } from '@/lib/package-courses'

export const runtime = 'nodejs'

/** Páginas de las rutas en paquete (período de prueba, ascenso y reubicación, directivos), solo con pase válido. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ pkg: string; path: string[] }> }) {
  const { pkg, path: parts } = await ctx.params
  if (!packageByPkg(pkg)) return new NextResponse('No encontrado', { status: 404 })
  const [token, ...rest] = parts || []
  return servePackageFile(req, path.join(process.cwd(), 'content', 'rutas', pkg), pkg, token, rest)
}
