'use client'

import { useState } from 'react'
import { Loader2, CheckCircle, XCircle } from 'lucide-react'
import { useGameStore } from '@/stores/gameStore'
import { getInitialState, setStatements, pickStatement, nextRound } from '@/lib/games/two-truths/engine'
import { GameBoard } from '@/components/game/GameBoard'
import type { TwoTruthsState, Statement } from '@/lib/types/game'

export default function TwoTruthsGame() {
  const { aiConfig, setGameState, setIsAIThinking, setAIResponse } = useGameStore()
  const [state, setState] = useState<TwoTruthsState>(getInitialState())
  const [loading, setLoading] = useState(false)
  const [started, setStarted] = useState(false)
  const [topic, setTopic] = useState('')

  async function fetchStatements() {
    setLoading(true); setIsAIThinking(true)
    try {
      const res = await fetch('/api/ai/move', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gameName: 'two-truths', aiConfig: { ...aiConfig, role: 'character', personality: aiConfig?.personality ?? 'mysterious' }, gameState: { round: state.round, score: state.score, topic: topic || 'general knowledge' } }) })
      if (res.ok) {
        const data = await res.json(); setAIResponse(data)
        try {
          const parsed = JSON.parse(data.move ?? '{}')
          if (Array.isArray(parsed.statements)) {
            const lieIdx = parsed.statements.findIndex((s: Statement) => s.isLie)
            const newState = setStatements(state, parsed.statements, lieIdx)
            setState(newState); setGameState(newState); setStarted(true); setLoading(false); setIsAIThinking(false); return
          }
        } catch {}
      }
      const fallback: Statement[] = [
        { text: "I can solve a Rubik's cube in under a minute", isLie: false },
        { text: "I've visited every continent", isLie: true },
        { text: "I once won a chess tournament", isLie: false },
      ]
      const newState = setStatements(state, fallback, 1)
      setState(newState); setGameState(newState)
    } catch {}
    setStarted(true); setLoading(false); setIsAIThinking(false)
  }

  function handlePick(index: number) {
    if (state.phase !== 'picking') return
    const newState = pickStatement(state, index)
    setState(newState); setGameState(newState)
  }

  function handleNextRound() {
    const newState = nextRound(state)
    setState(newState); setGameState(newState); fetchStatements()
  }

  if (!started) {
    return (
      <GameBoard title="Two Truths & A Lie" subtitle="Spot the lie!">
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>🤥</div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Ready to be deceived?</h2>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 20 }}>I&apos;ll give you 3 statements. One is a lie. Can you spot it?</p>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="Topic (optional, e.g. 'space', 'history')" className="input" style={{ marginBottom: 16 }} />
          <br />
          <button onClick={fetchStatements} disabled={loading}
            style={{ padding: '11px 32px', borderRadius: 10, background: 'var(--accent-blue)', color: 'white', fontWeight: 600, fontSize: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.5 : 1, display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: 'inherit' }}>
            {loading ? <><Loader2 size={15} /> Loading...</> : '🚀 Start'}
          </button>
        </div>
      </GameBoard>
    )
  }

  return (
    <GameBoard title="Two Truths & A Lie" subtitle={`Round ${state.round} • Score: ${state.score} • Streak: ${state.streak}🔥`}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 20 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', textAlign: 'center', marginBottom: 4 }}>Which one is the lie?</h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', marginBottom: 20 }}>Tap the statement you think is false</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {state.statements.map((stmt, i) => {
            const isRevealed = state.phase === 'revealed'
            const isLie = stmt.isLie
            const userPicked = state.userPick === i
            return (
              <button key={i} onClick={() => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); handlePick(i) }} disabled={isRevealed || loading}
                style={{ width: '100%', padding: '14px 16px', borderRadius: 10, border: `1px solid ${isRevealed ? (isLie ? 'rgba(239,68,68,0.5)' : 'rgba(34,197,94,0.5)') : userPicked ? 'var(--accent-blue)' : 'var(--border)'}`, background: isRevealed ? (isLie ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.08)') : userPicked ? 'rgba(59,130,246,0.1)' : 'var(--bg-elevated)', cursor: isRevealed || loading ? 'default' : 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <span style={{ color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: 13, marginTop: 1 }}>{i + 1}.</span>
                  <span style={{ flex: 1, fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.5 }}>{stmt.text}</span>
                  {isRevealed && (isLie ? <XCircle size={18} color="var(--accent-red)" style={{ flexShrink: 0 }} /> : <CheckCircle size={18} color="var(--accent-green)" style={{ flexShrink: 0 }} />)}
                </div>
              </button>
            )
          })}
        </div>

        {state.phase === 'revealed' && (
          <div style={{ marginTop: 20, textAlign: 'center' }}>
            {state.userPick === state.lieIndex
              ? <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent-green)' }}>🎉 Correct! You spotted the lie!</p>
              : <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent-red)' }}>😢 Wrong! Statement {state.lieIndex + 1} was the lie.</p>
            }
            <button onClick={handleNextRound} disabled={loading}
              style={{ marginTop: 14, padding: '10px 24px', borderRadius: 10, background: 'var(--accent-blue)', color: 'white', fontWeight: 600, fontSize: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.5 : 1, fontFamily: 'inherit' }}>
              {loading ? <Loader2 size={14} /> : 'Next Round →'}
            </button>
          </div>
        )}
      </div>
    </GameBoard>
  )
}
