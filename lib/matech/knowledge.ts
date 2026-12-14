/**
 * Base de conocimiento de MaTech construida con el contenido real de los módulos
 * (lecturas oficiales, guías de taller y guiones de los videos). No incluye las
 * preguntas de los simulacros, para que el mentor no entregue sus respuestas.
 *
 * La recuperación es léxica (sin embeddings): normaliza tildes, quita palabras
 * vacías y puntúa cada fragmento con una variante de BM25. Para ~60 fragmentos
 * es instantánea y no depende de ningún servicio externo.
 */
import knowledge from '@/data/matech-knowledge.json'
import type { MaTechRagContextChunk } from './gemini-client'

interface KnowledgeChunk {
  source: string
  section: string
  text: string
}

const STOP = new Set(
  `a al algo algun alguna algunas alguno algunos ante antes aqui asi aun como con contra cual cuales cuando de del desde donde dos el ella ellas ellos en entre era es esa esas ese eso esos esta estas este esto estos fue ha hay la las le les lo los mas me mi mis muy no nos o otra otro para pero por porque que quien se sea segun ser si sin sobre son su sus tambien tan te tiene tu tus un una uno unos usted y ya yo cual puedo debo hacer hace profe hola favor gracias explicame explique digame dime quiero saber`.split(
    /\s+/
  )
)

export function normalize(s: string): string[] {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ñ\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) => (w.length > 5 ? w.replace(/(es|s)$/, '') : w))
}

const CHUNKS = knowledge as KnowledgeChunk[]
const DOCS = CHUNKS.map((c) => normalize(`${c.section} ${c.text}`))
const AVG = DOCS.reduce((a, d) => a + d.length, 0) / Math.max(DOCS.length, 1)
const DF = new Map<string, number>()
for (const d of DOCS) for (const w of new Set(d)) DF.set(w, (DF.get(w) || 0) + 1)

/** Detecta «módulo 1», «M1», etc. para priorizar ese módulo. */
function moduleHint(q: string): string | null {
  const m = q.toLowerCase().match(/m(?:o|ó)dulo\s*(\d+)|\bm(\d+)\b/)
  return m ? `M${m[1] || m[2]}` : null
}

export function searchKnowledge(query: string, topK = 6, contextModule?: string): MaTechRagContextChunk[] {
  const q = normalize(query)
  if (q.length === 0) return []
  const hint = moduleHint(query) || (contextModule ? moduleHint(contextModule) : null)
  const k1 = 1.4
  const b = 0.75
  const scored = DOCS.map((doc, i) => {
    const tf = new Map<string, number>()
    for (const w of doc) tf.set(w, (tf.get(w) || 0) + 1)
    let score = 0
    for (const w of new Set(q)) {
      const f = tf.get(w)
      if (!f) continue
      const idf = Math.log(1 + (DOCS.length - (DF.get(w) || 0) + 0.5) / ((DF.get(w) || 0) + 0.5))
      score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * doc.length) / AVG)))
    }
    if (hint && CHUNKS[i].section.startsWith(hint)) score *= 1.6
    return { i, score }
  })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)

  return scored.map(({ i }) => ({
    documentTitle: `${CHUNKS[i].source} — ${CHUNKS[i].section.replace(/^M\d+ · /, '')}`,
    content: CHUNKS[i].text,
  }))
}
