import numpy as np,json,csv
U=np.load('/tmp/w/ubfc.npy',allow_pickle=True).item(); D={}; ref={}
for s,u in U.items():
    t=u['t']-u['t'][0]; k=np.r_[True,np.diff(t)>0]; D[s]=dict(t=t[k].tolist(),rgb=u['rgb'][k].tolist()); ref[s]=(t[k],u['ppg'][k])
json.dump(D,open('/tmp/w/ubfc.json','w'))
X='DATA/'; V={}
r=lambda f:[x['c'][:3] for x in json.load(open(f))]
V['v1']=dict(t=(np.arange(354)*27187/818283).tolist(),rgb=r('/tmp/w/v1.json'))
V['v2']=dict(t=(np.arange(630)/30).tolist(),rgb=r('/tmp/w/v2.json'))
f=np.loadtxt(X+'KegangWangCCNU_PhysRecorder/Example/v01/frames_timestamp.csv',delimiter=',',skiprows=1); b=np.loadtxt(X+'KegangWangCCNU_PhysRecorder/Example/v01/BVP.csv',delimiter=',',skiprows=1)
c=r('/tmp/w/v3.json'); n=min(len(c),len(f)); V['v3']=dict(t=(f[:n,1]-f[0,1]).tolist(),rgb=c[:n]); ref['v3']=(b[:,0]-f[0,1],b[:,1])
g=list(csv.DictReader(open(X+'Rouast-Labs_vitallens-python/examples/sample_vitals_1.csv'))); print('v1 rows',len(g),'hr_ecg',g[0]['hr_ecg'],g[-1]['hr_ecg'])
ref['v1']=(np.array(V['v1']['t'])[:len(g)],np.array([float(x['ppg']) for x in g])[:354])
p=np.loadtxt(X+'Rouast-Labs_vitallens-python/examples/sample_vitals_2.csv',skiprows=1); print('v2',len(p)); ref['v2']=(np.arange(len(p))/30,p)
print('v3 frames',len(c),len(f),'dur',V['v3']['t'][-1],'bvp',ref['v3'][0][[0,-1]],len(b))
json.dump(V,open('/tmp/w/vids.json','w')); np.save('/tmp/w/ref.npy',ref,allow_pickle=True)
