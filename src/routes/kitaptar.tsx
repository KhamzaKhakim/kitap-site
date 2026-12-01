import { createFileRoute } from '@tanstack/react-router'
import { BookOpen } from 'lucide-react'
import { Frame, Mascot, PageTitle } from '#/components/layout'
import { books, type Book } from '#/data/content'
import robotScholar from '#/assets/art/robot-scholar.webp'

export const Route = createFileRoute('/kitaptar')({ component: Books })

function BookCard({ book }: { book: Book }) {
  return (
    <li className="flex flex-col">
      {/* phones: cover beside the text; from sm: cover on top */}
      <article className="flex h-full flex-row items-center gap-4 rounded-xl bg-wood-800/40 p-3 sm:flex-col sm:gap-3">
        <img
          src={book.cover}
          alt={`«${book.title}» кітабының мұқабасы`}
          loading="lazy"
          className="w-24 shrink-0 rounded-md object-cover shadow-[6px_8px_16px_rgb(0_0_0/0.5)] sm:w-full"
        />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-3 sm:w-full sm:items-center">
          <div className="flex flex-1 flex-col items-start text-left sm:items-center sm:text-center">
            <h3 className="font-serif text-lg leading-tight font-bold text-gold-100">«{book.title}»</h3>
            <p className="mt-1 text-sm text-gold-200/80">{book.author}</p>
          </div>
          {book.url ? (
            <a
              href={book.url}
              target="_blank"
              rel="noreferrer"
              className="btn-green px-3 py-2 text-xs whitespace-nowrap sm:px-4 sm:text-sm"
            >
              <BookOpen className="size-4" aria-hidden="true" />
              Кітапты оқу
            </a>
          ) : (
            <span
              aria-disabled="true"
              title="Сілтеме әлі қосылмаған"
              className="btn-green px-3 py-2 text-xs whitespace-nowrap sm:px-4 sm:text-sm"
            >
              <BookOpen className="size-4" aria-hidden="true" />
              Сілтеме жақында
            </span>
          )}
        </div>
      </article>
      {/* the shelf plank */}
      <div className="mx-[-0.5rem] h-3 rounded-sm bg-linear-to-b from-[#c58a3e] to-wood-700 shadow-[0_6px_10px_rgb(0_0_0/0.45)]" />
    </li>
  )
}

function Books() {
  return (
    <Frame>
      <PageTitle title="Кітаптар әлемі" subtitle="«Кітап оқитын ұлт» жобасы" />

      <div className="mt-8 grid gap-8 sm:mt-10 lg:grid-cols-[auto_1fr] xl:gap-12">
        {/* stays beside the shelf while scrolling on desktop */}
        <Mascot src={robotScholar} className="hidden lg:sticky lg:top-24 lg:flex lg:self-start">
          Кітапты таңда,
          <br />
          оқы, талда,
          <br />
          пікіріңді білдір!
        </Mascot>

        <div className="rounded-2xl border-4 border-[#a8702c] bg-linear-to-b from-wood-700 to-wood-800 p-3 shadow-[inset_0_0_40px_rgb(0_0_0/0.5)] sm:p-6">
          <ul className="grid grid-cols-1 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-8">
            {books.map((book) => (
              <BookCard key={book.slug} book={book} />
            ))}
          </ul>
        </div>
      </div>
    </Frame>
  )
}
