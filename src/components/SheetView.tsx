import type { CallSheet } from '../types'
import { byTime, formatDate } from '../lib/sheet'
import { SwipePanes } from './SwipePanes'
import { Pencil, Pin, Printer, Share } from './Icons'

type Props = {
  sheet: CallSheet
  shared: boolean // opened from someone else's link
  onEdit: () => void
  onShare: () => void
}

export function SheetView({ sheet, shared, onEdit, onShare }: Props) {
  const cast = byTime(sheet.cast, (c) => c.callTime)
  const scenes = byTime(sheet.scenes, (s) => s.time)

  const castList = cast.length ? (
    <ol className="list">
      {cast.map((c) => (
        <li className="item" key={c.id}>
          <time className={c.callTime ? 'item-time' : 'item-time is-missing'}>{c.callTime || 'No time set'}</time>
          <div className="item-body">
            <p className="item-title">{c.name || 'Unnamed'}</p>
            {c.character && <p className="item-meta">as {c.character}</p>}
          </div>
        </li>
      ))}
    </ol>
  ) : (
    <Empty text="No cast added yet." />
  )

  const sceneList = scenes.length ? (
    <ol className="list">
      {scenes.map((s) => (
        <li className="item" key={s.id}>
          <time className={s.time ? 'item-time' : 'item-time is-missing'}>{s.time || 'No time set'}</time>
          <div className="item-body">
            <p className="item-title">Scene {s.number || '?'}</p>
            {s.description && <p className="item-meta">{s.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  ) : (
    <Empty text="No scenes added yet." />
  )

  return (
    <div className="screen">
      <article className="slate">
        <p className="slate-date">{formatDate(sheet.day.date)}</p>
        <p className="slate-label">General call</p>
        <p className="slate-call">{sheet.day.generalCall || '--:--'}</p>
        <p className="slate-location">
          <Pin /> {sheet.day.location || 'Location not set'}
        </p>
      </article>

      {/* Screen: swipeable. Print: both sections stacked (see .print-only in CSS). */}
      <div className="screen-only">
        <SwipePanes
          panes={[
            { key: 'cast', label: 'Cast', count: cast.length, content: castList },
            { key: 'scenes', label: 'Scenes', count: scenes.length, content: sceneList },
          ]}
        />
      </div>
      <div className="print-only">
        <h2>Cast</h2>
        {castList}
        <h2>Scenes</h2>
        {sceneList}
      </div>

      <div className="bottom-bar actions">
        <button className="icon-label-btn" onClick={onEdit}>
          <Pencil /> {shared ? 'Make a copy to edit' : 'Edit'}
        </button>
        <button className="icon-label-btn" onClick={() => window.print()}>
          <Printer /> Print
        </button>
        <button className="primary-btn compact" onClick={onShare}>
          <Share /> Share
        </button>
      </div>
    </div>
  )
}

function Empty({ text }: { text: string }) {
  return <p className="empty">{text}</p>
}
