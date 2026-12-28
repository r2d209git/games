import sherpa_onnx,soundfile as sf,sys,glob,os,time
D=glob.glob('/root/dl/st/x/*/')[0]
c=sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(duration_predictor=D+'duration_predictor.int8.onnx',text_encoder=D+'text_encoder.int8.onnx',vector_estimator=D+'vector_estimator.int8.onnx',vocoder=D+'vocoder.int8.onnx',tts_json=D+'tts.json',unicode_indexer=D+'unicode_indexer.bin',voice_style=D+'voice.bin'),num_threads=4,provider='cpu'))
tts=sherpa_onnx.OfflineTts(c)
def say(t,sid=0,speed=1.0,steps=16):
    g=sherpa_onnx.GenerationConfig();g.sid=sid;g.speed=speed;g.num_steps=steps;g.extra={'lang':'ko'}
    a=tts.generate(t,g);return a.samples,a.sample_rate
if __name__=='__main__':
    print('speakers',tts.num_speakers,tts.sample_rate)
