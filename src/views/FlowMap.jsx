import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { useStore } from '@data/store'
import { calc, fmt$, ENTITY_TYPES, FLOW_TYPES } from '@data/calculations'

function bfsLayout(entities, flows) {
  const roots = entities.filter(e => !e.parentId || !entities.find(p => p.id === e.parentId))
  const depthMap = new Map()
  const visited = new Set()
  const queue = roots.map(r => ({ id: r.id, depth: 0 }))

  while (queue.length > 0) {
    const { id, depth } = queue.shift()
    if (visited.has(id)) continue
    visited.add(id)
    depthMap.set(id, depth)
    const children = entities.filter(e => e.parentId === id)
    for (const child of children) {
      queue.push({ id: child.id, depth: depth + 1 })
    }
  }

  for (const e of entities) {
    if (!depthMap.has(e.id)) depthMap.set(e.id, 0)
  }

  const levels = new Map()
  for (const [id, depth] of depthMap) {
    if (!levels.has(depth)) levels.set(depth, [])
    levels.get(depth).push(id)
  }

  const positions = new Map()
  const maxDepth = Math.max(...levels.keys(), 0)

  for (const [depth, ids] of levels) {
    const count = ids.length
    for (let i = 0; i < count; i++) {
      const x = 100 + depth * 220
      const totalHeight = count * 100
      const startY = (600 - totalHeight) / 2
      const y = startY + i * 100 + 50
      positions.set(ids[i], { x, y })
    }
  }

  return { positions, maxDepth }
}

export default function FlowMap() {
  const { state } = useStore()
  const { entities, flows } = state
  const [selectedNode, setSelectedNode] = useState(null)
  const [viewMode, setViewMode] = useState('monthly')
  const [zoom, setZoom] = useState(1)
  const rafRef = useRef(null)
  const dashRef = useRef(0)
  const svgRef = useRef(null)

  const { positions, maxDepth } = useMemo(() => bfsLayout(entities, flows), [entities, flows])

  const svgWidth = useMemo(() => Math.max(800, 100 + (maxDepth + 1) * 220 + 100), [maxDepth])
  const svgHeight = 600

  const selectedFlows = useMemo(() => {
    if (!selectedNode) return new Set()
    return new Set(flows.filter(f => f.fromEntityId === selectedNode || f.toEntityId === selectedNode).map(f => f.id))
  }, [selectedNode, flows])

  useEffect(() => {
    if (!selectedNode) return

    function animate() {
      dashRef.current = (dashRef.current + 0.5) % 20
      const paths = svgRef.current?.querySelectorAll('.flow-line-active')
      if (paths) {
        paths.forEach(p => {
          p.setAttribute('stroke-dashoffset', -dashRef.current)
        })
      }
      rafRef.current = requestAnimationFrame(animate)
    }
    rafRef.current = requestAnimationFrame(animate)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [selectedNode])

  const handleClear = useCallback(() => setSelectedNode(null), [])

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 md:px-4 py-2 border-b border-border/30 shrink-0">
        <h2 className="module-header text-sm">Flow Map</h2>
        <div className="flex items-center gap-3">
          <div className="flex gap-1">
            <button
              onClick={() => setViewMode('monthly')}
              className={`btn-ghost text-[10px] ${viewMode === 'monthly' ? 'border-gold-dark text-gold' : ''}`}
            >Monthly</button>
            <button
              onClick={() => setViewMode('annual')}
              className={`btn-ghost text-[10px] ${viewMode === 'annual' ? 'border-gold-dark text-gold' : ''}`}
            >Annual</button>
          </div>
          <button onClick={handleClear} className="btn-ghost text-[10px]">Clear</button>
          <div className="flex gap-1">
            <button onClick={() => setZoom(z => Math.max(0.5, z - 0.1))} className="btn-icon text-xs">−</button>
            <span className="font-mono text-[10px] text-marble-dim w-10 text-center">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.min(2, z + 0.1))} className="btn-icon text-xs">+</button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-2 md:p-4" style={{ WebkitOverflowScrolling: 'touch' }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: svgWidth * zoom, height: svgHeight * zoom }}
          className="mx-auto"
        >
          <defs>
            <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#7A756E" />
            </marker>
            {Object.entries(FLOW_TYPES).map(([key, ft]) => (
              <marker key={key} id={`arrow-${key}`} markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill={ft.color} />
              </marker>
            ))}
          </defs>

          {/* Flow lines */}
          {flows.map(f => {
            const from = positions.get(f.fromEntityId)
            const to = positions.get(f.toEntityId)
            if (!from || !to) return null

            const ft = FLOW_TYPES[f.type] || { color: '#7A756E' }
            const isHighlighted = selectedFlows.has(f.id)
            const isDimmed = selectedNode && !isHighlighted

            const x1 = from.x + 160
            const y1 = from.y
            const x2 = to.x
            const y2 = to.y
            const mx = (x1 + x2) / 2
            const my = (y1 + y2) / 2 + (y1 === y2 ? -30 : 0)

            const amount = viewMode === 'annual' ? f.amount * 12 : f.amount

            return (
              <g key={f.id} style={{ opacity: isDimmed ? 0.08 : 1 }}>
                <path
                  d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                  fill="none"
                  stroke={ft.color}
                  strokeWidth={isHighlighted ? 2.5 : 1.5}
                  strokeDasharray={isHighlighted ? '6 4' : 'none'}
                  className={isHighlighted ? 'flow-line-active' : ''}
                  markerEnd={`url(#arrow-${f.type})`}
                />
                <text x={mx} y={my - 8} textAnchor="middle" fill={ft.color} fontSize={9} className="font-mono">
                  {fmt$(amount)}
                </text>
              </g>
            )
          })}

          {/* Nodes */}
          {entities.map(e => {
            const pos = positions.get(e.id)
            if (!pos) return null
            const et = ENTITY_TYPES[e.type] || { color: '#7A756E', label: e.type }
            const isSelected = selectedNode === e.id
            const isDimmed = selectedNode && !isSelected && !selectedFlows.size

            return (
              <g
                key={e.id}
                transform={`translate(${pos.x}, ${pos.y - 36})`}
                onClick={() => setSelectedNode(prev => prev === e.id ? null : e.id)}
                style={{ cursor: 'pointer', opacity: isDimmed ? 0.08 : 1 }}
              >
                <rect
                  width={160} height={72} rx={2}
                  fill="#14141a"
                  stroke={isSelected ? et.color : '#2a2a3a'}
                  strokeWidth={isSelected ? 2 : 1}
                />
                <rect width={160} height={3} rx={1} fill={et.color} />
                <text x={8} y={18} fill={et.color} fontSize={8} className="font-mono uppercase">
                  {et.label}
                </text>
                <text x={8} y={36} fill="#D4CFC8" fontSize={11} className="font-mono">
                  {e.name.length > 18 ? e.name.slice(0, 18) + '…' : e.name}
                </text>
                <text x={8} y={56} fill={calc.netFlow(e) >= 0 ? '#3DAA6A' : '#C44444'} fontSize={11} className="font-mono">
                  {fmt$(viewMode === 'annual' ? calc.netFlow(e) * 12 : calc.netFlow(e))}/{viewMode === 'annual' ? 'yr' : 'mo'}
                </text>
              </g>
            )
          })}
        </svg>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mt-4 px-2">
          {Object.entries(FLOW_TYPES).map(([key, ft]) => (
            <div key={key} className="flex items-center gap-1.5">
              <div className="w-4 h-0.5" style={{ backgroundColor: ft.color }} />
              <span className="font-mono text-[9px] text-marble-dim">{ft.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
