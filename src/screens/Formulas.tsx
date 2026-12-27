import { useState } from 'react'
import Sheet from '../components/Sheet'
import { FORMULAS } from '../formulas'
import { useProgress } from '../store/progress'

const button = 'block-btn min-h-14 rounded-full text-xl font-black'

export default function Formulas() {
  const review = useProgress((s) => s.review)
  const [deck, setDeck] = useState<string[][]>()
  const [open, setOpen] = useState(false)

  // Due cards first, then new ones, then those that can wait
  function start(list: string[][]) {
    const { cards } = useProgress.getState()
    const rank = ([q]: string[]) => (!cards[q] ? 1 : cards[q].due <= Date.now() ? 0 : 2)
    setDeck([...list].sort((a, b) => rank(a) - rank(b)))
  }

  function answer(knew: boolean) {
    const [card, ...rest] = deck!
    review(card[0], knew)
    setOpen(false)
    setDeck(knew ? rest : [...rest.slice(0, 3), card, ...rest.slice(3)])
  }

  return (
    <Sheet title="Formula cards">
      {!deck ? (
        Object.entries(FORMULAS).map(([name, list]) => (
          <button key={name} onClick={() => start(list)} className={`${button} min-h-20 bg-violet-700 text-white`}>
            {name} · {list.length} cards
          </button>
        ))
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
            {open ? <span className="pop text-3xl font-black text-violet-600">{deck[0][1]}</span> : <span className="font-bold opacity-70">Tap to see the answer</span>}
          </button>
          {open && (
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => answer(false)} className={`${button} bg-(--card)`}>↻ Again</button>
              <button onClick={() => answer(true)} className={`${button} bg-violet-700 text-white`}>✓ I knew it</button>
            </div>
          )}
        </>
      )}
    </Sheet>
  )
}
