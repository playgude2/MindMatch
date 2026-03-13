import { NextResponse } from 'next/server'
import { getAnthropicClient } from '@/lib/anthropic/client'
import { buildAnalysisPrompt } from '@/lib/anthropic/prompts'
import type { GameName } from '@/lib/types/game'
import type { SkillProfile } from '@/lib/types/player'

export async function POST(req: Request) {
  try {
    const { gameName, outcome, moves, profile } = await req.json() as {
      gameName: GameName
      outcome: 'win' | 'loss' | 'draw'
      moves: unknown[]
      profile: Partial<SkillProfile>
    }

    const prompt = buildAnalysisPrompt(gameName, outcome, moves, profile)
    const client = getAnthropicClient()

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      messages: [{ role: 'user', content: prompt }],
    })

    const analysis = response.content[0].type === 'text'
      ? response.content[0].text
      : 'Great game! Keep practicing to improve your skills.'

    return NextResponse.json({ analysis })
  } catch (err) {
    console.error('AI analyze error:', err)
    return NextResponse.json({ analysis: 'Great game! Keep practicing.' })
  }
}
