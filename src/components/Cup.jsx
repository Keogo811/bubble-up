import { useEffect, useMemo, useRef } from 'react'
import { prefersReducedMotion } from '../lib/hooks'

// Le gobelet de l'accueil : de vraies perles, avec gravité et collisions.
// La boucle s'arrête dès que tout est posé, elle ne consomme rien au repos.
const CUP = { cx: 210, top: 196, bottom: 540, topHalf: 146, bottomHalf: 112 }
const halfAt = (y) => CUP.topHalf + ((y - CUP.top) / (CUP.bottom - CUP.top)) * (CUP.bottomHalf - CUP.topHalf)
const KINDS = ['die', 'meeple', 'dpad', 'coin', 'heart']

function makePearls() {
  // Suite pseudo-aléatoire fixe : le gobelet est identique à chaque visite.
  let seed = 7
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  return Array.from({ length: 18 }, (_, i) => {
    const kind = i % 4 === 2 ? KINDS[Math.floor(i / 4)] : 'pearl'
    return { id: i, kind, r: kind === 'pearl' ? 18 + rnd() * 6 : 27, x: CUP.cx + (rnd() - 0.5) * 170, y: -60 - i * 34, vx: 0, vy: 0, a: rnd() * 80 - 40 }
  })
}

function step(pearls) {
  let speed = 0
  for (const p of pearls) {
    p.vy += 0.42
    // Le thé freine la chute.
    const drag = p.y > CUP.top + 40 ? 0.955 : 0.995
    p.vx *= drag; p.vy *= drag
    p.x += p.vx; p.y += p.vy
    p.a += p.vx * 1.6
  }
  for (let k = 0; k < 5; k++) {
    for (let i = 0; i < pearls.length; i++) {
      const a = pearls[i]
      for (let j = i + 1; j < pearls.length; j++) {
        const b = pearls[j]
        const dx = b.x - a.x; const dy = b.y - a.y
        const min = a.r + b.r; const d2 = dx * dx + dy * dy
        if (d2 >= min * min || d2 === 0) continue
        const d = Math.sqrt(d2); const push = (min - d) / 2
        const nx = dx / d; const ny = dy / d
        a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
        if (rel < 0) { const f = rel * 0.55; a.vx += f * nx; a.vy += f * ny; b.vx -= f * nx; b.vy -= f * ny }
      }
      const half = halfAt(Math.max(a.y, CUP.top)) - a.r - 5
      if (a.x < CUP.cx - half) { a.x = CUP.cx - half; a.vx = Math.abs(a.vx) * 0.3 }
      if (a.x > CUP.cx + half) { a.x = CUP.cx + half; a.vx = -Math.abs(a.vx) * 0.3 }
      if (a.y > CUP.bottom - a.r - 5) { a.y = CUP.bottom - a.r - 5; if (a.vy > 0) a.vy *= -0.15; a.vx *= 0.9 }
    }
  }
  for (const p of pearls) speed = Math.max(speed, Math.abs(p.vx) + Math.abs(p.vy))
  return speed
}

function Token({ kind, r }) {
  if (kind === 'die') return <><rect x={-r * 0.78} y={-r * 0.78} width={r * 1.56} height={r * 1.56} rx="9" fill="#fff" /><g fill="#2b1730"><circle cx="-10" cy="-10" r="4" /><circle cx="10" cy="-10" r="4" /><circle r="4" /><circle cx="-10" cy="10" r="4" /><circle cx="10" cy="10" r="4" /></g></>
  if (kind === 'meeple') return <path d="M0-24a9 9 0 0 1 8 13c9 1 17 5 17 10 0 4-7 4-12 4l8 15c2 4 0 6-4 6H7L0 14l-7 10h-10c-4 0-6-2-4-6l8-15c-5 0-12 0-12-4 0-5 8-9 17-10A9 9 0 0 1 0-24Z" fill="#45cfa6" />
  if (kind === 'dpad') return <><circle r={r} fill="#56bdf9" /><path d="M-6-17h12v11h11V6H6v11H-6V6h-11V-6h11v-11Z" fill="#fff" /></>
  if (kind === 'coin') return <><circle r={r - 1} fill="#ffc42e" /><circle r={r - 7} fill="none" stroke="#fff" strokeWidth="3" /><path d="M0-10 3-3l7 .5-5.5 4.5L6.5 9 0 5l-6.5 4 2-7-5.5-4.5L-3-3Z" fill="#fff" /></>
  return <><circle r={r} fill="#fff" /><path d="M0 16S-16 6-16-4A8.5 8.5 0 0 1 0-8 8.5 8.5 0 0 1 16-4C16 6 0 16 0 16Z" fill="#e3274a" /></>
}

export default function Cup() {
  const pearls = useMemo(makePearls, [])
  const svg = useRef(null)
  const nodes = useRef([])
  const wake = useRef(() => {})

  useEffect(() => {
    let frame = 0
    let calm = 0
    const draw = () => pearls.forEach((p, i) => nodes.current[i]?.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.a.toFixed(1)})`))

    if (prefersReducedMotion()) {
      for (let i = 0; i < 900; i++) step(pearls)
      draw()
      return undefined
    }
    let last = 0
    let owed = 0
    const loop = (t) => {
      // Pas de temps fixe : même vitesse sur un écran 60 Hz ou 144 Hz.
      owed = Math.min(owed + (last ? t - last : 16), 50)
      last = t
      let speed = 0
      while (owed >= 16) { speed = Math.max(speed, step(pearls)); owed -= 16; calm = speed < 0.9 ? calm + 1 : 0 }
      draw()
      frame = calm > 45 ? 0 : requestAnimationFrame(loop)
    }
    wake.current = () => { calm = 0; if (!frame) { last = 0; frame = requestAnimationFrame(loop) } }
    wake.current()
    return () => { cancelAnimationFrame(frame); frame = 0 }
  }, [pearls])

  const stir = (event) => {
    if (prefersReducedMotion()) return
    const box = svg.current.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 420
    const y = ((event.clientY - box.top) / box.height) * 590
    let touched = false
    for (const p of pearls) {
      const dx = p.x - x; const dy = p.y - y; const d = Math.hypot(dx, dy)
      if (d < 62 && d > 0) { p.vx += (dx / d) * 2.4; p.vy += (dy / d) * 2.4 - 0.6; touched = true }
    }
    if (touched) wake.current()
  }
  const shake = () => {
    if (prefersReducedMotion()) return
    for (const p of pearls) { p.vx += (Math.random() - 0.5) * 22; p.vy -= 9 + Math.random() * 13 }
    wake.current()
  }

  return (
    <button type="button" className="cup" onClick={shake} onPointerMove={stir} aria-label="Secouer le gobelet">
      <svg ref={svg} viewBox="0 0 420 590" aria-hidden="true">
        <defs>
          <clipPath id="cup-in"><path d="M62 190h296l-30 340a24 24 0 0 1-24 22H116a24 24 0 0 1-24-22L62 190Z" /></clipPath>
        </defs>
        <path className="cup-straw" d="M246 300 292 26" />
        <path className="cup-straw-stripe" d="M246 300 292 26" />
        <path d="M62 190h296l-30 340a24 24 0 0 1-24 22H116a24 24 0 0 1-24-22L62 190Z" fill="#fff" opacity=".55" />
        <g clipPath="url(#cup-in)">
          <path className="cup-tea" d="M-420 238q52.5-26 105 0t105 0 105 0 105 0 105 0 105 0 105 0 105 0 105 0V600H-420Z" />
          {[[120, 500, 0], [300, 470, 1.6], [205, 520, 3.1], [262, 500, 4.3]].map(([x, y, d]) => <circle key={x} className="cup-bubble" cx={x} cy={y} r="7" style={{ animationDelay: `${d}s` }} />)}
          {pearls.map((p, i) => (
            <g key={p.id} ref={(el) => { nodes.current[i] = el }} transform={`translate(${p.x} ${p.y})`}>
              {p.kind === 'pearl'
                ? <><circle r={p.r} fill="#2b1730" /><ellipse cx={-p.r * 0.32} cy={-p.r * 0.38} rx={p.r * 0.28} ry={p.r * 0.18} fill="#fff" opacity=".45" transform="rotate(-35)" /></>
                : <Token kind={p.kind} r={p.r} />}
            </g>
          ))}
        </g>
        <g className="cup-face">
          <circle cx="166" cy="312" r="11" fill="#2b1730" /><circle cx="254" cy="312" r="11" fill="#2b1730" />
          <circle cx="162" cy="308" r="3.5" fill="#fff" /><circle cx="250" cy="308" r="3.5" fill="#fff" />
          <path d="M194 322c7 11 25 11 32 0" fill="none" stroke="#2b1730" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="140" cy="332" rx="13" ry="8" fill="#e3274a" opacity=".35" /><ellipse cx="280" cy="332" rx="13" ry="8" fill="#e3274a" opacity=".35" />
        </g>
        <path d="M84 214h20l22 316h-8a12 12 0 0 1-12-11L84 214Z" fill="#fff" opacity=".5" />
        <path d="M78 172c0-78 58-116 132-116s132 38 132 116Z" fill="#fff" opacity=".42" />
        <path d="M104 160c4-44 30-70 66-82" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".8" />
        <rect x="46" y="168" width="328" height="30" rx="15" fill="#fff" />
      </svg>
    </button>
  )
}
