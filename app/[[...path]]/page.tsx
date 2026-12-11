import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import AppShell from '@/components/app-shell'
import { parsePath, PAGE_TITLES, PAGE_DESCRIPTIONS, buildPath } from '@/lib/routes'

type Params = Promise<{ path?: string[] }>

function routeFrom(path?: string[]) {
  return parsePath('/' + (path || []).map(encodeURIComponent).join('/'))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { path } = await params
  const route = routeFrom(path)
  if (!route) return { title: 'Página no encontrada · Legado Docente' }
  const title = PAGE_TITLES[route.view]
  const description = PAGE_DESCRIPTIONS[route.view]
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
