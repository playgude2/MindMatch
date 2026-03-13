import type { AIResponse } from '@/lib/types/game'

const FALLBACK: AIResponse = {
  move: null,
  reaction: "I'm thinking...",
  hint: null,
  analysis: null,
}

export function parseAIResponse(text: string): AIResponse {
  try {
    // Strip markdown code blocks if present
    const cleaned = text
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim()

    const parsed = JSON.parse(cleaned)

    return {
      move: parsed.move ?? null,
      reaction: typeof parsed.reaction === 'string' ? parsed.reaction : "Interesting move!",
      hint: parsed.hint ?? null,
      analysis: parsed.analysis ?? null,
    }
  } catch {
    // Try to extract JSON from text
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0])
        return {
          move: parsed.move ?? null,
          reaction: parsed.reaction ?? "Hmm, let me think...",
          hint: parsed.hint ?? null,
          analysis: parsed.analysis ?? null,
        }
      } catch {}
    }
    return FALLBACK
  }
}
