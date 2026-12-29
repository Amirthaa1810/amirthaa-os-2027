import { useState } from 'react'
import { BookMarked, Check, FlaskConical, Plus, Users } from 'lucide-react'
import { useDashboard } from '../store/context'
import { CollectionEditor } from '../components/CollectionEditor'
import { Badge, Card, Field, PageHeader, ProgressBar, SectionTitle, Tabs } from '../components/ui'
import { researchStats } from '../utils/metrics'

export default function Research() {
  const { data, setSection, setNested, updateItem } = useDashboard()
  const [tab, setTab] = useState('output')
  const stats = researchStats(data)
  const topicOptions = (data.researchTopics || []).map((t) => ({ value: t.id, label: t.title }))

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow="Research lab"
        title="Research"
        description="A quiet place for questions, literature, experiments and a substantial undergraduate research output."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-7">
        <Card className="p-5"><div className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Research output</div><div className="font-display text-4xl font-semibold mt-2 text-sage">{stats.pct}%</div><div className="text-xs text-muted mt-1">{stats.done}/{stats.total} milestones</div><div className="mt-3"><ProgressBar value={stats.pct} /></div></Card>
        <Card className="p-5"><div className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Topics</div><div className="font-display text-4xl font-semibold mt-2">{stats.topics}</div><div className="text-xs text-muted mt-1">Areas under exploration</div></Card>
        <Card className="p-5"><div className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Papers in library</div><div className="font-display text-4xl font-semibold mt-2">{stats.papers}</div><div className="text-xs text-muted mt-1">Literature & references</div></Card>
        <Card className="p-5"><div className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Experiments</div><div className="font-display text-4xl font-semibold mt-2">{stats.experiments}</div><div className="text-xs text-muted mt-1">Logged runs</div></Card>
      </div>

      <Tabs className="mb-6" active={tab} onChange={setTab} tabs={[
        { id: 'output', label: 'Research Output' },
        { id: 'topics', label: 'Topics & Questions', count: data.researchTopics.length },
        { id: 'papers', label: 'Paper Database', count: data.papers.length },
        { id: 'experiments', label: 'Experiments', count: data.experiments.length },
        { id: 'mentor', label: 'Mentor & Conferences' },
      ]} />

      {tab === 'output' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-7 p-5 sm:p-6">
            <SectionTitle title="Undergraduate research output" subtitle="A path from question to written result" action={<FlaskConical size={18} className="text-sage" />} />
            <div className="mb-5"><ProgressBar value={stats.pct} /><div className="text-right text-xs font-mono text-muted mt-1.5">{stats.pct}% complete</div></div>
            <div className="space-y-2.5">
              {data.researchMilestones.map((m, i) => (
                <div key={m.id} className="card-soft p-3.5 flex items-start gap-3">
                  <button type="button" onClick={() => updateItem('researchMilestones', m.id, { done: !m.done })} className={`w-4 h-4 rounded-md border mt-0.5 flex items-center justify-center shrink-0 ${m.done ? 'bg-sage border-sage text-sage-ink' : 'border-line'}`} aria-label={`Toggle ${m.title}`}>
                    {m.done && <Check size={11} />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2"><span className="font-mono text-[11px] text-faint">0{i + 1}</span><span className={`text-sm font-medium ${m.done ? 'line-through text-faint' : ''}`}>{m.title}</span></div>
                    <input className="field mt-2 py-1.5 text-xs" placeholder="Add note or target date…" value={m.notes || ''} onChange={(e) => updateItem('researchMilestones', m.id, { notes: e.target.value })} />
                  </div>
                  <input type="date" className="field w-36 py-1.5 text-xs" value={m.targetDate || ''} onChange={(e) => updateItem('researchMilestones', m.id, { targetDate: e.target.value })} aria-label="Target date" />
                </div>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); const title = e.currentTarget.elements.milestone.value.trim(); if (!title) return; setSection('researchMilestones', (prev) => [...prev, { id: `rm-${Date.now()}`, title, done: false, targetDate: '', notes: '' }]); e.currentTarget.reset() }} className="flex gap-2 mt-4">
              <input name="milestone" className="field text-xs" placeholder="Add a milestone…" />
              <button type="submit" className="btn btn-primary px-3"><Plus size={14} /></button>
            </form>
          </Card>
          <Card className="lg:col-span-5 p-5 sm:p-6">
            <SectionTitle title="Methodology & gaps" subtitle="Notes from your own reading and thinking" />
            <Field label="Working methodology notes" type="textarea" rows={7} value={data.researchNotes || ''} onChange={(v) => setSection('researchNotes', v)} placeholder="Approach, datasets, evaluation criteria, tools…" />
            <div className="mt-4 text-xs text-muted leading-relaxed">Tip: keep every claim traceable to a paper or experiment you have logged.</div>
          </Card>
        </div>
      )}

      {tab === 'topics' && (
        <div className="space-y-8">
          <CollectionEditor
            section="researchTopics"
            titleField="title"
            subtitleField="description"
            badgeField="status"
            addLabel="Add topic"
            emptyDescription="Define research areas you want to investigate."
            filters={[{ key: 'status', label: 'Status', options: ['Idea', 'Exploring', 'Active', 'Parked'] }]}
            fields={[
              { key: 'title', label: 'Topic title', required: true, full: true },
              { key: 'field', label: 'Field', placeholder: 'e.g. Cybersecurity / AI' },
              { key: 'status', label: 'Status', type: 'select', options: ['Idea', 'Exploring', 'Active', 'Parked'], default: 'Idea' },
              { key: 'description', label: 'Description', type: 'textarea', rows: 2, full: true },
              { key: 'methodology', label: 'Methodology notes', type: 'textarea', rows: 3, full: true },
              { key: 'researchQuestions', label: 'Research questions', type: 'textarea', rows: 2, full: true },
              { key: 'gaps', label: 'Potential research gaps', type: 'textarea', rows: 2, full: true },
            ]}
          />
          <div>
            <SectionTitle title="Research questions & gaps" subtitle="Track specific questions and how you plan to answer them" />
            <CollectionEditor
              section="researchQuestions"
              titleField="question"
              subtitleField="gap"
              badgeField="status"
              addLabel="Add question"
              emptyDescription="Write down sharp questions and the gaps they address."
              filters={[{ key: 'status', label: 'Status', options: ['Open', 'Investigating', 'Answered'] }]}
              fields={[
                { key: 'question', label: 'Research question', required: true, full: true },
                { key: 'topicId', label: 'Related topic', type: 'select', options: [{ value: '', label: 'General' }, ...topicOptions] },
                { key: 'gap', label: 'Research gap', type: 'textarea', rows: 2, full: true },
                { key: 'status', label: 'Status', type: 'select', options: ['Open', 'Investigating', 'Answered'], default: 'Open' },
                { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true },
              ]}
            />
          </div>
        </div>
      )}

      {tab === 'papers' && (
        <CollectionEditor
          section="papers"
          titleField="title"
          subtitleField="authors"
          badgeField="reviewStatus"
          linkField="url"
          addLabel="Add paper"
          emptyDescription="Build your literature database with DOI and official links."
          filters={[{ key: 'reviewStatus', label: 'Review', options: ['To read', 'Reading', 'Reviewed', 'Cited'] }]}
          fields={[
            { key: 'title', label: 'Paper title', required: true, full: true },
            { key: 'authors', label: 'Authors', full: true },
            { key: 'year', label: 'Year', type: 'number', min: 1950, max: 2100 },
            { key: 'doi', label: 'DOI', placeholder: '10.xxxx/xxxxx' },
            { key: 'url', label: 'Paper URL', type: 'url' },
            { key: 'reviewStatus', label: 'Literature review status', type: 'select', options: ['To read', 'Reading', 'Reviewed', 'Cited'], default: 'To read' },
            { key: 'methodologyNotes', label: 'Methodology notes', type: 'textarea', rows: 3, full: true },
            { key: 'notes', label: 'Key takeaways / gaps', type: 'textarea', rows: 3, full: true },
          ]}
          renderExtra={(item) => item.doi ? <Badge>DOI {item.doi}</Badge> : null}
        />
      )}

      {tab === 'experiments' && (
        <CollectionEditor
          section="experiments"
          titleField="title"
          subtitleField="hypothesis"
          badgeField="status"
          dateField="date"
          addLabel="Log experiment"
          emptyDescription="Record hypotheses, setups and observed results."
          filters={[{ key: 'status', label: 'Status', options: ['Planned', 'Running', 'Completed', 'Inconclusive'] }]}
          fields={[
            { key: 'title', label: 'Experiment title', required: true, full: true },
            { key: 'topicId', label: 'Related topic', type: 'select', options: [{ value: '', label: 'General' }, ...topicOptions] },
            { key: 'date', label: 'Date', type: 'date' },
            { key: 'status', label: 'Status', type: 'select', options: ['Planned', 'Running', 'Completed', 'Inconclusive'], default: 'Planned' },
            { key: 'hypothesis', label: 'Hypothesis', type: 'textarea', rows: 2, full: true },
            { key: 'results', label: 'Results', type: 'textarea', rows: 2, full: true },
            { key: 'notes', label: 'Setup & notes', type: 'textarea', rows: 2, full: true },
          ]}
        />
      )}

      {tab === 'mentor' && (
        <div className="space-y-7">
          <Card className="p-5 sm:p-6">
            <SectionTitle title="Faculty mentor" subtitle="Editable contact and meeting details" action={<Users size={18} className="text-sage" />} />
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Name" value={data.mentor.name} onChange={(v) => setNested('mentor', 'name', v)} placeholder="Add when you have a mentor" />
              <Field label="Role / designation" value={data.mentor.role} onChange={(v) => setNested('mentor', 'role', v)} />
              <Field label="Department" value={data.mentor.department} onChange={(v) => setNested('mentor', 'department', v)} />
              <Field label="Email" type="email" value={data.mentor.email} onChange={(v) => setNested('mentor', 'email', v)} />
              <Field label="Office hours / meeting rhythm" value={data.mentor.officeHours} onChange={(v) => setNested('mentor', 'officeHours', v)} />
              <Field label="Notes" value={data.mentor.notes} onChange={(v) => setNested('mentor', 'notes', v)} />
            </div>
          </Card>
          <div>
            <SectionTitle title="Conferences & publication opportunities" subtitle="Add only listings you have verified from official sources" action={<BookMarked size={18} className="text-sage" />} />
            <CollectionEditor
              section="conferences"
              titleField="name"
              subtitleField="notes"
              badgeField="status"
              dateField="deadline"
              linkField="url"
              addLabel="Add opportunity"
              emptyDescription="Track calls for papers, student research conferences and publication opportunities."
              filters={[{ key: 'status', label: 'Status', options: ['Researching', 'Eligible', 'Applying', 'Submitted', 'Accepted'] }]}
              fields={[
                { key: 'name', label: 'Conference / venue', required: true, full: true },
                { key: 'type', label: 'Type', type: 'select', options: ['Conference', 'Journal', 'Symposium', 'Workshop', 'Student research'] },
                { key: 'deadline', label: 'Deadline', type: 'date' },
                { key: 'status', label: 'Status', type: 'select', options: ['Researching', 'Eligible', 'Applying', 'Submitted', 'Accepted'], default: 'Researching' },
                { key: 'url', label: 'Official URL', type: 'url' },
                { key: 'notes', label: 'Notes (fees, format, eligibility)', type: 'textarea', rows: 3, full: true },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  )
}
