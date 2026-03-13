'use client'

import { useState } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { useUIStore } from '@/stores/uiStore'
import { getInitialState, submitGuess, COLORS } from '@/lib/games/mastermind/engine'
import { GameBoard } from '@/components/game/GameBoard'
import type { MastermindState, MMColor } from '@/lib/types/game'

const COLOR_HEX: Record<MMColor, string> = {
  red: '#ef4444',
  blue: '#3b82f6',
  green: '#22c55e',
  yellow: '#eab308',
  purple: '#a855f7',
  orange: '#f97316',
}

export default function MastermindGame() {
  const { aiConfig, setGameState, setIsAIThinking, setAIResponse, endGame } = useGameStore()
  const { openPostGameModal } = useUIStore()
  const [state, setState] = useState<MastermindState>(getInitialState())
  const [loading, setLoading] = useState(false)

  async function handleSubmit() {
    if (state.currentGuess.length !== 4 || state.phase !== 'playing' || loading) return
    setLoading(true); setIsAIThinking(true)
    const newState = submitGuess(state, state.currentGuess)
    setState(newState); setGameState(newState)
    try {
      const res = await fetch('/api/ai/move', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gameName: 'mastermind', aiConfig: { ...aiConfig, role: 'character' }, gameState: { guess: state.currentGuess, attempts: state.guesses.length + 1, attemptsLeft: state.attemptsLeft - 1 } }) })
      if (res.ok) { const data = await res.json(); setAIResponse(data) }
    } catch {}
    if (newState.phase !== 'playing') { endGame(newState.phase === 'won' ? 'win' : 'loss'); openPostGameModal() }
    setLoading(false); setIsAIThinking(false)
  }

  function addColor(color: MMColor) {
    if (state.currentGuess.length < 4 && state.phase === 'playing') {
      import('@/lib/sounds').then(m => m.playSound('cardFlip')).catch(() => {})
      setState(s => ({ ...s, currentGuess: [...s.currentGuess, color] }))
    }
  }
  function removeColor() { setState(s => ({ ...s, currentGuess: s.currentGuess.slice(0, -1) })) }

  return (
    <GameBoard title="Mastermind" subtitle="Crack the secret 4-color code">
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 20 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Attempts left</p>
            <p style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>{state.attemptsLeft}/10</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Status</p>
            <p style={{ fontSize: 13, fontWeight: 600, color: state.phase === 'won' ? 'var(--accent-green)' : state.phase === 'lost' ? 'var(--accent-red)' : 'var(--accent-blue)' }}>
              {state.phase === 'playing' ? 'Playing' : state.phase === 'won' ? '🎉 You won!' : '💔 You lost!'}
            </p>
          </div>
        </div>

        {/* Guess history */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16, maxHeight: 260, overflowY: 'auto' }}>
          {state.guesses.map((guess, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', width: 16, flexShrink: 0 }}>{i + 1}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {guess.colors.map((c, j) => (
                  <div key={j} style={{ width: 30, height: 30, borderRadius: '50%', background: COLOR_HEX[c], border: '2px solid rgba(255,255,255,0.2)' }} />
                ))}
              </div>
              <div style={{ display: 'flex', gap: 4, marginLeft: 8 }}>
                {Array.from({ length: guess.blackPegs }, (_, j) => <div key={`b${j}`} style={{ width: 10, height: 10, borderRadius: '50%', background: '#111' }} />)}
                {Array.from({ length: guess.whitePegs }, (_, j) => <div key={`w${j}`} style={{ width: 10, height: 10, borderRadius: '50%', background: '#e2e8f0', border: '1px solid #94a3b8' }} />)}
                {guess.blackPegs + guess.whitePegs === 0 && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>✗</span>}
              </div>
              <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-muted)' }}>{guess.blackPegs}🖤 {guess.whitePegs}⬜</span>
            </div>
          ))}
        </div>

        {/* Current guess */}
        {state.phase === 'playing' && (
          <>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 6 }}>
                {Array.from({ length: 4 }, (_, i) => (
                  <div key={i} style={{ width: 36, height: 36, borderRadius: '50%', background: state.currentGuess[i] ? COLOR_HEX[state.currentGuess[i]] : 'var(--bg-elevated)', border: `2px ${state.currentGuess[i] ? 'solid rgba(255,255,255,0.2)' : 'dashed var(--border)'}` }} />
                ))}
              </div>
              <button onClick={removeColor} disabled={state.currentGuess.length === 0}
                style={{ padding: '6px 10px', borderRadius: 8, background: 'var(--bg-elevated)', color: 'var(--text-muted)', border: '1px solid var(--border)', cursor: 'pointer', fontSize: 14, fontFamily: 'inherit', opacity: state.currentGuess.length === 0 ? 0.4 : 1 }}>
                ⌫
              </button>
              <button onClick={() => { import('@/lib/sounds').then(m => m.playSound('notification')).catch(() => {}); handleSubmit() }} disabled={state.currentGuess.length !== 4 || loading}
                style={{ marginLeft: 'auto', padding: '8px 20px', borderRadius: 10, background: 'var(--accent-blue)', color: 'white', fontWeight: 600, fontSize: 13, border: 'none', cursor: state.currentGuess.length !== 4 || loading ? 'not-allowed' : 'pointer', opacity: state.currentGuess.length !== 4 ? 0.4 : 1, fontFamily: 'inherit' }}>
                {loading ? '...' : 'Check'}
              </button>
            </div>

            {/* Color palette */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {COLORS.map(color => (
                <button key={color} onClick={() => addColor(color)}
                  style={{ width: 36, height: 36, borderRadius: '50%', background: COLOR_HEX[color], border: '2px solid rgba(255,255,255,0.2)', cursor: 'pointer', transition: 'transform 0.1s' }}
                  onMouseEnter={e => (e.target as HTMLElement).style.transform = 'scale(1.15)'}
                  onMouseLeave={e => (e.target as HTMLElement).style.transform = 'scale(1)'}
                />
              ))}
            </div>
          </>
        )}

        {state.phase === 'lost' && (
          <div style={{ marginTop: 12, padding: 12, borderRadius: 8, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', fontSize: 13, color: 'var(--accent-red)' }}>
            The secret code was: {state.secret.map(c => `[${c}]`).join(' ')}
          </div>
        )}
        {state.phase !== 'playing' && (
          <button onClick={() => { const s = getInitialState(); setState(s); setGameState(s) }}
            style={{ marginTop: 14, width: '100%', padding: '10px', borderRadius: 10, background: 'var(--accent-blue)', color: 'white', fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
            New Game
          </button>
        )}
      </div>
    </GameBoard>
  )
}
