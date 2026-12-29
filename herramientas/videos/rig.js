// =====================================================================
//  LEGADO DOCENTE — Rig de personajes articulados (SVG)
//  Personajes: patricia (oficial), alberto, carolina
//  Uso:  const { characterSVG } = require('./rig');
//        characterSVG('patricia', pose)  -> string <svg> 600x1400 (viewBox)
//  En Remotion: <div dangerouslySetInnerHTML={{__html: characterSVG(...)}} />
//  Convenciones de pose (grados):
//   arm[R|L] = { sh: hombro (+ = se abre hacia afuera), el: codo (+ = antebrazo cruza hacia el centro, − = se abre hacia afuera/arriba),
//               wr: muñeca, hand: 'relax'|'open'|'point'|'hold'|'wave', prop: 'celular'|'tinto'|'tableta'|'carpeta'|'cuaderno'|'usb'|'lapiz' }
//   Dirección absoluta del antebrazo = sh − el (0 = abajo, 90 = horizontal hacia afuera, 180 = arriba).
//   leg[R|L] = { hip: (+ = hacia afuera), knee: (+ = dobla), foot }
//   R = derecha del personaje (lado izquierdo de la pantalla). L = izquierda del personaje (reloj de Patricia).
// =====================================================================

const P = (n) => +n.toFixed(2);
let UID = 0;

// ---------------- Biblia de personajes ----------------
const CHARS = {
  patricia: {
    name: 'Patricia', height: 1,
    skin: '#CD936D', skinD: '#A9704C', skinL: '#E2AA84', blush: '#E07A6C', lip: '#B4505A', smileDefault: 'smileTeeth',
    hair: '#0B090A', hairL: '#2B2427', hairStyle: 'longStraight',
    eyes: '#5A321C', brow: '#140D0C', lashes: true,
    glasses: { frame: 'rgba(214,204,198,.95)', edge: '#B98A2E', gold: '#D4A63A', shape: 'roundRect', big: true },
    top: 'blazer', topC: '#C51F30', topD: '#951523', topL: '#DE3A4A', inner: '#FFFFFF', innerD: '#DCE1EA',
    pants: '#1A1A21', pantsD: '#0D0D12', pantsCut: 'straight',
    shoes: 'heels', shoeC: '#0C0C10', shoeL: '#3A3A44',
    watch: 'L', earrings: '#D4A63A', mole: true,
    body: { sh: 104, waist: 66, hip: 86, belly: 0, neck: 21 },
  },
  alberto: {
    name: 'Alberto', height: 1.045,
    skin: '#F1C7A6', skinD: '#D29E7C', skinL: '#FADCC3', blush: '#E8857A', lip: '#B5605C',
    hair: '#4A3A30', hairL: '#A9A29C', hairStyle: 'shortReceding',
    eyes: '#3B2414', brow: '#1E1612', lashes: false, mustache: true, stubble: true,
    glasses: null,
    top: 'shirtTie', topC: '#9CCBEF', topD: '#73A6D3', topL: '#C4E2F8', inner: '#1F3A75', innerD: '#152A57', plaid: false,
    pants: '#B59A72', pantsD: '#937A55', pantsCut: 'straight',
    shoes: 'loafers', shoeC: '#5A3622', shoeL: '#7B4C31',
    watch: 'L', watchC: '#A88A4E', earrings: null, usb: true,
    body: { sh: 118, waist: 102, hip: 104, belly: 12, neck: 26 },
  },
  carolina: {
    name: 'Carolina', height: .965,
    skin: '#E9B892', skinD: '#C98F6B', skinL: '#F5CFAF', blush: '#EC8579', lip: '#C9636A',
    hair: '#5A3320', hairL: '#8A5636', hairStyle: 'curlyPonytail', band: '#1FA39A',
    eyes: '#4A2A16', brow: '#2C1A10', lashes: true, freckles: true,
    glasses: null,
    top: 'cardigan', topC: '#1FA39A', topD: '#157C75', topL: '#3DC0B6', inner: '#FFF4E2', innerD: '#EAD9BE',
    pants: '#3D5A8C', pantsD: '#2C446D', pantsCut: 'jeans',
    shoes: 'sneakers', shoeC: '#FFFFFF', shoeL: '#E3E7EE', shoeAccent: '#1FA39A',
    watch: null, earrings: '#E9C766',
    body: { sh: 100, waist: 64, hip: 84, belly: 0, neck: 20 },
  },
  // ---- Personajes de los paquetes de ingreso (diciembre de 2026) ----
  eneida: {
    name: 'Profesora Eneida', height: .97,
    skin: '#7A4A30', skinD: '#5A3320', skinL: '#93603F', blush: '#B5574E', lip: '#7E3A3A',
    hair: '#C9C5BE', hairL: '#E8E5E0', hairStyle: 'bun',
    eyes: '#2E1A10', brow: '#8E8A84', lashes: true,
    glasses: { frame: 'rgba(120,70,90,.95)', edge: '#8A2F5B', gold: '#C99E32', shape: 'roundRect', big: false },
    top: 'cardigan', topC: '#8A2F5B', topD: '#6A1F43', topL: '#A84876', inner: '#F6EEE3', innerD: '#E2D5C3', print: false, lanyard: false,
    pants: '#2B2B35', pantsD: '#1A1A22', pantsCut: 'straight',
    shoes: 'loafers', shoeC: '#3A2418', shoeL: '#5A3A28',
    watch: null, earrings: '#C99E32',
    body: { sh: 100, waist: 78, hip: 94, belly: 6, neck: 21 },
  },
  wilmer: {
    name: 'Wílmer', height: 1.02,
    skin: '#8A5636', skinD: '#6A3D22', skinL: '#A46C48', blush: '#B8624F', lip: '#7C3E33',
    hair: '#1C1512', hairL: '#3A2C24', hairStyle: 'shortCrop',
    eyes: '#24140C', brow: '#140D0A', lashes: false, stubble: false,
    glasses: null,
    top: 'shirtTie', tie: false, topC: '#1F8A6D', topD: '#146B53', topL: '#33A886', inner: '#146B53', innerD: '#0E4E3C', plaid: false,
    pants: '#2E4A78', pantsD: '#22385C', pantsCut: 'jeans',
    shoes: 'sneakers', shoeC: '#FFFFFF', shoeL: '#E3E7EE', shoeAccent: '#1F8A6D',
    watch: 'L', watchC: '#20232B', earrings: null,
    body: { sh: 116, waist: 90, hip: 94, belly: 0, neck: 25 },
  },
  carmenza: {
    name: 'Rectora Carmenza', height: 1,
    skin: '#C98F68', skinD: '#A56E4C', skinL: '#DDA984', blush: '#D9736A', lip: '#A8485A', smileDefault: 'smile',
    hair: '#3A221A', hairL: '#5C3A2C', hairStyle: 'bobWavy',
    eyes: '#3A2214', brow: '#24140E', lashes: true,
    glasses: null,
    top: 'blazer', topC: '#0F3BFF', topD: '#0A2BC0', topL: '#3A5EFF', inner: '#FFFFFF', innerD: '#DCE1EA',
    pants: '#1A1F33', pantsD: '#0F1322', pantsCut: 'straight',
    shoes: 'heels', shoeC: '#1A1F33', shoeL: '#3A4058',
    watch: 'L', earrings: '#D4A63A',
    body: { sh: 102, waist: 70, hip: 90, belly: 0, neck: 21 },
  },
  albeiro: {
    name: 'Don Albeiro', height: 1.03,
    skin: '#8A5A3A', skinD: '#6A4026', skinL: '#A6734F', blush: '#B5624F', lip: '#7C4234',
    hair: '#9A958E', hairL: '#C8C4BD', hairStyle: 'shortReceding', hat: 'vueltiao',
    eyes: '#2A1A10', brow: '#8A857E', lashes: false, mustache: true, stubble: false,
    glasses: null,
    top: 'shirtTie', tie: false, topC: '#EFE8D6', topD: '#C9BFA6', topL: '#FBF7EC', inner: '#C9BFA6', innerD: '#A89E86', plaid: false,
    pants: '#5B4A36', pantsD: '#463826', pantsCut: 'straight',
    shoes: 'loafers', shoeC: '#4A2E1C', shoeL: '#6B4430',
    watch: 'L', watchC: '#A88A4E', earrings: null,
    body: { sh: 112, waist: 96, hip: 98, belly: 10, neck: 25 },
  },
};

const DEFAULT_POSE = {
  x: 0, y: 0, scale: 1, lean: 0, breathe: 0, bob: 0,
  head: { tilt: 0, turn: 0, nod: 0 },
  eyes: { blink: 0, look: [0, 0], mode: 'open' },   // mode: open | happy | wide | half | closed
  brows: 'neutral',                                  // neutral | up | worried | focused | sad | angry
  mouth: 'smile',                                    // smile | grin | closed | talkA | talkE | talkO | talkM | worried | surprised | flat | smirk
  armR: { sh: 9, el: 6, wr: 0, hand: 'relax' },
  armL: { sh: 9, el: 6, wr: 0, hand: 'relax' },
  legR: { hip: 3, knee: 0, foot: 0 },
  legL: { hip: 3, knee: 0, foot: 0 },
  props: {},                                         // props.handR / props.handL: svg string en marco de la mano
};

function merge(a, b) { const o = { ...a }; for (const k in b) o[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && typeof a[k] === 'object') ? merge(a[k] || {}, b[k]) : b[k]; return o; }

// ---------------- primitivas ----------------
// Forma de extremidad ahusada en marco local (pivote arriba, apunta a +y)
function taper(len, w0, w1, bulge = 0) {
  const a = w0 / 2, b = w1 / 2, m = (a + b) / 2 + bulge;
  return `M${-a},0 C${-a - bulge},${P(len * .35)} ${-m},${P(len * .65)} ${-b},${len} A${b},${b * .9} 0 0 0 ${b},${len} C${m},${P(len * .65)} ${a + bulge},${P(len * .35)} ${a},0 A${a},${a * .7} 0 0 0 ${-a},0 Z`;
}
// extremidad sin costura: relleno completo + contorno solo en laterales y punta
function limb(len, w0, w1, bulge, fill, stroke, sw = 2.4) {
  const a = w0 / 2, b = w1 / 2, m = (a + b) / 2 + bulge;
  const sides = `M${-a},0 C${-a - bulge},${P(len * .35)} ${-m},${P(len * .65)} ${-b},${len} A${b},${b * .9} 0 0 0 ${b},${len} C${m},${P(len * .65)} ${a + bulge},${P(len * .35)} ${a},0`;
  return `<path d="${taper(len, w0, w1, bulge)}" fill="${fill}"/><path d="${sides}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}
const st = (c, w = 2.4) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------------- OBJETOS (en marco de la mano: muñeca en 0,0; la mano apunta a +y) ----------------
// Objetos "derechos": se dibujan centrados en la mano y se mantienen verticales sin importar el ángulo del brazo
const PROPS = {
  celular: `<rect x="-28" y="-54" width="56" height="108" rx="11" fill="#14182B"/><rect x="-23" y="-47" width="46" height="94" rx="7" fill="#0038DF"/><rect x="-16" y="-36" width="32" height="8" rx="3" fill="#FFFFFF"/><rect x="-16" y="-22" width="24" height="5" rx="2" fill="#E6C565"/><rect x="-16" y="20" width="32" height="13" rx="6" fill="#E6C565"/>`,
  tinto: `<path d="M-28,-30 L28,-30 L22,30 L-22,30 Z" fill="#FFFFFF" stroke="#C9D4EA" stroke-width="3"/><path d="M27,-18 q24,4 4,30" stroke="#C9D4EA" stroke-width="7" fill="none"/><ellipse cx="0" cy="-29" rx="26" ry="6" fill="#4A2612"/><circle cx="0" cy="2" r="10" fill="#0038DF"/><path d="M-8,-44 q6,-10 0,-20 M8,-44 q6,-10 0,-20" stroke="#FFFFFF" stroke-width="4" fill="none" opacity=".7"/>`,
  tableta: `<rect x="-96" y="-68" width="192" height="136" rx="14" fill="#14182B"/><rect x="-88" y="-60" width="176" height="120" rx="8" fill="#FFFFFF"/><rect x="-88" y="-60" width="176" height="26" fill="#0038DF"/><rect x="-74" y="-20" width="96" height="10" rx="4" fill="#0038DF"/><rect x="-74" y="-2" width="128" height="8" rx="3" fill="#C9D4EA"/><rect x="-74" y="14" width="104" height="8" rx="3" fill="#C9D4EA"/><rect x="32" y="32" width="46" height="16" rx="8" fill="#E6C565"/>`,
  carpeta: `<rect x="-72" y="-92" width="144" height="184" rx="10" fill="#0038DF"/><rect x="-62" y="-82" width="124" height="164" rx="6" fill="#1148F0"/><circle cx="0" cy="-22" r="27" fill="#FFFFFF"/><path d="M-8,-34 v20 h16" stroke="#0038DF" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="-40" y="30" width="80" height="10" rx="4" fill="#E6C565"/>`,
  cuaderno: `<rect x="-64" y="-84" width="128" height="168" rx="8" fill="#FFFFFF" stroke="#C9D4EA" stroke-width="3"/><rect x="-64" y="-84" width="16" height="168" fill="#E26D5A"/><path d="M-38,-56 h86 M-38,-32 h86 M-38,-8 h70 M-38,16 h80 M-38,40 h60" stroke="#5B7CF0" stroke-width="3"/><path d="M-26,-44 l56,40 M40,-50 l-14,40 M-30,30 q30,-20 60,0" stroke="#E6C565" stroke-width="4" fill="none"/><path d="M-36,-20 h40" stroke="#E26D5A" stroke-width="6" opacity=".6"/><path d="M-36,4 h56" stroke="#3E9B6A" stroke-width="6" opacity=".6"/>`,
  usb: `<g transform="rotate(-25)"><rect x="-10" y="-22" width="20" height="40" rx="4" fill="#20232B"/><rect x="-7" y="-36" width="14" height="15" rx="2" fill="#C9CED8"/><circle cx="0" cy="6" r="3.5" fill="#E9C766"/></g>`,
  lapiz: `<g transform="rotate(35)"><rect x="-5" y="-50" width="10" height="80" rx="3" fill="#0038DF"/><path d="M-5,30 L0,44 L5,30 Z" fill="#E6C565"/></g>`,
};

// ---------------- MANOS ----------------
function hand(C, pose, side) {
  // Manos estilo motion graphics: silueta unificada (pasada de contorno + pasada de relleno)
  const sk = C.skin, d = C.skinD;
  const rrp = (x, y, w, h, r, rot = 0, ox = 0, oy = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" transform="rotate(${rot} ${ox} ${oy})"/>`;
  let shapes = '', lines = '';
  const palm = rrp(-20, -2, 40, 46, 17);
  if (pose === 'open' || pose === 'wave') {
    shapes = palm + [[-14, -14], [-5, -4], [4, 5], [13, 14]].map(([x, a], i) => rrp(x - 5.5, 30, 11, i === 0 || i === 3 ? 28 : 34, 5.5, a * .9, x, 36)).join('') + rrp(14, 6, 11, 28, 5.5, -55, 18, 12);
  } else if (pose === 'point') {
    shapes = palm + rrp(-19, 30, 34, 24, 11) + rrp(-11, 34, 11, 44, 5.5, 3, -6, 38) + rrp(12, 8, 11, 26, 5.5, -40, 16, 14);
    lines = `<path d="M3,40 v10 M10,40 v9" stroke="${d}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
  } else if (pose === 'hold') {
    shapes = rrp(-21, -2, 42, 54, 19) + rrp(10, 4, 12, 28, 6, -25, 16, 10);
    lines = `<path d="M-12,34 h18 M-12,43 h18" stroke="${d}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
  } else { // relax
    shapes = palm + rrp(-18, 26, 34, 40, 15) + rrp(13, 8, 11, 26, 5.5, -28, 17, 14);
    lines = `<path d="M-7,52 v11 M1,53 v12 M9,52 v10" stroke="${d}" stroke-width="2" stroke-linecap="round" opacity=".6"/>`;
  }
  return `<g fill="${d}" stroke="${d}" stroke-width="5" stroke-linejoin="round">${shapes}</g><g fill="${sk}">${shapes}</g>${lines}`;
}

// ---------------- BRAZO (marco local; lado R de pantalla izquierda; L se espeja) ----------------
function arm(C, a, side, isL) {
  const U = 165, F = 150; const sleeve = C.topC, sleeveD = C.topD;
  const shortSleeve = C.top === 'shirtTie';
  let fore = '';
  // antebrazo
  if (shortSleeve) fore += limb(F, 44, 36, 2, C.skin, C.skinD);
  else {
    fore += limb(F, 50, 42, 1, sleeve, sleeveD);
    fore += `<path d="M-22,${F * .2} C-18,${F * .5} -20,${F * .75} -21,${F - 6}" fill="none" stroke="${sleeveD}" stroke-width="5" opacity=".45"/>`;
    if (C.top === 'blazer') fore += `<rect x="-20" y="${F - 10}" width="40" height="16" rx="7" fill="${C.inner}" ${st(C.innerD, 1.8)}/>`;
    if (C.top === 'cardigan') fore += `<rect x="-22" y="${F - 18}" width="44" height="18" rx="8" fill="${C.topD}"/><path d="M-18,${F - 14} h36 M-18,${F - 8} h36" stroke="${C.topL}" stroke-width="2"/>`;
  }
  // reloj
  const watchHere = C.watch && ((C.watch === 'L') === isL);
  if (watchHere) fore += `<rect x="-24" y="${F - 30}" width="48" height="16" rx="6" fill="${C.watchC || '#141418'}"/><rect x="-11" y="${F - 35}" width="22" height="26" rx="6" fill="#0D0D10" stroke="${C.watchC ? '#E9D8A6' : '#3A3A44'}" stroke-width="2"/><circle cx="0" cy="${F - 22}" r="2" fill="${C.watchC ? '#FFF' : '#D4A63A'}"/>`;
  const absRot = (a.sh || 0) - (a.el || 0) + (a.wr || 0); // rotación acumulada de la mano
  const prop = a.prop ? `<g class="prop" transform="translate(0,${a.propDist ?? 38}) rotate(${P(-absRot)})${isL ? ' scale(-1,1)' : ''}">${PROPS[a.prop] || a.prop}</g>` : '';
  const handG = `<g id="mano${side}" class="part hand" transform="translate(0,${F}) rotate(${P(a.wr || 0)})">${a.propFront ? '' : prop}${hand(C, a.hand || 'relax', side)}${a.propFront ? prop : ''}</g>`;
  const foreG = `<g id="antebrazo${side}" class="part" transform="translate(0,${U}) rotate(${P(-(a.el || 0))})">${fore}${handG}</g>`;
  let upper;
  if (shortSleeve) {
    const sl = `M-36,-4 C-39,20 -39,50 -36,80 Q0,90 36,80 C39,50 39,20 36,-4`;
    upper = `<g transform="translate(0,40)">${limb(U - 40, 48, 44, 1, C.skin, C.skinD)}</g>`
      + `<path d="${sl} C30,-22 -30,-22 -36,-4 Z" fill="${sleeve}"/>`
      + `<path d="${sl}" fill="none" stroke="${sleeveD}" stroke-width="2.4" stroke-linejoin="round"/>`
      + `<path d="M-35,70 Q0,80 35,70" fill="none" stroke="${sleeveD}" stroke-width="3" opacity=".6"/>`
      + `<path d="M-22,10 C-26,36 -24,56 -20,72" fill="none" stroke="${sleeveD}" stroke-width="7" opacity=".35" stroke-linecap="round"/>`;
  } else upper = `<path d="${taper(U, 62, 52, 3)}" fill="${sleeve}" ${st(sleeveD)}/><path d="M-26,20 C-28,${U * .5} -26,${U * .8} -24,${U - 8}" fill="none" stroke="${sleeveD}" stroke-width="6" opacity=".4"/>`;
  return `<g id="brazo${side}" class="part arm" transform="rotate(${P(a.sh)})">${upper}${foreG}</g>`;
}

function plaidOver(d, C, id) {
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})" opacity=".55">${Array.from({ length: 16 }, (_, i) => `<rect x="-200" y="${-200 + i * 28}" width="600" height="7" fill="${C.topD}"/><rect x="${-200 + i * 28}" y="-200" width="7" height="900" fill="${C.topD}"/>`).join('')}${Array.from({ length: 16 }, (_, i) => `<rect x="${-186 + i * 28}" y="-200" width="2.5" height="900" fill="#FFFFFF" opacity=".7"/>`).join('')}</g>`;
}

// ---------------- PIERNA ----------------
function leg(C, l, side) {
  const T = 258, S = 238;
  const jeans = C.pantsCut === 'jeans';
  const thigh = `<path d="${taper(T + 10, 98, 76, 4)}" fill="${C.pants}" ${st(C.pantsD)}/><path d="M${side === 'R' ? 26 : 26},30 C30,${T * .5} 26,${T * .8} 22,${T}" fill="none" stroke="${C.pantsD}" stroke-width="7" opacity=".35"/>${jeans ? `<path d="M-30,40 C-28,${T * .5} -26,${T * .8} -26,${T}" fill="none" stroke="#E9C766" stroke-width="2" stroke-dasharray="6 5" opacity=".7"/>` : ''}`;
  const shin = `${limb(S + 8, 76, jeans ? 62 : 72, 0, C.pants, C.pantsD)}${C.pantsCut === 'straight' ? `<path d="M0,0 L0,${S}" stroke="${C.pantsD}" stroke-width="2.5" opacity=".6"/>` : `<rect x="-32" y="${S - 18}" width="64" height="12" rx="4" fill="${C.pantsD}"/>`}`;
  const foot = shoe(C, side);
  return `<g id="pierna${side}" class="part leg" transform="rotate(${P(l.hip)})">${thigh}<g id="espinilla${side}" class="part" transform="translate(0,${T}) rotate(${P(-(l.knee || 0))})">${shin}<g id="zapato${side}" class="part shoe" transform="translate(0,${S}) rotate(${P(l.foot || 0)})">${foot}</g></g></g>`;
}
function shoe(C, side) {
  const c = C.shoeC, h = C.shoeL;
  if (C.shoes === 'heels') return `<path d="M-30,-6 C-34,10 -36,26 -32,34 L30,34 C36,26 34,10 30,-6 Z" fill="${C.skin}" ${st(C.skinD, 1.8)}/><path d="M-36,14 C-40,30 -38,44 -26,48 L28,48 C40,44 42,30 36,14 C20,22 -20,22 -36,14 Z" fill="${c}"/><path d="M-26,22 C-12,28 12,28 26,22" stroke="${h}" stroke-width="3" fill="none"/><rect x="-6" y="46" width="12" height="10" rx="3" fill="${c}"/>`;
  if (C.shoes === 'loafers') return `<path d="M-38,4 C-44,26 -42,44 -30,50 L32,50 C44,44 46,26 38,4 Z" fill="${c}" ${st('#3E2417', 2)}/><path d="M-22,16 h44" stroke="${h}" stroke-width="5" stroke-linecap="round"/><path d="M-40,46 L40,46 L38,54 L-38,54 Z" fill="#2E1C12"/>`;
  return `<path d="M-40,0 C-46,26 -44,46 -30,52 L32,52 C46,46 48,26 40,0 Z" fill="${c}" ${st('#B8C0CC', 2)}/><path d="M-44,40 L44,40 L42,56 L-42,56 Z" fill="${C.shoeL}" ${st('#B8C0CC', 2)}/><path d="M-30,20 C-10,30 10,30 30,20" stroke="${C.shoeAccent}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-12,4 l24,0 M-12,11 l24,0" stroke="#C9D0DA" stroke-width="3"/>`;
}

// ---------------- TORSO ----------------
function torsoShape(C) {
  const b = C.body, sh = b.sh, w = b.waist, hp = b.hip, be = b.belly;
  // de hombros (y=0) a cadera (y=340)
  return `M${-sh + 18},4 C${-sh + 4},10 ${-sh - 6},40 ${-sh - 2},90 C${-sh + 6},150 ${-w - be},200 ${-w - be},250 C${-w - be * .6},300 ${-hp},320 ${-hp},350 L${hp},350 C${hp},320 ${w + be * .6},300 ${w + be},250 C${w + be},200 ${sh - 6},150 ${sh + 2},90 C${sh + 6},40 ${sh - 4},10 ${sh - 18},4 C${sh * .4},-8 ${-sh * .4},-8 ${-sh + 18},4 Z`;
}
function torso(C) {
  const b = C.body; let g = '';
  const d = torsoShape(C);
  if (C.top === 'blazer') {
    g += `<path d="${d}" fill="${C.inner}" ${st(C.innerD)}/>`;
    // blusa: botones y cuello clásico
    g += `<path d="M0,40 L0,340" stroke="${C.innerD}" stroke-width="2.5"/>` + [70, 130, 190, 250].map(y => `<circle cx="0" cy="${y}" r="4.5" fill="#F4F6FA" stroke="${C.innerD}" stroke-width="1.6"/>`).join('');
    g += `<path d="M-38,-14 L-4,40 L-34,58 L-58,4 Z" fill="${C.inner}" ${st(C.innerD, 2)}/><path d="M38,-14 L4,40 L34,58 L58,4 Z" fill="${C.inner}" ${st(C.innerD, 2)}/>`;
    // blazer abierto: dos paneles + solapas
    const hem = 400;
    const panel = (s) => `<path d="M${s * (b.sh - 18)},4 C${s * (b.sh + 4)},10 ${s * (b.sh + 6)},40 ${s * (b.sh + 2)},90 C${s * (b.sh - 6)},150 ${s * (b.waist + 6)},210 ${s * (b.waist + 6)},250 C${s * (b.hip + 4)},300 ${s * (b.hip + 14)},350 ${s * (b.hip + 18)},${hem} L${s * 30},${hem + 12} C${s * 34},330 ${s * 40},280 ${s * 44},250 L${s * 54},120 L${s * 44},20 C${s * 50},8 ${s * 60},4 ${s * (b.sh - 18)},4 Z"`;
    g += `${panel(-1)} fill="${C.topC}" ${st(C.topD)}/>${panel(1)} fill="${C.topC}" ${st(C.topD)}/>`;
    // sombras laterales
    g += [-1, 1].map(s => `<path d="M${s * (b.sh - 5)},96 C${s * (b.sh - 14)},150 ${s * (b.waist - 2)},208 ${s * (b.waist - 2)},250 C${s * (b.hip - 4)},300 ${s * (b.hip + 5)},350 ${s * (b.hip + 9)},392" stroke="${C.topD}" stroke-width="12" fill="none" opacity=".45"/>`).join('');
    // solapas
    g += `<path d="M-44,20 L-54,120 L-44,250 L-30,250 L-26,150 L-62,96 L-48,60 L-66,40 L-52,4 Z" fill="${C.topL}" ${st(C.topD, 2)}/><path d="M44,20 L54,120 L44,250 L30,250 L26,150 L62,96 L48,60 L66,40 L52,4 Z" fill="${C.topL}" ${st(C.topD, 2)}/>`;
    // bolsillos y botón
    g += `<path d="M-${b.hip - 6},300 h46 M${b.hip - 52},300 h46" stroke="${C.topD}" stroke-width="4" stroke-linecap="round"/><circle cx="-38" cy="262" r="6" fill="${C.topD}"/>`;
    g += `<path d="M-74,70 l20,-6" stroke="#D4A63A" stroke-width="4" stroke-linecap="round"/><circle cx="-80" cy="74" r="5" fill="#D4A63A"/>`; // pin dorado
  } else if (C.top === 'shirtTie') {
    g += `<path d="${d}" fill="${C.topC}" ${st(C.topD)}/>` + (C.plaid ? plaidOver(d, C, 'pT') : [-1, 1].map(s => `<path d="M${s * (b.sh - 6)},92 C${s * (b.sh - 14)},150 ${s * (b.waist + b.belly - 8)},200 ${s * (b.waist + b.belly - 8)},250 C${s * (b.waist + b.belly * .6 - 8)},300 ${s * (b.hip - 8)},322 ${s * (b.hip - 8)},344" stroke="${C.topD}" stroke-width="13" fill="none" opacity=".4"/>`).join(''));
    g += `<path d="M0,30 L0,330" stroke="${C.topD}" stroke-width="2.5"/>` + [245, 290].map(y => `<circle cx="0" cy="${y}" r="4.5" fill="#FFFFFF" stroke="${C.topD}" stroke-width="1.6"/>`).join('');
    // bolsillo con memoria USB
    g += `<path d="M28,70 h54 v56 q-27,10 -54,0 Z" fill="${C.topC}" ${st(C.topD, 2)}/>`;
    if (C.usb) g += `<g id="usb"><rect x="44" y="40" width="20" height="40" rx="4" fill="#20232B"/><rect x="47" y="30" width="14" height="14" rx="2" fill="#C9CED8"/><circle cx="54" cy="68" r="3" fill="#E9C766"/></g>`;
    // cuello de camisa y corbata aflojada
    g += `<path d="M-34,-6 Q0,16 34,-6" fill="none" stroke="${C.topD}" stroke-width="3"/>`;
    g += `<path d="M-40,-16 Q-28,-2 -3,30 Q-8,44 -14,54 Q-42,36 -62,6 Q-54,-8 -40,-16 Z" fill="${C.topL}" ${st(C.topD, 2.2)}/><path d="M40,-16 Q28,-2 3,30 Q8,44 14,54 Q42,36 62,6 Q54,-8 40,-16 Z" fill="${C.topL}" ${st(C.topD, 2.2)}/>`;
    if (C.tie !== false) g += `<path d="M-13,30 L13,30 L9,52 L-9,52 Z" fill="${C.inner}"/><path d="M-9,52 L9,52 L20,200 L0,226 L-20,200 Z" fill="${C.inner}" ${st(C.innerD, 2)}/><path d="M-6,90 L14,80 M-12,140 L18,128 M-14,190 L18,176" stroke="#E9C766" stroke-width="5"/>`;
    else g += `<path d="M-14,-4 L0,40 L14,-4 Z" fill="${C.skin}" ${st(C.skinD, 1.6)}/><circle cx="0" cy="70" r="4.5" fill="#FFFFFF" stroke="${C.topD}" stroke-width="1.6"/><circle cx="0" cy="160" r="4.5" fill="#FFFFFF" stroke="${C.topD}" stroke-width="1.6"/>`;
    g += `<path d="M-64,326 l16,-22 M-34,330 l6,-18 M60,326 l-16,-22 M30,330 l-6,-18" stroke="${C.topD}" stroke-width="3" opacity=".55" stroke-linecap="round"/>`;
    // cinturón
    g += `<rect x="${-C.body.hip - 2}" y="326" width="${C.body.hip * 2 + 4}" height="22" fill="#3E2417"/><rect x="-16" y="324" width="32" height="26" rx="4" fill="none" stroke="#D4A63A" stroke-width="5"/>`;
  } else { // cardigan
    g += `<path d="${d}" fill="${C.inner}" ${st(C.innerD)}/>`;
    g += `<path d="M-40,0 Q0,46 40,0" fill="none" stroke="${C.innerD}" stroke-width="4"/>`;
    if (C.print !== false) g += `<g transform="translate(-6,150) scale(.9)"><circle cx="0" cy="0" r="26" fill="#FFFFFF" stroke="#E9C766" stroke-width="3"/><path d="M-6,-10 v18 h14" stroke="#0038DF" stroke-width="5" fill="none" stroke-linecap="round"/></g>`; // estampado
    const hem = 380;
    const panel = (s) => `<path d="M${s * (b.sh - 16)},2 C${s * (b.sh + 4)},10 ${s * (b.sh + 6)},40 ${s * (b.sh + 2)},90 C${s * (b.sh - 6)},150 ${s * (b.waist + 8)},210 ${s * (b.waist + 8)},250 C${s * (b.hip + 6)},300 ${s * (b.hip + 10)},340 ${s * (b.hip + 10)},${hem} L${s * 52},${hem} C${s * 54},300 ${s * 58},200 ${s * 50},90 C${s * 46},40 ${s * 38},14 ${s * 34},2 Z"`;
    g += `${panel(-1)} fill="${C.topC}" ${st(C.topD)}/>${panel(1)} fill="${C.topC}" ${st(C.topD)}/>`;
    g += `<path d="M-52,${hem - 20} h${-C.body.hip + 40} M52,${hem - 20} h${C.body.hip - 40}" stroke="${C.topD}" stroke-width="16"/>`;
    g += [80, 160, 240, 320].map(y => `<circle cx="-56" cy="${y}" r="5" fill="${C.topL}"/>`).join('');
    // tote / carnet
    if (C.lanyard !== false) g += `<path d="M-34,0 L-20,150 M34,0 L20,150" stroke="#0038DF" stroke-width="5"/><rect x="-26" y="148" width="52" height="64" rx="8" fill="#FFFFFF" stroke="#0038DF" stroke-width="3"/><rect x="-18" y="158" width="36" height="8" rx="3" fill="#0038DF"/><circle cx="0" cy="186" r="10" fill="#E3B54A"/>`;
  }
  return g;
}
function hips(C) { // pantalón superior (debajo del torso)
  const hp = C.body.hip; return `<path d="M${-hp},0 L${hp},0 L${hp + 8},60 L${-hp - 8},60 Z" fill="${C.pants}" ${st(C.pantsD)}/>`;
}

// ---------------- CABEZA ----------------
function hairBack(C) {
  if (C.hairStyle === 'longStraight') return `<path d="M-96,-40 C-110,-150 110,-150 96,-40 C104,60 108,180 118,290 C70,312 -70,312 -118,290 C-108,180 -104,60 -96,-40 Z" fill="${C.hair}"/><path d="M-80,60 C-86,160 -90,230 -96,286 M80,60 C86,160 90,230 96,286" stroke="${C.hairL}" stroke-width="5" fill="none" opacity=".7"/>`;
  if (C.hairStyle === 'curlyPonytail') { let g = ''; const pts = [[40, -118], [78, -126], [108, -106], [122, -72], [128, -36], [120, 0], [132, 34], [118, 66]]; pts.forEach(([x, y], i) => g += `<circle cx="${x}" cy="${y}" r="${34 - i}" fill="${i % 2 ? C.hairL : C.hair}"/>`); return g + `<circle cx="-70" cy="-60" r="40" fill="${C.hair}"/><circle cx="70" cy="-60" r="40" fill="${C.hair}"/>`; }
  if (C.hairStyle === 'bun') return `<circle cx="0" cy="-128" r="40" fill="${C.hair}"/><path d="M-26,-140 C-10,-156 10,-156 26,-140" stroke="${C.hairL}" stroke-width="5" fill="none"/><path d="M-90,-30 C-100,-100 100,-100 90,-30 C92,0 88,30 80,40 L-80,40 C-88,30 -92,0 -90,-30 Z" fill="${C.hair}"/>`;
  if (C.hairStyle === 'bobWavy') return `<path d="M-98,-40 C-112,-150 112,-150 98,-40 C104,20 112,80 116,120 C100,140 80,132 66,120 L-66,120 C-80,132 -100,140 -116,120 C-112,80 -104,20 -98,-40 Z" fill="${C.hair}"/><path d="M-104,60 C-110,90 -108,112 -100,126 M104,60 C110,90 108,112 100,126" stroke="${C.hairL}" stroke-width="5" fill="none" opacity=".7"/>`;
  return '';
}
function hairOver(C) { // mechones largos que caen por delante de los hombros
  if (C.hairStyle !== 'longStraight') return '';
  const strand = (k) => `<path d="M${k * 78},-30 C${k * 104},40 ${k * 118},120 ${k * 112},200 C${k * 108},236 ${k * 100},262 ${k * 92},284 C${k * 80},272 ${k * 70},250 ${k * 64},214 C${k * 60},150 ${k * 70},80 ${k * 72},-10 Z" fill="${C.hair}"/><path d="M${k * 96},40 C${k * 104},110 ${k * 102},190 ${k * 94},260" stroke="${C.hairL}" stroke-width="4" fill="none" opacity=".8"/>`;
  return strand(-1) + strand(1);
}
function head(C, p) {
  const fx = (p.head.turn || 0) * 9; // giro sutil
  let g = '';
  // orejas
  g += `<g id="orejas"><ellipse cx="-80" cy="8" rx="15" ry="24" fill="${C.skinD}"/><ellipse cx="80" cy="8" rx="15" ry="24" fill="${C.skinD}"/>`;
  if (C.earrings) g += `<circle cx="-82" cy="32" r="6.5" fill="${C.earrings}" stroke="#8F6812" stroke-width="1.5"/><circle cx="82" cy="32" r="6.5" fill="${C.earrings}" stroke="#8F6812" stroke-width="1.5"/>`;
  g += `</g>`;
  // cara (óvalo suave)
  const jaw = C.name === 'Alberto' ? 84 : 76;
  g += `<path id="cara" d="M0,-102 C52,-102 82,-62 82,-6 C82,46 ${jaw * .7},86 0,104 C${-jaw * .7},86 -82,46 -82,-6 C-82,-62 -52,-102 0,-102 Z" fill="${C.skin}" ${st(C.skinD, 2.2)}/>`;
  g += `<path d="M-58,-60 C-30,-84 30,-84 58,-60" stroke="${C.skinL}" stroke-width="16" fill="none" opacity=".45" stroke-linecap="round"/>`;
  if (C.stubble) g += `<path d="M-74,28 C-62,80 -24,100 0,102 C24,100 62,80 74,28 C50,64 -50,64 -74,28 Z" fill="${C.hair}" opacity=".22"/>`;
  if (C.freckles) g += [-46, -36, -54, 46, 36, 54].map((x, i) => `<circle cx="${x + fx}" cy="${22 + (i % 3) * 6}" r="2.2" fill="${C.skinD}" opacity=".7"/>`).join('');
  // mejillas
  g += `<ellipse cx="${-48 + fx}" cy="30" rx="18" ry="10" fill="${C.blush}" opacity=".28"/><ellipse cx="${48 + fx}" cy="30" rx="18" ry="10" fill="${C.blush}" opacity=".28"/>`;
  g += eyes(C, p, fx) + brows(C, p, fx);
  // nariz
  g += `<path id="nariz" d="M${2 + fx},2 C${6 + fx},18 ${10 + fx},30 ${2 + fx},36 C${-2 + fx},38 ${-8 + fx},36 ${-10 + fx},33" fill="none" ${st(C.skinD, 3.2)}/>`;
  if (C.mustache) g += `<path id="bigote" d="M${-34 + fx},52 C${-24 + fx},38 ${-6 + fx},40 ${fx},46 C${6 + fx},40 ${24 + fx},38 ${34 + fx},52 C${22 + fx},52 ${10 + fx},50 ${fx},54 C${-10 + fx},50 ${-22 + fx},52 ${-34 + fx},52 Z" fill="${C.hair}"/>`;
  if (C.mole) g += `<circle id="lunar" cx="${fx + 24}" cy="50" r="2.4" fill="#3A2016"/>`; // lunar sobre el labio, a su izquierda
  g += mouth(C, p, fx, C.mustache ? 66 : 60);
  if (C.glasses) g += glasses(C, fx);
  return g;
}
function eyes(C, p, fx) {
  const e = p.eyes; const mode = e.mode || 'open'; const bl = e.blink || 0; const [lx, ly] = e.look || [0, 0];
  const big = C.name === 'Carolina' ? 1.08 : C.name === 'Alberto' ? .9 : 1;
  let g = '<g id="ojos">';
  [-34, 34].forEach((ex, i) => {
    const cx = ex + fx, cy = -14;
    const open = mode === 'closed' ? 0 : mode === 'half' ? .55 : (1 - bl);
    g += `<g id="ojo${i ? 'L' : 'R'}" transform="translate(${cx},${cy})">`;
    if (mode === 'happy') { g += `<path d="M-15,4 Q0,-12 15,4" fill="none" ${st(C.brow, 5)}/>`; }
    else if (open < .1) { g += `<path d="M-16,0 Q0,10 16,0" fill="none" ${st(C.brow, 4.5)}/>${C.lashes ? `<path d="M${i ? 15 : -15},0 l${i ? 6 : -6},-4" ${st(C.brow, 3)}/>` : ''}`; }
    else {
      const w = 17 * big * (mode === 'wide' ? 1.08 : 1), h = 12.5 * big * open * (mode === 'wide' ? 1.35 : 1);
      g += `<g transform="scale(1,${P(Math.max(open, .05))})"><path d="M${-w},0 C${-w * .5},${-h * 1.6 / open} ${w * .5},${-h * 1.6 / open} ${w},0 C${w * .5},${h * 1.2 / open} ${-w * .5},${h * 1.2 / open} ${-w},0 Z" fill="#FFFFFF"/></g>`;
      g += `<clipPath id="ec${i}${C.name}"><path d="M${-w},0 C${-w * .5},${-h * 1.6} ${w * .5},${-h * 1.6} ${w},0 C${w * .5},${h * 1.2} ${-w * .5},${h * 1.2} ${-w},0 Z"/></clipPath>`;
      g += `<g clip-path="url(#ec${i}${C.name})"><circle cx="${lx * 6}" cy="${ly * 4 + 1}" r="${10 * big}" fill="${C.eyes}"/><circle cx="${lx * 6}" cy="${ly * 4 + 1}" r="${5 * big}" fill="#120A06"/><circle cx="${lx * 6 + 3.5}" cy="${ly * 4 - 3}" r="${3.2 * big}" fill="#FFFFFF"/></g>`;
      g += `<path d="M${-w - 1},1 C${-w * .5},${-h * 1.65} ${w * .5},${-h * 1.65} ${w + 1},1" fill="none" ${st(C.brow, C.lashes ? 4.2 : 3)}/>`;
      if (C.lashes) g += `<path d="M${i ? w : -w},0 l${i ? 7 : -7},-6" ${st(C.brow, 3.2)}/>`;
    }
    g += '</g>';
  });
  return g + '</g>';
}
function brows(C, p, fx) {
  const m = p.brows || 'neutral'; const th = C.name === 'Alberto' ? 8 : 5.5;
  const cfg = { neutral: [0, 0, 0], up: [-10, -10, 0], worried: [-4, -14, 8], focused: [4, 6, -4], sad: [-2, -10, 6], angry: [4, 10, -6], surprised: [-14, -14, 0] }[m] || [0, 0, 0];
  let g = '<g id="cejas">';
  [-1, 1].forEach(s => {
    const outerY = -42 + cfg[0], innerY = -42 + cfg[1] * .6 + (m === 'angry' ? 8 : 0) - (m === 'worried' || m === 'sad' ? 6 : 0);
    g += `<path id="ceja${s < 0 ? 'R' : 'L'}" d="M${s * 14 + fx},${P(innerY)} Q${s * 34 + fx},${P(-50 + cfg[0] - (cfg[2] || 0) * .4)} ${s * 54 + fx},${P(outerY + 4)}" fill="none" ${st(C.brow, th)}/>`;
  });
  return g + '</g>';
}
function mouth(C, p, fx, y) {
  if (p.mouth && typeof p.mouth === 'object') { // boca continua para hablar: o = apertura 0..1, w = ancho 0..1, c = comisuras (−1 triste … 1 sonrisa)
    const { o = 0, w: ww = .5, c = 0 } = p.mouth, w = 15 + 10 * ww - 3 * o, h = 27 * o, cy = -c * 3.4, lp = C.lip, thick = 4.4 - 1.2 * Math.min(1, o * 3);
    const top = `M${P(-w)},${P(cy)} C${P(-w * .55)},${P(-1.5 - 2.4 * o - cy * .4)} ${P(-w * .2)},${P(-2.6 * o - .5)} 0,${P(.6 - 1.2 * o)} C${P(w * .2)},${P(-2.6 * o - .5)} ${P(w * .55)},${P(-1.5 - 2.4 * o - cy * .4)} ${P(w)},${P(cy)}`;
    let q = '';
    if (o < .05) q = `<path d="M${P(-w)},${P(cy + 3)} Q0,${P(6 + c * 5)} ${P(w)},${P(cy + 3)}" fill="none" stroke="${lp}" stroke-width="4.6" stroke-linecap="round"/>`;
    else {
      const b = P(4 + h), th = Math.min(7.5, 1.5 + h * .34), tw = w * .8;
      q = `<path d="${top} C${P(w * .72)},${b} ${P(w * .34)},${P(+b + 2)} 0,${P(+b + 2)} C${P(-w * .34)},${P(+b + 2)} ${P(-w * .72)},${b} ${P(-w)},${P(cy)} Z" fill="#4A1A1E"/>`;
      q += `<path d="M${P(-tw)},${P(cy * .6)} C${P(-tw * .5)},${P(-1 - 2 * o)} ${P(tw * .5)},${P(-1 - 2 * o)} ${P(tw)},${P(cy * .6)} C${P(tw * .8)},${P(th)} ${P(-tw * .8)},${P(th)} ${P(-tw)},${P(cy * .6)} Z" fill="#FFFFFF"/>`;
      if (h > 9) q += `<ellipse cx="0" cy="${P(+b - h * .1)}" rx="${P(w * .42)}" ry="${P(h * .2)}" fill="#D0606A"/>`;
      q += `<path d="${top} C${P(w * .72)},${b} ${P(w * .34)},${P(+b + 2)} 0,${P(+b + 2)} C${P(-w * .34)},${P(+b + 2)} ${P(-w * .72)},${b} ${P(-w)},${P(cy)} Z" fill="none" stroke="${lp}" stroke-width="${P(thick)}" stroke-linejoin="round"/>`;
    }
    return `<g id="boca" transform="translate(${fx},${y})">${q}</g>`;
  }
  const m = (p.mouth === 'smile' && C.smileDefault) ? C.smileDefault : (p.mouth || 'smile'); const lip = C.lip, dk = '#4A1A1E';
  let d = '';
  const open = (w, h, teeth = true) => `<path d="M${-w},0 C${-w * .5},${-h * .15} ${w * .5},${-h * .15} ${w},0 C${w * .6},${h} ${-w * .6},${h} ${-w},0 Z" fill="${dk}" ${st(lip, 3)}/>${teeth ? `<clipPath id="mc${C.name}"><path d="M${-w},0 C${-w * .5},${-h * .15} ${w * .5},${-h * .15} ${w},0 C${w * .6},${h} ${-w * .6},${h} ${-w},0 Z"/></clipPath><g clip-path="url(#mc${C.name})"><rect x="${-w}" y="-4" width="${2 * w}" height="${Math.min(10, h * .4)}" fill="#FFFFFF"/><ellipse cx="0" cy="${h * .85}" rx="${w * .5}" ry="${h * .35}" fill="#D9636B"/></g>` : ''}`;
  switch (m) {
    case 'grin': d = open(30, 24); break;
    case 'smileTeeth': d = `<path d="M-32,-2 C-16,4 16,4 32,-2 C26,22 12,30 0,30 C-12,30 -26,22 -32,-2 Z" fill="#FFFFFF" ${st(lip, 3.4)}/><path d="M-26,8 C-10,12 10,12 26,8" stroke="#E3D9D6" stroke-width="2" fill="none"/><path d="M-36,-4 C-34,-2 -33,0 -32,-2 M36,-4 C34,-2 33,0 32,-2" ${st(lip, 3)}/>`; break;
    case 'talkA': d = open(20, 26); break;
    case 'talkE': d = open(24, 12); break;
    case 'talkO': d = `<ellipse cx="0" cy="8" rx="12" ry="15" fill="${dk}" ${st(lip, 3)}/>`; break;
    case 'talkM': case 'closed': d = `<path d="M-18,4 Q0,10 18,4" fill="none" ${st(lip, 5)}/>`; break;
    case 'surprised': d = `<ellipse cx="0" cy="10" rx="13" ry="18" fill="${dk}" ${st(lip, 3)}/>`; break;
    case 'worried': d = `<path d="M-18,10 Q-8,2 0,6 Q8,2 18,10" fill="none" ${st(lip, 4.5)}/>`; break;
    case 'flat': d = `<path d="M-16,6 L16,6" fill="none" ${st(lip, 4.5)}/>`; break;
    case 'smirk': d = `<path d="M-16,8 Q4,12 20,0" fill="none" ${st(lip, 4.5)}/>`; break;
    default: d = `<path d="M-26,0 C-14,16 14,16 26,0 C14,6 -14,6 -26,0 Z" fill="#FFFFFF" ${st(lip, 3.6)}/><path d="M-26,0 C-14,22 14,22 26,0" fill="none" ${st(lip, 3.6)}/>`;
  }
  return `<g id="boca" transform="translate(${fx},${y})">${d}</g>`;
}
function glasses(C, fx) {
  const g = C.glasses; const gw = g.big ? 68 : 58, gh = g.big ? 56 : 46; const lens = (x) => `<rect x="${x - gw / 2}" y="${g.big ? -44 : -38}" width="${gw}" height="${gh}" rx="20" fill="rgba(220,235,255,.14)" stroke="${g.frame}" stroke-width="3.2"/><path d="M${x - 26},-30 Q${x},-41 ${x + 26},-30" stroke="${g.edge}" stroke-width="2.4" fill="none"/>`;
  return `<g id="gafas">${lens(-34 + fx)}${lens(34 + fx)}<path d="M${-5 + fx},-18 Q${fx},-24 ${5 + fx},-18" stroke="${g.gold}" stroke-width="3" fill="none"/><path d="M${-63 + fx},-24 L-80,-18 M${63 + fx},-24 L80,-18" stroke="${g.gold}" stroke-width="3.2"/><circle cx="${-62 + fx}" cy="-24" r="2.6" fill="${g.gold}"/><circle cx="${62 + fx}" cy="-24" r="2.6" fill="${g.gold}"/><path d="M${-48 + fx},-28 L${-40 + fx},-32" stroke="#FFFFFF" stroke-width="2.4" opacity=".8"/><path d="M${20 + fx},-28 L${28 + fx},-32" stroke="#FFFFFF" stroke-width="2.4" opacity=".8"/></g>`;
}
function hairFront(C, p) {
  if (C.hairStyle === 'longStraight') // raya lateral, mechones enmarcando el rostro
    return `<path d="M-30,-104 C-80,-104 -98,-60 -96,-8 C-94,40 -92,60 -100,120 C-88,80 -78,30 -76,-10 C-74,-50 -56,-78 -24,-86 C10,-94 54,-80 76,-40 C82,-20 86,20 86,70 C96,30 98,-20 96,-50 C90,-96 50,-112 -30,-104 Z" fill="${C.hair}"/><path d="M-24,-86 C10,-92 50,-78 74,-44" stroke="${C.hairL}" stroke-width="5" fill="none" opacity=".8"/><path d="M-40,-100 C-60,-90 -76,-60 -80,-20" stroke="${C.hairL}" stroke-width="4" fill="none" opacity=".6"/>`;
  if (C.hairStyle === 'shortReceding')
    return `<path d="M-86,-2 C-94,-72 -60,-114 0,-114 C60,-114 94,-72 86,-2 C82,-30 76,-46 66,-58 C52,-62 42,-66 32,-78 C14,-84 -14,-84 -32,-78 C-42,-66 -52,-62 -66,-58 C-76,-46 -82,-30 -86,-2 Z" fill="${C.hair}"/><path d="M-86,-2 C-84,-26 -80,-40 -72,-52 M86,-2 C84,-26 80,-40 72,-52" stroke="${C.hairL}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-30,-100 C-10,-106 14,-106 34,-100" stroke="#4A3B33" stroke-width="5" fill="none"/>`;
  if (C.hairStyle === 'bun')
    return `<path d="M-88,-10 C-96,-80 -56,-114 0,-114 C56,-114 96,-80 88,-10 C80,-50 60,-80 30,-88 C6,-92 -24,-90 -48,-80 C-70,-66 -82,-44 -88,-10 Z" fill="${C.hair}"/><path d="M-40,-96 C-10,-104 30,-100 58,-84" stroke="${C.hairL}" stroke-width="5" fill="none" opacity=".9"/><path d="M-6,-112 C-2,-98 2,-92 8,-88" stroke="${C.hairL}" stroke-width="3" fill="none" opacity=".7"/>`;
  if (C.hairStyle === 'shortCrop')
    return `<path d="M-88,-14 C-96,-84 -56,-120 0,-120 C56,-120 96,-84 88,-14 C84,-40 78,-58 66,-70 C44,-80 20,-84 0,-84 C-20,-84 -44,-80 -66,-70 C-78,-58 -84,-40 -88,-14 Z" fill="${C.hair}"/><path d="M-60,-98 C-30,-110 30,-110 60,-98" stroke="${C.hairL}" stroke-width="4" fill="none" opacity=".8"/>`;
  if (C.hairStyle === 'bobWavy')
    return `<path d="M-20,-108 C-74,-104 -100,-62 -98,-6 C-96,30 -100,60 -108,96 C-90,70 -82,30 -80,-6 C-78,-50 -58,-80 -20,-90 C14,-96 56,-82 78,-44 C86,-20 88,20 90,60 C100,24 100,-24 96,-52 C88,-96 40,-112 -20,-108 Z" fill="${C.hair}"/><path d="M-20,-90 C14,-96 52,-82 76,-48" stroke="${C.hairL}" stroke-width="5" fill="none" opacity=".8"/>`;
  if (C.hairStyle === 'shortReceding') return '';
  // rizos con banda
  let g = ''; const R = [[-70, -70], [-54, -94], [-28, -108], [0, -112], [28, -108], [54, -94], [70, -70], [-80, -40], [80, -40]];
  R.forEach(([x, y], i) => g += `<circle cx="${x}" cy="${y}" r="${24 - (i > 6 ? 6 : 0)}" fill="${i % 2 ? C.hairL : C.hair}"/>`);
  return g + `<path d="M-72,-62 C-40,-96 40,-96 72,-62" stroke="${C.band}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M-88,-20 C-96,10 -90,40 -84,60 M88,-20 C96,10 90,40 84,60" stroke="${C.hair}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
}

function hat(C) {
  if (C.hat !== 'vueltiao') return '';
  // sombrero vueltiao: ala ancha y copa con franjas negras
  const stripes = [-1, 1].map((k) => `<path d="M${k * 64},-96 C${k * 62},-130 ${k * 54},-150 ${k * 40},-160" stroke="#1A1A1A" stroke-width="5" fill="none"/>`).join('');
  return `<g id="sombrero"><ellipse cx="0" cy="-92" rx="150" ry="30" fill="#F3EBD6" stroke="#C8B98F" stroke-width="3"/><path d="M-136,-90 C-90,-80 90,-80 136,-90" stroke="#1A1A1A" stroke-width="6" fill="none"/><path d="M-116,-98 C-80,-90 80,-90 116,-98" stroke="#1A1A1A" stroke-width="3" fill="none" opacity=".7"/><path d="M-72,-94 C-78,-140 -52,-170 0,-172 C52,-170 78,-140 72,-94 C40,-86 -40,-86 -72,-94 Z" fill="#F3EBD6" stroke="#C8B98F" stroke-width="3"/>${stripes}<path d="M-70,-112 C-30,-104 30,-104 70,-112" stroke="#1A1A1A" stroke-width="9" fill="none"/><path d="M-68,-124 C-30,-118 30,-118 68,-124" stroke="#1A1A1A" stroke-width="3" fill="none" opacity=".8"/></g>`;
}

// ---------------- ENSAMBLE ----------------
function characterSVG(name, pose = {}, opts = {}) {
  const C = CHARS[name]; const p = merge(DEFAULT_POSE, pose);
  const br = p.breathe || 0; // -1..1
  const hipY = 815, shY = 515, HS = 1.42; // proporciones motion graphics (~4 cabezas)
  const legsG = `<g id="piernas"><g transform="translate(${300 - 46},${hipY + 30})">${leg(C, p.legR, 'R')}</g><g transform="translate(${300 + 46},${hipY + 30}) scale(-1,1)">${leg(C, p.legL, 'L')}</g></g>`;
  const headG = `<g id="cabeza" class="part head" transform="translate(300,${P(shY - 46 - br * 1.5)}) rotate(${P(p.head.tilt)}) translate(0,${P(-142 + (p.head.nod || 0))}) scale(${HS})">${head(C, p)}${hairFront(C, p)}${hat(C)}</g>`;
  const hairO = `<g id="peloDelante" transform="translate(300,${P(shY - 46 - br * 1.5)}) rotate(${P(p.head.tilt)}) translate(0,${P(-142 + (p.head.nod || 0))}) scale(${HS})">${hairOver(C)}</g>`;
  const hairB = `<g id="peloAtras" transform="translate(300,${P(shY - 46 - br * 1.5)}) rotate(${P(p.head.tilt)}) translate(0,${P(-142 + (p.head.nod || 0))}) scale(${HS})">${hairBack(C)}</g>`;
  const neck = `<path id="cuello" d="M-${C.body.neck},-70 L${C.body.neck},-70 L${C.body.neck + 4},12 L-${C.body.neck + 4},12 Z" fill="${C.skinD}" transform="translate(300,${shY})"/>`;
  const armR = `<g transform="translate(${300 - C.body.sh + 6},${shY + 18 - br * 2})">${arm(C, p.armR, 'R', false)}</g>`;
  const armL = `<g transform="translate(${300 + C.body.sh - 6},${shY + 18 - br * 2}) scale(-1,1)">${arm(C, p.armL, 'L', true)}</g>`;
  const torsoG = `<g id="torso" class="part torso" transform="translate(300,${shY}) scale(1,${P((300 / 342) * (1 + br * .012))})">${torso(C)}</g>`;
  const body = `<g id="cuerpo" transform="rotate(${P(p.lean)} 300 ${hipY})">${hairB}${neck}${torsoG}${hairO}${headG}${armR}${armL}</g>`;
  const hipsG = `<g id="cadera" transform="translate(300,${hipY - 8})">${hips(C)}</g>`;
  const shadow = opts.shadow === false ? '' : `<ellipse cx="300" cy="1392" rx="150" ry="16" fill="#0A1240" opacity=".16"/>`;
  const h = C.height; let inner = `${shadow}<g id="${name}" transform="translate(300,1392) scale(${h}) translate(-300,-1392) translate(0,${P(p.bob || 0)})">${legsG}${hipsG}${body}</g>`;
  // ids únicos por instancia (varios personajes en el mismo SVG)
  const uid = 'u' + (++UID);
  inner = inner.replace(/<clipPath id="([^"]+)"/g, `<clipPath id="$1_${uid}"`).replace(/url\(#([^)]+)\)/g, `url(#$1_${uid})`);
  if (opts.inner) return inner;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 100 600 1320" width="${opts.w || 600}" height="${opts.h || 1320}">${inner}</svg>`;
}

// ---------------- Biblioteca de poses / expresiones ----------------
const EXPRESIONES = {
  neutral: { brows: 'neutral', mouth: 'closed' },
  sonrisa: { brows: 'up', mouth: 'smile' },
  alegria: { brows: 'up', mouth: 'grin', eyes: { mode: 'happy' } },
  preocupacion: { brows: 'worried', mouth: 'worried' },
  concentracion: { brows: 'focused', mouth: 'flat', eyes: { mode: 'half', look: [0, .8] } },
  sorpresa: { brows: 'surprised', mouth: 'surprised', eyes: { mode: 'wide' } },
  satisfaccion: { brows: 'up', mouth: 'smirk', eyes: { mode: 'happy' } },
};
const POSES = {
  reposo: {},
  explicar: { armR: { sh: 10, el: -70, wr: 15, hand: 'open' }, armL: { sh: 10, el: 12, hand: 'relax' }, mouth: 'talkA', brows: 'up' },
  explicarDos: { armR: { sh: 12, el: -68, wr: 15, hand: 'open' }, armL: { sh: 12, el: -68, wr: 15, hand: 'open' }, mouth: 'talkE', brows: 'up' },
  senalar: { armL: { sh: 95, el: -5, wr: 0, hand: 'point' }, head: { tilt: 4, turn: .6 }, eyes: { look: [1, -.2] }, mouth: 'talkE', brows: 'up' },
  senalarArriba: { armL: { sh: 40, el: -110, wr: 0, hand: 'point' }, eyes: { look: [.8, -.8] }, head: { tilt: 5 }, mouth: 'smile', brows: 'up' },
  saludar: { armR: { sh: 150, el: -20, wr: 10, hand: 'wave' }, mouth: 'grin', brows: 'up' },
  pensar: { armR: { sh: 12, el: 160, wr: -10, hand: 'point' }, armL: { sh: 8, el: 100, hand: 'relax' }, brows: 'focused', mouth: 'flat', eyes: { look: [.6, -.8] }, head: { tilt: -6 } },
  frente: { armR: { sh: 34, el: 160, wr: 0, hand: 'open' }, brows: 'worried', mouth: 'worried', head: { tilt: -4 } },
  celular: { armL: { sh: 12, el: 165, wr: 0, hand: 'hold', prop: 'celular' }, head: { tilt: 6 }, eyes: { look: [.5, .9] }, brows: 'focused', mouth: 'closed' },
  mostrarCelular: { armR: { sh: 40, el: -95, wr: 0, hand: 'hold', prop: 'celular' }, mouth: 'talkA', brows: 'up', eyes: { look: [-.6, 0] } },
  mostrarUSB: { armR: { sh: 18, el: -125, wr: 0, hand: 'hold', prop: 'usb', propFront: true }, mouth: 'smile', brows: 'up' },
  tinto: { armL: { sh: 12, el: 165, wr: 0, hand: 'hold', prop: 'tinto' }, armR: { sh: 8, el: 10, hand: 'relax' } },
  carpeta: { armR: { sh: 8, el: 150, wr: 0, hand: 'hold', prop: 'carpeta' } },
  cuaderno: { armR: { sh: 14, el: 160, wr: 0, hand: 'hold', prop: 'cuaderno' }, armL: { sh: 12, el: 150, hand: 'hold', prop: 'lapiz', propFront: true }, head: { tilt: 5 }, eyes: { look: [0, .9] }, brows: 'focused', mouth: 'closed' },
  tableta: { armR: { sh: 12, el: 160, hand: 'hold', prop: 'tableta' }, armL: { sh: 22, el: 118, wr: -10, hand: 'point' }, eyes: { look: [-.3, .6] }, mouth: 'talkE', brows: 'up' },
  caminar: (ph) => ({ legR: { hip: Math.sin(ph) * 16, knee: Math.max(0, Math.sin(ph + 1.6)) * 22 }, legL: { hip: -Math.sin(ph) * 16, knee: Math.max(0, Math.sin(ph - 1.5)) * 22 }, armR: { sh: 8 - Math.sin(ph) * 14, el: 14 }, armL: { sh: 8 + Math.sin(ph) * 14, el: 14 }, bob: -Math.abs(Math.cos(ph)) * 10 }),
};
// Lipsync simple a partir de la envolvente de la voz (0..1)
function visema(v, t) { if (v < .08) return 'closed'; if (v < .25) return 'talkM'; const k = Math.floor(t * 12) % 3; return v > .6 ? ['talkA', 'talkO', 'talkA'][k] : ['talkE', 'talkA', 'talkO'][k]; }
function parpadeo(t, seed = 0) { const per = 3.2 + (seed % 3) * .8, ph = (t + seed * 1.37) % per; return ph < .15 ? Math.sin(ph / .15 * Math.PI) : 0; }

module.exports = { characterSVG, CHARS, POSES, EXPRESIONES, PROPS, visema, parpadeo, merge };
