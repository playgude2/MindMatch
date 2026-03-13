'use client'

import { useState } from 'react'
import { Users, Clock, Zap } from 'lucide-react'
import { useUIStore } from '@/stores/uiStore'
import type { GameMetadata } from '@/lib/types/game'

interface GameCardProps {
  game: GameMetadata
  lastPlayed?: string | null
  skillScore?: number
}

const CATEGORY_COLORS: Record<string, { color: string; bg: string; border: string }> = {
  strategy: { color: 'var(--accent-purple)', bg: 'rgba(139,92,246,0.1)', border: 'rgba(139,92,246,0.3)' },
  luck:     { color: 'var(--accent-amber)',  bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)' },
  deduction:{ color: 'var(--accent-teal)',   bg: 'rgba(20,184,166,0.1)', border: 'rgba(20,184,166,0.3)' },
  social:   { color: '#f472b6',              bg: 'rgba(244,114,182,0.1)', border: 'rgba(244,114,182,0.3)' },
}

export function GameCard({ game, lastPlayed, skillScore }: GameCardProps) {
  const { openPreGameModal } = useUIStore()
  const [hovered, setHovered] = useState(false)
  const cat = CATEGORY_COLORS[game.category] ?? CATEGORY_COLORS.strategy

  return (
    <div
      onClick={() => openPreGameModal(game.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ background: hovered ? 'var(--bg-hover)' : 'var(--bg-card)', border: `1px solid ${hovered ? 'var(--accent-blue)' : 'var(--border)'}`, borderRadius: 12, padding: 18, display: 'flex', flexDirection: 'column', gap: 12, cursor: 'pointer', transition: 'background 0.15s, border-color 0.15s, transform 0.15s', transform: hovered ? 'translateY(-2px)' : 'translateY(0)' }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
            {game.emoji}
          </div>
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{game.name}</h3>
            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 12, border: `1px solid ${cat.border}`, background: cat.bg, color: cat.color, fontWeight: 500, textTransform: 'capitalize' }}>
              {game.category}
            </span>
          </div>
        </div>
        {game.supportsMultiplayer && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)', background: 'var(--bg-elevated)', padding: '3px 8px', borderRadius: 6, border: '1px solid var(--border)' }}>
            <Users size={11} /> Multi
          </div>
        )}
      </div>

      {/* Description */}
      <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
        {game.description}
      </p>

      {/* AI role tags */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {game.aiRoles.map(role => (
          <span key={role} style={{ fontSize: 11, padding: '2px 8px', borderRadius: 6, background: 'var(--bg-elevated)', color: 'var(--text-muted)', border: '1px solid var(--border)', textTransform: 'capitalize' }}>
            AI {role.replace('-', ' ')}
          </span>
        ))}
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11, color: 'var(--text-muted)' }}>
          {lastPlayed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={11} />
              <span>{new Date(lastPlayed).toLocaleDateString()}</span>
            </div>
          )}
          {skillScore !== undefined && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--accent-amber)' }}>
              <Zap size={11} />
              <span>{skillScore}</span>
            </div>
          )}
        </div>
        <button
          onClick={e => { e.stopPropagation(); openPreGameModal(game.id) }}
          style={{ padding: '6px 14px', borderRadius: 8, background: 'var(--accent-blue)', color: 'white', fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
        >
          Play Now
        </button>
      </div>
    </div>
  )
}
