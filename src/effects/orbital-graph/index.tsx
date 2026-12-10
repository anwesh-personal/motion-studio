import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { EffectDefinition } from '../../types'
import { usePrefersReducedMotion } from '../../lib/scroll'

export type OrbitalCategory = 'core' | 'threats' | 'leadership' | 'industries' | 'freedom' | 'future'

export type OrbitalNode = {
  id: string
  label: string
  sub: string
  category: OrbitalCategory
  x: number
  y: number
  risk: string
  mandate: string
  solution: string
}

const CATEGORY_META: Record<OrbitalCategory, { label: string; color: string; glow: string }> = {
  core: { label: 'Foundation', color: '#38e8b0', glow: 'rgba(56, 232, 176, 0.45)' },
  threats: { label: 'Imminent Threats', color: '#ff5c7a', glow: 'rgba(255, 92, 122, 0.45)' },
  leadership: { label: 'C-Suite & Board', color: '#58a6ff', glow: 'rgba(88, 166, 255, 0.45)' },
  industries: { label: 'Key Industries', color: '#a882ff', glow: 'rgba(168, 130, 255, 0.45)' },
  freedom: { label: 'Freedom & Survival', color: '#4ade80', glow: 'rgba(74, 222, 128, 0.45)' },
  future: { label: 'The Future', color: '#facc15', glow: 'rgba(250, 204, 21, 0.45)' },
}

const DEFAULT_NODES: OrbitalNode[] = [
  {
    id: 'hub',
    label: 'PRIVATE HUB',
    sub: 'Sovereign Core',
    category: 'core',
    x: 420,
    y: 300,
    risk: 'Without an independent, tamper-evident record under your own control, organizations are trapped between leaking secrets on public chains or relying on editable logs.',
    mandate: 'SOX 302/404 · SEC 10b-5 · EU AI Act · DORA · GDPR · HIPAA · FRCP 37(e)',
    solution: 'Inside your own perimeter, the sovereign core enforces budgets, human-in-the-lead sign-off, and cryptographic receipts before money or data ever moves.',
  },
  // Inner leadership ring
  {
    id: 'ceo',
    label: 'CEO',
    sub: 'Survival & Growth',
    category: 'leadership',
    x: 410,
    y: 185,
    risk: 'Unchecked autonomous agents can trigger existential brand, legal, and capital events in milliseconds.',
    mandate: 'Board fiduciary oversight · Enterprise AI governance charter',
    solution: 'Real-time executive kill-switches, verifiable spend caps, and instant board-ready lineage.',
  },
  {
    id: 'board',
    label: 'Board',
    sub: 'Fiduciary Oversight',
    category: 'leadership',
    x: 505,
    y: 215,
    risk: 'Directors face personal liability when AI controls exist only on slide decks instead of enforced runtime code.',
    mandate: 'Caremark duties · SEC cyber & AI disclosure rules',
    solution: 'Tamper-proof cryptographic proofs demonstrating continuous technical enforcement.',
  },
  {
    id: 'cfo',
    label: 'CFO',
    sub: 'Spend & Margin',
    category: 'leadership',
    x: 545,
    y: 305,
    risk: 'Runaway inference loops and opaque SaaS billing burn margin silently.',
    mandate: 'SOX 404 internal controls · Cost-center attribution',
    solution: 'Per-agent hard dollar budgets enforced synchronously prior to execution.',
  },
  {
    id: 'gc',
    label: 'Gen. Counsel',
    sub: 'Privilege & Evidence',
    category: 'leadership',
    x: 500,
    y: 390,
    risk: 'Mutable cloud logs fail evidentiary scrutiny during litigation or regulatory exams.',
    mandate: 'FRE 901/902 · FRCP 37(e) spoliation safe harbor',
    solution: 'Hash-chained audit trails anchored without ever exposing privileged payloads.',
  },
  {
    id: 'ciso',
    label: 'CISO',
    sub: 'Pre-Action Defense',
    category: 'leadership',
    x: 410,
    y: 418,
    risk: 'Post-incident SIEM alerts arrive hours after an autonomous exfiltration has already completed.',
    mandate: 'NIST AI RMF · Zero-Trust Architecture',
    solution: 'Policy gates evaluate every tool call before execution leaves the boundary.',
  },
  {
    id: 'coo',
    label: 'COO',
    sub: 'Uptime & Velocity',
    category: 'leadership',
    x: 318,
    y: 375,
    risk: 'Manual compliance committees bottleneck engineering velocity by months.',
    mandate: 'Operational resilience · DORA ICT risk',
    solution: 'Automated policy-as-code clears safe actions in single-digit milliseconds.',
  },
  {
    id: 'chro',
    label: 'CHRO',
    sub: 'Workforce & Dignity',
    category: 'leadership',
    x: 295,
    y: 290,
    risk: 'Opaque hiring and performance models invite discrimination suits and erode trust.',
    mandate: 'EU AI Act High-Risk HR · NYC Local Law 144',
    solution: 'Deterministic bias checks and human-in-the-lead approvals on every workforce action.',
  },
  {
    id: 'cro',
    label: 'CRO / CMO',
    sub: 'Customer Trust',
    category: 'leadership',
    x: 330,
    y: 215,
    risk: 'Hallucinated claims or leaked customer prompts destroy enterprise deals overnight.',
    mandate: 'FTC truth-in-advertising · Enterprise DPA',
    solution: 'Verifiable provenance badges buyers can audit without seeing internal trade secrets.',
  },
  // Outer threats
  {
    id: 'hyperscaler',
    label: 'Hyperscaler Capture',
    sub: 'Monopoly on Truth',
    category: 'threats',
    x: 430,
    y: 66,
    risk: 'Renting both intelligence and audit logs from the same cloud giant surrenders institutional sovereignty.',
    mandate: 'Vendor concentration limits · Sovereign data residency',
    solution: 'Run portable open-weights and local verification on hardware you actually own.',
  },
  {
    id: 'editable-logs',
    label: 'Editable Log Trap',
    sub: 'Zero Credibility',
    category: 'threats',
    x: 688,
    y: 235,
    risk: 'Any database an admin can UPDATE or DELETE can be challenged as altered in court.',
    mandate: 'SEC 17a-4 WORM · Immutable audit retention',
    solution: 'Append-only cryptographic receipts sealed at the moment of action.',
  },
  {
    id: 'deepfakes',
    label: 'CGI & Deepfakes',
    sub: 'Synthetic Fraud Wave',
    category: 'threats',
    x: 650,
    y: 495,
    risk: 'Voice clones and synthetic video bypass traditional human approval workflows.',
    mandate: 'FinCEN fraud controls · C2PA provenance',
    solution: 'Hardware-backed signatures tie every high-value instruction to verified identity.',
  },
  {
    id: 'quantum',
    label: 'Quantum Cliff',
    sub: 'Harvest Now, Decrypt',
    category: 'threats',
    x: 155,
    y: 465,
    risk: 'Sensitive secrets exposed on public ledgers today will be decrypted tomorrow.',
    mandate: 'NIST Post-Quantum Cryptography transition',
    solution: 'Keep raw data off-chain and local; publish only zero-knowledge commitments.',
  },
  {
    id: 'cyber-speed',
    label: 'Agent & Cyber Speed',
    sub: 'Millions of Events/Day',
    category: 'threats',
    x: 120,
    y: 230,
    risk: 'Human-speed SOC teams cannot manually review machine-speed autonomous swarms.',
    mandate: 'Continuous automated control monitoring',
    solution: 'Deterministic sub-millisecond guardrails scale linearly with agent volume.',
  },
  // Industries
  {
    id: 'banking',
    label: 'Banking & Rails',
    sub: '24/7 Instant Money',
    category: 'industries',
    x: 535,
    y: 120,
    risk: 'Instant settlement leaves zero window to claw back unauthorized agentic transfers.',
    mandate: 'BSA/AML · FedNow · PSD3',
    solution: 'Pre-settlement cryptographic authorization bound to treasury policy.',
  },
  {
    id: 'insurance',
    label: 'Insurance',
    sub: 'Coverage & Claims',
    category: 'industries',
    x: 642,
    y: 365,
    risk: 'Underwriters exclude unverified AI systems from cyber and E&O coverage.',
    mandate: 'Actuarial proof of technical controls',
    solution: 'Live compliance scorecards unlock lower premiums and guaranteed insurability.',
  },
  {
    id: 'health',
    label: 'Health & Infra',
    sub: 'Life-Safety & IP',
    category: 'industries',
    x: 175,
    y: 350,
    risk: 'Clinical or grid mistakes are irreversible and carry severe statutory penalties.',
    mandate: 'HIPAA · FDA SaMD · NERC CIP',
    solution: 'Air-gap capable local inference with mandatory clinician or operator sign-off.',
  },
  // Freedom & Future
  {
    id: 'prove-all',
    label: 'Prove Everything',
    sub: 'Reveal Zero Secrets',
    category: 'freedom',
    x: 270,
    y: 505,
    risk: 'Auditors demand proof, but sharing raw prompts leaks crown-jewel IP.',
    mandate: 'Data minimization · Confidential compute',
    solution: 'Selective disclosure proofs confirm rule compliance while keeping payloads private.',
  },
  {
    id: 'early-mover',
    label: 'Early-Mover Win',
    sub: 'Tipping Point',
    category: 'freedom',
    x: 515,
    y: 510,
    risk: 'Waiting for regulation to stabilize lets faster compliant rivals capture regulated accounts.',
    mandate: 'Enterprise procurement readiness',
    solution: 'Turn verifiable trust into an immediate sales accelerator.',
  },
  {
    id: 'faa-grid',
    label: 'FAA & Grid Scale',
    sub: 'Zero Finger-Pointing',
    category: 'future',
    x: 615,
    y: 105,
    risk: 'Multi-vendor autonomous infrastructure breaks down when nobody trusts shared telemetry.',
    mandate: 'Black-box flight recorder standard for AI',
    solution: 'Shared verifiable chronology across fleets, suppliers, and regulators.',
  },
  {
    id: 'breaches-obsolete',
    label: 'Breaches Obsolete',
    sub: 'Zero Visible PII',
    category: 'future',
    x: 215,
    y: 125,
    risk: 'Centralized honey-pots guarantee recurring mass data breaches.',
    mandate: 'Privacy-by-architecture',
    solution: 'Sovereign edge vaults eliminate centralized PII aggregation altogether.',
  },
]

const DEFAULT_EDGES: [string, string][] = [
  ['hub', 'ceo'],
  ['hub', 'board'],
  ['hub', 'cfo'],
  ['hub', 'gc'],
  ['hub', 'ciso'],
  ['hub', 'coo'],
  ['hub', 'chro'],
  ['hub', 'cro'],
  ['hub', 'hyperscaler'],
  ['hub', 'editable-logs'],
  ['hub', 'deepfakes'],
  ['hub', 'quantum'],
  ['hub', 'cyber-speed'],
  ['hub', 'banking'],
  ['hub', 'insurance'],
  ['hub', 'health'],
  ['hub', 'prove-all'],
  ['hub', 'early-mover'],
  ['hub', 'faa-grid'],
  ['hub', 'breaches-obsolete'],
  // Cross-links for authentic constellation web
  ['ceo', 'hyperscaler'],
  ['board', 'banking'],
  ['board', 'faa-grid'],
  ['cfo', 'insurance'],
  ['cfo', 'editable-logs'],
  ['gc', 'deepfakes'],
  ['gc', 'early-mover'],
  ['ciso', 'prove-all'],
  ['ciso', 'quantum'],
  ['coo', 'health'],
  ['chro', 'cyber-speed'],
  ['cro', 'breaches-obsolete'],
  ['banking', 'faa-grid'],
  ['cyber-speed', 'breaches-obsolete'],
  ['quantum', 'prove-all'],
]

/** Interactive radial constellation map with draggable glowing orbs, flowing energy paths, filters, zoom, and live node inspector. */
export function OrbitalGraph({
  initialNodes = DEFAULT_NODES,
  edges = DEFAULT_EDGES,
  className,
}: {
  initialNodes?: OrbitalNode[]
  edges?: [string, string][]
  className?: string
}) {
  const [nodes, setNodes] = useState<OrbitalNode[]>(initialNodes)
  const [selectedId, setSelectedId] = useState<string>('hub')
  const [filter, setFilter] = useState<OrbitalCategory | 'all'>('all')
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const svgRef = useRef<SVGSVGElement>(null)
  const dragRef = useRef<{ kind: 'node' | 'pan'; id?: string; startX: number; startY: number; origX: number; origY: number } | null>(null)
  const reduced = usePrefersReducedMotion()

  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes])
  const selected = byId.get(selectedId) ?? nodes[0]

  const categoryCounts = useMemo(() => {
    const counts: Partial<Record<OrbitalCategory, number>> = {}
    for (const n of nodes) counts[n.category] = (counts[n.category] ?? 0) + 1
    return counts
  }, [nodes])

  const connectedToSelected = useMemo(() => {
    const set = new Set<string>([selectedId])
    for (const [a, b] of edges) {
      if (a === selectedId) set.add(b)
      if (b === selectedId) set.add(a)
    }
    return set
  }, [edges, selectedId])

  function clientToSvg(clientX: number, clientY: number) {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const rect = svg.getBoundingClientRect()
    const scaleX = 840 / Math.max(1, rect.width)
    const scaleY = 600 / Math.max(1, rect.height)
    return {
      x: ((clientX - rect.left) * scaleX - 420 - pan.x) / zoom + 420,
      y: ((clientY - rect.top) * scaleY - 300 - pan.y) / zoom + 300,
    }
  }

  function onNodePointerDown(event: ReactPointerEvent, node: OrbitalNode) {
    event.stopPropagation()
    setSelectedId(node.id)
    const pt = clientToSvg(event.clientX, event.clientY)
    dragRef.current = { kind: 'node', id: node.id, startX: pt.x, startY: pt.y, origX: node.x, origY: node.y }
    ;(event.currentTarget as Element).setPointerCapture(event.pointerId)
  }

  function onBgPointerDown(event: ReactPointerEvent<SVGSVGElement>) {
    dragRef.current = { kind: 'pan', startX: event.clientX, startY: event.clientY, origX: pan.x, origY: pan.y }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function onPointerMove(event: ReactPointerEvent<SVGSVGElement>) {
    const d = dragRef.current
    if (!d) return
    if (d.kind === 'node' && d.id) {
      const pt = clientToSvg(event.clientX, event.clientY)
      const nx = d.origX + (pt.x - d.startX)
      const ny = d.origY + (pt.y - d.startY)
      setNodes((prev) => prev.map((n) => (n.id === d.id ? { ...n, x: nx, y: ny } : n)))
    } else if (d.kind === 'pan') {
      setPan({ x: d.origX + (event.clientX - d.startX), y: d.origY + (event.clientY - d.startY) })
    }
  }

  function onPointerUp() {
    dragRef.current = null
  }

  const filterKeys: OrbitalCategory[] = ['threats', 'leadership', 'industries', 'freedom', 'future']
  const selMeta = CATEGORY_META[selected.category]

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 540,
        display: 'grid',
        gridTemplateRows: 'auto 1fr',
        background: '#070a10',
        color: '#f4f1ea',
        overflow: 'hidden',
        fontFamily: 'Outfit, system-ui, sans-serif',
      }}
    >
      <style>{`
        @keyframes ms-flow { to { stroke-dashoffset: -48; } }
        @keyframes ms-pulse-ring { 0%, 100% { opacity: 0.35; } 50% { opacity: 0.85; } }
      `}</style>

      {/* Top Category Filter Pills */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
          padding: '12px 16px',
          borderBottom: '1px solid rgba(255,255,255,0.09)',
          background: 'rgba(10, 14, 22, 0.78)',
          backdropFilter: 'blur(14px)',
          zIndex: 3,
        }}
      >
        <button
          type="button"
          onClick={() => setFilter('all')}
          style={{
            borderRadius: 999,
            padding: '5px 12px',
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            border: filter === 'all' ? '1px solid #38e8b0' : '1px solid rgba(255,255,255,0.14)',
            background: filter === 'all' ? 'rgba(56, 232, 176, 0.16)' : 'rgba(255,255,255,0.04)',
            color: filter === 'all' ? '#38e8b0' : '#cbd5e1',
          }}
        >
          All ({nodes.length})
        </button>
        {filterKeys.map((cat) => {
          const meta = CATEGORY_META[cat]
          const active = filter === cat
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(active ? 'all' : cat)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                borderRadius: 999,
                padding: '5px 12px',
                fontSize: 12,
                fontWeight: 500,
                cursor: 'pointer',
                border: active ? `1px solid ${meta.color}` : '1px solid rgba(255,255,255,0.12)',
                background: active ? `${meta.color}22` : 'rgba(255,255,255,0.03)',
                color: active ? '#fff' : '#9ea8bd',
              }}
            >
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: meta.color, boxShadow: `0 0 8px ${meta.color}` }} />
              {meta.label} ({categoryCounts[cat] ?? 0})
            </button>
          )
        })}
      </div>

      {/* Main Split: Constellation Canvas + Glass Inspector */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.55fr) minmax(240px, 0.95fr)',
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        {/* Interactive Orbital Canvas */}
        <div
          style={{
            position: 'relative',
            minHeight: 0,
            overflow: 'hidden',
            background:
              'radial-gradient(circle at 50% 50%, rgba(28, 72, 82, 0.22), rgba(7, 10, 16, 0.96) 68%), radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 24px 24px',
          }}
        >
          <svg
            ref={svgRef}
            viewBox="0 0 840 600"
            style={{ width: '100%', height: '100%', display: 'block', touchAction: 'none', cursor: 'grab' }}
            onPointerDown={onBgPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onWheel={(event) => {
              if (!event.ctrlKey && !event.metaKey) return
              event.preventDefault()
              setZoom((z) => Math.min(2.1, Math.max(0.55, z - event.deltaY * 0.0015)))
            }}
          >
            <defs>
              <filter id="orb-glow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <g transform={`translate(${420 + pan.x}, ${300 + pan.y}) scale(${zoom}) translate(-420, -300)`}>
              {/* Concentric radar orbit rings */}
              {[120, 215, 295].map((r) => (
                <circle
                  key={r}
                  cx="420"
                  cy="300"
                  r={r}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.1)"
                  strokeDasharray="3 6"
                />
              ))}

              {/* Curved energy filaments */}
              {edges.map(([aId, bId], idx) => {
                const a = byId.get(aId)
                const b = byId.get(bId)
                if (!a || !b) return null
                const isHubLink = aId === 'hub' || bId === 'hub'
                const other = aId === 'hub' ? b : a
                const matchesFilter = filter === 'all' || other.category === filter || b.category === filter
                const highlighted = aId === selectedId || bId === selectedId
                const color = CATEGORY_META[other.category].color
                const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.08
                const my = (a.y + b.y) / 2 - (b.x - a.x) * 0.08
                const d = `M ${a.x} ${a.y} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x} ${b.y}`
                return (
                  <g key={`${aId}-${bId}-${idx}`}>
                    <path
                      d={d}
                      fill="none"
                      stroke={highlighted ? color : isHubLink ? color : 'rgba(148, 163, 184, 0.22)'}
                      strokeOpacity={!matchesFilter ? 0.08 : highlighted ? 0.9 : isHubLink ? 0.36 : 0.16}
                      strokeWidth={highlighted ? 2.4 : isHubLink ? 1.5 : 0.9}
                    />
                    {isHubLink && matchesFilter ? (
                      <path
                        d={d}
                        fill="none"
                        stroke={color}
                        strokeOpacity={highlighted ? 0.95 : 0.55}
                        strokeWidth={highlighted ? 2.8 : 1.8}
                        strokeDasharray="6 18"
                        style={{ animation: reduced ? undefined : `ms-flow ${highlighted ? '1.2s' : '2.4s'} linear infinite` }}
                      />
                    ) : null}
                  </g>
                )
              })}

              {/* Glowing Draggable Orbital Nodes */}
              {nodes.map((node) => {
                const meta = CATEGORY_META[node.category]
                const isHub = node.id === 'hub'
                const isSelected = node.id === selectedId
                const isConnected = connectedToSelected.has(node.id)
                const matchesFilter = filter === 'all' || node.category === filter || isHub
                const opacity = !matchesFilter ? 0.2 : isConnected ? 1 : 0.65
                const r = isHub ? 44 : 18

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x.toFixed(1)}, ${node.y.toFixed(1)})`}
                    style={{ cursor: 'grab', opacity, transition: 'opacity 220ms ease' }}
                    onPointerDown={(e) => onNodePointerDown(e, node)}
                  >
                    {/* Outer halo glow */}
                    <circle
                      r={isSelected ? r + 14 : r + 7}
                      fill={meta.glow}
                      fillOpacity={isSelected ? 0.32 : 0.14}
                      style={{ animation: isHub && !reduced ? 'ms-pulse-ring 2.6s ease-in-out infinite' : undefined }}
                    />
                    {/* Core orb */}
                    <circle
                      r={r}
                      fill={isHub ? '#0c2320' : '#0b101b'}
                      stroke={meta.color}
                      strokeWidth={isSelected ? 3 : 2}
                      filter="url(#orb-glow)"
                    />
                    {isHub ? (
                      <>
                        <text textAnchor="middle" y="-6" fill="#38e8b0" fontSize="9" fontWeight="700" letterSpacing="2">
                          CORE
                        </text>
                        <text textAnchor="middle" y="9" fill="#ffffff" fontSize="11" fontWeight="700" letterSpacing="1">
                          PRIVATE
                        </text>
                        <text textAnchor="middle" y="21" fill="#8ad8c4" fontSize="8" letterSpacing="1">
                          SIDECHAIN
                        </text>
                      </>
                    ) : (
                      <>
                        <circle r="5" fill={meta.color} />
                        <text
                          textAnchor="middle"
                          y={r + 15}
                          fill={isSelected ? '#ffffff' : '#dce3ef'}
                          fontSize="11"
                          fontWeight="600"
                          style={{ pointerEvents: 'none', userSelect: 'none' }}
                        >
                          {node.label}
                        </text>
                        <text
                          textAnchor="middle"
                          y={r + 27}
                          fill="#808ca3"
                          fontSize="8.5"
                          style={{ pointerEvents: 'none', userSelect: 'none' }}
                        >
                          {node.sub}
                        </text>
                      </>
                    )}
                  </g>
                )
              })}
            </g>
          </svg>

          {/* Vertical Zoom & Reset Control Rail */}
          <div
            style={{
              position: 'absolute',
              right: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              display: 'grid',
              gap: 4,
              padding: 6,
              borderRadius: 16,
              background: 'rgba(12, 16, 26, 0.82)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            {[
              { label: '+', title: 'Zoom in', fn: () => setZoom((z) => Math.min(2, z + 0.18)) },
              { label: '−', title: 'Zoom out', fn: () => setZoom((z) => Math.max(0.6, z - 0.18)) },
              { label: '⊡', title: 'Center view', fn: () => { setZoom(1); setPan({ x: 0, y: 0 }) } },
              { label: '↺', title: 'Reset node positions', fn: () => { setNodes(initialNodes); setZoom(1); setPan({ x: 0, y: 0 }) } },
            ].map((btn) => (
              <button
                key={btn.title}
                type="button"
                title={btn.title}
                onClick={btn.fn}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 9,
                  border: 0,
                  background: 'rgba(255,255,255,0.05)',
                  color: '#dce3ef',
                  fontSize: 15,
                  cursor: 'pointer',
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div
            style={{
              position: 'absolute',
              left: 14,
              bottom: 12,
              background: 'rgba(8, 12, 20, 0.72)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 999,
              padding: '5px 11px',
              fontSize: 11,
              color: '#9ea8bd',
              pointerEvents: 'none',
            }}
          >
            Click any orb to inspect · Drag orbs to rearrange
          </div>
        </div>

        {/* Right-Hand Glassmorphic Node Inspector */}
        <aside
          style={{
            borderLeft: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(13, 17, 26, 0.88)',
            padding: 18,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <span
            style={{
              alignSelf: 'flex-start',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              borderRadius: 999,
              padding: '4px 10px',
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: selMeta.color,
              background: `${selMeta.color}18`,
              border: `1px solid ${selMeta.color}55`,
            }}
          >
            ● {selMeta.label}
          </span>

          <div>
            <h3 style={{ margin: 0, fontFamily: 'Fraunces, Georgia, serif', fontSize: 22, fontWeight: 500, lineHeight: 1.15 }}>
              {selected.label}
            </h3>
            <div style={{ fontSize: 12.5, color: '#9ea8bd', marginTop: 2 }}>{selected.sub}</div>
          </div>

          <div
            style={{
              borderRadius: 14,
              padding: 13,
              background: 'rgba(255, 92, 122, 0.08)',
              border: '1px solid rgba(255, 92, 122, 0.25)',
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', color: '#ff7b93', textTransform: 'uppercase' }}>
              Daily Risk &amp; Pressure
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 12.5, lineHeight: 1.5, color: '#dbe3f2' }}>{selected.risk}</p>
          </div>

          <div
            style={{
              borderRadius: 14,
              padding: 13,
              background: 'rgba(88, 166, 255, 0.08)',
              border: '1px solid rgba(88, 166, 255, 0.25)',
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', color: '#7cc0ff', textTransform: 'uppercase' }}>
              Mandates &amp; Standards
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 12, fontWeight: 600, lineHeight: 1.5, color: '#f4f1ea' }}>{selected.mandate}</p>
          </div>

          <div
            style={{
              borderRadius: 14,
              padding: 13,
              background: 'rgba(56, 232, 176, 0.08)',
              border: '1px solid rgba(56, 232, 176, 0.28)',
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', color: '#38e8b0', textTransform: 'uppercase' }}>
              How The Core Solves It
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 12.5, lineHeight: 1.5, color: '#dbe3f2' }}>{selected.solution}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

export const orbitalGraph: EffectDefinition = {
  id: 'orbital-graph',
  name: 'Orbital constellation',
  summary: 'Interactive radial hub-and-spoke network with draggable glowing orbs, animated energy paths, category filters, and a live inspector.',
  drivers: ['pointer', 'drag', 'time'],
  componentName: 'OrbitalGraph',
  Component: OrbitalGraph,
}
