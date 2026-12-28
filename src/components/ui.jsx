import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'
import { errorText } from '../services'
import { img } from '../lib/images'

// ── Petits messages en bas de l'écran ─────────────────────────────────────────
const ToastContext = createContext(() => {})
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const box = useRef(null)
  // « popover » place les messages au-dessus des fenêtres <dialog> ouvertes.
  useEffect(() => {
    const el = box.current
    if (!el?.showPopover) return
    if (el.matches(':popover-open')) el.hidePopover()
    if (toasts.length) el.showPopover()
  }, [toasts])
  const push = useCallback((text, kind = 'ok') => {
    const id = Math.random()
    setToasts((list) => [...list.slice(-2), { id, text, kind }])
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 5000)
  }, [])
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div ref={box} popover="manual" className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => <p key={t.id} className={`toast toast-${t.kind}`}><Icon name={t.kind === 'ok' ? 'check' : 'flag'} />{t.text}</p>)}
      </div>
    </ToastContext.Provider>
  )
}

// Lance une action, bloque le bouton pendant ce temps, affiche le résultat.
export function useAction() {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const run = useCallback(async (action, success) => {
    setBusy(true)
    try {
      const result = await action()
      if (success) toast(success)
      return { ok: true, result }
    } catch (error) {
      console.error(error)
      toast(errorText(error), 'error')
      return { ok: false, error }
    } finally {
      setBusy(false)
    }
  }, [toast])
  return useMemo(() => ({ busy, run }), [busy, run])
}

export function Button({ to, icon, kind = 'primary', size, busy, children, className = '', ...props }) {
  const cls = `btn btn-${kind} ${size ? `btn-${size}` : ''} ${className}`
  const content = <>{icon && <Icon name={icon} />}<span>{children}</span></>
  if (to) return <Link to={to} className={cls} {...props}>{content}</Link>
  if (props.href) return <a className={cls} target="_blank" rel="noreferrer" {...props}>{content}</a>
  return <button type="button" className={cls} {...props} disabled={busy || props.disabled} aria-busy={busy || undefined}>{content}</button>
}

export function IconButton({ icon, label, className = '', ...props }) {
  return <button type="button" className={`icon-btn ${className}`} aria-label={label} title={label} {...props}><Icon name={icon} /></button>
}

// Champ de formulaire : étiquette, aide et compteur reliés pour les lecteurs d'écran.
export function Field({ label, hint, as = 'input', children, className = '', ...props }) {
  const id = useId()
  const Tag = as
  const near = props.maxLength && String(props.value ?? '').length > props.maxLength * 0.8
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}{!props.required && as !== 'select' && <small> facultatif</small>}</label>
      <Tag id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...props}>{children}</Tag>
      {(hint || near) && <p className="hint" id={`${id}-hint`}>{near ? `${String(props.value).length} / ${props.maxLength}` : hint}</p>}
    </div>
  )
}

export function Chips({ label, options, value, onChange, max = Infinity }) {
  const toggle = (o) => onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o])
  return (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className="chips">
        {options.map((o) => {
          const on = value.includes(o)
          return <button key={o} type="button" className={`chip ${on ? 'is-on' : ''}`} aria-pressed={on} disabled={!on && value.length >= max} onClick={() => toggle(o)}>{o}</button>
        })}
      </div>
    </fieldset>
  )
}

// Fenêtre basée sur <dialog> : focus piégé et touche Échap gérés par le navigateur.
export function Dialog({ title, onClose, children, wide = false }) {
  const ref = useRef(null)
  const titleId = useId()
  useEffect(() => {
    const el = ref.current
    if (!el.open) el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog ref={ref} className={`dialog ${wide ? 'dialog-wide' : ''}`} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === ref.current) onClose() }}>
      <div className="dialog-in">
        <header className="dialog-head"><h2 id={titleId}>{title}</h2><IconButton icon="close" label="Fermer" onClick={onClose} /></header>
        {children}
      </div>
    </dialog>
  )
}

export function Confirm({ title, children, action, danger = true, busy, onConfirm, onClose }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <div className="stack">{children}</div>
      <div className="row dialog-actions">
        <Button kind="ghost" onClick={onClose}>Annuler</Button>
        <Button kind={danger ? 'danger' : 'primary'} busy={busy} onClick={onConfirm}>{action}</Button>
      </div>
    </Dialog>
  )
}

export function Empty({ title, children, action }) {
  return (
    <div className="empty">
      <img src={img('chat-jour')} alt="" width="240" height="140" loading="lazy" />
      <div><h3>{title}</h3>{children && <p>{children}</p>}{action}</div>
    </div>
  )
}

export function Loading({ label = 'Un instant' }) {
  return <p className="loading" role="status"><i /><i /><i /><span>{label}</span></p>
}

export function LoadError() {
  return <Empty title="Cette partie ne s'affiche pas" action={<Button kind="ghost" onClick={() => window.location.reload()}>Recharger la page</Button>}>Vérifie ta connexion, puis réessaie.</Empty>
}

export function PageHead({ title, children, scene, flavor = 'abricot' }) {
  return (
    <header className={`page-head bg-${flavor} ${scene ? 'has-scene' : ''}`}>
      <div className="wrap"><div><h1>{title}</h1>{children}</div>{scene && <img src={img(scene)} alt="" />}</div>
    </header>
  )
}
