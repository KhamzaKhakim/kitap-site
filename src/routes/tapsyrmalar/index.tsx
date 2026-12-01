import { createFileRoute, Link } from '@tanstack/react-router'
import { Play, Trophy } from 'lucide-react'
import { Frame, PageTitle } from '#/components/layout'
import { findEntry, formatTime, type GameId } from '#/lib/leaderboard'
import { useLeaderboard } from '#/components/game'
import { usePlayerName } from '#/lib/player'
import taskMatch from '#/assets/art/task-match.webp'
import taskHero from '#/assets/art/task-hero.webp'

export const Route = createFileRoute('/tapsyrmalar/')({ component: Tasks })

const games: { id: GameId; title: string; img: string; to: '/tapsyrmalar/saikestendir' | '/tapsyrmalar/keyipker' }[] = [
  { id: 'saikestendir', title: 'Автор мен шығарманы сәйкестендір', img: taskMatch, to: '/tapsyrmalar/saikestendir' },
  { id: 'keyipker', title: 'Кейіпкерді таны', img: taskHero, to: '/tapsyrmalar/keyipker' },
]

function BestScore({ game, name }: { game: GameId; name: string }) {
  const { state } = useLeaderboard(game)
  const best = name && state.status === 'ok' ? findEntry(state.data, name) : undefined
  return (
    <p className="flex min-h-6 items-center gap-1.5 text-sm font-semibold text-forest-800">
      {best && (
        <>
          <Trophy className="size-4 text-gold-500" aria-hidden="true" />
          Ең жақсы нәтижең: {best.score}/{best.total} · {formatTime(best.timeMs)}
        </>
      )}
    </p>
  )
}

function Tasks() {
  const name = usePlayerName()

  return (
    <Frame>
      <PageTitle title="Интерактивті тапсырмалар" />

      <ul className="mt-8 grid gap-5 sm:mt-10 sm:gap-8 md:grid-cols-2">
        {games.map((g) => {
          return (
            <li key={g.id} className="panel-parchment flex flex-col items-center gap-5 p-5 sm:gap-6 sm:p-8">
              <div className="flex w-full items-center gap-4">
                <img src={g.img} alt="" className="w-24 shrink-0 rounded-xl mix-blend-multiply sm:w-48" />
                <h2 className="flex-1 font-serif text-2xl leading-tight font-bold text-forest-800 sm:text-center sm:text-4xl">
                  {g.title}
                </h2>
              </div>
              <div className="h-px w-2/3 bg-linear-to-r from-transparent via-gold-500 to-transparent" />
              <Link to={g.to} className="btn-green px-7 py-3 font-serif text-xl">
                <span className="grid size-8 place-items-center rounded-full bg-parchment text-forest-800">
                  <Play className="size-4 fill-current" aria-hidden="true" />
                </span>
                Ойынды бастау
              </Link>
              <BestScore game={g.id} name={name} />
            </li>
          )
        })}
      </ul>
    </Frame>
  )
}
