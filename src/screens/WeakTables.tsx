import { useNavigate } from 'react-router'
import Sheet from '../components/Sheet'
import { useProgress, weakTables } from '../store/progress'

export default function WeakTables() {
  const navigate = useNavigate()
  const list = weakTables(useProgress((s) => s.items))
  return (
    <Sheet title="Weak tables">
      <p className="font-bold">Wrong tries and hints for each table, from My Mistakes. Tap one to practise it.</p>
      {!list.length && <p className="py-8 text-center text-2xl font-black">🌟 No weak tables yet.</p>}
      {list.map(([table, count]) => (
        <button
          key={table}
          onClick={() => navigate('/', { replace: true, state: { layer: 'tables', table } })}
          className="block-btn flex min-h-16 items-center gap-3 rounded-2xl bg-(--card) px-4 text-left font-black"
        >
          <span className="w-16 shrink-0 text-2xl">{table} ×</span>
          <span className="h-3 flex-1 overflow-hidden rounded-full bg-current/10">
            <span className="block h-full rounded-full bg-rose-600" style={{ width: `${(count / list[0][1]) * 100}%` }} />
          </span>
          <span className="shrink-0">{count} ▶</span>
        </button>
      ))}
    </Sheet>
  )
}
