import { PROGRAM } from './program'
import { exportLocal, importLocal } from './store'
import Dexie, { type EntityTable } from 'dexie'

export type Unit = 'reps' | 'sec' | 'm'

export interface ExerciseTemplate {
  name: string
  sets: number
  reps: string // target range, e.g. "8-12" (or seconds / metres, see unit)
  rest?: number // seconds between sets
  cue?: string // form tip
  unit?: Unit
  increment?: number // kg to add once the top of the range is hit (negative = reduce assistance)
}

export interface Routine {
  id: number
  name: string
  order?: number // position in the weekly rotation
  focus?: string
  exercises: ExerciseTemplate[]
}

export interface SetLog {
  weight: number
  reps: number
  done: boolean
}

export interface ExerciseLog {
  name: string
  sets: SetLog[]
  // Snapshot of the plan at the time of the workout (optional for old data)
  target?: string
  unit?: Unit
  rest?: number
  cue?: string
  note?: string // progression suggestion shown during the workout
  last?: SetLog[] | null
}

export interface Session {
  id: number
  routineName: string
  startedAt: number
  finishedAt: number | null
  entries: ExerciseLog[]
}

export const db = new Dexie('gym-routine') as Dexie & {
  routines: EntityTable<Routine, 'id'>
  sessions: EntityTable<Session, 'id'>
}

db.version(1).stores({
  routines: '++id, name',
  sessions: '++id, startedAt',
})

// v2: built-in training program. Seeded for new installs (populate) and for
// existing v1 installs (upgrade) without touching the user's own routines.
db.version(2)
  .stores({ routines: '++id, name', sessions: '++id, startedAt' })
  .upgrade((tx) => tx.table('routines').bulkAdd(PROGRAM.map((r) => ({ ...r }))))
db.on('populate', (tx) => {
  tx.table('routines').bulkAdd(PROGRAM.map((r) => ({ ...r })))
})

/** Replace the built-in program routines with fresh copies (keeps custom routines). */
export async function resetProgram() {
  const names = new Set(PROGRAM.map((r) => r.name))
  await db.transaction('rw', db.routines, async () => {
    const old = (await db.routines.toArray()).filter((r) => r.order != null || names.has(r.name))
    await db.routines.bulkDelete(old.map((r) => r.id))
    await db.routines.bulkAdd(PROGRAM.map((r) => ({ ...r })) as Routine[])
  })
}

/** The routine that comes next in the rotation, based on the last finished workout. */
export async function nextRoutine(): Promise<Routine | undefined> {
  const rotation = (await db.routines.toArray())
    .filter((r) => r.order != null)
    .sort((a, b) => a.order! - b.order!)
  if (!rotation.length) return undefined
  const sessions = await db.sessions.orderBy('startedAt').reverse().toArray()
  const last = sessions.find((s) => s.finishedAt && rotation.some((r) => r.name === s.routineName))
  if (!last) return rotation[0]
  const i = rotation.findIndex((r) => r.name === last.routineName)
  return rotation[(i + 1) % rotation.length]
}

/** Lower/upper bound of a target like "8-12" or "60". */
export function range(target: string): [number, number] {
  const nums = target.match(/\d+/g)?.map(Number) ?? [0]
  return [nums[0], nums[nums.length - 1]]
}

export interface Suggestion {
  weight: number
  note: string
}

/** Double progression: if every set last time hit the top of the range, move up. */
export function suggest(t: ExerciseTemplate, last: SetLog[] | null): Suggestion {
  const unitWord = t.unit === 'sec' ? 'seconds' : t.unit === 'm' ? 'metres' : 'reps'
  if (!last?.length) {
    return {
      weight: 0,
      note:
        t.increment === 0
          ? 'First time: focus on clean form.'
          : 'First time: pick a weight you could lift ~3 more reps with.',
    }
  }
  const [, top] = range(t.reps)
  const w = last[0].weight
  const hitTop = last.length >= t.sets && last.every((s) => s.reps >= top)
  if (!hitTop) return { weight: w, note: `Same weight. Aim to beat last time's ${unitWord}.` }
  const inc = t.increment ?? 2.5
  if (inc === 0) return { weight: w, note: 'You hit the top of the range. Make it harder: slower reps or a harder variation.' }
  if (inc < 0) {
    const nw = Math.max(0, w + inc)
    return { weight: nw, note: `Top of range hit! Reduce assistance to ${nw} kg.` }
  }
  return { weight: w + inc, note: `Top of range hit! Add ${inc} kg → ${w + inc} kg.` }
}

// Ask the browser not to evict our data under storage pressure.
navigator.storage?.persist?.()

/** Most recent finished set list for an exercise, used as "last time" hint. */
export async function lastSetsFor(exercise: string): Promise<SetLog[] | null> {
  const recent = await db.sessions.orderBy('startedAt').reverse().toArray()
  for (const s of recent) {
    if (!s.finishedAt) continue
    const e = s.entries.find((x) => x.name.toLowerCase() === exercise.toLowerCase())
    const done = e?.sets.filter((x) => x.done)
    if (done && done.length) return done
  }
  return null
}

export async function exportData(): Promise<string> {
  const [routines, sessions] = await Promise.all([db.routines.toArray(), db.sessions.toArray()])
  return JSON.stringify({ version: 2, exportedAt: Date.now(), routines, sessions, local: exportLocal() }, null, 2)
}

export async function importData(json: string): Promise<void> {
  const data = JSON.parse(json)
  if (!Array.isArray(data.routines) || !Array.isArray(data.sessions)) {
    throw new Error('Not a gym-routine backup file')
  }
  await db.transaction('rw', db.routines, db.sessions, async () => {
    await db.routines.clear()
    await db.sessions.clear()
    await db.routines.bulkAdd(data.routines)
    await db.sessions.bulkAdd(data.sessions)
  })
  importLocal(data.local)
}
