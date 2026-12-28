import { t } from '../i18n'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import Icon from '../components/Icon'
import type { Kind } from '../engine/questions'
import { SECTIONS } from '../sections'
import { mastered, toQuestion, useProgress, type Item } from '../store/progress'
import Layer from './Layer'

const show = (i: Item) => {
  let n = 0
  return i.text.replace(/\?/g, () => String(i.answer[n++]))
}

export default function Mistakes() {
  const { items, remove, restore } = useProgress()
  const [removed, setRemoved] = useState<Item[]>([])
  const navigate = useNavigate()
  const practice: Kind | undefined = useLocation().state?.practice

  useEffect(() => {
    const t = setTimeout(() => setRemoved([]), 5000)
    return () => clearTimeout(t)
  }, [removed])

  const drop = (list: Item[]) => {
    setRemoved(list)
    remove(list.map((i) => i.id))
  }

  const row = (i: Item) => (
    <li key={i.id} className="flex items-center gap-2 border-t border-current/10 py-2">
      <div className="min-w-0 flex-1">
        <p className="text-xl font-black break-words">{mastered(i) && '⭐ '}{show(i)}</p>
        <p className="text-sm font-bold">
          Wrong ×{i.wrong} · Hint ×{i.hints}
          {i.lastWrong && ` · You said ${i.lastWrong}`} · {new Date(i.lastDate).toLocaleDateString()}
        </p>
      </div>
      <button onClick={() => drop([i])} aria-label={`Delete ${show(i)}`} className="size-12 shrink-0 rounded-full text-xl">🗑️</button>
    </li>
  )

  const groups = SECTIONS.flatMap((s) => {
    if (s.id === 'mistakes') return []
    const all = Object.values(items)
      .filter((i) => i.kind === s.id && i.mistake)
      .sort((a, b) => b.wrong + b.hints - (a.wrong + a.hints))
    return [{ ...s, id: s.id, all, open: all.filter((i) => !mastered(i)), done: all.filter(mastered) }]
  })
  const active = groups.find((g) => g.id === practice)

  return (
    <>
      <main inert={!!active} className="safe mx-auto flex min-h-dvh max-w-xl flex-col gap-4">
        <Link to="/" className="flex min-h-14 items-center self-start rounded-full bg-(--card) px-5 font-black shadow">{t('← Back')}</Link>
        <h1 className="text-3xl font-black">{t('My Mistakes')}</h1>
        {groups.map((g) => (
          <section key={g.id} className="rounded-3xl bg-(--card) p-4 shadow">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-xl font-black" style={{ color: g.color }}>
                <Icon name={g.id} className="size-10" />
                <span className="text-(--text)">{t(g.title)}</span>
              </h2>
              {g.all.length > 0 && (
                <button
                  onClick={() => confirm(`Clear all ${g.title} mistakes?`) && drop(g.all)}
                  aria-label={`Clear all ${g.title} mistakes`}
                  className="min-h-12 shrink-0 rounded-full border-2 border-current/20 px-3 text-sm font-black"
                >
                  🗑️ Clear all
                </button>
              )}
            </div>
            {!g.open.length && <p className="my-2 font-bold">🌟 No mistakes here.</p>}
            <ul>{g.open.map(row)}</ul>
            <button
              disabled={!g.open.length}
              onClick={() => navigate('/mistakes', { state: { practice: g.id } })}
              className="mt-2 min-h-14 w-full rounded-full text-xl font-black text-white disabled:opacity-50"
              style={{ background: g.color }}
            >
              {t('▶ Practice')}
            </button>
            {g.done.length > 0 && (
              <details className="mt-2">
                <summary className="min-h-12 content-center font-black">Mastered ⭐ {g.done.length}</summary>
                <ul>{g.done.map(row)}</ul>
              </details>
            )}
          </section>
        ))}
        {removed.length > 0 && (
          <button
            onClick={() => { restore(removed); setRemoved([]) }}
            className="pop sticky bottom-4 min-h-14 rounded-full bg-amber-300 text-lg font-black text-slate-900 shadow-xl"
          >
            ↩ Undo delete
          </button>
        )}
      </main>
      {active && <Layer key={active.id} kind={active.id} deck={active.open.map(toQuestion)} />}
    </>
  )
}
