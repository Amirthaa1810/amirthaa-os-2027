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

function parseHash(hash) {
  const [page, sub] = String(hash || window.location.hash).replace(/^#/, '').split('/')
  return { page: VALID_PAGES.includes(page) ? page : 'home', sub: sub || '' }
}

function Shell() {
  const [route, setRoute] = useState(() => parseHash())

  useEffect(() => {
    const onHash = () => setRoute(parseHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const navigate = (id) => {
    setRoute(parseHash(`#${id}`))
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
  const Page = pages[route.page] || Home

  return (
    <Layout activePage={route.page} onNavigate={navigate}>
      <Page key={route.page === 'settings' ? route.sub : undefined} onNavigate={navigate} initialTab={route.sub} />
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
