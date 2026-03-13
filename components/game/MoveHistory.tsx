'use client'

import { History } from 'lucide-react'
import { useGameStore } from '@/stores/gameStore'

export function MoveHistory() {
  const { moveHistory } = useGameStore()

  if (moveHistory.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: 13, padding: '4px 0' }}>
        <History size={14} />
        <span>No moves yet</span>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
      {[...moveHistory].reverse().map((entry) => (
        <div key={entry.moveNumber} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12 }}>
          <span style={{ color: 'var(--text-muted)', width: 20, flexShrink: 0 }}>#{entry.moveNumber}</span>
          <div style={{ flex: 1 }}>
            <span style={{ color: 'var(--text-secondary)' }}>You: {entry.playerMove}</span>
            {entry.aiMove && <span style={{ color: 'var(--accent-blue)', marginLeft: 8 }}>AI: {entry.aiMove}</span>}
            {entry.aiReaction && (
              <p style={{ color: 'var(--text-muted)', marginTop: 2, fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                &ldquo;{entry.aiReaction}&rdquo;
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
