import { useEffect, useRef, useState, type ReactNode } from 'react'

// Tabs on top, horizontally swipeable panes below.
// The swipe is plain CSS scroll-snap (no gesture library); we only listen to scroll to keep the tab in sync.
type Pane = { key: string; label: string; count?: number; content: ReactNode }

export function SwipePanes({ panes }: { panes: Pane[] }) {
  const track = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => setActive(Math.round(el.scrollLeft / el.clientWidth))
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  const go = (i: number) => {
    const el = track.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: i * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <div className="swipe">
      <div className="tabs" role="tablist">
        {panes.map((p, i) => (
          <button
            key={p.key}
            role="tab"
            aria-selected={active === i}
            className={active === i ? 'tab is-active' : 'tab'}
            onClick={() => go(i)}
          >
            {p.label}
            {p.count !== undefined && <span className="tab-count">{p.count}</span>}
          </button>
        ))}
        <span
          className="tab-indicator"
          style={{ width: `calc((100% - 8px) / ${panes.length})`, transform: `translateX(${active * 100}%)` }}
          aria-hidden
        />
      </div>
      <div className="track" ref={track}>
        {panes.map((p) => (
          <section key={p.key} className="pane" aria-label={p.label}>
            {p.content}
          </section>
        ))}
      </div>
    </div>
  )
}
