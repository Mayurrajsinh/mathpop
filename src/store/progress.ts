import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { nextQuestion, pairCheck, type Kind, type Options, type Question, type Random } from '../engine/questions'
import { safeStorage } from './settings'

const DAY = 86_400_000
/** Days to wait in memory box 1 to 5 (section 9). */
const GAPS = [0, 1, 3, 7, 21]

export type Item = {
  id: string; kind: Kind; text: string; answer: number[]; hint: string
  pairs?: Question['pairs']; level: Options['level']
  box: number; due: number; wrong: number; hints: number; streak: number
  lastWrong: string; lastDate: number; mistake: boolean
}
export type Items = Record<string, Item>
export type Result = { type: 'wrong'; value: string } | { type: 'hint' } | { type: 'right'; clean: boolean; practice: boolean }

export const mastered = (i: Item) => i.streak >= 3

export function apply(old: Item | undefined, q: Question, kind: Kind, level: Options['level'], r: Result, now: number): Item {
  const i: Item = {
    box: 1, due: 0, wrong: 0, hints: 0, streak: 0, lastWrong: '', lastDate: now, mistake: false, level,
    ...old, id: q.id, kind, text: q.text, answer: q.answer, hint: q.hint, pairs: q.pairs,
  }
  if (r.type === 'right') {
    if (!r.clean) return { ...i, box: 1, due: now }
    const box = Math.min(5, i.box + 1)
    return { ...i, box, due: now + GAPS[box - 1] * DAY, streak: i.mistake && r.practice ? i.streak + 1 : i.streak }
  }
  const failed = { ...i, box: 1, due: now, streak: 0, mistake: true, lastDate: now }
  return r.type === 'wrong' ? { ...failed, wrong: i.wrong + 1, lastWrong: r.value } : { ...failed, hints: i.hints + 1 }
}

export const toQuestion = (i: Item): Question => ({
  id: i.id, text: i.text, answer: i.answer, hint: i.hint, pairs: i.pairs,
  check: i.pairs ? pairCheck(i.answer[0] * i.answer[1], i.pairs) : (v) => v.length === 1 && v[0] === i.answer[0],
})

/** Does a stored question belong to what the child chose now? */
export function fits(i: Item, kind: Kind, o: Options) {
  if (i.kind !== kind) return false
  const [type, rest = ''] = i.id.split(':')
  if (kind === 'tables') {
    if (type === 'factors') {
      const target = Number(rest)
      return o.factors && o.tables.some((t) => target % t === 0 && target / t <= o.upTo)
    }
    const [a, b] = rest.split('x').map(Number)
    return (type === 'missing' ? o.missing : o.product) && o.tables.includes(a) && b <= o.upTo
  }
  if (kind === 'math') {
    const op = rest.includes('+') ? '+' : rest.includes('-') ? '−' : rest.includes('x') ? '×' : '÷'
    return i.level === o.level && o.ops.includes(op)
  }
  const n = type === 'sqrt' || type === 'cbrt' ? i.answer[0] : Number(rest)
  const power = type === 'sq' ? 'square' : type
  return o.powers.includes(power as Options['powers'][number]) && n >= o.from && n <= o.to
}

export type Session = { card: number; seen: Set<string>; retry: { id: string; at: number }[] }
export const newSession = (): Session => ({ card: 0, seen: new Set(), retry: [] })

/** Order: retry after 3-5 cards, due reviews, mistakes, then new. */
export function nextCard(kind: Kind, o: Options, items: Items, s: Session, previous: string | undefined, now: number, rnd: Random = Math.random): Question {
  s.card++
  const ok = Object.values(items).filter((i) => i.id !== previous && fits(i, kind, o))
  const waiting = new Set(s.retry.map((r) => r.id))
  const unseen = ok.filter((i) => !s.seen.has(i.id) && !waiting.has(i.id))
  const found =
    ok.find((i) => s.retry.some((r) => r.id === i.id && r.at <= s.card)) ??
    unseen.filter((i) => i.due > 0 && i.due <= now).sort((a, b) => a.due - b.due)[0] ??
    unseen.find((i) => i.mistake && !mastered(i))
  const q = found ? toQuestion(found) : nextQuestion(kind, previous, rnd, o)
  s.retry = s.retry.filter((r) => r.id !== q.id)
  s.seen.add(q.id)
  return q
}

const numbers = (v: unknown) => Array.isArray(v) && v.every(Number.isFinite)

export const valid = (i: Item) =>
  !!i && [i.id, i.text, i.hint, i.lastWrong].every((v) => typeof v === 'string') &&
  ['tables', 'math', 'squares'].includes(i.kind) && numbers(i.answer) && i.answer.length > 0 &&
  (i.pairs === undefined || (numbers(i.pairs.tables) && Number.isFinite(i.pairs.upTo))) &&
  [i.box, i.due, i.wrong, i.hints, i.streak, i.lastDate].every(Number.isFinite)

/** Table number and how often it went wrong or needed a hint, worst first. */
export function weakTables(items: Items): [number, number][] {
  const total = new Map<number, number>()
  for (const i of Object.values(items)) {
    if (i.kind !== 'tables' || !i.mistake) continue
    const table = i.pairs ? i.answer[0] : Number(i.id.split(/[:x]/)[1])
    total.set(table, (total.get(table) ?? 0) + i.wrong + i.hints)
  }
  return [...total].sort((a, b) => b[1] - a[1] || a[0] - b[0])
}

export type Cards = Record<string, { box: number; due: number }>

export const cleanCards = (v: unknown): Cards =>
  Object.fromEntries(Object.entries((v ?? {}) as Cards).filter(([, c]) => Number.isFinite(c?.box) && Number.isFinite(c?.due)))

type Store = {
  cards: Cards
  review: (id: string, knew: boolean) => void
  items: Items
  record: (q: Question, kind: Kind, level: Options['level'], r: Result) => void
  remove: (ids: string[]) => void
  restore: (old: Item[]) => void
}

export const useProgress = create<Store>()(
  persist(
    (set) => ({
      items: {},
      cards: {},
      review: (id, knew) => set((s) => {
        const box = knew ? Math.min(5, (s.cards[id]?.box ?? 1) + 1) : 1
        return { cards: { ...s.cards, [id]: { box, due: Date.now() + (knew ? GAPS[box - 1] * DAY : 0) } } }
      }),
      record: (q, kind, level, r) => set((s) => ({ items: { ...s.items, [q.id]: apply(s.items[q.id], q, kind, level, r, Date.now()) } })),
      remove: (ids) => set((s) => ({ items: Object.fromEntries(Object.entries(s.items).filter(([id]) => !ids.includes(id))) })),
      restore: (old) => set((s) => ({ items: { ...s.items, ...Object.fromEntries(old.map((i) => [i.id, i])) } })),
    }),
    {
      name: 'mathpop-progress',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      merge: (saved, current) => ({
        ...current,
        cards: cleanCards((saved as { cards?: Cards })?.cards),
        items: Object.fromEntries(Object.entries((saved as { items?: Items })?.items ?? {}).filter(([, i]) => valid(i))),
      }),
    },
  ),
)
