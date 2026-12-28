import { t } from '../i18n'
import { useEffect, useRef, useState, type ReactNode } from 'react'

/** A button that is either on or off. */
export function Chip({ on, color, onClick, children }: { on: boolean; color: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      aria-pressed={on}
      onClick={onClick}
      className="block-btn min-h-14 rounded-2xl bg-(--card) px-1 py-1 text-xl font-black"
      style={on ? { background: color, color: '#fff' } : undefined}
    >
      {children}
    </button>
  )
}

export const chip = 'block-btn min-h-12 rounded-full bg-(--card) px-4 font-black'

type Props = { color: string; title: string; action: string; disabled?: boolean; onAction: () => void; children: ReactNode }

/** Coloured heading, choices, and a Start button that is always visible. Says when there is more below. */
export default function SetupFrame({ color, title, action, disabled, onAction, children }: Props) {
  const list = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState(false)
  const measure = () => {
    const el = list.current
    if (el) setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 8)
  }
  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  })

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col gap-2 pt-2">
      <h2 className="panel shrink-0 rounded-2xl px-4 py-2 text-xl leading-tight font-black text-white" style={{ backgroundColor: color }}>
        {t(title)}
      </h2>
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div ref={list} onScroll={measure} onClick={() => requestAnimationFrame(measure)} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-1 pb-2">
          {children}
        </div>
        {more && (
          <button
            onClick={() => list.current?.scrollBy({ top: list.current.clientHeight * 0.7, behavior: 'smooth' })}
            className="pop absolute bottom-1 left-1/2 min-h-10 -translate-x-1/2 rounded-full bg-amber-300 px-4 text-sm font-black whitespace-nowrap text-slate-900 shadow-lg"
          >
            ↓ More below
          </button>
        )}
      </div>
      <button
        disabled={disabled}
        onClick={onAction}
        className="block-btn mb-1 min-h-14 w-full shrink-0 rounded-full text-2xl font-black text-white disabled:opacity-40"
        style={{ background: color }}
      >
        {t(action)}
      </button>
    </div>
  )
}
