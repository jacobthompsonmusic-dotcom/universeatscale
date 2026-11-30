import numpy as np, sys, os
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
os.chdir('/tmp/esoMW')
eso=np.asarray(Image.open('orig.tif'),np.float32)/255
A=Image.open('mw16_0.jpg'); B=Image.open('mw16_1.jpg')
small=np.concatenate([np.asarray(A.resize((3000,3000),Image.BOX)),np.asarray(B.resize((3000,3000),Image.BOX))],1).astype(np.float32)/255
small=np.asarray(Image.fromarray((small*255).astype(np.uint8)).resize((6000,3000),Image.BOX),np.float32)/255
q=np.linspace(0,1,1001); LUT=[]
for c in range(3):
  s=np.quantile(small[...,c],q); d=np.quantile(eso[...,c],q); s=np.maximum.accumulate(s+np.arange(len(q))*1e-9)
  LUT.append(np.clip(np.interp(np.arange(256)/255,s,d)*255+.5,0,255).astype(np.uint8))
lut=np.concatenate(LUT).tolist()
mode=sys.argv[1]
if mode=='prev':
  ov=Image.fromarray((small*255).astype(np.uint8)).resize((1600,800)).point(lut); ov.save('c_ov.jpg',quality=90)
  B.crop((700,3500,2300,4700)).resize((800,600),Image.LANCZOS).point(lut).save('c_crop.jpg',quality=92)
else:
  for i,im in enumerate([A,B]): im.point(lut).save(f'c16_{i}.jpg',quality=84,optimize=True,progressive=True)
  f=Image.new('RGB',(16384,8192)); f.paste(Image.open('c16_0.jpg'),(0,0)); f.paste(Image.open('c16_1.jpg'),(8192,0))
  f.resize((8192,4096),Image.LANCZOS).save('c8k.jpg',quality=86,optimize=True,progressive=True)
  f.resize((2048,1024),Image.LANCZOS).save('c2k.jpg',quality=88,optimize=True,progressive=True)
