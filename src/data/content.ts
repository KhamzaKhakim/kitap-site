import meninAtymKozha from '#/assets/books/menin-atym-kozha.webp'
import kokserek from '#/assets/books/kokserek.webp'
import kazhymukan from '#/assets/books/kazhymukan.webp'
import meyirimdiAskar from '#/assets/books/meyirimdi-askar.webp'
import koshimBala from '#/assets/books/koshim-bala.webp'
import altynTostagan from '#/assets/books/altyn-tostagan.webp'
import robinzon from '#/assets/books/robinzon-kruzo.webp'
import kunde80 from '#/assets/books/80-kunde.webp'
import balaMazhit from '#/assets/books/bala-mazhit.webp'
import harryPotter from '#/assets/books/harry-potter.webp'
import kanysh from '#/assets/books/kanysh.webp'
import dagdy7 from '#/assets/books/7-dagdy.webp'
import kishkentai from '#/assets/books/kishkentai-hanzada.webp'
import ulpan from '#/assets/books/ulpan.webp'
import auyl from '#/assets/books/auyl-shetindegi-ui.webp'

export type Book = {
  slug: string
  title: string
  author: string
  cover: string
  /** Where the book can be read online. Missing = no link yet. */
  url?: string
  shelf: 1 | 2
}

export const books: Book[] = [
  {
    slug: 'menin-atym-kozha',
    title: 'Менің атым Қожа',
    author: 'Бердібек Соқпақбаев',
    cover: meninAtymKozha,
    url: 'https://books.yandex.kz/books/rkW3u2bt/read-online',
    shelf: 1,
  },
  {
    slug: 'kokserek',
    title: 'Көксерек',
    author: 'Мұхтар Әуезов',
    cover: kokserek,
    url: 'https://bilim-all.kz/article/7116',
    shelf: 1,
  },
  {
    slug: 'kazhymukan',
    title: 'Қажымұқан',
    author: 'Қалмақан Әбдіқадыров',
    cover: kazhymukan,
    url: 'https://www.oinet.kz/e/action/ShowInfo.php?classid=38&id=30129',
    shelf: 1,
  },
  {
    slug: 'meyirimdi-askar',
    title: 'Мейірімді Асқар',
    author: 'Баянғали Әлімжанов',
    cover: meyirimdiAskar,
    url: 'https://jonathancampion.com/wp-content/uploads/2022/08/bayangali-alimzhanov-kind-askar.pdf',
    shelf: 1,
  },
  {
    slug: 'koshim-bala',
    title: 'Көшім бала',
    author: 'Жәнібек Кәрменов',
    cover: koshimBala,
    url: 'https://priobibl.kz/kk/detskaya-stranichka/qasym--ktapkhanasy/krmenov-zh-',
    shelf: 1,
  },
  {
    slug: 'altyn-tostagan',
    title: 'Алтын тостағанды іздеу',
    author: 'Зира Наурызбаева, Лиля Калаус',
    cover: altynTostagan,
    url: 'https://kazneb.kz/kk/bookView/view?brId=1584468&simple=true',
    shelf: 1,
  },
  { slug: 'robinzon-kruzo', title: 'Робинзон Крузо', author: 'Даниель Дефо', cover: robinzon, shelf: 2 },
  { slug: '80-kunde', title: 'Әлемді 80 күн ішінде шарлау', author: 'Жюль Верн', cover: kunde80, shelf: 2 },
  { slug: 'bala-mazhit', title: 'Бала Мәжиттің хикаялары', author: 'Хушанг Мурали Кермани', cover: balaMazhit, shelf: 2 },
  { slug: 'harry-potter', title: 'Хәрри Поттер және пәлсапа тасы', author: 'Джоан Роулинг', cover: harryPotter, shelf: 2 },
  { slug: 'kanysh', title: 'Қаныштың жастық шағы', author: 'Төкен Оразов', cover: kanysh, shelf: 2 },
  { slug: '7-dagdy', title: 'Жасампаз жасөспірімнің 7 дағдысы', author: 'Шон Кови', cover: dagdy7, shelf: 2 },
  { slug: 'kishkentai-hanzada', title: 'Кішкентай ханзада', author: 'Антуан де Сент-Экзюпери', cover: kishkentai, shelf: 2 },
  { slug: 'ulpan', title: 'Ұлпан', author: 'Ғабит Мүсірепов', cover: ulpan, shelf: 2 },
  { slug: 'auyl-shetindegi-ui', title: 'Ауыл шетіндегі үй', author: 'Әкім Тарази', cover: auyl, shelf: 2 },
]

export const links = {
  padlet: 'https://padlet.com/urazgalievaaigul35/padlet-s025wvlowl568p8hq830',
  chatgpt: 'https://chatgpt.com/',
}
