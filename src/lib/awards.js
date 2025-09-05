/**
 * Compute fun weekly awards from a list of games for a given week.
 * A game: { id, week, homeId, awayId, homeScore, awayScore }
 * teams: [{id, name}]
 */
export function computeAwards(games, teams) {
  const tmap = Object.fromEntries(teams.map(t => [t.id, t]))
  const played = games.filter(g => g.homeScore != null && g.awayScore != null)

  if (played.length === 0) return { awards: [], stats: {} }

  const margins = played.map(g => ({
    id: g.id,
    week: g.week,
    homeId: g.homeId, awayId: g.awayId,
    homeScore: Number(g.homeScore), awayScore: Number(g.awayScore),
    diff: Math.abs(Number(g.homeScore) - Number(g.awayScore)),
    winnerId: Number(g.homeScore) > Number(g.awayScore) ? g.homeId
              : Number(g.homeScore) < Number(g.awayScore) ? g.awayId : null,
    loserId: Number(g.homeScore) < Number(g.awayScore) ? g.homeId
             : Number(g.homeScore) > Number(g.awayScore) ? g.awayId : null,
  }))

  const highScore = played.reduce((a, g) => {
    const pair = [
      { teamId: g.homeId, score: Number(g.homeScore) },
      { teamId: g.awayId, score: Number(g.awayScore) }
    ]
    const top = pair.reduce((x, y) => x.score >= y.score ? x : y)
    return (!a || top.score > a.score) ? top : a
  }, null)

  const lowScore = played.reduce((a, g) => {
    const pair = [
      { teamId: g.homeId, score: Number(g.homeScore) },
      { teamId: g.awayId, score: Number(g.awayScore) }
    ]
    const bot = pair.reduce((x, y) => x.score <= y.score ? x : y)
    return (!a || bot.score < a.score) ? bot : a
  }, null)

  const blowout = margins.reduce((a, m) => (!a || m.diff > a.diff) ? m : a, null)
  const nailBiter = margins.reduce((a, m) => {
    if (m.winnerId === null) return a // ignore ties for nail-biter
    return (!a || m.diff < a.diff) ? m : a
  }, null)

  // Lucky win: lowest winning score
  const wins = margins.filter(m => m.winnerId !== null).map(m => {
    const winScore = m.winnerId === m.homeId ? m.homeScore : m.awayScore
    return { ...m, winScore }
  })
  const luckyWin = wins.reduce((a, m) => (!a || m.winScore < a.winScore) ? m : a, null)

  // Heartbreaker: highest losing score
  const losses = margins.filter(m => m.winnerId !== null).map(m => {
    const loseScore = m.winnerId === m.homeId ? m.awayScore : m.homeScore
    return { ...m, loseScore }
  })
  const heartbreaker = losses.reduce((a, m) => (!a || m.loseScore > a.loseScore) ? m : a, null)

  const awards = []
  if (highScore) awards.push({ key: 'high', label: 'High Score of the Week', teamId: highScore.teamId, score: highScore.score })
  if (lowScore) awards.push({ key: 'low', label: 'Low Score of the Week', teamId: lowScore.teamId, score: lowScore.score })
  if (blowout && blowout.winnerId) awards.push({
    key: 'blowout', label: 'Blowout of the Week', winnerId: blowout.winnerId, loserId: blowout.loserId, margin: blowout.diff
  })
  if (nailBiter && nailBiter.winnerId) awards.push({
    key: 'nail', label: 'Nail-Biter of the Week', winnerId: nailBiter.winnerId, loserId: nailBiter.loserId, margin: nailBiter.diff
  })
  if (luckyWin) awards.push({ key: 'lucky', label: 'Luckiest Win', winnerId: luckyWin.winnerId, loserId: luckyWin.loserId, score: luckyWin.winScore })
  if (heartbreaker) awards.push({ key: 'heartbreak', label: 'Heartbreaker (Highest Losing Score)', winnerId: heartbreaker.winnerId, loserId: heartbreaker.loserId, score: heartbreaker.loseScore })

  const stats = {
    avgScore: (played.reduce((s, g) => s + Number(g.homeScore) + Number(g.awayScore), 0) / (played.length * 2)).toFixed(2),
    totalPoints: played.reduce((s, g) => s + Number(g.homeScore) + Number(g.awayScore), 0),
    numGames: played.length
  }

  const resolveName = (id) => tmap[id]?.name || 'Unknown'
  return {
    awards,
    stats,
    labels: {
      team: resolveName,
    }
  }
}
