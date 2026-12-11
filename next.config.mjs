import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: __dirname,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // URLs en español para las páginas que ya existían
  async rewrites() {
    return [
      { source: '/panel-docente', destination: '/teacher' },
      { source: '/superusuario', destination: '/admin' },
      { source: '/privacidad', destination: '/privacy' },
      { source: '/terminos', destination: '/terms' },
    ]
  },
  // El contenido real del curso viaja con las funciones del servidor como respaldo.
  outputFileTracingIncludes: {
    '/api/**/*': ['./data/platform-store.json'],
  },
}

export default nextConfig

