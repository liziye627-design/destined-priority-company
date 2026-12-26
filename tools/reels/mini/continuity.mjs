// A production note, never a submission. Dialogue always comes from the script.
import { readFileSync } from 'node:fs'
import { bible } from '../prompt.mjs'
import { plans } from '../shot-list.mjs'
import { registry } from '../../../src/reels/story.js'
const { samples, reference } = JSON.parse(readFileSync(new URL('../../../'+bible.continuity.native, import.meta.url)))
const [chen,lin] = bible.characters
const order = ['A03', 'A06h', 'A07', 'A12']
const notes = {
  A03: '她先低头纠正误会。到「我自己」才肯抬眼。「他还想不想拍」问完，看柜台后的人，等半拍再补最后四个字。最后一句从门缝传来，忍笑，怕猫听见。三句都由林夏说，屋里的人不出声。',
  A06h: '陈屿说出「等一下」才发现自己有点急，后半句靠近她，放轻。右手小指弯曲，另外四指在带子外侧。肩带先绷紧，再随他退步松弛。不响快门。',
  A07: '镜头一直在暗房里。第一句是门外的陈屿，林夏用玩笑挡回去。她等不到回答，才又小声问一句。最后陈屿的「嗯」要听得见。两个声音都隔一扇单薄木门，不能互换。不拍成片正面。',
  A12: '林夏的提醒来得很快。陈屿不舍得把相片塞回去，公交尾灯已经走远。船笛只在停顿里冒头，别压到「那我陪你等」。船、岸分开取景，听电话时闭口。最后留一秒让电话接着通。',
}
export function continuation(id) {
  const p=plans.find((item)=>item.id===id)
  if (!p || !notes[id]) throw Error('没有对应的续拍单 '+id)
  const actors=[lin,chen].filter(c=>p.lines.some(([, ,who])=>who===c.name))
  const images=id==='A03'?[lin.portrait,lin.reference_frame,'media/reels/anime/attic.png']:[lin.reference_frame,chen.reference_frame]
  const seconds=id==='A03'?15:p.seconds
  const slots=[[0.56,3.7],[4.04,8.45],[8.96,13.76]]
  const lines=p.lines.map((line,i)=>id==='A03'?[...slots[i],...line.slice(2)]:line)
  const shots=id==='A03'?[
    [0,3.92,'柜台上，写到一半的笔尖又落回取相单。镜头从纸边抬起，林夏在解释，手还按着纸。窗外江面在摇。'],
    [3.92,8.75,'她把纸推过柜台，只推到半路。抬眼，听见对方轻轻把纸接过去，手才松开。'],
    [8.75,13.8,'门已合上，又开一线。她从门背后探进来，话说到一半才找到硬币，朝桌角一点。最后三个字落在橘猫的爪子上。'],
    [13.8,15,'只听两声错开的轻响。橘猫把爪子挪开，两枚硬币先后滚进取相袋。'],
  ]:p.shots
  const prompt=[
    bible.series_visual_dna,bible.continuity.visual,id==='A03'?'愿望阁木桌。窗外是蓝紫色的江面，近处的台灯洒下暖光。':bible.locations[p.place],p.axis,
    id==='A03'?'三张参考都是同一位林夏，脸和衣领以图片2为准。图片3取执笔姿势、阁楼木窗和光色。只出现一位女生。':
      '图片1是林夏，图片2是陈屿。人物外形和年龄按各自参考，镜头从指定场景的动作直接开始。',
    '第一帧已有动作，完整宽银幕构图。不要排排站、分屏、定妆拼板或片头。纸面字迹留给后期。',
    ...actors.map((actor,i)=>actor.name+'沿用音频'+(i+1)+'的音色、音高和说话习惯。'+actor.voice+'。'),
    '只借参考音频的说话人特征，不重放参考里的词句和环境。只说下列有时间的台词，按普通话自然交谈。'+notes[id],
    ...shots.flatMap(([a,b,action])=>[a+'–'+b+' 秒　'+action,...lines.filter(([l])=>l>=a&&l<b)
      .map(([l,r,who,t])=>l+'–'+r+' 秒　'+who+'说「'+t+'」')]),
    bible.sound
  ].join('\n')
  return {id,seconds,images,actors,lines,shots,prompt,cut:p.cut}
}
export function continuationSheet() {
  const out=['# 晚风镇 · 原声续拍单','',
    '先听《'+reference+'》。江边六句已选定，保留原来的停顿和气口。A03、A05 和 B26a 里响起的都来自这段回忆。A13 和 P09a 留给相纸、车门与窗边的声音。','',
    '## 声音认人','',
    '| 角色 | 对听片段 | 表演落点 |','|---|---|---|',
    ...Object.entries(samples).map(([role,item],i)=>'| '+role+' | ['+item.duration+' 秒](原声对听/'+item.file+') | '+
      ['「别动」像在学熟人。「我想跟你拍一张」要近，最后一个字收住。','「你又学我」有笑意。招呼同学时突然把声音送远，掩饰刚才的停顿。','隔着几个人喊，尾音往外走。这一句短于五秒，只供对听。'][i]+' |'),
    '','原始分句、采样区间和校验值见 media/reels/voices/original/index.json。这里保留了原来的少量江风。没有可复用的可灵音色编号。','',
    '## 先定声音，再对口型','',
    '1. 新台词只交给可灵纯音频模型。按《待可灵配音.csv》逐条核对角色、表演和时长。当前账号未列出 text_to_audio，所有新增音频均待录。江边三位说话人以对听片段为准，不能把片段当作已绑定的音色。','2. 先核对 A03 三句，单独试听后再接画面。林夏和陈屿在回忆里沿用原句。下方是表演与画面拍摄备选，未提交。制作画面时保留一条已审音轨，勿叠加新对白。','',
    '## 先听后看','',
    '闭眼连听「我想跟你拍一张」与「我不要他们贴出去」，再听「你又学我」和「等一下」。如果听起来换了人、念成广播腔或说错字，就保留原有剪辑。再看口型、停顿、目光和道具。起镜不能有定妆板，背景声要随场地变，保留人物换气。确认后才替换对应剪辑和逐句音频。','']
  for (const id of order) {
    const {seconds,images,actors,prompt,cut}=continuation(id)
    const scene=registry.get(id)
    out.push('## '+id+'　'+scene.title+'　·　'+seconds+' 秒','',scene.trigger+' '+cut,'',
      ...images.map((f,i)=>'- 图片'+(i+1)+'　'+f),...actors.map((c,i)=>'- 音频'+(i+1)+'　'+c.name+'　'+c.reference_audio),
      '','```text',prompt,'```','')
  }
  return out.join('\n')
}
