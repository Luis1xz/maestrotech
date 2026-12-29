import { NextRequest } from 'next/server'
import path from 'path'
import { servePackageFile } from '@/lib/package-serve'

export const runtime = 'nodejs'

/** Curso de ingreso (aula, directivos y orientadores), solo con pase válido. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await ctx.params
  const [token, ...rest] = parts || []
  return servePackageFile(req, path.join(process.cwd(), 'content', 'ingreso'), 'ingreso', token, rest)
}
