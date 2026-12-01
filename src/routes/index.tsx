import { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { NameForm } from '#/components/game'
import { usePlayerName } from '#/lib/player'
import { BookOpen, ChevronRight, Lightbulb, MessageCircleMore, Search } from 'lucide-react'
import { Frame } from '#/components/layout'
import heroReaders from '#/assets/art/hero-readers.webp'

export const Route = createFileRoute('/')({ component: Home })

const steps = [
  { label: 'Оқы', Icon: BookOpen },
  { label: 'Ойлан', Icon: Lightbulb },
  { label: 'Талда', Icon: Search },
  { label: 'Пікір білдір', Icon: MessageCircleMore },
]

const enterLabel = (
  <>
    Зертханаға кіру
    <span className="grid size-8 place-items-center rounded-full bg-forest-800 text-gold-200">
      <ChevronRight className="size-5" aria-hidden="true" />
    </span>
  </>
)

/** Asks for the student's name once; afterwards greets them and links straight in. */
function Enter() {
  const name = usePlayerName()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)

  if (!name || editing) {
    return (
      <NameForm
        initial={name}
        submitLabel={enterLabel}
        onDone={() => {
          setEditing(false)
          navigate({ to: '/menu' })
        }}
      />
    )
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="font-serif text-xl text-gold-100">
        Сәлем, <span className="font-bold text-gold-300">{name}</span>!
      </p>
      <Link to="/menu" className="btn-gold px-8 py-3 font-serif text-xl italic sm:text-2xl">
        {enterLabel}
      </Link>
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="text-sm text-gold-200/80 underline-offset-4 hover:underline"
      >
        Мен {name} емеспін — атымды өзгерту
      </button>
    </div>
  )
}

function Home() {
  return (
    <div className="flex min-h-dvh items-center">
      <Frame>
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] xl:gap-16 xl:px-6">
          <div className="flex flex-col items-center gap-6 text-center">
            <BookOpen className="size-12 text-gold-300" strokeWidth={1.5} aria-hidden="true" />
            <h1 className="text-foil font-serif text-4xl leading-tight font-bold sm:text-6xl">«Кітап оқитын ұлт»</h1>
            <p className="rounded-2xl border-2 border-gold-400 bg-forest-800 px-6 py-2 font-serif text-xl text-gold-100 italic shadow-lg sm:text-3xl">
              «Оқырман зертханасы»
            </p>
            <p className="rounded-full bg-linear-to-b from-gold-100 to-gold-300 px-6 py-1 font-serif text-lg font-bold text-forest-950 shadow-md sm:text-xl">
              6-сынып
            </p>

            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4 sm:divide-x sm:divide-gold-400/40">
              {steps.map(({ label, Icon }) => (
                <li key={label} className="flex flex-col items-center gap-2 px-3">
                  <span className="grid size-14 place-items-center rounded-full border-2 border-gold-400 text-gold-300">
                    <Icon className="size-7" aria-hidden="true" />
                  </span>
                  <span className="font-serif text-lg text-gold-100">{label}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex w-full justify-center">
              <Enter />
            </div>
          </div>

          <img
            src={heroReaders}
            alt="Кітапханада кітап оқып отырған екі оқушы"
            className="w-full rounded-3xl border-2 border-gold-400/70 object-cover shadow-2xl"
          />
        </div>
      </Frame>
    </div>
  )
}
