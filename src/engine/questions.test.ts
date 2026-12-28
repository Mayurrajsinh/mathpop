import { describe, expect, it } from 'vitest'
import { firstBoxDone, arithmetic, DEFAULT_OPTIONS, nextQuestion, power, tableFactors, type Question } from './questions'

/** Works out the question text independently of the engine. */
function solve(q: Question) {
  const t = q.text.replace(' = ?', '')
  if (t.startsWith('√')) return Math.sqrt(Number(t.slice(1)))
  if (t.startsWith('∛')) return Math.cbrt(Number(t.slice(1)))
  if (t.endsWith('²')) return Number(t.slice(0, -1)) ** 2
  if (t.endsWith('³')) return Number(t.slice(0, -1)) ** 3
  const [a, op, b] = t.split(' ')
  const [x, y] = [Number(a), Number(b)]
  return op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : x / y
}

describe('question engine', () => {
  it.each(['tables', 'math', 'squares'] as const)('%s answers are correct whole numbers', (kind) => {
    let previous: string | undefined
    for (let i = 0; i < 5000; i++) {
      const q = nextQuestion(kind, previous)
      expect(q.id).not.toBe(previous)
      previous = q.id
      expect(q.check(q.answer)).toBe(true)
      for (const n of q.answer) expect(Number.isInteger(n) && n >= 0).toBe(true)
      expect(q.text.split('?').length - 1).toBe(q.answer.length)
      if (q.answer.length === 1) expect(q.answer[0]).toBe(solve(q))
      else expect(q.answer[0] * q.answer[1]).toBe(Number(q.text.split(' ')[0]))
    }
  })

  it('accepts either order for two numbers, and rejects pairs outside the tables', () => {
    const q = tableFactors([2], 10, () => 0.99) // 20 = ? × ?
    expect(q.text).toBe('20 = ? × ?')
    expect(q.check([2, 10])).toBe(true)
    expect(q.check([10, 2])).toBe(true)
    expect(q.check([4, 5])).toBe(false)
    expect(q.check([1, 20])).toBe(false)
  })

  it('covers the ends of each range', () => {
    expect(arithmetic('−', () => 0).answer).toEqual([0])
    expect(power('sqrt', [1, 14], () => 0.999).text).toBe('√196 = ?')
    expect(DEFAULT_OPTIONS.tables.length).toBeGreaterThan(0)
  })

  it('asks only the chosen tables, in the chosen styles', () => {
    const tables = [3, 9, 11, 22]
    for (const factors of [false, true]) {
      for (let i = 0; i < 2000; i++) {
        const q = nextQuestion('tables', undefined, Math.random, { ...DEFAULT_OPTIONS, tables, upTo: 12, product: !factors, factors })
        expect(tables).toContain(factors ? q.answer[0] : Number(q.id.split(/[:x]/)[1]))
        expect(q.answer.length).toBe(factors ? 2 : 1)
      }
    }
  })

  it.each(['easy', 'medium', 'hard'] as const)('%s level stays correct and in range', (level) => {
    const max = { easy: 20, medium: 200, hard: 999 }[level]
    for (const op of ['+', '−', '×', '÷'] as const) {
      for (let i = 0; i < 2000; i++) {
        const q = arithmetic(op, Math.random, level)
        expect(q.answer[0]).toBe(solve(q))
        expect(Number.isInteger(q.answer[0]) && q.answer[0] >= 0).toBe(true)
        if (op === '+' || op === '−') expect(Number(q.text.split(' ')[0])).toBeLessThanOrEqual(max)
      }
    }
  })

  it('uses only the chosen powers and the chosen range', () => {
    for (let i = 0; i < 2000; i++) {
      const q = nextQuestion('squares', undefined, Math.random, { ...DEFAULT_OPTIONS, powers: ['sqrt'], from: 1, to: 38 })
      expect(q.text.startsWith('√')).toBe(true)
      expect(q.answer[0]).toBeGreaterThanOrEqual(1)
      expect(q.answer[0]).toBeLessThanOrEqual(38)
    }
  })
})

it('moves to the second box only when the first number is complete', () => {
  const q = { ...tableFactors([11], 2, () => 0.9) } // 22 = ? × ?
  expect([firstBoxDone(q, '1'), firstBoxDone(q, '11'), firstBoxDone(q, '2')]).toEqual([false, true, true])
})
