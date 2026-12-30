import { useRef, useState } from 'react'
import { Check, Cloud, Copy, Database, Download, KeyRound, LogOut, Moon, RefreshCw, RotateCcw, ShieldCheck, Sun, Trash2, Upload } from 'lucide-react'
import { useDashboard } from '../store/context'
import { CollectionEditor } from '../components/CollectionEditor'
import { Badge, Card, ConfirmDialog, Field, PageHeader, SectionTitle, Tabs } from '../components/ui'
import { SCHEMA_SQL } from '../utils/sync'

export default function Settings({ initialTab }) {
  const { data, theme, setTheme, setNested, exportData, importData, resetData, clearAllData, storageError, notify, sync } = useDashboard()
  const [tab, setTab] = useState(initialTab === 'cloud' ? 'cloud' : 'profile')
  const [confirm, setConfirm] = useState(null)
  const [backupText, setBackupText] = useState('')
  const [urlInput, setUrlInput] = useState(sync.config?.url || '')
  const [keyInput, setKeyInput] = useState(sync.config?.anonKey || '')
  const [authEmail, setAuthEmail] = useState(sync.email || '')
  const [authPassword, setAuthPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [busy, setBusy] = useState('')
  const fileRef = useRef(null)

  const runSyncAction = async (name, action) => {
    setBusy(name)
    setAuthError('')
    try {
      await action()
    } catch (err) {
      setAuthError(err?.message || 'Something went wrong. Check your details and try again.')
    } finally {
      setBusy('')
    }
  }

  const syncStatus = {
    off: { label: 'Not set up', tone: 'neutral' },
    'signed-out': { label: 'Sign in to sync', tone: 'gold' },
    syncing: { label: 'Syncing…', tone: 'gold' },
    synced: { label: 'Synced', tone: 'sage' },
    error: { label: 'Sync error', tone: 'danger' },
  }[sync.status] || { label: 'Not set up', tone: 'neutral' }

  const totalEntries = [
    'tasks', 'subjects', 'syllabus', 'assignments', 'exams', 'labRecords', 'previousPapers',
    'studySessions', 'revisionDates', 'skills', 'projects', 'hackathons', 'researchTopics',
    'papers', 'experiments', 'universities', 'internships', 'scholarships', 'sideQuests',
    'achievements', 'goals',
  ].reduce((n, key) => n + (data[key]?.length || 0), 0) + (
    (data.exercise?.workouts?.length || 0) +
    (data.exercise?.weeklyPlan?.length || 0) +
    (data.exercise?.personalRecords?.length || 0)
  )

  return (
    <div className="animate-in">
      <PageHeader
        eyebrow="Settings & data"
        title="Your system"
        description="Profile, goals, appearance and full control over your local data."
      />

      <Tabs className="mb-6" active={tab} onChange={setTab} tabs={[
        { id: 'profile', label: 'Profile & Goals' },
        { id: 'cloud', label: 'Cloud Sync' },
        { id: 'data', label: 'Data & Backups' },
        { id: 'privacy', label: 'Privacy & Integrations' },
      ]} />

      {tab === 'profile' && (
        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <SectionTitle title="Personal profile" subtitle="Shown across your dashboard — all editable" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="Name" value={data.profile.name} onChange={(v) => setNested('profile', 'name', v)} />
              <Field label="College" value={data.profile.college} onChange={(v) => setNested('profile', 'college', v)} full />
              <Field label="Degree" value={data.profile.degree} onChange={(v) => setNested('profile', 'degree', v)} />
              <Field label="Graduation year" type="number" min="2020" max="2040" value={data.profile.graduationYear} onChange={(v) => setNested('profile', 'graduationYear', v)} />
              <Field label="Current CGPA" type="number" min="0" max="10" step="0.01" value={data.profile.currentCgpa} onChange={(v) => setNested('profile', 'currentCgpa', v)} hint="Enter your official CGPA only" />
              <Field label="Target CGPA" type="number" min="0" max="10" step="0.01" value={data.profile.targetCgpa} onChange={(v) => setNested('profile', 'targetCgpa', v)} />
              <Field label="College start" type="time" value={data.profile.collegeStart} onChange={(v) => setNested('profile', 'collegeStart', v)} />
              <Field label="College end" type="time" value={data.profile.collegeEnd} onChange={(v) => setNested('profile', 'collegeEnd', v)} />
              <Field label="Weekly study target (hours)" type="number" min="0" max="100" value={data.profile.weeklyStudyTargetHours} onChange={(v) => setNested('profile', 'weeklyStudyTargetHours', v)} />
              <Field label="Daily German goal (minutes)" type="number" min="0" max="480" value={data.profile.dailyGermanGoalMin} onChange={(v) => setNested('profile', 'dailyGermanGoalMin', v)} />
              <div className="sm:col-span-2 lg:col-span-3"><Field label="Personal intention" value={data.profile.oneLineIntention} onChange={(v) => setNested('profile', 'oneLineIntention', v)} /></div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <SectionTitle title="Appearance" subtitle="Blush daylight or midnight plum" />
            <div className="flex gap-2">
              <button type="button" className={`btn ${theme === 'dark' ? 'btn-primary' : ''}`} onClick={() => setTheme('dark')}><Moon size={15} /> Dark mode</button>
              <button type="button" className={`btn ${theme === 'light' ? 'btn-primary' : ''}`} onClick={() => setTheme('light')}><Sun size={15} /> Light mode</button>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <SectionTitle title="Major goals" subtitle="Your 2027 ambitions — mark done as you achieve them" />
            <CollectionEditor
              section="goals"
              titleField="title"
              subtitleField="notes"
              badgeField="status"
              dateField="targetDate"
              addLabel="Add goal"
              cardLayout={false}
              emptyDescription="Add a goal to track it here and on Home."
              filters={[{ key: 'area', label: 'Area', options: ['Academics', 'Technical', 'Career', 'International', 'German', 'Personal'] }, { key: 'status', label: 'Status', options: ['Active', 'Done', 'Paused'] }]}
              fields={[
                { key: 'title', label: 'Goal', required: true, full: true },
                { key: 'area', label: 'Area', type: 'select', options: ['Academics', 'Technical', 'Career', 'International', 'German', 'Personal'] },
                { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Done', 'Paused'], default: 'Active' },
                { key: 'targetDate', label: 'Target date', type: 'date' },
                { key: 'notes', label: 'Notes', type: 'textarea', rows: 2, full: true },
              ]}
            />
          </Card>
        </div>
      )}

      {tab === 'cloud' && (
        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <SectionTitle
              title="Automatic cloud sync"
              subtitle="Your laptop and phone stay updated by themselves — no copying or pasting"
              action={<Cloud size={18} className="text-sage" />}
            />
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Badge tone={syncStatus.tone}>{syncStatus.label}</Badge>
              {sync.email && <Badge>{sync.email}</Badge>}
            </div>
            <p className="text-xs text-muted leading-relaxed">
              Set this up once with a free Supabase project, then sign in with the same email and password on both devices.
              Changes on either device appear on the other within seconds. Your data stays in your own private cloud database,
              protected by your login.
            </p>
            {(sync.message || sync.status === 'error') && (
              <p className={`text-xs mt-3 leading-relaxed ${sync.status === 'error' ? 'text-danger' : 'text-sage'}`}>
                {sync.message || 'Could not reach the sync server. Check your project URL, anon key and internet connection.'}
              </p>
            )}
            {sync.config && (
              <div className="flex flex-wrap gap-2.5 mt-4">
                <button type="button" className="btn btn-primary" disabled={busy === 'syncNow'} onClick={() => runSyncAction('syncNow', sync.syncNow)}>
                  <RefreshCw size={15} className={busy === 'syncNow' ? 'animate-spin' : ''} /> Sync now
                </button>
                {sync.email && (
                  <button type="button" className="btn" disabled={busy === 'signOut'} onClick={() => runSyncAction('signOut', sync.signOut)}>
                    <LogOut size={15} /> Sign out
                  </button>
                )}
                <button type="button" className="btn btn-danger" disabled={busy === 'disconnect'} onClick={() => setConfirm('disconnect')}>
                  Disconnect sync
                </button>
              </div>
            )}
            {sync.lastSyncedAt && (
              <p className="text-[11px] text-faint mt-3">Last synced: {new Date(sync.lastSyncedAt).toLocaleString()}</p>
            )}
          </Card>

          {authError && <p className="text-xs text-danger px-1 -mt-3 leading-relaxed">{authError}</p>}

          <Card className="p-5 sm:p-6">
            <SectionTitle title="Step 1 · Connect your free cloud project" subtitle="One-time setup — takes about 2 minutes" />
            <ol className="text-xs text-muted space-y-2.5 leading-relaxed list-decimal pl-5 mb-5">
              <li>Create a free account and project at <a href="https://supabase.com" target="_blank" rel="noreferrer noopener" className="text-sage underline underline-offset-4">supabase.com</a> (any project name; pick the region closest to you).</li>
              <li>Open <strong>SQL Editor → New query</strong>, paste the setup SQL below and click <strong>Run</strong>.</li>
              <li>Open <strong>Project Settings → API</strong> and copy your <strong>Project URL</strong> and <strong>anon public</strong> key into the boxes below, then click <strong>Save sync details</strong>.</li>
              <li>Open <strong>Authentication → Providers → Email</strong> and switch <strong>Confirm email</strong> off so sign-in works instantly (or confirm the email link Supabase sends you).</li>
            </ol>
            <details className="mb-5">
              <summary className="text-xs font-semibold text-sage cursor-pointer select-none">Show / copy setup SQL</summary>
              <div className="mt-3">
                <button type="button" className="btn mb-2" onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(SCHEMA_SQL)
                    notify('Setup SQL copied — paste it in Supabase SQL Editor.')
                  } catch {
                    notify('Clipboard unavailable — select and copy the SQL below.', 'error')
                  }
                }}><Copy size={14} /> Copy setup SQL</button>
                <pre className="field font-mono text-[11px] overflow-x-auto whitespace-pre-wrap leading-relaxed">{SCHEMA_SQL}</pre>
              </div>
            </details>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Project URL" value={urlInput} onChange={setUrlInput} placeholder="https://your-project.supabase.co" hint="Project Settings → API → Project URL" />
              <Field label="Anon public key" type="password" value={keyInput} onChange={setKeyInput} placeholder="eyJhbGciOi…" hint="Anon public key (safe to save in this browser)" />
            </div>
            <div className="flex flex-wrap gap-2.5 mt-4">
              <button type="button" className="btn btn-primary" disabled={busy === 'configure'} onClick={() => runSyncAction('configure', () => sync.configure(urlInput, keyInput))}><Check size={15} /> Save sync details</button>
            </div>
          </Card>

          {sync.config && (
            <Card className="p-5 sm:p-6">
              <SectionTitle title="Step 2 · Sign in on both devices" subtitle="Use the same email and password on your laptop and phone" action={<KeyRound size={18} className="text-gold" />} />
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Email" type="email" value={authEmail} onChange={setAuthEmail} placeholder="you@example.com" autoComplete="email" />
                <Field label="Password" type="password" value={authPassword} onChange={setAuthPassword} placeholder="Your sync password" autoComplete="current-password" />
              </div>
              <div className="flex flex-wrap gap-2.5 mt-4">
                <button type="button" className="btn btn-primary" disabled={busy === 'signIn' || !authEmail.trim() || !authPassword} onClick={() => runSyncAction('signIn', () => sync.signIn(authEmail, authPassword))}>
                  <Cloud size={15} /> Sign in & sync
                </button>
                <button type="button" className="btn" disabled={busy === 'signUp' || !authEmail.trim() || !authPassword} onClick={() => runSyncAction('signUp', () => sync.signUp(authEmail, authPassword))}>
                  Create account
                </button>
              </div>
              <p className="text-xs text-muted mt-4 leading-relaxed">Your password is sent directly to Supabase and is never stored in this app. The anon public key is designed to be public; Supabase row-level security ensures only your signed-in account can read or write your dashboard.</p>
            </Card>
          )}
        </div>
      )}

      {tab === 'data' && (
        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <SectionTitle title="Local data" subtitle="Everything is saved automatically in this browser's localStorage" action={<Database size={18} className="text-sage" />} />
            <div className="flex flex-wrap gap-2 mb-4">
              <Badge tone="sage">{totalEntries} entries recorded</Badge>
              <Badge>{Object.keys(data.habitLog || {}).length} habit days logged</Badge>
              {storageError && <Badge tone="danger">Storage warning</Badge>}
            </div>
            {storageError && <p className="text-xs text-danger mb-4">{storageError} Export a backup now.</p>}
            <div className="flex flex-wrap gap-2.5">
              <button type="button" className="btn btn-primary" onClick={exportData}><Download size={15} /> Export JSON backup</button>
              <button type="button" className="btn" onClick={() => fileRef.current?.click()}><Upload size={15} /> Import JSON backup</button>
              <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { importData(e.target.files?.[0]); e.target.value = '' }} />
              <button type="button" className="btn" onClick={async () => {
                try {
                  await navigator.clipboard.writeText(JSON.stringify(data, null, 2))
                  notify('Backup copied — paste it on your phone to import.')
                } catch {
                  notify('Clipboard unavailable here — use Export JSON backup instead.', 'error')
                }
              }}><Copy size={15} /> Copy backup text</button>
            </div>
            <div className="mt-5 pt-4 border-t border-line space-y-3">
              <Field label="Or paste backup text from another device" type="textarea" rows={3} value={backupText} onChange={setBackupText} placeholder="Paste the copied backup here…" />
              <button type="button" className="btn" disabled={!backupText.trim()} onClick={() => {
                importData(new File([backupText], 'amirthaa-os-2027-backup.json', { type: 'application/json' }))
                setBackupText('')
              }}><Upload size={15} /> Import pasted backup</button>
            </div>
            <p className="text-xs text-muted mt-4 leading-relaxed">Local backups are a fallback. For automatic laptop ↔ phone updates, set up <strong>Cloud Sync</strong> in the tab above. Importing a backup replaces the current dashboard on this device (and syncs that replacement if Cloud Sync is active).</p>
          </Card>

          <Card className="p-5 sm:p-6">
            <SectionTitle title="Reset options" subtitle="Both actions ask for confirmation" />
            <div className="flex flex-wrap gap-2.5">
              <button type="button" className="btn" onClick={() => setConfirm('reset')}><RotateCcw size={15} /> Reset to initial sample data</button>
              <button type="button" className="btn btn-danger" onClick={() => setConfirm('clear')}><Trash2 size={15} /> Clear all my entries</button>
            </div>
            <p className="text-xs text-muted mt-4 leading-relaxed">"Reset to initial sample data" restores your profile, goals, subjects, skills, projects, habits and baseline achievements as provided at setup. "Clear all my entries" keeps your profile but empties your logs.</p>
          </Card>
        </div>
      )}

      {tab === 'privacy' && (
        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <SectionTitle title="Privacy" subtitle="Local by default — cloud sync is optional" action={<ShieldCheck size={18} className="text-sage" />} />
            <ul className="text-xs text-muted space-y-2.5 leading-relaxed list-disc pl-4">
              <li>Without Cloud Sync, there is no account, server or tracking: all records live in your browser's localStorage.</li>
              <li>If you enable Cloud Sync, your dashboard is stored in your own Supabase project and protected by your email/password login with row-level security. No password is stored in this app.</li>
              <li>Private journal entries and reflections sync with your dashboard too — use a device with appropriate screen lock if shared.</li>
              <li>Google Fonts are loaded from Google's CDN for typography; remove the font link in <code className="font-mono">index.html</code> if you prefer fully offline fonts.</li>
              <li>Clearing site data or using a different browser removes local data unless you exported a JSON backup or enabled Cloud Sync.</li>
            </ul>
          </Card>
          <Card className="p-5 sm:p-6">
            <SectionTitle title="External integrations & AI" subtitle="Not connected — no fake integrations" action={<KeyRound size={18} className="text-gold" />} />
            <p className="text-xs text-muted leading-relaxed">AMIRTHAA OS works fully offline without external APIs. No AI features, scholarship feeds or university deadline syncs are active.</p>
            <p className="text-xs text-muted leading-relaxed mt-3">If you later add an AI-assisted feature, configure its API key only in a server-side environment (for example a Vercel/Cloudflare Worker environment variable or a local <code className="font-mono">.env</code> read by your own backend) and call that backend from the frontend. Never place an API key in React source code or in a <code className="font-mono">VITE_</code> variable, which is exposed in the browser bundle.</p>
            <button type="button" className="btn mt-4" onClick={() => notify('No external integrations are connected.')}>Check integration status</button>
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm === 'reset') resetData()
          else if (confirm === 'disconnect') sync.disconnect()
          else clearAllData()
        }}
        title={confirm === 'reset' ? 'Reset to initial data?' : confirm === 'disconnect' ? 'Disconnect cloud sync?' : 'Clear all entries?'}
        message={confirm === 'reset'
          ? 'This replaces everything currently saved with the original 2027 setup.'
          : confirm === 'disconnect'
            ? 'This stops automatic syncing on this device and removes your saved sync details. Your dashboard data stays on this device.'
            : 'This deletes your tasks, subjects, skills, projects, research, German logs, exercise logs, habits, journal and all other entries. Export a backup first if you might want them back.'}
      />
    </div>
  )
}
