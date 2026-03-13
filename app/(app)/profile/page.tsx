'use client'

import { useEffect, useState } from 'react'
import { User, Trophy, Target, TrendingUp, Calendar, Gamepad2, Star, Settings, Volume2, VolumeX, Moon, Sun, Bell, Shield } from 'lucide-react'
import { usePlayerStore } from '@/stores/playerStore'
import { useUIStore } from '@/stores/uiStore'
import { GAMES } from '@/lib/games/registry'
import { getSkillLabel } from '@/lib/difficulty/engine'
import Link from 'next/link'

// Award definitions — computed from real stats
const AWARD_DEFS = [
  { id: 'first_win',    emoji: '🎉', name: 'First Victory',     desc: 'Win your first game',           check: (w: number) => w >= 1 },
  { id: 'ten_wins',     emoji: '🏆', name: 'Champion',          desc: 'Win 10 games total',             check: (w: number) => w >= 10 },
  { id: 'fifty_wins',   emoji: '👑', name: 'Legend',            desc: 'Win 50 games total',             check: (w: number) => w >= 50 },
  { id: 'first_game',   emoji: '🎮', name: 'Player One',        desc: 'Play your first game',           check: (_w: number, g: number) => g >= 1 },
  { id: 'ten_games',    emoji: '🕹️', name: 'Dedicated',         desc: 'Play 10 games',                  check: (_w: number, g: number) => g >= 10 },
  { id: 'all_games',    emoji: '🌟', name: 'Explorer',          desc: 'Try all 8 games',               check: (_w: number, _g: number, u: number) => u >= 8 },
  { id: 'win_rate_50',  emoji: '⚡', name: 'Sharp Mind',        desc: 'Reach 50% win rate',            check: (_w: number, g: number, _u: number, wr: number) => g >= 5 && wr >= 50 },
  { id: 'win_rate_75',  emoji: '🔥', name: 'Unstoppable',       desc: 'Reach 75% win rate (min 10 games)', check: (_w: number, g: number, _u: number, wr: number) => g >= 10 && wr >= 75 },
  { id: 'skill_50',     emoji: '🧠', name: 'Skilled',           desc: 'Average skill score ≥ 50',      check: (_w: number, _g: number, _u: number, _wr: number, sk: number) => sk >= 50 },
  { id: 'skill_75',     emoji: '💎', name: 'Master',            desc: 'Average skill score ≥ 75',      check: (_w: number, _g: number, _u: number, _wr: number, sk: number) => sk >= 75 },
]

type TabType = 'stats' | 'awards' | 'settings'

export default function ProfilePage() {
  const { player, skillProfiles, history, fetchProfile, fetchHistory } = usePlayerStore()
  const { theme, setTheme, soundMuted, toggleSound, ttsMuted, toggleTTS } = useUIStore()
  const [activeTab, setActiveTab] = useState<TabType>('stats')

  useEffect(() => { fetchProfile(); fetchHistory() }, [fetchProfile, fetchHistory])

  const totalGames = Object.values(skillProfiles).reduce((a, p) => a + (p?.gamesPlayed ?? 0), 0)
  const totalWins = Object.values(skillProfiles).reduce((a, p) => a + (p?.wins ?? 0), 0)
  const avgSkill = Object.values(skillProfiles).length > 0
    ? Math.round(Object.values(skillProfiles).reduce((a, p) => a + (p?.skillScore ?? 50), 0) / Object.values(skillProfiles).length)
    : 50
  const winRate = totalGames > 0 ? Math.round((totalWins / totalGames) * 100) : 0
  const uniqueGamesPlayed = Object.values(skillProfiles).filter(p => (p?.gamesPlayed ?? 0) > 0).length

  const earnedAwards = AWARD_DEFS.filter(a =>
    a.check(totalWins, totalGames, uniqueGamesPlayed, winRate, avgSkill)
  )

  const tabs: { id: TabType; label: string; icon: typeof Star }[] = [
    { id: 'stats', label: 'Stats', icon: TrendingUp },
    { id: 'awards', label: `Awards ${earnedAwards.length > 0 ? `(${earnedAwards.length})` : ''}`, icon: Trophy },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 16px' }}>

        {/* Header card */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 24, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 60, height: 60, borderRadius: 14, background: 'linear-gradient(135deg, var(--accent-blue), #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <User size={28} color="white" />
            </div>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 2, fontFamily: "'Cinzel', serif" }}>{player?.username ?? 'Gamer'}</h1>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Member since {player?.createdAt ? new Date(player.createdAt).toLocaleDateString() : 'recently'}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent-blue)' }}>{getSkillLabel(avgSkill)}</p>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Overall Rank</p>
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginTop: 20 }}>
            {[
              { icon: Gamepad2, label: 'Games', value: totalGames, color: 'var(--accent-blue)' },
              { icon: Trophy, label: 'Wins', value: totalWins, color: 'var(--accent-amber)' },
              { icon: Target, label: 'Win Rate', value: `${winRate}%`, color: 'var(--accent-teal)' },
              { icon: Star, label: 'Awards', value: earnedAwards.length, color: '#f472b6' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 8px', textAlign: 'center' }}>
                <Icon size={16} color={color} style={{ margin: '0 auto 4px' }} />
                <p style={{ fontSize: 20, fontWeight: 700, color }}>{value}</p>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg-card)', padding: 4, borderRadius: 10, border: '1px solid var(--border)', marginBottom: 16 }}>
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)}
              style={{ flex: 1, padding: '8px 12px', borderRadius: 7, fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: activeTab === id ? 'var(--accent-blue)' : 'transparent', color: activeTab === id ? 'white' : 'var(--text-muted)', transition: 'all 0.15s' }}>
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>

        {/* STATS TAB */}
        {activeTab === 'stats' && (
          <>
            {/* Game Skills */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 24, marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <TrendingUp size={16} color="var(--accent-blue)" />
                <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>Game Skills</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {GAMES.map(game => {
                  const profile = skillProfiles[game.id]
                  const score = profile?.skillScore ?? 0
                  const label = getSkillLabel(score)
                  const barColor = score >= 65 ? 'var(--accent-teal)' : score >= 35 ? 'var(--accent-amber)' : 'var(--accent-blue)'
                  return (
                    <div key={game.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: 18, width: 28 }}>{game.emoji}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{game.name}</span>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label} ({score}/100)</span>
                        </div>
                        <div style={{ height: 6, borderRadius: 3, background: 'var(--bg-elevated)' }}>
                          <div style={{ height: '100%', borderRadius: 3, background: barColor, width: `${score}%`, transition: 'width 1s ease' }} />
                        </div>
                        {profile && (
                          <div style={{ display: 'flex', gap: 10, marginTop: 4, fontSize: 11, color: 'var(--text-muted)' }}>
                            <span>{profile.gamesPlayed}G</span>
                            <span style={{ color: 'var(--accent-teal)' }}>{profile.wins}W</span>
                            <span style={{ color: 'var(--accent-red)' }}>{profile.losses}L</span>
                            {profile.playstyleTag && <span style={{ color: 'var(--accent-blue)', textTransform: 'capitalize' }}>{profile.playstyleTag}</span>}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Game History */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Calendar size={16} color="var(--accent-blue)" />
                <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>Recent Games</h2>
              </div>
              {history.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <Gamepad2 size={36} color="var(--text-muted)" style={{ margin: '0 auto 10px', opacity: 0.5 }} />
                  <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
                    No games yet.{' '}
                    <Link href="/lobby" style={{ color: 'var(--accent-blue)' }}>Play your first game!</Link>
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {history.slice(0, 15).map((session) => {
                    const game = GAMES.find(g => g.id === session.gameName)
                    const outcomeColor = session.outcome === 'win' ? 'var(--accent-teal)' : session.outcome === 'loss' ? 'var(--accent-red)' : 'var(--accent-amber)'
                    const outcomeEmoji = session.outcome === 'win' ? '🏆' : session.outcome === 'loss' ? '💔' : '🤝'
                    return (
                      <div key={session.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                        <span style={{ fontSize: 18 }}>{game?.emoji ?? '🎮'}</span>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{game?.name ?? session.gameName}</p>
                          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{session.moveCount} moves · {Math.round((session.durationSeconds ?? 0) / 60)}m</p>
                        </div>
                        <span style={{ fontSize: 16 }}>{outcomeEmoji}</span>
                        <span style={{ fontSize: 13, fontWeight: 700, textTransform: 'capitalize', color: outcomeColor }}>{session.outcome}</span>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{new Date(session.createdAt).toLocaleDateString()}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* AWARDS TAB */}
        {activeTab === 'awards' && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <Trophy size={16} color="var(--accent-amber)" />
              <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>Awards</h2>
              <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>{earnedAwards.length}/{AWARD_DEFS.length} earned</span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>Earn awards by playing games and improving your skills.</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
              {AWARD_DEFS.map(award => {
                const earned = earnedAwards.some(a => a.id === award.id)
                return (
                  <div key={award.id} style={{ padding: '16px 14px', borderRadius: 12, border: `1px solid ${earned ? 'rgba(245,158,11,0.4)' : 'var(--border)'}`, background: earned ? 'rgba(245,158,11,0.06)' : 'var(--bg-elevated)', opacity: earned ? 1 : 0.55, transition: 'all 0.2s' }}>
                    <div style={{ fontSize: 28, marginBottom: 8, filter: earned ? 'none' : 'grayscale(1)' }}>{award.emoji}</div>
                    <p style={{ fontSize: 13, fontWeight: 700, color: earned ? 'var(--text-primary)' : 'var(--text-muted)', marginBottom: 4 }}>{award.name}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>{award.desc}</p>
                    {earned && (
                      <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-amber)' }} />
                        <span style={{ fontSize: 10, color: 'var(--accent-amber)', fontWeight: 600 }}>EARNED</span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

            {/* Appearance */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Sun size={16} color="var(--accent-amber)" />
                <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Appearance</h2>
              </div>
              <SettingRow
                icon={theme === 'dark' ? <Moon size={16} color="var(--accent-blue)" /> : <Sun size={16} color="var(--accent-amber)" />}
                label="Theme"
                desc={theme === 'light' ? 'Light (cream)' : 'Dark'}
                action={
                  <ThemeToggle value={theme} onChange={t => setTheme(t as 'light' | 'dark')} />
                }
              />
            </div>

            {/* Sound */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Volume2 size={16} color="var(--accent-teal)" />
                <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Sound & Voice</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                <SettingRow
                  icon={soundMuted ? <VolumeX size={16} color="var(--text-muted)" /> : <Volume2 size={16} color="var(--accent-teal)" />}
                  label="Sound Effects"
                  desc="Click sounds, win/loss sounds, dice rolls"
                  action={<Toggle value={!soundMuted} onChange={toggleSound} />}
                />
                <div style={{ height: 1, background: 'var(--border-subtle)', margin: '4px 0' }} />
                <SettingRow
                  icon={<Bell size={16} color={ttsMuted ? 'var(--text-muted)' : 'var(--accent-purple)'} />}
                  label="AI Voice (TTS)"
                  desc="Hear AI characters speak their reactions"
                  action={<Toggle value={!ttsMuted} onChange={toggleTTS} />}
                />
              </div>
            </div>

            {/* Account */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Shield size={16} color="var(--text-muted)" />
                <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Account</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ padding: '12px 14px', borderRadius: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>Username</p>
                  <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{player?.username ?? '—'}</p>
                </div>
                <div style={{ padding: '12px 14px', borderRadius: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>Member since</p>
                  <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{player?.createdAt ? new Date(player.createdAt).toLocaleDateString() : '—'}</p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

function SettingRow({ icon, label, desc, action }: { icon: React.ReactNode; label: string; desc: string; action: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0' }}>
      <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{label}</p>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>{desc}</p>
      </div>
      {action}
    </div>
  )
}

function Toggle({ value, onChange }: { value: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange}
      style={{ width: 44, height: 24, borderRadius: 12, background: value ? 'var(--accent-blue)' : 'var(--bg-elevated)', border: `1px solid ${value ? 'var(--accent-blue)' : 'var(--border)'}`, cursor: 'pointer', position: 'relative', transition: 'background 0.2s, border-color 0.2s', flexShrink: 0, padding: 0 }}>
      <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'white', position: 'absolute', top: 2, left: value ? 22 : 2, transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
    </button>
  )
}

function ThemeToggle({ value, onChange }: { value: string; onChange: (t: string) => void }) {
  return (
    <div style={{ display: 'flex', gap: 4, background: 'var(--bg-elevated)', padding: 3, borderRadius: 8, border: '1px solid var(--border)' }}>
      {(['light', 'dark'] as const).map(t => (
        <button key={t} onClick={() => onChange(t)}
          style={{ padding: '4px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', fontFamily: 'inherit', background: value === t ? 'var(--accent-blue)' : 'transparent', color: value === t ? 'white' : 'var(--text-muted)', transition: 'all 0.15s' }}>
          {t === 'light' ? '☀️ Light' : '🌙 Dark'}
        </button>
      ))}
    </div>
  )
}
