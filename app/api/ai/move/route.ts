import { NextResponse } from 'next/server'
import { getAnthropicClient } from '@/lib/anthropic/client'
import { buildSystemPrompt } from '@/lib/anthropic/prompts'
import { parseAIResponse } from '@/lib/anthropic/parser'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import type { AIRequest } from '@/lib/types/ai'

export async function POST(req: Request) {
  try {
    const body: AIRequest = await req.json()
    const { gameName, aiConfig, gameState, sessionId } = body

    // Fetch player skill profile for context
    let profile = {}
    try {
      const supabase = await getSupabaseServerClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: player } = await supabase
          .from('players')
          .select('id')
          .eq('user_id', user.id)
          .single()

        if (player) {
          const { data: skillProfile } = await supabase
            .from('skill_profiles')
            .select('*')
            .eq('player_id', player.id)
            .eq('game_name', gameName)
            .single()
          if (skillProfile) profile = skillProfile
        }
      }
    } catch {}

    const systemPrompt = buildSystemPrompt({
      gameName,
      role: aiConfig.role,
      personality: aiConfig.personality,
      difficulty: aiConfig.difficulty,
      profile,
      gameState,
    })

    const client = getAnthropicClient()
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      system: systemPrompt,
      messages: [
        { role: 'user', content: JSON.stringify(gameState) },
      ],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const aiResponse = parseAIResponse(text)

    // Save move to DB if we have a session
    if (sessionId) {
      try {
        const supabase = await getSupabaseServerClient()
        await supabase.from('moves').insert({
          session_id: sessionId,
          move_number: (body.moveHistory?.length ?? 0) + 1,
          player_move: JSON.stringify(gameState),
          ai_move: aiResponse.move,
          ai_reaction: aiResponse.reaction,
          time_taken_ms: 0,
        })
      } catch {}
    }

    return NextResponse.json(aiResponse)
  } catch (err) {
    console.error('AI move error:', err)
    return NextResponse.json(
      { move: null, reaction: "I'm processing...", hint: null, analysis: null },
      { status: 200 }
    )
  }
}
