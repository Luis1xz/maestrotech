import json,re
D=json.load(open('/home/claude/n3/modulos.json')); R='/home/claude/maestrotech/'
ks=[k for k in D if re.match(r'AULA-(0\d|1[0-3])-',k)]
F=D[ks[0]]['FECHAS']; ex={}; guides={}; act={}
fecha=lambda s: s.split(': ',1)[1] if s else ''
MES=dict(enero=1,febrero=2,marzo=3,abril=4,mayo=5,junio=6)
def ses(n,e1,e2):
    o=[]
    for i,e in enumerate((e1,e2)):
        if not e: continue
        m=re.search(r'(\w+) (\d+) de (\w+) de (\d{4}), de (\d+):00 a (\d+):00 (a|p)',e); dia,d,mes,y,h1,h2,ap=m.groups(); pm=12 if ap=='p' else 0
        nom=('Taller en vivo','Taller de antecedentes')[i] if n==0 else 'Encuentro en vivo' if n==12 else ('Primer encuentro','Segundo encuentro, con taller')[i]
        o.append({'nombre':nom,'texto':f'{dia} {d} de {mes} de {y}, de {h1}:00 a {h2}:00 {ap}. m.','inicio':f'{y}-{MES[mes]:02d}-{int(d):02d}T{int(h1)+pm:02d}:00:00-05:00','fin':f'{y}-{MES[mes]:02d}-{int(d):02d}T{int(h2)+(0 if ap=="a" and int(h2)==12 else pm):02d}:00:00-05:00'})
    return o
def cap(s): return s[0].upper()+s[1:]
for k in ks:
    d=D[k]; M=d['M']; n=M['n']; C=d['COMP']; slug=f'aula-m{n}'
    comp=lambda c: C[c][0]
    if n>0:
        for kind,qs in (('entrada',d['ENTRADA']),('salida',d['SALIDA'])):
            out=[]
            for i,q in enumerate(qs):
                src=d['CASOS'][q['cs']] if 'cs' in q else q
                o={'id':q['id'],'number':i+1,'context':{'t':src.get('t',''),'p':src.get('p',[])},'text':q['q'],'options':q['o'],'correct':q['k'],'feedback':q['f'],'norm':q.get('n',''),'competency':comp(q['c'])}
                if q.get('tr'): o['transfer']=True
                out.append(o)
            ex[f'M{n} · Simulacro de {kind}']={'minutes': (M.get('minEntrada') or 25) if kind=='entrada' else (M.get('minSalida') or 40),'questions':out}
    e1=F.get(f'm{n}e'); e2=F.get(f'm{n}') ; 
    if n==0: e1,e2=F['m0'],F['m0a']
    if n==12: e1,e2=F['m12'],None
    me=M.get('minEntrada') or 25; ms=M.get('minSalida') or 40; ns=len(d['SALIDA'])
    nv=len(d['V'])
    logros=M['logros']
    A={}
    if n>0:
        A[f'les-m{n}-p1']={'objetivo':f'Conocer su punto de partida en «{M["titulo"]}» antes de estudiar.','tareas':[f'Presente el simulacro sin consultar: 10 casos, {me} minutos, un intento.','Al entregar, lea la explicación de cada opción y mire sus resultados por competencia.','Anote sus dos competencias más débiles: por ellas conviene empezar.'],'producto':'Diagnóstico inicial por competencia. No suma a la nota.'}
        A[f'les-m{n}-v']={'objetivo':M['bajada'],'tareas':[f'Vea las {nv} cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.','Responda la pregunta que aparece en cada una antes de seguir.','Escriba en sus apuntes qué idea suya cambió.'],'producto':'Preguntas de las cápsulas respondidas.'}
        A[f'les-m{n}-p5']={'objetivo':f'Comprobar lo aprendido y medir su ganancia frente al simulacro de entrada.','tareas':[f'Presente el simulacro: {ns} preguntas sobre 5 casos, {ms} minutos, un intento.','Su ganancia de aprendizaje se calcula sola con el resultado de la entrada.','Revise por qué cada opción es o no correcta antes de pasar al siguiente módulo.'],'producto':'Resultado de salida y ganancia de aprendizaje.'}
    A[f'les-m{n}-p3']={'objetivo':'Al terminar podrá: '+'; '.join(x[0].lower()+x[1:] for x in logros)+'.','tareas':['Lea las unidades en el orden que prefiera. Cada una parte de una idea común y la contrasta con la norma.','Responda «Deténgase y piense» y marque la unidad como estudiada.']+(['Practique con los casos de repaso de módulos anteriores.'] if n>0 else [])+['Cierre con las tarjetas de repaso activo.'],'producto':'Unidades marcadas y reflexiones escritas. Se guardan en su cuenta.','cuando':'Tiempo estimado: 90 minutos. Puede hacerlo en varias sesiones.'}
    cu=[]
    if n==0: cu=[f'Taller en vivo: {fecha(e1)}',f'Taller de antecedentes: {fecha(e2)}']
    elif n==12: cu=[f'Encuentro en vivo: {fecha(e1)}','El taller se hace a su ritmo, después del encuentro.']
    else: cu=[f'Primer encuentro: {fecha(e1)}',f'Segundo encuentro, con taller: {fecha(e2)}']
    cu=[c if c.endswith('.') else c+'.' for c in cu]
    A[f'les-m{n}-p4']={'objetivo':'Aplicar lo estudiado a casos reales, con sus compañeros y con un producto propio.','tareas':['Antes de conectarse, termine el simulacro de entrada, los videos y las primeras unidades de la lectura.','Trabaje en el formato de esta página durante el encuentro. Lo que escriba queda guardado.','Si no pudo asistir, vea la grabación y haga las mismas actividades a su ritmo.'],'producto':'Producto del taller, listo para descargar.','cuando':' '.join(cu),'sesiones':ses(n,e1,e2)}
    guides.update(A)
    if n>0: act[f'les-m{n}-v']={'slug':slug,'views':[['videos','Videos']]}
    else: act['les-m0-v4']={'slug':slug,'views':[['videos','Videos']]}
    act[f'les-m{n}-p3']={'slug':slug,'views':[['lectura','Lectura']]+([['repaso','Repaso con casos']] if n>0 else [])}
    act[f'les-m{n}-p4']={'slug':slug,'views':([['taller','Taller'],['encuentro','Taller de antecedentes']] if n==0 else [['encuentro','Encuentro'],['taller','Taller']] if n==12 else [['encuentro','Primer encuentro'],['taller','Segundo encuentro: taller']])}
guides['les-m0-v4']={'objetivo':D[ks[0]]['M']['bajada'],'tareas':['Vea las seis cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.','Responda la pregunta de cada una antes de seguir.','Compare su situación con la de los personajes y anote qué debe revisar en SIMO.'],'producto':'Preguntas de las cápsulas respondidas.'}
act['les-m11-ps']={'slug':'aula-semanal','views':[['','Práctica semanal']],'full':True}
act['les-m11-s1']={'slug':'aula-sim1','views':[['','Simulacro general 1']],'full':True}
act['les-m11-s2']={'slug':'aula-sim2','views':[['','Simulacro general 2']],'full':True}
act['les-m12-area']={'slug':'area','views':[['','Ruta de su área']],'full':True}
guides['les-m11-ps']={'objetivo':'Sostener lo aprendido con casos cortos de todos los módulos.','tareas':['Resuelva la práctica de la semana sin consultar.','Lea la explicación de las que falló y vuelva a la lectura de ese módulo.'],'producto':'Práctica semanal resuelta.'}
for i in (1,2): guides[f'les-m11-s{i}']={'objetivo':'Entrenar el ritmo y la resistencia de la prueba real con 100 preguntas.','tareas':['Reserve un espacio sin interrupciones y presente el simulacro completo.','Al terminar, revise sus resultados por componente.','Escoja las dos competencias más débiles y vuelva a sus módulos.'],'producto':'Resultado del simulacro general por componente.'}
guides['les-m12-area']={'objetivo':'Estudiar el saber de su área y cómo enseñarlo, con los casos propios de su cargo.','tareas':['Elija el área a la que aspira. Queda guardada en su cuenta y puede cambiarla.','Haga el recorrido completo de su ruta: entrada, distinciones, lectura, taller y salida.'],'producto':'Ruta de su área terminada.'}
json.dump(ex,open(R+'content/examenes-ingreso.json','w'),ensure_ascii=False,separators=(',',':'))
ts="/** Guías y actividades de los módulos del curso de ingreso (generado desde los paquetes del 28 de diciembre de 2026). */\n\nexport interface ModuleActivityDef {\n  /** Página del paquete (lib/ingreso-pages.ts), o 'area' para la ruta que elige el participante */\n  slug: string\n  /** Vistas de la página que se muestran en este paso: [vista, etiqueta] */\n  views: [string, string][]\n  /** La página conserva su propia navegación interna */\n  full?: boolean\n}\n\nexport interface LiveSession {\n  nombre: string\n  texto: string\n  inicio: string\n  fin: string\n}\n\nexport const MODULE_ACTIVITIES: Record<string, ModuleActivityDef> = "+json.dumps(act,ensure_ascii=False,indent=2)+"\n\nexport const MODULE_GUIDES: Record<string, { objetivo: string; tareas: string[]; producto?: string; cuando?: string; sesiones?: LiveSession[] }> = "+json.dumps(guides,ensure_ascii=False,indent=2)+"\n"
open(R+'lib/module-content.ts','w').write(ts)
print({k:(v['minutes'],len(v['questions'])) for k,v in ex.items()})
