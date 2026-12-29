import { daysUntil, lastNDays, weekdayIndex, weekDates } from './date'

export const pct = (n, d) => (d > 0 ? Math.max(0, Math.min(100, Math.round((n / d) * 100))) : 0)

export function syllabusStats(data) {
  const total = data.syllabus.length
  const done = data.syllabus.filter((s) => s.status === 'Done').length
  return { done, total, pct: pct(done, total) }
}

export function projectProgress(project) {
  const tasks = project.tasks || []
  const done = tasks.filter((t) => t.done).length
  return { done, total: tasks.length, pct: pct(done, tasks.length) }
}

export function projectAverage(data) {
  const projects = data.projects || []
  if (!projects.length) return 0
  return Math.round(projects.reduce((sum, p) => sum + (p.progress !== '' && p.progress !== undefined && Number(p.progress) > 0 ? Math.min(100, Number(p.progress)) : projectProgress(p).pct), 0) / projects.length)
}

export function studyHours(data, dates) {
  const set = new Set(dates)
  return (data.studySessions || [])
    .filter((s) => set.has(s.date))
    .reduce((sum, s) => sum + (Number(s.durationMin) || 0), 0) / 60
}

export function habitCompletionRate(data, dates) {
  const totalHabits = (data.habits || []).length
  if (!totalHabits || !dates.length) return 0
  const logs = dates.reduce((sum, d) => sum + (data.habitLog[d] || []).filter((h) => data.habits.some((x) => x.id === h)).length, 0)
  return pct(logs, totalHabits * dates.length)
}

export function skillsAverage(data) {
  const skills = data.skills || []
  if (!skills.length) return { current: 0, target: 0, pct: 0 }
  const current = skills.reduce((s, x) => s + (Number(x.currentLevel) || 0), 0) / skills.length
  const target = skills.reduce((s, x) => s + (Number(x.targetLevel) || 0), 0) / skills.length
  return { current: Math.round(current * 10) / 10, target: Math.round(target * 10) / 10, pct: pct(current, 5 * skills.length) }
}

export function germanStats(data) {
  const g = data.german || {}
  const vocab = g.vocab || []
  const learned = vocab.filter((v) => v.learned).length
  const practice = g.practice || []
  const minutes = practice.reduce((s, p) => s + (Number(p.minutes) || 0), 0)
  const log = g.studyLog || []
  const levelIndex = ['A1', 'A2', 'B1', 'B2'].indexOf(g.currentLevel)
  const levelCompletion = vocab.length ? pct(learned, vocab.length) : pct(log.length, 60)
  return {
    learned,
    vocabTotal: vocab.length,
    minutes,
    sessions: practice.length,
    levelIndex: levelIndex < 0 ? 0 : levelIndex,
    levelCompletion,
    overallPct: pct((levelIndex < 0 ? 0 : levelIndex) * 100 + levelCompletion, 400),
  }
}

export function researchStats(data) {
  const milestones = data.researchMilestones || []
  const done = milestones.filter((m) => m.done).length
  const topics = (data.researchTopics || []).length
  const papers = (data.papers || []).length
  const experiments = (data.experiments || []).length
  return { done, total: milestones.length, pct: pct(done, milestones.length), topics, papers, experiments }
}

export function upcomingDeadlines(data, horizonDays = 45) {
  const out = []
  const add = (title, date, type, page, extra = '') => {
    if (!date) return
    const diff = daysUntil(date)
    if (diff === null || diff < 0 || diff > horizonDays) return
    out.push({ title, date, type, page, extra, diff })
  }
  ;(data.tasks || []).filter((t) => !t.completed).forEach((t) => add(t.title, t.dueDate, 'Task', 'calendar', t.priority))
  ;(data.assignments || []).filter((a) => a.status !== 'Submitted').forEach((a) => add(a.title, a.dueDate, 'Assignment', 'academics', a.subjectId))
  ;(data.exams || []).forEach((e) => add(e.title, e.date, 'Exam', 'academics', e.time))
  ;(data.hackathons || []).filter((h) => h.regDeadline).forEach((h) => add(`${h.name} (registration)`, h.regDeadline, 'Hackathon', 'projects', h.submissionStatus))
  ;(data.universities || []).forEach((u) => add(`${u.name} — application`, u.deadline, 'University', 'international', u.country))
  ;(data.scholarships || []).forEach((s) => add(s.name, s.deadline, 'Scholarship', 'international', s.provider))
  ;(data.internships || []).forEach((i) => add(i.role, i.deadline, 'Internship', 'international', i.organisation))
  ;(data.revisionDates || []).filter((r) => !r.done).forEach((r) => add(`Revision: ${r.topics}`, r.date, 'Revision', 'academics'))
  return out.sort((a, b) => a.date.localeCompare(b.date))
}

export function weekTaskStats(data) {
  const dates = new Set(weekDates())
  const inWeek = (data.tasks || []).filter((t) => t.dueDate && dates.has(t.dueDate))
  const done = inWeek.filter((t) => t.completed).length
  return { done, total: inWeek.length, pct: pct(done, inWeek.length) }
}

export function weeklySummary(data) {
  const dates = weekDates()
  const tasks = weekTaskStats(data)
  const hours = Math.round(studyHours(data, dates) * 10) / 10
  const target = Number(data.profile.weeklyStudyTargetHours) || 20
  const habits = habitCompletionRate(data, dates)
  const composite = Math.round((tasks.pct + pct(hours, target) + habits) / 3)
  return { tasks, hours, target, studyPct: pct(hours, target), habits, composite }
}

export function monthlySummary(data) {
  const now = new Date()
  const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const dates = lastNDays(now.getDate())
  const tasks = (data.tasks || []).filter((t) => t.dueDate?.startsWith(prefix))
  const done = tasks.filter((t) => t.completed).length
  const goals = data.goals || []
  const goalsDone = goals.filter((g) => g.status === 'Done').length
  return {
    prefix,
    tasksDone: done,
    tasksTotal: tasks.length,
    tasksPct: pct(done, tasks.length),
    studyHours: Math.round(studyHours(data, dates) * 10) / 10,
    goalsDone,
    goalsTotal: goals.length,
    goalsPct: pct(goalsDone, goals.length),
  }
}

export function todaySchedule(data, iso) {
  const day = weekdayIndex(iso)
  const recurring = (data.schedule || []).filter((s) => s.day === ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][day])
  return recurring.sort((a, b) => String(a.time).localeCompare(String(b.time)))
}
