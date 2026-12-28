import { t } from '../i18n'
import { useEffect, useRef, useState } from 'react'
import { firstBoxDone, type Kind, Options, Question } from '../engine/questions'
import { newSession, nextCard, useProgress } from '../store/progress'

const SOUND_KEY = 'mathpop-sound'
function readSound() {
  try { return localStorage.getItem(SOUND_KEY) === 'on' } catch { return false }
}

let audio: AudioContext | undefined
function ding() {
  audio ??= new AudioContext()
  void audio.resume()
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.frequency.value = 880
  gain.gain.setValueAtTime(0.15, audio.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.3)
  osc.connect(gain).connect(audio.destination)
  osc.start()
  osc.stop(audio.currentTime + 0.3)
}

const empty = (q: Question) => q.answer.map(() => '')

/** Acts when the finger touches, not when it lifts. */
const press = (fn: () => void) => ({
  onPointerDown: (e: React.PointerEvent) => { if (e.button === 0) { e.preventDefault(); fn() } },
  onClick: (e: React.MouseEvent) => { if (e.detail === 0) fn() }, // keyboard
})

type Props = { kind: Kind; color: string; options: Options; deck?: Question[]; onStop: () => void }

export default function Player({ kind, color, options, deck, onStop }: Props) {
  const session = useRef(newSession())
  const pick = (previous?: string) => nextCard(kind, options, useProgress.getState().items, session.current, previous, Date.now())
  const [card, setCard] = useState(() => ({ n: 0, q: deck ? deck[0] : pick() }))
  const { n, q } = card
  const [values, setValues] = useState(() => empty(card.q))
  const [box, setBox] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [hint, setHint] = useState(false)
  const [solved, setSolved] = useState(false)
  const [stars, setStars] = useState(0)
  const [streak, setStreak] = useState(0)
  const [done, setDone] = useState(false)
  const [sound, setSound] = useState(readSound)
  const swipeFrom = useRef<number | null>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const timer = useRef<number>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const record = (r: Parameters<ReturnType<typeof useProgress.getState>['record']>[3]) =>
    useProgress.getState().record(q, kind, options.level, r)

  const later = () => {
    session.current.retry = [...session.current.retry.filter((r) => r.id !== q.id), { id: q.id, at: session.current.card + 3 + Math.floor(Math.random() * 3) }]
  }

  function next() {
    if (deck && n + 1 >= deck.length) return setDone(true)
    const following = deck ? deck[n + 1] : pick(q.id)
    setCard({ n: n + 1, q: following })
    setValues(empty(following))
    setBox(0)
    setWrong(0)
    setHint(false)
    setSolved(false)
  }

  function skip() {
    if (solved || done) return
    setStreak(0)
    next()
  }

  function showHint() {
    if (hint || solved) return
    setHint(true)
    record({ type: 'hint' })
    later()
  }

  function succeed() {
    setSolved(true)
    if (sound) ding()
    const clean = !hint && !wrong
    record({ type: 'right', clean, practice: !!deck })
    if (!hint) setStars(stars + 1)
    setStreak(clean ? streak + 1 : 0)
    timer.current = window.setTimeout(next, 350)
  }

  function type(digit: string) {
    if (solved || done || values[box].length >= 7) return
    const updated = values.map((v, i) => (i === box ? (v === '0' ? digit : v + digit) : v))
    setValues(updated)
    if (updated.every(Boolean) && q.check(updated.map(Number))) succeed()
    else if (box === 0 && !values[1] && firstBoxDone(q, updated[0])) setBox(1)
  }

  function erase() {
    if (solved || done) return
    if (values[box]) setValues(values.map((v, i) => (i === box ? v.slice(0, -1) : v)))
    else if (box > 0) setBox(box - 1)
  }

  function check() {
    if (solved || done || !values[box]) return
    const emptyBox = values.findIndex((v) => !v)
    if (emptyBox >= 0) return setBox(emptyBox)
    if (q.check(values.map(Number))) return succeed()
    record({ type: 'wrong', value: values.join(' × ') })
    later()
    setWrong(wrong + 1)
    setStreak(0)
    setValues(empty(q))
    setBox(0)
  }

  function toggleSound() {
    setSound(!sound)
    try { localStorage.setItem(SOUND_KEY, sound ? 'off' : 'on') } catch { /* storage blocked */ }
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (/^[0-9]$/.test(e.key)) type(e.key)
      else if (e.key === 'Backspace') erase()
      else if (e.key === 'ArrowDown') skip()
      else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) check()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function drag(y: number) {
    if (sheet.current) sheet.current.style.transform = y ? `translateY(${y}px)` : ''
  }
  function release(y?: number) {
    const moved = swipeFrom.current !== null && y !== undefined ? swipeFrom.current - y : 0
    swipeFrom.current = null
    drag(0)
    if (moved > 50) skip()
  }

  if (done) {
    return (
      <div className="pop m-auto flex w-full max-w-sm flex-col items-center gap-4 text-center">
        <h2 className="text-3xl font-black">{t('Well done!')} ⭐ {stars}</h2>
        <button autoFocus onClick={onStop} className="min-h-14 w-full rounded-full text-2xl font-black text-white" style={{ background: color }}>
          {t('Done')}
        </button>
      </div>
    )
  }

  const key = 'block-btn min-h-12 rounded-2xl bg-(--card) text-3xl font-black select-none [@media(min-width:360px)_and_(min-height:640px)]:min-h-14'
  const parts = q.text.split('?')
  // Width of the line in "letters", so the question and all boxes stay on one line
  const units = parts.join('').length * 0.65 + values.reduce((sum, v) => sum + Math.max(2.2, v.length * 0.65 + 0.8), 0) + parts.length * 0.4

  return (
    <>
      <div className="absolute flex h-14 items-center gap-3 font-black">
        <button {...press(toggleSound)} aria-pressed={sound} aria-label="Sound" className="size-12 rounded-full bg-(--card) text-xl shadow">
          {sound ? '🔊' : '🔇'}
        </button>
        <span key={`s${stars}`} className={stars && stars % 10 === 0 ? 'burst' : ''} aria-label={`${stars} stars`}>⭐ {stars}</span>
        <span aria-label={`${streak} in a row`}>🔥 {streak}</span>
      </div>

      {stars > 0 && stars % 10 === 0 && (
        <div key={stars} aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
          {Array.from({ length: 24 }, (_, i) => (
            <span key={i} className="confetti" style={{ left: `${(i * 41) % 100}%`, background: ['#4F46E5', '#0F766E', '#C2410C', '#FCD34D'][i % 4], animationDelay: `${(i % 6) * 0.05}s` }} />
          ))}
        </div>
      )}

      <div className="mx-auto grid min-h-0 w-full max-w-4xl flex-1 grid-rows-[1fr_auto] gap-3 pt-2 md:grid-cols-2 md:grid-rows-1 md:items-center landscape:grid-cols-2 landscape:grid-rows-1 landscape:items-center">
        <div
          className={`@container flex min-h-0 flex-col self-stretch overflow-x-hidden overflow-y-auto ${hint ? '' : 'touch-none'}`}
          onPointerDown={(e) => (swipeFrom.current = e.clientY)}
          onPointerMove={(e) => swipeFrom.current !== null && !hint && drag(Math.min(0, e.clientY - swipeFrom.current))}
          onPointerUp={(e) => release(e.clientY)}
          onPointerCancel={() => release()}
          onPointerLeave={() => release()}
        >
          <div ref={sheet} className="my-auto">
            <div key={n} className="card-in flex flex-col items-center gap-3 [@media(max-height:450px)]:gap-1">
              <div
                key={wrong}
                className={`flex items-center justify-center gap-[.25em] font-black whitespace-nowrap ${wrong ? 'shake' : ''}`}
                style={{ fontSize: `min(3rem, ${96 / units}cqi)` }}
              >
                {parts.map((part, i) => (
                  <span key={i} className="contents">
                    {part.trim() && <span>{part.trim()}</span>}
                    {i < parts.length - 1 && (
                      <button
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setBox(i)}
                        aria-label={`Answer box ${i + 1}: ${values[i] || 'empty'}`}
                        className="min-w-[2.2em] rounded-2xl border-4 px-[.2em]"
                        style={{ borderColor: solved ? '#16A34A' : box === i ? color : `${color}40` }}
                      >
                        {values[i] || '\u00a0'}
                      </button>
                    )}
                  </span>
                ))}
              </div>

              <p role="status" className="min-h-6 text-xl font-black">
                {solved ? t('🌟 Great!') : wrong && !values.some(Boolean) ? t('🙂 Try again') : ''}
              </p>
              <button {...press(showHint)} className={`block-btn min-h-12 shrink-0 rounded-full bg-amber-300 px-6 text-lg font-black text-slate-900 ${wrong >= 2 && !hint ? 'glow' : ''}`}>
                {t('💡 Hint')}
              </button>
              {hint && (
                <p className="max-w-xs text-center text-lg font-bold break-words">
                  {t('Answer')}: <b>{q.answer.join(' × ')}</b>
                  <br />
                  {q.hint}
                </p>
              )}
              <button onClick={skip} className="min-h-12 px-4 font-bold">{t('↑ Swipe up to skip')}</button>
            </div>
          </div>
        </div>

        <div className="mx-auto grid w-full max-w-sm grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button key={d} {...press(() => type(d))} className={key}>{d}</button>
          ))}
          <button {...press(erase)} aria-label="Delete" className={key}>⌫</button>
          <button {...press(() => type('0'))} className={key}>0</button>
          <button {...press(check)} aria-label="Check" className={`${key} text-white`} style={{ background: color }}>✓</button>
        </div>
      </div>
    </>
  )
}
