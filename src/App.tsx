import { useState } from 'react'
import { WorkoutTab } from './tabs/WorkoutTab'
import { RoutinesTab } from './tabs/RoutinesTab'
import { HistoryTab } from './tabs/HistoryTab'

const TABS = ['Workout', 'Routines', 'History'] as const
type Tab = (typeof TABS)[number]

export default function App() {
  const [tab, setTab] = useState<Tab>('Workout')
  return (
    <div className="app">
      <main>
        {tab === 'Workout' && <WorkoutTab goToRoutines={() => setTab('Routines')} />}
        {tab === 'Routines' && <RoutinesTab />}
        {tab === 'History' && <HistoryTab />}
      </main>
      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t} className={t === tab ? 'active' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </nav>
    </div>
  )
}
