import { useEffect } from 'react'
import { Check, Plus, Pencil, Trash2, X, Search, Inbox } from 'lucide-react'
import { safeHref } from '../utils/links'

export function Card({ className = '', children, ...rest }) {
  return <div className={`card ${className}`} {...rest}>{children}</div>
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 mb-7 animate-in">
      <div className="max-w-2xl">
        {eyebrow && <div className="text-[11px] uppercase tracking-[0.22em] text-sage font-semibold mb-2">{eyebrow}</div>}
        <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.05]">{title}</h1>
        {description && <p className="text-muted text-sm mt-2.5 leading-relaxed">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

export function SectionTitle({ title, subtitle, action }) {
  return (
    <div className="flex items-center justify-between gap-3 mb-4">
      <div>
        <h2 className="font-display text-2xl font-semibold leading-tight">{title}</h2>
        {subtitle && <p className="text-xs text-muted mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function ProgressBar({ value = 0, max = 100, tone = 'sage', className = '' }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0
  return (
    <div className={`progress-track ${className}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div
        className="progress-fill"
        style={{ width: `${pct}%`, background: tone === 'gold' ? 'var(--gold)' : tone === 'silver' ? 'var(--silver)' : 'var(--sage)' }}
      />
    </div>
  )
}

export function Badge({ children, tone = 'neutral', className = '' }) {
  const styles = {
    neutral: 'border-line text-muted',
    sage: 'border-sage/40 text-sage',
    gold: 'border-gold/40 text-gold',
    danger: 'border-danger/40 text-danger',
  }
  return <span className={`pill ${styles[tone] || styles.neutral} ${className}`}>{children}</span>
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-5 rounded-2xl border border-dashed border-line">
      <div className="w-10 h-10 rounded-full bg-elevated flex items-center justify-center text-muted mb-3">
        <Icon size={18} strokeWidth={1.7} />
      </div>
      <p className="text-sm font-semibold">{title}</p>
      {description && <p className="text-xs text-muted mt-1.5 max-w-sm leading-relaxed">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Stat({ label, value, hint, icon: Icon }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">{label}</div>
          <div className="font-display text-3xl font-semibold mt-1.5 leading-none">{value}</div>
          {hint && <div className="text-xs text-muted mt-2">{hint}</div>}
        </div>
        {Icon && <div className="w-9 h-9 rounded-xl bg-elevated flex items-center justify-center text-sage shrink-0"><Icon size={17} strokeWidth={1.7} /></div>}
      </div>
    </Card>
  )
}

export function Field({ label, type = 'text', value, onChange, options, placeholder, required, rows = 3, min, max, step, hint, ...rest }) {
  const common = {
    className: 'field',
    value: value ?? '',
    onChange: (e) => onChange(type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value),
    placeholder,
    required,
    min,
    max,
    step,
    ...rest,
  }
  return (
    <label className="block">
      <span className="block text-[11px] uppercase tracking-[0.13em] text-muted font-semibold mb-1.5">
        {label}{required && <span className="text-sage ml-0.5">*</span>}
      </span>
      {type === 'textarea' ? (
        <textarea {...common} rows={rows} />
      ) : type === 'select' ? (
        <select {...common}>
          {(options || []).map((opt) => {
            const o = typeof opt === 'string' ? { value: opt, label: opt } : opt
            return <option key={o.value} value={o.value}>{o.label}</option>
          })}
        </select>
      ) : type === 'checkbox' ? (
        <div className="flex items-center gap-2.5 pt-1">
          <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="w-4 h-4 rounded" />
          <span className="text-sm text-muted">{placeholder || label}</span>
        </div>
      ) : (
        <input {...common} type={type} />
      )}
      {hint && <span className="block text-[11px] text-faint mt-1">{hint}</span>}
    </label>
  )
}

export function Modal({ open, onClose, title, subtitle, children, wide = false }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overlay-in" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={`card modal-in w-full ${wide ? 'max-w-3xl' : 'max-w-xl'} max-h-[88vh] flex flex-col`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-line">
          <div>
            <h3 className="font-display text-2xl font-semibold leading-tight">{title}</h3>
            {subtitle && <p className="text-xs text-muted mt-1">{subtitle}</p>}
          </div>
          <button type="button" className="btn btn-ghost px-2 py-2" onClick={onClose} aria-label="Close"><X size={17} /></button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm text-muted leading-relaxed">{message}</p>
      <div className="flex justify-end gap-2 mt-6">
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-danger" onClick={() => { onConfirm(); onClose() }}>Delete</button>
      </div>
    </Modal>
  )
}

export function Tabs({ tabs, active, onChange, className = '' }) {
  return (
    <div className={`flex items-center gap-1.5 overflow-x-auto pb-1 ${className}`} role="tablist">
      {tabs.map((tab) => {
        const id = typeof tab === 'string' ? tab : tab.id
        const label = typeof tab === 'string' ? tab : tab.label
        const count = typeof tab === 'string' ? undefined : tab.count
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active === id}
            onClick={() => onChange(id)}
            className={`btn ${active === id ? 'btn-primary' : 'btn-ghost text-muted'}`}
          >
            {label}{count !== undefined && <span className="opacity-70 text-[11px]">{count}</span>}
          </button>
        )
      })}
    </div>
  )
}

export function FormActions({ onCancel, submitLabel = 'Save', deleteAction }) {
  return (
    <div className="flex items-center justify-between gap-3 pt-4 mt-2 border-t border-line">
      {deleteAction ? (
        <button type="button" className="btn btn-danger" onClick={deleteAction}><Trash2 size={14} /> Delete</button>
      ) : <span />}
      <div className="flex gap-2">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">{submitLabel.toLowerCase().includes('save') ? <Check size={14} /> : <Plus size={14} />} {submitLabel}</button>
      </div>
    </div>
  )
}

export function SearchInput({ value, onChange, placeholder = 'Search…', className = '', ...rest }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint pointer-events-none" />
      <input className="field pl-9" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} {...rest} />
    </div>
  )
}

export function ExternalLink({ href, children, className = '' }) {
  const safe = safeHref(href)
  if (!safe) return null
  return <a href={safe} target="_blank" rel="noreferrer noopener" className={`text-sage underline underline-offset-4 hover:text-gold transition-colors ${className}`}>{children}</a>
}

export function IconButton({ icon: Icon, label, onClick, className = '' }) {
  return (
    <button type="button" className={`btn btn-ghost px-2 py-2 ${className}`} onClick={onClick} title={label} aria-label={label}>
      <Icon size={15} strokeWidth={1.8} />
    </button>
  )
}

export function EditDeleteActions({ onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-0.5 shrink-0">
      <IconButton icon={Pencil} label="Edit" onClick={onEdit} />
      <IconButton icon={Trash2} label="Delete" onClick={onDelete} className="text-danger" />
    </div>
  )
}
