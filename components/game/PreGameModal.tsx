'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { X, Loader2 } from 'lucide-react'
import { useUIStore } from '@/stores/uiStore'
import { useGameStore } from '@/stores/gameStore'
import type { GameMode, AIRole, Difficulty } from '@/lib/types/game'
import { GAME_MAP } from '@/lib/games/registry'
import { getCharacter } from '@/lib/characters'
import { CharacterAvatar } from './CharacterAvatar'

const PERSONALITIES = ['friendly', 'competitive', 'mysterious', 'funny', 'wise']

const STEPS = ['Mode', 'AI Role', 'Difficulty']

export function PreGameModal() {
  const router = useRouter()
  const { preGameModalOpen, activeGame, closePreGameModal } = useUIStore()
  const { startGame } = useGameStore()

  const [step, setStep] = useState(0)
  const [mode, setMode] = useState<GameMode>('single')
  const [aiRole, setAIRole] = useState<AIRole>('opponent')
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [personality, setPersonality] = useState('friendly')
  const [loading, setLoading] = useState(false)

  // Reset to step 1 every time modal opens
  useEffect(() => {
    if (preGameModalOpen) {
      setStep(0)
      setMode('single')
      setAIRole('opponent')
      setDifficulty('medium')
      setPersonality('friendly')
      setLoading(false)
    }
  }, [preGameModalOpen])

  const game = activeGame ? GAME_MAP[activeGame] : null
  if (!preGameModalOpen || !game) return null

  async function handleStart() {
    if (!activeGame || !game) return
    setLoading(true)
    try {
      const res = await fetch('/api/game/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameName: activeGame, aiRole, difficulty }),
      })
      let sessionId = 'local-' + Date.now()
      if (res.ok) { const data = await res.json(); sessionId = data.sessionId ?? sessionId }
      startGame(sessionId, activeGame, { gameName: activeGame, role: aiRole, personality, difficulty }, null)
      closePreGameModal()
      router.push(`/games/${activeGame}`)
    } finally { setLoading(false) }
  }

  const modeOptions = [
    { value: 'single', label: 'Single Player', desc: 'You vs AI' },
    { value: 'local-multi', label: 'Local Multiplayer', desc: 'Take turns on same device' },
    { value: 'mixed', label: 'Mixed Mode', desc: 'Humans + AI together' },
  ]

  const roleOptions = [
    { value: 'opponent', label: 'Opponent', desc: 'AI plays against you' },
    { value: 'game-master', label: 'Game Master', desc: 'AI narrates and moderates' },
    { value: 'character', label: 'Character', desc: 'AI with personality and emotions' },
  ].filter(r => game.aiRoles.includes(r.value as AIRole))

  const difficultyOptions = [
    { value: 'easy', label: 'Easy', desc: 'AI makes deliberate mistakes', color: 'var(--accent-green)' },
    { value: 'medium', label: 'Medium', desc: 'Balanced challenge', color: 'var(--accent-amber)' },
    { value: 'hard', label: 'Hard', desc: 'AI plays optimally', color: 'var(--accent-red)' },
    { value: 'auto', label: 'Auto', desc: 'Adapts to your skill', color: 'var(--accent-blue)' },
  ]

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) closePreGameModal() }}>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 24, width: '100%', maxWidth: 460 }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 24 }}>{game.emoji}</span>
            <div>
              <p style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>{game.name}</p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Step {step + 1} of 3 — {STEPS[step]}</p>
            </div>
          </div>
          <button onClick={closePreGameModal} style={{ width: 30, height: 30, borderRadius: 7, background: 'var(--bg-elevated)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            <X size={14} />
          </button>
        </div>

        {/* Step progress */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
          {STEPS.map((s, i) => (
            <div key={s} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= step ? 'var(--accent-blue)' : 'var(--border)' }} />
          ))}
        </div>

        {/* Step 0: Mode */}
        {step === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 4 }}>Choose game mode</p>
            {modeOptions.map(opt => (
              <button key={opt.value} onClick={() => setMode(opt.value as GameMode)}
                style={{ padding: '12px 14px', borderRadius: 8, border: `1px solid ${mode === opt.value ? 'var(--accent-blue)' : 'var(--border)'}`, background: mode === opt.value ? 'rgba(59,130,246,0.08)' : 'var(--bg-elevated)', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{opt.label}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{opt.desc}</p>
                </div>
                {mode === opt.value && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-blue)' }} />}
              </button>
            ))}
          </div>
        )}

        {/* Step 1: AI Role */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 4 }}>AI role</p>
            {roleOptions.map(opt => (
              <button key={opt.value} onClick={() => setAIRole(opt.value as AIRole)}
                style={{ padding: '12px 14px', borderRadius: 8, border: `1px solid ${aiRole === opt.value ? 'var(--accent-blue)' : 'var(--border)'}`, background: aiRole === opt.value ? 'rgba(59,130,246,0.08)' : 'var(--bg-elevated)', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{opt.label}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{opt.desc}</p>
                </div>
                {aiRole === opt.value && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-blue)' }} />}
              </button>
            ))}
            <div style={{ marginTop: 8 }}>
              <p style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 8 }}>Choose AI Character</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {PERSONALITIES.map(p => {
                  const char = getCharacter(p)
                  const isSelected = personality === p
                  return (
                    <button key={p}
                      onClick={() => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); setPersonality(p) }}
                      style={{ padding: '10px 6px', borderRadius: 10, border: `1px solid ${isSelected ? char.activeBorderColor : 'var(--border)'}`, background: isSelected ? char.speechBubbleBg : 'var(--bg-elevated)', cursor: 'pointer', fontFamily: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transition: 'border-color 0.15s, background 0.15s' }}
                    >
                      <CharacterAvatar personality={p} size={40} isSpeaking={false} />
                      <div style={{ textAlign: 'center' }}>
                        <p style={{ fontSize: 11, fontWeight: 700, color: isSelected ? char.activeBorderColor : 'var(--text-primary)', fontFamily: "'Cinzel', serif" }}>{char.displayName}</p>
                        <p style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'capitalize', marginTop: 1 }}>{p}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Difficulty */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 4 }}>Difficulty</p>
            {difficultyOptions.map(opt => (
              <button key={opt.value} onClick={() => setDifficulty(opt.value as Difficulty)}
                style={{ padding: '12px 14px', borderRadius: 8, border: `1px solid ${difficulty === opt.value ? opt.color : 'var(--border)'}`, background: difficulty === opt.value ? `${opt.color}12` : 'var(--bg-elevated)', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{opt.label}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{opt.desc}</p>
                </div>
                {difficulty === opt.value && <div style={{ width: 8, height: 8, borderRadius: '50%', background: opt.color }} />}
              </button>
            ))}
          </div>
        )}

        {/* Nav buttons */}
        <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
          {step > 0 && (
            <button onClick={() => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); setStep(s => s - 1) }}
              style={{ padding: '10px 20px', borderRadius: 8, background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 500 }}>
              Back
            </button>
          )}
          <button
            onClick={step < 2 ? () => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); setStep(s => s + 1) } : handleStart}
            disabled={loading}
            style={{ flex: 1, padding: '10px 20px', borderRadius: 8, background: 'var(--accent-blue)', color: 'white', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, opacity: loading ? 0.6 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            {loading ? <><Loader2 size={14} className="animate-spin" /> Starting...</> : step < 2 ? 'Next →' : 'Start Game'}
          </button>
        </div>
      </div>
    </div>
  )
}
