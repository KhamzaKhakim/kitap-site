import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { Check, Send, X } from 'lucide-react'
import { GameResults, GameShell, NameGate, Stat, useScoreSubmission, useStopwatch } from '#/components/game'
import { matchBooks } from '#/data/games'
import { formatTime } from '#/lib/leaderboard'
import { usePlayerName } from '#/lib/player'

export const Route = createFileRoute('/tapsyrmalar/saikestendir')({ component: MatchPage })

const GAME = 'saikestendir'
const POOL = 'pool'
const chipColors: Record<string, string> = {
  'menin-atym-kozha': 'from-sky-500 to-sky-700',
  kazhymukan: 'from-rose-500 to-rose-700',
  'altyn-tostagan': 'from-amber-500 to-amber-700',
  'robinzon-kruzo': 'from-emerald-500 to-emerald-700',
  kokserek: 'from-fuchsia-500 to-fuchsia-700',
  'koshim-bala': 'from-indigo-500 to-indigo-700',
}
const titleOf = (slug: string) => matchBooks.find((b) => b.slug === slug)!.title

function shuffle<T>(items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function MatchPage() {
  const [round, setRound] = useState(0)
  return (
    <NameGate>
      <MatchGame key={round} onRestart={() => setRound((r) => r + 1)} />
    </NameGate>
  )
}

/* ---------- pieces ---------- */

function ChipFace({ slug, selected, lifted }: { slug: string; selected?: boolean; lifted?: boolean }) {
  return (
    <span
      className={`flex h-full min-h-14 w-full items-center justify-center rounded-xl border-2 bg-linear-to-b px-1.5 text-center text-sm leading-tight font-bold text-white shadow-[0_4px_0_rgb(0_0_0/0.35)] sm:min-h-20 sm:px-2 sm:text-lg ${
        chipColors[slug]
      } ${selected ? 'border-gold-200 ring-4 ring-gold-300' : 'border-white/20'} ${
        lifted ? 'scale-105 rotate-2 shadow-2xl' : ''
      }`}
    >
      {titleOf(slug)}
    </span>
  )
}

/** A book that can be dragged (mouse or touch) or tapped. */
function Chip({
  slug,
  selected,
  disabled,
  onTap,
}: {
  slug: string
  selected: boolean
  disabled: boolean
  onTap: () => void
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: slug, disabled })
  return (
    <button
      ref={setNodeRef}
      type="button"
      {...attributes}
      {...listeners}
      onClick={onTap}
      aria-pressed={selected}
      aria-label={titleOf(slug)}
      // touch-none: a finger on a book drags it instead of scrolling the page
      className={`block h-full w-full touch-none select-none ${
        disabled ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
      } ${isDragging ? 'opacity-30' : ''}`}
    >
      <ChipFace slug={slug} selected={selected} />
    </button>
  )
}

function Droppable({
  id,
  className,
  children,
}: {
  id: string
  className: (isOver: boolean) => string
  children: ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id })
  return (
    <div ref={setNodeRef} className={className(isOver)}>
      {children}
    </div>
  )
}

/* ---------- game ---------- */

type Result = { score: number; timeMs: number }

function MatchGame({ onRestart }: { onRestart: () => void }) {
  const name = usePlayerName()
  const clock = useStopwatch()
  // Each author slot is identified by the slug of the book it belongs to.
  const [slots] = useState(() => shuffle(matchBooks))
  const [pool, setPool] = useState(() => shuffle(matchBooks.map((b) => b.slug)))
  const [placed, setPlaced] = useState<Record<string, string | undefined>>({})
  const [selected, setSelected] = useState<string | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const submission = useScoreSubmission(GAME)
  const resultsRef = useRef<HTMLDivElement>(null)

  // A short move starts a drag; a plain tap stays a tap (select / place).
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  )

  // Bring the score into view after submitting (the answer marks stay above it).
  useEffect(() => {
    if (result) resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [result])

  const placedCount = Object.values(placed).filter(Boolean).length
  const slotOf = (book: string) => Object.keys(placed).find((k) => placed[k] === book)

  /**
   * Puts a book on an author. If that author already had a book, the two swap
   * places when the new book came from another author; otherwise it goes back to the pool.
   */
  const place = (book: string, slot: string) => {
    if (result || placed[slot] === book) return
    const from = slotOf(book)
    const occupant = placed[slot]
    const next = { ...placed, [slot]: book }
    if (from) next[from] = occupant
    const without = pool.filter((s) => s !== book)
    setPlaced(next)
    setPool(occupant && !from ? [...without, occupant] : without)
    setSelected(null)
  }

  const returnToPool = (book: string) => {
    const slot = slotOf(book)
    if (result || !slot) return
    setPlaced((p) => ({ ...p, [slot]: undefined }))
    setPool((p) => [...p, book])
    setSelected(null)
  }

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setDragging(null)
    if (!over) return
    const book = String(active.id)
    if (over.id === POOL) returnToPool(book)
    else place(book, String(over.id))
  }

  /** Tap on a book: select it, or swap/return when it already sits on an author. */
  const tapBook = (book: string) => {
    if (result) return
    const slot = slotOf(book)
    if (!slot) setSelected((s) => (s === book ? null : book))
    else if (selected && selected !== book) place(selected, slot)
    else returnToPool(book)
  }

  const submit = () => {
    const timeMs = clock.stop()
    const score = slots.filter((s) => placed[s.slug] === s.slug).length
    setSelected(null)
    setResult({ score, timeMs })
    submission.submit({ name, score, total: slots.length, timeMs })
  }

  return (
    <GameShell
      title="Автор мен шығарманы сәйкестендір"
      stats={
        <>
          <Stat icon="time" label="Уақыт">
            {formatTime(result?.timeMs ?? clock.elapsed)}
          </Stat>
          <Stat icon="score" label="Орналастырылды">
            {placedCount}/{slots.length}
          </Stat>
        </>
      }
    >
      <DndContext
        sensors={sensors}
        onDragStart={({ active }) => {
          setDragging(String(active.id))
          setSelected(null)
        }}
        onDragCancel={() => setDragging(null)}
        onDragEnd={onDragEnd}
      >
        {!result && (
          <>
            <p className="mb-3 text-center text-sm text-gold-100/90 sm:mb-4 sm:text-base">
              Кітапты авторының жанына сүйреп апар, немесе алдымен кітапты, сосын авторды бас.
            </p>
            {/* All books always visible; sticks under the header on short phones. */}
            <Droppable
              id={POOL}
              className={(isOver) =>
                `panel-parchment sticky top-[61px] z-20 grid min-h-20 grid-cols-3 gap-2 bg-forest-800! p-2 sm:static sm:min-h-28 sm:gap-3 sm:p-3 lg:grid-cols-6 ${
                  isOver ? 'ring-4 ring-gold-300' : ''
                }`
              }
            >
              {pool.map((slug) => (
                <Chip
                  key={slug}
                  slug={slug}
                  selected={selected === slug}
                  disabled={!!result}
                  onTap={() => tapBook(slug)}
                />
              ))}
              {pool.length === 0 && (
                <p className="col-span-full self-center text-center text-sm text-gold-200 sm:text-base">
                  Барлығы орналастырылды! Жауаптарды жібер.
                </p>
              )}
            </Droppable>
          </>
        )}

        <ul className="mt-4 grid gap-2.5 sm:mt-6 sm:gap-4 md:grid-cols-2">
          {slots.map((slot) => {
            const book = placed[slot.slug]
            const correct = result ? book === slot.slug : undefined
            const waiting = !book && !result && (selected || dragging)
            return (
              <li
                key={slot.slug}
                className="flex flex-row-reverse items-stretch gap-3 rounded-2xl bg-forest-950/40 p-1.5 sm:flex-row sm:gap-4 sm:bg-transparent sm:p-0"
              >
                <Droppable
                  id={slot.slug}
                  className={(isOver) =>
                    `relative w-[40%] shrink-0 rounded-xl border-2 sm:w-44 ${
                      correct === true
                        ? 'border-emerald-400 ring-4 ring-emerald-400/60'
                        : correct === false
                          ? 'border-rose-400 ring-4 ring-rose-400/60'
                          : isOver
                            ? 'border-gold-200 bg-gold-300/30'
                            : waiting
                              ? 'border-dashed border-gold-200 bg-gold-300/10'
                              : book
                                ? 'border-transparent'
                                : 'border-dashed border-gold-400/60 bg-forest-950/40'
                    }`
                  }
                >
                  {book ? (
                    <Chip slug={book} selected={selected === book} disabled={!!result} onTap={() => tapBook(book)} />
                  ) : (
                    <button
                      type="button"
                      disabled={!selected || !!result}
                      onClick={() => selected && place(selected, slot.slug)}
                      aria-label={`${slot.author} — шығарманы осында қою`}
                      className="flex h-full min-h-14 w-full items-center justify-center text-xs text-gold-200/60 sm:min-h-20 sm:text-sm"
                    >
                      {waiting ? 'Осында қою' : '?'}
                    </button>
                  )}
                  {correct === true && (
                    <Check
                      className="absolute -top-2.5 -right-2.5 size-6 rounded-full bg-emerald-500 p-1 text-white sm:size-7"
                      aria-label="Дұрыс"
                    />
                  )}
                  {correct === false && (
                    <X
                      className="absolute -top-2.5 -right-2.5 size-6 rounded-full bg-rose-500 p-1 text-white sm:size-7"
                      aria-label="Қате"
                    />
                  )}
                </Droppable>
                <div className="flex min-w-0 flex-1 flex-col justify-center pl-1.5 sm:pl-0">
                  <p className="font-serif text-base leading-tight font-bold text-gold-100 sm:text-2xl">
                    {slot.author}
                  </p>
                  {correct === false && (
                    <p className="mt-1 text-xs text-emerald-300 sm:text-sm">Дұрысы: «{slot.title}»</p>
                  )}
                </div>
              </li>
            )
          })}
        </ul>

        {/* The piece under the finger/mouse while dragging. */}
        <DragOverlay dropAnimation={null}>{dragging && <ChipFace slug={dragging} lifted />}</DragOverlay>
      </DndContext>

      {!result ? (
        <div className="mt-5 flex justify-center sm:mt-8">
          <button
            type="button"
            onClick={submit}
            disabled={placedCount === 0}
            className="btn-green w-full px-8 py-3 text-lg sm:w-auto"
          >
            <Send className="size-5" aria-hidden="true" />
            Жауаптарды жіберу
          </button>
        </div>
      ) : (
        <div ref={resultsRef} className="mt-10 scroll-mt-20">
          <GameResults
            game={GAME}
            score={result.score}
            total={slots.length}
            timeMs={result.timeMs}
            submission={submission}
            onRestart={onRestart}
          />
        </div>
      )}
    </GameShell>
  )
}
