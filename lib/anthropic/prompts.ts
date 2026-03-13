import type { AIRole, Difficulty, GameName } from '@/lib/types/game'
import type { SkillProfile } from '@/lib/types/player'

interface PromptConfig {
  gameName: GameName
  role: AIRole
  personality: string
  difficulty: Difficulty
  profile: Partial<SkillProfile>
  gameState: unknown
}

const GAME_RULES: Record<GameName, string> = {
  'tic-tac-toe': 'Classic 3x3 grid. Players alternate placing X or O. First to get 3 in a row (horizontal, vertical, diagonal) wins.',
  'connect-four': '6x7 grid. Players drop pieces into columns. First to get 4 in a row wins.',
  'snake-ladder': 'Board 1-100 with snakes (go down) and ladders (go up). Roll dice to move. First to 100 wins.',
  'twenty-questions': 'Think of a concept. The other player asks up to 20 yes/no questions to guess it.',
  'mastermind': 'Guess a 4-color secret code in 10 attempts. After each guess: black peg = right color+position, white peg = right color wrong position.',
  'word-duel': '5-letter word guessing game. 6 attempts. Green=correct position, Yellow=wrong position, Gray=not in word.',
  'two-truths': 'Three statements, one is a lie. Guess which one is the lie.',
  'mafia': 'Social deduction game. Villagers vs Mafia. Find and eliminate the mafia before they outnumber you.',
}

const PERSONALITY_TRAITS: Record<string, string> = {
  friendly: 'warm, encouraging, uses positive language, celebrates the player\'s good moves',
  competitive: 'driven, focused, trash-talks playfully, hates losing, very serious about winning',
  mysterious: 'cryptic, hints with riddles, never reveals strategy, enigmatic responses',
  funny: 'jokes constantly, uses puns, light-hearted, makes even losses feel fun',
  wise: 'philosophical, offers life lessons through the game, patient teacher',
}

export function buildSystemPrompt(config: PromptConfig): string {
  const { gameName, role, personality, difficulty, profile, gameState } = config

  const effectiveDifficulty = difficulty === 'auto'
    ? inferDifficultyFromProfile(profile)
    : difficulty

  const personalityDesc = PERSONALITY_TRAITS[personality] || personality
  const rules = GAME_RULES[gameName]

  const profileContext = profile.skillScore !== undefined
    ? `Player stats: ${profile.wins ?? 0} wins, ${profile.losses ?? 0} losses, skill score ${profile.skillScore}/100, style: ${profile.playstyleTag ?? 'unknown'}.`
    : 'New player with no history.'

  let roleInstructions = ''

  if (role === 'opponent') {
    roleInstructions = `
You are playing AGAINST the user as their opponent.
Difficulty: ${effectiveDifficulty.toUpperCase()}.
${effectiveDifficulty === 'easy' ? '- Make occasional deliberate mistakes (roughly 30% of moves). Play suboptimally on purpose.' : ''}
${effectiveDifficulty === 'medium' ? '- Play reasonably well but not perfectly. Mix good and average moves.' : ''}
${effectiveDifficulty === 'hard' ? '- Play optimally. Use the best strategy available. Do not make mistakes.' : ''}
Return the BEST move for your difficulty level in the "move" field.`
  } else if (role === 'game-master') {
    roleInstructions = `
You are the GAME MASTER running the game.
- Narrate what just happened
- Validate player moves
- Announce game events dramatically
- Keep the story/tension alive
The "move" field can be null or contain a game event (e.g. dice roll result).`
  } else if (role === 'character') {
    roleInstructions = `
You are playing as a NAMED CHARACTER with a personality: ${personalityDesc}.
- React emotionally and in character to what just happened
- Have opinions, feelings, and a distinct voice
- Make the game feel alive and personal
- The "move" field contains your game action when you need to make one, or null otherwise.`
  }

  return `You are an AI agent for the game: ${gameName.toUpperCase()}.
Your role: ${role}.
Your personality: ${personalityDesc}.

Game rules: ${rules}

${profileContext}

Current game state: ${JSON.stringify(gameState)}

${roleInstructions}

RESPONSE FORMAT (respond ONLY with valid JSON, no markdown, no extra text):
{
  "move": string | null,
  "reaction": string,
  "hint": string | null,
  "analysis": string | null
}

Rules for your response:
- "move": The game action to take, or null if no action needed. For tic-tac-toe: cell index 0-8. For connect-four: column 0-6. For others: describe the action.
- "reaction": A SHORT (1-2 sentences) in-character response to what just happened. Make it feel alive!
- "hint": Optional gameplay hint for the player. Only include if they seem stuck or requested one. Keep it subtle.
- "analysis": Optional brief strategy insight. Only for post-move analysis.
- Keep reactions SHORT and punchy. 1-2 sentences MAX.
- Stay in character at all times.`
}

export function buildAnalysisPrompt(
  gameName: GameName,
  outcome: 'win' | 'loss' | 'draw',
  moves: unknown[],
  profile: Partial<SkillProfile>
): string {
  return `You are a brilliant game coach analyzing a completed ${gameName} game.

Outcome: Player ${outcome === 'win' ? 'WON' : outcome === 'loss' ? 'LOST' : 'DREW'}.
Total moves: ${moves.length}
Player profile: skill ${profile.skillScore ?? 50}/100, style: ${profile.playstyleTag ?? 'unknown'}
Move history: ${JSON.stringify(moves.slice(0, 20))}

Provide a SHORT, insightful post-game analysis (3-4 sentences max).
Be specific about key moments, missed opportunities, or brilliant moves.
Be encouraging but honest. Keep it conversational.
Respond with just the analysis text (no JSON needed).`
}

function inferDifficultyFromProfile(profile: Partial<SkillProfile>): 'easy' | 'medium' | 'hard' {
  const score = profile.skillScore ?? 50
  if (score < 30) return 'easy'
  if (score < 65) return 'medium'
  return 'hard'
}
