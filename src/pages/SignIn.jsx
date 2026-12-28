import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import { Button, Field, useAction } from '../components/ui'
import { api, errorText, isDemo } from '../services'
import { LIMITS } from '../config/catalog'
import { useAuth } from '../context/Auth'
import { hasBlockedWord } from '../lib/moderation'
import { useTitle } from '../lib/hooks'

const titles = { connexion: 'Reprendre la partie', inscription: 'Nouvelle fiche', oubli: 'Mot de passe oublié' }

const sample = [{ flavor: 'mangue', face: 'canard', topping: 'uni' }, { flavor: 'ciel', face: 'comete', topping: 'bande' }, { flavor: 'menthe', face: 'theiere', topping: 'cadre' }, { flavor: 'litchi', face: 'escargot', topping: 'coin' }, { flavor: 'taro', face: 'pieuvre', topping: 'damier' }, { flavor: 'blanc', face: 'cle', topping: 'rayures' }]

export default function SignIn() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [mode, setMode] = useState(params.get('mode') === 'inscription' ? 'inscription' : 'connexion')
  const [form, setForm] = useState({ username: '', email: '', password: '', accept: false })
  const [error, setError] = useState('')
  const { busy, run } = useAction()
  useTitle(titles[mode])

  // On n'accepte qu'un chemin interne, jamais une adresse extérieure.
  const wanted = params.get('suite') ?? ''
  const next = /^\/(?![/\\])/.test(wanted) ? wanted : '/profil'
  if (user) return <Navigate to={next} replace />

  const on = (key) => (e) => setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const change = (m) => { setMode(m); setError('') }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const email = form.email.trim()
    if (mode === 'oubli') {
      try { await api.resetPassword(email) } catch (err) {
        // On ne dit pas si l'adresse existe ou non.
        if (err.code !== 'auth/user-not-found') { setError(errorText(err)); return }
      }
      setMode('envoye')
      return
    }
    if (mode === 'inscription' && hasBlockedWord(form.username)) { setError('Choisis un autre pseudo.'); return }
    const { ok, error: err } = await run(() => (mode === 'inscription' ? api.signUp({ username: form.username.trim(), email, password: form.password }) : api.signIn({ email, password: form.password })))
    if (ok) navigate(next, { replace: true })
    else setError(errorText(err))
  }

  return (
    <div className="auth">
      <div className="auth-side" aria-hidden="true">{sample.map((a) => <Avatar key={a.face} avatar={a} size={130} />)}</div>
      <div className="auth-main">
        {mode === 'envoye' ? (
          <div className="auth-box stack"><h1>Regarde tes emails</h1><p>Si un compte existe pour <b>{form.email}</b>, un lien pour changer de mot de passe vient de partir. Pense aux indésirables.</p><Button kind="ghost" onClick={() => change('connexion')}>Retour à la connexion</Button></div>
        ) : (
          <form className="auth-box stack" onSubmit={submit}>
            <h1>{titles[mode]}</h1>
            {isDemo && <p className="demo-note">Démonstration : rien n'est envoyé. N'entre pas un vrai mot de passe, ou choisis « Membre » tout en haut.</p>}
            {error && <p className="alert" role="alert">{error}</p>}
            {mode === 'inscription' && <Field label="Pseudo" value={form.username} onChange={on('username')} required minLength={2} maxLength={LIMITS.username} autoComplete="nickname" hint="C'est le nom que les autres membres verront." />}
            <Field label="Email" type="email" value={form.email} onChange={on('email')} required autoComplete="email" />
            {mode !== 'oubli' && <Field label="Mot de passe" type="password" value={form.password} onChange={on('password')} required minLength={mode === 'inscription' ? 8 : undefined} autoComplete={mode === 'inscription' ? 'new-password' : 'current-password'} hint={mode === 'inscription' ? '8 caractères minimum.' : undefined} />}
            {mode === 'inscription' && <label className="check"><input type="checkbox" checked={form.accept} onChange={on('accept')} required /><span>J'accepte la <Link to="/charte" target="_blank">charte</Link> et j'ai lu la <Link to="/confidentialite" target="_blank">politique de confidentialité</Link>.</span></label>}
            <Button type="submit" size="lg" busy={busy}>{{ connexion: 'Me connecter', inscription: 'Créer mon compte', oubli: 'Recevoir un lien' }[mode]}</Button>
            {mode === 'connexion' && <button type="button" className="link" onClick={() => change('oubli')}>Mot de passe oublié ?</button>}
            <p className="auth-switch">{mode === 'inscription' ? 'Déjà membre ?' : 'Pas encore de compte ?'} <button type="button" className="link" onClick={() => change(mode === 'inscription' ? 'connexion' : 'inscription')}>{mode === 'inscription' ? 'Me connecter' : 'En créer un'}</button></p>
          </form>
        )}
      </div>
    </div>
  )
}
