import { useState } from 'react'
import { BookOpen, Feather, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react'
import { useDashboard } from '../store/context'
import { CollectionEditor } from '../components/CollectionEditor'
import { Card, PageHeader, SectionTitle, Tabs } from '../components/ui'
import { toISO } from '../utils/date'

export default function Personal() {
  const { data, setSection } = useDashboard()
  const [tab, setTab] = useState('journal')
  const [planDate, setPlanDate] = useState(() => toISO(new Date()))
  const plan = data.dailyPlanning[planDate] || { priorities: '', notes: '', win: '' }
  const setPlan = (patch) => setSection('dailyPlanning', (prev) => ({ ...prev, [planDate]: { ...plan, ...patch } }))
  const plannedDays = Object.values(data.dailyPlanning).filter((p) => p.priorities || p.notes || p.win).length

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow="Personal development"
        title="Become"
        description="Confidence, clarity, communication and quiet consistency — without guilt, streak pressure or noise."
        actions={<HeartHandshake size={20} className="text-sage" />}
      />

      <Card className="p-4 mb-6 border-sage/25">
        <p className="text-xs text-muted leading-relaxed">
          <span className="text-ink font-semibold">Private by design.</span> Journal entries, reflections and planning notes stay in this browser's local storage on your device. Nothing is sent to a server. Export a backup if you want to keep them elsewhere.
        </p>
      </Card>

      <Tabs className="mb-6" active={tab} onChange={setTab} tabs={[
        { id: 'journal', label: 'Private journal', count: data.personal.journal.length },
        { id: 'reflections', label: 'Weekly reflection', count: data.personal.reflections.length },
        { id: 'planning', label: 'Daily planning', count: plannedDays },
        { id: 'practice', label: 'Communication & Reading' },
        { id: 'boundaries', label: 'Boundaries & Procrastination' },
      ]} />

      {tab === 'journal' && (
        <CollectionEditor
          section="personal.journal"
          titleField="title"
          subtitleField="content"
          badgeField="mood"
          dateField="date"
          addLabel="New entry"
          modalTitle="Write a journal entry"
          emptyDescription="A private place for thoughts, observations and honest notes."
          filters={[{ key: 'mood', label: 'Mood', options: ['Calm', 'Focused', 'Grateful', 'Restless', 'Tired', 'Hopeful', 'Reflective'] }]}
          fields={[
            { key: 'title', label: 'Title', required: true, full: true },
            { key: 'date', label: 'Date', type: 'date', default: toISO(new Date()) },
            { key: 'mood', label: 'Mood', type: 'select', options: ['Calm', 'Focused', 'Grateful', 'Restless', 'Tired', 'Hopeful', 'Reflective'] },
            { key: 'content', label: 'Entry', type: 'textarea', rows: 8, full: true },
          ]}
        />
      )}

      {tab === 'reflections' && (
        <CollectionEditor
          section="personal.reflections"
          titleField="weekOf"
          subtitleField="lessons"
          dateField="weekOf"
          addLabel="New reflection"
          modalTitle="Weekly reflection"
          emptyDescription="Look back gently: what worked, what felt hard, what to carry forward."
          fields={[
            { key: 'weekOf', label: 'Week beginning', type: 'date', required: true },
            { key: 'highlights', label: 'Highlights', type: 'textarea', rows: 2, full: true },
            { key: 'challenges', label: 'What felt difficult', type: 'textarea', rows: 2, full: true },
            { key: 'lessons', label: 'Lessons learned', type: 'textarea', rows: 2, full: true },
            { key: 'nextWeek', label: 'One thing for next week', type: 'textarea', rows: 2, full: true },
          ]}
        />
      )}

      {tab === 'planning' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-8 p-5 sm:p-6">
            <SectionTitle title="Daily planning" subtitle="Choose a few things that matter, not everything" action={<Feather size={18} className="text-sage" />} />
            <div className="mb-5"><label className="text-[11px] uppercase tracking-[0.14em] text-muted font-semibold block mb-1.5">Date</label><input type="date" className="field max-w-xs" value={planDate} onChange={(e) => setPlanDate(e.target.value)} /></div>
            <div className="space-y-4">
              <label className="block"><span className="text-[11px] uppercase tracking-[0.14em] text-muted font-semibold block mb-1.5">Top 3 intentions</span>
                <textarea className="field" rows={3} value={plan.priorities} onChange={(e) => setPlan({ priorities: e.target.value })} placeholder="1. …\n2. …\n3. …" />
              </label>
              <label className="block"><span className="text-[11px] uppercase tracking-[0.14em] text-muted font-semibold block mb-1.5">Notes & blocks</span>
                <textarea className="field" rows={3} value={plan.notes} onChange={(e) => setPlan({ notes: e.target.value })} placeholder="Time blocks, errands, things to remember…" />
              </label>
              <label className="block"><span className="text-[11px] uppercase tracking-[0.14em] text-muted font-semibold block mb-1.5">One small win</span>
                <input className="field" value={plan.win} onChange={(e) => setPlan({ win: e.target.value })} placeholder="Something you're glad you did" />
              </label>
            </div>
            <p className="text-[11px] text-faint mt-5">Saved automatically for {planDate}. Missing a day is normal — just pick up wherever you are.</p>
          </Card>
          <Card className="lg:col-span-4 p-5 sm:p-6">
            <SectionTitle title="Consistency, gently" subtitle="A record, not a score" action={<Sparkles size={18} className="text-sage" />} />
            <div className="font-display text-5xl font-semibold mt-2">{plannedDays}</div>
            <div className="text-xs text-muted mt-1">days with a planning note</div>
            <p className="text-xs text-muted leading-relaxed mt-5">The point of planning is to make your days clearer, not to prove anything. Rest and unstructured time count as valid choices.</p>
          </Card>
        </div>
      )}

      {tab === 'practice' && (
        <div className="space-y-8">
          <div>
            <SectionTitle title="Communication practice" subtitle="Conversations, writing, networking and clarity" />
            <CollectionEditor section="personal.communication" titleField="activity" subtitleField="notes" badgeField="format" dateField="date" addLabel="Log practice" emptyDescription="Record speaking, writing or networking practice."
              filters={[{ key: 'format', label: 'Format', options: ['Conversation', 'Writing', 'Networking', 'Group discussion', 'Mentoring'] }]}
              fields={[
                { key: 'activity', label: 'Activity', required: true, full: true },
                { key: 'date', label: 'Date', type: 'date', default: toISO(new Date()) },
                { key: 'format', label: 'Format', type: 'select', options: ['Conversation', 'Writing', 'Networking', 'Group discussion', 'Mentoring'] },
                { key: 'minutes', label: 'Minutes', type: 'number', min: 1 },
                { key: 'notes', label: 'What went well / to improve', type: 'textarea', rows: 2, full: true },
              ]}
            />
          </div>
          <div>
            <SectionTitle title="Presentation skills" subtitle="Talks, demos and public speaking" />
            <CollectionEditor section="personal.presentations" titleField="title" subtitleField="notes" badgeField="status" dateField="date" addLabel="Add presentation" emptyDescription="Track presentations, rehearsals and feedback."
              filters={[{ key: 'status', label: 'Status', options: ['Preparing', 'Rehearsed', 'Delivered'] }]}
              fields={[
                { key: 'title', label: 'Presentation title', required: true, full: true },
                { key: 'date', label: 'Date', type: 'date' },
                { key: 'audience', label: 'Audience / context' },
                { key: 'status', label: 'Status', type: 'select', options: ['Preparing', 'Rehearsed', 'Delivered'], default: 'Preparing' },
                { key: 'notes', label: 'Feedback & notes', type: 'textarea', rows: 2, full: true },
              ]}
            />
          </div>
          <div>
            <SectionTitle title="Technical explanation practice" subtitle="Explain concepts simply, out loud or in writing" />
            <CollectionEditor section="personal.technicalExplanations" titleField="topic" subtitleField="notes" badgeField="status" dateField="date" addLabel="Add topic" emptyDescription="Practise articulating technical ideas clearly."
              filters={[{ key: 'status', label: 'Status', options: ['To explain', 'Drafted', 'Explained well'] }]}
              fields={[
                { key: 'topic', label: 'Concept / topic', required: true, full: true },
                { key: 'date', label: 'Date', type: 'date' },
                { key: 'status', label: 'Status', type: 'select', options: ['To explain', 'Drafted', 'Explained well'], default: 'To explain' },
                { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true },
              ]}
            />
          </div>
          <div>
            <SectionTitle title="Reading" subtitle="Books, essays and long-form reading" action={<BookOpen size={17} className="text-sage" />} />
            <CollectionEditor section="personal.reading" titleField="title" subtitleField="notes" badgeField="status" addLabel="Add book" emptyDescription="Keep a shelf of what you are reading and have finished."
              filters={[{ key: 'status', label: 'Status', options: ['To read', 'Reading', 'Finished'] }]}
              fields={[
                { key: 'title', label: 'Title', required: true, full: true },
                { key: 'author', label: 'Author' },
                { key: 'status', label: 'Status', type: 'select', options: ['To read', 'Reading', 'Finished'], default: 'To read' },
                { key: 'notes', label: 'Notes / takeaways', type: 'textarea', rows: 2, full: true },
              ]}
            />
          </div>
        </div>
      )}

      {tab === 'boundaries' && (
        <div className="space-y-8">
          <div>
            <SectionTitle title="Saying no & maintaining boundaries" subtitle="Protecting time and energy is a skill" action={<ShieldCheck size={17} className="text-sage" />} />
            <CollectionEditor section="personal.boundaries" titleField="situation" subtitleField="note" dateField="date" addLabel="Log a boundary" emptyDescription="Note moments you protected your time or energy."
              fields={[
                { key: 'situation', label: 'Situation', required: true, full: true },
                { key: 'date', label: 'Date', type: 'date' },
                { key: 'note', label: 'How you handled it', type: 'textarea', rows: 2, full: true },
              ]}
            />
          </div>
          <div>
            <SectionTitle title="Procrastination management" subtitle="Notice triggers, test gentler strategies" />
            <CollectionEditor section="personal.procrastination" titleField="trigger" subtitleField="strategy" dateField="date" badgeField="worked" addLabel="Log observation" emptyDescription="Understand the pattern without judging yourself."
              filters={[{ key: 'worked', label: 'Helped?', options: ['Yes', 'Partly', 'Not yet'] }]}
              fields={[
                { key: 'trigger', label: 'What got in the way', required: true, full: true },
                { key: 'date', label: 'Date', type: 'date' },
                { key: 'strategy', label: 'Strategy tried', type: 'textarea', rows: 2, full: true },
                { key: 'worked', label: 'Did it help?', type: 'select', options: ['Yes', 'Partly', 'Not yet'], default: 'Partly' },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  )
}
