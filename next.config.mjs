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
  // Dirección de retorno antigua del enlace de pago: lleva a la confirmación (conserva ?id=…).
  async redirects() {
    return [{ source: '/nequi-exito', destination: '/pago-confirmado', permanent: true }]
  },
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
    // Páginas, audios y videos de English for My Classroom (se entregan solo a matriculados)
    '/api/paquetes/efmc/[...path]': ['./content/efmc/**/*'],
    // Rutas en paquete: período de prueba, ascenso y reubicación, directivos
    '/api/paquetes/ruta/[pkg]/[...path]': ['./content/rutas/**/*'],
    // Curso de ingreso: aula, directivos y orientadores
    '/api/paquetes/ingreso/[...path]': ['./content/ingreso/**/*'],
  },
  outputFileTracingExcludes: {
    '/api/paquetes/ruta/[pkg]/[...path]': ['./content/ingreso/**/*', './content/efmc/**/*'],
    '/api/paquetes/efmc/[...path]': ['./content/ingreso/**/*', './content/rutas/**/*'],
  },
}

export default nextConfig

