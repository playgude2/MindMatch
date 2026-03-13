'use client'

import { useState, useCallback } from 'react'
import { Loader2, Skull, Users } from 'lucide-react'
import { useGameStore } from '@/stores/gameStore'
import { useUIStore } from '@/stores/uiStore'
import { getInitialState, eliminatePlayer, addDialogue } from '@/lib/games/mafia/engine'
import { GameBoard } from '@/components/game/GameBoard'
import { CharacterAvatar } from '@/components/game/CharacterAvatar'
import type { MafiaState, MafiaRole } from '@/lib/types/game'

const ROLE_ICONS: Record<MafiaRole, string> = { villager: '👤', mafia: '🔪', detective: '🔍', doctor: '💊' }
const ROLE_COLORS: Record<MafiaRole, string> = { villager: 'var(--text-secondary)', mafia: 'var(--accent-red)', detective: 'var(--accent-blue)', doctor: 'var(--accent-green)' }

export default function MafiaGame() {
  const { aiConfig, setGameState, setIsAIThinking, endGame } = useGameStore()
  const { openPostGameModal } = useUIStore()
  const [state, setState] = useState<MafiaState>(getInitialState(4))
  const [loading, setLoading] = useState(false)
  const [started, setStarted] = useState(false)

  const userPlayer = state.players.find(p => p.id === 'user')!

  const advancePhase = useCallback(async () => {
    if (loading) return
    setLoading(true); setIsAIThinking(true)
    try {
      const aiPlayers = state.players.filter(p => p.isAI && p.isAlive)
      const results = await Promise.allSettled(
        aiPlayers.slice(0, 3).map(async (agent) => {
          const res = await fetch('/api/ai/move', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gameName: 'mafia', aiConfig: { ...aiConfig, role: 'character', personality: agent.personality }, gameState: { phase: state.phase, day: state.day, agentName: agent.name, agentRole: state.phase === 'night' ? agent.role : 'hidden', alivePlayers: state.players.filter(p => p.isAlive).map(p => p.name), eliminatedLog: state.eliminatedLog } }) })
          if (res.ok) { const data = await res.json(); return { player: agent.name, text: data.reaction ?? `I'm watching everyone carefully...` } }
          return { player: agent.name, text: 'I have nothing to say.' }
        })
      )
      let newState = state
      results.forEach(r => { if (r.status === 'fulfilled') newState = addDialogue(newState, r.value.player, r.value.text) })
      if (state.phase === 'night') {
        const targets = state.players.filter(p => p.isAlive && p.role !== 'mafia')
        if (targets.length > 0) {
          const target = targets[Math.floor(Math.random() * targets.length)]
          newState = addDialogue(newState, 'Game Master', `🌙 Night falls... ${target.name} was eliminated!`)
          newState = eliminatePlayer(newState, target.id)
        }
      } else {
        newState = { ...newState, phase: newState.phase === 'day' ? 'voting' : 'night' }
      }
      setState(newState); setGameState(newState)
      if (newState.winner) { endGame(newState.winner === 'villagers' ? 'win' : 'loss'); openPostGameModal() }
    } catch (err) { console.error(err) }
    setLoading(false); setIsAIThinking(false)
  }, [loading, state, aiConfig, setGameState, setIsAIThinking, endGame, openPostGameModal])

  function handleVote(targetId: string) {
    if (state.phase !== 'voting') return
    const target = state.players.find(p => p.id === targetId)!
    let newState = addDialogue(state, 'You', `I vote to eliminate ${target.name}!`)
    newState = eliminatePlayer(newState, targetId)
    newState = { ...newState, phase: 'night' }
    setState(newState); setGameState(newState)
    if (newState.winner) { endGame(newState.winner === 'villagers' ? 'win' : 'loss'); openPostGameModal() }
  }

  if (!started) {
    return (
      <GameBoard title="Mafia" subtitle="Social deduction with AI agents">
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>🕵️</div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Mafia / Werewolf</h2>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 4 }}>You&apos;re a villager. 4 AI agents surround you — some are mafia.</p>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 20 }}>Find and eliminate the mafia before they outnumber the villagers!</p>
          <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: 14, marginBottom: 20, textAlign: 'left' }}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 8 }}>Your role: <span style={{ color: ROLE_COLORS[userPlayer.role] }}>{ROLE_ICONS[userPlayer.role]} {userPlayer.role}</span></p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Night: Mafia secretly eliminates a player</p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Day: AI agents argue. You vote to eliminate.</p>
          </div>
          <button onClick={() => setStarted(true)} style={{ padding: '11px 32px', borderRadius: 10, background: 'var(--accent-blue)', color: 'white', fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
            🎮 Start Game
          </button>
        </div>
      </GameBoard>
    )
  }

  return (
    <GameBoard title={`Mafia — Day ${state.day}`} subtitle={`Phase: ${state.phase.toUpperCase()}`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Players */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
            <Users size={15} color="var(--text-muted)" />
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Players</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {state.players.map(p => (
              <div key={p.id} style={{ padding: 12, borderRadius: 10, border: `1px solid ${!p.isAlive ? 'rgba(255,255,255,0.05)' : p.id === 'user' ? 'rgba(59,130,246,0.4)' : 'var(--border)'}`, background: !p.isAlive ? 'rgba(255,255,255,0.02)' : p.id === 'user' ? 'rgba(59,130,246,0.08)' : 'var(--bg-elevated)', opacity: !p.isAlive ? 0.5 : 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  {p.isAI && p.personality ? (
                    <CharacterAvatar personality={p.personality} size={32} isSpeaking={false} />
                  ) : (
                    <span style={{ fontSize: 16 }}>{p.isAlive ? (p.isRevealed ? ROLE_ICONS[p.role] : '👤') : '💀'}</span>
                  )}
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                  {p.id === 'user' && <span style={{ fontSize: 11, color: 'var(--accent-blue)', marginLeft: 'auto' }}>You</span>}
                </div>
                {(p.isRevealed || p.id === 'user') && (
                  <span style={{ fontSize: 11, textTransform: 'capitalize', color: ROLE_COLORS[p.role] }}>{p.role}</span>
                )}
                {state.phase === 'voting' && p.isAlive && p.id !== 'user' && (
                  <button onClick={() => handleVote(p.id)}
                    style={{ marginTop: 8, width: '100%', padding: '4px 0', borderRadius: 6, background: 'rgba(239,68,68,0.3)', color: '#fca5a5', fontSize: 12, border: '1px solid rgba(239,68,68,0.4)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, fontFamily: 'inherit' }}>
                    <Skull size={11} /> Vote Out
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Dialogue */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 10 }}>Game Log</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
            {state.dialogue.length === 0 && <p style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0' }}>The game begins...</p>}
            {state.dialogue.map((d, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, fontSize: 13 }}>
                <span style={{ color: 'var(--accent-blue)', fontWeight: 600, flexShrink: 0 }}>{d.player}:</span>
                <span style={{ color: 'var(--text-secondary)' }}>{d.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action */}
        {state.winner ? (
          <div style={{ background: 'var(--bg-card)', border: `1px solid ${state.winner === 'villagers' ? 'rgba(34,197,94,0.4)' : 'rgba(239,68,68,0.4)'}`, borderRadius: 12, padding: 20, textAlign: 'center' }}>
            <p style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>{state.winner === 'villagers' ? '🎉 Villagers Win!' : '😈 Mafia Wins!'}</p>
          </div>
        ) : (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
            {state.phase === 'voting' ? (
              <p style={{ fontSize: 13, color: 'var(--accent-amber)', textAlign: 'center' }}>☀️ Day Phase — Vote to eliminate a suspect!</p>
            ) : (
              <button onClick={() => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); advancePhase() }} disabled={loading}
                style={{ width: '100%', padding: '12px 0', borderRadius: 10, background: 'var(--accent-blue)', color: 'white', fontWeight: 600, fontSize: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.5 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: 'inherit' }}>
                {loading ? <><Loader2 size={15} /> Processing...</> : state.phase === 'night' ? '🌙 Advance Night' : '☀️ Start Day Discussion'}
              </button>
            )}
          </div>
        )}
      </div>
    </GameBoard>
  )
}
