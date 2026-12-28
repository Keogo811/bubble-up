import math, random, numpy as np
def lin(h):
    if isinstance(h,str):
        h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
        return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
    return list(h)
def ry(a): a=math.radians(a);c,s=math.cos(a),math.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rx(a): a=math.radians(a);c,s=math.cos(a),math.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def rz(a): a=math.radians(a);c,s=math.cos(a),math.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
class Scene:
    def __init__(s): s.m={};s.ml=[];s.p=[];s.stack=[(np.eye(3),np.zeros(3),1.)];s.layer=0;s.rnd=random.Random(5)
    def mat(s,c,c2=None,e=(0,0,0),coat=0,rough=.1,tex=0,scale=1,group=0,glass=0):
        key=(str(c),str(c2),str(e),coat,rough,tex,scale,group,glass)
        if key not in s.m:
            s.m[key]=len(s.ml); s.ml.append((lin(c),lin(c2 or c),list(e),coat,rough,tex,scale,group,glass))
        return s.m[key]
    def push(s,x=0,y=0,z=0,a=0,k=1,R=None):
        R0,t0,k0=s.stack[-1]; r=R if R is not None else ry(a); s.stack.append((R0@r,t0+R0@(np.array([x,y,z])*k0),k0*k)); return s
    def __enter__(s): return s
    def __exit__(s,*a): s.stack.pop()
    def at(s,*a,**k): return s.push(*a,**k)
    def prim(s,t,m,x,y,z,a,R=None):
        R0,t0,k=s.stack[-1]; Q=R0@(R if R is not None else np.eye(3)); p=t0+R0@(np.array([x,y,z])*k)
        s.p.append((t,m,s.layer,p,Q,[v*k for v in a]+[0]*(4-len(a))))
    def box(s,m,x,y,z,w,h,d,r=.012,R=None): s.prim(0,m,x,y,z,[w/2,h/2,d/2,min(r,w/2*.98,h/2*.98,d/2*.98)],R)
    def cone(s,m,x,y,z,ra,h,rb,R=None): s.prim(1,m,x,y,z,[ra,h,rb],R)
    def cyl(s,m,x,y,z,r,h,R=None): s.prim(2,m,x,y+h/2 if R is None else y,z,[r,h/2],R)
    def ball(s,m,x,y,z,r): s.prim(3,m,x,y,z,[r,r,r])
    def ell(s,m,x,y,z,a,b,c,R=None): s.prim(3,m,x,y,z,[a,b,c],R)
    def light(s,x,y,z,r,e): s.prim(3,s.mat('#ffffff',e=e,group=1),x,y,z,[r,r,r])
    def write(s,f,cam,sun=((.55,1.,.5),(3.3,2.8,2.15),.07),sky=((.50,.62,.80),(.80,.74,.68),(.36,.30,.26))):
        o=['cam '+' '.join(map(str,cam)),'sun '+' '.join(map(str,[*sun[0],*sun[1],sun[2]])),'sky '+' '.join(str(v) for t in sky for v in t)]
        for i,(c,c2,e,co,ro,tx,sc,g,gl) in enumerate(s.ml): o.append(f"mat {i} {' '.join(map(str,c+c2+e))} {co} {ro} {tx} {sc} {g} {gl}")
        for t,m,l,p,R,a in s.p: o.append(f"p {t} {m} {l} {' '.join(f'{v:.5f}' for v in p)} {' '.join(f'{v:.6f}' for v in R.flatten())} {' '.join(f'{v:.5f}' for v in a)}")
        open(f,'w').write('\n'.join(o))
SKIN=['#f0c9a0','#d9a273','#b57a4e','#8a5636','#e8b98d','#6e432b']
COL=dict(mangue='#f6b22e',litchi='#ee6a5b',menthe='#3f9e7e',ciel='#4a93c4',taro='#8b74c9',peche='#f2935a')
HATS=['aucun','casquette','bonnet','casque','sorcier','couronne','chignon','lunettes']
def pawn(s,x,y,z,a,col,skin=0,hat='aucun',k=1,hands=None,face=True,lean=0,tie=None):
    """Un petit personnage de bois tourné."""
    c=s.mat(COL.get(col,col),coat=.8,rough=.22); w=s.mat(SKIN[skin%6],None,coat=.6,rough=.25); ink=s.mat('#2a1c1a',coat=1,rough=.05); 
    with s.at(x,y,z,a,k):
      with s.at(0,0,0,R=rx(lean)):
        s.cone(c,0,.235,0,.235,.36,.135); s.cyl(c,0,0,0,.2,.1)
        s.cyl(w,0,.655,0,.13,.035); s.ball(w,0,.86,0,.205)
        if face:
            for e in(-1,1): s.ell(ink,e*.074,.875,.188,.026,.036,.018)
            for i in range(-3,4): s.ball(ink,i*.014,.796+abs(i)**2*.0027,.195-abs(i)*.0014,.0105)
            ck=s.mat('#e8806c'); 
            for e in(-1,1): s.ell(ck,e*.125,.83,.158,.026,.017,.012)
        if tie: s.cone(s.mat(tie,coat=.5),0,.3,.238,.035,.24,.02,R=rx(-13)); s.ball(s.mat(tie,coat=.5),0,.585,.155,.03)
        if hands is not None:
            hx,hy,hz=hands
            for e in(-1,1): s.ball(w,e*hx,hy,hz,.062)
        hair=s.mat(['#4a2c20','#2b1c1a','#a8552a','#d9a441','#2b1c1a','#5a3524'][skin%6],coat=.4,rough=.3)
        if hat=='casquette':
            h=s.mat('#e4573d'); s.ell(h,0,.955,-.015,.213,.15,.213); s.ell(h,0,1.0,.19,.13,.018,.11,R=rx(-14))
        elif hat=='bonnet':
            h=s.mat('#2f7f79','#f7e3c0',tex=4,scale=26); s.ell(h,0,.95,-.01,.215,.185,.215); s.ball(s.mat('#f7e3c0'),0,1.15,-.01,.058)
        elif hat=='casque':
            h=s.mat('#2a3340',coat=1,rough=.1); 
            for i in range(31):
                t=math.pi*i/30; s.ball(h,.225*math.cos(t),.87+.235*math.sin(t),-.01,.024)
            for e in(-1,1): s.cyl(s.mat('#f6b22e',coat=1),e*.215,.86,-.01,.075,.06,R=rz(90))
            s.ell(hair,0,.92,-.035,.2,.165,.19)
        elif hat=='sorcier':
            h=s.mat('#5b4a9e'); s.cyl(h,0,.985,0,.29,.022); s.cone(h,0,1.0,0,.15,.34,.02,R=rx(-10)); s.cyl(s.mat('#f6b22e'),0,1.005,0,.158,.04)
        elif hat=='couronne':
            h=s.mat('#f3bd3e',coat=1.75,rough=.18); s.cyl(h,0,1.0,0,.15,.055)
            for i in range(6): t=i*math.pi/3; s.cone(h,.132*math.cos(t),1.05,.132*math.sin(t),.03,.075,.008)
        elif hat=='chignon': s.ell(hair,0,.925,-.04,.212,.175,.195); s.ball(hair,0,1.12,-.06,.09)
        elif hat=='lunettes':
            s.ell(hair,0,.94,-.05,.21,.165,.19)
            for e in(-1,1):
                for i in range(30): t=i*math.pi/15; s.ball(ink,e*.076+.058*math.cos(t),.875+.058*math.sin(t),.2-abs(e*.076+.058*math.cos(t))*.2,.0105)
            s.box(ink,0,.88,.2,.05,.012,.012,.004)
        elif hat=='cheveux': s.ell(hair,0,.925,-.04,.215,.18,.2)
def cup(s,x,y,z,tea='#e9a27c',k=1,straw='#e4573d'):
    with s.at(x,y,z,s.rnd.random()*360,k):
        s.cone(s.mat('#f4fbff',glass=1),0,.075,0,.062,.17,.082); s.cone(s.mat(tea,coat=1,rough=.03),0,.078,0,.056,.12,.07)
        s.cyl(s.mat('#ffffff',coat=1),0,.285,0,.088,.02); 
        p=s.mat('#2a1a1c',coat=1.2,rough=.08)
        for i in range(12): t=i*.524*2.1; s.ball(p,.05*math.cos(t),.035+.026*(i//5),.05*math.sin(t),.0155)
        s.cyl(s.mat(straw,'#fff3e0',tex=4,scale=30),.015,.31,0,.011,.3,R=rz(-9))
def die(s,x,y,z,a=0,k=1,col='#fff6e6',R=None):
    with s.at(x,y,z,a,k,R=R):
        s.box(s.mat(col,coat=1,rough=.08),0,0,0,.13,.13,.13,.022); d=s.mat('#2a1c1a')
        for u,w in((-.032,-.032),(.032,.032),(0,0)): s.cyl(d,u,.0645,w,.012,.002)
        for u,w in((-.032,-.032),(.032,.032),(.032,-.032),(-.032,.032)): s.cyl(d,u,w,.0655,.012,.002,R=rx(90))
        for u,w in((-.032,-.032),(.032,.032)): s.cyl(d,.0655,u,w,.012,.002,R=rz(90))
def plant(s,x,y,z,k=1,pot='#e4573d',n=16,seed=1,tall=.55):
    r=random.Random(seed)
    with s.at(x,y,z,0,k):
        s.cone(s.mat(pot,coat=.5,rough=.3),0,.12,0,.12,.13,.16); s.cyl(s.mat('#4b3226'),0,.3,0,.15,.075)
        for i in range(n):
            a=i*137.5; u=r.uniform(.25,1); h=.42+tall*u*r.uniform(.6,1); g=s.mat(r.choice(['#4f9a5b','#3c8052','#74b567','#2f6d4b']),'#2c6a45',tex=7,scale=9,coat=.5,rough=.3)
            with s.at(0,.33,0,a):
                s.ell(g,.13+.2*(1-u*.5)*r.uniform(.6,1.2),h*.75,0,.17,.035,.075,R=rz(r.uniform(5,55)))
            s.cone(s.mat('#4f8a50'),0,.33,0,.012,h*.7,.008,R=ry(a)@rz(-r.uniform(5,20)))
def stool(s,x,z,h=.48,c='#f6d9ae'):
    m=s.mat(c,'#c58f5c',tex=2,scale=3,coat=.5,rough=.3)
    s.cyl(m,x,h-.06,z,.25,.06)
    for i in range(4):
        a=math.radians(45+90*i); s.cone(m,x+.2*math.cos(a),.03,z+.2*math.sin(a),.028,h-.1,.026)

def cat(s,x,y,z,a,k=1):
    g=s.mat('#f0a052','#d07a34',tex=4,scale=15); w=s.mat('#fff4e2'); ink=s.mat('#2a1c1a',coat=1,rough=.05); pk=s.mat('#e8806c')
    with s.at(x,y,z,a,k):
        s.cone(g,0,.16,-.02,.17,.2,.1); s.ell(w,0,.2,.095,.09,.13,.06)
        for e in(-1,1): s.ell(w,e*.075,.035,.14,.045,.035,.07); s.ell(g,e*.13,.09,.0,.075,.09,.13)
        s.ell(g,0,.5,.03,.165,.14,.14); s.ell(w,0,.455,.15,.065,.045,.04)
        for e in(-1,1):
            s.cone(g,e*.1,.58,.02,.058,.09,.012,R=rz(-e*14)); s.ell(ink,e*.062,.515,.158,.019,.027,.012)
        s.ell(pk,0,.478,.19,.014,.01,.008)
        for i in range(16): t=i/15; s.ball(g,.16+.2*math.sin(t*2.6),.05+.02*t,-.12+.3*t,.042-.012*t)
