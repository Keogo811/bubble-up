// Une case par place, comme sur une fiche d'unité. Au-delà de 120, une phrase suffit.
export default function Seats({ taken, capacity }) {
  const left = Math.max(0, capacity - taken)
  return (
    <div className="seats">
      <p><b>{taken}</b> {taken > 1 ? 'cases cochées' : 'case cochée'} sur {capacity}{left > 0 ? `, il en reste ${left}` : ', c’est plein'}</p>
      {capacity <= 120 && <div aria-hidden="true">{Array.from({ length: capacity }, (_, i) => <i key={i} className={i < taken ? 'is-taken' : ''} />)}</div>}
    </div>
  )
}
