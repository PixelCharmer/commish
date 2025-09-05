import React, { useMemo } from 'react'
import { useLeagueStore } from '../store'
import { computeStandings } from '../lib/standings'

export default function Standings() {
  const { games, teams } = useLeagueStore()
  const rows = useMemo(() => computeStandings(games, teams), [games, teams])

  return (
    <div className="panel">
      <div className="flex-between">
        <h2>Standings</h2>
        <span className="small">Sorted by W, Win%, PF</span>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>#</th><th>Team</th><th>Owner</th><th>W</th><th>L</th><th>T</th><th>Win%</th><th>PF</th><th>PA</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id}>
              <td>{i+1}</td>
              <td>{r.name}</td>
              <td className="small">{r.owner}</td>
              <td>{r.w}</td><td>{r.l}</td><td>{r.t}</td>
              <td>{(r.winp*100).toFixed(1)}</td>
              <td>{r.pf}</td><td>{r.pa}</td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={9}><em className="small">Add teams and scores to see standings.</em></td></tr>}
        </tbody>
      </table>
    </div>
  )
}
