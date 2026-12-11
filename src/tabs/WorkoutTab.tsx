import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  db,
  lastSetsFor,
  nextRoutine,
  range,
  suggest,
  type ExerciseLog,
  type Routine,
  type Session,
  type SetLog,
  type Unit,
} from '../db'
import { PROGRAM_NAME, PROGRAM_TIPS } from '../program'
import { WARMUPS, warmupKind, warmupSets } from '../exercises'
import { HowToSheet } from '../components/HowToSheet'
import { ExerciseThumb } from '../components/ExercisePhotos'

const unitLabel = (u?: Unit) => (u === 'sec' ? 'sec' : u === 'm' ? 'm' : 'reps')
const fmtRest = (s?: number) =>
  !s ? '' : s >= 60 ? `${Math.floor(s / 60)}${s % 60 ? `:${String(s % 60).padStart(2, '0')}` : ''} min` : `${s}s`

async function startWorkout(r: Routine) {
  const entries: ExerciseLog[] = await Promise.all(
    r.exercises.map(async (t) => {
      const last = await lastSetsFor(t.name)
      const { weight, note } = suggest(t, last)
      const [low] = range(t.reps)
      const sets: SetLog[] = Array.from({ length: t.sets }, () => ({ weight, reps: low, done: false }))
      return { name: t.name, sets, target: t.reps, unit: t.unit, rest: t.rest, cue: t.cue, note, last }
    }),
  )
  await db.sessions.add({
    routineName: r.name,
    startedAt: Date.now(),
    finishedAt: null,
    entries,
  } as Omit<Session, 'id'> as Session)
}

export function WorkoutTab({ goToRoutines }: { goToRoutines: () => void }) {
  const [how, setHow] = useState<string | null>(null)
  const routines = useLiveQuery(() => db.routines.toArray(), [])
  const next = useLiveQuery(() => nextRoutine(), [])
  const active = useLiveQuery(
    async () => (await db.sessions.toArray()).find((s) => !s.finishedAt) ?? null,
    [],
  )
  const weekCount = useLiveQuery(async () => {
    const weekAgo = Date.now() - 7 * 864e5
    return (await db.sessions.where('startedAt').above(weekAgo).toArray()).filter((s) => s.finishedAt).length
  }, [])

  if (active === undefined || routines === undefined) return null
  if (active) return <ActiveSession key={active.id} session={active} />

  const others = routines
    .filter((r) => r.id !== next?.id)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name))

  return (
    <section>
      <p className="eyebrow">{PROGRAM_NAME}</p>
      <h1>Today</h1>
      {next ? (
        <div className="card today">
          <div className="today-head">
            <div>
              <span className="pill">Day {next.order} of 5</span>
              <h2>{next.name}</h2>
              <span className="muted">{next.focus}</span>
            </div>
            <span className="muted">{weekCount ?? 0}/5 this week</span>
          </div>
          <ol className="plan">
            {next.exercises.map((e, i) => (
              <li key={i} className="tappable" onClick={() => setHow(e.name)}>
                <span>
                  {e.name} <span className="info">ⓘ</span>
                </span>
                <span className="muted">
                  {e.sets} × {e.reps}
                  {e.unit && e.unit !== 'reps' ? ` ${unitLabel(e.unit)}` : ''}
                </span>
              </li>
            ))}
          </ol>
          <button className="primary block" onClick={() => startWorkout(next)}>
            Start {next.name}
          </button>
        </div>
      ) : (
        <p className="muted">No program set up.</p>
      )}

      {others.length > 0 && (
        <>
          <h3>Or do a different workout</h3>
          <ul className="list compact">
            {others.map((r) => (
              <li key={r.id} onClick={() => startWorkout(r)}>
                <strong>{r.name}</strong>
                <span className="muted">{r.focus ?? `${r.exercises.length} exercises`}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <button onClick={goToRoutines}>Edit workouts</button>

      {how && <HowToSheet name={how} onClose={() => setHow(null)} />}
      <h3>How to get lean & muscular</h3>
      <ul className="tips">
        {PROGRAM_TIPS.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
    </section>
  )
}

function ActiveSession({ session }: { session: Session }) {
  const [now, setNow] = useState(() => Date.now())
  const [restUntil, setRestUntil] = useState<number | null>(null)
  // Local state keeps inputs instant; every change is persisted in the background.
  const [entries, setEntries] = useState(session.entries)
  const [how, setHow] = useState<string | null>(null)
  const kind = warmupKind(session.routineName)
  const warmup = WARMUPS[kind]
  const [warmDone, setWarmDone] = useState<boolean[]>(() => warmup.map(() => false))
  const [warmOpen, setWarmOpen] = useState(true)
  const warmCount = warmDone.filter(Boolean).length

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [])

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

  const toggleDone = (ei: number, si: number, done: boolean) => {
    // Ticking a set copies its weight to later unticked sets, and starts the rest timer.
    const w = entries[ei].sets[si].weight
    save(
      entries.map((e, i) =>
        i !== ei
          ? e
          : {
              ...e,
              sets: e.sets.map((s, j) =>
                j === si ? { ...s, done } : done && j > si && !s.done ? { ...s, weight: w } : s,
              ),
            },
      ),
    )
    if (done && entries[ei].rest) {
      const t = Date.now()
      setNow(t)
      setRestUntil(t + entries[ei].rest! * 1000)
    }
  }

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
  const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  const restLeft = restUntil ? Math.ceil((restUntil - now) / 1000) : 0
  const totalSets = entries.reduce((t, e) => t + e.sets.length, 0)
  const doneSets = entries.reduce((t, e) => t + e.sets.filter((s) => s.done).length, 0)

  return (
    <section>
      <div className="row">
        <h1>{session.routineName}</h1>
        <span className="timer">{clock(elapsed)}</span>
      </div>
      <div className="progress">
        <div style={{ width: `${(doneSets / Math.max(1, totalSets)) * 100}%` }} />
      </div>
      <p className="muted">
        {doneSets}/{totalSets} sets done
      </p>

      <div className={`card warmup ${warmCount === warmup.length ? 'complete' : ''}`}>
        <div className="meal-head" onClick={() => setWarmOpen(!warmOpen)}>
          <h2>Warm-up · 5 min</h2>
          <span className="muted small">
            {warmCount}/{warmup.length} {warmOpen ? '▲' : '▼'}
          </span>
        </div>
        {warmOpen &&
          warmup.map((w, i) => (
            <label key={i} className="check">
              <input
                type="checkbox"
                checked={warmDone[i]}
                onChange={() => {
                  const next = warmDone.map((d, j) => (j === i ? !d : d))
                  setWarmDone(next)
                  if (next.every(Boolean)) setWarmOpen(false)
                }}
              />
              <span>{w}</span>
            </label>
          ))}
      </div>

      {entries.map((e, ei) => (
        <div key={ei} className={`card ${e.sets.every((s) => s.done) ? 'complete' : ''}`}>
          <div className="ex-head">
            <ExerciseThumb name={e.name} onClick={() => setHow(e.name)} />
            <h2>{e.name}</h2>
            <button className="howto" onClick={() => setHow(e.name)}>
              How to
            </button>
          </div>
          {e.target && (
            <p className="target">
              {e.sets.length} × {e.target} {unitLabel(e.unit)}
              {e.rest ? ` · rest ${fmtRest(e.rest)}` : ''}
            </p>
          )}
          {e.cue && <p className="cue">{e.cue}</p>}
          {e.last?.length ? (
            <p className="muted small">
              Last time: {e.last.map((s) => (s.weight ? `${s.weight}×${s.reps}` : `${s.reps}`)).join(', ')}
            </p>
          ) : null}
          {e.note && <p className={`note ${e.note.startsWith('Top') ? 'up' : ''}`}>{e.note}</p>}
          {ei === 0 && kind !== 'athletic' && (
            <p className="note">
              <strong>Warm-up sets first:</strong> {warmupSets(e.sets[0]?.weight ?? 0)}
            </p>
          )}
          <div className="set-grid header">
            <span>Set</span>
            <span>kg</span>
            <span>{unitLabel(e.unit)}</span>
            <span>✓</span>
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
              <input type="checkbox" checked={s.done} onChange={(ev) => toggleDone(ei, si, ev.target.checked)} />
            </div>
          ))}
          <button onClick={() => addSet(ei)}>+ Set</button>
        </div>
      ))}
      <div className="row">
        <button className="danger" onClick={discard}>
          Discard
        </button>
        <button className="primary" onClick={finish}>
          Finish workout
        </button>
      </div>

      {how && <HowToSheet name={how} onClose={() => setHow(null)} />}
      {/* Room so the rest banner never covers the last buttons */}
      <div className="rest-spacer" />
      {restLeft > 0 && (
        <div className="rest" onClick={() => setRestUntil(null)}>
          <span>Rest</span>
          <strong>{clock(restLeft)}</strong>
          <span className="small">tap to skip</span>
        </div>
      )}
    </section>
  )
}
