import { create } from 'zustand'
import type { GameName } from '@/lib/types/game'

interface UIStore {
  preGameModalOpen: boolean
  postGameModalOpen: boolean
  activeGame: GameName | null
  sidebarOpen: boolean
  soundMuted: boolean
  ttsMuted: boolean
  theme: 'light' | 'dark'

  openPreGameModal: (game: GameName) => void
  closePreGameModal: () => void
  openPostGameModal: () => void
  closePostGameModal: () => void
  setSidebarOpen: (open: boolean) => void
  toggleSound: () => void
  toggleTTS: () => void
  setTheme: (t: 'light' | 'dark') => void
}

export const useUIStore = create<UIStore>((set) => ({
  preGameModalOpen: false,
  postGameModalOpen: false,
  activeGame: null,
  sidebarOpen: true,
  soundMuted: false,
  ttsMuted: false,
  theme: 'light',

  openPreGameModal: (game) => set({ preGameModalOpen: true, activeGame: game }),
  closePreGameModal: () => set({ preGameModalOpen: false }),
  openPostGameModal: () => set({ postGameModalOpen: true }),
  closePostGameModal: () => set({ postGameModalOpen: false }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  toggleSound: () => set((s) => {
    const next = !s.soundMuted
    // Sync to lib/sounds at runtime (dynamic import avoids SSR issues)
    import('@/lib/sounds').then(m => m.setMuted(next)).catch(() => {})
    return { soundMuted: next }
  }),

  toggleTTS: () => set((s) => {
    const next = !s.ttsMuted
    if (next) {
      import('@/lib/tts').then(m => m.cancelSpeech()).catch(() => {})
    }
    import('@/lib/tts').then(m => m.setTTSEnabled(!next)).catch(() => {})
    return { ttsMuted: next }
  }),

  setTheme: (theme) => set(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme)
      localStorage.setItem('mindmatch-theme', theme)
    }
    return { theme }
  }),
}))
