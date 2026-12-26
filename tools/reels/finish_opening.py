"""Cut A01 from the two reviewed, official clean exports. No online calls.
Run at the project root with Python, NumPy and FFmpeg (libass, x264, WebP).
"""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import numpy as np
from mix_opening import SR, FPS, long_mix, short_mix
from originals import NATIVE, audio_hash

root = Path(__file__).resolve().parents[2]
prod = root/'dist/剧场制片'
reels = root/'media/reels'
raw = prod/'可灵源片/官方无角标导出'
cli = argparse.ArgumentParser()
cli.add_argument('input', type=Path, nargs='?', default=raw/'A01-take2.mp4')
cli.add_argument('--first', type=Path, default=raw/'A01-take1.mp4')
cli.add_argument('--ffmpeg', default='ffmpeg')
args = cli.parse_args()
sources = [args.first.resolve(), args.input.resolve()]
manifest = json.loads((reels/'delivery_manifest.json').read_text())
for rec, file in zip(manifest['tasks'], sources):
    if hashlib.sha256(file.read_bytes()).hexdigest() != rec['cleanSha256']:
        raise ValueError('只使用已核对的官方无角标文件，不能混入普通预览。'+file.name)

# Frame ranges are zero based and exclude the last number. Take one holds
# its split screen for *17* frames; take two holds it for one. In take one
# the lens points back at the photographer and the girl holds two pencils.
# No frame in that entire shot or the hand-off may be reused, even as a poster.
long_cut = [
    (1, 17, 35, '江面和台阶，林夏的声音先入'),
    (2, 19, 79, '林夏举笔，陈屿挪了一步'),
    (2, 79, 118, '陈屿忍笑'),
    (2, 118, 168, '林夏停了一下才开口'),
    (2, 168, 319, '相机留在画外，听见橱窗，她用速写本挡脸'),
    (2, 319, 390, '陈屿回身招手'),
    (1, 289, 307, '同学走进两人之间'),
    (2, 407, 416, '她伸出手'),
    (1, 307, 320, '她低头看向他的机套'),
    (2, 424, 457, '肩带已经滑开'),
    (2, 463, 481, '快门、江面'),
]
short_cut = [
    (1, 17, 32, '先听见江风和她喊陈屿'),
    (2, 32, 73, '林夏用笔比画'),
    (2, 88, 116, '陈屿忍笑'),
    (2, 129, 168, '她说想拍合照'),
    (2, 176, 283, '同学在画外，林夏挡脸'),
    (2, 324, 390, '陈屿喊同学'),
    (1, 289, 302, '同学围上来'),
    (2, 408, 416, '她伸出手'),
    (1, 305, 320, '她低头'),
    (2, 424, 440, '肩带已经滑开'),
    (2, 463, 475, '快门、江面'),
]
spoken = json.loads((reels/'A01-take2.json').read_text())['lines']
indices = (1, 2, 3, 5, 6, 8)
times = [(.16, 3.12), (3.79, 4.79), (5.57, 7.18), (7.34, 10.18), (10.22, 11.14), (13.74, 16.59)]
quick = [(.07, 2.23), (2.45, 3.46), (3.79, 5.14), (5.18, 7.96), (7.99, 8.88), (9.72, 12.25)]


def captions(schedule):
    return [[a,b,who,line,n] for (a,b),(_,_,who,line),n in zip(schedule,spoken,indices)]


def timeline(edits, duration):
    out = []
    cursor = 0
    for take, start, end, action in edits:
        if start >= end or not ((take == 1 and (17 <= start < end <= 35 or 289 <= start < end <= 320))
                              or (take == 2 and 1 <= start < end <= 481)):
            raise ValueError('镜头含定妆板或已退回画面 '+action)
        out.append(dict(at=cursor, until=cursor+end-start, take=take, start=start, end=end, action=action))
        cursor += end-start
    if cursor != duration*FPS:
        raise ValueError('总帧数错误 '+str(cursor))
    return dict(fps=FPS, segments=out)


def ff(*argv, feed=None):
    return subprocess.check_output([args.ffmpeg,'-v','error','-nostdin','-y',*map(str,argv)], input=feed)


def decode(file):
    b = ff('-i',file,'-vn','-ac',2,'-ar',SR,'-f','f32le','pipe:1')
    return np.frombuffer(b,'<f4').reshape(-1,2).astype(float)


def dump(file, obj):
    file.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')


def clock(t,ass=False):
    ms=round(t*1000)
    whole,f=divmod(ms,1000)
    m,s=divmod(whole,60)
    return f'0:{m:02}:{s:02}.{f//10:02}' if ass else f'00:{m:02}:{s:02},{f:03}'


def subtitle(target,cues):
    srt='\n'.join(f'{i}\n{clock(a)} --> {clock(b)}\n{who}　{line}\n' for i,(a,b,who,line,_) in enumerate(cues,1))
    target.with_suffix('.srt').write_text(srt)
    ass="""[Script Info]
ScriptType: v4.00+
PlayResX: 1696
PlayResY: 960
ScaledBorderAndShadow: yes
WrapStyle: 2
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Topic,PingFang SC,49,&H00F7FCFF,&H00FFFFFF,&H601A0D0D,&H9F101010,1,0,0,0,100,100,1,0,1,2.6,1.6,2,64,64,74,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    for a,b,who,line,_ in cues:
        ass+=f'Dialogue: 0,{clock(a,True)},{clock(b,True)},Topic,{who},0,0,0,,{{\\fad(45,75)}}{line}\n'
    target.with_suffix('.ass').write_text(ass)
    return target.with_suffix('.ass')


def render(audio, path, plan, subs=None, crf=16):
    edits = plan['segments']
    graph = ''.join(f"[{e['take']-1}:v]trim=start_frame={e['start']}:end_frame={e['end']},setpts=PTS-STARTPTS,setsar=1[v{i}];"
                    for i,e in enumerate(edits))
    graph += ''.join(f'[v{i}]' for i in range(len(edits)))
    graph += f'concat=n={len(edits)}:v=1:a=0,setpts=N/({FPS}*TB),setdar=16/9:max=1000'
    if subs:
        graph += ",ass=filename='"+str(subs)+"'"
    duration = edits[-1]['until']/FPS
    if len(audio) != round(duration*SR) or not np.isfinite(audio).all():
        raise ValueError('音画长度不符')
    ff('-i',sources[0],'-i',sources[1],'-f','f32le','-ar',SR,'-ac',2,'-i','pipe:0',
       '-filter_complex',graph+'[out]','-map','[out]','-map','2:a:0','-r',FPS,
       '-c:v','libx264','-crf',crf,'-preset','fast','-pix_fmt','yuv420p','-c:a','aac',
       '-b:a','192k','-t',duration,'-movflags','+faststart','-metadata','title=差一点 · 晚风镇',
       '-metadata','comment=命中注定有限公司 · 可灵 4.5 AI 生成画面，人工编排与剪辑',path,
       feed=audio.astype('<f4').tobytes())


def preview(file, output, frames):
    sel = '+'.join('eq(n,'+str(n)+')' for n in frames)
    ff('-i',file,'-vf',"select='"+sel+"',scale=576:324,setsar=1,tile=3x2:padding=4:margin=6:color=0xfff7e7",
       '-frames:v',1,'-q:v',2,output)


def stills(file, folder):
    for i,frame in enumerate([4,39,94,146,188,211,254,300,359,412,473],1):
        ff('-ss',frame/FPS,'-i',file,'-frames:v',1,'-vf','scale=848:477,setsar=1',
           '-c:v','libwebp','-quality',88,folder/f'A01-{i}.webp')
    ff('-ss',60/FPS,'-i',file,'-frames:v',1,'-vf','scale=848:477,setsar=1','-c:v','libwebp',
       '-quality',93,folder/'sky.webp')


def alias(src, dst):
    # Earlier chat links and bookmarks should also show the recut.
    tmp = work/('new-'+dst.name)
    shutil.copyfile(src,tmp)
    tmp.replace(dst)


main_plan, short_plan = timeline(long_cut,20), timeline(short_cut,15)
main, mini = captions(times), captions(quick)
a,b = map(decode,sources)
mix, compact = long_mix(a,b), short_mix(a,b)
out = prod/'成片'
out.mkdir(parents=True,exist_ok=True)
review = prod/'审片'
review.mkdir(exist_ok=True)

with tempfile.TemporaryDirectory(dir=prod) as folder:
    work = Path(folder)
    final = work/'成片'
    final.mkdir()
    text = subtitle(final/'差一点',main)
    quick_text = subtitle(final/'差一点·15秒',mini)
    dump(work/'edit.json',main_plan)
    dump(work/'edit-15.json',{**short_plan,'cues':mini})
    native20 = final/'差一点·20秒·480p.mp4'
    native15 = final/'差一点·15秒·480p.mp4'
    render(mix,work/'A01-480.mp4',main_plan,crf=19)
    render(compact,work/'A01-15-480.mp4',short_plan,crf=19)
    render(mix,native20,main_plan,text)
    render(compact,native15,short_plan,quick_text)
    for locked in [native15, work/'A01-15-480.mp4']:
        if audio_hash(args.ffmpeg, locked) != NATIVE:
            raise ValueError('声轨与确认的 15 秒原声不符，不覆盖现有影片')
    preview(work/'A01-480.mp4',final/'差一点·画面预览.jpg',[6,94,146,268,397,430])
    stills(work/'A01-480.mp4',work)
    preview(work/'A01-15-480.mp4',work/'短版.jpg',[6,71,101,192,303,334])
    assets={}
    assets['A01short']=dict(file='A01-15-480.mp4',mode='15 秒原声',count=11,shortCount=8,duration=15,cues=mini)
    assets['A01']=dict(file='A01-480.mp4',mode='20 秒原声',count=11,shortCount=8,duration=20,cues=main)
    for item in assets.values():
        item.update(sha256=hashlib.sha256((work/item['file']).read_bytes()).hexdigest(),audioSource='kling-native')
    if assets['A01short']['sha256'] != json.loads((reels/'voices/original/index.json').read_text())['sha256']:
        raise ValueError('已选影片不同，请先对听并核对画面')
    dump(work/'selected.json',assets)
    # Release after encoding both complete edits and their stills.
    for key in ['selected.json','edit.json','edit-15.json','sky.webp',
                'A01-480.mp4','A01-15-480.mp4']:
        (work/key).replace(reels/key)
    for pic in work.glob('A01-*.webp'):
        pic.replace(reels/'frames'/pic.name)
    for file in final.iterdir():
        file.replace(out/file.name)
    for title, movie, pic in [('初版',native15,work/'短版.jpg'),('第二版',native20,out/'差一点·画面预览.jpg')]:
        alias(out/movie.name,review/f'A01-{title}-480p.mp4')
        alias(pic,review/f'A01-{title}-分镜.jpg')
    alias(out/native20.name,out/'差一点·可灵同期声·修音·480p.mp4')
    print('20s and 15s, Kling recordings only.')
