import { redirect } from 'next/navigation'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/layout/Navbar'
import { Providers } from '@/components/layout/Providers'
import { PreGameModal } from '@/components/game/PreGameModal'
import type { ReactNode } from 'react'

export default async function AppLayout({ children }: { children: ReactNode }) {
  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <Providers>
      <div className="min-h-screen">
        <Navbar />
        <main>{children}</main>
        <PreGameModal />
      </div>
    </Providers>
  )
}
