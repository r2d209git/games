import sys,numpy as np,re,difflib,glob,time,pickle,os
sys.path.insert(0,'/root/art');sys.path.insert(0,'/root/vx')
import sherpa_onnx,struct
from scipy.signal import resample_poly,resample
D=glob.glob('/root/dl/st/x/*/')[0];SR=44100
def mk(vb=None,th=1):
    m=sherpa_onnx.OfflineTtsSupertonicModelConfig(duration_predictor=D+'duration_predictor.int8.onnx',text_encoder=D+'text_encoder.int8.onnx',vector_estimator=D+'vector_estimator.int8.onnx',vocoder=D+'vocoder.int8.onnx',tts_json=D+'tts.json',unicode_indexer=D+'unicode_indexer.bin',voice_style=vb or D+'voice.bin')
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=m,num_threads=th,provider='cpu')))
def say(tts,t,sid,sp=1.,steps=12):
    g=sherpa_onnx.GenerationConfig();g.sid=sid;g.speed=sp;g.num_steps=steps;g.extra={'lang':'ko'};a=tts.generate(t,g);return np.array(a.samples,dtype=np.float64)
_r=None
def rec():
    global _r
    if _r is None:
        K=glob.glob('/root/dl/ko/*/')[0];g=lambda p:[f for f in glob.glob(K+p) if 'int8' in f][0]
        _r=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=g('encoder*.onnx'),decoder=glob.glob(K+'decoder*.onnx')[0],joiner=g('joiner*.onnx'),tokens=K+'tokens.txt',num_threads=1)
    return _r
def hear(y,ts=False):
    m=resample_poly(y,160,441).astype(np.float32);m=np.concatenate([np.zeros(4800,np.float32),m*.6/np.abs(m).max(),np.zeros(6400,np.float32)]);s=rec().create_stream();s.accept_waveform(16000,m);rec().decode_stream(s);r=s.result
    return (r.text,list(zip(r.tokens,[round(t-.3,2) for t in r.timestamps]))) if ts else r.text
ko=lambda q:re.sub(r'[^가-힣]','',q)
sim=lambda a,b:difflib.SequenceMatcher(None,ko(a),ko(b)).ratio()
