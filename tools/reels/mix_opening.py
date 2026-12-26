"""Mix only recordings already made for this scene. PCM times are in seconds.
Piecewise edits keep production breaths and reverb tails. No pitch or speed shift.
"""
import numpy as np

SR = 44100
FPS = 24


def tr(x, a, b):
    return x[round(SR*a):round(SR*b)]


def fade(n, left=.045, right=None):
    i = np.arange(n)
    ramp = np.minimum(i/(SR*left), i[::-1]/(SR*(right or left)))
    return np.sin(np.minimum(1, ramp)*np.pi/2)[:, None]**2


def lay(y, x, start, gain=1., a=.045, b=None, pan=0, replace=False):
    i = round(SR*start)
    z = y[i:i+len(x)]
    f = fade(len(z), a, b)
    if replace:
        z *= 1 - f
    z += x[:len(z)] * f * gain * np.array([1-pan, 1+pan])


def ambience(second, seconds):
    # Wind between the girl's reaction and the boy turning away. Crossfade
    # between two perspectives; no words or music in either region.
    x = tr(second, 11.41, 13.48)
    step = len(x)-round(.19*SR)
    y = np.zeros((SR*seconds, 2))
    for i in range(0, len(y), step):
        n = min(len(y)-i, len(x))
        y[i:i+n] += x[:n]*fade(n, .19)
    return y


def correct_consonant(x):
    # Restore the ch in 橱窗 from the same off-screen actor's previous
    # syllable 橱, leaving the vowel, pitch and syllable length untouched.
    y = x.copy()
    source = tr(x, 9.582, 9.645)
    dst = tr(y, 9.706, 9.767)
    t = np.linspace(0, len(source)-1, len(dst))
    fixed = np.column_stack([np.interp(t, np.arange(len(ch)), ch) for ch in source.T])
    blend = fade(len(dst), .006)
    dst[:] = dst*(1-.93*blend) + fixed*blend*1.63
    return y


def finish(y):
    # Remove DC and inaudible low-end rumble. Use one linked gain across
    # both channels; the quiet invitation must remain quieter than the shout.
    f = np.fft.rfftfreq(len(y), 1/SR)
    band = (1 + (49/np.maximum(f, 1))**6)**-.5
    y = np.fft.irfft(np.fft.rfft(y, axis=0)*band[:, None], n=len(y), axis=0)
    y *= fade(len(y), .022, .1)
    return y * min(1.05, .83/max(np.abs(y).max(), 1e-6))


def long_mix(first, second, *, alternate=False):
    # Keep the second performance on its own mouth clock, excluding its
    # one-frame slate. The bridge opens under Lin's off-screen call.
    offset = 1/FPS
    track = correct_consonant(second)
    end = round(offset*SR) + 20*SR
    y = np.pad(track[round(offset*SR):end], ((0, max(0, end-len(track))), (0, 0)))
    if alternate:
        return finish(y)
    # A small ferry horn behind the call and the movement of a leather
    # clasp offscreen, lifted from the original riverside sound.
    lay(y, tr(first, .54, 1.455), .003, .46, .17, .29, -.18)
    # Retain the hesitation and inhalation before the gentler invitation.
    lay(y, tr(first, 3.89, 5.22), 5.725, .76, .075, .145, .044, True)
    lay(y, tr(first, 5.44, 6.53), 6.865, .66, .10, .14, -.16)
    # The classmate stands just outside the shot and speaks to both of them.
    for a, b, amp, pan in [(.12,3.08,1.02,.045), (3.68,4.76,.98,-.066),
                            (7.26,10.16,.91,-.094), (10.185,11.38,.95,.047),
                            (13.71,16.54,1.02,-.077)]:
        z = tr(y, a, b)
        z *= 1 + fade(len(z), .075)*(amp*np.array([1-pan, 1+pan])-1)
    # Crowd footfalls, then quiet air, before the single shutter.
    lay(y, tr(first, 11.98, 13.13), 16.06, .42, .15, .24, .13)
    lay(y, tr(first, 13.62, 14.73), 17.43, .48, .1, .24, -.14)
    lay(y, tr(first, .03, .68), 19.38, .51, .09, .22)
    return finish(y)


def short_mix(first, second):
    # Separate edit for the 15s player. Use the shorter natural reads,
    # shorten spaces between turns rather than accelerating the actors.
    k = correct_consonant(second)
    y = ambience(k, 15)
    def take(x, a, b, at, gain=1., pan=0, attack=.035, release=.06):
        lay(y, tr(x,a,b), at, gain, attack, release, pan, True)
    take(first, 1.302, 2.654, .008, .89, .04, .105, .08)
    take(k, 2.164, 3.101, 1.295, 1.0, .04)
    take(k, 3.691, 4.81, 2.355, .99, -.056)
    take(k, 4.985, 5.553, 3.415, .94)
    take(first, 3.85, 5.162, 3.891, .81, .045)
    lay(y, tr(first,5.50,6.40), 4.978,.58,.12,.08,-.16)
    # Long connected take: the classmate finishes, Lin interrupts and
    # hides her face. The small breath that follows is part of her answer.
    take(k, 7.29, 11.43, 5.087, .93, -.02)
    take(k, 13.49, 16.635, 9.367, .99, -.066)
    lay(y, tr(first, 11.95, 13.13), 12.21, .5, .22, .22, .08)
    lay(y, tr(k, 16.48, 18.555), 12.26, .62, .22, .2, -.09)
    take(k, 19.007, 19.973, 14.08, .91, -.014)
    return finish(y)
