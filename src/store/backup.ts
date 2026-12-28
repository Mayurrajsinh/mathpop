import { cleanGroups, usePrefs } from './prefs'
import { cleanCards, useProgress, valid, type Items } from './progress'
import { clean, useSettings } from './settings'

export function makeBackup() {
  const settings = clean(useSettings.getState())
  return JSON.stringify({ app: 'mathpop', version: 1, settings, items: useProgress.getState().items, cards: useProgress.getState().cards, custom: usePrefs.getState().custom })
}

/** Returns the checked data, or null when the file is not a good MathPop backup. */
export function readBackup(text: string) {
  try {
    const data = JSON.parse(text)
    if (data?.app !== 'mathpop' || data.version !== 1 || !data.settings || !data.items || Array.isArray(data.items)) return null
    const list = Object.entries(data.items as Items)
    if (!list.every(([id, i]) => valid(i) && i.id === id)) return null
    return { settings: clean(data.settings), items: Object.fromEntries(list) as Items, cards: cleanCards(data.cards), custom: cleanGroups(data.custom) }
  } catch {
    return null
  }
}
