import { useState, useMemo } from 'react'
import { useStore } from '@data/store'
import { calc, fmt$, fmtPct, fmtDate, uuid, iso, ENTITY_TYPES, FLOW_TYPES } from '@data/calculations'

function TypeBadge({ type }) {
  const t = ENTITY_TYPES[type] || { color: '#7A756E', bg: '#1a1a24', label: type }
  return (
    <span className="entity-tag" style={{ color: t.color, backgroundColor: t.bg, borderColor: t.color + '30' }}>
      {t.label}
    </span>
  )
}

function HealthBadge({ score }) {
  const color = score >= 70 ? '#3DAA6A' : score >= 40 ? '#C9A84C' : '#C44444'
  return (
    <div className="flex items-center gap-1.5">
      <div className="health-bar w-14" style={{ backgroundColor: '#2a2a3a' }}>
        <div className="h-full rounded-full" style={{ width: `${score}%`, backgroundColor: color }} />
      </div>
      <span className="font-mono text-[10px]" style={{ color }}>{score}</span>
    </div>
  )
}

function FlowTypeBadge({ type }) {
  const ft = FLOW_TYPES[type] || { color: '#7A756E', label: type }
  return (
    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-vault" style={{ color: ft.color, backgroundColor: ft.color + '15' }}>
      {ft.label}
    </span>
  )
}

const BLANK_ENTITY = {
  name: '', type: 'LLC', parentId: '', revenue: 0, expenses: 0,
  managementFeeOut: 0, distributionRate: 0, reserveRate: 0.10,
  assetValue: 0, liabilities: 0, notes: '', tags: []
}

const BLANK_FLOW = {
  fromEntityId: '', toEntityId: '', type: 'distribution',
  amount: 0, frequency: 'monthly', description: '', isRecurring: true
}

export default function EntityManager() {
  const { state, dispatch } = useStore()
  const { entities, flows, transactions } = state
  const [selectedId, setSelectedId] = useState(entities[0]?.id || null)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('')
  const [showEntityForm, setShowEntityForm] = useState(false)
  const [editEntity, setEditEntity] = useState(null)
  const [showFlowForm, setShowFlowForm] = useState(false)

  const filtered = useMemo(() => {
    return entities.filter(e => {
      if (search && !e.name.toLowerCase().includes(search.toLowerCase())) return false
      if (filterType && e.type !== filterType) return false
      return true
    })
  }, [entities, search, filterType])

  const selected = entities.find(e => e.id === selectedId)

  const entityFlows = useMemo(() => {
    if (!selected) return { inflows: [], outflows: [] }
    return {
      inflows: flows.filter(f => f.toEntityId === selected.id),
      outflows: flows.filter(f => f.fromEntityId === selected.id)
    }
  }, [selected, flows])

  const entityTxns = useMemo(() => {
    if (!selected) return []
    return [...transactions]
      .filter(t => t.entityId === selected.id)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 20)
  }, [selected, transactions])

  const mc = useMemo(() => {
    if (!selected) return null
    return calc.monteCarlo(selected, 5)
  }, [selected])

  function handleNewEntity() {
    setEditEntity({ ...BLANK_ENTITY })
    setShowEntityForm(true)
  }

  function handleEditEntity() {
    if (selected) {
      setEditEntity({ ...selected })
      setShowEntityForm(true)
    }
  }

  function handleSaveEntity(data) {
    if (data.id) {
      dispatch({ type: 'UPDATE_ENTITY', payload: data })
    } else {
      const newEntity = { ...data, id: uuid(), ownedBy: [], createdAt: iso() }
      dispatch({ type: 'ADD_ENTITY', payload: newEntity })
      setSelectedId(newEntity.id)
    }
    setShowEntityForm(false)
    setEditEntity(null)
  }

  function handleDeleteEntity() {
    if (selected && confirm(`Delete "${selected.name}"? This will also remove associated flows and transactions.`)) {
      dispatch({ type: 'DELETE_ENTITY', payload: selected.id })
      setSelectedId(entities.find(e => e.id !== selected.id)?.id || null)
    }
  }

  function handleDeleteFlow(flowId) {
    dispatch({ type: 'DELETE_FLOW', payload: flowId })
  }

  function handleSaveFlow(data) {
    const newFlow = { ...data, id: uuid() }
    dispatch({ type: 'ADD_FLOW', payload: newFlow })
    setShowFlowForm(false)
  }

  const [mobileView, setMobileView] = useState('list')

  function selectEntity(id) {
    setSelectedId(id)
    setMobileView('detail')
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left panel — entity list (hidden on mobile when viewing detail) */}
      <div className={`${mobileView === 'detail' ? 'hidden md:flex' : 'flex'} w-full md:w-[300px] border-r border-border/50 flex-col shrink-0 bg-deep`}>
        <div className="p-3 space-y-2 border-b border-border/30">
          <div className="flex items-center gap-2">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search entities..."
              className="vault-input flex-1 text-xs py-1.5"
            />
            <button onClick={handleNewEntity} className="btn-gold text-[10px] py-1.5 px-2 shrink-0">
              + New
            </button>
          </div>
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="vault-select text-xs py-1"
          >
            <option value="">All Types</option>
            {Object.keys(ENTITY_TYPES).map(t => (
              <option key={t} value={t}>{ENTITY_TYPES[t].label}</option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin">
          {filtered.map(e => (
            <div
              key={e.id}
              onClick={() => selectEntity(e.id)}
              className={`vault-card p-2.5 cursor-pointer ${selectedId === e.id ? 'border-gold-dark bg-gold-dim/30' : ''}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <TypeBadge type={e.type} />
                <HealthBadge score={calc.healthScore(e)} />
              </div>
              <div className="font-mono text-xs text-marble truncate">{e.name}</div>
              <div className="flex justify-between mt-1">
                <span className="font-mono text-[10px] text-marble-dim">{fmt$(calc.entityNetWorth(e))}</span>
                <span className="font-mono text-[10px]" style={{ color: calc.netFlow(e) >= 0 ? '#3DAA6A' : '#C44444' }}>
                  {fmt$(calc.netFlow(e))}/mo
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — entity detail */}
      <div className={`${mobileView === 'list' ? 'hidden md:block' : 'block'} flex-1 overflow-y-auto p-3 md:p-5 space-y-3 md:space-y-4`}>
        {selected ? (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <button
                  onClick={() => setMobileView('list')}
                  className="btn-ghost text-[10px] mb-2 md:hidden"
                >← Back</button>
                <div className="flex items-center gap-2 md:gap-3 mb-1 flex-wrap">
                  <h2 className="font-display text-base md:text-lg tracking-wider text-marble">{selected.name}</h2>
                  <TypeBadge type={selected.type} />
                </div>
                {selected.notes && (
                  <p className="font-body text-sm text-marble-dim italic">{selected.notes}</p>
                )}
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={handleEditEntity} className="btn-ghost">Edit</button>
                <button onClick={handleDeleteEntity} className="btn-danger">Delete</button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
              <div className="vault-card p-3">
                <div className="stat-label">Net Worth</div>
                <div className="stat-value text-base mt-1">{fmt$(calc.entityNetWorth(selected))}</div>
              </div>
              <div className="vault-card p-3">
                <div className="stat-label">Monthly Flow</div>
                <div className="stat-value text-base mt-1" style={{ color: calc.netFlow(selected) >= 0 ? '#3DAA6A' : '#C44444' }}>
                  {fmt$(calc.netFlow(selected))}
                </div>
              </div>
              <div className="vault-card p-3">
                <div className="stat-label">ROI</div>
                <div className="stat-value text-base mt-1">{fmtPct(calc.entityROI(selected))}</div>
              </div>
              <div className="vault-card p-3">
                <div className="stat-label">Health</div>
                <div className="mt-1"><HealthBadge score={calc.healthScore(selected)} /></div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="vault-card p-3">
                <div className="stat-label">Distribution Rate</div>
                <div className="font-mono text-sm text-marble mt-1">{fmtPct(selected.distributionRate || 0)}</div>
              </div>
              <div className="vault-card p-3">
                <div className="stat-label">Reserve Rate</div>
                <div className="font-mono text-sm text-marble mt-1">{fmtPct(selected.reserveRate || 0)}</div>
              </div>
              <div className="vault-card p-3">
                <div className="stat-label">Profit Margin</div>
                <div className="font-mono text-sm text-marble mt-1">{fmtPct(calc.profitMargin(selected))}</div>
              </div>
            </div>

            <div className="vault-card">
              <div className="flex items-center justify-between mb-3">
                <div className="section-label">Flows</div>
                <button onClick={() => setShowFlowForm(true)} className="btn-ghost text-[10px]">+ Add Flow</button>
              </div>

              {entityFlows.inflows.length > 0 && (
                <div className="mb-3">
                  <div className="font-mono text-[10px] text-emerald-bright mb-1.5">▲ Inflows</div>
                  {entityFlows.inflows.map(f => {
                    const from = entities.find(e => e.id === f.fromEntityId)
                    return (
                      <div key={f.id} className="flex items-center justify-between py-1.5 border-b border-border/30">
                        <div className="flex items-center gap-2">
                          <span className="text-emerald-bright text-xs">←</span>
                          <span className="font-mono text-[11px] text-marble">{from?.name || 'Unknown'}</span>
                          <FlowTypeBadge type={f.type} />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-marble">{fmt$(f.amount)}/mo</span>
                          <button onClick={() => handleDeleteFlow(f.id)} className="btn-icon text-[10px]">✕</button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {entityFlows.outflows.length > 0 && (
                <div>
                  <div className="font-mono text-[10px] text-crimson-bright mb-1.5">▼ Outflows</div>
                  {entityFlows.outflows.map(f => {
                    const to = entities.find(e => e.id === f.toEntityId)
                    return (
                      <div key={f.id} className="flex items-center justify-between py-1.5 border-b border-border/30">
                        <div className="flex items-center gap-2">
                          <span className="text-crimson-bright text-xs">→</span>
                          <span className="font-mono text-[11px] text-marble">{to?.name || 'Unknown'}</span>
                          <FlowTypeBadge type={f.type} />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-marble">{fmt$(f.amount)}/mo</span>
                          <button onClick={() => handleDeleteFlow(f.id)} className="btn-icon text-[10px]">✕</button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {entityFlows.inflows.length === 0 && entityFlows.outflows.length === 0 && (
                <div className="text-marble-dim font-mono text-xs italic">No connected flows</div>
              )}
            </div>

            {mc && (
              <div className="vault-card">
                <div className="section-label mb-3">Monte Carlo Preview (5yr)</div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center">
                    <div className="font-mono text-[10px] text-crimson-bright">P10 (Bear)</div>
                    <div className="font-mono text-sm text-marble">{fmt$(mc.p10)}</div>
                  </div>
                  <div className="text-center">
                    <div className="font-mono text-[10px] text-gold">P50 (Base)</div>
                    <div className="font-mono text-sm text-marble">{fmt$(mc.p50)}</div>
                  </div>
                  <div className="text-center">
                    <div className="font-mono text-[10px] text-emerald-bright">P90 (Bull)</div>
                    <div className="font-mono text-sm text-marble">{fmt$(mc.p90)}</div>
                  </div>
                </div>
              </div>
            )}

            <div className="vault-card">
              <div className="section-label mb-3">Transaction History</div>
              {entityTxns.length > 0 ? (
                <div className="overflow-x-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
                  <div className="min-w-[500px]">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Category</th>
                        <th>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entityTxns.map(t => (
                        <tr key={t.id}>
                          <td>{fmtDate(t.date)}</td>
                          <td>
                            <span style={{ color: t.type === 'credit' ? '#3DAA6A' : '#C44444' }}>
                              {t.type === 'credit' ? '▲' : '▼'} {t.type}
                            </span>
                          </td>
                          <td>
                            <span className="font-mono" style={{ color: t.type === 'credit' ? '#3DAA6A' : '#C44444' }}>
                              {t.type === 'credit' ? '+' : '-'}{fmt$(t.amount)}
                            </span>
                          </td>
                          <td>{t.category}</td>
                          <td>{t.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>
              ) : (
                <div className="text-marble-dim font-mono text-xs italic">No transactions</div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-marble-dim font-body italic">
            Select an entity to view details
          </div>
        )}
      </div>

      {/* Entity Form Modal */}
      {showEntityForm && editEntity && (
        <EntityFormModal
          entity={editEntity}
          entities={entities}
          onSave={handleSaveEntity}
          onClose={() => { setShowEntityForm(false); setEditEntity(null) }}
        />
      )}

      {/* Flow Form Modal */}
      {showFlowForm && (
        <FlowFormModal
          entities={entities}
          defaultFrom={selected?.id || ''}
          onSave={handleSaveFlow}
          onClose={() => setShowFlowForm(false)}
        />
      )}
    </div>
  )
}

function EntityFormModal({ entity, entities, onSave, onClose }) {
  const [form, setForm] = useState({ ...entity })

  function set(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSave({
      ...form,
      revenue: parseFloat(form.revenue) || 0,
      expenses: parseFloat(form.expenses) || 0,
      managementFeeOut: parseFloat(form.managementFeeOut) || 0,
      distributionRate: parseFloat(form.distributionRate) || 0,
      reserveRate: parseFloat(form.reserveRate) || 0,
      assetValue: parseFloat(form.assetValue) || 0,
      liabilities: parseFloat(form.liabilities) || 0
    })
  }

  return (
    <div className="vault-overlay" onClick={onClose}>
      <div className="vault-modal" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="module-header text-sm">{form.id ? 'Edit Entity' : 'New Entity'}</h3>
          <button onClick={onClose} className="btn-icon">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="form-group">
              <label className="form-label">Name</label>
              <input value={form.name} onChange={e => set('name', e.target.value)} className="vault-input text-xs" required />
            </div>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select value={form.type} onChange={e => set('type', e.target.value)} className="vault-select text-xs">
                {Object.keys(ENTITY_TYPES).map(t => (
                  <option key={t} value={t}>{ENTITY_TYPES[t].label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Parent Entity</label>
              <select value={form.parentId || ''} onChange={e => set('parentId', e.target.value || null)} className="vault-select text-xs">
                <option value="">None</option>
                {entities.filter(e => e.id !== form.id).map(e => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Revenue/mo</label>
              <input type="number" value={form.revenue} onChange={e => set('revenue', e.target.value)} className="vault-input text-xs" min={0} />
            </div>
            <div className="form-group">
              <label className="form-label">Expenses/mo</label>
              <input type="number" value={form.expenses} onChange={e => set('expenses', e.target.value)} className="vault-input text-xs" min={0} />
            </div>
            <div className="form-group">
              <label className="form-label">Asset Value</label>
              <input type="number" value={form.assetValue} onChange={e => set('assetValue', e.target.value)} className="vault-input text-xs" min={0} />
            </div>
            <div className="form-group">
              <label className="form-label">Liabilities</label>
              <input type="number" value={form.liabilities} onChange={e => set('liabilities', e.target.value)} className="vault-input text-xs" min={0} />
            </div>
            <div className="form-group">
              <label className="form-label">Mgmt Fee Out</label>
              <input type="number" value={form.managementFeeOut} onChange={e => set('managementFeeOut', e.target.value)} className="vault-input text-xs" step={0.01} min={0} max={1} />
            </div>
            <div className="form-group">
              <label className="form-label">Distribution Rate</label>
              <input type="number" value={form.distributionRate} onChange={e => set('distributionRate', e.target.value)} className="vault-input text-xs" step={0.01} min={0} max={1} />
            </div>
            <div className="form-group">
              <label className="form-label">Reserve Rate</label>
              <input type="number" value={form.reserveRate} onChange={e => set('reserveRate', e.target.value)} className="vault-input text-xs" step={0.01} min={0} max={1} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea value={form.notes} onChange={e => set('notes', e.target.value)} className="vault-input text-xs" rows={2} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-gold">Save Entity</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function FlowFormModal({ entities, defaultFrom, onSave, onClose }) {
  const [form, setForm] = useState({ ...BLANK_FLOW, fromEntityId: defaultFrom })

  function set(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSave({ ...form, amount: parseFloat(form.amount) || 0 })
  }

  return (
    <div className="vault-overlay" onClick={onClose}>
      <div className="vault-modal" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="module-header text-sm">New Flow</h3>
          <button onClick={onClose} className="btn-icon">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="form-group">
              <label className="form-label">From Entity</label>
              <select value={form.fromEntityId} onChange={e => set('fromEntityId', e.target.value)} className="vault-select text-xs" required>
                <option value="">Select...</option>
                {entities.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">To Entity</label>
              <select value={form.toEntityId} onChange={e => set('toEntityId', e.target.value)} className="vault-select text-xs" required>
                <option value="">Select...</option>
                {entities.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select value={form.type} onChange={e => set('type', e.target.value)} className="vault-select text-xs">
                {Object.keys(FLOW_TYPES).map(t => <option key={t} value={t}>{FLOW_TYPES[t].label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Amount/mo</label>
              <input type="number" value={form.amount} onChange={e => set('amount', e.target.value)} className="vault-input text-xs" min={0} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <input value={form.description} onChange={e => set('description', e.target.value)} className="vault-input text-xs" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-gold">Add Flow</button>
          </div>
        </form>
      </div>
    </div>
  )
}
