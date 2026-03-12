import { useState, useMemo, useCallback } from 'react'
import { useStore } from '@data/store'
import { calc, fmt$, fmtPct, ENTITY_TYPES } from '@data/calculations'
import Features from '@comp/Features'

const TOPICS = [
  { id: 'structuring', icon: '⬡', title: 'Multi-Entity Structuring', desc: 'Liability isolation, charging order protection, and pass-through taxation.', tag: 'Interactive' },
  { id: 'trusts', icon: '◈', title: 'Trust Architecture', desc: 'Compare revocable, irrevocable, and dynasty trust strategies.', tag: 'Quiz' },
  { id: 'cashflow', icon: '⇌', title: 'Cash Flow Routing', desc: 'Optimize money movement through your entity structure.', tag: 'Live Data' },
  { id: 'protection', icon: '⛊', title: 'Asset Protection', desc: 'Risk matrix analysis and protection checklist.', tag: 'Assessment' },
  { id: 'generational', icon: '∞', title: 'Generational Planning', desc: 'Compound growth modeling across decades.', tag: 'Calculator' },
  { id: 'psychology', icon: '◎', title: 'Wealth Psychology', desc: 'Behavioral patterns and self-assessment.', tag: 'Assessment' }
]

export default function Education() {
  const [topic, setTopic] = useState(null)

  if (topic) {
    const Component = TOPIC_COMPONENTS[topic]
    return (
      <div className="h-full overflow-y-auto p-5">
        <button onClick={() => setTopic(null)} className="btn-ghost text-[10px] mb-4">← Back to Topics</button>
        <Component />
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto p-5 space-y-4">
      <h1 className="module-header">Education Hub</h1>
      <p className="font-body text-sm text-marble-dim italic">
        Interactive learning modules to deepen your understanding of wealth structuring strategies.
      </p>
      <Features
        items={TOPICS.map(t => ({ ...t, active: true, onClick: () => setTopic(t.id) }))}
        cols={3}
      />
    </div>
  )
}

function Structuring() {
  const [entities, setEntities] = useState([])
  const [nextType, setNextType] = useState('LLC')

  function addEntity() {
    setEntities(prev => [...prev, { id: Date.now(), type: nextType, name: `${ENTITY_TYPES[nextType]?.label || nextType} ${prev.length + 1}` }])
  }

  return (
    <div className="space-y-5">
      <h2 className="module-header text-sm">Multi-Entity Structuring</h2>
      <div className="vault-card">
        <p className="font-body text-sm text-marble leading-relaxed mb-3">
          A multi-entity structure isolates liability by creating legal barriers between operating businesses and asset-holding entities. Each LLC acts as a separate legal container — if one entity faces a lawsuit or creditor claim, the others remain protected through <strong className="text-gold">charging order protection</strong>. This means a creditor of one entity can only receive distributions that would normally flow to the debtor member; they cannot seize assets of sibling entities.
        </p>
        <p className="font-body text-sm text-marble leading-relaxed mb-3">
          Most multi-member LLCs and all S-Corps utilize <strong className="text-gold">pass-through taxation</strong>, where profits and losses flow through to the owners' personal tax returns rather than being taxed at the entity level. This avoids the double taxation inherent in C-Corps while maintaining the liability protections of the corporate form.
        </p>
        <p className="font-body text-sm text-marble leading-relaxed">
          A typical structure places a holding company at the center, with operating entities below and an individual or trust above. Management fees flow from operating entities to a management company, while distributions flow upward through the holding company to the trust or individual owner.
        </p>
      </div>

      <div className="vault-card">
        <div className="section-label mb-3">Interactive Hierarchy Builder</div>
        <div className="flex gap-2 mb-3">
          <select value={nextType} onChange={e => setNextType(e.target.value)} className="vault-select text-xs w-40">
            {Object.keys(ENTITY_TYPES).map(t => <option key={t} value={t}>{ENTITY_TYPES[t].label}</option>)}
          </select>
          <button onClick={addEntity} className="btn-gold text-[10px]">+ Add Entity</button>
        </div>

        <svg viewBox="0 0 500 250" className="w-full" style={{ maxHeight: 250 }}>
          {entities.map((e, i) => {
            const col = i % 4
            const row = Math.floor(i / 4)
            const x = 30 + col * 120
            const y = 20 + row * 70
            const et = ENTITY_TYPES[e.type] || { color: '#7A756E', label: e.type }
            return (
              <g key={e.id}>
                <rect x={x} y={y} width={100} height={50} rx={2} fill="#14141a" stroke={et.color} strokeWidth={1} />
                <rect x={x} y={y} width={100} height={3} fill={et.color} rx={1} />
                <text x={x + 50} y={y + 25} textAnchor="middle" fill={et.color} fontSize={8} className="font-mono">{et.label}</text>
                <text x={x + 50} y={y + 40} textAnchor="middle" fill="#D4CFC8" fontSize={9} className="font-mono">{e.name}</text>
              </g>
            )
          })}
          {entities.length === 0 && (
            <text x={250} y={125} textAnchor="middle" fill="#7A756E" fontSize={11} className="font-body italic">Add entities to build your structure</text>
          )}
        </svg>

        <div className="flex gap-4 mt-2 font-mono text-[10px] text-marble-dim">
          <span>{entities.length} entities</span>
          <span>Est. annual compliance: {fmt$(entities.length * 1200)}</span>
        </div>
      </div>
    </div>
  )
}

function Trusts() {
  const [quizStep, setQuizStep] = useState(0)
  const [answers, setAnswers] = useState([])
  const [result, setResult] = useState(null)

  const ATTRS = ['Control retained', 'Privacy from courts', 'Creditor protection', 'Estate tax reduction', 'Step-up in basis', 'Generation-skipping', 'Can be modified', 'Setup cost', 'Timeline to establish', 'Best for']
  const DATA = {
    Revocable:   ['✓', '◐', '✗', '✗', '✓', '✗', '✓', 'Low', '1–2 weeks', 'Probate avoidance'],
    Irrevocable: ['✗', '✓', '✓', '✓', '✗', '◐', '✗', 'Medium', '2–4 weeks', 'Asset protection'],
    Dynasty:     ['✗', '✓', '✓', '✓', '✗', '✓', '✗', 'High', '4–8 weeks', 'Multi-generational']
  }

  const QUIZ = [
    { q: 'How important is maintaining control?', opts: ['Very important', 'Somewhat', 'Not important'] },
    { q: 'Primary goal?', opts: ['Avoid probate', 'Protect assets', 'Multi-gen wealth'] },
    { q: 'Estate size?', opts: ['Under $5M', '$5M–$15M', 'Over $15M'] },
    { q: 'Comfort with irrevocability?', opts: ['Not comfortable', 'Open to it', 'Fully comfortable'] },
    { q: 'Time horizon?', opts: ['My lifetime', 'Next generation', 'Multiple generations'] }
  ]

  function answer(idx) {
    const newAnswers = [...answers, idx]
    setAnswers(newAnswers)
    if (quizStep < QUIZ.length - 1) {
      setQuizStep(quizStep + 1)
    } else {
      const revScore = newAnswers.reduce((s, a, i) => s + (i === 0 && a === 0 ? 3 : 0) + (i === 1 && a === 0 ? 3 : 0), 0)
      const irrevScore = newAnswers.reduce((s, a, i) => s + (i === 1 && a === 1 ? 3 : 0) + (i === 3 && a >= 1 ? 2 : 0), 0)
      const dynScore = newAnswers.reduce((s, a, i) => s + (i === 2 && a === 2 ? 3 : 0) + (i === 4 && a === 2 ? 3 : 0) + (i === 1 && a === 2 ? 2 : 0), 0)
      if (dynScore >= irrevScore && dynScore >= revScore) setResult('Dynasty')
      else if (irrevScore >= revScore) setResult('Irrevocable')
      else setResult('Revocable')
    }
  }

  const cellColor = (v) => v === '✓' ? '#3DAA6A' : v === '✗' ? '#C44444' : '#C9A84C'

  return (
    <div className="space-y-5">
      <h2 className="module-header text-sm">Trust Architecture</h2>

      <div className="vault-card overflow-x-auto">
        <div className="section-label mb-3">Comparison Matrix</div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Attribute</th>
              <th>Revocable</th>
              <th>Irrevocable</th>
              <th>Dynasty</th>
            </tr>
          </thead>
          <tbody>
            {ATTRS.map((attr, i) => (
              <tr key={i}>
                <td className="text-marble">{attr}</td>
                {['Revocable', 'Irrevocable', 'Dynasty'].map(col => (
                  <td key={col} style={{ color: cellColor(DATA[col][i]) }} className="text-center font-mono">
                    {DATA[col][i]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="vault-card">
        <div className="section-label mb-3">Which Trust Fits You?</div>
        {!result ? (
          <div>
            <div className="font-body text-sm text-marble mb-3">{QUIZ[quizStep].q}</div>
            <div className="flex flex-col gap-2">
              {QUIZ[quizStep].opts.map((opt, i) => (
                <button key={i} onClick={() => answer(i)} className="btn-ghost text-left py-2">
                  {opt}
                </button>
              ))}
            </div>
            <div className="font-mono text-[10px] text-marble-dim mt-2">
              Question {quizStep + 1} of {QUIZ.length}
            </div>
          </div>
        ) : (
          <div>
            <div className="font-display text-sm text-gold mb-2">Recommendation: {result} Trust</div>
            <p className="font-body text-sm text-marble-dim italic">
              {result === 'Revocable' && 'A revocable trust gives you maximum control and flexibility while avoiding probate. Ideal for estate sizes under the federal exemption threshold.'}
              {result === 'Irrevocable' && 'An irrevocable trust removes assets from your taxable estate and provides strong creditor protection. Consider this for significant asset protection needs.'}
              {result === 'Dynasty' && 'A dynasty trust preserves wealth across multiple generations, avoiding estate taxes at each generational transfer. Best for large estates with a long-term vision.'}
            </p>
            <button onClick={() => { setQuizStep(0); setAnswers([]); setResult(null) }} className="btn-ghost mt-3 text-[10px]">Retake Quiz</button>
          </div>
        )}
      </div>
    </div>
  )
}

function CashFlowRouting() {
  const { state } = useStore()
  const { entities, flows } = state
  const [revBoost, setRevBoost] = useState(0)

  const impacted = useMemo(() => {
    return entities.map(e => {
      const adjRev = (e.revenue || 0) * (1 + revBoost / 100)
      const adjFlow = adjRev - (e.expenses || 0)
      const origFlow = calc.netFlow(e)
      return { ...e, adjFlow, origFlow, delta: adjFlow - origFlow }
    })
  }, [entities, revBoost])

  return (
    <div className="space-y-5">
      <h2 className="module-header text-sm">Cash Flow Routing</h2>
      <div className="vault-card">
        <div className="section-label mb-3">Revenue Impact Simulator</div>
        <div className="flex items-center gap-3 mb-4">
          <label className="form-label mb-0">Revenue Change</label>
          <input
            type="range" min={-50} max={200} step={5} value={revBoost}
            onChange={e => setRevBoost(parseInt(e.target.value))}
            className="flex-1"
          />
          <span className="font-mono text-sm text-gold w-16 text-right">{revBoost >= 0 ? '+' : ''}{revBoost}%</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {impacted.filter(e => e.revenue > 0).map(e => (
            <div key={e.id} className="vault-card p-2">
              <div className="font-mono text-[11px] text-marble truncate">{e.name}</div>
              <div className="flex justify-between mt-1">
                <span className="font-mono text-[10px] text-marble-dim">
                  {fmt$(e.origFlow)} → {fmt$(e.adjFlow)}
                </span>
                <span
                  className="font-mono text-[10px]"
                  style={{ color: e.delta >= 0 ? '#3DAA6A' : '#C44444' }}
                >
                  {e.delta >= 0 ? '+' : ''}{fmt$(e.delta)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="vault-card">
        <div className="section-label mb-3">Current Flow Structure</div>
        <div className="space-y-1">
          {flows.map(f => {
            const from = entities.find(e => e.id === f.fromEntityId)
            const to = entities.find(e => e.id === f.toEntityId)
            return (
              <div key={f.id} className="flex items-center gap-2 font-mono text-[11px] text-marble-dim">
                <span className="text-marble">{from?.name || '?'}</span>
                <span className="text-gold">→</span>
                <span className="text-marble">{to?.name || '?'}</span>
                <span className="text-gold ml-auto">{fmt$(f.amount)}/mo</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function AssetProtection() {
  const { state, dispatch } = useStore()
  const { entities } = state
  const checklist = state.settings?.protectionChecklist || {}

  const CHECKS = [
    'Operating Agreement filed',
    'Separate bank accounts per entity',
    'Annual meeting minutes documented',
    'Insurance coverage reviewed',
    'Registered agent current',
    'No commingling of funds',
    'Entity veil properly maintained',
    'Succession plan in place'
  ]

  function toggleCheck(item) {
    dispatch({
      type: 'UPDATE_SETTINGS',
      payload: { protectionChecklist: { ...checklist, [item]: !checklist[item] } }
    })
  }

  const riskEntities = useMemo(() => {
    return entities.map(e => {
      const liabRatio = (e.assetValue || 0) > 0 ? (e.liabilities || 0) / e.assetValue : 0
      const flowSign = calc.netFlow(e) >= 0 ? 1 : 0
      return { ...e, liabRatio, flowSign }
    })
  }, [entities])

  return (
    <div className="space-y-5">
      <h2 className="module-header text-sm">Asset Protection</h2>

      <div className="vault-card">
        <div className="section-label mb-3">Risk Matrix</div>
        <svg viewBox="0 0 400 300" className="w-full" style={{ maxHeight: 300 }}>
          {/* Quadrants */}
          <rect x={50} y={20} width={160} height={120} fill="#1A3A2A" opacity={0.3} />
          <rect x={210} y={20} width={160} height={120} fill="#1a1500" opacity={0.3} />
          <rect x={50} y={140} width={160} height={120} fill="#1a1500" opacity={0.3} />
          <rect x={210} y={140} width={160} height={120} fill="#3A1010" opacity={0.3} />
          {/* Labels */}
          <text x={130} y={46} textAnchor="middle" fill="#3DAA6A" fontSize={9} className="font-mono">Safe</text>
          <text x={290} y={46} textAnchor="middle" fill="#C9A84C" fontSize={9} className="font-mono">Watch</text>
          <text x={130} y={166} textAnchor="middle" fill="#C9A84C" fontSize={9} className="font-mono">Vulnerable</text>
          <text x={290} y={166} textAnchor="middle" fill="#C44444" fontSize={9} className="font-mono">Critical</text>
          {/* Axes */}
          <line x1={50} y1={260} x2={370} y2={260} className="chart-axis" />
          <line x1={50} y1={20} x2={50} y2={260} className="chart-axis" />
          <text x={210} y={285} textAnchor="middle" fill="#7A756E" fontSize={8} className="font-mono">Leverage Ratio →</text>
          <text x={20} y={140} textAnchor="middle" fill="#7A756E" fontSize={8} className="font-mono" transform="rotate(-90,20,140)">Cash Flow →</text>
          {/* Entities */}
          {riskEntities.map(e => {
            const x = 50 + Math.min(e.liabRatio, 1) * 320
            const y = 260 - (e.flowSign * 240 + (1 - e.flowSign) * 40)
            const color = e.liabRatio > 0.5 && !e.flowSign ? '#C44444' : e.liabRatio > 0.5 ? '#C9A84C' : '#3DAA6A'
            return (
              <g key={e.id}>
                <circle cx={x} cy={y} r={6} fill={color} opacity={0.8} />
                <text x={x + 10} y={y + 3} fill="#D4CFC8" fontSize={8} className="font-mono">{e.name}</text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="vault-card">
        <div className="section-label mb-3">Protection Checklist</div>
        <div className="space-y-2">
          {CHECKS.map(item => (
            <div
              key={item}
              onClick={() => toggleCheck(item)}
              className="flex items-center gap-3 cursor-pointer py-1"
            >
              <div
                className="w-4 h-4 border rounded-vault flex items-center justify-center text-[10px] shrink-0"
                style={{
                  borderColor: checklist[item] ? '#3DAA6A' : '#2a2a3a',
                  backgroundColor: checklist[item] ? '#1A3A2A' : 'transparent',
                  color: '#3DAA6A'
                }}
              >
                {checklist[item] ? '✓' : ''}
              </div>
              <span className={`font-mono text-xs ${checklist[item] ? 'text-marble' : 'text-marble-dim'}`}>
                {item}
              </span>
            </div>
          ))}
        </div>
        <div className="font-mono text-[10px] text-marble-dim mt-3">
          {Object.values(checklist).filter(Boolean).length}/{CHECKS.length} completed
        </div>
      </div>
    </div>
  )
}

function GenerationalPlanning() {
  const [initial, setInitial] = useState(1000000)
  const [annual, setAnnual] = useState(50000)
  const [rate, setRate] = useState(7)
  const [years, setYears] = useState(30)

  const series = useMemo(() => {
    const data = []
    let withAdd = initial
    let withoutAdd = initial
    for (let y = 0; y <= years; y++) {
      data.push({ year: y, withAdd, withoutAdd })
      withAdd = withAdd * (1 + rate / 100) + annual
      withoutAdd = withoutAdd * (1 + rate / 100)
    }
    return data
  }, [initial, annual, rate, years])

  const maxVal = Math.max(...series.map(d => d.withAdd))
  const w = 560, h = 220
  const pad = { t: 20, r: 40, b: 30, l: 70 }
  const cw = w - pad.l - pad.r, ch = h - pad.t - pad.b

  const xScale = (yr) => pad.l + (yr / years) * cw
  const yScale = (val) => pad.t + ch - (val / maxVal) * ch

  return (
    <div className="space-y-5">
      <h2 className="module-header text-sm">Generational Planning</h2>

      <div className="vault-card">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
          <div>
            <div className="flex justify-between mb-1">
              <label className="form-label mb-0">Initial Assets</label>
              <span className="font-mono text-[11px] text-gold">{fmt$(initial)}</span>
            </div>
            <input type="range" min={0} max={10000000} step={100000} value={initial} onChange={e => setInitial(parseInt(e.target.value))} className="w-full" />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="form-label mb-0">Annual Addition</label>
              <span className="font-mono text-[11px] text-gold">{fmt$(annual)}</span>
            </div>
            <input type="range" min={0} max={500000} step={10000} value={annual} onChange={e => setAnnual(parseInt(e.target.value))} className="w-full" />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="form-label mb-0">Growth Rate</label>
              <span className="font-mono text-[11px] text-gold">{rate}%</span>
            </div>
            <input type="range" min={0} max={15} step={0.5} value={rate} onChange={e => setRate(parseFloat(e.target.value))} className="w-full" />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label className="form-label mb-0">Years</label>
              <span className="font-mono text-[11px] text-gold">{years} yr</span>
            </div>
            <input type="range" min={5} max={75} step={1} value={years} onChange={e => setYears(parseInt(e.target.value))} className="w-full" />
          </div>
        </div>
      </div>

      <div className="vault-card">
        <div className="section-label mb-3">Compound Growth Projection</div>
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ maxHeight: 240 }}>
          {[0, 0.25, 0.5, 0.75, 1].map(pct => (
            <g key={pct}>
              <line x1={pad.l} y1={pad.t + ch * (1 - pct)} x2={w - pad.r} y2={pad.t + ch * (1 - pct)} className="chart-grid-line" />
              <text x={pad.l - 6} y={pad.t + ch * (1 - pct) + 3} textAnchor="end" fill="#7A756E" fontSize={8} className="font-mono">
                {fmt$(maxVal * pct)}
              </text>
            </g>
          ))}

          {annual > 0 && (
            <path
              d={series.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(d.year)} ${yScale(d.withoutAdd)}`).join(' ')}
              fill="none" stroke="#7A756E" strokeWidth={1.5} strokeDasharray="4 4"
            />
          )}

          <path
            d={series.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(d.year)} ${yScale(d.withAdd)}`).join(' ')}
            fill="none" stroke="#C9A84C" strokeWidth={2}
          />

          <line x1={pad.l} y1={h - pad.b} x2={w - pad.r} y2={h - pad.b} className="chart-axis" />
          <line x1={pad.l} y1={pad.t} x2={pad.l} y2={h - pad.b} className="chart-axis" />

          {series.filter((_, i) => i % Math.max(1, Math.floor(years / 6)) === 0 || i === years).map(d => (
            <text key={d.year} x={xScale(d.year)} y={h - 8} textAnchor="middle" fill="#7A756E" fontSize={8} className="font-mono">
              Yr {d.year}
            </text>
          ))}
        </svg>

        <div className="flex gap-6 mt-2 font-mono text-[10px]">
          <span className="text-gold">— With additions: {fmt$(series[series.length - 1].withAdd)}</span>
          {annual > 0 && <span className="text-marble-dim">--- Without additions: {fmt$(series[series.length - 1].withoutAdd)}</span>}
        </div>
      </div>
    </div>
  )
}

function WealthPsychology() {
  const [sliders, setSliders] = useState({ timeHorizon: 50, riskTolerance: 50, delegation: 50, frugality: 50, complexity: 50 })
  const [archetype, setArchetype] = useState(null)

  function assess() {
    const { timeHorizon, riskTolerance, delegation, frugality, complexity } = sliders
    const score = timeHorizon * 0.15 + riskTolerance * 0.25 + delegation * 0.2 + frugality * 0.15 + complexity * 0.25
    if (score >= 70) setArchetype('Optimizer')
    else if (score >= 50) setArchetype('Builder')
    else if (score >= 30) setArchetype('Protector')
    else setArchetype('Delegator')
  }

  const ARCHETYPES = {
    Builder: { color: '#C9A84C', advice: 'You thrive on growing assets through active involvement. Focus on operational efficiency and resist the urge to over-diversify too early. Your hands-on approach is your greatest strength — channel it into systems that scale.' },
    Protector: { color: '#3DAA6A', advice: 'You prioritize preservation over growth. Build strong legal structures, maintain generous reserves, and focus on risk mitigation. Consider irrevocable trusts and conservative allocation strategies.' },
    Optimizer: { color: '#5B8DEF', advice: 'You love efficiency and finding the optimal path. Channel this into tax optimization, flow restructuring, and algorithmic approaches to wealth management. Be careful not to over-optimize at the expense of simplicity.' },
    Delegator: { color: '#E879F9', advice: 'You prefer to set direction and let trusted professionals execute. Invest in building a strong advisory team, clear governance documents, and automated systems. Your strength is strategic thinking — leverage it.' }
  }

  const LABELS = {
    timeHorizon: 'Time Horizon',
    riskTolerance: 'Risk Tolerance',
    delegation: 'Delegation Comfort',
    frugality: 'Frugality',
    complexity: 'Complexity Appetite'
  }

  return (
    <div className="space-y-5">
      <h2 className="module-header text-sm">Wealth Psychology</h2>

      <div className="vault-card">
        <p className="font-body text-sm text-marble leading-relaxed mb-3">
          How you relate to money psychologically has as much impact on long-term outcomes as your financial strategy. Research shows that <em className="text-gold">emotional decision-making</em> destroys more wealth than market downturns. Understanding your behavioral patterns is the first step toward aligning your structure with your nature.
        </p>
        <div className="border-l-2 border-gold pl-4 my-4">
          <p className="font-body text-sm text-gold italic">
            "The greatest threat to wealth preservation is not market volatility — it is the mismatch between an owner's temperament and their wealth structure."
          </p>
        </div>
        <p className="font-body text-sm text-marble leading-relaxed mb-3">
          Wealth psychology encompasses your relationship with risk, control, time, and delegation. Some builders need hands-on involvement; forcing them into passive structures leads to interference and poor outcomes. Some protectors need ironclad guarantees; pushing them toward aggressive growth creates anxiety that leads to panic selling.
        </p>
        <div className="border-l-2 border-gold pl-4 my-4">
          <p className="font-body text-sm text-gold italic">
            "Align your structure to your nature, not the other way around."
          </p>
        </div>
        <p className="font-body text-sm text-marble leading-relaxed">
          The key is honest self-assessment followed by structural alignment. A frugal builder doesn't need the same trust architecture as a delegating optimizer. Your wealth structure should feel like a natural extension of how you already think about money — not a foreign system imposed from outside.
        </p>
      </div>

      <div className="vault-card">
        <div className="section-label mb-3">Self-Assessment</div>
        <div className="space-y-4">
          {Object.entries(sliders).map(([key, val]) => (
            <div key={key}>
              <div className="flex justify-between mb-1">
                <label className="form-label mb-0">{LABELS[key]}</label>
                <span className="font-mono text-[11px] text-gold">{val}</span>
              </div>
              <input
                type="range" min={0} max={100} step={5} value={val}
                onChange={e => setSliders(prev => ({ ...prev, [key]: parseInt(e.target.value) }))}
                className="w-full"
              />
            </div>
          ))}
        </div>
        <button onClick={assess} className="btn-gold mt-4 w-full">Assess</button>

        {archetype && ARCHETYPES[archetype] && (
          <div className="mt-4 vault-card" style={{ borderColor: ARCHETYPES[archetype].color + '50' }}>
            <div className="font-display text-sm tracking-wider mb-2" style={{ color: ARCHETYPES[archetype].color }}>
              Your Archetype: {archetype}
            </div>
            <p className="font-body text-sm text-marble-dim italic leading-relaxed">
              {ARCHETYPES[archetype].advice}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

const TOPIC_COMPONENTS = {
  structuring: Structuring,
  trusts: Trusts,
  cashflow: CashFlowRouting,
  protection: AssetProtection,
  generational: GenerationalPlanning,
  psychology: WealthPsychology
}
