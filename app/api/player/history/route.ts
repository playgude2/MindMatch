import { NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await getSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: player } = await supabase
      .from('players')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!player) return NextResponse.json({ sessions: [] })

    const { data: sessions } = await supabase
      .from('game_sessions')
      .select('*')
      .eq('player_id', player.id)
      .order('created_at', { ascending: false })
      .limit(50)

    return NextResponse.json({ sessions: sessions ?? [] })
  } catch (err) {
    console.error('History fetch error:', err)
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 })
  }
}
