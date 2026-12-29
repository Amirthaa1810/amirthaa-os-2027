import { useState } from 'react'
import { Check, Globe2, Info, Plus } from 'lucide-react'
import { useDashboard } from '../store/context'
import { CollectionEditor } from '../components/CollectionEditor'
import { Badge, Card, PageHeader, SectionTitle, Tabs } from '../components/ui'
import { upcomingDeadlines } from '../utils/metrics'

const APP_STATUS = ['Researching', 'Eligible', 'Preparing', 'Applying', 'Submitted', 'Interview', 'Accepted', 'Not selected']

export default function International() {
  const { data, addItem, updateItem, deleteItem } = useDashboard()
  const [tab, setTab] = useState('universities')
  const intlDeadlines = upcomingDeadlines(data, 180).filter((d) => ['University', 'Scholarship', 'Internship'].includes(d.type))

  const summary = [
    ['Universities', data.universities.length],
    ['Internships', data.internships.length],
    ['Research programmes', data.intlProgrammes.length],
    ['Scholarships', data.scholarships.length],
  ]
  const resumeDone = (data.resumeChecklist || []).filter((r) => r.done).length

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow="International career & MS abroad hub"
        title="Horizons"
        description="Germany and the wider world, tracked with verified information only."
        actions={<Badge tone="gold">Target: funded MS abroad</Badge>}
      />

      <Card className="p-4 mb-6 flex items-start gap-3 border-gold/30">
        <Info size={17} className="text-gold shrink-0 mt-0.5" />
        <p className="text-xs text-muted leading-relaxed">
          <span className="text-ink font-semibold">Nothing here is pre-filled.</span> Scholarships, deadlines, tuition and eligibility change every cycle. Add entries yourself and link each to an official university, scholarship or programme page.
        </p>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-7">
        {summary.map(([label, count]) => (
          <Card key={label} className="p-4">
            <div className="text-[10px] uppercase tracking-[0.15em] text-faint font-semibold">{label}</div>
            <div className="font-display text-3xl font-semibold mt-1.5">{count}</div>
          </Card>
        ))}
        <Card className="p-4">
          <div className="text-[10px] uppercase tracking-[0.15em] text-faint font-semibold">Resume checklist</div>
          <div className="font-display text-3xl font-semibold mt-1.5 text-sage">{resumeDone}<span className="text-lg text-faint">/{data.resumeChecklist.length}</span></div>
        </Card>
      </div>

      <Tabs className="mb-6" active={tab} onChange={setTab} tabs={[
        { id: 'universities', label: 'Universities', count: data.universities.length },
        { id: 'internships', label: 'Internships', count: data.internships.length },
        { id: 'programmes', label: 'Research & Funded', count: data.intlProgrammes.length + data.fundedOpportunities.length },
        { id: 'scholarships', label: 'Scholarships', count: data.scholarships.length },
        { id: 'resume', label: 'Resume & Interviews' },
      ]} />

      {tab === 'universities' && (
        <CollectionEditor
          section="universities"
          titleField="name"
          subtitleField="programme"
          badgeField="status"
          dateField="deadline"
          linkField="url"
          addLabel="Add university"
          emptyDescription="Add German and international universities from their official admissions pages."
          filters={[{ key: 'country', label: 'Country', options: [...new Set(data.universities.map((u) => u.country).filter(Boolean))] }, { key: 'status', label: 'Status', options: APP_STATUS }]}
          fields={[
            { key: 'name', label: 'University name', required: true, full: true },
            { key: 'country', label: 'Country', placeholder: 'e.g. Germany' },
            { key: 'programme', label: 'Degree programme', full: true },
            { key: 'requirements', label: 'Admission requirements', type: 'textarea', rows: 3, full: true },
            { key: 'costs', label: 'Tuition & estimated costs', type: 'textarea', rows: 2 },
            { key: 'scholarships', label: 'Scholarship information', type: 'textarea', rows: 2 },
            { key: 'deadline', label: 'Application deadline', type: 'date' },
            { key: 'languageReq', label: 'Language requirements', placeholder: 'e.g. TestDaF 4x4, IELTS…' },
            { key: 'eligibility', label: 'Eligibility status', placeholder: 'Your own verified assessment' },
            { key: 'status', label: 'Application status', type: 'select', options: APP_STATUS, default: 'Researching' },
            { key: 'url', label: 'Official application URL', type: 'url', full: true },
          ]}
          renderExtra={(item) => (
            <div className="flex flex-wrap gap-1.5">
              {item.country && <Badge>{item.country}</Badge>}
              {item.languageReq && <Badge tone="gold">{item.languageReq}</Badge>}
            </div>
          )}
        />
      )}

      {tab === 'internships' && (
        <CollectionEditor
          section="internships"
          titleField="role"
          subtitleField="organisation"
          badgeField="status"
          dateField="deadline"
          linkField="url"
          addLabel="Add internship"
          emptyDescription="Track internships, research internships and application stages."
          filters={[{ key: 'status', label: 'Status', options: APP_STATUS }]}
          fields={[
            { key: 'role', label: 'Role / title', required: true, full: true },
            { key: 'organisation', label: 'Organisation' },
            { key: 'location', label: 'Location / mode' },
            { key: 'deadline', label: 'Deadline', type: 'date' },
            { key: 'status', label: 'Application status', type: 'select', options: APP_STATUS, default: 'Researching' },
            { key: 'url', label: 'Official link', type: 'url' },
            { key: 'notes', label: 'Notes & requirements', type: 'textarea', rows: 3, full: true },
          ]}
        />
      )}

      {tab === 'programmes' && (
        <div className="space-y-8">
          <div>
            <SectionTitle title="International research programmes" subtitle="Exchange, RA, summer research and visiting programmes" />
            <CollectionEditor
              section="intlProgrammes"
              titleField="name"
              subtitleField="provider"
              badgeField="status"
              dateField="deadline"
              linkField="url"
              addLabel="Add programme"
              emptyDescription="Add programmes from official institutional pages."
              filters={[{ key: 'status', label: 'Status', options: APP_STATUS }]}
              fields={[
                { key: 'name', label: 'Programme name', required: true, full: true },
                { key: 'provider', label: 'Institution / provider' },
                { key: 'country', label: 'Country' },
                { key: 'deadline', label: 'Deadline', type: 'date' },
                { key: 'status', label: 'Status', type: 'select', options: APP_STATUS, default: 'Researching' },
                { key: 'url', label: 'Official URL', type: 'url' },
                { key: 'notes', label: 'Eligibility & notes', type: 'textarea', rows: 3, full: true },
              ]}
            />
          </div>
          <div>
            <SectionTitle title="Fully funded conferences & opportunities" subtitle="Verify funding and deadlines on the organiser's site" />
            <CollectionEditor
              section="fundedOpportunities"
              titleField="name"
              subtitleField="provider"
              badgeField="status"
              dateField="deadline"
              linkField="url"
              addLabel="Add opportunity"
              emptyDescription="Track funded travel grants, conferences and international schools."
              filters={[{ key: 'status', label: 'Status', options: APP_STATUS }]}
              fields={[
                { key: 'name', label: 'Opportunity name', required: true, full: true },
                { key: 'provider', label: 'Organiser' },
                { key: 'type', label: 'Type', type: 'select', options: ['Conference', 'Travel grant', 'Summer school', 'Workshop', 'Fellowship'] },
                { key: 'funding', label: 'Funding details (verified)' },
                { key: 'deadline', label: 'Deadline', type: 'date' },
                { key: 'status', label: 'Status', type: 'select', options: APP_STATUS, default: 'Researching' },
                { key: 'url', label: 'Official URL', type: 'url' },
                { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true },
              ]}
            />
          </div>
        </div>
      )}

      {tab === 'scholarships' && (
        <CollectionEditor
          section="scholarships"
          titleField="name"
          subtitleField="provider"
          badgeField="status"
          dateField="deadline"
          linkField="url"
          addLabel="Add scholarship"
          emptyDescription="Scholarship entries are manual and should link to official terms."
          filters={[{ key: 'status', label: 'Status', options: APP_STATUS }]}
          fields={[
            { key: 'name', label: 'Scholarship name', required: true, full: true },
            { key: 'provider', label: 'Provider' },
            { key: 'country', label: 'Country' },
            { key: 'amount', label: 'Coverage (verified)' },
            { key: 'eligibility', label: 'Eligibility criteria', type: 'textarea', rows: 2, full: true },
            { key: 'deadline', label: 'Deadline', type: 'date' },
            { key: 'status', label: 'Status', type: 'select', options: APP_STATUS, default: 'Researching' },
            { key: 'url', label: 'Official URL', type: 'url', full: true },
          ]}
        />
      )}

      {tab === 'resume' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="p-5 sm:p-6">
            <SectionTitle title="Resume & CV checklist" subtitle="Keep documents current and honest" action={<Globe2 size={17} className="text-sage" />} />
            <form onSubmit={(e) => { e.preventDefault(); const input = e.currentTarget.elements.newItem; const v = input.value.trim(); if (!v) return; addItem('resumeChecklist', { item: v, done: false, notes: '' }); input.value = '' }} className="flex gap-2 mb-4">
              <input name="newItem" className="field text-xs" placeholder="Add a checklist item…" />
              <button type="submit" className="btn btn-primary px-3"><Plus size={14} /></button>
            </form>
            <div className="space-y-2">
              {data.resumeChecklist.map((r) => (
                <div key={r.id} className="card-soft p-3 flex items-center gap-2.5">
                  <button type="button" onClick={() => updateItem('resumeChecklist', r.id, { done: !r.done })} className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${r.done ? 'bg-sage border-sage text-sage-ink' : 'border-line'}`} aria-label={`Toggle ${r.item}`}>
                    {r.done && <Check size={11} />}
                  </button>
                  <input className={`flex-1 bg-transparent text-sm outline-none ${r.done ? 'line-through text-faint' : ''}`} value={r.item} onChange={(e) => updateItem('resumeChecklist', r.id, { item: e.target.value })} />
                  <button type="button" className="text-faint hover:text-danger text-xs" onClick={() => deleteItem('resumeChecklist', r.id)} aria-label="Remove checklist item">✕</button>
                </div>
              ))}
            </div>
          </Card>
          <div>
            <SectionTitle title="Interview preparation" subtitle="Questions, stories, technical explanations and mock interviews" />
            <CollectionEditor
              section="interviewPrep"
              titleField="topic"
              subtitleField="resource"
              badgeField="status"
              dateField="date"
              linkField="url"
              addLabel="Add prep item"
              emptyDescription="Prepare for technical, behavioural and MS admission interviews."
              filters={[{ key: 'status', label: 'Status', options: ['To prepare', 'Practising', 'Ready'] }]}
              fields={[
                { key: 'topic', label: 'Topic / question area', required: true, full: true },
                { key: 'date', label: 'Target / practice date', type: 'date' },
                { key: 'status', label: 'Status', type: 'select', options: ['To prepare', 'Practising', 'Ready'], default: 'To prepare' },
                { key: 'resource', label: 'Resource / notes', type: 'textarea', rows: 2, full: true },
                { key: 'url', label: 'Link', type: 'url' },
              ]}
            />
          </div>
        </div>
      )}

      <div className="mt-7">
        <SectionTitle title="Upcoming international deadlines" subtitle="From entries you added, next 180 days" />
        {intlDeadlines.length === 0 ? (
          <Card className="p-5 text-xs text-muted">No international deadlines entered yet.</Card>
        ) : (
          <div className="space-y-2">
            {intlDeadlines.map((d, i) => (
              <div key={i} className="card-soft p-3.5 flex items-center justify-between gap-3">
                <div><div className="text-sm font-medium">{d.title}</div><div className="text-xs text-muted">{d.type} · {d.extra}</div></div>
                <Badge tone="gold">{d.date}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
