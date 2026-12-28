import { categoryById } from '../config/catalog'

// Planches techniques, une par type de partie : trait d'encre et aplat décalé,
// comme une impression en deux passages mal calés.
const Call = ({ d, x, y, l, a = 'start' }) => <g className="p-call"><path d={d} /><text x={x} y={y} textAnchor={a}>{l}</text></g>

const MEEPLE = 'M0-62c12 0 21 9 21 21 0 6-3 10-6 14 26 3 47 14 47 27 0 11-18 11-34 10l24 44c5 9 1 16-8 16H18L0 38l-18 32h-26c-9 0-13-7-8-16l24-44c-16 1-34 1-34-10 0-13 21-24 47-27-3-4-6-8-6-14 0-12 9-21 21-21Z'
const PAD = 'M108 118h184c34 0 58 22 64 58l8 40c4 28-26 36-44 14l-24-30H104l-24 30c-18 22-48 14-44-14l8-40c6-36 30-58 64-58Z'

// Patron d'un dé à vingt faces : cinq pointes, dix triangles, cinq pointes.
const S = 58
const TH = (S * Math.sqrt(3)) / 2
const NUMS = [1, 14, 9, 18, 5, 7, 16, 3, 20, 11, 12, 8, 19, 2, 15, 10, 17, 6, 13, 4]
const faces = Array.from({ length: 5 }, (_, i) => [
  [42 + i * S, 0, true, NUMS[i]], [42 + i * S, 1, false, NUMS[5 + i]], [42 + (i + 0.5) * S, 1, true, NUMS[10 + i]], [42 + (i + 0.5) * S, 2, false, NUMS[15 + i]],
]).flat()

function Net() {
  return (
    <g className="p-net">
      {faces.map(([x, row, up, n]) => {
        const y = 48 + row * TH
        return <g key={n}><path d={up ? `M${x} ${y + TH}h${S}l${-S / 2} ${-TH}z` : `M${x} ${y}h${S}l${-S / 2} ${TH}z`} /><text x={x + S / 2} y={y + TH * (up ? 0.8 : 0.48)} textAnchor="middle">{n}{(n === 6 || n === 9) && '.'}</text></g>
      })}
      <path className="p-dash" d={`M42 ${48 + TH}l-13 8 26 45 16-3M${42 + 5 * S} ${48 + TH}l14 9 14 25`} />
    </g>
  )
}

const plates = {
  'jeux-video': (labels) => <>
    <path className="p-flat" d={PAD} transform="translate(8 7)" /><path d={PAD} />
    <path d="M168 126h64v18h-64zM176 135h48M200 118V92c0-40 60-12 60-52 0-22-22-28-22-40" />
    <path className="p-dash" d="M112 158V62M272 146V48M296 164V72M248 164V72" />
    <path className="p-white" d="M102 32h20v14h14v18h-14v14h-20V64H88V46h14z" /><path d="M102 78v5h20v-5M88 64v5h14M122 69h14v-5" />
    {[[272, 40], [296, 64], [248, 64], [272, 88]].map(([x, y]) => <g key={`${x}${y}`} className="p-white"><path d={`M${x - 11} ${y}v7a11 5 0 0 0 22 0v-7`} /><ellipse cx={x} cy={y} rx="11" ry="6" /></g>)}
    <ellipse cx="112" cy="162" rx="22" ry="12" />{[[272, 150], [296, 166], [248, 166], [272, 182]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="12" ry="6" />)}
    {labels && <><Call d="M88 55H52" x="46" y="61" a="end" l="a" /><Call d="M307 64h30" x="343" y="70" l="b" /><Call d="M214 72h-32" x="176" y="78" a="end" l="c" /></>}
  </>,
  societe: (labels) => <>
    <path className="p-flat" d={MEEPLE} transform="translate(106 127)" /><path d={MEEPLE} transform="translate(98 120)" />
    <g transform="translate(212 120)"><path className="p-flat" d="M-6-55h22V77H-6z" /><path d="M-13-62H9V70h-22zM-13-20H9M-13 10H9" /><path className="p-hatch" d="M-13-62H9V70h-22z" /></g>
    <g transform="translate(318 152) rotate(90) scale(.82)"><path className="p-flat" d={MEEPLE} transform="translate(-7 -7)" /><path d={MEEPLE} /></g>
    <path className="p-dash" d="M16 190h226" /><path d="M252 206h136" />
    {labels && <g className="p-call"><path d="M18 58v132M12 58h12M12 190h12M199 206h22M199 200v12M221 200v12" /><text x="10" y="48">16 mm</text><text x="98" y="234" textAnchor="middle">face</text><text x="210" y="234" textAnchor="middle">profil</text><text x="320" y="234" textAnchor="middle">fatigué</text></g>}
  </>,
  jdr: () => <><path className="p-flat" d={`M42 ${48 + TH}h290l29 ${TH}H71z`} transform="translate(7 7)" /><Net /></>,
  figurines: (labels) => <>
    <path className="p-flat" d="M18 18h356v214H18zM32 32v186h328V32z" fillRule="evenodd" transform="translate(6 6)" />
    <path d="M18 18h356v214H18zM32 32h328v186H32zM32 121h328v8H32zM140 32h8v186h-8zM256 32h8v186h-8z" />
    <path d="M86 48V32M62 78H32M110 78h30M196 70V32M290 60h-26M312 44V32M290 66h44M86 160v-31M102 196l6 22M202 167v-38M238 184h18M312 154v-25M312 200v18" />
    <g className="p-white">
      <path d="M62 104V74c0-16 10-26 24-26s24 10 24 26v30H94V84H78v20z" /><path d="m172 50 52 44-4 5-52-44zM214 88l14-10M206 98l16-8M222 96l14 12" /><path d="M290 44h44v28c0 18-10 28-22 34-12-6-22-16-22-34z" />
      <path d="M60 160c12-10 26-6 34 4l18 24-10 8-20-18-18 4z" /><path d="M166 180v7c0 17 72 17 72 0v-7" /><ellipse cx="202" cy="180" rx="36" ry="13" /><path d="M296 154h32l8 46h-48z" />
    </g>
    <path d="M312 44v62M290 66h44M300 170h24M298 184h28" />
    {labels && <g className="p-call">{[[44, 60], [178, 106], [345, 98], [44, 206], [158, 160], [342, 166]].map(([x, y], i) => <text key={x + y} x={x} y={y}>{i + 1}</text>)}</g>}
  </>,
  sortie: (labels) => <>
    <path className="p-flat" d="M146 104h110l-10 122h-90z" transform="translate(7 6)" />
    <path d="M136 58h130l-15 174H151zM128 48h146v10H128zM142 104q14-9 28 0t28 0 28 0 34 0" />
    <path className="p-hatch" d="M136 58h9l15 166h82l15-166h9l-15 174H151z" />
    <path className="p-white" d="m206 210 26-190 14 2-26 188z" />
    <g className="p-ball">{[[172, 214], [190, 217], [236, 214], [180, 198], [241, 196], [197, 201], [172, 181], [189, 184], [208, 155], [229, 82], [222, 122]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="8" />)}</g>
    {labels && <><Call d="M246 26h56" x="308" y="32" l="a" /><Call d="M237 82h64" x="308" y="88" l="b" /><Call d="M148 132H96" x="90" y="138" a="end" l="c" /><Call d="M164 214H96" x="90" y="220" a="end" l="d" /></>}
  </>,
}

export default function EventArt({ category, labels = false, className = '' }) {
  const { id, flavor } = categoryById(category)
  return <svg className={`plate f-${flavor} ${className}`} viewBox="0 0 400 250" aria-hidden="true">{(plates[id] ?? plates.sortie)(labels)}</svg>
}
