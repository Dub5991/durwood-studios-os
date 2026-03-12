import { useMemo } from 'react'
import { useStore } from '@data/store'
import { calc, fmt$, fmtPct, fmtDate, ENTITY_TYPES } from '@data/calculations'

function TypeBadge({ type }) {
  const t = ENTITY_TYPES[type] || { color: '#7A756E', bg: '#1a1a24', label: type }
  return (
    <span
      className="entity-tag"
      style={{ color: t.color, backgroundColor: t.bg, borderColor: t.color + '30' }}
    >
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

function KPICard({ label, value, sub }) {
  return (
    <div className="vault-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value mt-1">{value}</div>
      {sub && <div className="font-mono text-[10px] text-marble-dim mt-1">{sub}</div>}
    </div>
  )
}

export default function CommandCenter({ onNavigate }) {
  const { state } = useStore()
  const { entities, flows, transactions } = state

  const netWorth = useMemo(() => calc.systemNetWorth(entities), [entities])
  const monthlyFlow = useMemo(() => calc.systemMonthlyFlow(entities), [entities])
  const annualFlow = useMemo(() => calc.systemAnnualFlow(entities), [entities])
  const velocity = useMemo(() => calc.wealthVelocity(netWorth, state.previousNetWorth), [netWorth, state.previousNetWorth])

  const waterfall = useMemo(() => calc.cashFlowWaterfall(entities), [entities])
  const maxCum = useMemo(() => Math.max(...waterfall.map(w => Math.abs(w.cumulative)), 1), [waterfall])

  const topPerformers = useMemo(() =>
    [...entities].sort((a, b) => calc.netFlow(b) - calc.netFlow(a)).slice(0, 5),
    [entities]
  )

  const alerts = useMemo(() => {
    const items = []
    for (const e of entities) {
      if (calc.netFlow(e) < 0) items.push({ entity: e, msg: `Negative cash flow: ${fmt$(calc.netFlow(e))}/mo` })
    }
    for (const e of entities) {
      const hasFlow = flows.some(f => f.fromEntityId === e.id || f.toEntityId === e.id)
      if (!hasFlow) items.push({ entity: e, msg: 'No connected flows' })
    }
    return items
  }, [entities, flows])

  const recentTxns = useMemo(() =>
    [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10),
    [transactions]
  )

  return (
    <div className="h-full overflow-y-auto p-3 md:p-5 space-y-3 md:space-y-5">
      <h1 className="module-header">Command Center</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
        <KPICard label="Net Worth" value={fmt$(netWorth)} sub={`Prev: ${fmt$(state.previousNetWorth)}`} />
        <KPICard label="Monthly Flow" value={fmt$(monthlyFlow)} sub={`${monthlyFlow >= 0 ? '▲' : '▼'} net`} />
        <KPICard label="Annual Run Rate" value={fmt$(annualFlow)} />
        <KPICard
          label="Wealth Velocity"
          value={`${velocity >= 0 ? '+' : ''}${velocity}%`}
          sub={velocity > 0 ? '▲ Growing' : velocity < 0 ? '▼ Declining' : '→ Stable'}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-3">
        <div className="md:col-span-2 vault-card">
          <div className="section-label mb-3">Wealth Waterfall</div>
          <svg viewBox="0 0 600 200" className="w-full" style={{ maxHeight: 200 }}>
            {waterfall.map((step, i) => {
              const barH = (Math.abs(step.value) / maxCum) * 140
              const y = step.value >= 0 ? 160 - barH : 160
              const x = (i / waterfall.length) * 560 + 20
              const w = Math.max((540 / waterfall.length) - 4, 8)
              return (
                <g key={i}>
                  <rect x={x} y={y} width={w} height={barH} fill={step.color} rx={1} opacity={0.85} />
                  <text x={x + w / 2} y={y - 4} textAnchor="middle" className="font-mono" fill="#7A756E" fontSize={8}>
                    {fmt$(step.value)}
                  </text>
                  <text x={x + w / 2} y={178} textAnchor="middle" className="font-mono" fill="#7A756E" fontSize={7}
                    transform={`rotate(-25, ${x + w / 2}, 178)`}>
                    {step.label.length > 12 ? step.label.slice(0, 12) + '…' : step.label}
                  </text>
                </g>
              )
            })}
            <line x1={20} y1={160} x2={580} y2={160} className="chart-axis" />
          </svg>
        </div>

        <div className="vault-card">
          <div className="section-label mb-3">Top Performers</div>
          <div className="space-y-2">
            {topPerformers.map(e => (
              <div key={e.id} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <TypeBadge type={e.type} />
                  <span className="font-mono text-[11px] text-marble truncate">{e.name}</span>
                </div>
                <span className="font-mono text-[11px] text-emerald-bright shrink-0">
                  {fmt$(calc.netFlow(e))}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-3">
        <div className="vault-card">
          <div className="section-label mb-3">System Alerts</div>
          {alerts.length === 0 ? (
            <div className="text-emerald-bright font-mono text-xs">✓ All Systems Operational</div>
          ) : (
            <div className="space-y-2">
              {alerts.map((a, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-crimson-bright text-xs mt-0.5">⚠</span>
                  <div>
                    <span className="font-mono text-[11px] text-marble">{a.entity.name}</span>
                    <span className="font-mono text-[10px] text-marble-dim ml-2">{a.msg}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-2 vault-card">
          <div className="section-label mb-3">Entity Grid</div>
          <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
            {entities.map(e => (
              <div
                key={e.id}
                onClick={() => onNavigate('entities')}
                className="vault-card cursor-pointer p-3 hover:border-border-gold"
              >
                <div className="flex items-center gap-2 mb-1">
                  <TypeBadge type={e.type} />
                  <HealthBadge score={calc.healthScore(e)} />
                </div>
                <div className="font-mono text-xs text-marble truncate">{e.name}</div>
                <div className="flex justify-between mt-1">
                  <span className="font-mono text-[10px] text-marble-dim">{fmt$(calc.entityNetWorth(e))}</span>
                  <span
                    className="font-mono text-[10px]"
                    style={{ color: calc.netFlow(e) >= 0 ? '#3DAA6A' : '#C44444' }}
                  >
                    {fmt$(calc.netFlow(e))}/mo
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="vault-card">
        <div className="section-label mb-3">Recent Activity</div>
        <div className="space-y-1">
          {recentTxns.map(t => {
            const entity = entities.find(e => e.id === t.entityId)
            const isCredit = t.type === 'credit'
            return (
              <div key={t.id} className="flex items-center justify-between py-1 border-b border-border/30 last:border-0">
                <div className="flex items-center gap-3 min-w-0">
                  <span style={{ color: isCredit ? '#3DAA6A' : '#C44444' }} className="text-xs">
                    {isCredit ? '▲' : '▼'}
                  </span>
                  <span className="font-mono text-[11px] text-marble-dim truncate">{entity?.name}</span>
                  <span className="font-mono text-[10px] text-marble-dim truncate">{t.description}</span>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span
                    className="font-mono text-[11px]"
                    style={{ color: isCredit ? '#3DAA6A' : '#C44444' }}
                  >
                    {isCredit ? '+' : '-'}{fmt$(t.amount)}
                  </span>
                  <span className="font-mono text-[10px] text-marble-dim">{fmtDate(t.date)}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
