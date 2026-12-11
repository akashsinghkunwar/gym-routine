import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, lastSetsFor, type Routine, type Session, type SetLog } from '../db'

export function WorkoutTab({ goToRoutines }: { goToRoutines: () => void }) {
  const routines = useLiveQuery(() => db.routines.orderBy('name').toArray(), [])
  const active = useLiveQuery(
    async () => (await db.sessions.toArray()).find((s) => !s.finishedAt) ?? null,
    [],
  )

  if (active === undefined || routines === undefined) return null
  if (active) return <ActiveSession key={active.id} session={active} />

  const start = async (r: Routine) => {
    const entries = await Promise.all(
      r.exercises.map(async (e) => {
        const last = await lastSetsFor(e.name)
        const sets: SetLog[] = Array.from({ length: e.sets }, (_, i) => ({
          weight: last?.[i]?.weight ?? last?.at(-1)?.weight ?? 0,
          reps: last?.[i]?.reps ?? (parseInt(e.reps) || 0),
          done: false,
        }))
        return { name: e.name, sets }
      }),
    )
    await db.sessions.add({
      routineName: r.name,
      startedAt: Date.now(),
      finishedAt: null,
      entries,
    } as Omit<Session, 'id'> as Session)
  }

  return (
    <section>
      <h1>Start workout</h1>
      {routines.length === 0 ? (
        <>
          <p className="muted">Create a routine first.</p>
          <button className="primary" onClick={goToRoutines}>Go to Routines</button>
        </>
      ) : (
        <ul className="list">
          {routines.map((r) => (
            <li key={r.id} onClick={() => start(r)}>
              <strong>{r.name}</strong>
              <span className="muted">{r.exercises.map((e) => e.name).join(' · ')}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function ActiveSession({ session }: { session: Session }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  // Local state keeps inputs instant; every change is persisted in the background.
  const [entries, setEntries] = useState(session.entries)
  const save = (next: Session['entries']) => {
    setEntries(next)
    db.sessions.update(session.id, { entries: next })
  }

  const setField = (ei: number, si: number, patch: Partial<SetLog>) =>
    save(
      entries.map((e, i) =>
        i !== ei ? e : { ...e, sets: e.sets.map((s, j) => (j === si ? { ...s, ...patch } : s)) },
      ),
    )

  const addSet = (ei: number) =>
    save(
      entries.map((e, i) => {
        if (i !== ei) return e
        const last = e.sets.at(-1) ?? { weight: 0, reps: 0, done: false }
        return { ...e, sets: [...e.sets, { ...last, done: false }] }
      }),
    )

  const finish = async () => {
    if (!confirm('Finish and save this workout?')) return
    const completed = entries
      .map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) }))
      .filter((e) => e.sets.length)
    await db.sessions.update(session.id, { finishedAt: Date.now(), entries: completed })
  }

  const discard = async () => {
    if (confirm('Discard this workout?')) await db.sessions.delete(session.id)
  }

  const elapsed = Math.floor((now - session.startedAt) / 1000)
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const ss = String(elapsed % 60).padStart(2, '0')

  return (
    <section>
      <div className="row">
        <h1>{session.routineName}</h1>
        <span className="timer">{mm}:{ss}</span>
      </div>
      {entries.map((e, ei) => (
        <div key={ei} className="card">
          <h2>{e.name}</h2>
          <div className="set-grid header">
            <span>Set</span><span>kg</span><span>Reps</span><span>✓</span>
          </div>
          {e.sets.map((s, si) => (
            <div key={si} className={`set-grid ${s.done ? 'done' : ''}`}>
              <span>{si + 1}</span>
              <input
                type="number"
                inputMode="decimal"
                value={s.weight}
                onChange={(ev) => setField(ei, si, { weight: Number(ev.target.value) })}
              />
              <input
                type="number"
                inputMode="numeric"
                value={s.reps}
                onChange={(ev) => setField(ei, si, { reps: Number(ev.target.value) })}
              />
              <input
                type="checkbox"
                checked={s.done}
                onChange={(ev) => setField(ei, si, { done: ev.target.checked })}
              />
            </div>
          ))}
          <button onClick={() => addSet(ei)}>+ Set</button>
        </div>
      ))}
      <div className="row">
        <button className="danger" onClick={discard}>Discard</button>
        <button className="primary" onClick={finish}>Finish workout</button>
      </div>
    </section>
  )
}
