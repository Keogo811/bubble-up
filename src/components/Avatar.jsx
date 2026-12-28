import { defaultAvatar } from '../config/catalog'

const INK = '#2b1730'
const line = { stroke: INK, strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }
const eyes = <><circle cx="41" cy="56" r="3.6" fill={INK} /><circle cx="59" cy="56" r="3.6" fill={INK} /></>
const smile = <path d="M45 63c2.5 3.5 7.5 3.5 10 0" {...line} />

const faces = {
  sourire: <>{eyes}{smile}</>,
  clin: <><circle cx="41" cy="56" r="3.6" fill={INK} /><path d="M55 57c2-2.5 6-2.5 8 0" {...line} />{smile}</>,
  cool: <><path d="M33 52h34v3c0 5-3 7.5-7.5 7.5S52.5 60 52 56h-4c-.5 4-3 6.5-7.5 6.5S33 60 33 55v-3Z" fill={INK} /><path d="M46 69c2.5 1.5 6 1 8-1" {...line} /></>,
  surpris: <>{eyes}<ellipse cx="50" cy="66" rx="3.6" ry="4.4" fill={INK} /></>,
  zen: <><path d="M36 56c2 2.5 6 2.5 8 0M56 56c2 2.5 6 2.5 8 0" {...line} />{smile}</>,
  malin: <><path d="m36 50 8 2M64 50l-8 2" {...line} />{eyes}<path d="M44 65c4 3 9 2 12-2" {...line} /></>,
}
const toppings = {
  aucun: null,
  paille: <path d="m57 33 6-24" stroke="#ff6f82" strokeWidth="8" strokeLinecap="round" />,
  casque: <><path d="M25 52V44a25 25 0 0 1 50 0v8" stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" /><rect x="18" y="47" width="12" height="20" rx="6" fill="#ff6f82" /><rect x="70" y="47" width="12" height="20" rx="6" fill="#ff6f82" /></>,
  palmier: <><path d="M51 33c-1-7-1-11 1-16" stroke="#8f3a08" strokeWidth="5" strokeLinecap="round" /><path d="M52 18c-8-9-17-6-20 1 8-2 13-1 20-1Zm0 0c8-9 17-6 20 1-8-2-13-1-20-1Zm0 0c-3-9 1-14 7-15 1 7-2 11-7 15Z" fill="#17996f" /></>,
  couronne: <path d="m32 32-2-19 11 8 9-13 9 13 11-8-2 19H32Z" fill="#ffc42e" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />,
  fleur: <g transform="translate(66 27)">{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx="0" cy="-7" r="6" fill="#fff" transform={`rotate(${a})`} />)}<circle r="4.5" fill="#ffc42e" /></g>,
}

// Chaque membre compose son gobelet : pas de photo à héberger ni à modérer.
export default function Avatar({ avatar, size = 48, className = '' }) {
  const { flavor, face, topping } = { ...defaultAvatar, ...avatar }
  const behind = topping === 'paille' || topping === 'palmier' || topping === 'couronne'
  return (
    <svg className={`avatar f-${flavor} ${className}`} viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill="var(--f-soft)" />
      {behind && toppings[topping]}
      <path d="M27 36h46l-5 48a7 7 0 0 1-7 6H39a7 7 0 0 1-7-6l-5-48Z" fill="var(--f)" />
      <path d="M31 40h7l3.5 46H39a3.5 3.5 0 0 1-3.5-3L31 40Z" fill="#fff" opacity=".35" />
      <rect x="23" y="30" width="54" height="9" rx="4.5" fill="#fff" />
      <g fill={INK}><circle cx="41" cy="81" r="3.8" /><circle cx="50" cy="83" r="3.8" /><circle cx="59" cy="81" r="3.8" /><circle cx="45.5" cy="75.5" r="3.2" /><circle cx="55" cy="76" r="3.2" /></g>
      {faces[face]}
      {!behind && toppings[topping]}
    </svg>
  )
}
