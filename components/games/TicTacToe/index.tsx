'use client'

import { useState, useCallback, useEffect } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { useUIStore } from '@/stores/uiStore'
import { getInitialState, applyMove, getBestMove } from '@/lib/games/tic-tac-toe/engine'
import { GameBoard } from '@/components/game/GameBoard'
import type { TicTacToeState } from '@/lib/types/game'

export default function TicTacToeGame() {
  const { aiConfig, sessionId, startTime, setGameState, setIsAIThinking, addMove, setAIResponse, endGame, setSkillDelta, setPostGameAnalysis } = useGameStore()
  const { openPostGameModal } = useUIStore()

  const [state, setState] = useState<TicTacToeState>(getInitialState())
  const [moveStartTime, setMoveStartTime] = useState(Date.now())
  const isAIGame = aiConfig?.role !== undefined
  const aiPlayer = 'O'

  useEffect(() => { setState(getInitialState()); setMoveStartTime(Date.now()) }, [])

  const handleGameEnd = useCallback(async (st: TicTacToeState) => {
    const outcome = st.winner === 'X' ? 'win' : st.winner === 'O' ? 'loss' : 'draw'
    endGame(outcome)
    openPostGameModal()
    if (sessionId && !sessionId.startsWith('local-')) {
      const moves = useGameStore.getState().moveHistory.map(m => ({ playerMove: m.playerMove, aiMove: m.aiMove ?? null, timeTakenMs: m.timeTakenMs }))
      try {
        const res = await fetch('/api/game/end', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId, gameName: 'tic-tac-toe', outcome, moves, durationSeconds: Math.round((Date.now() - (startTime ?? Date.now())) / 1000) }) })
        if (res.ok) { const data = await res.json(); if (data.skillDelta !== undefined) setSkillDelta(data.skillDelta); if (data.analysis) setPostGameAnalysis(data.analysis) }
      } catch {}
    }
  }, [sessionId, startTime, endGame, openPostGameModal, setSkillDelta, setPostGameAnalysis])

  const handleCellClick = useCallback(async (index: number) => {
    if (state.board[index] !== null || state.winner) return
    const elapsed = Date.now() - moveStartTime
    const newState = applyMove(state, index)
    setState(newState); setGameState(newState); setMoveStartTime(Date.now())
    if (newState.winner) { await handleGameEnd(newState); return }
    if (!isAIGame) return
    setIsAIThinking(true)
    try {
      const res = await fetch('/api/ai/move', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId, gameName: 'tic-tac-toe', aiConfig, gameState: { board: newState.board, currentPlayer: aiPlayer } }) })
      let aiMove: number; let aiReaction = ''
      if (res.ok) { const data = await res.json(); aiReaction = data.reaction ?? ''; setAIResponse(data); aiMove = parseInt(data.move ?? '-1'); if (isNaN(aiMove) || aiMove < 0) aiMove = getBestMove(newState.board, aiPlayer, aiConfig?.difficulty ?? 'medium') }
      else { aiMove = getBestMove(newState.board, aiPlayer, aiConfig?.difficulty ?? 'medium') }
      addMove({ moveNumber: state.moveCount + 1, playerMove: `Cell ${index}`, aiMove: aiMove >= 0 ? `Cell ${aiMove}` : null, aiReaction, timeTakenMs: elapsed })
      if (aiMove >= 0) { const aiState = applyMove(newState, aiMove); setState(aiState); setGameState(aiState); if (aiState.winner) await handleGameEnd(aiState) }
    } catch (err) {
      console.error(err)
      const fallbackMove = getBestMove(newState.board, aiPlayer, aiConfig?.difficulty ?? 'medium')
      if (fallbackMove >= 0) { const aiState = applyMove(newState, fallbackMove); setState(aiState); setGameState(aiState); if (aiState.winner) await handleGameEnd(aiState) }
    } finally { setIsAIThinking(false) }
  }, [state, moveStartTime, isAIGame, sessionId, aiConfig, handleGameEnd, setGameState, setIsAIThinking, addMove, setAIResponse])

  const handleReset = () => { const fresh = getInitialState(); setState(fresh); setGameState(fresh); setMoveStartTime(Date.now()) }

  const statusText = state.winner === 'draw' ? "It's a Draw!" : state.winner ? (state.winner === 'X' ? '🎉 You Win!' : '😢 AI Wins!') : state.currentPlayer === 'X' ? 'Your turn (✕)' : 'AI is thinking...'

  return (
    <GameBoard title="Tic Tac Toe" subtitle="Get 3 in a row to win">
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
        {/* Status */}
        <p style={{ fontSize: 16, fontWeight: 600, color: state.winner ? 'var(--accent-amber)' : 'var(--text-secondary)' }}>{statusText}</p>

        {/* Board — warm wood frame */}
        <div style={{ background: 'linear-gradient(135deg, #d4a96a, #c49252)', padding: 14, borderRadius: 14, boxShadow: '0 8px 24px rgba(100,60,20,0.2)', width: '100%', maxWidth: 320 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {state.board.map((cell, i) => {
              const isWinCell = state.winLine?.includes(i)
              return (
                <button
                  key={i}
                  onClick={() => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); handleCellClick(i) }}
                  disabled={!!cell || !!state.winner}
                  style={{
                    aspectRatio: '1',
                    minHeight: 88,
                    borderRadius: 8,
                    border: `2px solid ${isWinCell ? '#f59e0b' : 'rgba(139,90,20,0.25)'}`,
                    background: isWinCell ? 'rgba(245,158,11,0.25)' : '#fffdf7',
                    cursor: cell || state.winner ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 36,
                    fontWeight: 700,
                    color: cell === 'X' ? 'var(--accent-blue)' : 'var(--accent-amber)',
                    transition: 'border-color 0.15s, background 0.15s',
                    fontFamily: 'inherit',
                    boxShadow: isWinCell ? '0 0 12px rgba(245,158,11,0.4)' : 'none',
                  }}
                  onMouseEnter={e => { if (!cell && !state.winner) { (e.target as HTMLElement).style.borderColor = 'var(--accent-blue)'; (e.target as HTMLElement).style.background = 'rgba(219,234,254,0.9)' } }}
                  onMouseLeave={e => { if (!cell && !state.winner) { (e.target as HTMLElement).style.borderColor = 'rgba(139,90,20,0.25)'; (e.target as HTMLElement).style.background = '#fffdf7' } }}
                >
                  {cell === 'X' ? '✕' : cell === 'O' ? '○' : ''}
                </button>
              )
            })}
          </div>
        </div>

        {/* Score indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 13 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: 'var(--accent-blue)', fontWeight: 700, fontSize: 18 }}>✕</span>
            <span style={{ color: 'var(--text-secondary)' }}>You</span>
          </div>
          <div style={{ width: 1, height: 24, background: 'var(--border)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: 'var(--accent-amber)', fontWeight: 700, fontSize: 18 }}>○</span>
            <span style={{ color: 'var(--text-secondary)' }}>AI</span>
          </div>
        </div>

        {/* Reset */}
        {state.winner && (
          <button onClick={handleReset} style={{ padding: '10px 24px', borderRadius: 10, background: 'var(--accent-blue)', color: 'white', fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
            New Game
          </button>
        )}
      </div>
    </GameBoard>
  )
}
