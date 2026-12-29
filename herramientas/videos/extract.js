// Extrae los datos de cada módulo (videos, simulacros, casos, competencias…) a JSON
const fs=require('fs');
const out={};
for(const f of fs.readdirSync('.').filter(f=>/^js_AULA-(0|1[0-4])/.test(f)).sort()){
  const js=fs.readFileSync(f,'utf8');
  const grab=(name)=>{ // bloque const NAME=... hasta el ; de cierre equilibrado
    const m=js.match(new RegExp('(?:^|\\n)\\s*const '+name+'\\s*=')); if(!m) return null;
    let i=m.index+m[0].length, d=0, q=null, s=i;
    for(;i<js.length;i++){const c=js[i];
      if(q){ if(c==='\\'){i++;continue} if(c===q){q=null} else if(q==='`'&&c==='$'&&js[i+1]==='{'){ // salta interpolación
            let dd=1;i+=2;for(;i<js.length&&dd;i++){if(js[i]==='{')dd++;else if(js[i]==='}')dd--}i--;} continue}
      if(c==='"'||c==="'"||c==='`'){q=c;continue}
      if('([{'.includes(c))d++; else if(')]}'.includes(c))d--; else if(c===';'&&d===0)break;}
    return js.slice(s,i)};
  const names=['FECHAS','M','COMP','ENTRADA','CASOS','SALIDA','V','PJ'];
  let code='const td=(a,b)=>b;const t=x=>x;'; const have=[];
  for(const n of names){const b=grab(n); if(b){code+=`const ${n}=${b};\n`;have.push(n)}}
  try{ out[f.replace(/^js_|\.js$/g,'')]=new Function(code+`return {${have.join(',')}}`)(); }catch(e){console.log('ERR',f,e.message,have)}
}
fs.writeFileSync('modulos.json',JSON.stringify(out));
for(const k in out){const o=out[k];console.log(k.slice(0,46),'E',o.ENTRADA?.length,'S',o.SALIDA?.length,'C',o.CASOS?.length,'V',o.V?.length,Object.values(o.COMP||{}).map(c=>c[0]).join(' / ').slice(0,90), new Set((o.ENTRADA||[]).concat(o.SALIDA||[]).map(q=>q.o.length)))}
