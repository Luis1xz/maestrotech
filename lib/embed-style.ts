/**
 * Hoja de estilo única para el contenido interactivo que se abre dentro del aula: misma letra, colores,
 * botones y tarjetas de la plataforma, sin el encabezado propio de cada página.
 */
const COLORS = `
:root,:root[data-theme=light],:root[data-theme=dark]{color-scheme:light!important;--bg:#fff!important;--soft:#F6F8FC!important;--ink:#1E293B!important;--mut:#5B6880!important;--blue:#0038DF!important;--fill:#0038DF!important;--gold:#9C7316!important;--gold2:#C99E32!important;--line:#E2E8F0!important;--card:#fff!important;--key:#FFFBF0!important;--ok:#15803D!important;--no:#B42318!important;--g:#C99E32!important;--hero:#0038DF!important;--bad:#B42318!important;--navy:#002299!important;--serif:Inter,system-ui,sans-serif!important}
body{background:#fff}
h1,h2,h3,h4{letter-spacing:-.015em!important}
`

/** Los demás cursos (período de prueba, evaluación anual, ascenso, directivos e inglés): letra y colores de la plataforma. */
export const PACKAGE_STYLE_CSS = `${COLORS}
.btn.p{background:linear-gradient(90deg,#C99E32,#E6C565)!important;color:#1A1A1A!important}
p,li{text-align:left!important;hyphens:manual!important}
`

const TOKENS = `${COLORS}
body{font-size:16.5px!important;line-height:1.65!important;background:#fff!important}
p,li{text-align:left!important;hyphens:manual!important}
.strip,footer.band,header.site .logo{display:none!important}
h2{font-size:clamp(23px,3vw,31px)!important;line-height:1.2!important}
h3{font-size:19px!important;line-height:1.3!important}
.panel{border-radius:16px!important}
.course{font-style:normal!important;font-size:15px!important;font-weight:700!important;color:#E6C565!important}
.btn{border-radius:12px!important;font-size:15px!important}
.btn.p{background:linear-gradient(90deg,#C99E32,#E6C565)!important;color:#1A1A1A!important}
.myth{border-radius:16px!important}
:focus-visible{outline:3px solid #0038DF!important}
`

/** Vista integrada en el paso: la página crece con su contenido y no tiene barra propia. */
export const EMBED_FLOW_CSS = `${TOKENS}
:root{--hh:0px!important}
html,body{height:auto!important;min-height:0!important;overflow:hidden!important}
header.site,.hero.slim{display:none!important}
.unit>h2{color:#002299!important}
.band{padding:clamp(18px,3vw,34px) clamp(16px,3.4vw,38px)!important}
.wrap{max-width:1040px!important}
.toc{position:static!important;max-height:none!important}
.qtop{position:static!important}
[id^=lectura-]{scroll-margin-top:88px}
`

/** Vista completa (simulacros generales, práctica y ruta por área): conserva su menú interno. */
export const EMBED_FULL_CSS = `${TOKENS}
header.site .top{padding:8px 14px!important;justify-content:flex-start!important}
.hero h1{font-size:clamp(26px,3.6vw,40px)!important}
.band{padding:clamp(22px,3.6vw,44px) clamp(16px,3.4vw,38px)!important}
`
