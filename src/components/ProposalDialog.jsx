import { useState } from 'react'
import { api } from '../services'
import { categories } from '../config/catalog'
import { useAuth } from '../context/Auth'
import { Button, Dialog, Field, useAction } from './ui'

export default function ProposalDialog({ onClose }) {
  const { user, profile } = useAuth()
  const { busy, run } = useAction()
  const [form, setForm] = useState({ title: '', category: categories[0].id, description: '' })
  const on = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    const data = { ...form, title: form.title.trim(), description: form.description.trim() }
    const { ok } = await run(() => api.submitProposal(user.uid, profile?.username ?? 'Membre', data), "Idée envoyée à l'équipe. Merci !")
    if (ok) onClose()
  }
  return (
    <Dialog title="Proposer un événement" onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <Field label="Ton idée" value={form.title} onChange={on('title')} required minLength={3} maxLength={100} placeholder="Tournoi de Skyjo" />
        <Field label="Type" as="select" value={form.category} onChange={on('category')}>{categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</Field>
        <Field label="Comment tu l'imagines" as="textarea" rows="5" value={form.description} onChange={on('description')} required minLength={10} maxLength={1000} hint="Nombre de joueurs, matériel, durée, et si tu peux aider à l'animer." />
        <Button type="submit" busy={busy}>Envoyer mon idée</Button>
      </form>
    </Dialog>
  )
}
