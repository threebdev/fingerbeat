import numpy as np, csv, scipy.signal as ss
D=np.load('/tmp/w/biases.npy',allow_pickle=True).item()
R='DATA/AiPEX-Lab_rppg_biases/Ground_Truth/'
GT={}
for c in ('India','Sierra_Leone'):
    for r in list(csv.reader(open(R+c+'_GT.csv',encoding='utf-8-sig')))[1:]:
        if len(r)>1 and r[1].strip(): GT[c+'/'+r[0].strip()]=float(r[1])
def pos(C):  # C Nx3
    n=len(C); l=32; H=np.zeros(n)
    for i in range(0,n-l):
        X=C[i:i+l]; X=X/X.mean(0)-1
        a=X[:,1]-X[:,2]; b=X[:,1]+X[:,2]-2*X[:,0]
        h=a+a.std()/(b.std()+1e-12)*b; H[i:i+l]+=h-h.mean()
    return H
for k in sorted(GT, key=lambda s:(s.split('/')[0],int(s.split('video')[1]))):
    C=None
    tr=[D[k+'_'+r+'.avi'][1] for r in('forehead','leftcheek','rightcheek') if k+'_'+r+'.avi' in D]
    if not tr: print(k,'none'); continue
    n=min(map(len,tr)); dup=np.mean(np.all(np.abs(np.diff(tr[0],axis=0))<1e-9,1))
    P=0
    for t in tr:
        h=pos(t[:n]); f,p=ss.welch(h,1.0,nperseg=min(n,1024),nfft=8192); m=(f>0.015)&(f<0.2); P=P+p/p[m].sum()
    f0=f[m][np.argmax(P[m])]; snr=P[m].max()/np.median(P[m])
    0 and print(k,n,'dup%.2f'%dup,'peak cyc/frame %.4f'%f0,'snr %.1f'%snr,'GT %.1f'%GT[k],'implied fps %.1f'%(GT[k]/60/f0), 'n/120=%.1f'%(n/120))

F=np.arange(8,62,0.1); ks=[];Q=[]
for k in GT:
    tr=[D[k+'_'+r+'.avi'][1] for r in('forehead','leftcheek','rightcheek') if k+'_'+r+'.avi' in D]
    if not tr: continue
    n=min(map(len,tr))
    if n<1500: continue
    q=0
    for t in tr:
        h=pos(t[:n]); f,p=ss.welch(h,1.0,nperseg=512,nfft=16384); q=q+np.log(p)
    ks.append(k);Q.append(q/len(tr))
g=np.array([GT[k] for k in ks])
def st(g): return np.mean([np.interp(g[i]/60/F,f,Q[i]) for i in range(len(g))],0)
rng=np.random.default_rng(0); T=st(g); N=np.array([st(rng.permutation(g)) for _ in range(200)])
z=(T-N.mean(0))/N.std(0); o=np.argsort(-z)[:12]; print(len(g),[(round(F[i],1),round(z[i],2)) for i in o]); print('max z of null', np.percentile(((N-N.mean(0))/N.std(0)).max(1),[50,95]))
for x in (15,24,25,30,57.6,60): print(x,round(z[np.argmin(abs(F-x))],2))
