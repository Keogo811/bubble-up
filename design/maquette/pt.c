// Petit traceur de chemins. Usage : pt scene.txt out.bin largeur hauteur echantillons [graine]
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
#include <omp.h>
typedef struct{float x,y,z;}V;
static inline V v(float x,float y,float z){V r={x,y,z};return r;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);} static inline V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);} static inline V had(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V norm(V a){return mul(a,1.f/sqrtf(dot(a,a)));} static inline V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
typedef struct{int type,mat,layer;float R[9];V p;float a[4];V lo,hi;}Prim;   // 0 boîte 1 cône arrondi 2 cylindre 3 ellipsoïde
typedef struct{V c,c2,e;float coat,rough,scale;int tex,group,glass;}Mat;
typedef struct{V lo,hi;int l,r,s,n;}Node;
static Prim*P;static int nP;static Mat M[1024];static Node*N;static int nN;static int*I;
typedef struct{V c;float r;V e;}SL; static SL L[128];static int nL;
static struct{V c,u,w,e,n;float area;int on;}T; static V sunD,sunC,skyT,skyH,gnd;static float sunA;
static V camP,camF,camU,camR;static float camT,apert,focus;
static inline V tol(Prim*q,V d){return v(q->R[0]*d.x+q->R[3]*d.y+q->R[6]*d.z,q->R[1]*d.x+q->R[4]*d.y+q->R[7]*d.z,q->R[2]*d.x+q->R[5]*d.y+q->R[8]*d.z);}
static inline V tow(Prim*q,V d){return v(q->R[0]*d.x+q->R[1]*d.y+q->R[2]*d.z,q->R[3]*d.x+q->R[4]*d.y+q->R[5]*d.z,q->R[6]*d.x+q->R[7]*d.y+q->R[8]*d.z);}
static inline float sg(float x){return x<0?-1:1;}
static float hitP(Prim*q,V o,V d){
  V ro=tol(q,sub(o,q->p)),rd=tol(q,d);
  if(q->type==0){float r=q->a[3];V s=v(q->a[0]-r,q->a[1]-r,q->a[2]-r);V m=v(1.f/rd.x,1.f/rd.y,1.f/rd.z);V n=had(m,ro);V k=v(fabsf(m.x)*(s.x+r),fabsf(m.y)*(s.y+r),fabsf(m.z)*(s.z+r));
    float tn=fmaxf(fmaxf(-n.x-k.x,-n.y-k.y),-n.z-k.z),tf=fminf(fminf(-n.x+k.x,-n.y+k.y),-n.z+k.z);if(tn>tf||tf<0)return -1;if(r<=0)return tn>1e-4f?tn:-1;if(tn<-1e-3f)return -1;
    V p=add(ro,mul(rd,tn));V S=v(sg(p.x),sg(p.y),sg(p.z));ro=had(ro,S);rd=had(rd,S);p=had(p,S);p=sub(p,s);float a=fmaxf(p.x,p.y),b=fmaxf(p.y,p.z),c=fmaxf(p.z,p.x);if(fminf(fminf(a,b),c)<0)return tn;
    V oc=sub(ro,s),dd=had(rd,rd),oo=had(oc,oc),od=had(oc,rd);float r2=r*r,t=1e20f;
    {float B=od.x+od.y+od.z,C=oo.x+oo.y+oo.z-r2,h=B*B-C;if(h>0)t=-B-sqrtf(h);}
    #define EDGE(X,Y,Z) {float A=dd.Y+dd.Z,B=od.Y+od.Z,C=oo.Y+oo.Z-r2,h=B*B-A*C;if(h>0){h=(-B-sqrtf(h))/A;if(h>0&&h<t&&fabsf(ro.X+rd.X*h)<s.X)t=h;}}
    EDGE(x,y,z) EDGE(y,z,x) EDGE(z,x,y)
    return t>1e19f?-1:t;}
  float sh_=0;if(q->type){sh_=-dot(ro,rd);ro=add(ro,mul(rd,sh_));}
  if(q->type==1){float ra=q->a[0],h0=q->a[1],rb=q->a[2];V ob=v(ro.x,ro.y-h0,ro.z);float rr=ra-rb,m0=h0*h0,m1=h0*ro.y,m2=h0*rd.y,m3=dot(rd,ro),m5=dot(ro,ro),m6=dot(ob,rd),m7=dot(ob,ob),d2=m0-rr*rr;
    if(d2>0){float k2=d2-m2*m2,k1=d2*m3-m1*m2+m2*rr*ra,k0=d2*m5-m1*m1+m1*rr*ra*2-m0*ra*ra,h=k1*k1-k0*k2;if(h<0)return -1;float t=(-sqrtf(h)-k1)/k2,y=m1-ra*rr+t*m2;if(y>0&&y<d2)return t+sh_;}
    float h1=m3*m3-m5+ra*ra,h2=m6*m6-m7+rb*rb,t=1e20f;if(h1>0)t=-m3-sqrtf(h1);if(h2>0){float u=-m6-sqrtf(h2);if(u<t)t=u;}return t>1e19f?-1:t+sh_;}
  if(q->type==2){float R=q->a[0],H=q->a[1],a=rd.x*rd.x+rd.z*rd.z,b=ro.x*rd.x+ro.z*rd.z,c=ro.x*ro.x+ro.z*ro.z-R*R,h=b*b-a*c;if(h<0)return -1;h=sqrtf(h);float t0=(-b-h)/a,t1=(-b+h)/a,y0=(-H-ro.y)/rd.y,y1=(H-ro.y)/rd.y;if(y0>y1){float t=y0;y0=y1;y1=t;}float n=fmaxf(t0,y0),f=fminf(t1,y1);return n<=f?n+sh_:-1;}
  V s=v(1/q->a[0],1/q->a[1],1/q->a[2]);V O=had(ro,s),D=had(rd,s);float a=dot(D,D),b=dot(O,D),c=dot(O,O)-1,h=b*b-a*c;return h<0?-1:(-b-sqrtf(h))/a+sh_;}
static V nrm(Prim*q,V w){V p=tol(q,sub(w,q->p)),n;
  if(q->type==0){float r=q->a[3];V s=v(q->a[0]-r,q->a[1]-r,q->a[2]-r);if(r>0){V e=v(fmaxf(fabsf(p.x)-s.x,0),fmaxf(fabsf(p.y)-s.y,0),fmaxf(fabsf(p.z)-s.z,0));n=v(sg(p.x)*e.x,sg(p.y)*e.y,sg(p.z)*e.z);if(dot(n,n)<1e-12f)n=v(0,1,0);}else{float a=fabsf(p.x)/s.x,b=fabsf(p.y)/s.y,c=fabsf(p.z)/s.z;n=a>b&&a>c?v(sg(p.x),0,0):b>c?v(0,sg(p.y),0):v(0,0,sg(p.z));}}
  else if(q->type==1){float ra=q->a[0],h=q->a[1],rb=q->a[2],rr=ra-rb,d2=h*h-rr*rr,y=h*p.y-ra*rr;if(d2>0&&y>0&&y<d2)n=sub(mul(p,d2),v(0,h*y,0));else if(y<=0||d2<=0)n=(d2<=0&&rb>ra)?v(p.x,p.y-h,p.z):p;else n=v(p.x,p.y-h,p.z);}
  else if(q->type==2){n=fabsf(p.y)>q->a[1]-1e-4f*(1+q->a[1])?v(0,sg(p.y),0):v(p.x,0,p.z);}
  else n=v(p.x/(q->a[0]*q->a[0]),p.y/(q->a[1]*q->a[1]),p.z/(q->a[2]*q->a[2]));
  return tow(q,norm(n));}
static inline int bb(V lo,V hi,V o,V i,float tm){float a=(lo.x-o.x)*i.x,b=(hi.x-o.x)*i.x,n=fminf(a,b),f=fmaxf(a,b);a=(lo.y-o.y)*i.y;b=(hi.y-o.y)*i.y;n=fmaxf(n,fminf(a,b));f=fminf(f,fmaxf(a,b));a=(lo.z-o.z)*i.z;b=(hi.z-o.z)*i.z;n=fmaxf(n,fminf(a,b));f=fminf(f,fmaxf(a,b));return n<=f&&f>0&&n<tm;}
static int build(int s,int n){int k=nN++;Node*q=&N[k];q->lo=v(1e9,1e9,1e9);q->hi=v(-1e9,-1e9,-1e9);for(int i=s;i<s+n;i++){Prim*p=&P[I[i]];q->lo=v(fminf(q->lo.x,p->lo.x),fminf(q->lo.y,p->lo.y),fminf(q->lo.z,p->lo.z));q->hi=v(fmaxf(q->hi.x,p->hi.x),fmaxf(q->hi.y,p->hi.y),fmaxf(q->hi.z,p->hi.z));}
  if(n<=3){q->s=s;q->n=n;return k;}
  // SAH simple par tri sur chaque axe
  float best=1e30f;int ba=0,bi=n/2;float*A=malloc(sizeof(float)*n);
  for(int ax=0;ax<3;ax++){for(int i=s+1;i<s+n;i++){int x=I[i];float kx=ax==0?P[x].lo.x+P[x].hi.x:ax==1?P[x].lo.y+P[x].hi.y:P[x].lo.z+P[x].hi.z;int j=i-1;while(j>=s){int y=I[j];float ky=ax==0?P[y].lo.x+P[y].hi.x:ax==1?P[y].lo.y+P[y].hi.y:P[y].lo.z+P[y].hi.z;if(ky<=kx)break;I[j+1]=I[j];j--;}I[j+1]=x;}
    V lo=v(1e9,1e9,1e9),hi=v(-1e9,-1e9,-1e9);for(int i=n-1;i>0;i--){Prim*p=&P[I[s+i]];lo=v(fminf(lo.x,p->lo.x),fminf(lo.y,p->lo.y),fminf(lo.z,p->lo.z));hi=v(fmaxf(hi.x,p->hi.x),fmaxf(hi.y,p->hi.y),fmaxf(hi.z,p->hi.z));V e=sub(hi,lo);A[i]=(e.x*e.y+e.y*e.z+e.z*e.x)*(n-i);}
    lo=v(1e9,1e9,1e9);hi=v(-1e9,-1e9,-1e9);for(int i=1;i<n;i++){Prim*p=&P[I[s+i-1]];lo=v(fminf(lo.x,p->lo.x),fminf(lo.y,p->lo.y),fminf(lo.z,p->lo.z));hi=v(fmaxf(hi.x,p->hi.x),fmaxf(hi.y,p->hi.y),fmaxf(hi.z,p->hi.z));V e=sub(hi,lo);float c=(e.x*e.y+e.y*e.z+e.z*e.x)*i+A[i];if(c<best){best=c;ba=ax;bi=i;}}}
  free(A);if(ba!=2){int ax=ba;for(int i=s+1;i<s+n;i++){int x=I[i];float kx=ax==0?P[x].lo.x+P[x].hi.x:P[x].lo.y+P[x].hi.y;int j=i-1;while(j>=s){int y=I[j];float ky=ax==0?P[y].lo.x+P[y].hi.x:P[y].lo.y+P[y].hi.y;if(ky<=kx)break;I[j+1]=I[j];j--;}I[j+1]=x;}}
  int l=build(s,bi),r=build(s+bi,n-bi);N[k].l=l;N[k].r=r;N[k].n=0;return k;}
// skip : ignorer les objets mobiles (couche >0)
static int trace(V o,V d,float*tm,int skip,int any){V i=v(1/d.x,1/d.y,1/d.z);int st[64],sp=0,h=-1;st[sp++]=0;while(sp){Node*q=&N[st[--sp]];if(!bb(q->lo,q->hi,o,i,*tm))continue;if(q->n){for(int k=q->s;k<q->s+q->n;k++){Prim*p=&P[I[k]];if(skip&&p->layer)continue;if(any&&(M[p->mat].glass||M[p->mat].group))continue;float t=hitP(p,o,d);if(t>8e-4f&&t<*tm){*tm=t;h=I[k];if(any)return h;}}}else{st[sp++]=q->l;st[sp++]=q->r;}}return h;}
static inline uint32_t rn(uint64_t*s){uint64_t o=*s;*s=o*6364136223846793005ULL+1442695040888963407ULL;uint32_t x=((o>>18)^o)>>27,r=o>>59;return(x>>r)|(x<<((-r)&31));} static inline float rf(uint64_t*s){return(rn(s)>>8)*(1.f/16777216.f);}
static V sky(V d){float t=d.y;if(t<0)return gnd;t=powf(t,.6f);return add(mul(skyH,1-t),mul(skyT,t));}
static inline void onb(V n,V*a,V*b){float s=n.z>=0?1:-1,q=-1/(s+n.z),c=n.x*n.y*q;*a=v(1+s*n.x*n.x*q,s*c,-s*n.x);*b=v(c,s+n.y*n.y*q,-n.y);}
static float h2(float a,float b){float x=sinf(a*127.1f+b*311.7f)*43758.547f;return x-floorf(x);}
static float vn(float x,float y){float a=floorf(x),b=floorf(y),f=x-a,g=y-b;f=f*f*(3-2*f);g=g*g*(3-2*g);return(h2(a,b)*(1-f)+h2(a+1,b)*f)*(1-g)+(h2(a,b+1)*(1-f)+h2(a+1,b+1)*f)*g;}
static V tex(Mat*m,Prim*q,V w,V n){V p=tol(q,sub(w,q->p));V ln=tol(q,n);float s=m->scale;float a,b;if(fabsf(ln.y)>.6f){a=p.x;b=p.z;}else if(fabsf(ln.x)>.6f){a=p.z;b=p.y;}else{a=p.x;b=p.y;}
  float k=0;switch(m->tex){
   case 1:{float r=floorf(b*s),o=h2(r,3)*7,u=a*s*.28f+o;float c=floorf(u);k=.55f*h2(r,c)+.25f*vn(a*s*1.2f+r*9,b*s*9)+.0f;float g=b*s-r;if(g<.035f||u-c<.012f)k=1.25f;break;} // parquet
   case 2:{k=.35f*vn(p.y*s*.5f+h2(q->p.x,q->p.z)*30,(p.x+p.z)*s*3)+.3f*vn(p.y*s*2,(p.x+p.z)*s*9);break;} // bois tourné
   case 3:k=((int)floorf(a*s+100)+(int)floorf(b*s+100))&1;break; // damier
   case 4:k=((int)floorf(b*s+100))&1;break; // rayures
   case 5:{float r=sqrtf(a*a+b*b)*s;k=((int)floorf(r))&1;break;} // tapis rond
   case 6:{float u=a*s,z=b*s;float r=floorf(z),x=u+(((int)r)&1)*.5f;float fx=x-floorf(x),fz=z-r;k=(fx<.05f||fz<.09f)?1:.35f*h2(floorf(x),r);break;} // briques
   case 7:{k=vn(a*s,b*s)*.6f+vn(a*s*2.7f,b*s*2.7f)*.4f;break;} // tissu, feuillage
   case 8:{float u=a*s,z=b*s;float g=h2(floorf(u),floorf(z));k=g>.62f?1:0;break;}
   case 9:{ // écran : circuit, collines, ciel
     float u=p.z/q->a[2],z=p.y/q->a[1];V c;if(z>.12f+.1f*sinf(u*4)){c=v(.42f,.78f,1.f);float cl=vn(u*4+3,z*7);if(cl>.66f)c=v(1,1,1);}else{c=v(.35f,.82f,.32f);float w=.13f+(.15f-z)*.62f,x=u-.18f*sinf(z*5+1);if(fabsf(x)<w){c=v(.30f,.29f,.36f);if(fabsf(x)>w*.86f)c=((int)floorf(z*14+50)&1)?v(1,.25f,.2f):v(1,1,1);}}return c;}
   case 10:{float u=(a/q->a[0]+1)*.5f,z=(b/q->a[2]+1)*.5f;float x=fabsf(u-.5f),y=fabsf(z-.5f);k=(fmaxf(x,y)>.43f||(fmaxf(x,y)<.36f&&fmaxf(x,y)>.335f))?1:0;break;} // tapis bordé
  }
  k=k<0?0:k>1.25f?1.25f:k;return add(mul(m->c,1-k),mul(m->c2,k));}
typedef struct{V g[3];}G3;
static void shade(V o,V d,int skip,uint64_t*s,G3*out,float*al,V*An,V*Aa,float*Az,int*Lh,int first,float t0){
  V th=v(1,1,1);int spec=1,dif=0;memset(out,0,sizeof*out);*al=0;*An=v(0,0,0);*Aa=v(0,0,0);*Az=0;*Lh=0;int seen=0;
  for(int dep=0;dep<7;dep++){float t=1e9;int h;if(dep==0&&first>=-1){h=first;t=t0;}else h=trace(o,d,&t,skip&&!seen,0);
    if(h<0){if(seen){if(!(spec==2))out->g[0]=add(out->g[0],had(th,sky(d)));else out->g[0]=add(out->g[0],had(th,sky(d)));}return;}
    Prim*q=&P[h];Mat*m=&M[q->mat];V p=add(o,mul(d,t));V n=nrm(q,p);if(dot(n,d)>0)n=mul(n,-1);
    if(!seen){*al=1;*Lh=q->layer;*An=n;*Az=t;}
    if(m->group){V e=m->tex?had(tex(m,q,p,n),m->e):m->e;if(m->group==2)e=mul(e,.2f);if(!seen)*Aa=v(1,1,1);if(spec&&!dif)out->g[m->group]=add(out->g[m->group],had(th,e));return;}
    V c=m->tex?tex(m,q,p,n):m->c;if(!seen)*Aa=c;
    if(m->glass){float f=.04f+.96f*powf(1-fabsf(dot(n,d)),5);if(rf(s)<f){d=sub(d,mul(n,2*dot(n,d)));o=add(p,mul(n,1e-3f));}else{th=had(th,m->c);o=add(p,mul(d,2e-3f));}seen=1;spec=1;continue;}
    seen=1;
    if(m->coat>0){float f=m->coat*(.04f+.96f*powf(1-fabsf(dot(n,d)),5));if(m->coat>1)f=fminf(1,m->coat-1);if(rf(s)<f){V r=sub(d,mul(n,2*dot(n,d)));float z=1-2*rf(s),a=6.2832f*rf(s),q2=sqrtf(1-z*z);r=norm(add(r,mul(v(q2*cosf(a),q2*sinf(a),z),m->rough)));if(dot(r,n)<=0)return;if(m->coat>1)th=had(th,c);d=r;o=add(p,mul(n,1e-3f));spec=1;continue;}}
    th=had(th,c);V O=add(p,mul(n,1.5e-3f));
    // soleil
    {V a,b;onb(sunD,&a,&b);float r=sunA*sqrtf(rf(s)),f=6.2832f*rf(s);V l=norm(add(sunD,add(mul(a,r*cosf(f)),mul(b,r*sinf(f)))));float k=dot(n,l);if(k>0&&sunC.x>0){float tm=1e9;if(trace(O,l,&tm,0,1)<0)out->g[0]=add(out->g[0],mul(had(th,sunC),k));}}
    if(nL){float cw[128],W=0;for(int q0=0;q0<nL;q0++){V e=sub(L[q0].c,O);float dd=dot(e,e),kk=dot(e,n);W+=kk>-L[q0].r?(L[q0].e.x+L[q0].e.y)*L[q0].r*L[q0].r/(dd+.02f):0;cw[q0]=W;}if(W<=0)goto nol;float u0=rf(s)*W;int i=0;while(i<nL-1&&cw[i]<u0)i++;float pi_=(cw[i]-(i?cw[i-1]:0))/W;SL*l=&L[i];V dc=sub(l->c,O);float d2=dot(dc,dc);V w=mul(dc,1/sqrtf(d2)),a,b;onb(w,&a,&b);float st=l->r*l->r/d2;if(st<.98f){float ct=sqrtf(1-st),z=1-rf(s)*(1-ct),q2=sqrtf(fmaxf(0,1-z*z)),f=6.2832f*rf(s);V u=norm(add(mul(w,z),add(mul(a,q2*cosf(f)),mul(b,q2*sinf(f)))));float k=dot(n,u);if(k>0){float tm=sqrtf(d2)-l->r;if(trace(O,u,&tm,0,1)<0)out->g[1]=add(out->g[1],mul(had(th,l->e),k*2*(1-ct)/pi_));}}} nol:;
    if(T.on){V y=add(T.c,add(mul(T.u,2*rf(s)-1),mul(T.w,2*rf(s)-1)));V dc=sub(y,O);float d2=dot(dc,dc),ds=sqrtf(d2);V w=mul(dc,1/ds);float k=dot(n,w),kl=-dot(T.n,w);if(k>0&&kl>0){float tm=ds-.03f;if(trace(O,w,&tm,0,1)<0)out->g[2]=add(out->g[2],mul(had(th,T.e),k*kl*T.area/d2*.31831f));}}
    float r1=rf(s),r2=6.2832f*rf(s),q1=sqrtf(r1);V a,b;onb(n,&a,&b);d=norm(add(add(mul(a,q1*cosf(r2)),mul(b,q1*sinf(r2))),mul(n,sqrtf(1-r1))));o=O;spec=0;dif=1;
    if(dep>2){float k=fmaxf(th.x,fmaxf(th.y,th.z));if(k>.95f)k=.95f;if(rf(s)>k)return;th=mul(th,1/k);}
  }}
int main(int c,char**A){FILE*f=fopen(A[1],"r");int W=atoi(A[3]),H=atoi(A[4]),S=atoi(A[5]);uint64_t seed=c>6?atoi(A[6]):1;char k[32];int cap=20000;P=calloc(cap,sizeof(Prim));V look;float fov;
  while(fscanf(f,"%31s",k)==1){
    if(!strcmp(k,"cam")){V up=v(0,1,0);if(fscanf(f,"%f%f%f%f%f%f%f%f%f",&camP.x,&camP.y,&camP.z,&look.x,&look.y,&look.z,&fov,&apert,&focus)!=9)return 1;camF=norm(sub(look,camP));camR=norm(cross(camF,up));camU=cross(camR,camF);camT=tanf(fov*.0087266f);}
    else if(!strcmp(k,"sun")){if(fscanf(f,"%f%f%f%f%f%f%f",&sunD.x,&sunD.y,&sunD.z,&sunC.x,&sunC.y,&sunC.z,&sunA)!=7)return 1;sunD=norm(sunD);}
    else if(!strcmp(k,"sky")){if(fscanf(f,"%f%f%f%f%f%f%f%f%f",&skyT.x,&skyT.y,&skyT.z,&skyH.x,&skyH.y,&skyH.z,&gnd.x,&gnd.y,&gnd.z)!=9)return 1;}
    else if(!strcmp(k,"mat")){int i;if(fscanf(f,"%d",&i)!=1)return 1;Mat*m=&M[i];if(fscanf(f,"%f%f%f%f%f%f%f%f%f%f%f%d%f%d%d",&m->c.x,&m->c.y,&m->c.z,&m->c2.x,&m->c2.y,&m->c2.z,&m->e.x,&m->e.y,&m->e.z,&m->coat,&m->rough,&m->tex,&m->scale,&m->group,&m->glass)!=15)return 1;}
    else if(!strcmp(k,"p")){Prim*q=&P[nP++];if(fscanf(f,"%d%d%d%f%f%f",&q->type,&q->mat,&q->layer,&q->p.x,&q->p.y,&q->p.z)!=6)return 1;for(int i=0;i<9;i++)if(fscanf(f,"%f",&q->R[i])!=1)return 1;for(int i=0;i<4;i++)if(fscanf(f,"%f",&q->a[i])!=1)return 1;
      V lo,hi;if(q->type==0||q->type==3){hi=v(q->a[0],q->a[1],q->a[2]);lo=mul(hi,-1);}else if(q->type==2){hi=v(q->a[0],q->a[1],q->a[0]);lo=mul(hi,-1);}else{float m=fmaxf(q->a[0],q->a[2]);lo=v(-m,-q->a[0],-m);hi=v(m,q->a[1]+q->a[2],m);if(-q->a[0]>q->a[1]-q->a[2])lo.y=q->a[1]-q->a[2];if(hi.y<q->a[0])hi.y=q->a[0];}
      q->lo=v(1e9,1e9,1e9);q->hi=v(-1e9,-1e9,-1e9);for(int i=0;i<8;i++){V w=add(q->p,tow(q,v(i&1?hi.x:lo.x,i&2?hi.y:lo.y,i&4?hi.z:lo.z)));q->lo=v(fminf(q->lo.x,w.x-1e-3f),fminf(q->lo.y,w.y-1e-3f),fminf(q->lo.z,w.z-1e-3f));q->hi=v(fmaxf(q->hi.x,w.x+1e-3f),fmaxf(q->hi.y,w.y+1e-3f),fmaxf(q->hi.z,w.z+1e-3f));}}}
  for(int i=0;i<nP;i++){Prim*q=&P[i];Mat*m=&M[q->mat];if(m->group==1&&q->type==3&&nL<128){L[nL].c=q->p;L[nL].r=q->a[0];L[nL].e=m->e;nL++;}
    if(m->group==2){T.on=1;T.n=tow(q,v(1,0,0));T.c=add(q->p,mul(T.n,q->a[0]));T.u=mul(tow(q,v(0,1,0)),q->a[1]);T.w=mul(tow(q,v(0,0,1)),q->a[2]);T.e=had(m->e,v(.42f,.62f,.62f));T.area=4*q->a[1]*q->a[2];}}
  I=malloc(sizeof(int)*nP);for(int i=0;i<nP;i++)I[i]=i;N=calloc(2*nP+2,sizeof(Node));build(0,nP);fprintf(stderr,"%d primitives, %d lampes\n",nP,nL);
  // image : base 3x3 + alpha + normale + albedo + profondeur = 17 ; couche mobile 3x3 + alpha + 7 = 17, + identifiant
  size_t F=35;float*O=calloc((size_t)W*H*F,sizeof(float));int done=0;
  #pragma omp parallel for schedule(dynamic,2)
  for(int y=0;y<H;y++){for(int x=0;x<W;x++){uint64_t s=(uint64_t)(y*(long)W+x)*0x9E3779B97F4A7C15ULL+seed*77777;rn(&s);float*b=O+((size_t)y*W+x)*F;
    for(int i=0;i<S;i++){float u=(2*(x+rf(&s))/W-1)*camT*W/H,w=(1-2*(y+rf(&s))/H)*camT;V d=norm(add(camF,add(mul(camR,u),mul(camU,w)))),o=camP;
      if(apert>0){float r=apert*sqrtf(rf(&s)),a=6.2832f*rf(&s);V fp=add(camP,mul(d,focus/dot(d,camF)));o=add(camP,add(mul(camR,r*cosf(a)),mul(camU,r*sinf(a))));d=norm(sub(fp,o));}
      G3 g;float al,z;V n,a;int lh;float t=1e9;int h=trace(o,d,&t,0,0);
      if(h>=0&&P[h].layer){shade(o,d,0,&s,&g,&al,&n,&a,&z,&lh,h,t);float*m=b+17;for(int q=0;q<3;q++){float l=fmaxf(g.g[q].x,fmaxf(g.g[q].y,g.g[q].z)),k=l>12?12/l:1;m[q*3]+=g.g[q].x*k;m[q*3+1]+=g.g[q].y*k;m[q*3+2]+=g.g[q].z*k;}m[9]+=al;m[10]+=n.x;m[11]+=n.y;m[12]+=n.z;m[13]+=a.x;m[14]+=a.y;m[15]+=a.z;m[16]+=z;b[34]=lh;t=1e9;h=trace(o,d,&t,1,0);}
      shade(o,d,1,&s,&g,&al,&n,&a,&z,&lh,h,t);for(int q=0;q<3;q++){float l=fmaxf(g.g[q].x,fmaxf(g.g[q].y,g.g[q].z)),k=l>12?12/l:1;b[q*3]+=g.g[q].x*k;b[q*3+1]+=g.g[q].y*k;b[q*3+2]+=g.g[q].z*k;}b[9]+=al;b[10]+=n.x;b[11]+=n.y;b[12]+=n.z;b[13]+=a.x;b[14]+=a.y;b[15]+=a.z;b[16]+=z;}
    for(int i=0;i<34;i++)b[i]/=S;}
    #pragma omp atomic
    done++;
    if(done%50==0)fprintf(stderr,"%d/%d\n",done,H);}
  f=fopen(A[2],"wb");fwrite(O,sizeof(float),(size_t)W*H*F,f);fclose(f);return 0;}
