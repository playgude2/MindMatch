import { NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await getSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: player } = await supabase
      .from('players')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (!player) return NextResponse.json({ player: null, skillProfiles: {} })

    const { data: profiles } = await supabase
      .from('skill_profiles')
      .select('*')
      .eq('player_id', player.id)

    const skillProfiles: Record<string, unknown> = {}
    profiles?.forEach(p => { skillProfiles[p.game_name] = p })

    return NextResponse.json({ player, skillProfiles })
  } catch (err) {
    console.error('Profile fetch error:', err)
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const { username } = await req.json()
    const supabase = await getSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: existing } = await supabase
      .from('players')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (existing) return NextResponse.json({ player: existing })

    const { data: player, error } = await supabase
      .from('players')
      .insert({ user_id: user.id, username })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ player })
  } catch (err) {
    console.error('Profile create error:', err)
    return NextResponse.json({ error: 'Failed to create profile' }, { status: 500 })
  }
}
