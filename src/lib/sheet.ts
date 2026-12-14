import LZString from 'lz-string'
import { emptySheet, type CallSheet } from '../types'

const STORAGE_KEY = 'callsheet:v1'

// ---------- Sorting ----------
// "HH:MM" strings sort correctly as plain text ("06:30" < "14:00").
// Rows with no time go last so they don't hide the real schedule.
export function byTime<T>(rows: T[], getTime: (row: T) => string): T[] {
  return [...rows].sort((a, b) => {
    const ta = getTime(a)
    const tb = getTime(b)
    if (!ta && !tb) return 0
    if (!ta) return 1
    if (!tb) return -1
    return ta.localeCompare(tb)
  })
}

// ---------- Validation ----------
// Anything loaded from storage or a link is untrusted, so we rebuild it field by field.
const str = (v: unknown) => (typeof v === 'string' ? v : '')

export function sanitize(input: unknown): CallSheet {
  const base = emptySheet()
  if (!input || typeof input !== 'object') return base
  const raw = input as Record<string, any>
  const day = raw.day ?? {}
  return {
    day: { date: str(day.date), location: str(day.location), generalCall: str(day.generalCall) },
    scenes: Array.isArray(raw.scenes)
      ? raw.scenes.map((s: any) => ({
          id: str(s?.id) || Math.random().toString(36).slice(2, 10),
          number: str(s?.number),
          description: str(s?.description),
          time: str(s?.time),
        }))
      : [],
    cast: Array.isArray(raw.cast)
      ? raw.cast.map((c: any) => ({
          id: str(c?.id) || Math.random().toString(36).slice(2, 10),
          name: str(c?.name),
          character: str(c?.character),
          callTime: str(c?.callTime),
        }))
      : [],
  }
}

// ---------- Browser storage ----------
export function loadLocal(): CallSheet {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? sanitize(JSON.parse(raw)) : emptySheet()
  } catch {
    return emptySheet()
  }
}

export function saveLocal(sheet: CallSheet) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sheet))
  } catch {
    // Private mode or full storage: the app still works, it just won't remember.
  }
}

// ---------- Share link ----------
// The sheet is packed into the URL hash, so the link itself carries the data.
// The hash (#...) is never sent to a server, so nothing is stored anywhere but the link.
// Ids are dropped to keep links short; they are regenerated on load.
export function encodeSheet(sheet: CallSheet): string {
  const slim = {
    day: sheet.day,
    scenes: sheet.scenes.map(({ number, description, time }) => ({ number, description, time })),
    cast: sheet.cast.map(({ name, character, callTime }) => ({ name, character, callTime })),
  }
  return LZString.compressToEncodedURIComponent(JSON.stringify(slim))
}

export function decodeSheet(code: string): CallSheet | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(code)
    if (!json) return null
    return sanitize(JSON.parse(json))
  } catch {
    return null
  }
}

export function isEmpty(sheet: CallSheet) {
  const d = sheet.day
  return !d.date && !d.location && !d.generalCall && sheet.scenes.length === 0 && sheet.cast.length === 0
}

// ---------- Formatting ----------
export function formatDate(iso: string): string {
  if (!iso) return 'Date not set'
  const d = new Date(iso + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}
