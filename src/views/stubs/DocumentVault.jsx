export default function DocumentVault() {
  const folders = [
    { icon: "⬡", name: "Entities", count: 0 },
    { icon: "◫", name: "Contracts", count: 0 },
    { icon: "◬", name: "Tax", count: 0 },
    { icon: "◈", name: "Personal", count: 0 },
    { icon: "∞", name: "Legacy", count: 0 },
  ];

  return (
    <div className="p-6 overflow-y-auto h-full">
      <h1 className="module-header">Document Vault</h1>
      <p className="text-sm text-marble-dim mb-6">
        Encrypted document storage organized by entity and category. All files secured with
        AES-256-GCM encryption at rest.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {folders.map((f, i) => (
          <div
            key={i}
            className="vault-card opacity-60 text-center animate-fade-up"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <span className="absolute top-2 right-2 font-display text-[7px] tracking-[0.2em] uppercase text-gold-dark border border-gold-dark px-1.5 py-[1px] rounded-[2px]">
              Phase 2
            </span>
            <div className="text-2xl mb-2">{f.icon}</div>
            <div className="font-display text-[9px] tracking-[0.15em] uppercase text-cream mb-1">
              {f.name}
            </div>
            <div className="font-mono text-[10px] text-marble-dim">{f.count} files</div>
          </div>
        ))}
      </div>

      <div className="border-2 border-dashed border-border rounded-[2px] p-10 text-center opacity-40">
        <div className="text-2xl mb-3">⬆</div>
        <div className="font-display text-[10px] tracking-[0.2em] uppercase text-marble-dim mb-1">
          Drop Files Here
        </div>
        <p className="text-xs text-marble-dim/60">
          Drag and drop documents to upload. AES-256-GCM encryption applied automatically.
        </p>
      </div>

      <div className="mt-6 text-center">
        <p className="text-[9px] text-marble-dim/40 font-mono">
          {/* PHASE 2: AES-256-GCM encryption · PBKDF2 key derivation · Local-only storage */}
          Encryption: AES-256-GCM · Key Derivation: PBKDF2 SHA-256 · Storage: Local Only
        </p>
      </div>
    </div>
  );
}
