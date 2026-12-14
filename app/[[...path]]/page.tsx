import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import AppShell from '@/components/app-shell'
import { parsePath, PAGE_TITLES, PAGE_DESCRIPTIONS, buildPath } from '@/lib/routes'
import { hydrateStore, readStore } from '@/lib/platform-store-server'

type Params = Promise<{ path?: string[] }>

function routeFrom(path?: string[]) {
  return parsePath('/' + (path || []).map(encodeURIComponent).join('/'))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { path } = await params
  const route = routeFrom(path)
  if (!route) return { title: 'Página no encontrada · Legado Docente' }
  let title = PAGE_TITLES[route.view]
  let description = PAGE_DESCRIPTIONS[route.view]
  if (route.view === 'learning' && route.courseSlug) {
    // El nombre y la descripción del curso salen de lo que el equipo edite en el panel.
    try {
      await hydrateStore()
      const course = readStore().courses.find((c) => c.slug === route.courseSlug)
      if (course?.title) title = `${course.title} · Legado Docente`
      if (course?.short_description || course?.description)
        description = String(course.short_description || course.description).slice(0, 300)
    } catch {
      // se usan los textos por defecto
    }
  }
  return {
    title,
    description,
    alternates: { canonical: buildPath(route) },
    openGraph: { title, description, url: buildPath(route), siteName: 'Legado Docente', locale: 'es_CO', type: 'website' },
    robots: route.view === 'dashboard' ? { index: false, follow: false } : undefined,
  }
}

export default async function Page({ params }: { params: Params }) {
  const { path } = await params
  const route = routeFrom(path)
  if (!route) notFound()
  return <AppShell initialRoute={route} />
}
