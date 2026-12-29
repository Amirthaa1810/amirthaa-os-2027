import { useMemo, useState } from 'react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { BookOpen, CheckCircle2, Code2, Dumbbell, FlaskConical, Globe2, Sparkles } from 'lucide-react'
import { useDashboard } from '../store/context'
import { GERMAN_LEVELS, SKILL_CATEGORIES } from '../data/initialData'
import { MONTHS, lastNDays, toISO, weekDates } from '../utils/date'
import { germanStats, projectAverage, researchStats, skillsAverage, syllabusStats, weeklySummary } from '../utils/metrics'
import { Badge, Card, Field, PageHeader, ProgressBar, SectionTitle, Stat, Tabs } from '../components/ui'

const tooltipStyle = {
  background: 'var(--surface)',
  border: '1px solid var(--line)',
  borderRadius: 12,
  color: 'var(--ink)',
  fontSize: 12,
}

function ChartCard({ title, subtitle, children }) {
  return (
    <Card className="p-5 sm:p-6">
      <SectionTitle title={title} subtitle={subtitle} />
      <div className="h-64 w-full">{children}</div>
    </Card>
  )
}

export default function Analytics() {
  const { data, setNested } = useDashboard()
  const [analyticsTab, setAnalyticsTab] = useState('Overview')
  const days = lastNDays(30)
  const weekly = weeklySummary(data)
  const syllabus = syllabusStats(data)
  const skills = skillsAverage(data)
  const german = germanStats(data)
  const research = researchStats(data)
  const projectAvg = projectAverage(data)
  const week = weekDates()
  const exWorkouts = (data.exercise?.workouts || []).filter((w) => week.includes(w.date))
  const exMinutes = exWorkouts.reduce((a, w) => a + (Number(w.durationMin) || 0), 0)
  const exGoal = data.exercise?.goals?.workoutsPerWeek || 4
  const exSeries = lastNDays(14).map((iso) => ({
    day: iso.slice(8),
    Minutes: (data.exercise?.workouts || []).filter((w) => w.date === iso).reduce((a, w) => a + (Number(w.durationMin) || 0), 0),
  }))

  const dailySeries = useMemo(() => days.map((iso) => {
    const studyMin = (data.studySessions || []).filter((s) => s.date === iso).reduce((a, s) => a + (Number(s.durationMin) || 0), 0)
    const germanMin = (data.german.practice || []).filter((s) => s.date === iso).reduce((a, s) => a + (Number(s.minutes) || 0), 0)
    const habitCount = (data.habitLog[iso] || []).length
    return { day: iso.slice(8), date: iso, 'Academic study': Math.round(studyMin / 6) / 10, 'German practice': Math.round(germanMin / 6) / 10, 'Habits': habitCount }
  }), [days, data.studySessions, data.german.practice, data.habitLog])

  const subjectSeries = useMemo(() => (data.subjects || []).map((s) => {
    const list = data.syllabus.filter((x) => x.subjectId === s.id)
    return { name: s.code || s.name.slice(0, 12), Done: list.filter((x) => x.status === 'Done').length, Remaining: list.filter((x) => x.status !== 'Done').length }
  }), [data.subjects, data.syllabus])

  const skillSeries = useMemo(() => SKILL_CATEGORIES.map((cat) => {
    const list = data.skills.filter((s) => s.category === cat)
    return {
      name: cat.split(' ')[0],
      Current: list.length ? Math.round((list.reduce((a, s) => a + (Number(s.currentLevel) || 0), 0) / list.length) * 10) / 10 : 0,
      Target: list.length ? Math.round((list.reduce((a, s) => a + (Number(s.targetLevel) || 0), 0) / list.length) * 10) / 10 : 0,
    }
  }), [data.skills])

  const projectSeries = useMemo(() => (data.projects || []).map((p) => {
    const tasks = p.tasks || []
    const auto = tasks.length ? Math.round((tasks.filter((t) => t.done).length / tasks.length) * 100) : 0
    return { name: p.title.length > 20 ? p.title.slice(0, 19) + '…' : p.title, Progress: p.progress !== '' && p.progress !== undefined ? Number(p.progress) || auto : auto }
  }), [data.projects])

  const appSeries = useMemo(() => {
    const rows = [...(data.internships || []), ...(data.universities || []), ...(data.intlProgrammes || []), ...(data.scholarships || [])]
    const counts = {}
    rows.forEach((r) => { const k = r.status || 'Researching'; counts[k] = (counts[k] || 0) + 1 })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [data.internships, data.universities, data.intlProgrammes, data.scholarships])

  const monthlySeries = useMemo(() => Array.from({ length: 12 }, (_, m) => {
    const prefix = `2027-${String(m + 1).padStart(2, '0')}`
    const completedTasks = (data.tasks || []).filter((t) => t.completed && (t.completedAt || t.dueDate || '').startsWith(prefix)).length
    const achievements = (data.achievements || []).filter((a) => (a.date || '').startsWith(prefix)).length
    return { month: MONTHS[m].slice(0, 3), 'Tasks completed': completedTasks, Achievements: achievements }
  }), [data.tasks, data.achievements])

  const germanSkillSeries = useMemo(() => {
    const skillsCount = ['Listening', 'Speaking', 'Reading', 'Writing'].map((name) => ({
      name,
      Minutes: (data.german.practice || []).filter((p) => p.skill === name).reduce((a, p) => a + (Number(p.minutes) || 0), 0),
    }))
    return skillsCount
  }, [data.german.practice])

  const levelsSeries = GERMAN_LEVELS.map((lv) => ({
    level: lv,
    Words: (data.german.vocab || []).filter((v) => v.level === lv && v.learned).length,
    Grammar: (data.german.grammar || []).filter((g) => g.level === lv && g.status === 'Done').length,
  }))

  const reviewFields = [
    ['learned', 'What I learned'],
    ['projectsCompleted', 'Projects completed'],
    ['skillsAcquired', 'Skills acquired'],
    ['competitions', 'Competitions participated in'],
    ['achievements', 'Achievements'],
    ['researchOutputs', 'Research outputs'],
    ['milestones', 'Personal milestones'],
    ['lessons', 'Lessons learned'],
  ]

  const generateDraft = () => {
    const lines = []
    lines.push(`Academic: Current CGPA ${data.profile.currentCgpa}, target ${data.profile.targetCgpa}. Syllabus covered: ${syllabus.done}/${syllabus.total} topics.`)
    lines.push(`Projects (${data.projects.length}): ${data.projects.map((p) => p.title).join('; ') || 'None logged'}.`)
    lines.push(`Skills tracked: ${data.skills.length}, average self-assessed level ${skills.current}/5.`)
    lines.push(`Hackathons: ${data.hackathons.length} logged. Achievements: ${data.achievements.map((a) => a.title).join('; ') || 'None logged'}.`)
    lines.push(`Research: ${research.papers} papers, ${research.topics} topics, ${research.experiments} experiments, ${research.done}/${research.total} output milestones.`)
    lines.push(`German: level ${data.german.currentLevel} of ${data.german.targetLevel}, ${german.learned} words learned, ${german.minutes} practice minutes.`)
    lines.push(`International: ${data.internships.length} internships, ${data.universities.length} universities, ${data.scholarships.length} scholarships tracked.`)
    lines.push(`Movement: ${(data.exercise?.workouts || []).length} workouts logged in total, ${exMinutes} minutes this week.`)
    setNested('annualReview', 'learned', lines[0])
    setNested('annualReview', 'projectsCompleted', lines[1])
    setNested('annualReview', 'skillsAcquired', lines[2])
    setNested('annualReview', 'competitions', lines[3])
    setNested('annualReview', 'researchOutputs', lines[4])
    setNested('annualReview', 'milestones', lines[5] + '\n' + lines[6] + '\n' + lines[7])
  }

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow="Analytics & annual review"
        title="The year in evidence"
        description="Every chart is built only from entries you have made. Empty data stays honestly empty."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-7">
        <Stat label="Weekly composite" value={`${weekly.composite}%`} hint="Tasks, study & habits" icon={CheckCircle2} />
        <Stat label="Syllabus covered" value={`${syllabus.pct}%`} hint={`${syllabus.done}/${syllabus.total} topics`} icon={BookOpen} />
        <Stat label="Average skill level" value={`${skills.current}/5`} hint={`Target ${skills.target}/5`} icon={Code2} />
        <Stat label="Research output" value={`${research.pct}%`} hint={`${research.done}/${research.total} milestones`} icon={FlaskConical} />
      </div>

      <Tabs tabs={['Overview', 'Learning', 'Projects & Career', 'Movement', '2027 Annual Review']} active={analyticsTab} onChange={setAnalyticsTab} className="mb-6" />

      {analyticsTab === 'Overview' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <ChartCard title="Study consistency · last 30 days" subtitle="Hours from logged academic and German sessions, plus habit check-ins">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySeries} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'var(--faint)', fontSize: 10 }} interval={4} />
                <YAxis tick={{ fill: 'var(--faint)', fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11, color: 'var(--muted)' }} />
                <Area type="monotone" dataKey="Academic study" stroke="var(--sage)" fill="var(--sage)" fillOpacity={0.22} strokeWidth={2} />
                <Area type="monotone" dataKey="German practice" stroke="var(--gold)" fill="var(--gold)" fillOpacity={0.16} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Subject-wise syllabus" subtitle="Topics marked done vs remaining">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectSeries} layout="vertical" margin={{ top: 5, right: 12, left: 6, bottom: 0 }}>
                <CartesianGrid stroke="var(--line)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--faint)', fontSize: 10 }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={62} tick={{ fill: 'var(--muted)', fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Done" stackId="s" fill="var(--sage)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Remaining" stackId="s" fill="var(--elevated)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Monthly achievements & completed tasks" subtitle="2027, from your own records">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: 'var(--faint)', fontSize: 10 }} />
                <YAxis tick={{ fill: 'var(--faint)', fontSize: 10 }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Tasks completed" fill="var(--sage)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Achievements" fill="var(--gold)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <Card className="p-5 sm:p-6">
            <SectionTitle title="Progress snapshot" subtitle="Computed live from your entries" />
            <div className="space-y-4">
              {[
                ['Academic syllabus', syllabus.pct],
                ['Weekly composite', weekly.composite],
                ['Project completion', projectAvg],
                ['Research output', research.pct],
                ['German pathway', german.overallPct],
                ['Skill target progress', Math.round((skills.current / (skills.target || 1)) * 100)],
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1.5"><span className="text-muted">{label}</span><span className="font-mono">{Math.max(0, Math.min(100, value))}%</span></div>
                  <ProgressBar value={value} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {analyticsTab === 'Learning' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <ChartCard title="Skills: current vs target" subtitle="Average self-assessed level by category (0–5)">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillSeries} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 10 }} />
                <YAxis domain={[0, 5]} tick={{ fill: 'var(--faint)', fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Current" fill="var(--sage)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Target" fill="var(--gold)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="German: words & grammar by level" subtitle="Only what you marked learned or done">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={levelsSeries} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="level" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--faint)', fontSize: 10 }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Words" fill="var(--sage)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Grammar" fill="var(--silver)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="German practice by skill" subtitle="Minutes logged in listening, speaking, reading and writing">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={germanSkillSeries} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 10 }} />
                <YAxis tick={{ fill: 'var(--faint)', fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="Minutes" fill="var(--gold)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <Card className="p-5 sm:p-6">
            <SectionTitle title="Research progress" subtitle="Undergraduate research output" />
            <div className="grid grid-cols-2 gap-3 mb-5">
              <Stat label="Papers" value={research.papers} />
              <Stat label="Experiments" value={research.experiments} />
              <Stat label="Topics" value={research.topics} />
              <Stat label="Milestones" value={`${research.done}/${research.total}`} />
            </div>
            <ProgressBar value={research.pct} />
          </Card>
        </div>
      )}

      {analyticsTab === 'Projects & Career' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <ChartCard title="Project completion" subtitle="From checklists or your manual progress override">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectSeries} margin={{ top: 8, right: 8, left: -24, bottom: 20 }}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 9 }} angle={-15} textAnchor="end" height={50} />
                <YAxis domain={[0, 100]} tick={{ fill: 'var(--faint)', fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="Progress" fill="var(--sage)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Application status breakdown" subtitle="Internships, universities, programmes and scholarships">
            {appSeries.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-muted">Add applications to see this chart.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={appSeries} dataKey="value" nameKey="name" innerRadius={55} outerRadius={88} paddingAngle={3}>
                    {appSeries.map((_, i) => <Cell key={i} fill={['var(--sage)', 'var(--gold)', 'var(--silver)', 'var(--faint)'][i % 4]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
          <Card className="p-5 sm:p-6 lg:col-span-2">
            <SectionTitle title="Habit check-ins · last 30 days" subtitle="A visual record of days you showed up" />
            <div className="flex flex-wrap gap-1.5">
              {days.map((iso) => {
                const n = (data.habitLog[iso] || []).length
                const max = Math.max(1, data.habits.length)
                return (
                  <div key={iso} title={`${iso}: ${n}/${data.habits.length} habits`} className="w-7 h-7 rounded-lg border border-line flex flex-col items-center justify-center" style={{ background: n ? `color-mix(in srgb, var(--sage) ${Math.max(18, Math.round((n / max) * 100))}%, transparent)` : 'var(--elevated)' }}>
                    <span className="text-[9px] font-mono">{Number(iso.slice(8))}</span>
                  </div>
                )
              })}
            </div>
            <Badge className="mt-4">Today: {toISO(new Date())}</Badge>
          </Card>
        </div>
      )}

      {analyticsTab === 'Movement' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <ChartCard title="Movement minutes · last 14 days" subtitle="Only sessions you logged in Exercise">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={exSeries} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'var(--faint)', fontSize: 10 }} />
                <YAxis tick={{ fill: 'var(--faint)', fontSize: 10 }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="Minutes" fill="var(--sage)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <Card className="p-5 sm:p-6">
            <SectionTitle title="This week's movement" subtitle="Your logged sessions vs your own target" />
            <div className="grid grid-cols-2 gap-3 mb-5">
              <Stat label="Sessions" value={`${exWorkouts.length}/${exGoal}`} />
              <Stat label="Minutes" value={exMinutes} />
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1.5"><span className="text-muted">Weekly sessions</span><span className="font-mono">{Math.min(100, Math.round((exWorkouts.length / Math.max(1, exGoal)) * 100))}%</span></div>
                <ProgressBar value={Math.min(100, Math.round((exWorkouts.length / Math.max(1, exGoal)) * 100))} />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1.5"><span className="text-muted">Weekly minutes goal</span><span className="font-mono">{Math.min(100, Math.round((exMinutes / Math.max(1, Number(data.exercise?.goals?.minutesPerWeek) || 1)) * 100))}%</span></div>
                <ProgressBar value={Math.min(100, Math.round((exMinutes / Math.max(1, Number(data.exercise?.goals?.minutesPerWeek) || 1)) * 100))} tone="gold" />
              </div>
            </div>
            <div className="mt-5 pt-4 border-t border-line flex items-center gap-2 text-xs text-sage"><Dumbbell size={14} /> Edit targets and personal records in the Exercise section.</div>
          </Card>
        </div>
      )}

      {analyticsTab === '2027 Annual Review' && (
        <Card className="p-5 sm:p-6">
          <SectionTitle
            title="2027 Annual Review"
            subtitle="Write your own year in review — saved automatically"
            action={<button type="button" className="btn" onClick={generateDraft}><Sparkles size={14} /> Draft from my data</button>}
          />
          <p className="text-xs text-muted mb-5 leading-relaxed">"Draft from my data" only summarises facts you have entered; it never invents achievements or results. Edit everything freely.</p>
          <div className="grid gap-5 md:grid-cols-2">
            {reviewFields.map(([key, label]) => (
              <Field key={key} label={label} type="textarea" rows={4} value={data.annualReview[key] || ''} onChange={(v) => setNested('annualReview', key, v)} placeholder={`Document your ${label.toLowerCase()} for 2027…`} />
            ))}
          </div>
          <div className="mt-5 pt-4 border-t border-line flex items-center gap-2 text-xs text-sage"><Globe2 size={14} /> Saved locally with the rest of your dashboard.</div>
        </Card>
      )}
    </div>
  )
}
