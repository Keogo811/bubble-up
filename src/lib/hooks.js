import { useEffect, useState } from 'react'
import { site } from '../config/site'

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${site.name}` : `${site.name}, ${site.tagline.toLowerCase()}`
  }, [title])
}

// Abonnement temps réel. `subscribe(onData, onError)` renvoie la fonction d'arrêt.
// `key` identifie l'abonnement : quand il change, on se réabonne. null = en pause.
export function useLive(subscribe, key = 'live') {
  const [state, setState] = useState({ key: null, data: null, error: null })
  useEffect(() => {
    if (key === null) return undefined
    return subscribe(
      (data) => setState({ key, data, error: null }),
      (error) => { console.error(error); setState({ key, data: null, error }) },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  const fresh = state.key === key
  return { data: fresh ? state.data : null, error: fresh ? state.error : null, loading: key !== null && !fresh }
}

export const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
