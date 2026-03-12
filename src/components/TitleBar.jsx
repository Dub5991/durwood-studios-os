import { useState } from 'react'

export default function TitleBar() {
  const [hoverClose, setHoverClose] = useState(false)

  const api = window.electronAPI

  return (
    <div
      className="flex items-center justify-between h-[38px] bg-obsidian border-b border-border/50 select-none shrink-0"
      style={{ WebkitAppRegion: 'drag' }}
    >
      <div className="flex items-center pl-4 gap-2">
        <span className="text-gold text-sm">◈</span>
        <span className="font-display text-[9px] tracking-[0.45em] text-gold uppercase">
          Durwood Studios OS
        </span>
      </div>

      <div className="flex items-center" style={{ WebkitAppRegion: 'no-drag' }}>
        <button
          onClick={() => api?.minimize()}
          className="w-12 h-[38px] flex items-center justify-center text-marble-dim hover:text-marble hover:bg-surface transition-colors text-sm"
          title="Minimize"
        >
          —
        </button>
        <button
          onClick={() => api?.maximize()}
          className="w-12 h-[38px] flex items-center justify-center text-marble-dim hover:text-marble hover:bg-surface transition-colors text-xs"
          title="Maximize"
        >
          □
        </button>
        <button
          onClick={() => api?.close()}
          onMouseEnter={() => setHoverClose(true)}
          onMouseLeave={() => setHoverClose(false)}
          className="w-12 h-[38px] flex items-center justify-center transition-colors text-sm"
          style={{
            color: hoverClose ? '#F0EBE2' : '#7A756E',
            backgroundColor: hoverClose ? '#C44444' : 'transparent'
          }}
          title="Close"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
