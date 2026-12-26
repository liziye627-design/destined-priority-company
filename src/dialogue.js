import { residents, recipients, favors } from './town.js'

// Visual styling & character accents for the hand-torn journal dialogue UI.
export const castStyle = [
  { side: 'left', accent: '#365880', tag: '胶片机 · 最后一格', motif: '📷' },
  { side: 'right', accent: '#c95c54', tag: '速写本 · 第47页', motif: '✏️' },
  { side: 'left', accent: '#44795a', tag: '花信铺 · 白山茶', motif: '✿' },
  { side: 'right', accent: '#755380', tag: '裁缝铺 · 银顶针', motif: '🪡' },
  { side: 'left', accent: '#c06526', tag: '江岸渡口 · 检票员', motif: '⚓' },
  { side: 'right', accent: '#8e323c', tag: '夜班编辑 · 热咖啡', motif: '☕' },
]

// Deep Character Persona Bible (shared by both on-device Apple Foundation Models Agent & Offline Agent!).
export const castPersona = [
  // 0: 陈屿
  {
    habit: '一说到毕业和告别，就下意识反复擦其实早已锃亮的胶片镜头',
    catchphrase: '等一下……光刚好落在这儿。',
    coreDesire: '想在林夏明早七点半离城前，终于从镜头后面走出来，和她真正合影并约好下次见面',
    workshopTip: '造景秘籍：把「云雨工坊」和「灯火阁」一起触发，江面会挂起彩虹；让饭团帮按定时快门，拍出来的合照特别有惊喜！',
    favoriteCombo: ['rain', 'lamp', 'photo'],
    guardrail: '不要替林夏直接告白，也不要编造不存在的结局；保留「去年夏天渡船窗玻璃倒影被裁掉」这个温柔秘密。',
    quickPrompts: [
      '你镜头早就擦亮了，在紧张什么呀？',
      '去年夏天渡船上到底拍到了什么？',
      '要是在阁楼帮你下场小雨加花灯呢？',
    ],
    clues: [
      {
        id: 'c0_lens',
        title: '越擦越亮的镜头',
        text: '每次提起「明天」或「离城」，陈屿就会低头擦镜头——那是他把告白藏起来的小动作。',
        keywords: ['镜头', '紧张', '擦', '相机', '手抖', '拍照'],
        minTrust: 1,
      },
      {
        id: 'c0_glass',
        title: '裁掉的窗玻璃倒影',
        text: '去年夏天在夜班渡船上，陈屿冲印时把窗玻璃右侧自己的倒影裁掉了，以为拍废了，却让林夏误以为他不想同框。',
        keywords: ['倒影', '渡船', '裁', '去年', '合照', '底片', '玻璃'],
        minTrust: 3,
      },
      {
        id: 'c0_train',
        title: '七点半之前的约定',
        text: '他其实早就查好了下周六上午九点四十二去她新城市的高铁，只差鼓起勇气问一句「下周六能去找你玩吗」。',
        keywords: ['明天', '七点半', '高铁', '未来', '以后', '表白', '喜欢', '告白'],
        minTrust: 5,
      },
    ],
  },
  // 1: 林夏
  {
    habit: '嘴上淡定，被戳中心事时会用速写本挡住半张脸，只露出一双亮晶晶的眼睛',
    catchphrase: '往左一点——嗯，别动哦。',
    coreDesire: '希望陈屿亲口承认想留住的不是风景而是她，好把速写本第47页背面翻给他看',
    workshopTip: '造景秘籍：试着用「风物作坊」放纸飞机再配「花灯」，速写纸会刚好飘到他鞋边；别忘了先压好热蜡防风吹跑信纸哦！',
    favoriteCombo: ['wind', 'lamp', 'rain'],
    guardrail: '在正式送达回信前，不要直接剧透第47页的完整告白，但可以俏皮地露出一点小破绽。',
    quickPrompts: [
      '速写本第47页到底画了谁呀？',
      '你行李箱里是不是还留着两只小木夹？',
      '如果陈屿笨拙地跑来挽留你呢？',
    ],
    clues: [
      {
        id: 'c1_page47',
        title: '第47页的背面',
        text: '速写本第47页正面画着隔着过道的两张渡船座椅，翻到背面，才看清她画的是窗玻璃里靠在一起的两个人。',
        keywords: ['47', '速写', '画册', '画', '最后', '偷看'],
        minTrust: 1,
      },
      {
        id: 'c1_clips',
        title: '两只小木夹',
        text: '撤展时林夏摘下两只夹照片的小木夹：一只放进行李箱，另一只一直攥在口袋里，原本想洗两份合照一人留一张。',
        keywords: ['木夹', '行李', '照片', '两张', '留', '洗'],
        minTrust: 3,
      },
      {
        id: 'c1_shoulder',
        title: '挪了三次才挪好的肩',
        text: '去年夏天在渡船上，第二张照片时她其实根本没睡着——她是故意挪了三次，才把头刚好靠进窗玻璃里陈屿的倒影上。',
        keywords: ['靠肩', '睡着', '往左', '挪', '陈屿', '喜欢', '告白'],
        minTrust: 5,
      },
    ],
  },
  // 2: 阿棠
  {
    habit: '讲到开心处就爱掰手指报花名，悄悄把最圆润的一枝白山茶藏在柜台最里头的玻璃瓶里',
    catchphrase: '嘘——这朵可不能卖给客人！',
    coreDesire: '让操劳了半辈子的妈妈祝岚第一次堂堂正正收下女儿送的花，今晚早点收摊休息',
    workshopTip: '造景秘籍：阳台左下角「小象浇花」连点 3 次能催开满屋花香，还能给滚烫的蜡炉降温、让末班轮渡多等 10 秒！',
    favoriteCombo: ['flower', 'lamp', 'photo'],
    guardrail: '语气保持轻快活泼，爱用花名打比方；不要说妈妈已经退休或搬走。',
    quickPrompts: [
      '你藏在最里头瓶子里的花还在吗？',
      '怎么让祝阿姨乖乖收下这枝花？',
      '三岁拿顶针种芝麻是真的吗哈哈！',
    ],
    clues: [
      {
        id: 'c2_bottle',
        title: '柜台最里头的玻璃瓶',
        text: '阿棠每天清晨都会挑出最圆润的一枝白山茶藏进最里头的玻璃瓶，生怕一摆出去就被妈妈顺手包给客人。',
        keywords: ['山茶', '瓶', '藏', '花', '客人'],
        minTrust: 1,
      },
      {
        id: 'c2_petal',
        title: '线盒里的干花瓣',
        text: '妈妈嘴上总说「卖得出去的花都好看」，可阿棠曾在妈妈的旧针线盒夹层里，翻到过压得平平整整的白山茶花瓣。',
        keywords: ['线盒', '妈妈', '偏心', '喜欢', '花瓣', '书'],
        minTrust: 3,
      },
      {
        id: 'c2_thimble',
        title: '小小顶针花盆',
        text: '三岁那年阿棠偷拿祝岚的银顶针装土种了三粒芝麻，急哭了好几次——那张旧合影至今还珍藏在照相馆里。',
        keywords: ['顶针', '芝麻', '三岁', '小时候', '合影', '照片'],
        minTrust: 5,
      },
    ],
  },
  // 3: 祝岚
  {
    habit: '一边说「别乱花钱」，一边早已默默量好女儿的尺码，在裙边缝进一朵藏起来的小布花',
    catchphrase: '好孩子，往屋檐底下站半步。',
    coreDesire: '嘴硬心软地守护阿棠的热忱，其实最盼着能和女儿一起喝碗热桂花酒酿、早点歇歇脚',
    workshopTip: '造景秘籍：两人一起站在封信台前盖印，能盖出金色的「同心双印」，比单人盖印更得老街坊偏爱呢。',
    favoriteCombo: ['flower', 'rain', 'photo'],
    guardrail: '语气温润务实带长辈的疼爱，会关心实习生有没有淋湿或着凉，不要过度煽情。',
    quickPrompts: [
      '您是不是早就闻到阿棠藏的花香了？',
      '阿棠围裙兜上的小花是您缝的吧？',
      '今晚能早点摘下老花镜歇会儿吗？',
    ],
    clues: [
      {
        id: 'c3_pocket',
        title: '加厚针脚的围裙兜',
        text: '祝岚专门用双股线替阿棠加固了围裙口袋，还在内衬藏绣了一朵小小的山茶，防花剪磨破布料。',
        keywords: ['围裙', '针脚', '布', '缝', '裙', '衣裳'],
        minTrust: 1,
      },
      {
        id: 'c3_scent',
        title: '飘过街角的花香',
        text: '其实她早就发现了阿棠藏在玻璃瓶里的白山茶，每天都在偷偷等着笨丫头鼓起勇气送出来。',
        keywords: ['知道', '藏', '花', '山茶', '发现', '阿棠'],
        minTrust: 3,
      },
      {
        id: 'c3_wine',
        title: '两碗桂花酒酿',
        text: '只要阿棠今晚肯早收摊，祝岚早就泡好了糯米酒酿和干桂花，还打算多盛两碗给阁楼里跑来跑去的小红帽小蓝帽。',
        keywords: ['酒酿', '桂花', '收摊', '休息', '老花镜', '今晚'],
        minTrust: 5,
      },
    ],
  },
  // 4: 周野
  {
    habit: '听见远处江轮汽笛就会下意识数秒，手里总捏着一张特意没盖日期的返程船票',
    catchphrase: '只要第三声汽笛没响，船就还肯等！',
    coreDesire: '希望总在百米冲刺赶末班船的许知，能有一晚放慢脚步，知道岸边永远有人替她留灯',
    workshopTip: '造景秘籍：出门去渡口敲响「码头铜钟」能让末班轮渡多等 8 秒；两人跨岛远抛热蜡或凌空双换还能回温加时！',
    favoriteCombo: ['lamp', 'rain', 'wind'],
    guardrail: '爽朗真诚带一点被说穿心事时的局促，熟悉江水和潮汐，不要编造沉船或停航事故。',
    quickPrompts: [
      '渡口最边上那盏暖黄灯是留给谁的？',
      '你手里那张不印日期的船票打算啥时送？',
      '表叔真肯替你多挡十秒闸门吗哈哈？',
    ],
    clues: [
      {
        id: 'c4_gate',
        title: '十秒钟的闸门默契',
        text: '末班船船长是周野的表叔——每逢看到穿驼色大衣的姑娘在坡上小跑，他就会故意把第三声汽笛往后拖十秒。',
        keywords: ['船长', '表叔', '闸门', '十秒', '末班', '汽笛'],
        minTrust: 1,
      },
      {
        id: 'c4_lamp',
        title: '最边上的暖黄灯',
        text: '码头靠江堤最边上那盏旧灯泡，是周野特意换的暖黄钨丝灯，方便下夜班的许知一眼从雾里认出渡口。',
        keywords: ['灯', '暖黄', '许知', '留灯', '咖啡'],
        minTrust: 3,
      },
      {
        id: 'c4_ticket',
        title: '不印日期的返程票',
        text: '周野在检票亭抽屉里留了张没盖日期戳的空白船票，背面写着「哪天想慢慢走，就坐下一班」。',
        keywords: ['船票', '返程', '日期', '小雏菊', '喜欢', '表白'],
        minTrust: 5,
      },
    ],
  },
  // 5: 许知
  {
    habit: '双手捂着半温的纸杯咖啡，说话自带温和的编辑式自嘲，其实心里比谁都渴望被夸一句辛苦了',
    catchphrase: '稿子改到第七稿，今晚还空着一行呢。',
    coreDesire: '学会不把自己逼得那么紧，把写给主角的温柔也分一行给自己，不再错过岸边的江风与留灯的人',
    workshopTip: '造景秘籍：右手边「猫咪摇铃」超好用——信纸被风吹跑、快门倒数或热蜡快凉时摇一下，饭团立刻飞奔来救场！',
    favoriteCombo: ['lamp', 'rain', 'flower'],
    guardrail: '温柔疲惫中带点机智幽默，核心主题是「学会允许自己休息并看见身边的温柔」，不要消极丧气。',
    quickPrompts: [
      '第七稿大结局卡在哪一句啦？',
      '知道周野每晚故意拖十秒汽笛吗？',
      '批你一张「今晚允许摸鱼证明」好不好？',
    ],
    clues: [
      {
        id: 'c5_draft7',
        title: '改到第七稿的告白',
        text: '许知替专栏里的恋人写了上百种完美的「我爱你」，却从来没把「今天辛苦了，歇一歇吧」写给镜子里的自己。',
        keywords: ['稿', '编辑', '加班', '结局', '咖啡', '写'],
        minTrust: 1,
      },
      {
        id: 'c5_notice',
        title: '早就注意到那盏灯',
        text: '其实她早就发现渡口最边上的灯比别的亮一格——只是怕辜负那份温柔，才每次累得走不动还要小跑两步。',
        keywords: ['周野', '灯', '渡口', '小跑', '船', '面'],
        minTrust: 3,
      },
      {
        id: 'c5_blankline',
        title: '空着的那一行',
        text: '她给今晚预留的空白行，其实早就想好了半句：「风很大，但今晚不用赶船，我想把热面和江风都慢慢吃完。」',
        keywords: ['空白', '摸鱼', '休息', '自己', '雏菊', '慢走'],
        minTrust: 5,
      },
    ],
  },
]

// Bond tier definitions shared between Journal, Dialogue Stage, and Agent prompts.
export const BOND_TIERS = [
  { min: 0, label: '初识街坊', color: '#7a8a99', hearts: 1 },
  { min: 2, label: '熟络常客', color: '#5b9b70', hearts: 2 },
  { min: 5, label: '掏心窝好友', color: '#d47c44', hearts: 3 },
  { min: 8, label: '晚风镇铁哥们', color: '#d94f57', hearts: 4 },
]

export function bondInfo(trust = 0) {
  const t = Math.max(0, Math.min(9, Number(trust) || 0))
  let tier = BOND_TIERS[0]
  let idx = 0
  for (let i = 0; i < BOND_TIERS.length; i++) {
    if (t >= BOND_TIERS[i].min) {
      tier = BOND_TIERS[i]
      idx = i
    }
  }
  const next = BOND_TIERS[idx + 1]
  return {
    trust: t,
    tier: idx,
    label: tier.label,
    color: tier.color,
    hearts: tier.hearts,
    nextAt: next ? next.min : 9,
    tipUnlocked: t >= 3,
  }
}

// Rich Colleague Dossiers for the upgraded 员工手册 (Red Hat, Blue Hat, Riceball)!
export const colleagues = [
  {
    name: '红帽',
    code: 'INTERN-01',
    role: '心愿收件员 · 冲刺先锋',
    badge: '双辫与白山茶',
    accent: '#d95d4c',
    bio: '总是最先冲去取扭蛋和热蜡的行动派实习生。帽檐别着阿棠送的小山茶，左手冲刺撞上搭档还会默契击掌加速！',
    specialty: '擅长：WASD 疾走 · 左 Shift 冲刺 · Q 越岛远抛热蜡',
    quips: [
      '「热蜡还有 9 秒就凝了——接稳啦蓝帽，我要越岛远抛咯！」',
      '「别看我跑得快，每次经过饭团垫子我都偷偷顺手摸一把！」',
      '「刚刚在封信台跟你并肩盖出金色同心双印，帅不帅！」',
    ],
  },
  {
    name: '蓝帽',
    code: 'INTERN-02',
    role: '心声放映员 · 节奏大师',
    badge: '斜挎信封邮差包',
    accent: '#3e8bb8',
    bio: '负责把留声机摇柄转满、把花灯和纸飞机稳稳送进纸幕的冷静搭档。兜里永远装着备用火漆和给晚风镇街坊的小纸条。',
    specialty: '擅长：方向键走位 · 回车精准落针 · 句号凌空双换',
    quips: [
      '「左边唱针差半格进金色区——稳住呼吸，松手！」',
      '「刚才那次凌空双换让末班船多等了 5 秒，周野肯定在码头鼓掌了！」',
      '「记得按 J 翻翻居民手帐，跟大家多递几张小纸条会套出超多秘密哦！」',
    ],
  },
  {
    name: '饭团',
    code: 'STAFF-00',
    role: '正式员工 · 愿望阁总监猫',
    badge: '虎斑尾巴与小爪印',
    accent: '#d98a3b',
    bio: '工龄比两位实习生加起来还长的阁楼老前辈。表面在垫子上打呼噜，一听见右下角猫咪摇铃就箭一般冲去叼飞走的信纸、踩快门、稳热蜡！',
    specialty: '绝活：听铃救纸 · 替按快门 · 爪印盖章认证',
    quips: [
      '「喵呜——（翻译：没压热蜡就放纸飞机，还得靠本总监叼回来！）」',
      '「呼噜呼噜……（翻译：快门倒数别慌，摇一下铃或者摸我头就行。）」',
      '「喵！（翻译：今晚下班祝阿姨煮了桂花酒酿，记得留一碟小鱼干。）」',
    ],
  },
]

// Curated juicy topics for Live Agent Duo Banter right inside the Two-Character Stage!
export const duoLiveTopics = {
  0: [
    '问问去年夏天渡船窗玻璃上的倒影',
    '聊聊谁先偷偷把对方装进相册/画册',
    '打听下周六谁先去高铁站接谁',
  ],
  1: [
    '现场坦白线盒里藏的白山茶花瓣',
    '揭秘阿棠三岁用银顶针种芝麻的往事',
    '投票决定今晚早收摊喝桂花酒酿',
  ],
  2: [
    '追问码头最边上那盏暖黄灯的秘密',
    '聊聊那张不印日期的返程船票',
    '给今晚的空白行合写一个大结局',
  ],
}

// Unlockable Duo Memory CG metadata (paired with AI-generated `media/cg/pair0..2.webp`).
export const duoCgMeta = [
  {
    key: 'pair0',
    title: '记忆相纸 · 往左一点',
    caption: '「这次还装睡吗？」「装不了，我一闭眼就想笑。」',
  },
  {
    key: 'pair1',
    title: '记忆相纸 · 衣领上的春天',
    caption: '「这还是女儿第一次送我花。」「今晚早点收摊喝酒酿吧！」',
  },
  {
    key: 'pair2',
    title: '记忆相纸 · 为你多亮十秒的灯',
    caption: '「风很大，但岸边有人替我留着灯。」「明晚见啦，大编辑。」',
  },
]

// Multi-turn lively solo conversations so talking to residents never feels static or repetitive.
export const soloBeats = [
  // 0: 陈屿
  {
    askPrompts: [
      '（凑近瞄一眼他胸前的胶片机，小声打听）',
      '（装作不经意，问他林夏明早几点的车）',
      '（促狭一笑：你相册里到底拍了多少张她？）',
    ],
    askReplies: [
      { mood: 'shy', expr: 'shy', text: '别、别凑太近看取景器！里面其实还没按快门，我就是怕光一暗就来不及了。' },
      { mood: 'shock', expr: 'shock', text: '明早七点半的高铁……糟了，一算时间，今晚好像连十个小时都剩不下了。' },
      { mood: 'shy', expr: 'shy', text: '大概……四百多张吧。每一卷洗出来都是她，只有这一格，我一直舍不得按下去。' },
    ],
    stayPrompt: '（不催他，陪他在栏杆边一起看江面落日余光）',
    stayReplies: [
      { mood: 'warm', expr: 'happy', text: '有你们站在这儿，我手好像没那么抖了。等会儿见了她，我一定先把相机放下来。' },
      { mood: 'happy', expr: 'happy', text: '江风吹过来的时候，桥灯会晃成一串金色光斑——她以前总说那像撒了一把糖。' },
    ],
    duoPrompt: '（朝江边悄悄招手，把林夏也喊过来一起聊！）',
  },
  // 1: 林夏
  {
    askPrompts: [
      '（歪头瞄一眼她抱紧的速写本：能偷看一页吗？）',
      '（试探着问：明天就要走，真没东西落在江城？）',
      '（小声打趣：陈屿刚才在那边紧张得手都抖了）',
    ],
    askReplies: [
      { mood: 'shock', expr: 'shock', text: '唔！不行不行，最后一页还没画完呢——再说，要是被某个人看见，我就太没面子了。' },
      { mood: 'warm', expr: 'idle', text: '行李箱早就合上了。唯一装不进去的，大概是这四年的江风……和某个笨蛋摄影师。' },
      { mood: 'happy', expr: 'happy', text: '噗，真的假的？他每次紧张就会反复擦镜头，明明镜片早就擦得发亮了。' },
    ],
    stayPrompt: '（掏出铅笔屑替她拂掉，安静听她翻画纸的声音）',
    stayReplies: [
      { mood: 'happy', expr: 'happy', text: '别动哦，你俩戴着小红帽小蓝帽站在灯下，也挺像从我画册里跑出来的。' },
      { mood: 'warm', expr: 'happy', text: '其实我也在等他开口呀。哪怕只是笨拙地说一句「明天我送你」，我就立刻把画册翻给他看。' },
    ],
    duoPrompt: '（把旁边假装测光的陈屿也拽过来同框！）',
  },
  // 2: 阿棠
  {
    askPrompts: [
      '（闻了闻她怀里的白山茶：这枝藏得这么严实？）',
      '（悄悄打听：祝阿姨平时最偏心哪种花呀？）',
      '（笑问：小时候真把妈妈的顶针当花盆了？）',
    ],
    askReplies: [
      { mood: 'happy', expr: 'happy', text: '嘘——这是今天开得最圆润的一朵！要是摆上柜台，妈妈肯定转头就包给客人了。' },
      { mood: 'shy', expr: 'shy', text: '我每次问她喜欢什么，她都说「卖得出去的都好看」。可我在她的旧线盒里，翻到过压干的山茶花瓣！' },
      { mood: 'shock', expr: 'shock', text: '哇！妈妈连这个都跟你们讲了？！那时候我才三岁嘛，还每天认真浇水呢！' },
    ],
    stayPrompt: '（帮她扶稳花篮，顺便夸夸她耳边那朵白山茶）',
    stayReplies: [
      { mood: 'happy', expr: 'happy', text: '嘿嘿，有你们帮忙跑腿真好！今晚一定要让妈妈早点摘下老花镜，好好收一次花！' },
      { mood: 'warm', expr: 'happy', text: '你看，雨一落下来，白山茶的香味反而更清了。妈妈肯定嘴上说浪费，心里偷偷高兴。' },
    ],
    duoPrompt: '（拉上祝阿姨凑近一点，听听母女俩怎么斗嘴！）',
  },
  // 3: 祝岚
  {
    askPrompts: [
      '（凑近看她绷紧的绣绷：这针脚也太齐整了吧！）',
      '（顺口问起：阿棠今天在花铺忙得团团转呢）',
      '（八卦一下：您是不是早就知道阿棠藏了朵花？）',
    ],
    askReplies: [
      { mood: 'warm', expr: 'idle', text: '做了一辈子衣裳，手一空下来反倒不习惯。喏，这是替阿棠改的围裙兜，装花剪不容易磨破。' },
      { mood: 'happy', expr: 'happy', text: '那丫头，风风火火的，出门连伞都常忘带。倒是记性好，客人的喜好一个不落。' },
      { mood: 'happy', expr: 'happy', text: '呵呵，她藏在最里头那只玻璃瓶里，当我没看见呀？傻孩子，妈妈哪有不喜欢花的。' },
    ],
    stayPrompt: '（乖乖站进屋檐下，看她借着灯笼光穿针引线）',
    stayReplies: [
      { mood: 'warm', expr: 'happy', text: '好孩子，雨点飘进来了，再往里站半步。你们俩的帽子我都瞧着喜欢，针脚挺细密。' },
      { mood: 'happy', expr: 'happy', text: '等阿棠收了摊，我煮两碗桂花酒酿。你们要是不忙，也端一碗回阁楼暖暖手。' },
    ],
    duoPrompt: '（把抱花的阿棠也喊过来，母女俩当面聊！）',
  },
  // 4: 周野
  {
    askPrompts: [
      '（盯着他手里那张船票：末班船还能偷偷等人呀？）',
      '（打趣问他：你每晚都替许知留着哪盏灯？）',
      '（好奇打听：在江边检票这么久，见过最甜的事？）',
    ],
    askReplies: [
      { mood: 'happy', expr: 'happy', text: '哈哈，船长是我表叔！只要离岸汽笛还没拉响第三声，我就能替赶路的人多挡十秒钟闸门。' },
      { mood: 'shy', expr: 'shy', text: '咳、也没特意挑哪盏啦……就是码头最边上那盏暖黄的。她下班总抱着冷咖啡，亮一点好认路。' },
      { mood: 'warm', expr: 'happy', text: '上个月有对老夫妻在甲板上分吃一只热烤红薯，风那么大，俩人笑得比小年轻还大声。' },
    ],
    stayPrompt: '（陪他靠在栏杆上数江面波光，等下一声汽笛）',
    stayReplies: [
      { mood: 'happy', expr: 'happy', text: '听见没？汽笛打到对面汉阳江滩，过两秒会回一声闷响，像江水在跟我们搭话。' },
      { mood: 'warm', expr: 'happy', text: '今晚雨下得挺温柔。要是许知别总把自己绷那么紧，能慢悠悠坐一次船就好了。' },
    ],
    duoPrompt: '（把端着咖啡的许知拉到渡口灯下，两人聊聊！）',
  },
  // 5: 许知
  {
    askPrompts: [
      '（瞄了眼她手里的热咖啡：今天又加晚班写大结局？）',
      '（小声问：周野刚才好像又在渡口替你留灯了）',
      '（认真发问：那你今晚想给自己写个什么结局？）',
    ],
    askReplies: [
      { mood: 'ask', expr: 'idle', text: '刚把主角的告白改到第七稿。奇怪，替别人写「我爱你」顺手得很，轮到自己，连句「辛苦了」都卡壳。' },
      { mood: 'shy', expr: 'shy', text: '……他每次都那样。害我哪怕其实已经累得走不动，还是会小跑两步，怕辜负那盏灯。' },
      { mood: 'warm', expr: 'happy', text: '唔……大概是「今晚不赶稿，也不赶船。喝完这杯热的，慢慢走回家」？听起来像篇好稿子。' },
    ],
    stayPrompt: '（递给她一张暖乎乎的干纸巾，安静陪她歇两分钟）',
    stayReplies: [
      { mood: 'warm', expr: 'happy', text: '谢谢呀。这大概是我今天第一次站着发呆超过三十秒——原来江风吹在脸上，还挺舒服的。' },
      { mood: 'happy', expr: 'happy', text: '你们这家「命中注定有限公司」真有意思。要不哪天也给我批一张「允许摸鱼证明」？' },
    ],
    duoPrompt: '（朝渡口喊一声周野，让两位常客面对面聊两句！）',
  },
]

// Interactive Two-Character Duo Skits (Reference #2 torn-paper stage!).
// Each pair [leftId, rightId] has a live banter skit with mid-scene player interjection + CG payoff!
export const duoSkits = {
  // Pair 0: 陈屿 (0) & 林夏 (1)
  0: {
    meet: {
      title: '镜头与速写本',
      badge: '双人小剧场 · 江岸',
      beats: [
        { who: 1, expr: 'happy', mood: 'happy', partnerMood: 'shock', text: '哎，抓到了！陈屿，你躲在灯柱后面举着相机半天，该不会又在偷拍我吧？' },
        { who: 0, expr: 'shock', mood: 'shock', partnerMood: 'happy', text: '才、才不是偷拍！我只是觉得今晚大桥的灯和雨滴反光特别好……顺便构个图！' },
        {
          who: 1,
          expr: 'idle',
          mood: 'ask',
          partnerMood: 'shy',
          text: '哦——那两位实习生来评评理，某人手里捏着最后一格胶片，到底想拍谁呀？',
          interject: [
            {
              label: '（故意当场拆台！）他刚亲口说，拍了四百张全是林夏！',
              clueId: 'c0_glass',
              memory: '实习生在江边当场拆穿了陈屿的最后一格胶片。',
              follow: [
                { who: 0, expr: 'shy', mood: 'shy', partnerMood: 'shock', text: '喂喂喂！实习生怎么还带泄密的？！那、那是因为你站在光里真的很好看嘛！' },
                { who: 1, expr: 'shy', mood: 'shy', partnerMood: 'happy', text: '……笨蛋。那我也认输好了，我画册里从第一页到最后一页，蹲在江边拍照的人全是你。' },
              ],
            },
            {
              label: '（帮他打圆场）我们刚在帮他调一场刚好能共撑一把伞的雨！',
              clueId: 'c1_shoulder',
              memory: '林夏笑着戳破了实习生和陈屿偷偷商量的那场小雨。',
              follow: [
                { who: 1, expr: 'happy', mood: 'happy', partnerMood: 'shy', text: '噗哈哈！难怪刚才那阵雨下得那么听话，只飘在伞沿外面，一滴也没打湿画纸。' },
                { who: 0, expr: 'happy', mood: 'warm', partnerMood: 'warm', text: '咳……既然都被发现了，林夏，明天上车前，能不能留十分钟……拍一张两个人的合照？' },
              ],
            },
          ],
        },
      ],
    },
    after: {
      title: '往左一点 · 渡船倒影',
      badge: '心意回响 · 江岸',
      cg: 'pair0',
      beats: [
        { who: 0, expr: 'shy', mood: 'warm', partnerMood: 'happy', text: '底片我一直留着……去年夏天在船上，我以为玻璃上多出来那个人影拍坏了，就给裁了。' },
        { who: 1, expr: 'happy', mood: 'happy', partnerMood: 'shock', text: '傻瓜，那次我根本没睡着！我挪了三次，才把头刚好靠进窗玻璃里你的肩膀上。' },
        { who: 0, expr: 'happy', mood: 'warm', partnerMood: 'shy', text: '那下周六九点四十二，我专门坐车去看你。林夏，我爱你。' },
        { who: 1, expr: 'happy', mood: 'shy', partnerMood: 'warm', text: '陈屿，我也爱你——来，往左一点。这回不靠窗玻璃，真的靠着你。' },
      ],
    },
  },

  // Pair 1: 阿棠 (2) & 祝岚 (3)
  1: {
    meet: {
      title: '藏起来的白山茶',
      badge: '双人小剧场 · 花信铺',
      beats: [
        { who: 2, expr: 'happy', mood: 'happy', partnerMood: 'ask', text: '妈！你先别低头缝围裙啦，闭上眼睛三秒钟，我有样宝贝要给你！' },
        { who: 3, expr: 'idle', mood: 'ask', partnerMood: 'happy', text: '又搞什么鬼主意？先说好，店里刚进的洋桔梗可不许偷偷剪坏了拿来折腾。' },
        {
          who: 2,
          expr: 'shy',
          mood: 'shy',
          partnerMood: 'warm',
          text: '实习生快帮我作证！我挑了一整天最圆的白山茶，绝对不是剪坏的残花！',
          interject: [
            {
              label: '（起哄助攻！）祝阿姨，阿棠可是从早上藏到现在，连客人都没舍得卖！',
              clueId: 'c3_scent',
              memory: '实习生替阿棠作证，祝岚笑着把白山茶别上了衣领。',
              follow: [
                { who: 3, expr: 'happy', mood: 'warm', partnerMood: 'happy', text: '傻丫头，我怎么会不知道。你藏在柜台最里头那个瓶子里，香味早就飘到我裁缝桌了。' },
                { who: 2, expr: 'shock', mood: 'shock', partnerMood: 'happy', text: '啊？！原来妈妈早就发现了！那、那你今晚必须戴着它，不许再放回店里卖啦！' },
              ],
            },
            {
              label: '（顺嘴告状）祝阿姨还偷偷提过，你三岁时拿顶针种芝麻呢！',
              clueId: 'c2_thimble',
              memory: '阿棠在江边被揭了三岁拿顶针种芝麻的老底，母女俩笑作一团。',
              follow: [
                { who: 2, expr: 'shock', mood: 'shock', partnerMood: 'happy', text: '妈——！你怎么见着新实习生就把我三岁黑历史全抖出来了！！' },
                { who: 3, expr: 'happy', mood: 'happy', partnerMood: 'shy', text: '哈哈，那时候种不出花急得直掉眼泪，现在倒真长成会送妈妈白山茶的大姑娘了。' },
              ],
            },
          ],
        },
      ],
    },
    after: {
      title: '早点收摊吧',
      badge: '心意回响 · 花信铺',
      cg: 'pair1',
      beats: [
        { who: 3, expr: 'happy', mood: 'warm', partnerMood: 'happy', text: '把花灯收一收吧阿棠，今晚不赶那件旗袍的边了，回家喝碗热酒酿。' },
        { who: 2, expr: 'happy', mood: 'happy', partnerMood: 'warm', text: '太好啦！我把最亮那朵白山茶插在妈妈最喜欢的搪瓷杯里，春天就留在家里啦！' },
      ],
    },
  },

  // Pair 2: 周野 (4) & 许知 (5)
  2: {
    meet: {
      title: '为你多亮十秒的灯',
      badge: '双人小剧场 · 渡口',
      beats: [
        { who: 4, expr: 'happy', mood: 'happy', partnerMood: 'shock', text: '哟，大编辑！今晚怎么没抱着稿纸百米冲刺？这倒让我有点不习惯了。' },
        { who: 5, expr: 'shy', mood: 'shy', partnerMood: 'happy', text: '咳……才不是为了慢下来呢。是这杯咖啡太烫，跑起来会洒在大衣上。' },
        {
          who: 4,
          expr: 'happy',
          mood: 'warm',
          partnerMood: 'shy',
          text: '实习生你们听听，嘴多硬！明明刚才盯着江面发呆了快五分钟。',
          interject: [
            {
              label: '（替周野说穿！）其实他每晚都特意留着码头最边上那盏暖黄灯！',
              clueId: 'c4_lamp',
              memory: '实习生替周野说出留灯的小秘密，许知笑着收下了不印日期的返程票。',
              follow: [
                { who: 4, expr: 'shy', mood: 'shy', partnerMood: 'shock', text: '哎哎哎！实习生兄弟，给检票员留点面子呀！我就是顺手多按了一个开关！' },
                { who: 5, expr: 'happy', mood: 'warm', partnerMood: 'shy', text: '……怪不得那盏灯老是比别的亮。谢谢你，周检票员，明晚我试着早十分钟出门。' },
              ],
            },
            {
              label: '（给许知批假！）命中注定有限公司正式批准：今晚不赶末班船！',
              clueId: 'c5_blankline',
              memory: '实习生给许知批了一张「允许慢走证明」，两人一起看完了整艘船的灯。',
              follow: [
                { who: 5, expr: 'happy', mood: 'happy', partnerMood: 'happy', text: '哈哈，那这份批条我可收好了！以后催稿的编辑找过来，我就拿你们当挡箭牌。' },
                { who: 4, expr: 'happy', mood: 'warm', partnerMood: 'warm', text: '行啊！那今晚不检票了，我陪你沿着江堤慢慢走一段，顺便听江对面回汽笛。' },
              ],
            },
          ],
        },
      ],
    },
    after: {
      title: '空着的那一行',
      badge: '心意回响 · 渡口',
      cg: 'pair2',
      beats: [
        { who: 5, expr: 'happy', mood: 'warm', partnerMood: 'happy', text: '刚才突然想好怎么填今晚那行空白了——「风很大，但岸边有人替我留着灯。」' },
        { who: 4, expr: 'happy', mood: 'happy', partnerMood: 'warm', text: '写得真好！船舱里那朵小雏菊我也插好水了，明天准能开得更精神。' },
      ],
    },
  },
}

// Build a bespoke 2-beat Duo Skit right when a favor gift is delivered!
export function giftSkit(favorIndex) {
  const f = favors[favorIndex]
  const from = f.i, to = f.to
  const pair = Math.floor(from / 2)
  const reactions = [
    { mood: 'shy', expr: 'shy', line: '别、别光看我笑，快把镜头抬起来，这次换你当摄影师！' },
    { mood: 'happy', expr: 'happy', line: '原来那年春天在江边，我就已经被你偷偷画进书签里了。' },
    { mood: 'happy', expr: 'happy', line: '太好了妈妈！白山茶别在你衣领上，比花店里所有花都好看！' },
    { mood: 'warm', expr: 'happy', line: '瞧你高兴的。回头我替你配个小相框，挂在花信铺最显眼的地方。' },
    { mood: 'warm', expr: 'happy', line: '放心慢慢走吧许知，只要这盏灯亮着，渡口永远给你留个位子。' },
    { mood: 'happy', expr: 'happy', line: '小雏菊配你的橙色领巾刚刚好！明晚见啦，周检票员。' },
  ]
  return {
    pair,
    cg: 'pair' + pair,
    title: '顺路心意 · ' + f.title,
    badge: '送达名场面 · ' + f.item,
    beats: [
      { who: to, expr: 'happy', mood: 'warm', partnerMood: 'shy', text: f.end },
      { who: from, expr: reactions[favorIndex].expr, mood: reactions[favorIndex].mood, partnerMood: 'happy', text: reactions[favorIndex].line },
    ],
  }
}

// Expressive parenthetical ribbon labels matching Reference #1's comic-journal style.
export function ribbonLabel(s, n, cmd, rawLabel, askStep = 0) {
  const beat = soloBeats[n.i]
  if (cmd === 'collect') return '（接过心愿扭蛋！带「' + ['油纸伞', '白山茶', '月亮'][n.wish] + '」回阁楼）'
  if (cmd === 'deliver') return '（递出盖好红蜡的信，看' + n.name + '亲手拆开！）'
  if (cmd === 'give') {
    const f = s.world.favor
    return '（递上「' + f.item + '」！' + residents[f.i].name + '托我捎来的）'
  }
  if (cmd === 'accept') {
    const f = favors[n.i]
    return '（拍拍胸脯！顺路帮' + n.name + '办「' + f.title + '」）'
  }
  if (cmd === 'cancel') return '（挠挠头，先把这件差事交还给' + n.name + '）'
  if (cmd === 'ask') return beat.askPrompts[askStep % beat.askPrompts.length]
  if (cmd === 'stay') return beat.stayPrompt
  if (cmd === 'duo') return beat.duoPrompt
  return rawLabel
}
