import pickle,subprocess,numpy as np,sys,glob,shutil,os
sys.path[:0]=['/root/vx','/root/art']
from fin import lev,tempo,SR
from pick3 import tail,alen
import soundfile as sf
from concurrent.futures import ThreadPoolExecutor as TP
O='/root/tac/audio/'
def enc(n,y,k=80):
    if y.ndim==1:y=np.stack([y,y])
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','44100','-ac','2','-i','-','-codec:a','libmp3lame','-b:a',f'{k}k',O+n+'.mp3'],input=np.ascontiguousarray(y.T.astype('<f4')).tobytes(),check=True)
R=pickle.load(open('sel3.pkl','rb'))
def dec(p):
    b=subprocess.run(['ffmpeg','-loglevel','error','-i',p,'-f','f32le','-ac','1','-ar','44100','-'],stdout=subprocess.PIPE,check=True).stdout;return np.frombuffer(b,'<f4').astype(float)
def job(k):
    y=R[k][1][0][6];n='va_'+k[3:];db=-14 if k.endswith('win1') else -10;y=lev(np.stack([y,y]),db);enc(n,y);return n,R[k][0],round(alen(y[0])[1],2)
def old(n):
    x=dec(f'/root/game/audio/{n}.mp3');a,l=alen(x);x=x[max(0,int((a-.004)*SR)):int((a+l)*SR)];r=1.3 if n=='va_boss' else 1.35 if 'atk' in n else 1.2;x=tempo(x,r);x=tail(x,0) if 'down' not in n else x;y=lev(np.stack([x,x]),-10.5 if 'atk' in n or 'boss' in n else -12);enc(n,y);return n,'',round(alen(y[0])[1],2)
with TP(4) as P:
    for f,L in((job,[k for k in R if k!='ha_boss']),(old,['va_atk1','va_atk2','va_atk3','va_hurt1','va_hurt2','va_down','va_boss'])):
        for r in P.map(f,L):print(*r)
for n in 'bolt bossdie bossin buy core crit dive dodge flash heavy hit hurt kill level orb perfect roar1 roar2 roar3 slam step sw1 sw2 sw3 tell ui wave web boss zone1 zone2 zone3 v_o_start v_o_boss v_o_prime v_o_zone2 v_q_in v_q_half v_q_die'.split():shutil.copy(f'/root/game/audio/{n}.mp3',O)
