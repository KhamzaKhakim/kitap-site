import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Check, Clock, LoaderCircle, RefreshCw, RotateCcw, Trophy, UserRound } from 'lucide-react'
import { setPlayerName, usePlayerName } from '#/lib/player'
import {
  fetchLeaderboard,
  formatTime,
  isShared,
  submitScore,
  type Entry,
  type GameId,
  type SubmitResult,
} from '#/lib/leaderboard'
import { Frame, PageTitle } from '#/components/layout'
import { Input } from '#/components/ui/input'

/* ---------- name ---------- */

export function NameForm({
  submitLabel,
  onDone,
  initial = '',
}: {
  submitLabel: ReactNode
  onDone?: (name: string) => void
  initial?: string
}) {
  const [name, setName] = useState(initial)
  const valid = name.trim().length >= 2

  return (
    <form
      className="flex w-full max-w-md flex-col items-center gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (!valid) return
        setPlayerName(name)
        onDone?.(name.trim())
      }}
    >
      <label htmlFor="player-name" className="font-serif text-xl text-gold-100">
        Атың кім?
      </label>
      <div className="relative w-full">
        <UserRound
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-forest-700"
          aria-hidden="true"
        />
        <Input
          id="player-name"
          autoComplete="given-name"
          maxLength={30}
          placeholder="Атың мен тегің..."
          className="h-13 rounded-full border-2 border-gold-300 pl-12 text-lg shadow-lg"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <button type="submit" disabled={!valid} className="btn-gold px-8 py-3 font-serif text-xl italic">
        {submitLabel}
      </button>
    </form>
  )
}

/** Renders children only once the player has entered a name. */
export function NameGate({
  children,
  message = 'Нәтижең көшбасшылар кестесіне жазылуы үшін алдымен атыңды енгіз.',
}: {
  children: ReactNode
  message?: string
}) {
  const name = usePlayerName()
  if (name) return <>{children}</>
  return (
    <div className="panel-parchment mx-auto flex max-w-xl flex-col items-center gap-2 bg-forest-800! p-8 text-center">
      <p className="text-gold-100">{message}</p>
      <NameForm submitLabel="Бастау" />
    </div>
  )
}

/* ---------- timer ---------- */

export function useStopwatch() {
  const [startAt, setStartAt] = useState(() => Date.now())
  const [stoppedAt, setStoppedAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (stoppedAt !== null) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [stoppedAt])

  return {
    elapsed: (stoppedAt ?? now) - startAt,
    /** Stops the clock and returns the elapsed time. */
    stop: () => {
      const t = Date.now()
      setStoppedAt(t)
      return t - startAt
    },
    reset: () => {
      const t = Date.now()
      setStartAt(t)
      setNow(t)
      setStoppedAt(null)
    },
  }
}

/* ---------- layout ---------- */

export function GameShell({ title, stats, children }: { title: string; stats?: ReactNode; children: ReactNode }) {
  return (
    <Frame>
      {/* phones: one compact row so the game itself gets the screen */}
      <div className="-mt-2 flex items-center gap-3 sm:hidden">
        <Link
          to="/tapsyrmalar"
          aria-label="Тапсырмаларға қайту"
          className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-gold-400 bg-forest-800 text-gold-200"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>
        <h1 className="min-w-0 flex-1 font-serif text-lg leading-tight font-bold text-gold-200">{title}</h1>
        <div className="flex shrink-0 flex-col items-end gap-1.5">{stats}</div>
      </div>
      <div className="hidden flex-col items-center gap-4 sm:flex lg:flex-row lg:justify-between">
        <Link to="/tapsyrmalar" className="btn-green px-5 py-2.5 text-sm sm:text-base">
          <ArrowLeft className="size-5" aria-hidden="true" />
          Тапсырмаларға
        </Link>
        <PageTitle title={title} />
        <div className="flex min-w-44 justify-center gap-2 lg:justify-end">{stats}</div>
      </div>
      <div className="mt-5 sm:mt-8">{children}</div>
    </Frame>
  )
}

export function Stat({ icon, children, label }: { icon: 'time' | 'score'; children: ReactNode; label: string }) {
  const Icon = icon === 'time' ? Clock : Check
  return (
    <span
      aria-label={label}
      className="inline-flex items-center gap-1.5 rounded-full border-2 border-gold-400 bg-forest-800 px-2.5 py-0.5 text-sm font-semibold text-gold-100 tabular-nums sm:px-3 sm:py-1.5 sm:text-base"
    >
      <Icon className="size-4 text-gold-300" aria-hidden="true" />
      {children}
    </span>
  )
}

/* ---------- results ---------- */

type Remote<T> = { status: 'loading' } | { status: 'error' } | { status: 'ok'; data: T }

/** Loads a game's leaderboard. */
export function useLeaderboard(game: GameId) {
  const [state, setState] = useState<Remote<Entry[]>>({ status: 'loading' })
  const load = useCallback(() => {
    setState({ status: 'loading' })
    fetchLeaderboard(game).then(
      (data) => setState({ status: 'ok', data }),
      () => setState({ status: 'error' }),
    )
  }, [game])
  useEffect(load, [load])
  return { state, reload: load }
}

/** How often an open leaderboard re-fetches, in ms. */
export const POLL_MS = 2_000

/**
 * Re-fetches the leaderboard in the background while `enabled`.
 * Pauses while the tab is hidden and refreshes as soon as it's visible again.
 * A failed refresh keeps the last data and simply tries again next time.
 */
export function useLivePolling(game: GameId, enabled: boolean, pollMs = POLL_MS) {
  const [live, setLive] = useState<{ entries: Entry[]; updatedAt: Date } | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    let inFlight = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const schedule = () => {
      clearTimeout(timer)
      if (!cancelled) timer = setTimeout(tick, pollMs)
    }
    const tick = async () => {
      if (inFlight || document.visibilityState !== 'visible') return schedule()
      inFlight = true
      try {
        const entries = await fetchLeaderboard(game)
        if (!cancelled) setLive({ entries, updatedAt: new Date() })
      } catch {
        // keep showing the last good data
      } finally {
        inFlight = false
        schedule()
      }
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible' && !inFlight) {
        clearTimeout(timer)
        tick()
      }
    }

    schedule()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [game, enabled, pollMs])

  return live
}

/** Sends a finished game's result once; can be retried if the network fails. */
export function useScoreSubmission(game: GameId) {
  const [state, setState] = useState<Remote<SubmitResult & { savedAt: Date }> | null>(null)
  const pending = useRef<Omit<Entry, 'at'> | null>(null)

  const send = useCallback(() => {
    if (!pending.current) return
    setState({ status: 'loading' })
    submitScore(game, pending.current).then(
      (data) => setState({ status: 'ok', data: { ...data, savedAt: new Date() } }),
      () => setState({ status: 'error' }),
    )
  }, [game])

  const submit = useCallback(
    (entry: Omit<Entry, 'at'>) => {
      pending.current = entry
      send()
    },
    [send],
  )

  return { state, submit, retry: send }
}

function Spinner({ label }: { label: string }) {
  return (
    <p role="status" className="flex items-center justify-center gap-2 p-6">
      <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
      {label}
    </p>
  )
}

function RetryLine({ label, onRetry }: { label: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2 p-6 text-center">
      <p>{label}</p>
      <button type="button" onClick={onRetry} className="btn-green px-4 py-2 text-sm">
        <RefreshCw className="size-4" aria-hidden="true" />
        Қайталау
      </button>
    </div>
  )
}

export function Leaderboard({
  game,
  state,
  highlight,
  onRetry,
  updatedAt,
}: {
  game: GameId
  state: Remote<Entry[]>
  highlight?: string
  onRetry: () => void
  /** Set when the board is being refreshed live. */
  updatedAt?: Date
}) {
  const me = highlight?.toLocaleLowerCase('kk')

  return (
    <section className="panel-parchment overflow-hidden" aria-labelledby={`lb-${game}`}>
      <h2
        id={`lb-${game}`}
        className="flex items-center justify-center gap-2 bg-forest-800 py-3 font-serif text-xl text-gold-200"
      >
        <Trophy className="size-5" aria-hidden="true" />
        Көшбасшылар кестесі
      </h2>
      {state.status === 'loading' ? (
        <Spinner label="Жүктелуде..." />
      ) : state.status === 'error' ? (
        <RetryLine label="Кестені жүктеу мүмкін болмады." onRetry={onRetry} />
      ) : state.data.length === 0 ? (
        <p className="p-6 text-center">Әзірге нәтиже жоқ.</p>
      ) : (
        <table className="w-full text-left text-sm sm:text-base">
          <thead className="text-sm text-forest-800">
            <tr className="border-b border-gold-500/40">
              <th className="px-2 py-2 sm:px-4">Орын</th>
              <th className="px-2 py-2 sm:px-4">Аты</th>
              <th className="px-2 py-2 text-right whitespace-nowrap sm:px-4">Ұпай</th>
              <th className="px-2 py-2 text-right whitespace-nowrap sm:px-4">Уақыт</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {state.data.slice(0, 20).map((e, i) => (
              <tr
                key={e.name}
                className={`border-b border-gold-500/20 last:border-0 ${
                  e.name.toLocaleLowerCase('kk') === me ? 'bg-gold-300/50 font-bold' : ''
                }`}
              >
                <td className="px-2 py-2 sm:px-4">{i < 3 ? ['🥇', '🥈', '🥉'][i] : `${i + 1}`}</td>
                <td className="px-2 py-2 break-words sm:px-4">{e.name}</td>
                <td className="px-2 py-2 text-right whitespace-nowrap sm:px-4">
                  {e.score}/{e.total}
                </td>
                <td className="px-2 py-2 text-right whitespace-nowrap sm:px-4">{formatTime(e.timeMs)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {(updatedAt || !isShared) && (
        <p className="flex items-center justify-center gap-2 border-t border-gold-500/30 px-4 py-2 text-center text-xs text-forest-800/80">
          {updatedAt && (
            <>
              <span className="size-2 animate-pulse rounded-full bg-emerald-600" aria-hidden="true" />
              Кесте өздігінен жаңарады · {updatedAt.toLocaleTimeString('kk-KZ')}
            </>
          )}
          {!isShared && !updatedAt && 'Нәтижелер осы құрылғыда сақталады.'}
        </p>
      )}
    </section>
  )
}

/** Score card plus leaderboard shown when a game ends. */
export function GameResults({
  game,
  score,
  total,
  timeMs,
  submission,
  onRestart,
  children,
}: {
  game: GameId
  score: number
  total: number
  timeMs: number
  submission: ReturnType<typeof useScoreSubmission>
  onRestart: () => void
  children?: ReactNode
}) {
  const name = usePlayerName()
  const { state, retry } = submission
  // Start polling once our own result is saved, so the board never shows a
  // list from before this attempt.
  const live = useLivePolling(game, state?.status === 'ok')
  const message =
    score === total ? 'керемет! Барлығы дұрыс!' : score >= total / 2 ? 'жақсы нәтиже!' : 'тағы бір рет байқап көр!'

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <div className="flex flex-col items-center gap-5 rounded-3xl border-2 border-gold-300 bg-forest-800/90 p-6 text-center shadow-2xl sm:p-8">
        <p className="text-foil font-serif text-3xl font-bold">Ойын аяқталды</p>
        <p className="text-lg text-gold-100">
          {name}, {message}
        </p>
        <div className="flex gap-8 tabular-nums">
          <div>
            <p className="text-sm text-gold-200/80">Ұпай</p>
            <p className="font-serif text-4xl font-bold text-gold-100">
              {score}
              <span className="text-2xl text-gold-200/70">/{total}</span>
            </p>
          </div>
          <div>
            <p className="text-sm text-gold-200/80">Уақыт</p>
            <p className="font-serif text-4xl font-bold text-gold-100">{formatTime(timeMs)}</p>
          </div>
        </div>
        <p aria-live="polite" className="min-h-6 font-semibold text-gold-300">
          {state?.status === 'loading' && 'Нәтиже сақталуда...'}
          {state?.status === 'error' && 'Нәтиже жіберілмеді.'}
          {state?.status === 'ok' &&
            (state.data.isBest
              ? `Кестеде ${state.data.rank}-орындасың!`
              : `Бұрынғы нәтижең жақсырақ еді — кестеде ${state.data.rank}-орындасың.`)}
        </p>
        {children}
        <button type="button" onClick={onRestart} className="btn-gold px-7 py-3 text-lg">
          <RotateCcw className="size-5" aria-hidden="true" />
          Қайта бастау
        </button>
      </div>
      <Leaderboard
        game={game}
        highlight={name}
        state={
          state?.status === 'ok'
            ? { status: 'ok', data: live?.entries ?? state.data.entries }
            : state?.status === 'error'
              ? { status: 'error' }
              : { status: 'loading' }
        }
        onRetry={retry}
        updatedAt={state?.status === 'ok' ? (live?.updatedAt ?? state.data.savedAt) : undefined}
      />
    </div>
  )
}
