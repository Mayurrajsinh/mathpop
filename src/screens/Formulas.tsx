import Editor, { Show } from '../components/FormulaEditor'
import { t } from '../i18n'
import { usePrefs } from '../store/prefs'
import { useState } from 'react'
import Sheet from '../components/Sheet'
import { FORMULAS } from '../formulas'
import { useProgress } from '../store/progress'

const button = 'block-btn min-h-14 rounded-full text-xl font-black'

export default function Formulas() {
  const review = useProgress((s) => s.review)
  const [deck, setDeck] = useState<string[][]>()
  const [open, setOpen] = useState(false)

  const custom = usePrefs((s) => s.custom)
  const [editing, setEditing] = useState<string>()
  const [name, setName] = useState('')
  const group = custom.find((g) => g.id === editing)
  const id = (c: string[]) => (c.length > 2 ? c.join('|') : c[0])

  function addGroup() {
    if (!name.trim()) return
    const g = { id: String(Date.now()), name: name.trim(), cards: [] }
    usePrefs.setState({ custom: [...custom, g] })
    setName('')
    setEditing(g.id)
  }

  // Due cards first, then new ones, then those that can wait
  function start(list: string[][]) {
    const { cards } = useProgress.getState()
    const rank = (c: string[]) => (!cards[id(c)] ? 1 : cards[id(c)].due <= Date.now() ? 0 : 2)
    setDeck([...list].sort((a, b) => rank(a) - rank(b)))
  }

  function answer(knew: boolean) {
    const [card, ...rest] = deck!
    review(id(card), knew)
    setOpen(false)
    setDeck(knew ? rest : [...rest.slice(0, 3), card, ...rest.slice(3)])
  }

  return (
    <Sheet title={t('Formula cards')}>
      {group ? (
        <Editor group={group} onClose={() => setEditing(undefined)} />
      ) : !deck ? (
        <>
        {Object.entries(FORMULAS).map(([name, list]) => (
          <button key={name} onClick={() => start(list)} className={`${button} min-h-20 bg-violet-700 text-white`}>
            {name} · {list.length} cards
          </button>
        ))}
        <h3 className="text-xl font-black">{t('My formulas')}</h3>
        {custom.map((g) => (
          <div key={g.id} className="flex gap-2">
            <button disabled={!g.cards.length} onClick={() => start(g.cards)} className={`${button} min-w-0 flex-1 bg-violet-700 px-3 break-words text-white disabled:opacity-50`}>{g.name} · {g.cards.length}</button>
            <button aria-label={`Edit ${g.name}`} onClick={() => setEditing(g.id)} className={`${button} w-14 shrink-0 bg-(--card)`}>✏️</button>
          </div>
        ))}
        <div className="flex gap-2">
          <input aria-label={t('New section name')} placeholder={t('New section name')} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addGroup()} className="min-h-14 min-w-0 flex-1 rounded-full bg-(--card) px-4 font-bold" />
          <button aria-label="Add section" onClick={addGroup} className={`${button} w-14 shrink-0 bg-violet-700 text-white`}>＋</button>
        </div>
        </>
      ) : !deck.length ? (
        <p className="pop py-10 text-center text-3xl font-black">Well done! 🌟</p>
      ) : (
        <>
          <p className="text-center font-bold">{deck.length} left</p>
          <button
            key={deck[0][0]}
            onClick={() => setOpen(true)}
            className="card-in flex min-h-64 flex-col items-center justify-center gap-4 rounded-3xl bg-(--card) p-5 shadow-lg"
          >
            <span className="text-2xl font-black">{deck[0][0]}</span>
            {open ? <span className="pop text-3xl font-black text-violet-500"><Show card={deck[0]} /></span> : <span className="font-bold opacity-70">{t('Tap to see the answer')}</span>}
          </button>
          {open && (
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => answer(false)} className={`${button} bg-(--card)`}>{t('↻ Again')}</button>
              <button onClick={() => answer(true)} className={`${button} bg-violet-700 text-white`}>{t('✓ I knew it')}</button>
            </div>
          )}
        </>
      )}
    </Sheet>
  )
}
