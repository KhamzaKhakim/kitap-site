import { books } from './content'

export type QuizQuestion = {
  question: string
  options: string[]
  /** Index into `options`. */
  answer: number
  /** Book the question is about, shown when reviewing answers. */
  book: string
}

/** «Кейіпкерді таны» */
export const heroQuiz: QuizQuestion[] = [
  {
    question: 'Тентек, бірақ аққөңіл, қателіктерін түзетуге тырысатын бала кім?',
    options: ['Қожа', 'Сұлтан', 'Жантас', 'Жанар'],
    answer: 0,
    book: 'menin-atym-kozha',
  },
  {
    question: 'Адамдар асырап алған бөлтірік?',
    options: ['Аққасқа', 'Көксерек', 'Сақұлақ', 'Құрмаш'],
    answer: 1,
    book: 'kokserek',
  },
  {
    question: 'Күшімен әлемге танылған қазақ балуаны кім?',
    options: ['Абай', 'Шоқан', 'Қаныш', 'Қажымұқан'],
    answer: 3,
    book: 'kazhymukan',
  },
  {
    question: 'Елсіз аралда ұзақ жылдар өмір сүрген кейіпкер кім?',
    options: ['Робинзон', 'Фогг', 'Поттер', 'Филеас'],
    answer: 0,
    book: 'robinzon-kruzo',
  },
  {
    question: 'Ақылды, қайсар, ел қамын ойлаған қазақ әйелі кім?',
    options: ['Хиуаз', 'Ұлжан', 'Ұлпан', 'Жанар'],
    answer: 2,
    book: 'ulpan',
  },
]

/** «Автор мен шығарманы сәйкестендір» — books whose author must be matched. */
export const matchBooks = [
  'menin-atym-kozha',
  'kazhymukan',
  'altyn-tostagan',
  'robinzon-kruzo',
  'kokserek',
  'koshim-bala',
].map((slug) => {
  const book = books.find((b) => b.slug === slug)
  if (!book) throw new Error(`Unknown book: ${slug}`)
  return book
})

export const bookBySlug = (slug: string) => books.find((b) => b.slug === slug)
