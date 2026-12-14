// Pure helpers for the AI fallback, kept apart from the HTTP handler so they can be unit tested.
// Files starting with "_" inside /api are not turned into routes by Vercel.

export type AiScene = { number: string; description: string; time: string }

export type LlmConfig = { baseUrl: string; apiKey: string; model: string }

// Works with any OpenAI-compatible server: OpenAI, OpenRouter, Groq, or self-hosted Ollama / vLLM / LM Studio.
export function readConfig(env: Record<string, string | undefined>): LlmConfig | null {
  const baseUrl = env.LLM_BASE_URL?.replace(/\/+$/, '')
  const model = env.LLM_MODEL
  if (!baseUrl || !model) return null
  return { baseUrl, model, apiKey: env.LLM_API_KEY ?? '' }
}

// Tool calling: instead of asking for free text, we hand the model a form to fill.
export const FILL_SCENES_TOOL = {
  type: 'function',
  function: {
    name: 'fill_scenes',
    description: 'Fill the call sheet with the scenes found in the pasted text.',
    parameters: {
      type: 'object',
      properties: {
        scenes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              number: { type: 'string', description: 'Scene number as written, e.g. "12" or "12A"' },
              description: { type: 'string', description: 'Short description, under 80 characters' },
              time: { type: 'string', description: '24-hour time HH:MM, e.g. "14:30"' },
            },
            required: ['number', 'description', 'time'],
          },
        },
      },
      required: ['scenes'],
    },
  },
} as const

export function buildRequest(model: string, text: string) {
  return {
    model,
    temperature: 0,
    tools: [FILL_SCENES_TOOL],
    tool_choice: { type: 'function', function: { name: 'fill_scenes' } },
    messages: [
      {
        role: 'system',
        content:
          'You extract scenes from a film shoot schedule. Call fill_scenes once. ' +
          'Convert every time to 24-hour HH:MM. Skip lines that are not scenes. Never invent scenes.',
      },
      { role: 'user', content: text.slice(0, 8000) },
    ],
  }
}

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/

// The model's output is untrusted: keep only well-formed scenes.
export function validateScenes(input: unknown): AiScene[] {
  if (!input || typeof input !== 'object') return []
  const list = (input as { scenes?: unknown }).scenes
  if (!Array.isArray(list)) return []
  return list
    .map((s: any) => ({
      number: String(s?.number ?? '').trim().slice(0, 8),
      description: String(s?.description ?? '').trim().slice(0, 120),
      time: String(s?.time ?? '').trim(),
    }))
    .filter((s) => s.number && HHMM.test(s.time))
    .slice(0, 200)
}

// Pull the tool arguments out of an OpenAI-style chat completion.
export function extractToolArgs(completion: any): unknown {
  const call = completion?.choices?.[0]?.message?.tool_calls?.[0]
  const args = call?.function?.arguments
  if (typeof args !== 'string') return null
  try {
    return JSON.parse(args)
  } catch {
    return null
  }
}
