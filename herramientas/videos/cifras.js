// Pasa a cifras los números dictados en palabras (solo para subtítulos)
const U = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciséis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintiún: 21, veintidós: 22, veintitrés: 23, veinticuatro: 24, veinticinco: 25, veintiséis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, trescientas: 300, cuatrocientos: 400, cuatrocientas: 400, quinientos: 500, quinientas: 500, seiscientos: 600, seiscientas: 600, setecientos: 700, setecientas: 700, ochocientos: 800, ochocientas: 800, novecientos: 900, novecientas: 900 };
module.exports = function (s) {
  const w = s.split(/(\s+)/), out = []; let i = 0; const cl = x => (x || '').toLowerCase().replace(/[.,:;?!…»«¿¡]/g, '');
  while (i < w.length) {
    const k = cl(w[i]); if (!(k in U) && k !== 'mil') { out.push(w[i++]); continue; }
    let tot = 0, cur = 0, j = i, last = i, n = 0, prev = Infinity;
    while (j < w.length) { const q = cl(w[j]); if (q === 'mil') { tot += (cur || 1) * 1000; cur = 0; prev = 1000; } else if (q in U && ((cur === 0 && prev >= 100) || (U[q] < 100 && prev >= 100 && prev !== Infinity) || (prev >= 20 && prev < 100 && U[q] < 10 && cl(w[j - 2]) === 'y'))) { cur += U[q]; prev = U[q]; } else if (q === 'y' && prev >= 30 && prev < 100 && U[cl(w[j + 2])] < 10) { j += 2; continue; } else break; n++; last = j; if (/[.,:;?!…»]$/.test(w[j])) break; j += 2; }
    const v = tot + cur, pun = (/[.,:;?!…»]+$/.exec(w[last]) || [''])[0], ant = (/^[«¿¡]+/.exec(w[i]) || [''])[0];
    const pc = !pun && cl(w[last + 2]) === 'por' && cl(w[last + 4]) === 'ciento'; const law = /^(artículo|artículos|ley|decreto|resolución|sentencia)$/.test(cl(w[i - 2]));
    if (n && (pc || law || v > 100 || v > 20)) { out.push(ant + (v >= 10000 ? String(v).replace(/\B(?=(\d{3})+$)/g, '.') : v)); if (pc) { out.push('\u00a0%' + ((/[.,:;?!…»]+$/.exec(w[last + 4]) || [''])[0])); i = last + 5; } else { out.push(pun); i = last + 1; } }
    else { for (let q = i; q <= last; q++) out.push(w[q]); i = last + 1; }
  }
  return out.join('');
};
if (require.main === module) { const D = JSON.parse(require('fs').readFileSync('/home/claude/n3/modulos.json')); for (const k of Object.keys(D).slice(1, 4)) D[k].V.forEach(v => v.l.forEach(l => { if (l.t) { const r = module.exports(l.t); if (r !== l.t) console.log(r); } })); }
