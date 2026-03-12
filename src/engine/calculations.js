// ─────────────────────────────────────────────────────────────────────────────
//  DURWOOD STUDIOS OS — Calculation Engine
// ─────────────────────────────────────────────────────────────────────────────

export const ENTITY_TYPES = {
  "LLC":                { color: "#C9A84C", bg: "#2A1E00", label: "LLC" },
  "S-Corp":             { color: "#7AB8C9", bg: "#001A2A", label: "S-Corp" },
  "C-Corp":             { color: "#9A7AC9", bg: "#1A002A", label: "C-Corp" },
  "Holding":            { color: "#C97A3D", bg: "#2A1000", label: "Holding" },
  "Management":         { color: "#C97AA0", bg: "#2A0018", label: "Mgmt Co" },
  "Trust-Revocable":    { color: "#3DAA6A", bg: "#001A10", label: "Rev. Trust" },
  "Trust-Irrevocable":  { color: "#3D8AAA", bg: "#001018", label: "Irrev. Trust" },
  "Trust-Dynasty":      { color: "#AA3D6A", bg: "#1A0010", label: "Dynasty Trust" },
  "Individual":         { color: "#D4CFC8", bg: "#1A1A1A", label: "Individual" },
};

export const FLOW_TYPES = {
  "management-fee":         { color: "#C97AA0", label: "Mgmt Fee" },
  "distribution":           { color: "#C9A84C", label: "Distribution" },
  "salary":                 { color: "#7AB8C9", label: "Salary" },
  "loan":                   { color: "#AA7A3D", label: "Loan" },
  "expense-reimbursement":  { color: "#7A9AC9", label: "Reimb." },
  "capital-contribution":   { color: "#3DAA6A", label: "Capital" },
  "owner-draw":             { color: "#C93D3D", label: "Owner Draw" },
};

// ── Formatters ────────────────────────────────────────────────────────────────
export const fmt$ = (n) => {
  const v   = n ?? 0;
  const abs = Math.abs(v);
  const s   = abs >= 1_000_000 ? `$${(abs / 1_000_000).toFixed(2)}M`
            : abs >= 1_000     ? `$${(abs / 1_000).toFixed(1)}K`
            : `$${abs.toFixed(0)}`;
  return v < 0 ? `-${s}` : s;
};

export const fmtPct  = (n) => `${((n ?? 0) * 100).toFixed(1)}%`;
export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export const iso   = () => new Date().toISOString();
export const uuid  = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
export const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

// ── Calculation Engine ────────────────────────────────────────────────────────
export const calc = {
  netFlow: (e) => (e.revenue ?? 0) - (e.expenses ?? 0),

  healthScore: (e) => {
    const net          = calc.netFlow(e);
    const rev          = e.revenue || 1;
    const profitMargin = clamp(net / rev, 0, 1);
    const reserveRatio = clamp(((e.revenue ?? 0) * (e.reserveRate ?? 0)) / (e.expenses || 1), 0, 1);
    const liabRatio    = clamp((e.liabilities ?? 0) / (e.assetValue || 1), 0, 1);
    return Math.round(profitMargin * 40 + reserveRatio * 30 + (1 - liabRatio) * 30);
  },

  systemNetWorth:    (entities) =>
    entities.reduce((s, e) => s + (e.assetValue ?? 0) - (e.liabilities ?? 0), 0),

  systemMonthlyFlow: (entities) =>
    entities.reduce((s, e) => s + calc.netFlow(e), 0),

  wealthVelocity: (cur, prev) =>
    prev ? (((cur - prev) / Math.abs(prev)) * 100).toFixed(2) : "0.00",

  compound: (principal, rate, years) =>
    principal * Math.pow(1 + rate, years),

  monteCarlo: (entity, years = 5, iterations = 500) => {
    const results = [];
    for (let i = 0; i < iterations; i++) {
      const variance  = 1 + (Math.random() * 0.30 - 0.15);
      const adjNet    = calc.netFlow(entity) * variance;
      const projected = (entity.assetValue ?? 0) + adjNet * 12 * years;
      results.push(projected);
    }
    results.sort((a, b) => a - b);
    return {
      p10: results[Math.floor(iterations * 0.10)],
      p50: results[Math.floor(iterations * 0.50)],
      p90: results[Math.floor(iterations * 0.90)],
    };
  },
};
