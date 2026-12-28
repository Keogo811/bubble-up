// Jeu d'icônes maison, trait arrondi, taille héritée du texte.
const paths = {
  gamepad: <><path d="M7 7h10a5 5 0 0 1 5 5.2l-.3 3.6a2.6 2.6 0 0 1-4.7 1.3L15.5 15h-7L7 17.1a2.6 2.6 0 0 1-4.7-1.3L2 12.2A5 5 0 0 1 7 7Z" /><path d="M8 9.5v3M6.5 11h3" /><path d="M15.5 11h.01M18 11h.01" /></>,
  dice: <><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01" /></>,
  d20: <><path d="m12 2.5 8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3L12 2.5Z" /><path d="m12 7.5 4.5 7.5h-9L12 7.5Z" /><path d="M12 2.5v5M3.5 7.3 7.5 15M20.5 7.3 16.5 15M12 21.5 7.5 15M12 21.5l4.5-6.5" /></>,
  brush: <><path d="M14 10 20.5 3.5" /><path d="m11.5 8.5 4 4-2 2-4-4 2-2Z" /><path d="M9.5 10.5 6 13c-2 1.5-.5 4-3 6.5 4 1.5 8 0 9-3l1.5-2" /></>,
  pin: <><path d="M12 21.5s7-6.2 7-11.5a7 7 0 1 0-14 0c0 5.3 7 11.5 7 11.5Z" /><circle cx="12" cy="10" r="2.5" /></>,
  cup: <><path d="M5.5 8h13l-1.5 12a1.8 1.8 0 0 1-1.8 1.5H8.8A1.8 1.8 0 0 1 7 20L5.5 8Z" /><path d="M4 8h16M13 8l1.5-6" /><path d="M9.5 17.5h.01M12.5 18h.01M14.5 16h.01M11 15h.01" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="3.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  users: <><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20c.5-3.7 3-5.5 6.5-5.5s6 1.8 6.5 5.5M16 5.3a3.5 3.5 0 0 1 0 6.4M18 14.9c2 .7 3.2 2.3 3.5 5.1" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c.6-4 3.4-6 7.5-6s6.9 2 7.5 6" /></>,
  chat: <path d="M12 4c5 0 9 3.2 9 7.3s-4 7.3-9 7.3c-1 0-2-.1-2.9-.4L4.5 20.5l1-3.9C4 15.3 3 13.4 3 11.3 3 7.2 7 4 12 4Z" />,
  heart: <path d="M12 20S3.5 15 3.5 9.2A4.7 4.7 0 0 1 12 6.5a4.7 4.7 0 0 1 8.5 2.7C20.5 15 12 20 12 20Z" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
  arrow: <path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5" />,
  back: <path d="M19.5 12h-15M11 5.5 4.5 12l6.5 6.5" />,
  left: <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />,
  right: <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />,
  check: <path d="m4.5 12.5 5 5 10-11" />,
  plus: <path d="M12 5v14M5 12h14" />,
  edit: <><path d="m4 20 1-4.5L16 4.5a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19 4 20Z" /><path d="m14 6.5 3.5 3.5" /></>,
  copy: <><rect x="8.5" y="8.5" width="12" height="12" rx="3" /><path d="M15.5 5.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" /></>,
  trash: <path d="M4.5 6.5h15M9 6.5V4h6v2.5M6.5 6.5l1 14h9l1-14M10 11v5.5M14 11v5.5" />,
  flag: <path d="M5 21V4c5-2.5 8 2 14 0v10c-6 2-9-2.5-14 0" />,
  mute: <><circle cx="12" cy="12" r="8.5" /><path d="m6 6 12 12" /></>,
  send: <path d="M20.5 3.5 3.5 10l7 3.5 3.5 7 6.5-17ZM10.5 13.5l4-4" />,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  share: <><path d="M12 14.5V3.5M8 7l4-3.5L16 7" /><path d="M6 11.5H4.5v9h15v-9H18" /></>,
  shield: <path d="M12 2.5 4.5 5.5V12c0 4.5 3 7.8 7.5 9.5 4.5-1.7 7.5-5 7.5-9.5V5.5L12 2.5Z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="3.5" /><path d="m4 7.5 8 6 8-6" /></>,
  briefcase: <><rect x="3" y="7.5" width="18" height="12.5" rx="3" /><path d="M8.5 7.5V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2.5M3 13h18" /></>,
  download: <path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M4.5 20h15" />,
  logout: <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M10 12h10.5M16.5 7.5 21 12l-4.5 4.5" />,
  bulb: <path d="M9 18h6M10 21h4M12 3a6.5 6.5 0 0 0-4 11.6c.7.6 1 1.5 1 2.4h6c0-.9.3-1.8 1-2.4A6.5 6.5 0 0 0 12 3Z" />,
}

export default function Icon({ name, size = '1.25em', className = '' }) {
  return (
    <svg className={`icon ${className}`} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  )
}
