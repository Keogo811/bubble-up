import { parseDate, toKey } from './dates'

const compact = (s) => s.replace(/[-:]/g, '')
const addHours = (time, h) => { const [a, b] = time.split(':').map(Number); return [a + h, b] }

function range(event) {
  if (!parseDate(event.date)) return null
  if (!event.time) {
    const next = parseDate(event.date); next.setDate(next.getDate() + 1)
    return { allDay: true, start: compact(event.date), end: compact(toKey(next)) }
  }
  const [h, m] = event.endTime ? event.endTime.split(':').map(Number) : addHours(event.time, 3)
  const end = parseDate(event.date); end.setHours(h, m)
  // Un événement qui finit après minuit se termine le lendemain.
  if (event.endTime && event.endTime <= event.time) end.setDate(end.getDate() + 1)
  const p = (n) => String(n).padStart(2, '0')
  return { allDay: false, start: `${compact(event.date)}T${compact(event.time)}00`, end: `${compact(toKey(end))}T${p(end.getHours())}${p(end.getMinutes())}00` }
}

export function googleCalendarUrl(event) {
  const r = range(event)
  if (!r) return null
  const params = new URLSearchParams({ action: 'TEMPLATE', text: event.title, dates: `${r.start}/${r.end}`, ctz: 'Europe/Paris', location: event.location ?? '', details: event.description ?? '' })
  return `https://calendar.google.com/calendar/render?${params}`
}

const esc = (s = '') => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1')

export function buildIcs(event) {
  const r = range(event)
  if (!r) return null
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '')
  const when = r.allDay ? [`DTSTART;VALUE=DATE:${r.start}`, `DTEND;VALUE=DATE:${r.end}`] : [`DTSTART;TZID=Europe/Paris:${r.start}`, `DTEND;TZID=Europe/Paris:${r.end}`]
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bubble Up//FR', 'BEGIN:VEVENT', `UID:${event.id}@bubble-up`, `DTSTAMP:${stamp}`, ...when,
    `SUMMARY:${esc(event.title)}`, `LOCATION:${esc(event.location)}`, `DESCRIPTION:${esc(event.description)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
}

export function downloadFile(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
