import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { verifyPackageToken } from '@/lib/package-token'

export const runtime = 'nodejs'

const ROOT = path.join(process.cwd(), 'content', 'efmc')
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp4': 'video/mp4',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
}

/** Sirve las páginas de English for My Classroom solo con un pase válido (ver /api/paquetes/token). */
export async function GET(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await ctx.params
  const [token, ...rest] = parts || []
  if (!token || !verifyPackageToken(token, 'efmc')) {
    return new NextResponse('El enlace venció. Vuelva a abrir el curso desde su aula virtual.', {
      status: 403,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }
  const rel = (rest.length ? rest.join('/') : 'index.html').replace(/\\/g, '/')
  const file = path.normalize(path.join(ROOT, rel))
  const ext = path.extname(file).toLowerCase()
  if (!file.startsWith(ROOT + path.sep) || !TYPES[ext]) return new NextResponse('No encontrado', { status: 404 })

  let data: Buffer
  try {
    data = await fs.readFile(file)
  } catch {
    return new NextResponse('No encontrado', { status: 404 })
  }

  const headers: Record<string, string> = {
    'Content-Type': TYPES[ext],
    'Cache-Control': ext === '.html' ? 'private, no-store' : 'private, max-age=21600',
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes',
  }

  // Los videos piden partes del archivo (Safari lo exige).
  const range = req.headers.get('range')
  const m = range?.match(/bytes=(\d*)-(\d*)/)
  if (m && (m[1] || m[2])) {
    const size = data.length
    let start = m[1] ? Number(m[1]) : size - Number(m[2])
    let end = m[1] && m[2] ? Number(m[2]) : size - 1
    start = Math.max(0, start)
    end = Math.min(size - 1, end)
    if (start > end) return new NextResponse(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } })
    return new NextResponse(new Uint8Array(data.subarray(start, end + 1)), {
      status: 206,
      headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) },
    })
  }
  return new NextResponse(new Uint8Array(data), { status: 200, headers: { ...headers, 'Content-Length': String(data.length) } })
}
