"""Assemble the reviewed local screening kit with its selected voice files.

The inputs are explicit. Never include browser state, service URLs, caches,
an unrelated dist build, user saves or the full media directory.
"""
import argparse
import csv
from hashlib import sha256
from io import StringIO
import json
from pathlib import Path
import re
import subprocess
import tempfile
import zipfile

root = Path(__file__).resolve().parents[2]
dist = root / 'dist'
prod = dist / '剧场制片'
media = root / 'media' / 'reels'
source = prod / '可灵源片'
parser = argparse.ArgumentParser()
parser.add_argument('--xlsx', required=True, type=Path)
parser.add_argument('--pdf', type=Path)
parser.add_argument('--out', type=Path, default=dist / '晚风镇·双章剧场与制片包.zip')
args = parser.parse_args()


def load(path):
    return json.loads(path.read_text(encoding='utf8'))


def digest(data):
    return sha256(data).hexdigest()


def check(condition, name):
    if not condition:
        raise ValueError('请核对 ' + str(name))


book = load(prod / '双章剧本.json')
summary = book['summary']
review = load(prod / '可灵任务回执.json')
check(review == load(media / 'delivery_manifest.json'), '任务回执')
guides = load(prod / '试排音轨' / '时码.json')
check([g['id'] for g in guides] == [p['id'] for p in book['cuts']], '试排音轨与分镜顺序')
check(sum(len(g['cues']) for g in guides) == sum(len(p['lines']) for p in book['cuts']), '对白时码')
catalog = json.loads(subprocess.check_output(['node', 'tools/reels/catalog.mjs'], cwd=root))
commands = """
import {promptFor,opening} from './tools/reels/prompt.mjs'
import {plans} from './tools/reels/shot-list.mjs'
console.log(JSON.stringify([promptFor(opening),promptFor(plans[0])]))
"""
prompts = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', commands], cwd=root))
plan = load(prod/'可灵录音清单.json')
check(len(catalog) == plan['scriptSlots'] == summary['voiceSlots'], '剧场与短场台词编号')
check(len(plan['tasks']) == plan['pending'] + plan['recorded'] == plan['scriptSlots'] + plan['envelopeSlots'], '配音进度')
check(plan['tool']=='text_to_audio' and all(not entry['boundVoiceId'] for entry in plan['actors']), '配音清单')
check(zipfile.is_zipfile(args.xlsx) and args.xlsx.suffix == '.xlsx', '触发表')
check(zipfile.is_zipfile(prod / '晚风镇双章互动剧本.docx'), '剧本')
files = {}


def include(path, name=None):
    path = Path(path)
    check(path.is_file() and not path.is_symlink() and path.stat().st_size, path)
    add(name or path.relative_to(dist).as_posix(), path)


def add(name, obj):
    check(name not in files and not Path(name).is_absolute() and '..' not in Path(name).parts, name)
    files[name] = obj


for name in ['index.html', '晚风镇·互动剧场.html']:
    include(dist / name)
for name in ['晚风镇·沿江小剧场.html', '原声续拍单.md', '分镜与配音试排.html', '双章完整剧本.md', '双章剧本.json', '可灵4.5分镜与提示词.md',
             '可灵任务回执.json', '可灵录音清单.json', '声音制作说明.md', '晚风镇双章互动剧本.docx']:
    include(prod / name)
include(args.xlsx, '剧场制片/剧情触发与声画.xlsx')
if args.pdf:
    check(args.pdf.read_bytes().startswith(b'%PDF'), '合订本 PDF')
    include(args.pdf, '剧场制片/晚风镇双章互动剧本.pdf')

for name, n in [('待可灵配音',plan['pending']), ('可灵音效剪辑表',9+len(load(media/'foley/index.json'))),
                ('主游戏自动放映', len(book['gameRules'])), ('开场剪辑表', len(book['edit']['segments'])),
                ('小剧场放映表', len(book['screenings']['program'])),
                ('心愿放映表', len(book['wishScreenings']['program'])),
                ('开场剪辑表·15秒', len(book['shortEdit']['segments'])),
                ('场次触发表', summary['scenes']), ('分支逐项表', summary['choices']), ('逐句声画表', summary['beats'])]:
    path = prod / (name + '.csv')
    with path.open(encoding='utf-8-sig', newline='') as f:
        check(sum(1 for _ in csv.reader(f)) == n + 1, name)
    include(path)

for name in ['差一点·20秒·480p.mp4', '差一点·15秒·480p.mp4',
             '差一点·画面预览.jpg', '差一点.srt', '差一点.ass', '差一点·15秒.srt', '差一点·15秒.ass']:
    include(prod / '成片' / name)

# Source slates and rejected camera angles are local working materials.
# Only reviewed edits belong in the screening kit.
for task, prompt in zip(review['tasks'], prompts):
    stem = 'A01-take' + str(task['attempt'])
    raw = source / (stem + '.mp4')
    clean = source / '官方无角标导出' / (stem + '.mp4')
    instruction = source / (stem + '.txt')
    check(digest(raw.read_bytes()) == task['sha256'], raw)
    check(digest(clean.read_bytes()) == task['cleanSha256'], clean)
    check(instruction.read_text(encoding='utf8').strip() == prompt, instruction)
    include(instruction)
    include(media / task['prompt'], '剧场制片/可灵源片/' + task['prompt'])

check(guides[0]['source'] == digest((media/'A01-480.mp4').read_bytes()), '试排版须使用可灵原声')
check(book['edit'] == load(media/'edit.json') and book['shortEdit'] == load(media/'edit-15.json'), '剪辑表')
voice_hashes={(item['speaker'],item['text']):(item['voice'] or {}).get('sha256') for item in plan['tasks']}
check(all(g['provider']=='kling' and len(g['tracks'])==len(g['cues']) and
          g['cueHashes']==[voice_hashes[(who,text)] for a,b,who,text in g['cues']] and
          all(t in (None,'kling-native','kling-audio') for t in g['tracks']) for g in guides), '可灵试排音轨')
check(set(load(media/'selected.json'))=={'A01','A01short'},'仅15秒与20秒原声')
include(prod / '试排音轨' / '时码.json')
for guide in guides:
    path = prod / '试排音轨' / guide['file']
    check(digest(path.read_bytes()) == guide['sha256'], path)
    include(path)
    if guide['cues']:
        include(path.with_suffix('.srt'))

# Keep paths in the reference bible usable, with no material from the linked reference video.
for name in ['series_bible.json', 'edit.json', 'edit-15.json', 'actors.json', 'selected.json',
             'screenings.json', 'encore.json', 'voices/original/index.json',
             'A01-480.mp4', 'A01-15-480.mp4', 'kling/films.json', 'kling/effects.json']:
    include(media / name, 'media/reels/' + name)

def include_reel(name):
    include(media / name, 'media/reels/' + name)


native = load(media / 'voices/original/index.json')
originals = {}
for clip in [*native['lines'], *native['samples'].values()]:
    filename = 'voices/original/' + clip['file']
    raw = (media / filename).read_bytes()
    check(digest(raw) == clip['sha256'], filename)
    originals[clip['sha256']] = raw
    include_reel(filename)
for sample in native['samples'].values():
    clip = prod / '原声对听' / sample['file']
    check(digest(clip.read_bytes()) == sample['sha256'], clip)
    include(clip)
show = load(media / 'screenings.json')
mini = load(media / 'encore.json')
check(show == book['screenings'] and mini == book['mini'], '新片放映表')
films = prod / '成片'
check(digest((films / show['film']).read_bytes()) == show['sha256'], '连映 MP4')
include(films / show['film'])
include(films / '晚风镇·六场预览.jpg')
include(films / '晚风镇·九场画面对照.jpg')
check([p['id'] for p in show['program']] == ['A01', *review['localEdits']['additionalScenes']], '场次顺序')
at = 0
for p in show['program']:
    key = p['id']
    include_reel('frames/' + key + '-cover.webp')
    check(at == p['at'] and p['frames'] == show['rate'] * p['duration'], '起止时间 ' + key)
    at += p['duration']
    master = films / p['file']
    check(digest(master.read_bytes()) == p['masterSha256'], master)
    if key == 'A01':
        check(p['file'] == native['reference'] and p['audioSha256'] == native['audioSha256'], '开场原声')
        check(p['embeddedSha256'] == native['sha256'] == digest((media / native['film']).read_bytes()), '原声版')
        continue
    scene = mini[key]
    check(scene['master'] == master.name and scene['duration'] == p['duration'], master)
    check(digest((media / scene['file']).read_bytes()) == p['embeddedSha256'] == scene['sha256'], key)
    include_reel(scene['file'])
    include_reel(scene['posterFile'])
    check(scene['audioSource']=='kling-edit' and p['audioSha256']==scene['audioSha256'], '可灵剪辑 '+key)
    include(master)
    include(films / (scene['name'] + '·画面预览.jpg'))
    if scene['cues']:
        include(films / (scene['name'] + '.srt'))
check(at == show['duration'] and at * show['rate'] == show['frames'], '连映时长')
include(films / '唱针再退一圈·第7秒.png')

# The gramophone has separate unlocks and its own recording for each wish.
# Do not ship the superseded footage used as the original narration source.
wishes = load(media / 'wishes/manifest.json')
check(wishes == book['wishScreenings'], '心愿片导出版本')
check([p['key'] for p in wishes['program']] == ['mirror', 'flower', 'moon'], '心愿片顺序')
include_reel('wishes/manifest.json')
for name in ['together', 'night', 'riceball-doze']:
    include_reel('wishes/' + name + '.webp')
check(digest((films / wishes['film']).read_bytes()) == wishes['sha256'], '心愿合辑')
include(films / wishes['film'])
include(films / '晚风镇·三封心愿预览.jpg')
at = 0
for item in wishes['program']:
    stem = 'wishes/' + item['key']
    check(item['at'] == at and item['frames'] == item['duration'] * wishes['rate'], stem)
    check(item['compilationCorrelation'] > .985, item['name'] + '旁白')
    at += item['duration']
    master = films / item['file']
    check(digest(master.read_bytes()) == item['masterSha256'], master)
    include(master)
    include(films / (item['name'] + '·画面预览.jpg'))
    include(films / (item['name'] + '.srt'))
    for ext, field in [('.mp4','sha256'), ('.m4a','narrationSha256'), ('-frames.webp','fallbackSha256')]:
        check(digest((media / (stem + ext)).read_bytes()) == item[field], stem + ext)
        include_reel(stem + ext)
    include_reel(stem + '-cover.webp')
check(at == wishes['duration'] and at * wishes['rate'] == wishes['frames'], '心愿合辑时长')
plates = re.findall(r'^### \d+　\[[^\]]+\]\(([a-z-]+\.png)\)', (media / 'anime/原画提示词.md').read_text(), re.M)
check(len(plates) == len(set(plates)) == 25, '心愿原画和提示词')
for name in plates:
    include_reel('anime/' + name)
include_reel('anime/原画提示词.md')
include(root / 'art/cast/riceball-front.png', 'art/cast/riceball-front.png')
for name in ['lin', 'chen', 'bridge']:
    include_reel('frames/' + name + '-reference.png')
include(root / 'media/intro/attic.webp', 'media/intro/attic.webp')
for name in ['ask', 'answer', 'coach', 'listen', 'pocket', 'platform', 'print', 'relief', 'wallet']:
    include_reel('station/' + name + '.png')
include_reel('station/原画提示词.md')
for name in ['call', 'desk', 'read', 'lowered', 'hand', 'table']:
    include_reel('letter/' + name + '.png')
include_reel('letter/原画提示词.md')
for actor in load(media / 'series_bible.json')['characters']:
    name = actor['portrait']
    check(re.fullmatch(r'media/people/\d+\.webp', name), name)
    include(root / name, name)
include(media / 'foley/index.json', 'media/reels/foley/index.json')
for name,item in load(media / 'foley/index.json').items():
    filename = 'media/reels/foley/' + name + '.mp3'
    check(item['source']=='kling-edit' and digest((root/filename).read_bytes())==item['sha256'],name)
    include(root / filename, filename)
for doc in ['命中注定有限公司　等一下，先别松手（互动剧本与玩法第四稿）.docx',
            '命中注定有限公司　对面有人吗（互动剧本第五稿·第二章）.docx']:
    include(root / 'docs' / doc, '原稿/' + doc)
include(root / 'docs/晚风镇双章剧本与触发.md', '晚风镇双章剧本与触发.md')
include(root / 'docs/沿江小剧场画面验收.md', '沿江小剧场画面验收.md')

audio_dir = prod/'可灵原声剪辑'
tracks = load(audio_dir/'音轨核对.json')
check(len(tracks)==11 and len({t['name'] for t in tracks})==11,'独立音轨')
for actual,expected in zip(tracks,show['program']+wishes['program']):
    check(actual['film']==expected['file'] and actual['audioSha256']==expected['audioSha256'],actual['name'])
for t in tracks:
    path=audio_dir/t['name']
    check(digest(path.read_bytes())==t['sha256'],path)
    include(path)
include(audio_dir/'音轨核对.json')
include(audio_dir/'先听哪一段.txt')

# The full index also covers missing recordings. Only real recorded rows get
# files or playback URLs. Never substitute readings from an earlier package.
selection = """
import {voiceMetadata} from './tools/reels/media.mjs'
import {collectSpeech,wishSpeech} from './tools/reels/catalog.mjs'
console.log(JSON.stringify([...collectSpeech(),...wishSpeech()].map(t=>[t,voiceMetadata(t.id)])))
"""
published = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', selection], cwd=root))
check(len(plan['tasks']) == len(published), '台词版本')
sources = {'kling-native': '可灵原声', 'kling-audio': '可灵配音'}
buf = StringIO(newline='')
writer = csv.writer(buf, quoting=csv.QUOTE_ALL)
writer.writerow(['台词编号', '角色', '原文', '秒数', '台本编号与短场', '本目录文件', '本地开发服务路径', '配音来源'])
count=0
for row, (item,pick) in zip(plan['tasks'],published):
    key = item['id']
    check(all(item[k] == row[k] for k in ('id', 'speaker', 'text')), key)
    check(re.fullmatch(r'[a-f0-9]{16}',key) and row['voice']==pick, key)
    check(item['cues']==[u['cue'] for u in row['uses']],key)
    name = url = duration = ''
    label = '待可灵配音'
    if pick:
        check(pick['id']==key and pick['source'] in sources, key)
        name = key+'.mp3'
        url = '/reels/voice/'+name
        label = sources[pick['source']]
        duration = pick['duration']
        audio = originals[pick['sha256']] if pick['source']==native['source'] else (media/'kling/lines'/name).read_bytes()
        check(digest(audio)==pick['sha256'], '接口与离线包不符 '+name)
        add('剧场制片/配音干声/'+name,audio)
        count+=1
    writer.writerow([key,row['speaker'],row['text'],duration,'、'.join(item['cues']),name,url,label])
check(count==plan['recorded'],'可听原声数量')
add('剧场制片/配音干声/台词索引.csv',buf.getvalue().encode('utf-8-sig'))

intro = f"""命中注定有限公司　·　晚风镇
等一下，先别松手　／　对面有人吗？

先完整解压。桌面浏览器双击打开，影片和剧本都可离线使用。

01　从江边到进站口
打开「剧场制片 / 晚风镇·沿江小剧场.html」。可以分场看、查每场怎样触发，或单独听三个人的原声。
「成片 / 晚风镇·九场画面对照.jpg」上两行是沿江六场，末行是三封心愿。第一排右边为《唱针再退一圈》第七秒。
「查看完整走法」会在当前帧暂停。按「重看本场」可从这一幕开始连看。在地址后加 #B26a 直达手印。
「剧场制片 / 成片 / {show['film']}」可直接连看。六场的开头分别在 0、15、30、45、57、72 秒。
《差一点》选用 15 秒可灵原声。留意林夏喊「别贴！」后，陈屿隔多久才招呼大家。
《一个很小的「们」》里林夏在取相单上写下新请求。《唱针再退一圈》第七秒，陈屿蹲下拍林夏。翻过四季，林夏笔下才出现陈屿。
《清晨的两个口袋》用相纸和车窗回答。《差不多这么大》是第二章寄来的手印，陈屿记起她那句「往左一点」。
番外《两朵一起开》要两边都寄了信，再一起拉线才看得见。
连映供选片。游戏仍按各自的选择播放，清晨赶车和当晚船上的电话只会发生一件。
切换到「三封心愿」看留声机里的三段故事。用 #mirror、#flower、#moon 直达，或打开「成片 / {wishes['film']}」。
三段分别在 0、20、32 秒开始，保留各自原有的旁白。主游戏首次放入扭蛋先看开场，调好唱针、摇满发条才播放心愿。

02　从一个选择读起
直接打开「晚风镇·互动剧场.html」。两章连读，或者在目录点「场次与触发」。
试着搜索 B04。第一章拍到手，印的时候压住下沿，交出裁过的照片，
到第二章翻旧相袋，才知道那一指去哪儿了。
空格跳至选择，P 暂停，左右翻句，Esc 退回目录。红帽按 E，蓝帽按回车。
主游戏用「index.html」。阁楼空闲时按 B 看长剧本，T 回看已经遇到的短场。
剧场单独存档。换浏览器或移动目录后，旧进度可能留在原来的位置。

03　查什么时候会出现
「剧场制片」内有合订剧本、剧情触发与声画工作簿、十张 CSV 以及 JSON。两组合辑的时码分别见「小剧场放映表」和「心愿放映表」。
{summary['scenes']} 场，{summary['beats']} 条动作和台词，{summary['choices']} 个选择。原稿在「原稿」目录里。
完整走法见「晚风镇双章剧本与触发.md」。按场号查「一条走法」，按台词查「逐句声画」。
主游戏先交付带照片的油纸伞，再开面馆门。看完借凳子，在面馆留面才接到电话。
再交一封新信，去面馆或照相馆看不同尾声。

04　接着制作
先看「原声续拍单.md」。A03、A06h、A07、A12 的新台词还需试音。可灵只拍过两次开场，没有升清。
「分镜与配音试排.html」有 {summary['clips']} 段分镜。开场默认 15 秒可灵原声，换到 20 秒时跟随同一句话。
开场片尾伸出的手指仍像食指，小指勾肩带留给照相馆。
「可灵原声剪辑」收录九场及两条连映音轨。前三位演员可在「原声对听」中分开试听。
「配音干声 / 台词索引.csv」中 {plan['recorded']} 个编号对应 {plan['originals']} 段可听原声，保留少量江风。
「待可灵配音.csv」中 {plan['pending']} 条只显示文字。原文、场次条件、表演提示和时长供可灵纯音频模型开放后核对。
五场新剪音效均从可灵江边原片取样。三封心愿保留各自可灵录制，尚未锁定统一的音色。见「声音制作说明.md」。
「可灵4.5分镜与提示词.md」和「试排音轨」给出计划时长，实际选片、声音与时码看「小剧场放映表.csv」。
「可灵源片」只收录两次提交的原始提示词。原始视频和分屏参考板留在制作机。
两份开场剪辑表按帧记录，帧号从 0 起算，止帧不含。两版都从第一条原片第 17 帧开始。
「media / reels」有游戏用影片、演员分配、画面设定、原声样本与物件声。anime、station、letter 三个目录共收录四十张原画及其提示词。
本包不含登录资料、个人进度、私有音色标识、续配文件或参考笔记的音视频。
"""
add('先读我.txt', intro.replace('\n', '\r\n').encode('utf-8-sig'))

# Verify the actual bytes in the closed archive before replacing a prior kit.
args.out.parent.mkdir(exist_ok=True, parents=True)
with tempfile.TemporaryDirectory(dir=args.out.parent) as tempdir:
    tmp = Path(tempdir) / 'package.zip'
    manifest = {}
    with zipfile.ZipFile(tmp, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=5) as z:
        for name, value in files.items():
            content = value.read_bytes() if isinstance(value, Path) else value
            if name.endswith(('.html', '.md', '.json', '.txt', '.csv')):
                for marker in [b'xsec_token=', b'workRef":', b'X-Amz-Signature=', b'Bearer ', b'/Users/ziye/']:
                    check(marker not in content, '不能分发的字段 ' + name)
            mode = zipfile.ZIP_DEFLATED if name.endswith(('.html', '.md', '.json', '.txt', '.csv')) else zipfile.ZIP_STORED
            z.writestr(name, content, compress_type=mode)
            manifest[name] = digest(content)
        checksum = ''.join(f'{h}  {name}\n' for name, h in manifest.items())
        z.writestr('SHA256SUMS.txt', checksum)
    with zipfile.ZipFile(tmp) as z:
        check(len(z.infolist()) == len(manifest) + 1, '压缩包目录')
        check(z.read('SHA256SUMS.txt').decode() == checksum, '文件校验清单')
        for name, expected in manifest.items():
            check(digest(z.read(name)) == expected, name)
    tmp.replace(args.out)
print(args.out.name, len(files)+1, 'files', args.out.stat().st_size, 'bytes')
