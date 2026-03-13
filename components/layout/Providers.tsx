'use client'

import { useEffect, type ReactNode } from 'react'
import { usePlayerStore } from '@/stores/playerStore'

export function Providers({ children }: { children: ReactNode }) {
  const { fetchProfile } = usePlayerStore()

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  return <>{children}</>
}
