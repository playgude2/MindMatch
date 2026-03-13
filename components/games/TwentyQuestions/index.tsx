'use client'

import { useState, useEffect, useRef } from 'react'
import { Send, Loader2 } from 'lucide-react'
import { useGameStore } from '@/stores/gameStore'
import { useUIStore } from '@/stores/uiStore'
import { getInitialState, addQuestion, setWon, setLost } from '@/lib/games/twenty-questions/engine'
import { GameBoard } from '@/components/game/GameBoard'
import type { TwentyQuestionsState } from '@/lib/types/game'

const TOPICS_EASY = ['dog', 'apple', 'car', 'house', 'book', 'phone', 'chair', 'tree', 'fish', 'shoe']
const TOPICS_HARD = ['glacier', 'democracy', 'photosynthesis', 'Renaissance', 'neutron star', 'calculus']

export default function TwentyQuestionsGame() {
  const { aiConfig, setGameState, setIsAIThinking, setAIResponse, endGame } = useGameStore()
  const { openPostGameModal } = useUIStore()
  const [state, setState] = useState<TwentyQuestionsState>(getInitialState())
  const [input, setInput] = useState('')
  const [secret, setSecret] = useState('')
  const [loading, setLoading] = useState(false)
  const [started, setStarted] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [state.questions])

  async function startGame() {
    setLoading(true)
    const diff = aiConfig?.difficulty ?? 'medium'
    const topics = diff === 'hard' ? TOPICS_HARD : TOPICS_EASY
    const picked = topics[Math.floor(Math.random() * topics.length)]
    setSecret(picked)
    const fresh = getInitialState(false)
    setState(fresh); setGameState(fresh); setStarted(true); setLoading(false)
  }

  async function askQuestion() {
    if (!input.trim() || loading || state.phase !== 'guessing') return
    const q = input.trim(); setInput(''); setLoading(true); setIsAIThinking(true)
    try {
      const res = await fetch('/api/ai/move', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gameName: 'twenty-questions', aiConfig: { ...aiConfig, role: 'game-master', personality: aiConfig?.personality ?? 'mysterious' }, gameState: { secret, question: q, questionsAsked: state.questions.length, remainingQuestions: state.remainingQuestions } }) })
      let answer = 'I cannot say.'; let isCorrect = false
      if (res.ok) { const data = await res.json(); setAIResponse(data); answer = data.reaction ?? data.move ?? 'Hmm...' }
      const qLower = q.toLowerCase(); const secLower = secret.toLowerCase()
      if (qLower.includes(secLower) || secLower.includes(qLower.replace(/is it a?n? ?/, '').trim())) { isCorrect = true; answer = `Yes! That's right! It IS a ${secret}! 🎉` }
      const newState = addQuestion(state, q, answer); setState(newState); setGameState(newState)
      if (isCorrect) { const won = setWon(newState); setState(won); setGameState(won); endGame('win'); openPostGameModal() }
      else if (newState.remainingQuestions === 0) { const lost = setLost(newState); setState(lost); setGameState(lost); endGame('loss'); openPostGameModal() }
    } catch { const newState = addQuestion(state, q, 'I cannot answer that right now.'); setState(newState); setGameState(newState) }
    finally { setLoading(false); setIsAIThinking(false) }
  }

  if (!started) {
    return (
      <GameBoard title="20 Questions" subtitle="Guess the AI's secret in 20 yes/no questions">
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>🧠</div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Ready to guess?</h2>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 24 }}>I&apos;ll think of something. Ask yes/no questions to figure it out!</p>
          <button onClick={startGame} disabled={loading} style={{ padding: '11px 32px', borderRadius: 10, background: 'var(--accent-blue)', color: 'white', fontWeight: 600, fontSize: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.5 : 1, display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: 'inherit' }}>
            {loading ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Starting...</> : '🚀 Start Game'}
          </button>
        </div>
      </GameBoard>
    )
  }

  return (
    <GameBoard title="20 Questions" subtitle={`${state.remainingQuestions} questions remaining`}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Progress */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, height: 6, borderRadius: 3, background: 'var(--bg-elevated)' }}>
            <div style={{ height: '100%', borderRadius: 3, background: 'var(--accent-blue)', width: `${((20 - state.remainingQuestions) / 20) * 100}%`, transition: 'width 0.3s' }} />
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>{20 - state.remainingQuestions}/20</span>
        </div>

        {/* Q&A Log */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 380, overflowY: 'auto' }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>🤖</div>
            <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 12px', fontSize: 13, color: 'var(--text-secondary)' }}>
              I&apos;m thinking of something. Ask me yes/no questions to guess what it is!
            </div>
          </div>

          {state.questions.map((qa, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <div style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)', borderRadius: 10, padding: '8px 12px', fontSize: 13, color: 'var(--text-primary)', maxWidth: '80%' }}>{qa.question}</div>
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>👤</div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>🤖</div>
                <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 12px', fontSize: 13, color: 'var(--text-secondary)' }}>{qa.answer}</div>
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>🤖</div>
              <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 12px', display: 'flex', gap: 4, alignItems: 'center' }}>
                {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-blue)' }} />)}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {state.phase === 'guessing' && (
          <div style={{ display: 'flex', gap: 8 }}>
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && askQuestion()} placeholder="Ask a yes/no question..." disabled={loading} className="input" style={{ flex: 1 }} />
            <button onClick={() => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); askQuestion() }} disabled={loading || !input.trim()} style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--accent-blue)', color: 'white', border: 'none', cursor: loading || !input.trim() ? 'not-allowed' : 'pointer', opacity: loading || !input.trim() ? 0.5 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Send size={16} />
            </button>
          </div>
        )}
        {state.phase === 'won' && <div style={{ textAlign: 'center', fontSize: 18, fontWeight: 700, color: 'var(--accent-amber)' }}>🎉 You guessed it! The answer was &quot;{secret}&quot;!</div>}
        {state.phase === 'lost' && <div style={{ textAlign: 'center', fontSize: 18, fontWeight: 700, color: 'var(--accent-red)' }}>😢 Out of questions! It was &quot;{secret}&quot;</div>}
      </div>
    </GameBoard>
  )
}
