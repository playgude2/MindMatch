'use client'

export type SoundType = 'click' | 'aiSpeak' | 'win' | 'loss' | 'diceRoll' | 'cardFlip' | 'notification'

let audioCtx: AudioContext | null = null
let muted = false

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  }
  // Resume if suspended (browser autoplay policy)
  if (audioCtx.state === 'suspended') audioCtx.resume()
  return audioCtx
}

export function setMuted(m: boolean) { muted = m }
export function isMuted() { return muted }
export function toggleMute(): boolean { muted = !muted; return muted }

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gain = 0.25,
  delay = 0,
) {
  if (muted || typeof window === 'undefined') return
  try {
    const ctx = getCtx()
    if (!ctx) return
    const osc = ctx.createOscillator()
    const gainNode = ctx.createGain()
    osc.connect(gainNode)
    gainNode.connect(ctx.destination)
    osc.type = type
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay)
    gainNode.gain.setValueAtTime(0, ctx.currentTime + delay)
    gainNode.gain.linearRampToValueAtTime(gain, ctx.currentTime + delay + 0.01)
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration)
    osc.start(ctx.currentTime + delay)
    osc.stop(ctx.currentTime + delay + duration + 0.01)
  } catch {}
}

const SOUNDS: Record<SoundType, () => void> = {
  click: () => {
    playTone(900, 0.05, 'square', 0.12)
    playTone(700, 0.04, 'square', 0.08, 0.04)
  },
  aiSpeak: () => {
    // Ascending C5 → E5 → G5 chime
    playTone(523, 0.18, 'sine', 0.18)
    playTone(659, 0.18, 'sine', 0.18, 0.13)
    playTone(784, 0.25, 'sine', 0.18, 0.26)
  },
  win: () => {
    // Upward 4-note arpeggio
    ;[523, 659, 784, 1047].forEach((f, i) => playTone(f, 0.28, 'sine', 0.22, i * 0.1))
  },
  loss: () => {
    // Descending minor notes
    ;[494, 392, 330, 262].forEach((f, i) => playTone(f, 0.32, 'sine', 0.18, i * 0.12))
  },
  diceRoll: () => {
    // Rattling sawtooth bursts
    for (let i = 0; i < 7; i++) {
      const freq = 180 + Math.random() * 380
      playTone(freq, 0.04, 'sawtooth', 0.07, i * 0.065)
    }
  },
  cardFlip: () => {
    playTone(1200, 0.04, 'triangle', 0.1)
    playTone(900, 0.05, 'triangle', 0.08, 0.04)
  },
  notification: () => {
    playTone(880, 0.1, 'sine', 0.16)
    playTone(1100, 0.15, 'sine', 0.16, 0.1)
  },
}

export function playSound(type: SoundType) {
  if (muted || typeof window === 'undefined') return
  try { SOUNDS[type]?.() } catch {}
}
