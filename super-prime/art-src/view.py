import sys,struct
from PIL import Image
def load(p):
    b=open(p,'rb').read();w,h=struct.unpack('ii',b[:8]);return Image.frombytes('RGBA',(w,h),b[8:])
if __name__=='__main__':
    ims=[load(p) for p in sys.argv[2:]]
    W=sum(i.width for i in ims);H=max(i.height for i in ims)
    bg=Image.new('RGBA',(W,H),(30,46,52,255));x=0
    for i in ims: bg.alpha_composite(i,(x,H-i.height));x+=i.width
    bg.convert('RGB').save(sys.argv[1])
