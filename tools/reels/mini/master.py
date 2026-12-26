"""Encode the local shorts and their title-free posters, without touching the chosen A01 master."""
import json, os, subprocess, sys, tempfile
from pathlib import Path
from hashlib import sha256

ffmpeg = os.environ.get('FFMPEG','ffmpeg')
work = Path(sys.argv[1])
project = Path('media/reels')
out = Path('dist/剧场制片/成片')
out.mkdir(exist_ok=True,parents=True)
index = project/'encore.json'

def publish(path, data):
    # A local build or the player may be fetching the previous cut while we encode.
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as d:
        d.write(data)
    temp=Path(d.name)
    temp.chmod(0o644)
    temp.replace(path)


def ff(*args):
    return subprocess.check_output([ffmpeg,'-v','error','-y','-nostdin',*map(str,args)])


def timecode(t, srt=False):
    ms = round(t*100)
    seconds, hundredths = divmod(ms,100)
    return (f'00:00:{seconds:02},{hundredths:02}0' if srt else f'0:00:{seconds:02}.{hundredths:02}')


def subtitles(name,cues):
    text = (out/'差一点·15秒.ass').read_text(encoding='utf8').split('Dialogue:')[0]
    srt = []
    for i,(a,b,who,line,*_) in enumerate(cues):
        text += (f'Dialogue: 0,{timecode(a)},{timecode(b)},Topic,{who},0,0,0,,'
                 r'{\fad(45,75)}' + line + '\n')
        srt.append(f'{i+1}\n{timecode(a,True)} --> {timecode(b,True)}\n{who}　{line}\n')
    chapter = work/(name+'.ass')
    chapter.write_text(text,encoding='utf8')
    (out/(name+'.srt')).write_text('\n'.join(srt),encoding='utf8')
    return chapter


def master(key):
    src = work/key
    settings = json.loads((Path(__file__).parent/(key+'.json')).read_text(encoding='utf8'))
    frames, cues, name = settings['duration']*24, settings['cues'], settings['name']
    if not all((src/f'{i:04}.jpg').is_file() for i in range(frames)):
        raise ValueError('缺镜头 '+key)
    credit = '可灵原声剪辑 · ImageGen 原画与原创动画'
    enc = ['-framerate','24','-i',src/'%04d.jpg','-i',work/(key+'.wav'),
           '-map','0:v','-map','1:a','-frames:v',frames,'-t',settings['duration'],
           '-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p',
           '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',
           '-c:a','aac','-b:a','192k','-movflags','+faststart',
           '-metadata','title='+name+' · 晚风镇',
           '-metadata','comment=命中注定有限公司 · '+credit]
    pic = ('scale=848:480:flags=lanczos:in_range=full:out_range=tv:'
           'in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setdar=16/9:max=1000')
    base = project/(key+'-480.mp4')
    final = out/(name+'·'+str(settings['duration'])+'秒·480p.mp4')
    # In a picture-only revision preserve every encoded audio packet, including
    # priming. Capping output frames while muxing can truncate the last packet.
    source = os.getenv('UNCHANGED_AUDIO_DIR')
    meta = json.loads(index.read_text(encoding='utf8')) if index.exists() else {}
    def soundtrack(f):
        return ff('-i',f,'-map','0:a:0','-c','copy','-f','hash','-hash','sha256','-').decode().strip().split('=')[1]
    if source:
        known = meta.get(key,{})
        if known.get('audioSource') != 'kling-edit' or soundtrack(Path(source)/base.name) != known.get('audioSha256'):
            raise ValueError('画面更新只能保留已审的可灵音轨 '+key)
    else:
        from foley import mixes
        with tempfile.TemporaryDirectory() as tmp:
            checked = Path(tmp)/'source.wav'
            mixes[key]().wav(checked)
            if checked.read_bytes() != (work/(key+'.wav')).read_bytes():
                raise ValueError('音轨与可灵原片剪辑不符，请重跑 mini/foley.py '+key)
    def encode(filter_graph, target):
        original=Path(source)/base.name if source else work/(key+'.wav')
        silent=work/(key+'-picture.mp4')
        ff(*enc[:4],'-frames:v',frames,*enc[enc.index('-c:v'):enc.index('-c:a')],
           '-vf',filter_graph,'-an',silent)
        codec=['-c:a','copy'] if source else ['-c:a','aac','-b:a','224k']
        ff('-i',silent,'-i',original,'-map','0:v:0','-map','1:a:0','-c:v','copy',*codec,
           *enc[enc.index('-movflags'):],target)
        if source and soundtrack(target)!=soundtrack(original):
            raise ValueError('音轨变动 '+key)
        print(key,target.name,soundtrack(target))
    encode(pic,work/(key+'.mp4'))
    ready = work/(key+'-sub.mp4') if cues else work/(key+'.mp4')
    if cues:
        sub = subtitles(name,cues)
        encode(pic+",ass=filename='"+str(sub)+"'",ready)
    ff('-xerror','-i',ready,'-f','null','-')
    checked_audio=soundtrack(ready)
    if checked_audio != soundtrack(work/(key+'.mp4')):
        raise ValueError('字幕版与游戏版音轨不同 '+key)
    publish(final, ready.read_bytes())
    if key == 'A05':
        ff('-ss',7,'-i',final,'-vf','scale=848:477,setsar=1','-frames:v',1,out/(name+'·第7秒.png'))
    publish(base, (work/(key+'.mp4')).read_bytes())
    poster = 'frames/'+key+'-start.webp'
    ff('-i',src/'0000.jpg','-vf','scale=848:480','-quality','91',project/poster)
    sheet = out/(name+'·画面预览.jpg')
    sel = '+'.join(f'eq(n,{f})' for f in settings.pop('preview'))
    ff('-i',final,'-vf',f"select='{sel}',scale=576:324,setsar=1,tile=3x2:padding=4:margin=6:color=0xfff7e7",
       '-frames:v',1,'-q:v',2,sheet)
    info = {**settings,'file':base.name,'posterFile':poster,'master':final.name,
            'sha256':sha256(base.read_bytes()).hexdigest(),'masterSha256':sha256(final.read_bytes()).hexdigest()}
    info.update(audioSource='kling-edit',audioSha256=checked_audio)
    meta[key]=info
    publish(index, (json.dumps(meta,ensure_ascii=False,indent=2)+'\n').encode('utf8'))
    print(key,frames,'frames',str(final))


for key in sys.argv[2:]:
    master(key)
