import { useRef, useState } from 'react'

export interface Point {
  t: number // timestamp
  v: number // value
  label: string // tooltip detail, e.g. "60 kg × 8"
}

const W = 340
const H = 180
const PAD = { l: 36, r: 12, t: 14, b: 26 }

function niceTicks(min: number, max: number, count = 4): number[] {
  if (min === max) return [min]
  const raw = (max - min) / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const start = Math.floor(min / step) * step
  const ticks: number[] = []
  for (let v = start; v <= max + step * 0.01; v += step) ticks.push(Math.round(v * 100) / 100)
  return ticks
}

/** Single-series line chart with tap/hover crosshair + tooltip. */
export function ProgressChart({ points, unit }: { points: Point[]; unit: string }) {
  const [hover, setHover] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  if (points.length === 0) return null

  const vs = points.map((p) => p.v)
  const ticks = niceTicks(Math.min(...vs) * 0.9, Math.max(...vs) * 1.05)
  const yMin = ticks[0]
  const yMax = Math.max(ticks[ticks.length - 1], yMin + 1)
  const t0 = points[0].t
  const t1 = points[points.length - 1].t
  const x = (t: number) => (t1 === t0 ? (PAD.l + W - PAD.r) / 2 : PAD.l + ((t - t0) / (t1 - t0)) * (W - PAD.l - PAD.r))
  const y = (v: number) => PAD.t + (1 - (v - yMin) / (yMax - yMin)) * (H - PAD.t - PAD.b)
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ')
  const fmtDate = (t: number) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

  const onMove = (clientX: number) => {
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    const sx = ((clientX - r.left) / r.width) * W
    let best = 0
    points.forEach((p, i) => {
      if (Math.abs(x(p.t) - sx) < Math.abs(x(points[best].t) - sx)) best = i
    })
    setHover(best)
  }

  const h = hover != null ? points[hover] : null
  const last = points[points.length - 1]

  return (
    <div className="chart">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Progress chart, ${points.length} sessions, latest ${last.v} ${unit}`}
        onPointerMove={(e) => onMove(e.clientX)}
        onPointerDown={(e) => onMove(e.clientX)}
        onPointerLeave={() => setHover(null)}
      >
        {ticks.map((v) => (
          <g key={v}>
            <line className="grid" x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} />
            <text className="axis" x={PAD.l - 6} y={y(v) + 4} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        <text className="axis" x={PAD.l} y={H - 6}>
          {fmtDate(t0)}
        </text>
        {t1 !== t0 && (
          <text className="axis" x={W - PAD.r} y={H - 6} textAnchor="end">
            {fmtDate(t1)}
          </text>
        )}
        <path className="line" d={path} />
        {points.map((p, i) => (
          <circle key={i} className="dot" cx={x(p.t)} cy={y(p.v)} r={hover === i ? 5.5 : 4} />
        ))}
        {/* Direct label on the latest value only */}
        {hover == null && (
          <text className="value" x={x(last.t)} y={y(last.v) - 10} textAnchor={points.length > 1 ? 'end' : 'middle'}>
            {last.v} {unit}
          </text>
        )}
        {h && (
          <line className="crosshair" x1={x(h.t)} x2={x(h.t)} y1={PAD.t} y2={H - PAD.b} />
        )}
      </svg>
      {h && (
        <div
          className="tooltip"
          style={{ left: `${(x(h.t) / W) * 100}%`, transform: `translateX(${x(h.t) > W / 2 ? '-100%' : '0'})` }}
        >
          <strong>
            {h.v} {unit}
          </strong>
          <span>{fmtDate(h.t)}</span>
          <span>{h.label}</span>
        </div>
      )}
    </div>
  )
}
