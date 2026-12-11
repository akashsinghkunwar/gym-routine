import { useState } from 'react'
import type { Session } from '../db'
import { ProgressChart, type Point } from './ProgressChart'

interface Series {
  name: string
  weighted: boolean // false = bodyweight / time: chart reps instead of kg
  unit: string
  points: Point[]
}

function buildSeries(sessions: Session[]): Series[] {
  const map = new Map<string, Series>()
  const chrono = [...sessions].sort((a, b) => a.startedAt - b.startedAt)
  for (const s of chrono) {
    for (const e of s.entries) {
      const sets = e.sets.filter((x) => x.done !== false)
      if (!sets.length) continue
      let series = map.get(e.name)
      if (!series) {
        series = { name: e.name, weighted: false, unit: '', points: [] }
        map.set(e.name, series)
      }
      const unitWord = e.unit === 'sec' ? 'sec' : e.unit === 'm' ? 'm' : 'reps'
      const heaviest = sets.reduce((b, x) => (x.weight > b.weight || (x.weight === b.weight && x.reps > b.reps) ? x : b))
      const mostReps = sets.reduce((b, x) => (x.reps > b.reps ? x : b))
      series.points.push(
        heaviest.weight > 0
          ? { t: s.startedAt, v: heaviest.weight, label: `Best set ${heaviest.weight} kg × ${heaviest.reps}` }
          : { t: s.startedAt, v: mostReps.reps, label: `Best set ${mostReps.reps} ${unitWord}` },
      )
      if (heaviest.weight > 0) series.weighted = true
      if (!series.unit) series.unit = unitWord
    }
  }
  // Weighted exercises chart kg; drop any early bodyweight-only points so units don't mix
  for (const sr of map.values()) {
    if (sr.weighted) {
      sr.points = sr.points.filter((p) => p.label.includes('kg'))
      sr.unit = 'kg'
    }
  }
  return [...map.values()]
}

export function Progress({ sessions }: { sessions: Session[] }) {
  const series = buildSeries(sessions)
  const [pick, setPick] = useState<string | null>(null)
  if (!series.length) return null

  // Default: the exercise logged most often
  const byCount = [...series].sort((a, b) => b.points.length - a.points.length)
  const current = series.find((s) => s.name === pick) ?? byCount[0]
  const first = current.points[0]
  const last = current.points[current.points.length - 1]
  const best = current.points.reduce((b, p) => (p.v > b.v ? p : b))
  const gain = last.v - first.v

  return (
    <>
      <h3>Progress</h3>
      <div className="card">
        <select value={current.name} onChange={(e) => setPick(e.target.value)}>
          {[...series]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((s) => (
              <option key={s.name} value={s.name}>
                {s.name} ({s.points.length})
              </option>
            ))}
        </select>
        <div className="stat-row">
          <div>
            <strong>
              {best.v} {current.unit}
            </strong>
            <span>best</span>
          </div>
          <div>
            <strong>
              {gain > 0 ? '+' : ''}
              {Math.round(gain * 10) / 10} {current.unit}
            </strong>
            <span>since first</span>
          </div>
          <div>
            <strong>{current.points.length}</strong>
            <span>sessions</span>
          </div>
        </div>
        {current.points.length > 1 ? (
          <ProgressChart points={current.points} unit={current.unit} />
        ) : (
          <p className="muted small">Log this exercise one more time to see a chart.</p>
        )}
        <p className="muted small">
          {current.weighted ? 'Heaviest set each workout. Tap the chart for details.' : `Best set each workout (${current.unit}).`}
        </p>
      </div>

      <h3>Personal records</h3>
      <table className="pr-table">
        <thead>
          <tr>
            <th>Exercise</th>
            <th>Best</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {[...series]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((s) => {
              const b = s.points.reduce((x, p) => (p.v > x.v ? p : x))
              return (
                <tr key={s.name} onClick={() => setPick(s.name)} className={s.name === current.name ? 'sel' : ''}>
                  <td>{s.name}</td>
                  <td>{b.label.replace('Best set ', '')}</td>
                  <td>{new Date(b.t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</td>
                </tr>
              )
            })}
        </tbody>
      </table>
    </>
  )
}
