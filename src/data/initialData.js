export const APP_NAME = 'AMIRTHAA OS — 2027'
export const TAGLINE = 'Learn. Build. Research. Explore. Become.'

export const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

export const todayISO = () => {
  const d = new Date()
  const off = d.getTimezoneOffset()
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10)
}

export const MESSAGES = [
  'Small, steady work compounds quietly.',
  'Depth over noise. One meaningful block at a time.',
  'Build things that are useful, then build them well.',
  'Curiosity is a discipline too.',
  'Show up today; the rest can be arranged tomorrow.',
  'Protect your attention. It is your real currency.',
  'Make space for rest as deliberately as for study.',
  'Progress is a pattern, not a mood.',
  'Ask better questions, keep better notes.',
  'Independent minds are built through independent work.',
]

export const CATEGORIES = ['Academics', 'Technical', 'Projects', 'Research', 'German', 'Career', 'Personal', 'Health']
export const PRIORITIES = ['High', 'Medium', 'Low']
export const SKILL_CATEGORIES = ['Programming', 'Cybersecurity', 'AI / ML', 'Software Development']
export const LEVEL_LABELS = ['Not started', 'Beginner', 'Intermediate', 'Advanced', 'Proficient']
export const GERMAN_LEVELS = ['A1', 'A2', 'B1', 'B2']
export const HABIT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function createInitialData() {
  return {
    version: 1,
    profile: {
      name: 'Amirthaa',
      college: 'Rajiv Gandhi College of Engineering and Technology',
      degree: 'B.Tech Computer Science',
      graduationYear: 2029,
      currentCgpa: 8.43,
      targetCgpa: 9.0,
      collegeStart: '09:00',
      collegeEnd: '16:00',
      weeklyStudyTargetHours: 20,
      dailyGermanGoalMin: 30,
      oneLineIntention: 'Learn. Build. Research. Explore. Become.',
    },
    achievements: [
      {
        id: uid(),
        title: 'First prize — TechSHE 2026',
        detail: 'Won with Her Life Desk 2.0; ₹3,000 prize money.',
        date: '',
        category: 'Competition',
        link: '',
      },
      {
        id: uid(),
        title: 'NPTEL Cloud Computing — IIT Kharagpur',
        detail: '79% · Elite + Silver',
        date: '',
        category: 'Certification',
        link: '',
      },
      {
        id: uid(),
        title: 'Smart Curriculum Activity and Attendance application',
        detail: 'Built for SIH.',
        date: '',
        category: 'Project',
        link: '',
      },
    ],
    goals: [
      { id: uid(), title: 'Reach 9.0 CGPA', area: 'Academics', targetDate: '2029-05-31', status: 'Active', notes: 'Baseline 8.43. Semester-by-semester improvement.' },
      { id: uid(), title: 'Become technically strong and independent', area: 'Technical', targetDate: '2027-12-31', status: 'Active', notes: 'Deep fundamentals + building without hand-holding.' },
      { id: uid(), title: 'Develop cybersecurity expertise while exploring AI/ML', area: 'Technical', targetDate: '2027-12-31', status: 'Active', notes: '' },
      { id: uid(), title: 'Secure meaningful internships and research opportunities', area: 'Career', targetDate: '2027-12-31', status: 'Active', notes: 'Google internships, research programmes, international options.' },
      { id: uid(), title: 'Participate in hackathons and technical conferences', area: 'Career', targetDate: '2027-12-31', status: 'Active', notes: '' },
      { id: uid(), title: 'Build an impressive GitHub and LinkedIn profile', area: 'Career', targetDate: '2027-12-31', status: 'Active', notes: '' },
      { id: uid(), title: 'Prepare for a funded MS abroad, targeting Germany', area: 'International', targetDate: '2028-12-31', status: 'Active', notes: 'Verify all requirements from official university sources.' },
      { id: uid(), title: 'Learn German from beginner to B2', area: 'German', targetDate: '2027-12-31', status: 'Active', notes: 'A1 → A2 → B1 → B2.' },
      { id: uid(), title: 'Grow confident in communication, presentations and networking', area: 'Personal', targetDate: '2027-12-31', status: 'Active', notes: '' },
      { id: uid(), title: 'Become disciplined, independent and consistent', area: 'Personal', targetDate: '2027-12-31', status: 'Active', notes: 'Sustainable systems over intensity.' },
      { id: uid(), title: 'Make time for hobbies, creativity and enjoyable experiences', area: 'Personal', targetDate: '2027-12-31', status: 'Active', notes: '' },
    ],
    schedule: HABIT_DAYS.slice(0, 5).map((day) => ({
      id: uid(),
      day,
      time: '09:00 – 16:00',
      title: 'College — classes & labs',
      location: 'RGCE&T',
      type: 'Classes',
    })),
    tasks: [],
    subjects: [
      { id: uid(), name: 'Microprocessors and Microcontrollers', code: 'MPMC', credits: '', targetGrade: '', internalMarks: '', theoryMarks: '', practicalMarks: '', weakTopics: '', notes: '' },
      { id: uid(), name: 'Digital Electronics', code: 'DES', credits: '', targetGrade: '', internalMarks: '', theoryMarks: '', practicalMarks: '', weakTopics: '', notes: '' },
      { id: uid(), name: 'Data Structures and Algorithms', code: 'DSA', credits: '', targetGrade: '', internalMarks: '', theoryMarks: '', practicalMarks: '', weakTopics: '', notes: '' },
      { id: uid(), name: 'Mathematics', code: 'MATH', credits: '', targetGrade: '', internalMarks: '', theoryMarks: '', practicalMarks: '', weakTopics: '', notes: '' },
      { id: uid(), name: 'Principles of Management', code: 'POM', credits: '', targetGrade: '', internalMarks: '', theoryMarks: '', practicalMarks: '', weakTopics: '', notes: '' },
    ],
    syllabus: [],
    assignments: [],
    exams: [],
    labRecords: [],
    previousPapers: [],
    studySessions: [],
    revisionDates: [],
    weakTopics: [],
    semesterCalculator: [],
    skills: [
      ...['Java', 'C', 'Python', 'DSA', 'OOPS', 'Problem solving'].map((name) => ({
        id: uid(), name, category: 'Programming', currentLevel: 0, targetLevel: 4, resources: '', practiceTasks: '', projects: '', startDate: '', status: 'Learning', notes: '',
      })),
      ...['Computer networks', 'Linux', 'Operating systems', 'Networking fundamentals', 'Defensive security', 'Security analysis'].map((name) => ({
        id: uid(), name, category: 'Cybersecurity', currentLevel: 0, targetLevel: 4, resources: '', practiceTasks: '', projects: '', startDate: '', status: 'Learning', notes: '',
      })),
      ...['Machine learning', 'Deep learning', 'TensorFlow', 'Keras', 'Data analysis', 'AI agents'].map((name) => ({
        id: uid(), name, category: 'AI / ML', currentLevel: 0, targetLevel: 3, resources: '', practiceTasks: '', projects: '', startDate: '', status: 'Exploring', notes: '',
      })),
      ...['HTML, CSS, JavaScript', 'Backend development', 'Databases', 'APIs', 'Git and GitHub'].map((name) => ({
        id: uid(), name, category: 'Software Development', currentLevel: 0, targetLevel: 4, resources: '', practiceTasks: '', projects: '', startDate: '', status: 'Learning', notes: '',
      })),
    ],
    projects: [
      {
        id: uid(),
        title: 'Her Life Desk 2.0',
        description: '',
        problemStatement: '',
        stack: '',
        githubUrl: '',
        demoUrl: '',
        stage: 'Completed — TechSHE 2026 first prize',
        tasks: [],
        dueDate: '',
        docsUrl: '',
        imageData: '',
        achievements: 'First prize at TechSHE 2026 · ₹3,000 prize money',
      },
      {
        id: uid(),
        title: 'Smart Curriculum Activity and Attendance application',
        description: '',
        problemStatement: '',
        stack: '',
        githubUrl: '',
        demoUrl: '',
        stage: 'Built for SIH',
        tasks: [],
        dueDate: '',
        docsUrl: '',
        imageData: '',
        achievements: '',
      },
      {
        id: uid(),
        title: 'AI research observatory',
        description: '',
        problemStatement: '',
        stack: '',
        githubUrl: '',
        demoUrl: '',
        stage: 'Concept',
        tasks: [],
        dueDate: '',
        docsUrl: '',
        imageData: '',
        achievements: '',
      },
    ],
    hackathons: [],
    researchTopics: [],
    researchQuestions: [],
    papers: [],
    experiments: [],
    mentor: { name: '', role: '', department: '', email: '', officeHours: '', notes: '' },
    researchNotes: '',
    researchMilestones: [
      { id: uid(), title: 'Choose a focused undergraduate research direction', targetDate: '', done: false, notes: '' },
      { id: uid(), title: 'Complete a structured literature review', targetDate: '', done: false, notes: '' },
      { id: uid(), title: 'Define research questions and methodology', targetDate: '', done: false, notes: '' },
      { id: uid(), title: 'Run and document experiments', targetDate: '', done: false, notes: '' },
      { id: uid(), title: 'Write a substantial research output / paper draft', targetDate: '', done: false, notes: '' },
    ],
    conferences: [],
    german: {
      currentLevel: 'A1',
      targetLevel: 'B2',
      dailyGoalMin: 30,
      dailyGoalText: '',
      vocab: [],
      grammar: [],
      practice: [],
      quizzes: [],
      studyLog: [],
    },
    universities: [],
    internships: [],
    intlProgrammes: [],
    fundedOpportunities: [],
    scholarships: [],
    resumeChecklist: [
      { id: uid(), item: 'One-page technical resume', done: false, notes: '' },
      { id: uid(), item: 'Projects section with links and outcomes', done: false, notes: '' },
      { id: uid(), item: 'Skills and certifications verified', done: false, notes: '' },
      { id: uid(), item: 'Tailored version for internships', done: false, notes: '' },
      { id: uid(), item: 'Tailored version for MS applications (CV / SOP)', done: false, notes: '' },
    ],
    interviewPrep: [],
    dailyPlanning: {},
    personal: {
      communication: [],
      presentations: [],
      technicalExplanations: [],
      reading: [],
      journal: [],
      reflections: [],
      boundaries: [],
      procrastination: [],
    },
    habits: [
      { id: 'h-study', name: 'Study', category: 'Academics', note: 'Focused academic deep work' },
      { id: 'h-coding', name: 'Coding', category: 'Technical', note: 'Build or practise deliberately' },
      { id: 'h-german', name: 'German', category: 'Language', note: 'A little every day' },
      { id: 'h-reading', name: 'Reading', category: 'Personal', note: 'Books, papers or long-form' },
      { id: 'h-comm', name: 'Communication', category: 'Personal', note: 'Speak, write or present' },
      { id: 'h-project', name: 'Project work', category: 'Projects', note: 'Move something forward' },
      { id: 'h-planning', name: 'Planning', category: 'Personal', note: 'Set the day’s few priorities' },
      { id: 'h-rest', name: 'Rest & personal time', category: 'Wellbeing', note: 'Guilt-free recovery' },
      { id: 'h-movement', name: 'Movement', category: 'Health', note: 'Walk, stretch or train' },
    ],
    habitLog: {},
    sideQuests: [],
    exercise: {
      workouts: [],
      weeklyPlan: [],
      personalRecords: [],
      goals: {
        workoutsPerWeek: 4,
        minutesPerWeek: 150,
      },
      notes: '',
    },
    annualReview: {
      learned: '',
      projectsCompleted: '',
      skillsAcquired: '',
      competitions: '',
      achievements: '',
      researchOutputs: '',
      milestones: '',
      lessons: '',
    },
  }
}
