// Rule-based scene list parser. Runs in the browser, no network, no cost.
// Each line should hold a scene number, a time and a description, in any order.
//   "Sc 12A | Rooftop chase | 2:30 PM"
//   "08:00 Scene 4 Market crowd"
//   "3. INT. KITCHEN, Ravi argues 09:30"

export type ParsedScene = { number: string; description: string; time: string }
export type ParseResult = { scenes: ParsedScene[]; unread: string[] }

// 9:30 | 09:30 | 9.30 | 9:30pm | 9 pm | 9am  (a bare number with no am/pm or colon is NOT a time)
const TIME_RE = /\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?(?![\w:])/gi

// Scene number at the start: "Sc 12A", "Scene 4", "#7", "3." , "12A)"
const SCENE_RE = /^\s*(?:sc(?:ene)?\.?\s*|#\s*)?(\d{1,3}[A-Z]?)(?=[\s.):|,\-]|$)[.):|,\-]?/i
// Or with an explicit "Scene/Sc" word anywhere: "08:00 Scene 4 Market"
const SCENE_WORD_RE = /\b(?:sc(?:ene)?\.?\s*|#)(\d{1,3}[A-Z]?)\b/i

export function toHHMM(h: number, m: number, meridiem?: string): string | null {
  const mer = meridiem?.toLowerCase().replace(/\./g, '')
  if (mer) {
    if (h < 1 || h > 12) return null
    if (mer === 'pm' && h !== 12) h += 12
    if (mer === 'am' && h === 12) h = 0
  }
  if (h > 23 || m > 59) return null
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function findTime(line: string): { time: string; rest: string } | null {
  for (const match of line.matchAll(TIME_RE)) {
    const [whole, hRaw, mRaw, mer] = match
    if (!mRaw && !mer) continue // "12" alone could be a scene number
    const time = toHHMM(Number(hRaw), Number(mRaw ?? 0), mer)
    if (!time) continue
    const rest = line.slice(0, match.index) + ' ' + line.slice((match.index ?? 0) + whole.length)
    return { time, rest }
  }
  return null
}

function findScene(text: string): { number: string; rest: string } | null {
  const lead = text.match(SCENE_RE)
  if (lead) return { number: lead[1].toUpperCase(), rest: text.slice(lead[0].length) }
  const word = text.match(SCENE_WORD_RE)
  if (word && word.index !== undefined) {
    return { number: word[1].toUpperCase(), rest: text.slice(0, word.index) + ' ' + text.slice(word.index + word[0].length) }
  }
  return null
}

const tidy = (s: string) =>
  s
    .replace(/\s*[|]\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,.:;\-|]+|[\s,.:;\-|]+$/g, '')
    .trim()

export function parseSceneLine(line: string): ParsedScene | null {
  const t = findTime(line)
  if (!t) return null
  const s = findScene(tidy(t.rest))
  if (!s) return null
  return { number: s.number, time: t.time, description: tidy(s.rest) }
}

export function parseScenes(text: string): ParseResult {
  const scenes: ParsedScene[] = []
  const unread: string[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const parsed = parseSceneLine(line)
    if (parsed) scenes.push(parsed)
    else unread.push(line)
  }
  return { scenes, unread }
}
