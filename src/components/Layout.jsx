import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronRight, Cloud, CloudOff, Loader2, Menu, Moon, Plus, Sun, X } from 'lucide-react'
import { useDashboard } from '../store/context'
import { CATEGORIES, PRIORITIES } from '../data/initialData'
import { ALL_NAV, NAV_GROUPS } from '../data/navigation'
import { formatLongDate, toISO } from '../utils/date'
import { Field, Modal, SearchInput } from './ui'

export function Layout({ activePage, onNavigate, children }) {
  const { data, theme, setTheme, addItem, notify, toasts, dismissToast, storageError, sync } = useDashboard()
  const [drawer, setDrawer] = useState(false)
  const [quickAdd, setQuickAdd] = useState(false)
  const [quickForm, setQuickForm] = useState({})
  const [globalQuery, setGlobalQuery] = useState('')
  const [searchFocus, setSearchFocus] = useState(false)
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(t)
  }, [])

  const navigate = (id) => {
    onNavigate(id)
    setDrawer(false)
    setGlobalQuery('')
    setSearchFocus(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase()
    if (!q) return []
    const out = []
    const push = (label, sub, page) => out.push({ label, sub, page })
    data.tasks.forEach((t) => t.title.toLowerCase().includes(q) && push(t.title, `Task · ${t.category}`, 'calendar'))
    data.subjects.forEach((s) => (s.name + s.code).toLowerCase().includes(q) && push(s.name, `Subject · ${s.code}`, 'academics'))
    data.skills.forEach((s) => s.name.toLowerCase().includes(q) && push(s.name, `Skill · ${s.category}`, 'skills'))
    data.projects.forEach((p) => p.title.toLowerCase().includes(q) && push(p.title, 'Project', 'projects'))
    data.goals.forEach((g) => g.title.toLowerCase().includes(q) && push(g.title, `Goal · ${g.area}`, 'home'))
    data.researchTopics.forEach((r) => r.title.toLowerCase().includes(q) && push(r.title, 'Research topic', 'research'))
    data.papers.forEach((p) => p.title.toLowerCase().includes(q) && push(p.title, 'Paper', 'research'))
    data.universities.forEach((u) => u.name.toLowerCase().includes(q) && push(u.name, 'University', 'international'))
    data.german.vocab.forEach((v) => v.word.toLowerCase().includes(q) && push(v.word, `German · ${v.meaning}`, 'german'))
    const workouts = data.exercise?.workouts || []
    workouts.forEach((w) => (w.notes || w.type || '').toLowerCase().includes(q) && push(w.notes || w.type, `Exercise · ${w.type} · ${w.durationMin} min`, 'exercise'))
    return out.slice(0, 8)
  }, [globalQuery, data])

  const submitQuick = (e) => {
    e.preventDefault()
    const title = (quickForm.title || '').trim()
    if (!title) return
    addItem('tasks', {
      title,
      notes: quickForm.notes || '',
      category: quickForm.category || 'Personal',
      priority: quickForm.priority || 'Medium',
      dueDate: quickForm.dueDate || toISO(new Date()),
      dueTime: '',
      completed: false,
      createdAt: new Date().toISOString(),
    })
    notify('Task added.')
    setQuickAdd(false)
    setQuickForm({})
  }

  const currentNav = ALL_NAV.find((n) => n.id === activePage)
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening'

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="px-5 pt-6 pb-5 border-b border-line">
        <button type="button" onClick={() => navigate('home')} className="text-left group">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-sage text-sage-ink font-display text-xl font-bold flex items-center justify-center">A</span>
            <div>
              <div className="font-display text-xl font-semibold leading-none tracking-tight group-hover:text-sage transition-colors">AMIRTHAA OS</div>
              <div className="text-[10px] uppercase tracking-[0.28em] text-faint mt-1">2027 · Personal Command Centre</div>
            </div>
          </div>
        </button>
        <p className="text-[11px] italic text-muted mt-4 leading-relaxed font-display text-base not-italic">Learn. Build. Research. Explore. Become.</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Main navigation">
        {NAV_GROUPS.map((g) => (
          <div key={g.group}>
            <div className="px-3 mb-2 text-[10px] uppercase tracking-[0.2em] text-faint font-semibold">{g.group}</div>
            <div className="space-y-0.5">
              {g.items.map((item) => {
                const Icon = item.icon
                const active = activePage === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                      active ? 'bg-sage text-sage-ink font-semibold shadow-sm' : 'text-muted hover:text-ink hover:bg-elevated'
                    }`}
                  >
                    <Icon size={17} strokeWidth={1.8} />
                    <span className="truncate">{item.label}</span>
                    {active && <ChevronRight size={14} className="ml-auto opacity-70" />}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-line">
        <div className="card-soft p-3.5">
          <div className="text-[10px] uppercase tracking-[0.18em] text-faint font-semibold">Degree & Target</div>
          <div className="text-xs text-muted mt-1.5 leading-relaxed">
            {data.profile.degree} · Class of {data.profile.graduationYear}
          </div>
          <div className="flex items-center justify-between mt-2.5 text-xs">
            <span className="text-faint">CGPA</span>
            <span className="font-mono text-sage font-medium">{data.profile.currentCgpa} → {data.profile.targetCgpa}</span>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex bg-canvas">
      <aside className="hidden lg:block w-[262px] shrink-0 border-r border-line sticky top-0 h-screen bg-surface/60">{sidebar}</aside>

      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="absolute inset-0 bg-black/60 overlay-in" onClick={() => setDrawer(false)} />
          <aside className="relative z-10 w-[270px] max-w-[85vw] bg-surface border-r border-line h-full modal-in">
            <button type="button" className="absolute top-4 right-3 btn btn-ghost px-2 py-2" onClick={() => setDrawer(false)} aria-label="Close menu"><X size={17} /></button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 backdrop-blur-xl bg-canvas/85 border-b border-line">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-3">
            <button type="button" className="btn btn-ghost px-2 py-2 lg:hidden" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu size={19} /></button>
            <div className="hidden xl:block min-w-0">
              <div className="text-[11px] uppercase tracking-[0.18em] text-faint">{greeting}, {data.profile.name}</div>
              <div className="text-xs text-muted">{formatLongDate(now)}</div>
            </div>

            <div className="relative flex-1 max-w-sm ml-auto">
              <SearchInput
                value={globalQuery}
                onChange={setGlobalQuery}
                placeholder="Search everything…"
                onFocus={() => setSearchFocus(true)}
                onBlur={() => setTimeout(() => setSearchFocus(false), 160)}
              />
              {searchFocus && globalQuery.trim() && (
                <div className="absolute top-full mt-2 left-0 right-0 card p-1.5 z-40 max-h-80 overflow-y-auto">
                  {searchResults.length === 0 ? (
                    <div className="text-xs text-muted px-3 py-3">No matches for “{globalQuery}”</div>
                  ) : searchResults.map((r, i) => (
                    <button key={i} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => navigate(r.page)} className="w-full text-left px-3 py-2 rounded-lg hover:bg-elevated transition-colors">
                      <div className="text-sm font-medium truncate">{r.label}</div>
                      <div className="text-[11px] text-faint">{r.sub}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className={`pill shrink-0 ${sync.status === 'error' ? 'text-danger' : sync.status === 'synced' || sync.status === 'syncing' ? 'text-sage' : ''}`}
              onClick={() => navigate('settings/cloud')}
              aria-label="Cloud sync settings"
              title={sync.status === 'synced' ? `Synced${sync.email ? ` as ${sync.email}` : ''}` : sync.message || 'Set up automatic cloud sync'}
            >
              {sync.status === 'syncing' ? <Loader2 size={13} className="animate-spin" />
                : sync.status === 'synced' ? <Check size={13} />
                  : sync.status === 'error' ? <CloudOff size={13} />
                    : <Cloud size={13} />}
              <span className="hidden sm:inline">
                {sync.status === 'synced' ? 'Synced'
                  : sync.status === 'syncing' ? 'Syncing…'
                    : sync.status === 'error' ? 'Sync error'
                      : sync.status === 'signed-out' ? 'Sign in to sync'
                        : 'Set up sync'}
              </span>
            </button>
            <button type="button" className="btn btn-ghost px-2.5 py-2.5" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme" title="Toggle theme">
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button type="button" className="btn btn-primary" onClick={() => { setQuickForm({ dueDate: toISO(new Date()), category: 'Academics', priority: 'Medium' }); setQuickAdd(true) }}>
              <Plus size={16} /> <span className="hidden sm:inline">Quick add</span>
            </button>
          </div>
          {storageError && <div className="px-6 py-2 text-xs text-danger bg-danger/10 text-center">{storageError}</div>}
        </header>

        <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
          {children}
        </main>

        <footer className="px-6 py-5 border-t border-line text-[11px] text-faint flex flex-wrap items-center justify-between gap-2 max-w-[1400px] w-full mx-auto">
          <span>AMIRTHAA OS — 2027 · Learn. Build. Research. Explore. Become.</span>
          <span>{currentNav?.label} · {sync.status === 'synced' ? 'Synced across devices' : 'Stored locally on this device'}</span>
        </footer>
      </div>

      <Modal open={quickAdd} onClose={() => setQuickAdd(false)} title="Quick add task" subtitle="Capture it now, organise it later.">
        <form onSubmit={submitQuick} className="space-y-4">
          <Field label="Task" value={quickForm.title} onChange={(v) => setQuickForm((s) => ({ ...s, title: v }))} placeholder="What needs doing?" required autoFocus />
          <div className="grid sm:grid-cols-3 gap-3">
            <Field label="Category" type="select" options={CATEGORIES} value={quickForm.category} onChange={(v) => setQuickForm((s) => ({ ...s, category: v }))} />
            <Field label="Priority" type="select" options={PRIORITIES} value={quickForm.priority} onChange={(v) => setQuickForm((s) => ({ ...s, priority: v }))} />
            <Field label="Due date" type="date" value={quickForm.dueDate} onChange={(v) => setQuickForm((s) => ({ ...s, dueDate: v }))} />
          </div>
          <Field label="Notes" type="textarea" rows={2} value={quickForm.notes} onChange={(v) => setQuickForm((s) => ({ ...s, notes: v }))} placeholder="Optional details" />
          <div className="flex justify-end gap-2 pt-3 border-t border-line">
            <button type="button" className="btn" onClick={() => setQuickAdd(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary"><Plus size={14} /> Add task</button>
          </div>
        </form>
      </Modal>

      <div className="fixed bottom-5 right-5 z-50 space-y-2 max-w-xs">
        {toasts.map((t) => (
          <div key={t.id} className={`card px-4 py-3 text-xs flex items-center justify-between gap-3 shadow-lg ${t.type === 'error' ? 'text-danger' : 'text-ink'}`}>
            <span>{t.message}</span>
            <button type="button" onClick={() => dismissToast(t.id)} className="text-faint hover:text-ink" aria-label="Dismiss">✕</button>
          </div>
        ))}
      </div>
    </div>
  )
}
