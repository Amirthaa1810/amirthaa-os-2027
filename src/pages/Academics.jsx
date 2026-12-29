import { useState } from 'react'
import { BookOpen, Calculator, CalendarCheck, Check, Pencil, Plus, Trash2 } from 'lucide-react'
import { useDashboard } from '../store/context'
import { CollectionEditor, Checklist } from '../components/CollectionEditor'
import { Badge, Card, ConfirmDialog, EmptyState, Field, FormActions, Modal, PageHeader, ProgressBar, SectionTitle, Stat, Tabs } from '../components/ui'
import { pct, studyHours } from '../utils/metrics'
import { lastNDays } from '../utils/date'

const SUBJECT_FIELDS = [
  { key: 'name', label: 'Subject name', required: true, full: true },
  { key: 'code', label: 'Code', placeholder: 'e.g. DSA' },
  { key: 'credits', label: 'Credits', type: 'number', min: 0, max: 20 },
  { key: 'targetGrade', label: 'Target grade', placeholder: 'e.g. O / 9.5' },
  { key: 'internalMarks', label: 'Internal marks', type: 'number', min: 0, hint: 'Enter only marks you have actually received' },
  { key: 'theoryMarks', label: 'Theory marks', type: 'number', min: 0 },
  { key: 'practicalMarks', label: 'Practical marks', type: 'number', min: 0 },
  { key: 'weakTopics', label: 'Weak topics (quick note)', type: 'textarea', rows: 2, full: true },
  { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true },
]

const gradeOptions = Array.from({ length: 11 }, (_, i) => ({ value: i, label: `${i} ${i === 10 ? '(O)' : i === 9 ? '(A+)' : i === 8 ? '(A)' : ''}`.trim() }))

export default function Academics() {
  const { data, addItem, updateItem, deleteItem, notify } = useDashboard()
  const [tab, setTab] = useState('subjects')
  const [selectedId, setSelectedId] = useState(data.subjects[0]?.id || '')
  const [subjectModal, setSubjectModal] = useState(null)
  const [subjectForm, setSubjectForm] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [calcForm, setCalcForm] = useState({ subject: '', credits: '', gradePoint: '' })

  const selected = data.subjects.find((s) => s.id === selectedId) || data.subjects[0]
  const subjectOptions = data.subjects.map((s) => ({ value: s.id, label: s.code ? `${s.code} — ${s.name}` : s.name }))
  const syllabusFor = (id) => data.syllabus.filter((x) => x.subjectId === id)
  const subjectPct = (id) => {
    const list = syllabusFor(id)
    return list.length ? pct(list.filter((x) => x.status === 'Done').length, list.length) : 0
  }

  const openSubject = (item) => {
    setSubjectModal(item?.id || 'new')
    setSubjectForm(item ? { ...item } : {})
  }
  const saveSubject = (e) => {
    e.preventDefault()
    if (subjectModal === 'new') {
      const created = { ...subjectForm, id: undefined }
      addItem('subjects', created)
      notify('Subject added.')
    } else {
      updateItem('subjects', subjectModal, subjectForm)
      notify('Subject updated.')
    }
    setSubjectModal(null)
    setSubjectForm({})
  }

  const semester = data.semesterCalculator || []
  const totalCredits = semester.reduce((s, r) => s + (Number(r.credits) || 0), 0)
  const weighted = semester.reduce((s, r) => s + (Number(r.credits) || 0) * (Number(r.gradePoint) || 0), 0)
  const semesterGpa = totalCredits > 0 ? (weighted / totalCredits).toFixed(2) : '—'

  const weeklyHours = Math.round(studyHours(data, lastNDays(7)) * 10) / 10
  const syllabus = data.syllabus
  const syllabusPct = pct(syllabus.filter((s) => s.status === 'Done').length, syllabus.length)

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow="Academic command centre"
        title="Academics"
        description="Subjects, syllabus, assessments, study sessions and GPA — built from what you actually record. No marks are invented."
        actions={<button type="button" className="btn btn-primary" onClick={() => openSubject(null)}><Plus size={15} /> Add subject</button>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-7">
        <Stat label="Current CGPA" value={data.profile.currentCgpa} hint="Editable baseline in Settings" icon={BookOpen} />
        <Stat label="Target CGPA" value={data.profile.targetCgpa} hint="Your 2029 ambition" icon={Calculator} />
        <Stat label="Syllabus covered" value={`${syllabusPct}%`} hint={`${syllabus.filter((s) => s.status === 'Done').length} of ${syllabus.length} topics`} icon={Check} />
        <Stat label="Study · last 7 days" value={`${weeklyHours}h`} hint={`${data.studySessions.length} sessions logged`} icon={CalendarCheck} />
      </div>

      <Tabs
        className="mb-6"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'subjects', label: 'Subjects & Syllabus', count: data.subjects.length },
          { id: 'assignments', label: 'Assignments', count: data.assignments.length },
          { id: 'exams', label: 'Exam timetable', count: data.exams.length },
          { id: 'labs', label: 'Labs & Papers' },
          { id: 'study', label: 'Study & Revision' },
          { id: 'marks', label: 'Marks & GPA' },
        ]}
      />

      {tab === 'subjects' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            {data.subjects.length === 0 ? (
              <EmptyState icon={BookOpen} title="No subjects yet" description="Add your current subjects to start tracking." action={<button type="button" className="btn btn-primary" onClick={() => openSubject(null)}><Plus size={14} /> Add subject</button>} />
            ) : data.subjects.map((s) => {
              const prog = subjectPct(s.id)
              const active = selected?.id === s.id
              return (
                <Card key={s.id} className={`p-4 cursor-pointer transition-all ${active ? 'border-sage' : 'hover:border-sage/40'}`} onClick={() => setSelectedId(s.id)}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {s.code && <Badge tone="sage">{s.code}</Badge>}
                        {s.credits !== '' && s.credits !== undefined && <Badge>{s.credits} cr</Badge>}
                      </div>
                      <div className="font-semibold text-sm mt-2 leading-snug">{s.name}</div>
                    </div>
                    <div className="flex gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button type="button" className="btn btn-ghost px-2 py-1.5" onClick={() => openSubject(s)} aria-label="Edit subject"><Pencil size={14} /></button>
                      <button type="button" className="btn btn-ghost px-2 py-1.5 text-danger" onClick={() => setDeleteTarget(s)} aria-label="Delete subject"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] text-muted mb-1"><span>Syllabus</span><span className="font-mono">{prog}%</span></div>
                    <ProgressBar value={prog} />
                  </div>
                  {s.weakTopics && <div className="text-[11px] text-gold mt-2">Weak topics: {s.weakTopics}</div>}
                </Card>
              )
            })}
          </div>

          <Card className="lg:col-span-7 p-5 sm:p-6">
            {selected ? (
              <>
                <SectionTitle title={selected.name} subtitle={`${selected.code || 'Subject'} · ${subjectPct(selected.id)}% syllabus covered`} action={<Badge tone="sage">Active subject</Badge>} />
                <div className="mb-6">
                  <div className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold mb-2.5">Topics & syllabus checklist</div>
                  {syllabusFor(selected.id).length === 0 && <p className="text-xs text-muted mb-3">Add topics as your syllabus is released. Check them off as you finish.</p>}
                  <Checklist
                    items={syllabusFor(selected.id).map((x) => ({ id: x.id, text: x.topic, done: x.status === 'Done' }))}
                    placeholder="Add a topic or unit…"
                    onChange={(next) => {
                      const existing = syllabusFor(selected.id)
                      const byId = Object.fromEntries(existing.map((x) => [x.id, x]))
                      next.forEach((it) => {
                        if (byId[it.id]) updateItem('syllabus', it.id, { status: it.done ? 'Done' : 'Planned' })
                        else addItem('syllabus', { subjectId: selected.id, topic: it.text, unit: '', status: it.done ? 'Done' : 'Planned', revised: false, notes: '' })
                      })
                      existing.forEach((x) => { if (!next.some((it) => it.id === x.id)) deleteItem('syllabus', x.id) })
                    }}
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="card-soft p-4">
                    <div className="text-[11px] uppercase tracking-[0.15em] text-faint font-semibold mb-2">Subject marks (entered by you)</div>
                    <div className="space-y-2">
                      {[['internalMarks', 'Internal'], ['theoryMarks', 'Theory'], ['practicalMarks', 'Practical']].map(([k, label]) => (
                        <div key={k} className="flex items-center justify-between gap-3 text-xs">
                          <span className="text-muted">{label}</span>
                          <input type="number" min="0" className="field w-24 py-1.5 text-right text-xs" value={selected[k] ?? ''} placeholder="—" onChange={(e) => updateItem('subjects', selected.id, { [k]: e.target.value === '' ? '' : Number(e.target.value) })} />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="card-soft p-4">
                    <div className="text-[11px] uppercase tracking-[0.15em] text-faint font-semibold mb-2">Weak topics</div>
                    <Checklist
                      items={data.weakTopics.filter((w) => w.subjectId === selected.id).map((w) => ({ id: w.id, text: w.topic, done: w.status === 'Mastered' }))}
                      placeholder="Add a weak topic to work on…"
                      onChange={(next) => {
                        const existing = data.weakTopics.filter((w) => w.subjectId === selected.id)
                        next.forEach((it) => {
                          const found = existing.find((x) => x.id === it.id)
                          if (found) updateItem('weakTopics', it.id, { status: it.done ? 'Mastered' : 'Working' })
                          else addItem('weakTopics', { subjectId: selected.id, topic: it.text, status: it.done ? 'Mastered' : 'Working', notes: '' })
                        })
                        existing.forEach((x) => { if (!next.some((it) => it.id === x.id)) deleteItem('weakTopics', x.id) })
                      }}
                    />
                  </div>
                </div>
              </>
            ) : <EmptyState icon={BookOpen} title="Select or add a subject" />}
          </Card>
        </div>
      )}

      {tab === 'assignments' && (
        <CollectionEditor
          section="assignments"
          titleField="title"
          subtitleField="notes"
          badgeField="status"
          dateField="dueDate"
          linkField="link"
          addLabel="Add assignment"
          modalTitle="New assignment"
          emptyDescription="Track assignments, submissions and due dates."
          filters={[{ key: 'status', label: 'Status', options: ['Planned', 'In progress', 'Submitted'] }, { key: 'subjectId', label: 'Subject', options: subjectOptions.map((o) => ({ value: o.value, label: o.label })) }]}
          fields={[
            { key: 'title', label: 'Assignment title', required: true, full: true },
            { key: 'subjectId', label: 'Subject', type: 'select', options: [{ value: '', label: 'General' }, ...subjectOptions] },
            { key: 'dueDate', label: 'Due date', type: 'date' },
            { key: 'status', label: 'Status', type: 'select', options: ['Planned', 'In progress', 'Submitted'], default: 'Planned' },
            { key: 'link', label: 'Submission / brief URL', type: 'url' },
            { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true },
          ]}
          renderExtra={(item) => {
            const sub = data.subjects.find((s) => s.id === item.subjectId)
            return sub ? <div className="text-[11px] text-faint">{sub.code || sub.name}</div> : null
          }}
        />
      )}

      {tab === 'exams' && (
        <CollectionEditor
          section="exams"
          titleField="title"
          subtitleField="notes"
          badgeField="type"
          dateField="date"
          addLabel="Add exam"
          modalTitle="New exam entry"
          emptyDescription="Add your exam timetable as dates are announced."
          filters={[{ key: 'type', label: 'Type', options: ['Internal', 'Mid-semester', 'End-semester', 'Practical', 'Quiz'] }]}
          fields={[
            { key: 'title', label: 'Exam title', required: true, full: true },
            { key: 'subjectId', label: 'Subject', type: 'select', options: [{ value: '', label: 'General' }, ...subjectOptions] },
            { key: 'type', label: 'Type', type: 'select', options: ['Internal', 'Mid-semester', 'End-semester', 'Practical', 'Quiz'], default: 'Internal' },
            { key: 'date', label: 'Date', type: 'date' },
            { key: 'time', label: 'Time', type: 'time' },
            { key: 'location', label: 'Room / hall', placeholder: 'Optional' },
            { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true },
          ]}
        />
      )}

      {tab === 'labs' && (
        <div className="space-y-8">
          <div>
            <SectionTitle title="Lab record tracker" subtitle="Experiments, records and viva preparation" />
            <CollectionEditor
              section="labRecords"
              titleField="title"
              subtitleField="notes"
              badgeField="status"
              fields={[
                { key: 'title', label: 'Experiment / record', required: true, full: true },
                { key: 'subjectId', label: 'Subject', type: 'select', options: [{ value: '', label: 'General' }, ...subjectOptions] },
                { key: 'status', label: 'Status', type: 'select', options: ['Planned', 'In progress', 'Completed', 'Submitted'], default: 'Planned' },
                { key: 'cycle', label: 'Cycle / batch', placeholder: 'Optional' },
                { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true },
              ]}
              filters={[{ key: 'status', label: 'Status', options: ['Planned', 'In progress', 'Completed', 'Submitted'] }]}
              addLabel="Add lab record"
              emptyDescription="Log lab experiments and record submissions."
            />
          </div>
          <div>
            <SectionTitle title="Previous question papers" subtitle="Store links and track what you've solved" />
            <CollectionEditor
              section="previousPapers"
              titleField="title"
              subtitleField="notes"
              badgeField="examType"
              linkField="url"
              addLabel="Add paper"
              emptyDescription="Add question paper links and years as you collect them."
              filters={[{ key: 'status', label: 'Status', options: ['To solve', 'Solved', 'Revised'] }]}
              fields={[
                { key: 'title', label: 'Paper title', required: true, full: true },
                { key: 'subjectId', label: 'Subject', type: 'select', options: [{ value: '', label: 'General' }, ...subjectOptions] },
                { key: 'year', label: 'Year', type: 'number', min: 2000, max: 2100 },
                { key: 'examType', label: 'Exam type', type: 'select', options: ['Internal', 'Mid-semester', 'End-semester'] },
                { key: 'status', label: 'Status', type: 'select', options: ['To solve', 'Solved', 'Revised'], default: 'To solve' },
                { key: 'url', label: 'Paper URL', type: 'url' },
                { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true },
              ]}
            />
          </div>
        </div>
      )}

      {tab === 'study' && (
        <div className="space-y-8">
          <div>
            <SectionTitle title="Study session tracker" subtitle="Only log sessions you actually complete" />
            <CollectionEditor
              section="studySessions"
              titleField="topic"
              subtitleField="notes"
              dateField="date"
              addLabel="Log session"
              emptyDescription="Record a study session to build real consistency data."
              filters={[{ key: 'subjectId', label: 'Subject', options: subjectOptions.map((o) => ({ value: o.value, label: o.label })) }]}
              fields={[
                { key: 'topic', label: 'Topic studied', required: true, full: true },
                { key: 'subjectId', label: 'Subject', type: 'select', options: [{ value: '', label: 'General' }, ...subjectOptions] },
                { key: 'date', label: 'Date', type: 'date', default: new Date().toISOString().slice(0, 10) },
                { key: 'durationMin', label: 'Duration (minutes)', type: 'number', min: 1 },
                { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true },
              ]}
              renderExtra={(item) => item.durationMin ? <Badge tone="sage">{item.durationMin} min</Badge> : null}
            />
          </div>
          <div>
            <SectionTitle title="Revision calendar" subtitle="Plan revision blocks and mark them done" />
            <CollectionEditor
              section="revisionDates"
              titleField="topics"
              subtitleField="notes"
              dateField="date"
              badgeField="status"
              addLabel="Plan revision"
              emptyDescription="Schedule revision blocks ahead of exams."
              filters={[{ key: 'status', label: 'Status', options: ['Planned', 'Done'] }]}
              fields={[
                { key: 'topics', label: 'Topics to revise', required: true, full: true },
                { key: 'subjectId', label: 'Subject', type: 'select', options: [{ value: '', label: 'General' }, ...subjectOptions] },
                { key: 'date', label: 'Date', type: 'date' },
                { key: 'status', label: 'Status', type: 'select', options: ['Planned', 'Done'], default: 'Planned' },
                { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true },
              ]}
            />
          </div>
        </div>
      )}

      {tab === 'marks' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-5">
            <Card className="p-6">
              <div className="text-[11px] uppercase tracking-[0.18em] text-faint font-semibold">Current CGPA</div>
              <div className="font-display text-6xl font-semibold mt-2">{data.profile.currentCgpa}</div>
              <p className="text-xs text-muted mt-2">Your editable baseline. Update in Settings when your official result changes.</p>
              <div className="mt-5"><div className="flex justify-between text-[11px] text-muted mb-1"><span>Progress to target</span><span className="font-mono">{Math.min(100, Math.round((Number(data.profile.currentCgpa) / Number(data.profile.targetCgpa)) * 100))}%</span></div><ProgressBar value={(Number(data.profile.currentCgpa) / Number(data.profile.targetCgpa)) * 100} /></div>
            </Card>
            <Card className="p-6">
              <div className="text-[11px] uppercase tracking-[0.18em] text-faint font-semibold">Target CGPA</div>
              <div className="font-display text-6xl font-semibold mt-2 text-sage">{data.profile.targetCgpa}</div>
              <p className="text-xs text-muted mt-2">Long-term academic goal, shown separately from your current standing.</p>
              <div className="mt-5 text-xs text-muted">Graduation target: {data.profile.graduationYear}</div>
            </Card>
          </div>

          <Card className="p-5 sm:p-6">
            <SectionTitle title="Semester GPA calculator" subtitle="Enter credits and grade points you have earned — nothing is prefilled" action={<Calculator size={18} className="text-sage" />} />
            <div className="space-y-2 mb-4">
              {semester.length === 0 ? <EmptyState icon={Calculator} title="No grade rows yet" description="Add a subject with credits and grade point to calculate your semester GPA." /> : semester.map((row) => (
                <div key={row.id} className="card-soft p-3 flex flex-wrap items-center gap-3">
                  <input className="field flex-1 min-w-[160px]" value={row.subject || ''} placeholder="Subject" onChange={(e) => updateItem('semesterCalculator', row.id, { subject: e.target.value })} />
                  <label className="text-xs text-muted flex items-center gap-2">Credits <input type="number" min="0" step="0.5" className="field w-20 py-1.5" value={row.credits ?? ''} onChange={(e) => updateItem('semesterCalculator', row.id, { credits: e.target.value === '' ? '' : Number(e.target.value) })} /></label>
                  <label className="text-xs text-muted flex items-center gap-2">Grade point
                    <select className="field w-24 py-1.5" value={row.gradePoint ?? ''} onChange={(e) => updateItem('semesterCalculator', row.id, { gradePoint: e.target.value === '' ? '' : Number(e.target.value) })}>
                      <option value="">—</option>
                      {gradeOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </label>
                  <button type="button" className="btn btn-ghost px-2 py-1.5 text-danger" onClick={() => deleteItem('semesterCalculator', row.id)} aria-label="Remove row"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); addItem('semesterCalculator', calcForm); setCalcForm({ subject: '', credits: '', gradePoint: '' }) }} className="flex flex-wrap items-end gap-2">
              <div className="flex-1 min-w-[160px]"><Field label="Subject" value={calcForm.subject} onChange={(v) => setCalcForm((s) => ({ ...s, subject: v }))} placeholder="Subject name" /></div>
              <div className="w-24"><Field label="Credits" type="number" min="0" step="0.5" value={calcForm.credits} onChange={(v) => setCalcForm((s) => ({ ...s, credits: v }))} /></div>
              <div className="w-32"><Field label="Grade point" type="number" min="0" max="10" step="0.1" value={calcForm.gradePoint} onChange={(v) => setCalcForm((s) => ({ ...s, gradePoint: v }))} /></div>
              <button type="submit" className="btn btn-primary"><Plus size={14} /> Add row</button>
            </form>
            <div className="mt-5 pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-muted">Total credits: <span className="font-mono text-ink">{totalCredits}</span></div>
              <div className="font-display text-2xl">Semester GPA: <span className="text-sage font-semibold">{semesterGpa}</span></div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <SectionTitle title="Internal marks overview" subtitle="Editable per subject in the Subjects tab" />
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-[11px] uppercase tracking-[0.14em] text-faint">
                  <tr><th className="pb-3 pr-4 font-semibold">Subject</th><th className="pb-3 pr-4 font-semibold">Internal</th><th className="pb-3 pr-4 font-semibold">Theory</th><th className="pb-3 font-semibold">Practical</th></tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.subjects.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-4">{s.code ? <span className="text-sage font-mono text-xs mr-2">{s.code}</span> : null}{s.name}</td>
                      {['internalMarks', 'theoryMarks', 'practicalMarks'].map((k) => (
                        <td key={k} className="py-2.5 pr-4">
                          <input type="number" min="0" className="field w-20 py-1.5 text-xs" value={s[k] ?? ''} placeholder="—" onChange={(e) => updateItem('subjects', s.id, { [k]: e.target.value === '' ? '' : Number(e.target.value) })} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      <Modal open={Boolean(subjectModal)} onClose={() => setSubjectModal(null)} title={subjectModal === 'new' ? 'Add subject' : 'Edit subject'}>
        <form onSubmit={saveSubject} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            {SUBJECT_FIELDS.map((f) => (
              <div key={f.key} className={f.full ? 'sm:col-span-2' : ''}>
                <Field {...f} value={subjectForm[f.key]} onChange={(v) => setSubjectForm((s) => ({ ...s, [f.key]: v }))} />
              </div>
            ))}
          </div>
          <FormActions onCancel={() => setSubjectModal(null)} submitLabel={subjectModal === 'new' ? 'Add subject' : 'Save changes'} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => { deleteItem('subjects', deleteTarget.id); if (selected?.id === deleteTarget.id) setSelectedId(data.subjects.find((s) => s.id !== deleteTarget.id)?.id || '') }}
        title="Delete subject?"
        message={`Remove "${deleteTarget?.name}"? Related syllabus, assignment and marks entries stay in the database but will show as General.`}
      />
    </div>
  )
}
