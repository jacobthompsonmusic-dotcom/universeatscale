# Builds sky/mw16_0.jpg, mw16_1.jpg (then mw8k/mw2k by downsampling) from NASA SVS 4851 starmap_2020_16k_gal.exr:
# linear -> gamma 2.2, luminance histogram-matched to the old ESO photo (gcurve.npy), chroma x0.75. Run: python3 make.py 0.75 full 84
import numpy as np, sys, os
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
os.chdir('/tmp/esoMW')
a=np.load('star16.npy',mmap_mode='r'); W=np.array([.2126,.7152,.0722],np.float32)
src,dst=np.load('gcurve.npy'); SAT=float(sys.argv[1]); mode=sys.argv[2]
def proc(t):
  t=np.power(np.clip(t,0,1),1/2.2); L=t@W; T=np.interp(L,src,dst).astype(np.float32)
  k=np.minimum(np.where(L>1e-5,T/np.maximum(L,1e-5),0),4)[...,None]
  return np.clip(T[...,None]+(t-L[...,None])*SAT*k,0,1)
if mode=='crop':
  o=proc(np.array(a[3800:4400,8900:9700],np.float32)); Image.fromarray((o*255+.5).astype(np.uint8)).save('n_crop.jpg',quality=92)
  ov=proc(np.asarray(Image.fromarray(np.zeros((1,1),np.uint8))) if False else np.stack([np.asarray(Image.fromarray(np.ascontiguousarray(a[::4,::4,i])).resize((1600,800),Image.BOX)) for i in range(3)],-1))
  Image.fromarray((ov*255+.5).astype(np.uint8)).save('n_ov.jpg',quality=90)
else:
  q=int(sys.argv[3])
  for i in range(2):
    o=proc(np.array(a[:,i*8192:(i+1)*8192],np.float32)); Image.fromarray((o*255+.5).astype(np.uint8)).save(f'mw16_{i}.jpg',quality=q,optimize=True,progressive=True)
