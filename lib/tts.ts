'use client'

import { getCharacter } from './characters'

let ttsEnabled = true
let currentUtterance: SpeechSynthesisUtterance | null = null

export function setTTSEnabled(enabled: boolean) { ttsEnabled = enabled }
export function isTTSEnabled() { return ttsEnabled }
export function toggleTTS(): boolean {
  ttsEnabled = !ttsEnabled
  if (!ttsEnabled) cancelSpeech()
  return ttsEnabled
}

export function cancelSpeech() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return
  window.speechSynthesis.cancel()
  currentUtterance = null
}

export function speakAs(text: string, personality: string) {
  if (!ttsEnabled || typeof window === 'undefined' || !window.speechSynthesis) return
  cancelSpeech()

  const char = getCharacter(personality)
  const truncated = text.length > 280 ? text.slice(0, 277) + '...' : text

  const utterance = new SpeechSynthesisUtterance(truncated)
  utterance.rate = char.ttsRate
  utterance.pitch = char.ttsPitch
  utterance.volume = 0.85

  // Prefer English voice
  const voices = window.speechSynthesis.getVoices()
  if (voices.length > 0) {
    const enVoice = voices.find(v => v.lang.startsWith('en-') && !v.name.includes('Zira'))
      ?? voices.find(v => v.lang.startsWith('en'))
      ?? voices[0]
    utterance.voice = enVoice
  }

  currentUtterance = utterance
  window.speechSynthesis.speak(utterance)
}

// Prime voice list on load (Chrome loads voices asynchronously)
if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.getVoices()
  window.speechSynthesis.addEventListener('voiceschanged', () => {
    window.speechSynthesis.getVoices()
  })
}
