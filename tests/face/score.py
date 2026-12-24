import numpy as np,json,scipy.signal as ss
from meth import refhr
ref=np.load('/tmp/w/ref.npy',allow_pickle=True).item()
def refat(k,a,b):
    t,p=ref[k]; g=np.arange(a,b,1/30); return refhr(np.interp(g,t,p),0)
def table(f,shift=0):
    R=json.load(open(f)); o=[]
    for k in R:
        for w in R[k]:
            o.append([k,w['now'],w['span'],refat(k,w['now']-w['span'],w['now'])]+w['st'])
    return o
