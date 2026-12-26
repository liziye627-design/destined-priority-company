"""Check the actual playable media bytes in a build or a closed screening kit.

Usage: python3 -B tools/reels/verify_audio.py [dist/晚风镇·双章剧场与制片包.zip]
"""
import argparse
from base64 import b64decode
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re
import zipfile
from kling_audio import MEDIA, ROOT, digest, ff, load, packets


def check(actual, expected, label):
    if actual != expected:
        raise ValueError(label + ' ' + str(actual)[:200])


def verify(read):
    def json_at(p):
        return json.loads(read('剧场制片/'+p))
    def page(name, expected):
        body = read(name+'.html')
        for marker in ['speechSynthesis','createOscillator','SpeechSynthesisUtterance',
                       'A01dub','sound-mandarin','kokoro-guide','补听试读','配音对照']:
            if marker.encode() in body:
                raise ValueError(name+' '+marker)
        actual = Counter()
        for m in re.finditer(rb'data:((?:audio|video)/[A-Za-z0-9]+);base64,([A-Za-z0-9+/=]+)', body):
            h = sha256(b64decode(m[2],validate=True)).hexdigest()
            actual[m[1].decode(),h]+=1
        want = Counter((mime,h) for mime,hashes in expected.items() for h in hashes)
        if actual != want:
            raise ValueError(name+' 未核对 '+str(actual-want)+' 缺少 '+str(want-actual))
        print('PASS', name, sum(actual.values()), 'embedded tracks and movies', flush=True)

    plan=json_at('可灵录音清单.json')
    opening=load(MEDIA/'voices/original/index.json')
    approved={entry['sha256'] for entry in opening['lines']}
    scheduled=[]
    for x in plan['tasks']:
        if x['voice']:
            clip=x['voice']
            if clip['source']=='kling-native':
                check(clip['sha256'] in approved,True,'可灵原声 '+x['id'])
            elif clip['source']=='kling-audio':
                check(digest(MEDIA/'kling/lines'/(x['id']+'.mp3')),clip['sha256'],x['id'])
            else:
                raise ValueError(x['id'])
            scheduled.append(clip['sha256'])
    check(len(scheduled),plan['recorded'],'已录台词')
    handles=load(MEDIA/'foley/index.json')
    for key, item in handles.items():
        check(item['source'],'kling-edit',key)
        check(digest(MEDIA/'foley'/(key+'.mp3')),item['sha256'],key)
    mp3=scheduled+[v['sha256'] for v in handles.values()]
    selected=load(MEDIA/'selected.json')
    show=load(MEDIA/'screenings.json')
    wishes=load(MEDIA/'wishes/manifest.json')
    movies=[e['embeddedSha256'] for e in show['program']]+[selected['A01']['sha256']]
    page('晚风镇·互动剧场',{'audio/mpeg':mp3,'video/mp4':movies})
    silent=[]
    for file in ('town','post','pier','noodles','florist'):
        p=ROOT/'media/interludes'/(file+'.mp4')
        if p.exists():
            # There must not be an audio stream in an uncredited location cut.
            out=ff('-i',p,'-map','0:a?','-map','0:v:0','-c','copy','-f','streamhash','-')
            check(b',a,' in out,False,file)
            silent.append(digest(p))
    page('index',{'audio/mpeg':mp3,
         'video/mp4':movies+silent+[e['sha256'] for e in wishes['program']],
         'audio/mp4':[e['narrationSha256'] for e in wishes['program']]})
    page('剧场制片/晚风镇·沿江小剧场',{'audio/mpeg':[x['sha256'] for x in opening['samples'].values()],
        'video/mp4':[show['sha256'],wishes['sha256']]})
    rehearsals=json_at('试排音轨/时码.json')
    for g in rehearsals:
        check(g['provider'],'kling',g['id'])
        check(sha256(read('剧场制片/试排音轨/'+g['file'])).hexdigest(),g['sha256'],g['id'])
    page('剧场制片/分镜与配音试排',{'video/mp4':[selected[k]['sha256'] for k in ('A01short','A01')],
         'audio/mpeg':[q['sha256'] for q in rehearsals if q['id']!='A01']})
    for x in json_at('可灵原声剪辑/音轨核对.json'):
        check(sha256(read('剧场制片/可灵原声剪辑/'+x['name'])).hexdigest(),x['sha256'],x['name'])
        check(packets(ROOT/'dist/剧场制片/成片'/x['film']),x['audioSha256'],x['film'])
    print('PASS Kling location audio, voice and FX provenance, silent interludes and AAC sources')


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('kit',nargs='?',type=Path)
    args=parser.parse_args()
    if args.kit:
        with zipfile.ZipFile(args.kit) as archive:
            verify(archive.read)
    else:
        verify(lambda name: (ROOT/'dist'/name).read_bytes())
