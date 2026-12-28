export type Kind = 'tables' | 'math' | 'squares'

export type Question = {
  id: string
  /** Text around the answer boxes; each "?" is one box. */
  text: string
  /** One correct value for each box. */
  answer: number[]
  hint: string
  check: (values: number[]) => boolean
  /** Set for "two numbers" questions. */
  pairs?: { tables: number[]; upTo: number }
}

export type Random = () => number

export type TableOptions = { tables: number[]; upTo: number; product: boolean; factors: boolean; missing: boolean }

export const OPS = ['+', '−', '×', '÷'] as const
export type Op = (typeof OPS)[number]
export type Level = 'easy' | 'medium' | 'hard'
export const POWERS = ['square', 'cube', 'sqrt', 'cbrt'] as const
export type Power = (typeof POWERS)[number]

export type Options = TableOptions & { ops: Op[]; level: Level; powers: Power[]; from: number; to: number }

export const DEFAULT_OPTIONS: Options = {
  tables: [2, 3, 4, 5, 10], upTo: 10, product: true, factors: false, missing: false,
  ops: [...OPS], level: 'easy', powers: [...POWERS], from: 1, to: 10,
}

const int = (min: number, max: number, rnd: Random) => min + Math.floor(rnd() * (max - min + 1))
const pick = <T>(list: readonly T[], rnd: Random) => list[int(0, list.length - 1, rnd)]

function single(id: string, text: string, value: number, hint: string): Question {
  return { id, text, answer: [value], hint, check: (v) => v.length === 1 && v[0] === value }
}

const repeatAdd = (a: number, b: number) =>
  b >= 2 && b <= 12 ? `${Array(b).fill(a).join(' + ')} = ${a * b}` : `${a} × ${b} = ${a * b}`

export function tableProduct(tables: number[], upTo: number, rnd: Random): Question {
  const a = pick(tables, rnd)
  const b = int(1, upTo, rnd)
  return single(`table:${a}x${b}`, `${a} × ${b} = ?`, a * b, repeatAdd(a, b))
}

export function tableMissing(tables: number[], upTo: number, rnd: Random): Question {
  const a = pick(tables, rnd)
  const b = int(1, upTo, rnd)
  return single(`missing:${a}x${b}`, `${a} × ? = ${a * b}`, b, `${a * b} ÷ ${a} = ${b}`)
}

export function pairCheck(target: number, { tables, upTo }: { tables: number[]; upTo: number }) {
  const fits = (t: number, n: number) => tables.includes(t) && n >= 1 && n <= upTo
  return (v: number[]) => v.length === 2 && v[0] * v[1] === target && (fits(v[0], v[1]) || fits(v[1], v[0]))
}

export function tableFactors(tables: number[], upTo: number, rnd: Random): Question {
  const a = pick(tables, rnd)
  const b = int(1, upTo, rnd)
  const target = a * b
  return {
    id: `factors:${target}`,
    text: `${target} = ? × ?`,
    answer: [a, b],
    hint: `${a} × ${b} = ${target}`,
    pairs: { tables, upTo },
    check: pairCheck(target, { tables, upTo }),
  }
}

/** Number ranges from section 7 of MATH_APP_PROMPT.md */
const LEVELS = {
  easy: { plus: [1, 20], times: [[1, 5], [1, 10]], divisor: 5, quotient: 10 },
  medium: { plus: [10, 200], times: [[10, 99], [2, 9]], divisor: 10, quotient: 50 },
  hard: { plus: [50, 999], times: [[11, 99], [11, 99]], divisor: 12, quotient: 300 },
} as const

/** Splits the second number into easy parts: 87 = 80 + 7 */
function inParts(a: number, sign: '+' | '−', b: number) {
  const ones = b % 10, tens = b - ones
  if (!tens || !ones) return `Start at ${a} and ${sign === '+' ? 'add' : 'take away'} ${b}.`
  const middle = sign === '+' ? a + tens : a - tens
  return `${a} ${sign} ${tens} = ${middle}, then ${middle} ${sign} ${ones}`
}

function timesHint(a: number, b: number) {
  if (b <= 12 && a <= 12) return repeatAdd(a, b)
  const ones = b % 10, tens = b - ones
  if (!tens) return `${a} × ${b} = ${a} + ${a} + … (${b} times)`
  return ones ? `${a} × ${tens} = ${a * tens} and ${a} × ${ones} = ${a * ones}. Add them.` : `${a} × ${b / 10} = ${(a * b) / 10}, then × 10`
}

export function arithmetic(op: Op, rnd: Random, level: Level = 'easy'): Question {
  const set = LEVELS[level]
  const [min, max] = set.plus
  if (op === '+') {
    const a = int(min, max, rnd), b = int(min, max, rnd)
    return single(`math:${a}+${b}`, `${a} + ${b} = ?`, a + b, inParts(a, '+', b))
  }
  if (op === '−') {
    const a = int(min, max, rnd), b = int(min, a, rnd)
    return single(`math:${a}-${b}`, `${a} − ${b} = ?`, a - b, inParts(a, '−', b))
  }
  if (op === '×') {
    const [first, second] = set.times
    const a = int(first[0], first[1], rnd), b = int(second[0], second[1], rnd)
    return single(`math:${a}x${b}`, `${a} × ${b} = ?`, a * b, timesHint(a, b))
  }
  const d = int(2, set.divisor, rnd), q = int(1, set.quotient, rnd)
  return single(`math:${d * q}/${d}`, `${d * q} ÷ ${d} = ?`, q, `${d} × ${q} = ${d * q}`)
}

export function power(type: Power, [from, to]: readonly [number, number], rnd: Random): Question {
  const n = int(from, to, rnd)
  const sq = n * n, cu = n * n * n
  switch (type) {
    case 'square': return single(`sq:${n}`, `${n}² = ?`, sq, `${n} × ${n} = ${sq}`)
    case 'cube': return single(`cube:${n}`, `${n}³ = ?`, cu, `${n} × ${n} × ${n} = ${cu}`)
    case 'sqrt': return single(`sqrt:${n}`, `√${sq} = ?`, n, `${n} × ${n} = ${sq}`)
    case 'cbrt': return single(`cbrt:${n}`, `∛${cu} = ?`, n, `${n} × ${n} × ${n} = ${cu}`)
  }
}

function make(kind: Kind, rnd: Random, options: Options): Question {
  if (kind === 'tables') {
    const { tables, upTo, product, factors, missing } = options
    const styles = [product && tableProduct, missing && tableMissing, factors && tableFactors].filter((s) => !!s)
    const style = styles.length > 1 ? pick(styles, rnd) : (styles[0] ?? tableProduct)
    return style(tables, upTo, rnd)
  }
  if (kind === 'math') return arithmetic(pick(options.ops, rnd), rnd, options.level)
  return power(pick(options.powers, rnd), [options.from, options.to], rnd)
}

/** Next question, never the same as the one just shown. */
export function nextQuestion(kind: Kind, previousId?: string, rnd: Random = Math.random, options = DEFAULT_OPTIONS): Question {
  let q = make(kind, rnd, options)
  for (let i = 0; i < 20 && q.id === previousId; i++) q = make(kind, rnd, options)
  return q
}

/** Two numbers: true when the first box is complete, so typing can move to the second. */
export function firstBoxDone(q: Question, typed: string) {
  if (!q.pairs) return false
  const target = q.answer[0] * q.answer[1]
  const good = Array.from({ length: target }, (_, i) => i + 1).filter((f) => q.check([f, target / f])).map(String)
  if (good.some((f) => f !== typed && f.startsWith(typed))) return false
  return good.includes(typed) || typed.length >= Math.max(...good.map((f) => f.length))
}
