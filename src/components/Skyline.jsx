// Les tours des Olympiades, un toit de pagode et des palmiers : le 13e en été.
const towers = [[40, 150, 74], [132, 210, 82], [232, 170, 66], [560, 190, 78], [656, 240, 86], [760, 160, 70], [1080, 200, 80], [1180, 250, 88], [1290, 175, 76]]

function Tower({ x, h, w }) {
  const rows = Math.floor((h - 30) / 22)
  return (
    <g>
      <rect x={x} y={300 - h} width={w} height={h} rx="7" className="sky-tower" />
      {Array.from({ length: rows * 3 }, (_, i) => <rect key={i} x={x + 11 + (i % 3) * ((w - 22 - 12) / 2)} y={300 - h + 16 + Math.floor(i / 3) * 22} width="12" height="10" rx="2.5" className={(i * 7 + x) % 5 === 0 ? 'sky-lit' : 'sky-win'} />)}
    </g>
  )
}
const Palm = ({ x, s = 1 }) => (
  <g transform={`translate(${x} 300) scale(${s})`} className="sky-palm">
    <path d="M0 0c-4-40-2-74 8-104" fill="none" strokeWidth="9" strokeLinecap="round" />
    <path d="M8-104c-24-22-52-14-62 8 24-8 42-4 62-8Zm0 0c24-22 52-14 62 8-24-8-42-4-62-8Zm0 0c-10-30 4-46 26-48 2 24-8 40-26 48Zm0 0c-26-6-44 14-42 38 14-18 30-24 42-38Zm0 0c26-6 44 14 42 38-14-18-30-24-42-38Z" stroke="none" />
  </g>
)

export default function Skyline() {
  return (
    <svg className="skyline" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {towers.map(([x, h, w]) => <Tower key={x} x={x} h={h} w={w} />)}
      <g className="sky-tower"><path d="M352 214h152l22 22H330Z" /><rect x="352" y="232" width="152" height="68" /><path d="M376 172h104l20 22H356Z" /><rect x="384" y="190" width="88" height="28" /><path d="m428 146 26 28h-52Z" /></g>
      <path d="M414 300v-30a14 14 0 0 1 28 0v30Z" className="sky-lit" />
      <Palm x={318} s={0.9} /><Palm x={536} s={1.1} /><Palm x={900} s={1.2} /><Palm x={1050} s={0.8} /><Palm x={1404} s={1.1} />
    </svg>
  )
}
