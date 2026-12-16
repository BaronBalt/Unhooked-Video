from PIL import Image, ImageDraw
import math, sys
RED=(226,35,35,255)

def hook_layer(S, color, scale, off):
    im=Image.new("RGBA",(S,S),(0,0,0,0)); d=ImageDraw.Draw(im)
    def P(x,y): return ((0.5+(x-0.5)*scale+off[0])*S, (0.5+(y-0.5)*scale+off[1])*S)
    w=0.078
    def stroke(pts, width):
        r=width*scale*S/2
        for i in range(len(pts)-1):
            (x0,y0),(x1,y1)=P(*pts[i]),P(*pts[i+1])
            n=max(2,int(math.hypot(x1-x0,y1-y0)/(r*0.15)))
            for k in range(n+1):
                x=x0+(x1-x0)*k/n; y=y0+(y1-y0)*k/n
                d.ellipse([x-r,y-r,x+r,y+r],fill=color)
    sx=0.62
    # eye ring
    ecx,ecy,er=sx,0.17,0.085
    ring=[(ecx+er*math.cos(t*math.pi/60), ecy+er*math.sin(t*math.pi/60)) for t in range(121)]
    stroke(ring, 0.055)
    # shaft + bend + point as one path
    cx,cy,r=0.44,0.60,0.18
    path=[(sx,ecy+er),(sx,cy)]
    path+=[(cx+r*math.cos(t*math.pi/40), cy+r*math.sin(t*math.pi/40)) for t in range(0,41)]
    px=cx-r
    path+=[(px,0.47)]
    stroke(path, w)
    # point + barb
    hw=w/2
    d.polygon([P(px,0.34),P(px-hw,0.47),P(px+hw,0.47)],fill=color)
    d.polygon([P(px+hw*0.6,0.40),P(px+0.10,0.53),P(px+hw*0.6,0.50)],fill=color)
    return im

def app_icon(path, size=1024):
    S=size*4
    bg=Image.new("RGBA",(S,S),(255,255,255,255))
    bg.alpha_composite(hook_layer(S,RED,0.80,(0.0,0.02)))
    bg.convert("RGB").resize((size,size),Image.LANCZOS).save(path)

def toolbar(path,size):
    S=size*8
    hook_layer(S,RED,1.08,(-0.01,0.01)).resize((size,size),Image.LANCZOS).save(path)

out=sys.argv[1]
app_icon(f"{out}/icon-1024.png")
for s in [16,32,48,96,128,256,512]: toolbar(f"{out}/icon-{s}.png",s)
