export type Personality = 'friendly' | 'competitive' | 'mysterious' | 'funny' | 'wise'

export interface CharacterConfig {
  personality: Personality
  displayName: string
  title: string
  avatarUrl: string
  glowColor: string          // CSS rgba for speaking box-shadow
  borderColor: string        // inactive avatar border
  activeBorderColor: string  // speaking avatar border
  ttsRate: number            // 0.5–1.4
  ttsPitch: number           // 0.65–1.5
  speechBubbleBg: string
  speechBubbleBorder: string
}

export const CHARACTERS: Record<Personality, CharacterConfig> = {
  friendly: {
    personality: 'friendly',
    displayName: 'Aria',
    title: 'The Friendly Guide',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Aria&backgroundColor=b6e3f4',
    glowColor: 'rgba(59,130,246,0.55)',
    borderColor: '#93c5fd',
    activeBorderColor: '#3b82f6',
    ttsRate: 1.0,
    ttsPitch: 1.2,
    speechBubbleBg: 'rgba(59,130,246,0.07)',
    speechBubbleBorder: 'rgba(59,130,246,0.25)',
  },
  competitive: {
    personality: 'competitive',
    displayName: 'Rex',
    title: 'The Fierce Rival',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Rex&backgroundColor=ffd5dc',
    glowColor: 'rgba(239,68,68,0.55)',
    borderColor: '#fca5a5',
    activeBorderColor: '#ef4444',
    ttsRate: 1.25,
    ttsPitch: 0.85,
    speechBubbleBg: 'rgba(239,68,68,0.07)',
    speechBubbleBorder: 'rgba(239,68,68,0.25)',
  },
  mysterious: {
    personality: 'mysterious',
    displayName: 'Myst',
    title: 'The Enigmatic One',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Myst&backgroundColor=c0adf0',
    glowColor: 'rgba(139,92,246,0.55)',
    borderColor: '#c4b5fd',
    activeBorderColor: '#8b5cf6',
    ttsRate: 0.75,
    ttsPitch: 0.65,
    speechBubbleBg: 'rgba(139,92,246,0.07)',
    speechBubbleBorder: 'rgba(139,92,246,0.25)',
  },
  funny: {
    personality: 'funny',
    displayName: 'Jax',
    title: 'The Comedian',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Jax&backgroundColor=ffd97d',
    glowColor: 'rgba(245,158,11,0.55)',
    borderColor: '#fcd34d',
    activeBorderColor: '#f59e0b',
    ttsRate: 1.4,
    ttsPitch: 1.5,
    speechBubbleBg: 'rgba(245,158,11,0.07)',
    speechBubbleBorder: 'rgba(245,158,11,0.25)',
  },
  wise: {
    personality: 'wise',
    displayName: 'Sage',
    title: 'The Elder Sage',
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Sage&backgroundColor=c1f0d0',
    glowColor: 'rgba(20,184,166,0.55)',
    borderColor: '#5eead4',
    activeBorderColor: '#14b8a6',
    ttsRate: 0.85,
    ttsPitch: 0.95,
    speechBubbleBg: 'rgba(20,184,166,0.07)',
    speechBubbleBorder: 'rgba(20,184,166,0.25)',
  },
}

export const PERSONALITIES = Object.keys(CHARACTERS) as Personality[]

export function getCharacter(personality: string): CharacterConfig {
  return CHARACTERS[personality as Personality] ?? CHARACTERS.friendly
}
