"""Cut the offline cinema episodes together and audit picture and sound."""
from pathlib import Path
from hashlib import sha256
import json
import os
import sys
import subprocess
import tempfile
import numpy as np

media = Path('media/reels')
out = Path('dist/剧场制片/成片')
ffmpeg = os.environ.get('FFMPEG', 'ffmpeg')
rate = 44100


def ff(*args):
    return subprocess.check_output([ffmpeg,'-v','error','-nostdin','-xerror','-y',*map(str,args)])


def samples(path):
    return np.frombuffer(ff('-i',path,'-map','0:a:0','-ac',2,'-ar',rate,
                            '-f','f32le','pipe:1'),dtype='<f4').reshape(-1,2)


def frames(path):
    results=ff('-i',path,'-map','0:v:0','-fps_mode','passthrough','-f','framemd5','pipe:1').decode().splitlines()
    words=[r.split(',') for r in results if not r.startswith('#')]
    if [int(r[2]) for r in words] != list(range(len(words))):
        raise ValueError('视频时码不连续 '+str(path))
    return [r[-1] for r in words]


def audio_hash(path):
    return ff('-i',path,'-map','0:a:0','-c','copy','-f','hash','-hash','sha256','pipe:1').decode().strip()[7:]


def compare(target,source):
    assert target.shape==source.shape
    a,b=target.astype(float).mean(axis=1),source.astype(float).mean(axis=1)
    return float((a*b).sum()/np.sqrt(np.square(a).sum()*np.square(b).sum()))


def check_memories(audio, master, key, start=0):
    # Use the same edit boundaries as foley.py, with each end independently
    # rounded to a sample. A03 starts partway through the source, A05 and
    # B26a start at its beginning. Compare each speaker in A05 separately.
    spans={
        'A03':[(2.409,3.408,3.875,5.11)],
        'A05':[(2.406,0,.11,2.23),(2.406,0,2.48,3.35)],
        'B26a':[(7.33,0,.11,2.23)]
    }.get(key,[])
    if key != 'A01':
        assert len(spans)==len(shorts[key]['cues']), '缺少回忆对白校验 '+key
    for cue,(dest,trim,a,b) in enumerate(spans):
        ref=master[round(a*rate):round(b*rate)]
        pos=start+round(dest*rate)-round(trim*rate)+round(a*rate)
        score=compare(audio[pos:pos+len(ref)],ref)
        print(key, cue+1, 'dialogue correlation',round(score,5))
        assert score>.94,(key,cue+1,score)


base=json.loads((media/'voices/original/index.json').read_text())
opening={'name':'差一点','file':base['film'],'master':base['reference'],'duration':15,
         'sha256':base['sha256'],'masterSha256':'8e11e0a3df2efd722f68361442bc5fdae0dc28eb46b56e8c9c0ac7366bbf119d'}
shorts=json.loads((media/'encore.json').read_text())
# The old four- and five-film links stay usable without changing the six
# chapters of the interactive player.
version=sys.argv[1] if len(sys.argv)>1 else '六'
ids={'四':('A03','A05','P09a'), '五':('A03','A05','A13','P09a'),
     '六':('A03','A05','A13','B26a','P09a')}[version]
program=[('A01',opening), *((i,shorts[i]) for i in ids)]
chapters=[';FFMETADATA1',f'title=晚风镇 · {version}场连映','comment=命中注定有限公司 · 原创动画及剪辑 · 含可灵和 ImageGen 生成素材']
concat=['ffconcat version 1.0']
md5,clips=[],[]
audio=[]
at=0
with tempfile.TemporaryDirectory(dir=out) as folder:
    tmp=Path(folder)
    for i, (key, entry) in enumerate(program):
        original=out/entry['master']
        embedded=media/entry['file']
        assert sha256(original.read_bytes()).hexdigest()==entry['masterSha256'], original
        assert sha256(embedded.read_bytes()).hexdigest()==entry['sha256'], embedded
        track=audio_hash(original)
        assert track==audio_hash(embedded)
        if key=='A01':
            assert track==base['audioSha256']
        duration=entry['duration']
        frames_in_clip=frames(original)
        pcm=samples(original)
        assert len(frames_in_clip)==duration*24 and len(pcm)==rate*duration
        assert np.isfinite(pcm).all() and .005<np.sqrt(np.mean(pcm**2)) and np.max(np.abs(pcm))<1
        if i:
            check_memories(pcm,audio[0],key)
        row=dict(id=key,name=entry['name'],file=original.name,at=at,duration=duration,frames=len(frames_in_clip),
                 audioSha256=track,masterSha256=entry['masterSha256'],embeddedSha256=entry['sha256'])
        clips.append(row)
        audio.append(pcm)
        md5.extend(frames_in_clip)
        # Remove nonvideo streams first. Otherwise priming in the first AAC
        # packet can push later pictures off the timeline during concatenation.
        ff('-i',original,'-map','0:v:0','-c:v','copy','-an',tmp/(key+'.mp4'))
        concat.extend(["file '"+key+".mp4'",f'duration {duration}'])
        chapters.extend(['[CHAPTER]','TIMEBASE=1/1000','START='+str(at*1000),
                         'END='+str((at+duration)*1000),'title='+entry['name']])
        at+=duration
    (tmp/'chapters.txt').write_text('\n'.join(chapters)+'\n',encoding='utf8')
    (tmp/'pictures.txt').write_text('\n'.join(concat)+'\n',encoding='utf8')
    original=np.concatenate(audio,axis=0)
    original.astype('<f4').tofile(tmp/'sound.pcm')
    combined=tmp/'program.mp4'
    target=out/f'晚风镇·{version}场连映·{at}秒·480p.mp4'
    keep=os.getenv('UNCHANGED_MASTERS')
    previous=Path(keep)/target.name if keep else None
    sound=['-i',previous] if keep else ['-f','f32le','-ar',rate,'-ac',2,'-i',tmp/'sound.pcm']
    codec=['-c:a','copy'] if keep else ['-c:a','aac','-b:a','320k']
    ff('-f','concat','-i',tmp/'pictures.txt',*sound,
       '-f','ffmetadata','-i',tmp/'chapters.txt','-map','0:v:0','-map','1:a:0','-map_metadata',2,
       '-map_chapters',2,'-c:v','copy',*codec,'-movflags','+faststart',combined)
    if keep:
        assert audio_hash(combined)==audio_hash(previous), '连映声音发生变化'
    assert len(md5)==at*24 and frames(combined)==md5, '连映版检测到画格变化'
    actual=samples(combined)
    assert actual.shape==original.shape
    for item in clips:
        a,b=rate*item['at'],rate*(item['at']+item['duration'])
        check_memories(actual,audio[0],item['id'],a)
        score=compare(original[a:b],actual[a:b])
        assert score>.985, (item['name'],score)
        item['compilationCorrelation']=round(score,6)
    covers={'A01':30,'A03':233,'A05':161,'A13':80,'B26a':36,'P09a':266}
    for k,entry in (program if version=='六' else []):
        t=covers[k]
        ff('-i',media/entry['file'],'-vf',f'select=eq(n\\,{t}),scale=544:306,setsar=1',
           '-frames:v',1,'-quality',92,media/'frames'/(k+'-cover.webp'))
    preview={**covers,'A03':233,'A05':161,'A13':164}
    select='+'.join(f"eq(n,{row['at']*24+preview[row['id']]})" for row in clips)
    grid={'四':'2x2','五':'5x1','六':'3x2'}[version]
    ff('-i',combined,'-vf',f"select='{select}',scale=576:324,setsar=1,tile={grid}:padding=4:margin=6:color=0xfff7e7",
       '-frames:v',1,'-q:v',2,out/f'晚风镇·{version}场预览.jpg')
    combined.chmod(0o644)
    combined.replace(target)
    audit=dict(film=target.name,frames=len(md5),duration=at,frameSize='848x480',rate=24,
               sha256=sha256(target.read_bytes()).hexdigest(),program=clips)
    if version=='六':
        (media/'screenings.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print(target,len(md5),'frames match',len(actual),'stereo frames')
