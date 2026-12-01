import { useEffect, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Check, ChevronDown, X } from 'lucide-react'
import { GameResults, GameShell, NameGate, Stat, useScoreSubmission, useStopwatch } from '#/components/game'
import { bookBySlug, heroQuiz } from '#/data/games'
import { formatTime } from '#/lib/leaderboard'
import { usePlayerName } from '#/lib/player'

export const Route = createFileRoute('/tapsyrmalar/keyipker')({ component: HeroQuizPage })

const GAME = 'keyipker'
const tileColors = [
  'from-sky-500 to-sky-700',
  'from-rose-500 to-rose-700',
  'from-amber-500 to-amber-700',
  'from-emerald-500 to-emerald-700',
]

function HeroQuizPage() {
  const [round, setRound] = useState(0)
  return (
    <NameGate>
      <HeroQuiz key={round} onRestart={() => setRound((r) => r + 1)} />
    </NameGate>
  )
}

function HeroQuiz({ onRestart }: { onRestart: () => void }) {
  const name = usePlayerName()
  const clock = useStopwatch()
  const [index, setIndex] = useState(0)
  const [picks, setPicks] = useState<number[]>([])
  const [result, setResult] = useState<{ timeMs: number } | null>(null)
  const submission = useScoreSubmission(GAME)
  const [showAnswers, setShowAnswers] = useState(false)
  const advance = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(advance.current), [])

  const q = heroQuiz[index]
  const picked = picks[index]
  const answered = picked !== undefined
  const score = picks.filter((p, i) => p === heroQuiz[i].answer).length

  const pick = (option: number) => {
    if (answered || result) return
    const nextPicks = [...picks, option]
    setPicks(nextPicks)
    advance.current = setTimeout(() => {
      if (index + 1 < heroQuiz.length) {
        setIndex(index + 1)
      } else {
        const timeMs = clock.stop()
        const finalScore = nextPicks.filter((p, i) => p === heroQuiz[i].answer).length
        setResult({ timeMs })
        submission.submit({ name, score: finalScore, total: heroQuiz.length, timeMs })
      }
    }, 1100)
  }

  const stats = (
    <>
      <Stat icon="time" label="Уақыт">
        {formatTime(result?.timeMs ?? clock.elapsed)}
      </Stat>
      <Stat icon="score" label="Дұрыс жауаптар">
        {score}
      </Stat>
    </>
  )

  if (result) {
    return (
      <GameShell title="Кейіпкерді таны" stats={stats}>
        <GameResults
          game={GAME}
          score={score}
          total={heroQuiz.length}
          timeMs={result.timeMs}
          submission={submission}
          onRestart={onRestart}
        >
            <button
              type="button"
              onClick={() => setShowAnswers((s) => !s)}
              aria-expanded={showAnswers}
              className="btn-green px-6 py-2.5"
            >
              Жауаптарды көрсету
              <ChevronDown className={`size-5 transition ${showAnswers ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {showAnswers && (
              <ol className="flex w-full flex-col gap-2 text-left">
                {heroQuiz.map((item, i) => {
                  const ok = picks[i] === item.answer
                  const book = bookBySlug(item.book)
                  return (
                    <li key={i} className="flex gap-3 rounded-xl bg-forest-900/70 p-3">
                      {ok ? (
                        <Check className="size-5 shrink-0 text-emerald-400" aria-label="Дұрыс" />
                      ) : (
                        <X className="size-5 shrink-0 text-rose-400" aria-label="Қате" />
                      )}
                      <div className="text-sm">
                        <p className="text-gold-100">{item.question}</p>
                        <p className="mt-1">
                          <span className="font-bold text-emerald-300">{item.options[item.answer]}</span>
                          {!ok && <span className="text-rose-300"> (сенің жауабың: {item.options[picks[i]]})</span>}
                          {book && <span className="text-gold-200/70"> — «{book.title}»</span>}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            )}
        </GameResults>
      </GameShell>
    )
  }

  return (
    <GameShell title="Кейіпкерді таны" stats={stats}>
      <div className="flex min-h-[calc(100dvh-11.5rem)] flex-col items-center gap-5 sm:min-h-0 sm:gap-8">
        <ol className="flex gap-2" aria-label={`${index + 1}-сұрақ, барлығы ${heroQuiz.length}`}>
          {heroQuiz.map((item, i) => (
            <li
              key={i}
              className={`size-3 rounded-full ${
                i < picks.length
                  ? picks[i] === item.answer
                    ? 'bg-emerald-400'
                    : 'bg-rose-400'
                  : i === index
                    ? 'bg-gold-300'
                    : 'bg-gold-100/25'
              }`}
            />
          ))}
        </ol>

        <div className="panel-parchment my-auto w-full px-5 py-7 text-center sm:my-0 sm:px-6 sm:py-12">
          <p className="text-sm font-semibold text-forest-700">
            {index + 1} / {heroQuiz.length}
          </p>
          <h2 className="mt-2 font-serif text-2xl leading-snug font-bold sm:text-4xl">{q.question}</h2>
        </div>

        <div className="grid w-full grid-cols-2 gap-3 pb-[env(safe-area-inset-bottom)] sm:gap-4 sm:pb-0 lg:grid-cols-4">
          {q.options.map((opt, i) => {
            const isAnswer = i === q.answer
            const isPicked = i === picked
            const state = !answered ? '' : isAnswer ? 'correct' : isPicked ? 'wrong' : 'dim'
            return (
              <button
                key={opt}
                type="button"
                disabled={answered}
                onClick={() => pick(i)}
                className={`relative flex min-h-24 items-center justify-center rounded-2xl border-2 bg-linear-to-b px-3 text-2xl font-bold text-white shadow-[0_6px_0_rgb(0_0_0/0.35)] transition sm:min-h-36 sm:text-3xl ${
                  tileColors[i]
                } ${
                  state === 'correct'
                    ? 'scale-105 border-emerald-200 ring-4 ring-emerald-400'
                    : state === 'wrong'
                      ? 'border-rose-200 ring-4 ring-rose-400'
                      : state === 'dim'
                        ? 'border-transparent opacity-40'
                        : 'border-white/20 hover:-translate-y-1 hover:brightness-110 active:translate-y-0.5'
                }`}
              >
                {opt}
                {state === 'correct' && (
                  <Check className="absolute top-2 right-2 size-7 rounded-full bg-emerald-500 p-1" aria-label="Дұрыс" />
                )}
                {state === 'wrong' && (
                  <X className="absolute top-2 right-2 size-7 rounded-full bg-rose-500 p-1" aria-label="Қате" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </GameShell>
  )
}
