import { describe, expect, it } from 'vitest'
import { extractToolArgs, readConfig, validateScenes } from '../api/_llm'
import { fillFromText } from '../src/lib/fillFromText'

describe('readConfig', () => {
  it('needs a base URL and model, key is optional (self-hosted)', () => {
    expect(readConfig({})).toBeNull()
    expect(readConfig({ LLM_BASE_URL: 'http://localhost:11434/v1/', LLM_MODEL: 'llama3.1' })).toEqual({
      baseUrl: 'http://localhost:11434/v1',
      model: 'llama3.1',
      apiKey: '',
    })
  })
})

describe('validateScenes', () => {
  it('drops scenes with bad times or no number', () => {
    const out = validateScenes({
      scenes: [
        { number: '1', description: 'Kitchen', time: '09:30' },
        { number: '2', description: 'Bad', time: '9:30am' },
        { number: '', description: 'No number', time: '10:00' },
      ],
    })
    expect(out).toEqual([{ number: '1', description: 'Kitchen', time: '09:30' }])
  })
})

describe('extractToolArgs', () => {
  it('reads tool call arguments from a chat completion', () => {
    const completion = {
      choices: [{ message: { tool_calls: [{ function: { arguments: '{"scenes":[]}' } }] } }],
    }
    expect(extractToolArgs(completion)).toEqual({ scenes: [] })
  })
})

describe('fillFromText', () => {
  it('uses the parser and never calls the API when every line is read', async () => {
    let called = false
    const fakeFetch = (async () => {
      called = true
      return new Response('{}')
    }) as typeof fetch
    const r = await fillFromText('Sc 1 | Kitchen | 9:30 am', fakeFetch)
    expect(r.source).toBe('parser')
    expect(called).toBe(false)
  })

  it('falls back to AI when the parser misses lines', async () => {
    const fakeFetch = (async () =>
      new Response(JSON.stringify({ scenes: [{ number: '5', description: 'Beach', time: '17:00' }] }))) as typeof fetch
    const r = await fillFromText('Scene five on the beach around five in the evening', fakeFetch)
    expect(r.source).toBe('ai')
    expect(r.scenes[0].number).toBe('5')
  })

  it('keeps the parser result when AI is not set up', async () => {
    const fakeFetch = (async () => new Response('{}', { status: 501 })) as typeof fetch
    const r = await fillFromText('Sc 1 | Kitchen | 9:30 am\nrandom note', fakeFetch)
    expect(r.source).toBe('parser')
    expect(r.scenes).toHaveLength(1)
    expect(r.note).toContain('random note')
  })
})
