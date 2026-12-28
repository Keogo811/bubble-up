export default function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 40 48" width="34" height="41" aria-hidden="true">
        <path d="m24 14 4-13" stroke="var(--primary)" strokeWidth="5" strokeLinecap="round" />
        <path d="M5 15h30l-3.6 27.5A4 4 0 0 1 27.4 46H12.6a4 4 0 0 1-4-3.5L5 15Z" fill="var(--ink)" />
        <path d="M8.2 20h23.6l-2.7 21a2.5 2.5 0 0 1-2.5 2.2H13.4A2.5 2.5 0 0 1 10.9 41L8.2 20Z" fill="var(--litchi)" />
        <rect x="2" y="11" width="36" height="7" rx="3.5" fill="var(--ink)" />
        <circle cx="15.5" cy="28" r="2" fill="var(--ink)" /><circle cx="24.5" cy="28" r="2" fill="var(--ink)" />
        <path d="M17.5 31.5c1.2 1.8 3.8 1.8 5 0" stroke="var(--ink)" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <circle cx="14" cy="39.5" r="2" fill="var(--ink)" /><circle cx="20" cy="40.5" r="2" fill="var(--ink)" /><circle cx="26" cy="39.5" r="2" fill="var(--ink)" />
      </svg>
      <span className="logo-word">Bubble Up</span>
    </span>
  )
}
