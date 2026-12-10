from gen import *
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
def U(a,b):
    d=np.array(b,float)-np.array(a,float);return d/np.hypot(*d)
def N_(u): return np.array([-u[1],u[0]])
def frame(S,E):
    S=np.array(S,float);E=np.array(E,float);u=U(S,E);return S,u,N_(u),np.hypot(*(E-S))
def pt(fr,p,lat): S,u,n,L=fr;return S+u*p+n*lat

def grp(fr,g,add):
    S,u,n,L=fr;W=g['W'];dp=g['dp'];p0=g['p0'];st=g['mstep'];am=g['mamp'];Rm=g['Rm']
    sg=1;p=st*0.9
    while p<p0-st*0.6:
        add(pt(fr,p,am*sg),Rm);sg=-sg;p+=st
    sgn=-sg  # 第一個髮夾頂點在與前一個 meander 相反側
    add(pt(fr,p0-dp,-sgn*W),g['Rl'])   # lead：從斜向轉進第一條橫腿
    for k in range(g['tips']):
        add(pt(fr,p0+dp*k,W*sgn),g['Rh'][k]);sgn=-sgn
    add(pt(fr,p0+dp*g['tips'],sgn*W),g['Rl'])  # trail：最後一條橫腿結束、轉回斜向
    sg=sgn
    pp=p0+dp*g['tips']+ st*0.5
    while pp<L-260:
        add(pt(fr,pp,am*sg),Rm);sg=-sg;pp+=st

def build(par):
    c=LMXY;V=[];R=[]
    def add(p,r): V.append(np.array(p,float));R.append(r)
    # ---- A: c1→c5 ----
    add(c['start'],0)
    legs=[('start','saddle'),('saddle','erzi'),('erzi','datun'),('datun','arch')]
    A=par['A'];sg=1
    for (a,b) in legs:
        fr=frame(c[a],c[b]);S,u,n,L=fr
        m=int(L//par['step']);
        for k in range(1,m+1):
            add(pt(fr,k*L/(m+1),A*sg*(1 if k%2 else -1)),par['Rm']);
        sg=-sg if m%2==0 else sg
        if b!='arch': add(c[b],par['Rc'])
        else: add(c[b],150)
    # ---- B: arch→h1end，中段 4 個髮夾 ----
    fr=frame(c['arch'],c['h1end']);S,u,n,L=fr;g=par['g1']
    W=g['W'];dp=g['dp'];p0=g['p0']
    grp(fr,g,add)
    add(c['h1end'],par['Rc'])
    # ---- C: h1end→h2end ----
    fr=frame(c['h1end'],c['h2end']);S,u,n,L=fr;g=par['g2']
    W=g['W'];dp=g['dp'];p0=g['p0']
    grp(fr,g,add)
    add(c['h2end'],par['Rend'])
    # ---- D: 直線 → finish → 延伸 ----
    u=U(c['h2end'],c['finish']);add(np.array(c['finish'])+u*par['runout'],0)
    return V,R
