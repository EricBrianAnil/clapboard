// POST /api/parse  { text: string }  ->  { scenes: AiScene[] }
// Vercel serverless function. The API key lives in Vercel env vars, never in the browser.
import { buildRequest, extractToolArgs, readConfig, validateScenes } from './_llm.js'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

export async function POST(request: Request): Promise<Response> {
  const config = readConfig(process.env)
  if (!config) return json({ error: 'AI is not set up on this deployment.' }, 501)

  let text = ''
  try {
    text = String((await request.json())?.text ?? '')
  } catch {
    return json({ error: 'Send JSON like { "text": "..." }.' }, 400)
  }
  if (!text.trim()) return json({ error: 'Paste a scene list first.' }, 400)

  try {
    const res = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(config.apiKey ? { authorization: `Bearer ${config.apiKey}` } : {}),
      },
      body: JSON.stringify(buildRequest(config.model, text)),
      signal: AbortSignal.timeout(20000),
    })
    if (!res.ok) return json({ error: `The AI service answered ${res.status}.` }, 502)
    const scenes = validateScenes(extractToolArgs(await res.json()))
    return json({ scenes })
  } catch {
    return json({ error: 'The AI service did not respond in time.' }, 504)
  }
}
