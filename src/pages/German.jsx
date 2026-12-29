import { useMemo, useState } from 'react'
import { BookA, CalendarDays, Check, ChevronLeft, ChevronRight, Flame, Plus } from 'lucide-react'
import { useDashboard } from '../store/context'
import { CollectionEditor } from '../components/CollectionEditor'
import { GERMAN_LEVELS } from '../data/initialData'
import { MONTHS, monthGrid, toISO } from '../utils/date'
import { germanStats, pct } from '../utils/metrics'
import { Badge, Card, Field, Modal, PageHeader, ProgressBar, SectionTitle, Stat, Tabs } from '../components/ui'

function computeStreak(dates) {
  const set = new Set(dates)
  if (!set.size) return 0
  let cursor = new Date()
  if (!set.has(toISO(cursor))) {
    cursor.setDate(cursor.getDate() - 1)
    if (!set.has(toISO(cursor))) return 0
  }
  let streak = 0
  while (set.has(toISO(cursor))) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export default function German() {
  const { data, setData, setNested } = useDashboard()
  const g = data.german
  const [tab, setTab] = useState('vocab')
  const [monthCursor, setMonthCursor] = useState(() => new Date())
  const [logDay, setLogDay] = useState(null)
  const [logForm, setLogForm] = useState({})

  const stats = germanStats(data)
  const streak = useMemo(() => computeStreak((g.studyLog || []).map((x) => x.date)), [g.studyLog])
  const year = monthCursor.getFullYear()
  const month = monthCursor.getMonth()
  const grid = monthGrid(year, month)
  const logByDate = Object.fromEntries((g.studyLog || []).map((x) => [x.date, x]))

  const levelCompletion = (level) => {
    const vocab = (g.vocab || []).filter((v) => v.level === level)
    const grammar = (g.grammar || []).filter((x) => x.level === level)
    const total = vocab.length + grammar.length
    const done = vocab.filter((v) => v.learned).length + grammar.filter((x) => x.status === 'Done').length
    return pct(done, total)
  }

  const toggleVocab = (id) => {
    setData((prev) => ({
      ...prev,
      german: { ...prev.german, vocab: (prev.german.vocab || []).map((v) => (v.id === id ? { ...v, learned: !v.learned } : v)) },
    }))
  }

  const saveLog = (e) => {
    e.preventDefault()
    const date = logDay
    const minutes = Number(logForm.minutes) || 0
    setData((prev) => {
      const rest = (prev.german.studyLog || []).filter((x) => x.date !== date)
      return { ...prev, german: { ...prev.german, studyLog: [...rest, { id: `gl-${date}`, date, minutes, note: logForm.note || '' }] } }
    })
    setLogDay(null)
    setLogForm({})
  }

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow="German language learning"
        title="Deutsch"
        description="From A1 to B2, one word, one grammar point and one real conversation at a time."
        actions={<Badge tone="sage">Target {g.targetLevel}</Badge>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-7">
        <Stat label="Current level" value={g.currentLevel} hint={`Target: ${g.targetLevel}`} icon={BookA} />
        <Stat label="Study streak" value={`${streak} ${streak === 1 ? 'day' : 'days'}`} hint="From logged practice only" icon={Flame} />
        <Stat label="Vocabulary learned" value={`${stats.learned}/${stats.vocabTotal}`} hint="Words marked learned" icon={Check} />
        <Stat label="Practice logged" value={`${stats.minutes} min`} hint={`${stats.sessions} skill sessions`} icon={CalendarDays} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {GERMAN_LEVELS.map((lv, i) => {
          const p = levelCompletion(lv)
          const active = g.currentLevel === lv
          return (
            <Card key={lv} className={`p-5 ${active ? 'border-sage' : ''}`}>
              <div className="flex items-center justify-between">
                <span className="font-display text-3xl font-semibold">{lv}</span>
                {active ? <Badge tone="sage">Current</Badge> : i < stats.levelIndex ? <Badge>Passed</Badge> : <Badge>Goal path</Badge>}
              </div>
              <div className="flex justify-between text-[11px] text-muted mt-3 mb-1.5"><span>Completion from your entries</span><span className="font-mono">{p}%</span></div>
              <ProgressBar value={p} />
              {(active || i === stats.levelIndex + 1) && (
                <button type="button" className="btn btn-ghost text-xs px-0 mt-3 text-sage" onClick={() => setNested('german', 'currentLevel', lv)}>Set as current level</button>
              )}
            </Card>
          )
        })}
      </div>

      <Card className="p-5 sm:p-6 mb-6">
        <SectionTitle title="Daily learning goals" subtitle="Set goals you can actually keep — rest days are fine" />
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Daily minutes" type="number" min="0" max="480" value={g.dailyGoalMin} onChange={(v) => setNested('german', 'dailyGoalMin', v)} />
          <div className="sm:col-span-2"><Field label="Daily learning goal" value={g.dailyGoalText} onChange={(v) => setNested('german', 'dailyGoalText', v)} placeholder="e.g. 10 new words + 15 min listening" /></div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-12 mb-6">
        <Card className="lg:col-span-7 p-5 sm:p-6">
          <SectionTitle
            title="Practice calendar"
            subtitle="Click any day to log or edit minutes"
            action={
              <div className="flex items-center gap-1">
                <button type="button" className="btn btn-ghost px-2 py-1.5" onClick={() => setMonthCursor(new Date(year, month - 1, 1))} aria-label="Previous month"><ChevronLeft size={16} /></button>
                <span className="text-xs font-medium px-2">{MONTHS[month]} {year}</span>
                <button type="button" className="btn btn-ghost px-2 py-1.5" onClick={() => setMonthCursor(new Date(year, month + 1, 1))} aria-label="Next month"><ChevronRight size={16} /></button>
              </div>
            }
          />
          <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <div key={i} className="text-[10px] uppercase tracking-wider text-faint py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {grid.map((iso) => {
              const entry = logByDate[iso]
              const inMonth = Number(iso.slice(5, 7)) === month + 1
              const isToday = iso === toISO(new Date())
              return (
                <button key={iso} type="button" onClick={() => { setLogDay(iso); setLogForm({ minutes: entry?.minutes ?? g.dailyGoalMin, note: entry?.note || '' }) }} className={`aspect-square rounded-xl border text-xs flex flex-col items-center justify-center transition-all ${entry ? 'bg-sage/20 border-sage/50 text-ink' : 'border-line hover:border-sage/40'} ${inMonth ? '' : 'opacity-35'} ${isToday ? 'ring-1 ring-gold' : ''}`}>
                  <span className="font-mono">{Number(iso.slice(8))}</span>
                  {entry && <span className="text-[9px] text-sage">{entry.minutes}m</span>}
                </button>
              )
            })}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5 sm:p-6">
          <SectionTitle title="Level pathway" subtitle="A1 → A2 → B1 → B2" />
          <div className="space-y-3">
            {GERMAN_LEVELS.map((lv, i) => (
              <div key={lv} className="card-soft p-3.5 flex items-center gap-3">
                <span className="font-display text-2xl font-semibold w-10 text-sage">{lv}</span>
                <div className="flex-1"><ProgressBar value={g.currentLevel === lv ? levelCompletion(lv) : i < stats.levelIndex ? 100 : 0} /></div>
                <span className="text-[11px] font-mono text-muted">{g.currentLevel === lv ? `${levelCompletion(lv)}%` : i < stats.levelIndex ? 'Done' : '—'}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 card-soft p-4 text-xs text-muted leading-relaxed">
            Level completion is calculated only from vocabulary marked learned and grammar topics marked done for that level. No progress is assumed.
          </div>
        </Card>
      </div>

      <Tabs className="mb-5" active={tab} onChange={setTab} tabs={[
        { id: 'vocab', label: 'Vocabulary', count: (g.vocab || []).length },
        { id: 'grammar', label: 'Grammar', count: (g.grammar || []).length },
        { id: 'practice', label: 'Skills practice', count: (g.practice || []).length },
        { id: 'quizzes', label: 'Weekly quizzes', count: (g.quizzes || []).length },
      ]} />

      {tab === 'vocab' && (
        <CollectionEditor
          section="german.vocab"
          titleField="word"
          subtitleField="example"
          badgeField="level"
          dateField="date"
          addLabel="Add word"
          emptyDescription="Build your own word bank with meanings and example sentences."
          filters={[{ key: 'level', label: 'Level', options: GERMAN_LEVELS }, { key: 'learned', label: 'Learned', options: ['true', 'false'] }]}
          fields={[
            { key: 'word', label: 'German word', required: true },
            { key: 'article', label: 'Article', type: 'select', options: ['—', 'der', 'die', 'das', 'plural'] },
            { key: 'meaning', label: 'English meaning', required: true, full: true },
            { key: 'example', label: 'Example sentence', type: 'textarea', rows: 2, full: true },
            { key: 'level', label: 'Level', type: 'select', options: GERMAN_LEVELS, default: g.currentLevel },
            { key: 'date', label: 'Date added', type: 'date' },
          ]}
          renderExtra={(item) => (
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-sage font-medium">{item.meaning}</span>
              <button type="button" className={`btn px-2.5 py-1 text-[11px] ${item.learned ? 'btn-primary' : ''}`} onClick={() => toggleVocab(item.id)}>
                <Check size={12} /> {item.learned ? 'Learned' : 'Mark learned'}
              </button>
            </div>
          )}
        />
      )}

      {tab === 'grammar' && (
        <CollectionEditor
          section="german.grammar"
          titleField="topic"
          subtitleField="notes"
          badgeField="status"
          addLabel="Add grammar topic"
          emptyDescription="Track cases, verb forms, sentence structure and more."
          filters={[{ key: 'level', label: 'Level', options: GERMAN_LEVELS }, { key: 'status', label: 'Status', options: ['To study', 'In progress', 'Done', 'Needs review'] }]}
          fields={[
            { key: 'topic', label: 'Grammar topic', required: true, full: true },
            { key: 'level', label: 'Level', type: 'select', options: GERMAN_LEVELS, default: g.currentLevel },
            { key: 'status', label: 'Status', type: 'select', options: ['To study', 'In progress', 'Done', 'Needs review'], default: 'To study' },
            { key: 'notes', label: 'Notes & examples', type: 'textarea', rows: 3, full: true },
          ]}
        />
      )}

      {tab === 'practice' && (
        <CollectionEditor
          section="german.practice"
          titleField="notes"
          badgeField="skill"
          dateField="date"
          addLabel="Log practice"
          emptyDescription="Log listening, speaking, reading and writing sessions."
          filters={[{ key: 'skill', label: 'Skill', options: ['Listening', 'Speaking', 'Reading', 'Writing'] }]}
          fields={[
            { key: 'skill', label: 'Skill', type: 'select', options: ['Listening', 'Speaking', 'Reading', 'Writing'], default: 'Listening' },
            { key: 'date', label: 'Date', type: 'date' },
            { key: 'minutes', label: 'Minutes', type: 'number', min: 1 },
            { key: 'notes', label: 'What you practised', type: 'textarea', rows: 2, full: true },
          ]}
          renderExtra={(item) => item.minutes ? <Badge tone="sage">{item.minutes} min</Badge> : null}
        />
      )}

      {tab === 'quizzes' && (
        <CollectionEditor
          section="german.quizzes"
          titleField="notes"
          badgeField="level"
          dateField="date"
          addLabel="Log quiz"
          emptyDescription="Record weekly quiz scores to see real progress."
          filters={[{ key: 'level', label: 'Level', options: GERMAN_LEVELS }]}
          fields={[
            { key: 'date', label: 'Date', type: 'date' },
            { key: 'level', label: 'Level', type: 'select', options: GERMAN_LEVELS, default: g.currentLevel },
            { key: 'score', label: 'Score', type: 'number', min: 0 },
            { key: 'total', label: 'Total', type: 'number', min: 1 },
            { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true },
          ]}
          renderExtra={(item) => item.total ? <Badge tone="gold">{item.score}/{item.total} · {pct(Number(item.score), Number(item.total))}%</Badge> : null}
        />
      )}

      <Modal open={Boolean(logDay)} onClose={() => setLogDay(null)} title={`German practice · ${logDay}`} subtitle="Only logged days count toward your streak.">
        <form onSubmit={saveLog} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Minutes practised" type="number" min="0" max="600" value={logForm.minutes} onChange={(v) => setLogForm((s) => ({ ...s, minutes: v }))} required />
          </div>
          <Field label="Note" type="textarea" rows={2} value={logForm.note} onChange={(v) => setLogForm((s) => ({ ...s, note: v }))} placeholder="What did you study?" />
          <div className="flex justify-end gap-2 pt-3 border-t border-line">
            <button type="button" className="btn" onClick={() => setLogDay(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary"><Plus size={14} /> Save day</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
