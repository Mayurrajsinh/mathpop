import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { OPS, POWERS, type Level, type Op, type Power } from '../engine/questions'

export const MAX_TABLE = 40

export type Settings = {
  /** Saved "My Tables". Empty means first visit. */
  myTables: number[]
  /** Last "Today's Tables" choice. */
  lastToday: number[]
  product: boolean
  factors: boolean
  missing: boolean
  upTo: 10 | 12
  ops: Op[]
  level: Level
  powers: Power[]
  /** Range of the base number for squares and roots. */
  from: number
  to: number
}

export const DEFAULTS: Settings = {
  myTables: [], lastToday: [], product: true, factors: false, missing: false, upTo: 10,
  ops: [...OPS], level: 'easy', powers: [...POWERS], from: 1, to: 10,
}

const tableList = (value: unknown): number[] =>
  Array.isArray(value)
    ? [...new Set(value.filter((n): n is number => Number.isInteger(n) && n >= 1 && n <= MAX_TABLE))].sort((a, b) => a - b)
    : []

const chosen = <T,>(value: unknown, all: readonly T[]): T[] => {
  const list = Array.isArray(value) ? all.filter((item) => value.includes(item)) : []
  return list.length ? list : [...all]
}

export const limit = (value: unknown, fallback: number) =>
  Number.isInteger(value) ? Math.min(100, Math.max(1, value as number)) : fallback

/** Saved data may be old or damaged, so every field is checked. */
export function clean(saved: unknown): Settings {
  const s = (saved && typeof saved === 'object' ? saved : {}) as Partial<Settings>
  const factors = s.factors === true
  const from = limit(s.from, 1)
  return {
    myTables: tableList(s.myTables),
    lastToday: tableList(s.lastToday),
    product: s.product !== false || (!factors && s.missing !== true),
    factors,
    missing: s.missing === true,
    upTo: s.upTo === 12 ? 12 : 10,
    ops: chosen(s.ops, OPS),
    level: s.level === 'medium' || s.level === 'hard' ? s.level : 'easy',
    powers: chosen(s.powers, POWERS),
    from,
    to: Math.max(from, limit(s.to, 10)),
  }
}

// The app must still work when the browser blocks or fills up storage
export const safeStorage: StateStorage = {
  getItem: (key) => { try { return localStorage.getItem(key) } catch { return null } },
  setItem: (key, value) => { try { localStorage.setItem(key, value) } catch { /* not saved */ } },
  removeItem: (key) => { try { localStorage.removeItem(key) } catch { /* not saved */ } },
}

export const useSettings = create<Settings & { save: (change: Partial<Settings>) => void }>()(
  persist(
    (set) => ({ ...DEFAULTS, save: (change) => set(change) }),
    {
      name: 'mathpop-settings',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      merge: (saved, current) => ({ ...current, ...clean(saved) }),
    },
  ),
)
