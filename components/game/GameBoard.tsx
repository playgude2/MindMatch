'use client'

import { AIChat } from './AIChat'
import { MoveHistory } from './MoveHistory'
import { PostGameSummary } from './PostGameSummary'
import { useGameStore } from '@/stores/gameStore'
import { useUIStore } from '@/stores/uiStore'
import type { ReactNode } from 'react'
import { ArrowLeft, History, PanelRight, Volume2, VolumeX } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

function QuitConfirmDialog({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(26,21,18,0.7)', backdropFilter: 'blur(4px)' }}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 28, maxWidth: 340, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 36, marginBottom: 12 }}>🚪</div>
        <h2 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Quit this game?</h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>Your current progress will be lost. The game won&apos;t count as a win or loss.</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onCancel}
            style={{ flex: 1, padding: '10px 0', borderRadius: 9, background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: 14 }}>
            Resume
          </button>
          <button onClick={onConfirm}
            style={{ flex: 1, padding: '10px 0', borderRadius: 9, background: 'rgba(239,68,68,0.12)', color: 'var(--accent-red)', border: '1px solid rgba(239,68,68,0.3)', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: 14 }}>
            Quit
          </button>
        </div>
      </div>
    </div>
  )
}

interface GameBoardProps {
  children: ReactNode
  title: string
  subtitle?: string
}

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: 'var(--accent-green)',
  medium: 'var(--accent-amber)',
  hard: 'var(--accent-red)',
  auto: 'var(--accent-blue)',
}

export function GameBoard({ children, title, subtitle }: GameBoardProps) {
  const router = useRouter()
  const { aiConfig } = useGameStore()
  const { sidebarOpen, setSidebarOpen, soundMuted, toggleSound } = useUIStore()
  const [showHistory, setShowHistory] = useState(false)
  const [showQuitConfirm, setShowQuitConfirm] = useState(false)

  const diffColor = aiConfig?.difficulty ? DIFFICULTY_COLORS[aiConfig.difficulty] ?? 'var(--accent-blue)' : null

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      {showQuitConfirm && (
        <QuitConfirmDialog
          onConfirm={() => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); router.push('/lobby') }}
          onCancel={() => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); setShowQuitConfirm(false) }}
        />
      )}
      {/* Top bar */}
      <div style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', padding: '0 16px', height: 52, display: 'flex', alignItems: 'center' }}>
        <div style={{ maxWidth: 1200, width: '100%', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={() => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); setShowQuitConfirm(true) }}
              style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}
            >
              <ArrowLeft size={15} />
            </button>
            <div>
              <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>{title}</p>
              {subtitle && <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{subtitle}</p>}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {diffColor && aiConfig?.difficulty && (
              <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 6, border: `1px solid ${diffColor}`, color: diffColor, textTransform: 'capitalize', background: `${diffColor}15` }}>
                {aiConfig.difficulty}
              </span>
            )}
            <button
              onClick={() => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); setShowHistory(!showHistory) }}
              style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}
            >
              <History size={14} />
            </button>
            <button
              onClick={toggleSound}
              title={soundMuted ? 'Unmute sounds' : 'Mute sounds'}
              style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: soundMuted ? 'var(--text-muted)' : 'var(--accent-blue)' }}
            >
              {soundMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ height: 32, padding: '0 12px', borderRadius: 8, background: sidebarOpen ? 'rgba(59,130,246,0.1)' : 'var(--bg-elevated)', border: `1px solid ${sidebarOpen ? 'var(--accent-blue)' : 'var(--border)'}`, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: sidebarOpen ? 'var(--accent-blue)' : 'var(--text-muted)', fontSize: 12, fontWeight: 500, fontFamily: 'inherit' }}
            >
              <PanelRight size={14} />
              AI Panel
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: sidebarOpen ? '1fr 300px' : '1fr', gap: 20 }}>
          {/* Game area */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {showHistory && (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12 }}>Move History</p>
                <MoveHistory />
              </div>
            )}
            {children}
          </div>

          {/* Sidebar */}
          {sidebarOpen && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, minHeight: 280 }}>
                <AIChat
                  aiName={aiConfig ? `${aiConfig.gameName} AI` : 'GameMind AI'}
                  personality={aiConfig?.personality}
                />
              </div>
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12 }}>Move History</p>
                <MoveHistory />
              </div>
            </div>
          )}
        </div>
      </div>

      <PostGameSummary />
    </div>
  )
}
