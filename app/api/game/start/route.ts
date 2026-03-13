import { NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  try {
    const { gameName, aiRole, difficulty } = await req.json()
    const supabase = await getSupabaseServerClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    let { data: player } = await supabase
      .from('players')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!player) {
      const username = user.user_metadata?.username ?? user.email?.split('@')[0] ?? 'Player'
      const { data: created } = await supabase
        .from('players')
        .insert({ user_id: user.id, username })
        .select('id')
        .single()
      if (!created) return NextResponse.json({ error: 'Player not found' }, { status: 404 })
      player = created
    }

    const { data: session, error } = await supabase
      .from('game_sessions')
      .insert({
        player_id: player.id,
        game_name: gameName,
        ai_role: aiRole,
        difficulty,
        outcome: null,
        move_count: 0,
        duration_seconds: 0,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ sessionId: session.id })
  } catch (err) {
    console.error('Game start error:', err)
    return NextResponse.json({ error: 'Failed to start game' }, { status: 500 })
  }
}
