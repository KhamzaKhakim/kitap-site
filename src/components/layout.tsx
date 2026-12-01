import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Bot, BookOpen, ExternalLink, Library, MessagesSquare, NotebookPen, Puzzle, UserRound } from 'lucide-react'
import { links } from '#/data/content'
import { usePlayerName } from '#/lib/player'

const navLink =
  'inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap text-gold-100/80 transition hover:bg-forest-800 hover:text-gold-100 data-[status=active]:bg-gold-300 data-[status=active]:text-forest-950 lg:px-4'

const sections = [
  { to: '/kitaptar', label: 'Кітаптар', short: 'Кітаптар', Icon: Library },
  { to: '/taldau', label: 'Талдау', short: 'Талдау', Icon: NotebookPen },
  { to: '/tapsyrmalar', label: 'Тапсырмалар', short: 'Ойындар', Icon: Puzzle },
  { to: '/komekshi', label: 'AI көмекші', short: 'Көмекші', Icon: Bot },
] as const

/**
 * Sticky top bar shown on every page except the landing page. From `md` up it
 * holds the section links; on phones those move to <BottomNav />.
 */
export function SiteHeader() {
  const name = usePlayerName()
  return (
    <header className="sticky top-0 z-40 border-b border-gold-400/25 bg-forest-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1360px] items-center gap-3 px-4 py-2.5 sm:px-6">
        <Link to="/menu" className="flex shrink-0 items-center gap-3" aria-label="Оқырман зертханасы — мәзір">
          <span className="grid size-10 place-items-center rounded-xl border border-gold-400/70 bg-forest-800 text-gold-300">
            <BookOpen className="size-5" aria-hidden="true" />
          </span>
          <span className="leading-tight md:hidden xl:block">
            <span className="block font-serif text-base font-bold text-gold-200 xl:text-lg">Оқырман зертханасы</span>
            <span className="hidden text-xs text-gold-100/60 xl:block">«Кітап оқитын ұлт» · 6-сынып</span>
          </span>
        </Link>

        <nav aria-label="Бөлімдер" className="hidden min-w-0 flex-1 items-center gap-1 md:flex lg:justify-center">
          {sections.map(({ to, label, Icon }) => (
            <Link key={to} to={to} className={navLink}>
              <Icon className="size-4.5" aria-hidden="true" />
              {label}
            </Link>
          ))}
          <a href={links.padlet} target="_blank" rel="noreferrer" className={navLink}>
            <MessagesSquare className="size-4.5" aria-hidden="true" />
            Пікір алаңы
            <ExternalLink className="size-3.5 opacity-60" aria-label="(жаңа бетте)" />
          </a>
        </nav>

        {name && (
          <Link
            to="/"
            title="Атыңды өзгерту"
            className="ml-auto flex max-w-36 shrink-0 items-center gap-2 rounded-full border border-gold-400/60 bg-forest-800 px-3 py-1.5 text-sm font-semibold text-gold-100 hover:border-gold-300 sm:max-w-44"
          >
            <UserRound className="size-4 shrink-0 text-gold-300" aria-hidden="true" />
            <span className="truncate">{name}</span>
          </Link>
        )}
      </div>
    </header>
  )
}

const tabLink =
  'group flex flex-col items-center justify-center gap-1 py-2 text-[11px] leading-none font-semibold text-gold-100/70 data-[status=active]:text-gold-200'
const tabIcon =
  'grid h-7 w-12 place-items-center rounded-full transition group-data-[status=active]:bg-gold-300 group-data-[status=active]:text-forest-950'

/** App-style tab bar for phones (hidden from `md` up, where the header has the links). */
export function BottomNav() {
  return (
    <nav
      aria-label="Бөлімдер"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-gold-400/30 bg-forest-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      {sections.map(({ to, short, Icon }) => (
        <Link key={to} to={to} className={tabLink}>
          <span className={tabIcon}>
            <Icon className="size-5" aria-hidden="true" />
          </span>
          {short}
        </Link>
      ))}
      <a href={links.padlet} target="_blank" rel="noreferrer" className={tabLink} aria-label="Пікір алаңы (жаңа бетте)">
        <span className={tabIcon}>
          <MessagesSquare className="size-5" aria-hidden="true" />
        </span>
        Пікір
      </a>
    </nav>
  )
}

/** Gold scroll-work used in the corners of every frame. */
function Corner({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`pointer-events-none absolute hidden size-16 text-gold-400 sm:block ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <path d="M4 60V20C4 11 11 4 20 4h40" />
      <path d="M12 52V24c0-7 5-12 12-12h28" opacity=".55" />
      <path d="M20 4c0 9-4 14-12 16" />
      <circle cx="22" cy="22" r="5" />
      <path d="M27 22c6 0 10 3 12 8M22 27c0 6 3 10 8 12" opacity=".8" />
    </svg>
  )
}

/**
 * The ornamented green page frame shared by every screen. On phones it drops
 * the border and ornaments and runs edge to edge, so content gets the full width.
 */
export function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1360px] sm:px-6 sm:py-8">
      <div className="relative px-4 pt-6 pb-8 sm:overflow-hidden sm:rounded-[1.75rem] sm:border-2 sm:border-gold-400/80 sm:bg-forest-900/70 sm:px-10 sm:py-12 sm:shadow-[0_0_0_6px_rgb(224_176_70/0.12),0_30px_80px_rgb(0_0_0/0.5)]">
        <div className="pointer-events-none absolute inset-2 hidden rounded-[1.4rem] border border-gold-400/30 sm:block" />
        <Corner className="top-2 left-2" />
        <Corner className="top-2 right-2 -scale-x-100" />
        <Corner className="bottom-2 left-2 -scale-y-100" />
        <Corner className="right-2 bottom-2 -scale-100" />
        <div className="relative">{children}</div>
      </div>
    </div>
  )
}

/** Diamond-and-line divider that flanks ribbons and headings. */
function Flourish({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 60 12"
      aria-hidden="true"
      className={`hidden h-3 w-14 shrink-0 text-gold-400 sm:block ${flip ? '-scale-x-100' : ''}`}
      fill="currentColor"
    >
      <rect x="0" y="5.25" width="42" height="1.5" rx=".75" />
      <path d="M48 0l6 6-6 6-6-6z" />
      <circle cx="58" cy="6" r="2" />
    </svg>
  )
}

export function PageTitle({ title, subtitle, as: Tag = 'h1' }: { title: string; subtitle?: string; as?: 'h1' | 'h2' }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <Tag className="text-foil font-serif text-[1.75rem] leading-tight font-bold tracking-wide text-balance uppercase sm:text-4xl lg:text-5xl">
        {title}
      </Tag>
      {subtitle && (
        <div className="flex items-center gap-2 sm:gap-3">
          <Flourish />
          <p className="rounded-full border border-gold-300 bg-linear-to-b from-gold-100 to-gold-300 px-4 py-1 text-sm font-semibold text-balance text-forest-950 shadow-md sm:text-base">
            {subtitle}
          </p>
          <Flourish flip />
        </div>
      )}
    </div>
  )
}

/** Mascot with a speech bubble: robot beside the bubble on phones, below it from `sm` up. */
export function Mascot({ src, children, className = '' }: { src: string; children: ReactNode; className?: string }) {
  return (
    <div className={`flex w-full flex-row-reverse items-center gap-3 sm:max-w-72 sm:flex-col ${className}`}>
      <div className="relative flex-1 rounded-3xl border-2 border-gold-300 bg-parchment px-4 py-3 text-left text-sm leading-snug font-semibold text-forest-950 shadow-lg sm:px-5 sm:py-4 sm:text-center sm:text-base sm:after:absolute sm:after:-bottom-3 sm:after:left-1/2 sm:after:size-5 sm:after:-translate-x-1/2 sm:after:rotate-45 sm:after:border-r-2 sm:after:border-b-2 sm:after:border-gold-300 sm:after:bg-parchment-200">
        {children}
      </div>
      <img
        src={src}
        alt=""
        className="w-20 shrink-0 rounded-2xl border border-gold-400/40 object-cover shadow-xl sm:w-40 xl:w-48"
      />
    </div>
  )
}
