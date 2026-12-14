import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client'
import { Certificate, Course } from '@/types/database'
import { fetchPlatformState, mutatePlatformState } from '@/lib/platform-state-client'

export interface CertificateWithCourse extends Certificate {
  course?: Partial<Course>
}

export async function getUserCertificates(
  userId: string
): Promise<{ data: CertificateWithCourse[] | null; error: Error | null }> {
  try {
    const state = await fetchPlatformState()
    const courseMap = new Map((state?.courses || []).map((c) => [c.id, c]))
    const stateCerts = (state?.certificates || [])
      .filter((c) => c.user_id === userId)
      .map((c) => ({
        ...c,
        course: courseMap.get(c.course_id),
      }))

    const map = new Map<string, CertificateWithCourse>()
    for (const c of stateCerts) {
      map.set(c.course_id, c)
    }

    if (isSupabaseConfigured()) {
      try {
        const client = getSupabase()
        const { data, error } = await client
          .from('certificates')
          .select('*, course:courses(title, thumbnail_url, category, duration_hours)')
          .eq('user_id', userId)
          .order('issued_at', { ascending: false })

        if (!error && data) {
          for (const item of data as CertificateWithCourse[]) {
            if (!map.has(item.course_id)) {
              map.set(item.course_id, {
                ...item,
                course: courseMap.get(item.course_id) || item.course,
              })
            }
          }
        }
      } catch {
        // Fallback to stateCerts
      }
    }

    return { data: Array.from(map.values()), error: null }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error al obtener certificados'
    return { data: [], error: new Error(msg) }
  }
}

export async function getCertificateByNumber(
  certNumber: string
): Promise<{ data: CertificateWithCourse | null; error: Error | null }> {
  try {
    const state = await fetchPlatformState()
    const courseMap = new Map((state?.courses || []).map((c) => [c.id, c]))
    const match = (state?.certificates || []).find(
      (c) => c.certificate_number.toLowerCase() === certNumber.trim().toLowerCase()
    )

    if (match) {
      return {
        data: {
          ...match,
          course: courseMap.get(match.course_id),
        },
        error: null,
      }
    }

    if (isSupabaseConfigured()) {
      try {
        const client = getSupabase()
        const { data, error } = await client
          .from('certificates')
          .select('*, course:courses(title, thumbnail_url)')
          .eq('certificate_number', certNumber)
          .maybeSingle()

        if (!error && data) {
          return { data: data as CertificateWithCourse, error: null }
        }
      } catch {
        // Fallback
      }
    }

    return { data: null, error: null }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error al validar certificado'
    return { data: null, error: new Error(msg) }
  }
}

export async function issueCourseCertificate(
  _userId: string,
  courseId: string
): Promise<{ data: CertificateWithCourse | null; error: Error | null }> {
  // El certificado lo emite el servidor, y solo cuando el curso está terminado por completo.
  try {
    const { authHeaders } = await import('@/lib/platform-state-client')
    const res = await fetch('/api/certificates/issue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
      body: JSON.stringify({ courseId }),
    })
    const json = await res.json().catch(() => ({}))
    if (!res.ok || !json.certificate) return { data: null, error: new Error(json.error || 'No se pudo emitir el certificado.') }
    const state = await fetchPlatformState().catch(() => null)
    const course = (state?.courses || []).find((c) => c.id === courseId)
    return { data: { ...json.certificate, course }, error: null }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error al emitir certificado'
    return { data: null, error: new Error(msg) }
  }
}
