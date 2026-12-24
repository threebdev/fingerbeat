import numpy as np, scipy.signal as ss
from multiprocessing import Pool
FS=30.
def bp(x,lo=.7,hi=3.0,fs=FS):
    s=ss.butter(2,[lo,hi],'band',fs=fs,output='sos'); return ss.sosfiltfilt(s,x,axis=0)
def pos(C,l=48):
    n=len(C); H=np.zeros(n)
    for i in range(0,n-l+1):
        X=C[i:i+l]; X=X/X.mean(0); a=X[:,1]-X[:,2]; b=X[:,1]+X[:,2]-2*X[:,0]
        h=a+a.std()/(b.std()+1e-12)*b; H[i:i+l]+=h-h.mean()
    return H
def chrom(C,l=48):
    n=len(C); H=np.zeros(n); w=np.hanning(l)
    for i in range(0,n-l+1,l//2):
        X=C[i:i+l]; X=X/X.mean(0)
        a=bp(3*X[:,0]-2*X[:,1]); b=bp(1.5*X[:,0]+X[:,1]-1.5*X[:,2])
        H[i:i+l]+=(a-a.std()/(b.std()+1e-12)*b)*w
    return H
def green(C): return -C[:,1]/C[:,1].mean()
def gr(C): X=C/C.mean(0); return X[:,0]-X[:,1]
def lgi(C):
    X=(C/C.mean(0)-1).T; X=(C/C.mean(0)).T; U,_,_=np.linalg.svd(X,full_matrices=False); s=U[:,:1]; return ((np.eye(3)-s@s.T)@X)[1]
def omit(C):
    X=(C/C.mean(0)).T; Q,_=np.linalg.qr(X); s=Q[:,:1]; return ((np.eye(3)-s@s.T)@X)[1]
def pbv(C):
    X=(C/C.mean(0)-1).T; p=np.array([.307,.77,.552])  # approx signature normalised
    pb=X.std(1); pb=pb/np.linalg.norm(pb); Q=X@X.T; W=np.linalg.solve(Q+1e-12*np.eye(3),p); return X.T@W
def ica(C):
    X=ss.detrend(C/C.mean(0),axis=0); X=bp(X); X=X-X.mean(0); d,E=np.linalg.eigh(np.cov(X.T)); Z=X@E/np.sqrt(d+1e-18)
    W=np.linalg.qr(np.random.default_rng(0).normal(size=(3,3)))[0]
    for _ in range(100):
        Y=Z@W; g=Y**3; W1=Z.T@g/len(Z)-3*W; u,_,v=np.linalg.svd(W1); W=u@v
    Y=Z@W; best=max(range(3),key=lambda i:spec(Y[:,i])[1]); return Y[:,best]
def spec(h,lo=.7,hi=3.0):
    h=ss.detrend(h)*np.hanning(len(h)); N=8192; P=np.abs(np.fft.rfft(h,N))**2; f=np.fft.rfftfreq(N,1/FS)
    m=(f>=lo)&(f<=hi); fi=f[m]; Pi=P[m]; k=np.argmax(Pi); f0=fi[k]
    bw=1.5/(len(h)/FS); sig=Pi[(abs(fi-f0)<bw)].sum(); return f0*60, sig/Pi.sum()
M=dict(GREEN=green,GR=gr,CHROM=chrom,POS=pos,LGI=lgi,OMIT=omit,PBV=pbv,ICA=ica)
def refhr(p,t):  # beats on reference pulse
    h=bp(p,.7,3.5); pk,_=ss.find_peaks(h,distance=9,prominence=.4*h.std()); 
    if len(pk)<4: return np.nan
    f,_=spec(h,.7,3.5); b=60*FS/np.median(np.diff(pk)); return (len(pk)-1)*60*FS/(pk[-1]-pk[0]) if abs(b-f)<8 else np.nan
def job(a):
    s,W=a; u=np.load('/tmp/w/ubfc.npy',allow_pickle=True).item()[s]; t=u['t']-u['t'][0]; g=np.arange(0,t[-1],1/FS)
    R=np.stack([np.interp(g,t,u['rgb'][:,i]) for i in range(3)],1); P=np.interp(g,t,u['ppg']); out=[]
    for e in np.arange(W,t[-1],2.):
        i=int(round((e-W)*FS)); C=R[i:i+int(W*FS)]
        if len(C)<W*FS: break
        r=refhr(P[i:i+int(W*FS)],0); out.append((s,e,r)+sum(((lambda h:spec(bp(h)))(M[m](C)) for m in M),()))
    return out
if __name__=='__main__':
    U=np.load('/tmp/w/ubfc.npy',allow_pickle=True).item(); 
    with Pool(4) as p:
        for W in (8,12,20):
            O=sum(p.map(job,[(s,W) for s in U]),[]); r=np.array([o[2] for o in O]); ok=np.isfinite(r)
            print('W',W,'n',len(O),'ref ok %.2f'%ok.mean())
            for j,m in enumerate(M):
                b=np.array([o[3+2*j] for o in O]); q=np.array([o[4+2*j] for o in O]); e=abs(b-r)[ok]; qq=q[ok]; top=e[qq>=np.quantile(qq,.4)]
                print('  %-6s MAE %.1f med %.1f w5 %.0f%% | best60%%: MAE %.1f w5 %.0f%%'%(m,e.mean(),np.median(e),100*(e<=5).mean(),top.mean(),100*(top<=5).mean()))
            np.save(f'/tmp/w/m{W}.npy',np.array(O,dtype=object),allow_pickle=True)
