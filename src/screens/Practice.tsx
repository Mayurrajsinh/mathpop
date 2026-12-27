import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import Icon from '../components/Icon'
import { APP_NAME, SECTIONS } from '../sections'
import { mastered, useProgress } from '../store/progress'
import Layer from './Layer'
import Settings from './Settings'

export default function Practice() {
  const [active, setActive] = useState(0)
  const feed = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const layer: string | undefined = useLocation().state?.layer

  const items = Object.values(useProgress((s) => s.items))
  const [now] = useState(Date.now)
  const reviews = items.filter((i) => i.due > 0 && i.due <= Math.max(now, Date.now())).length
  const mistakes = items.filter((i) => i.mistake && !mastered(i)).length

  const hold = useRef<number>(undefined)
  const openSettings = () => navigate('/', { state: { layer: 'settings' } })
  const stopHold = () => clearTimeout(hold.current)

  const goTo = (i: number) => feed.current?.children[i]?.scrollIntoView({ behavior: 'smooth' })

  const start = (id: string) =>
    id === 'mistakes' ? navigate('/mistakes') : navigate('/', { state: { layer: id } })

  return (
    <>
      <main
        ref={feed}
        inert={!!layer}
        aria-label={APP_NAME}
        className="h-dvh snap-y snap-mandatory overflow-y-auto"
        onScroll={(e) => setActive(Math.round(e.currentTarget.scrollTop / e.currentTarget.clientHeight))}
      >
        {SECTIONS.map((s, i) => (
          <section key={s.id} className="safe flex h-dvh snap-start snap-always">
            <div
              className="panel relative mx-auto mr-8 flex w-full max-w-xl flex-col items-center justify-center gap-[2.5vmin] overflow-hidden rounded-[2rem] p-4 text-center text-white shadow-xl sm:mx-auto"
              style={{ backgroundColor: s.color }}
            >
              <Icon name={s.id} className="size-[clamp(5rem,26vmin,12rem)] shrink-0" />
              <h2 className="relative text-[clamp(1.6rem,8vmin,3rem)] leading-tight font-black">{s.title}</h2>
              {s.id === 'mistakes' && <p className="text-xl font-black">{mistakes} to practise</p>}
              <button
                onClick={() => start(s.id)}
                className="block-btn relative min-h-14 w-full max-w-64 shrink-0 rounded-full bg-white text-2xl font-black"
                style={{ color: s.color }}
              >
                ▶ Start
              </button>
              {i < SECTIONS.length - 1 && (
                <button onClick={() => goTo(i + 1)} className="relative min-h-12 px-4 font-bold">
                  ↑ Swipe up
                </button>
              )}
            </div>
          </section>
        ))}
      </main>

      {reviews > 0 && !layer && (
        <p className="pointer-events-none fixed inset-x-0 bottom-[max(.25rem,env(safe-area-inset-bottom))] mx-auto w-fit rounded-full text-sm bg-white px-4 py-1 font-black text-slate-900 shadow">
          ⭐ {reviews} {reviews === 1 ? 'question' : 'questions'} to review today
        </p>
      )}

      <button
        inert={!!layer}
        aria-label="Settings for parents (press and hold)"
        onPointerDown={() => (hold.current = window.setTimeout(openSettings, 1000))}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onContextMenu={(e) => e.preventDefault()}
        onClick={(e) => e.detail === 0 && openSettings()}
        className="fixed top-[max(1.25rem,env(safe-area-inset-top))] left-[max(1.25rem,env(safe-area-inset-left))] size-12 touch-none rounded-full bg-white text-xl shadow [-webkit-touch-callout:none]"
      >
        ⚙️
      </button>
      {layer === 'settings' && <Settings />}

      <nav inert={!!layer} aria-label="Sections" className="fixed top-1/2 right-0 flex -translate-y-1/2 flex-col">
        {SECTIONS.map((s, i) => (
          <button
            key={s.id}
            onClick={() => goTo(i)}
            aria-label={s.title}
            aria-current={active === i}
            className="grid size-12 place-items-center"
          >
            <span
              className={`block w-3 rounded-full ring-2 ring-white ${active === i ? 'h-7' : 'h-3'}`}
              style={{ background: s.color }}
            />
          </button>
        ))}
      </nav>

      {(layer === 'tables' || layer === 'math' || layer === 'squares') && <Layer key={layer} kind={layer} />}
    </>
  )
}
