import { NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { recalculateSkillScore } from '@/lib/difficulty/engine'
import type { GameResult } from '@/lib/types/player'
import type { GameName } from '@/lib/types/game'

export async function POST(req: Request) {
  try {
    const { sessionId, gameName, outcome, moves, durationSeconds } = await req.json() as {
      sessionId: string
      gameName: GameName
      outcome: 'win' | 'loss' | 'draw'
      moves: GameResult['moves']
      durationSeconds: number
    }

    const supabase = await getSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: player } = await supabase
      .from('players')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!player) return NextResponse.json({ error: 'Player not found' }, { status: 404 })

    // Update game session
    await supabase
      .from('game_sessions')
      .update({
        outcome,
        move_count: moves.length,
        duration_seconds: durationSeconds,
      })
      .eq('id', sessionId)

    // Fetch current skill profile
    const { data: existingProfile } = await supabase
      .from('skill_profiles')
      .select('*')
      .eq('player_id', player.id)
      .eq('game_name', gameName)
      .single()

    // Recalculate skill score
    const newProfile = recalculateSkillScore(existingProfile ?? {}, {
      outcome,
      moveCount: moves.length,
      durationSeconds,
      moves,
    })

    // Upsert skill profile
    const { data: updatedProfile } = await supabase
      .from('skill_profiles')
      .upsert({
        ...(existingProfile ?? {}),
        ...newProfile,
        player_id: player.id,
        game_name: gameName,
      })
      .select()
      .single()

    // Get AI analysis
    let analysis = null
    try {
      const analysisRes = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL ? '' : 'http://localhost:3000'}/api/ai/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameName, outcome, moves, profile: existingProfile ?? {} }),
      })
      if (analysisRes.ok) {
        const analysisData = await analysisRes.json()
        analysis = analysisData.analysis

        // Save analysis to session
        await supabase
          .from('game_sessions')
          .update({ ai_analysis: analysis })
          .eq('id', sessionId)
      }
    } catch {}

    const skillDelta = (updatedProfile?.skill_score ?? 50) - (existingProfile?.skill_score ?? 50)

    return NextResponse.json({
      updatedProfile,
      analysis,
      skillDelta,
    })
  } catch (err) {
    console.error('Game end error:', err)
    return NextResponse.json({ error: 'Failed to end game' }, { status: 500 })
  }
}
