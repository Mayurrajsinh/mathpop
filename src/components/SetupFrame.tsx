import type { ReactNode } from 'react'

export const chip = 'block-btn min-h-12 rounded-full bg-(--card) px-4 font-black'

/** A button that is either on or off. */
export function Chip({ on, color, onClick, children }: { on: boolean; color: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      aria-pressed={on}
      onClick={onClick}
      className="block-btn min-h-14 rounded-2xl bg-(--card) px-2 py-1 text-xl font-black"
      style={on ? { background: color, color: '#fff' } : undefined}
    >
      {children}
    </button>
  )
}

type Props = { color: string; title: string; action: string; disabled?: boolean; onAction: () => void; children: ReactNode }

/** Coloured heading, scrolling choices, and a Start button that is always visible. */
export default function SetupFrame({ color, title, action, disabled, onAction, children }: Props) {
  return (
    <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col gap-3 pt-2">
      <div className="panel flex shrink-0 items-center gap-3 rounded-3xl p-3 text-white [@media(max-height:500px)]:p-1" style={{ backgroundColor: color }}>
        <h2 className="text-xl leading-tight font-black sm:text-2xl">{title}</h2>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-1 pb-2">{children}</div>
      <button
        disabled={disabled}
        onClick={onAction}
        className="block-btn mb-1 min-h-14 w-full shrink-0 rounded-full text-2xl font-black text-white disabled:opacity-40"
        style={{ background: color }}
      >
        {action}
      </button>
    </div>
  )
}
