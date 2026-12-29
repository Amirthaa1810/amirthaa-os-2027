import { BarChart3, BookOpen, CalendarDays, Code2, Compass, Dumbbell, FlaskConical, Globe2, HeartHandshake, LayoutDashboard, Settings2, Sparkles, Target } from 'lucide-react'

export const NAV_GROUPS = [
  {
    group: 'Overview',
    items: [
      { id: 'home', label: 'Home', icon: LayoutDashboard },
      { id: 'calendar', label: 'Calendar & Tasks', icon: CalendarDays },
      { id: 'analytics', label: 'Analytics & Review', icon: BarChart3 },
    ],
  },
  {
    group: 'Build',
    items: [
      { id: 'academics', label: 'Academic Centre', icon: BookOpen },
      { id: 'skills', label: 'Technical Skills', icon: Code2 },
      { id: 'projects', label: 'Projects & Hackathons', icon: Sparkles },
      { id: 'research', label: 'Research Lab', icon: FlaskConical },
    ],
  },
  {
    group: 'Horizon',
    items: [
      { id: 'german', label: 'German Language', icon: Compass },
      { id: 'international', label: 'MS Abroad & Career', icon: Globe2 },
    ],
  },
  {
    group: 'Self',
    items: [
      { id: 'personal', label: 'Personal Development', icon: HeartHandshake },
      { id: 'exercise', label: 'Exercise', icon: Dumbbell },
      { id: 'habits', label: 'Habits & Side Quests', icon: Target },
    ],
  },
  {
    group: 'System',
    items: [{ id: 'settings', label: 'Settings & Data', icon: Settings2 }],
  },
]

export const ALL_NAV = NAV_GROUPS.flatMap((g) => g.items)
