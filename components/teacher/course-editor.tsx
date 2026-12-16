'use client'

import { useEffect, useState } from 'react'
import { X, Save, Loader2, ChevronUp, ChevronDown, Trash2, Plus, CheckCircle2, AlertCircle, ImageIcon } from 'lucide-react'
import type { Course, Module, Lesson } from '@/types/database'
import { updateCourse } from '@/services/courses'
import { getModulesByCourse, updateModule, createModule, deleteModule } from '@/services/modules'
import { getLessonsByCourse, updateLesson, deleteLesson } from '@/services/lessons'
import { uploadCourseThumbnail } from '@/lib/supabase/storage'

/**
 * Editor completo de un curso: datos generales (nombre, precio, imagen…),
 * módulos y lecciones. Cada bloque se guarda con su propio botón.
 */

type Feedback = { type: 'ok' | 'error'; text: string } | null

const input =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#F3F8FD] border border-[#E5EDF5] focus:border-[#176FC1] text-sm text-[#142D49] outline-none'
const label = 'block text-xs font-semibold text-[#142D49] mb-1.5'

export default function CourseEditor({
  course,
  onClose,
  onSaved,
}: {
  course: Course
  onClose: () => void
  onSaved: () => void
}) {
  const [tab, setTab] = useState<'datos' | 'contenido'>('datos')

  // Datos del curso
  const [form, setForm] = useState({
    title: course.title || '',
    short_description: course.short_description || '',
    description: course.description || '',
    price: String(course.price ?? 0),
    duration_hours: String(course.duration_hours ?? ''),
    category: course.category || '',
    level: course.level || '',
    instructor_name: course.instructor_name || '',
    instructor_role: course.instructor_role || '',
    published: !!course.published,
    featured: !!course.featured,
    thumbnail_url: course.thumbnail_url || '',
    payment_url: course.payment_url || '',
  })
  const [savingCourse, setSavingCourse] = useState(false)
  const [uploadingImg, setUploadingImg] = useState(false)
  const [courseMsg, setCourseMsg] = useState<Feedback>(null)

  // Contenido
  const [modules, setModules] = useState<Module[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [contentMsg, setContentMsg] = useState<Feedback>(null)

  const loadContent = async () => {
    setLoading(true)
    const [m, l] = await Promise.all([getModulesByCourse(course.id), getLessonsByCourse(course.id)])
    setModules((m.data || []).slice().sort((a, b) => a.order_index - b.order_index))
    setLessons((l.data || []).slice().sort((a, b) => a.order_index - b.order_index))
    setLoading(false)
  }

  useEffect(() => {
    loadContent()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course.id])

  const set = (k: keyof typeof form, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }))

  const saveCourse = async () => {
    if (!form.title.trim()) {
      setCourseMsg({ type: 'error', text: 'El curso necesita un nombre.' })
      return
    }
    setSavingCourse(true)
    setCourseMsg(null)
    const { error } = await updateCourse(course.id, {
      title: form.title.trim(),
      short_description: form.short_description.trim() || null,
      description: form.description.trim() || null,
      price: Math.max(0, Number(form.price) || 0),
      duration_hours: form.duration_hours ? Number(form.duration_hours) : null,
      category: form.category || null,
      level: form.level || null,
      instructor_name: form.instructor_name.trim() || null,
      instructor_role: form.instructor_role.trim() || null,
      published: form.published,
      featured: form.featured,
      thumbnail_url: form.thumbnail_url || null,
      payment_url: form.payment_url.trim() || null,
    })
    setSavingCourse(false)
    if (error) setCourseMsg({ type: 'error', text: error.message })
    else {
      setCourseMsg({ type: 'ok', text: 'Cambios del curso guardados.' })
      onSaved()
    }
  }

  const uploadImage = async (file?: File) => {
    if (!file) return
    setUploadingImg(true)
    const { url, error } = await uploadCourseThumbnail(file, course.id)
    setUploadingImg(false)
    if (url) set('thumbnail_url', url)
    else setCourseMsg({ type: 'error', text: error?.message || 'No se pudo subir la imagen.' })
  }

  // ---- Módulos
  const editModule = (id: string, patch: Partial<Module>) =>
    setModules((ms) => ms.map((m) => (m.id === id ? { ...m, ...patch } : m)))

  const saveModule = async (m: Module) => {
    setSavingId(m.id)
    const { error } = await updateModule(m.id, { title: m.title, description: m.description, order_index: m.order_index })
    setSavingId(null)
    setContentMsg(error ? { type: 'error', text: error.message } : { type: 'ok', text: `Módulo «${m.title}» guardado.` })
  }

  const moveModule = async (index: number, dir: -1 | 1) => {
    const j = index + dir
    if (j < 0 || j >= modules.length) return
    const list = modules.slice()
    ;[list[index], list[j]] = [list[j], list[index]]
    const renumbered = list.map((m, i) => ({ ...m, order_index: i }))
    setModules(renumbered)
    await Promise.all([
      updateModule(renumbered[index].id, { order_index: renumbered[index].order_index }),
      updateModule(renumbered[j].id, { order_index: renumbered[j].order_index }),
    ])
    setContentMsg({ type: 'ok', text: 'Orden de los módulos actualizado.' })
  }

  const addModule = async () => {
    const order = modules.length ? Math.max(...modules.map((m) => m.order_index)) + 1 : 0
    const { data } = await createModule({ course_id: course.id, title: 'Nuevo módulo', description: null, order_index: order })
    if (data) setModules((ms) => [...ms, data])
  }

  const removeModule = async (m: Module) => {
    const n = lessons.filter((l) => l.module_id === m.id).length
    if (!window.confirm(`¿Eliminar el módulo «${m.title}»${n ? ` y sus ${n} lecciones` : ''}? No se puede deshacer.`)) return
    await deleteModule(m.id)
    setModules((ms) => ms.filter((x) => x.id !== m.id))
    setLessons((ls) => ls.filter((l) => l.module_id !== m.id))
  }

  // ---- Lecciones
  const editLesson = (id: string, patch: Partial<Lesson>) =>
    setLessons((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)))

  const saveLesson = async (l: Lesson) => {
    setSavingId(l.id)
    const { error } = await updateLesson(l.id, {
      title: l.title,
      description: l.description,
      video_id: l.video_id,
      video_provider: l.video_provider,
      duration_seconds: l.duration_seconds,
      is_preview: l.is_preview,
      published: l.published,
      order_index: l.order_index,
      module_id: l.module_id,
    })
    setSavingId(null)
    setContentMsg(error ? { type: 'error', text: error.message } : { type: 'ok', text: `Lección «${l.title}» guardada.` })
  }

  const removeLesson = async (l: Lesson) => {
    if (!window.confirm(`¿Eliminar la lección «${l.title}»? No se puede deshacer.`)) return
    await deleteLesson(l.id)
    setLessons((ls) => ls.filter((x) => x.id !== l.id))
  }

  const Msg = ({ m }: { m: Feedback }) =>
    m ? (
      <div
        className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
          m.type === 'ok' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-rose-50 border border-rose-200 text-rose-800'
        }`}
      >
        {m.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
        {m.text}
      </div>
    ) : null

  return (
    <div className="fixed inset-0 z-[100] bg-[#142D49]/50 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4 sm:p-8">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-[#E5EDF5]">
        <div className="flex items-center justify-between gap-4 p-6 border-b border-[#E5EDF5]">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#536B83]">Editar curso</p>
            <h2 className="font-display font-extrabold text-lg text-[#142D49] truncate">{form.title || 'Sin nombre'}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-[#F3F8FD] text-[#536B83]" aria-label="Cerrar">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-4 flex gap-2">
          {(['datos', 'contenido'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-xs font-bold ${
                tab === t ? 'bg-[#176FC1] text-white' : 'bg-[#F3F8FD] text-[#536B83] hover:text-[#142D49]'
              }`}
            >
              {t === 'datos' ? 'Datos del curso' : `Módulos y lecciones (${modules.length})`}
            </button>
          ))}
        </div>

        {tab === 'datos' && (
          <div className="p-6 space-y-4">
            <div>
              <label className={label}>Nombre del curso</label>
              <input className={input} value={form.title} onChange={(e) => set('title', e.target.value)} />
            </div>
            <div>
              <label className={label}>Descripción corta (tarjetas del catálogo)</label>
              <input className={input} value={form.short_description} maxLength={200} onChange={(e) => set('short_description', e.target.value)} />
            </div>
            <div>
              <label className={label}>Descripción completa</label>
              <textarea className={`${input} min-h-[110px] leading-relaxed`} value={form.description} onChange={(e) => set('description', e.target.value)} />
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className={label}>Precio (COP, 0 = gratis)</label>
                <input type="number" min={0} step={100} className={input} value={form.price} onChange={(e) => set('price', e.target.value)} />
              </div>
              <div>
                <label className={label}>Duración (horas)</label>
                <input type="number" min={1} className={input} value={form.duration_hours} onChange={(e) => set('duration_hours', e.target.value)} />
              </div>
              <div>
                <label className={label}>Nivel</label>
                <input className={input} value={form.level} placeholder="Inicial, Intermedio…" onChange={(e) => set('level', e.target.value)} />
              </div>
            </div>
            <div>
              <label className={label}>Enlace de pago del curso (Wompi)</label>
              <input
                className={input}
                value={form.payment_url}
                placeholder="https://checkout.wompi.co/l/…"
                onChange={(e) => set('payment_url', e.target.value)}
              />
              <p className="mt-1 text-xs text-[#64748B]">
                El botón de compra del curso abre este enlace. Si lo deja vacío, la persona solicita la matrícula por WhatsApp.
              </p>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className={label}>Categoría</label>
                <input className={input} value={form.category} onChange={(e) => set('category', e.target.value)} />
              </div>
              <div>
                <label className={label}>Docente a cargo</label>
                <input className={input} value={form.instructor_name} onChange={(e) => set('instructor_name', e.target.value)} />
              </div>
              <div>
                <label className={label}>Cargo del docente</label>
                <input className={input} value={form.instructor_role} onChange={(e) => set('instructor_role', e.target.value)} />
              </div>
            </div>
            <div>
              <label className={label}>Imagen del curso</label>
              <div className="flex items-center gap-4">
                <div className="w-40 h-24 rounded-xl bg-[#F3F8FD] border border-[#E5EDF5] overflow-hidden grid place-items-center shrink-0">
                  {form.thumbnail_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={form.thumbnail_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-[#536B83]" />
                  )}
                </div>
                <label className="px-4 py-2 rounded-xl bg-[#176FC1]/10 text-[#176FC1] text-xs font-bold cursor-pointer hover:bg-[#176FC1]/20">
                  {uploadingImg ? 'Subiendo…' : 'Cambiar imagen'}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadImage(e.target.files?.[0])} />
                </label>
              </div>
            </div>
            <div className="flex flex-wrap gap-6 pt-1">
              <label className="flex items-center gap-2 text-xs font-medium text-[#142D49] cursor-pointer">
                <input type="checkbox" className="accent-[#176FC1]" checked={form.published} onChange={(e) => set('published', e.target.checked)} />
                Publicado en el catálogo
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-[#142D49] cursor-pointer">
                <input type="checkbox" className="accent-[#176FC1]" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} />
                Destacado
              </label>
            </div>
            <p className="text-[11px] text-[#536B83]">
              La dirección del curso (por ejemplo /cursos/pilcd) no cambia al renombrarlo, para no romper enlaces ya compartidos.
            </p>
            <Msg m={courseMsg} />
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={onClose} className="px-5 py-2.5 rounded-xl bg-white border border-[#E5EDF5] text-xs font-semibold text-[#536B83]">
                Cerrar
              </button>
              <button
                onClick={saveCourse}
                disabled={savingCourse}
                className="px-5 py-2.5 rounded-xl bg-[#176FC1] hover:bg-[#142D49] text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {savingCourse ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Guardar cambios del curso
              </button>
            </div>
          </div>
        )}

        {tab === 'contenido' && (
          <div className="p-6 space-y-4">
            <Msg m={contentMsg} />
            {loading ? (
              <div className="py-10 grid place-items-center text-[#536B83]">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : (
              <>
                {modules.map((m, i) => {
                  const ml = lessons.filter((l) => l.module_id === m.id)
                  return (
                    <div key={m.id} className="rounded-2xl border border-[#E5EDF5] p-4 space-y-3">
                      <div className="flex items-start gap-2">
                        <div className="flex flex-col">
                          <button onClick={() => moveModule(i, -1)} disabled={i === 0} className="p-1 text-[#536B83] disabled:opacity-30" aria-label="Subir módulo">
                            <ChevronUp className="w-4 h-4" />
                          </button>
                          <button onClick={() => moveModule(i, 1)} disabled={i === modules.length - 1} className="p-1 text-[#536B83] disabled:opacity-30" aria-label="Bajar módulo">
                            <ChevronDown className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex-1 space-y-2">
                          <input className={`${input} font-bold`} value={m.title} onChange={(e) => editModule(m.id, { title: e.target.value })} />
                          <input
                            className={input}
                            value={m.description || ''}
                            placeholder="Descripción del módulo"
                            onChange={(e) => editModule(m.id, { description: e.target.value })}
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => saveModule(m)}
                            className="px-3 py-2 rounded-xl bg-[#176FC1] text-white text-[11px] font-bold flex items-center gap-1.5"
                          >
                            {savingId === m.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Guardar
                          </button>
                          <button onClick={() => removeModule(m)} className="px-3 py-2 rounded-xl border border-[#E5EDF5] text-[#536B83] hover:text-rose-600 text-[11px] font-semibold flex items-center gap-1.5">
                            <Trash2 className="w-3.5 h-3.5" /> Eliminar
                          </button>
                        </div>
                      </div>

                      {ml.length > 0 && (
                        <div className="space-y-2 pl-8">
                          {ml.map((l) => (
                            <details key={l.id} className="rounded-xl bg-[#F8FAFC] border border-[#E5EDF5]">
                              <summary className="px-3 py-2.5 cursor-pointer text-xs font-semibold text-[#142D49]">
                                {l.title} {!l.published && <span className="text-[#E9A83A]">(oculta)</span>}
                              </summary>
                              <div className="p-3 pt-0 space-y-2">
                                <input className={input} value={l.title} onChange={(e) => editLesson(l.id, { title: e.target.value })} />
                                <textarea
                                  className={`${input} min-h-[70px]`}
                                  value={l.description || ''}
                                  placeholder="Descripción"
                                  onChange={(e) => editLesson(l.id, { description: e.target.value })}
                                />
                                <div className="grid sm:grid-cols-3 gap-2">
                                  <div className="sm:col-span-2">
                                    <label className={label}>Video (enlace o ID de YouTube)</label>
                                    <input
                                      className={input}
                                      value={l.video_id || ''}
                                      onChange={(e) => {
                                        const v = e.target.value.trim()
                                        const yt = /youtu\.?be/.test(v) || /^[\w-]{11}$/.test(v)
                                        editLesson(l.id, { video_id: v || null, video_provider: v ? (yt ? 'youtube' : 'custom') : l.video_provider })
                                      }}
                                    />
                                  </div>
                                  <div>
                                    <label className={label}>Duración (min)</label>
                                    <input
                                      type="number"
                                      min={0}
                                      className={input}
                                      value={Math.round((l.duration_seconds || 0) / 60)}
                                      onChange={(e) => editLesson(l.id, { duration_seconds: Math.max(0, Number(e.target.value) || 0) * 60 })}
                                    />
                                  </div>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-2">
                                  <div>
                                    <label className={label}>Módulo</label>
                                    <select className={input} value={l.module_id} onChange={(e) => editLesson(l.id, { module_id: e.target.value })}>
                                      {modules.map((mm) => (
                                        <option key={mm.id} value={mm.id}>
                                          {mm.title}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label className={label}>Orden dentro del módulo</label>
                                    <input
                                      type="number"
                                      className={input}
                                      value={l.order_index}
                                      onChange={(e) => editLesson(l.id, { order_index: Number(e.target.value) || 0 })}
                                    />
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                  <div className="flex gap-5">
                                    <label className="flex items-center gap-2 text-xs text-[#142D49]">
                                      <input type="checkbox" className="accent-[#176FC1]" checked={l.published} onChange={(e) => editLesson(l.id, { published: e.target.checked })} />
                                      Visible para estudiantes
                                    </label>
                                    <label className="flex items-center gap-2 text-xs text-[#142D49]">
                                      <input type="checkbox" className="accent-[#176FC1]" checked={l.is_preview} onChange={(e) => editLesson(l.id, { is_preview: e.target.checked })} />
                                      Vista previa gratuita
                                    </label>
                                  </div>
                                  <div className="flex gap-2">
                                    <button onClick={() => removeLesson(l)} className="px-3 py-2 rounded-xl border border-[#E5EDF5] text-[#536B83] hover:text-rose-600 text-[11px] font-semibold flex items-center gap-1.5">
                                      <Trash2 className="w-3.5 h-3.5" /> Eliminar
                                    </button>
                                    <button onClick={() => saveLesson(l)} className="px-3 py-2 rounded-xl bg-[#176FC1] text-white text-[11px] font-bold flex items-center gap-1.5">
                                      {savingId === l.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Guardar lección
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </details>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
                <button onClick={addModule} className="w-full py-3 rounded-2xl border-2 border-dashed border-[#E5EDF5] text-xs font-bold text-[#176FC1] hover:bg-[#F3F8FD] flex items-center justify-center gap-2">
                  <Plus className="w-4 h-4" /> Agregar módulo
                </button>
                <p className="text-[11px] text-[#536B83]">
                  Para agregar lecciones nuevas con video o materiales PDF, use las pestañas «Módulos / Videos» y «Subir PDFs» del panel.
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
