import { useState, useMemo, useCallback } from 'react'
import { useStore } from '@data/store'
import { calc, fmt$, fmtPct, ENTITY_TYPES } from '@data/calculations'

export default function Scenarios() {
  const { state } = useStore()
  const { entities } = state

  const [entityId, setEntityId] = useState(entities[0]?.id || '')
  const [revAdj, setRevAdj] = useState(0)
  const [expAdj, setExpAdj] = useState(0)
  const [years, setYears] = useState(10)
  const [growthRate, setGrowthRate] = useState(0.06)
  const [discountRate, setDiscountRate] = useState(0.03)
  const [hasRun, setHasRun] = useState(false)

  const entity = entities.find(e => e.id === entityId)

  const handleRun = useCallback(() => setHasRun(true), [])
  const handleReset = useCallback(() => {
    setRevAdj(0)
    setExpAdj(0)
    setYears(10)
    setGrowthRate(0.06)
    setDiscountRate(0.03)
    setHasRun(false)
  }, [])

  const projection = useMemo(() => {
    if (!entity || !hasRun) return null
    return calc.projectionSeries(entity, years, revAdj, expAdj)
  }, [entity, years, revAdj, expAdj, hasRun])

  const baseline = useMemo(() => {
    if (!entity || !hasRun) return null
    return calc.projectionSeries(entity, years, 0, 0)
  }, [entity, years, hasRun])

  const mc = useMemo(() => {
    if (!entity || !hasRun) return null
    return calc.monteCarlo(entity, years)
  }, [entity, years, hasRun])

  const delta = useMemo(() => {
    if (!projection || !baseline) return null
    const projEnd = projection[projection.length - 1].value
    const baseEnd = baseline[baseline.length - 1].value
    return {
      projected: projEnd,
      baseline: baseEnd,
      difference: projEnd - baseEnd,
      percentChange: baseEnd !== 0 ? ((projEnd - baseEnd) / Math.abs(baseEnd)) * 100 : 0
    }
  }, [projection, baseline])

  const maxRevSlider = entity ? Math.max(entity.revenue * 4, 10000) : 100000
  const maxExpSlider = entity ? Math.max(entity.expenses * 4, 10000) : 100000

  return (
    <div className="flex flex-col md:flex-row h-full overflow-hidden">
      {/* Controls */}
      <div className="w-full md:w-[360px] border-b md:border-b-0 md:border-r border-border/50 bg-deep overflow-y-auto p-3 md:p-4 space-y-3 md:space-y-4 shrink-0 max-h-[45vh] md:max-h-none">
        <h2 className="module-header text-sm">Scenario Engine</h2>

        <div className="form-group">
          <label className="form-label">Entity</label>
          <select
            value={entityId}
            onChange={e => { setEntityId(e.target.value); setHasRun(false) }}
            className="vault-select text-xs"
          >
            {entities.map(e => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
        </div>

        {entity && (
          <>
            <div className="gold-rule" />

            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-baseline mb-1">
                  <label className="form-label mb-0">Revenue Adjustment</label>
                  <span className="font-mono text-[11px] text-gold">{revAdj >= 0 ? '+' : ''}{(revAdj * 100).toFixed(0)}%</span>
                </div>
                <div className="font-mono text-[10px] text-marble-dim mb-1">
                  {fmt$((entity.revenue || 0) * (1 + revAdj))}/mo
                </div>
                <input
                  type="range" min={-1} max={3} step={0.05} value={revAdj}
                  onChange={e => setRevAdj(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex justify-between items-baseline mb-1">
                  <label className="form-label mb-0">Expense Adjustment</label>
                  <span className="font-mono text-[11px] text-gold">{expAdj >= 0 ? '+' : ''}{(expAdj * 100).toFixed(0)}%</span>
                </div>
                <div className="font-mono text-[10px] text-marble-dim mb-1">
                  {fmt$((entity.expenses || 0) * (1 + expAdj))}/mo
                </div>
                <input
                  type="range" min={-1} max={3} step={0.05} value={expAdj}
                  onChange={e => setExpAdj(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex justify-between items-baseline mb-1">
                  <label className="form-label mb-0">Projection Years</label>
                  <span className="font-mono text-[11px] text-gold">{years} yr</span>
                </div>
                <input
                  type="range" min={1} max={30} step={1} value={years}
                  onChange={e => setYears(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label">Growth Rate</label>
                  <input
                    type="number" value={(growthRate * 100).toFixed(1)} step={0.5}
                    onChange={e => setGrowthRate(parseFloat(e.target.value) / 100 || 0)}
                    className="vault-input text-xs"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Discount Rate</label>
                  <input
                    type="number" value={(discountRate * 100).toFixed(1)} step={0.5}
                    onChange={e => setDiscountRate(parseFloat(e.target.value) / 100 || 0)}
                    className="vault-input text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={handleRun} className="btn-gold flex-1">Run Simulation</button>
              <button onClick={handleReset} className="btn-ghost">Reset</button>
            </div>
          </>
        )}
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto p-3 md:p-5 space-y-3 md:space-y-4">
        {!hasRun ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-gold text-3xl mb-3">◇</div>
              <div className="font-display text-sm tracking-wider text-marble-dim">
                Configure parameters and run simulation
              </div>
            </div>
          </div>
        ) : entity && projection && baseline && mc && delta ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-3">
              <div className="vault-card p-3">
                <div className="stat-label">Projected Value ({years}yr)</div>
                <div className="stat-value text-base mt-1">{fmt$(delta.projected)}</div>
              </div>
              <div className="vault-card p-3">
                <div className="stat-label">Baseline Value</div>
                <div className="stat-value text-base mt-1">{fmt$(delta.baseline)}</div>
              </div>
              <div className="vault-card p-3">
                <div className="stat-label">Delta</div>
                <div className="stat-value text-base mt-1" style={{ color: delta.difference >= 0 ? '#3DAA6A' : '#C44444' }}>
                  {delta.difference >= 0 ? '+' : ''}{fmt$(delta.difference)}
                  <span className="text-xs ml-1">({delta.percentChange.toFixed(1)}%)</span>
                </div>
              </div>
            </div>

            {/* Projection Chart */}
            <div className="vault-card">
              <div className="section-label mb-3">Projection Chart</div>
              <ProjectionSVG baseline={baseline} scenario={projection} years={years} />
            </div>

            {/* Monte Carlo */}
            <div className="vault-card">
              <div className="section-label mb-3">Monte Carlo Simulation ({years}yr, 500 runs)</div>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="vault-card p-3 text-center">
                  <div className="font-mono text-[10px] text-crimson-bright">P10 (Bear)</div>
                  <div className="font-mono text-lg text-marble">{fmt$(mc.p10)}</div>
                </div>
                <div className="vault-card p-3 text-center">
                  <div className="font-mono text-[10px] text-gold">P50 (Base)</div>
                  <div className="font-mono text-lg text-marble">{fmt$(mc.p50)}</div>
                </div>
                <div className="vault-card p-3 text-center">
                  <div className="font-mono text-[10px] text-emerald-bright">P90 (Bull)</div>
                  <div className="font-mono text-lg text-marble">{fmt$(mc.p90)}</div>
                </div>
              </div>
              <MonteCarloBar mc={mc} />
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}

function ProjectionSVG({ baseline, scenario, years }) {
  const w = 560
  const h = 200
  const pad = { t: 20, r: 40, b: 30, l: 60 }
  const cw = w - pad.l - pad.r
  const ch = h - pad.t - pad.b

  const allValues = [...baseline.map(d => d.value), ...scenario.map(d => d.value)]
  const minV = Math.min(...allValues)
  const maxV = Math.max(...allValues)
  const range = maxV - minV || 1

  const xScale = (year) => pad.l + (year / years) * cw
  const yScale = (val) => pad.t + ch - ((val - minV) / range) * ch

  const toPath = (series) =>
    series.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(d.year)} ${yScale(d.value)}`).join(' ')

  const gridLines = 4
  const gridValues = Array.from({ length: gridLines + 1 }, (_, i) => minV + (range / gridLines) * i)

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ maxHeight: 220 }}>
      {/* Grid */}
      {gridValues.map((v, i) => (
        <g key={i}>
          <line x1={pad.l} y1={yScale(v)} x2={w - pad.r} y2={yScale(v)} className="chart-grid-line" />
          <text x={pad.l - 6} y={yScale(v) + 3} textAnchor="end" fill="#7A756E" fontSize={8} className="font-mono">
            {fmt$(v)}
          </text>
        </g>
      ))}

      {/* X axis labels */}
      {scenario.filter((_, i) => i % Math.max(1, Math.floor(years / 6)) === 0 || i === years).map(d => (
        <text key={d.year} x={xScale(d.year)} y={h - 8} textAnchor="middle" fill="#7A756E" fontSize={8} className="font-mono">
          Yr {d.year}
        </text>
      ))}

      {/* Axes */}
      <line x1={pad.l} y1={pad.t} x2={pad.l} y2={h - pad.b} className="chart-axis" />
      <line x1={pad.l} y1={h - pad.b} x2={w - pad.r} y2={h - pad.b} className="chart-axis" />

      {/* Baseline line */}
      <path d={toPath(baseline)} fill="none" stroke="#7A756E" strokeWidth={1.5} strokeDasharray="4 4" />

      {/* Scenario line */}
      <path d={toPath(scenario)} fill="none" stroke="#C9A84C" strokeWidth={2} />

      {/* Dots */}
      {scenario.map(d => (
        <circle key={d.year} cx={xScale(d.year)} cy={yScale(d.value)} r={3} fill="#C9A84C" />
      ))}
      {baseline.map(d => (
        <circle key={d.year} cx={xScale(d.year)} cy={yScale(d.value)} r={2} fill="#7A756E" />
      ))}

      {/* Legend */}
      <line x1={w - pad.r - 120} y1={12} x2={w - pad.r - 100} y2={12} stroke="#C9A84C" strokeWidth={2} />
      <text x={w - pad.r - 96} y={15} fill="#C9A84C" fontSize={8} className="font-mono">Scenario</text>
      <line x1={w - pad.r - 60} y1={12} x2={w - pad.r - 40} y2={12} stroke="#7A756E" strokeWidth={1.5} strokeDasharray="4 4" />
      <text x={w - pad.r - 36} y={15} fill="#7A756E" fontSize={8} className="font-mono">Current</text>
    </svg>
  )
}

function MonteCarloBar({ mc }) {
  const range = mc.max - mc.min || 1
  const p10Pos = ((mc.p10 - mc.min) / range) * 100
  const p50Pos = ((mc.p50 - mc.min) / range) * 100
  const p90Pos = ((mc.p90 - mc.min) / range) * 100

  return (
    <div className="relative w-full h-7 rounded-vault overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to right, #C44444 0%, #C9A84C 50%, #3DAA6A 100%)`
        }}
      />
      {/* P10 marker */}
      <div
        className="absolute top-0 h-full w-px bg-white/60"
        style={{ left: `${p10Pos}%` }}
      />
      {/* P50 marker (median) */}
      <div
        className="absolute top-0 h-full w-0.5 bg-gold"
        style={{ left: `${p50Pos}%`, boxShadow: '0 0 8px rgba(201,168,76,.5)' }}
      />
      {/* P90 marker */}
      <div
        className="absolute top-0 h-full w-px bg-white/60"
        style={{ left: `${p90Pos}%` }}
      />
      <div className="absolute -bottom-4 font-mono text-[8px] text-marble-dim" style={{ left: `${p10Pos}%`, transform: 'translateX(-50%)' }}>
        P10
      </div>
      <div className="absolute -bottom-4 font-mono text-[8px] text-gold" style={{ left: `${p50Pos}%`, transform: 'translateX(-50%)' }}>
        P50
      </div>
      <div className="absolute -bottom-4 font-mono text-[8px] text-marble-dim" style={{ left: `${p90Pos}%`, transform: 'translateX(-50%)' }}>
        P90
      </div>
    </div>
  )
}
