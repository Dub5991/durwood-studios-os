import { useState } from "react";
import { useStore }                                          from "@store/index.jsx";
import { calc, fmt$, fmtPct, fmtDate, FLOW_TYPES }         from "@engine/calculations.js";
import { TypeBadge, HealthBadge, EntityForm, FlowForm }     from "@components/shared.jsx";

export default function EntityManager() {
  const { state, dispatch } = useStore();
  const { entities, flows, transactions } = state;

  const [selected,   setSelected]   = useState(null);
  const [showEntity, setShowEntity] = useState(false);
  const [showFlow,   setShowFlow]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [search,     setSearch]     = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const filtered = entities.filter((e) => {
    const matchName = e.name.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "all" || e.type === typeFilter;
    return matchName && matchType;
  });

  const sel    = entities.find((e) => e.id === selected);
  const selIn  = sel ? flows.filter((f) => f.toEntityId   === sel.id) : [];
  const selOut = sel ? flows.filter((f) => f.fromEntityId === sel.id) : [];
  const selTx  = sel ? transactions.filter((t) => t.entityId === sel.id).slice(0, 15) : [];

  const Row = ({ label, value }) => (
    <div className="flex justify-between py-1.5 border-b border-border last:border-0">
      <span className="text-[13px] text-marble-dim">{label}</span>
      <span className="font-mono text-[13px] text-marble">{value}</span>
    </div>
  );

  return (
    <div className="h-full grid overflow-hidden" style={{ gridTemplateColumns: "300px 1fr" }}>

      {/* ── Left list ── */}
      <div className="border-r border-border flex flex-col overflow-hidden">
        <div className="p-5 border-b border-border flex-shrink-0">
          <div className="module-header">◈ Entity Manager</div>
          <div className="flex gap-2 mb-3">
            <input className="vault-input flex-1 text-sm" value={search}
              onChange={(e) => setSearch(e.target.value)} placeholder="Search…" />
            <button className="btn-gold text-[9px] px-3 py-1.5 whitespace-nowrap"
              onClick={() => { setEditTarget(null); setShowEntity(true); }}>
              + New
            </button>
          </div>
          <select className="vault-select text-xs" value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="all">All Types</option>
            {["LLC","S-Corp","C-Corp","Holding","Management","Trust-Revocable","Trust-Irrevocable","Trust-Dynasty","Individual"]
              .map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filtered.map((e) => {
            const net  = calc.netFlow(e);
            const isSel = selected === e.id;
            return (
              <button key={e.id} onClick={() => setSelected(isSel ? null : e.id)}
                className={`w-full text-left p-3 rounded-vault border transition-all duration-150 ${
                  isSel ? "border-border-gold bg-gold-dim" : "border-border bg-surface hover:border-border-gold"
                }`}>
                <div className="flex justify-between mb-2">
                  <TypeBadge type={e.type} />
                  <HealthBadge score={calc.healthScore(e)} />
                </div>
                <p className="font-display text-[11px] text-cream mb-1 truncate">{e.name}</p>
                <div className="flex justify-between">
                  <span className="font-mono text-[11px]" style={{ color: net >= 0 ? "#3DAA6A" : "#C44444" }}>
                    {net >= 0 ? "+" : ""}{fmt$(net)}/mo
                  </span>
                  {e.assetValue > 0 && (
                    <span className="font-mono text-[10px] text-marble-dim">{fmt$(e.assetValue)}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Right detail ── */}
      <div className="overflow-y-auto p-7">
        {!sel ? (
          <div className="h-full flex flex-col items-center justify-center gap-3 text-marble-dim">
            <span className="text-4xl text-border">◈</span>
            <p className="font-display text-[9px] tracking-[0.3em] uppercase">Select an entity to view details</p>
          </div>
        ) : (
          <div className="animate-slide-in">

            {/* Header */}
            <div className="flex justify-between items-start mb-5">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <TypeBadge type={sel.type} />
                  <span className="font-display text-[9px] tracking-[0.2em] text-marble-dim">
                    Est. {fmtDate(sel.createdAt)}
                  </span>
                </div>
                <h2 className="font-display text-[20px] text-cream mb-1">{sel.name}</h2>
                {sel.notes && <p className="text-[13px] text-marble-dim italic max-w-lg">{sel.notes}</p>}
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button className="btn-ghost text-[9px]" onClick={() => { setEditTarget(sel); setShowEntity(true); }}>Edit</button>
                <button className="btn-danger text-[9px]" onClick={() => {
                  if (!confirm(`Delete "${sel.name}"? This removes all its flows and transactions.`)) return;
                  dispatch({ type: "DELETE_ENTITY", payload: sel.id });
                  setSelected(null);
                }}>Delete</button>
              </div>
            </div>

            <div className="gold-rule" />

            {/* KPIs */}
            <div className="grid grid-cols-4 gap-3 mb-5">
              {[
                { label: "Revenue/mo",  v: fmt$(sel.revenue),         c: "#3DAA6A" },
                { label: "Expenses/mo", v: fmt$(sel.expenses),        c: "#C44444" },
                { label: "Net Flow",    v: fmt$(calc.netFlow(sel)),    c: calc.netFlow(sel) >= 0 ? "#3DAA6A" : "#C44444" },
                { label: "Asset Value", v: fmt$(sel.assetValue),       c: "#C9A84C" },
              ].map(({ label, v, c }) => (
                <div key={label} className="vault-card">
                  <p className="font-display text-[8px] tracking-[0.2em] uppercase text-marble-dim mb-2">{label}</p>
                  <p className="font-mono text-[16px]" style={{ color: c }}>{v}</p>
                </div>
              ))}
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-4 mb-5">
              <div className="vault-card">
                <p className="section-label">Allocation Rates</p>
                <Row label="Mgmt Fee Out" value={fmtPct(sel.managementFeeOut)} />
                <Row label="Distribution" value={fmtPct(sel.distributionRate)} />
                <Row label="Reserve"      value={fmtPct(sel.reserveRate)} />
                <Row label="Liabilities"  value={fmt$(sel.liabilities)} />
              </div>
              <div className="vault-card">
                <p className="section-label">Health Score</p>
                <div className="mb-3"><HealthBadge score={calc.healthScore(sel)} /></div>
                <p className="text-xs text-marble-dim italic mb-4">
                  Profit margin (40%) + Reserve ratio (30%) + Liability cover (30%)
                </p>
                {sel.ownedBy?.length > 0 && (
                  <>
                    <p className="section-label">Ownership</p>
                    {sel.ownedBy.map((o) => {
                      const owner = entities.find((e) => e.id === o.entityId);
                      return owner ? (
                        <div key={o.entityId} className="flex justify-between">
                          <span className="text-[13px] text-marble">{owner.name}</span>
                          <span className="font-mono text-[13px] text-gold">{o.percentage}%</span>
                        </div>
                      ) : null;
                    })}
                  </>
                )}
              </div>
            </div>

            {/* Flows */}
            <div className="vault-card mb-5">
              <div className="flex justify-between items-center mb-4">
                <p className="section-label mb-0">Money Flows</p>
                <button className="btn-ghost text-[9px] py-1 px-3" onClick={() => setShowFlow(true)}>+ Add Flow</button>
              </div>
              {selIn.length === 0 && selOut.length === 0 && (
                <p className="text-marble-dim italic text-sm">No flows configured for this entity.</p>
              )}
              {[...selIn.map((f) => ({ ...f, dir: "in" })), ...selOut.map((f) => ({ ...f, dir: "out" }))].map((f) => {
                const other = entities.find((e) => e.id === (f.dir === "in" ? f.fromEntityId : f.toEntityId));
                const ft    = FLOW_TYPES[f.type] || { color: "#C9A84C", label: f.type };
                return (
                  <div key={f.id} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                    <div className="flex gap-3 items-center">
                      <span className="text-xs font-mono" style={{ color: f.dir === "in" ? "#3DAA6A" : "#C44444" }}>
                        {f.dir === "in" ? "▲ IN" : "▼ OUT"}
                      </span>
                      <div>
                        <span className="text-[13px] text-marble">
                          {f.dir === "in" ? `← ${other?.name}` : `→ ${other?.name}`}
                        </span>
                        <span className="entity-tag ml-2 text-[8px]"
                          style={{ color: ft.color, borderColor: ft.color + "44", background: "transparent" }}>
                          {ft.label}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[13px]" style={{ color: f.dir === "in" ? "#3DAA6A" : "#C44444" }}>
                        {f.dir === "in" ? "+" : "-"}{fmt$(f.amount)}/mo
                      </span>
                      <button className="btn-danger text-[9px] py-0.5 px-2"
                        onClick={() => dispatch({ type: "DELETE_FLOW", payload: f.id })}>✕</button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Transactions */}
            {selTx.length > 0 && (
              <div className="vault-card">
                <p className="section-label">Transaction History</p>
                {selTx.map((tx) => {
                  const isC = tx.type === "credit";
                  return (
                    <div key={tx.id} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                      <div className="flex gap-3">
                        <span style={{ color: isC ? "#3DAA6A" : "#C44444" }}>{isC ? "▲" : "▼"}</span>
                        <div>
                          <p className="text-[13px] text-marble">{tx.description}</p>
                          <p className="text-[11px] text-marble-dim">{fmtDate(tx.date)} · {tx.category}</p>
                        </div>
                      </div>
                      <span className="font-mono text-[13px]" style={{ color: isC ? "#3DAA6A" : "#C44444" }}>
                        {isC ? "+" : "-"}{fmt$(tx.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Forms */}
      {showEntity && (
        <EntityForm
          entity={editTarget}
          entities={entities}
          onSave={(e) => {
            dispatch({ type: editTarget ? "UPDATE_ENTITY" : "ADD_ENTITY", payload: e });
            setShowEntity(false);
            setSelected(e.id);
          }}
          onClose={() => setShowEntity(false)}
        />
      )}
      {showFlow && (
        <FlowForm
          flow={null}
          entities={entities}
          onSave={(f) => { dispatch({ type: "ADD_FLOW", payload: f }); setShowFlow(false); }}
          onClose={() => setShowFlow(false)}
        />
      )}
    </div>
  );
}
