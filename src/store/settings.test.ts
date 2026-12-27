import { describe, expect, it } from 'vitest'
import { clean, DEFAULTS } from './settings'

describe('saved settings', () => {
  it('falls back to defaults for damaged data', () => {
    for (const bad of [null, 'x', 5, { myTables: 'no', upTo: 99 }]) expect(clean(bad)).toEqual(DEFAULTS)
  })
  it('removes bad and repeated tables', () => {
    expect(clean({ myTables: [12, 2, 2, 0, 40, 41, 2.5, '3'] }).myTables).toEqual([2, 12, 40])
  })
  it('keeps at least one question style on', () => {
    expect(clean({ product: false, factors: false }).product).toBe(true)
    expect(clean({ product: false, factors: true })).toMatchObject({ product: false, factors: true })
  })
})
