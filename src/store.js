import { create } from 'zustand'

const persist = (key, initial) => {
  const saved = localStorage.getItem(key)
  return saved ? JSON.parse(saved) : initial
}

export const useLeagueStore = create((set, get) => ({
  leagueName: persist('league:name', 'My Fantasy League'),
  teams: persist('league:teams', []), // [{id, name, owner}]
  games: persist('league:games', []), // [{id, week, homeId, awayId, homeScore, awayScore}]
  weeks: persist('league:weeks', 14),
  apiKey: persist('league:apiKey', ''),

  setLeagueName: (name) => { set({ leagueName: name }); localStorage.setItem('league:name', JSON.stringify(name)) },
  setWeeks: (w) => { set({ weeks: w }); localStorage.setItem('league:weeks', JSON.stringify(w)) },
  setApiKey: (k) => { set({ apiKey: k }); localStorage.setItem('league:apiKey', JSON.stringify(k)) },

  addTeam: (name, owner='') => {
    const id = crypto.randomUUID()
    const next = [...get().teams, { id, name, owner }]
    set({ teams: next })
    localStorage.setItem('league:teams', JSON.stringify(next))
  },
  updateTeam: (id, patch) => {
    const next = get().teams.map(t => t.id === id ? { ...t, ...patch } : t)
    set({ teams: next }); localStorage.setItem('league:teams', JSON.stringify(next))
  },
  removeTeam: (id) => {
    const next = get().teams.filter(t => t.id !== id)
    set({ teams: next }); localStorage.setItem('league:teams', JSON.stringify(next))
  },

  addGame: (game) => {
    const id = crypto.randomUUID()
    const next = [...get().games, { id, ...game }]
    set({ games: next })
    localStorage.setItem('league:games', JSON.stringify(next))
  },
  updateGame: (id, patch) => {
    const next = get().games.map(g => g.id === id ? { ...g, ...patch } : g)
    set({ games: next })
    localStorage.setItem('league:games', JSON.stringify(next))
  },
  removeGame: (id) => {
    const next = get().games.filter(g => g.id !== id)
    set({ games: next })
    localStorage.setItem('league:games', JSON.stringify(next))
  },
  clearAll: () => {
    set({ leagueName: 'My Fantasy League', teams: [], games: [], weeks: 14 })
    localStorage.removeItem('league:teams')
    localStorage.removeItem('league:games')
    localStorage.removeItem('league:name')
  }
}))
