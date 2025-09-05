import React, { useState } from 'react'
import { useLeagueStore } from '../store'

export default function TeamManager() {
  const { teams, addTeam, updateTeam, removeTeam } = useLeagueStore()
  const [name, setName] = useState('')
  const [owner, setOwner] = useState('')

  const onAdd = () => {
    if (!name.trim()) return
    addTeam(name.trim(), owner.trim())
    setName(''); setOwner('')
  }

  return (
    <div className="panel">
      <div className="flex-between">
        <h2>Teams</h2>
        <span className="small">{teams.length} teams</span>
      </div>

      <div className="row cols-3" style={{marginTop: 12}}>
        <input className="input" placeholder="Team name" value={name} onChange={e => setName(e.target.value)} />
        <input className="input" placeholder="Owner (optional)" value={owner} onChange={e => setOwner(e.target.value)} />
        <button className="btn primary" onClick={onAdd}>Add Team</button>
      </div>

      <table className="table">
        <thead><tr><th>Name</th><th>Owner</th><th></th></tr></thead>
        <tbody>
          {teams.map(t => (
            <tr key={t.id}>
              <td><input className="input" value={t.name} onChange={e => updateTeam(t.id, { name: e.target.value })} /></td>
              <td><input className="input" value={t.owner || ''} onChange={e => updateTeam(t.id, { owner: e.target.value })} /></td>
              <td><button className="btn danger" onClick={() => removeTeam(t.id)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="small">Tip: Add all teams before entering matchups.</p>
    </div>
  )
}
