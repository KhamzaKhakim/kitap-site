import { useSyncExternalStore } from 'react'

const KEY = 'player:name'
const listeners = new Set<() => void>()

export function getPlayerName(): string {
  try {
    return localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

export function setPlayerName(name: string) {
  localStorage.setItem(KEY, name.trim())
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

/** The student's name, entered on the home page. Empty string = not set yet. */
export function usePlayerName() {
  return useSyncExternalStore(subscribe, getPlayerName, () => '')
}
