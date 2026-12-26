// The register is independent of the 12-letter display limit. A first shift
// is earned only by the main game's stamped deliveries, never by a replay.
export const headings = [
  '有空再拍',
  '就我们俩',
  '祝岚女士收',
  '台阶缺了一角',
  '对面有人吗？',
  '左脚那朵',
  '等票夹合上',
  '摇的人看不见',
  '这回我来',
]
export const hosts = [
  '红帽与蓝帽',
  '林夏 · 陈屿',
  '阿棠 · 祝岚',
  '许知 · 周野',
  '陈屿的早餐照',
  '祝岚的鞋花',
  '周野的答复',
  '红帽与蓝帽',
  '两位实习生',
]
export const places = [
  '愿望阁',
  '愿望阁',
  '愿望阁',
  '愿望阁',
  '晚风面馆',
  '祝岚裁缝铺',
  '渡口长桥',
  '阁楼天台',
  '愿望阁',
]
export const details = [['glass'], ['paper', 'cloth'], ['early', 'late']]
export const detailLabels = ['留下窗中倒影', '替花换张名签', '把灯照向缺角']
const needed = [[], [], [], [], [1], [2], [3], [4, 5, 6], [7]]
export function validDetail(id, value) {
  return Number.isInteger(id) && details[id]?.includes(value) ? value : null
}
export function detailFromLetter(row) {
  const effect = ['photo', 'flower', 'lamp'][row?.id]
  return Array.isArray(row?.effects) && row.effects.includes(effect) ? validDetail(row.id, row.detail) : null
}
export const missing = (book, i) => needed[i]?.filter((id) => !book.jobs[id]) ?? [-1]
export const available = (book, i) => !missing(book, i).length && !book.jobs[i]
export const total = (book) => book.jobs.slice(1).filter(Boolean).length
export const twoDigits = (n) => String(n).padStart(2, '0')
export function suggested(book) {
  if (!book.jobs[0] && !total(book)) return 0
  return [8, 7, 4, 5, 6, 1, 2, 3].find((i) => available(book, i)) ?? 8
}

function stamped(id, row) {
  const kind =
    Array.isArray(row?.effects) && row.effects.includes('photo')
      ? ['glass', 'cat'].includes(row.printKind)
        ? row.printKind
        : 'posed'
      : 'none'
  return {
    no: Number.isSafeInteger(row?.no) && row.no > 0 ? row.no : 0,
    late: row?.late === true,
    kind: id !== 0 ? null : row ? kind : 'unknown',
    detail: detailFromLetter(row),
  }
}
function readStamp(id, raw) {
  return stamped(
    id,
    raw && raw.no > 0 && Number.isSafeInteger(raw.no)
      ? {
          id,
          no: raw.no,
          late: raw.late === true,
          detail: raw.detail,
          effects:
            id === 0
              ? ['glass', 'cat', 'posed'].includes(raw.kind)
                ? ['photo']
                : []
              : [id === 1 ? 'flower' : 'lamp'],
          printKind: raw.kind,
        }
      : null,
  )
}
const pose = (n) => [0, 1, 2].includes(n)

// Only our canvas's bounded JPEGs are used as texture and download sources.
const snapshot = (src) =>
  typeof src === 'string' && src.length <= 600000 && /^data:image\/jpeg;base64,\/9j\/[a-z0-9+/]+=*$/i.test(src)
export function readCalendar(raw, state) {
  const jobs = Array(9).fill(null)
  const book = { jobs, answer: null }
  const old = Array.isArray(raw?.jobs) ? raw.jobs : []
  if (['sleeve', 'thread'].includes(old[0])) jobs[0] = old[0]
  for (let id = 0; id < 3; id++) {
    if (!state.delivered.includes(id)) continue
    const last = state.letters.find((l) => l.id === id)
    const cached = readStamp(id, old[id + 1])
    // Old albums sometimes have only a stamp. Do not invent the photo,
    // exchange or hand-off that the old game didn't retain.
    const remembered =
      id === 0
        ? pose(old[4]?.left) && pose(old[4]?.right)
        : id === 1
          ? ['twin', 'odd'].includes(old[5])
          : ['sit', 'pack'].includes(raw?.answer)
    jobs[id + 1] = cached.no && (!last || (remembered && last.no !== cached.no)) ? cached : stamped(id, last)
  }
  if (total(book)) jobs[0] ||= 'thread'
  if (jobs[1] && pose(old[4]?.left) && pose(old[4]?.right))
    jobs[4] = { left: old[4].left, right: old[4].right, gap: old[4].gap === true }
  if (jobs[2] && ['twin', 'odd'].includes(old[5])) jobs[5] = old[5]
  if (jobs[3] && ['sit', 'pack'].includes(raw?.answer)) book.answer = raw.answer
  if (book.answer && (book.answer === 'sit' ? ['bowl', 'fish'] : ['map', 'time']).includes(old[6])) jobs[6] = old[6]
  if (available(book, 7) && ['string', 'mirror'].includes(old[7])) jobs[7] = old[7]
  if (jobs[7] && snapshot(old[8]?.photo)) jobs[8] = { photo: old[8].photo, hung: old[8].hung === true }
  return book
}
export function deliver(book, letter) {
  if (!Number.isInteger(letter?.id)) return false
  const i = letter.id + 1
  if (i < 1 || i > 3 || book.jobs[i + 3] || (i === 3 && book.answer)) return false
  book.jobs[0] ||= 'thread'
  book.jobs[i] = stamped(letter.id, letter)
  return true
}
export function takeAnswer(book) {
  if (!available(book, 6)) return
  // In older orders there may be no lamp detail. On-time deliveries
  // leave room for supper, a dawn delivery leads to a quiet walk home.
  const { late, detail } = book.jobs[3]
  book.answer ||= detail === 'early' || (!detail && !late) ? 'sit' : 'pack'
  return book.answer
}
export function conclude(book, i, result) {
  if (!available(book, i)) return false
  switch (i) {
    case 0:
      if (!['sleeve', 'thread'].includes(result)) return false
      break
    case 4:
      if (!pose(result?.left) || !pose(result?.right) || result.locks?.[0] !== true || result.locks?.[1] !== true)
        return false
      result = { left: result.left, right: result.right, gap: !!result.gap }
      break
    case 5:
      if (!['twin', 'odd'].includes(result)) return false
      break
    case 6:
      if (!book.answer || !(book.answer === 'sit' ? ['bowl', 'fish'] : ['map', 'time']).includes(result))
        return false
      break
    case 7:
      if (!['string', 'mirror'].includes(result)) return false
      break
    case 8:
      if (!snapshot(result?.photo) || typeof result.hung !== 'boolean') return false
      if (result.hung && (result.consent?.[0] !== true || result.consent?.[1] !== true)) return false
      result = { photo: result.photo, hung: result.hung === true }
      break
    default:
      return false
  }
  book.jobs[i] = result
  return true
}
