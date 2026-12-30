# render/cloth.py writes bake.npy; this packs it for the page: 14 moments, smoothed, as small steps, gzipped.
import numpy as np,gzip,sys
A=np.load(sys.argv[1])[::2]; A=A.reshape(A.shape[0],89,113,3)
for _ in range(3): # iron out the stair steps the grid leaves on sharp folds
    P=np.pad(A,((0,0),(1,1),(1,1),(0,0)),'edge'); L=(P[:,:-2,1:-1]+P[:,2:,1:-1]+P[:,1:-1,:-2]+P[:,1:-1,2:])/4; w=np.zeros((1,89,113,1)); w[:,1:-1,1:-1]=.55; A=A*(1-w)+L*w
A=A.reshape(A.shape[0],-1,3); B=np.stack([A[...,0],A[...,2],-A[...,1]],-1); Q=np.round(B*6000).astype(np.int32); D=Q.copy(); D[1:]-=Q[:-1]; r=D.copy(); r[0,1:]-=Q[0,:-1]; assert abs(r).max()<32767
u=np.frombuffer(r.astype('<i2').transpose(0,2,1).tobytes(),np.uint8).reshape(-1,2).T.tobytes(); g=gzip.compress(u,9); open('public/things/cloth.bin','wb').write(g); print(len(g))
