import { useStore }                      from "@store/index.jsx";
import { calc, fmt$, fmtDate }           from "@engine/calculations.js";
import { TypeBadge, HealthBadge, StatCard } from "@components/shared.jsx";

export default function CommandCenter({ onNavigate }) {
  const { state }    = useStore();
  const { entities, transactions, flows } = state;

  const netWorth    = calc.systemNetWorth(entities);
  const monthlyFlow = calc.systemMonthlyFlow(entities);
  const velocity    = calc.wealthVelocity(netWorth, state.previousNetWorth || netWorth * 0.97);

  const topEntities = [...entities]
    .filter((e) => e.revenue > 0)
    .sort((a, b) => calc.netFlow(b) - calc.netFlow(a))
    .slice(0, 4);

  const alerts = entities.filter((e) =>
    (e.revenue > 0 && calc.netFlow(e) < 0) ||
    (e.revenue > 0 && !flows.some((f) => f.fromEntityId === e.id || f.toEntityId === e.id))
  );

  const recent = transactions.slice(0, 8);

  return (
    <div className="h-full overflow-y-auto p-7 animate-fade-up">
      <div className="module-header">◈ Command Center</div>

      {/* KPI row */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        <StatCard label="System Net Worth"  value={fmt$(netWorth)}    sub="across all entities" color={netWorth >= 0 ? "#3DAA6A" : "#C44444"} accent />
        <StatCard label="Monthly Cash Flow" value={fmt$(monthlyFlow)} sub="net after expenses"  color={monthlyFlow >= 0 ? "#3DAA6A" : "#C44444"} accent />
        <StatCard label="Wealth Velocity"   value={`${velocity}%`}    sub="vs prior period"     color={parseFloat(velocity) >= 0 ? "#3DAA6A" : "#C44444"} accent />
      </div>

      {/* Mid row */}
      <div className="grid grid-cols-2 gap-4 mb-5">

        {/* Top performers */}
        <div className="vault-card">
          <p className="section-label">Top Performers</p>
          {topEntities.length === 0 && (
            <p className="text-marble-dim italic text-sm">No revenue-generating entities.</p>
          )}
          {topEntities.map((e, i) => {
            const net = calc.netFlow(e);
            return (
              <div key={e.id} className="flex justify-between items-center py-2.5 border-b border-border last:border-0">
                <div className="flex items-center gap-3">
                  <span className="font-display text-[10px] text-marble-dim">0{i + 1}</span>
                  <div>
                    <p className="font-display text-[11px] text-cream mb-1">{e.name}</p>
                    <TypeBadge type={e.type} />
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[15px]" style={{ color: net >= 0 ? "#3DAA6A" : "#C44444" }}>{fmt$(net)}</p>
                  <p className="text-[11px] text-marble-dim">/mo</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* System health */}
        <div className="vault-card">
          <p className={`section-label ${alerts.length ? "text-crimson-bright" : ""}`}>
            {alerts.length ? `⚠ ${alerts.length} Alert${alerts.length > 1 ? "s" : ""}` : "System Health"}
          </p>
          {alerts.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-3xl text-border-gold mb-2">◈</p>
              <p className="font-display text-[10px] tracking-[0.2em] uppercase text-emerald-bright">All Systems Operational</p>
            </div>
          ) : alerts.map((e) => (
            <div key={e.id} className="flex justify-between py-2 border-b border-border last:border-0">
              <p className="text-[13px] text-marble">{e.name}</p>
              <span className="font-mono text-[11px] text-crimson-bright">
                {calc.netFlow(e) < 0 ? "Cash Negative" : "No Flows"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Entity grid */}
      <div className="vault-card mb-5">
        <div className="flex justify-between items-center mb-4">
          <p className="section-label mb-0">All Entities</p>
          <button className="btn-ghost text-[9px] py-1 px-3" onClick={() => onNavigate("entities")}>
            Manage →
          </button>
        </div>
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))" }}>
          {entities.map((e) => {
            const net   = calc.netFlow(e);
            const score = calc.healthScore(e);
            return (
              <div key={e.id}
                className="p-3 bg-deep border border-border rounded-vault cursor-pointer transition-all duration-150 hover:border-border-gold"
                onClick={() => onNavigate("entities")}
              >
                <div className="flex justify-between mb-2">
                  <TypeBadge type={e.type} />
                  <HealthBadge score={score} />
                </div>
                <p className="font-display text-[11px] text-cream mb-1 truncate">{e.name}</p>
                <p className="font-mono text-[13px]" style={{ color: net >= 0 ? "#3DAA6A" : "#C44444" }}>
                  {fmt$(net)}<span className="text-[10px] text-marble-dim">/mo</span>
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Activity feed */}
      <div className="vault-card">
        <div className="flex justify-between items-center mb-4">
          <p className="section-label mb-0">Recent Activity</p>
          <button className="btn-ghost text-[9px] py-1 px-3" onClick={() => onNavigate("ledger")}>
            Full Ledger →
          </button>
        </div>
        {recent.length === 0 && (
          <p className="text-marble-dim italic text-sm">No transactions recorded yet.</p>
        )}
        {recent.map((tx) => {
          const ent = entities.find((e) => e.id === tx.entityId);
          const isC = tx.type === "credit";
          return (
            <div key={tx.id} className="flex justify-between items-center py-2 border-b border-border last:border-0">
              <div className="flex gap-3 items-center">
                <span style={{ color: isC ? "#3DAA6A" : "#C44444" }}>{isC ? "▲" : "▼"}</span>
                <div>
                  <p className="text-[13px] text-marble">{tx.description}</p>
                  <p className="text-[11px] text-marble-dim">{ent?.name || "—"} · {fmtDate(tx.date)}</p>
                </div>
              </div>
              <span className="font-mono text-[13px]" style={{ color: isC ? "#3DAA6A" : "#C44444" }}>
                {isC ? "+" : "-"}{fmt$(tx.amount)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
