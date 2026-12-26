"""Theatre clues and button feedback, edited only from verified Kling recordings."""
from kling_audio import MEDIA, Mix, SR, digest, provenance, save

out = MEDIA/'foley'
out.mkdir(parents=True, exist_ok=True)
index, ledger = {}, provenance()
ledger['mixes'] = {}


def export(key, title, mix, kind='scene'):
    file = out/(key+'.mp3')
    mix.mp3(file)
    index[key] = dict(title=title, duration=len(mix.x)/SR, source='kling-edit',
                      kind=kind, sha256=digest(file))
    ledger['mixes'][key] = mix.events


def horn(m, t):
    m.hit('horn', t, .135, -.16, .69, 95, 1290, .102, .19)
    m.hit('horn', t+.74, .086, .21, -.69, 95, 1270, .156, .48)


for key, title in [('ferry','门口的轮渡'),('fan','旧风扇'),('counter','面馆柜台')]:
    m = Mix(10)
    m.air(.052 if key != 'fan' else .092, 63, 560 if key == 'fan' else 4460, .96)
    m.hit('click', .109, .119)
    m.hit('tap', 9.72, .121)
    if key == 'ferry':
        horn(m, 2.47)
        m.hit('swish', 1.17, .036, -.34, .35)
        m.hit('sweep', 7.38, .057, .33, .37)
    elif key == 'fan':
        for t in [.65, 2.22, 3.81, 5.24, 6.88, 8.48]:
            m.hit('wind', t, .072, -.24, .49, 74, 2190, .35, .62)
            m.hit('sleeve', t+.42, .047, -.39, .79, 217, 2890, .068, .13)
            m.hit('tap', t+.67, .03, -.3, .56)
    else:
        for t in [.6,.94,6.02,6.36]:
            m.hit('click', t-.028, .159, .3, .84)
        for t in [1.75,1.96,3.67,4.98,5.21,7.32,8.59,9.12]:
            m.hit('metal', t, .137, -.39, 1.21)
            m.hit('tap', t+.086, .087, -.27)
        for t in [2.33,4.04,7.79]:
            m.hit('swish', t, .075, .34, .71)
            m.hit('heel', t+.44, .154, .21)
    export(key, title, m)


def room(d):
    m = Mix(d)
    m.air(.039, 95, 2970)
    return m


m = room(3.68)
horn(m, .445)
export('boat', '听筒里的船笛', m)
m = room(3.9)
for t, speed in [(.35,1.12),(1.52,1.07),(2.69,1.14)]:
    m.hit('click', t-.025, .275, .16, speed)
    m.hit('tap', t+.065, .061, .03, 1.16)
export('bird', '三下啄木声', m)
m = room(2.3)
m.hit('click', .301, .282, -.14, .59, 55, 1360)
m.hit('click', .592, .229, -.14, .64, 55, 1360)
export('knock', '暗房门外', m)
m = room(2.3)
m.hit('sleeve', .397, .081, .29, .67)
m.hit('click', .86, .202, .23, 1.14, 340)
m.hit('tap', .938, .093, .23, .98)
export('hinge', '听筒那头的一声轻响', m)
m = room(2.3)
m.hit('metal', .49, .207, -.34, 1.07)
m.hit('metal', .57, .209, .34, 1.34)
m.hit('swish', .476, .105, .14, .31, 1530, 9010, .026, .91)
export('fizz', '两个瓶盖', m)
for key, title in [('stool', '窗边的矮凳和筷套'), ('return', '同一张矮凳')]:
    m = room(3.7)
    for a,b in [(.26,.88),(.97,1.89)]:
        m.hit('sweep', a, .103, -.31, .35/(b-a), 110)
        m.hit('brush', a+.02, .084, -.19, .226/(b-a), 390)
        m.hit('heel', b-.069, .159, .16, .81)
    if key == 'stool':
        for t in (2.38,2.79):
            m.hit('swish', t, .067, .38, 1.29, 560)
            m.hit('tap', t+.22, .082, .23, 1.17)
    export(key, title, m)
m = room(2.9)
for start in (.33, 1.41):
    for i in range(8):
        m.hit('metal', start+.069*i, .103, .12, 1.22+.19*(i%2), 710)
m.hit('click', 2.19, .157, 0, .704)
export('ring', '座机铃声', m)

# Small reusable clips for the interactive controls, without a synthesizer.
for key, title, duration, events in [
    ('snap','快门',.65,[('shutter',.015,.61,1)]),
    ('tap','轻触',.18,[('tap',.009,.29,1.21)]),
    ('latch','扣合',.33,[('click',.005,.39,1),('metal',.072,.19,1.34)]),
    ('step','脚步',.31,[('step',.005,.279,1.04)]),
    ('page','翻页',.46,[('swish',.002,.18,1.07),('brush',.067,.117,.93)]),
    ('rush','风掠过',.59,[('sweep',.011,.22,.65)]),
    ('drop','落下',.45,[('heel',.002,.348,.73),('tap',.127,.159,.81)]),
    ('spark','轻快的回应',.59,[('whiff',.014,.17,1.18),('tap',.27,.156,1.4)]),
    ('metal','金属轻响',.21,[('metal',.007,.24,.99)]),
    ('breeze','江边的风',1.37,[('wind',.01,.084,.55),('swish',.24,.109,.43)]),
    ('distant','远处的船',1.59,[('horn',.008,.143,.74),('horn',.685,.084,-.86)]),
]:
    m = Mix(duration)
    for name, t, gain, speed in events:
        m.hit(name, t, gain, 0, speed, attack=.08 if key in ('breeze','distant') else .004,
              release=.24 if key in ('breeze','distant') else .055)
    export(key, title, m, 'control')
save(out/'index.json', index)
save(MEDIA/'kling/effects.json', ledger)
print(len(index), 'Kling edits', round(sum(x['duration'] for x in index.values()), 2), 's')
