import { useRef, useState } from 'react'
import { Copy, Database, Download, KeyRound, Moon, RotateCcw, ShieldCheck, Sun, Trash2, Upload } from 'lucide-react'
import { useDashboard } from '../store/context'
import { CollectionEditor } from '../components/CollectionEditor'
import { Badge, Card, ConfirmDialog, Field, PageHeader, SectionTitle, Tabs } from '../components/ui'

export default function Settings() {
  const { data, theme, setTheme, setNested, exportData, importData, resetData, clearAllData, storageError, notify } = useDashboard()
  const [tab, setTab] = useState('profile')
  const [confirm, setConfirm] = useState(null)
  const [backupText, setBackupText] = useState('')
  const fileRef = useRef(null)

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
            <p className="text-xs text-muted mt-4 leading-relaxed">Data lives only in each device's browser, so changes on your laptop do not appear on your phone automatically. Copy/paste or export/import a backup to move everything. Importing replaces the current dashboard with the backup.</p>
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
            <SectionTitle title="Privacy" subtitle="Your data stays on your device" action={<ShieldCheck size={18} className="text-sage" />} />
            <ul className="text-xs text-muted space-y-2.5 leading-relaxed list-disc pl-4">
              <li>No account, no server, no paid backend, no tracking. All records live in your browser's localStorage.</li>
              <li>Private journal entries and reflections are stored in the same local file — use a device with appropriate screen lock if shared.</li>
              <li>Google Fonts are loaded from Google's CDN for typography; remove the font link in <code className="font-mono">index.html</code> if you prefer fully offline fonts.</li>
              <li>Clearing site data or using a different browser will remove local data unless you exported a JSON backup.</li>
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
        onConfirm={() => (confirm === 'reset' ? resetData() : clearAllData())}
        title={confirm === 'reset' ? 'Reset to initial data?' : 'Clear all entries?'}
        message={confirm === 'reset' ? 'This replaces everything currently saved with the original 2027 setup.' : 'This deletes your tasks, subjects, skills, projects, research, German logs, exercise logs, habits, journal and all other entries. Export a backup first if you might want them back.'}
      />
    </div>
  )
}
