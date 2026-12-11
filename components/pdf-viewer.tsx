'use client'

import { useEffect, useRef, useState } from 'react'
import { X, ZoomIn, ZoomOut, Loader2 } from 'lucide-react'

/**
 * Visor de PDF dentro de la página (sin descargar el archivo).
 * Usa pdf.js desde cdnjs, que funciona igual en computador y en celular
 * (Chrome para Android no muestra PDF dentro de un iframe).
 */

const PDFJS_VERSION = '3.11.174'
const PDFJS_SRC = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.min.js`
const PDFJS_WORKER = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.js`

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pdfjsPromise: Promise<any> | null = null
function loadPdfJs() {
  if (typeof window === 'undefined') return Promise.reject(new Error('sin navegador'))
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any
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

export function PdfPages({ url, maxHeight }: { url: string; maxHeight?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [pages, setPages] = useState(0)
  const [zoom, setZoom] = useState(1)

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
          const dpr = Math.min(window.devicePixelRatio || 1, 2)
          const vp = page.getViewport({ scale: scale * dpr })
          const canvas = document.createElement('canvas')
          canvas.width = vp.width
          canvas.height = vp.height
          canvas.style.width = `${vp.width / dpr}px`
          canvas.style.height = `${vp.height / dpr}px`
          canvas.className = 'block mx-auto mb-3 bg-white shadow-sm rounded'
          canvas.oncontextmenu = (e) => e.preventDefault()
          box.current?.appendChild(canvas)
          await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise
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

  return (
    <div className="relative bg-[#EEF2F7] rounded-xl">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 px-3 py-2 bg-white/90 backdrop-blur border-b border-[#E2E8F0] rounded-t-xl text-xs text-[#64748B]">
        <span>{pages ? `${pages} página${pages === 1 ? '' : 's'}` : 'Cargando documento…'}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))}
            className="p-1.5 rounded-lg hover:bg-[#F1F5F9] cursor-pointer"
            aria-label="Reducir"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="w-10 text-center font-semibold">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, +(z + 0.2).toFixed(1)))}
            className="p-1.5 rounded-lg hover:bg-[#F1F5F9] cursor-pointer"
            aria-label="Ampliar"
          >
            <ZoomIn className="w-4 h-4" />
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
          <div className="py-16 text-center text-sm text-[#991B1B]">
            No se pudo mostrar el documento. Revise su conexión e intente de nuevo.
          </div>
        )}
        <div ref={box} onContextMenu={(e) => e.preventDefault()} />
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
          <PdfPages url={url} maxHeight="calc(100vh - 140px)" />
        </div>
      </div>
    </div>
  )
}
