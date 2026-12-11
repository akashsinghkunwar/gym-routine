import { useState } from 'react'

// Small settings/checklist storage in localStorage. Keys are prefixed so the
// backup export can include them.
export const PREFIX = 'gr:'

export function useLocal<T>(key: string, initial: T): [T, (v: T) => void] {
  const k = PREFIX + key
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(k)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })
  const set = (v: T) => {
    setValue(v)
    localStorage.setItem(k, JSON.stringify(v))
  }
  return [value, set]
}

export function exportLocal(): Record<string, string> {
  const out: Record<string, string> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)!
    if (key.startsWith(PREFIX)) out[key] = localStorage.getItem(key)!
  }
  return out
}

export function importLocal(data: Record<string, string> | undefined) {
  if (!data) return
  for (const [k, v] of Object.entries(data)) if (k.startsWith(PREFIX)) localStorage.setItem(k, v)
}

export const todayKey = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD, local time
