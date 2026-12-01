import { useId, useRef, useState, type ReactNode } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  BookOpen,
  CircleAlert,
  CircleCheck,
  Home,
  LoaderCircle,
  Lock,
  RefreshCw,
  Send,
  Star,
  Target,
  UserRound,
  Users,
} from 'lucide-react'
import { Frame, PageTitle } from '#/components/layout'
import { NameGate } from '#/components/game'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { Textarea } from '#/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '#/components/ui/select'
import { books } from '#/data/content'
import { hasBackend } from '#/lib/api'
import { submitAnalysis } from '#/lib/analysis'
import { usePlayerName } from '#/lib/player'
import robotAnalyst from '#/assets/art/robot-analyst.webp'

export const Route = createFileRoute('/taldau')({ component: AnalysisPage })

type Answers = {
  theme: string
  idea: string
  characters: string
  characterization: string
  events: [string, string, string]
  conclusion: string
}

const empty: Answers = {
  theme: '',
  idea: '',
  characters: '',
  characterization: '',
  events: ['', '', ''],
  conclusion: '',
}

/* Drafts are kept per book in this browser, so switching books never loses work. */
const draftKey = (slug: string) => `taldau:${slug}`
const CLASS_KEY = 'player:class'

function loadDraft(slug: string): Answers {
  if (!slug) return empty
  try {
    const raw = localStorage.getItem(draftKey(slug))
    return raw ? { ...empty, ...JSON.parse(raw) } : empty
  } catch {
    return empty
  }
}

const isBlank = (a: Answers) =>
  ![a.theme, a.idea, a.characters, a.characterization, a.conclusion, ...a.events].some((v) => v.trim())

/** Labels shown in the book picker's trigger once a book is chosen. */
const bookLabels = Object.fromEntries(books.map((b) => [b.slug, `«${b.title}»`]))

type SendState = { status: 'idle' } | { status: 'sending' } | { status: 'sent'; at: Date } | { status: 'error' }

/* ---------- validation ---------- */

type FieldId =
  | 'class-name'
  | 'book'
  | 'theme'
  | 'idea'
  | 'characters'
  | 'characterization'
  | 'event-0'
  | 'event-1'
  | 'event-2'
  | 'conclusion'

/** Same order as on screen, so we can jump to the first problem. */
function validate(className: string, slug: string, a: Answers): Partial<Record<FieldId, string>> {
  const e: Partial<Record<FieldId, string>> = {}
  if (!className.trim()) e['class-name'] = 'Сыныбыңды жаз, мысалы: 6 «А».'
  if (!slug) e.book = 'Талдайтын шығарманы таңда.'
  if (!a.theme.trim()) e.theme = 'Шығарманың тақырыбын жаз.'
  if (!a.idea.trim()) e.idea = 'Негізгі идеясын жаз.'
  if (!a.characters.trim()) e.characters = 'Негізгі кейіпкерлерді атап шық.'
  if (!a.characterization.trim()) e.characterization = 'Бір кейіпкерге мінездеме бер.'
  a.events.forEach((ev, i) => {
    if (!ev.trim()) e[`event-${i}` as FieldId] = `${i + 1}-оқиғаны жаз.`
  })
  if (!a.conclusion.trim()) e.conclusion = 'Шығарма саған не үйреткенін жаз.'
  return e
}

/* ---------- small pieces ---------- */

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="flex items-start gap-1.5 text-sm font-medium text-destructive">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  )
}

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="panel-parchment flex flex-col gap-4 p-5 xl:p-6">
      <h3 className="flex items-center gap-3 text-xl font-bold">
        <span className="text-forest-700">{icon}</span>
        {title}
      </h3>
      {children}
    </section>
  )
}

function Field({
  id,
  label,
  value,
  error,
  onChange,
  multiline,
}: {
  id: FieldId
  label: string
  value: string
  error?: string
  onChange: (v: string) => void
  multiline?: boolean
}) {
  const errorId = useId()
  const common = {
    id,
    value,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
  }
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="font-semibold">
        {label}
      </Label>
      {multiline ? (
        <Textarea
          {...common}
          maxLength={5000}
          className="min-h-32"
          placeholder="Өз ойыңды жаз..."
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <Input {...common} maxLength={1000} placeholder="Жауабыңды жаз..." onChange={(e) => onChange(e.target.value)} />
      )}
      <FieldError id={errorId} message={error} />
    </div>
  )
}

function StepTitle({ n, children, done }: { n: number; children: ReactNode; done?: boolean }) {
  return (
    <h2 className="flex items-center gap-3 text-lg font-bold">
      <span
        className={`grid size-8 shrink-0 place-items-center rounded-full text-sm ${
          done ? 'bg-forest-600 text-gold-100' : 'bg-gold-400 text-forest-950'
        }`}
      >
        {done ? <CircleCheck className="size-5" aria-label="дайын" /> : n}
      </span>
      {children}
    </h2>
  )
}

/* ---------- page ---------- */

function AnalysisPage() {
  return (
    <Frame>
      <PageTitle title="Шығарманы талдау" subtitle="Оқыған шығарманы талдап, өз ойыңды білдір!" />
      <div className="mt-8 sm:mt-10">
        <NameGate message="Жауабың мұғалімге жетуі үшін алдымен атыңды енгіз.">
          <Analysis />
        </NameGate>
      </div>
    </Frame>
  )
}

function Analysis() {
  const name = usePlayerName()
  const [className, setClassName] = useState(() => localStorage.getItem(CLASS_KEY) ?? '')
  const [slug, setSlug] = useState('')
  const [bookOpen, setBookOpen] = useState(false)
  const [answers, setAnswers] = useState<Answers>(empty)
  const [send, setSend] = useState<SendState>({ status: 'idle' })
  const [showErrors, setShowErrors] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const bookRef = useRef<HTMLDivElement>(null)
  const book = books.find((b) => b.slug === slug)

  const errors = showErrors ? validate(className, slug, answers) : {}
  const answerKeys = ['theme', 'idea', 'characters', 'characterization', 'conclusion'] as const
  const filled = answerKeys.filter((k) => answers[k].trim()).length + answers.events.filter((e) => e.trim()).length
  const total = answerKeys.length + answers.events.length

  /** Choosing a book loads its draft; if it has none, what's typed so far moves with you. */
  const chooseBook = (next: string) => {
    if (next === slug) return
    const saved = loadDraft(next)
    if (isBlank(saved) && !isBlank(answers)) {
      localStorage.setItem(draftKey(next), JSON.stringify(answers))
      if (slug) localStorage.removeItem(draftKey(slug))
    } else {
      setAnswers(saved)
    }
    setSlug(next)
    setSend({ status: 'idle' })
    setConfirmClear(false)
  }

  const edit = (next: Answers) => {
    setAnswers(next)
    if (slug) localStorage.setItem(draftKey(slug), JSON.stringify(next))
    if (send.status !== 'sending') setSend({ status: 'idle' })
  }
  const update = <K extends keyof Answers>(key: K, value: Answers[K]) => edit({ ...answers, [key]: value })
  const setEvent = (i: number, value: string) => {
    const events = [...answers.events] as Answers['events']
    events[i] = value
    update('events', events)
  }

  const openBookPicker = () => {
    bookRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setTimeout(() => setBookOpen(true), 250)
  }

  const submit = async () => {
    const problems = validate(className, slug, answers)
    const first = Object.keys(problems)[0] as FieldId | undefined
    if (first) {
      setShowErrors(true)
      const el = document.getElementById(first)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el?.focus({ preventScroll: true })
      return
    }
    if (!book) return
    localStorage.setItem(CLASS_KEY, className.trim())
    if (!hasBackend) {
      // No backend configured (local development): the draft is already saved.
      setSend({ status: 'sent', at: new Date() })
      return
    }
    setSend({ status: 'sending' })
    try {
      await submitAnalysis({
        name,
        className: className.trim(),
        book: book.title,
        theme: answers.theme,
        idea: answers.idea,
        characters: answers.characters,
        characterization: answers.characterization,
        events: answers.events.map((e, i) => `${i + 1}. ${e.trim()}`).join('\n'),
        conclusion: answers.conclusion,
      })
      setSend({ status: 'sent', at: new Date() })
    } catch (err) {
      // e.g. "unknown game" = old Code.gs deployed, "form not created" = run createAnalysisForm
      console.error('[taldau] send failed:', err)
      setSend({ status: 'error' })
    }
  }

  const clear = () => {
    localStorage.removeItem(draftKey(slug))
    setAnswers(empty)
    setSend({ status: 'idle' })
    setShowErrors(false)
    setConfirmClear(false)
  }

  /** After a successful send: start over with another book. */
  const startAnother = () => {
    setSlug('')
    setAnswers(empty)
    setSend({ status: 'idle' })
    setShowErrors(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const errorCount = Object.keys(errors).length
  const time = send.status === 'sent' ? send.at.toLocaleTimeString('kk-KZ', { hour: '2-digit', minute: '2-digit' }) : ''

  return (
    <form
      noValidate
      className="grid items-start gap-6 lg:grid-cols-[300px_1fr] lg:gap-8 xl:grid-cols-[340px_1fr] xl:gap-10"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      {/* Step 1 — who and which book. Sticks while scrolling on desktop. */}
      <aside className="panel-parchment flex flex-col gap-5 p-5 lg:sticky lg:top-24 xl:p-6">
        <StepTitle n={1} done={!!book && !!className.trim()}>
          Шығарманы таңда
        </StepTitle>

        <div className="flex items-center gap-3 rounded-xl bg-secondary/60 p-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-forest-700 text-gold-100">
            <UserRound className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Оқушы</p>
            <p className="truncate font-bold">{name}</p>
          </div>
          <Link to="/" className="ml-auto text-sm text-forest-700 underline underline-offset-4">
            өзгерту
          </Link>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="class-name" className="font-semibold">
            Сыныбың
          </Label>
          <Input
            id="class-name"
            maxLength={20}
            placeholder="Мысалы: 6 «А»"
            value={className}
            aria-invalid={errors['class-name'] ? true : undefined}
            aria-describedby={errors['class-name'] ? 'class-name-error' : undefined}
            onChange={(e) => setClassName(e.target.value)}
          />
          <FieldError id="class-name-error" message={errors['class-name']} />
        </div>

        <div ref={bookRef} className="flex scroll-mt-28 flex-col gap-2">
          <Label htmlFor="book" className="font-semibold">
            Оқыған шығармаң
          </Label>
          <Select
            items={bookLabels}
            value={slug || null}
            onValueChange={(v) => chooseBook(v ?? '')}
            open={bookOpen}
            onOpenChange={setBookOpen}
          >
            <SelectTrigger
              id="book"
              className={`w-full ${!book ? 'border-2 border-gold-500 ring-4 ring-gold-300/40' : ''}`}
              aria-invalid={errors.book ? true : undefined}
              aria-describedby={errors.book ? 'book-error' : undefined}
            >
              <SelectValue placeholder="Шығарманы таңда..." />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} className="max-h-96">
              {books.map((b) => (
                <SelectItem key={b.slug} value={b.slug}>
                  <span className="flex flex-col">
                    <span className="font-semibold">«{b.title}»</span>
                    <span className="text-sm text-muted-foreground">{b.author}</span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError id="book-error" message={errors.book} />
        </div>

        {book ? (
          <div className="flex items-center gap-4 rounded-xl bg-secondary/70 p-3">
            <img src={book.cover} alt="" className="w-20 shrink-0 rounded-md shadow-md lg:w-24" />
            <div className="min-w-0">
              <p className="font-serif text-lg leading-tight font-bold">«{book.title}»</p>
              <p className="mt-1 text-sm text-muted-foreground">{book.author}</p>
            </div>
          </div>
        ) : (
          <img src={robotAnalyst} alt="" className="mx-auto hidden w-36 rounded-xl shadow-md lg:block" />
        )}
      </aside>

      {/* Step 2 — the analysis. Locked until a book is chosen. */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3 text-gold-100">
          <h2 className="flex items-center gap-3 text-lg font-bold">
            <span
              className={`grid size-8 place-items-center rounded-full text-sm ${
                book ? 'bg-gold-400 text-forest-950' : 'bg-forest-700 text-gold-100/60'
              }`}
            >
              2
            </span>
            Талда
          </h2>
          {book && (
            <div className="flex min-w-44 flex-1 items-center gap-3 sm:max-w-64" aria-live="polite">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-forest-950/60">
                <div
                  className="h-full rounded-full bg-gold-300 transition-[width] duration-300"
                  style={{ width: `${(filled / total) * 100}%` }}
                />
              </div>
              <span className="text-sm font-semibold tabular-nums">
                {filled}/{total}
              </span>
            </div>
          )}
        </div>

        <div className="relative">
          <fieldset
            disabled={!book}
            className={`grid gap-5 xl:grid-cols-2 xl:gap-6 ${!book ? 'opacity-50 max-lg:hidden' : ''}`}
          >
            <legend className="sr-only">Талдау сұрақтары</legend>
            <Section icon={<Target className="size-7" aria-hidden="true" />} title="Тақырып пен идея">
              <Field
                id="theme"
                label="Шығарманың тақырыбы"
                value={answers.theme}
                error={errors.theme}
                onChange={(v) => update('theme', v)}
              />
              <Field
                id="idea"
                label="Шығарманың негізгі идеясы"
                value={answers.idea}
                error={errors.idea}
                onChange={(v) => update('idea', v)}
              />
            </Section>

            <Section icon={<Users className="size-7" aria-hidden="true" />} title="Кейіпкерлер әлемі">
              <Field
                id="characters"
                label="Негізгі кейіпкерлер"
                value={answers.characters}
                error={errors.characters}
                onChange={(v) => update('characters', v)}
              />
              <Field
                id="characterization"
                label="Кейіпкерге мінездеме бер"
                value={answers.characterization}
                error={errors.characterization}
                onChange={(v) => update('characterization', v)}
              />
            </Section>

            <Section icon={<BookOpen className="size-7" aria-hidden="true" />} title="Оқиға желісі">
              <div className="flex flex-col gap-3">
                <p className="text-sm font-semibold">Негізгі оқиғаларды ретімен жаз</p>
                {answers.events.map((ev, i) => {
                  const err = errors[`event-${i}` as FieldId]
                  return (
                    <div key={i} className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-3">
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-forest-700 text-sm font-bold text-gold-100">
                          {i + 1}
                        </span>
                        <Input
                          id={`event-${i}`}
                          maxLength={1000}
                          placeholder="Жауабыңды жаз..."
                          aria-label={`${i + 1}-оқиға`}
                          aria-invalid={err ? true : undefined}
                          aria-describedby={err ? `event-${i}-error` : undefined}
                          value={ev}
                          onChange={(e) => setEvent(i, e.target.value)}
                        />
                      </div>
                      <div className="pl-11">
                        <FieldError id={`event-${i}-error`} message={err} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </Section>

            <Section icon={<Star className="size-7 fill-current" aria-hidden="true" />} title="Менің қорытындым">
              <Field
                id="conclusion"
                label="Шығарма маған не үйретті?"
                value={answers.conclusion}
                error={errors.conclusion}
                onChange={(v) => update('conclusion', v)}
                multiline
              />
            </Section>
          </fieldset>

          {!book && (
            <div className="flex justify-center lg:absolute lg:inset-0 lg:items-start lg:pt-16">
              <div className="panel-parchment flex w-full max-w-sm flex-col items-center gap-3 p-6 text-center lg:sticky lg:top-28">
                <span className="grid size-12 place-items-center rounded-full bg-forest-700 text-gold-200">
                  <Lock className="size-6" aria-hidden="true" />
                </span>
                <p className="text-lg font-bold">Алдымен шығарманы таңда</p>
                <p className="text-sm text-muted-foreground">
                  Қай кітапты талдайтыныңды таңдағаннан кейін сұрақтар ашылады.
                </p>
                <button type="button" onClick={openBookPicker} className="btn-green mt-1 px-5 py-2.5">
                  <BookOpen className="size-5" aria-hidden="true" />
                  Шығарманы таңдау
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Action bar (only once there is something to send) */}
        {!book ? null : send.status === 'sent' ? (
          <div
            role="status"
            className="flex flex-col items-center gap-4 rounded-2xl border-2 border-emerald-400/70 bg-forest-800/90 p-5 text-center sm:flex-row sm:text-left"
          >
            <CircleCheck className="size-10 shrink-0 text-emerald-400" aria-hidden="true" />
            <div className="flex-1">
              <p className="text-lg font-bold text-gold-100">
                {hasBackend ? 'Жауабың мұғалімге жіберілді!' : 'Жауабың осы құрылғыда сақталды!'}
              </p>
              <p className="text-sm text-gold-100/70">
                «{book?.title}» · {time}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" onClick={startAnother} className="btn-gold px-5 py-2.5">
                <BookOpen className="size-5" aria-hidden="true" />
                Басқа шығарма
              </button>
              <Link to="/menu" className="btn-green px-5 py-2.5">
                <Home className="size-5" aria-hidden="true" />
                Мәзір
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4 rounded-2xl border border-gold-400/40 bg-forest-800/70 p-4 sm:px-6">
            {errorCount > 0 && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-rose-950/60 px-4 py-3 text-sm font-semibold text-rose-200"
              >
                <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                {errorCount === 1
                  ? 'Бір өріс толтырылмаған. Қызыл белгіленген жерді толтыр.'
                  : `${errorCount} өріс толтырылмаған. Қызыл белгіленген жерлерді толтыр.`}
              </p>
            )}
            {send.status === 'error' && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-rose-950/60 px-4 py-3 text-sm font-semibold text-rose-200"
              >
                <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                Жіберу мүмкін болмады. Интернетті тексеріп, қайта бас. Жазғаның сақталған.
              </p>
            )}

            {confirmClear ? (
              <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
                <p className="font-semibold text-gold-100">Барлық жауапты өшіру керек пе?</p>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setConfirmClear(false)} className="btn-green px-5 py-2.5">
                    Жоқ
                  </button>
                  <button type="button" onClick={clear} className="btn-gold px-5 py-2.5">
                    Иә, өшір
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
                <p className="text-center text-sm text-gold-100/70 sm:text-left">
                  {book ? 'Жазғаның өздігінен сақталады.' : 'Алдымен шығарманы таңда.'}
                </p>
                <div className="grid w-full grid-cols-[auto_1fr] gap-3 sm:flex sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    disabled={!book || isBlank(answers)}
                    className="btn-gold px-5 py-2.5"
                  >
                    <RefreshCw className="size-5" aria-hidden="true" />
                    Тазалау
                  </button>
                  <button type="submit" disabled={!book || send.status === 'sending'} className="btn-green px-6 py-2.5">
                    {send.status === 'sending' ? (
                      <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Send className="size-5" aria-hidden="true" />
                    )}
                    {send.status === 'sending' ? 'Жіберілуде...' : hasBackend ? 'Жауапты жіберу' : 'Жауапты сақтау'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </form>
  )
}
