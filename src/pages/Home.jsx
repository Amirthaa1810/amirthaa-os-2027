import { useEffect, useState } from 'react'
import {
  ArrowUpRight, BookOpen, CalendarClock, Check, Clock, Dumbbell, Flag, Plus, RefreshCw,
  Sparkles, Target, TrendingUp,
} from 'lucide-react'
import { useDashboard } from '../store/context'
import { MESSAGES, PRIORITIES } from '../data/initialData'
import { formatLongDate, lastNDays, relativeDue, toISO, weekDates, weekdayIndex } from '../utils/date'
import { monthlySummary, projectAverage, syllabusStats, todaySchedule, upcomingDeadlines, weeklySummary } from '../utils/metrics'
import { Badge, Card, EmptyState, ProgressBar, SectionTitle } from '../components/ui'

export default function Home({ onNavigate }) {
  const { data, updateItem, addItem, toggleHabit, notify } = useDashboard()
  const [now, setNow] = useState(new Date())
  const [msgIndex, setMsgIndex] = useState(() => new Date().getDate() % MESSAGES.length)
  const [inlineTask, setInlineTask] = useState('')
  const [priorityTask, setPriorityTask] = useState('')

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const iso = toISO(now)
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening'
  const todayTasks = data.tasks.filter((t) => t.dueDate === iso)
  const overdue = data.tasks.filter((t) => t.dueDate && t.dueDate < iso && !t.completed)
  const priorities = [...todayTasks, ...overdue]
    .filter((t) => !t.completed)
    .sort((a, b) => PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority))
    .slice(0, 3)

  const weekly = weeklySummary(data)
  const monthly = monthlySummary(data)
  const syllabus = syllabusStats(data)
  const deadlines = upcomingDeadlines(data, 45).slice(0, 6)
  const schedule = todaySchedule(data, iso)
  const days = lastNDays(7)
  const projAvg = projectAverage(data)
  const week = weekDates()
  const weekWorkouts = (data.exercise?.workouts || []).filter((w) => week.includes(w.date))
  const weekMinutes = weekWorkouts.reduce((a, w) => a + (Number(w.durationMin) || 0), 0)
  const exerciseGoal = data.exercise?.goals?.workoutsPerWeek || 4

  const quickTask = (e, title, priority = 'Medium') => {
    e.preventDefault()
    const clean = title.trim()
    if (!clean) return
    addItem('tasks', {
      title: clean,
      notes: '',
      category: 'Academics',
      priority,
      dueDate: iso,
      dueTime: '',
      completed: false,
      createdAt: new Date().toISOString(),
    })
    notify('Task added to today.')
    setInlineTask('')
    setPriorityTask('')
  }

  const toggleTask = (id) => {
    const task = data.tasks.find((t) => t.id === id)
    updateItem('tasks', id, { completed: !task.completed, completedAt: !task.completed ? new Date().toISOString().slice(0, 10) : '' })
  }

  const todayHabitsDone = (data.habitLog[iso] || []).length

  return (
    <div className="space-y-6 animate-in">
      <Card className="relative overflow-hidden p-6 sm:p-9 grain">
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <div className="text-[11px] uppercase tracking-[0.24em] text-sage font-semibold">Your 2027 command centre</div>
            <h1 className="font-display text-4xl sm:text-6xl font-semibold mt-3 leading-[1.03]">
              {greeting}, {data.profile.name}.
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-4 text-sm text-muted">
              <span className="flex items-center gap-2"><CalendarClock size={15} className="text-sage" /> {formatLongDate(now)}</span>
              <span className="font-mono text-ink flex items-center gap-2"><Clock size={15} className="text-sage" /> {now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
            </div>
            <div className="mt-6 flex items-start gap-3 max-w-xl">
              <Sparkles size={16} className="text-gold shrink-0 mt-0.5" />
              <p className="font-display italic text-xl text-muted leading-snug">{MESSAGES[msgIndex]}</p>
              <button type="button" className="btn btn-ghost px-2 py-1.5 shrink-0" onClick={() => setMsgIndex((i) => (i + 1) % MESSAGES.length)} title="Another thought" aria-label="Another thought"><RefreshCw size={14} /></button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="gold">CGPA {data.profile.currentCgpa} / {data.profile.targetCgpa}</Badge>
            <Badge tone="sage">Class of {data.profile.graduationYear}</Badge>
            <Badge>{data.profile.degree}</Badge>
          </div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-4 p-5 sm:p-6">
          <SectionTitle title="Today's top three" subtitle="Your highest-priority open work" action={<Flag size={17} className="text-sage" />} />
          {priorities.length === 0 ? (
            <EmptyState icon={Flag} title="Nothing urgent on the list" description="Add a priority for today when you're ready." action={
              <form onSubmit={(e) => quickTask(e, priorityTask, 'High')} className="flex gap-2 w-full max-w-xs">
                <input className="field text-xs" value={priorityTask} onChange={(e) => setPriorityTask(e.target.value)} placeholder="Add a priority…" />
                <button type="submit" className="btn btn-primary px-3"><Plus size={14} /></button>
              </form>
            } />
          ) : (
            <div className="space-y-2.5">
              {priorities.map((t, i) => (
                <div key={t.id} className="card-soft p-3.5 flex items-start gap-3">
                  <span className="font-mono text-xs text-sage pt-0.5">0{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium leading-snug">{t.title}</div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Badge tone={t.priority === 'High' ? 'gold' : 'neutral'}>{t.priority}</Badge>
                      <span className="text-[11px] text-faint">{t.category}</span>
                    </div>
                  </div>
                  <button type="button" className="btn btn-ghost px-2 py-1.5" onClick={() => toggleTask(t.id)} title="Mark done" aria-label="Mark done"><Check size={15} /></button>
                </div>
              ))}
              <form onSubmit={(e) => quickTask(e, priorityTask, 'High')} className="flex gap-2 pt-1">
                <input className="field text-xs" value={priorityTask} onChange={(e) => setPriorityTask(e.target.value)} placeholder="Add a priority…" />
                <button type="submit" className="btn px-3"><Plus size={14} /></button>
              </form>
            </div>
          )}
        </Card>

        <Card className="lg:col-span-4 p-5 sm:p-6">
          <SectionTitle title="Today's schedule" subtitle={['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][weekdayIndex(iso)]} action={<CalendarClock size={17} className="text-sage" />} />
          {schedule.length === 0 ? (
            <EmptyState icon={CalendarClock} title="Open day" description="No recurring blocks set for today." action={<button type="button" className="btn" onClick={() => onNavigate('calendar')}>Edit schedule</button>} />
          ) : (
            <div className="space-y-2.5">
              {schedule.map((s) => (
                <div key={s.id} className="card-soft p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-sage">{s.time}</span>
                    <Badge>{s.type || 'Block'}</Badge>
                  </div>
                  <div className="text-sm font-medium mt-1.5">{s.title}</div>
                  {s.location && <div className="text-xs text-muted mt-0.5">{s.location}</div>}
                </div>
              ))}
              <button type="button" className="btn btn-ghost text-xs w-full justify-start text-muted" onClick={() => onNavigate('calendar')}>Manage weekly schedule <ArrowUpRight size={13} /></button>
            </div>
          )}
        </Card>

        <Card className="lg:col-span-4 p-5 sm:p-6">
          <SectionTitle title="Daily checklist" subtitle={`${todayTasks.filter((t) => t.completed).length} of ${todayTasks.length} done today`} action={<Check size={17} className="text-sage" />} />
          {todayTasks.length === 0 ? (
            <EmptyState icon={Check} title="A clean slate" description="Capture today's tasks below." />
          ) : (
            <div className="space-y-1.5 max-h-[230px] overflow-y-auto pr-1">
              {todayTasks.map((t) => (
                <label key={t.id} className="flex items-start gap-2.5 card-soft px-3 py-2.5 cursor-pointer">
                  <input type="checkbox" checked={Boolean(t.completed)} onChange={() => toggleTask(t.id)} className="mt-0.5 w-4 h-4 rounded" />
                  <span className={`text-sm flex-1 leading-snug ${t.completed ? 'line-through text-faint' : ''}`}>{t.title}</span>
                  <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${t.priority === 'High' ? 'bg-gold' : t.priority === 'Medium' ? 'bg-sage' : 'bg-faint'}`} />
                </label>
              ))}
            </div>
          )}
          <form onSubmit={(e) => quickTask(e, inlineTask)} className="flex gap-2 mt-3">
            <input className="field text-xs" value={inlineTask} onChange={(e) => setInlineTask(e.target.value)} placeholder="Add a task for today…" />
            <button type="submit" className="btn btn-primary px-3"><Plus size={14} /></button>
          </form>
        </Card>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <div className="flex justify-between items-start"><span className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Weekly progress</span><TrendingUp size={16} className="text-sage" /></div>
          <div className="font-display text-4xl font-semibold mt-3">{weekly.composite}%</div>
          <div className="text-xs text-muted mt-1">Tasks, study time & habits combined</div>
          <div className="mt-4 space-y-3">
            <div><div className="flex justify-between text-[11px] text-muted mb-1"><span>Tasks</span><span>{weekly.tasks.done}/{weekly.tasks.total}</span></div><ProgressBar value={weekly.tasks.pct} /></div>
            <div><div className="flex justify-between text-[11px] text-muted mb-1"><span>Study hours</span><span>{weekly.hours}/{weekly.target}h</span></div><ProgressBar value={weekly.studyPct} tone="gold" /></div>
            <div><div className="flex justify-between text-[11px] text-muted mb-1"><span>Habits</span><span>{weekly.habits}%</span></div><ProgressBar value={weekly.habits} tone="silver" /></div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex justify-between items-start"><span className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Academic progress</span><BookOpen size={16} className="text-sage" /></div>
          <div className="font-display text-4xl font-semibold mt-3">{syllabus.pct}%</div>
          <div className="text-xs text-muted mt-1">Syllabus topics marked done ({syllabus.done}/{syllabus.total})</div>
          <div className="mt-4 space-y-3">
            <div><div className="flex justify-between text-[11px] text-muted mb-1"><span>Current CGPA</span><span className="font-mono">{data.profile.currentCgpa}</span></div><ProgressBar value={Number(data.profile.currentCgpa) * 10} /></div>
            <div><div className="flex justify-between text-[11px] text-muted mb-1"><span>Target CGPA</span><span className="font-mono">{data.profile.targetCgpa}</span></div><ProgressBar value={Number(data.profile.targetCgpa) * 10} tone="gold" /></div>
            <button type="button" className="btn btn-ghost text-xs px-0 text-sage" onClick={() => onNavigate('academics')}>Open Academic Centre <ArrowUpRight size={13} /></button>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex justify-between items-start"><span className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Project progress</span><Sparkles size={16} className="text-sage" /></div>
          <div className="font-display text-4xl font-semibold mt-3">{projAvg}%</div>
          <div className="text-xs text-muted mt-1">Average across {data.projects.length} projects</div>
          <div className="mt-4 space-y-2.5">
            {data.projects.slice(0, 3).map((p) => {
              const done = (p.tasks || []).filter((t) => t.done).length
              const total = (p.tasks || []).length
              const value = p.progress !== '' && p.progress !== undefined && Number(p.progress) > 0 ? Number(p.progress) : total ? Math.round((done / total) * 100) : 0
              return (
                <div key={p.id}>
                  <div className="flex justify-between text-[11px] gap-2"><span className="truncate text-muted">{p.title}</span><span className="font-mono">{value}%</span></div>
                  <ProgressBar value={value} className="mt-1" />
                </div>
              )
            })}
            <button type="button" className="btn btn-ghost text-xs px-0 text-sage" onClick={() => onNavigate('projects')}>Open Project Hub <ArrowUpRight size={13} /></button>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex justify-between items-start"><span className="text-[11px] uppercase tracking-[0.16em] text-faint font-semibold">Habit tracker</span><Target size={16} className="text-sage" /></div>
          <div className="font-display text-4xl font-semibold mt-3">{todayHabitsDone}<span className="text-xl text-faint">/{data.habits.length}</span></div>
          <div className="text-xs text-muted mt-1">Checked in today</div>
          <div className="mt-4 space-y-1.5">
            {data.habits.slice(0, 5).map((h) => {
              const checked = (data.habitLog[iso] || []).includes(h.id)
              return (
                <button key={h.id} type="button" onClick={() => toggleHabit(iso, h.id)} className="w-full flex items-center gap-2.5 text-left py-1 group">
                  <span className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${checked ? 'bg-sage border-sage text-sage-ink' : 'border-line'}`}>{checked && <Check size={11} />}</span>
                  <span className={`text-xs flex-1 ${checked ? 'text-ink' : 'text-muted'}`}>{h.name}</span>
                  <span className="flex gap-0.5">{days.slice(-4).map((d) => <span key={d} className={`w-1.5 h-1.5 rounded-full ${(data.habitLog[d] || []).includes(h.id) ? 'bg-sage' : 'bg-elevated'}`} />)}</span>
                </button>
              )
            })}
            <button type="button" className="btn btn-ghost text-xs px-0 text-sage mt-1" onClick={() => onNavigate('habits')}>Full habit board <ArrowUpRight size={13} /></button>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-4 p-5 sm:p-6">
          <SectionTitle title="Upcoming deadlines" subtitle="Next 45 days, from your own entries" action={<CalendarClock size={17} className="text-sage" />} />
          {deadlines.length === 0 ? (
            <EmptyState icon={CalendarClock} title="No deadlines added" description="Tasks, assignments, exams and application deadlines appear here." />
          ) : (
            <div className="space-y-2">
              {deadlines.map((d, i) => (
                <button key={i} type="button" onClick={() => onNavigate(d.page)} className="w-full card-soft px-3.5 py-3 text-left flex items-center gap-3 hover:border-sage/40 transition-colors">
                  <div className="text-center w-11 shrink-0">
                    <div className="font-display text-xl font-semibold leading-none">{d.date.slice(8)}</div>
                    <div className="text-[10px] uppercase tracking-wider text-faint mt-0.5">{new Date(d.date + 'T00:00:00').toLocaleString('en-GB', { month: 'short' })}</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{d.title}</div>
                    <div className="text-[11px] text-muted">{d.type} · {relativeDue(d.date)}</div>
                  </div>
                  <ArrowUpRight size={14} className="text-faint shrink-0" />
                </button>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-5 p-5 sm:p-6">
          <SectionTitle title="Your 2027 goals" subtitle={`${monthly.goalsDone} of ${monthly.goalsTotal} completed · ${monthly.tasksDone}/${monthly.tasksTotal} tasks this month`} action={<Target size={17} className="text-sage" />} />
          <div className="mb-4 card-soft p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-faint font-semibold">Monthly goal progress</div>
              <div className="text-xs text-muted mt-0.5">Mark goals done as you achieve them</div>
            </div>
            <div className="w-40"><ProgressBar value={monthly.goalsPct} /><div className="text-right text-[11px] font-mono text-muted mt-1">{monthly.goalsPct}%</div></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
            {data.goals.map((g) => (
              <div key={g.id} className="card-soft p-3.5 flex items-start gap-2.5">
                <button type="button" onClick={() => updateItem('goals', g.id, { status: g.status === 'Done' ? 'Active' : 'Done' })} className={`w-4 h-4 rounded-md border mt-0.5 flex items-center justify-center shrink-0 ${g.status === 'Done' ? 'bg-sage border-sage text-sage-ink' : 'border-line'}`} aria-label={`Toggle ${g.title}`}>
                  {g.status === 'Done' && <Check size={11} />}
                </button>
                <div className="min-w-0 flex-1">
                  <div className={`text-xs font-medium leading-snug ${g.status === 'Done' ? 'line-through text-faint' : ''}`}>{g.title}</div>
                  <div className="flex items-center gap-1.5 mt-1.5"><Badge>{g.area}</Badge>{g.targetDate && <span className="text-[10px] text-faint">{g.targetDate}</span>}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-3 p-5 sm:p-6 flex flex-col">
          <SectionTitle title="Movement" subtitle="This week's exercise" action={<Dumbbell size={17} className="text-sage" />} />
          <div className="font-display text-4xl font-semibold mt-3">{weekWorkouts.length}<span className="text-xl text-faint">/{exerciseGoal}</span></div>
          <div className="text-xs text-muted mt-1">Sessions · {weekMinutes} min logged</div>
          <div className="mt-4"><ProgressBar value={Math.min(100, Math.round((weekWorkouts.length / Math.max(1, exerciseGoal)) * 100))} tone="gold" /></div>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {week.map((d) => {
              const mins = weekWorkouts.filter((w) => w.date === d).reduce((a, w) => a + (Number(w.durationMin) || 0), 0)
              return <span key={d} title={`${d}: ${mins} min`} className={`w-7 h-7 rounded-lg border border-line flex items-center justify-center text-[9px] font-mono ${mins ? 'bg-sage text-sage-ink border-transparent' : 'text-faint'}`}>{Number(d.slice(8))}</span>
            })}
          </div>
          <button type="button" className="btn btn-ghost text-xs px-0 text-sage mt-auto pt-4 justify-start" onClick={() => onNavigate('exercise')}>Open Exercise <ArrowUpRight size={13} /></button>
        </Card>
      </div>
    </div>
  )
}
