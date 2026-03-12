import { useState } from 'react'
import { fmt$ } from '@data/calculations'

const NAV = [
  { id: 'home',       label: 'Command',     icon: '◈' },
  { id: 'entities',   label: 'Entities',    icon: '⬡' },
  { id: 'flows',      label: 'Flows',       icon: '⇌' },
  { id: 'scenarios',  label: 'Scenarios',   icon: '◇' },
  { id: 'ledger',     label: 'Ledger',      icon: '▤' },
  { id: 'education',  label: 'Education',   icon: '◎' },
  { id: 'documents',  label: 'Documents',   icon: '▧' },
  { id: 'algorithms', label: 'Algorithms',  icon: '△' }
]

export default function Sidebar({ active, onNavigate, onLock, netWorth }) {
  const [expanded, setExpanded] = useState(true)

  return (
    <div
      className="flex flex-col h-full bg-deep border-r border-border/50 shrink-0 transition-all duration-200 overflow-hidden"
      style={{ width: expanded ? 180 : 52 }}
    >
      <div className="flex items-center justify-between p-3 border-b border-border/30">
        {expanded && (
          <span className="font-display text-[9px] tracking-[0.3em] text-marble-dim uppercase">
            Modules
          </span>
        )}
        <button
          onClick={() => setExpanded(v => !v)}
          className="btn-icon text-[11px] shrink-0"
          title={expanded ? 'Collapse' : 'Expand'}
        >
          {expanded ? '◁' : '▷'}
        </button>
      </div>

      <nav className="flex-1 py-2 px-2 space-y-0.5 overflow-y-auto scrollbar-thin">
        {NAV.map(item => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`nav-item w-full ${active === item.id ? 'active' : ''}`}
            title={item.label}
          >
            <span className="text-sm shrink-0 w-5 text-center">{item.icon}</span>
            {expanded && (
              <span className="truncate">{item.label}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="border-t border-border/30 p-3 space-y-2">
        {expanded && (
          <div>
            <div className="section-label mb-0.5">Net Worth</div>
            <div className="font-mono text-sm text-gold">{fmt$(netWorth)}</div>
          </div>
        )}
        <button
          onClick={onLock}
          className={`btn-ghost w-full ${!expanded ? 'px-0 justify-center' : ''}`}
          title="Lock Vault"
        >
          {expanded ? '⦿ Lock' : '⦿'}
        </button>
      </div>
    </div>
  )
}
