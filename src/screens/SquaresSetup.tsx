import { t } from '../i18n'
import { useState } from 'react'
import SetupFrame, { Chip, chip } from '../components/SetupFrame'
import { POWERS, type Options } from '../engine/questions'
import { limit, useSettings } from '../store/settings'

const LABELS = { square: ['x²', 'Square'], cube: ['x³', 'Cube'], sqrt: ['√', 'Square root'], cbrt: ['∛', 'Cube root'] }
const PRESETS = [[1, 10], [11, 20], [1, 25], [1, 50]] as const

function Stepper({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  // Holds what is being typed, so the box can be empty for a moment
  const [typed, setTyped] = useState<string>()
  const commit = () => {
    if (typed) onChange(limit(Number(typed), value))
    setTyped(undefined)
  }
  return (
    <div className="flex items-center justify-between gap-2 rounded-2xl bg-(--card) p-2">
      <span className="w-12 font-black">{label}</span>
      <button className={`${chip} text-2xl`} aria-label={`${label} less`} onClick={() => onChange(limit(value - 1, value))}>−</button>
      <input
        aria-label={label}
        inputMode="numeric"
        value={typed ?? value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setTyped(e.target.value.replace(/\D/g, '').slice(0, 3))}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
        className="h-12 w-full min-w-0 rounded-xl bg-(--bg) text-center text-2xl font-black"
      />
      <button className={`${chip} text-2xl`} aria-label={`${label} more`} onClick={() => onChange(limit(value + 1, value))}>+</button>
    </div>
  )
}

export default function SquaresSetup({ color, onStart }: { color: string; onStart: (change: Partial<Options>) => void }) {
  const { powers, from, to, save } = useSettings()

  return (
    <SetupFrame color={color} title="Squares, cubes and roots" action={`${t('▶ Start')} ${from}–${to}`} onAction={() => onStart({ powers, from, to })}>
      <div role="group" aria-label="Kind" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {POWERS.map((p) => {
          const on = powers.includes(p)
          return (
            <Chip key={p} color={color} on={on} onClick={() => (!on || powers.length > 1) && save({ powers: POWERS.filter((o) => (o === p ? !on : powers.includes(o))) })}>
              <span className="block text-3xl">{LABELS[p][0]}</span>
              <span className="block text-base">{on ? '✓ ' : ''}{t(LABELS[p][1])}</span>
            </Chip>
          )
        })}
      </div>
      <h3 className="font-black">{t('Which numbers?')}</h3>
      <div role="group" aria-label="Quick ranges" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {PRESETS.map(([a, b]) => (
          <Chip key={`${a}-${b}`} color={color} on={from === a && to === b} onClick={() => save({ from: a, to: b })}>
            {a}–{b}
          </Chip>
        ))}
      </div>
      <p className="font-bold">Or make your own, up to 100:</p>
      <Stepper label="From" value={from} onChange={(n) => save({ from: n, to: Math.max(n, to) })} />
      <Stepper label="To" value={to} onChange={(n) => save({ to: n, from: Math.min(n, from) })} />
    </SetupFrame>
  )
}
