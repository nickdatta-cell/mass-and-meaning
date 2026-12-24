# PNG renders to web frames. Skips what is done. Boyd was rendered over nothing, so it gets its Ember ground here.
import os,glob
from PIL import Image
R='/home/claude/rend/';P='/home/claude/mass-and-meaning/public/film/'
def sv(im,p,q=80,aq=88):
    os.makedirs(os.path.dirname(p),exist_ok=True); im.save(p,'WEBP',quality=q,alpha_quality=aq,method=5)
new=lambda s,d: not os.path.exists(d) or os.path.getmtime(s)>os.path.getmtime(d)
for f in sorted(glob.glob(R+'hero/*.png')):
    i=int(os.path.basename(f)[:3]); d=P+f'hero/{i:02d}.webp'
    try: im=Image.open(f); im.load()
    except Exception: continue
    if new(f,d): sv(im,d,78,82)
    if i%2==0 or i==95:
        d=P+f'hero-m/{(i+1)//2 if i==95 else i//2:02d}.webp'
        if i==94: continue
        if i==95: d=P+'hero-m/47.webp'
        if new(f,d): sv(im.resize((960,540),Image.LANCZOS),d,76,80)
f=R+'herofin/095.png'
if os.path.exists(f) and new(f,P+'hero/end.webp'): sv(Image.open(f),P+'hero/end.webp',84,88)
