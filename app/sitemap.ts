import type { MetadataRoute } from 'next'

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.legadodocente.com').replace(/\/+$/, '')

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const page = (path: string, priority: number, changeFrequency: 'daily' | 'weekly' | 'monthly' = 'weekly') => ({
    url: `${SITE}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  })
  return [
    page('/', 1, 'weekly'),
    page('/cursos', 0.9),
    page('/cursos/pilcd', 0.9),
    page('/cursos/ingles', 0.9),
    page('/cursos/periodo-de-prueba', 0.9),
    page('/cursos/evaluacion-anual', 0.9),
    page('/cursos/ascenso-y-reubicacion', 0.9),
    page('/cursos/directivos', 0.9),
    page('/simulador', 0.8),
    page('/pagos', 0.8),
    page('/quienes-somos', 0.7, 'monthly'),
    page('/privacidad', 0.3, 'monthly'),
    page('/terminos', 0.3, 'monthly'),
  ]
}
