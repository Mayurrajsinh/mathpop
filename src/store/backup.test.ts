import { describe, expect, it } from 'vitest'
import { tableProduct } from '../engine/questions'
import { makeBackup, readBackup } from './backup'
import { useProgress } from './progress'

describe('backup', () => {
  it('saves and reads the same progress', () => {
    useProgress.getState().record(tableProduct([3], 10, () => 0.5), 'tables', 'easy', { type: 'hint' })
    expect(readBackup(makeBackup())?.items).toEqual(useProgress.getState().items)
  })
  it('refuses wrong or damaged files', () => {
    for (const bad of ['', 'hello', 'null', '{}', '{"app":"other","version":1}', '{"app":"mathpop","version":1,"settings":{},"items":{"a":{"id":"a"}}}'])
      expect(readBackup(bad)).toBeNull()
  })
})
