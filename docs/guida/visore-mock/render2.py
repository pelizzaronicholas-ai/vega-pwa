import sys
from PIL import Image, ImageDraw, ImageFont
def col(c): c=int(c); return (((c>>11)&31)*255//31, ((c>>5)&63)*255//63, (c&31)*255//31)
S=4; im=Image.new('RGB',(170*S,320*S),'black'); g=ImageDraw.Draw(im); F={}
def font(sz):
    if sz not in F: F[sz]=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf',int(9.6*sz*S))
    return F[sz]
for l in open(sys.argv[1]):
    p=l.rstrip('\n').split(' '); a=p[0]
    if a=='R': x,y,w,h,c=map(int,p[1:6]); g.rectangle([x*S,y*S,(x+w)*S-1,(y+h)*S-1],fill=col(c))
    elif a=='B': x,y,w,h,c=map(int,p[1:6]); g.rectangle([x*S,y*S,(x+w)*S-1,(y+h)*S-1],outline=col(c),width=S)
    elif a=='P': q=list(map(int,p[1:8])); g.polygon([(q[0]*S,q[1]*S),(q[2]*S,q[3]*S),(q[4]*S,q[5]*S)],fill=col(q[6]))
    elif a=='L': x,y,u,v,c=map(int,p[1:6]); g.line([x*S,y*S,u*S,v*S],fill=col(c),width=S)
    elif a=='O': x,y,r,c=map(int,p[1:5]); g.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],outline=col(c),width=S)
    elif a=='C': x,y,r,c=map(int,p[1:5]); g.ellipse([(x-r)*S,(y-r)*S,(x+r+1)*S,(y+r+1)*S],fill=col(c))
    elif a=='T':
        x,y,sz,c=map(int,p[1:5])
        for i,ch in enumerate(' '.join(p[5:])):
            g.text(((x+i*6*sz+2.75*sz)*S,(y+7*sz)*S),ch,font=font(sz),fill=col(c),anchor='ms')
im.save(sys.argv[2])
