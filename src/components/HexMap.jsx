import { useMemo, useState } from 'react'

// Le 13e arrondissement en carte de wargame. On clique, le pion se déplace,
// le coût dépend du terrain. Les emplacements sont approximatifs.
const ROWS = [
  '........hrs......',
  '.......hhrrs.....',
  '......hhhhrs.....',
  '.....hhhhhrrs....',
  '....hhhhhhhrls...',
  '...hhhehhhhrrls..',
  '..hbbhhphttrrhs..',
  '..hbbhhphtthrrhs.',
  '.phhhhhhhttthrhs.',
  '.pphhhhhhthhhhhs.',
  '..hhhhhhhhhhhhh..',
]
const TERRAIN = {
  h: { name: 'Rue', cost: 1, note: 'On y marche. C’est déjà bien.' },
  t: { name: 'Tours', cost: 2, note: 'Escalators en panne : le mouvement coûte double.' },
  p: { name: 'Parc', cost: 1, note: 'Pause goûter autorisée.' },
  b: { name: 'Butte', cost: 2, note: 'Ça monte.' },
  e: { name: 'Rond-point', cost: 1, note: 'Compter un tour de réflexion avant de sortir.' },
  r: { name: 'Voies ferrées', cost: 3, note: 'Chercher le pont.' },
  l: { name: 'Bibliothèque', cost: 1, note: 'Chuchoter.' },
  s: { name: 'Seine', cost: Infinity, note: 'Infranchissable sans bateau.' },
}
const PLACES = {
  '9,0': 'Austerlitz', '7,2': 'La Salpêtrière', '5,3': 'Les Gobelins', '6,5': "Place d'Italie", '12,4': 'BnF', '3,6': 'Butte-aux-Cailles',
  '7,6': 'Parc de Choisy', '10,7': 'Olympiades', '6,10': "Porte d'Italie", '11,10': "Porte d'Ivry", '1,9': 'Parc Kellermann',
}
// Décalage de chaque nom par rapport au centre de son hexagone.
const LABELS = [
  ['9,0', -34, 0, 'end'], ['7,2', 0, 5, 'middle'], ['5,3', 0, 5, 'middle'], ['6,5', 0, 40, 'middle'], ['12,4', 34, -14, 'start'], ['3,6', 0, 34, 'middle'],
  ['7,6', 0, 36, 'middle'], ['10,7', 0, 38, 'middle'], ['6,10', 0, 8, 'middle'], ['11,10', 0, 8, 'middle'], ['1,9', 0, 40, 'middle'],
]

const R = 31
const H = Math.sqrt(3) * R
const center = (c, r) => [40 + c * R * 1.5, 44 + r * H + (c % 2 ? H / 2 : 0)]
const centerOf = (k) => center(...k.split(',').map(Number))
const corners = (x, y) => Array.from({ length: 6 }, (_, i) => `${(x + R * Math.cos((i * Math.PI) / 3)).toFixed(1)},${(y + R * Math.sin((i * Math.PI) / 3)).toFixed(1)}`).join(' ')
const at = (c, r) => ROWS[r]?.[c]
const key = (c, r) => `${c},${r}`
const around = (c, r) => (c % 2 ? [[0, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]] : [[0, -1], [1, -1], [1, 0], [0, 1], [-1, 0], [-1, -1]]).map(([a, b]) => [c + a, r + b])
const cells = ROWS.flatMap((row, r) => [...row].map((t, c) => ({ c, r, t, k: key(c, r) }))).filter((x) => x.t !== '.')

// Dijkstra : coût et chemin le moins cher depuis le pion vers chaque hexagone.
function routes(from) {
  const dist = { [from]: 0 }
  const back = {}
  const todo = [from]
  while (todo.length) {
    todo.sort((a, b) => dist[a] - dist[b])
    const k = todo.shift()
    for (const [a, b] of around(...k.split(',').map(Number))) {
      const t = at(a, b)
      if (!t || t === '.' || t === 's') continue
      const n = key(a, b)
      const d = dist[k] + TERRAIN[t].cost
      if (d < (dist[n] ?? Infinity)) { dist[n] = d; back[n] = k; if (!todo.includes(n)) todo.push(n) }
    }
  }
  return { dist, path: (to) => { const p = [to]; while (back[p[0]]) p.unshift(back[p[0]]); return p } }
}

const BLOCKS = [[-13, -9, 7, 5], [-2, -12, 9, 6], [10, -5, 6, 8], [-15, 4, 9, 5], [0, 2, 6, 8], [9, 8, 7, 5]]

function Terrain({ t, seed }) {
  if (t === 't') return <g className="m-solid">{[[-15, 24], [-3, 31], [9, 19]].map(([a, h]) => <g key={a}><rect x={a} y={17 - h} width="9" height={h} />{Array.from({ length: Math.floor(h / 6) - 1 }, (_, i) => <path key={i} className="m-cut" d={`M${a + 2} ${22 - h + i * 6}h5`} />)}</g>)}</g>
  if (t === 'p') return <g className="m-line">{[[-12, 2], [1, -7], [11, 5], [-2, 12]].map(([a, b]) => <path key={a} d={`M${a} ${b + 5}v-6m-4 1c0-9 8-9 8 0z`} />)}</g>
  if (t === 'b') return <g className="m-line"><path d="M-19 9Q0-17 19 9M-12 13Q0-3 12 13" />{[-9, -3, 3, 9].map((a) => <path key={a} d={`M${a} ${Math.abs(a) * 0.6 - 7}v6`} />)}</g>
  if (t === 's') return <g className="m-line">{[-13, -4, 5, 14].map((b) => <path key={b} d={`M-17 ${b}q4.2-6 8.5 0t8.5 0 8.5 0 8.5 0`} />)}</g>
  if (t === 'r') return <g className="m-line"><path d="m-11-25 16 50M-3-26l16 50" />{[-18, -10, -2, 6, 14].map((b) => <path key={b} d={`M${-12 + b * 0.32} ${b}l16-4`} />)}</g>
  if (t === 'e') return <g className="m-line"><circle r="13" /><circle r="5" className="m-solid" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M13 0h10" transform={`rotate(${i * 45 + 22.5})`} />)}</g>
  if (t === 'l') return <g className="m-solid">{[0, 90, 180, 270].map((a) => <path key={a} d="M-15-15h11v4h-7v7h-4z" transform={`rotate(${a})`} />)}</g>
  return <g className="m-soft">{BLOCKS.filter((_, i) => (seed * 7 + i * 5) % 4 !== 0).map(([a, b, w, h]) => <rect key={`${a}${b}`} x={a} y={b} width={w} height={h} />)}</g>
}

export default function HexMap() {
  const [pawn, setPawn] = useState('6,5')
  const [hover, setHover] = useState(null)
  const [spent, setSpent] = useState(0)
  const { dist, path } = useMemo(() => routes(pawn), [pawn])
  const shown = hover ?? pawn
  const terrain = TERRAIN[at(...shown.split(',').map(Number))]
  const go = (k) => { if (dist[k] > 0) { setSpent(spent + dist[k]); setPawn(k); setHover(null) } }
  const [px, py] = centerOf(pawn)

  return (
    <figure className="map">
      <svg viewBox="0 0 800 650" role="group" aria-label="Carte du 13e arrondissement en hexagones">
        <g onMouseLeave={() => setHover(null)}>
          {cells.map(({ c, r, t, k }) => {
            const [x, y] = center(c, r)
            return (
              <g key={k} className={`hex hex-${t} ${hover === k ? 'is-on' : ''}`} onMouseEnter={() => setHover(k)} onClick={() => go(k)}
                {...(PLACES[k] && { role: 'button', tabIndex: 0, 'aria-label': `Aller à ${PLACES[k]}`, onFocus: () => setHover(k), onBlur: () => setHover(null), onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(k) } } })}>
                <polygon points={corners(x, y)} />
                <g transform={`translate(${x} ${y})`}><Terrain t={t} seed={c * 3 + r} /></g>
              </g>
            )
          })}
        </g>
        {hover && dist[hover] > 0 && <polyline points={path(hover).map((k) => centerOf(k).join(',')).join(' ')} className="m-trail" />}
        <g className="m-names">{LABELS.map(([k, dx, dy, anchor]) => { const [x, y] = centerOf(k); return <text key={k} x={x + dx} y={y + dy} textAnchor={anchor}>{PLACES[k]}</text> })}</g>
        <text className="m-river" transform="translate(742 330) rotate(66)">La Seine</text>
        <g className="m-pawn" style={{ transform: `translate(${px}px, ${py}px)` }}>
          <ellipse cx="4" cy="14" rx="15" ry="5" />
          <path d="M-14 12c0-9 9-10 9-19a9 9 0 1 1 10 0c0 9 9 10 9 19Z" />
        </g>
        <g className="m-rose" transform="translate(70 330)"><path d="M0-34 9 0 0 34-9 0Z" /><path d="M0-34 9 0H-9Z" className="m-solid" /><text y="-41">N</text></g>
      </svg>
      <figcaption aria-live="polite">
        <span><b>{PLACES[shown] ?? terrain.name}.</b> {terrain.note}</span>
        <span className="map-cost">{hover && hover !== pawn ? (dist[hover] ? `Coût : ${dist[hover]} points de mouvement` : 'Hors de portée') : spent ? `${spent} points de mouvement dépensés` : 'Clique sur un hexagone pour déplacer le pion'}</span>
      </figcaption>
    </figure>
  )
}
