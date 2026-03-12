import { useState, useMemo, useCallback, useRef } from 'react'
import { useStore } from '@data/store'
import { uuid, iso, fmtDate } from '@data/calculations'
import { encryptBuffer, decryptBuffer } from '@data/crypto'

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function fileIcon(mimeType) {
  if (!mimeType) return { icon: '▧', color: '#7A756E' }
  if (mimeType.includes('pdf')) return { icon: '▣', color: '#C44444' }
  if (mimeType.includes('image')) return { icon: '◈', color: '#C9A84C' }
  if (mimeType.includes('text') || mimeType.includes('json')) return { icon: '▤', color: '#D4CFC8' }
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return { icon: '▦', color: '#3DAA6A' }
  if (mimeType.includes('word') || mimeType.includes('document')) return { icon: '▥', color: '#5B8DEF' }
  return { icon: '▧', color: '#7A756E' }
}

export default function DocumentVault() {
  const { state, dispatch, cryptoKey } = useStore()
  const { documents, settings } = state
  const folders = settings?.folders || ['Entities', 'Contracts', 'Tax', 'Personal', 'Legacy']

  const [activeFolder, setActiveFolder] = useState(folders[0])
  const [search, setSearch] = useState('')
  const [dragging, setDragging] = useState(false)
  const [previewDoc, setPreviewDoc] = useState(null)
  const [previewContent, setPreviewContent] = useState(null)
  const [newFolder, setNewFolder] = useState('')
  const [showNewFolder, setShowNewFolder] = useState(false)
  const fileInputRef = useRef(null)

  const folderDocs = useMemo(() => {
    let docs = documents.filter(d => d.folder === activeFolder)
    if (search) {
      const q = search.toLowerCase()
      docs = documents.filter(d => d.name.toLowerCase().includes(q))
    }
    return docs
  }, [documents, activeFolder, search])

  const folderCounts = useMemo(() => {
    const counts = {}
    for (const f of folders) counts[f] = 0
    for (const d of documents) {
      if (counts[d.folder] !== undefined) counts[d.folder]++
    }
    return counts
  }, [documents, folders])

  const uploadFile = useCallback(async (file) => {
    if (!cryptoKey) return
    try {
      const buffer = await file.arrayBuffer()
      const { iv, ct } = await encryptBuffer(buffer, cryptoKey)
      dispatch({
        type: 'ADD_DOCUMENT',
        payload: {
          id: uuid(),
          name: file.name,
          folder: activeFolder,
          size: file.size,
          mimeType: file.type,
          iv,
          ct,
          uploadedAt: iso()
        }
      })
    } catch (err) {
      console.error('Upload error:', err)
    }
  }, [cryptoKey, activeFolder, dispatch])

  const handleFileSelect = useCallback(async (e) => {
    const files = Array.from(e.target.files || [])
    for (const file of files) await uploadFile(file)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }, [uploadFile])

  const handleDrop = useCallback(async (e) => {
    e.preventDefault()
    setDragging(false)
    const files = Array.from(e.dataTransfer.files)
    for (const file of files) await uploadFile(file)
  }, [uploadFile])

  const handleDownload = useCallback(async (doc) => {
    if (!cryptoKey) return
    try {
      const buffer = await decryptBuffer({ iv: doc.iv, ct: doc.ct }, cryptoKey)
      const blob = new Blob([buffer], { type: doc.mimeType })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = doc.name
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Download error:', err)
    }
  }, [cryptoKey])

  const handlePreview = useCallback(async (doc) => {
    if (!cryptoKey) return
    try {
      const buffer = await decryptBuffer({ iv: doc.iv, ct: doc.ct }, cryptoKey)
      if (doc.mimeType.startsWith('text/') || doc.mimeType.includes('json')) {
        const text = new TextDecoder().decode(buffer)
        setPreviewContent({ type: 'text', data: text })
      } else if (doc.mimeType.startsWith('image/')) {
        const blob = new Blob([buffer], { type: doc.mimeType })
        const url = URL.createObjectURL(blob)
        setPreviewContent({ type: 'image', data: url })
      } else {
        setPreviewContent({ type: 'unsupported' })
      }
      setPreviewDoc(doc)
    } catch (err) {
      console.error('Preview error:', err)
    }
  }, [cryptoKey])

  const handleDelete = useCallback((docId) => {
    if (confirm('Delete this document permanently?')) {
      dispatch({ type: 'DELETE_DOCUMENT', payload: docId })
    }
  }, [dispatch])

  const handleAddFolder = useCallback(() => {
    if (newFolder.trim() && !folders.includes(newFolder.trim())) {
      dispatch({ type: 'UPDATE_SETTINGS', payload: { folders: [...folders, newFolder.trim()] } })
      setActiveFolder(newFolder.trim())
    }
    setNewFolder('')
    setShowNewFolder(false)
  }, [newFolder, folders, dispatch])

  return (
    <div className="flex h-full overflow-hidden">
      {/* Sidebar — desktop only */}
      <div className="hidden md:flex w-[200px] border-r border-border/50 bg-deep flex-col shrink-0">
        <div className="p-3 border-b border-border/30">
          <h2 className="module-header text-[10px]">Folders</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {folders.map(f => (
            <button
              key={f}
              onClick={() => { setActiveFolder(f); setSearch('') }}
              className={`nav-item w-full ${activeFolder === f && !search ? 'active' : ''}`}
            >
              <span className="text-xs shrink-0">▧</span>
              <span className="flex-1 truncate text-left">{f}</span>
              <span className="font-mono text-[9px] text-marble-dim">{folderCounts[f] || 0}</span>
            </button>
          ))}
        </div>
        <div className="p-2 border-t border-border/30">
          {showNewFolder ? (
            <div className="flex gap-1">
              <input
                value={newFolder}
                onChange={e => setNewFolder(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddFolder()}
                placeholder="Folder name..."
                className="vault-input text-xs py-1 flex-1"
                autoFocus
              />
              <button onClick={handleAddFolder} className="btn-gold text-[9px] px-2 py-1">+</button>
            </div>
          ) : (
            <button onClick={() => setShowNewFolder(true)} className="btn-ghost w-full text-[10px]">
              + New Folder
            </button>
          )}
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 overflow-y-auto p-3 md:p-5 space-y-3 md:space-y-4">
        {!cryptoKey && (
          <div className="vault-card border-crimson p-3">
            <div className="font-mono text-xs text-crimson-bright">
              ⚠ Vault encrypted — unlock to access documents.
            </div>
          </div>
        )}

        {/* Mobile folder selector */}
        <div className="md:hidden">
          <select
            value={activeFolder}
            onChange={e => { setActiveFolder(e.target.value); setSearch('') }}
            className="vault-select text-xs mb-2"
          >
            {folders.map(f => (
              <option key={f} value={f}>{f} ({folderCounts[f] || 0})</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
          <h2 className="module-header text-sm">
            {search ? `Search: "${search}"` : activeFolder}
          </h2>
          <div className="flex gap-2 w-full md:w-auto">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search..."
              className="vault-input text-xs py-1.5 flex-1 md:w-48 md:flex-none"
            />
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={!cryptoKey}
              className="btn-gold text-[10px]"
            >
              + Add Document
            </button>
          </div>
        </div>

        {/* Drop zone */}
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-vault p-8 text-center transition-colors ${
            dragging ? 'border-gold bg-gold-dim/20' : 'border-border'
          }`}
        >
          {folderDocs.length === 0 ? (
            <div>
              <div className="text-gold text-2xl mb-2">▧</div>
              <div className="font-body text-sm text-marble-dim italic">
                {cryptoKey ? 'Drag files here or click "Add Document" to upload' : 'Unlock vault to manage documents'}
              </div>
            </div>
          ) : (
            <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
              {folderDocs.map(doc => {
                const fi = fileIcon(doc.mimeType)
                return (
                  <div
                    key={doc.id}
                    className="vault-card p-3 group cursor-pointer"
                    onClick={() => handlePreview(doc)}
                  >
                    <div className="text-3xl mb-2" style={{ color: fi.color }}>{fi.icon}</div>
                    <div className="font-mono text-[11px] text-marble truncate mb-1" title={doc.name}>
                      {doc.name}
                    </div>
                    <div className="font-mono text-[9px] text-marble-dim">
                      {formatSize(doc.size)} · {fmtDate(doc.uploadedAt)}
                    </div>
                    <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={e => { e.stopPropagation(); handleDownload(doc) }}
                        className="btn-ghost text-[9px] py-0.5 px-1.5"
                      >⬇ Download</button>
                      <button
                        onClick={e => { e.stopPropagation(); handleDelete(doc.id) }}
                        className="btn-danger text-[9px] py-0.5 px-1.5"
                      >✕</button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Preview Modal */}
      {previewDoc && previewContent && (
        <div className="vault-overlay" onClick={() => { setPreviewDoc(null); setPreviewContent(null) }}>
          <div className="vault-modal" style={{ maxWidth: '700px', width: '90%' }} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="module-header text-sm truncate">{previewDoc.name}</h3>
              <button onClick={() => { setPreviewDoc(null); setPreviewContent(null) }} className="btn-icon">✕</button>
            </div>
            {previewContent.type === 'text' && (
              <pre className="font-mono text-xs text-marble bg-deep p-4 rounded-vault overflow-auto max-h-[60vh] whitespace-pre-wrap">
                {previewContent.data}
              </pre>
            )}
            {previewContent.type === 'image' && (
              <img src={previewContent.data} alt={previewDoc.name} className="max-w-full max-h-[60vh] mx-auto rounded-vault" />
            )}
            {previewContent.type === 'unsupported' && (
              <div className="text-marble-dim font-body italic text-sm text-center py-8">
                Preview not available for this file type. Download to view.
              </div>
            )}
            <div className="flex justify-end mt-4">
              <button onClick={() => handleDownload(previewDoc)} className="btn-gold text-[10px]">⬇ Download</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
