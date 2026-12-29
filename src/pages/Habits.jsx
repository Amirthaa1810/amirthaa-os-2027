import { useMemo, useState } from 'react'
import { Check, Compass, Plus, Sparkles } from 'lucide-react'
import { useDashboard } from '../store/context'
import { CollectionEditor } from '../components/CollectionEditor'
import { Badge, Card, ConfirmDialog, Field, FormActions, Modal, PageHeader, ProgressBar, SectionTitle, Tabs } from '../components/ui'
import { fromISO, lastNDays, toISO } from '../utils/date'
import { pct } from '../utils/metrics'

export default function Habits() {
  const { data, setSection, updateItem, deleteItem, toggleHabit, notify } = useDashboard()
  const [tab, setTab] = useState('habits')
  const [endDate, setEndDate] = useState(() => toISO(new Date()))
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [deleting, setDeleting] = useState(null)

  const days = useMemo(() => lastNDays(7, endDate), [endDate])
  const shiftWeek = (dir) => setEndDate((d) => {
    const next = new Date(fromISO(d))
    next.setDate(next.getDate() + dir * 7)
    return toISO(next)
  })
  const habits = data.habits || []
  const totalChecks = days.reduce((s, d) => s + (data.habitLog[d] || []).filter((h) => habits.some((x) => x.id === h)).length, 0)
  const possible = days.length * habits.length
  const rate = pct(totalChecks, possible)

  const openAdd = () => { setModal('new'); setForm({ name: '', category: 'Personal', note: '' }) }
  const openEdit = (h) => { setModal(h.id); setForm({ ...h }) }
  const close = () => { setModal(null); setForm({}) }
  const save = (e) => {
    e.preventDefault()
    if (modal === 'new') { setSection('habits', (prev) => [...prev, { ...form, id: `h-${Date.now()}` }]); notify('Habit added.') }
    else { updateItem('habits', modal, form); notify('Habit updated.') }
    close()
  }

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow="Habits & side quests"
        title="Rhythm & wonder"
        description="Gentle habits for steadiness, and side quests purely for joy — not another scoreboard."
        actions={<button type="button" className="btn btn-primary" onClick={tab === 'habits' ? openAdd : undefined} style={tab !== 'habits' ? { display: 'none' } : undefined}><Plus size={15} /> Add habit</button>}
      />

      <Tabs className="mb-6" active={tab} onChange={setTab} tabs={[
        { id: 'habits', label: 'Habit tracker', count: habits.length },
        { id: 'quests', label: 'Side quests', count: data.sideQuests.length },
      ]} />

      {tab === 'habits' && (
        <>
          <div className="grid gap-4 sm:grid-cols-3 mb-6">
            <Card className="p-5"><div className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Habits tracked</div><div className="font-display text-4xl font-semibold mt-2">{habits.length}</div></Card>
            <Card className="p-5"><div className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Last 7 days</div><div className="font-display text-4xl font-semibold mt-2 text-sage">{rate}%</div><div className="mt-3"><ProgressBar value={rate} /></div></Card>
            <Card className="p-5"><div className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Check-ins logged</div><div className="font-display text-4xl font-semibold mt-2">{totalChecks}</div><div className="text-xs text-muted mt-1">Only what you actually did</div></Card>
          </div>

          <Card className="p-5 sm:p-6">
            <SectionTitle
              title="Weekly habit board"
              subtitle="Tap a square to mark it. Missed days are simply data, not failure."
              action={
                <div className="flex items-center gap-2">
                  <button type="button" className="btn px-2 py-1.5 text-xs" onClick={() => shiftWeek(-1)}>← Earlier</button>
                  <button type="button" className="btn px-2 py-1.5 text-xs" disabled={endDate >= toISO(new Date())} onClick={() => shiftWeek(1)}>Newer →</button>
                </div>
              }
            />
            <div className="overflow-x-auto">
              <div className="min-w-[640px]">
                <div className="grid grid-cols-[200px_repeat(7,1fr)] gap-2 pb-2 border-b border-line text-center">
                  <div className="text-left text-[10px] uppercase tracking-[0.16em] text-faint font-semibold">Habit</div>
                  {days.map((d) => (
                    <div key={d} className="text-[11px]">
                      <div className="text-faint">{new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short' })}</div>
                      <div className={`font-mono mt-0.5 ${d === toISO(new Date()) ? 'text-sage font-semibold' : 'text-muted'}`}>{Number(d.slice(8))}</div>
                    </div>
                  ))}
                </div>
                <div className="divide-y divide-line">
                  {habits.map((h) => {
                    const count = days.filter((d) => (data.habitLog[d] || []).includes(h.id)).length
                    return (
                      <div key={h.id} className="grid grid-cols-[200px_repeat(7,1fr)] gap-2 items-center py-2.5">
                        <div className="min-w-0 pr-2">
                          <div className="text-sm font-medium truncate">{h.name}</div>
                          <div className="text-[10px] text-faint truncate">{h.note || h.category}</div>
                          <div className="flex gap-1 mt-1">
                            <button type="button" className="text-[10px] text-muted hover:text-sage" onClick={() => openEdit(h)}>Edit</button>
                            <span className="text-faint">·</span>
                            <button type="button" className="text-[10px] text-muted hover:text-danger" onClick={() => setDeleting(h)}>Delete</button>
                          </div>
                        </div>
                        {days.map((d) => {
                          const on = (data.habitLog[d] || []).includes(h.id)
                          return (
                            <button key={d} type="button" onClick={() => toggleHabit(d, h.id)} aria-label={`${h.name} on ${d}`} aria-pressed={on} className={`h-9 rounded-xl border flex items-center justify-center transition-all ${on ? 'bg-sage border-sage text-sage-ink' : 'border-line hover:border-sage/50 text-transparent'}`}>
                              <Check size={15} strokeWidth={2.2} />
                            </button>
                          )
                        })}
                        <span className="sr-only">{count} of 7 days</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
            {habits.length === 0 && <p className="text-xs text-muted mt-4">Add a habit to start your board.</p>}
          </Card>
        </>
      )}

      {tab === 'quests' && (
        <div>
          <Card className="p-4 mb-5 border-gold/30 flex items-start gap-3">
            <Compass size={17} className="text-gold shrink-0 mt-0.5" />
            <p className="text-xs text-muted leading-relaxed">Side quests are for curiosity, creativity and pleasure. Leave the scoreboard at the door — something is worth doing even if you never "complete" it.</p>
          </Card>
          <CollectionEditor
            section="sideQuests"
            titleField="title"
            subtitleField="description"
            badgeField="category"
            dateField="date"
            addLabel="Add side quest"
            modalTitle="Plan a side quest"
            emptyDescription="Photography, a new cafe, a sketch, a place you've never been, something oddly interesting…"
            filters={[{ key: 'category', label: 'Category', options: ['Creative hobby', 'Photography', 'New experience', 'Outside academics', 'New place', 'Personal project'] }, { key: 'status', label: 'Status', options: ['Wishlist', 'Doing', 'Enjoyed'] }]}
            fields={[
              { key: 'title', label: 'Side quest', required: true, full: true },
              { key: 'category', label: 'Category', type: 'select', options: ['Creative hobby', 'Photography', 'New experience', 'Outside academics', 'New place', 'Personal project'] },
              { key: 'status', label: 'Status', type: 'select', options: ['Wishlist', 'Doing', 'Enjoyed'], default: 'Wishlist' },
              { key: 'date', label: 'Date / when', type: 'date' },
              { key: 'description', label: 'What makes it fun?', type: 'textarea', rows: 3, full: true },
              { key: 'memory', label: 'Memory or note afterwards', type: 'textarea', rows: 2, full: true },
            ]}
            renderExtra={(item) => <div className="flex items-center justify-between gap-2">{item.memory && <span className="text-[11px] italic text-muted">{item.memory}</span>}<Badge tone="gold"><Sparkles size={11} /> {item.status}</Badge></div>}
          />
        </div>
      )}

      <Modal open={Boolean(modal)} onClose={close} title={modal === 'new' ? 'Add habit' : 'Edit habit'}>
        <form onSubmit={save} className="space-y-4">
          <Field label="Habit name" value={form.name} onChange={(v) => setForm((s) => ({ ...s, name: v }))} required />
          <Field label="Category" value={form.category} onChange={(v) => setForm((s) => ({ ...s, category: v }))} placeholder="e.g. Academics, Wellbeing" />
          <Field label="Gentle note" value={form.note} onChange={(v) => setForm((s) => ({ ...s, note: v }))} placeholder="What does this look like on a normal day?" />
          <FormActions onCancel={close} submitLabel={modal === 'new' ? 'Add habit' : 'Save changes'} />
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => deleteItem('habits', deleting.id)} title="Delete habit?" message={`Remove "${deleting?.name}"? Past check-ins stay in your history.`} />
    </div>
  )
}
