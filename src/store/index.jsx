import { createContext, useContext, useReducer, useEffect, useRef, useCallback } from "react";
import { reducer }           from "@engine/reducer.js";
import { generateSeedData }  from "@engine/seed.js";
import { iso }               from "@engine/calculations.js";

const StoreCtx = createContext(null);

// ── IPC bridge: works in Electron and plain browser (dev fallback) ────────────
export const bridge = {
  async read() {
    if (window.electronAPI) return window.electronAPI.vault.read();
    try { return JSON.parse(localStorage.getItem("ds_vault_v1")); } catch { return null; }
  },
  async write(data) {
    if (window.electronAPI) return window.electronAPI.vault.write(data);
    localStorage.setItem("ds_vault_v1", JSON.stringify(data));
  },
  async export(data) {
    if (window.electronAPI) return window.electronAPI.vault.export(data);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url  = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), {
      href: url,
      download: `durwood_vault_${new Date().toISOString().slice(0, 10)}.json`,
    }).click();
    URL.revokeObjectURL(url);
    return { success: true };
  },
  async import() {
    if (window.electronAPI) return window.electronAPI.vault.import();
    return new Promise((res) => {
      const input = Object.assign(document.createElement("input"), { type: "file", accept: ".json" });
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return res({ success: false });
        const reader = new FileReader();
        reader.onload = (ev) => {
          try { res({ success: true, data: JSON.parse(ev.target.result) }); }
          catch { res({ success: false, error: "Invalid file" }); }
        };
        reader.readAsText(file);
      };
      input.click();
    });
  },
  async exportCSV(csv) {
    if (window.electronAPI) return window.electronAPI.ledger.exportCSV(csv);
    const blob = new Blob([csv], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), {
      href: url,
      download: `durwood_ledger_${new Date().toISOString().slice(0, 10)}.csv`,
    }).click();
    URL.revokeObjectURL(url);
    return { success: true };
  },
  async getPassphrase() {
    if (window.electronAPI) return window.electronAPI.auth.get();
    return localStorage.getItem("ds_passphrase");
  },
  async setPassphrase(hash) {
    if (window.electronAPI) return window.electronAPI.auth.set(hash);
    localStorage.setItem("ds_passphrase", hash);
  },
};

// ── Provider ──────────────────────────────────────────────────────────────────
export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null);
  const saveTimer         = useRef(null);
  const initialized       = useRef(false);

  // Load vault on mount
  useEffect(() => {
    bridge.read().then((saved) => {
      const initial = (saved?.entities?.length) ? saved : generateSeedData();
      dispatch({ type: "RESTORE_STATE", payload: initial });
      initialized.current = true;
    });
  }, []);

  // Debounced persist — 500ms after last state change
  useEffect(() => {
    if (!state || !initialized.current) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      bridge.write({ ...state, lastSaved: iso() });
      // PHASE 2: AES-256-GCM encrypt before write
    }, 500);
    return () => clearTimeout(saveTimer.current);
  }, [state]);

  const exportVault = useCallback(() => state && bridge.export(state), [state]);

  const importVault = useCallback(async () => {
    const result = await bridge.import();
    if (result?.success && result.data) {
      dispatch({ type: "RESTORE_STATE", payload: result.data });
      return true;
    }
    return false;
  }, []);

  const exportLedgerCSV = useCallback((csv) => bridge.exportCSV(csv), []);

  if (!state) return null;

  return (
    <StoreCtx.Provider value={{ state, dispatch, exportVault, importVault, exportLedgerCSV }}>
      {children}
    </StoreCtx.Provider>
  );
}

export const useStore = () => {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be inside StoreProvider");
  return ctx;
};
