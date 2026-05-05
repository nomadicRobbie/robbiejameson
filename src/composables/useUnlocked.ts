import { reactive } from 'vue'

const STORAGE_KEY = 'porto_unlocked'

interface Section {
  path: string
  label: string
}

export const SECTIONS: Section[] = [
  { path: '/experience', label: 'experience' },
  { path: '/builds',     label: 'builds' },
  { path: '/about',      label: 'about' },
  { path: '/skills',     label: 'skills' },
]

function load(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? new Set(JSON.parse(raw)) : new Set()
  } catch {
    return new Set()
  }
}

function save(set: Set<string>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]))
}

const unlocked = reactive<Set<string>>(load())

export function useUnlocked() {
  function unlock(path: string) {
    unlocked.add(path)
    save(unlocked)
  }

  function isUnlocked(path: string) {
    return unlocked.has(path)
  }

  return { unlocked, unlock, isUnlocked, SECTIONS }
}
