import { describe, expect, it } from 'vitest'
import { byTime, decodeSheet, encodeSheet, sanitize } from '../src/lib/sheet'
import type { CallSheet } from '../src/types'

const sample: CallSheet = {
  day: { date: '2026-12-21', location: 'Film City, Mumbai', generalCall: '06:30' },
  scenes: [
    { id: 'a', number: '7', description: 'Rooftop', time: '14:30' },
    { id: 'b', number: '1', description: 'Kitchen', time: '09:00' },
  ],
  cast: [{ id: 'c', name: 'Anya Rao', character: 'Meera', callTime: '07:00' }],
}

describe('byTime', () => {
  it('sorts by time and puts missing times last', () => {
    const rows = [{ t: '14:00' }, { t: '' }, { t: '06:30' }]
    expect(byTime(rows, (r) => r.t).map((r) => r.t)).toEqual(['06:30', '14:00', ''])
  })
  it('does not mutate the input', () => {
    const rows = [{ t: '2' }, { t: '1' }]
    byTime(rows, (r) => r.t)
    expect(rows[0].t).toBe('2')
  })
})

describe('share link', () => {
  it('round-trips a sheet through the link', () => {
    const back = decodeSheet(encodeSheet(sample))!
    expect(back.day).toEqual(sample.day)
    expect(back.scenes.map((s) => s.number)).toEqual(['7', '1'])
    expect(back.cast[0].name).toBe('Anya Rao')
  })
  it('returns null for a broken link', () => {
    expect(decodeSheet('not-a-real-sheet')).toBeNull()
  })
})

describe('sanitize', () => {
  it('turns junk into an empty sheet instead of crashing', () => {
    expect(sanitize({ scenes: 'oops', day: 5 })).toEqual({
      day: { date: '', location: '', generalCall: '' },
      scenes: [],
      cast: [],
    })
  })
})
