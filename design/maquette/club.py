import sys; from kit import *
def club(near=False):
    s=Scene(); r=random.Random(11)
    wood=s.mat('#dcae80','#b07d52',tex=1,scale=3.4,coat=.7,rough=.18); oak=s.mat('#edc794','#c08a55',tex=2,scale=2.2,coat=.6,rough=.25); dark=s.mat('#8a5434','#5f3722',tex=2,scale=2.4,coat=.7,rough=.2)
    cream=s.mat('#fff1da'); teal=s.mat('#2f8079',coat=.3,rough=.4); peach=s.mat('#f7c9a2'); coral=s.mat('#e4573d',coat=.4,rough=.3); mang=s.mat('#f6b22e',coat=.4,rough=.3); ink=s.mat('#2a2f3a',coat=.9,rough=.15)
    # socle, sol, murs
    s.box(s.mat('#f5dcb8','#d9ac78',tex=2,scale=1.2,coat=.4,rough=.3),0,-.25,0,10.9,.42,7.9,.12); s.box(wood,0,-.02,0,10.4,.06,7.4,.01)
    W=lambda x0,x1,y0,y1,m: s.box(m,(x0+x1)/2,(y0+y1)/2,-3.62,x1-x0,y1-y0,.16,.005)
    for a,b in((-5.2,-.75),(1.45,5.2)): W(a,b,1.05,3.05,peach)
    W(-.75,1.45,2.55,3.05,peach); W(-.75,1.45,1.05,1.25,peach); s.box(teal,0,.52,-3.62,10.4,1.05,.17,.005); s.box(cream,0,1.06,-3.58,10.4,.07,.16,.02); s.box(cream,0,3.08,-3.62,10.5,.08,.22,.02)
    s.box(peach,-5.22,2.05,0,.16,2.02,7.4,.005); s.box(teal,-5.22,.52,0,.17,1.05,7.4,.005); s.box(cream,-5.18,1.06,0,.16,.07,7.4,.02); s.box(cream,-5.22,3.08,0,.22,.08,7.5,.02)
    for i in range(26): s.box(s.mat('#2a746d'),-5+.4*i,.5,-3.53,.03,.95,.02,.005)
    for i in range(18): s.box(s.mat('#2a746d'),-5.13,.5,-3.4+.4*i,.02,.95,.03,.005)
    # fenêtre
    for x in(-.75,.35,1.45): s.box(cream,x,1.9,-3.6,.07,1.36,.14,.01)
    for y in(1.24,1.9,2.56): s.box(cream,.35,y,-3.6,2.26,.06,.14,.01)
    s.box(oak,.35,1.2,-3.44,2.4,.06,.34,.02); plant(s,-.45,1.23,-3.42,.5,'#fff1da',12,3); plant(s,1.2,1.23,-3.42,.42,'#f6b22e',10,8)
    # bibliothèque de jeux
    bx=['#e4573d','#f6b22e','#2f8079','#4a93c4','#8b74c9','#f2935a','#fff1da','#d3485f','#5fae6b','#2f4f7a']
    with s.at(-3.15,0,-3.3):
        for i in range(6): s.box(oak,0,.04+i*.5,0,2.7,.05,.42,.01)
        for i in range(5): s.box(oak,-1.33+i*.665,1.28,0,.05,2.5,.42,.01)
        s.box(s.mat('#e2b988'),0,1.28,-.19,2.66,2.5,.02,.002)
        for row in range(5):
            for col in range(4):
                x0=-1.29+col*.665; y0=.075+row*.5; k=r.random()
                if row==4 and col==2: plant(s,x0+.3,y0,.03,.42,'#e4573d',9,5); continue
                if row==2 and col==1:
                    for q in range(3): die(s,x0+.15+.17*q,y0+.065,.05,20*q,1,['#e4573d','#fff6e6','#4a93c4'][q])
                    continue
                if k<.55:
                    x=x0+.02
                    while x<x0+.5:
                        w=r.uniform(.05,.12); h=r.uniform(.3,.42); c=r.choice(bx); s.box(s.mat(c,r.choice(bx),tex=0,coat=.6,rough=.2),x+w/2,y0+h/2,.03,w,h,.3,.006); s.box(s.mat('#fff6e6'),x+w/2,y0+h*.72,.182,w*.6,h*.12,.004,.001); x+=w+.006
                else:
                    y=y0
                    while y<y0+.32:
                        h=r.uniform(.05,.1); w=r.uniform(.38,.52); c=r.choice(bx); s.box(s.mat(c,coat=.6,rough=.2),x0+.3+r.uniform(-.03,.03),y+h/2,.03,w,h,.32,.006); s.box(s.mat('#fff6e6'),x0+.25,y+h/2,.192,w*.4,h*.4,.004,.001); y+=h+.003
    # comptoir à bubble tea
    with s.at(3.55,0,-2.35):
        s.box(s.mat('#e4573d','#d94a32',tex=4,scale=5,coat=.4,rough=.3),0,.48,0,2.7,.96,.62,.03); s.box(oak,0,1.0,.02,2.9,.08,.8,.03)
        for i in range(9): s.box(s.mat('#fff1da'),-1.2+.3*i,.48,.315,.03,.86,.02,.005)
        for i,(x,t) in enumerate([(-1.05,'#e9a27c'),(-.78,'#b9d48b'),(-.51,'#f4b6bd')]): cup(s,x,1.04,.1,t,1.15)
        for i,c in enumerate(['#e9a27c','#7a4a33','#f6b22e']):
            s.cyl(s.mat(c),.55+.27*i,1.04,.02,.095,.22); s.cone(s.mat('#f4fbff',glass=1),.55+.27*i,1.14,.02,.105,.14,.1); s.cyl(oak,.55+.27*i,1.33,.02,.09,.04)
        s.box(cream,.1,1.17,-.1,.34,.26,.3,.04); s.cyl(ink,.1,1.3,-.1,.1,.05)
        s.box(oak,0,1.75,-1.1,2.4,.05,.3,.01); 
        for i in range(9): cup(s,-1.02+.255*i,1.775,-1.1,r.choice(['#e9a27c','#b9d48b','#f4b6bd','#cbb7ea','#f6c36b']),.92,r.choice(['#e4573d','#2f8079','#f6b22e']))
        s.box(ink,0,2.55,-1.16,1.9,.62,.05,.03); s.box(oak,0,2.55,-1.17,2.02,.74,.04,.03)
        for i in range(4): s.box(s.mat('#fff1da'),-.3+(i%2)*.06,2.72-.12*i,-1.13,.75-.12*(i%3),.03,.01,.004); s.box(s.mat('#f6b22e'),.62,2.72-.12*i,-1.13,.2,.03,.01,.004)
        s.layer=1; pawn(s,.25,.0,-.62,8,'menthe',2,'chignon',1.5,(.2,.72,.2)); s.layer=0
        for x in(-.8,.85):
            s.cyl(ink,x,2.35,.1,.008,.75); s.cone(s.mat('#f6b22e',coat=.8,rough=.2),x,2.22,.1,.17,.12,.05); s.light(x,2.03,.1,.085,(62,41,21))
    # table de jeu de rôle, sous la fenêtre
    with s.at(.25,0,-1.95):
        s.box(dark,0,.74,0,1.9,.07,.95,.03)
        for x in(-.82,.82):
            for z in(-.36,.36): s.box(dark,x,.36,z,.09,.72,.09,.015)
        s.box(s.mat('#f3e2bd','#c9a878',tex=7,scale=5),0,.782,.05,1.05,.008,.62,.002)
        for i in range(-1,2): s.box(s.mat('#8b74c9','#6f5ab0',tex=3,scale=9),.0+.3*i,.93,-.3+abs(i)*.05,.3,.3,.02,.005,R=ry(-18*i))
        for x,z,c in((-.2,.05,'#e4573d'),(.05,.12,'#4a93c4'),(.25,-.02,'#f6b22e')): s.cone(s.mat(c,coat=1),x,.81,z,.035,.07,.02); s.ball(s.mat(c,coat=1),x,.925,z,.03)
        for x,z in((-.38,.2),(-.3,.24),(.42,.2)): die(s,x,.82,z,30,.55,'#8b74c9')
        s.box(s.mat('#d3485f'),.7,.8,.15,.24,.05,.32,.006,R=ry(12)); s.box(s.mat('#2f4f7a'),.7,.85,.15,.22,.045,.3,.006,R=ry(-6))
        s.cyl(cream,-.72,.775,-.2,.05,.13); s.light(-.72,.95,-.2,.026,(60,32,10))
        for i,(x,z,a) in enumerate(((-.62,.72,170),(.55,.76,190))): stool(s,x,z)
        s.layer=2; pawn(s,.0,.48,-.72,0,'taro',0,'sorcier',1.12,(.24,.42,.3)); s.layer=3; pawn(s,-.62,.48,.72,62,'mangue',3,'cheveux',1.08); s.layer=4; pawn(s,.55,.48,.76,205,'ciel',4,'casquette',1.08); s.layer=0
        stool(s,0,-.72)
    # grande table ronde
    with s.at(2.45,0,1.05):
        s.cyl(s.mat('#7cc0b4','#f7e3c0',tex=5,scale=2.1),0,.012,0,2.05,.02)
        s.cyl(oak,0,.7,0,1.12,.07); s.cone(oak,0,.1,0,.16,.5,.13); s.cyl(oak,0,.02,0,.5,.05)
        with s.at(0,.77,0,18):
            s.box(s.mat('#2f8079','#f7e3c0',tex=3,scale=8.4,coat=.5,rough=.2),0,.02,0,.98,.03,.98,.008); s.box(oak,0,.012,0,1.06,.024,1.06,.01)
            for i in range(13):
                c=['#e4573d','#f6b22e','#4a93c4','#8b74c9'][i%4]; x,z=r.uniform(-.42,.42),r.uniform(-.42,.42); x=round(x*8.4-.5)/8.4+.06;z=round(z*8.4-.5)/8.4+.06; s.cone(s.mat(c,coat=1,rough=.1),x,.065,z,.034,.07,.018); s.ball(s.mat(c,coat=1,rough=.1),x,.17,z,.032)
        for a in range(4):
            with s.at(0,.77,0,45+90*a):
                for i in range(5): s.box(s.mat(['#e4573d','#4a93c4','#f6b22e','#8b74c9'][a],'#fff6e6',tex=10),-.14+.07*i,.012+.003*i,.88+abs(i-2)*-.012,.12,.004,.17,.001,R=ry(-(i-2)*9))
        s.cyl(ink,1.75,.0,-1.2,.2,.05); pr=None
        for i in range(19):
            t=i/18*math.pi*.80; q=(1.75-1.02*(1-math.cos(t))*.93,.05+1.75+.95*math.sin(t),-1.2+.68*(1-math.cos(t))*.93)
            if pr is None: s.cone(ink,1.75,.05,-1.2,.022,1.75,.022)
            else:
                d=np.array(q)-np.array(pr); L=np.linalg.norm(d); yv=d/L; xv=np.cross(yv,[.2,.1,.97]); xv/=np.linalg.norm(xv); s.prim(1,ink,*pr,[.02,L,.02],R=np.stack([xv,yv,np.cross(xv,yv)],1))
            pr=q
        s.cone(s.mat('#e4573d',coat=.8,rough=.2),pr[0],pr[1]-.17,pr[2],.27,.14,.08); s.light(pr[0],pr[1]-.36,pr[2],.12,(95,64,34))
        cup(s,-.75,.77,.35,'#f4b6bd',1.2); cup(s,.72,.77,-.42,'#b9d48b',1.2); cup(s,.55,.77,.72,'#e9a27c',1.2)
        s.layer=9; die(s,.05,.865,.72,25,1.25); s.layer=0
        for i,(a,c,k,h) in enumerate(((180+45,'litchi',1,'bonnet'),(180-45,'ciel',4,'lunettes'),(45,'peche',5,'chignon'),(-45,'menthe',0,'casque'))):
            t=math.radians(a); x,z=1.5*math.sin(t),1.5*math.cos(t); stool(s,x,z); s.layer=5+i; pawn(s,x,.48,z,a+180+{0:0,1:0,2:62,3:-78}[i],c,k,h,1.18,(.2,.42,.27)); s.layer=0
    # coin consoles
    with s.at(-3.3,0,-.75):
        s.box(s.mat('#e4573d','#f7e3c0',tex=10),.35,.02,0,2.9,.025,2.5,.01)
        s.box(oak,-1.45,.26,0,.5,.46,2.2,.02); s.box(cream,-1.19,.26,-.55,.02,.36,.98,.005); s.box(cream,-1.19,.26,.55,.02,.36,.98,.005)
        s.box(ink,-1.62,1.2,0,.08,1.12,1.9,.03); s.box(ink,-1.55,.56,0,.3,.05,.6,.01); s.box(s.mat('#ffffff',e=(5.2,5.2,5.4),tex=9,group=2),-1.57,1.2,0,.02,1.02,1.8,0)
        s.box(ink,-1.42,.53,.62,.3,.07,.24,.02); s.box(cream,-1.42,.53,-.6,.28,.08,.2,.02); s.light(-1.28,.53,-.6,.008,(8,2,1))
        for z in(-.85,.85): s.cyl(s.mat('#f6b22e'),-1.4,.5,z,.07,.16)
        # canapé
        with s.at(1.0,0,0):
            f=s.mat('#3f8f9e','#357f8d',tex=7,scale=14); s.box(f,0,.27,0,.95,.32,2.3,.1); s.box(f,.42,.52,0,.28,.62,2.3,.12)
            for z in(-1.12,1.12): s.box(f,0,.42,z,.98,.5,.26,.11)
            for z in(-.5,.5): s.box(s.mat('#56a7b4','#469aa8',tex=7,scale=12),-.06,.47,z,.8,.16,.96,.07)
            s.box(s.mat('#f6b22e','#e09a1b',tex=7,scale=12),.18,.68,.82,.16,.38,.38,.08,R=rz(-14))
            for z in(-.9,.9):
                for x in(-.36,.36): s.cyl(dark,x,.0,z,.035,.12)
            for i,(z,c,k,h) in enumerate(((-.48,'mangue',1,'casque'),(.42,'litchi',2,'cheveux'))):
                s.layer=10+i; pawn(s,-.08,.53,z,-90+((-14 if near else 150) if i else 14),c,k,h,1.12,(.12,.34,.3)); s.layer=0
                g=s.mat('#fff6e6' if i else '#2a2f3a',coat=1); s.box(g,-.45,.92,z,.12,.05,.24,.025)
        s.cyl(oak,-.05,.3,0,.42,.05); 
        for a in range(3): s.cone(oak,-.05+.28*math.cos(a*2.1),.03,.28*math.sin(a*2.1),.028,.28,.025)
        cup(s,-.15,.35,.15,'#cbb7ea',1.15); s.cone(coral,.08,.4,-.12,.09,.07,.14); 
        for i in range(26): s.ball(s.mat('#ffe9b0'),.08+r.uniform(-.1,.1),.52+r.uniform(-.02,.05),-.12+r.uniform(-.1,.1),.032)
    # atelier figurines
    with s.at(-4.35,0,2.3):
        s.box(oak,0,.72,0,1.05,.06,2.05,.02)
        for x in(-.42,.42):
            for z in(-.9,.9): s.box(oak,x,.35,z,.08,.7,.08,.01)
        s.box(s.mat('#5fae8b','#4d9a78',tex=3,scale=16),.05,.755,.1,.62,.01,.85,.002)
        for i in range(10): c=bx[i%10]; s.cyl(s.mat(c,coat=1),-.36+(i%2)*.12,.75,-.85+.115*(i//2)*1.25,.042,.075); s.cyl(s.mat('#fff6e6'),-.36+(i%2)*.12,.825,-.85+.115*(i//2)*1.25,.034,.025)
        for i,(x,z,c) in enumerate(((.1,-.15,'#4a93c4'),(.22,.1,'#e4573d'),(-.05,.2,'#9aa3ad'),(.05,.42,'#9aa3ad'),(.28,.4,'#f6b22e'))):
            s.cyl(ink,x,.76,z,.06,.02); m=s.mat(c,coat=.8); s.cone(m,x,.82,z,.045,.09,.03); s.ball(m,x,.965,z,.035); s.box(m,x+.06,.9,z,.012,.2,.012,.003,R=rx(12)); s.cyl(m,x-.05,.88,z+.02,.035,.012,R=rz(80))
        s.cyl(ink,-.3,.75,.78,.1,.02); s.cone(ink,-.3,.77,.78,.014,.5,.014,R=rz(-14)); s.cone(ink,-.18,1.25,.78,.014,.34,.014,R=rz(-75)@rx(20)); s.cone(coral,.14,1.27,.72,.12,.1,.05); s.light(.14,1.14,.72,.065,(46,32,18))
        s.box(cream,-.66,1.75,0,.03,.9,1.5,.01); s.box(s.mat('#f6b22e'),-.64,1.75,0,.03,.82,1.42,.005)
        for i,(z,y,w,h,c) in enumerate(((-.4,1.95,.4,.3,'#e4573d'),(.1,1.9,.32,.42,'#2f8079'),(.48,2.0,.26,.2,'#fff6e6'),(-.42,1.55,.3,.24,'#4a93c4'),(.42,1.6,.4,.3,'#8b74c9'))): s.box(s.mat(c),-.62,y,z,.02,h,w,.004)
        stool(s,.95,.15); s.layer=12; pawn(s,.95,.48,.15,-42,'taro',4,'lunettes',1.15,(.14,.4,.34)); s.layer=0
    # déco
    plant(s,-4.75,0,-3.05,1.5,'#f6b22e',18,2,.8); plant(s,4.7,0,-1.35,1.35,'#2f8079',18,4,.8)
    s.cyl(ink,-1.35,.0,-2.95,.17,.04); s.cyl(ink,-1.35,.04,-2.95,.018,1.75); s.cone(s.mat('#fff1da'),-1.35,1.82,-2.95,.2,.16,.13); s.light(-1.35,1.6,-2.95,.075,(80,53,27))
    for i,(z,w,h,c,c2,t) in enumerate(((-3.0,.62,.85,'#4a93c4','#fff1da',5),(.62,.55,.75,'#f6b22e','#e4573d',5))):
        s.box(oak,-5.12,1.98,z,.03,h+.08,w+.08,.01); s.box(s.mat(c,c2,tex=t,scale=7),-5.1,1.98,z,.03,h,w,.004)
    # guirlande
    pts=[(-5.05,2.95,3.5),(-5.05,2.95,.2),(-5.05,2.95,-3.45),(-1.6,2.95,-3.45),(1.9,2.95,-3.45),(5.1,2.95,-3.45)]
    for (a,b) in zip(pts,pts[1:]):
        n=9; pr=None
        for i in range(n+1):
            t=i/n; q=[a[j]+(b[j]-a[j])*t for j in range(3)]; q[1]-=.42*4*t*(1-t)*.6
            if pr is not None:
                d=np.array(q)-np.array(pr); L=np.linalg.norm(d); y=d/L; x=np.cross(y,[0.123,.2,.97]); x/=np.linalg.norm(x); zz=np.cross(x,y); s.prim(1,ink,*pr,[.008,L,.008],R=np.stack([x,y,zz],1))
            if 0<i<n: s.light(q[0]+(.05 if a[0]<-5 and b[0]<-5 else 0),q[1]-.06,q[2]+(.05 if q[2]<-3.4 else 0),.038,(26,16,7))
            pr=q
    # le chat, sur le parquet
    s.layer=13
    cat(s,-.55,0,2.3,24,1.25)
    s.layer=0
    s.cyl(s.mat('#e4573d'),-1.1,0,2.85,.14,.05); s.cyl(s.mat('#4a93c4'),-1.1,.045,2.85,.11,.012)
    # sac et parapluie à l'entrée, piles de boîtes
    for i,(w,c) in enumerate(((.62,'#8b74c9'),(.56,'#f6b22e'),(.5,'#e4573d'),(.42,'#2f8079'))): s.box(s.mat(c,coat=.6,rough=.2),4.55,.06+.115*i,2.95,w,.11,w*.8,.01,R=ry(7*i-8)); s.box(s.mat('#fff6e6'),4.55,.06+.115*i,2.95+w*.4+.004,w*.4,.04,.01,.002,R=ry(7*i-8))
    return s

def dehors():
    """Une sortie dans le 13e : un banc, des tours, un stand de bubble tea."""
    s=Scene(); r=random.Random(4); oak=s.mat('#edc794','#c08a55',tex=2,scale=2.2,coat=.6,rough=.25); ink=s.mat('#2a2f3a',coat=.9,rough=.15); cream=s.mat('#fff1da')
    s.box(s.mat('#8fc58a','#6fae70',tex=7,scale=4),0,-.2,0,9,.4,7,.15); s.box(s.mat('#f3dcb6','#e6c795',tex=7,scale=3),0,.005,1.0,9,.03,1.9,.01)
    for x,z,h,c2 in((-3.3,-2.6,5.2,'#f7c9a2'),(-1.9,-2.9,6.6,'#f3ead8'),(1.9,-2.9,5.8,'#f3b7a4'),(3.3,-2.6,4.4,'#f7e3c0')):
        s.box(s.mat(c2),x,h/2,z,1.15,h,.9,.05); s.box(s.mat('#e4573d'),x,h+.05,z,1.2,.12,.95,.03)
        for i in range(int(h/.42)-1):
            for q in range(4): s.box(s.mat('#5f97b5',coat=1.0,rough=.05) if r.random()<.8 else s.mat('#ffd98a',e=(1.9,1.25,.55),group=1),x-.39+.26*q,.5+.42*i,z+.45,.17,.25,.03,.01)
    for x,z,k in((-2.5,-1.0,1.),(3.0,-.9,1.15),(-3.7,.0,.8)):
        with s.at(x,0,z,0,k):
            s.cone(s.mat('#8a5434'),0,.05,0,.11,1.1,.07)
            for i in range(9): g=s.mat(['#4f9a5b','#74b567','#3c8052'][i%3],'#2f6d4b',tex=7,scale=5); a=i*2.4; s.ell(g,.38*math.cos(a)*(i%4)/3,1.55+.17*(i%5)-.1,.38*math.sin(a)*(i%4)/3,.46,.4,.46)
    for y,z in((.5,.05),(.5,.22),(.72,-.12),(.9,-.16)): s.box(oak,-.15,y,z,2.5,.05,.14,.02)
    for x in(-1.2,.9): s.box(ink,x,.27,.08,.07,.5,.42,.02); s.box(ink,x,.7,-.16,.07,.6,.06,.02)
    s.layer=1; pawn(s,-.8,.55,.1,14,'litchi',2,'chignon',1.25,(.13,.42,.3)); s.layer=2; pawn(s,.35,.55,.1,-16,'ciel',0,'casquette',1.25,(.13,.42,.3)); s.layer=0
    cup(s,-.7,.98,.52,'#f4b6bd',1.3); cup(s,.25,.98,.52,'#b9d48b',1.3)
    s.layer=3; cat(s,1.6,0,1.05,-20,1.3); s.layer=4; pawn(s,-2.3,0,1.35,38,'mangue',3,'bonnet',1.35,(.25,.45,.2)); s.layer=0
    s.box(s.mat('#8b74c9',coat=.6),-.2,.55,.2,.42,.07,.3,.01); s.box(s.mat('#f6b22e',coat=.6),-.2,.62,.2,.38,.06,.28,.01)
    s.cyl(ink,2.35,0,.0,.05,2.3); s.cyl(ink,2.35,2.3,.0,.14,.04); s.light(2.35,2.48,.0,.14,(130,88,46)); s.light(-5,3.5,4.5,.25,(30,20,11)); s.cyl(ink,2.35,2.62,.0,.15,.05)
    for i in range(26): x,z=r.uniform(-4,4),r.choice([r.uniform(2.2,3.2),r.uniform(-1.6,-.4)]); s.cone(s.mat('#4f9a5b'),x,0,z,.012,.12,.008); s.ball(s.mat(r.choice(['#f6b22e','#ee6a5b','#fff1da','#8b74c9'])),x,.16,z,.045)
    return s
def groupe(tie=False):
    s=Scene(); r=random.Random(3); s.box(s.mat('#dcae80','#b07d52',tex=1,scale=3.4,coat=.7,rough=.18),0,-.15,0,9.5,.3,3.8,.12)
    row=[('mangue',0,'casquette'),('ciel',5,'chignon'),('litchi',1,'lunettes'),('menthe',3,'casque'),('taro',4,'sorcier'),('peche',2,'cheveux'),('ciel',1,'bonnet')]
    for i,(c,k,h) in enumerate(row):
        x=-3.3+1.1*i; b=i%2; s.layer=i+1; pawn(s,x,.0,-.55 if b else .35,(-x*5),c,k,'cheveux' if tie and h in('sorcier','casque','bonnet','casquette') else h,1.75 if b else 1.5,(.27,.5 if i%3 else .8,.12),tie=['#e4573d','#2a2f3a','#f6b22e'][i%3] if tie else None)
    for x in(-3.5,0,3.5): s.light(x,4.6,3.2,.22,(62,42,23))
    s.layer=8; cat(s,.55,0,1.2,-8,1.25); s.layer=0; die(s,-1.25,.13,1.25,28,2,'#e4573d'); die(s,-1.65,.13,1.05,65,2,'#fff6e6'); plant(s,-4.2,0,-.9,1.5,'#f6b22e',18,2,.8); plant(s,4.25,0,-.9,1.45,'#2f8079',18,4,.8); cup(s,2.2,0,1.2,'#f4b6bd',2.1)
    if tie: s.cone(s.mat('#f3bd3e',coat=1.75,rough=.15),-.35,.12,1.2,.03,.16,.03); s.cone(s.mat('#f3bd3e',coat=1.75,rough=.15),-.35,.3,1.2,.05,.14,.13); s.cyl(s.mat('#8a5434'),-.35,0,1.2,.11,.1)
    return s
def avatars():
    s=Scene()
    for j,c in enumerate(['mangue','litchi','menthe','ciel','taro','peche']):
        for i,h in enumerate(HATS): pawn(s,(i-3.5)*1.0,(2.5-j)*1.62,0,9 if i%2 else -9,c,(i*2+j)%6,'cheveux' if h=='aucun' else h,1.12)
    return s
def chat():
    s=Scene(); s.cyl(s.mat('#7cc0b4','#f7e3c0',tex=5,scale=3.4),0,-.02,0,1.15,.03); s.layer=1; cat(s,0,0,0,12,1.7); s.layer=0; die(s,.72,.11,.3,30,1.7,'#e4573d'); s.cyl(s.mat('#4a93c4'),-.72,0,.35,.2,.07); return s
CAMS={'club':(club,[8.4,8.0,14.2,.12,.55,.12,33.0,0,10]),'jeux-video':(lambda:club(True),[-4.75,1.75,.95,-2.15,1.0,-.9,50,.03,2.9]),'societe':(club,[2.5,2.35,5.5,2.45,1.02,.7,39,.04,4.3]),'jdr':(club,[.26,2.5,.8,.22,1.02,-2.3,43,.025,3.2]),
 'figurines':(club,[-3.15,1.85,4.6,-3.98,.98,2.3,39,.03,2.35]),'sortie':(dehors,[1.1,1.75,7.4,-.1,1.35,0,38,0,7]),'groupe':(groupe,[0,2.6,10.5,0,1.0,0,38,0,9]),'entreprise':(lambda:groupe(True),[0,2.6,10.5,0,1.0,0,38,0,9]),'avatars':(avatars,[0,2.0,42,0,.75,0,13.58,0,40]),'chat':(chat,[0,1.9,5.6,0,.42,0,30,0,5])}
if __name__=='__main__':
    for n in sys.argv[1:] or CAMS: f,cam=CAMS[n]; f().write(n+'.txt',cam)
