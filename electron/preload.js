const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  vault: {
    read: () => ipcRenderer.invoke('vault:read'),
    write: (data) => ipcRenderer.invoke('vault:write', data),
    clear: () => ipcRenderer.invoke('vault:clear'),
    export: (data) => ipcRenderer.invoke('vault:export', data),
    import: () => ipcRenderer.invoke('vault:import')
  },
  auth: {
    get: () => ipcRenderer.invoke('auth:get'),
    set: (data) => ipcRenderer.invoke('auth:set', data)
  },
  ledger: {
    exportCSV: (csvString) => ipcRenderer.invoke('ledger:csv', csvString)
  },
  docs: {
    save: (doc) => ipcRenderer.invoke('docs:save', doc),
    load: (id) => ipcRenderer.invoke('docs:load', id),
    list: () => ipcRenderer.invoke('docs:list'),
    delete: (id) => ipcRenderer.invoke('docs:delete', id)
  },
  platform: process.platform,
  isElectron: true,
  appVersion: () => ipcRenderer.invoke('app:version'),
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close')
})
