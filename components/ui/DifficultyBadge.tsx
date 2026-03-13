import type { Difficulty } from '@/lib/types/game'

interface DifficultyBadgeProps {
  difficulty: Difficulty
  size?: 'sm' | 'md'
}

const CONFIG: Record<Difficulty, { label: string; color: string }> = {
  easy: { label: 'Easy', color: 'bg-teal-500/20 text-teal-300 border-teal-500/30' },
  medium: { label: 'Medium', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  hard: { label: 'Hard', color: 'bg-red-500/20 text-red-300 border-red-500/30' },
  auto: { label: 'Auto', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
}

export function DifficultyBadge({ difficulty, size = 'sm' }: DifficultyBadgeProps) {
  const { label, color } = CONFIG[difficulty] ?? CONFIG.medium
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1'
  return (
    <span className={`inline-flex items-center rounded-full border font-medium ${color} ${sizeClass}`}>
      {label}
    </span>
  )
}
