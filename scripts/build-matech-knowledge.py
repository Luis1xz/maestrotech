import re, json, sys
out=[]
def add(source, section, text):
    text=re.sub(r'[ \t]+',' ',text).strip()
    text=re.sub(r'\n{3,}','\n\n',text)
    if len(text)<80: return
    # trocear en ~1100 caracteres por párrafos
    paras=[p.strip() for p in text.split('\n\n') if p.strip()]
    buf=''
    for p in paras:
        if len(buf)+len(p)>1100 and buf:
            out.append({'source':source,'section':section,'text':buf.strip()}); buf=''
        buf+=p+'\n\n'
    if buf.strip(): out.append({'source':source,'section':section,'text':buf.strip()})

def pdf(path, source, module):
    t=open(path).read()
    t=re.sub(r'\n\s*\d+/\d+\s*\n','\n',t)          # números de página
    t=re.sub(r'​','',t)
    # secciones por encabezados numerados o títulos cortos
    blocks=re.split(r'\n(?=\d+\. [A-ZÁÉÍÓÚ][^\n]{5,90}\n)',t)
    for b in blocks:
        title=re.sub(r'\s+',' ',b.strip().split('\n')[0]).strip()[:90]
        add(source, f'{module} · {title}', b)

def script(path, source, module):
    t=open(path).read()
    scenes=re.split(r'\n## ',t)
    for sc in scenes[1:]:
        title=sc.split('\n')[0].strip()
        lines=[]
        for m in re.finditer(r'^\| \S+ \| (Patricia|Carolina|Alberto) \| «(.+?)» \|',sc,re.M):
            lines.append(f'{m.group(1)}: {m.group(2)}')
        for m in re.finditer(r'^\*\*Interacci[oó]n[^*]*\*\*.*$',sc,re.M):
            lines.append(m.group(0).replace('**',''))
        if lines: add(source, f'{module} · {title}', '\n\n'.join(lines))

T='/tmp/'
pdf(T+'M0-3-Material-de-lectura.txt','Módulo 0 · Material de lectura: referentes oficiales','M0')
pdf(T+'M0-4-Taller-sincronico.txt','Módulo 0 · Taller sincrónico (guía del estudiante)','M0')
pdf(T+'M1-3-Material-de-lectura.txt','Módulo 1 · Material de lectura: referentes oficiales','M1')
pdf(T+'M1-4-Taller-sincronico.txt','Módulo 1 · Taller sincrónico (guía del estudiante)','M1')
for i,n in enumerate(['M0V1','M0V2','M0V3'],1):
    script(f'/home/claude/ld/{n}.md', f'Módulo 0 · Video {i}', 'M0')
json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False,indent=0)
print(len(out), sum(len(c['text']) for c in out))
for c in out[:3]+out[-2:]: print('--',c['source'],'|',c['section'],'|',c['text'][:160].replace('\n',' '))
