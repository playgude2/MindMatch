'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Brain, LayoutGrid, User, LogOut } from 'lucide-react'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { usePlayerStore } from '@/stores/playerStore'
import { useUIStore } from '@/stores/uiStore'

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const { player } = usePlayerStore()
  const { theme, setTheme } = useUIStore()

  async function handleLogout() {
    const supabase = getSupabaseBrowserClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  const navLinks = [
    { href: '/lobby', label: 'Games', icon: LayoutGrid },
    { href: '/profile', label: player?.username ?? 'Profile', icon: User },
  ]

  return (
    <nav style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-base)', position: 'sticky', top: 0, zIndex: 40, height: 60 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

        <Link href="/lobby" style={{ display: 'flex', alignItems: 'center' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mindmatch_logo.svg" alt="MindMatch" style={{ height: 44, width: 'auto' }} />
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 7, fontSize: 13, fontWeight: 500, color: pathname?.startsWith(href) ? 'var(--text-primary)' : 'var(--text-muted)', background: pathname?.startsWith(href) ? 'var(--bg-elevated)' : 'transparent' }}>
              <Icon size={14} />
              {label}
            </Link>
          ))}
          <button
            onClick={() => { import('@/lib/sounds').then(m => m.playSound('click')).catch(() => {}); setTheme(theme === 'light' ? 'dark' : 'light') }}
            title="Toggle theme"
            style={{ display: 'flex', alignItems: 'center', padding: '6px 8px', borderRadius: 7, fontSize: 14, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontFamily: 'inherit', marginLeft: 4 }}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 7, fontSize: 13, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontFamily: 'inherit', marginLeft: 4 }}>
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </nav>
  )
}
