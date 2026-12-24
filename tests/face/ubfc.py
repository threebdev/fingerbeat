import numpy as np,glob,re,os
import scipy.signal as ss
A=glob.glob('DATA/quietgesture_UBFC_rPPG_Project/results/rgb_signals/*_rgb.npy')
G='DATA/ShaXinxing_UBFC-RPPG_Mamba-2026/data/UBFC-rPPG/DATASET_2/'
U={}
for a in sorted(A,key=lambda s:int(re.search(r'subject(\d+)',s)[1])):
    s=re.search(r'(subject\d+)',a)[1]; r=np.load(a,allow_pickle=False); g=np.loadtxt(G+s+'/ground_truth.txt')
    n=min(len(r),g.shape[1]); t=g[2]
    # pulse from ppg wave spectrum vs oximeter HR
    U[s]=dict(rgb=r[:n],ppg=g[0,:n],hr=g[1,:n],t=t[:n])
    print(s,r.shape,g.shape,'dur %.1f'%(t[-1]-t[0]),'dt med %.4f max %.3f'%(np.median(np.diff(t)),np.diff(t).max()),'hr %.0f-%.0f'%(g[1].min(),g[1].max()),'rgb',r.mean(0).round(0), 'nan',np.isnan(r).sum())
np.save('/tmp/w/ubfc.npy',U,allow_pickle=True)
