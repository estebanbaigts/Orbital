import { FINISHES, FINISH_ORDER } from '../three/headphones/finishes'
import { useStore } from '../state/store'

export function FinishPicker({ compact = false }: { compact?: boolean }) {
  const finish = useStore((s) => s.finish)
  const setFinish = useStore((s) => s.setFinish)
  return (
    <div className={`finishes ${compact ? 'finishes--compact' : ''}`} role="radiogroup" aria-label="Finish">
      {FINISH_ORDER.map((id) => {
        const f = FINISHES[id]
        const active = id === finish
        return (
          <button key={id} role="radio" aria-checked={active} className={`finish ${active ? 'is-active' : ''}`} onClick={() => setFinish(id)}>
            <span className="finish__swatch" style={{ background: f.swatch }}>
              <span className="finish__ring" style={{ borderColor: f.accent }} />
            </span>
            <span className="finish__name">{f.short}</span>
          </button>
        )
      })}
    </div>
  )
}
