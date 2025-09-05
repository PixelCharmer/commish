import React, { useMemo, useState } from 'react'
import { useLeagueStore } from '../store'
import { computeAwards } from '../lib/awards'
import { generateCommissionerNotes } from '../lib/ai'
import { computeStandings } from '../lib/standings'
import { buildRecapEmailHTML } from '../lib/email'

const [emailHTML, setEmailHTML] = useState('')
const standingsAll = useMemo(() => computeStandings(games, teams), [games, teams])

async function regenerateEmailHtml(currentNotes) {
    const html = buildRecapEmailHTML({
        leagueName: (localStorage.getItem('league:name') && JSON.parse(localStorage.getItem('league:name'))) || 'My Fantasy League',
        week,
        notes: currentNotes ?? notes,
        awards,
        teams,
        games,
        standings: standingsAll
    })
    setEmailHTML(html)
}

const onCopyEmail = async () => {
    if (!emailHTML) await regenerateEmailHtml()
    await navigator.clipboard.writeText(emailHTML || '')
    alert('Email HTML copied to clipboard!')
}

const onDownloadEmail = async () => {
    if (!emailHTML) await regenerateEmailHtml()
    const blob = new Blob([emailHTML], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `week-${week}-recap.html`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
}


function WeekPicker({ value, onChange, max }) {
  return (
    <div>
      <label className="small">Week</label>
      <input className="input" type="number" min={1} max={max} value={value}
             onChange={e => onChange(Number(e.target.value || 1))} />
    </div>
  )
}

export default function Recap() {
  const { teams, games, weeks, apiKey } = useLeagueStore()
  const [week, setWeek] = useState(1)
  const weekGames = useMemo(() => games.filter(g => g.week === Number(week)), [games, week])
  const awards = useMemo(() => computeAwards(weekGames, teams), [weekGames, teams])
  const [notes, setNotes] = useState('')

  const scoresForPrompt = weekGames.map(g => ({
    week: g.week,
    home: teams.find(t => t.id === g.homeId)?.name || 'Home',
    away: teams.find(t => t.id === g.awayId)?.name || 'Away',
    homeScore: g.homeScore, awayScore: g.awayScore
  }))

    const onGenerate = async () => {
        const text = await generateCommissionerNotes(scoresForPrompt, awards, week, apiKey)
        setNotes(text)
        await regenerateEmailHtml(text)
    }


  return (
    <div className="panel">
      <div className="row cols-4">
        <WeekPicker value={week} onChange={setWeek} max={weeks} />
        <div className="card">
          <div className="small">Snapshot</div>
          <div>{awards.stats.numGames || 0} games • Total {awards.stats.totalPoints || 0} pts • Avg {awards.stats.avgScore || '—'}</div>
        </div>
        <div className="flex" style={{alignItems:'flex-end'}}>
          <button className="btn primary" onClick={onGenerate}>Generate Commissioner Notes</button>
        </div>
      </div>

      <h3 style={{marginTop:16}}>Awards</h3>
      <div className="row cols-2">
        {awards.awards?.map(a => (
          <div key={a.key+String(a.teamId||a.winnerId)} className="card">
            <div className="badge">{a.label}</div>
            <div style={{marginTop:8}}>
              {a.teamId && <div><strong>{awards.labels.team(a.teamId)}</strong> • {a.score} pts</div>}
              {a.winnerId && a.margin != null && (
                <div>
                  <div><strong>Winner:</strong> {awards.labels.team(a.winnerId)}</div>
                  {a.loserId && <div><strong>Loser:</strong> {awards.labels.team(a.loserId)}</div>}
                  <div><strong>Margin:</strong> {a.margin}</div>
                </div>
              )}
              {a.score != null && a.winnerId && !('margin' in a) && (
                <div><strong>Score:</strong> {a.score}</div>
              )}
            </div>
          </div>
        ))}
        {awards.awards?.length === 0 && <div className="small"><em>No awards yet. Enter scores for this week.</em></div>}
      </div>

      <h3 style={{marginTop:16}}>Commissioner Notes</h3>
          <pre>{notes || 'Click "Generate Commissioner Notes" to create a witty recap for this week.'}</pre>
          <div className="flex" style={{ marginTop: 12 }}>
              <button className="btn success" onClick={onCopyEmail}>Copy Email HTML</button>
              <button className="btn" onClick={onDownloadEmail}>Download .html</button>
          </div>

          {/* Optional: show a readonly preview box with the raw HTML for manual copy */}
          <div className="panel" style={{ marginTop: 12 }}>
              <div className="small" style={{ marginBottom: 6 }}>Email HTML (preview / read-only)</div>
              <textarea className="input" style={{ height: 220 }} readOnly value={emailHTML} placeholder="Generate notes first, then click Copy/Download." />
          </div>


      <h3 style={{marginTop:16}}>Box Scores</h3>
      <table className="table">
        <thead><tr><th>Matchup</th><th>Score</th></tr></thead>
        <tbody>
          {weekGames.map(g => {
            const home = teams.find(t => t.id === g.homeId)?.name || 'Home'
            const away = teams.find(t => t.id === g.awayId)?.name || 'Away'
            const hs = g.homeScore ?? '—'
            const as = g.awayScore ?? '—'
            return <tr key={g.id}><td>{home} vs {away}</td><td className="mono">{hs} - {as}</td></tr>
          })}
          {weekGames.length === 0 && <tr><td colSpan={2}><em className="small">No games entered for this week.</em></td></tr>}
        </tbody>
      </table>
    </div>
  )
}
