import { useStore } from '@data/store'
import { calc, fmt$ } from '@data/calculations'

const NAV_LABELS = {
  home: 'Command Center',
  entities: 'Entity Manager',
  flows: 'Flow Map',
  scenarios: 'Scenario Engine',
  ledger: 'Ledger',
  education: 'Education Hub',
  documents: 'Document Vault',
  algorithms: 'Algorithm Lab'
}

export default function Navbar({ active, onNavigate, onHelpToggle }) {
  const { state } = useStore()
  const entityCount = state.entities.length
  const flowCount = state.flows.length
  const txnCount = state.transactions.length

  return (
    <div className="flex items-center justify-between h-10 px-4 bg-deep border-b border-border/50 shrink-0">
      <div className="flex items-center gap-2">
        <button
          onClick={() => onNavigate('home')}
          className="text-marble-dim hover:text-gold transition-colors text-xs font-mono"
        >
          ◈
        </button>
        <span className="text-border mx-1">/</span>
        <span className="font-display text-[10px] tracking-[0.2em] text-gold uppercase">
          {NAV_LABELS[active] || active}
        </span>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4">
          <span className="font-mono text-[10px] text-marble-dim">
            {entityCount} entities
          </span>
          <span className="font-mono text-[10px] text-marble-dim">
            {flowCount} flows
          </span>
          <span className="font-mono text-[10px] text-marble-dim">
            {txnCount} txns
          </span>
          <span className="font-mono text-[10px] text-gold">
            {fmt$(calc.systemNetWorth(state.entities))}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onHelpToggle}
            className="btn-icon text-[11px]"
            title="Help (press ?)"
          >
            ?
          </button>
        </div>
      </div>
    </div>
  )
}
