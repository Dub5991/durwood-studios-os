import { useStore } from "@store/index.jsx";
import { NAV, NAV_STUBS } from "./Sidebar.jsx";

export default function TopBar({ active, onNavigate }) {
  const { state, exportVault, importVault } = useStore();
  const current = [...NAV, ...NAV_STUBS].find((n) => n.id === active);

  return (
    <header className="h-11 flex-shrink-0 flex items-center justify-between px-6 border-b border-border bg-deep">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <span className="text-border-gold text-sm">◈</span>
        <span className="font-display text-[9px] tracking-[0.3em] uppercase text-marble-dim">
          {current?.label || "Command Center"}
        </span>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        <span className="font-mono text-[9px] text-border">
          {state.entities.length} entities · {state.flows.length} flows · {state.transactions.length} txns
        </span>
        <div className="w-px h-4 bg-border" />
        <button className="btn-ghost text-[9px] py-1 px-3" onClick={exportVault}>
          Export Vault
        </button>
        <button className="btn-ghost text-[9px] py-1 px-3" onClick={async () => {
          const ok = await importVault();
          if (!ok) alert("Import cancelled or failed.");
        }}>
          Import Vault
        </button>
      </div>
    </header>
  );
}
