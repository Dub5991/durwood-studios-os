const { app, BrowserWindow, ipcMain, dialog, shell, nativeTheme } = require('electron')
const path = require('path')
const fs = require('fs')
const Store = require('electron-store')

nativeTheme.themeSource = 'dark'

const store = new Store({ name: 'durwood-vault', clearInvalidConfig: true })

let mainWindow = null

function createWindow() {
  const isMac = process.platform === 'darwin'

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    backgroundColor: '#0a0a0c',
    autoHideMenuBar: true,
    show: false,
    titleBarStyle: isMac ? 'hiddenInset' : 'default',
    frame: isMac,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      preload: path.join(__dirname, 'preload.js')
    }
  })

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
  })

  const isDev = !app.isPackaged
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('http://localhost:5173') && !url.startsWith('file://')) {
      event.preventDefault()
    }
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

// IPC Handlers

// Vault
ipcMain.handle('vault:read', () => {
  return store.get('vault-data', null)
})

ipcMain.handle('vault:write', (_, data) => {
  store.set('vault-data', data)
  return true
})

ipcMain.handle('vault:clear', () => {
  store.delete('vault-data')
  return true
})

ipcMain.handle('vault:export', async (_, data) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Export Vault',
    defaultPath: `durwood-vault-${Date.now()}.json`,
    filters: [{ name: 'JSON', extensions: ['json'] }]
  })
  if (canceled || !filePath) return false
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')
  return true
})

ipcMain.handle('vault:import', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: 'Import Vault',
    filters: [{ name: 'JSON', extensions: ['json'] }],
    properties: ['openFile']
  })
  if (canceled || !filePaths.length) return null
  const raw = fs.readFileSync(filePaths[0], 'utf-8')
  return JSON.parse(raw)
})

// Auth
ipcMain.handle('auth:get', () => {
  return store.get('auth-data', null)
})

ipcMain.handle('auth:set', (_, data) => {
  store.set('auth-data', data)
  return true
})

// Ledger CSV
ipcMain.handle('ledger:csv', async (_, csvString) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Export Ledger',
    defaultPath: `durwood-ledger-${Date.now()}.csv`,
    filters: [{ name: 'CSV', extensions: ['csv'] }]
  })
  if (canceled || !filePath) return false
  fs.writeFileSync(filePath, csvString, 'utf-8')
  return true
})

// Documents
ipcMain.handle('docs:save', (_, doc) => {
  const docs = store.get('vault-docs', {})
  docs[doc.id] = doc
  store.set('vault-docs', docs)
  return true
})

ipcMain.handle('docs:load', (_, id) => {
  const docs = store.get('vault-docs', {})
  return docs[id] || null
})

ipcMain.handle('docs:list', () => {
  const docs = store.get('vault-docs', {})
  return Object.values(docs).map(({ id, name, folder, size, mimeType, uploadedAt }) => ({
    id, name, folder, size, mimeType, uploadedAt
  }))
})

ipcMain.handle('docs:delete', (_, id) => {
  const docs = store.get('vault-docs', {})
  delete docs[id]
  store.set('vault-docs', docs)
  return true
})

// App
ipcMain.handle('app:version', () => {
  return app.getVersion()
})

// Window controls
ipcMain.on('window:minimize', () => {
  mainWindow?.minimize()
})

ipcMain.on('window:maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize()
  } else {
    mainWindow?.maximize()
  }
})

ipcMain.on('window:close', () => {
  mainWindow?.close()
})

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
