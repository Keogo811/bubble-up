import { useEffect, useState } from 'react'
import { api } from '../services'
import { availability, defaultAvatar, faces, flavors, gameSuggestions, LIMITS, lookingFor, toppings } from '../config/catalog'
import { features } from '../config/site'
import { hasBlockedWord } from '../lib/moderation'
import Avatar from './Avatar'
import { Button, Chips, Field, IconButton, useAction, useToast } from './ui'

const empty = { username: '', bio: '', games: [], lookingFor: [], availability: [], avatar: defaultAvatar, adult: false, discoverable: false }
const pick = (p) => Object.fromEntries(Object.keys(empty).map((k) => [k, p?.[k] ?? empty[k]]))

function AvatarMaker({ value, onChange }) {
  const next = (key, list) => () => onChange({ ...value, [key]: list[(list.indexOf(value[key]) + 1) % list.length] })
  const random = () => { const r = (l) => l[Math.floor(Math.random() * l.length)]; onChange({ flavor: r(flavors), face: r(faces), topping: r(toppings) }) }
  return (
    <div className="maker">
      <Avatar avatar={value} size={150} />
      <div>
        <p className="label">Ton personnage</p>
        <div className="swatches" role="group" aria-label="Couleur">{flavors.map((f) => <button key={f} type="button" className={`swatch f-${f}`} aria-label={f} aria-pressed={value.flavor === f} onClick={() => onChange({ ...value, flavor: f })} />)}</div>
        <div className="row"><Button kind="ghost" size="sm" onClick={next('face', faces)}>Changer de coiffe</Button><Button kind="ghost" size="sm" onClick={next('topping', toppings)}>Changer le fond</Button><Button kind="ghost" size="sm" onClick={random}>Au hasard</Button></div>
      </div>
    </div>
  )
}

function GamePicker({ value, onChange }) {
  const [text, setText] = useState('')
  const add = () => {
    const game = text.trim()
    if (game && value.length < LIMITS.games && !value.some((g) => g.toLowerCase() === game.toLowerCase())) onChange([...value, game])
    setText('')
  }
  const own = value.filter((g) => !gameSuggestions.includes(g))
  return (
    <div>
      <Chips label={`Tes jeux (${value.length} sur ${LIMITS.games})`} options={[...own, ...gameSuggestions]} value={value} onChange={onChange} max={LIMITS.games} />
      <div className="add-game">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} maxLength={LIMITS.game} placeholder="Un autre jeu" aria-label="Ajouter un autre jeu" />
        <IconButton icon="plus" label="Ajouter ce jeu" onClick={add} disabled={!text.trim() || value.length >= LIMITS.games} />
      </div>
    </div>
  )
}

export default function ProfileForm({ uid, profile }) {
  const [form, setForm] = useState(() => pick(profile))
  const { busy, run } = useAction()
  const toast = useToast()
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))

  // Première visite depuis la refonte : on reprend l'ancien profil.
  const isNew = !profile
  useEffect(() => {
    if (!isNew) return undefined
    let alive = true
    api.getLegacyProfile(uid).then((old) => { if (alive && old) setForm((f) => ({ ...f, ...old, username: old.username.slice(0, LIMITS.username), bio: old.bio.slice(0, LIMITS.bio), games: old.games.map((g) => g.slice(0, LIMITS.game)).slice(0, LIMITS.games) })) }).catch(console.error)
    return () => { alive = false }
  }, [isNew, uid])

  const submit = (e) => {
    e.preventDefault()
    if (hasBlockedWord(`${form.username} ${form.bio} ${form.games.join(' ')}`)) { toast('Un mot de ton profil est interdit par la charte.', 'error'); return }
    run(() => api.saveProfile(uid, { ...form, username: form.username.trim(), bio: form.bio.trim() }, isNew), 'Profil enregistré.')
  }

  return (
    <form className="panel stack" onSubmit={submit}>
      <h2>Mon profil</h2>
      <AvatarMaker value={form.avatar} onChange={set('avatar')} />
      <Field label="Pseudo" value={form.username} onChange={(e) => set('username')(e.target.value)} required minLength={2} maxLength={LIMITS.username} autoComplete="nickname" />
      <Field label="Quelques mots sur toi" as="textarea" rows="3" value={form.bio} onChange={(e) => set('bio')(e.target.value)} maxLength={LIMITS.bio} placeholder="Ce que tu aimes jouer, ce que tu voudrais essayer" />
      <GamePicker value={form.games} onChange={set('games')} />
      <Chips label="Je cherche à" options={lookingFor} value={form.lookingFor} onChange={set('lookingFor')} />
      <Chips label="Je suis plutôt libre" options={availability} value={form.availability} onChange={set('availability')} />
      {features.duo && (
        <fieldset className="field optin">
          <legend>Trouver un binôme</legend>
          <label className="check"><input type="checkbox" checked={form.adult} onChange={(e) => setForm({ ...form, adult: e.target.checked, discoverable: e.target.checked && form.discoverable })} /><span>J'ai 18 ans ou plus.</span></label>
          <label className="check"><input type="checkbox" checked={form.discoverable} disabled={!form.adult} onChange={(e) => set('discoverable')(e.target.checked)} /><span>Montrer mon profil aux membres qui cherchent aussi un binôme.<small>Pseudo, personnage, jeux et disponibilités. Jamais ton email. Tu peux l'enlever à tout moment.</small></span></label>
        </fieldset>
      )}
      <Button type="submit" size="lg" busy={busy}>Enregistrer</Button>
    </form>
  )
}
