import { useMemo, useState } from 'react'

import { Plus } from 'lucide-react'
import { useDashboard } from '../store/context'
import { Badge, ConfirmDialog, EmptyState, ExternalLink, Field, FormActions, Modal, SearchInput } from './ui'

function getAt(obj, path) {
  return String(path).split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj)
}

function setAt(obj, path, value) {
  const keys = String(path).split('.')
  if (keys.length === 1) return { ...obj, [keys[0]]: value }
  const [first, ...rest] = keys
  return { ...obj, [first]: setAt(obj[first] || {}, rest.join('.'), value) }
}

function defaultsFor(fields) {
  return Object.fromEntries(fields.map((f) => [f.key, f.default ?? (f.type === 'checkbox' ? false : f.type === 'number' ? '' : '')]))
}

export function CollectionEditor({
  section,
  fields,
  titleField = 'title',
  subtitleField,
  badgeField,
  dateField,
  linkField,
  searchFields,
  filters = [],
  defaultFilter = {},
  emptyTitle = 'Nothing here yet',
  emptyDescription = 'Add your first entry to start tracking.',
  addLabel = 'Add entry',
  modalTitle = 'New entry',
  renderExtra,
  columns = 2,
  cardLayout = true,
  pageSize = 30,
}) {
  const { data, setData, notify } = useDashboard()
  const items = useMemo(() => (Array.isArray(getAt(data, section)) ? getAt(data, section) : []), [data, section])

  const addEntry = (item) => {
    const next = [{ ...item, id: item.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` }, ...items]
    setData((prev) => setAt(prev, section, next))
    notify('Entry added.')
  }
  const editEntry = (id, patch) => {
    setData((prev) => setAt(prev, section, getAt(prev, section).map((it) => (it.id === id ? { ...it, ...patch } : it))))
    notify('Entry updated.')
  }
  const removeEntry = (id) => {
    setData((prev) => setAt(prev, section, getAt(prev, section).filter((it) => it.id !== id)))
    notify('Entry deleted.')
  }
  const [query, setQuery] = useState('')
  const [filterState, setFilterState] = useState(defaultFilter)
  const [editing, setEditing] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({})
  const [deleting, setDeleting] = useState(null)
  const [visibleCount, setVisibleCount] = useState(pageSize)

  const searchable = searchFields || fields.map((f) => f.key)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items
      .filter((item) => {
        for (const [key, val] of Object.entries(filterState)) {
          if (val && val !== 'All' && String(item[key] ?? '') !== String(val)) return false
        }
        if (!q) return true
        return searchable.some((key) => String(item[key] ?? '').toLowerCase().includes(q))
      })
      .sort((a, b) => {
        if (dateField && a[dateField] && b[dateField]) return String(b[dateField]).localeCompare(String(a[dateField]))
        if (dateField && a[dateField]) return -1
        if (dateField && b[dateField]) return 1
        return String(a[titleField] ?? '').localeCompare(String(b[titleField] ?? ''))
      })
  }, [items, query, filterState, dateField, titleField, searchable])

  const closeModal = () => { setModalOpen(false); setEditing(null); setForm({}) }
  const openAdd = () => {
    setEditing(null)
    setForm(defaultsFor(fields))
    setModalOpen(true)
  }
  const openEdit = (item) => {
    setEditing(item.id)
    setForm({ ...defaultsFor(fields), ...item })
    setModalOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editing) {
      editEntry(editing, form)
    } else {
      addEntry(form)
    }
    closeModal()
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5 mb-4">
        <SearchInput value={query} onChange={(v) => { setQuery(v); setVisibleCount(pageSize) }} placeholder={`Search ${section.split('.').pop()}…`} className="min-w-[190px] flex-1" />
        {filters.map((f) => (
          <select
            key={f.key}
            className="field w-auto min-w-[130px]"
            value={filterState[f.key] || 'All'}
            onChange={(e) => { setFilterState((s) => ({ ...s, [f.key]: e.target.value })); setVisibleCount(pageSize) }}
            aria-label={f.label}
          >
            <option value="All">{f.label}: All</option>
            {f.options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        ))}
        <button type="button" className="btn btn-primary" onClick={openAdd}><Plus size={15} /> {addLabel}</button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={items.length ? 'No matching entries' : emptyTitle} description={items.length ? 'Try a different search or filter.' : emptyDescription} action={!items.length ? <button type="button" className="btn btn-primary" onClick={openAdd}><Plus size={15} /> {addLabel}</button> : undefined} />
      ) : (
        <>
          <div className={cardLayout ? 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3' : 'space-y-2.5'}>
            {filtered.slice(0, visibleCount).map((item) => (
              <div key={item.id} className="card-soft p-4 flex flex-col gap-2.5 animate-in">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm leading-snug break-words">{item[titleField] || 'Untitled'}</div>
                    {subtitleField && item[subtitleField] && <div className="text-xs text-muted mt-1 line-clamp-2">{item[subtitleField]}</div>}
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button type="button" className="btn btn-ghost px-2 py-1.5 text-xs" onClick={() => openEdit(item)}>Edit</button>
                    <button type="button" className="btn btn-ghost px-2 py-1.5 text-xs text-danger" onClick={() => setDeleting(item)}>Delete</button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {badgeField && item[badgeField] && <Badge tone="sage">{item[badgeField]}</Badge>}
                  {dateField && item[dateField] && <Badge>{item[dateField]}</Badge>}
                </div>
                {renderExtra && renderExtra(item)}
                {linkField && item[linkField] && <ExternalLink href={item[linkField]} className="text-xs">Open link ↗</ExternalLink>}
              </div>
            ))}
          </div>
          {filtered.length > visibleCount && (
            <div className="text-center mt-4">
              <button type="button" className="btn" onClick={() => setVisibleCount((n) => n + pageSize)}>Show more ({filtered.length - visibleCount} remaining)</button>
            </div>
          )}
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? 'Edit entry' : modalTitle}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className={`grid gap-4 ${columns === 1 ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
            {fields.map((f) => (
              <div key={f.key} className={f.full ? 'sm:col-span-2' : ''}>
                <Field {...f} value={form[f.key]} onChange={(v) => setForm((s) => ({ ...s, [f.key]: v }))} />
              </div>
            ))}
          </div>
          <FormActions
            onCancel={closeModal}
            submitLabel={editing ? 'Save changes' : 'Add entry'}
            deleteAction={editing ? () => { removeEntry(editing); closeModal() } : undefined}
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => removeEntry(deleting.id)}
        title="Delete entry?"
        message={`Remove "${deleting?.[titleField] || 'this entry'}"? This cannot be undone.`}
      />
    </div>
  )
}

export function Checklist({ items = [], onChange, placeholder = 'Add a checklist item…' }) {
  const [text, setText] = useState('')
  const add = (e) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    onChange([...items, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, text: value, done: false }])
    setText('')
  }
  const toggle = (id) => onChange(items.map((it) => (it.id === id ? { ...it, done: !it.done } : it)))
  const remove = (id) => onChange(items.filter((it) => it.id !== id))
  return (
    <div className="space-y-2">
      {items.length > 0 && (
        <div className="space-y-1.5">
          {items.map((it) => (
            <div key={it.id} className="flex items-center gap-2.5 text-sm group">
              <input type="checkbox" checked={Boolean(it.done)} onChange={() => toggle(it.id)} className="w-4 h-4 rounded" />
              <span className={`flex-1 ${it.done ? 'line-through text-faint' : ''}`}>{it.text}</span>
              <button type="button" className="text-faint hover:text-danger text-xs opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity" onClick={() => remove(it.id)} aria-label="Remove item">✕</button>
            </div>
          ))}
        </div>
      )}
      <form onSubmit={add} className="flex gap-2">
        <input className="field text-xs" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} />
        <button type="submit" className="btn btn-primary px-3" aria-label="Add checklist item"><Plus size={14} /></button>
      </form>
    </div>
  )
}
