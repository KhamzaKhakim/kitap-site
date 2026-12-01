import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { BookOpen, CircleHelp, Lightbulb, MessageCircleMore, ScrollText, Send } from 'lucide-react'
import { Frame, Mascot, PageTitle } from '#/components/layout'
import { links } from '#/data/content'
import { Input } from '#/components/ui/input'
import robotHelper from '#/assets/art/robot-helper.webp'

export const Route = createFileRoute('/komekshi')({ component: Helper })

const suggestions = [
  { text: 'Қандай кітап оқуға болады?', Icon: BookOpen },
  { text: 'Кітаптың негізгі идеясы қандай?', Icon: Lightbulb },
  { text: 'Тарихи тұлға туралы мәлімет бер.', Icon: ScrollText },
  { text: 'Түсініксіз ұғымды түсіндір.', Icon: CircleHelp },
]

/** Opens ChatGPT in a new tab with the question pre-filled. */
function ask(question: string) {
  const url = new URL(links.chatgpt)
  url.searchParams.set('q', question)
  window.open(url, '_blank', 'noopener,noreferrer')
}

function Helper() {
  const [question, setQuestion] = useState('')

  return (
    <Frame>
      <PageTitle title="AI оқырман көмекшісі" />

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[auto_1fr]">
        <Mascot src={robotHelper}>
          <p className="text-lg font-bold">Сәлем!</p>
          <p>Мен – сенің оқырман көмекшіңмін!</p>
          <p className="mt-2">
            Маған сұрақ қой, кітап туралы кеңес ал немесе түсініксіз тақырыпты сұра!
          </p>
        </Mascot>

        <div className="flex flex-col gap-6 rounded-3xl border-2 border-gold-300 bg-forest-800/90 p-5 shadow-2xl sm:p-8">
          <form
            className="flex items-center gap-2 rounded-full bg-parchment p-1.5 pl-4 shadow-inner"
            onSubmit={(e) => {
              e.preventDefault()
              if (question.trim()) ask(question.trim())
            }}
          >
            <MessageCircleMore className="size-6 shrink-0 text-forest-800" aria-hidden="true" />
            <label htmlFor="q" className="sr-only">
              Сұрағың
            </label>
            <Input
              id="q"
              className="h-10 min-w-0 flex-1 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
              placeholder="Сұрағыңды жаз..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button
              type="submit"
              disabled={!question.trim()}
              aria-label="Жіберу"
              className="btn-green size-11 shrink-0 p-0"
            >
              <Send className="size-5" aria-hidden="true" />
            </button>
          </form>

          <h2 className="text-center text-lg font-semibold text-gold-100">
            Сен маған мыналар туралы сұрай аласың:
          </h2>

          <ul className="grid gap-4 sm:grid-cols-2">
            {suggestions.map(({ text, Icon }) => (
              <li key={text}>
                <button
                  type="button"
                  onClick={() => setQuestion(text)}
                  className="flex w-full items-center gap-4 rounded-2xl border border-gold-200 bg-linear-to-b from-parchment to-parchment-200 px-4 py-4 text-left font-semibold text-forest-950 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <Icon className="size-8 shrink-0 text-forest-800" aria-hidden="true" />
                  {text}
                </button>
              </li>
            ))}
          </ul>

          <p className="text-center text-sm text-gold-100/70">
            Сұрақ ChatGPT-де жаңа бетте ашылады.
          </p>
        </div>
      </div>

    </Frame>
  )
}
