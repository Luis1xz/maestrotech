import { NextRequest } from 'next/server'
import path from 'path'
import { servePackageFile } from '@/lib/package-serve'

export const runtime = 'nodejs'

/** Sirve las páginas de English for My Classroom solo con un pase válido (ver /api/paquetes/token). */
export async function GET(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await ctx.params
  const [token, ...rest] = parts || []
  return servePackageFile(req, path.join(process.cwd(), 'content', 'efmc'), 'efmc', token, rest)
}
