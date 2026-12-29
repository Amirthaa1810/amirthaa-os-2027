import { useState } from 'react'
import { Code2, Pencil, Plus, Trash2 } from 'lucide-react'
import { useDashboard } from '../store/context'
import { LEVEL_LABELS, SKILL_CATEGORIES } from '../data/initialData'
import { pct, skillsAverage } from '../utils/metrics'
import { Badge, Card, ConfirmDialog, Field, FormActions, Modal, PageHeader, ProgressBar, SearchInput, SectionTitle, Tabs } from '../components/ui'

const FIELDS = [
  { key: 'name', label: 'Skill', required: true, full: true },
  { key: 'category', label: 'Category', type: 'select', options: SKILL_CATEGORIES },
  { key: 'status', label: 'Completion status', type: 'select', options: ['Not started', 'Learning', 'Exploring', 'Practising', 'Confident', 'Completed'] },
  { key: 'startDate', label: 'Start date', type: 'date' },
  { key: 'resources', label: 'Learning resources', type: 'textarea', rows: 2, full: true, placeholder: 'Courses, books, docs…' },
  { key: 'practiceTasks', label: 'Practice tasks', type: 'textarea', rows: 2, full: true, placeholder: 'Drills, CTFs, exercises…' },
  { key: 'projects', label: 'Projects using this skill', type: 'textarea', rows: 2, full: true },
  { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true },
]

export default function Skills() {
  const { data, addItem, updateItem, deleteItem, notify } = useDashboard()
  const [tab, setTab] = useState('All')
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [deleting, setDeleting] = useState(null)

  const skills = data.skills || []
  const average = skillsAverage(data)
  const categories = ['All', ...SKILL_CATEGORIES]
  const visible = skills.filter((s) => (tab === 'All' || s.category === tab) && (!query.trim() || JSON.stringify(s).toLowerCase().includes(query.trim().toLowerCase())))
  const openAdd = () => { setModal('new'); setForm({ category: tab === 'All' ? SKILL_CATEGORIES[0] : tab, currentLevel: 0, targetLevel: 4, status: 'Learning' }) }
  const openEdit = (s) => { setModal(s.id); setForm({ ...s }) }
  const close = () => { setModal(null); setForm({}) }
  const save = (e) => {
    e.preventDefault()
    if (modal === 'new') { addItem('skills', form); notify('Skill added.') }
    else { updateItem('skills', modal, form); notify('Skill updated.') }
    close()
  }

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow="Technical skills tracker"
        title="Skills"
        description="A visual map of your foundations, cybersecurity focus, AI/ML exploration and software craft. Update levels manually — only you know where you stand."
        actions={<button type="button" className="btn btn-primary" onClick={openAdd}><Plus size={15} /> Add skill</button>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-7">
        <Card className="p-5"><div className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Skills tracked</div><div className="font-display text-4xl font-semibold mt-2">{skills.length}</div><div className="text-xs text-muted mt-1">Across {SKILL_CATEGORIES.length} categories</div></Card>
        <Card className="p-5"><div className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Average current level</div><div className="font-display text-4xl font-semibold mt-2">{average.current}<span className="text-xl text-faint">/5</span></div><div className="text-xs text-muted mt-1">{LEVEL_LABELS[Math.round(average.current)]}</div></Card>
        <Card className="p-5"><div className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Average target level</div><div className="font-display text-4xl font-semibold mt-2 text-sage">{average.target}<span className="text-xl text-faint">/5</span></div><div className="text-xs text-muted mt-1">Self-set direction</div></Card>
        <Card className="p-5"><div className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Overall progress</div><div className="font-display text-4xl font-semibold mt-2">{average.pct}%</div><div className="mt-3"><ProgressBar value={average.pct} /></div></Card>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
        {SKILL_CATEGORIES.map((cat) => {
          const list = skills.filter((s) => s.category === cat)
          const cur = list.length ? list.reduce((a, s) => a + (Number(s.currentLevel) || 0), 0) / list.length : 0
          const tgt = list.length ? list.reduce((a, s) => a + (Number(s.targetLevel) || 0), 0) / list.length : 0
          return (
            <Card key={cat} className="p-5">
              <div className="flex items-center justify-between"><span className="text-sm font-semibold">{cat}</span><Code2 size={16} className="text-sage" /></div>
              <div className="text-xs text-muted mt-1">{list.length} skills</div>
              <div className="mt-4 space-y-2">
                <div><div className="flex justify-between text-[11px] text-faint mb-1"><span>Current</span><span className="font-mono">{cur.toFixed(1)}/5</span></div><ProgressBar value={(cur / 5) * 100} /></div>
                <div><div className="flex justify-between text-[11px] text-faint mb-1"><span>Target</span><span className="font-mono">{tgt.toFixed(1)}/5</span></div><ProgressBar value={(tgt / 5) * 100} tone="gold" /></div>
              </div>
            </Card>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <Tabs active={tab} onChange={setTab} tabs={categories.map((c) => ({ id: c, label: c, count: c === 'All' ? skills.length : skills.filter((s) => s.category === c).length }))} />
        <SearchInput value={query} onChange={setQuery} placeholder="Filter skills…" className="w-full sm:w-56" />
      </div>

      {visible.length === 0 ? (
        <SectionTitle title="No skills match" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((s) => {
            const cur = Number(s.currentLevel) || 0
            const tgt = Number(s.targetLevel) || 0
            return (
              <Card key={s.id} className="p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-base leading-snug">{s.name}</div>
                    <div className="flex flex-wrap gap-1.5 mt-1.5"><Badge tone="sage">{s.category}</Badge><Badge>{s.status || 'Not started'}</Badge></div>
                  </div>
                  <div className="flex gap-0.5 shrink-0">
                    <button type="button" className="btn btn-ghost px-2 py-1.5" onClick={() => openEdit(s)} aria-label={`Edit ${s.name}`}><Pencil size={14} /></button>
                    <button type="button" className="btn btn-ghost px-2 py-1.5 text-danger" onClick={() => setDeleting(s)} aria-label={`Delete ${s.name}`}><Trash2 size={14} /></button>
                  </div>
                </div>

                <div className="card-soft p-3.5">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-muted">Current: <span className="text-ink font-medium">{LEVEL_LABELS[cur] || cur}</span></span>
                    <span className="text-faint">Target: {LEVEL_LABELS[tgt] || tgt}</span>
                  </div>
                  <ProgressBar value={(cur / 5) * 100} />
                  <div className="flex items-center gap-1.5 mt-3">
                    {[0, 1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" title={`Set level ${n} — ${LEVEL_LABELS[n]}`} onClick={() => updateItem('skills', s.id, { currentLevel: n })} className={`flex-1 h-6 rounded-md text-[11px] font-mono transition-colors ${cur === n ? 'bg-sage text-sage-ink font-semibold' : 'bg-elevated text-faint hover:text-ink'}`}>{n}</button>
                    ))}
                  </div>
                </div>

                {s.resources && <div className="text-xs text-muted"><span className="text-[10px] uppercase tracking-wider text-faint font-semibold block mb-0.5">Resources</span>{s.resources}</div>}
                {s.practiceTasks && <div className="text-xs text-muted"><span className="text-[10px] uppercase tracking-wider text-faint font-semibold block mb-0.5">Practice tasks</span>{s.practiceTasks}</div>}
                {s.projects && <div className="text-xs text-muted"><span className="text-[10px] uppercase tracking-wider text-faint font-semibold block mb-0.5">Projects</span>{s.projects}</div>}
                <div className="mt-auto pt-2 border-t border-line flex items-center justify-between text-[11px] text-faint">
                  <span>{s.startDate ? `Started ${s.startDate}` : 'No start date'}</span>
                  <span>{pct(cur, tgt || 5)}% of target</span>
                </div>
                {s.notes && <div className="text-[11px] italic text-muted">{s.notes}</div>}
              </Card>
            )
          })}
        </div>
      )}

      <Modal open={Boolean(modal)} onClose={close} title={modal === 'new' ? 'Add skill' : 'Edit skill'}>
        <form onSubmit={save} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            {FIELDS.map((f) => (
              <div key={f.key} className={f.full ? 'sm:col-span-2' : ''}>
                <Field {...f} value={form[f.key]} onChange={(v) => setForm((s) => ({ ...s, [f.key]: v }))} />
              </div>
            ))}
            <Field label="Current level (0–5)" type="number" min="0" max="5" value={form.currentLevel} onChange={(v) => setForm((s) => ({ ...s, currentLevel: v }))} />
            <Field label="Target level (0–5)" type="number" min="0" max="5" value={form.targetLevel} onChange={(v) => setForm((s) => ({ ...s, targetLevel: v }))} />
          </div>
          <FormActions onCancel={close} submitLabel={modal === 'new' ? 'Add skill' : 'Save changes'} />
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => deleteItem('skills', deleting.id)} title="Delete skill?" message={`Remove "${deleting?.name}" from your tracker?`} />
    </div>
  )
}
