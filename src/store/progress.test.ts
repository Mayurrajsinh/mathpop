import { describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS as o, tableFactors, tableMissing, tableProduct } from '../engine/questions'
import { apply, mastered, newSession, nextCard, toQuestion, weakTables } from './progress'

const q = tableProduct([3], 10, () => 0.5)
const run = (old: Parameters<typeof apply>[0], r: Parameters<typeof apply>[4]) => apply(old, q, 'tables', 'easy', r, 1000)

describe('memory and mistakes', () => {
  it('counts wrong tries and hints in one row', () => {
    const i = run(run(run(undefined, { type: 'wrong', value: '1' }), { type: 'wrong', value: '2' }), { type: 'hint' })
    expect([i.wrong, i.hints, i.lastWrong, i.box, i.mistake]).toEqual([2, 1, '2', 1, true])
  })
  it('masters after 3 clean practices and returns when wrong', () => {
    let i = run(undefined, { type: 'wrong', value: '1' })
    for (let n = 0; n < 3; n++) i = run(i, { type: 'right', clean: true, practice: true })
    expect([mastered(i), i.box, i.due - 1000]).toEqual([true, 4, 7 * 86_400_000])
    expect(mastered(run(i, { type: 'wrong', value: '9' }))).toBe(false)
  })
  it('shows a due review first, but never twice in a row', () => {
    const i = run(undefined, { type: 'wrong', value: '1' })
    const options = { ...o, tables: [3] }
    expect(nextCard('tables', options, { [i.id]: i }, newSession(), undefined, 2000).id).toBe(i.id)
    expect(nextCard('tables', options, { [i.id]: i }, newSession(), i.id, 2000).id).not.toBe(i.id)
  })
  it('rebuilds two-number checks', () => {
    const f = tableFactors([2, 10], 10, () => 0.99)
    const back = toQuestion(apply(undefined, f, 'tables', 'easy', { type: 'hint' }, 1))
    expect(back.check(f.answer)).toBe(true)
    expect(back.check([...f.answer].reverse())).toBe(true)
  })
})

describe('missing number and weak tables', () => {
  it('asks for the missing number', () => {
    const m = tableMissing([7], 10, () => 0.75)
    expect([m.text, m.answer, m.check([8])]).toEqual(['7 × ? = 56', [8], true])
  })
  it('adds up mistakes for each table', () => {
    const m = tableMissing([7], 10, () => 0.75)
    const item = apply(apply(undefined, m, 'tables', 'easy', { type: 'wrong', value: '1' }, 1), m, 'tables', 'easy', { type: 'hint' }, 2)
    expect(weakTables({ [item.id]: item })).toEqual([[7, 2]])
  })
})
