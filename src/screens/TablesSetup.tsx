import { t } from '../i18n'
import { useState } from 'react'
import SetupFrame, { Chip, chip } from '../components/SetupFrame'
import type { TableOptions } from '../engine/questions'
import { MAX_TABLE, useSettings } from '../store/settings'

const ALL = Array.from({ length: MAX_TABLE }, (_, i) => i + 1)
const range = (from: number, to: number) => ALL.slice(from - 1, to)

/** Ten numbers at a time, so there is nothing to scroll. */
function Grid({ selected, onChange, color, last }: { selected: number[]; onChange: (t: number[]) => void; color: string; last?: number[] }) {
  const [page, setPage] = useState(0)
  const add = (more: number[]) => onChange([...new Set([...selected, ...more])].sort((a, b) => a - b))
  const numbers = range(page * 10 + 1, page * 10 + 10)
  const all = numbers.every((n) => selected.includes(n))
  return (
    <div className="flex flex-col gap-2">
      <div role="group" aria-label="Number range" className="grid grid-cols-4 gap-1">
        {[0, 1, 2, 3].map((p) => {
          const count = selected.filter((n) => Math.ceil(n / 10) === p + 1).length
          return (
            <button key={p} aria-pressed={page === p} onClick={() => setPage(p)} className="min-h-12 rounded-xl border-b-4 bg-(--card) text-sm font-black" style={{ borderColor: page === p ? color : 'transparent' }}>
              {p * 10 + 1}–{p * 10 + 10}
              <span className="block text-xs opacity-70">{count ? `${count} ✓` : '\u00a0'}</span>
            </button>
          )
        })}
      </div>
      <div key={page} className="card-in grid grid-cols-5 gap-2">
        {numbers.map((n) => {
          const on = selected.includes(n)
          return (
            <button key={n} aria-pressed={on} onClick={() => (on ? onChange(selected.filter((t) => t !== n)) : add([n]))} className="block-btn min-h-14 rounded-2xl bg-(--card) text-xl font-black" style={on ? { background: color, color: '#fff' } : undefined}>
              {n}
              {on && <span aria-hidden className="ml-0.5 text-xs">✓</span>}
            </button>
          )
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button className={chip} onClick={() => (all ? onChange(selected.filter((n) => !numbers.includes(n))) : add(numbers))}>{all ? 'Remove these 10' : 'Pick these 10'}</button>
        <button className={chip} onClick={() => onChange([])}>Clear</button>
        {!!last?.length && <button className={chip} onClick={() => onChange(last)}>↺ Same as last time</button>}
      </div>
    </div>
  )
}

export default function TablesSetup({ color, onStart }: { color: string; onStart: (options: TableOptions) => void }) {
  const { myTables, lastToday, product, missing, factors, upTo, save } = useSettings()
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
    onStart({ tables: chosen, upTo, product, missing, factors })
  }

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
          <div role="group" aria-label="Which tables" className="grid grid-cols-2 gap-2">
            {([['mine', 'My Tables'], ['today', 'Today’s Tables']] as const).map(([key, label]) => (
              <Chip key={key} color={color} on={mode === key} onClick={() => setMode(key)}>{t(label)}</Chip>
            ))}
          </div>
          {mode === 'mine' && (
            <div className="rounded-2xl bg-(--card) p-3 text-center">
              <p className="max-h-24 overflow-y-auto text-xl font-black break-words">{myTables.join(', ')}</p>
              <button onClick={() => { setDraft(myTables); setEditing(true) }} className="min-h-12 px-3 font-black underline">✏️ Edit</button>
            </div>
          )}
          {mode === 'today' && <Grid selected={today} onChange={setToday} color={color} last={lastToday} />}
        </>
      )}

      {!editing && (
        <>
          <div role="group" aria-label="Question style" className="grid grid-cols-3 gap-2">
            {([['product', '7×8=?', 'Answer', product], ['missing', '7×?=56', 'Missing', missing], ['factors', '56=?×?', 'Two numbers', factors]] as const).map(([key, example, label, on]) => (
              // The last ticked style cannot be turned off
              <Chip key={key} color={color} on={on} onClick={() => (!on || [product, missing, factors].filter(Boolean).length > 1) && save({ [key]: !on })}>
                <span className="block text-base">{example}</span>
                <span className="block text-xs">{on ? '✓ ' : ''}{label}</span>
              </Chip>
            ))}
          </div>
          <div role="group" aria-label="Where each table stops" className="grid grid-cols-2 gap-2">
            {([10, 12] as const).map((n) => (
              <Chip key={n} color={color} on={upTo === n} onClick={() => save({ upTo: n })}>Up to × {n}</Chip>
            ))}
          </div>
        </>
      )}
    </SetupFrame>
  )
}
