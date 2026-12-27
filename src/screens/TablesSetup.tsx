import { useState } from 'react'
import SetupFrame, { Chip, chip } from '../components/SetupFrame'
import type { TableOptions } from '../engine/questions'
import { MAX_TABLE, useSettings } from '../store/settings'

const ALL = Array.from({ length: MAX_TABLE }, (_, i) => i + 1)
const range = (from: number, to: number) => ALL.slice(from - 1, to)

function Grid({ selected, onChange, color, last }: { selected: number[]; onChange: (t: number[]) => void; color: string; last?: number[] }) {
  const add = (more: number[]) => onChange([...new Set([...selected, ...more])].sort((a, b) => a - b))
  return (
    <>
      <div className="flex flex-wrap justify-center gap-2">
        <button className={chip} onClick={() => add(range(2, 5))}>2–5</button>
        <button className={chip} onClick={() => add(range(6, 10))}>6–10</button>
        <button className={chip} onClick={() => add(range(11, 20))}>11–20</button>
        <button className={chip} onClick={() => add(range(21, 30))}>21–30</button>
        <button className={chip} onClick={() => add(range(31, 40))}>31–40</button>
        <button className={chip} onClick={() => onChange([])}>Clear</button>
        {!!last?.length && <button className={chip} onClick={() => onChange(last)}>↺ Same as last time</button>}
      </div>
      <div className="grid grid-cols-4 gap-2 min-[360px]:grid-cols-5 sm:grid-cols-8">
        {ALL.map((n) => {
          const on = selected.includes(n)
          return (
            <button
              key={n}
              aria-pressed={on}
              onClick={() => (on ? onChange(selected.filter((t) => t !== n)) : add([n]))}
              className="block-btn min-h-12 rounded-2xl bg-(--card) text-xl font-black"
              style={on ? { background: color, color: '#fff' } : undefined}
            >
              {n}
              {on && <span aria-hidden className="ml-0.5 text-xs">✓</span>}
            </button>
          )
        })}
      </div>
    </>
  )
}

export default function TablesSetup({ color, onStart }: { color: string; onStart: (options: TableOptions) => void }) {
  const { myTables, lastToday, product, factors, upTo, save } = useSettings()
  const [first] = useState(myTables.length === 0)
  const [mode, setMode] = useState<'mine' | 'today'>('mine')
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<number[]>(myTables)
  const [today, setToday] = useState<number[]>([])
  const picking = first || editing
  const chosen = picking ? draft : mode === 'mine' ? myTables : today

  function start() {
    if (first) save({ myTables: draft })
    else if (mode === 'today') save({ lastToday: today })
    onStart({ tables: chosen, upTo, product, factors })
  }

  const card = (value: 'mine' | 'today') => ({
    className: 'block-btn w-full rounded-3xl border-4 bg-(--card) p-3',
    style: { borderColor: mode === value ? color : 'transparent' },
  })
  const radio = (on: boolean) => (
    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border-4 text-sm text-white" style={{ borderColor: color, background: on ? color : 'transparent' }}>
      {on ? '✓' : ''}
    </span>
  )

  return (
    <SetupFrame
      color={color}
      title={picking ? 'Which tables do you want to practise?' : 'Ready for tables?'}
      action={editing ? '✓ Save' : chosen.length ? '▶ Start' : 'Pick a number'}
      disabled={editing ? !draft.length : !chosen.length}
      onAction={editing ? () => { save({ myTables: draft }); setEditing(false) } : start}
    >
      {picking ? (
        <Grid selected={draft} onChange={setDraft} color={color} />
      ) : (
        <>
          <div {...card('mine')}>
            <button aria-pressed={mode === 'mine'} onClick={() => setMode('mine')} className="flex min-h-12 w-full items-center gap-3 text-left">
              {radio(mode === 'mine')}
              <span className="min-w-0">
                <span className="block text-2xl font-black">My Tables</span>
                <span className="block font-bold break-words">{myTables.join(', ')}</span>
              </span>
            </button>
            <button onClick={() => { setDraft(myTables); setEditing(true) }} className="ml-11 min-h-12 font-black underline">✏️ Edit</button>
          </div>
          <div {...card('today')}>
            <button aria-pressed={mode === 'today'} onClick={() => setMode('today')} className="flex min-h-12 w-full items-center gap-3 text-left">
              {radio(mode === 'today')}
              <span className="min-w-0">
                <span className="block text-2xl font-black">Today’s Tables</span>
                <span className="block font-bold break-words">{today.length ? today.join(', ') : 'Pick new numbers'}</span>
              </span>
            </button>
          </div>
          {mode === 'today' && <Grid selected={today} onChange={setToday} color={color} last={lastToday} />}
        </>
      )}

      {!editing && (
        <>
          <div role="group" aria-label="Question style" className="grid grid-cols-2 gap-2">
            {([['product', 'Find the answer', '7 × 8 = ?', product, factors], ['factors', 'Find two numbers', '56 = ? × ?', factors, product]] as const).map(
              ([key, label, example, on, otherOn]) => (
                // The last ticked style cannot be turned off
                <Chip key={key} color={color} on={on} onClick={() => (!on || otherOn) && save({ [key]: !on })}>
                  <span className="block text-base">{on ? '✓ ' : ''}{label}</span>
                  <span className="block text-lg">{example}</span>
                </Chip>
              ),
            )}
          </div>
          <details className="rounded-2xl bg-(--card) px-4">
            <summary className="flex min-h-12 cursor-pointer items-center font-black">⚙️ More options</summary>
            <p className="font-bold">Where should each table stop?</p>
            <div className="my-2 grid grid-cols-2 gap-2 pb-2">
              {([10, 12] as const).map((n) => (
                <Chip key={n} color={color} on={upTo === n} onClick={() => save({ upTo: n })}>7 × {n}</Chip>
              ))}
            </div>
          </details>
        </>
      )}
    </SetupFrame>
  )
}
