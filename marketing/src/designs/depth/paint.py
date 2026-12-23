import sys, cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
S=sys.argv[1]; rng=np.random.default_rng(3)
def noise(h,w,s):
    n=cv2.GaussianBlur(cv2.resize(rng.random((max(2,h//s),max(2,w//s))).astype("f4"),(w,h),interpolation=cv2.INTER_CUBIC),(0,0),s/4); return (n-n.mean())/(n.std()+1e-6)
def kuwahara(img,r):
    f=img.astype("f4"); g=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY).astype("f4"); k=r+1; best=None
    for ax in (0,r):
        for ay in (0,r):
            m=cv2.blur(f,(k,k),anchor=(ax,ay)); a=cv2.blur(g,(k,k),anchor=(ax,ay)); v=cv2.blur(g*g,(k,k),anchor=(ax,ay))-a*a
            if best is None: best,bv=m,v
            else:
                w=v<bv; best=np.where(w[...,None],m,best); bv=np.where(w,v,bv)
    return best
def paint(src,dst,h,line=1.0,wash=.17,grain=1.0):
    im=cv2.imread(src,cv2.IMREAD_UNCHANGED); sc=h/im.shape[0]; im=cv2.resize(im,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA)
    if im.shape[2]==3: im=np.dstack([im,np.full(im.shape[:2],255,"u1")])
    a=im[...,3].astype("f4")/255; H,W=a.shape
    bg=np.array([222,238,247],"f4"); base=(im[...,:3]*a[...,None]+bg*(1-a[...,None])).astype("u1")
    p=np.clip(kuwahara(base,7),0,255).astype("u1"); p=np.clip(kuwahara(p,5),0,255).astype("u1"); p=cv2.bilateralFilter(p,9,30,9).astype("f4")
    lab=cv2.cvtColor((p/255).astype("f4"),cv2.COLOR_BGR2LAB); L=lab[...,0]
    lab[...,0]=100*(.20+.80*(np.clip(L,0,100)/100)**.78); lab[...,1:]*=1.02
    p=cv2.cvtColor(lab,cv2.COLOR_LAB2BGR)*255
    p=p*(1-wash)+bg*wash
    tex=1+grain*(.035*noise(H,W,40)+.022*noise(H,W,9)+.016*noise(H,W,3)); p*=tex[...,None]
    g=cv2.GaussianBlur(cv2.cvtColor(base,cv2.COLOR_BGR2GRAY).astype("f4"),(0,0),1.1); g2=cv2.GaussianBlur(g,(0,0),2.6)
    ink=np.clip((g2-g-3.2)/15,0,1)*line; ink=cv2.GaussianBlur(ink,(0,0),.7)*np.clip(.85+.25*noise(H,W,14),.3,1.1)
    edge=0 if im.shape[:2]==(1920,1080) or line==0 else 1; er=cv2.erode(a,np.ones((3,3)),iterations=1); rim=cv2.GaussianBlur(np.clip(a-er,0,1),(0,0),.8)*1.1*line
    k=np.clip(ink*.8+rim*.75,0,.85)[...,None]; p=p*(1-k)+np.array([38,58,92],"f4")*k
    cv2.imwrite(dst,np.dstack([np.clip(p,0,255),a*255]).astype("u1"))
P=S+"/pongal-src/"; A=S+"/art3/"; O=S+"/painted/src/"; K=S+"/pongal-art/"
jobs=[(P+"pot-cut.png",O+"pot-cut.png",1100),(P+"turmeric-cut.png",O+"turmeric-cut.png",1200),(P+"cane-cut.png",O+"cane-cut.png",1700),(A+"pillar-cut.png",O+"pillar-cut.png",1700),(A+"lamp-cut.png",O+"lamp-cut.png",1100),(A+"uruli-cut.png",O+"uruli-cut.png",560),(A+"hibiscus-cut.png",O+"hibiscus-cut.png",1200),(A+"jasmine-cut.png",O+"jasmine-cut.png",1000),
(K+"bg.jpg",S+"/painted/pongal-art/bg.jpg",1920,0,.12,.2),(K+"kolam.jpg",S+"/painted/pongal-art/kolam.jpg",1400,.35,.12,.5),(A+"chettinad-bg.jpg",O+"chettinad-bg.jpg",1920,.8,.38,.22),(A+"bungabg.png",O+"bungabg.png",1920,0,.12,.2),(S+"/painted/plaster.webp",O+"minimal-bg.png",1920,0,.45,.2)]
with ThreadPoolExecutor(3) as e: list(e.map(lambda j:paint(*j),jobs))
