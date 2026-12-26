import { wishes } from './story.js'

// Short edits for live play. Each line is [speaker, text, optional foley].
// Empty speakers are action beats, never spoken aloud.
const cut = (title, time, pair, shot, lines) => ({ title, time, pair, shot, lines })
const pier = [
  ['', '船开了。隔着江，林夏看见他把照片掏出来，又看了一遍。', 'telephone'],
  ['林夏', '车来了。你看你后面。'],
  ['陈屿', '……没赶上。'],
  ['林夏', '下一班还有多久？'],
  ['陈屿', '十二分钟。'],
  ['', '他没挂。听筒里传来一声长长的船笛。', 'boat'],
  ['林夏', '那我陪你等。'],
]
export const cuts = {
  A01: cut('差一点', '毕业那天　17:40　·　江边台阶', 0, null, [
    ['林夏', '陈屿，往左一点。嗯，别动。'],
    ['陈屿', '你又学我。'],
    ['林夏', '我想跟你拍一张。'],
    ['', '他把相机递给同学，三两步跑到她身边。'],
    ['同学', '这张好！洗出来我给贴班里的橱窗去。'],
    ['林夏', '别贴！'],
    ['陈屿', '……还没走的都来！再拍一张大的！'],
    ['', '人从中间涌进来。她伸手去勾他的肩带。就差一点。', 'snap'],
    ['林夏', '我不要他们贴出去。可我自己想要。'],
    ['林夏', '你们见着他，帮我问问，他还想不想拍。就我们俩。'],
  ]),
  F01: cut('花钱付过了', '打烊前　·　花信铺', 1, 'florist', [
    ['阿棠', '上回送她一枝，她说开得这么好，明天摆外头能多卖五块。'],
    ['实习生', '后来呢？'],
    ['阿棠', '卖了。拿五块钱给我买了个煎包。'],
    ['', '她拆开包装纸，又换了张卡。', 'paper'],
    ['阿棠的字', '祝岚女士收。花钱付过了。'],
  ]),
  M01: cut('台阶缺了一角', '收班前　·　铜钟渡口', 2, 'pier', [
    ['许知的字', '替我跟周野说一声，今晚不用等我。'],
    ['周野', '不用等她啊。行。'],
    ['', '他顺手把检票桌上的灯调亮了一格。', 'latch'],
    ['实习生', '那你还开灯？'],
    ['周野', '台阶掉了个角。每天有人在那儿绊一下。'],
    ['周野', '她光上个月就占了三次。'],
  ]),
  A10: cut('从这儿一起走', '当晚　·　沿江路口', 0, 'pier', [
    ['林夏', '那我去坐船了。'],
    ['', '她走下两级台阶。'],
    ['陈屿', '林夏。没别的事……我想送你过去，行吗？'],
    ['', '她又走上来。', 'step'],
    ['陈屿', '你怎么回来了？'],
    ['林夏', '从这儿一起走啊。'],
  ]),
  A13: cut('清晨的两个口袋', '次日清晨　·　进站口', 0, null, [
    ['', '陈屿替她把相片塞进钱包。'],
    ['', '隔着车窗，林夏指了指他的口袋。'],
    ['', '他也掏出一张。她这才靠回椅背。', 'paper'],
    ['', '车开动了。两张照片朝着同一个方向。'],
  ]),
  dawn: cut('车窗外的第一笔', '次日清晨　·　车窗边', 0, null, [
    ['', '进站的铃声响了。林夏把迟来的信夹进速写本。'],
    ['陈屿', '到了记得给我报个平安。'],
    ['林夏', '你先别动。'],
    ['', '她画下的第一道线，是玻璃那边他的肩膀。', 'pencil'],
  ]),
  F05: cut('先别写妈妈', '收到花的那天　·　裁缝铺', 1, 'florist', [
    ['祝岚', '祝岚女士？'],
    ['阿棠', '嗯。你看，写你名字了。'],
    ['', '她把卡片贴到镜子旁，往左挪了两次。', 'paper'],
    ['祝岚', '拿把剪子来。'],
    ['阿棠', '你又要拿出去卖啊？'],
    ['祝岚', '剪短一点，才好别在头上啊。'],
  ]),
  M05: cut('明天见', '收工以后　·　门背面', 2, null, [
    ['', '许知替愿望阁改了最后一行字。', 'pencil'],
    ['许知', '关门的时候记得翻一下。'],
    ['', '小木牌的正面写着「有事请按铃」。背面只有两句话。', 'latch'],
    ['许知的字', '今天已经很好了。明天见。'],
  ]),
  B01: cut('对面有人吗？', '毕业后的第七个周六　·　晚风面馆', 0, 'noodles', [
    ['老板', '那边有人？'],
    ['陈屿', '没。'],
    ['', '老板刚要把碗收走，他又伸手按住了碗沿。'],
    ['陈屿', '有人。'],
    ['老板', '我问隔壁桌。人家抱着伢，借个凳子。'],
    ['陈屿', '……您拿。'],
    ['', '信封里，一张从武汉寄出去、又被她寄回来的照片。满满一碗热干面。', 'paper'],
    ['陈屿的字', '你说想看我这边。'],
    ['林夏的字', '面我认识。你呢？'],
  ]),
  B22: cut('带一把凳子来', '又一个周六　·　面馆的电话', 0, null, [
    ['林夏', '你刚才找我了？', 'telephone'],
    ['陈屿', '没有啊。'],
    ['林夏', '……好吧。是我想给你打。'],
    ['陈屿', '我也想。'],
    ['林夏', '你们面馆那个凳子……平时能坐多久？'],
    ['陈屿', '看人多不多。今天可以坐挺久。'],
    ['', '报亭那头，林夏解开书包上两根系得很紧的鞋带。'],
    ['', '她从书包背后卸下一张折叠凳，挨着公用电话，坐好。', 'latch'],
    ['林夏', '好啦。你接着讲。'],
    ['老板', '晓得。你对面有人。'],
  ]),
  A14: cut('挂了才说', '冬天以后　·　同一张桌子', 0, 'noodles', [
    ['', '他们约好每周六通电话。有回她没打来，他坐到面都拌不开了。'],
    ['', '隔了两天，他才肯说自己生气。她重新约了时间，准时拨了过去。'],
    ['', '冬天，林夏回武汉，头一次约他去约会。交往几个月后……'],
    ['陈屿', '林夏，有句话我在这儿跟你说过好多回。'],
    ['林夏', '我怎么没听过？'],
    ['陈屿', '我都等你挂了才说。'],
    ['', '她拿起桌上的手机，轻轻按了一下。'],
    ['林夏', '嘟。'],
    ['陈屿', '林夏，我爱你。'],
    ['林夏', '我也爱你。以后别等我挂了。'],
  ]),
  A15: cut('拍照的，画画的', '几个月后　·　照相馆', 0, 'post', [
    ['', '照片在两座城之间往返。几个月后，两个人把它们订成一本小书。', 'paper'],
    ['', '封面角落，一行写着「拍照的」，一行写着「画画的」。'],
    ['', '最后一页，左右各留了一只空相框。'],
    ['林夏', '几时把照片寄过来？还差给我们拍照的人呢。'],
  ]),
  P: cut('还差给我们拍照的人', '打烊后　·　愿望阁', null, null, [
    ['', '信封里掉出几张照片。最上面那张，是从窗外往里拍的。', 'paper'],
    ['林夏的字', '对不起，头一张有点糊。陈屿说你们跑得太快了。'],
    ['陈屿的字', '下一张就好了。'],
    ['', '打字机响了。这回，收件人那一栏没有留空。', 'type'],
  ]),
  S: cut('留给你的一格', '打烊后　·　愿望阁', null, null, [
    ['店主', '相机里还剩一格。给你留的。'],
    ['', '镜头里有桥，有饭团，还有一个低头捋帽檐的人。'],
    ['', '灯一闪，那撮毛翘得更高了。', 'snap'],
    ['店主', '底片收好。下回想洗几张都行。'],
  ]),
}

const prints = {
  posed: ['两张', [
    ['陈屿', '问一下。洗两张，是一人一张吧？'],
    ['林夏', '不然呢？我一个人拿两张看立体的啊？'],
    ['林夏', '……你也要的吧？'],
    ['陈屿', '嗯。我怕你两张都要。'],
  ]],
  cat: ['第三格', [
    ['', '相纸下沿，一条毛茸茸的橘尾巴。'],
    ['', '林夏在背面补了两格，画饭团抢镜。陈屿借走了她的笔。', 'pencil'],
    ['', '第三格里，两个人都趴在柜台上，笑得抬不起头。'],
  ]],
  glass: ['别裁掉', [
    ['', '灯亮起来。窗上的两个人也挨到了一起。'],
    ['陈屿', '去年有一张也这样。我嫌自己碍事，给裁了。'],
    ['林夏', '底片还在吗？'],
    ['陈屿', '在。'],
    ['林夏', '那你回去找。我也去翻个东西。'],
  ]],
}
for (const [key, [title, lines]] of Object.entries(prints)) {
  cuts[key] = cut(title + ' · 十二分钟', '当晚　·　照相馆到渡口', 0, 'post', [...lines, ...pier])
  cuts[key].printLines = lines.length
}
export function openingCut(s) {
  if (s.id !== 3) return ['A01', 'F01', 'M01'][s.id]
  return s.letters.some(r => r.duoSeal || r.passes > 0 || r.highFives > 0) ? 'P' : 'S'
}
export const filmKey = (id) => 'film' + id
export function deliveryCut(r) {
  if (r.id === 1) return 'F05'
  if (r.id === 2) return 'M05'
  if (r.id !== 0) return null
  if (!r.effects.includes('photo')) return r.late ? 'dawn' : 'A10'
  if (r.late) return 'A13'
  return Object.hasOwn(prints, r.printKind) ? r.printKind : 'posed'
}

export function archive(data, delivered) {
  const valid = new Set([...Object.keys(cuts), ...wishes.map((_, i) => filmKey(i))])
  const seen = new Set((Array.isArray(data?.seen) ? data.seen : []).filter((id) => valid.has(id)))
  for (const id of delivered) seen.add(filmKey(id))
  return { seen, callAfter: Number.isSafeInteger(data?.callAfter) ? data.callAfter : null }
}

function hasPhoto(s, seen) {
  return s.letters.some((r) => r.id === 0 && r.effects.includes('photo')) ||
    ['posed', 'cat', 'glass', 'A13'].some((id) => seen.has(id))
}

// Only one new scene per real action. A replay never calls this function.
export function inTown(event, s, log) {
  if (s.phase !== 'pick' || s.zone !== 'town') return
  const { seen, callAfter } = log
  if (s.shop === 'noodles') {
    if (event === 'door' && hasPhoto(s, seen) && !seen.has('B01')) return 'B01'
    if (event === 'serve' && (seen.has('B01') || log.breakfast) && !seen.has('B22')) return 'B22'
  }
  if (event === 'door' && seen.has('B22') && callAfter !== null && s.letters[0]?.no > callAfter) {
    if (s.shop === 'noodles' && !seen.has('A14')) return 'A14'
    if (s.shop === 'post' && !seen.has('A15')) return 'A15'
  }
}

export function nextSceneHint(s, log) {
  const { seen, callAfter } = log
  if (!seen.size && !s.letters.length) return '从阁楼左上角的扭蛋机开始，挑一颗你想听的心愿。'
  if (!seen.has('B01') && !log.breakfast) return hasPhoto(s, seen)
    ? '去晚风面馆，看看窗边那张桌子。' : s.delivered?.includes(0)
      ? '按 N 回访晚风面馆，替他们寄一张早餐照。' : '油纸伞 · 试着把合照放进信里。'
  if (!seen.has('B22')) return '在晚风面馆留一碗热面，等一通电话。'
  if (seen.has('A14') && seen.has('A15')) return seen.has('film3')
    ? '今天已经很好了。明天见。' : '送完三种心愿，扭一颗星光扭蛋。'
  if (s.letters[0]?.no <= callAfter) return '让几个月过去吧。再送出一封信，回来看看。'
  if (seen.has('A14')) return '另一种后来 · 去照相馆翻一翻小书。'
  if (seen.has('A15')) return '另一种后来 · 回面馆看看老位子。'
  return '两种后来 · 到面馆坐坐，或去照相馆看看。'
}
