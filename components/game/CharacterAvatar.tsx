'use client'

import Image from 'next/image'
import { getCharacter } from '@/lib/characters'

interface CharacterAvatarProps {
  personality: string
  size?: number
  isSpeaking?: boolean
  showLabel?: boolean
}

export function CharacterAvatar({
  personality,
  size = 72,
  isSpeaking = false,
  showLabel = false,
}: CharacterAvatarProps) {
  const char = getCharacter(personality)
  const radius = Math.round(size * 0.22)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div
        className={isSpeaking ? 'character-speaking' : ''}
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          border: `2px solid ${isSpeaking ? char.activeBorderColor : char.borderColor}`,
          overflow: 'hidden',
          flexShrink: 0,
          transition: 'border-color 0.3s, transform 0.3s, box-shadow 0.3s',
          background: 'var(--bg-elevated)',
          position: 'relative',
          // Override CSS var so speakingPulse uses this character's glow
          ['--glow-color' as string]: char.glowColor,
        }}
      >
        <Image
          src={char.avatarUrl}
          alt={char.displayName}
          width={size}
          height={size}
          unoptimized
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
      {showLabel && (
        <div style={{ textAlign: 'center' }}>
          <p style={{
            fontSize: 12,
            fontWeight: 700,
            color: 'var(--text-primary)',
            fontFamily: "'Cinzel', Georgia, serif",
            lineHeight: 1.2,
          }}>
            {char.displayName}
          </p>
          <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
            {char.title}
          </p>
        </div>
      )}
    </div>
  )
}
