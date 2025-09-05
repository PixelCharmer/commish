export function computeStandings(games, teams) {
  const tmap = Object.fromEntries(teams.map(t => [t.id, { ...t, w:0,l:0,t:0,pf:0,pa:0 }]))

  for (const g of games) {
    if (g.homeScore == null || g.awayScore == null) continue
    const h = tmap[g.homeId], a = tmap[g.awayId]
    const hs = Number(g.homeScore), as = Number(g.awayScore)
    h.pf += hs; h.pa += as
    a.pf += as; a.pa += hs
    if (hs > as) { h.w++; a.l++ }
    else if (hs < as) { a.w++; h.l++ }
    else { a.t++; h.t++ }
  }

  const rows = Object.values(tmap).map(t => ({
    id: t.id, name: t.name, owner: t.owner || '',
    w: t.w, l: t.l, t: t.t,
    pf: t.pf, pa: t.pa,
    winp: (t.w + 0.5*t.t) / Math.max(1, (t.w + t.l + t.t))
  }))

  rows.sort((x, y) =>
    y.w - x.w ||
    y.winp - x.winp ||
    (y.pf - x.pf)
  )

  return rows
}
