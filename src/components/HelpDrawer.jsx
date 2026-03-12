import { useStore } from '@data/store'
import { fmtDate } from '@data/calculations'

const SHORTCUTS = [
  { key: '?', desc: 'Toggle Help' },
  { key: 'Esc', desc: 'Close Panels' },
  { key: 'Ctrl+E', desc: 'Export Vault' },
  { key: 'Ctrl+,', desc: 'Open Scenarios' },
  { key: 'Ctrl+L', desc: 'Lock Vault' }
]

const MODULES = [
  { name: 'Command Center', desc: 'Central dashboard showing net worth, cash flow waterfall, entity health scores, system alerts, and recent activity across all entities.' },
  { name: 'Entity Manager', desc: 'Create, edit, and inspect entities. View financial details, associated flows, Monte Carlo projections, and transaction history for each entity.' },
  { name: 'Flow Map', desc: 'Interactive SVG visualization of money movement between entities. Click nodes to trace flow paths. Toggle monthly/annual views.' },
  { name: 'Scenario Engine', desc: 'What-if analysis with revenue/expense sliders, projection charts, and Monte Carlo simulation across configurable time horizons.' },
  { name: 'Ledger', desc: 'Complete transaction history with filtering, search, pagination, and CSV export. Running balance calculations for audit trails.' },
  { name: 'Education Hub', desc: 'Interactive learning modules covering multi-entity structuring, trust architecture, cash flow routing, asset protection, generational planning, and wealth psychology.' },
  { name: 'Document Vault', desc: 'AES-256-GCM encrypted file storage. Upload, organize, preview, and download documents across customizable folder categories.' },
  { name: 'Algorithm Lab', desc: 'Five live financial algorithms: cash flow optimizer, tax route analyzer, portfolio rebalancer, risk exposure analyzer, and wealth velocity tracker.' }
]

export default function HelpDrawer({ onClose }) {
  const { state } = useStore()

  const platform = window.electronAPI?.platform || 'browser'
  const dataPath = platform === 'win32' ? '%APPDATA%/durwood-vault' :
                   platform === 'darwin' ? '~/Library/Application Support/durwood-vault' :
                   platform === 'linux' ? '~/.config/durwood-vault' : 'localStorage'

  return (
    <>
      <div className="vault-overlay" onClick={onClose} style={{ zIndex: 49 }} />
      <div className="vault-drawer animate-slide-in" style={{ zIndex: 50 }}>
        <div className="p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="module-header text-sm">Help</h2>
            <button onClick={onClose} className="btn-icon">✕</button>
          </div>

          <div className="vault-card">
            <h3 className="section-label mb-3">Keyboard Shortcuts</h3>
            <div className="space-y-1.5">
              {SHORTCUTS.map(s => (
                <div key={s.key} className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-marble-dim">{s.desc}</span>
                  <kbd className="px-2 py-0.5 bg-deep border border-border rounded-vault font-mono text-[10px] text-gold">
                    {s.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>

          <div className="vault-card">
            <h3 className="section-label mb-3">Module Guide</h3>
            <div className="space-y-3">
              {MODULES.map(m => (
                <div key={m.name}>
                  <div className="font-display text-[11px] tracking-wider text-gold mb-0.5">
                    {m.name}
                  </div>
                  <p className="font-body text-xs text-marble-dim italic leading-relaxed">
                    {m.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="vault-card">
            <h3 className="section-label mb-3">Vault Info</h3>
            <div className="space-y-1.5 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-marble-dim">Entities</span>
                <span className="text-marble">{state.entities.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-marble-dim">Flows</span>
                <span className="text-marble">{state.flows.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-marble-dim">Transactions</span>
                <span className="text-marble">{state.transactions.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-marble-dim">Last Saved</span>
                <span className="text-marble">{fmtDate(state.lastSaved)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-marble-dim">Data Path</span>
                <span className="text-marble text-[10px]">{dataPath}</span>
              </div>
            </div>
          </div>

          <div className="vault-card">
            <h3 className="section-label mb-3">Security Model</h3>
            <p className="font-body text-xs text-marble-dim italic leading-relaxed">
              Your vault is protected with PBKDF2 key derivation using 310,000 iterations
              and AES-256-GCM authenticated encryption. The encryption key exists only in
              memory during your active session — it is never written to disk. After 15
              minutes of inactivity, the vault automatically locks and the key is purged
              from memory. All document files are individually encrypted before storage.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
