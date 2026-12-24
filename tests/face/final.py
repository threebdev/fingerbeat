import json,numpy as np,sys
from score import refat
U=sorted(json.load(open('/tmp/w/ubfc.json'))); DEV=set(U[::2]); TEST=set(U[1::2]); C={}
def rf(k,a,b):
    q=(k,round(a,2),round(b,2))
    if q not in C: C[q]=refat(k,a,b)
    return C[q]
def go(f,subs=None,ref=True):
    R=json.load(open(f'/tmp/w/p_{f}.json')); n=s=who=tot=0; E=[]; first=[]; per={}
    for k in R:
        if subs is not None and k not in subs: continue
        tot+=1; e=[]; ff=None
        for t,t0,v,_,_ in R[k]:
            if v>0 and ff is None: ff=t
            if t<9.5: continue
            n+=1
            if v>0:
                s+=1
                if ref: r=rf(k,t0,t); np.isfinite(r) and e.append(abs(v-r))
        who+=ff is not None; ff and first.append(ff); E+=e; per[k]=(np.mean(e) if e else np.nan)
    E=np.array(E); 
    return ('shown %.1f%% of time, people %d/%d'%(100*s/n,who,tot)+(', MAE %.2f med %.2f within5 %.1f%% within10 %.1f%% max %.0f, first %.1fs'%(E.mean(),np.median(E),100*(E<=5).mean(),100*(E<=10).mean(),E.max(),np.median(first)) if len(E) else '')),per
if __name__=='__main__':
    print('DEV ',go('ubfc',DEV)[0]); print('TEST',go('ubfc',TEST)[0]); print('ALL ',go('ubfc')[0]); print('worst',sorted(((round(b,1),a) for a,b in go('ubfc')[1].items() if b==b),reverse=True)[:5],'none',[a for a,b in go('ubfc')[1].items() if b!=b])
    for c in ('noise0.1','noise0.2','noise0.4','noise0.8','light','move2','fps15'): print('TEST',c,go('s_'+c,TEST)[0])
    for c in ('nopulse','white'): print(c,go('s_'+c,None,False)[0])
    print('vids',go('vids')[0],go('vids')[1])
