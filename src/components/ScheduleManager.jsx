import React, { useMemo, useState } from 'react'
import { useLeagueStore } from '../store'

function byName(a, b) { return a.name.localeCompare(b.name) }

export default function ScheduleManager() {
  const { weeks, setWeeks, teams, games, addGame, updateGame, removeGame } = useLeagueStore()
  const [weekSel, setWeekSel] = useState(1)
  const [homeId, setHomeId] = useState('')
  const [awayId, setAwayId] = useState('')

  const weekGames = useMemo(() => games.filter(g => g.week === Number(weekSel)), [games, weekSel])

  const onAddGame = () => {
    if (!homeId || !awayId || homeId === awayId) return
    addGame({ week: Number(weekSel), homeId, awayId, homeScore: null, awayScore: null })
    setHomeId(''); setAwayId('')
  }

  return (
    <div className="panel">
      <div className="row cols-4">
        <div>
          <label className="small">Weeks in Season</label>
          <input className="input" type="number" min={1} max={18} value={weeks}
                 onChange={e => setWeeks(Number(e.target.value || 1))} />
        </div>
        <div>
          <label className="small">Week</label>
          <input className="input" type="number" min={1} max={weeks} value={weekSel}
                 onChange={e => setWeekSel(Number(e.target.value || 1))} />
        </div>
        <div>
          <label className="small">Home</label>
          <select className="input" value={homeId} onChange={e => setHomeId(e.target.value)}>
            <option value="">— select —</option>
            {teams.slice().sort(byName).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div>
          <label className="small">Away</label>
          <select className="input" value={awayId} onChange={e => setAwayId(e.target.value)}>
            <option value="">— select —</option>
            {teams.slice().sort(byName).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
      </div>

      <div className="flex" style={{marginTop: 12}}>
        <button className="btn primary" onClick={onAddGame}>Add Matchup</button>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Matchup</th>
            <th style={{width:180}}>Scores</th>
            <th>Winner</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {weekGames.map(g => {
            const home = teams.find(t => t.id === g.homeId)?.name || 'Home'
            const away = teams.find(t => t.id === g.awayId)?.name || 'Away'
            const hs = g.homeScore ?? ''
            const as = g.awayScore ?? ''
            const winner = (g.homeScore != null && g.awayScore != null)
              ? (g.homeScore > g.awayScore ? home : g.homeScore < g.awayScore ? away : 'Tie')
              : '—'
            return (
              <tr key={g.id}>
                <td>{home} vs {away}</td>
                <td>
                  <div className="flex">
                    <input className="input" type="number" placeholder="Home" value={hs}
                      onChange={e => updateGame(g.id, { homeScore: e.target.value === '' ? null : Number(e.target.value) })} />
                    <input className="input" type="number" placeholder="Away" value={as}
                      onChange={e => updateGame(g.id, { awayScore: e.target.value === '' ? null : Number(e.target.value) })} />
                  </div>
                </td>
                <td>{winner}</td>
                <td><button className="btn danger" onClick={() => removeGame(g.id)}>Remove</button></td>
              </tr>
            )
          })}
          {weekGames.length === 0 && (
            <tr><td colSpan={4}><em className="small">No matchups yet for this week.</em></td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
