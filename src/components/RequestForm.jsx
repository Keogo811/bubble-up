import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services'
import { useAuth } from '../context/Auth'
import { Button, Field, useAction } from './ui'

export default function RequestForm({ type, initialMessage = '', business = false, submitLabel = 'Envoyer' }) {
  const { user, profile } = useAuth()
  const { busy, run } = useAction()
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: profile?.username ?? '', email: user?.email ?? '', company: '', people: '', message: initialMessage, trap: '' })
  const on = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    // Champ invisible : seuls les robots le remplissent.
    if (form.trap) { setSent(true); return }
    const data = { type, name: form.name.trim(), email: form.email.trim(), message: form.message.trim(), ...(business && { company: form.company.trim(), people: form.people }) }
    const { ok } = await run(() => api.sendRequest(data))
    if (ok) setSent(true)
  }

  if (sent) return <div className="coupon sent" role="status"><h2>Bien reçu !</h2><p>On te répond par email à <b>{form.email}</b>.</p><Button to="/evenements" kind="ghost">Voir les événements</Button></div>
  return (
    <form className="coupon stack" onSubmit={submit}>
      <p className="coupon-title">Coupon-réponse</p>
      <div className="two">
        <Field label={business ? 'Votre nom' : 'Ton nom ou pseudo'} value={form.name} onChange={on('name')} required maxLength={100} autoComplete="name" />
        <Field label="Email" type="email" value={form.email} onChange={on('email')} required maxLength={200} autoComplete="email" />
      </div>
      {business && <div className="two">
        <Field label="Entreprise ou structure" value={form.company} onChange={on('company')} required maxLength={150} autoComplete="organization" />
        <Field label="Nombre de personnes" type="number" min="1" max="1000" value={form.people} onChange={on('people')} required />
      </div>}
      <Field label={business ? 'Votre projet' : 'Ton message'} as="textarea" rows="6" value={form.message} onChange={on('message')} required minLength={10} maxLength={2000} hint={business ? 'Date souhaitée, lieu, ambiance, types de jeux.' : undefined} />
      <label className="trap" aria-hidden="true">Ne pas remplir<input tabIndex="-1" autoComplete="off" value={form.trap} onChange={on('trap')} /></label>
      <p className="hint">Ces informations servent uniquement à {business ? 'vous' : 'te'} répondre. <Link to="/confidentialite">En savoir plus</Link></p>
      <Button type="submit" busy={busy} size="lg">{submitLabel}</Button>
    </form>
  )
}
