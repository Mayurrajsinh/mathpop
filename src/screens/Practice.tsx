import { t } from '../i18n'
import { usePrefs } from '../store/prefs'
import { useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import Icon from '../components/Icon'
import { APP_NAME, EXTRAS, SECTIONS } from '../sections'
import { mastered, useProgress } from '../store/progress'
import Formulas from './Formulas'
import Layer from './Layer'
import Settings from './Settings'
import WeakTables from './WeakTables'

const NOTES = { tables: 'Up to 40', math: '+ − × ÷', squares: 'x² x³ √ ∛', mistakes: '' }

export default function Practice() {
  const navigate = useNavigate()
  const state = useLocation().state
  const layer: string | undefined = state?.layer
  const items = Object.values(useProgress((s) => s.items))
  const reviews = items.filter((i) => i.due > 0 && i.due <= Date.now()).length
  const mistakes = items.filter((i) => i.mistake && !mastered(i)).length

  const theme = usePrefs((s) => s.theme)
  const dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  const hold = useRef<number>(undefined)
  const open = (id: string) => navigate('/', { state: { layer: id } })
  const stopHold = () => clearTimeout(hold.current)

  return (
    <>
      <main inert={!!layer} className="safe mx-auto flex min-h-dvh max-w-5xl flex-col gap-3">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-3xl font-black">{APP_NAME}</h1>
            <p className="font-bold opacity-70">{t('What shall we practise?')}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <select aria-label="Language" value={usePrefs.getState().lang} onChange={(e) => usePrefs.setState({ lang: e.target.value as 'en' })} className="h-12 rounded-full bg-(--card) px-2 font-black shadow">
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="gu">ગુજરાતી</option>
            </select>
            <button aria-label="Light or dark" onClick={() => usePrefs.setState({ theme: dark ? 'light' : 'dark' })} className="size-12 rounded-full bg-(--card) text-xl shadow">
              {dark ? '☀️' : '🌙'}
            </button>
          </div>
          <button
            aria-label="Settings for parents (press and hold)"
            onPointerDown={() => (hold.current = window.setTimeout(() => open('settings'), 1000))}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            onContextMenu={(e) => e.preventDefault()}
            onClick={(e) => e.detail === 0 && open('settings')}
            className="size-12 shrink-0 touch-none rounded-full bg-(--card) text-xl shadow [-webkit-touch-callout:none]"
          >
            ⚙️
          </button>
        </header>

        {reviews > 0 && (
          <p className="pop rounded-2xl bg-amber-300 px-4 py-2 text-center font-black text-slate-900">
            ⭐ {reviews} {t('to review today')}
          </p>
        )}

        <div className="grid flex-1 auto-rows-fr grid-cols-2 gap-3 md:max-h-128 lg:grid-cols-4">
          {SECTIONS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => (s.id === 'mistakes' ? navigate('/mistakes') : open(s.id))}
              className="tile block-btn panel flex min-h-36 min-w-0 flex-col items-center justify-center gap-1 rounded-3xl p-2 text-white"
              style={{ backgroundColor: s.color, animationDelay: `${i * 60}ms` }}
            >
              <Icon name={s.id} className="size-[clamp(3.5rem,20vmin,8rem)]" />
              <span className="text-[clamp(1rem,5vmin,1.6rem)] leading-tight font-black">{t(s.title)}</span>
              <span className="text-sm font-bold">{s.id === 'mistakes' ? `${mistakes} ${t('to practise')}` : NOTES[s.id]}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 min-[340px]:grid-cols-2">
          {EXTRAS.map((s) => (
            <button
              key={s.id}
              onClick={() => open(s.id)}
              className="block-btn flex min-h-20 items-center gap-2 rounded-3xl bg-(--card) p-3 text-left leading-tight font-black"
            >
              <span className="shrink-0 rounded-2xl p-1 text-white" style={{ background: s.color }}>
                <Icon name={s.id} className="size-10" />
              </span>
              {t(s.title)}
            </button>
          ))}
        </div>
      </main>

      {layer === 'settings' && <Settings />}
      {layer === 'formulas' && <Formulas />}
      {layer === 'weak' && <WeakTables />}
      {(layer === 'tables' || layer === 'math' || layer === 'squares') && <Layer key={layer} kind={layer} table={state.table} />}
    </>
  )
}
