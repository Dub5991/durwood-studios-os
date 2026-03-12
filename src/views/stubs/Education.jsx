import Features from "../../components/Features.jsx";

const topics = [
  {
    icon: "⬡",
    title: "Multi-Entity Structuring",
    desc: "Learn optimal configurations for LLCs, holding companies, and management entities to maximize asset protection and tax efficiency.",
    tag: "Phase 2",
  },
  {
    icon: "◈",
    title: "Trust Architecture",
    desc: "Explore revocable, irrevocable, and dynasty trust vehicles — when to use each, and how they interact with operating entities.",
    tag: "Phase 2",
  },
  {
    icon: "⟳",
    title: "Cash Flow Strategy",
    desc: "Master distribution waterfall design, management fee structures, and inter-entity capital movement patterns.",
    tag: "Phase 2",
  },
  {
    icon: "◬",
    title: "Asset Protection",
    desc: "Understand charging order protections, series LLCs, domestic asset protection trusts, and jurisdictional advantages.",
    tag: "Phase 2",
  },
  {
    icon: "◫",
    title: "Generational Planning",
    desc: "Design wealth transfer strategies that minimize estate tax exposure while maintaining family governance structures.",
    tag: "Phase 2",
  },
  {
    icon: "∞",
    title: "Wealth Psychology",
    desc: "Address the behavioral dimensions of wealth — stewardship mindset, next-generation preparedness, and decision frameworks.",
    tag: "Phase 2",
  },
];

export default function Education() {
  return (
    <div className="p-6 overflow-y-auto h-full">
      <h1 className="module-header">Education</h1>
      <p className="text-sm text-marble-dim mb-6">
        Interactive learning modules covering wealth structuring, trust architecture, and
        generational planning strategies.
      </p>
      <Features items={topics} />
    </div>
  );
}
