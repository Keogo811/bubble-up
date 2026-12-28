import { useSyncExternalStore } from 'react'

// Toutes les images viennent de public/img. Chaque scène existe de jour et de soir.
export const img = (name) => `${import.meta.env.BASE_URL ?? '/'}img/${name}.webp`

export const isEvening = (hour) => hour >= 18 || hour < 7
export const moment = (time) => (time && !isEvening(Number(time.slice(0, 2))) ? 'jour' : 'soir')

// Vrai quand l'élément est à l'écran : les animations se mettent en pause sinon.
export function watchVisible(element, onChange, options) {
  const observer = new IntersectionObserver(([entry]) => onChange(entry.isIntersecting), options)
  observer.observe(element)
  return () => observer.disconnect()
}

const query = () => window.matchMedia('(prefers-reduced-motion: reduce)')
export const useCalm = () => useSyncExternalStore((cb) => { const q = query(); q.addEventListener('change', cb); return () => q.removeEventListener('change', cb) }, () => query().matches)
