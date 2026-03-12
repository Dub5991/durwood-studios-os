export default function AlgorithmLab() {
  const algorithms = [
    {
      icon: "⟳",
      name: "Cash Flow Optimizer",
      desc: "Automatically rebalances distribution rates and management fees across entities to maximize net cash flow while maintaining reserve targets.",
      status: "In Development",
    },
    {
      icon: "◬",
      name: "Tax Routing Model",
      desc: "Models entity-level tax obligations and suggests optimal flow paths to minimize aggregate tax burden across the structure.",
      status: "Planned",
    },
    {
      icon: "◫",
      name: "Portfolio Balancer",
      desc: "Analyzes asset allocation across entities and recommends rebalancing moves based on risk tolerance and growth targets.",
      status: "Planned",
    },
    {
      icon: "⬡",
      name: "Risk Analyzer",
      desc: "Stress-tests entity structures against liability scenarios, market downturns, and regulatory changes.",
      status: "Planned",
    },
    {
      icon: "∞",
      name: "Wealth Velocity Tracker",
      desc: "Tracks the rate of wealth accumulation over time, identifies acceleration and deceleration patterns, and forecasts inflection points.",
      status: "Planned",
    },
  ];

  return (
    <div className="p-6 overflow-y-auto h-full">
      <h1 className="module-header">Algorithm Lab</h1>
      <p className="text-sm text-marble-dim mb-6">
        Automated wealth optimization algorithms. Each module runs locally against your vault data
        with no external API calls.
      </p>

      <div className="space-y-3">
        {algorithms.map((algo, i) => (
          <div
            key={i}
            className="vault-card opacity-60 flex items-start gap-4 animate-fade-up"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="text-xl flex-shrink-0 mt-0.5">{algo.icon}</div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h3 className="font-display text-[10px] tracking-[0.2em] uppercase text-cream">
                  {algo.name}
                </h3>
                <span className="font-display text-[7px] tracking-[0.2em] uppercase text-gold-dark border border-gold-dark px-1.5 py-[1px] rounded-[2px]">
                  Phase 2
                </span>
              </div>
              <p className="text-xs text-marble-dim leading-relaxed">{algo.desc}</p>
            </div>
            <div className="flex-shrink-0">
              <span className="font-mono text-[9px] text-marble-dim/50">{algo.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
