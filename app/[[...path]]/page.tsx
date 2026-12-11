import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import AppShell from '@/components/app-shell'
import { parsePath, PAGE_TITLES } from '@/lib/routes'

type Params = Promise<{ path?: string[] }>

function routeFrom(path?: string[]) {
  return parsePath('/' + (path || []).map(encodeURIComponent).join('/'))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { path } = await params
  const route = routeFrom(path)
  return { title: route ? PAGE_TITLES[route.view] : 'Página no encontrada · Legado Docente' }
}

export default async function Page({ params }: { params: Params }) {
  const { path } = await params
  const route = routeFrom(path)
  if (!route) notFound()
  return <AppShell initialRoute={route} />
}
