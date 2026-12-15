'use client'

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Check, ChevronDown, CloudOff, Loader2, NotebookPen, Printer } from 'lucide-react'
import { notebookKeys, type Notebook } from '@/lib/notebooks'
import { useNotebook, type SaveStatus } from '@/components/use-notebook'

const LINE = 32
const LINE_SM = 26

/** Renglones de cuaderno que se desplazan con el texto. */
const ruled = (h: number): CSSProperties => ({
  backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${h - 1}px, #D6DEF0 ${h - 1}px, #D6DEF0 ${h}px)`,
  backgroundAttachment: 'local',
  lineHeight: `${h}px`,
})

function LinedArea({
  value,
  onChange,
  onBlur,
  minLines = 2,
  small = false,
  label,
}: {
  value: string
  onChange: (v: string) => void
  onBlur: () => void
  minLines?: number
  small?: boolean
  label: string
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const h = small ? LINE_SM : LINE
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.max(minLines * h, Math.ceil(el.scrollHeight / h) * h)}px`
  }, [value, minLines, h])
  return (
    <textarea
      ref={ref}
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      maxLength={6000}
      rows={minLines}
      spellCheck
      className={`w-full resize-none overflow-hidden bg-transparent outline-none text-[#1E293B] placeholder:text-[#94A3B8] focus:bg-[#FFFBEF] rounded-sm transition-colors ${
        small ? 'text-[13px]' : 'text-[15px]'
      }`}
      style={{ ...ruled(h), padding: 0 }}
      placeholder={small ? '' : 'Escriba aquí su respuesta…'}
    />
  )
}

function StatusChip({ status, savedAt }: { status: SaveStatus; savedAt: string | null }) {
  const time = savedAt
    ? new Date(savedAt).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })
    : ''
  const map: Record<SaveStatus, { icon: React.ReactNode; text: string; cls: string }> = {
    loading: { icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />, text: 'Abriendo su cuaderno…', cls: 'text-[#64748B]' },
    idle: { icon: <NotebookPen className="w-3.5 h-3.5" />, text: 'Lo que escriba se guarda en su cuenta', cls: 'text-[#64748B]' },
    saving: { icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />, text: 'Guardando…', cls: 'text-[#0038DF]' },
    saved: { icon: <Check className="w-3.5 h-3.5" />, text: time ? `Guardado en su cuenta · ${time}` : 'Guardado en su cuenta', cls: 'text-[#15803D]' },
    offline: { icon: <CloudOff className="w-3.5 h-3.5" />, text: 'Sin conexión: se guardará al volver', cls: 'text-[#B45309]' },
  }
  const s = map[status]
  return (
    <span role="status" aria-live="polite" className={`inline-flex items-center gap-1.5 text-xs font-semibold ${s.cls}`}>
      {s.icon}
      {s.text}
    </span>
  )
}

function escapeHtml(t: string) {
  return t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string)
}

function printNotebook(nb: Notebook, answers: Record<string, string>, studentName?: string) {
  const a = (k: string) => escapeHtml(answers[k] || '').replace(/\n/g, '<br>') || '<span class="empty">Sin responder</span>'
  const sections = nb.sections
    .map(
      (s) => `<section><h2><span class="n">${s.number}</span>${escapeHtml(s.title)}</h2>${s.questions
        .map((qq, i) => `<p class="q">${i + 1}. ${escapeHtml(qq.text)}</p><div class="a">${a(qq.id)}</div>`)
        .join('')}</section>`
    )
    .join('')
  const p = nb.product
  const product =
    p.kind === 'matrix'
      ? `<table><thead><tr><th>Norma y artículos</th>${p.columns.map((c) => `<th>${escapeHtml(c.label)}</th>`).join('')}</tr></thead><tbody>${p.rows
          .map((r) => `<tr><td class="lab">${escapeHtml(r.label)}</td>${p.columns.map((c) => `<td>${a(`m_${r.id}_${c.id}`)}</td>`).join('')}</tr>`)
          .join('')}</tbody></table>`
      : `<table class="form"><tbody>${p.fields
          .map((f) => `<tr><td class="lab">${escapeHtml(f.label)}</td><td>${a(`p_${f.id}`)}</td></tr>`)
          .join('')}</tbody></table>`
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Cuaderno de trabajo · ${escapeHtml(nb.module)}</title>
<style>
@page{margin:16mm}
body{font-family:Inter,Arial,sans-serif;color:#1E293B;font-size:11.5pt;line-height:1.5;max-width:780px;margin:0 auto;padding:24px}
header{border-bottom:3px solid #C99E32;padding-bottom:10px;margin-bottom:18px}
header small{color:#9C7316;font-weight:800}
h1{color:#0038DF;font-size:22pt;margin:2px 0}
h2{color:#0038DF;font-size:13pt;margin:20px 0 6px;display:flex;gap:8px;align-items:center}
.n{display:inline-flex;width:24px;height:24px;border-radius:50%;background:#0038DF;color:#fff;font-size:10pt;align-items:center;justify-content:center}
.q{font-weight:600;margin:10px 0 2px}
.a{border-bottom:1px solid #D6DEF0;padding:2px 0 6px;min-height:20px}
.empty{color:#94A3B8;font-style:italic}
h3{color:#0038DF;font-size:15pt;margin:26px 0 8px;page-break-before:always}
table{width:100%;border-collapse:collapse;font-size:9.5pt}
th{background:#002299;color:#fff;text-align:left;padding:6px}
td{border:1px solid #C9D3EA;padding:6px;vertical-align:top}
td.lab{font-weight:700;width:26%}
.crit{background:#FFF7E0;padding:10px 12px;border-radius:8px;margin-top:12px;font-size:10pt}
.crit b{color:#9C7316}
</style></head><body>
<header><small>Legado Docente · ${escapeHtml(nb.module)}</small><h1>Cuaderno de trabajo</h1>${studentName ? `<div>${escapeHtml(studentName)}</div>` : ''}</header>
${sections}
<h3>${escapeHtml(p.title)}</h3>${product}
<div class="crit"><b>Antes del taller, revise que:</b> ${escapeHtml(p.criteria)}</div>
<script>window.onload=()=>setTimeout(()=>window.print(),300)</script>
</body></html>`
  const w = window.open('', '_blank')
  if (!w) return
  w.document.open()
  w.document.write(html)
  w.document.close()
}

export default function ReadingNotebook({
  notebook,
  userId,
  studentName,
}: {
  notebook: Notebook
  userId: string | null | undefined
  studentName?: string
}) {
  const { answers, setAnswer, status, savedAt, flush } = useNotebook(userId, notebook.lessonId)
  const [open, setOpen] = useState<string | null>(notebook.sections[0]?.id || null)
  const keys = useMemo(() => notebookKeys(notebook), [notebook])
  const done = keys.filter((k) => (answers[k] || '').trim()).length
  const pct = keys.length ? Math.round((done / keys.length) * 100) : 0
  const p = notebook.product
  const blur = () => void flush()

  if (!userId) {
    return (
      <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 text-sm text-[#64748B]">
        Inicie sesión para escribir en su cuaderno de trabajo.
      </div>
    )
  }

  return (
    <section id="cuaderno" aria-labelledby="cuaderno-titulo" className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs overflow-hidden">
      {/* Portada del cuaderno */}
      <div className="relative bg-[#002299] text-white px-5 sm:px-7 pt-6 pb-5 overflow-hidden">
        <svg aria-hidden className="hidden sm:block absolute -right-10 -top-12 w-56 h-56 opacity-90" viewBox="0 0 200 200">
          {[{ r: 88, c: '#9C7316' }, { r: 72, c: '#C99E32' }, { r: 56, c: '#E6C565' }].map(({ r, c }) => (
            <circle key={r} cx="100" cy="100" r={r} fill="none" stroke={c} strokeWidth="10" strokeDasharray={`${r * 3.2} ${r * 10}`} strokeLinecap="round" transform="rotate(100 100 100)" />
          ))}
        </svg>
        <p className="relative text-[13px] font-bold text-[#E6C565]">Cuaderno de trabajo · {notebook.module}</p>
        <h2 id="cuaderno-titulo" className="relative font-display font-extrabold text-2xl sm:text-[28px] leading-tight mt-1">
          Mis respuestas de la lectura
        </h2>
        <p className="relative text-sm text-white/85 mt-2 max-w-xl">
          Responda con sus palabras mientras lee. Todo se guarda en su cuenta y puede retomarlo desde cualquier dispositivo.
        </p>
        <div className="relative mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex-1 min-w-[180px] max-w-xs">
            <div className="h-2 rounded-full bg-white/15 overflow-hidden">
              <div className="h-full rounded-full bg-[#E6C565] transition-[width] duration-500" style={{ width: `${pct}%` }} />
            </div>
            <p className="text-xs text-white/80 mt-1.5">
              {done} de {keys.length} respuestas
            </p>
          </div>
          <button
            type="button"
            onClick={() => printNotebook(notebook, answers, studentName)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#E6C565]"
          >
            <Printer className="w-4 h-4" /> Imprimir o guardar en PDF
          </button>
        </div>
      </div>

      <div className="px-4 sm:px-7 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
        <StatusChip status={status} savedAt={savedAt} />
      </div>

      {/* Patricia le recomienda */}
      <div className="mx-4 sm:mx-7 mt-5 flex items-end gap-3 rounded-2xl border-[1.5px] border-[#C99E32] bg-white pr-4 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/cuaderno/patricia.png" alt="" width={84} height={98} className="w-[72px] sm:w-[84px] h-auto shrink-0 self-end" />
        <div className="py-3">
          <p className="text-sm font-extrabold text-[#0038DF]">Patricia le recomienda</p>
          <p className="text-[13px] sm:text-sm text-[#1E293B] leading-relaxed mt-0.5">{notebook.advice}</p>
        </div>
      </div>

      {/* Preguntas guía por ficha */}
      <div className="px-4 sm:px-7 pt-6">
        <h3 className="font-display font-extrabold text-lg text-[#0038DF]">Preguntas guía</h3>
        <p className="text-[13px] text-[#64748B] mt-0.5">Una ficha por cada referente de la lectura.</p>
      </div>
      <ol className="px-4 sm:px-7 pt-3 space-y-3">
        {notebook.sections.map((s) => {
          const answered = s.questions.filter((qq) => (answers[qq.id] || '').trim()).length
          const isOpen = open === s.id
          return (
            <li key={s.id} className={`rounded-xl border transition-colors ${isOpen ? 'border-[#0038DF]/30 bg-white' : 'border-[#E2E8F0] bg-white'}`}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : s.id)}
                className="w-full flex items-center gap-3 px-3 sm:px-4 py-3 text-left rounded-xl focus-visible:outline-2 focus-visible:outline-[#0038DF]"
              >
                <span className="w-9 h-9 rounded-full bg-[#0038DF] text-white font-black text-base flex items-center justify-center shrink-0">{s.number}</span>
                <span className="flex-1 min-w-0">
                  <span className="block font-bold text-sm sm:text-[15px] text-[#1E293B] leading-snug">{s.title}</span>
                  {s.note && <span className="block text-xs text-[#9C7316] mt-0.5">{s.note}</span>}
                </span>
                <span className={`text-xs font-bold shrink-0 ${answered === s.questions.length ? 'text-[#15803D]' : 'text-[#64748B]'}`}>
                  {answered === s.questions.length ? <Check className="w-4 h-4 inline -mt-0.5" /> : null} {answered}/{s.questions.length}
                </span>
                <ChevronDown className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <div className="px-3 sm:px-4 pb-4 space-y-5">
                  {s.questions.map((qq, i) => (
                    <div key={qq.id} className="pl-3 sm:pl-12 border-l-2 border-[#E6C565] sm:border-l-0">
                      <p className="text-sm font-semibold text-[#1E293B] leading-snug">
                        <span className="text-[#0038DF] font-extrabold">{i + 1}.</span> {qq.text}
                      </p>
                      <div className="mt-1.5 sm:border-l-2 sm:border-[#E6C565] sm:pl-3">
                        <LinedArea label={qq.text} value={answers[qq.id] || ''} onChange={(v) => setAnswer(qq.id, v)} onBlur={blur} minLines={3} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </li>
          )
        })}
      </ol>

      {/* Producto del paso */}
      <div className="px-4 sm:px-7 pt-8 pb-2">
        <h3 className="font-display font-extrabold text-xl text-[#0038DF]">{p.title}</h3>
        <p className="text-sm text-[#1E293B] mt-1 max-w-2xl leading-relaxed">{p.intro}</p>
      </div>

      {p.kind === 'matrix' ? (
        <>
          {/* Escritorio: tabla */}
          <div className="hidden xl:block px-7 pt-3">
            <div className="rounded-xl border border-[#C9D3EA] overflow-hidden">
              <table className="w-full table-fixed text-left">
                <thead>
                  <tr className="bg-[#002299] text-white">
                    <th className="w-[19%] px-3 py-3 text-xs font-extrabold">Norma y artículos</th>
                    {p.columns.map((c) => (
                      <th key={c.id} className="px-3 py-3 text-xs font-extrabold border-l border-white/15">{c.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {p.rows.map((r, ri) => (
                    <tr key={r.id} className={ri % 2 ? 'bg-[#FBFCFF]' : 'bg-white'}>
                      <th scope="row" className="px-3 py-2 align-top text-[13px] font-bold text-[#1E293B] border-t border-[#E2E8F0]">{r.label}</th>
                      {p.columns.map((c) => {
                        const k = `m_${r.id}_${c.id}`
                        return (
                          <td key={c.id} className="px-3 py-1 align-top border-t border-l border-[#E2E8F0]">
                            <LinedArea small label={`${r.label}: ${c.label}`} value={answers[k] || ''} onChange={(v) => setAnswer(k, v)} onBlur={blur} minLines={3} />
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {/* Celular y tableta: una tarjeta por norma */}
          <ol className="xl:hidden px-4 sm:px-7 pt-3 space-y-3">
            {p.rows.map((r) => (
              <li key={r.id} className="rounded-xl border border-[#C9D3EA] overflow-hidden">
                <p className="bg-[#002299] text-white text-sm font-bold px-3 py-2">{r.label}</p>
                <div className="p-3 space-y-3">
                  {p.columns.map((c) => {
                    const k = `m_${r.id}_${c.id}`
                    return (
                      <div key={c.id}>
                        <p className="text-xs font-bold text-[#9C7316]">{c.label}</p>
                        <LinedArea small label={`${r.label}: ${c.label}`} value={answers[k] || ''} onChange={(v) => setAnswer(k, v)} onBlur={blur} minLines={2} />
                      </div>
                    )
                  })}
                </div>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <div className="px-4 sm:px-7 pt-3">
          <dl className="rounded-xl border border-[#C9D3EA] divide-y divide-[#E2E8F0] overflow-hidden">
            {p.fields.map((f) => {
              const k = `p_${f.id}`
              return (
                <div key={f.id} className="grid sm:grid-cols-[minmax(0,38%)_1fr] gap-x-4 px-3 sm:px-4 py-2.5">
                  <dt className="text-[13px] font-bold text-[#1E293B] pt-1.5">{f.label}</dt>
                  <dd>
                    <LinedArea small label={f.label} value={answers[k] || ''} onChange={(v) => setAnswer(k, v)} onBlur={blur} minLines={f.short ? 1 : 2} />
                  </dd>
                </div>
              )
            })}
          </dl>
        </div>
      )}

      <div className="mx-4 sm:mx-7 my-6 rounded-xl bg-[#FFF7E0] px-4 py-3 text-sm text-[#1E293B] leading-relaxed">
        <span className="font-extrabold text-[#9C7316]">Antes del taller, revise que: </span>
        {p.criteria}
      </div>
    </section>
  )
}
