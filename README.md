# Durwood Studios OS
### Wealth Engine — Private Offline Command Center

A production Electron desktop application for managing multi-entity wealth structures.
Fully offline. No cloud. No network. Runs like any app from the Microsoft Store or Mac App Store.

---

## Stack

| Layer      | Technology                          |
|---|---|
| Desktop    | Electron 28                         |
| Frontend   | React 18 + Vite 5                   |
| Styling    | Tailwind CSS 3 + PostCSS            |
| State      | React Context + useReducer          |
| Storage    | electron-store (OS user data dir)   |
| Build      | electron-builder → .exe / .dmg / .AppImage |

---

## File Structure

```
durwood-studios-os/
├── electron/
│   ├── main.js          ← Electron main process
│   └── preload.js       ← Secure IPC bridge (contextIsolation)
├── src/
│   ├── App.jsx          ← Root, routing, auto-lock
│   ├── main.jsx         ← React entry point
│   ├── index.css        ← Tailwind + vault component styles
│   ├── engine/
│   │   ├── calculations.js
│   │   ├── seed.js
│   │   └── reducer.js
│   ├── store/
│   │   └── index.jsx
│   ├── components/
│   │   ├── LockScreen.jsx
│   │   ├── Sidebar.jsx
│   │   ├── TopBar.jsx
│   │   └── shared.jsx
│   └── modules/
│       ├── CommandCenter.jsx
│       ├── EntityManager.jsx
│       ├── FlowMapSimLedger.jsx
│       └── stubs/
│           └── Phase2Modules.jsx
├── build/               ← App icons (.icns / .ico / .png)
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```

---

## Development

```bash
npm install
npm run dev        # Starts Vite + Electron with hot reload
```

## Production Build

```bash
npm run build:win    # → release/Durwood Studios OS Setup 1.0.0.exe
npm run build:mac    # → release/Durwood Studios OS-1.0.0.dmg
npm run build:linux  # → release/Durwood Studios OS-1.0.0.AppImage
```

---

## Active Modules (Phase 1)

| Module | Description |
|---|---|
| ◈ Command Center | Net worth KPIs, velocity, top performers, system alerts, activity feed |
| ⬡ Entity Manager | Full CRUD, health scoring, flow management, transaction history |
| ⟳ Cash Flow Map  | Animated SVG entity flow diagram, click-to-highlight |
| ◬ Scenario Lab   | Revenue/expense sliders, projections, Monte Carlo 500-run simulation |
| ◫ Ledger         | Immutable audit trail, filters, native OS file-dialog CSV export |

## Scaffolded Modules (Phase 2)

| Module | Description |
|---|---|
| ∞ Education | Wealth mechanics library |
| ◉ Document Vault | AES-256-GCM encrypted local file storage |
| ⎔ Algorithm Lab | Cash flow optimizer, tax router, risk analyzer |

---

## Security

### Phase 1
- Passphrase gate on every launch
- Data persisted via `electron-store` (OS user data dir — never in app bundle)
- `contextIsolation: true` — renderer has zero Node.js access
- `nodeIntegration: false`
- Auto-lock after 15 min inactivity
- All file I/O via native OS dialogs

### Phase 2 Upgrade Path
Every upgrade point is marked in source with `// PHASE 2:` comments:
```
PBKDF2(passphrase, salt, 310_000 iterations, SHA-256) → 256-bit key
Key lives in memory only — never stored
All vault writes → AES-256-GCM encrypt(JSON, key, randomIV)
Passphrase hash → safeStorage (OS keychain)
Export format → .dsw (encrypted binary)
```

---

## Data Location

| OS | Path |
|---|---|
| Windows | `%APPDATA%\durwood-studios-os\` |
| macOS   | `~/Library/Application Support/durwood-studios-os/` |
| Linux   | `~/.config/durwood-studios-os/` |

---

*Built for one operator. Runs on one machine. Reports to no one.*
