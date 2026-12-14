import { describe, expect, it } from 'vitest'
import { parseSceneLine, parseScenes, toHHMM } from '../src/lib/parseScenes'

describe('toHHMM', () => {
  it('converts 12-hour times', () => {
    expect(toHHMM(2, 30, 'pm')).toBe('14:30')
    expect(toHHMM(12, 0, 'am')).toBe('00:00')
    expect(toHHMM(12, 15, 'p.m.')).toBe('12:15')
  })
  it('rejects impossible times', () => {
    expect(toHHMM(25, 0)).toBeNull()
    expect(toHHMM(13, 0, 'pm')).toBeNull()
  })
})

describe('parseSceneLine', () => {
  it('reads pipe-separated lines', () => {
    expect(parseSceneLine('Sc 12A | Rooftop chase | 2:30 PM')).toEqual({
      number: '12A',
      description: 'Rooftop chase',
      time: '14:30',
    })
  })
  it('reads time-first lines with a Scene word', () => {
    expect(parseSceneLine('08:00 Scene 4 Market crowd')).toEqual({
      number: '4',
      description: 'Market crowd',
      time: '08:00',
    })
  })
  it('reads numbered script-style lines', () => {
    expect(parseSceneLine('3. INT. KITCHEN, Ravi argues 09:30')).toEqual({
      number: '3',
      description: 'INT. KITCHEN, Ravi argues',
      time: '09:30',
    })
  })
  it('does not mistake a bare scene number for a time', () => {
    expect(parseSceneLine('12 Rooftop chase 9am')?.number).toBe('12')
  })
  it('returns null when the time is missing', () => {
    expect(parseSceneLine('Sc 5 Lunch break')).toBeNull()
  })
})

describe('parseScenes', () => {
  it('splits read and unread lines and skips blanks', () => {
    const r = parseScenes('Sc 1 | Kitchen | 9:30 am\n\nLunch for everyone\nSc 2 | Garden | 11:00')
    expect(r.scenes).toHaveLength(2)
    expect(r.unread).toEqual(['Lunch for everyone'])
  })
})
