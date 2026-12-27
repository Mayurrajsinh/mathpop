const PATHS = {
  formulas: 'M22 20h56v60H22zM36 36h28M36 50h28M36 64h16',
  weak: 'M18 18v64h64M32 66V52M50 66V36M68 66V46',
  tables: 'M30 30l40 40M70 30L30 70',
  math: 'M20 32h24M32 20v24M58 32h22M22 62l20 20M42 62L22 82M58 72h22M69 61v.1M69 83v.1',
  squares: 'M14 56l12 24 18-58h26M74 22q14-10 14 3q0 6-15 17h16',
  mistakes: 'M76 34a31 31 0 1 0 5 20M78 16v20H58M36 52l11 11 19-22',
}

/** Line icon that draws itself, inside a slowly turning ring. */
export default function Icon({ name, className = 'size-24' }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg viewBox="-20 -20 140 140" aria-hidden className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="50" cy="50" r="66" strokeWidth="2" opacity=".3" />
      <circle className="orbit" cx="50" cy="50" r="66" strokeWidth="5" pathLength="100" strokeDasharray="18 82" />
      <path className="draw" d={PATHS[name]} strokeWidth="9" pathLength="100" />
    </svg>
  )
}
