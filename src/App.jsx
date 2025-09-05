import React, { useMemo, useState } from 'react'
import { useLeagueStore } from './store'
import TeamManager from './components/TeamManager.jsx'
import ScheduleManager from './components/ScheduleManager.jsx'
import Standings from './components/Standings.jsx'
import Recap from './components/Recap.jsx'
import Settings from './components/Settings.jsx'

const TABS = ['Teams', 'Schedule', 'Recap', 'Standings', 'Settings']

export default function App() {
  const { leagueName, clearAll } = useLeagueStore()
  const [tab, setTab] = useState('Teams')

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <div className="flex-between">
            <div className="brand">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M5 3h14v3H5zM5 18h14v3H5z" fill="currentColor"/><path d="M4 7h16l-2 9H6L4 7z" fill="currentColor"/></svg>
              <div>{leagueName}</div>
            </div>
            <button className="btn" onClick={clearAll} title="Reset league data">Reset</button>
          </div>

          <nav className="nav">
            {TABS.map(t => (
              <button key={t} className={"tab " + (tab === t ? "active" : "")} onClick={() => setTab(t)}>{t}</button>
            ))}
          </nav>
        </div>
      </header>

      <main className="container" style={{width:'min(1100px, 96vw)'}}>
        {tab === 'Teams' && <TeamManager />}
        {tab === 'Schedule' && <ScheduleManager />}
        {tab === 'Recap' && <Recap />}
        {tab === 'Standings' && <Standings />}
        {tab === 'Settings' && <Settings />}
      </main>
    </div>
  )
}
