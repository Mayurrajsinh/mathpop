import { useRef, useState } from 'react'
import { t } from '../i18n'
import { usePrefs, type Group } from '../store/prefs'

const SIGNS = '+ − × ÷ = ( ) [ ] ² ³ ⁿ ^ √ ∛ π ½ ¼ % ° < > ≤ ≥ ≠ ± Σ θ ∠ △'.split(' ')
const LABELS = ['Formula name', 'Start, like S =', 'Formula', 'Under the line (optional)']
// Card order is [name, top, under, start]; boxes are shown as name, start, top, under
const ORDER = [0, 3, 1, 2]
const BLANK = ['', '', '', '']

export function Show({ card }: { card: string[] }) {
  const [, top, under, start] = card
  return (
    <span className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 break-all">
      {start}
      {under ? (
        <span className="inline-flex flex-col items-center">
          <span className="border-b-4 border-current px-2">{top}</span>
          <span className="px-2">{under}</span>
        </span>
      ) : top}
    </span>
  )
}

export default function Editor({ group, onClose }: { group: Group; onClose: () => void }) {
  const [card, setCard] = useState(BLANK)
  const [at, setAt] = useState(1)
  const [old, setOld] = useState<number>()
  const boxes = useRef<(HTMLInputElement | null)[]>([])
  const change = (i: number, value: string) => setCard((c) => c.map((v, j) => (j === i ? value : v)))
  const update = (cards: string[][]) => usePrefs.setState((s) => ({ custom: s.custom.map((g) => (g.id === group.id ? { ...g, cards } : g)) }))

  function insert(sign: string) {
    const el = boxes.current[at]
    if (!el) return
    el.setRangeText(sign, el.selectionStart ?? el.value.length, el.selectionEnd ?? el.value.length, 'end')
    change(at, el.value)
    el.focus()
  }

  function save() {
    update(old === undefined ? [...group.cards, card] : group.cards.map((c, i) => (i === old ? card : c)))
    setCard(BLANK)
    setOld(undefined)
  }

  return (
    <>
      <button onClick={onClose} className="min-h-12 self-start font-black">{t('← Back')}</button>
      <h3 className="text-xl font-black break-words">{group.name}</h3>
      {ORDER.map((i) => (
        <input key={i} ref={(el) => { boxes.current[i] = el }} aria-label={t(LABELS[ORDER.indexOf(i)])} placeholder={t(LABELS[ORDER.indexOf(i)])}
          value={card[i]} maxLength={60} onFocus={() => setAt(i)} onChange={(e) => change(i, e.target.value)}
          className="min-h-12 shrink-0 rounded-2xl border-2 border-current/20 bg-(--card) px-4 text-lg font-bold focus:border-violet-500" />
      ))}
      <div className="grid grid-cols-6 gap-1 sm:grid-cols-10">
        {SIGNS.map((s) => (
          <button key={s} onPointerDown={(e) => e.preventDefault()} onClick={() => insert(s)} className="min-h-11 rounded-xl bg-(--card) text-xl font-black shadow">{s}</button>
        ))}
      </div>
      <div className="min-h-20 content-center rounded-2xl bg-(--card) p-3 text-center text-2xl font-black"><Show card={card} /></div>
      <button disabled={!card[0].trim() || !card[1].trim()} onClick={save} className="block-btn min-h-14 shrink-0 rounded-full bg-violet-700 text-xl font-black text-white disabled:opacity-40">{t('Save formula')}</button>
      {group.cards.map((c, i) => (
        <div key={i} className="flex items-center gap-2 rounded-2xl bg-(--card) p-2 font-bold">
          <div className="min-w-0 flex-1 break-words">{c[0]}: <Show card={c} /></div>
          <button aria-label={`Edit ${c[0]}`} onClick={() => { setCard(c); setOld(i) }} className="size-12 shrink-0">✏️</button>
          <button aria-label={`Delete ${c[0]}`} onClick={() => { if (confirm(`Delete ${c[0]}?`)) { update(group.cards.filter((_, j) => j !== i)); setCard(BLANK); setOld(undefined) } }} className="size-12 shrink-0">🗑️</button>
        </div>
      ))}
      <button onClick={() => { if (confirm(`Delete ${group.name}?`)) { usePrefs.setState((s) => ({ custom: s.custom.filter((g) => g.id !== group.id) })); onClose() } }} className="min-h-12 font-black underline">🗑️ {group.name}</button>
    </>
  )
}
