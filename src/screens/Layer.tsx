import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { DEFAULT_OPTIONS, type Kind, type Options, type Question } from '../engine/questions'
import { SECTIONS } from '../sections'
import Player from './Player'
import MathSetup from './MathSetup'
import SquaresSetup from './SquaresSetup'
import TablesSetup from './TablesSetup'

/** Full-screen layer. It is a history entry, so the phone's Back button closes it. */
export default function Layer({ kind, deck, table }: { kind: Kind; deck?: Question[]; table?: number }) {
  const navigate = useNavigate()
  const ref = useRef<HTMLDivElement>(null)
  const section = SECTIONS.find((s) => s.id === kind)!
  const close = () => navigate(-1)
  const [options, setOptions] = useState<Options | undefined>(table ? { ...DEFAULT_OPTIONS, tables: [table] } : deck && DEFAULT_OPTIONS)
  const [fixed] = useState(deck) // the list must not change while practising
  const start = (change: Partial<Options>) => setOptions({ ...DEFAULT_OPTIONS, ...change })
  const Setup = { tables: TablesSetup, math: MathSetup, squares: SquaresSetup }[kind]

  // Also after Start, so keyboard typing and Esc keep working
  useEffect(() => ref.current?.focus(), [options])

  // On the window, so Esc works wherever the focus is
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && navigate(-1)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={section.title}
      className="safe fixed inset-0 flex flex-col overflow-y-auto bg-(--bg) outline-none"
    >
      <button onClick={close} aria-label="Close" className="z-10 size-14 shrink-0 self-end rounded-full bg-(--card) text-2xl font-black shadow">
        ✕
      </button>
      {!options ? (
        <Setup color={section.color} onStart={start} />
      ) : (
        <Player kind={kind} color={section.color} options={options} deck={fixed} onStop={close} />
      )}
    </div>
  )
}
