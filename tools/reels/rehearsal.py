"""Build the offline 28-cut rehearsal from Kling location edits only.
Timing positions remain in the script even when the line has not been recorded.
"""
import argparse
import os
from functools import lru_cache
from kling_audio import MEDIA, PROD, SR, Path, Mix, digest, fade, load, pcm, save
import numpy as np

parser = argparse.ArgumentParser()
parser.add_argument('--ffmpeg', default=os.environ.get('FFMPEG','ffmpeg'))
parser.add_argument('--out', type=Path, default=PROD/'试排音轨')
args = parser.parse_args()
os.environ['FFMPEG'] = args.ffmpeg
args.out.mkdir(parents=True, exist_ok=True)
book = load(PROD/'双章剧本.json')
plan = load(PROD/'可灵录音清单.json')
voices = {(r['speaker'],r['text']): r for r in plan['tasks']}
clips = load(MEDIA/'encore.json')
opening = load(MEDIA/'selected.json')['A01']
effects = load(MEDIA/'foley/index.json')
master = load(MEDIA/'voices/original/index.json')


@lru_cache(None)
def recording(file, sha):
    if digest(file) != sha:
        raise ValueError('音频变动 '+str(file))
    return pcm(file)


def timecode(t):
    s, ms = divmod(round(t*1000),1000)
    return f'00:00:{s:02},{ms:03}'


def render(p):
    key = p['id']
    m = Mix(p['seconds'])
    cues = [c[:4] for c in opening['cues']] if key=='A01' else p['lines']
    if key=='A01' or (key in clips and not cues and clips[key]['duration']==p['seconds']):
        clip = opening if key=='A01' else clips[key]
        source = 'kling-native' if key=='A01' else 'kling-edit'
        if clip['audioSource'] != source:
            raise ValueError(key)
        track = recording(MEDIA/clip['file'], clip['sha256'])
        if abs(len(track)-len(m.x)) > 1152:
            raise ValueError('影片时长 '+key)
        m.place(track,0,1)
        return m, cues, [source]*len(cues), clip['sha256'], []

    marks = []
    outside = p['place'] in ('pier','boat','station','kiosk','window')
    m.air(.054 if outside else .031, 67 if outside else 98, 5200 if outside else 2250)
    def fx(name, at, gain, length=None):
        item = effects[name]
        if item['source'] != 'kling-edit':
            raise ValueError(name)
        x = recording(MEDIA/'foley'/(name+'.mp3'), item['sha256'])
        if length:
            x = fade(x[:round(length*SR)],.006,.042)
        m.place(x, at, gain)
        marks.append([round(at,3), name, item['sha256']])
    def paper(t, duration=.5):
        m.hit('swish', t, .05, .11, .44/duration, 510, 7400, .042, .11)
    # Original action positions. The three tape choices stay in gameplay.
    if key=='A03':
        paper(.28)
        fx('metal',1.94,0.570)
        fx('tap',2.21,.27)
        paper(12.07)
        fx('metal',18.53,0.390)
        fx('metal',18.98,0.375)
        fx('metal',19.21,.27)
    if key=='A06':
        paper(.02,.62)
        fx('step',5.05,.27)
        fx('metal',9.89,0.450)
        fx('metal',9.98,0.246)
        paper(17.64,.33)
        paper(25.69)
        fx('step',30.41,.27)
    if key=='A06h':
        fx('tap',.32,0.510)
        paper(.79)
        fx('step',1.99,.27)
        paper(3.53,.58)
        fx('latch',4.08,0.270)
        fx('step',7.58,0.390)
        fx('step',8.37,.27)
        fx('step',9.02,.27)
        paper(10.63)
    if key=='A07':
        fx('knock',.02,.69)
        paper(8.22)
        paper(13.74)
    if key=='A12':
        fx('boat',10.83,.67)
        paper(1)
        paper(14.6,.55)
    if key=='A14':
        fx('tap',.09,0.390)
        fx('latch',.19,.27)
        fx('metal',10.31,0.150)
        fx('tap',19.83,0.480)
        fx('metal',19.94,0.240)
        paper(20.23)
    if key=='F01':
        fx('metal',.17,.27)
        paper(4.36)
        paper(16.51)
    if key=='F05':
        paper(.08)
        paper(7.59)
        fx('tap',10.71,0.336)
        fx('metal',10.78,0.351)
        paper(19.45)
    if key=='F06':
        paper(.64)
        fx('tap',1.73,0.378)
        fx('step',9.96,.27)
        paper(14.12)
    if key=='M01':
        fx('latch',.15,.27)
        fx('boat',2.39,.46)
        for at in (11.78,12.39,13):fx('tap',at,0.237)
    if key=='M05':
        fx('tap',.22,.27)
        fx('tap',5.06,.27)
        paper(14.37)
        paper(23.22,.49)
        fx('tap',26.6,.27)
        paper(29.97)
        fx('step',31.53,.27)
    if key=='M05p':
        fx('step',.43,.27)
        fx('step',1.04,.27)
        fx('step',7.85,.27)
        paper(8.78)
    if key=='S02':
        for i in range(9):fx('tap',.29+.47*i,0.255)
        paper(3.26)
        fx('snap',4.36,.82)
        paper(6.27,1.28)
    if key=='B01':
        fx('latch',.35,0.210)
        paper(3.55)
        fx('stool',12.41,.86)
    if key=='B04':
        paper(.98)
        fx('latch',3.74,0.450)
        fx('tap',4.03,.27)
        paper(8.29)
        paper(21.65)
        fx('step',29.13,.27)
    if key=='B12r':
        fx('fizz',4.27,.67)
        fx('metal',5.51,0.240)
        fx('metal',5.72,0.330)
        fx('latch',10.45,0.390)
    if key=='B19a':
        fx('step',.53,.27)
        fx('tap',.61,.27)
        paper(.73,.54)
        fx('latch',1.65,.27)
        paper(10.56,.43)
    if key=='B21-a':
        paper(2.99)
        paper(5.86)
        fx('latch',12.82,.27)
        fx('tap',13.47,0.216)
        fx('tap',14.47,0.216)
    if key=='B21-b':
        fx('ring',0,.88,1.17)
        fx('step',1.24,0.477)
        paper(6.54)
        paper(7.79)
        paper(16.76,.63)
        paper(17.86,.66)
    if key=='B21-c':
        paper(.01,.48)
        paper(16.85)
        fx('metal',17.4,0.264)
    if key=='B22':
        fx('tap',16.94,0.390)
        fx('metal',17.25,0.210)
        fx('hinge',26.81,.86)
    if key=='B22a':
        paper(.22)
        paper(1.62)
        paper(3.6,1.5)
        fx('latch',5.32,0.375)
        fx('tap',5.56,0.390)
        fx('return',6.8,.56)
        paper(12.45)
    if key=='B22b':
        paper(.18,1.34)
        fx('latch',2.16,.27)
        fx('latch',2.42,.27)
    if key=='B22c':
        fx('return',1.12,.83)
        fx('step',7.26,.27)
        fx('step',7.87,.27)
    if key=='B25':
        fx('metal',.78,0.342)
        fx('metal',.92,0.186)
        fx('step',1.67,.27)
        fx('step',2.19,.27)

    sources = []
    for a,b,speaker,text in cues:
        job = voices[speaker,text]
        item = job['voice']
        sources.append(item['source'] if item else None)
        if not item:
            continue
        if item['source']=='kling-audio':
            file = MEDIA/'kling/lines'/(job['id']+'.mp3')
        elif item['source']=='kling-native':
            file = MEDIA/'voices/original'/next(s['file'] for s in master['lines'] if s['sha256']==item['sha256'])
        else:
            raise ValueError(job['id'])
        clip = recording(file,item['sha256'])
        if len(clip) > round((b-a)*SR)+47:
            raise ValueError('请调整口型窗口 '+key+' '+text)
        m.place(clip, a, 1)
    return m, cues, sources, None, marks


summary=[]
for cut in book['cuts']:
    key = cut['id']
    m,cues,tracks,source,marks = render(cut)
    path = args.out/(key+'.mp3')
    m.mp3(path)
    check = pcm(path)
    if np.std(check)<.002 or np.max(np.abs(check))>=1:
        raise ValueError('音轨静音或削波 '+key)
    if cues:
        sub = '\n'.join(f'{i}\n{timecode(a)} --> {timecode(b)}\n{s}　{txt}\n' for i,(a,b,s,txt) in enumerate(cues,1))
        path.with_suffix('.srt').write_text(sub,encoding='utf8')
    hashes=[(voices[speaker,text]['voice'] or {}).get('sha256') for a,b,speaker,text in cues]
    summary.append(dict(id=key, seconds=cut['seconds'], file=path.name, source=source, cueHashes=hashes,
        provider='kling', sha256=digest(path), cues=cues, tracks=tracks, effects=marks, edits=m.events))
    print(key, cut['seconds'], 's', sum(bool(x) for x in tracks), '/', len(cues), 'recorded', flush=True)
save(args.out/'时码.json',summary)
print('PASS',len(summary),'edits',sum(x['seconds'] for x in summary),'s',
      sum(len(x['cues']) for x in summary),'slots',sum(bool(t) for x in summary for t in x['tracks']),'recorded')
