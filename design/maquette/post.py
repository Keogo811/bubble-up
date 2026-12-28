import numpy as np, cv2
F=35
def load(f,W,H): return np.fromfile(f,np.float32).reshape(H,W,F)
def atrous(c,n,a,z,al,it=4,sc=2.2):
    # filtre guidé par les normales, les couleurs de matière et la profondeur
    A=np.maximum(a,.02); x=c/A[...,None,:] if c.ndim==4 else c/A; k=[1/16,1/4,3/8,1/4,1/16]
    for i in range(it):
        st=1<<i; out=np.zeros_like(x); ws=np.zeros(x.shape[:2]+(1,),np.float32); l=x.mean(-1,keepdims=True); sg=sc*(.6**i)
        for dy in range(-2,3):
            for dx in range(-2,3):
                if dy==0 and dx==0: w=np.full(ws.shape,k[2]*k[2],np.float32); q=x
                else:
                    M=np.float32([[1,0,dx*st],[0,1,dy*st]]); sh=lambda m: cv2.warpAffine(m,M,(m.shape[1],m.shape[0]),borderMode=cv2.BORDER_REPLICATE)
                    q=sh(x); qn=sh(n); qa=sh(a); qz=sh(z); ql=q.mean(-1,keepdims=True)
                    w=k[dy+2]*k[dx+2]*np.clip((n*qn).sum(-1,keepdims=True),0,1)**48*np.exp(-((a-qa)**2).sum(-1,keepdims=True)/.006)*np.exp(-np.abs(z-qz)[...,None]/(.05*st))*np.exp(-np.abs(l-ql)/(sg*(l+.03)*.35+1e-4))
                out+=q*w; ws+=w
        x=out/np.maximum(ws,1e-6)
    return x*A
def split(b,o=0):
    al=b[...,o+9]; d=np.maximum(al,1e-4)[...,None]; g=[b[...,o+3*i:o+3*i+3]/d for i in range(3)]; return g,al,b[...,o+10:o+13]/d,b[...,o+13:o+16]/d,b[...,o+16]/d[...,0]
def tone(x):
    # courbe filmique douce
    x=np.maximum(x,0); a,b,c,d,e=2.51,.03,2.43,.59,.14; y=np.clip(x*.62*(a*x*.62+b)/(x*.62*(c*x*.62+d)+e),0,1); return np.where(y<=.0031308,12.92*y,1.055*y**(1/2.4)-.055)
def mix(g,mode):
    if mode=='jour': return g[0]*.92+g[1]*.45+g[2]*1.0
    n=g[0]@np.float32([[.0,.0,.0]]*3) if 0 else (g[0].mean(-1,keepdims=True)*.35+g[0]*.65)*np.float32([.17,.165,.215]); return n+g[1]*np.float32([1.12,1.0,.86])*2.5+g[2]*1.7
def rgba(g,al,mode,ex=1.):
    c=tone(mix(g,mode)*ex); l=c.mean(-1,keepdims=True); c=np.clip(l+(c-l)*1.05,0,1); return (np.dstack([c[...,::-1],np.clip(al,0,1)])*255+.5).astype(np.uint8)
def process(f,W,H,it=4,sc=2.2):
    b=load(f,W,H); out={}
    for name,o in(('fond',0),('mobile',17)):
        g,al,n,a,z=split(b,o); g=[atrous(x.astype(np.float32),n,a,z,al,it,sc) for x in g]; out[name]=(g,al)
    out['ids']=b[...,34]; return out
