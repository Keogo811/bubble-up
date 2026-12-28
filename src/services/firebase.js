import { initializeApp } from 'firebase/app'
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
  sendPasswordResetEmail, sendEmailVerification, reauthenticateWithCredential, EmailAuthProvider, deleteUser,
} from 'firebase/auth'
import {
  getFirestore, collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, onSnapshot,
  query, where, orderBy, limit, runTransaction, writeBatch, serverTimestamp,
} from 'firebase/firestore'
import { OWNER_EMAIL } from '../config/site'
import { pairId } from '../lib/match'

const env = import.meta.env
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
}

const fail = (code) => Object.assign(new Error(code), { code })
const millis = (v) => (typeof v?.toMillis === 'function' ? v.toMillis() : v)

// Les horodatages Firestore deviennent des millisecondes : l'interface ne dépend pas de Firebase.
function read(snap) {
  const data = snap.data({ serverTimestamps: 'estimate' })
  return { id: snap.id, ...Object.fromEntries(Object.entries(data).map(([k, v]) => [k, millis(v)])) }
}
const readAll = (snap) => snap.docs.map(read)

export function createApi() {
  if (!config.apiKey || !config.projectId) throw fail('app/config')
  const app = initializeApp(config)
  const db = getFirestore(app)
  const auth = getAuth(app)

  const col = (...path) => collection(db, ...path)
  const at = (...path) => doc(db, ...path)
  const live = (ref, ok, err) => onSnapshot(ref, (s) => ok(readAll(s)), err)

  // Un lot Firestore est limité à 500 écritures.
  async function deleteAll(refs) {
    for (let i = 0; i < refs.length; i += 400) {
      const batch = writeBatch(db)
      refs.slice(i, i + 400).forEach((ref) => batch.delete(ref))
      await batch.commit()
    }
  }
  const refsOf = async (q) => (await getDocs(q)).docs.map((d) => d.ref)

  async function roleOf(user) {
    if (user.email?.toLowerCase() === OWNER_EMAIL) return 'admin'
    try {
      return (await getDoc(at('roles', user.uid))).data()?.role ?? null
    } catch {
      return null
    }
  }

  const api = {
    // ── Compte ──────────────────────────────────────────────────────────────
    onAuth: (cb) => onAuthStateChanged(auth, async (user) => {
      if (!user) return cb(null)
      const role = await roleOf(user)
      // L'utilisateur a pu se déconnecter pendant la lecture du rôle.
      if (auth.currentUser?.uid !== user.uid) return undefined
      return cb({ uid: user.uid, email: user.email, emailVerified: user.emailVerified, role })
    }),

    async signUp({ username, email, password }) {
      const { user } = await createUserWithEmailAndPassword(auth, email, password)
      await setDoc(at('users', user.uid), { email: user.email, acceptedAt: serverTimestamp() })
      await api.saveProfile(user.uid, { username }, true)
      // Un email de vérification qui échoue ne doit pas bloquer l'inscription.
      sendEmailVerification(user).catch(console.error)
    },
    signIn: ({ email, password }) => signInWithEmailAndPassword(auth, email, password),
    signOut: () => signOut(auth),
    resetPassword: (email) => sendPasswordResetEmail(auth, email),
    resendVerification: () => sendEmailVerification(auth.currentUser),

    async exportData(uid) {
      const [account, profile, registrations, messages, proposals] = await Promise.all([
        getDoc(at('users', uid)),
        getDoc(at('profiles', uid)),
        getDocs(query(col('registrations'), where('uid', '==', uid))),
        getDocs(query(col('messages'), where('userId', '==', uid))),
        getDocs(query(col('proposals'), where('uid', '==', uid))),
      ])
      return {
        compte: account.exists() ? read(account) : null,
        profil: profile.exists() ? read(profile) : null,
        inscriptions: readAll(registrations),
        messages: readAll(messages),
        propositions: readAll(proposals),
      }
    },

    async deleteAccount(password) {
      const user = auth.currentUser
      // On vérifie le mot de passe avant d'effacer quoi que ce soit.
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password))
      const { uid } = user
      const registrations = await getDocs(query(col('registrations'), where('uid', '==', uid)))
      for (const r of registrations.docs) await api.unregister(r.data().eventId, uid)
      const matches = await getDocs(query(col('matches'), where('users', 'array-contains', uid)))
      for (const m of matches.docs) await api.unmatch({ id: m.id, users: m.data().users }, uid)
      await deleteAll([
        ...await refsOf(query(col('messages'), where('userId', '==', uid))),
        ...await refsOf(query(col('proposals'), where('uid', '==', uid))),
        ...await refsOf(query(col('likes'), where('from', '==', uid))),
        at('profiles', uid),
        at('users', uid),
      ])
      await deleteUser(user)
    },

    // ── Profil ──────────────────────────────────────────────────────────────
    watchProfile: (uid, ok, err) => onSnapshot(at('profiles', uid), (s) => ok(s.exists() ? read(s) : null), err),
    async getProfile(uid) {
      const snap = await getDoc(at('profiles', uid))
      return snap.exists() ? read(snap) : null
    },
    // Profils créés avec la première version du site (collection « users », jeux en texte libre).
    async getLegacyProfile(uid) {
      const data = (await getDoc(at('users', uid))).data()
      if (!data?.username) return null
      return { username: data.username, bio: data.motivations ?? '', games: (data.games ?? '').split(/[,;\n]/).map((g) => g.trim()).filter(Boolean) }
    },
    saveProfile: (uid, data, isNew = false) => setDoc(
      at('profiles', uid),
      { ...data, updatedAt: serverTimestamp(), ...(isNew && { createdAt: serverTimestamp() }) },
      { merge: true },
    ),

    // ── Événements ──────────────────────────────────────────────────────────
    watchEvents: (ok, err) => live(col('events'), ok, err),
    saveEvent: (id, data) => (id
      ? updateDoc(at('events', id), { ...data, updatedAt: serverTimestamp() })
      : addDoc(col('events'), { ...data, registeredCount: 0, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })),
    async deleteEvent(id) {
      const registrations = await refsOf(query(col('registrations'), where('eventId', '==', id)))
      await deleteAll([...registrations, at('events', id)])
    },
    watchMyRegistrations: (uid, ok, err) => live(query(col('registrations'), where('uid', '==', uid)), ok, err),
    watchParticipants: (eventId, ok, err) => live(query(col('registrations'), where('eventId', '==', eventId)), ok, err),

    // Inscription et compteur changent ensemble : pas de surréservation possible.
    register: (eventId, uid, username) => runTransaction(db, async (tx) => {
      const eventRef = at('events', eventId)
      const regRef = at('registrations', `${eventId}_${uid}`)
      const event = (await tx.get(eventRef)).data()
      if ((await tx.get(regRef)).exists()) throw fail('app/already')
      if (!event || event.cancelled) throw fail('app/closed')
      const count = event.registeredCount ?? 0
      if (event.capacity && count >= event.capacity) throw fail('app/full')
      tx.set(regRef, { eventId, uid, username, createdAt: serverTimestamp() })
      tx.update(eventRef, { registeredCount: count + 1 })
    }),
    unregister: (eventId, uid) => runTransaction(db, async (tx) => {
      const eventRef = at('events', eventId)
      const regRef = at('registrations', `${eventId}_${uid}`)
      const event = await tx.get(eventRef)
      const registration = await tx.get(regRef)
      if (!registration.exists()) return
      tx.delete(regRef)
      if (event.exists()) tx.update(eventRef, { registeredCount: (event.data().registeredCount ?? 1) - 1 })
    }),

    // ── Propositions d'événements ───────────────────────────────────────────
    submitProposal: (uid, username, data) => addDoc(col('proposals'), { ...data, uid, username, createdAt: serverTimestamp() }),
    watchProposals: (ok, err) => live(query(col('proposals'), orderBy('createdAt', 'desc')), ok, err),
    deleteProposal: (id) => deleteDoc(at('proposals', id)),

    // ── Chat global ─────────────────────────────────────────────────────────
    watchChat: (ok, err) => live(query(col('messages'), orderBy('createdAt', 'desc'), limit(80)), (list) => ok(list.reverse()), err),
    sendChat: (uid, profile, text) => addDoc(col('messages'), {
      text, userId: uid, userName: profile.username, flavor: profile.avatar?.flavor ?? 'mangue', createdAt: serverTimestamp(),
    }),
    deleteChat: (id) => deleteDoc(at('messages', id)),
    report: (uid, message, reason) => addDoc(col('reports'), {
      by: uid, messageId: message.id, text: message.text, authorId: message.userId, authorName: message.userName ?? 'Membre', reason, createdAt: serverTimestamp(),
    }),
    watchReports: (ok, err) => live(query(col('reports'), orderBy('createdAt', 'desc')), ok, err),
    closeReport: (id) => deleteDoc(at('reports', id)),

    // ── Binômes ─────────────────────────────────────────────────────────────
    async getCandidates(uid) {
      const [profiles, seen] = await Promise.all([
        getDocs(query(col('profiles'), where('discoverable', '==', true), limit(200))),
        getDocs(query(col('likes'), where('from', '==', uid))),
      ])
      const done = new Set(seen.docs.map((d) => d.data().to))
      return readAll(profiles).filter((p) => p.id !== uid && !done.has(p.id))
    },
    // Renvoie true si l'autre personne avait déjà dit oui.
    async swipe(uid, other, type) {
      await setDoc(at('likes', `${uid}_${other}`), { from: uid, to: other, type, createdAt: serverTimestamp() })
      if (type !== 'like') return false
      try {
        // Les règles n'acceptent la création que si les deux « oui » existent.
        // On n'apprend donc jamais qui nous a dit oui sans réciprocité.
        await setDoc(at('matches', pairId(uid, other)), { users: [uid, other].sort(), createdAt: serverTimestamp(), lastAt: serverTimestamp(), lastFrom: null })
        return true
      } catch (error) {
        if (error.code === 'permission-denied') return false
        throw error
      }
    },
    watchMatches: (uid, ok, err) => live(query(col('matches'), where('users', 'array-contains', uid)), ok, err),
    watchMatchMessages: (id, ok, err) => live(query(col('matches', id, 'messages'), orderBy('createdAt', 'desc'), limit(100)), (list) => ok(list.reverse()), err),
    async sendMatchMessage(id, uid, text) {
      const batch = writeBatch(db)
      batch.set(doc(col('matches', id, 'messages')), { text, from: uid, createdAt: serverTimestamp() })
      batch.update(at('matches', id), { lastAt: serverTimestamp(), lastFrom: uid })
      await batch.commit()
    },
    async unmatch(match, uid) {
      const other = match.users.find((u) => u !== uid)
      await setDoc(at('likes', `${uid}_${other}`), { from: uid, to: other, type: 'pass', createdAt: serverTimestamp() })
      await deleteAll(await refsOf(col('matches', match.id, 'messages')))
      await deleteDoc(at('matches', match.id))
    },

    // ── Contact et entreprises ──────────────────────────────────────────────
    sendRequest: (data) => addDoc(col('requests'), { ...data, done: false, createdAt: serverTimestamp() }),
    watchRequests: (ok, err) => live(query(col('requests'), orderBy('createdAt', 'desc')), ok, err),
    setRequestDone: (id, done) => updateDoc(at('requests', id), { done }),
    deleteRequest: (id) => deleteDoc(at('requests', id)),

    // ── Administration ──────────────────────────────────────────────────────
    watchMembers: (ok, err) => live(col('profiles'), ok, err),
    setPlan: (uid, plan, planUntil) => updateDoc(at('profiles', uid), { plan, planUntil }),
    watchRoles: (ok, err) => live(col('roles'), ok, err),
    setRole: (uid, role) => (role ? setDoc(at('roles', uid), { role }) : deleteDoc(at('roles', uid))),
    watchBans: (ok, err) => live(col('bans'), ok, err),
    setBan: (uid, banned) => (banned ? setDoc(at('bans', uid), { createdAt: serverTimestamp() }) : deleteDoc(at('bans', uid))),
  }
  return api
}
