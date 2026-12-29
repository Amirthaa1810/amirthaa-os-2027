import { useEffect, useState } from 'react'
import { DashboardProvider } from './store/DashboardContext'
import { Layout } from './components/Layout'
import { ALL_NAV } from './data/navigation'
import Home from './pages/Home'
import Calendar from './pages/Calendar'
import Analytics from './pages/Analytics'
import Academics from './pages/Academics'
import Skills from './pages/Skills'
import Projects from './pages/Projects'
import Research from './pages/Research'
import German from './pages/German'
import International from './pages/International'
import Personal from './pages/Personal'
import Exercise from './pages/Exercise'
import Habits from './pages/Habits'
import Settings from './pages/Settings'

const VALID_PAGES = ALL_NAV.map((i) => i.id)

function initialPage() {
  const hash = window.location.hash.replace('#', '')
  return VALID_PAGES.includes(hash) ? hash : 'home'
}

function Shell() {
  const [page, setPage] = useState(initialPage)

  useEffect(() => {
    const onHash = () => setPage(initialPage())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const navigate = (id) => {
    setPage(id)
    window.location.hash = id
  }

  const pages = {
    home: Home,
    calendar: Calendar,
    analytics: Analytics,
    academics: Academics,
    skills: Skills,
    projects: Projects,
    research: Research,
    german: German,
    international: International,
    personal: Personal,
    exercise: Exercise,
    habits: Habits,
    settings: Settings,
  }
  const Page = pages[page] || Home

  return (
    <Layout activePage={page} onNavigate={navigate}>
      <Page onNavigate={navigate} />
    </Layout>
  )
}

export default function App() {
  return (
    <DashboardProvider>
      <Shell />
    </DashboardProvider>
  )
}
