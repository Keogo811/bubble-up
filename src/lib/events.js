import { useMemo } from 'react'
import { api } from '../services'
import { useLive } from './hooks'
import { byDate, isPast } from './dates'

export function useEvents() {
  const { data, loading, error } = useLive((ok, err) => api.watchEvents(ok, err), 'events')
  return useMemo(() => {
    const all = [...(data ?? [])].sort(byDate)
    return { loading, error, all, upcoming: all.filter((e) => !isPast(e)), past: all.filter(isPast).reverse() }
  }, [data, loading, error])
}

export const spotsLeft = (event) => (event.capacity ? Math.max(0, event.capacity - (event.registeredCount ?? 0)) : null)

export function spotsLabel(event) {
  if (event.cancelled) return 'Annulé'
  const left = spotsLeft(event)
  if (left === null) return 'Entrée libre'
  if (left === 0) return 'Complet'
  return left === 1 ? 'Dernière place' : `${left} places`
}
