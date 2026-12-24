import json,numpy as np
D=json.load(open('/tmp/w/ubfc.json')); rng=np.random.default_rng(1)
def mk(name,f):
    json.dump({k:dict(t=v['t'],rgb=f(k,np.array(v['t']),np.array(v['rgb'])).tolist()) for k,v in D.items()},open(f'/tmp/w/s_{name}.json','w'))
for sd in (0.1,0.2,0.4,0.8): mk('noise%g'%sd,lambda k,t,c: c+rng.normal(size=c.shape)*sd)
# lighting: slow drift 10%, plus auto-exposure steps of 6% every ~12 s
def light(k,t,c):
    g=1+.05*np.sin(t*.5)+.03*np.sin(t*1.7); s=np.cumsum((np.arange(len(t))%360==180)*rng.choice([-.06,.06],len(t))); return c*(g+s)[:,None]
mk('light',light)
# head movement: brightness swings 3% at random rhythm 0.8-2 Hz in half of the time, slightly different per channel (specular/shadow mix)
def move(k,t,c):
    a=np.interp(t,np.arange(0,t[-1]+4,4),rng.choice([0,1],len(np.arange(0,t[-1]+4,4)))); f=np.interp(t,np.arange(0,t[-1]+2,2),rng.uniform(.8,2,len(np.arange(0,t[-1]+2,2)))); m=.03*a*np.sin(2*np.pi*np.cumsum(f*np.gradient(t)))
    w=np.array([1,1.06,1.12]); return c*(1+m[:,None]*w)
mk('move',move)
A=np.load('/tmp/w/biases.npy',allow_pickle=True).item(); N={}
for c in ('India','Sierra_Leone'):
    for i in range(1,45):
        tr=[A[f'{c}/video{i}_{r}.avi'][1] for r in('forehead','leftcheek','rightcheek')]; n=min(1500,min(map(len,tr))); x=np.mean([q[:n] for q in tr],0)
        if x.min()>1: N[f'{c}{i}']=dict(t=(np.arange(n)/25).tolist(),rgb=x.tolist())
json.dump(N,open('/tmp/w/s_nopulse.json','w'))
W={}
for i in range(40):
    n=1500; x=np.array([120,90,80.])+np.cumsum(rng.normal(size=(n,3))*.02,0)+np.cumsum(rng.normal(size=(n,1))*.05,0)+rng.normal(size=(n,3))*rng.choice([.05,.2,.5]); W[f'w{i}']=dict(t=(np.arange(n)/30).tolist(),rgb=x.tolist())
json.dump(W,open('/tmp/w/s_white.json','w')); print(len(N))
def move2(k,t,c):
    a=np.interp(t,np.arange(0,t[-1]+4,4),rng.choice([0,1],len(np.arange(0,t[-1]+4,4)))); f=np.interp(t,np.arange(0,t[-1]+3,3),rng.uniform(.8,2.2,len(np.arange(0,t[-1]+3,3)))); m=.03*a*np.sin(2*np.pi*np.cumsum(f*np.gradient(t)))+.01*a*np.cumsum(rng.normal(size=len(t)))*.1
    return c*(1+m[:,None]*np.array([1,1.25,1.4]))
mk('move2',move2)
