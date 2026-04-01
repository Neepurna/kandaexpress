import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ReactFlow,
  addEdge,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
} from '@xyflow/react'
import { useGameStore } from '../lib/store.js'
import { EVIDENCE, SUSPECTS } from '../data/cases.js'
import s from './CorkBoard.module.css'

// ── Stable rotations per evidence id ──────────────────────────────────────────
const ROTATIONS = {}
EVIDENCE.forEach((ev) => {
  const hash = ev.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  ROTATIONS[ev.id] = ((hash % 9) - 4) * 0.7 // -2.8 to +2.8 degrees
})

// ── Custom node: EvidenceNode ──────────────────────────────────────────────────
function EvidenceNode({ data }) {
  const { ev, caseId } = data
  const { evidenceState, markEvidence } = useGameStore()
  const evState = evidenceState[caseId] || {}
  const status = evState[ev.id] || ev.status

  const handleClick = () => {
    const next = status === 'unreviewed' ? 'reviewed' : status === 'reviewed' ? 'key' : 'unreviewed'
    markEvidence(caseId, ev.id, next)
  }

  const statusClass = status === 'key' ? s.statusKey : status === 'reviewed' ? s.statusReviewed : s.statusUnreviewed
  const statusLabel = status === 'key' ? 'Key' : status === 'reviewed' ? 'Reviewed' : 'Unreviewed'

  return (
    <div
      className={`${s.corkNode} ${s.corkNodeEvidence}`}
      style={{ transform: `rotate(${ROTATIONS[ev.id] || 0}deg)` }}
      onClick={handleClick}
    >
      <div className={s.pinDot} />
      <Handle type="source" position={Position.Right} />
      <Handle type="target" position={Position.Left} />
      <p className={s.evType}>{ev.type}</p>
      <p className={s.evTitle}>{ev.title}</p>
      <span className={`${s.evStatusPill} ${statusClass}`}>{statusLabel}</span>
    </div>
  )
}

// ── Custom node: SuspectNode ───────────────────────────────────────────────────
function SuspectNode({ data }) {
  const { suspect } = data
  const tierClass = suspect.tier === 'primary' ? s.tierPrimary : suspect.tier === 'secondary' ? s.tierSecondary : s.tierUnknown

  return (
    <div
      className={`${s.corkNode} ${s.corkNodeSuspect}`}
      style={{ transform: `rotate(${((suspect.id.charCodeAt(0) % 5) - 2) * 0.5}deg)` }}
    >
      <div className={s.pinDot} style={{ background: '#1a1208' }} />
      <Handle type="source" position={Position.Right} />
      <Handle type="target" position={Position.Left} />
      <p className={s.sNum}>{suspect.num} · SUSPECT</p>
      <p className={s.sName}>{suspect.name}</p>
      <p className={s.sRole}>{suspect.role.split(' · ')[0]}</p>
      <span className={`${s.sTierDot} ${tierClass}`} />
      <span className={s.sThreat}>{suspect.threat}</span>
    </div>
  )
}

const NODE_TYPES = { evidence: EvidenceNode, suspect: SuspectNode }

// ── Default node positions ─────────────────────────────────────────────────────
function buildDefaultNodes(caseId) {
  const evidenceNodes = EVIDENCE.map((ev, i) => ({
    id: `ev-${ev.id}`,
    type: 'evidence',
    position: { x: 80 + (i % 4) * 220, y: 120 + Math.floor(i / 4) * 180 },
    data: { ev, caseId },
    draggable: true,
  }))
  const suspectNodes = SUSPECTS.map((suspect, i) => ({
    id: `suspect-${suspect.id}`,
    type: 'suspect',
    position: { x: 980 + (i % 2) * 220, y: 60 + Math.floor(i / 2) * 200 },
    data: { suspect },
    draggable: true,
  }))
  return [...evidenceNodes, ...suspectNodes]
}

const THREAD_STYLE = {
  stroke: '#cc2222',
  strokeWidth: 2,
  strokeDasharray: '6 3',
}

// ── useIsMobile hook ───────────────────────────────────────────────────────────
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  )
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const handler = (e) => setIsMobile(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return isMobile
}

// ── Mobile list fallback ───────────────────────────────────────────────────────
function MobileList({ caseId }) {
  const { evidenceState, markEvidence } = useGameStore()
  const evState = evidenceState[caseId] || {}

  return (
    <div className={s.mobileList}>
      {EVIDENCE.map((ev) => {
        const status = evState[ev.id] || ev.status
        return (
          <div
            key={ev.id}
            className={s.mobileCard}
            onClick={() => {
              const next = status === 'unreviewed' ? 'reviewed' : status === 'reviewed' ? 'key' : 'unreviewed'
              markEvidence(caseId, ev.id, next)
            }}
          >
            <p className={s.mobileType}>{ev.type}</p>
            <p className={s.mobileTitle}>{ev.title}</p>
            <p className={s.mobileDesc}>{ev.desc}</p>
          </div>
        )
      })}
    </div>
  )
}

// ── Main CorkBoard component ───────────────────────────────────────────────────
export default function CorkBoard({ caseId }) {
  const isMobile = useIsMobile()
  const { boardLayouts, setBoardNodes, setBoardEdges } = useGameStore()
  const saved = boardLayouts[caseId] || {}

  const defaultNodes = buildDefaultNodes(caseId)
  const [nodes, setNodes, onNodesChange] = useNodesState(saved.nodes || defaultNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(saved.edges || [])
  const [selectedEdge, setSelectedEdge] = useState(null)
  const [deletePos, setDeletePos] = useState(null)

  // Debounced save
  const saveTimerNodes = useRef(null)
  const saveTimerEdges = useRef(null)

  const persistNodes = useCallback((ns) => {
    clearTimeout(saveTimerNodes.current)
    saveTimerNodes.current = setTimeout(() => setBoardNodes(caseId, ns), 500)
  }, [caseId, setBoardNodes])

  const persistEdges = useCallback((es) => {
    clearTimeout(saveTimerEdges.current)
    saveTimerEdges.current = setTimeout(() => setBoardEdges(caseId, es), 500)
  }, [caseId, setBoardEdges])

  const handleNodesChange = useCallback((changes) => {
    onNodesChange(changes)
    setNodes((ns) => { persistNodes(ns); return ns })
  }, [onNodesChange, setNodes, persistNodes])

  const handleEdgesChange = useCallback((changes) => {
    onEdgesChange(changes)
    setEdges((es) => { persistEdges(es); return es })
  }, [onEdgesChange, setEdges, persistEdges])

  const onConnect = useCallback((params) => {
    setEdges((es) => {
      const next = addEdge({ ...params, style: THREAD_STYLE, animated: true }, es)
      persistEdges(next)
      return next
    })
  }, [setEdges, persistEdges])

  const onEdgeClick = useCallback((event, edge) => {
    event.stopPropagation()
    setSelectedEdge(edge.id)
    setDeletePos({ x: event.clientX, y: event.clientY })
  }, [])

  const deleteSelectedEdge = useCallback(() => {
    setEdges((es) => {
      const next = es.filter((e) => e.id !== selectedEdge)
      persistEdges(next)
      return next
    })
    setSelectedEdge(null)
    setDeletePos(null)
  }, [selectedEdge, setEdges, persistEdges])

  const onPaneClick = useCallback(() => {
    setSelectedEdge(null)
    setDeletePos(null)
  }, [])

  if (isMobile) {
    return <MobileList caseId={caseId} />
  }

  return (
    <div className={s.boardContainer}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        onEdgeClick={onEdgeClick}
        onPaneClick={onPaneClick}
        nodeTypes={NODE_TYPES}
        defaultEdgeOptions={{ style: THREAD_STYLE, animated: true }}
        fitView
        fitViewOptions={{ padding: 0.12 }}
        minZoom={0.3}
        maxZoom={2}
        deleteKeyCode={null}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="rgba(240,200,140,0.12)"
        />
        <Controls showInteractive={false} />
        <MiniMap
          nodeColor={(node) => node.type === 'suspect' ? '#1a1208' : '#d4aa70'}
          maskColor="rgba(26,18,8,0.65)"
          style={{ background: '#4a3018' }}
        />
      </ReactFlow>

      {deletePos && selectedEdge && (
        <button
          className={s.edgeDeleteBtn}
          style={{ top: deletePos.y - 9, left: deletePos.x - 9, position: 'fixed' }}
          onClick={deleteSelectedEdge}
          title="Remove thread"
        >
          ×
        </button>
      )}
    </div>
  )
}
