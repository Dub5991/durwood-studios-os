import { useState } from "react";
import { ENTITY_TYPES, FLOW_TYPES, uuid, iso } from "@engine/calculations.js";

// ── Type Badge ────────────────────────────────────────────────────────────────
export function TypeBadge({ type }) {
  const cfg = ENTITY_TYPES[type] || ENTITY_TYPES["LLC"];
  return (
    <span className="entity-tag" style={{ color: cfg.color, background: cfg.bg, borderColor: cfg.color + "44" }}>
      {cfg.label}
    </span>
  );
}

// ── Health Score Bar ──────────────────────────────────────────────────────────
export function HealthBadge({ score }) {
  const color = score >= 70 ? "#3DAA6A" : score >= 40 ? "#C9A84C" : "#C44444";
  return (
    <div className="flex items-center gap-2">
      <div className="w-14 h-[3px] bg-border rounded-full overflow-hidden">
        <div style={{ width: `${score}%`, height: "100%", background: color, transition: "width 0.6s ease" }} />
      </div>
      <span className="font-mono text-[11px]" style={{ color }}>{score}</span>
    </div>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
export function StatCard({ label, value, sub, color, accent }) {
  return (
    <div className={`vault-card ${accent ? "border-border-gold" : ""}`}>
      <p className="font-display text-[9px] tracking-[0.25em] uppercase text-marble-dim mb-2">{label}</p>
      <p className="stat-value mb-1" style={{ color: color || "#F0EBE2" }}>{value}</p>
      {sub && <p className="text-xs text-marble-dim italic">{sub}</p>}
    </div>
  );
}

// ── Entity Form ───────────────────────────────────────────────────────────────
export function EntityForm({ entity, entities, onSave, onClose }) {
  const [f, setF] = useState(entity || {
    name: "", type: "LLC", parentId: null,
    revenue: 0, expenses: 0, managementFeeOut: 0,
    distributionRate: 0.60, reserveRate: 0.10,
    assetValue: 0, liabilities: 0, notes: "", ownedBy: [],
  });

  const set    = (k, v)   => setF((p) => ({ ...p, [k]: v }));
  const num    = (k)      => ({ type: "number", value: f[k] ?? 0, min: 0, className: "vault-input", onChange: (e) => set(k, parseFloat(e.target.value) || 0) });
  const pct    = (k)      => ({ type: "number", value: ((f[k] ?? 0) * 100).toFixed(1), min: 0, max: 100, step: 0.1, className: "vault-input", onChange: (e) => set(k, (parseFloat(e.target.value) || 0) / 100) });

  return (
    <div className="vault-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="vault-modal animate-fade-up">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-display text-[11px] tracking-[0.35em] uppercase text-gold">
            {entity ? "Edit Entity" : "New Entity"}
          </h2>
          <button className="btn-ghost py-1 px-2.5" onClick={onClose}>✕</button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="form-label">Entity Name</label>
            <input className="vault-input" value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Enter entity name…" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label">Type</label>
              <select className="vault-select" value={f.type} onChange={(e) => set("type", e.target.value)}>
                {Object.keys(ENTITY_TYPES).map((t) => <option key={t} value={t}>{ENTITY_TYPES[t].label}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Parent Entity</label>
              <select className="vault-select" value={f.parentId || ""} onChange={(e) => set("parentId", e.target.value || null)}>
                <option value="">— None —</option>
                {entities.filter((e) => e.id !== f.id).map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
          </div>

          <div className="gold-rule" />
          <p className="font-display text-[9px] tracking-[0.2em] uppercase text-marble-dim">Monthly Financials</p>

          <div className="grid grid-cols-2 gap-3">
            <div><label className="form-label">Revenue / mo ($)</label><input {...num("revenue")} /></div>
            <div><label className="form-label">Expenses / mo ($)</label><input {...num("expenses")} /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="form-label">Mgmt Fee Out %</label><input {...pct("managementFeeOut")} /></div>
            <div><label className="form-label">Distribution %</label><input {...pct("distributionRate")} /></div>
            <div><label className="form-label">Reserve %</label><input {...pct("reserveRate")} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="form-label">Asset Value ($)</label><input {...num("assetValue")} /></div>
            <div><label className="form-label">Liabilities ($)</label><input {...num("liabilities")} /></div>
          </div>
          <div>
            <label className="form-label">Notes</label>
            <textarea className="vault-input resize-none" rows={2} value={f.notes} onChange={(e) => set("notes", e.target.value)} />
          </div>
        </div>

        <div className="flex gap-3 justify-end mt-6">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-gold" onClick={() => {
            if (!f.name.trim()) return;
            onSave({ ...f, id: f.id || uuid(), createdAt: f.createdAt || iso() });
          }}>
            {entity ? "Save Changes" : "Create Entity"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Flow Form ─────────────────────────────────────────────────────────────────
export function FlowForm({ flow, entities, onSave, onClose }) {
  const [f, setF] = useState(flow || {
    fromEntityId: entities[0]?.id || "", toEntityId: entities[1]?.id || "",
    type: "distribution", amount: 0, frequency: "monthly", description: "",
  });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  return (
    <div className="vault-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="vault-modal animate-fade-up">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-display text-[11px] tracking-[0.35em] uppercase text-gold">
            {flow ? "Edit Flow" : "New Money Flow"}
          </h2>
          <button className="btn-ghost py-1 px-2.5" onClick={onClose}>✕</button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label">From Entity</label>
              <select className="vault-select" value={f.fromEntityId} onChange={(e) => set("fromEntityId", e.target.value)}>
                {entities.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">To Entity</label>
              <select className="vault-select" value={f.toEntityId} onChange={(e) => set("toEntityId", e.target.value)}>
                {entities.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label">Flow Type</label>
              <select className="vault-select" value={f.type} onChange={(e) => set("type", e.target.value)}>
                {Object.entries(FLOW_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Frequency</label>
              <select className="vault-select" value={f.frequency} onChange={(e) => set("frequency", e.target.value)}>
                {["monthly","quarterly","annual","one-time"].map((x) => <option key={x} value={x}>{x}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="form-label">Amount ($)</label>
            <input type="number" min={0} className="vault-input" value={f.amount} onChange={(e) => set("amount", parseFloat(e.target.value) || 0)} />
          </div>
          <div>
            <label className="form-label">Description</label>
            <input className="vault-input" value={f.description} onChange={(e) => set("description", e.target.value)} />
          </div>
        </div>

        <div className="flex gap-3 justify-end mt-6">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-gold" onClick={() => {
            if (!f.description.trim() || !f.amount) return;
            onSave({ ...f, id: flow?.id || uuid() });
          }}>
            {flow ? "Save Changes" : "Create Flow"}
          </button>
        </div>
      </div>
    </div>
  );
}

export { ENTITY_TYPES, FLOW_TYPES };
