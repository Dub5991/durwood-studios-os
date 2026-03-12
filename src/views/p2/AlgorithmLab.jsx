import { useState, useMemo, useCallback } from 'react'
import { useStore } from '@data/store'
import { calc, fmt$, fmtPct, ENTITY_TYPES, FLOW_TYPES } from '@data/calculations'
import Features from '@comp/Features'

const ALGORITHMS = [
  { id: 'optimizer', icon: '⚡', title: 'Cash Flow Optimizer', desc: 'Greedy algorithm to optimize surplus redistribution.', tag: 'Auto' },
  { id: 'tax', icon: '§', title: 'Tax Route Analyzer', desc: 'Estimate tax exposure across all flow types.', tag: 'Analysis' },
  { id: 'rebalance', icon: '◎', title: 'Portfolio Rebalancer', desc: 'Target allocation vs current allocation comparison.', tag: 'Interactive' },
  { id: 'risk', icon: '⚠', title: 'Risk Exposure Analyzer', desc: 'Concentration, leverage, and dependency scoring.', tag: 'Scoring' },
  { id: 'velocity', icon: '▶', title: 'Wealth Velocity Tracker', desc: 'Linear regression on transaction velocity.', tag: 'Regression' }
]

export default function AlgorithmLab() {
  const [algo, setAlgo] = useState(null)

  if (algo) {
    const Component = ALGO_COMPONENTS[algo]
    return (
      <div className="h-full overflow-y-auto p-5">
        <button onClick={() => setAlgo(null)} className="btn-ghost text-[10px] mb-4">← Back to Algorithms</button>
        <Component />
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto p-5 space-y-4">
      <h1 className="module-header">Algorithm Lab</h1>
      <p className="font-body text-sm text-marble-dim italic">
        Five live financial algorithms operating on your vault data.
      </p>
      <Features
        items={ALGORITHMS.map(a => ({ ...a, active: true, onClick: () => setAlgo(a.id) }))}
        cols={3}
      />
    </div>
  )
}

function CashFlowOptimizer() {
  const { state } = useStore()
  const { entities, flows } = state
  const [results, setResults] = useState(null)

  const run = useCallback(() => {
    const surplus = entities
      .filter(e => calc.netFlow(e) > 0 && (e.distributionRate || 0) < 0.8)
      .sort((a, b) => calc.netFlow(b) - calc.netFlow(a))

    const deficit = entities
      .filter(e => calc.netFlow(e) < 0)
      .sort((a, b) => calc.netFlow(a) - calc.netFlow(b))

    const recs = []
    for (const src of surplus) {
      for (const dst of deficit) {
        if (src.id === dst.id) continue
        const srcSurplus = calc.netFlow(src)
        const dstDeficit = Math.abs(calc.netFlow(dst))
        const redirectAmount = Math.min(srcSurplus * 0.1, dstDeficit)
        if (redirectAmount < 100) continue
        const score = dstDeficit > 0 ? redirectAmount / (srcSurplus * 0.1) : 0
        recs.push({
          from: src,
          to: dst,
          amount: Math.round(redirectAmount),
          impact: `Reduces ${dst.name} deficit by ${fmtPct(redirectAmount / dstDeficit)}`,
          gain: redirectAmount * 12,
          score
        })
      }
    }

    recs.sort((a, b) => b.score - a.score)
    setResults(recs.slice(0, 5))
  }, [entities])

  return (
    <div className="space-y-4">
      <h2 className="module-header text-sm">Cash Flow Optimizer</h2>
      <div className="vault-card">
        <p className="font-body text-sm text-marble-dim italic mb-3">
          Analyzes entities with surplus cash flow and recommends optimal redistribution to deficit entities.
        </p>
        <button onClick={run} className="btn-gold">Run Optimization</button>
      </div>

      {results && (
        <div className="vault-card">
          <div className="section-label mb-3">Recommendations</div>
          {results.length === 0 ? (
            <div className="text-emerald-bright font-mono text-xs">✓ No optimization opportunities found — all entities are balanced.</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr><th>From</th><th>To</th><th>Amount/mo</th><th>Impact</th><th>Annual Gain</th></tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={i}>
                    <td>{r.from.name}</td>
                    <td>{r.to.name}</td>
                    <td className="text-gold">{fmt$(r.amount)}</td>
                    <td className="text-marble-dim">{r.impact}</td>
                    <td className="text-emerald-bright">{fmt$(r.gain)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}

function TaxRouteAnalyzer() {
  const { state } = useStore()
  const { entities, flows } = state
  const [results, setResults] = useState(null)

  const run = useCallback(() => {
    const analysis = flows.map(f => {
      const from = entities.find(e => e.id === f.fromEntityId)
      const to = entities.find(e => e.id === f.toEntityId)
      let taxRate = 0, treatment = ''

      switch (f.type) {
        case 'management-fee':
          taxRate = 0.37; treatment = 'Ordinary Income (top bracket)'; break
        case 'distribution':
          if (to?.type === 'Individual') { taxRate = 0.20; treatment = 'Qualified Dividend' }
          else { taxRate = 0.15; treatment = 'Pass-through (qualified)' }
          break
        case 'salary':
          taxRate = 0.153 + 0.32; treatment = 'Payroll + Income Tax'; break
        case 'loan':
          taxRate = 0; treatment = 'No tax event'; break
        case 'capital-contribution':
          taxRate = 0; treatment = 'No immediate tax'; break
        case 'expense-reimbursement':
          taxRate = 0; treatment = 'Deductible expense'; break
        case 'owner-draw':
          taxRate = 0.37; treatment = 'Ordinary Income'; break
        default:
          taxRate = 0.25; treatment = 'Estimated'
      }

      const annualAmount = f.amount * 12
      const estTax = annualAmount * taxRate

      return {
        from: from?.name || '?',
        to: to?.name || '?',
        type: f.type,
        amount: annualAmount,
        treatment,
        taxRate,
        estTax,
        severity: taxRate > 0.3 ? 'high' : taxRate > 0.1 ? 'moderate' : 'efficient'
      }
    })

    const total = analysis.reduce((s, a) => s + a.estTax, 0)

    const suggestions = []
    const highTaxFlows = analysis.filter(a => a.severity === 'high')
    if (highTaxFlows.length > 0) {
      suggestions.push('Consider restructuring management fees as distributions where possible to reduce ordinary income exposure.')
    }
    const salaryFlows = analysis.filter(a => a.type === 'salary')
    if (salaryFlows.length > 0) {
      suggestions.push('Evaluate S-Corp election to optimize payroll tax on salary payments — pay reasonable compensation, distribute remainder.')
    }
    suggestions.push('Review loan structures for inter-entity transfers that are currently classified as income-generating flows.')

    setResults({ analysis, total, suggestions })
  }, [entities, flows])

  const sevColor = (s) => s === 'high' ? '#C44444' : s === 'moderate' ? '#C9A84C' : '#3DAA6A'

  return (
    <div className="space-y-4">
      <h2 className="module-header text-sm">Tax Route Analyzer</h2>
      <div className="vault-card">
        <p className="font-body text-sm text-marble-dim italic mb-3">
          Estimates tax exposure by flow type and identifies restructuring opportunities.
        </p>
        <button onClick={run} className="btn-gold">Analyze Routes</button>
      </div>

      {results && (
        <>
          <div className="vault-card">
            <div className="section-label mb-3">Flow Tax Analysis</div>
            <table className="data-table">
              <thead>
                <tr><th>Flow</th><th>Type</th><th>Annual</th><th>Treatment</th><th>Est. Tax</th><th>Severity</th></tr>
              </thead>
              <tbody>
                {results.analysis.map((a, i) => (
                  <tr key={i}>
                    <td>{a.from} → {a.to}</td>
                    <td>{FLOW_TYPES[a.type]?.label || a.type}</td>
                    <td>{fmt$(a.amount)}</td>
                    <td className="text-marble-dim">{a.treatment}</td>
                    <td className="font-mono" style={{ color: sevColor(a.severity) }}>{fmt$(a.estTax)}</td>
                    <td><span className="entity-tag text-[9px]" style={{ color: sevColor(a.severity), backgroundColor: sevColor(a.severity) + '15' }}>{a.severity}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-end mt-3">
              <div className="vault-card p-3 inline-block">
                <div className="stat-label">Total Annual Tax Exposure</div>
                <div className="font-mono text-lg text-crimson-bright">{fmt$(results.total)}</div>
              </div>
            </div>
          </div>

          <div className="vault-card">
            <div className="section-label mb-3">Optimization Suggestions</div>
            <div className="space-y-2">
              {results.suggestions.map((s, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-gold text-xs mt-0.5">◇</span>
                  <span className="font-body text-sm text-marble-dim">{s}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function PortfolioRebalancer() {
  const { state } = useStore()
  const { entities } = state

  const BUCKETS = ['Real Estate', 'Operating Business', 'Cash/Reserves', 'Investments', 'Other']

  const current = useMemo(() => {
    const totals = { 'Real Estate': 0, 'Operating Business': 0, 'Cash/Reserves': 0, 'Investments': 0, 'Other': 0 }
    for (const e of entities) {
      const av = e.assetValue || 0
      if (e.type === 'Real-Estate') totals['Real Estate'] += av
      else if (['LLC', 'S-Corp', 'C-Corp', 'Holding', 'Management'].includes(e.type)) totals['Operating Business'] += av
      else if (e.type === 'Investment') totals['Investments'] += av
      else if (e.type === 'Individual') totals['Cash/Reserves'] += av
      else totals['Other'] += av
    }
    const total = Object.values(totals).reduce((s, v) => s + v, 0) || 1
    const pcts = {}
    for (const [k, v] of Object.entries(totals)) pcts[k] = Math.round((v / total) * 100)
    return { totals, pcts, total }
  }, [entities])

  const [target, setTarget] = useState(() => ({ ...current.pcts }))
  const [results, setResults] = useState(null)

  function adjustSlider(bucket, value) {
    const newTarget = { ...target, [bucket]: value }
    const sum = Object.values(newTarget).reduce((s, v) => s + v, 0)
    if (sum > 100) {
      const others = BUCKETS.filter(b => b !== bucket)
      const excess = sum - 100
      const otherTotal = others.reduce((s, b) => s + newTarget[b], 0)
      if (otherTotal > 0) {
        for (const b of others) {
          newTarget[b] = Math.max(0, Math.round(newTarget[b] - (newTarget[b] / otherTotal) * excess))
        }
      }
    }
    setTarget(newTarget)
  }

  const run = useCallback(() => {
    const actions = BUCKETS.map(b => {
      const curVal = current.totals[b]
      const targetVal = (target[b] / 100) * current.total
      const diff = targetVal - curVal
      return { bucket: b, current: curVal, target: targetVal, diff, action: diff > 0 ? 'Buy' : diff < 0 ? 'Reduce' : 'Hold' }
    }).filter(a => Math.abs(a.diff) > 1000)
    setResults(actions)
  }, [current, target])

  const COLORS = ['#F59E0B', '#C9A84C', '#3DAA6A', '#5B8DEF', '#7A756E']

  function Donut({ data, label, size = 120 }) {
    const total = Object.values(data).reduce((s, v) => s + v, 0) || 1
    const r = size / 2 - 10
    const cx = size / 2
    const cy = size / 2
    let startAngle = -Math.PI / 2
    const arcs = BUCKETS.map((b, i) => {
      const pct = (data[b] || 0) / total
      const angle = pct * Math.PI * 2
      const endAngle = startAngle + angle
      const largeArc = angle > Math.PI ? 1 : 0
      const x1 = cx + r * Math.cos(startAngle)
      const y1 = cy + r * Math.sin(startAngle)
      const x2 = cx + r * Math.cos(endAngle)
      const y2 = cy + r * Math.sin(endAngle)
      const path = pct > 0 ? `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z` : ''
      startAngle = endAngle
      return { path, color: COLORS[i], pct }
    })

    return (
      <div className="text-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {arcs.map((a, i) => a.pct > 0 && (
            <path key={i} d={a.path} fill={a.color} opacity={0.8} stroke="#0a0a0c" strokeWidth={1} />
          ))}
        </svg>
        <div className="font-mono text-[10px] text-marble-dim mt-1">{label}</div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="module-header text-sm">Portfolio Rebalancer</h2>

      <div className="vault-card">
        <div className="section-label mb-3">Target Allocation</div>
        <div className="space-y-3">
          {BUCKETS.map((b, i) => (
            <div key={b}>
              <div className="flex justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  <label className="form-label mb-0">{b}</label>
                </div>
                <span className="font-mono text-[11px] text-gold">{target[b]}%</span>
              </div>
              <input
                type="range" min={0} max={100} step={1} value={target[b]}
                onChange={e => adjustSlider(b, parseInt(e.target.value))}
                className="w-full"
              />
            </div>
          ))}
        </div>
        <div className="font-mono text-[10px] text-marble-dim mt-2">
          Total: {Object.values(target).reduce((s, v) => s + v, 0)}%
        </div>
        <button onClick={run} className="btn-gold mt-3">Calculate Rebalancing</button>
      </div>

      <div className="vault-card">
        <div className="section-label mb-3">Allocation Comparison</div>
        <div className="flex justify-around">
          <Donut data={current.pcts} label="Current" />
          <Donut data={target} label="Target" />
        </div>
      </div>

      {results && (
        <div className="vault-card">
          <div className="section-label mb-3">Rebalancing Actions</div>
          <table className="data-table">
            <thead>
              <tr><th>Bucket</th><th>Current</th><th>Target</th><th>Action</th><th>Amount</th></tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={i}>
                  <td>{r.bucket}</td>
                  <td>{fmt$(r.current)}</td>
                  <td>{fmt$(r.target)}</td>
                  <td style={{ color: r.action === 'Buy' ? '#3DAA6A' : '#C44444' }}>{r.action}</td>
                  <td className="font-mono" style={{ color: r.diff >= 0 ? '#3DAA6A' : '#C44444' }}>
                    {r.diff >= 0 ? '+' : ''}{fmt$(r.diff)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function RiskExposureAnalyzer() {
  const { state } = useStore()
  const { entities, flows } = state
  const [results, setResults] = useState(null)

  const run = useCallback(() => {
    const totalFlow = calc.systemMonthlyFlow(entities)

    const scored = entities.map(e => {
      const concentration = totalFlow > 0 ? (e.revenue || 0) / totalFlow : 0
      const leverage = (e.assetValue || 0) > 0 ? (e.liabilities || 0) / e.assetValue : 0
      const depCount = flows.filter(f => {
        const recipients = entities.filter(re => flows.some(fl => fl.fromEntityId === e.id && fl.toEntityId === re.id))
        return f.fromEntityId === e.id && recipients.some(r => {
          const otherSources = flows.filter(fl => fl.toEntityId === r.id && fl.fromEntityId !== e.id)
          return otherSources.length === 0
        })
      }).length
      const dependency = Math.min(depCount / 3, 1)

      const overall = Math.round(concentration * 40 + leverage * 35 + dependency * 25)

      const factors = []
      if (concentration > 0.5) factors.push({ factor: 'High concentration risk', severity: 'high', mitigation: 'Diversify revenue sources across entities' })
      if (leverage > 0.5) factors.push({ factor: 'High leverage ratio', severity: 'high', mitigation: 'Reduce liabilities or increase asset values' })
      if (dependency > 0.3) factors.push({ factor: 'Dependency exposure', severity: 'medium', mitigation: 'Create parallel income sources for dependent entities' })
      if (factors.length === 0) factors.push({ factor: 'Low risk profile', severity: 'low', mitigation: 'Maintain current structure' })

      return { entity: e, concentration, leverage, dependency, overall, factors }
    })

    const systemScore = Math.round(scored.reduce((s, e) => s + e.overall, 0) / scored.length)
    setResults({ scored, systemScore })
  }, [entities, flows])

  return (
    <div className="space-y-4">
      <h2 className="module-header text-sm">Risk Exposure Analyzer</h2>
      <div className="vault-card">
        <p className="font-body text-sm text-marble-dim italic mb-3">
          Calculates concentration, leverage, and dependency risk scores for each entity.
        </p>
        <button onClick={run} className="btn-gold">Analyze Risk</button>
      </div>

      {results && (
        <>
          <div className="vault-card">
            <div className="section-label mb-3">System Risk Gauge</div>
            <RiskGauge score={results.systemScore} />
          </div>

          <div className="vault-card">
            <div className="section-label mb-3">Entity Risk Table</div>
            <table className="data-table">
              <thead>
                <tr><th>Entity</th><th>Concentration</th><th>Leverage</th><th>Dependency</th><th>Overall</th></tr>
              </thead>
              <tbody>
                {results.scored.sort((a, b) => b.overall - a.overall).map(r => {
                  const color = r.overall >= 60 ? '#C44444' : r.overall >= 30 ? '#C9A84C' : '#3DAA6A'
                  return (
                    <tr key={r.entity.id}>
                      <td>{r.entity.name}</td>
                      <td>{(r.concentration * 100).toFixed(0)}%</td>
                      <td>{(r.leverage * 100).toFixed(0)}%</td>
                      <td>{(r.dependency * 100).toFixed(0)}%</td>
                      <td><span className="font-mono" style={{ color }}>{r.overall}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="vault-card">
            <div className="section-label mb-3">Risk Factors</div>
            <div className="space-y-2">
              {results.scored.flatMap(r => r.factors.map((f, i) => ({ ...f, entity: r.entity.name, key: `${r.entity.id}-${i}` })))
                .sort((a, b) => (a.severity === 'high' ? -1 : 1) - (b.severity === 'high' ? -1 : 1))
                .slice(0, 10)
                .map(f => (
                  <div key={f.key} className="flex items-start gap-2 py-1">
                    <span className="text-xs" style={{ color: f.severity === 'high' ? '#C44444' : f.severity === 'medium' ? '#C9A84C' : '#3DAA6A' }}>●</span>
                    <div>
                      <span className="font-mono text-[11px] text-marble">{f.entity}: </span>
                      <span className="font-mono text-[11px] text-marble-dim">{f.factor}</span>
                      <span className="font-body text-[11px] text-marble-dim italic ml-2">→ {f.mitigation}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function RiskGauge({ score }) {
  const angle = -90 + (score / 100) * 180
  const cx = 150, cy = 130, r = 100
  return (
    <svg viewBox="0 0 300 160" className="w-full" style={{ maxHeight: 160 }}>
      {/* Background arc */}
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="#2a2a3a" strokeWidth={16} strokeLinecap="round" />
      {/* Green zone */}
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx - r * Math.cos(Math.PI / 3)} ${cy - r * Math.sin(Math.PI / 3)}`} fill="none" stroke="#3DAA6A" strokeWidth={16} strokeLinecap="round" opacity={0.6} />
      {/* Gold zone */}
      <path d={`M ${cx - r * Math.cos(Math.PI / 3)} ${cy - r * Math.sin(Math.PI / 3)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(Math.PI / 3)} ${cy - r * Math.sin(Math.PI / 3)}`} fill="none" stroke="#C9A84C" strokeWidth={16} opacity={0.6} />
      {/* Red zone */}
      <path d={`M ${cx + r * Math.cos(Math.PI / 3)} ${cy - r * Math.sin(Math.PI / 3)} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="#C44444" strokeWidth={16} strokeLinecap="round" opacity={0.6} />
      {/* Needle */}
      <line
        x1={cx} y1={cy}
        x2={cx + 80 * Math.cos(angle * Math.PI / 180)}
        y2={cy + 80 * Math.sin(angle * Math.PI / 180)}
        stroke="#D4CFC8" strokeWidth={2} strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r={4} fill="#C9A84C" />
      <text x={cx} y={cy + 28} textAnchor="middle" fill="#D4CFC8" fontSize={20} className="font-mono">{score}</text>
      <text x={cx} y={cy + 42} textAnchor="middle" fill="#7A756E" fontSize={9} className="font-mono">SYSTEM RISK</text>
      <text x={cx - r + 10} y={cy + 14} fill="#3DAA6A" fontSize={8} className="font-mono">LOW</text>
      <text x={cx + r - 20} y={cy + 14} fill="#C44444" fontSize={8} className="font-mono">HIGH</text>
    </svg>
  )
}

function WealthVelocityTracker() {
  const { state } = useStore()
  const { transactions } = state
  const [window_, setWindow_] = useState(90)
  const [results, setResults] = useState(null)

  const run = useCallback(() => {
    const now = new Date()
    const cutoff = new Date(now.getTime() - window_ * 86400000)
    const windowTxns = transactions.filter(t => new Date(t.date) >= cutoff)

    const credits = windowTxns.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0)
    const debits = windowTxns.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0)
    const netChange = credits - debits
    const velocity = netChange / window_
    const annualized = velocity * 365

    // Build daily cumulative series
    const daily = []
    let cumulative = 0
    for (let d = 0; d <= window_; d++) {
      const dayDate = new Date(cutoff.getTime() + d * 86400000)
      const dayTxns = windowTxns.filter(t => {
        const td = new Date(t.date)
        return td.getFullYear() === dayDate.getFullYear() &&
               td.getMonth() === dayDate.getMonth() &&
               td.getDate() === dayDate.getDate()
      })
      for (const t of dayTxns) {
        cumulative += t.type === 'credit' ? t.amount : -t.amount
      }
      daily.push({ day: d, value: cumulative })
    }

    // Linear regression
    const n = daily.length
    const sumX = daily.reduce((s, d) => s + d.day, 0)
    const sumY = daily.reduce((s, d) => s + d.value, 0)
    const sumXY = daily.reduce((s, d) => s + d.day * d.value, 0)
    const sumX2 = daily.reduce((s, d) => s + d.day * d.day, 0)
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX) || 0
    const intercept = (sumY - slope * sumX) / n

    // Acceleration
    const halfIdx = Math.floor(n / 2)
    const firstHalf = daily.slice(0, halfIdx)
    const secondHalf = daily.slice(halfIdx)
    const slopeHalf = (arr) => {
      const nn = arr.length
      const sx = arr.reduce((s, d) => s + d.day, 0)
      const sy = arr.reduce((s, d) => s + d.value, 0)
      const sxy = arr.reduce((s, d) => s + d.day * d.value, 0)
      const sx2 = arr.reduce((s, d) => s + d.day * d.day, 0)
      return (nn * sxy - sx * sy) / (nn * sx2 - sx * sx) || 0
    }
    const slope1 = slopeHalf(firstHalf)
    const slope2 = slopeHalf(secondHalf)
    const accel = slope1 !== 0 ? ((slope2 - slope1) / Math.abs(slope1)) * 100 : 0

    setResults({
      daily,
      slope,
      intercept,
      velocity,
      annualized,
      netChange,
      acceleration: accel,
      accelLabel: accel > 5 ? 'Accelerating' : accel < -5 ? 'Decelerating' : 'Stable'
    })
  }, [transactions, window_])

  return (
    <div className="space-y-4">
      <h2 className="module-header text-sm">Wealth Velocity Tracker</h2>
      <div className="vault-card">
        <div className="flex items-center gap-3 mb-3">
          <label className="form-label mb-0">Window</label>
          {[30, 90, 365].map(w => (
            <button
              key={w}
              onClick={() => setWindow_(w)}
              className={`btn-ghost text-[10px] ${window_ === w ? 'border-gold-dark text-gold' : ''}`}
            >{w}d</button>
          ))}
        </div>
        <button onClick={run} className="btn-gold">Track Velocity</button>
      </div>

      {results && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
            <div className="vault-card p-3">
              <div className="stat-label">Daily Velocity</div>
              <div className="font-mono text-lg" style={{ color: results.velocity >= 0 ? '#3DAA6A' : '#C44444' }}>
                {fmt$(results.velocity)}/d
              </div>
            </div>
            <div className="vault-card p-3">
              <div className="stat-label">Monthly Projection</div>
              <div className="font-mono text-lg text-marble">{fmt$(results.velocity * 30)}</div>
            </div>
            <div className="vault-card p-3">
              <div className="stat-label">Annualized</div>
              <div className="font-mono text-lg text-gold">{fmt$(results.annualized)}</div>
            </div>
            <div className="vault-card p-3">
              <div className="stat-label">Acceleration</div>
              <div className="font-mono text-lg" style={{
                color: results.accelLabel === 'Accelerating' ? '#3DAA6A' : results.accelLabel === 'Decelerating' ? '#C44444' : '#C9A84C'
              }}>
                {results.accelLabel === 'Accelerating' ? '▲' : results.accelLabel === 'Decelerating' ? '▼' : '→'} {Math.abs(results.acceleration).toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="vault-card">
            <div className="section-label mb-3">Velocity Trend</div>
            <VelocityChart data={results.daily} slope={results.slope} intercept={results.intercept} window_={window_} />
          </div>
        </>
      )}
    </div>
  )
}

function VelocityChart({ data, slope, intercept, window_ }) {
  const w = 560, h = 200
  const pad = { t: 20, r: 30, b: 30, l: 60 }
  const cw = w - pad.l - pad.r, ch = h - pad.t - pad.b

  const values = data.map(d => d.value)
  const regValues = data.map(d => intercept + slope * d.day)
  const allVals = [...values, ...regValues]
  const minV = Math.min(...allVals)
  const maxV = Math.max(...allVals)
  const range = maxV - minV || 1

  const xScale = (day) => pad.l + (day / window_) * cw
  const yScale = (val) => pad.t + ch - ((val - minV) / range) * ch

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ maxHeight: 220 }}>
      {[0, 0.25, 0.5, 0.75, 1].map(pct => (
        <g key={pct}>
          <line x1={pad.l} y1={pad.t + ch * (1 - pct)} x2={w - pad.r} y2={pad.t + ch * (1 - pct)} className="chart-grid-line" />
          <text x={pad.l - 6} y={pad.t + ch * (1 - pct) + 3} textAnchor="end" fill="#7A756E" fontSize={8} className="font-mono">
            {fmt$(minV + range * pct)}
          </text>
        </g>
      ))}

      {/* Data line */}
      <path
        d={data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(d.day)} ${yScale(d.value)}`).join(' ')}
        fill="none" stroke="#C9A84C" strokeWidth={1.5}
      />

      {/* Regression line */}
      <line
        x1={xScale(0)} y1={yScale(intercept)}
        x2={xScale(window_)} y2={yScale(intercept + slope * window_)}
        stroke="#5B8DEF" strokeWidth={1.5} strokeDasharray="6 3"
      />

      <line x1={pad.l} y1={h - pad.b} x2={w - pad.r} y2={h - pad.b} className="chart-axis" />
      <line x1={pad.l} y1={pad.t} x2={pad.l} y2={h - pad.b} className="chart-axis" />

      <text x={w / 2} y={h - 6} textAnchor="middle" fill="#7A756E" fontSize={8} className="font-mono">Days</text>

      <line x1={w - pad.r - 80} y1={12} x2={w - pad.r - 66} y2={12} stroke="#C9A84C" strokeWidth={1.5} />
      <text x={w - pad.r - 62} y={15} fill="#C9A84C" fontSize={8} className="font-mono">Actual</text>
      <line x1={w - pad.r - 40} y1={12} x2={w - pad.r - 26} y2={12} stroke="#5B8DEF" strokeWidth={1.5} strokeDasharray="4 2" />
      <text x={w - pad.r - 22} y={15} fill="#5B8DEF" fontSize={8} className="font-mono">Trend</text>
    </svg>
  )
}

const ALGO_COMPONENTS = {
  optimizer: CashFlowOptimizer,
  tax: TaxRouteAnalyzer,
  rebalance: PortfolioRebalancer,
  risk: RiskExposureAnalyzer,
  velocity: WealthVelocityTracker
}
