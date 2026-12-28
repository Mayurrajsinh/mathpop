import { usePrefs } from '../store/prefs'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { makeBackup, readBackup } from '../store/backup'
import { useProgress } from '../store/progress'
import { DEFAULTS, useSettings } from '../store/settings'

const button = 'block-btn min-h-14 w-full shrink-0 cursor-pointer content-center rounded-full bg-(--card) text-center text-xl font-black'

/** Parent actions. Opened by a long press, so a child does not open it by accident. */
export default function Settings() {
  const navigate = useNavigate()
  const [message, setMessage] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && navigate(-1)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  function save() {
    const url = URL.createObjectURL(new Blob([makeBackup()], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `mathpop-backup-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage('Backup file saved to your downloads.')
  }

  async function restore(input: HTMLInputElement) {
    const file = input.files?.[0]
    input.value = '' // so the same file can be chosen again
    if (!file) return
    const data = file.size < 5_000_000 ? readBackup(await file.text()) : null
    if (!data) return setMessage('This is not a MathPop backup. Nothing was changed.')
    if (!confirm('Replace the progress on this device with the backup?')) return
    useSettings.setState(data.settings)
    useProgress.setState({ items: data.items, cards: data.cards })
    usePrefs.setState({ custom: data.custom })
    setMessage('Backup restored.')
  }

  function reset() {
    if (!confirm('Delete all tables, own formulas, mistakes and progress on this device?')) return
    useSettings.setState(DEFAULTS)
    useProgress.setState({ items: {}, cards: {} })
    usePrefs.setState({ custom: [] })
    setMessage('All progress was deleted.')
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Settings" className="safe fixed inset-0 z-20 overflow-y-auto bg-(--bg)">
      <div className="mx-auto flex max-w-md flex-col gap-4">
        <button autoFocus onClick={() => navigate(-1)} aria-label="Close" className="size-14 shrink-0 self-end rounded-full bg-(--card) text-2xl font-black shadow">✕</button>
        <h2 className="text-3xl font-black">Settings</h2>
        <p className="font-bold">For parents. Progress is saved only in this browser.</p>
        <button onClick={save} className={button}>💾 Save backup</button>
        <label className={`${button} focus-within:outline-4 focus-within:outline-amber-500`}>
          📂 Restore backup
          <input type="file" accept=".json,application/json" className="sr-only" onChange={(e) => void restore(e.currentTarget)} />
        </label>
        <button onClick={reset} className={button}>🗑️ Reset everything</button>
        <p role="status" className="font-black">{message}</p>
      </div>
    </div>
  )
}
