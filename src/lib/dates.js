// Les dates d'événement sont stockées en 'AAAA-MM-JJ' et 'HH:MM', à l'heure de Paris.
const pad = (n) => String(n).padStart(2, '0')
export const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const todayKey = () => toKey(new Date())
export const addDays = (n, from = new Date()) => { const d = new Date(from); d.setDate(d.getDate() + n); return toKey(d) }

export function parseDate(key) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key ?? '')
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null
}

const fmt = (options) => new Intl.DateTimeFormat('fr-FR', options)
const long = fmt({ weekday: 'long', day: 'numeric', month: 'long' })
const longYear = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

// Un ancien événement peut avoir une date en texte libre : on l'affiche telle quelle.
export function formatDate(key) {
  const d = parseDate(key)
  if (!d) return key || 'Date à venir'
  return cap((d.getFullYear() === new Date().getFullYear() ? long : longYear).format(d))
}
export const dayNumber = (key) => parseDate(key)?.getDate() ?? '?'
export const dayName = (key) => { const d = parseDate(key); return d ? fmt({ weekday: 'short' }).format(d).replace('.', '') : '' }
export const monthName = (key) => { const d = parseDate(key); return d ? fmt({ month: 'short' }).format(d).replace('.', '') : '' }
export const formatTime = (t) => (t ? t.replace(':', 'h').replace(/h00$/, 'h') : '')
export const formatHours = (e) => (e.time ? `${formatTime(e.time)}${e.endTime ? ` à ${formatTime(e.endTime)}` : ''}` : '')

export function relativeDay(key) {
  const d = parseDate(key)
  if (!d) return ''
  const days = Math.round((d - parseDate(todayKey())) / 864e5)
  if (days === 0) return "Aujourd'hui"
  if (days === 1) return 'Demain'
  if (days > 1 && days < 7) return `Dans ${days} jours`
  return ''
}

// Sans date lisible, l'événement reste visible plutôt que de disparaître.
export const isPast = (event) => { const d = parseDate(event.date); return d ? event.date < todayKey() : false }
export const byDate = (a, b) => `${a.date ?? ''}${a.time ?? ''}`.localeCompare(`${b.date ?? ''}${b.time ?? ''}`)

export function formatWhen(ms) {
  if (!ms) return "à l'instant"
  const d = new Date(ms)
  const time = fmt({ hour: '2-digit', minute: '2-digit' }).format(d)
  return toKey(d) === todayKey() ? time : `${fmt({ day: 'numeric', month: 'short' }).format(d)}, ${time}`
}
