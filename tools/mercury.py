# tools/mercury.py — builds solar-system/mercury/ from USGS originals. First: download the DEM to ./dem.tif
#   https://asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/Mercury_Messenger_USGS_DEM_Global_665m_v2.tif   (pip install rasterio requests pillow numpy; 530 MB, kept out of the repo)
import rasterio,requests,sys,numpy as np,time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
H='https://asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/Mercury_MESSENGER_MDIS_Basemap_LOI_Mosaic_Global_166m.tif'
with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'):
  d=rasterio.open('/vsicurl/'+H);g=lambda y:int(d.tags(1,ns='TIFF',bidx=1).get(f'BLOCK_OFFSET_0_{y}',0)) if 0 else int(d.get_tag_item(f'BLOCK_OFFSET_0_{y}','TIFF',1))
  o0,o1,oL=g(0),g(1),g(46079)
print(o0,o1-o0,(oL-o0)/46079,flush=True);W=92160;K=3;N=2048;st=46080/N
out=np.zeros((N,W),np.float32);S=requests.Session();S.mount('https://',requests.adapters.HTTPAdapter(pool_maxsize=24,max_retries=4));t=time.time()
def f(i):
  y=int((i+.5)*st)-1;r=S.get(H,headers={'Range':f'bytes={o0+y*W}-{o0+(y+K)*W-1}'},timeout=40);a=np.frombuffer(r.content,np.uint8).reshape(K,W);m=a>0;out[i]=(a.sum(0)/np.maximum(1,m.sum(0)))
with ThreadPoolExecutor(24) as p:list(p.map(f,range(N)))
print(time.time()-t)
np.save('loi.npy',out.astype(np.uint8));Image.fromarray(out.astype(np.uint8)).resize((4096,2048),Image.BOX).save('loi.png')

import numpy as np,os
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../solar-system/mercury/');os.makedirs(O,exist_ok=True)
def lonsm(b,base=.8,k0=0):
  h,w=b.shape;k=np.fft.rfftfreq(w);c=np.cos((.5-(np.arange(h)+.5)/h)*np.pi);s=base*np.sqrt(1/c**2-1)
  return np.fft.irfft(np.fft.rfft(b,axis=1)*np.exp(-2*np.pi**2*(k[None]*s[:,None])**2),n=w,axis=1)
a=np.asarray(Image.open('loi.png')).astype(float);h,w=a.shape
med=np.median(a[300:-300]);print('med',med,a.std())
lat=90-(np.arange(h)+.5)*180/h
a=np.clip(a,med*.45,med*2.2);a=lonsm(a)
rm=a.mean(1);ref=np.median(rm[300:-300])
t=np.clip((abs(lat)-66)/16,0,1);t=t*t*(3-2*t)
row=(1-t)*0+t*(ref-rm)            # poles: even brightness,
c=.72*(1-.75*t)                    # and softer (their long shadows come from the relief instead)
b=(a-rm[:,None])*c[:,None]+(rm*(1-t)+ref*t-ref)[:,None]*.72
v=np.clip(118*(1+b/ref),0,255).astype('uint8')
im=Image.fromarray(v);im.save(O+'color-4k.jpg',quality=84);im.resize((2048,1024),Image.LANCZOS).save(O+'color-2k.jpg',quality=84)
import rasterio
d=rasterio.open('dem.tif').read(1).astype(np.float32);print('dem',d.min(),d.max(),(d==-32768).sum(),d.std())
d[d==-32768]=0
def red(W):
  H=W//2;return np.asarray(Image.fromarray(d).resize((W,H),Image.BOX)).astype(float)
for W,n in((2560,'normal-2k.jpg'),(1024,'normal-1k.jpg')):
  z=lonsm(red(W),1.0);H=W//2;R=2439.4e3*1.0;c=np.maximum(.005,np.cos((.5-(np.arange(H)+.5)/H)*np.pi))
  s=.001 if d.std()<20 else 1
  gx=(np.roll(z,-1,1)-np.roll(z,1,1))/(2*2*np.pi*R*c[:,None]/W);p=np.pad(z,((1,1),(0,0)),'edge');gy=(p[:-2]-p[2:])/(2*np.pi*R/H)
  nx,ny=-4*gx,-4*gy;q=1/np.sqrt(nx*nx+ny*ny+1);print(n,nx.std(),ny.std(),[round(nx[int(H*f):int(H*f)+H//20].std(),3) for f in(0,.1,.5,.9,.95)])
  Image.fromarray(np.stack([nx*q,ny*q,q],-1).__mul__(127.5).__add__(128).clip(0,255).astype('uint8')).save(O+n,quality=85,subsampling=0)
