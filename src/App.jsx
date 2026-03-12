import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { StoreProvider, useStore } from '@data/store'
import { calc, fmt$ } from '@data/calculations'

import LockScreen from '@comp/LockScreen'
import TitleBar from '@comp/TitleBar'
import Sidebar from '@comp/Sidebar'
import Navbar from '@comp/Navbar'
import HelpDrawer from '@comp/HelpDrawer'

import CommandCenter from '@views/CommandCenter'
import EntityManager from '@views/EntityManager'
import FlowMap from '@views/FlowMap'
import Scenarios from '@views/Scenarios'
import Ledger from '@views/Ledger'
import Education from '@views/p2/Education'
import DocumentVault from '@views/p2/DocumentVault'
import AlgorithmLab from '@views/p2/AlgorithmLab'

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )
  useEffect(() => {
    function handleResize() { setIsMobile(window.innerWidth < 768) }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])
  return isMobile
}

function useAutoLock(onLock, minutes) {
  const timerRef = useRef(null)
  const onLockRef = useRef(onLock)
  onLockRef.current = onLock

  useEffect(() => {
    const ms = minutes * 60 * 1000

    function resetTimer() {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        onLockRef.current()
      }, ms)
    }

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']
    events.forEach(e => window.addEventListener(e, resetTimer, { passive: true }))
    resetTimer()

    return () => {
      events.forEach(e => window.removeEventListener(e, resetTimer))
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [minutes])
}

const MOBILE_TABS = [
  { id: 'home',       icon: '◈', label: 'Home' },
  { id: 'entities',   icon: '⬡', label: 'Entities' },
  { id: 'flows',      icon: '⇌', label: 'Flows' },
  { id: 'ledger',     icon: '▤', label: 'Ledger' },
  { id: 'more',       icon: '⋯', label: 'More' }
]

const MORE_ITEMS = [
  { id: 'scenarios',  icon: '◇', label: 'Scenarios' },
  { id: 'education',  icon: '◎', label: 'Education' },
  { id: 'documents',  icon: '▧', label: 'Documents' },
  { id: 'algorithms', icon: '△', label: 'Algorithms' }
]

function MobileBottomNav({ active, onNavigate }) {
  const [showMore, setShowMore] = useState(false)
  const isMoreActive = MORE_ITEMS.some(m => m.id === active)

  return (
    <>
      {showMore && (
        <div className="mobile-sidebar-overlay" onClick={() => setShowMore(false)} />
      )}
      {showMore && (
        <div
          className="fixed bottom-0 left-0 right-0 z-50 bg-panel border-t border-border animate-fade-up"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 60px)' }}
        >
          <div className="grid grid-cols-4 gap-2 p-3">
            {MORE_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => { onNavigate(item.id); setShowMore(false) }}
                className={`flex flex-col items-center gap-1 p-3 rounded-vault transition-colors ${
                  active === item.id ? 'bg-gold-dim text-gold' : 'text-marble-dim'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="font-display text-[9px] tracking-wider uppercase">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="mobile-bottom-nav">
        {MOBILE_TABS.map(tab => {
          const isActive = tab.id === 'more' ? isMoreActive || showMore : active === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => {
                if (tab.id === 'more') {
                  setShowMore(v => !v)
                } else {
                  onNavigate(tab.id)
                  setShowMore(false)
                }
              }}
              className={`mobile-nav-btn ${isActive ? 'active' : ''}`}
            >
              <span className="text-base">{tab.icon}</span>
              <span className="font-display text-[8px] tracking-wider uppercase">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}

function MobileHeader({ active, onHelpToggle, onLock, netWorth }) {
  const NAV_LABELS = {
    home: 'Command Center', entities: 'Entities', flows: 'Flow Map',
    scenarios: 'Scenarios', ledger: 'Ledger', education: 'Education',
    documents: 'Documents', algorithms: 'Algorithms'
  }
  return (
    <div className="flex items-center justify-between h-11 px-3 bg-deep border-b border-border/50 shrink-0"
         style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-gold text-sm">◈</span>
        <span className="font-display text-[9px] tracking-[0.2em] text-gold uppercase truncate">
          {NAV_LABELS[active] || 'Durwood OS'}
        </span>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <span className="font-mono text-[9px] text-gold mr-1">{fmt$(netWorth)}</span>
        <button onClick={onHelpToggle} className="btn-icon text-[11px]">?</button>
        <button onClick={onLock} className="btn-icon text-[11px]">⦿</button>
      </div>
    </div>
  )
}

function Inner() {
  const { state, setCryptoKey, exportVault } = useStore()
  const [locked, setLocked] = useState(true)
  const [module, setModule] = useState('home')
  const [helpOpen, setHelpOpen] = useState(false)
  const isMobile = useIsMobile()

  const handleLock = useCallback(() => {
    setCryptoKey(null)
    setLocked(true)
  }, [setCryptoKey])

  useAutoLock(handleLock, 15)

  const handleUnlock = useCallback((key) => {
    setCryptoKey(key)
    setLocked(false)
  }, [setCryptoKey])

  useEffect(() => {
    function handleKeyDown(e) {
      if (locked) return
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        const tag = document.activeElement?.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
        e.preventDefault()
        setHelpOpen(v => !v)
      }
      if (e.key === 'Escape') setHelpOpen(false)
      if ((e.ctrlKey || e.metaKey) && e.key === 'e') { e.preventDefault(); exportVault() }
      if ((e.ctrlKey || e.metaKey) && e.key === ',') { e.preventDefault(); setModule('scenarios') }
      if ((e.ctrlKey || e.metaKey) && e.key === 'l') { e.preventDefault(); handleLock() }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [locked, exportVault, handleLock])

  const netWorth = useMemo(() =>
    state ? calc.systemNetWorth(state.entities) : 0
  , [state?.entities])

  if (locked) return <LockScreen onUnlock={handleUnlock} />

  const platform = window.electronAPI?.platform
  const showTitleBar = !isMobile && (platform === 'win32' || platform === 'linux')

  const renderModule = () => {
    switch (module) {
      case 'home': return <CommandCenter onNavigate={setModule} />
      case 'entities': return <EntityManager />
      case 'flows': return <FlowMap />
      case 'scenarios': return <Scenarios />
      case 'ledger': return <Ledger />
      case 'education': return <Education />
      case 'documents': return <DocumentVault />
      case 'algorithms': return <AlgorithmLab />
      default: return <CommandCenter onNavigate={setModule} />
    }
  }

  // Mobile layout — bottom tab nav, no sidebar
  if (isMobile) {
    return (
      <div className="flex flex-col w-screen h-screen overflow-hidden bg-obsidian">
        <MobileHeader
          active={module}
          onHelpToggle={() => setHelpOpen(v => !v)}
          onLock={handleLock}
          netWorth={netWorth}
        />
        <main className="flex-1 overflow-hidden">
          {renderModule()}
        </main>
        <MobileBottomNav active={module} onNavigate={setModule} />
        {helpOpen && <HelpDrawer onClose={() => setHelpOpen(false)} />}
      </div>
    )
  }

  // Desktop layout — sidebar + top nav
  return (
    <div className="flex flex-col w-screen h-screen overflow-hidden bg-obsidian">
      {showTitleBar && <TitleBar />}
      <div className="flex flex-1 overflow-hidden min-h-0">
        <Sidebar
          active={module}
          onNavigate={setModule}
          onLock={handleLock}
          netWorth={netWorth}
        />
        <div className="flex flex-col flex-1 overflow-hidden min-w-0">
          <Navbar
            active={module}
            onNavigate={setModule}
            onHelpToggle={() => setHelpOpen(v => !v)}
          />
          <main className="flex-1 overflow-hidden">
            {renderModule()}
          </main>
        </div>
      </div>
      {helpOpen && <HelpDrawer onClose={() => setHelpOpen(false)} />}
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Inner />
    </StoreProvider>
  )
}
