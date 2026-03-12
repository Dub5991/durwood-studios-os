import { createContext, useContext, useReducer, useState, useEffect, useRef, useCallback } from 'react'
import { reducer } from './reducer'
import { generateSeedData } from './seed'
import { encrypt, decrypt } from './crypto'
import { iso } from './calculations'

const StoreContext = createContext(null)

const isElectron = typeof window !== 'undefined' && !!window.electronAPI

export const bridge = {
  async read() {
    if (isElectron) {
      return window.electronAPI.vault.read()
    }
    try {
      const raw = window.localStorage.getItem('durwood-vault')
      return raw ? JSON.parse(raw) : null
    } catch { return null }
  },

  async write(data) {
    if (isElectron) {
      return window.electronAPI.vault.write(data)
    }
    try {
      window.localStorage.setItem('durwood-vault', JSON.stringify(data))
      return true
    } catch { return false }
  },

  async clear() {
    if (isElectron) {
      return window.electronAPI.vault.clear()
    }
    window.localStorage.removeItem('durwood-vault')
    return true
  },

  async exportVault(data) {
    if (isElectron) {
      return window.electronAPI.vault.export(data)
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `durwood-vault-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
    return true
  },

  async importVault() {
    if (isElectron) {
      return window.electronAPI.vault.import()
    }
    return new Promise((resolve) => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = '.json'
      input.onchange = async (e) => {
        const file = e.target.files[0]
        if (!file) { resolve(null); return }
        const text = await file.text()
        try { resolve(JSON.parse(text)) }
        catch { resolve(null) }
      }
      input.click()
    })
  },

  async getPassphrase() {
    if (isElectron) {
      return window.electronAPI.auth.get()
    }
    try {
      const raw = window.localStorage.getItem('durwood-auth')
      return raw ? JSON.parse(raw) : null
    } catch { return null }
  },

  async setPassphrase(data) {
    if (isElectron) {
      return window.electronAPI.auth.set(data)
    }
    window.localStorage.setItem('durwood-auth', JSON.stringify(data))
    return true
  },

  async exportCSV(csvString) {
    if (isElectron) {
      return window.electronAPI.ledger.exportCSV(csvString)
    }
    const blob = new Blob([csvString], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `durwood-ledger-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
    return true
  }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null)
  const [cryptoKey, setCryptoKey] = useState(null)
  const [loaded, setLoaded] = useState(false)
  const debounceRef = useRef(null)

  useEffect(() => {
    async function load() {
      try {
        const saved = await bridge.read()
        if (saved) {
          if (saved.iv && saved.ct) {
            dispatch({ type: 'RESTORE_STATE', payload: generateSeedData() })
            setLoaded(true)
            return
          }
          dispatch({ type: 'RESTORE_STATE', payload: saved })
        } else {
          dispatch({ type: 'RESTORE_STATE', payload: generateSeedData() })
        }
      } catch {
        dispatch({ type: 'RESTORE_STATE', payload: generateSeedData() })
      }
      setLoaded(true)
    }
    load()
  }, [])

  useEffect(() => {
    if (!state || !loaded) return

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      try {
        const toSave = { ...state, lastSaved: iso() }
        if (cryptoKey) {
          const encrypted = await encrypt(toSave, cryptoKey)
          await bridge.write(encrypted)
        } else {
          await bridge.write(toSave)
        }
      } catch (err) {
        console.error('Vault persist error:', err)
      }
    }, 500)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [state, cryptoKey, loaded])

  const exportVault = useCallback(async () => {
    if (!state) return false
    return bridge.exportVault(state)
  }, [state])

  const importVault = useCallback(async () => {
    const data = await bridge.importVault()
    if (data) {
      if (data.iv && data.ct && cryptoKey) {
        try {
          const decrypted = await decrypt(data, cryptoKey)
          dispatch({ type: 'RESTORE_STATE', payload: decrypted })
          return true
        } catch {
          return false
        }
      }
      dispatch({ type: 'RESTORE_STATE', payload: data })
      return true
    }
    return false
  }, [cryptoKey])

  const exportLedgerCSV = useCallback(async () => {
    if (!state) return false
    const headers = 'ID,Entity,Type,Amount,Category,Description,Date,Balance'
    const rows = state.transactions.map(t => {
      const entity = state.entities.find(e => e.id === t.entityId)
      return `${t.id},${entity?.name || t.entityId},${t.type},${t.amount},${t.category},"${t.description}",${t.date},${t.balance}`
    })
    return bridge.exportCSV([headers, ...rows].join('\n'))
  }, [state])

  if (!state) {
    return (
      <div className="flex items-center justify-center w-screen h-screen bg-obsidian">
        <div className="text-gold font-display tracking-widest text-sm animate-pulse">LOADING VAULT...</div>
      </div>
    )
  }

  return (
    <StoreContext.Provider value={{
      state, dispatch, cryptoKey, setCryptoKey,
      exportVault, importVault, exportLedgerCSV
    }}>
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
