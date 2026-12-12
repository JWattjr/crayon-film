"""Night Shift. A nine-second miniature in D for felt, brass and glass."""
from pathlib import Path
import wave
import numpy as np

sr = 48000
n = 9 * sr
rng = np.random.default_rng(91)
out = np.zeros((n,2))
tau = 2*np.pi
def pitch(note):
    return 440 * 2**((note-69)/12)
def clock(seconds):
    return np.arange(int(seconds*sr))/sr
def place(at, x, gain=1., pan=0.):
    i = round(at*sr)
    if i >= n: return
    x = x[:n-i]
    out[i:i+len(x)] += x[:,None]*gain*np.sqrt([(1-pan)/2,(1+pan)/2])
def soft(t, a, b, attack, release):
    return np.minimum(1,np.maximum(0,(t-a)/attack))**1.5 * np.minimum(1,np.maximum(0,(b-t)/release))**1.5
def air(t, width):
    x = rng.standard_normal(len(t))
    y = np.convolve(x, np.ones(width), mode='same')/np.sqrt(width)
    return y

# Slow swells and the paddle's muffled heartbeat.
t = clock(9)
for side in [-.68,.68]:
    sea = air(t,77)-.35*air(t,450)
    place(0, sea*(.55+.23*np.cos(3*t+side)+.15*np.cos(t*4.83)),.021,side)
for at in np.arange(.08,7.99,.292):
    t = clock(.43)
    water = (.62*air(t,210)+.39*air(t,27))*soft(t,0,.4,.039,.338)
    place(at, water, .04*np.interp(at,[0,3,5,8],[1,.48,.21,.26]),-.32)

def strike(start, midi, level, pan, length=1., glass=False):
    t = clock(length*2.7)
    f = pitch(midi)
    z = tau*f*t + .18*np.sin(23*t)*np.exp(-t*6)
    x = np.sin(z)+.31*np.sin(z*2.003)*np.exp(-6*t)
    x += (.237 if glass else .147)*np.sin(z*(3.019 if glass else 3.972))*np.exp(-9*t)
    x += .08*np.sin(z*5.19)*np.exp(-20*t)
    x *= (1-np.exp(-290*t))*np.exp(-2.9*t/length)
    place(start,x,level,pan)
    place(start+.132,x,level*.142,-pan)
    place(start+.273,x,level*.071,pan*.7)
def chord(at, notes, length):
    t = clock(length)
    x = np.zeros(len(t))
    for j,p in enumerate(notes):
        z = tau*t*pitch(p)
        x += (np.sin(z)+.61*np.sin(z*1.003)+.164*np.sin(z*2.001))*(.9+.1*np.cos((5+j)*t))
    place(at, x*soft(t,0,length,.30,.53),.034,.02)
    strike(at,notes[0]-12,.201,.11,1.51)

chord(.044,[50,57,66],2.22)
chord(1.837,[47,54,62],1.967)
chord(3.678,[43,50,59],2.10)
chord(5.432,[45,52,62],1.55)
chord(6.796,[50,57,66],2.196)
for i,p in enumerate([66,69,74,73,69,66,64]):
    strike(.103+.448*i,p,.209 if i%2==0 else .144,(-1)**i*.3,.99)
for at, note, length in [(3.203,62,.34),(3.772,69,.439)]:
    t = clock(length)
    z = tau*pitch(note)*(t-.0048*(1-np.exp(-t*44))-.019*(t/length)**7*length)
    x = np.sin(z)+.323*np.sin(z*2.004)+.174*np.sin(z*3)+.25*np.sin(z*1.499)
    x += air(t,9)*.067
    x *= soft(t,0,length,.062,.148)
    place(at,x,.203,-.28)
    place(at+.186,x,.043,.53)
    place(at+.386,x,.015,.68)
for i,p in enumerate([71,74,78]):
    strike(4.24+i*.201,p,.151,.45,.46)
strike(4.974,69,.075,.33,.21)
for i,p in enumerate([74,76,81,86,90]):
    strike(5.437+.113*i,p,.175-i*.014,.43-i*.196,1.433,True)
for i,p in enumerate([78,76,74,69,74]):
    strike(6.361+i*.225,p,.158,-.25,.99)
strike(7.26,62,.194,.21,1.54)
strike(7.472,81,.094,.4,1.25,True)
strike(8.111,86,.049,.32,.83,True)
for delay in [.037,.078,.125,.181,.225,.333]:
    k=round(delay*sr)
    out[k:] += .075*out[:-k,::-1]
out *= soft(clock(9),0,9,.048,.421)[:,None]
out = np.tanh(1.077*out)
out *= .777/np.max(np.abs(out))
with wave.open(str(Path("mix.wav")), "wb") as wav:
    wav.setparams((2,2,sr,n,'NONE','not compressed'))
    wav.writeframes((32767*out).astype('<i2').tobytes())
