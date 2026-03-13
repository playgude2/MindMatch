import { create } from 'zustand'
import type { Player, SkillProfile, GameSession } from '@/lib/types/player'
import type { GameName } from '@/lib/types/game'

interface PlayerStore {
  player: Player | null
  skillProfiles: Partial<Record<GameName, SkillProfile>>
  history: GameSession[]
  loading: boolean

  fetchProfile: () => Promise<void>
  fetchHistory: () => Promise<void>
  updateSkillProfile: (gameName: GameName, profile: SkillProfile) => void
  setPlayer: (player: Player) => void
  reset: () => void
}

export const usePlayerStore = create<PlayerStore>((set) => ({
  player: null,
  skillProfiles: {},
  history: [],
  loading: false,

  fetchProfile: async () => {
    set({ loading: true })
    try {
      const res = await fetch('/api/player/profile')
      if (res.ok) {
        const data = await res.json()
        set({
          player: data.player,
          skillProfiles: data.skillProfiles ?? {},
        })
      }
    } finally {
      set({ loading: false })
    }
  },

  fetchHistory: async () => {
    set({ loading: true })
    try {
      const res = await fetch('/api/player/history')
      if (res.ok) {
        const data = await res.json()
        set({ history: data.sessions ?? [] })
      }
    } finally {
      set({ loading: false })
    }
  },

  updateSkillProfile: (gameName, profile) =>
    set((s) => ({
      skillProfiles: { ...s.skillProfiles, [gameName]: profile },
    })),

  setPlayer: (player) => set({ player }),

  reset: () => set({ player: null, skillProfiles: {}, history: [], loading: false }),
}))
