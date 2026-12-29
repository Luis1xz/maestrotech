/** Enlace para agregar un encuentro a Google Calendar. */
export function calendarLink(title: string, start: string, end: string) {
  const f = (d: string) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, '')
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Legado Docente. ${title}`,
    dates: `${f(start)}/${f(end)}`,
    details: 'Entre a su aula en legadodocente.com para conectarse.',
  })
  return `https://calendar.google.com/calendar/render?${q}`
}
