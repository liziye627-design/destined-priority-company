"""Sound editing from the two verified Kling location tracks. No synthesis."""
from functools import lru_cache
from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
MEDIA = ROOT / 'media/reels'
PROD = ROOT / 'dist/剧场制片'
SR = 44100


def load(p):
    return json.loads(p.read_text(encoding='utf8'))


def publish(p, content):
    p.parent.mkdir(exist_ok=True, parents=True)
    with tempfile.NamedTemporaryFile(dir=p.parent, delete=False) as f:
        f.write(content)
    part = Path(f.name)
    part.chmod(0o644)
    part.replace(p)


def save(p, data):
    publish(p, (json.dumps(data, ensure_ascii=False, indent=2) + '\n').encode())


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def ff(*args, payload=None):
    return subprocess.check_output([os.environ.get('FFMPEG', 'ffmpeg'), '-nostdin', '-v', 'error', '-y',
                                    *map(str, args)], input=payload)


def packets(file, stream='a'):
    return ff('-i', file, '-map', f'0:{stream}:0', '-c', 'copy', '-f', 'hash',
              '-hash', 'sha256', '-').decode().strip().split('=')[1]


def pcm(file):
    return np.frombuffer(ff('-i', file, '-vn', '-ar', SR, '-ac', 2,
                            '-f', 'f32le', '-'), '<f4').reshape(-1, 2).astype(float)


sources = {
    'river': (MEDIA / 'A01-15-480.mp4', load(MEDIA / 'voices/original/index.json')['sha256'])
}
for entry in load(MEDIA / 'delivery_manifest.json')['tasks']:
    n = entry['attempt']
    sources[n] = (PROD / f'可灵源片/官方无角标导出/A01-take{n}.mp4', entry['cleanSha256'])


@lru_cache(None)
def take(key):
    path, expected = sources[key]
    if digest(path) != expected:
        raise ValueError('可灵原片变动 ' + str(path))
    return pcm(path)


# Clean cuts listened to at both boundaries. No words in these ranges.
cuts = {
    'wind': (2, 11.460, 12.054),
    'air': (2, 12.825, 13.462),
    'shore': (1, 13.936, 14.932),
    'swish': (2, 18.572, 19.012),
    'sleeve': (2, 12.328, 12.677),
    'brush': (2, 16.559, 16.785),
    'sweep': (2, 17.205, 17.555),
    'whiff': (1, 13.130, 13.473),
    'hurry': (1, 12.028, 12.895),
    'shutter': (2, 19.321, 19.925),
    'metal': (2, 19.390, 19.551),
    'click': (1, 5.977, 6.139),
    'step': (2, 16.942, 17.137),
    'heel': (2, 18.210, 18.446),
    'tap': (1, 13.655, 13.822),
    'horn': (1, .649, 1.393),
}


def section(key, a, b):
    return take(key)[round(a*SR):round(b*SR)]


def fade(x, a, b):
    # Equal-amplitude splice on correlated location beds.
    i = np.arange(len(x))
    ramp = np.minimum(i / max(1, SR*a), i[::-1] / max(1, SR*b))
    return x * np.sin(np.minimum(1, ramp) * np.pi / 2)[:, None]**2


@lru_cache(256)
def sample(name, speed=1, low=55, high=15500):
    raw = section(*cuts[name])
    if speed != 1:
        pos = np.linspace(0, len(raw)-1, round(len(raw)/abs(speed)))
        raw = np.stack([np.interp(pos, np.arange(len(c)), c) for c in raw.T], axis=1)
        if speed < 0:
            raw = raw[::-1]
    hz = np.fft.rfftfreq(len(raw), 1/SR)
    eq = ((1+(low/np.maximum(hz, 1))**6)*(1+(hz/high)**6))**-.5
    x = np.fft.irfft(np.fft.rfft(raw, axis=0)*eq[:, None], n=len(raw), axis=0)
    x = fade(x, .003, .016)
    peak = np.max(np.abs(x))
    if peak < 1e-5:
        raise ValueError('空采样 ' + name)
    return x/peak


class Mix:
    def __init__(self, seconds):
        self.x = np.zeros((round(SR*seconds), 2))
        self.events = []

    def place(self, x, at, gain, pan=0):
        start = round(SR*at)
        if start < 0 or start >= len(self.x):
            raise ValueError(at)
        dst = self.x[start:start+len(x)]
        dst += x[:len(dst)]*gain*np.sqrt([1-pan, 1+pan])

    def hit(self, name, at, gain, pan=0, speed=1, low=55, high=15500, attack=.004, release=.04):
        self.events.append([name, round(at, 4), round(gain, 5), round(pan, 4), round(speed, 5),
                            low, high, attack, release])
        self.place(fade(sample(name, speed, low, high), attack, release), at, gain, pan)

    def air(self, level=.039, low=55, high=4900, speed=1, at=0, end=None, pan=0):
        end = min(len(self.x)/SR, end or len(self.x)/SR)
        self.events.append(['bed', at, end, level, pan, speed, low, high])
        room = np.zeros((round(SR*(end-at)), 2))
        i = j = 0
        while i < len(room):
            name, k = [('wind', 1), ('air', .95), ('wind', -.86), ('air', -1.04)][j % 4]
            part = sample(name, speed*k, low, high)
            n = min(len(room)-i, len(part))
            cross = min(.21, len(part)/SR*.27)
            room[i:i+n] += fade(part[:n], cross, cross)
            i += len(part)-round(cross*SR)
            j += 1
        self.place(fade(room, .12, .32), at, level, pan)

    def talk(self, a, b, at):
        # Only the approved fifteen-second master. No pitch or timing change.
        self.events.append(['river', at, a, b])
        self.place(fade(section('river', a, b), .017, .049), at, 1)

    def finish(self):
        x = fade(self.x, .006, .077)
        peak = np.max(np.abs(x))
        if not np.isfinite(peak) or peak < .001:
            raise ValueError(peak)
        return x * min(1, .88/peak)

    def wav(self, file):
        with wave.open(str(file), 'wb') as f:
            f.setparams((2, 2, SR, 0, 'NONE', 'not compressed'))
            f.writeframes(np.rint(self.finish()*32767).astype('<i2').tobytes())

    def mp3(self, file):
        with tempfile.TemporaryDirectory() as t:
            p = Path(t) / 'track.mp3'
            ff('-f', 'f32le', '-ar', SR, '-ac', 2, '-i', '-', '-map_metadata', -1, '-codec:a',
               'libmp3lame', '-b:a', '128k', p, payload=self.finish().astype('<f4').tobytes())
            # A short final packet can retain up to 47 samples of encoder
            # padding (under 1.1 ms). Never accept a truncated clip.
            decoded = pcm(p)
            extra = len(decoded)-len(self.x)
            if not 0 <= extra <= 47 or (extra and np.max(np.abs(decoded[-extra:])) > .001):
                raise ValueError('采样数变化 ' + str(file) + ' ' + str(extra))
            publish(file, p.read_bytes())


def provenance():
    return dict(sources={str(k): {'file': f.name, 'sha256': s} for k, (f, s) in sources.items()},
                cuts=cuts, sampleRate=SR, source='kling-edit',
                structure={'hit': 'name,at,peak,pan,speed,lowHz,highHz,fadeIn,fadeOut',
                           'bed': 'bed,at,end,peak,pan,speed,lowHz,highHz',
                           'river': 'river,at,in,out'})
