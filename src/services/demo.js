import { createDemoData } from './demoData'
import { pairId } from '../lib/match'

// Même contrat que firebase.js, avec des données fictives. Rien ne quitte le navigateur.
const KEY = 'bubble-up-demo-livret-1'
const fail = (code) => Object.assign(new Error(code), { code })
const copy = (v) => JSON.parse(JSON.stringify(v))
const wait = (ms = 220) => new Promise((r) => setTimeout(r, ms))
const uuid = () => Math.random().toString(36).slice(2, 12)

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    // Au-delà de deux jours, les événements d'exemple seraient passés : on repart à neuf.
    if (saved && Date.now() - saved.seededAt < 2 * 864e5) return saved
  } catch { /* stockage indisponible : on reste en mémoire */ }
  return { ...createDemoData(), seededAt: Date.now() }
}

export function createApi() {
  const db = load()
  const listeners = new Set()
  const commit = () => {
    try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* idem */ }
    listeners.forEach((run) => run())
  }
  const watch = (select, ok) => {
    let alive = true
    const run = () => alive && ok(copy(select()))
    listeners.add(run)
    setTimeout(run, 120)
    return () => { alive = false; listeners.delete(run) }
  }
  const add = (name, data) => { db[name].push({ id: uuid(), createdAt: Date.now(), ...data }); commit() }
  const remove = (name, test) => { db[name] = db[name].filter((x) => !test(x)) }
  const byId = (name, id) => db[name].find((x) => x.id === id)
  const account = () => db.accounts.find((a) => a.uid === db.session) ?? null
  const publicUser = (a) => a && { uid: a.uid, email: a.email, emailVerified: true, role: a.owner ? 'admin' : byId('roles', a.uid)?.role ?? null }

  const api = {
    onAuth: (cb) => {
      let last
      return watch(() => publicUser(account()), (user) => {
        const key = JSON.stringify(user)
        if (key !== last) { last = key; cb(user) }
      })
    },
    async demoSignIn(kind) { await wait(); db.session = kind; commit() },
    async signUp({ username, email }) {
      await wait()
      if (db.accounts.some((a) => a.email === email)) throw fail('auth/email-already-in-use')
      const uid = uuid()
      db.accounts.push({ uid, email })
      db.profiles.push({ id: uid, username, createdAt: Date.now() })
      db.session = uid
      commit()
    },
    async signIn({ email }) {
      await wait()
      const found = db.accounts.find((a) => a.email === email)
      if (!found) throw fail('auth/invalid-credential')
      db.session = found.uid
      commit()
    },
    async signOut() { db.session = null; commit() },
    resetPassword: () => wait(),
    resendVerification: () => wait(),
    async exportData(uid) {
      return copy({
        compte: account(), profil: byId('profiles', uid),
        inscriptions: db.registrations.filter((r) => r.uid === uid),
        messages: db.messages.filter((m) => m.userId === uid),
        propositions: db.proposals.filter((p) => p.uid === uid),
      })
    },
    async deleteAccount() {
      await wait()
      const uid = db.session
      for (const r of db.registrations.filter((x) => x.uid === uid)) byId('events', r.eventId).registeredCount -= 1
      remove('registrations', (r) => r.uid === uid)
      remove('matches', (m) => m.users.includes(uid))
      remove('messages', (m) => m.userId === uid)
      remove('proposals', (p) => p.uid === uid)
      remove('likes', (l) => l.from === uid)
      remove('profiles', (p) => p.id === uid)
      remove('accounts', (a) => a.uid === uid)
      db.session = null
      commit()
    },

    watchProfile: (uid, ok) => watch(() => byId('profiles', uid) ?? null, ok),
    getProfile: async (uid) => copy(byId('profiles', uid) ?? null),
    getLegacyProfile: async () => null,
    async saveProfile(uid, data) {
      await wait()
      const profile = byId('profiles', uid)
      if (profile) Object.assign(profile, data)
      else db.profiles.push({ id: uid, createdAt: Date.now(), ...data })
      commit()
    },

    watchEvents: (ok) => watch(() => db.events, ok),
    async saveEvent(id, data) {
      await wait()
      if (id) { Object.assign(byId('events', id), data); commit() } else add('events', { ...data, registeredCount: 0 })
    },
    async deleteEvent(id) {
      remove('registrations', (r) => r.eventId === id)
      remove('events', (e) => e.id === id)
      commit()
    },
    watchMyRegistrations: (uid, ok) => watch(() => db.registrations.filter((r) => r.uid === uid), ok),
    watchParticipants: (eventId, ok) => watch(() => db.registrations.filter((r) => r.eventId === eventId), ok),
    async register(eventId, uid, username) {
      await wait()
      const event = byId('events', eventId)
      if (db.registrations.some((r) => r.eventId === eventId && r.uid === uid)) throw fail('app/already')
      if (!event || event.cancelled) throw fail('app/closed')
      if (event.capacity && event.registeredCount >= event.capacity) throw fail('app/full')
      event.registeredCount += 1
      add('registrations', { eventId, uid, username })
    },
    async unregister(eventId, uid) {
      await wait()
      if (!db.registrations.some((r) => r.eventId === eventId && r.uid === uid)) return
      byId('events', eventId).registeredCount -= 1
      remove('registrations', (r) => r.eventId === eventId && r.uid === uid)
      commit()
    },

    async submitProposal(uid, username, data) { await wait(); add('proposals', { ...data, uid, username }) },
    watchProposals: (ok) => watch(() => [...db.proposals].sort((a, b) => b.createdAt - a.createdAt), ok),
    async deleteProposal(id) { remove('proposals', (p) => p.id === id); commit() },

    watchChat: (ok) => watch(() => db.messages, ok),
    async sendChat(uid, profile, text) {
      if (byId('bans', uid)) throw fail('permission-denied')
      add('messages', { text, userId: uid, userName: profile.username, flavor: profile.avatar?.flavor ?? 'mangue' })
    },
    async deleteChat(id) { remove('messages', (m) => m.id === id); commit() },
    async report(uid, m, reason) { await wait(); add('reports', { by: uid, messageId: m.id, text: m.text, authorId: m.userId, authorName: m.userName, reason }) },
    watchReports: (ok) => watch(() => [...db.reports].reverse(), ok),
    async closeReport(id) { remove('reports', (r) => r.id === id); commit() },

    async getCandidates(uid) {
      await wait()
      const done = new Set(db.likes.filter((l) => l.from === uid).map((l) => l.to))
      return copy(db.profiles.filter((p) => p.discoverable && p.id !== uid && !done.has(p.id)))
    },
    async swipe(uid, other, type) {
      remove('likes', (l) => l.from === uid && l.to === other)
      db.likes.push({ from: uid, to: other, type })
      // En démonstration, les profils « likesBack » avaient déjà dit oui.
      const matched = type === 'like' && (byId('profiles', other)?.likesBack || db.likes.some((l) => l.from === other && l.to === uid && l.type === 'like'))
      if (matched) db.matches.push({ id: pairId(uid, other), users: [uid, other].sort(), createdAt: Date.now(), lastAt: Date.now(), lastFrom: null })
      commit()
      return Boolean(matched)
    },
    watchMatches: (uid, ok) => watch(() => db.matches.filter((m) => m.users.includes(uid)), ok),
    watchMatchMessages: (id, ok) => watch(() => db.privateMessages.filter((m) => m.matchId === id), ok),
    async sendMatchMessage(id, uid, text) {
      Object.assign(byId('matches', id), { lastAt: Date.now(), lastFrom: uid })
      add('privateMessages', { matchId: id, text, from: uid })
    },
    async unmatch(match) {
      remove('privateMessages', (m) => m.matchId === match.id)
      remove('matches', (m) => m.id === match.id)
      commit()
    },

    async sendRequest(data) { await wait(); add('requests', { ...data, done: false }) },
    watchRequests: (ok) => watch(() => [...db.requests].sort((a, b) => b.createdAt - a.createdAt), ok),
    async setRequestDone(id, done) { byId('requests', id).done = done; commit() },
    async deleteRequest(id) { remove('requests', (r) => r.id === id); commit() },

    watchMembers: (ok) => watch(() => db.profiles, ok),
    async setPlan(uid, plan, planUntil) { Object.assign(byId('profiles', uid), { plan, planUntil }); commit() },
    watchRoles: (ok) => watch(() => db.roles, ok),
    async setRole(uid, role) { remove('roles', (r) => r.id === uid); if (role) db.roles.push({ id: uid, role }); commit() },
    watchBans: (ok) => watch(() => db.bans, ok),
    async setBan(uid, banned) { remove('bans', (b) => b.id === uid); if (banned) db.bans.push({ id: uid }); commit() },
  }
  return api
}
