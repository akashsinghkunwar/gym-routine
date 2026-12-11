import { useRef } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, exportData, importData } from '../db'
import { Progress } from '../components/Progress'

export function HistoryTab() {
  const sessions = useLiveQuery(
    async () => (await db.sessions.orderBy('startedAt').reverse().toArray()).filter((s) => s.finishedAt),
    [],
  )
  const fileRef = useRef<HTMLInputElement>(null)

  const backup = async () => {
    const blob = new Blob([await exportData()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `gym-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const restore = async (file: File) => {
    if (!confirm('Restore will REPLACE all current data. Continue?')) return
    try {
      await importData(await file.text())
      alert('Restored.')
    } catch (e) {
      alert(`Restore failed: ${(e as Error).message}`)
    }
  }

  return (
    <section>
      <h1>History</h1>
      {sessions?.length === 0 && <p className="muted">No finished workouts yet.</p>}
      {sessions && sessions.length > 0 && (
        <>
          <Progress sessions={sessions} />
          <h3>Workouts</h3>
        </>
      )}
      {sessions?.map((s) => {
        const mins = Math.round(((s.finishedAt ?? s.startedAt) - s.startedAt) / 60000)
        const volume = s.entries.reduce(
          (t, e) => t + e.sets.reduce((u, x) => u + x.weight * x.reps, 0),
          0,
        )
        return (
          <details key={s.id} className="card">
            <summary>
              <strong>{s.routineName}</strong>
              <span className="muted">
                {new Date(s.startedAt).toLocaleDateString(undefined, {
                  weekday: 'short', day: 'numeric', month: 'short',
                })}{' '}
                · {mins} min ·{' '}
                {volume > 0 ? `${Math.round(volume)} kg lifted` : `${s.entries.reduce((t, e) => t + e.sets.length, 0)} sets`}
              </span>
            </summary>
            {s.entries.map((e, i) => (
              <p key={i}>
                <strong>{e.name}</strong>
                <br />
                <span className="muted">{e.sets.map((x) => `${x.weight}×${x.reps}`).join(', ')}</span>
              </p>
            ))}
            <button
              className="danger"
              onClick={() => confirm('Delete this workout?') && db.sessions.delete(s.id)}
            >
              Delete
            </button>
          </details>
        )
      })}
      <h2>Backup</h2>
      <p className="muted">Data lives only on this device. Export a backup now and then.</p>
      <div className="row">
        <button onClick={backup}>Export</button>
        <button onClick={() => fileRef.current?.click()}>Import</button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          hidden
          onChange={(e) => e.target.files?.[0] && restore(e.target.files[0])}
        />
      </div>
    </section>
  )
}
