'use client'

import Link from 'next/link'
import { Brain, Zap, Shield, Trophy, ChevronRight } from 'lucide-react'

const GAMES = [
  { id: 'tic-tac-toe',       img: 'tic_tac_toe_cartoon.svg',                  name: 'Tic Tac Toe',        cat: 'Strategy'  },
  { id: 'connect-four',      img: 'connect_four_cartoon.svg',                 name: 'Connect Four',        cat: 'Strategy'  },
  { id: 'snake-ladder',      img: 'snakes_and_ladders_cartoon.svg',           name: 'Snakes & Ladders',    cat: 'Luck'      },
  { id: 'twenty-questions',  img: 'cute_robot_question_illustration.svg',     name: '20 Questions',        cat: 'Deduction' },
  { id: 'mastermind',        img: 'mastermind_pegs_board.svg',                name: 'Mastermind',          cat: 'Deduction' },
  { id: 'word-duel',         img: 'scrabble_cartoon_illustration.svg',        name: 'Word Duel',           cat: 'Deduction' },
  { id: 'two-truths',        img: 'sneaky_character_speech_bubbles.svg',      name: 'Two Truths & A Lie',  cat: 'Social'    },
  { id: 'mafia',             img: 'cute_werewolf_detective_village_night.svg',name: 'Mafia / Werewolf',    cat: 'Social'    },
]

const catColor: Record<string, string> = {
  Strategy: '#3b82f6',
  Deduction: '#8b5cf6',
  Social: '#ec4899',
  Luck: '#f59e0b',
}

const FEATURES = [
  { icon: Brain, title: 'Claude AI Powered', desc: 'Every opponent runs on Claude with distinct personality, adapting to every move you make.' },
  { icon: Zap, title: 'Adaptive Difficulty', desc: 'AI reads your skill profile after every game and adjusts the challenge automatically.' },
  { icon: Shield, title: 'Track Progress', desc: 'Skill scores and win rates tracked per game. See your playstyle evolve over time.' },
  { icon: Trophy, title: 'Post-Game Analysis', desc: 'Claude reviews your moves and gives specific, honest coaching after every session.' },
]

export default function LandingPage() {
  return (
    <div style={{ background: 'var(--bg-base)', minHeight: '100vh' }}>

      {/* Nav */}
      <nav style={{ borderBottom: '1px solid var(--border)', padding: '0 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/mindmatch_logo.svg" alt="MindMatch" style={{ height: 44, width: 'auto' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Link href="/login" style={{ padding: '7px 16px', borderRadius: 7, fontSize: 14, color: 'var(--text-secondary)', background: 'transparent', border: '1px solid var(--border)', display: 'inline-block' }}>
              Sign In
            </Link>
            <Link href="/signup" style={{ padding: '7px 16px', borderRadius: 7, fontSize: 14, color: 'white', background: 'var(--accent-blue)', fontWeight: 500, display: 'inline-block' }}>
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 24px 60px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 20, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', marginBottom: 28 }}>
          <Zap size={13} color="var(--accent-blue)" />
          <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--accent-blue)' }}>Powered by Claude AI</span>
        </div>

        <h1 style={{ fontSize: 'clamp(36px, 6vw, 64px)', fontWeight: 800, lineHeight: 1.1, color: 'var(--text-primary)', marginBottom: 20, letterSpacing: '-0.02em' }}>
          <span style={{ fontFamily: "'Cinzel', serif", letterSpacing: '0.02em' }}>Play Games.</span><br />
          <span style={{ color: 'var(--accent-blue)' }}>Outsmart AI.</span>
        </h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', maxWidth: 520, lineHeight: 1.6, marginBottom: 36 }}>
          8 classic games where the AI doesn&apos;t just play — it reacts, taunts, narrates, and adapts to your skill level in real time.
        </p>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/signup" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '12px 24px', borderRadius: 9, background: 'var(--accent-blue)', color: 'white', fontWeight: 600, fontSize: 15 }}>
            Start Playing Free <ChevronRight size={16} />
          </Link>
          <Link href="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '12px 24px', borderRadius: 9, background: 'var(--bg-card)', color: 'var(--text-primary)', fontWeight: 500, fontSize: 15, border: '1px solid var(--border)' }}>
            Sign In
          </Link>
        </div>
      </div>

      {/* Games grid */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px 64px' }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>8 Games Available</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
          {GAMES.map(g => (
            <Link key={g.id} href="/signup" style={{ textDecoration: 'none', display: 'block', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', transition: 'box-shadow 0.15s, transform 0.15s' }}
              onMouseEnter={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.boxShadow = '0 4px 20px rgba(59,130,246,0.15)'; el.style.transform = 'translateY(-3px)' }}
              onMouseLeave={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.boxShadow = 'none'; el.style.transform = 'translateY(0)' }}
            >
              <div style={{ position: 'relative', width: '100%', background: 'var(--bg-elevated)' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/games/${g.img}`} alt={g.name} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'contain', display: 'block', background: 'var(--bg-elevated)' }} />
                <div style={{ position: 'absolute', bottom: 8, left: 8 }}>
                  <span style={{ fontSize: 10, fontWeight: 600, color: 'white', background: `${catColor[g.cat]}cc`, padding: '2px 7px', borderRadius: 4 }}>{g.cat}</span>
                </div>
              </div>
              <div style={{ padding: '10px 12px' }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{g.name}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Features */}
      <div style={{ borderTop: '1px solid var(--border)', padding: '64px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Why GameMind</p>
          <h2 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 36, letterSpacing: '-0.02em' }}>AI that actually has personality</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: 24 }}>
                <div style={{ width: 36, height: 36, background: 'rgba(59,130,246,0.1)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                  <Icon size={18} color="var(--accent-blue)" />
                </div>
                <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>{title}</p>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{ borderTop: '1px solid var(--border)', padding: '64px 24px' }}>
        <div style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12, letterSpacing: '-0.02em' }}>Ready to play?</h2>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 28 }}>Sign up free and challenge an AI that actually has personality.</p>
          <Link href="/signup" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '12px 32px', borderRadius: 9, background: 'var(--accent-blue)', color: 'white', fontWeight: 600, fontSize: 15 }}>
            Create Free Account
          </Link>
        </div>
      </div>

    </div>
  )
}
