// The whole app revolves around this one shape.
// Times are "HH:MM" (24h) strings, dates are "YYYY-MM-DD", exactly what <input type="time|date"> produce.

export type ShootDay = {
  date: string
  location: string
  generalCall: string
}

export type Scene = {
  id: string
  number: string // text, so "12A" works
  description: string
  time: string
}

export type CastMember = {
  id: string
  name: string
  character: string
  callTime: string
}

export type CallSheet = {
  day: ShootDay
  scenes: Scene[]
  cast: CastMember[]
}

export const emptySheet = (): CallSheet => ({
  day: { date: '', location: '', generalCall: '' },
  scenes: [],
  cast: [],
})

export const newId = () => Math.random().toString(36).slice(2, 10)
