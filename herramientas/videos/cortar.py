"""Descarga, corta por frase, limpia y verifica las voces de un módulo. Uso: cortar.py N resultado.json"""
import json,sys,subprocess,os,urllib.request,re,unicodedata,numpy as np
sys.path.insert(0,'/home/claude/cap/el'); from splitdp import segs_dp
n=int(sys.argv[1]); F=sys.argv[2]; os.chdir('/home/claude/voz')
G=json.load(open(f'm{n}_groups.json')); os.makedirs('src',exist_ok=True); os.makedirs('out',exist_ok=True)
import sherpa_onnx
d='/home/claude/cap/sherpa-onnx-whisper-small'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f'{d}/small-encoder.int8.onnx',decoder=f'{d}/small-decoder.int8.onnx',tokens=f'{d}/small-tokens.txt',language='es',task='transcribe',num_threads=2)
cd='/home/claude/cap/sherpa-onnx-ced-small-audio-tagging-2024-04-19'
tag=sherpa_onnx.AudioTagging(sherpa_onnx.AudioTaggingConfig(model=sherpa_onnx.AudioTaggingModelConfig(ced=f'{cd}/model.int8.onnx',num_threads=2),labels=f'{cd}/class_labels_indices.csv',top_k=40))
BAD={'Cough','Throat clearing','Sneeze','Snort','Burping, eructation','Laughter','Chuckle, chortle','Sigh','Gasp'}
def pcm(f,a=None,b=None):
    c=['ffmpeg','-v','error']+(['-ss',f'{a}','-to',f'{b}'] if a is not None else [])+['-i',f,'-f','f32le','-ac','1','-ar','16000','-']
    return np.frombuffer(subprocess.check_output(c),dtype=np.float32)
def tx(a):
    s=rec.create_stream(); s.accept_waveform(16000,np.concatenate([a,np.zeros(4000,np.float32)])); rec.decode_stream(s); return s.result.text.strip()
def norm(t): return re.sub(r'[^a-z0-9 ]','',unicodedata.normalize('NFD',t.lower()).encode('ascii','ignore').decode()).split()
def sim(a,b):
    import difflib; return difflib.SequenceMatcher(None,norm(a),norm(b)).ratio()
for m in json.load(open(F)).get('media',[]):
    p=re.sub(r'\[[^\]]+\]\s*','',m['prompt']); w=[w for w,L in G.items() if L[0][1][:40] in p and L[-1][1][-40:] in p]
    if not w: print('sin grupo',p[:50]); continue
    w=w[0]; L=G[w]; src=f'src/m{n}_{w}.mp3'; urllib.request.urlretrieve(m['url'],src)
    segs=segs_dp(src,[t for k,t in L])
    print('==',w,m['duration_secs'],len(segs))
    for (k,t),(a,b) in zip(L,segs):
        a=max(0,a-.06); b=b+.16
        subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{a:.3f}','-to',f'{b:.3f}','-i',src,'-ac','1','-ar','44100','-af','afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse','-b:a','96k',f'out/{k}.mp3'],check=True)
        x=pcm(f'out/{k}.mp3'); h=tx(x); s=sim(t,h); ev=set()
        for i in range(0,max(1,len(x)-6000),6000):
            wv=np.zeros(16000,np.float32); g=x[i:i+16000]; wv[:len(g)]=g; st=tag.create_stream(); st.accept_waveform(16000,wv)
            for e in tag.compute(st):
                if e.name in BAD and e.prob>.12: ev.add((round(i/16000,1),e.name,round(e.prob,2)))
        print(k,f'{b-a:.1f}s sim={s:.2f}',('<<< '+h) if s<.8 else '',sorted(ev) or '',flush=True)
