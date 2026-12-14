import type { Metadata } from 'next'
import { hydrateStore, readStore } from '@/lib/platform-store-server'

export const metadata: Metadata = {
  title: 'Verificar certificado · Legado Docente',
  robots: { index: false },
}

export default async function VerificarCertificado({ searchParams }: { searchParams: Promise<{ codigo?: string }> }) {
  const { codigo } = await searchParams
  const code = (codigo || '').trim().toUpperCase()
  let cert: Record<string, unknown> | undefined
  if (code) {
    await hydrateStore()
    cert = (readStore().certificates || []).find((c) => c.certificate_number === code) as Record<string, unknown> | undefined
  }
  const fecha = cert
    ? new Date(String(cert.issued_at)).toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Bogota' })
    : ''

  return (
    <main className="min-h-screen bg-[#F6F8FC] flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-[#E2E8F0] p-8 shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/legado-logo-full.png" alt="Legado Docente" className="h-14 mb-6" />
        <h1 className="font-display font-black text-2xl text-[#0038DF] mb-4">Verificar un certificado</h1>
        <form className="flex gap-2 mb-6">
          <input
            name="codigo"
            defaultValue={code}
            placeholder="Ej. LD-2027-ABCD2345"
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm"
          />
          <button className="px-4 py-2.5 rounded-xl bg-[#0038DF] text-white text-sm font-bold">Verificar</button>
        </form>
        {code && cert && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 space-y-1">
            <p className="font-bold">Certificado válido</p>
            <p>
              <b>{String(cert.student_name || '')}</b> completó <b>{String(cert.course_title || '')}</b>
              {cert.hours ? ` (${String(cert.hours)} horas)` : ''}.
            </p>
            <p>Expedido el {fecha}. Código {code}.</p>
          </div>
        )}
        {code && !cert && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-900">
            No existe un certificado con el código {code}. Revise que esté bien escrito.
          </div>
        )}
      </div>
    </main>
  )
}
