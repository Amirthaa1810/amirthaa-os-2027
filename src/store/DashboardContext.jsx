import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createInitialData, uid } from '../data/initialData'
import { DashboardContext } from './context'

const STORAGE_KEY = 'amirthaa-os-2027-data-v1'
const THEME_KEY = 'amirthaa-os-2027-theme'

function hydrate(raw) {
  const base = createInitialData()
  if (!raw || typeof raw !== 'object') return base
  const merged = { ...base }
  for (const key of Object.keys(base)) {
    const incoming = raw[key]
    if (incoming === undefined) continue
    if (
      typeof base[key] === 'object' &&
      !Array.isArray(base[key]) &&
      base[key] !== null &&
      typeof incoming === 'object' &&
      !Array.isArray(incoming) &&
      incoming !== null
    ) {
      merged[key] = { ...base[key], ...incoming }
    } else if (Array.isArray(base[key])) {
      merged[key] = Array.isArray(incoming) ? incoming : base[key]
    } else {
      merged[key] = incoming
    }
  }
  return merged
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? hydrate(JSON.parse(saved)) : createInitialData()
  } catch {
    return createInitialData()
  }
}

export function DashboardProvider({ children }) {
  const [data, setData] = useState(loadData)
  const dataRef = useRef(data)
  const [storageError, setStorageError] = useState('')
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) || 'light'
    } catch {
      return 'light'
    }
  })
  const [toasts, setToasts] = useState([])

  const commit = useCallback((updater) => {
    const next = typeof updater === 'function' ? updater(dataRef.current) : updater
    dataRef.current = next
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setStorageError('')
    } catch (err) {
      setStorageError('Could not save to localStorage. Export your data as a backup.')
      console.error(err)
    }
    setData(next)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const chooseTheme = useCallback((next) => {
    setTheme(next)
    document.documentElement.setAttribute('data-theme', next)
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      /* ignore */
    }
  }, [])

  const notify = useCallback((message, type = 'success') => {
    const id = uid()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3600)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const setSection = useCallback((section, updater) => {
    commit((prev) => ({ ...prev, [section]: typeof updater === 'function' ? updater(prev[section]) : updater }))
  }, [commit])

  const setNested = useCallback((section, field, value) => {
    commit((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }))
  }, [commit])

  const addItem = useCallback((section, item) => {
    commit((prev) => ({
      ...prev,
      [section]: [{ ...item, id: item.id || uid() }, ...(Array.isArray(prev[section]) ? prev[section] : [])],
    }))
  }, [commit])

  const updateItem = useCallback((section, id, patch) => {
    commit((prev) => ({
      ...prev,
      [section]: (prev[section] || []).map((item) =>
        item.id === id ? (typeof patch === 'function' ? patch(item) : { ...item, ...patch }) : item,
      ),
    }))
  }, [commit])

  const deleteItem = useCallback((section, id) => {
    commit((prev) => ({
      ...prev,
      [section]: (prev[section] || []).filter((item) => item.id !== id),
    }))
  }, [commit])

  const toggleHabit = useCallback((date, habitId) => {
    commit((prev) => {
      const existing = prev.habitLog[date] || []
      const next = existing.includes(habitId)
        ? existing.filter((h) => h !== habitId)
        : [...existing, habitId]
      return { ...prev, habitLog: { ...prev.habitLog, [date]: next } }
    })
  }, [commit])

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const stamp = new Date().toISOString().slice(0, 10)
    a.href = url
    a.download = `amirthaa-os-2027-backup-${stamp}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    notify('Dashboard backup downloaded.')
  }, [data, notify])

  const importData = useCallback((file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('Invalid file format')
        }
        commit(hydrate(parsed))
        notify('Dashboard data imported successfully.')
      } catch {
        notify('Import failed: choose a valid AMIRTHAA OS JSON backup.', 'error')
      }
    }
    reader.onerror = () => notify('Could not read that file.', 'error')
    reader.readAsText(file)
  }, [commit, notify])

  const resetData = useCallback(() => {
    commit(createInitialData())
    notify('Sample data and initial profile restored.')
  }, [commit, notify])

  const clearAllData = useCallback(() => {
    const blank = createInitialData()
    const keysToEmpty = [
      'achievements', 'goals', 'schedule', 'tasks', 'subjects', 'syllabus', 'assignments',
      'exams', 'labRecords', 'previousPapers', 'studySessions', 'revisionDates', 'weakTopics',
      'semesterCalculator', 'skills', 'projects', 'hackathons', 'researchTopics',
      'researchQuestions', 'papers', 'experiments', 'conferences', 'universities',
      'internships', 'intlProgrammes', 'fundedOpportunities', 'scholarships',
      'interviewPrep', 'sideQuests',
    ]
    const empty = { ...blank }
    keysToEmpty.forEach((k) => { empty[k] = [] })
    empty.habitLog = {}
    empty.dailyPlanning = {}
    empty.researchMilestones = []
    empty.resumeChecklist = []
    empty.personal = Object.fromEntries(Object.keys(blank.personal).map((k) => [k, []]))
    empty.german = { ...blank.german, vocab: [], grammar: [], practice: [], quizzes: [], studyLog: [] }
    empty.exercise = { ...blank.exercise, workouts: [], weeklyPlan: [], personalRecords: [], notes: '' }
    empty.annualReview = Object.fromEntries(Object.keys(blank.annualReview).map((k) => [k, '']))
    empty.mentor = Object.fromEntries(Object.keys(blank.mentor).map((k) => [k, '']))
    commit(empty)
    notify('All entries cleared. Profile and settings kept.')
  }, [commit, notify])

  const value = useMemo(
    () => ({
      data,
      setData: commit,
      theme,
      setTheme: chooseTheme,
      toasts,
      notify,
      dismissToast,
      storageError,
      setSection,
      setNested,
      addItem,
      updateItem,
      deleteItem,
      toggleHabit,
      exportData,
      importData,
      resetData,
      clearAllData,
    }),
    [data, commit, theme, chooseTheme, toasts, notify, dismissToast, storageError, setSection, setNested, addItem, updateItem, deleteItem, toggleHabit, exportData, importData, resetData, clearAllData],
  )

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
}
