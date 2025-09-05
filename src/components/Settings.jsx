import React from 'react'
import { useLeagueStore } from '../store'

export default function Settings() {
  const { leagueName, setLeagueName, apiKey, setApiKey } = useLeagueStore()

  return (
    <div className="panel">
      <h2>Settings</h2>
      <div className="row cols-2">
        <div>
          <label className="small">League Name</label>
          <input className="input" value={leagueName} onChange={e => setLeagueName(e.target.value)} />
        </div>
        <div>
          <label className="small">Gemini API Key (optional)</label>
          <input className="input" type="password" value={apiKey} placeholder="Paste key for AI notes"
                 onChange={e => setApiKey(e.target.value)} />
          <div className="small">Stored locally in your browser. Leave blank to use built-in non-AI notes.</div>
        </div>
      </div>
    </div>
  )
}
