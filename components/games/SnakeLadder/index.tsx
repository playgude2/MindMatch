'use client'

import { useState, useCallback, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { useGameStore } from '@/stores/gameStore'
import { useUIStore } from '@/stores/uiStore'
import { getInitialState, rollDice, applyMove, SNAKES, LADDERS } from '@/lib/games/snake-ladder/engine'
import { GameBoard } from '@/components/game/GameBoard'
import type { SnakeLadderState } from '@/lib/types/game'
import diceAnimation from '@/public/animations/dice.json'

const Lottie = dynamic(() => import('lottie-react'), { ssr: false })

function generateBoard() {
  const board: number[] = []
  for (let row = 9; row >= 0; row--) {
    const rowFromBottom = 9 - row
    if (rowFromBottom % 2 === 0) {
      for (let c = 1; c <= 10; c++) board.push(row * 10 + c)
    } else {
      for (let c = 10; c >= 1; c--) board.push(row * 10 + c)
    }
  }
  return board
}
const BOARD = generateBoard()
const DICE_FACES = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅']

export default function SnakeLadderGame() {
  const { aiConfig, setGameState, setIsAIThinking, setAIResponse, endGame } = useGameStore()
  const { openPostGameModal } = useUIStore()
  const [state, setState] = useState<SnakeLadderState>(getInitialState(['You'], 1))
  const [rolling, setRolling] = useState(false)
  const [diceDisplay, setDiceDisplay] = useState<number | null>(null)

  useEffect(() => { setState(getInitialState(['You'], 1)) }, [])

  const handleRoll = useCallback(async () => {
    if (rolling || state.phase === 'done') return
    const currentPlayer = state.players[state.currentPlayerIndex]
    if (!currentPlayer) return
    setRolling(true)
    for (let i = 0; i < 8; i++) { await new Promise(r => setTimeout(r, 80)); setDiceDisplay(Math.ceil(Math.random() * 6)) }
    const roll = rollDice()
    setDiceDisplay(roll)
    const newState = applyMove(state, roll)
    setState(newState); setGameState(newState)
    if (newState.phase === 'done') { const outcome = newState.winner === 'p0' ? 'win' : 'loss'; endGame(outcome); openPostGameModal() }
    if (newState.phase !== 'done' && newState.players[newState.currentPlayerIndex]?.isAI) {
      setTimeout(async () => {
        setIsAIThinking(true)
        try {
          const res = await fetch('/api/ai/move', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gameName: 'snake-ladder', aiConfig, gameState: newState }) })
          if (res.ok) { const data = await res.json(); setAIResponse(data) }
        } catch {}
        setIsAIThinking(false)
        const aiRoll = rollDice(); setDiceDisplay(aiRoll)
        const aiState = applyMove(newState, aiRoll)
        setState(aiState); setGameState(aiState)
        if (aiState.phase === 'done') { const outcome = aiState.winner === 'p0' ? 'win' : 'loss'; endGame(outcome); openPostGameModal() }
        setRolling(false)
      }, 1500)
    } else { setRolling(false) }
  }, [rolling, state, aiConfig, setGameState, setIsAIThinking, setAIResponse, endGame, openPostGameModal])

  const currentPlayer = state.players[state.currentPlayerIndex]

  return (
    <GameBoard title="Snakes & Ladders" subtitle="Race to 100!">
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 20 }}>
        {/* Players */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          {state.players.map((p, i) => (
            <div key={p.id} style={{ flex: 1, padding: 12, borderRadius: 10, border: `1px solid ${i === state.currentPlayerIndex ? 'var(--accent-blue)' : 'var(--border)'}`, background: i === state.currentPlayerIndex ? 'rgba(59,130,246,0.08)' : 'var(--bg-elevated)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: p.color }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</span>
                {p.isAI && <span style={{ fontSize: 11, color: 'var(--accent-blue)', marginLeft: 'auto' }}>AI</span>}
              </div>
              <p style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginTop: 4 }}>{p.position}</p>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Position</p>
            </div>
          ))}
        </div>

        {/* Board */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 2, marginBottom: 12, borderRadius: 8, overflow: 'hidden' }}>
          {BOARD.map((num) => {
            const isSnakeHead = num in SNAKES
            const isLadderBottom = num in LADDERS
            const playersHere = state.players.filter(p => p.position === num)
            return (
              <div key={num} style={{ aspectRatio: '1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 7, fontWeight: 700, background: isSnakeHead ? 'rgba(239,68,68,0.25)' : isLadderBottom ? 'rgba(34,197,94,0.25)' : num % 2 === 0 ? '#fff8e7' : '#fef3c7', position: 'relative' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: 6 }}>{num}</span>
                {playersHere.map(p => (
                  <div key={p.id} style={{ width: 8, height: 8, borderRadius: '50%', background: p.color }} />
                ))}
                {isSnakeHead && <span style={{ fontSize: 8 }}>🐍</span>}
                {isLadderBottom && <span style={{ fontSize: 8 }}>🪜</span>}
              </div>
            )
          })}
        </div>

        {/* Event */}
        {state.lastEvent && (
          <div style={{ marginBottom: 12, padding: 10, borderRadius: 8, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', color: 'var(--accent-amber)', fontSize: 13, textAlign: 'center' }}>
            {state.lastEvent}
          </div>
        )}

        {/* Roll */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
          <div style={{ width: 72, height: 72, position: 'relative' }}>
            {rolling ? (
              <Lottie animationData={diceAnimation} loop style={{ width: '100%', height: '100%' }} />
            ) : (
              <div style={{ fontSize: 56, lineHeight: '72px', textAlign: 'center' }}>
                {diceDisplay ? DICE_FACES[diceDisplay] : '🎲'}
              </div>
            )}
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{currentPlayer?.name}&apos;s turn</p>
            <button
              onClick={() => { import('@/lib/sounds').then(m => m.playSound('diceRoll')).catch(() => {}); handleRoll() }}
              disabled={rolling || state.phase === 'done' || !currentPlayer || !!currentPlayer.isAI}
              style={{ padding: '10px 24px', borderRadius: 10, background: 'var(--accent-blue)', color: 'white', fontWeight: 600, fontSize: 14, border: 'none', cursor: rolling || state.phase === 'done' || !!currentPlayer?.isAI ? 'not-allowed' : 'pointer', opacity: rolling || !!currentPlayer?.isAI ? 0.5 : 1, fontFamily: 'inherit' }}
            >
              {rolling ? 'Rolling...' : 'Roll Dice 🎲'}
            </button>
          </div>
        </div>
      </div>
    </GameBoard>
  )
}
