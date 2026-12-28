import { useCallback, useEffect, useRef, useState } from 'react'
import Avatar from '../components/Avatar'
import { Composer, Thread } from '../components/Chat'
import Icon from '../components/Icon'
import { Button, Confirm, Dialog, Empty, LoadError, Loading, PageHead, useAction } from '../components/ui'
import { api } from '../services'
import { plans } from '../config/site'
import { defaultAvatar } from '../config/catalog'
import { useAuth } from '../context/Auth'
import { affinity, common, pairId } from '../lib/match'
import { useLive, useTitle } from '../lib/hooks'

const THRESHOLD = 110

function PlayerCard({ me, player, onSwipe, disabled, top }) {
  const [drag, setDrag] = useState(null)
  const start = useRef(null)
  const x = drag ?? 0
  const shared = common(player.games, me.games)
  const slots = common(player.availability, me.availability)
  const badge = plans.find((p) => p.id === player.plan && p.price !== 0)

  const down = (e) => { if (disabled || !top) return; start.current = { x: e.clientX, id: e.pointerId }; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e) => { if (start.current) setDrag(e.clientX - start.current.x) }
  const up = () => {
    if (!start.current) return
    start.current = null
    if (Math.abs(x) > THRESHOLD) onSwipe(x > 0 ? 'like' : 'pass')
    setDrag(null)
  }
  return (
    <article className={`player f-${(player.avatar ?? defaultAvatar).flavor} ${drag !== null ? 'is-dragging' : ''}`} style={{ transform: `translateX(${x}px) rotate(${x / 22}deg)` }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} inert={!top || undefined}>
      {x > 40 && <span className="stamp stamp-yes">Oui</span>}
      {x < -40 && <span className="stamp stamp-no">Passe</span>}
      <header><Avatar avatar={player.avatar} size={170} /><p className="affinity"><b>{affinity(me, player)} %</b> d'affinité</p></header>
      <div className="player-body">
        <h2>{player.username}{badge && <span className="tag">{badge.name}</span>}</h2>
        {player.bio && <p>{player.bio}</p>}
        <ul className="chips">{(player.games ?? []).map((g) => <li key={g} className={`chip ${shared.includes(g) ? 'is-on' : ''}`}>{g}</li>)}</ul>
        {slots.length > 0 && <p className="player-slots"><Icon name="clock" />Libre comme toi : {slots.join(', ').toLowerCase()}</p>}
      </div>
    </article>
  )
}

function Conversation({ match, me, other, onClose }) {
  const { busy, run } = useAction()
  const [leaving, setLeaving] = useState(false)
  const chat = useLive((ok, err) => api.watchMatchMessages(match.id, ok, err), match.id)
  const name = other?.username ?? 'Membre'
  if (leaving) {
    return (
      <Confirm title={`Ne plus parler à ${name} ?`} action="Mettre fin au binôme" busy={busy} onClose={() => setLeaving(false)}
        onConfirm={async () => { const { ok } = await run(() => api.unmatch(match, me), 'Binôme terminé.'); if (ok) onClose() }}>
        <p>La conversation sera effacée pour vous deux, et {name} ne pourra plus t'écrire.</p>
      </Confirm>
    )
  }
  return (
    <Dialog title={name} onClose={onClose}>
      <div className="conversation">
        {chat.error ? <LoadError /> : chat.loading ? <Loading /> : <Thread messages={chat.data.map((m) => ({ ...m, flavor: other?.avatar?.flavor }))} me={me} authorOf={(m) => (m.from === me ? 'Toi' : name)} empty={<Empty title="À toi de lancer la partie">{other?.games?.length ? `${name} joue à ${other.games.slice(0, 2).join(' et ')}.` : 'Propose un jeu et une date.'}</Empty>} />}
        <Composer onSend={async (text) => (await run(() => api.sendMatchMessage(match.id, me, text))).ok} disabled={busy} placeholder={`Écris à ${name}`} />
        <p className="hint">Pour une première partie, retrouvez-vous à un événement de l'asso. <button type="button" className="link link-danger" onClick={() => setLeaving(true)}>Ne plus lui parler</button></p>
      </div>
    </Dialog>
  )
}

export default function Duo() {
  useTitle('Trouver un binôme')
  const { user, profile } = useAuth()
  const { busy, run } = useAction()
  const uid = user?.uid
  const allowed = Boolean(profile?.adult && profile?.discoverable)
  const [deck, setDeck] = useState(null)
  const [failed, setFailed] = useState(false)
  const [people, setPeople] = useState({})
  const [open, setOpen] = useState(null)
  const [celebrate, setCelebrate] = useState(null)
  const matches = useLive((ok, err) => api.watchMatches(uid, ok, err), allowed ? uid : null)
  const me = useRef(profile)
  me.current = profile

  useEffect(() => {
    if (!allowed) return undefined
    let alive = true
    api.getCandidates(uid)
      .then((list) => alive && setDeck(list.sort((a, b) => affinity(me.current, b) - affinity(me.current, a))))
      .catch((e) => { console.error(e); if (alive) setFailed(true) })
    return () => { alive = false }
  }, [allowed, uid])

  // Les profils des binômes, chargés une seule fois chacun.
  const asked = useRef(new Set())
  useEffect(() => {
    for (const m of matches.data ?? []) {
      const other = m.users.find((u) => u !== uid)
      if (asked.current.has(other)) continue
      asked.current.add(other)
      api.getProfile(other).then((p) => setPeople((all) => ({ ...all, [other]: p }))).catch(console.error)
    }
  }, [matches.data, uid])

  const swipe = useCallback(async (type) => {
    const player = deck?.[0]
    if (!player || busy) return
    const { ok, result } = await run(() => api.swipe(uid, player.id, type))
    if (!ok) return
    setDeck((d) => d.filter((p) => p.id !== player.id))
    if (result) { asked.current.add(player.id); setPeople((all) => ({ ...all, [player.id]: player })); setCelebrate(player) }
  }, [deck, busy, run, uid])

  useEffect(() => {
    const onKey = (e) => {
      if (open || celebrate || e.target.closest?.('input, textarea, dialog, .chat')) return
      if (e.key === 'ArrowRight') swipe('like')
      if (e.key === 'ArrowLeft') swipe('pass')
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [swipe, open, celebrate])

  const list = [...(matches.data ?? [])].sort((a, b) => (b.lastAt ?? 0) - (a.lastAt ?? 0))
  const current = list.find((m) => m.id === open)

  return (
    <>
      <PageHead title="Trouve ton binôme" flavor="ciel"><p>À droite si vous pourriez jouer ensemble, à gauche sinon. Personne n'est prévenu si tu passes.</p></PageHead>
      <div className="wrap page duo">
        {!allowed ? (
          <Empty title="D'abord, présente-toi" action={<Button to="/profil" size="lg">Compléter mon profil</Button>}>Pour voir les autres joueurs, il faut avoir 18 ans et accepter d'apparaître aussi. Les deux cases sont dans ton profil, sous « Trouver un binôme ».</Empty>
        ) : (
          <>
            <section className="deck-zone" aria-label="Joueurs proposés">
              {failed || matches.error ? <LoadError /> : !deck ? <Loading /> : deck.length === 0
                ? <Empty title="Tu as vu tout le monde" action={<Button to="/evenements" kind="ghost">Rencontrer du monde en vrai</Button>}>De nouveaux joueurs arrivent régulièrement. Repasse dans quelques jours.</Empty>
                : <>
                  <div className="deck">{deck.slice(0, 3).reverse().map((p) => <PlayerCard key={p.id} me={profile} player={p} top={p.id === deck[0].id} disabled={busy} onSwipe={swipe} />)}</div>
                  <div className="deck-actions">
                    <button type="button" className="round round-no" disabled={busy} onClick={() => swipe('pass')} aria-label={`Passer ${deck[0].username}`}><Icon name="close" size="30" /></button>
                    <button type="button" className="round round-yes" disabled={busy} onClick={() => swipe('like')} aria-label={`Dire oui à ${deck[0].username}`}><Icon name="heart" size="34" /></button>
                  </div>
                  <p className="hint center deck-keys">Au clavier : flèche gauche, flèche droite</p>
                </>}
            </section>
            <aside className="matches">
              <h2>Mes binômes</h2>
              {list.length === 0 ? <p className="muted">Quand quelqu'un te dit oui aussi, vous pouvez vous écrire ici.</p> : (
                <ul>{list.map((m) => {
                  const p = people[m.users.find((u) => u !== uid)]
                  return <li key={m.id}><button type="button" onClick={() => setOpen(m.id)}><Avatar avatar={p?.avatar} size={56} /><span><b>{p?.username ?? 'Membre'}</b><small>{m.lastFrom === null ? 'Nouveau, dis bonjour' : m.lastFrom === uid ? 'Tu as écrit en dernier' : "T'a écrit"}</small></span><Icon name="right" /></button></li>
                })}</ul>
              )}
            </aside>
          </>
        )}
      </div>
      {celebrate && (
        <Dialog title="C'est réciproque !" onClose={() => setCelebrate(null)}>
          <div className="celebrate">
            <div><Avatar avatar={profile?.avatar} size={130} /><Avatar avatar={celebrate.avatar} size={130} /></div>
            <p>{celebrate.username} et toi voulez jouer ensemble{common(profile.games, celebrate.games).length > 0 && <>. Commencez par <b>{common(profile.games, celebrate.games)[0]}</b></>}.</p>
            <Button size="lg" onClick={() => { setOpen(pairId(uid, celebrate.id)); setCelebrate(null) }}>Lui écrire</Button>
          </div>
        </Dialog>
      )}
      {current && <Conversation match={current} me={uid} other={people[current.users.find((u) => u !== uid)]} onClose={() => setOpen(null)} />}
    </>
  )
}
