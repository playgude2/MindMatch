'use client'

import { useEffect } from 'react'
import dynamic from 'next/dynamic'
import { Trophy, TrendingUp, TrendingDown, RotateCcw, Home } from 'lucide-react'
import { useRouter } from 'next/navigation'
import confetti from 'canvas-confetti'
import { useGameStore } from '@/stores/gameStore'
import { useUIStore } from '@/stores/uiStore'
import winAnimation from '@/public/animations/win.json'
import trophyAnimation from '@/public/animations/trophy.json'

const Lottie = dynamic(() => import('lottie-react'), { ssr: false })

export function PostGameSummary() {
  const router = useRouter()
  const { postGameModalOpen, closePostGameModal } = useUIStore()
  const { outcome, postGameAnalysis, skillDelta, gameName, moveHistory, resetGame } = useGameStore()

  useEffect(() => {
    if (!postGameModalOpen) return
    if (outcome === 'win') {
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ['#3b82f6', '#14b8a6', '#f59e0b', '#d4a96a'] })
      import('@/lib/sounds').then(m => m.playSound('win')).catch(() => {})
    } else if (outcome === 'loss') {
      import('@/lib/sounds').then(m => m.playSound('loss')).catch(() => {})
    }
  }, [postGameModalOpen, outcome])

  if (!postGameModalOpen) return null

  const handlePlayAgain = () => { closePostGameModal(); resetGame() }
  const handleLobby = () => { closePostGameModal(); resetGame(); router.push('/lobby') }

  const configs = {
    win:  { emoji: '🏆', label: 'Victory!',  color: 'var(--accent-amber)', bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.25)' },
    loss: { emoji: '💔', label: 'Defeated',  color: 'var(--accent-red)',   bg: 'rgba(239,68,68,0.08)',   border: 'rgba(239,68,68,0.25)'  },
    draw: { emoji: '🤝', label: 'Draw!',     color: 'var(--accent-blue)',  bg: 'rgba(59,130,246,0.08)',  border: 'rgba(59,130,246,0.25)' },
  }
  const cfg = configs[outcome ?? 'draw']
  const delta = skillDelta ?? 0

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'rgba(26,21,18,0.65)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) closePostGameModal() }}
    >
      {outcome === 'win' && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
          <Lottie animationData={winAnimation} loop={false} style={{ width: '100%', height: '100%', opacity: 0.55 }} />
        </div>
      )}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 32, maxWidth: 420, width: '100%', position: 'relative', zIndex: 1 }}>
        {/* Outcome */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          {outcome === 'win' ? (
            <div style={{ width: 120, height: 120, margin: '0 auto 4px' }}>
              <Lottie animationData={trophyAnimation} loop={false} style={{ width: '100%', height: '100%' }} />
            </div>
          ) : (
            <div style={{ fontSize: 56, lineHeight: 1, marginBottom: 12 }}>{cfg.emoji}</div>
          )}
          <h2 style={{ fontSize: 28, fontWeight: 800, color: cfg.color }}>{cfg.label}</h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4, textTransform: 'capitalize' }}>
            {gameName?.replace(/-/g, ' ')}
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
          <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: 14, textAlign: 'center' }}>
            <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)' }}>{moveHistory.length}</p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Total Moves</p>
          </div>
          <div style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 10, padding: 14, textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
              {delta >= 0 ? <TrendingUp size={16} color="var(--accent-green)" /> : <TrendingDown size={16} color="var(--accent-red)" />}
              <p style={{ fontSize: 24, fontWeight: 700, color: delta >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                {delta > 0 ? '+' : ''}{delta}
              </p>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Skill Points</p>
          </div>
        </div>

        {/* AI Analysis */}
        {postGameAnalysis && (
          <div style={{ marginBottom: 20, padding: 14, borderRadius: 10, background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <Trophy size={14} color="var(--accent-blue)" />
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent-blue)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>AI Analysis</span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{postGameAnalysis}</p>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={handlePlayAgain}
            style={{ flex: 1, padding: '11px 0', borderRadius: 10, background: 'var(--accent-blue)', color: 'white', fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontFamily: 'inherit' }}
          >
            <RotateCcw size={15} /> Play Again
          </button>
          <button
            onClick={handleLobby}
            style={{ flex: 1, padding: '11px 0', borderRadius: 10, background: 'var(--bg-elevated)', color: 'var(--text-secondary)', fontWeight: 500, fontSize: 14, border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontFamily: 'inherit' }}
          >
            <Home size={15} /> Lobby
          </button>
        </div>
      </div>
    </div>
  )
}
