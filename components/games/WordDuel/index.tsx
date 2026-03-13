'use client'

import { useState, useEffect, useCallback } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { useUIStore } from '@/stores/uiStore'
import { getInitialState, submitGuess } from '@/lib/games/word-duel/engine'
import { GameBoard } from '@/components/game/GameBoard'
import type { WordDuelState, LetterResult } from '@/lib/types/game'

const RESULT_BG: Record<LetterResult, string> = {
  correct: '#16a34a',
  present: '#d97706',
  absent: '#374151',
}
const RESULT_BORDER: Record<LetterResult, string> = {
  correct: '#22c55e',
  present: '#f59e0b',
  absent: '#4b5563',
}

const KEYBOARD_ROWS = [
  'QWERTYUIOP'.split(''),
  'ASDFGHJKL'.split(''),
  ['ENTER', ...'ZXCVBNM'.split(''), '⌫'],
]

export default function WordDuelGame() {
  const { aiConfig, setGameState, setIsAIThinking, setAIResponse, endGame } = useGameStore()
  const { openPostGameModal } = useUIStore()
  const [state, setState] = useState<WordDuelState>(getInitialState(aiConfig?.difficulty ?? 'medium'))
  const [shake, setShake] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => { setState(getInitialState(aiConfig?.difficulty ?? 'medium')) }, [aiConfig?.difficulty])

  const handleKey = useCallback(async (key: string) => {
    if (state.phase !== 'playing' || loading) return
    if (key === '⌫' || key === 'BACKSPACE') { setState(s => ({ ...s, currentGuess: s.currentGuess.slice(0, -1) })); return }
    if (key === 'ENTER') {
      if (state.currentGuess.length !== 5) { setShake(true); setTimeout(() => setShake(false), 500); return }
      setLoading(true); setIsAIThinking(true)
      const newState = submitGuess(state, state.currentGuess)
      setState(newState); setGameState(newState)
      try {
        const res = await fetch('/api/ai/move', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gameName: 'word-duel', aiConfig: { ...aiConfig, role: 'character' }, gameState: { guess: state.currentGuess, attemptsLeft: newState.attemptsLeft, guessCount: newState.guesses.length } }) })
        if (res.ok) { const data = await res.json(); setAIResponse(data) }
      } catch {}
      if (newState.phase !== 'playing') { endGame(newState.phase === 'won' ? 'win' : 'loss'); openPostGameModal() }
      setLoading(false); setIsAIThinking(false); return
    }
    if (/^[A-Z]$/.test(key) && state.currentGuess.length < 5) setState(s => ({ ...s, currentGuess: s.currentGuess + key }))
  }, [state, loading, aiConfig, setGameState, setIsAIThinking, setAIResponse, endGame, openPostGameModal])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => handleKey(e.key.toUpperCase())
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleKey])

  return (
    <GameBoard title="Word Duel" subtitle={`Guess the 5-letter word • ${state.attemptsLeft} tries left`}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
        {/* Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {Array.from({ length: 6 }, (_, rowIdx) => {
            const guess = state.guesses[rowIdx]
            const isCurrent = rowIdx === state.guesses.length && state.phase === 'playing'
            const word = guess?.word ?? (isCurrent ? state.currentGuess.padEnd(5) : '')
            return (
              <div key={rowIdx} style={{ display: 'flex', gap: 6, animation: isCurrent && shake ? 'shake 0.3s ease' : 'none' }}>
                {word.split('').map((letter, colIdx) => {
                  const result = guess?.results[colIdx]
                  return (
                    <div key={colIdx} style={{ width: 52, height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, borderRadius: 8, border: `2px solid ${result ? RESULT_BORDER[result] : letter.trim() ? 'var(--text-secondary)' : 'var(--border)'}`, background: result ? RESULT_BG[result] : letter.trim() ? 'var(--bg-elevated)' : 'var(--bg-elevated)', color: 'var(--text-primary)', transition: 'background 0.3s, border-color 0.3s' }}>
                      {letter.trim()}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>

        {state.phase === 'lost' && (
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: 'var(--accent-red)', fontWeight: 600, fontSize: 14 }}>The word was:</p>
            <p style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginTop: 4 }}>{state.secret}</p>
          </div>
        )}

        {/* Keyboard */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%', maxWidth: 340 }}>
          {KEYBOARD_ROWS.map((row, ri) => (
            <div key={ri} style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
              {row.map(key => {
                const result = key.length === 1 ? state.letterStates[key] : undefined
                return (
                  <button key={key} onClick={() => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); handleKey(key) }}
                    style={{ width: key.length > 1 ? 'auto' : 34, padding: key.length > 1 ? '0 8px' : undefined, height: 44, borderRadius: 6, fontWeight: 600, fontSize: 13, border: 'none', cursor: 'pointer', fontFamily: 'inherit', background: result === 'correct' ? '#16a34a' : result === 'present' ? '#d97706' : result === 'absent' ? '#374151' : 'var(--bg-elevated)', color: result ? 'white' : 'var(--text-primary)' }}>
                    {key}
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        {state.phase !== 'playing' && (
          <button onClick={() => { const s = getInitialState(aiConfig?.difficulty); setState(s); setGameState(s) }}
            style={{ padding: '10px 24px', borderRadius: 10, background: 'var(--accent-blue)', color: 'white', fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
            New Game
          </button>
        )}
      </div>
    </GameBoard>
  )
}
