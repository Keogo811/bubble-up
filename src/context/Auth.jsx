import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../services'
import { useLive } from '../lib/hooks'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ ready: false, user: null })
  useEffect(() => api.onAuth((user) => setAuth({ ready: true, user })), [])

  const uid = auth.user?.uid ?? null
  const profile = useLive((ok, err) => api.watchProfile(uid, ok, err), uid)
  const registrations = useLive((ok, err) => api.watchMyRegistrations(uid, ok, err), uid)

  const value = useMemo(() => ({
    ready: auth.ready,
    user: auth.user,
    profile: profile.data,
    profileReady: !uid || !profile.loading,
    myEvents: new Set((registrations.data ?? []).map((r) => r.eventId)),
    isAdmin: auth.user?.role === 'admin',
    isTeam: auth.user?.role === 'admin' || auth.user?.role === 'moderator',
  }), [auth, uid, profile.data, profile.loading, registrations.data])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
