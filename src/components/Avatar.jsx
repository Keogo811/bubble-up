import { defaultAvatar } from '../config/catalog'

// Chaque membre est un pion de carton : une couleur, un emblème, un motif.
const emblems = {
  theiere: 'M30 42h34c8 0 13 6 13 15 0 11-9 19-23 19H42c-9 0-15-5-17-12-9-2-15-9-17-19h9c2 5 4 8 7 9 0-5 2-9 6-12Zm8-4c2-5 8-7 14-7l1-5h4l1 5c5 1 9 3 10 7Zm41 8c9-1 13 3 13 9 0 8-6 13-15 15l2-6c5-2 8-5 8-9 0-3-2-4-6-4Z',
  canard: 'M22 28c0-10 8-16 17-16s16 6 16 15c0 6-3 10-6 14 8 3 14 3 20-1 6-3 11-8 15-14 3 8 5 16 4 25-2 15-14 25-32 25H42C27 76 17 67 17 55c0-8 4-13 9-17-3-1-4-4-4-6l-14 1c0-6 6-8 14-9Zm15-3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  escargot: 'M10 76c0-6 5-9 13-9h7a26 26 0 1 1 43-10c5-2 6-7 6-14l-5-13 5-2 5 12h2l5-12 5 2-6 14c1 18-6 32-24 32Zm41-42a16 16 0 1 0 15 21h-7a9 9 0 1 1-8-14c5 0 8 3 8 7s-3 5-5 5-4-2-4-4h-6c0 6 4 10 10 10s11-5 11-11-6-14-14-14Z',
  champignon: 'M10 50c0-22 17-37 40-37s40 15 40 37c0 6-4 8-10 8H20c-6 0-10-2-10-8Zm28-24a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm27 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM24 42a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm14 20h24l5 14c1 4-1 6-5 6H38c-4 0-6-2-5-6Z',
  comete: 'M64 30a18 18 0 1 1-1 36c-4 0-8-1-11-4L8 80l34-27L6 58l36-14L14 30l34 6c4-4 9-6 16-6Z',
  cle: 'M30 26a20 20 0 0 1 19 15h43v13h-8v13H71V54h-7v9H53v-9h-4a20 20 0 1 1-19-28Zm0 12a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
  gobelet: 'm56 26 6-20 7 2-5 18h13v9H23v-9ZM27 39h46l-5 45H32Zm12 31a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm11 1a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm11-1a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  pieuvre: 'M50 12c15 0 24 11 24 25 0 7-3 12-5 16 4 9 10 9 16 5l5 7c-7 7-16 8-22 3 2 7 1 13-6 16l-5-7c4-3 4-7 1-12-1 7-2 12-8 17-6-5-7-10-8-17-3 5-3 9 1 12l-5 7c-7-3-8-9-6-16-6 5-15 4-22-3l5-7c6 4 12 4 16-5-2-4-5-9-5-16 0-14 9-25 24-25Zm-9 21a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm18 0a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',
}
const motifs = {
  uni: '',
  bande: 'M0 0h100v12H0z',
  coin: 'M0 0h30L0 30zM100 100H70l30-30z',
  damier: [0, 20, 40, 60, 80].map((x) => `M${x} 0h10v10H${x}zM${x + 10} 90h10v10H${x + 10}z`).join(''),
  cadre: 'M0 0h100v100H0zM6 6v88h88V6z',
  rayures: 'M0 0h14L0 14zM24 0h10L0 34V24zM100 100H86l14-14zM76 100H66l34-34v10z',
}

export default function Avatar({ avatar, size = 48, className = '', stats }) {
  const { flavor, face, topping } = { ...defaultAvatar, ...avatar }
  return (
    <svg className={`counter f-${flavor} ${className}`} viewBox="0 0 106 106" width={size} height={size} aria-hidden="true">
      <path d="M4 6h102v100H4z" fill="var(--ink)" /><rect x="1" y="1" width="99" height="99" fill="var(--f)" stroke="var(--ink)" strokeWidth="2" />
      <g fill="var(--ink)" fillRule="evenodd">
        <path d={motifs[topping] ?? ''} />
        {/* Un profil créé avec un autre design garde sa couleur et reçoit l'emblème par défaut. */}
        <path d={emblems[face] ?? emblems[defaultAvatar.face]} transform={stats ? 'translate(16 6) scale(.68)' : 'translate(12 13) scale(.76)'} />
      </g>
      {stats && <text x="50" y="91" textAnchor="middle" fontFamily="var(--display)" fontSize="25" fill="var(--ink)" stroke="var(--f)" strokeWidth="6" paintOrder="stroke">{stats.join('-')}</text>}
    </svg>
  )
}
