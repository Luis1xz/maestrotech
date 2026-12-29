// Escenarios de la serie (1920×1080). Cada uno: { fondo(): SVG estático, vivo(t): SVG animado liviano detrás de los personajes, frente(): SVG delante }
const W = 1920, H = 1080;
const P = n => Math.round(n * 10) / 10;
const rnd = (s) => { let x = s; return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; };
const GOLD = '#C99E32', BLUE = '#0038DF', DEEP = '#002299';
const r = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const p = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const c = (x, y, q, f, o = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${o}/>`;
const e = (x, y, a, b, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
const lin = (id, a, b, v = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const BOOK = ['#0038DF', '#C99E32', '#1FA39A', '#B93A46', '#7C8DB5', '#E6C565', '#2B4C9A', '#6B8F5A', '#8A2F5B'];

function libros(x, y, w, alto, seed) { // hilera de libros apoyada en y
  const R = rnd(seed); let s = '', cx = x;
  while (cx < x + w - 14) { const bw = 13 + R() * 15, bh = alto * (.62 + R() * .36); if (cx + bw > x + w) break;
    s += r(P(cx), P(y - bh), P(bw), P(bh), BOOK[Math.floor(R() * BOOK.length)], 'rx="2"') + r(P(cx + 3), P(y - bh + 9), P(bw - 6), 4, '#fff', 'opacity=".45"'); cx += bw + 2; if (R() > .9) cx += 22; }
  return s;
}
const planta = (x, y, s = 1, pot = '#B5653A') => `<g transform="translate(${x},${y}) scale(${s})">` +
  p('M0,0 C-20,-90 -90,-130 -120,-110 C-80,-90 -40,-50 0,0 Z', '#3E9B5E') + p('M0,0 C10,-110 90,-150 124,-120 C80,-100 40,-60 0,0 Z', '#4FB070') + p('M0,0 C-50,-60 -60,-170 -20,-200 C-10,-140 10,-80 0,0 Z', '#58B97A') + p('M0,0 C30,-70 40,-170 20,-190 C0,-120 -10,-60 0,0 Z', '#3A8F56') +
  p('M-46,-6 L46,-6 L34,76 L-34,76 Z', pot) + r(-52, -14, 104, 20, pot, 'rx="5"') + r(-52, -14, 104, 6, '#fff', 'opacity=".18" rx="3"') + `</g>`;
const nube = (x, y, s, o = .9) => `<g transform="translate(${P(x)},${y}) scale(${s})" opacity="${o}">` + e(0, 0, 70, 30, '#fff') + e(-46, 8, 44, 22, '#fff') + e(50, 9, 50, 23, '#fff') + e(12, -20, 42, 28, '#fff') + `</g>`;
const bandera = (x, y, t) => { const k = Math.sin(t * 2.2) * 5, m = Math.cos(t * 2.2) * 5; const f = (y0, h, col) => p(`M0,${y0} C40,${P(y0 - k)} 80,${P(y0 + m)} 120,${y0} L120,${y0 + h} C80,${P(y0 + h + m)} 40,${P(y0 + h - k)} 0,${y0 + h} Z`, col); return `<g transform="translate(${x},${y})">${f(0, 38, '#FCD116')}${f(38, 19, '#003893')}${f(57, 19, '#CE1126')}</g>`; };
const piso = (y, base, junta, sombra) => { let s = r(0, y, W, H - y, base) + r(0, y, W, 9, sombra); for (let x = -900; x < W + 900; x += 210) s += `<path d="M${960 + (x - 960) * .62},${y + 9} L${960 + (x - 960) * 1.5},${H}" stroke="${junta}" stroke-width="3" opacity=".6"/>`; [.18, .45, .8].forEach(k => s += `<path d="M0,${P(y + 9 + (H - y) * k)} H${W}" stroke="${junta}" stroke-width="3" opacity=".5"/>`); return s; };
const ventana = (x, y, w, h, cielo = ['#BFE3FA', '#E8F6FF'], id = 'v') => `<defs>${lin(id, cielo[0], cielo[1])}<clipPath id="k${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/></clipPath></defs>` + r(x - 16, y - 16, w + 32, h + 32, '#fff', 'rx="12"') + `<g clip-path="url(#k${id})">` + r(x, y, w, h, `url(#${id})`) + nube(x + w * .3, y + h * .25, .7) + nube(x + w * .8, y + h * .4, .5) +
  p(`M${x},${y + h * .72} C${x + w * .25},${y + h * .52} ${x + w * .5},${y + h * .74} ${x + w},${y + h * .56} L${x + w},${y + h} L${x},${y + h} Z`, '#8FCB88') + p(`M${x},${y + h * .84} C${x + w * .3},${y + h * .7} ${x + w * .6},${y + h * .9} ${x + w},${y + h * .74} L${x + w},${y + h} L${x},${y + h} Z`, '#63AE66') + `</g>` +
  r(x + w / 2 - 5, y, 10, h, '#fff') + r(x, y + h / 2 - 5, w, 10, '#fff') + r(x - 26, y + h + 14, w + 52, 16, '#E4E9F2', 'rx="4"');
const marco = (x, y, w, h, dentro) => r(x, y, w, h, '#8F6812', 'rx="6"') + r(x + 10, y + 10, w - 20, h - 20, '#FFFDF6') + dentro;

// ---- Rectoría ----
const rectoria = {
  nombre: 'Rectoría',
  fondo() {
    let s = `<defs>${lin('pr', '#F3EFE6', '#E8E1D2')}</defs>` + r(0, 0, W, H, 'url(#pr)') + r(0, 640, W, 220, '#D8C9AE') + r(0, 634, W, 12, '#C2AE8A');
    for (let x = 40; x < W; x += 190) s += r(x, 668, 150, 170, 'none', 'stroke="#C2AE8A" stroke-width="4" rx="6"');
    s += ventana(90, 130, 380, 380);
    s += r(56, 96, 60, 520, '#C7D3EE') + r(444, 96, 60, 520, '#C7D3EE') + r(40, 84, 480, 18, '#9C7316', 'rx="9"') + [70, 90, 458, 478].map(x => `<path d="M${x},100 V612" stroke="#A9BADF" stroke-width="5"/>`).join('');
    s += marco(570, 150, 220, 160, r(604, 184, 152, 10, '#CBD5E1') + r(620, 206, 120, 8, '#E2E8F0') + r(620, 222, 120, 8, '#E2E8F0') + c(680, 262, 18, GOLD) + p('M672,276 l-6,22 14,-8 14,8 -6,-22 Z', GOLD));
    s += marco(570, 340, 220, 170, r(588, 358, 184, 134, '#CFE3F7') + p('M588,492 V440 l50,-34 46,30 40,-20 48,40 V492 Z', '#7DBF72'));
    // estantería
    s += r(860, 110, 420, 750, '#9A6B3F', 'rx="6"') + r(876, 126, 388, 718, '#7E5530'); [270, 420, 570, 720].forEach((y, i) => { s += libros(886, y, i % 2 ? 250 : 368, 118, 7 + i * 13); s += r(876, y, 388, 14, '#9A6B3F'); });
    s += planta(1206, 410, .55) + c(1200, 690, 26, '#4C86C6') + p('M1186,676 q16,-10 26,6 q-4,14 -18,12 Z', '#7DBF72') + r(1192, 714, 16, 8, GOLD) + p('M1160,560 h60 v-34 h-60 Z', '#E9C766') + r(1184, 500, 12, 28, GOLD);
    // pendón institucional
    s += r(1390, 90, 330, 14, '#8F6812', 'rx="7"') + p('M1405,104 H1705 V560 L1555,610 L1405,560 Z', DEEP) + p('M1405,104 H1705 V122 H1405 Z', GOLD) + `<g transform="translate(1555,300)">${c(0, 0, 92, '#fff')}${c(0, 0, 78, 'none', `stroke="${GOLD}" stroke-width="6"`)}${p('M-44,14 L0,-8 L44,14 V20 L0,42 L-44,20 Z', BLUE)}${p('M-26,-14 L0,-28 L26,-14 L0,0 Z', GOLD)}</g>` + r(1460, 440, 190, 14, '#fff', 'opacity=".85" rx="7"') + r(1490, 470, 130, 12, '#E6C565', 'rx="6"');
    s += piso(860, '#B98E5F', '#A0764A', '#8E6740');
    s += planta(1812, 880, 1.25, '#0038DF');
    return s;
  },
  vivo: () => '',
};
// ---- Sala de profesores ----
const profesores = {
  nombre: 'Sala de profesores',
  fondo() {
    let s = `<defs>${lin('pp', '#E9F1FB', '#DCE7F6')}</defs>` + r(0, 0, W, H, 'url(#pp)') + r(0, 846, W, 16, '#B7C6E0');
    s += ventana(1420, 130, 400, 330, ['#FCE3B4', '#FFF6E2'], 'vp');
    // corcho
    s += r(70, 130, 560, 350, '#A97D4D', 'rx="10"') + r(88, 148, 524, 314, '#D6AE79');
    [[120, 176, 120, 90, '#fff'], [262, 168, 96, 120, '#FFF1B8'], [382, 180, 130, 84, '#D9E6FF'], [534, 170, 60, 110, '#fff'], [120, 300, 90, 120, '#FAD4D8'], [236, 316, 150, 110, '#fff'], [410, 292, 100, 130, '#CDEDE7'], [528, 306, 70, 90, '#FFF1B8']].forEach(([x, y, w, h, f], i) => { s += `<g transform="rotate(${[-3, 2, -1, 3, 2, -2, 3, -3][i]} ${x + w / 2} ${y})">` + r(x, y, w, h, f, 'rx="3"') + r(x + 12, y + 22, w - 24, 6, '#94A3B8') + r(x + 12, y + 38, (w - 24) * .7, 6, '#CBD5E1') + r(x + 12, y + 54, (w - 24) * .85, 6, '#CBD5E1') + c(x + w / 2, y + 6, 7, i % 2 ? '#C51F30' : BLUE) + `</g>`; });
    // casilleros
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) s += r(720 + i * 78, 180 + j * 100, 72, 94, ['#5B7FC7', '#6B8ED2', '#4F72B8'][(i + j) % 3], 'rx="5"') + r(740 + i * 78, 200 + j * 100, 32, 5, '#fff', 'opacity=".6"') + r(740 + i * 78, 212 + j * 100, 32, 5, '#fff', 'opacity=".4"') + c(780 + i * 78, 236 + j * 100, 5, GOLD);
    // mesón con café
    s += r(700, 610, 680, 26, '#8A5B34', 'rx="6"') + r(716, 636, 648, 214, '#B57F4E'); for (let i = 0; i < 4; i++) s += r(728 + i * 160, 652, 148, 184, '#C48F5E', 'rx="6"') + c(860 + i * 160, 744, 6, GOLD);
    s += r(1120, 500, 110, 110, '#2B3242', 'rx="10"') + r(1138, 516, 74, 26, '#475569', 'rx="4"') + p('M1146,560 h58 l-6,46 h-46 Z', '#93C5FD', 'opacity=".7"') + p('M1150,582 h50 l-3,24 h-44 Z', '#5B3A22') + [1000, 1040, 1080].map((x, i) => r(x, 580, 28, 30, ['#fff', '#E6C565', '#fff'][i], 'rx="4"')).join('') + planta(800, 610, .5, '#1FA39A') + libros(860, 610, 110, 84, 91);
    s += c(1300, 90, 52, '#fff', 'stroke="#334155" stroke-width="8"') + `<path d="M1300,90 V56 M1300,90 L1324,102" stroke="#334155" stroke-width="6" stroke-linecap="round"/>`;
    s += piso(862, '#C9D3E2', '#AEBBD0', '#9FB0CC');
    // mesa a la derecha
    s += e(1610, 1010, 330, 24, '#0A1240', 'opacity=".12"') + r(1330, 800, 560, 28, '#9A6B3F', 'rx="8"') + r(1370, 828, 26, 170, '#7E5530') + r(1826, 828, 26, 170, '#7E5530') + r(1450, 770, 130, 30, '#fff', 'rx="3"') + r(1440, 778, 130, 24, '#F1F5F9', 'rx="3"') + r(1700, 724, 110, 76, '#334155', 'rx="6"') + r(1708, 732, 94, 60, '#93C5FD') + r(1680, 798, 150, 8, '#475569', 'rx="4"');
    return s;
  },
  vivo: () => '',
};
// ---- Aula ----
const aula = {
  nombre: 'Aula de clase',
  fondo() {
    let s = `<defs>${lin('pa', '#FFF7E6', '#FCEBCB')}</defs>` + r(0, 0, W, H, 'url(#pa)') + r(0, 610, W, 250, '#8FC1B5') + r(0, 602, W, 12, '#6FA598');
    s += ventana(60, 120, 300, 340, ['#BFE3FA', '#EAF7FF'], 'va');
    // tablero verde
    s += r(420, 110, 860, 440, '#9A6B3F', 'rx="10"') + r(438, 128, 824, 404, '#2F6B57') + r(438, 128, 824, 404, '#fff', 'opacity=".04"');
    s += `<g stroke="#E9F5EF" stroke-width="4" fill="none" opacity=".75" stroke-linecap="round"><path d="M480,190 h210 M480,220 h150"/><path d="M500,470 l60,-110 60,110 Z M700,300 c30,-40 80,-40 110,0 c30,40 80,40 110,0"/><circle cx="1130" cy="260" r="62"/><path d="M1068,260 h124 M1130,198 v124"/><path d="M960,440 h240 M990,440 v-44 M1040,440 v-80 M1090,440 v-58 M1140,440 v-100"/></g>` + r(420, 548, 860, 16, '#7E5530') + r(520, 540, 60, 10, '#fff') + r(600, 540, 40, 10, '#FCD34D') + r(1080, 534, 90, 16, '#334155', 'rx="4"');
    // abecedario
    'A B C D E F G H I'.split(' ').forEach((l, i) => s += r(446 + i * 92, 36, 74, 58, ['#0038DF', '#C99E32', '#1FA39A', '#B93A46'][i % 4], 'rx="8"') + `<text x="${483 + i * 92}" y="78" font-family="Inter" font-size="38" font-weight="800" fill="#fff" text-anchor="middle">${l}</text>`);
    // mapa
    s += r(1350, 120, 290, 390, '#8F6812', 'rx="6"') + r(1362, 132, 266, 366, '#CFE8F7') + p('M1440,170 C1490,150 1530,176 1546,214 C1590,236 1600,280 1576,316 C1590,370 1556,420 1520,450 C1490,470 1476,440 1470,410 C1430,400 1410,360 1424,320 C1400,280 1410,210 1440,170 Z', '#F2C879', 'stroke="#C99E32" stroke-width="4"') + p('M1470,410 C1500,380 1540,390 1560,370 M1424,320 C1470,310 1520,330 1576,316 M1546,214 C1510,240 1470,236 1430,250', 'none', 'stroke="#C99E32" stroke-width="3"') + c(1478, 226, 8, '#C51F30');
    s += r(1700, 250, 170, 610, '#C48F5E', 'rx="6"') + [390, 540, 690].map((y, i) => r(1712, y - 126, 146, 128, '#A97243') + libros(1718, y, 134, 100, 31 + i * 7)).join('') + r(1712, 706, 146, 142, '#A97243') + r(1722, 770, 60, 74, '#E6C565', 'rx="4"') + r(1790, 750, 58, 94, '#5B7FC7', 'rx="4"');
    s += piso(860, '#D9B98C', '#C3A070', '#B08D5C');
    return s;
  },
  vivo: () => '',
  frente: () => { // pupitres en primer plano, a la derecha
    const pup = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k})">` + e(0, 172, 130, 16, '#0A1240', 'opacity=".14"') + r(-110, 0, 220, 20, '#D9A05B', 'rx="6"') + r(-100, 20, 200, 34, '#B97F3F', 'rx="4"') + `<path d="M-90,54 L-104,170 M90,54 L104,170" stroke="#64748B" stroke-width="10" stroke-linecap="round"/>` + r(-60, -10, 70, 10, '#0038DF', 'rx="2"') + r(-54, -18, 62, 8, '#fff', 'rx="2"') + `</g>`;
    return pup(1290, 850, 1) + pup(1640, 850, 1);
  },
};
// ---- Biblioteca ----
const biblioteca = {
  nombre: 'Biblioteca escolar',
  fondo() {
    let s = `<defs>${lin('pb', '#F7EFE2', '#EBDCC4')}</defs>` + r(0, 0, W, H, 'url(#pb)');
    [[30, 520], [580, 460], [1070, 460]].forEach(([x, w], k) => { s += r(x, 90, w, 770, '#8A5B34', 'rx="8"') + r(x + 16, 106, w - 32, 740, '#6E4526'); [240, 390, 540, 690, 840].forEach((y, i) => { s += libros(x + 24, y, w - 48, 116, 101 + k * 17 + i * 5) + (i < 4 ? r(x + 16, y, w - 32, 14, '#8A5B34') : ''); }); });
    s += r(80, 40, 420, 44, DEEP, 'rx="22"') + `<text x="290" y="71" font-family="Inter" font-size="26" font-weight="800" fill="#fff" text-anchor="middle">Biblioteca escolar</text>`;
    s += ventana(1600, 130, 260, 420, ['#C6E6FB', '#F0FAFF'], 'vb');
    // rincón de lectura
    s += r(1580, 640, 310, 220, '#1FA39A', 'rx="26"') + r(1560, 720, 60, 150, '#178980', 'rx="22"') + r(1850, 720, 60, 150, '#178980', 'rx="22"') + r(1610, 660, 120, 90, '#E6C565', 'rx="16" transform="rotate(-8 1670 705)"');
    s += piso(860, '#A9784B', '#93663C', '#7C5530') + e(560, 980, 620, 74, '#8A2F5B', 'opacity=".55"') + e(560, 980, 560, 62, '#C99E32', 'opacity=".45"') + e(560, 980, 500, 52, '#8A2F5B', 'opacity=".55"');
    return s;
  },
  vivo(t) { let s = ''; for (let i = 0; i < 9; i++) { const y = 900 - ((t * 14 + i * 97) % 760), x = 1560 + ((i * 53) % 320) + Math.sin(t * .6 + i) * 14; s += c(P(x), P(y), 2.4, '#FFE9A8', 'opacity=".5"'); } return s; },
};
// ---- Patio ----
const arbol = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k})">` + p('M-34,0 C-22,-120 -40,-220 -20,-330 L30,-330 C30,-220 26,-110 46,0 Z', '#7B5233') + p('M0,-250 C-60,-290 -110,-300 -150,-340 L-134,-356 C-90,-326 -40,-316 4,-290 Z', '#7B5233') + e(-120, -420, 170, 130, '#3F9A58') + e(90, -440, 190, 140, '#4BAA66') + e(-10, -540, 190, 130, '#58B873') + e(-60, -400, 120, 80, '#4BAA66') + [[-160, -400], [-60, -470], [40, -400], [130, -470], [0, -560], [160, -400]].map(([a, b]) => e(a, b, 13, 17, '#F2A73B')).join('') + `</g>`;
const patio = {
  nombre: 'Patio del colegio',
  fondo() {
    let s = `<defs>${lin('cp', '#8FD0F7', '#E6F6FF')}</defs>` + r(0, 0, W, 760, 'url(#cp)') + c(1660, 130, 62, '#FFE08A') + c(1660, 130, 92, '#FFE08A', 'opacity=".3"');
    s += p('M0,560 C260,470 420,560 700,500 C980,440 1240,560 1500,490 C1700,440 1820,500 1920,480 V760 H0 Z', '#A6D79B') + p('M0,620 C300,560 600,640 900,590 C1200,540 1500,640 1920,580 V760 H0 Z', '#7FC27C');
    // edificio con corredor
    s += r(560, 330, 1220, 420, '#FFF6E4') + p('M520,340 L1820,340 L1760,250 L580,250 Z', '#B9553A') + [...Array(24)].map((_, i) => `<path d="M${580 + i * 51},252 L${524 + i * 56},338" stroke="#9C4530" stroke-width="3"/>`).join('') + r(560, 610, 1220, 140, '#0038DF', 'opacity=".85"') + r(560, 602, 1220, 10, GOLD);
    for (let i = 0; i < 5; i++) { const x = 610 + i * 236; s += i % 2 === 0 ? r(x, 430, 100, 320, '#8A5B34', 'rx="4"') + r(x + 12, 446, 76, 110, '#A97243') + c(x + 84, 600, 6, GOLD) : r(x, 440, 160, 120, '#CFE8F7', 'stroke="#fff" stroke-width="10"') + `<path d="M${x + 80},440 V560 M${x},500 H${x + 160}" stroke="#fff" stroke-width="6"/>`; }
    for (let i = 0; i < 7; i++) s += r(556 + i * 200, 340, 22, 414, '#fff') + r(550 + i * 200, 740, 34, 20, '#E2D3B6');
    s += r(900, 362, 520, 46, DEEP, 'rx="8"') + `<text x="1160" y="395" font-family="Inter" font-size="28" font-weight="800" fill="#fff" text-anchor="middle">INSTITUCIÓN EDUCATIVA</text>`;
    s += r(0, 750, W, 330, '#D9C7A3') + r(0, 750, W, 14, '#C4AF86') + p('M0,860 H1920 V872 H0 Z', '#CDB98F', 'opacity=".7"') + p('M200,1080 L700,764 H720 L260,1080 Z', '#fff', 'opacity=".5"') + p('M1500,1080 L1250,764 H1268 L1560,1080 Z', '#fff', 'opacity=".5"');
    s += e(150, 838, 260, 26, '#0A1240', 'opacity=".14"') + arbol(140, 838, 1.08) + r(20, 806, 260, 16, '#9A6B3F', 'rx="5"') + r(40, 822, 16, 46, '#7E5530') + r(244, 822, 16, 46, '#7E5530');
    s += r(1846, 180, 12, 600, '#CBD5E1') + c(1852, 176, 12, GOLD);
    return s;
  },
  vivo: (t) => nube((t * 7 + 300) % 2200 - 140, 150, 1, .92) + nube((t * 4.5 + 1200) % 2200 - 140, 90, .7, .8) + `<g transform="translate(3694,0) scale(-1,1)">${bandera(1716 + 120, 196, t)}</g>`,
};
// ---- Cancha / corredor verde ----
const cancha = {
  nombre: 'Cancha escolar',
  fondo() {
    let s = `<defs>${lin('cc', '#FFD9A0', '#FFF2DA')}</defs>` + r(0, 0, W, 760, 'url(#cc)') + c(330, 230, 80, '#FFB84D', 'opacity=".9"') + c(330, 230, 120, '#FFB84D', 'opacity=".25"');
    s += p('M0,560 C300,430 560,560 860,480 C1160,400 1460,540 1920,440 V760 H0 Z', '#8DBE85') + p('M0,640 C400,560 800,660 1200,600 C1500,560 1700,620 1920,590 V760 H0 Z', '#66A56A');
    s += [...Array(33)].map((_, i) => `<path d="M${i * 60},470 V730" stroke="#fff" stroke-width="5" opacity=".7"/>`).join('') + r(0, 470, W, 8, '#fff', 'opacity=".8"') + r(0, 600, W, 6, '#fff', 'opacity=".7"');
    // gradas
    [0, 1, 2].forEach(i => s += r(980 + i * 40, 700 - i * 56, 900 - i * 40, 58, ['#5B7FC7', '#6B8ED2', '#7C9DDB'][i], 'rx="4"') + r(980 + i * 40, 700 - i * 56, 900 - i * 40, 10, '#fff', 'opacity=".35"'));
    s += r(0, 730, W, 350, '#C9825B') + r(0, 730, W, 12, '#AE6A45') + `<g fill="none" stroke="#fff" stroke-width="8" opacity=".85"><path d="M-40,830 H1960"/><ellipse cx="960" cy="930" rx="260" ry="70"/><path d="M960,742 V1080"/></g>`;
    s += r(178, 330, 18, 440, '#64748B') + r(120, 270, 190, 130, '#fff', 'stroke="#C51F30" stroke-width="8" rx="4"') + r(180, 320, 70, 50, 'none', 'stroke="#C51F30" stroke-width="6"') + `<path d="M176,400 h78 l-10,54 h-58 Z M190,400 l8,54 M214,400 v54 M238,400 l-8,54 M182,426 h66" fill="none" stroke="#fff" stroke-width="4"/>` + e(215, 400, 42, 8, 'none', 'stroke="#F97316" stroke-width="7"');
    s += planta(1850, 760, .9);
    return s;
  },
  vivo: (t) => nube((t * 6 + 800) % 2200 - 140, 130, .9, .85) + `<g stroke="#5B4A36" stroke-width="4" fill="none" stroke-linecap="round">${[0, 1, 2].map(i => { const x = (t * 34 + i * 60) % 2300 - 200, y = 200 + i * 26 + Math.sin(t + i) * 10, a = Math.sin(t * 7 + i) * 7; return `<path d="M${P(x - 16)},${P(y - a)} Q${P(x - 7)},${P(y - 9)} ${P(x)},${P(y)} Q${P(x + 7)},${P(y - 9)} ${P(x + 16)},${P(y - a)}"/>`; }).join('')}</g>`,
};
// ---- Ciénaga ----
const agua = (t, y0, n, col) => { let s = ''; for (let i = 0; i < n; i++) { const x = (i * 331 + Math.sin(t * .5 + i) * 26) % 1980 - 30, y = y0 + (i * 47) % 190, w = 60 + (i * 29) % 90, o = .25 + .25 * Math.sin(t * 1.6 + i * 1.3); s += r(P(x), y, w, 5, col, `rx="2.5" opacity="${P(o * 10) / 10}"`); } return s; };
const garza = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k})">` + p('M0,0 C-30,-10 -40,-40 -10,-52 C20,-60 44,-34 30,-10 Z', '#fff') + `<path d="M-14,-50 C-34,-80 -6,-96 -20,-120" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M4,-4 V50 M16,-4 V50" stroke="#334155" stroke-width="4"/>` + c(-22, -124, 9, '#fff') + p('M-30,-126 l-28,6 28,4 Z', '#F2A73B') + c(-24, -126, 2, '#111') + `</g>`;
const mangle = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k})">` + `<path d="M0,0 C-10,-60 -4,-120 6,-170 M0,-50 C-40,-30 -60,0 -70,30 M2,-50 C40,-30 56,0 70,30 M-2,-70 C-20,-20 -24,10 -28,32 M4,-70 C20,-20 26,10 30,32" stroke="#6E4A30" stroke-width="13" fill="none" stroke-linecap="round"/>` + e(-50, -200, 100, 64, '#2F8A5B') + e(50, -210, 110, 70, '#3A9A68') + e(0, -260, 100, 64, '#46A876') + `</g>`;
const rio = {
  nombre: 'A la orilla de la ciénaga',
  fondo() {
    let s = `<defs>${lin('cr', '#F9C784', '#FFF0D6')}${lin('ar', '#5DB3C9', '#2E86A8')}</defs>` + r(0, 0, W, 520, 'url(#cr)') + c(1380, 300, 78, '#FFF3C4') + c(1380, 300, 118, '#FFF3C4', 'opacity=".35"');
    s += p('M0,470 C240,400 480,470 760,430 C1040,390 1300,460 1560,420 C1740,396 1840,430 1920,416 V540 H0 Z', '#7BAF8A') + p('M0,500 C300,460 700,510 1100,480 C1400,460 1700,500 1920,480 V540 H0 Z', '#4F9270');
    s += r(0, 520, W, 360, 'url(#ar)') + e(1380, 600, 200, 14, '#FFF3C4', 'opacity=".55"') + e(1380, 640, 140, 10, '#FFF3C4', 'opacity=".4"') + e(1380, 676, 90, 8, '#FFF3C4', 'opacity=".3"');
    s += mangle(80, 700, 1.25) + mangle(1840, 660, 1.1) + mangle(1700, 610, .7);
    s += [[620, 740], [700, 762], [980, 730], [1500, 770], [1580, 748]].map(([x, y], i) => e(x, y, 44, 12, i % 2 ? '#5FAE6A' : '#6DBB78') + (i % 2 ? c(x + 8, y - 12, 9, '#F5B6D0') : '')).join('');
    s += p('M0,830 C200,796 520,840 860,812 C1200,790 1560,836 1920,804 V1080 H0 Z', '#C9A878') + p('M0,860 C300,830 700,870 1100,846 C1400,830 1700,860 1920,842 V1080 H0 Z', '#DBBE8F') + [[60, 850], [430, 838], [1160, 826], [1500, 838], [1880, 830]].map(([x, y]) => `<path d="M${x},${y} q-14,-40 -26,-54 M${x},${y} q0,-50 4,-70 M${x},${y} q14,-38 30,-50" stroke="#4F9A5B" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('');
    return s;
  },
  vivo: (t) => { const b = Math.sin(t * 1.1) * 4, k = Math.sin(t * .9) * 1.4; return agua(t, 545, 22, '#fff') + `<g transform="translate(1180,${P(706 + b)}) rotate(${P(k)})">` + p('M-210,-20 C-150,30 150,30 220,-26 C150,-8 -140,-8 -210,-20 Z', '#8A5B34') + p('M-210,-20 C-140,-6 150,-6 220,-26 L206,-14 C140,4 -130,4 -196,-8 Z', '#B57F4E') + `<path d="M-60,-10 L-120,-150" stroke="#6E4526" stroke-width="8" stroke-linecap="round"/><path d="M40,-14 q34,-44 90,-40 q20,20 -6,42 Z" fill="#E8E2D0" stroke="#B9AE92" stroke-width="3"/><path d="M60,-30 l50,-8 M56,-20 l64,-10 M80,-46 l-10,34 M104,-52 l-8,42" stroke="#B9AE92" stroke-width="2"/></g>` + garza(1560, 712, .9) + `<g stroke="#8A6A45" stroke-width="4" fill="none" stroke-linecap="round">${[0, 1, 2].map(i => { const x = 2100 - (t * 30 + i * 70) % 2400, y = 170 + i * 22, a = Math.sin(t * 6 + i) * 7; return `<path d="M${P(x - 16)},${P(y - a)} Q${P(x - 7)},${P(y - 9)} ${P(x)},${y} Q${P(x + 7)},${P(y - 9)} ${P(x + 16)},${P(y - a)}"/>`; }).join('')}</g>`; },
};
// ---- Vereda (escuela rural) ----
const vereda = {
  nombre: 'La escuela de la vereda',
  fondo() {
    let s = `<defs>${lin('cv', '#9CD5F5', '#EAF8FF')}</defs>` + r(0, 0, W, 760, 'url(#cv)');
    s += p('M0,470 C200,330 380,300 560,420 C740,290 980,260 1200,410 C1420,300 1660,320 1920,440 V760 H0 Z', '#A9CFA3') + p('M0,560 C300,450 620,560 940,490 C1260,430 1600,560 1920,500 V760 H0 Z', '#7DBB79') + p('M0,640 C400,590 900,660 1300,610 C1600,580 1800,620 1920,610 V780 H0 Z', '#5DA362');
    // escuela
    s += r(1060, 430, 660, 290, '#FFF3DC') + p('M1010,440 L1770,440 L1690,330 L1090,330 Z', '#C9573C') + [...Array(12)].map((_, i) => `<path d="M${1096 + i * 54},332 L${1020 + i * 67},438" stroke="#A9452F" stroke-width="3"/>`).join('') + r(1060, 640, 660, 80, '#1FA39A') + r(1340, 520, 100, 200, '#8A5B34') + r(1130, 510, 150, 100, '#CFE8F7', 'stroke="#fff" stroke-width="10"') + r(1500, 510, 150, 100, '#CFE8F7', 'stroke="#fff" stroke-width="10"') + r(1210, 454, 360, 40, '#fff', 'rx="6"') + `<text x="1390" y="483" font-family="Inter" font-size="24" font-weight="800" fill="${DEEP}" text-anchor="middle">Sede rural El Playón</text>`;
    s += r(1822, 260, 10, 500, '#E2E8F0');
    // camino y prado
    s += r(0, 716, W, 364, '#8CC27F') + p('M1300,720 H1470 C1440,800 1200,860 700,1080 H200 C700,900 1200,800 1300,720 Z', '#E3C894') + p('M0,716 C500,700 1300,730 1920,712 V730 H0 Z', '#6FAE68');
    s += arbol(70, 800, .92) + [[520, 770], [600, 756], [1780, 800], [1690, 780]].map(([x, y]) => e(x, y, 70, 38, '#5DA362') + c(x - 20, y - 14, 6, '#F5B6D0') + c(x + 18, y - 8, 6, '#FFE08A')).join('');
    s += [...Array(7)].map((_, i) => r(430 + i * 84, 740, 12, 70, '#B57F4E')).join('') + r(420, 752, 540, 9, '#C48F5E') + r(420, 780, 540, 9, '#C48F5E');
    return s;
  },
  vivo: (t) => nube((t * 7 + 100) % 2200 - 140, 130, 1.1, .92) + nube((t * 5 + 1300) % 2200 - 140, 80, .75, .85) + `<g transform="translate(3654,72) scale(-1,1)">${bandera(1832, 196, t)}</g>`,
};
module.exports = { rectoria, profesores, aula, biblioteca, patio, cancha, rio, vereda };
if (require.main === module) {
  const { Resvg } = require('@resvg/resvg-js'), fs = require('fs'); let i = 0, g = '';
  for (const k in module.exports) { const E = module.exports[k]; g += `<svg x="${(i % 2) * 960}" y="${Math.floor(i / 2) * 540}" width="960" height="540" viewBox="0 0 1920 1080">${(E.fondo() + E.vivo(3) + (E.frente ? E.frente() : '')).replace(/id="(\w+)"/g, `id="$1_${i}"`).replace(/url\(#(\w+)\)/g, `url(#$1_${i})`)}</svg>`; i++; }
  fs.writeFileSync(process.argv[2], new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="2160">${g}</svg>`, { font: { loadSystemFonts: true } }).render().asPng());
}
