// Phase 2 stubs — scaffolded and ready for implementation

export function Education() {
  const topics = [
    { icon: "⬡", title: "Multi-Entity Structuring",  desc: "LLC chains, holding layers, liability isolation" },
    { icon: "◈", title: "Trust Architecture",          desc: "Revocable, irrevocable, and dynasty trust mechanics" },
    { icon: "⟳", title: "Cash Flow Strategy",          desc: "Velocity, routing, and distribution optimization" },
    { icon: "◉", title: "Asset Protection",            desc: "Liability layers, entity shields, risk separation" },
    { icon: "∞", title: "Generational Planning",       desc: "Succession modeling, multi-decade projection" },
    { icon: "◬", title: "Wealth Psychology",           desc: "Long-horizon thinking, patience, discipline" },
  ];
  return (
    <div className="h-full overflow-y-auto p-7 animate-fade-up">
      <div className="module-header">∞ Education Center</div>
      <p className="text-marble-dim italic text-sm mb-6">
        An interactive wealth mechanics library. Each topic will include frameworks, examples, and strategy guides.
      </p>
      <div className="grid grid-cols-3 gap-4">
        {topics.map((t) => (
          <div key={t.title} className="vault-card opacity-60 cursor-not-allowed">
            <p className="text-3xl text-border-gold mb-3">{t.icon}</p>
            <p className="font-display text-[11px] text-cream mb-2">{t.title}</p>
            <p className="text-[13px] text-marble-dim italic mb-4">{t.desc}</p>
            <span className="entity-tag text-[8px] text-marble-dim border-border">Phase 2</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DocumentVault() {
  const folders = ["Entities", "Contracts", "Tax", "Personal", "Legacy"];
  return (
    <div className="h-full overflow-y-auto p-7 animate-fade-up">
      <div className="module-header">◉ Document Vault</div>
      <p className="text-marble-dim italic text-sm mb-6">
        Encrypted local document storage. All files remain on-device — zero cloud exposure.
      </p>
      <div className="grid grid-cols-5 gap-3 mb-6">
        {folders.map((f) => (
          <div key={f} className="vault-card text-center opacity-50 cursor-not-allowed">
            <p className="text-3xl text-border-gold mb-2">⬡</p>
            <p className="font-display text-[9px] tracking-[0.2em] uppercase text-cream">{f}</p>
          </div>
        ))}
      </div>
      <div className="border-2 border-dashed border-border rounded-vault p-16 text-center">
        <p className="text-4xl text-border mb-4">◉</p>
        <p className="font-display text-[10px] tracking-[0.3em] uppercase text-marble-dim mb-2">
          AES-256-GCM Encrypted Vault
        </p>
        <p className="text-sm text-marble-dim italic">Drag-and-drop file storage activates in Phase 2</p>
        <span className="entity-tag mt-4 inline-block text-[8px] text-marble-dim border-border">Phase 2</span>
      </div>
    </div>
  );
}

export function AlgorithmLab() {
  const algorithms = [
    { icon: "⟳", name: "Cash Flow Optimizer",     desc: "Maximize entity-to-entity routing. Eliminate idle capital." },
    { icon: "◫", name: "Tax Routing Model",        desc: "Optimal distribution sequencing across entity types." },
    { icon: "◬", name: "Portfolio Balancer",       desc: "Rebalance asset allocation based on target ratios." },
    { icon: "◉", name: "Risk Analyzer",            desc: "Concentration risk, liability exposure, stress testing." },
    { icon: "◈", name: "Wealth Velocity Tracker",  desc: "Net worth acceleration over rolling 30/90/365-day windows." },
  ];
  return (
    <div className="h-full overflow-y-auto p-7 animate-fade-up">
      <div className="module-header">⎔ Algorithm Lab</div>
      <p className="text-marble-dim italic text-sm mb-6">
        Intelligent engines for optimizing structure, routing, and wealth velocity.
        Each algorithm will be transparent, adjustable, and visual.
      </p>
      <div className="space-y-3">
        {algorithms.map((a) => (
          <div key={a.name} className="vault-card flex justify-between items-center opacity-65">
            <div className="flex items-center gap-4">
              <span className="text-2xl text-border-gold">{a.icon}</span>
              <div>
                <p className="font-display text-[11px] text-cream mb-1">{a.name}</p>
                <p className="text-[13px] text-marble-dim italic">{a.desc}</p>
              </div>
            </div>
            <span className="entity-tag text-[8px] text-marble-dim border-border whitespace-nowrap ml-4">Phase 2</span>
          </div>
        ))}
      </div>
    </div>
  );
}
