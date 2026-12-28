const norm = (s) => s.trim().toLowerCase()
export const common = (a = [], b = []) => { const set = new Set(b.map(norm)); return a.filter((x) => set.has(norm(x))) }

// Affinité de 0 à 100 : les jeux d'abord, puis les disponibilités et les envies.
export function affinity(me, other) {
  const games = common(me.games, other.games).length
  const slots = common(me.availability, other.availability).length
  const wants = common(me.lookingFor, other.lookingFor).length
  return Math.min(100, Math.min(games, 3) * 22 + Math.min(slots, 2) * 10 + Math.min(wants, 2) * 7)
}

export const pairId = (a, b) => (a < b ? `${a}_${b}` : `${b}_${a}`)
