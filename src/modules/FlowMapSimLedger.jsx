import { useState, useMemo, useEffect, useRef } from "react";
import { useStore }             from "@store/index.jsx";
import { calc, fmt$, fmtDate, FLOW_TYPES, ENTITY_TYPES } from "@engine/calculations.js";

// ═══════════════════════════════════════════════════════════════════════════════
//  CASH FLOW MAP
// ═══════════════════════════════════════════════════════════════════════════════
export function CashFlowMap() {
  const { state }                 = useStore();
  const { entities, flows }       = state;
  const [view,        setView]        = useState("monthly");
  const [highlighted, setHighlighted] = useState(null);
  const animRef = useRef(0);
  const [tick,  setTick] = useState(0);
  const rafRef  = useRef(null);

  const mul = view === "annual" ? 12 : 1;

  useEffect(() => {
    const step = () => { animRef.current = (animRef.current + 0.6) % 200; setTick((v) => v + 1); rafRef.current = requestAnimationFrame(step); };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // Layout: position nodes by depth level
  const layout = useMemo(() => {
    const pos = {};
    const W = 150, H = 64, XGAP = 40, YGAP = 120;
    const byLevel = {};
    entities.forEach((e) => {
      let depth = 0, cur = e;
      while (cur.parentId) {
        const p = entities.find((x) => x.id === cur.parentId);
        if (!p) break;
        depth++; cur = p;
      }
      if (!byLevel[depth]) byLevel[depth] = [];
      byLevel[depth].push(e);
    });
    Object.entries(byLevel).forEach(([depth, lvl]) => {
      const totalW = lvl.length * (W + XGAP) - XGAP;
      lvl.forEach((e, i) => {
        pos[e.id] = { x: 30 + i * (W + XGAP) + (760 - totalW) / 2, y: 30 + parseInt(depth) * YGAP, w: W, h: H };
      });
    });
    entities.forEach((e) => { if (!pos[e.id]) pos[e.id] = { x: 30, y: 30, w: W, h: H }; });
    return pos;
  }, [entities]);

  const svgW = Math.max(...Object.values(layout).map((p) => p.x + p.w + 40), 800);
  const svgH = Math.max(...Object.values(layout).map((p) => p.y + p.h + 60), 500);

  return (
    <div className="h-full flex flex-col p-7 overflow-hidden animate-fade-up">
      <div className="flex justify-between items-center mb-4">
        <div className="module-header mb-0">⟳ Cash Flow Map</div>
        <div className="flex gap-2">
          {["monthly","annual"].map((v) => (
            <button key={v} onClick={() => setView(v)}
              className={v === view ? "btn-gold text-[9px] py-1.5 px-4" : "btn-ghost text-[9px] py-1.5 px-4"}>
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
          {highlighted && (
            <button className="btn-ghost text-[9px] py-1.5 px-3" onClick={() => setHighlighted(null)}>Clear</button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-deep border border-border rounded-vault">
        <svg width={svgW} height={svgH}>
          <defs>
            <marker id="arr" markerWidth="7" markerHeight="6" refX="7" refY="3" orient="auto">
              <polygon points="0 0,7 3,0 6" fill="#C9A84C" opacity="0.7"/>
            </marker>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>

          {/* Flow lines */}
          {flows.map((f) => {
            const fr = layout[f.fromEntityId], to = layout[f.toEntityId];
            if (!fr || !to) return null;
            const ft   = FLOW_TYPES[f.type] || { color: "#C9A84C" };
            const isHl = highlighted === f.fromEntityId || highlighted === f.toEntityId;
            const x1 = fr.x + fr.w / 2, y1 = fr.y + fr.h;
            const x2 = to.x + to.w / 2, y2 = to.y;
            const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
            return (
              <g key={f.id} opacity={highlighted ? (isHl ? 1 : 0.1) : 0.6}>
                <path d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`}
                  fill="none" stroke={ft.color}
                  strokeWidth={isHl ? 2.5 : 1.5}
                  strokeDasharray={isHl ? "8 4" : "none"}
                  strokeDashoffset={isHl ? -animRef.current : 0}
                  markerEnd="url(#arr)"
                  filter={isHl ? "url(#glow)" : "none"}
                />
                {isHl && (
                  <text x={mx} y={my - 7} textAnchor="middle"
                    fill={ft.color} fontSize="10" fontFamily="monospace">
                    {fmt$(f.amount * mul)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Entity nodes */}
          {entities.map((e) => {
            const p   = layout[e.id];
            if (!p) return null;
            const cfg = ENTITY_TYPES[e.type] || ENTITY_TYPES["LLC"];
            const net = calc.netFlow(e) * mul;
            const isHl = highlighted === e.id;
            return (
              <g key={e.id} style={{ cursor: "pointer" }} onClick={() => setHighlighted(isHl ? null : e.id)}>
                <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="2"
                  fill="#14141a" stroke={isHl ? cfg.color : "#2a2a3a"}
                  strokeWidth={isHl ? 2 : 1}
                  filter={isHl ? "url(#glow)" : "none"}
                />
                <rect x={p.x} y={p.y} width={p.w} height={3} fill={cfg.color} opacity={isHl ? 1 : 0.5} />
                <text x={p.x + p.w / 2} y={p.y + 17} textAnchor="middle"
                  fill={cfg.color} fontSize="8" fontFamily="Cinzel,serif" letterSpacing="1.5">
                  {cfg.label}
                </text>
                <text x={p.x + p.w / 2} y={p.y + 33} textAnchor="middle"
                  fill="#F0EBE2" fontSize="10" fontFamily="Cormorant Garamond,serif">
                  {e.name.length > 19 ? e.name.slice(0, 18) + "…" : e.name}
                </text>
                <text x={p.x + p.w / 2} y={p.y + 51} textAnchor="middle"
                  fill={net >= 0 ? "#3DAA6A" : "#C44444"} fontSize="10" fontFamily="monospace">
                  {net >= 0 ? "+" : ""}{fmt$(net)}{view === "monthly" ? "/mo" : "/yr"}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="mt-2 font-mono text-[10px] text-marble-dim">
        Click any entity to highlight its flows · {flows.length} flows across {entities.length} entities
      </p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  SCENARIO SIMULATOR
// ═══════════════════════════════════════════════════════════════════════════════
export function ScenarioSimulator() {
  const { state }    = useStore();
  const { entities } = state;

  const [entityId,  setEntityId]  = useState(entities[3]?.id || entities[0]?.id || "");
  const [revenue,   setRevenue]   = useState(0);
  const [expenses,  setExpenses]  = useState(0);
  const [years,     setYears]     = useState(5);
  const [mcResult,  setMcResult]  = useState(null);
  const [mcRunning, setMcRunning] = useState(false);

  const entity = entities.find((e) => e.id === entityId);

  useEffect(() => {
    if (entity) { setRevenue(entity.revenue); setExpenses(entity.expenses); setMcResult(null); }
  }, [entityId]);

  const scenario  = entity ? { ...entity, revenue, expenses } : null;
  const net       = scenario ? calc.netFlow(scenario) : 0;
  const projected = scenario ? calc.compound(scenario.assetValue, 0.08, years) + net * 12 * years : 0;

  const runMC = () => {
    if (!scenario) return;
    setMcRunning(true);
    setTimeout(() => { setMcResult(calc.monteCarlo(scenario, years)); setMcRunning(false); }, 100);
  };

  const Slider = ({ label, value, setValue, min, max, step = 1, format }) => {
    const pct = ((value - min) / (max - min || 1)) * 100;
    return (
      <div className="mb-5">
        <div className="flex justify-between mb-1.5">
          <label className="font-display text-[9px] tracking-[0.2em] uppercase text-marble-dim">{label}</label>
          <span className="font-mono text-[13px] text-gold">{format ? format(value) : value}</span>
        </div>
        <input type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => setValue(parseFloat(e.target.value))}
          className="w-full"
          style={{ background: `linear-gradient(to right, #C9A84C ${pct}%, #2a2a3a 0%)` }}
        />
      </div>
    );
  };

  return (
    <div className="h-full overflow-y-auto p-7 animate-fade-up">
      <div className="module-header">◬ Scenario Simulator</div>

      <div className="grid gap-5" style={{ gridTemplateColumns: "360px 1fr" }}>
        {/* Controls */}
        <div className="space-y-4">
          <div className="vault-card">
            <p className="section-label">Select Entity</p>
            <select className="vault-select" value={entityId} onChange={(e) => setEntityId(e.target.value)}>
              {entities.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          {entity && (
            <div className="vault-card">
              <p className="section-label">Adjust Variables</p>
              <Slider label="Monthly Revenue"  value={revenue}  setValue={setRevenue}  min={0} max={Math.max(entity.revenue * 3, 100000)} step={500} format={fmt$} />
              <Slider label="Monthly Expenses" value={expenses} setValue={setExpenses} min={0} max={Math.max(entity.expenses * 3, 50000)}  step={500} format={fmt$} />
              <Slider label="Projection Years" value={years}    setValue={setYears}    min={1} max={30} format={(v) => `${v} yr`} />
              <button className="btn-gold w-full py-2.5 mt-2" onClick={runMC} disabled={mcRunning}>
                {mcRunning ? "Simulating…" : "Run Monte Carlo (500 iterations)"}
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        {entity && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Scenario Net Flow",    v: fmt$(net),        c: net >= 0 ? "#3DAA6A" : "#C44444", sub: "/month" },
                { label: "Annual Net",           v: fmt$(net * 12),   c: net >= 0 ? "#3DAA6A" : "#C44444", sub: "/year" },
                { label: `${years}yr Projection`,v: fmt$(projected),  c: "#C9A84C", sub: "8% growth" },
              ].map(({ label, v, c, sub }) => (
                <div key={label} className="vault-card border-border-gold">
                  <p className="font-display text-[8px] tracking-[0.2em] uppercase text-marble-dim mb-2">{label}</p>
                  <p className="font-mono text-[18px] mb-1" style={{ color: c }}>{v}</p>
                  <p className="text-xs text-marble-dim italic">{sub}</p>
                </div>
              ))}
            </div>

            {/* Delta comparison */}
            <div className="vault-card">
              <p className="section-label">Current vs Scenario</p>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { m: "Revenue",       cur: entity.revenue,          sce: revenue },
                  { m: "Expenses",      cur: entity.expenses,         sce: expenses },
                  { m: "Net Flow",      cur: calc.netFlow(entity),    sce: net },
                  { m: "Profit Margin", cur: entity.revenue > 0 ? calc.netFlow(entity)/entity.revenue*100 : 0, sce: revenue > 0 ? net/revenue*100 : 0, pct: true },
                ].map(({ m, cur, sce, pct }) => {
                  const delta = sce - cur;
                  const fmt   = pct ? (v) => `${v.toFixed(1)}%` : fmt$;
                  return (
                    <div key={m} className="p-3 bg-deep border border-border rounded-vault">
                      <p className="font-display text-[8px] tracking-[0.12em] uppercase text-marble-dim mb-2">{m}</p>
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-[10px] text-marble-dim">Now</p>
                          <p className="font-mono text-[12px] text-marble">{fmt(cur)}</p>
                        </div>
                        <span className="text-border-gold text-sm mb-0.5">→</span>
                        <div className="text-right">
                          <p className="text-[10px] text-marble-dim">Scenario</p>
                          <p className="font-mono text-[12px]" style={{ color: delta >= 0 ? "#3DAA6A" : "#C44444" }}>{fmt(sce)}</p>
                        </div>
                      </div>
                      <p className="font-mono text-[10px] mt-1.5" style={{ color: delta >= 0 ? "#3DAA6A" : "#C44444" }}>
                        {delta >= 0 ? "▲ +" : "▼ "}{pct ? `${Math.abs(delta).toFixed(1)}%` : fmt$(Math.abs(delta))}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Monte Carlo */}
            {mcResult && (
              <div className="vault-card">
                <p className="section-label">Monte Carlo — {years}yr Outcome Band (±15% variance, 500 runs)</p>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {[
                    { l: "P10 — Pessimistic", v: mcResult.p10, c: "#C44444" },
                    { l: "P50 — Median",      v: mcResult.p50, c: "#C9A84C" },
                    { l: "P90 — Optimistic",  v: mcResult.p90, c: "#3DAA6A" },
                  ].map(({ l, v, c }) => (
                    <div key={l} className="p-4 bg-deep rounded-vault border" style={{ borderColor: c + "33" }}>
                      <p className="font-display text-[8px] tracking-[0.12em] uppercase text-marble-dim mb-2">{l}</p>
                      <p className="font-mono text-[18px]" style={{ color: c }}>{fmt$(v)}</p>
                    </div>
                  ))}
                </div>
                {/* Outcome band visual */}
                <div className="h-7 relative bg-border rounded-sm">
                  {(() => {
                    const min = Math.min(mcResult.p10, 0), max = mcResult.p90;
                    const rng = max - min || 1;
                    const p10x = ((mcResult.p10 - min) / rng) * 100;
                    const p50x = ((mcResult.p50 - min) / rng) * 100;
                    const p90x = ((mcResult.p90 - min) / rng) * 100;
                    return (
                      <>
                        <div className="absolute h-full rounded-sm opacity-70"
                          style={{ left: `${p10x}%`, width: `${p90x - p10x}%`, background: "linear-gradient(90deg, #3A1010, #1A3A2A)" }}
                        />
                        <div className="absolute h-full w-[3px] rounded-sm"
                          style={{ left: `${p50x}%`, background: "#C9A84C", boxShadow: "0 0 8px #C9A84C" }}
                        />
                      </>
                    );
                  })()}
                </div>
                <div className="flex justify-between mt-1.5">
                  {[["P10", mcResult.p10, "#C44444"], ["Median", mcResult.p50, "#C9A84C"], ["P90", mcResult.p90, "#3DAA6A"]].map(([l, v, c]) => (
                    <span key={l} className="font-mono text-[10px]" style={{ color: c }}>{l}: {fmt$(v)}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  LEDGER
// ═══════════════════════════════════════════════════════════════════════════════
export function Ledger() {
  const { state, dispatch, exportLedgerCSV } = useStore();
  const { entities, transactions }           = state;

  const [filterEntity, setFilterEntity] = useState("all");
  const [filterType,   setFilterType]   = useState("all");
  const [search,       setSearch]       = useState("");
  const [showAdd,      setShowAdd]      = useState(false);
  const [newTx, setNewTx] = useState({
    entityId: entities[0]?.id || "", type: "credit",
    amount: 0, category: "", description: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const filtered = transactions.filter((tx) => {
    if (filterEntity !== "all" && tx.entityId !== filterEntity) return false;
    if (filterType   !== "all" && tx.type     !== filterType)   return false;
    if (search && !tx.description.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const credits = filtered.filter((t) => t.type === "credit").reduce((s, t) => s + t.amount, 0);
  const debits  = filtered.filter((t) => t.type === "debit").reduce((s, t)  => s + t.amount, 0);

  const doCSV = () => {
    const rows = [
      "Date,Entity,Type,Category,Description,Amount,Balance",
      ...filtered.map((tx) => {
        const ent = entities.find((e) => e.id === tx.entityId)?.name || "";
        return `${new Date(tx.date).toLocaleDateString()},"${ent}",${tx.type},"${tx.category}","${tx.description}",${tx.amount},${tx.balance}`;
      }),
    ].join("\n");
    exportLedgerCSV(rows);
  };

  return (
    <div className="h-full flex flex-col p-7 overflow-hidden animate-fade-up">
      <div className="flex justify-between items-center mb-4 flex-shrink-0">
        <div className="module-header mb-0">◫ Ledger &amp; Audit Trail</div>
        <div className="flex gap-2">
          <button className="btn-ghost text-[9px] py-1.5 px-3" onClick={doCSV}>Export CSV</button>
          <button className="btn-gold text-[9px] py-1.5 px-3" onClick={() => setShowAdd(true)}>+ Transaction</button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 mb-4 flex-shrink-0">
        {[
          { label: "Credits", value: fmt$(credits), color: "#3DAA6A" },
          { label: "Debits",  value: fmt$(debits),  color: "#C44444" },
          { label: "Net",     value: fmt$(credits - debits), color: (credits - debits) >= 0 ? "#3DAA6A" : "#C44444" },
        ].map(({ label, value, color }) => (
          <div key={label} className="vault-card">
            <p className="font-display text-[9px] tracking-[0.2em] uppercase text-marble-dim mb-1">{label}</p>
            <p className="font-mono text-[19px]" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-3 flex-shrink-0">
        <input className="vault-input flex-1 text-sm" value={search}
          onChange={(e) => setSearch(e.target.value)} placeholder="Search transactions…" />
        <select className="vault-select w-48 text-xs" value={filterEntity}
          onChange={(e) => setFilterEntity(e.target.value)}>
          <option value="all">All Entities</option>
          {entities.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        <select className="vault-select w-32 text-xs" value={filterType}
          onChange={(e) => setFilterType(e.target.value)}>
          <option value="all">All Types</option>
          <option value="credit">Credits</option>
          <option value="debit">Debits</option>
        </select>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto bg-deep border border-border rounded-vault">
        <table className="data-table">
          <thead>
            <tr>
              {["Date","Entity","Type","Category","Description","Amount","Balance"].map((h) => (
                <th key={h} style={{ textAlign: h === "Amount" || h === "Balance" ? "right" : "left" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="text-center py-12 text-marble-dim italic">No transactions found.</td></tr>
            )}
            {filtered.map((tx) => {
              const ent = entities.find((e) => e.id === tx.entityId);
              const isC = tx.type === "credit";
              return (
                <tr key={tx.id}>
                  <td className="font-mono text-[11px] text-marble-dim">{new Date(tx.date).toLocaleDateString()}</td>
                  <td className="text-[13px]">{ent?.name || "—"}</td>
                  <td>
                    <span className="entity-tag text-[8px]"
                      style={{ color: isC ? "#3DAA6A" : "#C44444", background: isC ? "#001A10" : "#3A1010", borderColor: isC ? "#3DAA6A44" : "#C4444444" }}>
                      {tx.type}
                    </span>
                  </td>
                  <td className="text-xs text-marble-dim">{tx.category}</td>
                  <td className="text-[13px]">{tx.description}</td>
                  <td className="text-right font-mono text-[13px]" style={{ color: isC ? "#3DAA6A" : "#C44444" }}>
                    {isC ? "+" : "-"}{fmt$(tx.amount)}
                  </td>
                  <td className="text-right font-mono text-xs text-marble-dim">{fmt$(tx.balance)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-2 font-mono text-[10px] text-marble-dim flex-shrink-0">
        {filtered.length} records · immutable audit trail
      </p>

      {/* Add Transaction Modal */}
      {showAdd && (
        <div className="vault-overlay" onClick={(e) => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="vault-modal animate-fade-up">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-display text-[11px] tracking-[0.3em] uppercase text-gold">New Transaction</h2>
              <button className="btn-ghost py-1 px-2.5" onClick={() => setShowAdd(false)}>✕</button>
            </div>
            <div className="space-y-4">
              {[
                { label: "Entity",      el: <select className="vault-select" value={newTx.entityId} onChange={(e) => setNewTx({ ...newTx, entityId: e.target.value })}>{entities.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select> },
                { label: "Type",        el: <select className="vault-select" value={newTx.type} onChange={(e) => setNewTx({ ...newTx, type: e.target.value })}><option value="credit">Credit</option><option value="debit">Debit</option></select> },
                { label: "Amount ($)",  el: <input type="number" className="vault-input" min={0} value={newTx.amount} onChange={(e) => setNewTx({ ...newTx, amount: parseFloat(e.target.value) || 0 })} /> },
                { label: "Category",    el: <input className="vault-input" value={newTx.category} onChange={(e) => setNewTx({ ...newTx, category: e.target.value })} placeholder="Revenue, Payroll, Operations…" /> },
                { label: "Description", el: <input className="vault-input" value={newTx.description} onChange={(e) => setNewTx({ ...newTx, description: e.target.value })} /> },
                { label: "Date",        el: <input type="date" className="vault-input" value={newTx.date} onChange={(e) => setNewTx({ ...newTx, date: e.target.value })} /> },
              ].map(({ label, el }) => (
                <div key={label}><label className="form-label">{label}</label>{el}</div>
              ))}
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button className="btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn-gold" onClick={() => {
                if (!newTx.description || !newTx.amount) return;
                dispatch({
                  type: "ADD_TRANSACTION",
                  payload: {
                    ...newTx, id: Math.random().toString(36).slice(2),
                    date:    new Date(newTx.date).toISOString(),
                    balance: newTx.type === "credit" ? newTx.amount : -newTx.amount,
                  },
                });
                setShowAdd(false);
              }}>Record</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
