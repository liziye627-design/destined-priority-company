"""Offline intake of reviewed voice-only takes from Kling text_to_audio.

Usage: python3 -B tools/reels/import_kling.py review.json [--apply]
The review file is a local JSON list. Each row has tool, id, speaker, text,
voiceKey (a stable local alias for this actor), approved, file and sha256
of the source file. No provider credentials or private voice IDs are needed.
The default checks the proposed batch without writing to the project.
"""
from argparse import ArgumentParser
from pathlib import Path
from tempfile import TemporaryDirectory
import numpy as np
from kling_audio import MEDIA, PROD, SR, digest, ff, load, pcm, publish, save


def validate(row, jobs, locked):
    key = row['id']
    job = jobs.get(key)
    if not job or job['voice'] or job['status'] != '待可灵配音':
        raise ValueError('未找到待录台词或已有录音 '+key)
    if row['tool'] != 'text_to_audio' or row['approved'] is not True:
        raise ValueError('只导入对听通过的可灵纯音频 '+key)
    if row['text'] != job['text'] or row['speaker'] != job['speaker']:
        raise ValueError('台词或说话人不匹配 '+key)
    actor = job['actor']
    tag = row['voiceKey']
    if not isinstance(tag,str) or not tag.strip() or tag != locked.setdefault(actor,tag):
        raise ValueError('同一角色的声线代号不一致 '+actor)
    return job


def stage(row, job, base, folder):
    src = (base/row['file']).resolve()
    if not src.is_file() or src.suffix.lower() not in {'.mp3','.wav','.m4a','.flac'} or digest(src)!=row['sha256']:
        raise ValueError('源录音已变或不是单条音频 '+job['id'])
    name = job['id']+'.mp3'
    track = folder/name
    # Do not speed up speech or trim breath to squeeze it into a slot.
    ff('-protocol_whitelist','file','-i',src,'-vn','-map','0:a:0','-map_metadata','-1',
       '-ar',SR,'-ac','2','-c:a','libmp3lame','-b:a','192k',track)
    x = pcm(track)
    if not len(x) or not np.isfinite(x).all() or np.std(x) < .001 or np.max(np.abs(x)) >= 1:
        raise ValueError('空白、无效或削波 '+name)
    duration = len(x)/SR
    if job['limit'] is not None and duration > job['limit']+1/SR:
        raise ValueError(f"{name} 录音 {duration:.3f} 秒，分镜最多 {job['limit']} 秒")
    return dict(id=job['id'], speaker=job['speaker'], text=job['text'], actor=job['actor'],
                duration=round(duration,6), voiceKey=row['voiceKey'], tool='text_to_audio',
                approved=True, sha256=digest(track), sourceSha256=row['sha256'])


def ingest(review, apply=False, prod=PROD, media=MEDIA):
    ledger=media/'kling/approved.json'
    current=load(ledger) if ledger.exists() else []
    locked={x['actor']:x['voiceKey'] for x in current}
    existing={x['id'] for x in current}
    jobs={j['id']:j for j in load(prod/'可灵录音清单.json')['tasks']}
    rows=load(review)
    if not rows or not isinstance(rows,list):
        raise ValueError('需要逐句对听记录')
    incoming=[]
    with TemporaryDirectory() as tmp:
        folder=Path(tmp)
        for row in rows:
            job=validate(row,jobs,locked)
            key=job['id']
            if key in existing or (media/'kling/lines'/(key+'.mp3')).exists():
                raise ValueError('重复录音 '+key)
            existing.add(key)
            incoming.append(stage(row,job,review.parent,folder))
        if apply:
            for item in incoming:
                name=item['id']+'.mp3'
                publish(media/'kling/lines'/name,(folder/name).read_bytes())
            save(ledger,current+incoming)
    return incoming


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('review',type=Path)
    parser.add_argument('--apply',action='store_true')
    args=parser.parse_args()
    batch=ingest(args.review,args.apply)
    for entry in batch:
        print(entry['id'],entry['speaker'],entry['duration'],'s')
    print('已导入' if args.apply else '仅校验，未写入项目',len(batch))
