import json,sys
D=json.load(open('/home/claude/n3/modulos.json'))
MODS={k.split('-')[1]+'-'+k.split('-')[3] if False else k:k for k in D}
def mod(n): return [k for k in D if k.startswith(f'AULA-{n+1:02d}-')][0]
TAGS={1:{'0-0':'concerned','0-1':'sincerely','0-5':'frustrated','0-6':'warmly','0-7':'softly','0-8':'firmly','1-0':'uneasy','1-1':'gently','1-2':'sincerely','1-4':'calmly','1-5':'curious','1-7':'serious','1-8':'determined','2-0':'thoughtful','2-1':'warmly','2-4':'disappointed','2-5':'playfully','2-6':'amused','2-8':'firmly','2-9':'cheerfully','3-0':'frustrated','3-1':'curious','3-4':'indignant','3-6':'determined','3-8':'tired','4-0':'excited','4-1':'calmly','4-2':'surprised','4-6':'confused','4-8':'thoughtful','5-0':'frustrated','5-1':'warmly','5-3':'curious','5-8':'realizing','5-9':'proudly'},
2:{'0-0':'sincerely','0-1':'warmly','0-3':'curious','0-9':'proudly','1-0':'frustrated','1-1':'warmly','1-9':'thoughtful','1-10':'proudly','2-0':'calmly','2-1':'firmly','2-6':'thoughtful','2-7':'curious','2-9':'determined','3-0':'cheerfully','3-1':'playfully','3-4':'realizing','3-5':'curious','4-0':'sincerely','4-1':'curious','4-3':'surprised','4-5':'firmly','4-6':'curious','4-10':'thoughtful','5-0':'warmly','5-1':'calmly','5-9':'proudly'}}
def groups(n):
    g={}
    for vi,v in enumerate(D[mod(n)]['V']):
        for li,l in enumerate(v['l']):
            if 'w' in l: g.setdefault(l['w'],[]).append((f'm{n}-{vi}-{li}',l['t']))
    return g
if __name__=='__main__':
    n=int(sys.argv[1]); g=groups(n); T=TAGS.get(n,{})
    for w,L in g.items():
        prev=None; ps=[]
        for i,(k,t) in enumerate(L):
            e=T.get('-'.join(k.split('-')[1:]), 'calmly' if i==0 else None); ps.append((f'[{e}] ' if e and e!=prev else '')+t); prev=e or prev
        s=' [long pause] '.join(ps)
        open(f'm{n}_{w}.txt','w').write(s); print(f'##### {w}',len(L),len(s)); print(s)
    json.dump(g,open(f'm{n}_groups.json','w'),ensure_ascii=False)
