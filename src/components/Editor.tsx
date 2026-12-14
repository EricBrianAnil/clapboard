import { useState } from 'react'
import { newId, type CallSheet, type CastMember, type Scene } from '../types'
import { fillFromText } from '../lib/fillFromText'
import { SwipePanes } from './SwipePanes'
import { Plus, Sheet as SheetIcon, Sparkle, Trash } from './Icons'

type Props = {
  sheet: CallSheet
  onChange: (next: CallSheet) => void
  onView: () => void
}

export function Editor({ sheet, onChange, onView }: Props) {
  const setDay = (field: keyof CallSheet['day'], value: string) =>
    onChange({ ...sheet, day: { ...sheet.day, [field]: value } })

  // Generic row helpers keep Scenes and Cast code identical.
  const updateScene = (id: string, patch: Partial<Scene>) =>
    onChange({ ...sheet, scenes: sheet.scenes.map((s) => (s.id === id ? { ...s, ...patch } : s)) })
  const updateCast = (id: string, patch: Partial<CastMember>) =>
    onChange({ ...sheet, cast: sheet.cast.map((c) => (c.id === id ? { ...c, ...patch } : c)) })

  const addScene = () =>
    onChange({ ...sheet, scenes: [...sheet.scenes, { id: newId(), number: '', description: '', time: '' }] })
  const addCast = () =>
    onChange({ ...sheet, cast: [...sheet.cast, { id: newId(), name: '', character: '', callTime: '' }] })

  const dayPane = (
    <div className="stack">
      <label className="field">
        <span>Date</span>
        <input type="date" value={sheet.day.date} onChange={(e) => setDay('date', e.target.value)} />
      </label>
      <label className="field">
        <span>Location</span>
        <input
          type="text"
          placeholder="Studio 4, Film City, Mumbai"
          value={sheet.day.location}
          onChange={(e) => setDay('location', e.target.value)}
        />
      </label>
      <label className="field">
        <span>General call</span>
        <input type="time" value={sheet.day.generalCall} onChange={(e) => setDay('generalCall', e.target.value)} />
      </label>
      <p className="hint">General call is when the whole unit is expected on set. Swipe for scenes and cast.</p>
    </div>
  )

  const scenesPane = (
    <div className="stack">
      <PasteBox onFill={(scenes) => onChange({ ...sheet, scenes: [...sheet.scenes, ...scenes] })} />
      {sheet.scenes.map((s) => (
        <div className="row-card" key={s.id}>
          <div className="row-grid">
            <label className="field small">
              <span>Scene</span>
              <input value={s.number} placeholder="12A" onChange={(e) => updateScene(s.id, { number: e.target.value })} />
            </label>
            <label className="field small">
              <span>Time</span>
              <input type="time" value={s.time} onChange={(e) => updateScene(s.id, { time: e.target.value })} />
            </label>
          </div>
          <label className="field">
            <span>Description</span>
            <input
              value={s.description}
              placeholder="Rooftop chase, night"
              onChange={(e) => updateScene(s.id, { description: e.target.value })}
            />
          </label>
          <button
            className="icon-btn"
            aria-label={`Delete scene ${s.number || ''}`}
            onClick={() => onChange({ ...sheet, scenes: sheet.scenes.filter((x) => x.id !== s.id) })}
          >
            <Trash />
          </button>
        </div>
      ))}
      <button className="ghost-btn" onClick={addScene}>
        <Plus /> Add scene
      </button>
    </div>
  )

  const castPane = (
    <div className="stack">
      {sheet.cast.map((c) => (
        <div className="row-card" key={c.id}>
          <label className="field">
            <span>Name</span>
            <input value={c.name} placeholder="Anya Rao" onChange={(e) => updateCast(c.id, { name: e.target.value })} />
          </label>
          <div className="row-grid">
            <label className="field small">
              <span>Character</span>
              <input
                value={c.character}
                placeholder="Meera"
                onChange={(e) => updateCast(c.id, { character: e.target.value })}
              />
            </label>
            <label className="field small">
              <span>Call time</span>
              <input type="time" value={c.callTime} onChange={(e) => updateCast(c.id, { callTime: e.target.value })} />
            </label>
          </div>
          <button
            className="icon-btn"
            aria-label={`Delete ${c.name || 'cast member'}`}
            onClick={() => onChange({ ...sheet, cast: sheet.cast.filter((x) => x.id !== c.id) })}
          >
            <Trash />
          </button>
        </div>
      ))}
      <button className="ghost-btn" onClick={addCast}>
        <Plus /> Add cast member
      </button>
    </div>
  )

  return (
    <div className="screen">
      <header className="top">
        <h1 className="title">Call sheet</h1>
        <p className="sub">Saved on this device as you type</p>
      </header>
      <SwipePanes
        panes={[
          { key: 'day', label: 'Day', content: dayPane },
          { key: 'scenes', label: 'Scenes', count: sheet.scenes.length, content: scenesPane },
          { key: 'cast', label: 'Cast', count: sheet.cast.length, content: castPane },
        ]}
      />
      <div className="bottom-bar">
        <button className="primary-btn" onClick={onView}>
          <SheetIcon /> View call sheet
        </button>
      </div>
    </div>
  )
}

function PasteBox({ onFill }: { onFill: (scenes: Scene[]) => void }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

  const run = async () => {
    setBusy(true)
    setNote('')
    const result = await fillFromText(text)
    setBusy(false)
    setNote(result.note)
    if (result.scenes.length) {
      onFill(result.scenes.map((s) => ({ ...s, id: newId() })))
      setText('')
    }
  }

  if (!open) {
    return (
      <button className="ghost-btn" onClick={() => setOpen(true)}>
        <Sparkle /> Fill from a pasted scene list
      </button>
    )
  }

  return (
    <div className="row-card paste">
      <label className="field">
        <span>Paste one scene per line</span>
        <textarea
          rows={5}
          value={text}
          placeholder={'Sc 1 | Kitchen, Ravi argues | 9:30 am\nSc 4A | Market crowd | 11:00\n14:30 Scene 7 Rooftop chase'}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <div className="paste-actions">
        <button className="primary-btn compact" disabled={!text.trim() || busy} onClick={run}>
          {busy ? 'Reading' : 'Add scenes'}
        </button>
        <button className="link-btn" onClick={() => { setOpen(false); setNote('') }}>
          Close
        </button>
      </div>
      {note && <p className="hint" role="status">{note}</p>}
    </div>
  )
}
