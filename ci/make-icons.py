from PIL import Image, ImageDraw
import math, sys
RED=(226,35,35,255)

def hook_shapes():
    """Return list of (kind, data) in unit coords, uncentered."""
    w=0.085; sx=0.62
    ecx,ecy,er,rw=sx,0.17,0.075,0.06
    cx,cy,r=0.44,0.60,0.18
    px=cx-r; ytip=0.35; ytaper=0.49
    # centerline with widths
    pts=[]
    y0=ecy+er
    for i in range(11): pts.append((sx, y0+(cy-y0)*i/10, w))
    for i in range(1,61):
        t=math.pi*i/60
        pts.append((cx+r*math.cos(t), cy+r*math.sin(t), w))
    for i in range(1,11): pts.append((px, cy+(ytaper-cy)*i/10, w))
    taper=[]
    for i in range(1,31):
        f=i/30; taper.append(f)
    left=[];right=[]
    for i,(x,y,ww) in enumerate(pts):
        a=pts[max(i-1,0)]; b=pts[min(i+1,len(pts)-1)]
        dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1
        nx,ny=-dy/L,dx/L
        left.append((x+nx*ww/2,y+ny*ww/2)); right.append((x-nx*ww/2,y-ny*ww/2))
    # point: outer (left) edge stays straight, inner edge slants to the tip
    ol=px-w/2
    tip=[(ol, ytaper+(ytip-ytaper)*f) for f in taper]
    inner=[(px+w/2 - w*f, ytaper+(ytip-ytaper)*f) for f in taper]
    # orient: left list = one side; find which side is outer at the end
    if left[-1][0] < right[-1][0]:
        body=left+tip+[(ol+0.004,ytip)]+inner[::-1]+right[::-1]
    else:
        body=right+tip+[(ol+0.004,ytip)]+inner[::-1]+left[::-1]
    # barb on the inner side (toward the shaft), pointing down-inward
    edge=px+w/2
    barb=[(edge-w*0.02/(ytaper-ytip)-0.002,ytaper-0.02),(edge+0.07,ytaper+0.125),(edge-0.004,ytaper+0.085)]
    ring=(ecx,ecy,er,rw)
    return body,barb,ring

def render(S, scale, color, bg=None):
    body,barb,ring=hook_shapes()
    xs=[p[0] for p in body+barb]+[ring[0]-ring[2]-ring[3]/2, ring[0]+ring[2]+ring[3]/2]
    ys=[p[1] for p in body+barb]+[ring[1]-ring[2]-ring[3]/2]
    bx=(min(xs)+max(xs))/2; by=(min(ys)+max(ys))/2
    size=max(max(xs)-min(xs),max(ys)-min(ys))
    k=scale/size
    T=lambda x,y:((0.5+(x-bx)*k)*S,(0.5+(y-by)*k)*S)
    im=Image.new("RGBA",(S,S),bg or (0,0,0,0)); d=ImageDraw.Draw(im)
    d.polygon([T(*p) for p in body],fill=color)
    d.polygon([T(*p) for p in barb],fill=color)
    ecx,ecy,er,rw=ring
    o=(er+rw/2)*k*S; i=(er-rw/2)*k*S; c=T(ecx,ecy)
    d.ellipse([c[0]-o,c[1]-o,c[0]+o,c[1]+o],fill=color)
    d.ellipse([c[0]-i,c[1]-i,c[0]+i,c[1]+i],fill=bg or (0,0,0,0))
    return im

out=sys.argv[1]
S=4096
render(S,0.62,RED,(255,255,255,255)).convert("RGB").resize((1024,1024),Image.LANCZOS).save(f"{out}/icon-1024.png")
for s in [16,32,48,96,128,256,512]:
    render(s*8,0.90,RED).resize((s,s),Image.LANCZOS).save(f"{out}/icon-{s}.png")
