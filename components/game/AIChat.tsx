'use client'

import { useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import { Volume2, VolumeX, MessageCircle } from 'lucide-react'
import { useGameStore } from '@/stores/gameStore'
import { useUIStore } from '@/stores/uiStore'
import { getCharacter } from '@/lib/characters'
import { CharacterAvatar } from './CharacterAvatar'
import thinkingAnimation from '@/public/animations/thinking.json'

const Lottie = dynamic(() => import('lottie-react'), { ssr: false })

interface AIChatProps {
  aiName?: string
  personality?: string
}

export function AIChat({ aiName, personality = 'friendly' }: AIChatProps) {
  const { lastAIResponse, isAIThinking, moveHistory } = useGameStore()
  const { ttsMuted, toggleTTS } = useUIStore()
  const char = getCharacter(personality)
  const displayName = aiName || char.displayName
  const prevReactionRef = useRef<string | null>(null)

  const reactions = moveHistory
    .filter(m => m.aiReaction)
    .map(m => m.aiReaction!)
    .slice(-5)

  if (lastAIResponse?.reaction) {
    reactions.push(lastAIResponse.reaction)
  }

  const latestReaction = reactions[reactions.length - 1] ?? null

  useEffect(() => {
    if (!latestReaction || latestReaction === prevReactionRef.current) return
    prevReactionRef.current = latestReaction

    import('@/lib/sounds').then(m => m.playSound('aiSpeak')).catch(() => {})
    if (!ttsMuted) {
      import('@/lib/tts').then(m => m.speakAs(latestReaction, personality)).catch(() => {})
    }
  }, [latestReaction, ttsMuted, personality])

  useEffect(() => {
    return () => {
      import('@/lib/tts').then(m => m.cancelSpeech()).catch(() => {})
    }
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, paddingBottom: 14, borderBottom: '1px solid var(--border-subtle)' }}>
        <CharacterAvatar personality={personality} size={58} isSpeaking={isAIThinking} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', fontFamily: "'Cinzel', serif", marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {displayName}
          </p>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize', marginBottom: 4 }}>{char.title}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: isAIThinking ? 'var(--accent-amber)' : char.activeBorderColor, transition: 'background 0.3s' }} />
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{isAIThinking ? 'thinking...' : 'ready'}</span>
          </div>
        </div>
        <button
          onClick={toggleTTS}
          title={ttsMuted ? 'Unmute voice' : 'Mute voice'}
          style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, color: ttsMuted ? 'var(--text-muted)' : char.activeBorderColor, transition: 'color 0.2s' }}
        >
          {ttsMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
        </button>
      </div>

      {/* Chat bubbles */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto', minHeight: 0 }}>
        {reactions.length === 0 && !isAIThinking && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: 13, padding: '16px 0' }}>
            <MessageCircle size={14} />
            <span>AI reactions appear here...</span>
          </div>
        )}

        {reactions.map((reaction, i) => {
          const isLatest = i === reactions.length - 1
          return (
            <div
              key={`${i}-${reaction.slice(0, 10)}`}
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                fontSize: isLatest ? 13 : 12,
                lineHeight: 1.55,
                maxWidth: '95%',
                background: isLatest ? char.speechBubbleBg : 'var(--bg-elevated)',
                border: `1px solid ${isLatest ? char.speechBubbleBorder : 'var(--border)'}`,
                borderLeft: isLatest ? `3px solid ${char.activeBorderColor}` : `1px solid var(--border)`,
                color: isLatest ? 'var(--text-primary)' : 'var(--text-muted)',
                transition: 'all 0.3s ease',
              }}
            >
              {reaction}
            </div>
          )
        })}

        {isAIThinking && (
          <div style={{ padding: '6px 10px', borderRadius: 10, background: char.speechBubbleBg, border: `1px solid ${char.speechBubbleBorder}`, borderLeft: `3px solid ${char.activeBorderColor}`, display: 'flex', alignItems: 'center', gap: 6, width: 'fit-content' }}>
            <div style={{ width: 40, height: 40 }}>
              <Lottie animationData={thinkingAnimation} loop style={{ width: '100%', height: '100%' }} />
            </div>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>thinking...</span>
          </div>
        )}
      </div>

      {/* Hint / Analysis */}
      {lastAIResponse?.hint && (
        <div style={{ marginTop: 12, padding: 12, borderRadius: 8, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', color: 'var(--accent-amber)', fontSize: 12 }}>
          💡 <strong>Hint:</strong> {lastAIResponse.hint}
        </div>
      )}
      {lastAIResponse?.analysis && (
        <div style={{ marginTop: 8, padding: 12, borderRadius: 8, background: 'rgba(20,184,166,0.08)', border: '1px solid rgba(20,184,166,0.2)', color: 'var(--accent-teal)', fontSize: 12 }}>
          📊 {lastAIResponse.analysis}
        </div>
      )}
    </div>
  )
}
