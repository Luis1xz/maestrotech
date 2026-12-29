const {Resvg}=require('@resvg/resvg-js');const R=require('./rig');const fs=require('fs');
const out=process.argv[2]; const items=JSON.parse(process.argv[3]);
const W=1920,H=1080, n=items.length, cw=W/n;
let body=`<rect width="${W}" height="${H}" fill="#F3F6FD"/>`;
items.forEach(([name,poseKey,expr],i)=>{
  let pose=R.merge(R.POSES[poseKey]||{}, R.EXPRESIONES[expr]||{});
  const inner=R.characterSVG(name,pose,{inner:true});
  const s=Math.min(cw/600, (H-80)/1320)*.98;
  body+=`<g transform="translate(${i*cw+cw/2-300*s},${50}) scale(${s}) translate(0,-100)">${inner}</g>`;
  body+=`<text x="${i*cw+cw/2}" y="${H-12}" font-family="Inter" font-size="22" text-anchor="middle" fill="#1E293B">${name} · ${poseKey} · ${expr||''}</text>`;
});
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`;
fs.writeFileSync(out.replace('.png','.svg'),svg);
fs.writeFileSync(out,new Resvg(svg,{font:{loadSystemFonts:true}}).render().asPng());
