import { useState, useMemo, useCallback } from 'react'
import { useStore } from '@data/store'
import { fmt$, fmtDate, uuid, iso } from '@data/calculations'

const PAGE_SIZE = 50

export default function Ledger() {
  const { state, dispatch, exportLedgerCSV } = useStore()
  const { entities, transactions } = state

  const [search, setSearch] = useState('')
  const [entityFilter, setEntityFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [page, setPage] = useState(0)
  const [showAddModal, setShowAddModal] = useState(false)

  const filtered = useMemo(() => {
    let result = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date))

    if (search) {
      const q = search.toLowerCase()
      result = result.filter(t =>
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        entities.find(e => e.id === t.entityId)?.name.toLowerCase().includes(q)
      )
    }
    if (entityFilter) {
      result = result.filter(t => t.entityId === entityFilter)
    }
    if (typeFilter) {
      result = result.filter(t => t.type === typeFilter)
    }
    if (dateFrom) {
      result = result.filter(t => new Date(t.date) >= new Date(dateFrom))
    }
    if (dateTo) {
      result = result.filter(t => new Date(t.date) <= new Date(dateTo + 'T23:59:59'))
    }

    return result
  }, [transactions, entities, search, entityFilter, typeFilter, dateFrom, dateTo])

  const summary = useMemo(() => {
    const credits = filtered.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0)
    const debits = filtered.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0)
    return { credits, debits, net: credits - debits }
  }, [filtered])

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const handleExport = useCallback(() => {
    exportLedgerCSV()
  }, [exportLedgerCSV])

  function handleAddTxn(data) {
    dispatch({ type: 'ADD_TRANSACTION', payload: { ...data, id: uuid() } })
    setShowAddModal(false)
  }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="p-3 md:p-4 space-y-2 md:space-y-3 border-b border-border/30 shrink-0">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="module-header text-sm">Ledger</h2>
          <div className="flex gap-2">
            <button onClick={() => setShowAddModal(true)} className="btn-gold text-[10px]">+ Add</button>
            <button onClick={handleExport} className="btn-ghost text-[10px]">Export</button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 md:gap-3">
          <div className="vault-card p-3">
            <div className="stat-label">Credits</div>
            <div className="font-mono text-lg text-emerald-bright">{fmt$(summary.credits)}</div>
          </div>
          <div className="vault-card p-3">
            <div className="stat-label">Debits</div>
            <div className="font-mono text-lg text-crimson-bright">{fmt$(summary.debits)}</div>
          </div>
          <div className="vault-card p-3">
            <div className="stat-label">Net</div>
            <div className="font-mono text-lg" style={{ color: summary.net >= 0 ? '#3DAA6A' : '#C44444' }}>
              {fmt$(summary.net)}
            </div>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap overflow-x-auto">
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(0) }}
            placeholder="Search..."
            className="vault-input text-xs py-1.5 w-full md:w-48"
          />
          <div className="flex gap-2 flex-wrap w-full md:w-auto">
            <select
              value={entityFilter}
              onChange={e => { setEntityFilter(e.target.value); setPage(0) }}
              className="vault-select text-xs py-1.5 flex-1 md:w-44 md:flex-none"
            >
            <option value="">All Entities</option>
            {entities.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <select
            value={typeFilter}
            onChange={e => { setTypeFilter(e.target.value); setPage(0) }}
            className="vault-select text-xs py-1.5 flex-1 md:w-28 md:flex-none"
          >
            <option value="">All Types</option>
            <option value="credit">Credit</option>
            <option value="debit">Debit</option>
          </select>
          <input
            type="date" value={dateFrom}
            onChange={e => { setDateFrom(e.target.value); setPage(0) }}
            className="vault-input text-xs py-1.5 flex-1 md:w-36 md:flex-none"
          />
          <input
            type="date" value={dateTo}
            onChange={e => { setDateTo(e.target.value); setPage(0) }}
            className="vault-input text-xs py-1.5 flex-1 md:w-36 md:flex-none"
          />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
        <div className="min-w-[600px]">
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Entity</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Category</th>
              <th>Description</th>
              <th>Balance</th>
            </tr>
          </thead>
          <tbody>
            {paged.map(t => {
              const entity = entities.find(e => e.id === t.entityId)
              const isCredit = t.type === 'credit'
              return (
                <tr key={t.id}>
                  <td className="whitespace-nowrap">{fmtDate(t.date)}</td>
                  <td>{entity?.name || t.entityId}</td>
                  <td>
                    <span style={{ color: isCredit ? '#3DAA6A' : '#C44444' }}>
                      {isCredit ? '▲ Credit' : '▼ Debit'}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono" style={{ color: isCredit ? '#3DAA6A' : '#C44444' }}>
                      {isCredit ? '+' : '-'}{fmt$(t.amount)}
                    </span>
                  </td>
                  <td>{t.category}</td>
                  <td>{t.description}</td>
                  <td className="font-mono text-marble-dim">{fmt$(t.balance)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-2 border-t border-border/30 shrink-0">
          <span className="font-mono text-[10px] text-marble-dim">
            {filtered.length} transactions · Page {page + 1}/{totalPages}
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="btn-ghost text-[10px]"
            >← Prev</button>
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="btn-ghost text-[10px]"
            >Next →</button>
          </div>
        </div>
      )}

      {showAddModal && (
        <AddTxnModal
          entities={entities}
          onSave={handleAddTxn}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  )
}

function AddTxnModal({ entities, onSave, onClose }) {
  const [form, setForm] = useState({
    entityId: entities[0]?.id || '',
    type: 'credit',
    amount: 0,
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    balance: 0
  })

  function set(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSave({
      ...form,
      amount: parseFloat(form.amount) || 0,
      balance: parseFloat(form.balance) || 0,
      date: new Date(form.date).toISOString()
    })
  }

  return (
    <div className="vault-overlay" onClick={onClose}>
      <div className="vault-modal" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="module-header text-sm">Add Transaction</h3>
          <button onClick={onClose} className="btn-icon">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="form-group">
              <label className="form-label">Entity</label>
              <select value={form.entityId} onChange={e => set('entityId', e.target.value)} className="vault-select text-xs" required>
                {entities.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select value={form.type} onChange={e => set('type', e.target.value)} className="vault-select text-xs">
                <option value="credit">Credit</option>
                <option value="debit">Debit</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Amount</label>
              <input type="number" value={form.amount} onChange={e => set('amount', e.target.value)} className="vault-input text-xs" min={0} required />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input value={form.category} onChange={e => set('category', e.target.value)} className="vault-input text-xs" required />
            </div>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input type="date" value={form.date} onChange={e => set('date', e.target.value)} className="vault-input text-xs" required />
            </div>
            <div className="form-group">
              <label className="form-label">Balance After</label>
              <input type="number" value={form.balance} onChange={e => set('balance', e.target.value)} className="vault-input text-xs" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <input value={form.description} onChange={e => set('description', e.target.value)} className="vault-input text-xs" required />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-gold">Add Transaction</button>
          </div>
        </form>
      </div>
    </div>
  )
}
