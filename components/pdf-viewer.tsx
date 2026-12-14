'use client'

import { useEffect, useRef, useState } from 'react'
import { X, ZoomIn, ZoomOut, Loader2, Download, ExternalLink, Maximize2 } from 'lucide-react'

/**
 * Visor de PDF dentro de la página.
 * - pdf.js desde cdnjs (funciona igual en computador y en celular; Chrome para Android
 *   no muestra PDF dentro de un iframe).
 * - Capa de texto: el texto se puede seleccionar y copiar.
 * - Capa de enlaces: los vínculos del PDF se abren en una pestaña nueva.
 * - Botones para descargar, abrir en pestaña nueva y ver en pantalla completa.
 */

const PDFJS_VERSION = '3.11.174'
const CDN = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}`
const PDFJS_SRC = `${CDN}/pdf.min.js`
const PDFJS_WORKER = `${CDN}/pdf.worker.min.js`

// Estilos mínimos de la capa de texto (equivalentes a los de pdf_viewer.css de pdf.js 3.x)
const TEXT_LAYER_CSS = `
.ld-pdf-page{position:relative;margin:0 auto 12px;background:#fff;box-shadow:0 1px 3px rgba(15,23,42,.12);border-radius:4px}
.ld-pdf-page canvas{display:block;border-radius:4px}
.ld-pdf-page .textLayer{position:absolute;inset:0;overflow:hidden;opacity:1;line-height:1;text-size-adjust:none;forced-color-adjust:none;transform-origin:0 0;z-index:1}
.ld-pdf-page .textLayer span,.ld-pdf-page .textLayer br{color:transparent;position:absolute;white-space:pre;cursor:text;transform-origin:0% 0%}
.ld-pdf-page .textLayer span.markedContent{top:0;height:0}
.ld-pdf-page .textLayer ::selection{background:rgba(0,56,223,.28)}
.ld-pdf-page .textLayer .endOfContent{display:block;position:absolute;inset:100% 0 0;z-index:-1;cursor:default;user-select:none}
.ld-pdf-page .ld-links{position:absolute;inset:0;z-index:2;pointer-events:none}
.ld-pdf-page .ld-links a{position:absolute;pointer-events:auto;border-radius:2px}
.ld-pdf-page .ld-links a:hover{background:rgba(0,56,223,.12);outline:1px solid rgba(0,56,223,.35)}
`

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pdfjsPromise: Promise<any> | null = null
function loadPdfJs() {
  if (typeof window === 'undefined') return Promise.reject(new Error('sin navegador'))
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any
  if (!document.getElementById('ld-pdf-css')) {
    const st = document.createElement('style')
    st.id = 'ld-pdf-css'
    st.textContent = TEXT_LAYER_CSS
    document.head.appendChild(st)
  }
  if (w.pdfjsLib) return Promise.resolve(w.pdfjsLib)
  if (!pdfjsPromise) {
    pdfjsPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = PDFJS_SRC
      s.async = true
      s.onload = () => {
        w.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER
        resolve(w.pdfjsLib)
      }
      s.onerror = () => {
        pdfjsPromise = null
        reject(new Error('No se pudo cargar el visor de PDF'))
      }
      document.head.appendChild(s)
    })
  }
  return pdfjsPromise
}

function safeFileName(title?: string) {
  const base = (title || 'documento')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\(pdf\)/i, '')
    .replace(/[^a-zA-Z0-9 ._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return `${base || 'documento'}.pdf`
}

/** Descarga el archivo con un nombre legible (si el navegador bloquea, lo abre en otra pestaña). */
export async function downloadPdf(url: string, title?: string) {
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(String(res.status))
    const blob = await res.blob()
    const href = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }))
    const a = document.createElement('a')
    a.href = href
    a.download = safeFileName(title)
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(href), 10000)
  } catch {
    window.open(url, '_blank', 'noopener')
  }
}

export function PdfPages({
  url,
  title,
  maxHeight,
  onFullscreen,
}: {
  url: string
  title?: string
  maxHeight?: string
  onFullscreen?: () => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [pages, setPages] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    let cancelled = false
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let doc: any = null
    setStatus('loading')
    ;(async () => {
      try {
        const pdfjs = await loadPdfJs()
        doc = await pdfjs.getDocument({ url, withCredentials: false }).promise
        if (cancelled || !box.current) return
        setPages(doc.numPages)
        box.current.innerHTML = ''
        const width = Math.min(box.current.clientWidth || 800, 1000) * zoom
        for (let n = 1; n <= doc.numPages; n++) {
          if (cancelled) return
          const page = await doc.getPage(n)
          const base = page.getViewport({ scale: 1 })
          const scale = width / base.width
          const cssVp = page.getViewport({ scale })
          const dpr = Math.min(window.devicePixelRatio || 1, 2)
          const vp = page.getViewport({ scale: scale * dpr })

          const wrap = document.createElement('div')
          wrap.className = 'ld-pdf-page'
          wrap.style.width = `${cssVp.width}px`
          wrap.style.height = `${cssVp.height}px`
          wrap.style.setProperty('--scale-factor', String(scale))

          const canvas = document.createElement('canvas')
          canvas.width = vp.width
          canvas.height = vp.height
          canvas.style.width = `${cssVp.width}px`
          canvas.style.height = `${cssVp.height}px`
          wrap.appendChild(canvas)
          box.current?.appendChild(wrap)
          await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise

          // Texto seleccionable
          const textDiv = document.createElement('div')
          textDiv.className = 'textLayer'
          wrap.appendChild(textDiv)
          try {
            await pdfjs.renderTextLayer({
              textContentSource: page.streamTextContent(),
              container: textDiv,
              viewport: cssVp,
              textDivs: [],
            }).promise
          } catch {
            // si falla, la página sigue visible
          }

          // Enlaces
          try {
            const annots = await page.getAnnotations({ intent: 'display' })
            const links = document.createElement('div')
            links.className = 'ld-links'
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            for (const a of annots as any[]) {
              const href = a.subtype === 'Link' ? a.url || a.unsafeUrl : null
              if (!href || !/^https?:|^mailto:/i.test(href)) continue
              const [x1, y1, x2, y2] = cssVp.convertToViewportRectangle(a.rect)
              const el = document.createElement('a')
              el.href = href
              el.target = '_blank'
              el.rel = 'noopener noreferrer'
              el.title = href
              el.style.left = `${Math.min(x1, x2)}px`
              el.style.top = `${Math.min(y1, y2)}px`
              el.style.width = `${Math.abs(x2 - x1)}px`
              el.style.height = `${Math.abs(y2 - y1)}px`
              links.appendChild(el)
            }
            if (links.childElementCount) wrap.appendChild(links)
          } catch {
            // sin enlaces
          }

          if (n === 1 && !cancelled) setStatus('ready')
        }
      } catch {
        if (!cancelled) setStatus('error')
      }
    })()
    return () => {
      cancelled = true
      doc?.destroy?.()
    }
  }, [url, zoom])

  const btn = 'p-1.5 rounded-lg hover:bg-[#F1F5F9] cursor-pointer inline-flex items-center gap-1.5'

  return (
    <div className="relative bg-[#EEF2F7] rounded-xl">
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white/95 backdrop-blur border-b border-[#E2E8F0] rounded-t-xl text-xs text-[#64748B]">
        <span>{pages ? `${pages} página${pages === 1 ? '' : 's'}` : 'Cargando documento…'}</span>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))} className={btn} aria-label="Reducir">
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="w-10 text-center font-semibold">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(1)))} className={btn} aria-label="Ampliar">
            <ZoomIn className="w-4 h-4" />
          </button>
          <span className="w-px h-5 bg-[#E2E8F0] mx-1" />
          {onFullscreen && (
            <button type="button" onClick={onFullscreen} className={btn} title="Pantalla completa">
              <Maximize2 className="w-4 h-4" />
              <span className="hidden sm:inline font-semibold">Pantalla completa</span>
            </button>
          )}
          <a href={url} target="_blank" rel="noopener noreferrer" className={btn} title="Abrir en una pestaña nueva">
            <ExternalLink className="w-4 h-4" />
            <span className="hidden sm:inline font-semibold">Abrir</span>
          </a>
          <button
            type="button"
            onClick={async () => {
              setDownloading(true)
              await downloadPdf(url, title)
              setDownloading(false)
            }}
            className={`${btn} text-[#0038DF]`}
            title="Descargar PDF"
          >
            {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span className="font-bold">Descargar</span>
          </button>
        </div>
      </div>
      <div className="overflow-auto p-3" style={{ maxHeight: maxHeight || '75vh' }}>
        {status === 'loading' && (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#64748B]">
            <Loader2 className="w-4 h-4 animate-spin" /> Abriendo documento…
          </div>
        )}
        {status === 'error' && (
          <div className="py-12 text-center text-sm text-[#991B1B] space-y-3">
            <p>No se pudo mostrar el documento aquí.</p>
            <a href={url} target="_blank" rel="noopener noreferrer" className="inline-block px-4 py-2 rounded-lg bg-[#0038DF] text-white font-bold">
              Abrir el PDF en una pestaña nueva
            </a>
          </div>
        )}
        <div ref={box} />
      </div>
    </div>
  )
}

export default function PdfViewerModal({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-full max-w-5xl max-h-full flex flex-col bg-white rounded-2xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#E2E8F0]">
          <h3 className="font-display font-extrabold text-sm text-[#0038DF] truncate">{title}</h3>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-[#F1F5F9] cursor-pointer" aria-label="Cerrar">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-hidden p-2 sm:p-3">
          <PdfPages url={url} title={title} maxHeight="calc(100vh - 140px)" />
        </div>
      </div>
    </div>
  )
}
