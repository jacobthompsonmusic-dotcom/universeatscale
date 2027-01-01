# tools/moon_normals.py — evens out the Moon relief toward the poles (run ONCE on maps fresh from the DEM; the files in solar-system/moon/ are already done)
import sys,os
import numpy as np
from PIL import Image
D=sys.argv[1]
def smooth(f,out,base=0.8):
  a=np.asarray(Image.open(f).convert('RGB')).astype(float)-127.5;h,w=a.shape[:2];k=np.fft.fftfreq(w)
  lat=(0.5-(np.arange(h)+.5)/h)*np.pi;s=base*np.sqrt(np.maximum(0,1/np.cos(lat)**2-1))
  G=np.exp(-2*np.pi**2*k[None]**2*s[:,None]**2)[...,None]
  b=np.fft.ifft(np.fft.fft(a,axis=1)*G,axis=1).real
  n=np.linalg.norm(b,axis=2,keepdims=True);b=b/n*127.5
  Image.fromarray(np.clip(b+127.5+.5,0,255).astype('uint8')).save(out,quality=92,subsampling=0);return b
import sys,os
for n in('normal-2k.jpg','normal-1k.jpg'):
  smooth(D+n,sys.argv[2]+n);print(os.path.getsize(D+n),os.path.getsize(sys.argv[2]+n))
