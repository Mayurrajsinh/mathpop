import { useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router'

/** Full-screen page with a close button. Back and Esc close it too. */
export default function Sheet({ title, children }: { title: string; children: ReactNode }) {
  const navigate = useNavigate()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && navigate(-1)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="safe fixed inset-0 overflow-y-auto bg-(--bg)">
      <div className="mx-auto flex max-w-xl flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-2xl font-black">{title}</h2>
          <button autoFocus onClick={() => navigate(-1)} aria-label="Close" className="size-14 shrink-0 rounded-full bg-(--card) text-2xl font-black shadow">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}
