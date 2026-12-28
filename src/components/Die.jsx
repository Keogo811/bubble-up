const pips = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }

export default function Die({ n, size = 28 }) {
  return (
    <svg className="die" viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <rect x="2" y="2" width="36" height="36" />
      {(pips[n] ?? []).map(([x, y]) => <circle key={`${x}${y}`} cx={20 + x * 10} cy={20 + y * 10} r="3.6" />)}
    </svg>
  )
}
