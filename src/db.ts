import Dexie, { type EntityTable } from 'dexie'

export interface ExerciseTemplate {
  name: string
  sets: number
  reps: string // e.g. "8-12"
}

export interface Routine {
  id: number
  name: string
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
  return JSON.stringify({ version: 1, exportedAt: Date.now(), routines, sessions }, null, 2)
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
}
