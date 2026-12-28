import { categoryById } from '../config/catalog'

// Une illustration par catégorie : un événement a toujours une belle image, sans photo à fournir.
const W = '#fff'
const I = '#2b1730'
const scenes = {
  'jeux-video': <>
    <circle cx="318" cy="52" r="74" fill="var(--f-deep)" opacity=".16" />
    <g transform="translate(200 118) rotate(-9)">
      <path d="M-84-44H84c36 0 58 26 62 60l6 46c4 34-36 46-54 18L78 48H-78l-20 32c-18 28-58 16-54-18l6-46c4-34 26-60 62-60Z" fill={W} />
      <path d="M-92-18h22v20h20v22h-20v20h-22V24h-20V2h20v-20Z" fill={I} />
      <circle cx="58" cy="13" r="12" fill="#ff6f82" /><circle cx="106" cy="13" r="12" fill="#45cfa6" /><circle cx="82" cy="-10" r="12" fill="#ffc42e" /><circle cx="82" cy="36" r="12" fill="#a98bf0" />
    </g>
    <path d="M44 34h16v16h16v16H60v16H44V66H28V50h16V34Z" fill={W} opacity=".6" />
  </>,
  societe: <>
    <path d="M-900 176H0c80-34 150-26 220-6s120 16 180-12h900v82H-900Z" fill="var(--f-deep)" opacity=".18" />
    <g transform="translate(286 104) rotate(12)"><rect x="-42" y="-58" width="84" height="116" rx="12" fill={W} /><path d="M0 26S-24 10-24-6A12.5 12.5 0 0 1 0-12 12.5 12.5 0 0 1 24-6C24 10 0 26 0 26Z" fill="#e3274a" /></g>
    <g transform="translate(240 108) rotate(-8)"><rect x="-42" y="-58" width="84" height="116" rx="12" fill="#ffc42e" /><path d="m0-28 9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3Z" fill={W} /></g>
    <path transform="translate(140 122) scale(2.7)" d="M0-24a9 9 0 0 1 8 13c9 1 17 5 17 10 0 4-7 4-12 4l8 15c2 4 0 6-4 6H7L0 14l-7 10h-10c-4 0-6-2-4-6l8-15c-5 0-12 0-12-4 0-5 8-9 17-10A9 9 0 0 1 0-24Z" fill={I} />
    <g transform="translate(62 172) rotate(-14)"><rect x="-28" y="-28" width="56" height="56" rx="12" fill={W} /><g fill={I}><circle cx="-12" cy="-12" r="5" /><circle cx="12" cy="12" r="5" /><circle r="5" /></g></g>
  </>,
  jdr: <>
    <circle cx="200" cy="116" r="100" fill="var(--f-deep)" opacity=".2" />
    <g transform="translate(200 116)" strokeLinejoin="round">
      <path d="m0-86 75 43v86L0 86l-75-43v-86Z" fill={W} /><path d="m0-42 42 68h-84Z" fill="#ffc42e" />
      <path d="M0-86v44M-75-43l33 69M75-43 42 26M0 86l-42-60M0 86l42-60M-75-43 0-42l75-1M-75 43l33-17M75 43 42 26" stroke={I} strokeWidth="4" fill="none" /><path d="m0-86 75 43v86L0 86l-75-43v-86Z" fill="none" stroke={I} strokeWidth="6" />
      <text y="18" textAnchor="middle" fontFamily="var(--display)" fontSize="30" fill={I}>20</text>
    </g>
    <g fill={W}><path d="m62 54 5 13 13 5-13 5-5 13-5-13-13-5 13-5ZM340 150l5 13 13 5-13 5-5 13-5-13-13-5 13-5ZM330 40l4 9 9 4-9 4-4 9-4-9-9-4 9-4Z" /></g>
  </>,
  figurines: <>
    <path d="M250 230c10-60 60-90 160-86h900v96H240Z" fill="var(--f-deep)" opacity=".2" />
    <ellipse cx="154" cy="196" rx="76" ry="17" fill={I} />
    <path d="M116 190c0-46 4-66 14-80l24-10 24 10c10 14 14 34 14 80Z" fill={W} /><path d="M154 40c-22 0-36 15-36 38v22c10 9 62 9 72 0V78c0-23-14-38-36-38Z" fill="#ffc42e" />
    <path d="M126 78h56v11h-22v17h-12V89h-22Z" fill={I} /><path d="M154 42c-4-20 14-30 32-22-8 4-12 12-14 24Z" fill="#e3274a" />
    <path d="M110 116c-22 4-28 30-22 56l26-6ZM198 116c22 4 28 30 22 56l-26-6Z" fill="#ff6f82" />
    <g transform="translate(300 98) rotate(38)"><rect x="-9" y="-100" width="18" height="108" rx="9" fill={W} /><rect x="-13" y="4" width="26" height="26" rx="4" fill={I} /><path d="M-13 30h26c2 26-8 34-13 52-5-18-15-26-13-52Z" fill="#56bdf9" /></g>
  </>,
  sortie: <>
    <circle cx="116" cy="92" r="58" fill="#ffc42e" />
    <path d="M-900 184H0c70-30 130-22 200-4s140 10 200-14h900v74H-900Z" fill="var(--f-deep)" opacity=".22" />
    <g fill={W} opacity=".75"><rect x="26" y="96" width="38" height="104" rx="5" /><rect x="74" y="70" width="42" height="130" rx="5" /><rect x="126" y="112" width="36" height="88" rx="5" /></g>
    <g transform="translate(262 128)"><path d="m12-52 14-58" stroke="#e3274a" strokeWidth="13" strokeLinecap="round" /><path d="M-52-48H52L42 72a14 14 0 0 1-14 12h-56a14 14 0 0 1-14-12Z" fill="#45cfa6" /><rect x="-60" y="-60" width="120" height="18" rx="9" fill={W} /><g fill={I}><circle cx="-18" cy="64" r="9" /><circle cx="2" cy="68" r="9" /><circle cx="22" cy="63" r="9" /><circle cx="-8" cy="48" r="9" /><circle cx="12" cy="48" r="9" /><circle cx="-16" cy="4" r="5" /><circle cx="16" cy="4" r="5" /></g><path d="M-7 13c4 6 10 6 14 0" stroke={I} strokeWidth="4" fill="none" strokeLinecap="round" /></g>
  </>,
}

export default function EventArt({ category, className = '' }) {
  const { id, flavor } = categoryById(category)
  return (
    <svg className={`event-art f-${flavor} ${className}`} viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="240" fill="var(--f)" />
      {scenes[id] ?? scenes.sortie}
    </svg>
  )
}
