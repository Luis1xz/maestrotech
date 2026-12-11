import type { MetadataRoute } from 'next'

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.legadodocente.com').replace(/\/+$/, '')

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Paneles, aula virtual y APIs no deben aparecer en buscadores.
        disallow: ['/api/', '/aulavirtual', '/panel-docente', '/superusuario', '/teacher', '/admin', '/auth/', '/pago-confirmado', '/nequi-exito'],
      },
    ],
    sitemap: `${SITE}/sitemap.xml`,
  }
}
