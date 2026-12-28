import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services'
import { LIMITS } from '../config/catalog'
import { useAuth } from '../context/Auth'
import { useLive } from '../lib/hooks'
import { formatWhen } from '../lib/dates'
import { hasBlockedWord } from '../lib/moderation'
import Icon from './Icon'
import { Button, Dialog, Empty, IconButton, LoadError, Loading, useAction, useToast } from './ui'

const COOLDOWN = 2500
const reasons = ['Insulte ou harcèlement', 'Propos discriminatoire', 'Spam ou publicité', 'Autre problème']

// Fil de messages partagé par le chat global et les conversations privées.
export function Thread({ messages, me, authorOf, actions, empty }) {
  const box = useRef(null)
  const count = messages.length
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }) }, [count])
  return (
    <div className="thread" ref={box} role="log" aria-live="polite" tabIndex="0" aria-label="Messages">
      {count === 0 && empty}
      {messages.map((m, i) => {
        const mine = (m.userId ?? m.from) === me
        const author = authorOf(m)
        const follow = i > 0 && authorOf(messages[i - 1]) === author && (m.createdAt ?? 0) - (messages[i - 1].createdAt ?? 0) < 3e5
        return (
          <div key={m.id} className={`msg f-${m.flavor ?? 'mangue'} ${mine ? 'is-mine' : ''} ${follow ? 'is-follow' : ''}`}>
            <time>{follow ? '' : formatWhen(m.createdAt)}</time>
            <b className="msg-who">{follow ? '' : mine ? 'Toi' : author}</b>
            <p className="msg-text">{m.text}</p>
            {actions?.(m, mine)}
          </div>
        )
      })}
    </div>
  )
}

export function Composer({ onSend, disabled, placeholder }) {
  const [text, setText] = useState('')
  const toast = useToast()
  const submit = async (e) => {
    e.preventDefault()
    const clean = text.trim()
    if (!clean || disabled) return
    if (hasBlockedWord(clean)) { toast('Ce message contient un mot interdit par la charte.', 'error'); return }
    if (await onSend(clean)) setText('')
  }
  return (
    <form className="composer" onSubmit={submit}>
      <input value={text} onChange={(e) => setText(e.target.value)} maxLength={LIMITS.message} placeholder={placeholder} aria-label="Ton message" autoComplete="off" />
      <IconButton type="submit" icon="send" label="Envoyer" disabled={disabled || !text.trim()} />
    </form>
  )
}

export default function Chat() {
  const { user, profile, isTeam } = useAuth()
  const [open, setOpen] = useState(false)
  const [reported, setReported] = useState(null)
  const [waiting, setWaiting] = useState(false)
  const { busy, run } = useAction()
  const uid = user?.uid
  const chat = useLive((ok, err) => api.watchChat(ok, err), open && uid ? uid : null)

  if (!user) return null

  const send = async (text) => {
    const { ok } = await run(() => api.sendChat(uid, profile, text))
    if (ok) { setWaiting(true); setTimeout(() => setWaiting(false), COOLDOWN) }
    return ok
  }
  const report = async (reason) => {
    const { ok } = await run(() => api.report(uid, reported, reason), "Merci. L'équipe va regarder ce message.")
    if (ok) setReported(null)
  }

  return (
    <aside className={`chat ${open ? 'is-open' : ''}`} aria-label="Chat de la communauté">
      {open && (
        <section className="chat-window">
          <header><h2>Hors-jeu</h2><p>Le chat de toute la communauté</p><IconButton icon="close" label="Fermer le chat" onClick={() => setOpen(false)} /></header>
          {chat.error ? <LoadError /> : chat.loading ? <Loading /> : (
            <Thread
              messages={chat.data} me={uid} authorOf={(m) => m.userName ?? 'Membre'}
              empty={<Empty title="Personne n'a encore parlé">Dis bonjour, quelqu'un finira par répondre.</Empty>}
              actions={(m, mine) => (
                <span className="msg-actions">
                  {!mine && <IconButton icon="flag" label="Signaler ce message" onClick={() => setReported(m)} />}
                  {(mine || isTeam) && <IconButton icon="trash" label="Supprimer ce message" onClick={() => run(() => api.deleteChat(m.id), 'Message supprimé.')} />}
                </span>
              )}
            />
          )}
          {profile?.username
            ? <Composer onSend={send} disabled={busy || waiting} placeholder="Écris à tout le monde" />
            : <p className="chat-note"><Link to="/profil" onClick={() => setOpen(false)}>Choisis un pseudo</Link> pour écrire ici.</p>}
        </section>
      )}
      <button type="button" className="chat-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name={open ? 'close' : 'chat'} size="26" /><span>{open ? 'Fermer' : 'Hors-jeu, le chat'}</span>
      </button>
      {reported && (
        <Dialog title="Signaler ce message" onClose={() => setReported(null)}>
          <blockquote>{reported.text}</blockquote>
          <p>Que se passe-t-il ?</p>
          <div className="stack">{reasons.map((r) => <Button key={r} kind="ghost" busy={busy} onClick={() => report(r)}>{r}</Button>)}</div>
        </Dialog>
      )}
    </aside>
  )
}
