'use client'

import { useState } from 'react'
import { Search, Users, Zap, Clock } from 'lucide-react'
import { useUIStore } from '@/stores/uiStore'
import { usePlayerStore } from '@/stores/playerStore'
import { GAMES } from '@/lib/games/registry'
import type { GameCategory, GameMetadata } from '@/lib/types/game'

const CATEGORIES: { value: GameCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'strategy', label: 'Strategy' },
  { value: 'deduction', label: 'Deduction' },
  { value: 'social', label: 'Social' },
  { value: 'luck', label: 'Luck' },
]

const GAME_IMAGE: Record<string, string> = {
  'tic-tac-toe':      'tic_tac_toe_cartoon.svg',
  'connect-four':     'connect_four_cartoon.svg',
  'snake-ladder':     'snakes_and_ladders_cartoon.svg',
  'twenty-questions': 'cute_robot_question_illustration.svg',
  'mastermind':       'mastermind_pegs_board.svg',
  'word-duel':        'scrabble_cartoon_illustration.svg',
  'two-truths':       'sneaky_character_speech_bubbles.svg',
  'mafia':            'cute_werewolf_detective_village_night.svg',
}

function GameCard({ game, skillScore, lastPlayed }: { game: GameMetadata; skillScore?: number; lastPlayed?: string | null }) {
  const { openPreGameModal } = useUIStore()

  const catColor: Record<string, string> = {
    strategy: '#3b82f6',
    deduction: '#8b5cf6',
    social: '#ec4899',
    luck: '#f59e0b',
  }

  return (
    <div
      onClick={() => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); openPreGameModal(game.id) }}
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, cursor: 'pointer', transition: 'border-color 0.15s, box-shadow 0.15s, transform 0.15s', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
      onMouseEnter={e => { const el = e.currentTarget as HTMLDivElement; el.style.borderColor = 'var(--accent-blue)'; el.style.boxShadow = '0 4px 20px rgba(59,130,246,0.15)'; el.style.transform = 'translateY(-3px)' }}
      onMouseLeave={e => { const el = e.currentTarget as HTMLDivElement; el.style.borderColor = 'var(--border)'; el.style.boxShadow = 'none'; el.style.transform = 'translateY(0)' }}
    >
      {/* Game image */}
      <div style={{ position: 'relative', width: '100%', background: 'var(--bg-elevated)' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/games/${GAME_IMAGE[game.id] ?? game.id + '.png'}`} alt={game.name} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'contain', display: 'block', background: 'var(--bg-elevated)' }} />
        {game.supportsMultiplayer && (
          <div style={{ position: 'absolute', top: 8, right: 8, display: 'flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 6, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}>
            <Users size={10} color="white" />
            <span style={{ fontSize: 10, color: 'white' }}>Multi</span>
          </div>
        )}
        <div style={{ position: 'absolute', bottom: 8, left: 8 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'white', background: `${catColor[game.category]}cc`, padding: '2px 8px', borderRadius: 4, textTransform: 'capitalize' }}>
            {game.category}
          </span>
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
        <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>{game.name}</p>
        <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', flex: 1 }}>
          {game.description}
        </p>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid var(--border-subtle)', marginTop: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {skillScore !== undefined && skillScore > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Zap size={11} color="var(--accent-amber)" />
                <span style={{ fontSize: 11, color: 'var(--accent-amber)', fontWeight: 600 }}>{skillScore}</span>
              </div>
            )}
            {lastPlayed && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Clock size={11} color="var(--text-muted)" />
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{new Date(lastPlayed).toLocaleDateString()}</span>
              </div>
            )}
          </div>
          <button
            onClick={e => { e.stopPropagation(); openPreGameModal(game.id) }}
            style={{ padding: '5px 14px', borderRadius: 6, background: 'var(--accent-blue)', color: 'white', fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
          >
            Play
          </button>
        </div>
      </div>
    </div>
  )
}

export default function LobbyPage() {
  const { skillProfiles } = usePlayerStore()
  const [category, setCategory] = useState<GameCategory | 'all'>('all')
  const [search, setSearch] = useState('')

  const filtered = GAMES.filter(g => {
    const matchesCat = category === 'all' || g.category === category
    const matchesSearch = g.name.toLowerCase().includes(search.toLowerCase())
    return matchesCat && matchesSearch
  })

  return (
    <div style={{ minHeight: 'calc(100vh - 52px)', background: 'var(--bg-base)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 20px' }}>

        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Games</h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Pick a game and challenge the AI</p>
        </div>

        {/* Toolbar */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: '0 0 220px' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search games..."
              style={{ paddingLeft: 32, fontSize: 13 }}
            />
          </div>

          {/* Category tabs */}
          <div style={{ display: 'flex', gap: 4, background: 'var(--bg-card)', padding: 3, borderRadius: 8, border: '1px solid var(--border)' }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                style={{ padding: '5px 14px', borderRadius: 6, fontSize: 12, fontWeight: 500, border: 'none', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.1s', background: category === cat.value ? 'var(--accent-blue)' : 'transparent', color: category === cat.value ? 'white' : 'var(--text-muted)' }}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {filtered.map(game => (
            <GameCard
              key={game.id}
              game={game}
              skillScore={skillProfiles[game.id]?.skillScore}
              lastPlayed={skillProfiles[game.id]?.lastPlayed}
            />
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: 14 }}>No games found</p>
          </div>
        )}
      </div>
    </div>
  )
}
