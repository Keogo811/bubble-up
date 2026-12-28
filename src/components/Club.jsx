import { useEffect, useRef, useState } from 'react'
import scene from '../config/scene.json'
import { img, watchVisible } from '../lib/images'

// La maquette du club. Le décor est une image fixe ; les personnages sont découpés
// à part pour pouvoir bouger. Allumer les lampes fait un fondu entre deux éclairages.
const kinds = { 9: 'die', 13: 'cat' }

export default function Club({ night }) {
  const box = useRef(null)
  const [visible, setVisible] = useState(true)
  useEffect(() => watchVisible(box.current, setVisible), [])
  return (
    <div ref={box} className={`club ${night ? 'is-night' : ''} ${visible ? '' : 'is-paused'}`} role="img" aria-label="Maquette du club : des personnages en bois jouent autour d'une table, sur un canapé et à l'atelier de peinture">
      {['jour', 'soir'].map((m) => <img key={m} className={`light-${m}`} src={img(`club-${m}`)} alt="" width="2000" height="1333" />)}
      <span className="club-tv" />
      {scene.bulbs.map(([x, y], i) => <i key={i} className="bulb" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.73) % 5}s` }} />)}
      {Object.entries(scene.movers).map(([id, [x, y, w]]) => (
        <span key={id} className={`mover mover-${kinds[id] ?? 'person'}`} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, animationDelay: `${-((id * 1.37) % 5)}s`, animationDuration: `${4.4 + ((id * 0.61) % 2.4)}s` }}>
          {['jour', 'soir'].map((m) => <img key={m} className={`light-${m}`} src={img(`club-${m}-${id}`)} alt="" />)}
        </span>
      ))}
    </div>
  )
}
