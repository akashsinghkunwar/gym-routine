import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, resetProgram, type ExerciseTemplate, type Routine } from '../db'

export function RoutinesTab() {
  const routines = useLiveQuery(
    async () =>
      (await db.routines.toArray()).sort(
        (a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name),
      ),
    [],
  )
  const [editing, setEditing] = useState<Routine | null>(null)

  if (editing) return <RoutineEditor routine={editing} onDone={() => setEditing(null)} />

  return (
    <section>
      <h1>Workouts</h1>
      <p className="muted">Tap a workout to change exercises, sets or reps.</p>
      <ul className="list">
        {routines?.map((r) => (
          <li key={r.id} onClick={() => setEditing(r)}>
            <strong>
              {r.order ? `Day ${r.order} · ` : ''}
              {r.name}
            </strong>
            <span className="muted">
              {r.focus ? `${r.focus} · ` : ''}
              {r.exercises.length} exercises
            </span>
          </li>
        ))}
      </ul>
      <button
        className="primary"
        onClick={() => setEditing({ id: 0, name: '', exercises: [] })}
      >
        + New workout
      </button>
      <button
        className="block"
        onClick={async () => {
          if (confirm('Restore the 5-day program to its original exercises? Your own extra workouts and your history are kept.'))
            await resetProgram()
        }}
      >
        Reset program to default
      </button>
    </section>
  )
}

function RoutineEditor({ routine, onDone }: { routine: Routine; onDone: () => void }) {
  const [name, setName] = useState(routine.name)
  const [exercises, setExercises] = useState<ExerciseTemplate[]>(routine.exercises)

  const update = (i: number, patch: Partial<ExerciseTemplate>) =>
    setExercises(exercises.map((e, j) => (j === i ? { ...e, ...patch } : e)))
  const move = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= exercises.length) return
    const next = [...exercises]
    ;[next[i], next[j]] = [next[j], next[i]]
    setExercises(next)
  }

  const save = async () => {
    const clean = exercises.filter((e) => e.name.trim())
    const data = { name: name.trim() || 'Untitled', exercises: clean }
    if (routine.id) await db.routines.update(routine.id, data)
    else await db.routines.add(data as Routine)
    onDone()
  }

  const remove = async () => {
    if (routine.id && confirm(`Delete "${routine.name}"?`)) {
      await db.routines.delete(routine.id)
      onDone()
    }
  }

  return (
    <section>
      <div className="row">
        <button onClick={onDone}>‹ Back</button>
        <button className="primary" onClick={save}>Save</button>
      </div>
      <input
        className="title-input"
        placeholder="Routine name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      {exercises.map((e, i) => (
        <div key={i} className="card">
          <input
            placeholder="Exercise (e.g. Bench Press)"
            value={e.name}
            onChange={(ev) => update(i, { name: ev.target.value })}
          />
          <div className="row">
            <label>
              Sets
              <input
                type="number"
                inputMode="numeric"
                min={1}
                value={e.sets}
                onChange={(ev) => update(i, { sets: Number(ev.target.value) || 1 })}
              />
            </label>
            <label>
              Reps
              <input value={e.reps} onChange={(ev) => update(i, { reps: ev.target.value })} />
            </label>
            <button onClick={() => move(i, -1)}>↑</button>
            <button onClick={() => move(i, 1)}>↓</button>
            <button className="danger" onClick={() => setExercises(exercises.filter((_, j) => j !== i))}>
              ✕
            </button>
          </div>
        </div>
      ))}
      <button onClick={() => setExercises([...exercises, { name: '', sets: 3, reps: '8-12' }])}>
        + Add exercise
      </button>
      {routine.id > 0 && (
        <button className="danger block" onClick={remove}>
          Delete routine
        </button>
      )}
    </section>
  )
}
