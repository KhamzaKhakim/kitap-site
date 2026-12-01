import type { ReactNode } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ExternalLink } from 'lucide-react'
import { Frame, PageTitle } from '#/components/layout'
import { links } from '#/data/content'
import menuBooks from '#/assets/art/menu-books.webp'
import menuAnalysis from '#/assets/art/menu-analysis.webp'
import menuTasks from '#/assets/art/menu-tasks.webp'
import menuDiscuss from '#/assets/art/menu-discuss.webp'
import menuAi from '#/assets/art/menu-ai.webp'

export const Route = createFileRoute('/menu')({ component: Menu })

const cardClass =
  'group flex w-full flex-row items-center overflow-hidden rounded-2xl border-2 border-gold-400 bg-forest-800/80 shadow-xl transition hover:border-gold-200 hover:shadow-2xl sm:w-[calc(50%-0.75rem)] sm:flex-col sm:items-stretch sm:hover:-translate-y-1 lg:w-[calc(33.333%-1rem)]'

function CardBody({ img, label, external }: { img: string; label: string; external?: boolean }) {
  return (
    <>
      <img
        src={img}
        alt=""
        className="h-24 w-28 shrink-0 object-cover transition sm:aspect-[12/5] sm:h-auto sm:w-full sm:group-hover:scale-[1.03]"
      />
      <span className="m-3 flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-gold-200 bg-linear-to-b from-gold-100 to-gold-300 px-3 py-2 text-center text-base leading-tight font-bold text-forest-950 shadow-md sm:m-4 sm:mt-3 sm:px-4 sm:py-2.5 sm:text-lg">
        {label}
        {external && <ExternalLink className="size-4 shrink-0" aria-label="(жаңа бетте ашылады)" />}
      </span>
    </>
  )
}

type CardProps = { img: string; label: string } & (
  { to: '/kitaptar' | '/taldau' | '/tapsyrmalar' | '/komekshi' } | { href: string }
)

function Card(props: CardProps): ReactNode {
  if ('href' in props) {
    return (
      <a href={props.href} target="_blank" rel="noreferrer" className={cardClass}>
        <CardBody img={props.img} label={props.label} external />
      </a>
    )
  }
  return (
    <Link to={props.to} className={cardClass}>
      <CardBody img={props.img} label={props.label} />
    </Link>
  )
}

function Menu() {
  return (
    <Frame>
      <PageTitle title="Оқырман зертханасы" subtitle="Өзіңе қажетті бөлімді таңда!" />
      <nav aria-label="Бөлімдер" className="mt-8 flex flex-wrap justify-center gap-3 sm:mt-10 sm:gap-6">
        <Card to="/kitaptar" img={menuBooks} label="Кітаптар әлемі" />
        <Card to="/taldau" img={menuAnalysis} label="Шығарманы талдау" />
        <Card to="/tapsyrmalar" img={menuTasks} label="Интерактивті тапсырмалар" />
        <Card href={links.padlet} img={menuDiscuss} label="Пікір алаңы" />
        <Card to="/komekshi" img={menuAi} label="AI оқырман көмекшісі" />
      </nav>
      <p className="mt-8 text-center">
        <Link to="/" className="text-sm text-gold-200 underline-offset-4 hover:underline">
          ← Басты бетке
        </Link>
      </p>
    </Frame>
  )
}
