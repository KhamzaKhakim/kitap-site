/**
 * Shared leaderboard for «Оқырман зертханасы».
 *
 * Paste this whole file into the Google Sheet's Apps Script editor
 * (Extensions → Apps Script) and deploy it as a Web app.
 * Setup steps: google-apps-script/README.md
 *
 * Every finished game becomes one row in the «Нәтижелер» sheet.
 * The leaderboard shows each student's best attempt per game.
 * To reset a leaderboard, delete its rows from the sheet.
 *
 * «Шығарманы талдау» answers are submitted to a Google Form that
 * createAnalysisForm() makes once; its responses land in this spreadsheet too.
 */

const SHEET_NAME = 'Нәтижелер'
const HEADERS = ['Күні', 'Ойын', 'Аты', 'Ұпай', 'Барлығы', 'Уақыт (сек)']
const GAMES = {
  saikestendir: { title: 'Автор мен шығарманы сәйкестендір', total: 6 },
  keyipker: { title: 'Кейіпкерді таны', total: 5 },
}
const TOP = 20

/** GET ?game=<id> → { ok, entries } */
function doGet(e) {
  const game = GAMES[String((e && e.parameter && e.parameter.game) || '')]
  if (!game) return json_({ ok: false, error: 'unknown game' })
  return json_({ ok: true, entries: bestEntries_(game).slice(0, TOP) })
}

/**
 * POST { game, name, score, timeMs }        → { ok, rank, isBest, entries }
 * POST { type: 'analysis', name, ... }      → { ok }   (see submitAnalysis_)
 */
function doPost(e) {
  let body
  try {
    body = JSON.parse(e.postData.contents)
  } catch (err) {
    return json_({ ok: false, error: 'bad json' })
  }
  if (body.type === 'analysis') return submitAnalysis_(body)

  const game = GAMES[String(body.game || '')]
  if (!game) return json_({ ok: false, error: 'unknown game' })

  const name = String(body.name || '').trim().replace(/\s+/g, ' ').slice(0, 40)
  const score = Number(body.score)
  const seconds = Math.round(Number(body.timeMs) / 100) / 10
  const valid =
    name.length >= 2 &&
    Number.isInteger(score) &&
    score >= 0 &&
    score <= game.total &&
    seconds > 0 &&
    seconds <= 3600
  if (!valid) return json_({ ok: false, error: 'invalid result' })

  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    // A leading apostrophe stops a name like "=..." being run as a formula.
    const safeName = /^[=+\-@]/.test(name) ? "'" + name : name
    sheet_().appendRow([new Date(), game.title, safeName, score, game.total, seconds])
  } finally {
    lock.releaseLock()
  }

  const entries = bestEntries_(game)
  const key = name.toLowerCase()
  const rank = entries.findIndex((x) => x.name.toLowerCase() === key) + 1
  const mine = entries[rank - 1]
  const isBest = !!mine && mine.score === score && mine.timeMs === Math.round(seconds * 1000)
  return json_({ ok: true, rank, isBest, entries: entries.slice(0, TOP) })
}

/** Run once from the editor to create the sheet and grant permissions. */
function setup() {
  sheet_()
}

/* ---------- «Шығарманы талдау» form ---------- */

const ANALYSIS_FORM_TITLE = 'Оқырман зертханасы — Шығарманы талдау'
const ANALYSIS_FIELDS = [
  { key: 'name', title: 'Оқушының аты-жөні', type: 'text' },
  { key: 'className', title: 'Сыныбы', type: 'text' },
  { key: 'book', title: 'Оқыған шығармаң', type: 'list' },
  { key: 'theme', title: 'Шығарманың тақырыбы қандай?', type: 'paragraph' },
  { key: 'idea', title: 'Шығарманың негізгі идеясы қандай?', type: 'paragraph' },
  { key: 'characters', title: 'Шығарманың негізгі кейіпкерлері кімдер?', type: 'paragraph' },
  { key: 'characterization', title: 'Өзің таңдаған кейіпкерге мінездеме бер', type: 'paragraph' },
  { key: 'events', title: 'Шығарманың негізгі үш оқиғасын ретімен жаз', type: 'paragraph' },
  { key: 'conclusion', title: 'Шығарма саған не үйретті?', type: 'paragraph' },
]
// Must match the book titles on the site (src/data/content.ts).
const BOOKS = [
  'Менің атым Қожа',
  'Көксерек',
  'Қажымұқан',
  'Мейірімді Асқар',
  'Көшім бала',
  'Алтын тостағанды іздеу',
  'Робинзон Крузо',
  'Әлемді 80 күн ішінде шарлау',
  'Бала Мәжиттің хикаялары',
  'Хәрри Поттер және пәлсапа тасы',
  'Қаныштың жастық шағы',
  'Жасампаз жасөспірімнің 7 дағдысы',
  'Кішкентай ханзада',
  'Ұлпан',
  'Ауыл шетіндегі үй',
]

/**
 * Run once from the editor: creates the Google Form in your account and sends
 * its responses to a new tab of this spreadsheet. Running it again just
 * prints the existing form's links.
 */
function createAnalysisForm() {
  const props = PropertiesService.getScriptProperties()
  const saved = props.getProperty('ANALYSIS_FORM')
  if (saved) {
    const existing = FormApp.openById(JSON.parse(saved).id)
    Logger.log('Форма бұрыннан бар. Өңдеу: ' + existing.getEditUrl())
    return
  }

  const form = FormApp.create(ANALYSIS_FORM_TITLE)
  form.setDescription(
    '6-сынып. Оқыған шығармаңды таңда, тақырыбы мен идеясын анықта, кейіпкерлерді талда және өз ойыңды білдір.\n\nОқы. Ойлан. Талда. Пікір білдір!',
  )
  const items = {}
  ANALYSIS_FIELDS.forEach((f) => {
    const item =
      f.type === 'text'
        ? form.addTextItem()
        : f.type === 'paragraph'
          ? form.addParagraphTextItem()
          : form.addListItem().setChoiceValues(BOOKS)
    item.setTitle(f.title).setRequired(true)
    items[f.key] = item.getId()
  })
  form.setDestination(FormApp.DestinationType.SPREADSHEET, SpreadsheetApp.getActiveSpreadsheet().getId())
  props.setProperty('ANALYSIS_FORM', JSON.stringify({ id: form.getId(), items: items }))

  Logger.log('Форма дайын! Өңдеу: ' + form.getEditUrl())
  Logger.log('Жауаптар осы кестенің жаңа бетіне («Form Responses») түседі.')
}

/** Validates the page's answers and submits them as a real form response. */
function submitAnalysis_(body) {
  const saved = PropertiesService.getScriptProperties().getProperty('ANALYSIS_FORM')
  if (!saved) return json_({ ok: false, error: 'form not created' })
  const cfg = JSON.parse(saved)

  const values = {}
  for (let i = 0; i < ANALYSIS_FIELDS.length; i++) {
    const f = ANALYSIS_FIELDS[i]
    const value = String(body[f.key] || '').trim().slice(0, f.type === 'paragraph' ? 5000 : 100)
    if (!value) return json_({ ok: false, error: 'missing ' + f.key })
    if (f.type === 'list' && BOOKS.indexOf(value) === -1) return json_({ ok: false, error: 'unknown book' })
    values[f.key] = value
  }

  try {
    const form = FormApp.openById(cfg.id)
    const response = form.createResponse()
    ANALYSIS_FIELDS.forEach((f) => {
      const item = form.getItemById(cfg.items[f.key])
      const typed =
        f.type === 'text' ? item.asTextItem() : f.type === 'paragraph' ? item.asParagraphTextItem() : item.asListItem()
      response.withItemResponse(typed.createResponse(values[f.key]))
    })
    response.submit()
  } catch (err) {
    // e.g. a question was deleted from the form, or the form stopped accepting responses
    return json_({ ok: false, error: 'form error: ' + err })
  }
  return json_({ ok: true })
}

/* ---------- helpers ---------- */

function bestEntries_(game) {
  const rows = sheet_().getDataRange().getValues().slice(1)
  const best = {}
  rows.forEach((r) => {
    if (r[1] !== game.title) return
    const name = String(r[2]).replace(/^'/, '').trim()
    const score = Number(r[3])
    const timeMs = Math.round(Number(r[5]) * 1000)
    if (!name || !Number.isFinite(score) || !Number.isFinite(timeMs)) return
    const entry = { name, score, total: Number(r[4]) || game.total, timeMs, at: new Date(r[0]).getTime() || 0 }
    const key = name.toLowerCase()
    if (!best[key] || better_(entry, best[key]) < 0) best[key] = entry
  })
  return Object.keys(best)
    .map((k) => best[k])
    .sort(better_)
}

/** Higher score first; on a tie, the faster time. */
function better_(a, b) {
  return b.score - a.score || a.timeMs - b.timeMs
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  let sheet = ss.getSheetByName(SHEET_NAME)
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME)
    sheet.appendRow(HEADERS)
    sheet.setFrozenRows(1)
  }
  return sheet
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}
