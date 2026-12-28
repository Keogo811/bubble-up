# Transforme les rendus en images du site : jour, soir, et personnages détourés pour l'animation.
import sys, json, re, os; from post import *
O='/home/claude/bubble-up/public/img/'; os.makedirs(O,exist_ok=True)
SZ={'club':(2000,1333),'groupe':(1400,933),'entreprise':(1400,933),'avatars':(2560,3200),'chat':(700,467)}
hexa=lambda h:np.array([int(h[i:i+2],16) for i in(4,2,0)],np.float32)
def over(b,r): a=r[...,3:].astype(np.float32)/255; return b*(1-a)+r[...,:3]*a
def save(n,im,q=84,w=None):
    if w: im=cv2.resize(im,(w,round(im.shape[0]*w/im.shape[1])),interpolation=cv2.INTER_AREA)
    cv2.imwrite(O+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])
def layer(o,m,ex):
    f,mo=rgba(*o['fond'],m,ex),rgba(*o['mobile'],m,ex); a=mo[...,3:].astype(np.float32)/255; A=a+(f[...,3:]/255.)*(1-a); c=(mo[...,:3]*a+f[...,:3]*(f[...,3:]/255.)*(1-a))/np.maximum(A,1e-4); return f,mo,np.dstack([c,A*255]).clip(0,255).astype(np.uint8)
def bulbs(n):
    # position a l'ecran des ampoules de la guirlande
    L=open(n+'.txt').read().split('\n'); cam=list(map(float,L[0].split()[1:])); P=np.array(cam[:3]); F=np.array(cam[3:6])-P; F/=np.linalg.norm(F); R=np.cross(F,[0,1,0]); R/=np.linalg.norm(R); U=np.cross(R,F); T=np.tan(np.radians(cam[6]/2)); out=[]
    g={i for i,l in enumerate(x for x in L if x.startswith('mat')) if l.split()[-2]=='1'}
    for l in L:
        v=l.split()
        if v and v[0]=='p' and v[1]=='3' and int(v[2]) in g and abs(float(v[16])-.038)<.001:
            d=np.array(list(map(float,v[4:7])))-P; z=d@F; out.append([round(50+50*(d@R)/z/(T*1.5),2),round(50-50*(d@U)/z/T,2)])
    return out
def run(n):
    W,H=SZ.get(n,(1100,733)); o=process(f'f_{n}.bin',W,H,3,2.2); meta={}
    if n=='avatars':
        _,_,a=layer(o,'jour',1.0); U=320.; full=np.zeros((512*6,320*8,4),np.uint8); head=np.zeros((192*6,192*8,4),np.uint8)
        for j in range(6):
            for i in range(8):
                X=int(W/2+(i-3.5)*U); foot=H/2-((2.5-j)*1.62-.75)*U
                y0=int(foot-1.53*U); c=np.zeros((512,320,4),np.uint8); yy0,yy1=max(0,y0),min(H,y0+512); c[yy0-y0:yy1-y0]=a[yy0:yy1,X-160:X+160]; full[j*512:(j+1)*512,i*320:(i+1)*320]=c
                S=258; hy=int(foot-1.42*U); hc=np.zeros((S,S,4),np.uint8); p0,p1=max(0,hy),min(H,hy+S); hc[p0-hy:p1-hy]=a[p0:p1,X-S//2:X+S//2]; head[j*192:(j+1)*192,i*192:(i+1)*192]=cv2.resize(hc,(192,192),interpolation=cv2.INTER_AREA)
        save('avatars',full,84); save('avatars-tete',head,86); print('avatars exporte'); return
    for m,ex in(('jour',.98),('soir',1.3)):
        f,mo,al=layer(o,m,ex)
        if n in('club','groupe','entreprise','chat'):
            if n=='club':
                save(f'club-{m}',f,82); ids=o['ids'].round().astype(int); M={}
                for i in sorted(set(ids[ids>0])):
                    k=(ids==i)&(mo[...,3]>8); num,lab,st,_=cv2.connectedComponentsWithStats(k.astype(np.uint8)); 
                    if num<2: continue
                    ys,xs=np.where(k); x0,x1,y0,y1=xs.min()-2,xs.max()+3,ys.min()-2,ys.max()+3; c=mo[y0:y1,x0:x1].copy(); km=cv2.dilate(k[y0:y1,x0:x1].astype(np.uint8),np.ones((3,3),np.uint8)); c[...,3]=c[...,3]*km; save(f'club-{m}-{i}',c,86); M[int(i)]=[round(100*x0/W,3),round(100*y0/H,3),round(100*(x1-x0)/W,3)]
                meta={'movers':M,'bulbs':bulbs('club')}
            else:
                A=al[...,3]>20; ys=np.where(A.any(1))[0]; al=al[max(0,ys.min()-6):ys.max()+4]; save(f'{n}-{m}',al,84)
        else:
            h,w=f.shape[:2]; t=np.linspace(0,1,h)[:,None,None]; bg=hexa('cfe5ea')*(1-t)+hexa('fbe3c0')*t if m=='jour' else hexa('17333f')*(1-t)+hexa('2b5a63')*t
            save(f'{n}-{m}',over(over(np.broadcast_to(bg,(h,w,3)).copy(),f),mo),80,1100)
    if meta: open('/home/claude/bubble-up/src/config/scene.json','w').write(json.dumps(meta))
    print(n,'exporte')
for n in sys.argv[1:]: run(n)
