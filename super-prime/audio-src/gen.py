from g import *;from plan import *;import soundfile as sf,random
TAG=sys.argv[5] if len(sys.argv)>5 else '';part,parts,N=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3])
J=[]
for k,(cap,tx,cut,emo,dur) in HERO.items():
    for s,sid in SID.items():
        for i in range(N):J.append((f'h{s}_{k}',tx[i%len(tx)],sid,i))
for k,(cap,tx,cut,emo,dur,sid) in OTHER.items():
    for i in range(N):J.append((k,tx[i%len(tx)],sid,i))
J=[j for j in J if re.search(sys.argv[4],j[0])] if len(sys.argv)>4 else J;random.Random(1).shuffle(J);J=J[part::parts];tts=mk(th=1);os.makedirs('raw',exist_ok=True);t0=time.time()
for n,(k,t,sid,i) in enumerate(J):
    p=f'raw/{k}-{i}{TAG}.wav'
    if os.path.exists(p):continue
    sp=random.choice([1.1,1.2,1.3]) if k[0]=='h' else random.choice([.95,1.05]);x=say(tts,t,sid,sp,14);sf.write(p,x.astype(np.float32),SR,subtype='FLOAT')
    if n%50==0:print(part,n,len(J),round(time.time()-t0),flush=True)
print('끝',part,flush=True)
