import { parseScenes, type ParsedScene } from './parseScenes'

export type FillResult = {
  scenes: ParsedScene[]
  source: 'parser' | 'ai'
  note: string
}

// Parser first. Only if it misses lines do we spend an AI call.
// If the AI is not set up or fails, we keep what the parser read and say what was missed.
export async function fillFromText(text: string, fetchImpl: typeof fetch = fetch): Promise<FillResult> {
  const local = parseScenes(text)
  if (local.unread.length === 0) {
    return { scenes: local.scenes, source: 'parser', note: `Read ${local.scenes.length} scenes.` }
  }

  try {
    const res = await fetchImpl('/api/parse', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text }),
    })
    if (res.ok) {
      const data = (await res.json()) as { scenes?: ParsedScene[] }
      if (data.scenes && data.scenes.length > 0) {
        return { scenes: data.scenes, source: 'ai', note: `AI read ${data.scenes.length} scenes.` }
      }
    }
  } catch {
    // fall through to parser result
  }

  const missed = local.unread.length
  return {
    scenes: local.scenes,
    source: 'parser',
    note:
      `Read ${local.scenes.length} scenes. Skipped ${missed} line${missed === 1 ? '' : 's'} with no scene number or time: ` +
      `"${local.unread[0]}"${missed > 1 ? ' and more' : ''}.`,
  }
}
