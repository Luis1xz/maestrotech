// Motor de video de la serie (v2). Uso:
//   node motor.js <claveModulo> <nMod> <nVideo 0..5> <escena> still t1,t2,… salida_prefijo
//   node motor.js <claveModulo> <nMod> <nVideo> <escena> frames <parte> <partes> salida.mp4
//   node motor.js <claveModulo> <nMod> <nVideo> <escena> audio salida.m4a
const fs = require('fs'), { spawn, execFileSync } = require('child_process');
const { Resvg } = require('@resvg/resvg-js');
const { createCanvas, loadImage, GlobalFonts, ImageData } = require('@napi-rs/canvas');
const CIF = require('./cifras'), R = require('./rig'), ESC = require('./escenas');
GlobalFonts.loadSystemFonts();
const [, , KEY, NM, NV, SC, MODE] = process.argv;
const W = 1920, H = 1080, FPS = 25, SR = 24000;
const BLUE = '#0038DF', DEEP = '#002299', GOLD = '#C99E32', LEMA = '#9C7316', INK = '#1E293B', GRAY = '#64748B';
const DATA = JSON.parse(fs.readFileSync('/home/claude/n3/modulos.json', 'utf8').replace(/(\d) %/g, '$1\u00a0%'));
const MOD = DATA[Object.keys(DATA).find(k => k.startsWith(KEY))], V = MOD.V[+NV], NVID = MOD.V.length;
const MODT = (MOD.M && (MOD.M.t || MOD.M.titulo || MOD.M.nombre)) || process.env.MODT || '';
const VOZ = '/home/claude/voz/out';
const NAME = { A: 'albeiro', C: 'carmenza', W: 'wilmer', E: 'eneida' };
const FULL = { A: ['Don Albeiro', 'Pescador y padre de familia'], C: ['Rectora Carmenza', 'Rectora de la institución'], W: ['Wílmer', 'Aspirante a docente'], E: ['Profesora Eneida', 'Docente y tutora'] };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const out = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
const back = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);

// ---------- etiquetas de emoción usadas al grabar ----------
const TAG = {};
for (const c of 'ACWE') { const f = `/home/claude/voz/m${NM}_${c}.txt`, g = `/home/claude/voz/m${NM}_groups.json`; if (!fs.existsSync(f)) continue; const parts = fs.readFileSync(f, 'utf8').split('[long pause]'), G = JSON.parse(fs.readFileSync(g))[c] || []; let last = 'calmly'; G.forEach(([k], i) => { const m = /^\s*\[(\w+)\]/.exec(parts[i] || ''); if (m) last = m[1]; TAG[k] = last; }); }
const EMO = { uneasy: 'preocupacion', confused: 'preocupacion', worried: 'preocupacion', sad: 'preocupacion', sincerely: 'neutral', serious: 'concentracion', thoughtful: 'concentracion', firmly: 'concentracion', determined: 'concentracion', surprised: 'sorpresa', realizing: 'satisfaccion', excited: 'alegria', playfully: 'alegria', proudly: 'satisfaccion', warmly: 'sonrisa', curious: 'neutral', calmly: 'neutral' };

// ---------- plan temporal ----------
const INTRO = 3.4, OUTRO = 4.6;
function pcmOf(f) { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }
function envOf(p) { const hop = SR / FPS, n = Math.ceil(p.length / hop), e = []; for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = Math.floor(i * hop); j < Math.min(p.length, (i + 1) * hop); j++) { s += p[j] * p[j]; c++; } e.push(Math.sqrt(s / Math.max(1, c))); } const so = e.filter(v => v > .005).sort((a, b) => a - b), ref = so[Math.floor(so.length * .88)] || 1; return e.map(v => clamp(v / ref, 0, 1)); }
const L = []; let T = INTRO;
V.l.forEach((x, i) => {
  if (x.q) { const read = 2.4 + x.q.length / 24, cuenta = 7, fb = Math.max(5.5, x.f[x.k].length / 15 + 1.6); L.push({ q: x, start: T + .3, cd: T + .3 + read, rev: T + .3 + read + cuenta, end: T + .3 + read + cuenta + fb }); T = L[L.length - 1].end + .55; return; }
  const k = `m${NM}-${NV}-${i}`, pcm = pcmOf(`${VOZ}/${k}.mp3`), dur = pcm.length / SR; const l = { k, w: x.w, t: x.t, b: x.b, start: T, end: T + dur, dur, pcm, env: envOf(pcm), emo: EMO[TAG[k]] || 'neutral', tag: TAG[k] }; L.push(l);
  const nx = V.l[i + 1]; T = l.end + (nx && !nx.q && nx.w === x.w ? .38 : .3 + (/\?$/.test(x.t) ? .12 : 0));
});
const SPEECH_END = T + .6, TOTAL = SPEECH_END + OUTRO, NF = Math.round(TOTAL * FPS);
const speaking = t => L.find(l => l.w && t >= l.start && t < l.end), curL = t => { let r = L[0]; for (const l of L) if (l.start - .3 <= t) r = l; return r; };

// ---------- escenario ----------
const E = ESC[SC];
const svgWrap = (s, w = W, h = H, vb = `0 0 ${W} ${H}`) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${s}</svg>`;
const POOL_ = {}; // lienzos reutilizados (por nombre) para no pedir memoria en cada fotograma
function rast(svg, width, slot) {
  const r = new Resvg(svg, { font: slot ? { loadSystemFonts: false } : { loadSystemFonts: true, defaultFontFamily: 'Inter' }, fitTo: width ? { mode: 'width', value: Math.round(width) } : { mode: 'original' } }).render();
  const w = r.width, h = r.height; let q = slot && POOL_[slot]; if (!q || q.w < w || q.h < h) { const c = createCanvas(slot ? Math.ceil(w * 1.12) : w, slot ? Math.ceil(h * 1.12) : h); q = { c, x: c.getContext('2d'), w: c.width, h: c.height }; if (slot) POOL_[slot] = q; }
  const src = r.pixels, u = new Uint32Array(src.buffer, src.byteOffset, src.length >> 2);
  for (let i = 0, j = 0; j < u.length; i += 4, j++) { const a = u[j] >>> 24; if (a && a !== 255) { const k = 255 / a; src[i] = src[i] * k; src[i + 1] = src[i + 1] * k; src[i + 2] = src[i + 2] * k; } }
  if (slot) q.x.clearRect(0, 0, q.w, q.h);
  q.x.putImageData(new ImageData(new Uint8ClampedArray(src.buffer, src.byteOffset, src.length), w, h), 0, 0); if (slot) { q.iw = w; q.ih = h; return q; } return q.c;
}
const BG = rast(svgWrap(E.fondo()), 2880);
const BLUR = createCanvas(960, 540); { const x = BLUR.getContext('2d'); x.filter = 'blur(5px)'; x.drawImage(BG, -8, -5, 976, 550); }
const FRONT = E.frente ? rast(svgWrap(E.frente()), 2880) : null;

// ---------- personajes ----------
const el = V.el, S = .635, FOOT = 1000;                      // orden en pantalla: izquierda, derecha
const SEED = { A: 2, C: 4, W: 3, E: 5 };
const POS = { [el[0]]: 455, [el[1]]: 885 };
const EXTRA = {
  explicar: { armR: { sh: 10, el: -72, wr: 60, hand: 'open' }, armL: { sh: 10, el: 12, hand: 'relax' } },
  explicarDos: { armR: { sh: 12, el: -68, wr: 60, hand: 'open' }, armL: { sh: 12, el: -68, wr: 60, hand: 'open' } },
  escuchar: { armR: { sh: 7, el: 8, hand: 'relax' }, armL: { sh: 7, el: 8, hand: 'relax' } },
  manosJuntas: { armR: { sh: 10, el: 96, wr: 0, hand: 'relax' }, armL: { sh: 10, el: 96, wr: 0, hand: 'relax' } },
  pecho: { armR: { sh: 16, el: 138, wr: 0, hand: 'open' }, armL: { sh: 9, el: 10, hand: 'relax' } },
  abrir: { armR: { sh: 16, el: -46, wr: 58, hand: 'open' }, armL: { sh: 16, el: -46, wr: 58, hand: 'open' } },
  abrirIzq: { armR: { sh: 9, el: 10, hand: 'relax' }, armL: { sh: 14, el: -66, wr: 60, hand: 'open' } },
  abrirDer: { armR: { sh: 14, el: -66, wr: 60, hand: 'open' }, armL: { sh: 9, el: 10, hand: 'relax' } },
  indicar: { armL: { sh: 30, el: -66, wr: 48, hand: 'open' }, armR: { sh: 9, el: 10, hand: 'relax' }, head: { tilt: 2, turn: .3 } },
  uno: { armR: { sh: 16, el: -128, wr: 0, hand: 'point' }, armL: { sh: 9, el: 10, hand: 'relax' } },
  dudar: { armR: { sh: 22, el: -62, wr: 62, hand: 'open' }, armL: { sh: 22, el: -62, wr: 62, hand: 'open' }, head: { tilt: -5 } },
  pensar: { armR: { sh: 12, el: 158, wr: -8, hand: 'point' }, armL: { sh: 8, el: 98, hand: 'relax' }, head: { tilt: -5 } },
  libreta: { armR: { sh: 12, el: 120, hand: 'hold', prop: 'cuaderno' }, armL: { sh: 9, el: 12, hand: 'relax' } },
  carpetaIdle: { armR: { sh: 8, el: 118, wr: 0, hand: 'hold', prop: 'carpeta' }, armL: { sh: 9, el: 10, hand: 'relax' } },
  tintoIdle: { armR: { sh: 9, el: 10, hand: 'relax' }, armL: { sh: 12, el: 112, hand: 'hold', prop: 'tinto' } },
};

const IDLE = { W: ['libreta', 'escuchar'], C: ['manosJuntas', 'carpetaIdle'], E: ['manosJuntas', 'escuchar'], A: SC === 'rio' ? ['escuchar', 'manosJuntas'] : ['tintoIdle', 'escuchar'] };
const BASE = { armR: { sh: 9, el: 6, wr: 0, hand: 'relax' }, armL: { sh: 9, el: 6, wr: 0, hand: 'relax' }, head: { tilt: 0, turn: 0, nod: 0 }, legR: { hip: 3, knee: 0, foot: 0 }, legL: { hip: 3, knee: 0, foot: 0 } };
const merge = R.merge;
const KEYS = {}; el.forEach(c => KEYS[c] = [{ t: 0, p: IDLE[c][0] }]);
{ // gestos por frase
  const cyc = { n: 0 }; const POOL = ['explicar', 'abrir', 'pecho', 'abrirDer', 'manosJuntas', 'abrirIzq', 'uno'];
  L.forEach((l, i) => {
    if (l.q) { el.forEach((c, j) => { KEYS[c].push({ t: l.start, p: j ? IDLE[c][0] : 'pensar', e: 'concentracion' }); KEYS[c].push({ t: l.rev, p: j ? 'abrir' : IDLE[c][1], e: 'satisfaccion' }); }); return; }
    const c = l.w, right = el[1] === c; const sent = l.t.split(/(?<=[.?!…:])\s+/), tot = l.t.length; let acc = 0, lastT = -9;
    sent.forEach((s, j) => {
      const t0 = l.start + l.dur * acc / tot - .18; acc += s.length + 1; if (t0 - lastT < 1.5) return; lastT = t0;
      let p; if (/^¿|\?$/.test(s)) p = j === 0 && l.emo === 'preocupacion' ? 'dudar' : (cyc.n % 2 ? 'dudar' : 'abrirDer');
      else if (/(primer|segund|tercer|cuart|quint|artículo|decreto|ley )/i.test(s)) p = right && l.b ? 'indicar' : 'uno';
      else if (l.b && right && j % 2 === 1) p = 'indicar';
      else if (/\b(yo|me|mi|mis|siento|sensación|usted)\b/i.test(s) && cyc.n % 3 === 0) p = 'pecho';
      else p = POOL[cyc.n % POOL.length]; cyc.n++;
      if (KEYS[c][KEYS[c].length - 1].p === p) p = POOL[(cyc.n++) % POOL.length];
      KEYS[c].push({ t: t0, p, e: l.emo });
    });
    const nx = L[i + 1]; if (!nx || nx.w !== c) KEYS[c].push({ t: l.end + .1, p: IDLE[c][i % 3 === 2 ? 1 : 0], e: l.emo === 'preocupacion' ? 'neutral' : null });
    const o = el.find(x => x !== c); if (l.dur > 5) KEYS[o].push({ t: l.start + l.dur * .55, p: IDLE[o][i % 2], e: l.emo === 'preocupacion' ? 'preocupacion' : null });
  });
  for (const c in KEYS) KEYS[c].sort((a, b) => a.t - b.t);
}
const EX = { ...R.EXPRESIONES, neutral: { ...(R.EXPRESIONES.neutral || {}), brows: 'neutral', mouth: 'smile' } };
const poseBase = k => merge(merge(BASE, EXTRA[k.p] || stripTalk(R.POSES[k.p] || {})), pickExpr(k.e));
function stripTalk(p) { const { mouth, brows, eyes, ...r } = p; return r; }
function pickExpr(e) { const x = EX[e || 'neutral'] || EX.neutral; return { brows: x.brows, mouth: x.mouth, eyes: x.eyes ? { mode: x.eyes.mode } : {} }; }
function lerpP(a, b, k) { if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k; if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) { const va = a[q], vb = b[q]; if (q === 'prop') o[q] = k < .5 ? va : vb; else if (q === 'hand') o[q] = k < .45 ? va : vb; else if (va === undefined || vb === undefined) o[q] = typeof (va ?? vb) === 'number' ? (va === undefined ? vb * k : va * (1 - k)) : (k < .5 ? va : vb); else o[q] = lerpP(va, vb, k); } return o; } return k < .5 ? a : b; }
const sm = (e, f) => { let s = 0, w = 0; for (let j = -1; j <= 1; j++) { const v = e[f + j]; if (v !== undefined) { const q = j ? 1 : 2; s += v * q; w += q; } } return w ? s / w : 0; };
function noise(t, s) { return Math.sin(t * .73 + s * 2.1) * .5 + Math.sin(t * 1.31 + s * 5.7) * .3 + Math.sin(t * 2.07 + s) * .2; }
function parpadeo(t, s) { let x = t + s * 1.7; const per = 3.1 + (s % 3) * .7; const n = Math.floor(x / per); const ph = x - n * per - ((n * 37 + s * 11) % 10) * .08; const d = ph / .17; let b = d > 0 && d < 1 ? Math.sin(d * Math.PI) : 0; if ((n * 7 + s) % 5 === 0) { const e = (ph - .3) / .16; if (e > 0 && e < 1) b = Math.max(b, Math.sin(e * Math.PI)); } return b; }
function pose(c, t) {
  const ks = KEYS[c]; let i = 0; while (i + 1 < ks.length && ks[i + 1].t <= t) i++;
  let p = poseBase(ks[i]); if (i) { const k = ease((t - ks[i].t) / .52); if (k < 1) { let q = poseBase(ks[i - 1]); if (i > 1) { const k0 = ease((ks[i].t - ks[i - 1].t) / .52); if (k0 < 1) q = lerpP(poseBase(ks[i - 2]), q, k0); } p = lerpP(q, p, k); } }
  const s = SEED[c], sp = speaking(t), dir = c === el[0] ? 1 : -1;
  p.breathe = Math.sin(t * 1.9 + s); p.lean = noise(t * .55, s) * 1.1; p.bob = noise(t * .4, s + 3) * 1.5;
  p.armR = { ...p.armR, sh: (p.armR.sh || 0) + noise(t * .8, s) * 1.6, el: (p.armR.el || 0) + noise(t * .9, s + 1) * 2.4 }; p.armL = { ...p.armL, sh: (p.armL.sh || 0) + noise(t * .7, s + 2) * 1.6, el: (p.armL.el || 0) + noise(t * .85, s + 4) * 2.4 };
  const h = { tilt: 0, turn: 0, nod: 0, ...(p.head || {}) }; h.tilt += noise(t * .8, s + 6) * 1.7;
  const eyes = { ...(p.eyes || {}), blink: parpadeo(t, s) };
  const cl = curL(t);
  if (sp && sp.w === c) {
    const f = Math.floor((t - sp.start) * FPS), v = sp.env[f] === undefined ? 0 : sm(sp.env, f), d = (sm(sp.env, f + 1) - sm(sp.env, f - 1));
    const o = v < .07 ? 0 : clamp(Math.pow(v, .85) * (.62 + .22 * Math.sin(t * 23 + s)) , 0, .9), wd = clamp(.5 + .42 * Math.sin(t * 13.7 + s * 2) * Math.sin(t * 5.1) - d * .6, 0, 1);
    p.mouth = { o, w: wd, c: { preocupacion: -.7, concentracion: -.1, alegria: 1, sonrisa: .8, satisfaccion: .8, sorpresa: .1 }[sp.emo] ?? .35 };
    h.nod += sm(sp.env, f) * 2.6 * Math.sin(t * 5.3 + s); const ph = (t - sp.start) % 5.2; // mira al otro y, por momentos, a la cámara o al tablero
    const cam = ph > 3.3 && sp.dur > 3.6; if (cam) { eyes.look = sp.b && dir < 0 ? [.75, -.25] : [0, 0]; h.turn = sp.b && dir < 0 ? .3 : .05; } else { eyes.look = [dir * .75, 0]; h.turn = dir * .36; }
    // transición suave de la mirada
    const x = ease((ph > 3.3 ? ph - 3.3 : ph) / .3); if (sp.dur > 3.6 && t - sp.start > 3.3) { const a = [dir * .75, 0], b = sp.b && dir < 0 ? [.75, -.25] : [0, 0]; eyes.look = cam ? [a[0] + (b[0] - a[0]) * x, b[1] * x] : [b[0] + (a[0] - b[0]) * x, b[1] * (1 - x)]; const ta = dir * .36, tb = sp.b && dir < 0 ? .3 : .05; h.turn = cam ? ta + (tb - ta) * x : tb + (ta - tb) * x; }
  } else {
    if (p.mouth && typeof p.mouth === 'object') p.mouth = 'smile'; if (/^talk/.test(p.mouth || '')) p.mouth = 'smile';
    if (p.eyes && p.eyes.mode === 'wide') eyes.mode = 'open';
    if (cl && cl.q && t < SPEECH_END) { const q = t < cl.rev; eyes.look = q ? [.6, c === el[0] ? -.6 : -.1] : [0, 0]; h.turn = q ? .28 : 0; }
    else if (t > SPEECH_END - .4 || t < INTRO - .5) { eyes.look = [0, 0]; h.turn = 0; p.mouth = 'smile'; }
    else { eyes.look = [dir * .72, 0]; h.turn = dir * .34; if (sp) { const ph = (t - sp.start + s) % 3.4; if (ph < .9) h.nod += Math.sin(ph / .9 * Math.PI * 2) * 2.4; } }
  }
  p.head = h; p.eyes = eyes; return p;
}
const VB = { x: -170, y: -40, w: 940, h: 1470 };
function charImg(c, t, z) { return rast(svgWrap(R.characterSVG(NAME[c], pose(c, t), { inner: true }), VB.w, VB.h, `${VB.x} ${VB.y} ${VB.w} ${VB.h}`), VB.w * S * z, 'ch' + c); }

// ---------- cámara ----------
const HY = c => FOOT - (1392 - 420) * S * (R.CHARS[NAME[c]].height || 1);
const mid = (POS[el[0]] + POS[el[1]]) / 2;
function camFor(l, i) {
  if (!l) return { cx: 960, cy: 548, z: 1.02 };
  if (l.q) return { cx: 960, cy: 545, z: 1.06 };
  if (l.b) return { cx: mid + 398, cy: 556, z: 1.14 };
  const dir = l.w === el[0] ? 1 : -1;
  if (l.dur < 2.4 || i % 4 === 3) return { cx: mid, cy: 600, z: 1.3 };     // plano de los dos
  return { cx: POS[l.w] + dir * 96, cy: HY(l.w) + (l.w === 'A' ? 92 : 122), z: 1.47 };         // primer plano de quien habla
}
const CAMS = [{ t: 0, c: { cx: 960, cy: 540, z: 1.0 } }, ...L.map((l, i) => ({ t: l.start - .3, c: camFor(l, i) })), { t: SPEECH_END - .2, c: { cx: 960, cy: 540, z: 1 } }];
function cam(t) { let i = 0; while (i + 1 < CAMS.length && CAMS[i + 1].t <= t) i++; const at = (j, tt) => { const c = CAMS[j].c, dur = ((CAMS[j + 1] || { t: TOTAL }).t - CAMS[j].t), k = clamp((tt - CAMS[j].t) / Math.max(1, dur), 0, 1); return { cx: c.cx, cy: c.cy, z: c.z * (1 + .028 * k) }; }; let a = at(i, t); if (i) { const k = ease((t - CAMS[i].t) / .7); if (k < 1) { const b = at(i - 1, CAMS[i].t); a = { cx: b.cx + (a.cx - b.cx) * k, cy: b.cy + (a.cy - b.cy) * k, z: b.z + (a.z - b.z) * k }; } } a.cx = clamp(a.cx, 960 / a.z, W - 960 / a.z); a.cy = clamp(a.cy, 540 / a.z, H - 540 / a.z); return a; }

// ---------- texto ----------
const F = (w, s, i) => `${i ? 'italic ' : ''}${w} ${s}px Inter`;
function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }
function wrapT(x, s, w) { const o = []; let l = ''; for (const q of String(s).split(' ')) { const n = l ? l + ' ' + q : q; if (x.measureText(n).width > w && l) { o.push(l); l = q; } else l = n; } if (l) o.push(l); return o; }
function shadow(x, b, y, a) { x.shadowColor = `rgba(10,18,64,${a})`; x.shadowBlur = b; x.shadowOffsetY = y; } const noSh = x => { x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0; };
let LOGO;

// ---------- tablero ----------
const BX = 1096, BW = 744;
function boardLayout(x, b) { x.font = F(800, 42); let tl = wrapT(x, b[0], BW - 104); if (tl.length > 1) for (let q = x.measureText(b[0]).width / tl.length + 10; q < BW - 104; q += 20) { const w2 = wrapT(x, b[0], q); if (w2.length <= tl.length) { tl = w2; break; } } x.font = F(600, 33); const it = b.slice(1).map(s => { const m = /^(\d)\.\s+(.*)/.exec(s); return { n: m ? m[1] : null, l: wrapT(x, m ? m[2] : s, BW - 170) }; }); const hh = 44 + tl.length * 50 + 26; let h = hh + 30; it.forEach(q => { q.y = h; q.h = q.l.length * 43 + 30; h += q.h; }); return { tl, it, hh, h: h + (it.length ? 22 : -20) }; }
function board(x, l, t, t1) {
  const a = out((t - (l.start - .1)) / .55), z = t1 ? 1 - ease((t - t1) / .32) : 1; const op = Math.min(a * 1.4, 1) * z; if (op <= 0) return;
  const B = boardLayout(x, l.b), y0 = Math.max(130, Math.round((H - 120 - B.h) / 2) + 24), dx = (1 - a) * 90;
  const n = B.it.length, span = Math.max(1, (l.dur - 1.2)) * .8, tk = i => t - l.start - .55 - (n > 1 ? span * i / n : 0);
  let hv = B.hh + (n ? 7 : 0); if (n) { hv = B.hh + 7; B.it.forEach((q, i) => { hv += (q.h + (i ? 0 : 30) + (i === n - 1 ? 15 : 0)) * ease((tk(i) + .28) / .42); }); } else hv = B.h; B.h = Math.min(hv, B.h);
  x.save(); x.globalAlpha = op; x.translate(dx, 0);
  shadow(x, 44, 18, .26); x.fillStyle = '#fff'; rr(x, BX, y0, BW, B.h, 26); x.fill(); noSh(x);
  x.save(); rr(x, BX, y0, BW, B.h, 26); x.clip(); x.fillStyle = DEEP; x.fillRect(BX, y0, BW, B.hh); x.fillStyle = GOLD; x.fillRect(BX, y0 + B.hh, BW, 7); x.restore();
  x.fillStyle = '#fff'; x.font = F(800, 42); x.textBaseline = 'alphabetic'; B.tl.forEach((s, i) => x.fillText(s, BX + 48, y0 + 44 + 38 + i * 50));
  B.it.forEach((q, i) => {
    const k = out(tk(i) / .45); if (k <= 0) return; x.save(); x.globalAlpha = op * k; x.translate((1 - k) * 34, 0); const yy = y0 + q.y + 12;
    if (q.n) { x.fillStyle = BLUE; x.beginPath(); x.arc(BX + 70, yy + 22, 25, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = F(800, 28); x.textAlign = 'center'; x.fillText(q.n, BX + 70, yy + 32); x.textAlign = 'left'; }
    else { x.fillStyle = GOLD; rr(x, BX + 48, yy + 4, 8, q.l.length * 43 - 8, 4); x.fill(); }
    x.fillStyle = INK; x.font = F(600, 33); q.l.forEach((s, j) => x.fillText(s, BX + (q.n ? 116 : 82), yy + 33 + j * 43)); x.restore();
  }); x.restore();
}
// ---------- pregunta ----------
function pregunta(x, l, t) {
  const q = l.q, a = out((t - l.start) / .5), z = 1 - ease((t - l.end + .1) / .35), op = Math.min(1, a * 1.4) * z; if (op <= 0) return; const X = 1000, w = 856;
  x.save(); x.globalAlpha = op; x.translate((1 - a) * 80, 0);
  x.font = F(800, 38); const ql = wrapT(x, q.q, w - 110); x.font = F(600, 30); const ol = q.o.map(s => wrapT(x, s, w - 210)); x.font = F(500, 28); const fl = wrapT(x, q.f[q.k], w - 130);
  const rev = t >= l.rev, k = out((t - l.rev) / .5); const oh = ol.map(o => o.length * 38 + 40), hB = 96 + ql.length * 48 + 26 + oh.reduce((s, v) => s + v + 14, 0) + 20, hF = fl.length * 38 + 64, h = hB + hF * k; const y0 = Math.round((H - 90 - hB - hF * .5) / 2 - hF * .25 * k);
  shadow(x, 46, 18, .28); x.fillStyle = '#fff'; rr(x, X, y0, w, h, 28); x.fill(); noSh(x);
  x.fillStyle = '#FFF4D6'; rr(x, X + 48, y0 + 34, 262, 46, 23); x.fill(); x.fillStyle = LEMA; x.font = F(700, 24); x.fillText('Piénselo un momento', X + 48 + 0 + 10, y0 + 65, 242);
  // reloj
  const cx = X + w - 84, cy = y0 + 62, left = clamp((l.rev - t) / (l.rev - l.cd), 0, 1); if (!rev) { x.lineWidth = 8; x.strokeStyle = '#E2E8F0'; x.beginPath(); x.arc(cx, cy, 34, 0, 7); x.stroke(); x.strokeStyle = left < .3 ? '#C51F30' : BLUE; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); x.stroke(); x.fillStyle = INK; x.font = F(800, 28); x.textAlign = 'center'; x.fillText(String(Math.ceil((t < l.cd ? 1 : left) * (l.rev - l.cd))), cx, cy + 10); x.textAlign = 'left'; }
  let y = y0 + 96; x.fillStyle = DEEP; x.font = F(800, 38); ql.forEach((s, i) => x.fillText(s, X + 48, y + 38 + i * 48)); y += ql.length * 48 + 26;
  q.o.forEach((_, i) => { const ap = out((t - l.start - .7 - i * .35) / .4), ok = i === q.k; x.save(); x.globalAlpha = op * ap * (rev && !ok ? 1 - .5 * k : 1); x.fillStyle = rev && ok ? '#E9F8EF' : '#F5F8FF'; x.strokeStyle = rev && ok ? '#1B9E57' : '#D5DEF5'; x.lineWidth = rev && ok ? 5 : 3; rr(x, X + 44, y, w - 88, oh[i], 18); x.fill(); x.stroke();
    x.fillStyle = rev && ok ? '#1B9E57' : BLUE; x.beginPath(); x.arc(X + 92, y + oh[i] / 2, 24, 0, 7); x.fill(); if (rev && ok) { x.strokeStyle = '#fff'; x.lineWidth = 6; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(X + 81, y + oh[i] / 2 + 1); x.lineTo(X + 89, y + oh[i] / 2 + 10); x.lineTo(X + 104, y + oh[i] / 2 - 9); x.stroke(); } else { x.fillStyle = '#fff'; x.font = F(800, 25); x.textAlign = 'center'; x.fillText('ABC'[i], X + 92, y + oh[i] / 2 + 9); x.textAlign = 'left'; }
    x.fillStyle = INK; x.font = F(rev && ok ? 700 : 600, 30); ol[i].forEach((s, j) => x.fillText(s, X + 138, y + 50 + j * 38 - 4)); x.restore(); y += oh[i] + 14; });
  if (rev) { x.save(); x.globalAlpha = op * k; x.fillStyle = GOLD; rr(x, X + 48, y + 18, 8, fl.length * 38, 4); x.fill(); x.fillStyle = '#334155'; x.font = F(500, 28); fl.forEach((s, i) => x.fillText(s, X + 76, y + 44 + i * 38)); x.restore(); }
  x.restore();
}
// ---------- subtítulos, nombres, marca ----------
function chunks(l) { if (l.ch) return l.ch; const parts = CIF(l.t).split(/(?<=[.,:;?!…])\s+/), o = []; let c = ''; for (const p of parts) { if ((c + ' ' + p).length > 84 && c) { o.push(c); c = p; } else c = (c + ' ' + p).trim(); } if (c) o.push(c); const o2 = []; o.forEach(s => { if (s.length <= 104) o2.push(s); else { const w = s.split(' '), h = Math.ceil(w.length / 2); o2.push(w.slice(0, h).join(' '), w.slice(h).join(' ')); } }); return l.ch = o2; }
function subt(x, t) { const l = speaking(t); if (!l) return; const ch = chunks(l), tot = ch.reduce((a, c) => a + c.length, 0), pos = (t - l.start) / l.dur * tot; let acc = 0, s = ch[ch.length - 1]; for (const c of ch) { if (pos < acc + c.length) { s = c; break; } acc += c.length; } x.save(); x.font = F(600, 34); let ls = wrapT(x, s, 1240); if (ls.length > 1) { const tw = x.measureText(s).width; for (let m = tw / ls.length + 20; m <= 1240; m += 30) { const q = wrapT(x, s, m); if (q.length <= ls.length) { ls = q; break; } } } const w = Math.max(...ls.map(q => x.measureText(q).width)) + 64, h = ls.length * 45 + 26, y = H - 44 - h; x.fillStyle = 'rgba(9,16,48,.84)'; rr(x, 960 - w / 2, y, w, h, 16); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; ls.forEach((q, i) => x.fillText(q, 960, y + 45 + i * 45)); x.restore(); }
const FIRST = {}; L.forEach(l => { if (l.w && !FIRST[l.w]) FIRST[l.w] = l.start; });
function nombre(x, t, C) { for (const c of el) { const t0 = FIRST[c]; if (t0 === undefined || t < t0 + .1 || t > t0 + 3.6) continue; const a = out((t - t0 - .1) / .4) * (1 - ease((t - t0 - 3.2) / .4)); const sx = (POS[c] - C.cx) * C.z + 960; x.save(); x.globalAlpha = a; x.font = F(800, 32); const w = Math.max(x.measureText(FULL[c][0]).width, (x.font = F(500, 24), x.measureText(FULL[c][1]).width)) + 62, X = clamp(sx - w / 2, 40, W - w - 40), y = 800 + (1 - a) * 20; shadow(x, 24, 8, .25); x.fillStyle = '#fff'; rr(x, X, y, w, 92, 14); x.fill(); noSh(x); x.fillStyle = GOLD; rr(x, X, y, 9, 92, 4); x.fill(); x.fillStyle = DEEP; x.font = F(800, 32); x.fillText(FULL[c][0], X + 32, y + 41); x.fillStyle = GRAY; x.font = F(500, 24); x.fillText(FULL[c][1], X + 32, y + 73); x.restore(); } }
function marca(x, t) { const a = ease((t - INTRO + .1) / .4) * (1 - ease((t - SPEECH_END) / .4)); if (a <= 0) return; x.save(); x.globalAlpha = a; shadow(x, 18, 5, .16); x.fillStyle = 'rgba(255,255,255,.95)'; rr(x, 1554, 32, 330, 66, 33); x.fill(); noSh(x); x.drawImage(LOGO, 1564, 38, 54, 54); x.fillStyle = BLUE; x.font = F(800, 25); x.fillText('LEGADO DOCENTE', 1630, 74, 232); x.restore(); }
function logoGrande(x, cx, y, s, a) { x.save(); x.globalAlpha *= a; x.drawImage(LOGO, cx - 95 * s, y, 190 * s, 190 * s); x.textAlign = 'center'; x.fillStyle = BLUE; x.font = F(800, 68 * s); x.fillText('LEGADO DOCENTE', cx, y + 266 * s); x.fillStyle = LEMA; x.font = F(500, 36 * s, true); x.fillText('Aprende, comparte, deja huella', cx, y + 322 * s); x.restore(); }
function intro(x, t) { if (t > INTRO + .1) return; const z = 1 - ease((t - INTRO + .55) / .6); if (z <= 0) return; x.save(); x.translate(-(1 - z) * 1100, 0); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff'); g.addColorStop(1, '#F1F5FF'); shadow(x, 60, 0, .35); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(1080, 0); x.lineTo(930, H); x.lineTo(0, H); x.fill(); noSh(x); x.fillStyle = GOLD; x.beginPath(); x.moveTo(1080, 0); x.lineTo(1098, 0); x.lineTo(948, H); x.lineTo(930, H); x.fill();
  const a = i => out((t - .15 - i * .16) / .6); x.save(); x.globalAlpha = a(0); x.drawImage(LOGO, 96, 92, 104, 104); x.fillStyle = BLUE; x.font = F(800, 40); x.fillText('LEGADO DOCENTE', 220, 138); x.fillStyle = LEMA; x.font = F(500, 25, true); x.fillText('Aprende, comparte, deja huella', 221, 178); x.restore();
  x.font = F(800, 84); const ls = wrapT(x, V.t, 780); const y = 560 - ls.length * 48; x.save(); x.globalAlpha = a(1); x.translate((1 - a(1)) * -40, 0); x.fillStyle = LEMA; x.font = F(700, 32); x.fillText(`Módulo ${NM}${MODT ? ': ' + MODT : ''}`, 98, y - 66, 780); x.restore(); x.fillStyle = DEEP; x.font = F(800, 84); ls.forEach((s, i) => { const k = a(1.6 + i * .7); x.save(); x.globalAlpha = k; x.translate((1 - k) * -50, 0); x.fillText(s, 96, y + 34 + i * 96); x.restore(); });
  x.save(); x.globalAlpha = a(4); x.fillStyle = GRAY; x.font = F(600, 30); x.fillText(`Video ${+NV + 1} de ${NVID}`, 98, y + 34 + ls.length * 96 + 16); x.restore(); x.restore(); }
function outro(x, t) { const k = ease((t - SPEECH_END) / .7); if (k <= 0) return; x.save(); x.globalAlpha = k; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#EDF2FF'); x.fillStyle = g; x.fillRect(0, 0, W, H); const b = out((t - SPEECH_END - .35) / .8); x.translate(960, 480); x.scale(.92 + .08 * b, .92 + .08 * b); x.translate(-960, -480); logoGrande(x, 960, 270, 1.35, b); const c = out((t - SPEECH_END - 1.1) / .6); x.globalAlpha = k * c; x.textAlign = 'center'; x.fillStyle = INK; x.font = F(600, 36); x.fillText(+NV + 1 < NVID ? `Continúe con el video ${+NV + 2}: ${MOD.V[+NV + 1].t}` : 'Terminó los videos del módulo. Siga con el taller.', 960, 830, 1700); x.restore(); }

// ---------- fotograma ----------
const cv = createCanvas(W, H), cx2 = cv.getContext('2d'); let vivoC = null, vivoT = -1;
function frame(t) {
  const x = cx2, C = cam(t); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.imageSmoothingQuality = 'high';
  if (t < SPEECH_END + .75) {
    x.save(); x.translate(960, 540); x.scale(C.z, C.z); x.translate(-C.cx, -C.cy);
    x.drawImage(BG, 0, 0, W, H); const tv = Math.floor(t * 8.34) / 8.34; if (tv !== vivoT) { const s = E.vivo(tv); vivoC = s ? rast(svgWrap(s), 1280, 'vivo') : null; vivoT = tv; } if (vivoC) x.drawImage(vivoC.c, 0, 0, vivoC.iw, vivoC.ih, 0, 0, W, H);
    const bl = clamp((C.z - 1.32) / .14, 0, 1); if (bl > 0) { x.globalAlpha = bl * .92; x.drawImage(BLUR, 0, 0, W, H); x.globalAlpha = 1; }
    for (const c of el) { const im = charImg(c, t, C.z); x.fillStyle = 'rgba(10,18,64,.17)'; x.beginPath(); x.ellipse(POS[c], FOOT + 4, 128, 17, 0, 0, 7); x.fill(); x.drawImage(im.c, 0, 0, im.iw, im.ih, POS[c] - (300 - VB.x) * S, FOOT - (1392 - VB.y) * S, VB.w * S, VB.h * S); }
    if (FRONT) x.drawImage(FRONT, 0, 0, W, H); x.restore();
    const cl = curL(t); if (cl && cl.q && t < cl.end + .3) pregunta(x, cl, t);
    L.forEach((l, i) => { if (!l.b || t < l.start - .1) return; const nx = L[i + 1]; const t1 = nx ? nx.start - .28 : SPEECH_END - .3; if (t < t1 + .34) board(x, l, t, t1); });
    nombre(x, t, C); subt(x, t); marca(x, t); intro(x, t);
  }
  outro(x, t); return cv;
}
// ---------- sonido ----------
function audio(f) {
  const N = Math.ceil(TOTAL * SR), o = new Float32Array(N); L.forEach(l => { if (!l.pcm) return; let pk = 0; const s = []; for (let i = 0; i < l.pcm.length; i += 480) { let e = 0; for (let j = i; j < Math.min(i + 480, l.pcm.length); j++) e += l.pcm[j] ** 2; s.push(Math.sqrt(e / 480)); } const act = s.filter(v => v > .01).sort((a, b) => a - b); const rms = Math.sqrt(act.reduce((a, v) => a + v * v, 0) / Math.max(1, act.length)); const g = clamp(.105 / (rms || .1), .4, 3.2); const a = Math.round(l.start * SR); for (let i = 0; i < l.pcm.length && a + i < N; i++) { const v = l.pcm[i] * g; o[a + i] += Math.tanh(v * 1.05) / 1.05; } });
  const note = (t0, f, d, v) => { const a = Math.round(t0 * SR), n = Math.round(d * SR); for (let i = 0; i < n && a + i < N; i++) { const q = i / SR, e = Math.exp(-q * 3.4) * Math.min(1, q / .006); o[a + i] += v * e * (Math.sin(2 * Math.PI * f * q) + .32 * Math.sin(4 * Math.PI * f * q) * Math.exp(-q * 5) + .12 * Math.sin(2 * Math.PI * f * 3.98 * q) * Math.exp(-q * 14)); } };
  const jin = (t0, v) => [[0, 392], [.16, 493.88], [.32, 587.33], [.52, 783.99]].forEach(([d, f]) => note(t0 + d, f, 1.7, v)); jin(.25, .07); note(.25, 196, 2.4, .05); jin(SPEECH_END + .35, .08); note(SPEECH_END + .35, 196, 2.6, .05); note(SPEECH_END + 1.2, 293.66, 2.4, .04);
  L.filter(l => l.q).forEach(l => { note(l.start, 659.25, .8, .05); for (let i = Math.ceil(l.rev - l.cd) - 1; i >= 0; i--) { const tt = l.rev - i - 1; if (tt >= l.cd - .01) note(tt, i < 3 ? 880 : 740, .12, .018); } note(l.rev, 659.25, 1.1, .055); note(l.rev + .13, 987.77, 1.4, .055); });
  L.filter(l => l.b).forEach(l => note(l.start - .05, 523.25, .35, .012));
  if (['rio', 'patio', 'cancha', 'vereda'].includes(SC)) { let s1 = 0, s2 = 0, sd = 9; for (let i = 0; i < N; i++) { sd = (sd * 16807) % 2147483647; const w = sd / 1073741823.5 - 1; s1 += .02 * (w - s1); s2 += .004 * (w - s2); const m = .5 + .5 * Math.sin(i / SR * .55); o[i] += (s1 - s2) * (SC === 'rio' ? .05 : .024) * (.6 + .4 * m) * Math.min(1, i / SR, (N - i) / SR / 2); } let tt = 5, q = 3; while (tt < SPEECH_END) { q = (q * 48271) % 2147483647; const b = 2300 + q % 900; for (let r = 0; r < 2 + q % 3; r++) { const a = Math.round((tt + r * .16) * SR); for (let i = 0; i < 1900 && a + i < N; i++) { const u = i / 1900; o[a + i] += .0045 * Math.sin(Math.PI * u) * Math.sin(2 * Math.PI * (b + 500 * u) * i / SR); } } tt += 7 + q % 9; } }
  const p = '/tmp/mix_' + process.pid + '.f32'; fs.writeFileSync(p, Buffer.from(o.buffer)); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', p, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'aac', '-b:a', '96k', f]); fs.unlinkSync(p);
}
(async () => {
  LOGO = await loadImage('/home/claude/maestrotech/public/logo-icon.png');
  if (MODE === 'info') { console.log(JSON.stringify({ total: TOTAL, nf: NF, lines: L.map(l => [l.w || 'Q', +l.start.toFixed(2), +l.end.toFixed(2)]) })); return; }
  if (MODE === 'still') { for (const t of REST_ARGS()[0].split(',')) { frame(+t); fs.writeFileSync(`${REST_ARGS()[1]}_${t}.png`, cv.toBuffer('image/png')); } console.log('total', TOTAL.toFixed(1)); return; }
  if (MODE === 'audio') { audio(REST_ARGS()[0]); return; }
  const [pi, pn, f] = REST_ARGS(); const a = Math.floor(NF * pi / pn), b = Math.floor(NF * (+pi + 1) / pn);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '25', '-pix_fmt', 'yuv420p', '-g', '125', '-threads', '1', f], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now(); for (let i = a; i < b; i++) { frame(i / FPS); const d = Buffer.from(cv.data()); if (!ff.stdin.write(d)) await new Promise(r => ff.stdin.once('drain', r)); if ((i - a) % 500 === 0) console.log(NV, pi, i - a, b - a, ((Date.now() - t0) / 1000 | 0) + 's'); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
})();
function REST_ARGS() { return process.argv.slice(7); }
