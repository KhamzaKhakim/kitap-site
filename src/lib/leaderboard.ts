/**
 * Leaderboard storage.
 *
 * With the Apps Script backend configured (see src/lib/api.ts) results are
 * shared by everyone. Without it, results are kept in this browser only —
 * handy for local development.
 */

import { callApi, hasBackend } from './api'

export type GameId = 'saikestendir' | 'keyipker'

export type Entry = {
  name: string
  score: number
  total: number
  timeMs: number
  at: number
}

export type SubmitResult = { rank: number; isBest: boolean; entries: Entry[] }

/** True when results are shared through Google Sheets. */
export const isShared = hasBackend

/** Higher score wins; on a tie, the faster time wins. */
const better = (a: Entry, b: Entry) => b.score - a.score || a.timeMs - b.timeMs
const sameName = (a: string, b: string) => a.toLocaleLowerCase('kk') === b.toLocaleLowerCase('kk')

export async function fetchLeaderboard(game: GameId): Promise<Entry[]> {
  if (!hasBackend) return local.list(game)
  return (await callApi<{ entries: Entry[] }>({ params: { game } })).entries
}

export async function submitScore(game: GameId, entry: Omit<Entry, 'at'>): Promise<SubmitResult> {
  if (!hasBackend) return local.submit(game, { ...entry, at: Date.now() })
  return callApi<SubmitResult>({ body: { game, ...entry } })
}

export function findEntry(entries: Entry[], name: string) {
  return entries.find((e) => sameName(e.name, name))
}

export function formatTime(ms: number) {
  const s = Math.floor(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/* ---------- browser-only fallback ---------- */

const local = {
  key: (game: GameId) => `leaderboard:${game}`,

  list(game: GameId): Entry[] {
    try {
      const raw = localStorage.getItem(local.key(game))
      return (raw ? (JSON.parse(raw) as Entry[]) : []).sort(better)
    } catch {
      return []
    }
  },

  submit(game: GameId, entry: Entry): SubmitResult {
    const entries = local.list(game)
    const previous = findEntry(entries, entry.name)
    const isBest = !previous || better(entry, previous) < 0
    const next = isBest ? [...entries.filter((e) => !sameName(e.name, entry.name)), entry] : entries
    next.sort(better)
    localStorage.setItem(local.key(game), JSON.stringify(next))
    return { rank: next.findIndex((e) => sameName(e.name, entry.name)) + 1, isBest, entries: next }
  },
}
