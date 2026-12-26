"""Extract the exact released AAC packets. Verify uncompressed audio and provenance."""
from pathlib import Path
import sys
import tempfile
from zipfile import ZipFile
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from kling_audio import MEDIA, PROD, SR, digest, ff, load, packets, pcm, provenance, publish, save

folder = PROD/'可灵原声剪辑'
folder.mkdir(exist_ok=True)
shorts, wishes = (load(MEDIA/name) for name in ('screenings.json', 'wishes/manifest.json'))
entries = []
for kind in ['films','effects']:
    ledger = load(MEDIA/f'kling/{kind}.json')
    if ledger['sources'] != provenance()['sources']:
        raise ValueError('原声变动 '+kind)
    for name, edits in ledger['mixes'].items():
        for event in edits:
            if event[0] not in ledger['cuts'] and event[0] not in ('bed','river'):
                raise ValueError('不明声音 '+name)
for key, slot in load(MEDIA/'foley/index.json').items():
    if slot['source']!='kling-edit' or digest(MEDIA/'foley'/(key+'.mp3'))!=slot['sha256']:
        raise ValueError('音效变动 '+key)


def extract(title, file, seconds, audio, expected, source):
    movie=PROD/'成片'/file
    if digest(movie)!=expected or packets(movie)!=audio:
        raise ValueError('定版不符 '+title)
    name=title+'·'+str(seconds)+'秒.m4a'
    out=folder/name
    with tempfile.TemporaryDirectory() as d:
        tmp=Path(d)/'track.m4a'
        ff('-i',movie,'-map','0:a:0','-vn','-map_metadata','-1','-map_chapters','-1','-c:a','copy',
           '-movflags','+faststart','-metadata','title='+title,'-metadata','album=晚风镇 · 可灵原声剪辑',tmp)
        if packets(tmp)!=audio:
            raise ValueError('无法无损导出 '+name)
        x=pcm(tmp)
        # The source wish movies retain 1232/1712 extra decoded AAC
        # samples at the end, less than one picture frame. Preserve them.
        if not 0 <= len(x)-seconds*SR <= SR/24 or np.max(np.abs(x))>=1 or not np.array_equal(x,pcm(movie)):
            raise ValueError('声音或长度变动 '+name)
        publish(out, tmp.read_bytes())
    entries.append(dict(name=name, film=file, duration=seconds, audioSha256=audio,
                        sha256=digest(out), source=source, decodedSamples=len(x), sampleRate=SR))
    print('AAC/PCM match',title,seconds,flush=True)


for i, item in enumerate([*shorts['program'],*wishes['program']],1):
    origin = '可灵江边原片同期声' if i==1 else '可灵江边原片采样剪辑' if i<=6 else '可灵心愿片原有旁白'
    if i>6 and packets(MEDIA/'wishes'/(item['key']+'.m4a'))!=item['audioSha256']:
        raise ValueError(item['name'])
    extract(f"{i:02} {item['name']}", item['file'],item['duration'],item['audioSha256'],
            item['masterSha256'],origin)
for program in (shorts,wishes):
    name = program['film']
    extract(name.split('·')[1], name, program['duration'],packets(PROD/'成片'/name),
            program['sha256'],'对应单片连续剪辑')
save(folder/'音轨核对.json', entries)
help_text = """晚风镇　可灵原声剪辑

01 至 09 对应九场成片。另有《六场连映》和《三封心愿》连续音轨。
每一条都从对应成片直接分离，保留相同的 AAC 数据、起点和时长。
本次沿用项目中已有的可灵声音，没有调用纯音频模型生成新录音。

01　林夏、陈屿和女同学的六句对白取自《差一点》15 秒版。
02、03、05　回忆复用同一版对白。04 和 06 只有动作与环境声。
02 至 06 的动作和环境声由可灵两次江边原片中的无对白片段剪接。
07 至 09　沿用各自可灵心愿片的原旁白。07 的林夏旁白与 01 来自不同录制。
原声对听文件夹里的三条人声保留江风，可用来核对说话的轻重和气口。
"""
publish(folder/'先听哪一段.txt',help_text.encode())
files = [folder/x['name'] for x in entries]+[folder/'音轨核对.json',folder/'先听哪一段.txt']
master=load(MEDIA/'voices/original/index.json')
for name, clip in master['samples'].items():
    path=PROD/'原声对听'/clip['file']
    if digest(path)!=clip['sha256']:
        raise ValueError(name)
    files.append(path)
with tempfile.TemporaryDirectory() as tmp:
    archive=Path(tmp)/'audio.zip'
    with ZipFile(archive,'w') as z:
        for item in files:
            z.write(item,item.relative_to(PROD))
    with ZipFile(archive) as z:
        if z.testzip() or len(z.namelist())!=len(files):
            raise ValueError('声音包损坏')
        for item in files:
            if z.read(item.relative_to(PROD).as_posix())!=item.read_bytes():
                raise ValueError(item)
    publish(PROD.parent/'晚风镇·可灵原声剪辑·九场.zip',archive.read_bytes())
