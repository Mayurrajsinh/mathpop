import { t } from '../i18n'
import SetupFrame, { Chip } from '../components/SetupFrame'
import { OPS, type Options } from '../engine/questions'
import { useSettings } from '../store/settings'

const NAMES = { '+': 'Add', '−': 'Take away', '×': 'Multiply', '÷': 'Share' }
const LEVELS = [
  ['easy', '🐣 Easy', '8 + 5'],
  ['medium', '🐥 Medium', '123 − 99'],
  ['hard', '🦅 Hard', '48 × 36'],
] as const

export default function MathSetup({ color, onStart }: { color: string; onStart: (change: Partial<Options>) => void }) {
  const { ops, level, save } = useSettings()

  return (
    <SetupFrame color={color} title="What do you want to do?" action="▶ Start" onAction={() => onStart({ ops, level })}>
      <div role="group" aria-label="Kind of sum" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {OPS.map((op) => {
          const on = ops.includes(op)
          return (
            // At least one stays on
            <Chip key={op} color={color} on={on} onClick={() => (!on || ops.length > 1) && save({ ops: OPS.filter((o) => (o === op ? !on : ops.includes(o))) })}>
              <span className="block text-4xl">{op}</span>
              <span className="block text-base">{on ? '✓ ' : ''}{t(NAMES[op])}</span>
            </Chip>
          )
        })}
      </div>
      <h3 className="font-black">{t('How hard?')}</h3>
      <div role="group" aria-label="Level" className="grid gap-3 sm:grid-cols-3">
        {LEVELS.map(([id, label, example]) => (
          <Chip key={id} color={color} on={level === id} onClick={() => save({ level: id })}>
            {t(label)}
            <span className="block text-base">{example}</span>
          </Chip>
        ))}
      </div>
    </SetupFrame>
  )
}
