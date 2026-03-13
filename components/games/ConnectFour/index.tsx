'use client'

import { useState, useCallback, useEffect } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { useUIStore } from '@/stores/uiStore'
import { getInitialState, dropPiece, getBestCol } from '@/lib/games/connect-four/engine'
import { GameBoard } from '@/components/game/GameBoard'
import type { ConnectFourState } from '@/lib/types/game'

const PLAYER_BG = ['', '#ef4444', '#eab308']
const PLAYER_LABEL = ['', 'You', 'AI']

export default function ConnectFourGame() {
  const { aiConfig, sessionId, startTime, setGameState, setIsAIThinking, addMove, setAIResponse, endGame, setSkillDelta, setPostGameAnalysis } = useGameStore()
  const { openPostGameModal } = useUIStore()
  const [state, setState] = useState<ConnectFourState>(getInitialState())
  const [hoverCol, setHoverCol] = useState<number | null>(null)
  const [moveStartTime, setMoveStartTime] = useState(Date.now())

  useEffect(() => { setState(getInitialState()) }, [])

  const handleEnd = useCallback(async (st: ConnectFourState) => {
    const outcome = st.winner === 1 ? 'win' : st.winner === 2 ? 'loss' : 'draw'
    endGame(outcome)
    openPostGameModal()
    if (sessionId && !sessionId.startsWith('local-')) {
      try {
        const res = await fetch('/api/game/end', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId, gameName: 'connect-four', outcome, moves: [], durationSeconds: Math.round((Date.now() - (startTime ?? Date.now())) / 1000) }) })
        if (res.ok) { const data = await res.json(); if (data.skillDelta !== undefined) setSkillDelta(data.skillDelta); if (data.analysis) setPostGameAnalysis(data.analysis) }
      } catch {}
    }
  }, [sessionId, startTime, endGame, openPostGameModal, setSkillDelta, setPostGameAnalysis])

  const handleColClick = useCallback(async (col: number) => {
    if (state.winner || state.currentPlayer !== 1) return
    const elapsed = Date.now() - moveStartTime
    const newState = dropPiece(state, col)
    if (newState === state) return
    setState(newState); setGameState(newState); setMoveStartTime(Date.now())
    if (newState.winner) { await handleEnd(newState); return }
    if (!aiConfig) return
    setIsAIThinking(true)
    try {
      const res = await fetch('/api/ai/move', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId, gameName: 'connect-four', aiConfig, gameState: newState }) })
      let aiCol: number; let aiReaction = ''
      if (res.ok) { const data = await res.json(); aiReaction = data.reaction ?? ''; setAIResponse(data); aiCol = parseInt(data.move ?? '-1'); if (isNaN(aiCol) || aiCol < 0 || aiCol >= 7) aiCol = getBestCol(newState.board, 2, aiConfig.difficulty) }
      else { aiCol = getBestCol(newState.board, 2, aiConfig.difficulty) }
      addMove({ moveNumber: state.moveCount + 1, playerMove: `Col ${col}`, aiMove: `Col ${aiCol}`, aiReaction, timeTakenMs: elapsed })
      const aiState = dropPiece(newState, aiCol)
      setState(aiState); setGameState(aiState)
      if (aiState.winner) await handleEnd(aiState)
    } catch {
      const aiCol = getBestCol(newState.board, 2, aiConfig.difficulty)
      const aiState = dropPiece(newState, aiCol)
      setState(aiState); setGameState(aiState)
      if (aiState.winner) await handleEnd(aiState)
    } finally { setIsAIThinking(false) }
  }, [state, moveStartTime, aiConfig, sessionId, handleEnd, setGameState, setIsAIThinking, addMove, setAIResponse])

  return (
    <GameBoard title="Connect Four" subtitle="Connect 4 pieces in a row">
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 13 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#ef4444' }} />
            <span style={{ color: 'var(--text-secondary)' }}>You (P1)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#eab308' }} />
            <span style={{ color: 'var(--text-secondary)' }}>AI (P2)</span>
          </div>
        </div>

        {state.winner && (
          <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-amber)' }}>
            {state.winner === 'draw' ? "It's a Draw!" : `${PLAYER_LABEL[state.winner as number]} Wins! ${state.winner === 1 ? '🎉' : '😢'}`}
          </p>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, width: '100%', maxWidth: 370 }}>
          {Array.from({ length: 7 }, (_, c) => (
            <div key={c} style={{ height: 5, borderRadius: 3, background: hoverCol === c && !state.winner ? 'var(--accent-blue)' : 'transparent', transition: 'background 0.15s' }} />
          ))}
        </div>

        <div style={{ background: '#1d4ed8', borderRadius: 12, padding: 10, border: '3px solid #1e40af', boxShadow: '0 8px 24px rgba(29,78,216,0.35)', display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, width: '100%', maxWidth: 370 }}>
          {state.board.map((row, r) =>
            row.map((cell, c) => {
              const isWin = state.winCells?.some(([wr, wc]) => wr === r && wc === c)
              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); handleColClick(c) }}
                  onMouseEnter={() => setHoverCol(c)}
                  onMouseLeave={() => setHoverCol(null)}
                  style={{ aspectRatio: '1', borderRadius: '50%', border: `2px solid ${isWin ? '#f59e0b' : 'rgba(255,255,255,0.15)'}`, background: cell ? PLAYER_BG[cell] : '#f0f9ff', cursor: state.winner || cell ? 'default' : 'pointer', transform: isWin ? 'scale(1.1)' : 'scale(1)', transition: 'transform 0.15s', padding: 0, boxShadow: isWin ? '0 0 16px rgba(245,158,11,0.6)' : 'none' }}
                />
              )
            })
          )}
        </div>

        {state.winner && (
          <button onClick={() => { setState(getInitialState()); setGameState(getInitialState()) }}
            style={{ padding: '10px 24px', borderRadius: 10, background: 'var(--accent-blue)', color: 'white', fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
            New Game
          </button>
        )}
      </div>
    </GameBoard>
  )
}
