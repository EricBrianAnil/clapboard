import { useEffect, useState } from 'react'
import type { CallSheet } from './types'
import { decodeSheet, encodeSheet, loadLocal, saveLocal } from './lib/sheet'
import { Editor } from './components/Editor'
import { SheetView } from './components/SheetView'

// How the app decides what to show:
//   URL has "#s=<data>"  -> someone shared a sheet: show it read-only
//   otherwise            -> load my sheet from browser storage, start in the editor
function readSharedFromUrl(): { sheet: CallSheet | null; broken: boolean } {
  const hash = window.location.hash
  if (!hash.startsWith('#s=')) return { sheet: null, broken: false }
  const sheet = decodeSheet(hash.slice(3))
  return { sheet, broken: sheet === null }
}

export default function App() {
  const [initial] = useState(readSharedFromUrl)
  const [sheet, setSheet] = useState<CallSheet>(() => initial.sheet ?? loadLocal())
  const [shared, setShared] = useState(initial.sheet !== null)
  const [view, setView] = useState<'edit' | 'sheet'>(initial.sheet ? 'sheet' : 'edit')
  const [toast, setToast] = useState(initial.broken ? 'This link could not be read. Opening your own sheet.' : '')

  // Autosave, but never overwrite my own sheet with one I was only sent.
  useEffect(() => {
    if (!shared) saveLocal(sheet)
  }, [sheet, shared])

  // Opening a different shared link in an already-open tab only changes the hash, which does not reload the page.
  // Reloading re-runs the startup logic above so the new sheet is shown.
  useEffect(() => {
    const onHash = () => window.location.reload()
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(t)
  }, [toast])

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#s=${encodeSheet(sheet)}`
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Call sheet', url })
        return
      }
      await navigator.clipboard.writeText(url)
      setToast('Link copied')
    } catch {
      // User closed the share sheet, or clipboard is blocked: show the link so it can be copied by hand.
      window.prompt('Copy this link', url)
    }
  }

  const edit = () => {
    if (shared) {
      if (!window.confirm('Replace the sheet saved on this device with this one?')) return
      setShared(false) // autosave now writes this sheet locally
      history.replaceState(null, '', window.location.pathname)
    }
    setView('edit')
  }

  return (
    <main className="app">
      {view === 'edit' ? (
        <Editor sheet={sheet} onChange={setSheet} onView={() => setView('sheet')} />
      ) : (
        <SheetView sheet={sheet} shared={shared} onEdit={edit} onShare={share} />
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  )
}
