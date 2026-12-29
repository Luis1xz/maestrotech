import json,re,subprocess,os,sys
D=json.load(open('/home/claude/n3/modulos.json')); ks=[k for k in D if re.match(r'AULA-(0\d|1[0-3])-',k)]
CID='2aac8ece-e71b-4c7c-99be-9b4fe37879da'
MID=['mod-0-induccion','mod-1-marco-normativo','mod-2-institucion-gestion','mod-3-desarrollo-aprendizaje','mod-4-pedagogia-didactica','mod-5-curriculo','mod-6-evaluacion','mod-7-inclusion-diversidad','mod-8-convivencia-ciudadania','mod-9-lectura-critica','mod-10-razonamiento-cuantitativo','mod-11-competencias-blandas-simulacros','mod-12-conocimientos-disciplinares']
VID=json.load(open('/home/claude/n3/videos.json')) if os.path.exists('/home/claude/n3/videos.json') else {}
out=[]
def L(id,n,order,title,dur,desc,**k):
    out.append({'id':id,'title':title,'video_id':k.get('video'),'course_id':CID,'module_id':MID[n],'published':True,'created_at':'2026-12-29T07:00:00.000Z','is_preview':False,'description':desc,'order_index':order,'video_provider':'supabase' if k.get('video') else None,'duration_seconds':dur,**({'thumbnail_url':k['thumb']} if k.get('thumb') else {})})
for k in ks:
    d=D[k]; M=d['M']; n=M['n']; V=d['V']; nom=[v['t'] for v in V]
    lista=f"Seis historias: {'; '.join(nom)}." if len(V)==6 else f"{['','','','Tres','Cuatro','Cinco'][len(V)]} historias: {'; '.join(nom)}."
    if n>0:
        L(f'les-m{n}-p1',n,1,'Paso 1 · Simulacro de entrada',60*(M.get('minEntrada') or 25),M['bajada'])
        o=2; vs=VID.get(str(n))
        if vs:
            for i,v in enumerate(V):
                q=next((x['q'] for x in v['l'] if 'q' in x),'')
                L(f'les-m{n}-v{i+1}',n,o,f"Paso 2 · Video {i+1}: {v['t']}",vs[i]['dur'],f"{d['COMP'][v['c']][1]} Incluye una pregunta para pensar: {q}" if not v.get('et') else f"{v['et']}. Incluye una pregunta para pensar: {q}",video=vs[i]['path'],thumb=vs[i]['thumb']); o+=1
        else: L(f'les-m{n}-v',n,o,'Paso 2 · Videos interactivos',2700,lista); o+=1
        L(f'les-m{n}-p3',n,o,'Paso 3 · Lectura y repaso',5400,M['bajada']); o+=1
        L(f'les-m{n}-p4',n,o,'Paso 4 · Encuentros en vivo y taller' if n<12 else 'Paso 4 · Encuentro en vivo y taller',14400,'Dos encuentros de dos horas: el primero aclara las dudas; el segundo es el taller.' if n<12 else 'Un encuentro de dos horas y un taller que se hace a su ritmo.'); o+=1
        L(f'les-m{n}-p5',n,o,'Paso 5 · Simulacro de salida',60*(M.get('minSalida') or 40),'Mide lo que aprendió con casos nuevos.'); o+=1
        if n==11:
            L('les-m11-ps',n,o,'Práctica semanal con casos de todos los módulos',600,'Doce semanas: cuatro preguntas y diez minutos en cada una.')
            L('les-m11-s1',n,o+1,'Simulacro general 1 (100 preguntas)',12000,'Primer simulacro completo, con el ritmo de la prueba.')
            L('les-m11-s2',n,o+2,'Simulacro general 2 (100 preguntas)',12000,'Segundo simulacro completo.')
        if n==12: L('les-m12-area',n,o,'Ruta de su área: el saber disciplinar y cómo enseñarlo',36000,'Catorce rutas por área. Usted elige la suya.')
    else:
        L('les-m0-v4',0,5,'Paso 2 · Seis historias interactivas: de la inscripción a la plaza',1800,lista)
json.dump(out,open('/home/claude/n3/lecciones.json','w'),ensure_ascii=False)
print(len(out)); print([ (l['id'],l['order_index'],l['title']) for l in out][:20])
