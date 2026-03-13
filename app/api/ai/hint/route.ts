import { NextResponse } from 'next/server'
import { getAnthropicClient } from '@/lib/anthropic/client'
import type { GameName } from '@/lib/types/game'

export async function POST(req: Request) {
  try {
    const { gameName, gameState } = await req.json() as {
      gameName: GameName
      gameState: unknown
    }

    const client = getAnthropicClient()
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 100,
      messages: [{
        role: 'user',
        content: `You are a helpful game coach for ${gameName}. Give a subtle hint (1 sentence, no spoilers) based on this game state: ${JSON.stringify(gameState)}`
      }],
    })

    const hint = response.content[0].type === 'text'
      ? response.content[0].text
      : 'Think carefully about your next move!'

    return NextResponse.json({ hint })
  } catch {
    return NextResponse.json({ hint: 'Think carefully about your next move!' })
  }
}
