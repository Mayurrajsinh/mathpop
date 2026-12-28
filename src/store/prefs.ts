import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { safeStorage } from './settings'

/** card: [name, top, line under it, start such as "S ="] */
export type Group = { id: string; name: string; cards: string[][] }
type Prefs = { theme: '' | 'light' | 'dark'; lang: 'en' | 'hi' | 'gu'; custom: Group[] }

export const cleanGroups = (v: unknown): Group[] =>
  (Array.isArray(v) ? v : []).filter((g) => typeof g?.id === 'string' && typeof g.name === 'string' && Array.isArray(g.cards) &&
    g.cards.every((c: unknown) => Array.isArray(c) && c.length === 4 && c.every((x) => typeof x === 'string')))

export const usePrefs = create<Prefs>()(persist((): Prefs => ({ theme: '', lang: 'en', custom: [] }), {
  name: 'mathpop-prefs',
  storage: createJSONStorage(() => safeStorage),
  merge: (saved, now) => {
    const s = (saved ?? {}) as Partial<Prefs>
    return { theme: s.theme === 'light' || s.theme === 'dark' ? s.theme : '', lang: s.lang === 'hi' || s.lang === 'gu' ? s.lang : now.lang, custom: cleanGroups(s.custom) }
  },
}))
