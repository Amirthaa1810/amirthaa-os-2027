import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowUpRight, CalendarDays, Dumbbell, Flame, Plus, Timer, Trophy } from 'lucide-react'
import { useDashboard } from '../store/context'
import { HABIT_DAYS } from '../data/initialData'
import { WEEKDAYS, lastNDays, toISO, weekDates } from '../utils/date'
import { CollectionEditor } from '../components/CollectionEditor'
import { Badge, Card, EmptyState, Field, PageHeader, ProgressBar, SectionTitle, Stat, Tabs } from '../components/ui'

const TYPES = ['Walking', 'Running', 'Strength', 'Yoga / Stretching', 'Cycling', 'Sports', 'Home workout', 'Other']
const INTENSITIES = ['Gentle', 'Moderate', 'Vigorous']
const RECORD_CATEGORIES = ['Strength', 'Cardio', 'Mobility', 'Endurance', 'Other']

const tooltipStyle = {
  background: 'var(--surface)',
  border: '1px solid var(--line)',
  borderRadius: 12,
  color: 'var(--ink)',
  fontSize: 12,
}

const newId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

export default function Exercise({ onNavigate }) {
  const { data, setSection, notify } = useDashboard()
  const [tab, setTab] = useState('log')
  const [quick, setQuick] = useState({ date: toISO(new Date()), type: 'Walking', durationMin: '', intensity: 'Moderate', notes: '' })
  const [planForm, setPlanForm] = useState({ day: 'Mon', activity: '', type: 'Walking', durationMin: '' })

  const workouts = data.exercise?.workouts || []
  const weeklyPlan = data.exercise?.weeklyPlan || []
  const records = data.exercise?.personalRecords || []
  const goals = data.exercise?.goals || { workoutsPerWeek: 4, minutesPerWeek: 150 }
  const week = weekDates()
  const weekWorkouts = workouts.filter((w) => week.includes(w.date))
  const weekMinutes = weekWorkouts.reduce((a, w) => a + (Number(w.durationMin) || 0), 0)
  const workoutPct = Math.round((weekWorkouts.length / Math.max(1, Number(goals.workoutsPerWeek) || 1)) * 100)
  const minutePct = Math.round((weekMinutes / Math.max(1, Number(goals.minutesPerWeek) || 1)) * 100)

  const days14 = lastNDays(14)
  const dailySeries = days14.map((iso) => ({
    day: iso.slice(8),
    Minutes: workouts.filter((w) => w.date === iso).reduce((a, w) => a + (Number(w.durationMin) || 0), 0),
  }))
  const typeSeries = TYPES.map((type) => ({
    name: type.split(' ')[0],
    Minutes: workouts.filter((w) => w.type === type).reduce((a, w) => a + (Number(w.durationMin) || 0), 0),
  }))

  const setGoal = (key, value) => setSection('exercise', (prev) => ({ ...prev, goals: { ...prev.goals, [key]: value } }))
  const append = (key, item) => setSection('exercise', (prev) => ({ ...prev, [key]: [{ ...item, id: newId('ex') }, ...(prev[key] || [])] }))
  const remove = (key, id) => setSection('exercise', (prev) => ({ ...prev, [key]: (prev[key] || []).filter((it) => it.id !== id) }))

  const submitQuick = (e) => {
    e.preventDefault()
    const durationMin = Number(quick.durationMin)
    if (!quick.date || !durationMin || durationMin <= 0) {
      notify('Add a date and a duration in minutes.', 'error')
      return
    }
    append('workouts', { ...quick, durationMin })
    setQuick({ date: toISO(new Date()), type: 'Walking', durationMin: '', intensity: 'Moderate', notes: '' })
    notify('Workout logged.')
  }

  const submitPlan = (e) => {
    e.preventDefault()
    const activity = planForm.activity.trim()
    if (!activity) return
    append('weeklyPlan', { ...planForm, activity, durationMin: Number(planForm.durationMin) || '' })
    setPlanForm({ day: 'Mon', activity: '', type: 'Walking', durationMin: '' })
    notify('Weekly plan updated.')
  }

  const logPlanned = (plan) => {
    const idx = WEEKDAYS.indexOf(plan.day)
    setQuick({
      date: idx >= 0 ? week[idx] : toISO(new Date()),
      type: plan.type || 'Walking',
      durationMin: plan.durationMin || '',
      intensity: 'Moderate',
      notes: plan.activity,
    })
    setTab('log')
  }

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        eyebrow="Body & movement"
        title="Exercise"
        description="An honest record of movement, strength and consistency — built only from what you log."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Workouts logged" value={workouts.length} hint="All time" icon={Dumbbell} />
        <Stat label="This week" value={`${weekWorkouts.length}/${goals.workoutsPerWeek}`} hint="Sessions logged" icon={CalendarDays} />
        <Stat label="Weekly minutes" value={weekMinutes} hint={`Goal ${goals.minutesPerWeek} min`} icon={Timer} />
        <Stat label="Personal records" value={records.length} hint="Confirmed by you" icon={Trophy} />
      </div>

      <Tabs
        className="mb-1"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'log', label: 'Workout log', count: workouts.length },
          { id: 'plan', label: 'Weekly plan', count: weeklyPlan.length },
          { id: 'goals', label: 'Goals & Records', count: records.length },
        ]}
      />

      {tab === 'log' && (
        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <SectionTitle title="Log a session" subtitle="Record what you actually did today" action={<Flame size={18} className="text-sage" />} />
            <form onSubmit={submitQuick} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end">
              <Field label="Date" type="date" value={quick.date} onChange={(v) => setQuick((s) => ({ ...s, date: v }))} />
              <Field label="Activity" type="select" options={TYPES} value={quick.type} onChange={(v) => setQuick((s) => ({ ...s, type: v }))} />
              <Field label="Duration (min)" type="number" min="1" max="600" value={quick.durationMin} onChange={(v) => setQuick((s) => ({ ...s, durationMin: v }))} placeholder="30" />
              <Field label="Intensity" type="select" options={INTENSITIES} value={quick.intensity} onChange={(v) => setQuick((s) => ({ ...s, intensity: v }))} />
              <button type="submit" className="btn btn-primary h-[42px]"><Plus size={15} /> Log workout</button>
              <div className="sm:col-span-2 lg:col-span-5"><Field label="Notes" value={quick.notes} onChange={(v) => setQuick((s) => ({ ...s, notes: v }))} placeholder="Exercises, distance, how it felt…" /></div>
            </form>
          </Card>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="p-5 sm:p-6">
              <SectionTitle title="Movement minutes · last 14 days" subtitle="From your logged sessions" />
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailySeries} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid stroke="var(--line)" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: 'var(--faint)', fontSize: 10 }} />
                    <YAxis tick={{ fill: 'var(--faint)', fontSize: 10 }} allowDecimals={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="Minutes" fill="var(--sage)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card className="p-5 sm:p-6">
              <SectionTitle title="Minutes by activity" subtitle="Where your movement comes from" />
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={typeSeries} layout="vertical" margin={{ top: 5, right: 12, left: 6, bottom: 0 }}>
                    <CartesianGrid stroke="var(--line)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: 'var(--faint)', fontSize: 10 }} allowDecimals={false} />
                    <YAxis type="category" dataKey="name" width={72} tick={{ fill: 'var(--muted)', fontSize: 10 }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="Minutes" fill="var(--gold)" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <Card className="p-5 sm:p-6">
            <SectionTitle title="All sessions" subtitle="Edit or delete any entry" />
            <CollectionEditor
              section="exercise.workouts"
              titleField="notes"
              subtitleField="type"
              badgeField="type"
              dateField="date"
              cardLayout={false}
              addLabel="Add workout"
              modalTitle="Log a workout"
              emptyTitle="No workouts logged yet"
              emptyDescription="Start with a walk, a stretch or a session you actually did."
              searchFields={['type', 'intensity', 'notes', 'date']}
              filters={[{ key: 'type', label: 'Activity', options: TYPES }, { key: 'intensity', label: 'Intensity', options: INTENSITIES }]}
              renderExtra={(w) => <div className="flex flex-wrap gap-1.5"><Badge>{w.durationMin} min</Badge>{w.intensity && <Badge tone="gold">{w.intensity}</Badge>}</div>}
              fields={[
                { key: 'date', label: 'Date', type: 'date', default: toISO(new Date()) },
                { key: 'type', label: 'Activity', type: 'select', options: TYPES, default: 'Walking' },
                { key: 'durationMin', label: 'Duration (minutes)', type: 'number', min: 1, max: 600, required: true },
                { key: 'intensity', label: 'Intensity', type: 'select', options: INTENSITIES, default: 'Moderate' },
                { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true, placeholder: 'What did you do?' },
              ]}
            />
          </Card>
        </div>
      )}

      {tab === 'plan' && (
        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <SectionTitle title="This week's plan" subtitle="A gentle structure around your college schedule" action={<CalendarDays size={18} className="text-sage" />} />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-7">
              {WEEKDAYS.map((day, i) => {
                const items = weeklyPlan.filter((p) => p.day === day)
                return (
                  <div key={day} className="card-soft p-3.5 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xl font-semibold">{day}</span>
                      <span className="text-[10px] font-mono text-faint">{week[i].slice(5)}</span>
                    </div>
                    {items.length === 0 ? (
                      <div className="text-[11px] text-faint italic">Rest or unplanned</div>
                    ) : items.map((p) => (
                      <div key={p.id} className="space-y-1.5 pt-1 border-t border-line">
                        <div className="text-xs font-medium leading-snug">{p.activity}</div>
                        <div className="text-[11px] text-muted">{p.type}{p.durationMin ? ` · ${p.durationMin} min` : ''}</div>
                        <div className="flex items-center gap-2 pt-1">
                          <button type="button" className="btn btn-ghost px-2 py-1 text-[11px] text-sage" onClick={() => logPlanned(p)}>Log it <ArrowUpRight size={11} /></button>
                          <button type="button" className="btn btn-ghost px-2 py-1 text-[11px] text-danger" onClick={() => remove('weeklyPlan', p.id)} aria-label={`Delete ${day} plan`}>Delete</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <SectionTitle title="Add to the plan" subtitle="Only plan what you genuinely intend to do" />
            <form onSubmit={submitPlan} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end">
              <Field label="Day" type="select" options={HABIT_DAYS} value={planForm.day} onChange={(v) => setPlanForm((s) => ({ ...s, day: v }))} />
              <Field label="Activity" options={TYPES} type="select" value={planForm.type} onChange={(v) => setPlanForm((s) => ({ ...s, type: v }))} />
              <Field label="Duration (min)" type="number" min="1" max="600" value={planForm.durationMin} onChange={(v) => setPlanForm((s) => ({ ...s, durationMin: v }))} placeholder="30" />
              <div className="lg:col-span-2"><Field label="What are you planning?" value={planForm.activity} onChange={(v) => setPlanForm((s) => ({ ...s, activity: v }))} placeholder="Evening walk, strength training…" required /></div>
              <div className="sm:col-span-2 lg:col-span-5"><button type="submit" className="btn btn-primary"><Plus size={15} /> Add plan entry</button></div>
            </form>
            {weeklyPlan.length === 0 && <EmptyState title="No plan yet" description="Add a session above, or simply log workouts as they happen." />}
          </Card>
        </div>
      )}

      {tab === 'goals' && (
        <div className="space-y-6">
          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="p-5 sm:p-6">
              <SectionTitle title="Weekly targets" subtitle="Editable — set what is realistic for you" />
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Workouts per week" type="number" min="0" max="21" value={goals.workoutsPerWeek} onChange={(v) => setGoal('workoutsPerWeek', v)} />
                <Field label="Minutes per week" type="number" min="0" max="2000" value={goals.minutesPerWeek} onChange={(v) => setGoal('minutesPerWeek', v)} />
              </div>
              <div className="space-y-3 mt-5">
                <div>
                  <div className="flex justify-between text-xs mb-1.5"><span className="text-muted">Sessions this week</span><span className="font-mono">{weekWorkouts.length}/{goals.workoutsPerWeek}</span></div>
                  <ProgressBar value={Math.min(100, workoutPct)} />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1.5"><span className="text-muted">Minutes this week</span><span className="font-mono">{weekMinutes}/{goals.minutesPerWeek}</span></div>
                  <ProgressBar value={Math.min(100, minutePct)} tone="gold" />
                </div>
              </div>
            </Card>
            <Card className="p-5 sm:p-6">
              <SectionTitle title="Notes" subtitle="Why movement matters to you, or anything you want to remember" />
              <Field label="Personal notes" type="textarea" rows={7} value={data.exercise?.notes || ''} onChange={(v) => setSection('exercise', (prev) => ({ ...prev, notes: v }))} placeholder="Energy, mood, recovery, routines that work…" />
              <div className="mt-4 text-xs text-muted leading-relaxed">Your habits board also includes a Movement check-in. Visit it <button type="button" className="text-sage underline underline-offset-2" onClick={() => onNavigate('habits')}>here</button>.</div>
            </Card>
          </div>

          <Card className="p-5 sm:p-6">
            <SectionTitle title="Personal records" subtitle="Only add results you have actually achieved" action={<Trophy size={18} className="text-gold" />} />
            <CollectionEditor
              section="exercise.personalRecords"
              titleField="title"
              subtitleField="notes"
              badgeField="category"
              dateField="date"
              addLabel="Add record"
              modalTitle="Record a personal best"
              emptyDescription="Log a genuine milestone when it happens."
              filters={[{ key: 'category', label: 'Category', options: RECORD_CATEGORIES }]}
              fields={[
                { key: 'title', label: 'Record', required: true, full: true, placeholder: 'e.g. 5 km walk, 10 push-ups' },
                { key: 'value', label: 'Result', placeholder: 'Confirmed number or detail' },
                { key: 'category', label: 'Category', type: 'select', options: RECORD_CATEGORIES, default: 'Strength' },
                { key: 'date', label: 'Date', type: 'date' },
                { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true },
              ]}
            />
          </Card>
        </div>
      )}
    </div>
  )
}
