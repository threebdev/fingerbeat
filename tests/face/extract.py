import cv2,glob,os,sys,time,numpy as np
from multiprocessing import Pool
cv2.setNumThreads(1)
R='DATA/AiPEX-Lab_rppg_biases/'
def one(f):
    c=cv2.VideoCapture(f); fps=c.get(5); o=[]
    while True:
        ok,x=c.read()
        if not ok: break
        m=cv2.mean(x); o.append((m[2],m[1],m[0]))
    return os.path.relpath(f,R+'Data'),fps,np.array(o)
if __name__=='__main__':
    fs=sorted(glob.glob(R+'Data/*/*.avi')); D={}; t=time.time()
    with Pool(4) as p:
        for k,fps,o in p.imap_unordered(one,fs): D[k]=(fps,o)
    np.save('/tmp/w/biases.npy',D,allow_pickle=True)
    import collections
    print(time.time()-t,len(D), collections.Counter(round(v[0],2) for v in D.values()))
    print(np.percentile([len(v[1]) for v in D.values()],[0,10,50,90,100]))
