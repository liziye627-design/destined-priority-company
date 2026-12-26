"""Re-cut effects from Kling location tracks without touching the anime pictures."""
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from kling_audio import MEDIA, PROD, SR, Mix, digest, ff, load, packets, provenance, publish, save


def rustle(m, t, d, level, pan):
    # Alternate pressure and direction when the sheet comes back.
    stroke = round(t*21) % 4
    speed = [.405, -.48, .54, -.388][stroke]/d
    m.hit('swish', t, level*.62, pan, speed, 470, 6940, d*.15, d*.38)
    m.hit('brush', t+.015, level*[.38,.27,.43,.26][stroke], pan, .29/d, 660, 8500, .02, .076)


def trace(m, times, level=.046, pan=.17):
    for i, t in enumerate(times):
        d = min(.21, (times[i+1]-t)*.83) if i+1 < len(times) else .149
        velocity = [1, .67, .81, .58, .95][i % 5]
        m.hit('swish', t-.006, level*velocity*.49, pan, (.4 if i%2 else -.46)/d,
              1480, 7200, d*.28, d*.51)
        m.hit('brush', t, level*.22, pan, .21/d, 1120, 6260, d*.16, d*.44)


def A05():
    m = Mix(15)
    m.air(.042, 72, 1900, .89)
    m.hit('click', .928, .16, .29, .76)
    # The same quiet abrasion goes past the needle once per revolution.
    for i in range(15):
        t = .981 + .91*i
        m.hit('tap', t, .017 if i in (2,3,4,5) else .031, .12, 1.41, 865, 6700)
        m.hit('brush', t+.03, .012, .06, 1.04, 1070)
    m.talk(0, 3.39, 2.406)
    m.air(.058, 110, 6500, .85, 5.63, 14.94, -.19)
    m.hit('shutter', 6.17, .39, -.29)
    for i, (t, d) in enumerate([(7.43,.42),(8.46,.37),(9.13,.62),(9.86,.59),(11.08,.4)]):
        rustle(m, t, d, .066-.004*i, (-1)**i*.32)
    trace(m, [10.66,10.90,11.25,11.47,11.80,12.14,12.27,12.62,12.97,13.15,13.41])
    rustle(m, 13.825, .41, .05, .32)
    m.hit('heel', 14.37, .112, -.38)
    return m


def A03():
    m = Mix(15)
    m.air(.044, 86, 2700, .91)
    rustle(m, .025, .38, .073, .1)
    m.hit('tap', .388, .13, .22)
    trace(m, [.67,.826,1.092,1.211,1.498], .085, -.08)
    m.hit('step', 1.76, .107, .28, 1.22, 105)
    m.talk(3.408, 5.201, 2.409)
    for t, d, gain, pan in [(4.21,.655,.075,-.21),(6.92,.47,.033,.31),(8.94,.56,.037,-.15),
                            (10.5,.51,.087,-.28),(12.65,.51,.071,.39)]:
        rustle(m, t, d, gain, pan)
    m.hit('heel', 10.824, .109, .57, .87)
    for i, t in enumerate([13.08,13.48]):
        m.hit('metal', t, .14, .28-.28*i, 1.43+.16*i, 1370)
        m.hit('click', t+.025, .09, .13, 1.27, 320)
        for j in range(6):
            m.hit('tap', t+.12+.067*j, .063-.009*j, .16-.085*j, 1.47+.074*j, 1580)
        rustle(m, t+.897, .416, .056, -.39)
        m.hit('heel', t+.996, .173, -.45)
    return m


def P09a():
    m = Mix(12)
    m.air(.048)
    for k in range(2):
        sign = 2*k-1
        m.hit('step', .124+.24*k, .143, sign*.56)
        rustle(m, .22+.156*k, .84, .088, .6*sign)
        for j in range(5):
            t = .311+.15*k+.143*j+.007*j*j
            m.hit('click', t, .091 if j in (0,4) else .048, .53*sign, 1.03+.225*k+.024*j)
    m.hit('heel', 1.436, .199, 0, .91)
    for t, pan, speed in [(2.74,-.45,.96),(4.5,.29,1.14),(9.5,-.24,.9),(10.37,.21,1.09)]:
        k = 1 if t < 7 else .66
        m.hit('whiff', t-.697/speed, .101*k, pan, -.48*speed, 160, 4200, .30, .034)
        m.hit('sweep', t-.32, .145*k, pan, .46, 62, 1890, .16, .33)
        m.hit('click', t-.059, .22*k, pan, .49*speed)
        m.hit('hurry', t-.04, .091*k, pan, .73*speed, 185, 7590, .029, .68)
        for j in range(7):
            m.hit('metal' if j % 2 else 'tap', t+.085+j*.117, .074*k*(1-j*.115),
                  pan+.28*(-1)**j, 1.12*speed+.077*j, 1020)
    for t in (6.17,8.97):
        rustle(m, t-.435, .48, .059, .39)
        m.hit('heel', t-.056, .19, .22)
        m.hit('tap', t, .063, .18, 1.24)
    return m


def A13():
    m = Mix(12)
    m.air(.064, 55, 3800, .87)
    m.air(.057, 63, 960, .61, 1.95, 9.17, .24)
    for t,d,g,pan in [(.19,.61,.034,-.28),(.85,.32,.056,.06),(1.18,.62,.117,-.09),
                      (1.84,.27,.066,-.27),(2.54,.49,.059,.3),(4.78,.41,.059,.08),
                      (5.32,.43,.072,.33),(5.67,.66,.105,.16),(6.41,.21,.049,.28),
                      (7.36,.47,.073,.32),(7.74,.48,.038,.12)]:
        rustle(m, t, d, g, pan)
    for t, level, pan in [(1.73,.128,-.12),(3.32,.11,.13),(3.935,.04,.13),(7.74,.109,.23)]:
        m.hit('tap', t-.027, level, pan, .84)
    # Let the rush pass right to left, across the bus window.
    m.air(.11, 45, 580, .49, 7.94, 11.98, -.17)
    m.hit('sweep', 8.005, .154, .33, .307, 53, 840, .15, .47)
    m.hit('sweep', 8.767, .18, -.14, .21, 48, 604, .49, .64)
    m.hit('shore', 9.051, .126, -.34, .335, 41, 720, .76, .88)
    for t,k,pan in [(2.06,.119,-.41),(2.19,.067,-.32),(8.45,.107,.4),(8.59,.082,.33),
                    (9.74,.055,-.15),(10.37,.048,-.61)]:
        m.hit('heel', t-.08, k, pan, .69, 60, 2370)
    return m


def B26a():
    m = Mix(15)
    m.air(.05, 99, 7200, 1.05, 0, 4.72, .28)
    m.air(.042, 77, 2560, .78, 4.3, 15, -.18)
    for t,d,g,pan in [(.28,.85,.068,-.41),(1.81,.47,.035,.39),(3.98,.37,.052,.2),
                      (4.61,.44,.027,.36),(5.91,.58,.052,.16),(6.4,.61,.076,.06),
                      (7.15,.73,.036,.27),(8.025,.76,.027,.03),(10.12,.45,.04,-.19),
                      (11.27,.6,.023,.29),(13.035,.45,.072,-.36)]:
        rustle(m, t, d, g, pan)
    for t,k,pan in [(1.03,.113,-.41),(1.205,.058,.27),(4.192,.073,.28),(4.49,.05,-.45),
                    (7.02,.11,.14),(9.14,.042,-.07),(13.532,.077,-.36)]:
        m.hit('tap', t-.047, k, pan, .74)
    trace(m, [2.485,2.624,2.779,2.988,3.122,3.334,3.529,3.691], .052, -.12)
    m.talk(0, 2.406, 7.33)
    return m


mixes = dict(A03=A03, A05=A05, A13=A13, B26a=B26a, P09a=P09a)


def remux(folder, key, meta):
    # The picture streams, subtitles and cut boundaries may not change.
    index = meta[key]
    src, dest = MEDIA/index['file'], PROD/'成片'/index['master']
    if digest(src) != index['sha256'] or digest(dest) != index['masterSha256']:
        raise ValueError('画面已改，检查后再合成 ' + key)
    embedded, master = folder/(key+'-new.mp4'), folder/(key+'-sub.mp4')
    track = folder/(key+'.wav')
    for a,b,part in [(src, embedded, track), (dest, master, embedded)]:
        sound = ['-c:a','copy'] if part == embedded else ['-c:a','aac','-b:a','224k']
        ff('-i', a, '-i', part, '-map','0:v:0', '-map','1:a:0', '-c:v','copy', *sound,
           '-movflags','+faststart','-metadata','comment=命中注定有限公司 · 可灵原声剪辑 · ImageGen 原画与原创动画', b)
        if packets(a, 'v') != packets(b, 'v'):
            raise ValueError('视频流变动 ' + key)
        ff('-xerror','-i', b,'-f','null','-')
    if packets(embedded) != packets(master):
        raise ValueError('母版声音不匹配 ' + key)
    index.update(sha256=digest(embedded), masterSha256=digest(master), audioSource='kling-edit',
                 audioSha256=packets(embedded))
    publish(src, embedded.read_bytes())
    publish(dest, master.read_bytes())


if __name__ == '__main__':
    publish_mix = sys.argv[1] == '--remux'
    with TemporaryDirectory() as temp:
        folder = Path(temp if publish_mix else sys.argv[1])
        folder.mkdir(exist_ok=True, parents=True)
        ledger = provenance()
        ledger['mixes'] = {}
        meta = load(MEDIA/'encore.json')
        for key in sys.argv[2:] or list(mixes):
            mix = mixes[key]()
            if len(mix.x) != meta[key]['duration']*SR:
                raise ValueError('音轨不等长 ' + key)
            mix.wav(folder/(key+'.wav'))
            print(key, round(abs(mix.finish()).max(), 4), flush=True)
            ledger['mixes'][key] = mix.events
            if publish_mix:
                remux(folder, key, meta)
                save(MEDIA/'encore.json', meta)
        if publish_mix and set(ledger['mixes']) == set(mixes):
            save(MEDIA/'kling/films.json', ledger)
