import { NextRequest, NextResponse } from 'next/server'
import { getRequestUser, isStaff } from '@/lib/supabase/request-user'
import { hydrateStore, flushStore, mutateStore, readStore } from '@/lib/platform-store-server'
import { searchKnowledge } from '@/lib/matech/knowledge'
import { hasCourseAccess } from '@/lib/access'
import { generateMaTechResponse } from '@/lib/matech/gemini-client'

export const maxDuration = 60

const DAILY_LIMIT = Number(process.env.MATECH_DAILY_LIMIT || 25)
const MONTHLY_LIMIT = Number(process.env.MATECH_MONTHLY_LIMIT || 400)
const COOLDOWN_SECONDS = 5

interface UsageEntry {
  day: string
  dayCount: number
  month: string
  monthCount: number
  last: number
}
type UsageMap = Record<string, UsageEntry>

function bogotaDate() {
  const d = new Date(Date.now() - 5 * 3600 * 1000).toISOString()
  return { day: d.slice(0, 10), month: d.slice(0, 7) }
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: NextRequest) {
  try {
    const me = await getRequestUser(request.headers.get('authorization'))
    if (!me) {
      return json({ error: 'Inicie sesión para conversar con MaTech.' }, 401)
    }

    const body = await request.json().catch(() => ({}))
    const question = typeof body.question === 'string' ? body.question.trim() : ''
    if (!question) return json({ error: 'Escriba su pregunta.' }, 400)
    if (question.length > 2000) return json({ error: 'La pregunta supera los 2000 caracteres.' }, 400)

    await hydrateStore()
    // MaTech es parte del curso: solo para estudiantes matriculados (y el equipo).
    const courseId = typeof body.courseId === 'string' ? body.courseId : null
    const enrolledSomewhere = (readStore().enrollments || []).some((e) => e.user_id === me.id && e.status === 'active')
    if (!isStaff(me) && !(courseId ? hasCourseAccess(readStore(), me, courseId) : enrolledSomewhere)) {
      return json({ error: 'MaTech está disponible para los estudiantes matriculados en el curso.' }, 403)
    }

    // Cuota por estudiante (el personal no tiene límite)
    const { day, month } = bogotaDate()
    const usage = ((readStore() as unknown as { matech_usage?: UsageMap }).matech_usage || {}) as UsageMap
    const u: UsageEntry = usage[me.id] || { day, dayCount: 0, month, monthCount: 0, last: 0 }
    const dayCount = u.day === day ? u.dayCount : 0
    const monthCount = u.month === month ? u.monthCount : 0
    if (!isStaff(me)) {
      const wait = COOLDOWN_SECONDS - (Date.now() - u.last) / 1000
      if (wait > 0) return json({ error: `Espere ${Math.ceil(wait)} segundos antes de la siguiente pregunta.` }, 429)
      if (dayCount >= DAILY_LIMIT)
        return json({ error: `Alcanzó las ${DAILY_LIMIT} consultas de hoy. Mañana podrá seguir preguntando.`, remainingDaily: 0 }, 429)
      if (monthCount >= MONTHLY_LIMIT)
        return json({ error: `Alcanzó las ${MONTHLY_LIMIT} consultas de este mes.`, remainingDaily: 0 }, 429)
    }

    const chatHistory = Array.isArray(body.chatHistory)
      ? body.chatHistory
          .filter((h: any) => h && (h.role === 'user' || h.role === 'assistant') && typeof h.text === 'string')
          .slice(-6)
          .map((h: any) => ({ role: h.role, text: String(h.text).slice(0, 1500) }))
      : undefined

    // Recuperación: la pregunta actual más la anterior del estudiante, para seguir el hilo
    const prevUser = chatHistory?.filter((h: any) => h.role === 'user').slice(-1)[0]?.text || ''
    const moduleTitle = typeof body.lessonContext?.moduleTitle === 'string' ? body.lessonContext.moduleTitle : undefined
    let contextChunks = searchKnowledge(question, 6, moduleTitle)
    if (contextChunks.length < 3 && prevUser) contextChunks = searchKnowledge(`${question} ${prevUser}`, 6, moduleTitle)

    const result = await generateMaTechResponse({
      question,
      courseTitle: typeof body.courseTitle === 'string' ? body.courseTitle.slice(0, 200) : 'Ingreso a la carrera docente',
      studentName: typeof body.studentName === 'string' ? body.studentName.slice(0, 80) : undefined,
      contextChunks,
      chatHistory,
    })

    mutateStore((state) => {
      const s = state as unknown as { matech_usage?: UsageMap }
      s.matech_usage = s.matech_usage || {}
      s.matech_usage[me.id] = { day, dayCount: dayCount + 1, month, monthCount: monthCount + 1, last: Date.now() }
    })
    await flushStore()

    return json({
      replyText: result.replyText,
      sources: result.sourcesUsed.map((s) => ({
        document_id: 'curso',
        document_title: s.documentTitle,
        page_number: s.pageNumber,
        excerpt: s.excerpt,
      })),
      model: result.modelUsed,
      conversationId: typeof body.conversationId === 'string' ? body.conversationId : `conv-${Date.now()}`,
      remainingDaily: isStaff(me) ? DAILY_LIMIT : Math.max(0, DAILY_LIMIT - dayCount - 1),
      remainingMonthly: isStaff(me) ? MONTHLY_LIMIT : Math.max(0, MONTHLY_LIMIT - monthCount - 1),
    })
  } catch (error: any) {
    console.error('[API /api/matech/chat] Error:', error)
    return json({ error: 'MaTech no pudo responder en este momento. Intente de nuevo.' }, 500)
  }
}
