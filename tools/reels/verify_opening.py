"""Decode every delivered frame and compare with reviewed source ranges.

Usage: python3 -B tools/reels/verify_opening.py --ffmpeg /path/to/ffmpeg
Requires both original downloads, both clean exports, NumPy and the dist cuts.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
from subprocess import check_output
import numpy as np

cli = argparse.ArgumentParser()
cli.add_argument('--ffmpeg', default='ffmpeg')
ffmpeg = cli.parse_args().ffmpeg
root = Path(__file__).resolve().parents[2]
reels = root / 'media/reels'
prod = root / 'dist/剧场制片'
originals = prod / '可灵源片'
films = prod / '成片'


def data(stem):
    return json.loads((reels/(stem + '.json')).read_text())


def ff(file,*opts):
    return check_output([ffmpeg,'-nostdin','-v','error','-xerror','-i',str(file),*opts,'pipe:1'])


def frames(src):
    buf = ff(src,'-an','-vf','scale=212:120:flags=area,format=gray','-fps_mode','passthrough',
             '-f','rawvideo')
    return np.frombuffer(buf,'u1').reshape(-1,120,212).astype('int16')


def essence(src,kind):
    return ff(src,'-map','0:'+kind+':0','-c','copy','-f','hash','-hash','sha256')


def check_audio(src,seconds,cues):
    buf = ff(src,'-vn','-ar','24000','-ac','1','-f','f32le')
    x = np.frombuffer(buf,'<f4')
    assert seconds*24000-24 <= len(x) < seconds*24000+1024, (src,len(x))
    assert np.isfinite(x).all() and abs(x).max()<.99, src
    for a,b,*_ in cues:
        zone = x[round(a*24000):round(b*24000)]
        assert np.std(zone)>.009, (src,a,b)
    return x


def compare(master,native,plan,seconds,embedded=False):
    assert essence(master,'a') == essence(native,'a'), master
    cues = plan.get('cues',data('selected')['A01']['cues'])
    assert len(cues) == 6
    for audio_file in (master,native):
        check_audio(audio_file,seconds,cues)
    refs = [[],[]]
    frame = 0
    for shot in plan['segments']:
        take,start,end = shot['take'],shot['start'],shot['end']
        assert shot['at']==frame and shot['until']==frame+end-start
        assert (take==1 and (17<=start<end<=35 or 289<=start<end<=320)) or (take==2 and 1<=start<end<=481)
        for k,table in enumerate((clean,marked)):
            refs[k].append(table[take][start:end])
        frame += end-start
    src,bad = map(np.concatenate,refs)
    dest = frames(master)
    assert frame == seconds*24 == len(dest) == len(src)
    # Subtitles occupy the lower centre in the public encodes.
    deviation = np.abs(dest-src)
    body = deviation[:,:(120 if embedded else 95)].mean(axis=(1,2))
    assert body.max()<2., (master,body.argmax(),body.max())
    assert np.abs(dest[0]-clean[1][0]).mean()>15, master
    assert np.abs(dest[0]-dest[13]).mean()>.4, master
    # Compare each visible corner to both masters, away from the captions.
    def corner_error(diff):
        return np.column_stack([diff[:,3:14,3:24].mean((1,2)),diff[:,107:120,169:].mean((1,2))])
    good = corner_error(deviation)
    reject = corner_error(np.abs(dest-bad))
    avg_good,avg_bad = good.mean(0),reject.mean(0)
    print(master.name,len(dest),'frames, maximum mean error',round(float(body.max()),3),
          'corners vs clean',avg_good.round(2),'vs preview',avg_bad.round(2),flush=True)
    assert (avg_good < 1.4).all() and (avg_good < avg_bad*.6).all(), master
    assert np.all(good[reject>4.] < reject[reject>4.]), master


clean,marked={},{}
for item in data('delivery_manifest')['tasks']:
    i = item['attempt']
    name = f'A01-take{i}.mp4'
    for field,folder,lookup in [('cleanSha256',originals/'官方无角标导出',clean),('sha256',originals,marked)]:
        path=folder/name
        assert sha256(path.read_bytes()).hexdigest()==item[field]
        lookup[i]=frames(path)
for s,cut,old in [(20,'edit','第二版'),(15,'edit-15','初版')]:
    master = films/f'差一点·{s}秒·480p.mp4'
    film = data('selected')['A01short' if s==15 else 'A01']
    embedded = reels/film['file']
    assert film['audioSource']=='kling-native' and sha256(embedded.read_bytes()).hexdigest()==film['sha256']
    expected = {15:'c5265fafcfd1fd88dfcb0a2875041835a0ada276cd6cf6b33ec74e7c2f703a0d',
                20:'bc5f77a8bcbdb1f65eefa0abc8b13cf234cab85feaa7c2365778ab4d414f6113'}
    assert essence(master,'a').decode().strip().endswith(expected[s])
    compare(master,embedded,data(cut),s)
    compare(embedded,master,data(cut),s,True)
    assert (prod/'审片'/f'A01-{old}-480p.mp4').read_bytes()==master.read_bytes()
assert (films/'差一点·20秒·480p.mp4').read_bytes()==(films/'差一点·可灵同期声·修音·480p.mp4').read_bytes()
print('PASS Kling 15s/20s, picture timelines, sound, earlier links and the embedded edits')
