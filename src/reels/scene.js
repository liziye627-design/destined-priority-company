// Each beat is a separate subtitle and speech cue. A silent action never
// becomes a spoken stage direction, nor can it change the story by itself.
const speakers = new Set([
  '陈屿',
  '林夏',
  '同学',
  '实习生',
  '店主',
  '阿棠',
  '祝岚',
  '周野',
  '许知',
  '老板',
  '面馆老板',
  '客人',
  '有人',
  '邮局阿姨',
  '打字机',
  '林夏的字',
  '便签',
  '值班簿',
  '取相单',
  '信纸',
  '红帽',
  '蓝帽',
])
export const people = ['陈屿', '林夏', '阿棠', '祝岚', '周野', '许知']
export const voices = [...people, '同学', '店主', '老板', '面馆老板', '客人', '有人', '邮局阿姨', '实习生']
export const places = {
  quay: '江边台阶',
  attic: '愿望阁',
  post: '拾光照相馆',
  dark: '暗房',
  boat: '轮渡',
  window: '楼上窗边',
  tailor: '祝岚裁缝铺',
  florist: '花信铺',
  noodles: '晚风面馆',
  pier: '铜钟渡口',
  street: '沿江路',
  desk: '值班柜台',
  kitchen: '楼下机房',
  kiosk: '学校后门报亭',
  phone: '花铺分机',
  handsets: '回信与电话',
  station: '车站进站口',
  home: '下一个营业日',
}
export function when(test, line) {
  return { test, line }
}
export function option(label, to, set, test, owner) {
  return { label, to, set, test, owner }
}
export function scene(id, page, title, place, trigger, script, choices, extra = {}) {
  const lines = script.map((item) => {
    const { test, line } = typeof item === 'string' ? { line: item } : item
    const mark = line.indexOf('　')
    const speaker = mark > 0 && speakers.has(line.slice(0, mark)) ? line.slice(0, mark) : ''
    return { speaker, text: speaker ? line.slice(mark + 1) : line, test }
  })
  return { id, chapter: id[0] === 'B' ? 2 : 1, page, title, place, trigger, lines, choices, ...extra }
}
export const end = () => option('合上这页', 'shelf')
