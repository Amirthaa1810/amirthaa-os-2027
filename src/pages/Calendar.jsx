import { useMemo, useState } from 'react'
import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock, Plus, Trash2 } from 'lucide-react'
import { useDashboard } from '../store/context'
import { CollectionEditor } from '../components/CollectionEditor'
import { CATEGORIES, HABIT_DAYS, PRIORITIES } from '../data/initialData'
import { MONTHS, formatLongDate, monthGrid, relativeDue, toISO, weekDates, weekdayIndex } from '../utils/date'
import { upcomingDeadlines } from '../utils/metrics'
import { Badge, Card, Field, FormActions, Modal, PageHeader, SearchInput, SectionTitle, Tabs } from '../components/ui'

const BLANK = { title: '', notes: '', category: 'Academics', priority: 'Medium', dueDate: toISO(new Date()), dueTime: '', completed: false }

export default function Calendar() {
  const { data, addItem, updateItem, deleteItem, notify } = useDashboard()
  const [view, setView] = useState('month')
  const [anchor, setAnchor] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState(() => toISO(new Date()))
  const [query, setQuery] = useState('')
  const [catFilter, setCatFilter] = useState('All')
  const [prioFilter, setPrioFilter] = useState('All')
  const [showCompleted, setShowCompleted] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})

  const tasks = useMemo(() => data.tasks || [], [data.tasks])
  const filtered = useMemo(() => tasks.filter((t) => {
    if (!showCompleted && t.completed) return false
    if (catFilter !== 'All' && t.category !== catFilter) return false
    if (prioFilter !== 'All' && t.priority !== prioFilter) return false
    if (query.trim() && !(t.title + ' ' + (t.notes || '')).toLowerCase().includes(query.trim().toLowerCase())) return false
    return true
  }), [tasks, showCompleted, catFilter, prioFilter, query])

  const byDate = useMemo(() => {
    const map = {}
    filtered.forEach((t) => { if (t.dueDate) (map[t.dueDate] ||= []).push(t) })
    return map
  }, [filtered])

  const openAdd = (date = selectedDate) => { setModal('new'); setForm({ ...BLANK, dueDate: date }) }
  const openEdit = (task) => { setModal(task.id); setForm({ ...task }) }
  const close = () => { setModal(null); setForm({}) }
  const save = (e) => {
    e.preventDefault()
    const payload = { ...form, title: String(form.title || '').trim() }
    if (!payload.title) return
    if (modal === 'new') { addItem('tasks', payload); notify('Task added.') }
    else { updateItem('tasks', modal, payload); notify('Task updated.') }
    close()
  }
  const toggle = (t) => updateItem('tasks', t.id, { completed: !t.completed, completedAt: !t.completed ? toISO(new Date()) : '' })

  const step = (dir) => {
    const d = new Date(anchor)
    if (view === 'month') d.setMonth(d.getMonth() + dir)
    else if (view === 'week') d.setDate(d.getDate() + dir * 7)
    else d.setDate(d.getDate() + dir)
    setAnchor(d)
    if (view === 'day') setSelectedDate(toISO(d))
  }

  const year = anchor.getFullYear()
  const month = anchor.getMonth()
  const grid = monthGrid(year, month)
  const week = weekDates(anchor)
  const deadlines = upcomingDeadlines(data, 30)

  const taskRow = (t) => (
    <div key={t.id} className="card-soft p-3 flex items-start gap-3">
      <button type="button" onClick={() => toggle(t)} className={`w-4 h-4 rounded-md border mt-0.5 flex items-center justify-center shrink-0 ${t.completed ? 'bg-sage border-sage text-sage-ink' : 'border-line'}`} aria-label={`Complete ${t.title}`}>
        {t.completed && <Check size={11} />}
      </button>
      <div className="flex-1 min-w-0">
        <div className={`text-sm font-medium leading-snug ${t.completed ? 'line-through text-faint' : ''}`}>{t.title}</div>
        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
          <Badge tone={t.priority === 'High' ? 'gold' : 'neutral'}>{t.priority}</Badge>
          <Badge>{t.category}</Badge>
          {t.dueDate && <span className="text-[11px] text-faint">{t.dueDate} · {relativeDue(t.dueDate)}</span>}
        </div>
        {t.notes && <p className="text-xs text-muted mt-1.5 whitespace-pre-wrap">{t.notes}</p>}
      </div>
      <div className="flex gap-0.5 shrink-0">
        <button type="button" className="btn btn-ghost px-2 py-1 text-xs" onClick={() => openEdit(t)}>Edit</button>
        <button type="button" className="btn btn-ghost px-2 py-1 text-xs text-danger" onClick={() => deleteItem('tasks', t.id)} aria-label="Delete task"><Trash2 size={13} /></button>
      </div>
    </div>
  )

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow="Calendar & task management"
        title="Days & deadlines"
        description="Every task you add here powers your Home view, analytics and upcoming deadlines."
        actions={<button type="button" className="btn btn-primary" onClick={() => openAdd(selectedDate)}><Plus size={15} /> Add task</button>}
      />

      <div className="flex flex-wrap items-center gap-2.5 mb-5">
        <Tabs active={view} onChange={setView} tabs={[{ id: 'day', label: 'Daily' }, { id: 'week', label: 'Weekly' }, { id: 'month', label: 'Monthly' }]} />
        <div className="flex items-center gap-1 ml-auto">
          <button type="button" className="btn px-2.5 py-2" onClick={() => step(-1)} aria-label="Previous"><ChevronLeft size={16} /></button>
          <button type="button" className="btn" onClick={() => { const t = new Date(); setAnchor(t); setSelectedDate(toISO(t)) }}>Today</button>
          <button type="button" className="btn px-2.5 py-2" onClick={() => step(1)} aria-label="Next"><ChevronRight size={16} /></button>
        </div>
        <div className="font-display text-2xl font-semibold ml-2">
          {view === 'month' ? `${MONTHS[month]} ${year}` : view === 'week' ? `${week[0].slice(5)} – ${week[6].slice(5)} ${year}` : formatLongDate(selectedDate)}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-5">
          <Card className="p-5 sm:p-6">
            {view === 'month' && (
              <>
                <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
                  {HABIT_DAYS.map((d) => <div key={d} className="text-[10px] uppercase tracking-[0.16em] text-faint font-semibold py-1">{d}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {grid.map((iso) => {
                    const inMonth = Number(iso.slice(5, 7)) === month + 1
                    const list = byDate[iso] || []
                    const isSel = iso === selectedDate
                    const isToday = iso === toISO(new Date())
                    return (
                      <button key={iso} type="button" onClick={() => { setSelectedDate(iso); setAnchor(new Date(iso + 'T00:00:00')); setView('day') }} className={`min-h-[86px] rounded-xl border p-2 text-left flex flex-col transition-all hover:border-sage/60 ${isSel ? 'border-sage bg-sage/10' : 'border-line'} ${inMonth ? '' : 'opacity-40'}`}>
                        <div className="flex items-center justify-between">
                          <span className={`font-mono text-xs ${isToday ? 'text-sage font-bold' : 'text-muted'}`}>{Number(iso.slice(8))}</span>
                          {list.length > 0 && <span className="text-[9px] text-faint">{list.length}</span>}
                        </div>
                        <div className="mt-1.5 space-y-0.5 overflow-hidden">
                          {list.slice(0, 2).map((t) => (
                            <div key={t.id} className={`text-[10px] truncate rounded px-1 py-0.5 ${t.completed ? 'line-through text-faint' : t.priority === 'High' ? 'bg-gold/15 text-gold' : 'bg-elevated text-muted'}`}>{t.title}</div>
                          ))}
                          {list.length > 2 && <div className="text-[9px] text-faint">+{list.length - 2} more</div>}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </>
            )}

            {view === 'week' && (
              <div className="grid gap-2 sm:grid-cols-7">
                {week.map((iso) => {
                  const list = byDate[iso] || []
                  return (
                    <div key={iso} className="card-soft p-2.5 min-h-[260px] flex flex-col">
                      <button type="button" onClick={() => { setSelectedDate(iso); setView('day') }} className="text-left mb-2">
                        <div className="text-[10px] uppercase tracking-wider text-faint">{new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short' })}</div>
                        <div className={`font-display text-2xl font-semibold ${iso === toISO(new Date()) ? 'text-sage' : ''}`}>{Number(iso.slice(8))}</div>
                      </button>
                      <div className="space-y-1.5 flex-1">
                        {list.map((t) => (
                          <button key={t.id} type="button" onClick={() => openEdit(t)} className={`w-full text-left text-[11px] leading-snug rounded-lg px-2 py-1.5 border ${t.completed ? 'line-through text-faint border-line' : t.priority === 'High' ? 'border-gold/40 text-gold bg-gold/10' : 'border-line bg-elevated'}`}>{t.title}</button>
                        ))}
                      </div>
                      <button type="button" className="btn btn-ghost text-[11px] px-1 py-1.5 justify-start text-faint mt-2" onClick={() => openAdd(iso)}><Plus size={11} /> Add</button>
                    </div>
                  )
                })}
              </div>
            )}

            {view === 'day' && (
              <>
                <SectionTitle title={formatLongDate(selectedDate)} subtitle={`${(byDate[selectedDate] || []).filter((t) => t.completed).length} of ${(byDate[selectedDate] || []).length} tasks done`} action={<button type="button" className="btn btn-primary text-xs" onClick={() => openAdd(selectedDate)}><Plus size={13} /> Add to this day</button>} />
                {(byDate[selectedDate] || []).length === 0 ? (
                  <p className="text-sm text-muted py-6 text-center">Nothing scheduled for this day.</p>
                ) : <div className="space-y-2">{(byDate[selectedDate] || []).map(taskRow)}</div>}
                <div className="mt-5 pt-4 border-t border-line">
                  <div className="text-[11px] uppercase tracking-[0.15em] text-faint font-semibold mb-2">Recurring college / routine blocks</div>
                  <div className="space-y-1.5">
                    {(data.schedule || []).filter((s) => s.day === HABIT_DAYS[weekdayIndex(selectedDate)]).map((s) => (
                      <div key={s.id} className="card-soft p-2.5 text-xs flex items-center justify-between"><span>{s.time} · {s.title}</span><Badge>{s.location || 'Routine'}</Badge></div>
                    ))}
                    {(data.schedule || []).filter((s) => s.day === HABIT_DAYS[weekdayIndex(selectedDate)]).length === 0 && <p className="text-xs text-faint">No recurring block for this weekday.</p>}
                  </div>
                </div>
              </>
            )}
          </Card>

          <Card className="p-5 sm:p-6">
            <SectionTitle title="All tasks" subtitle={`${filtered.length} shown · filter by category, priority or search`} />
            <div className="flex flex-wrap gap-2 mb-4">
              <SearchInput value={query} onChange={setQuery} placeholder="Search tasks…" className="flex-1 min-w-[160px]" />
              <select className="field w-auto" value={catFilter} onChange={(e) => setCatFilter(e.target.value)} aria-label="Filter category"><option value="All">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
              <select className="field w-auto" value={prioFilter} onChange={(e) => setPrioFilter(e.target.value)} aria-label="Filter priority"><option value="All">All priorities</option>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select>
              <label className="flex items-center gap-2 text-xs text-muted px-2 cursor-pointer"><input type="checkbox" checked={showCompleted} onChange={(e) => setShowCompleted(e.target.checked)} /> Show completed</label>
            </div>
            {filtered.length === 0 ? (
              <p className="text-sm text-muted text-center py-8">No tasks match your filters. Add one above.</p>
            ) : <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">{filtered.sort((a, b) => String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999'))).map(taskRow)}</div>}
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <Card className="p-5 sm:p-6">
            <SectionTitle title="Upcoming deadlines" subtitle="Next 30 days" action={<CalendarDays size={17} className="text-sage" />} />
            {deadlines.length === 0 ? <p className="text-xs text-muted">No upcoming deadlines recorded.</p> : (
              <div className="space-y-2">
                {deadlines.map((d, i) => (
                  <div key={i} className="card-soft p-3 flex items-start gap-3">
                    <div className="text-center w-9 shrink-0"><div className="font-display text-xl font-semibold leading-none">{d.date.slice(8)}</div><div className="text-[9px] uppercase text-faint">{new Date(d.date + 'T00:00:00').toLocaleString('en-GB', { month: 'short' })}</div></div>
                    <div className="min-w-0"><div className="text-xs font-medium leading-snug">{d.title}</div><div className="text-[10px] text-muted mt-0.5">{d.type} · {relativeDue(d.date)}</div></div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5 sm:p-6">
            <SectionTitle title="Weekly schedule" subtitle="Recurring time blocks" action={<Clock size={17} className="text-sage" />} />
            <CollectionEditor
              section="schedule"
              titleField="title"
              subtitleField="time"
              badgeField="day"
              addLabel="Add block"
              cardLayout={false}
              emptyDescription="Add your recurring classes, labs or protected study blocks."
              fields={[
                { key: 'title', label: 'Block title', required: true, full: true },
                { key: 'day', label: 'Day', type: 'select', options: HABIT_DAYS },
                { key: 'time', label: 'Time', placeholder: '09:00 – 16:00' },
                { key: 'location', label: 'Location' },
                { key: 'type', label: 'Type', type: 'select', options: ['Classes', 'Lab', 'Study', 'Personal', 'Other'] },
              ]}
            />
          </Card>
        </div>
      </div>

      <Modal open={Boolean(modal)} onClose={close} title={modal === 'new' ? 'Add task' : 'Edit task'}>
        <form onSubmit={save} className="space-y-4">
          <Field label="Task" value={form.title} onChange={(v) => setForm((s) => ({ ...s, title: v }))} required autoFocus />
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Due date" type="date" value={form.dueDate} onChange={(v) => setForm((s) => ({ ...s, dueDate: v }))} />
            <Field label="Due time" type="time" value={form.dueTime} onChange={(v) => setForm((s) => ({ ...s, dueTime: v }))} />
            <Field label="Category" type="select" options={CATEGORIES} value={form.category} onChange={(v) => setForm((s) => ({ ...s, category: v }))} />
            <Field label="Priority" type="select" options={PRIORITIES} value={form.priority} onChange={(v) => setForm((s) => ({ ...s, priority: v }))} />
          </div>
          <Field label="Notes" type="textarea" rows={3} value={form.notes} onChange={(v) => setForm((s) => ({ ...s, notes: v }))} />
          <div className="flex items-center gap-2"><input type="checkbox" id="task-done" checked={Boolean(form.completed)} onChange={(e) => setForm((s) => ({ ...s, completed: e.target.checked }))} /><label htmlFor="task-done" className="text-sm text-muted">Mark as completed</label></div>
          <FormActions onCancel={close} submitLabel={modal === 'new' ? 'Add task' : 'Save changes'} deleteAction={modal !== 'new' ? () => { deleteItem('tasks', modal); close() } : undefined} />
        </form>
      </Modal>
    </div>
  )
}
