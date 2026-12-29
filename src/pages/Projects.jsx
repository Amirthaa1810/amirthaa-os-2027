import { useState } from 'react'
import { Award, ImagePlus, Pencil, Plus, Trash2, Trophy } from 'lucide-react'
import { useDashboard } from '../store/context'
import { CollectionEditor, Checklist } from '../components/CollectionEditor'
import { Badge, Card, ConfirmDialog, ExternalLink as SafeLink, Field, FormActions, Modal, PageHeader, ProgressBar, Tabs } from '../components/ui'
import { projectProgress } from '../utils/metrics'
import { relativeDue } from '../utils/date'

const BLANK_PROJECT = {
  title: '', description: '', problemStatement: '', stack: '', githubUrl: '', demoUrl: '',
  stage: 'Concept', tasks: [], dueDate: '', progress: '', docsUrl: '', imageData: '', achievements: '',
}
const STAGES = ['Concept', 'Planning', 'In progress', 'Prototype', 'Testing', 'Completed', 'On hold']

export default function Projects() {
  const { data, addItem, updateItem, deleteItem, notify } = useDashboard()
  const [tab, setTab] = useState('projects')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [deleting, setDeleting] = useState(null)
  const [expanded, setExpanded] = useState(null)

  const projects = data.projects || []
  const openAdd = () => { setModal('new'); setForm({ ...BLANK_PROJECT }) }
  const openEdit = (p) => { setModal(p.id); setForm({ ...BLANK_PROJECT, ...p }) }
  const close = () => { setModal(null); setForm({}) }
  const save = (e) => {
    e.preventDefault()
    if (modal === 'new') { addItem('projects', form); notify('Project added.') }
    else { updateItem('projects', modal, form); notify('Project updated.') }
    close()
  }

  const uploadImage = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1.5 * 1024 * 1024) { notify('Choose an image under 1.5 MB.', 'error'); return }
    const reader = new FileReader()
    reader.onload = () => setForm((s) => ({ ...s, imageData: String(reader.result) }))
    reader.readAsDataURL(file)
  }

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow="Project & hackathon hub"
        title="Build"
        description="Your projects, technical outcomes, competitions and the work behind them."
        actions={tab === 'projects' ? <button type="button" className="btn btn-primary" onClick={openAdd}><Plus size={15} /> New project</button> : undefined}
      />

      <Tabs className="mb-6" active={tab} onChange={setTab} tabs={[
        { id: 'projects', label: 'Projects', count: projects.length },
        { id: 'hackathons', label: 'Hackathons', count: data.hackathons.length },
        { id: 'achievements', label: 'Achievements & Certifications', count: data.achievements.length },
      ]} />

      {tab === 'projects' && (
        projects.length === 0 ? (
          <Card className="p-10 text-center"><p className="text-muted text-sm mb-4">No projects yet — start with an idea worth building.</p><button type="button" className="btn btn-primary" onClick={openAdd}><Plus size={14} /> New project</button></Card>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {projects.map((p) => {
              const auto = projectProgress(p)
              const value = p.progress !== '' && p.progress !== undefined && p.progress !== null && Number(p.progress) > 0 ? Math.min(100, Number(p.progress)) : auto.pct
              const isOpen = expanded === p.id
              return (
                <Card key={p.id} className="p-5 sm:p-6 flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-3.5 min-w-0">
                      {p.imageData ? <img src={p.imageData} alt="" className="w-16 h-16 rounded-xl object-cover border border-line shrink-0" /> : <div className="w-16 h-16 rounded-xl bg-elevated border border-line flex items-center justify-center text-sage shrink-0"><Trophy size={22} strokeWidth={1.5} /></div>}
                      <div className="min-w-0">
                        <h3 className="font-display text-2xl font-semibold leading-tight">{p.title}</h3>
                        <div className="flex flex-wrap gap-1.5 mt-2"><Badge tone="sage">{p.stage || 'Concept'}</Badge>{p.dueDate && <Badge>{p.dueDate} · {relativeDue(p.dueDate)}</Badge>}</div>
                      </div>
                    </div>
                    <div className="flex gap-0.5 shrink-0">
                      <button type="button" className="btn btn-ghost px-2 py-1.5" onClick={() => openEdit(p)} aria-label="Edit project"><Pencil size={14} /></button>
                      <button type="button" className="btn btn-ghost px-2 py-1.5 text-danger" onClick={() => setDeleting(p)} aria-label="Delete project"><Trash2 size={14} /></button>
                    </div>
                  </div>

                  {p.description && <p className="text-sm text-muted leading-relaxed">{p.description}</p>}
                  {p.stack && <div className="flex flex-wrap gap-1.5">{p.stack.split(',').map((s) => <span key={s.trim()} className="pill text-[10px]">{s.trim()}</span>)}</div>}

                  <div>
                    <div className="flex justify-between text-[11px] text-muted mb-1.5"><span>Progress</span><span className="font-mono">{value}% {p.progress === '' || p.progress === undefined ? '· from checklist' : '· manual'}</span></div>
                    <ProgressBar value={value} />
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs">
                    <SafeLink href={p.githubUrl}>GitHub ↗</SafeLink>
                    <SafeLink href={p.demoUrl}>Live demo ↗</SafeLink>
                    <SafeLink href={p.docsUrl}>Documentation ↗</SafeLink>
                  </div>

                  {p.achievements && <div className="card-soft p-3 text-xs flex items-start gap-2"><Award size={15} className="text-gold shrink-0 mt-0.5" /><span>{p.achievements}</span></div>}

                  <div className="pt-2 border-t border-line">
                    <button type="button" className="btn btn-ghost text-xs px-0 text-sage" onClick={() => setExpanded(isOpen ? null : p.id)}>
                      {isOpen ? 'Hide details' : 'Tasks, problem statement & notes'} {isOpen ? '↑' : '↓'}
                    </button>
                    {isOpen && (
                      <div className="mt-4 space-y-4">
                        {p.problemStatement && <div><div className="text-[10px] uppercase tracking-[0.16em] text-faint font-semibold mb-1">Problem statement</div><p className="text-xs text-muted leading-relaxed">{p.problemStatement}</p></div>}
                        <div><div className="text-[10px] uppercase tracking-[0.16em] text-faint font-semibold mb-2">Task checklist ({auto.done}/{auto.total})</div>
                          <Checklist items={p.tasks || []} onChange={(tasks) => updateItem('projects', p.id, { tasks })} />
                        </div>
                        {p.imageData && <img src={p.imageData} alt={`${p.title} screenshot`} className="w-full rounded-xl border border-line max-h-72 object-cover" />}
                      </div>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>
        )
      )}

      {tab === 'hackathons' && (
        <CollectionEditor
          section="hackathons"
          titleField="name"
          subtitleField="problemStatement"
          badgeField="submissionStatus"
          dateField="regDeadline"
          linkField="certificateUrl"
          addLabel="Add hackathon"
          modalTitle="Track a hackathon"
          emptyDescription="Log hackathons, registration deadlines, teams, submissions and results."
          filters={[{ key: 'submissionStatus', label: 'Submission', options: ['Registered', 'In progress', 'Submitted', 'Not selected', 'Won', 'Finalist'] }]}
          renderExtra={(h) => h.result && <div className="text-xs text-muted">Result: {h.result}</div>}
          fields={[
            { key: 'name', label: 'Event name', required: true, full: true },
            { key: 'regDeadline', label: 'Registration deadline', type: 'date' },
            { key: 'team', label: 'Team members', type: 'textarea', rows: 2 },
            { key: 'problemStatement', label: 'Problem statement', type: 'textarea', rows: 2, full: true },
            { key: 'submissionStatus', label: 'Submission status', type: 'select', options: ['Registered', 'In progress', 'Submitted', 'Not selected', 'Won', 'Finalist'], default: 'Registered' },
            { key: 'result', label: 'Result', placeholder: 'Enter only confirmed results' },
            { key: 'certificateUrl', label: 'Certificate / submission URL', type: 'url' },
          ]}
        />
      )}

      {tab === 'achievements' && (
        <CollectionEditor
          section="achievements"
          titleField="title"
          subtitleField="detail"
          badgeField="category"
          dateField="date"
          linkField="link"
          addLabel="Add achievement"
          modalTitle="Record an achievement"
          emptyDescription="Your achievements and certifications live here."
          filters={[{ key: 'category', label: 'Category', options: ['Competition', 'Certification', 'Project', 'Publication', 'Other'] }]}
          fields={[
            { key: 'title', label: 'Title', required: true, full: true },
            { key: 'detail', label: 'Details', type: 'textarea', rows: 2, full: true },
            { key: 'category', label: 'Category', type: 'select', options: ['Competition', 'Certification', 'Project', 'Publication', 'Other'] },
            { key: 'date', label: 'Date', type: 'date' },
            { key: 'link', label: 'Proof / official link', type: 'url' },
          ]}
        />
      )}

      <Modal open={Boolean(modal)} onClose={close} title={modal === 'new' ? 'New project' : 'Edit project'} wide>
        <form onSubmit={save} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2"><Field label="Project title" value={form.title} onChange={(v) => setForm((s) => ({ ...s, title: v }))} required /></div>
            <div className="sm:col-span-2"><Field label="Description" type="textarea" rows={2} value={form.description} onChange={(v) => setForm((s) => ({ ...s, description: v }))} /></div>
            <div className="sm:col-span-2"><Field label="Problem statement" type="textarea" rows={2} value={form.problemStatement} onChange={(v) => setForm((s) => ({ ...s, problemStatement: v }))} /></div>
            <div className="sm:col-span-2"><Field label="Technology stack" value={form.stack} onChange={(v) => setForm((s) => ({ ...s, stack: v }))} placeholder="Comma separated, e.g. React, Python, PostgreSQL" /></div>
            <Field label="Stage" type="select" options={STAGES} value={form.stage} onChange={(v) => setForm((s) => ({ ...s, stage: v }))} />
            <Field label="Deadline" type="date" value={form.dueDate} onChange={(v) => setForm((s) => ({ ...s, dueDate: v }))} />
            <Field label="GitHub URL" type="url" value={form.githubUrl} onChange={(v) => setForm((s) => ({ ...s, githubUrl: v }))} />
            <Field label="Live demo URL" type="url" value={form.demoUrl} onChange={(v) => setForm((s) => ({ ...s, demoUrl: v }))} />
            <Field label="Documentation URL" type="url" value={form.docsUrl} onChange={(v) => setForm((s) => ({ ...s, docsUrl: v }))} />
            <Field label="Progress override (%)" type="number" min="0" max="100" value={form.progress} onChange={(v) => setForm((s) => ({ ...s, progress: v }))} hint="Leave blank to calculate from your checklist" />
            <div className="sm:col-span-2"><Field label="Achievements & outcomes" type="textarea" rows={2} value={form.achievements} onChange={(v) => setForm((s) => ({ ...s, achievements: v }))} /></div>
            <div className="sm:col-span-2">
              <span className="block text-[11px] uppercase tracking-[0.13em] text-muted font-semibold mb-1.5">Screenshot / image</span>
              <div className="flex items-center gap-3">
                <label className="btn cursor-pointer"><ImagePlus size={15} /> Upload image<input type="file" accept="image/*" className="hidden" onChange={uploadImage} /></label>
                {form.imageData && <button type="button" className="btn btn-danger" onClick={() => setForm((s) => ({ ...s, imageData: '' }))}>Remove image</button>}
              </div>
              {form.imageData && <img src={form.imageData} alt="Preview" className="mt-3 w-full max-h-48 object-cover rounded-xl border border-line" />}
            </div>
            <div className="sm:col-span-2">
              <span className="block text-[11px] uppercase tracking-[0.13em] text-muted font-semibold mb-2">Task checklist</span>
              <Checklist items={form.tasks || []} onChange={(tasks) => setForm((s) => ({ ...s, tasks }))} />
            </div>
          </div>
          <FormActions onCancel={close} submitLabel={modal === 'new' ? 'Add project' : 'Save changes'} />
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => deleteItem('projects', deleting.id)} title="Delete project?" message={`Remove "${deleting?.title}"? This cannot be undone.`} />
    </div>
  )
}
