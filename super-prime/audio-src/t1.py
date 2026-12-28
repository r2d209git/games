from g import *
from meas import meas
tts=mk(th=4)
for sid in range(5,10):
    for t in ['부서져라!','으아아! 부서져라!!','<scream> 부서져라!','<breath> 부서져라!','야!!! 부서져라아!!!']:
        x=say(tts,t,sid,1.15);print(sid,t,hear(x),{k:float(v) if v is not None else None for k,v in meas(x,syl=4).items()},flush=True)
