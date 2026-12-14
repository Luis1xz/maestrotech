import { NextRequest, NextResponse } from 'next/server'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { hydrateStore, readStore } from '@/lib/platform-store-server'

/**
 * PDF del certificado. Se identifica por su código (no adivinable) para que el estudiante
 * pueda compartirlo; cualquiera puede confirmar su validez en /certificados/verificar.
 */

const AZUL = rgb(0, 56 / 255, 223 / 255)
const AZUL_PROFUNDO = rgb(0, 34 / 255, 153 / 255)
const DORADO = rgb(201 / 255, 158 / 255, 50 / 255)
const DORADO_OSCURO = rgb(156 / 255, 115 / 255, 22 / 255)
const TEXTO = rgb(30 / 255, 41 / 255, 59 / 255)
const GRIS = rgb(100 / 255, 116 / 255, 139 / 255)

export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  await hydrateStore()
  const cert = (readStore().certificates || []).find((c) => c.certificate_number === code) as
    | (Record<string, unknown> & { certificate_number: string; issued_at: string; course_id: string })
    | undefined
  if (!cert) return NextResponse.json({ error: 'Certificado no encontrado.' }, { status: 404 })

  const course = readStore().courses.find((c) => c.id === cert.course_id)
  const name = String(cert.student_name || 'Estudiante')
  const courseTitle = String(cert.course_title || course?.title || 'Curso Legado Docente')
  const hours = Number(cert.hours || course?.duration_hours || 140)
  const date = new Date(cert.issued_at).toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'America/Bogota',
  })

  const pdf = await PDFDocument.create()
  pdf.setTitle(`Certificado ${code} · Legado Docente`)
  pdf.setAuthor('Legado Docente')
  const page = pdf.addPage([792, 612]) // carta horizontal
  const { width: W, height: H } = page.getSize()
  const regular = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const italic = await pdf.embedFont(StandardFonts.HelveticaOblique)

  // Marco
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: rgb(1, 1, 1) })
  page.drawRectangle({ x: 0, y: H - 14, width: W, height: 14, color: AZUL })
  page.drawRectangle({ x: 0, y: 0, width: W, height: 14, color: AZUL })
  page.drawRectangle({ x: 28, y: 32, width: W - 56, height: H - 64, borderColor: DORADO, borderWidth: 2 })
  page.drawRectangle({ x: 36, y: 40, width: W - 72, height: H - 80, borderColor: DORADO, borderWidth: 0.6 })

  // Logo oficial
  try {
    const res = await fetch(`${req.nextUrl.origin}/legado-logo-full.png`)
    if (res.ok) {
      const png = await pdf.embedPng(new Uint8Array(await res.arrayBuffer()))
      const w = 190
      page.drawImage(png, { x: (W - w) / 2, y: H - 150, width: w, height: (png.height / png.width) * w })
    }
  } catch {
    // sin logo
  }

  const center = (text: string, y: number, size: number, font = regular, color = TEXTO) => {
    const tw = font.widthOfTextAtSize(text, size)
    page.drawText(text, { x: (W - tw) / 2, y, size, font, color })
  }
  const fit = (text: string, max: number, size: number, font = bold) => {
    let s = size
    while (s > 12 && font.widthOfTextAtSize(text, s) > max) s -= 1
    return s
  }

  center('CERTIFICADO DE FINALIZACIÓN', H - 190, 22, bold, AZUL_PROFUNDO)
  center('Legado Docente certifica que', H - 230, 13, regular, GRIS)
  center(name, H - 275, fit(name, W - 160, 32), bold, AZUL)
  page.drawLine({ start: { x: W / 2 - 200, y: H - 288 }, end: { x: W / 2 + 200, y: H - 288 }, thickness: 1, color: DORADO })
  center('completó en su totalidad el', H - 318, 13, regular, GRIS)
  center(courseTitle, H - 348, fit(courseTitle, W - 140, 18), bold, TEXTO)
  center(`con una intensidad de ${hours} horas.`, H - 374, 13, regular, GRIS)
  center(`Expedido el ${date}.`, H - 400, 12, regular, GRIS)

  // Pie: firma institucional y verificación
  page.drawLine({ start: { x: 110, y: 120 }, end: { x: 330, y: 120 }, thickness: 0.8, color: TEXTO })
  page.drawText('Dirección Académica', { x: 110, y: 104, size: 11, font: bold, color: TEXTO })
  page.drawText('Legado Docente', { x: 110, y: 90, size: 10, font: regular, color: GRIS })

  page.drawText(`Código: ${code}`, { x: W - 330, y: 118, size: 11, font: bold, color: AZUL })
  page.drawText('Verifique este certificado en', { x: W - 330, y: 102, size: 9, font: regular, color: GRIS })
  page.drawText(`legadodocente.com/certificados/verificar?codigo=${code}`, { x: W - 330, y: 89, size: 8, font: regular, color: AZUL })
  center('Aprende, comparte, deja huella.', 56, 11, italic, DORADO_OSCURO)

  const bytes = await pdf.save()
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="Certificado ${code}.pdf"`,
      'Cache-Control': 'private, max-age=300',
    },
  })
}
