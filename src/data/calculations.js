export const ENTITY_TYPES = {
  'LLC':                { color: '#C9A84C', bg: '#1a1500', label: 'LLC' },
  'S-Corp':             { color: '#E2C47A', bg: '#1a1500', label: 'S-Corp' },
  'C-Corp':             { color: '#8B6914', bg: '#1a1500', label: 'C-Corp' },
  'Holding':            { color: '#3DAA6A', bg: '#0f2a1a', label: 'Holding' },
  'Management':         { color: '#5B8DEF', bg: '#0f1a2a', label: 'Management' },
  'Trust-Revocable':    { color: '#A78BFA', bg: '#1a102a', label: 'Revocable Trust' },
  'Trust-Irrevocable':  { color: '#C084FC', bg: '#1a102a', label: 'Irrevocable Trust' },
  'Trust-Dynasty':      { color: '#E879F9', bg: '#1a102a', label: 'Dynasty Trust' },
  'Individual':         { color: '#F0EBE2', bg: '#1a1a24', label: 'Individual' },
  'Real-Estate':        { color: '#F59E0B', bg: '#1a1500', label: 'Real Estate' },
  'Investment':         { color: '#10B981', bg: '#0f2a1a', label: 'Investment' }
}

export const FLOW_TYPES = {
  'management-fee':        { color: '#5B8DEF', label: 'Management Fee' },
  'distribution':          { color: '#3DAA6A', label: 'Distribution' },
  'salary':                { color: '#F59E0B', label: 'Salary' },
  'loan':                  { color: '#C084FC', label: 'Loan' },
  'expense-reimbursement': { color: '#F0EBE2', label: 'Expense Reimbursement' },
  'capital-contribution':  { color: '#E879F9', label: 'Capital Contribution' },
  'owner-draw':            { color: '#C44444', label: 'Owner Draw' }
}

export function fmt$(n) {
  if (n == null || isNaN(n)) return '$0'
  const abs = Math.abs(n)
  const sign = n < 0 ? '-' : ''
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(0)}K`
  return `${sign}$${abs.toFixed(0)}`
}

export function fmtPct(n) {
  if (n == null || isNaN(n)) return '0%'
  return `${(n * 100).toFixed(1)}%`
}

export function fmtDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function uuid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

export function iso() {
  return new Date().toISOString()
}

export function clamp(v, min, max) {
  return Math.min(Math.max(v, min), max)
}

export const calc = {
  netFlow(e) {
    return (e.revenue || 0) - (e.expenses || 0)
  },

  grossProfit(e) {
    return this.netFlow(e)
  },

  profitMargin(e) {
    const rev = e.revenue || 0
    if (rev === 0) return 0
    return this.netFlow(e) / rev
  },

  healthScore(e) {
    const margin = this.profitMargin(e)
    const reserveRatio = (e.reserveRate || 0)
    const liabRatio = (e.assetValue || 0) > 0 ? (e.liabilities || 0) / e.assetValue : 1
    const score = (clamp(margin, -1, 1) + 1) / 2 * 40 +
                  clamp(reserveRatio, 0, 1) * 30 +
                  clamp(1 - liabRatio, 0, 1) * 30
    return clamp(Math.round(score), 0, 100)
  },

  entityNetWorth(e) {
    return (e.assetValue || 0) - (e.liabilities || 0)
  },

  entityROI(e) {
    const av = e.assetValue || 0
    if (av === 0) return 0
    return (this.netFlow(e) * 12) / av
  },

  timeToDouble(e) {
    const monthly = this.netFlow(e)
    if (monthly <= 0) return Infinity
    return (e.assetValue || 0) / (monthly * 12)
  },

  systemNetWorth(entities) {
    return (entities || []).reduce((sum, e) => sum + this.entityNetWorth(e), 0)
  },

  systemMonthlyFlow(entities) {
    return (entities || []).reduce((sum, e) => sum + this.netFlow(e), 0)
  },

  systemAnnualFlow(entities) {
    return this.systemMonthlyFlow(entities) * 12
  },

  wealthVelocity(cur, prev) {
    if (!prev || prev === 0) return 0
    return parseFloat((((cur - prev) / Math.abs(prev)) * 100).toFixed(2))
  },

  compound(principal, rate, years) {
    return principal * Math.pow(1 + rate, years)
  },

  monteCarlo(entity, years = 5, n = 500) {
    const baseMonthly = this.netFlow(entity)
    const baseAsset = entity.assetValue || 0
    const results = []
    for (let i = 0; i < n; i++) {
      let value = baseAsset
      for (let y = 0; y < years; y++) {
        const variance = 1 + (Math.random() * 0.30 - 0.15)
        value += baseMonthly * 12 * variance
        value *= (1 + (Math.random() * 0.10 - 0.02))
      }
      results.push(value)
    }
    results.sort((a, b) => a - b)
    const p10 = results[Math.floor(n * 0.1)]
    const p50 = results[Math.floor(n * 0.5)]
    const p90 = results[Math.floor(n * 0.9)]
    const mean = results.reduce((s, v) => s + v, 0) / n
    const min = results[0]
    const max = results[n - 1]
    return { p10, p50, p90, mean, min, max }
  },

  projectionSeries(entity, years, revAdj = 0, expAdj = 0) {
    const series = []
    const baseRev = (entity.revenue || 0) * (1 + revAdj)
    const baseExp = (entity.expenses || 0) * (1 + expAdj)
    let value = entity.assetValue || 0
    series.push({ year: 0, value })
    for (let y = 1; y <= years; y++) {
      value += (baseRev - baseExp) * 12
      series.push({ year: y, value })
    }
    return series
  },

  cashFlowWaterfall(entities) {
    const steps = []
    let cumulative = 0
    const sorted = [...(entities || [])].sort((a, b) => this.netFlow(b) - this.netFlow(a))
    for (const e of sorted) {
      const nf = this.netFlow(e)
      cumulative += nf
      steps.push({
        label: e.name,
        value: nf,
        cumulative,
        color: nf >= 0 ? '#3DAA6A' : '#C44444'
      })
    }
    return steps
  },

  fmt$: fmt$,
  fmtPct: fmtPct,
  fmtDate: fmtDate
}

export default calc
