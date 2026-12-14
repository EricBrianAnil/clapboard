// Thin line icons, 1.5px stroke, inherit text colour.
const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const Plus = () => (
  <svg {...base}><path d="M12 5v14M5 12h14" /></svg>
)
export const Trash = () => (
  <svg {...base}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
)
export const Share = () => (
  <svg {...base}><path d="M12 15V3M7 8l5-5 5 5M5 13v7h14v-7" /></svg>
)
export const Printer = () => (
  <svg {...base}><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z" /></svg>
)
export const Pencil = () => (
  <svg {...base}><path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3" /></svg>
)
export const Sheet = () => (
  <svg {...base}><path d="M6 3h9l3 3v15H6zM9 10h6M9 14h6M9 18h4" /></svg>
)
export const Sparkle = () => (
  <svg {...base}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" /></svg>
)
export const Pin = () => (
  <svg {...base}><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z" /><circle cx="12" cy="10" r="2" /></svg>
)
