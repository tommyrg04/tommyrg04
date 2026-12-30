// Builds every profile panel as a self-contained SVG. No dependencies.
// GITHUB_TOKEN set: refreshes src/stats.json first. Otherwise uses the saved copy.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const LOGIN = 'tommyrg04';
const here = (p) => new URL(p, import.meta.url);
const b64 = (p) => readFileSync(here(p)).toString('base64');
const W = 840;
const C = { ink: '#06120f', panel: '#081a16', text: '#f3fbf6', soft: '#b4d6c9', mint: '#6ee7b7', line: '#24493f', cell: '#12302a' };
const LEVEL = { NONE: C.cell, FIRST_QUARTILE: '#1c6b52', SECOND_QUARTILE: '#279a73', THIRD_QUARTILE: '#45c795', FOURTH_QUARTILE: '#8ff5cb' };

async function loadStats() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return JSON.parse(readFileSync(here('stats.json')));
  const query = `{user(login:"${LOGIN}"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel weekday}}}}}}`;
  const res = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${token}` }, body: JSON.stringify({ query }) });
  const cal = (await res.json()).data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal) throw new Error(`GitHub did not return the calendar (${res.status})`);
  const stats = { total: cal.totalContributions, weeks: cal.weeks.slice(-26).map((w) => w.contributionDays.map((d) => [d.date, d.contributionCount, d.contributionLevel, d.weekday])) };
  writeFileSync(here('stats.json'), JSON.stringify(stats));
  return stats;
}

const T = {
  es: {
    role: 'Desarrollador full stack', role2: 'Estudiante de Ingeniería de Software', open: 'Abierto a ofertas de trabajo', contrib: 'contribuciones', year: 'en el último año',
    actTitle: 'Actividad en GitHub', actSub: (n) => `${n} contribuciones en el último año. Aquí, los últimos seis meses.`, less: 'Menos', more: 'Más', locale: 'es',
    info: [['Nombre', 'Tommisan Regalado'], ['Rol', 'Full stack'], ['Base', 'República Dominicana'], ['Estudios', 'Ing. de Software, UAPA'], ['Lenguajes', 'TypeScript, Python, C++'], ['Productos', 'QuoteMade, jevi, MadeKick'], ['Portafolio', 'tommisanregalado.com']],
    contribRow: 'Contribuciones',
    cards: { quotemade: ['QuoteMade', 'Cotizaciones, clientes y cobros en una app', 'En línea'], jevi: ['jevi', 'Webs, tiendas y sistemas para negocios', 'En línea'], madekick: ['MadeKick', 'Documentos profesionales con plantillas', 'En desarrollo'] },
    buttons: { contact: 'Escríbeme', portfolio: 'Portafolio', instagram: 'Instagram' },
  },
  en: {
    role: 'Full stack developer', role2: 'Software Engineering student', open: 'Open to job offers', contrib: 'contributions', year: 'in the last year',
    actTitle: 'GitHub activity', actSub: (n) => `${n} contributions in the last year. Shown here: the last six months.`, less: 'Less', more: 'More', locale: 'en',
    info: [['Name', 'Tommisan Regalado'], ['Role', 'Full stack'], ['Based in', 'Dominican Republic'], ['Studies', 'Software Eng., UAPA'], ['Languages', 'TypeScript, Python, C++'], ['Products', 'QuoteMade, jevi, MadeKick'], ['Portfolio', 'tommisanregalado.com']],
    contribRow: 'Contributions',
    cards: { quotemade: ['QuoteMade', 'Quotes, clients and payments in one app', 'Live'], jevi: ['jevi', 'Websites, shops and systems for businesses', 'Live'], madekick: ['MadeKick', 'Professional documents from templates', 'In development'] },
    buttons: { contact: 'Contact me', portfolio: 'Portfolio', instagram: 'Instagram' },
  },
};

const FONT = {
  g5: ['Grotesk', 500, 'fonts/space-grotesk-latin-500-normal.woff2'], g7: ['Grotesk', 700, 'fonts/space-grotesk-latin-700-normal.woff2'],
  m4: ['Mono', 400, 'fonts/space-mono-latin-400-normal.woff2'], m7: ['Mono', 700, 'fonts/space-mono-latin-700-normal.woff2'],
};
const face = (k) => `@font-face{font-family:${FONT[k][0]};font-weight:${FONT[k][1]};src:url(data:font/woff2;base64,${b64(FONT[k][2])}) format('woff2')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const svg = (w, h, title, fonts, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><style>${fonts.map(face).join('')}
text{font-family:Grotesk,system-ui,sans-serif;font-weight:500;fill:${C.text}}.b{font-weight:700}.m{font-family:Mono,ui-monospace,monospace;font-weight:400}.s{fill:${C.soft}}.k{fill:${C.mint}}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.cover,.shot{opacity:0!important}}</style>${body}</svg>`;

const AURORA = `<defs><linearGradient id="au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fae86"/><stop offset=".45" stop-color="#156350"/><stop offset="1" stop-color="#2d5f94"/></linearGradient><radialGradient id="lit" cx=".25" cy="0" r=".9"><stop offset="0" stop-color="#7df0c4" stop-opacity=".55"/><stop offset="1" stop-color="#7df0c4" stop-opacity="0"/></radialGradient></defs>`;
const frame = (h) => `${AURORA}<rect width="${W}" height="${h}" rx="28" fill="url(#au)"/><rect width="${W}" height="${h}" rx="28" fill="url(#lit)"/><rect x="14" y="14" width="${W - 28}" height="${h - 28}" rx="18" fill="${C.panel}"/>`;
const windowBar = (h, label) => `<rect x="1" y="1" width="${W - 2}" height="${h - 2}" rx="18" fill="${C.ink}" stroke="${C.line}" stroke-width="2"/><circle cx="28" cy="26" r="6" fill="#ff5f57"/><circle cx="48" cy="26" r="6" fill="#febc2e"/><circle cx="68" cy="26" r="6" fill="#28c840"/><text class="m s" x="${W / 2}" y="31" font-size="15" text-anchor="middle">${label}</text>`;

// 5x7 letters, drawn with characters
const GLYPH = { T: '11111,00100,00100,00100,00100,00100,00100', O: '01110,10001,10001,10001,10001,10001,01110', M: '10001,11011,10101,10101,10001,10001,10001', I: '11111,00100,00100,00100,00100,00100,11111', S: '01111,10000,10000,01110,00001,00001,11110', A: '01110,10001,10001,11111,10001,10001,10001', N: '10001,11001,10101,10101,10011,10001,10001' };

function nameplate() {
  const word = 'TOMMISAN', cols = word.length * 6 - 1, cw = 16, x0 = (W - cols * cw) / 2, y0 = 74, lh = 11.4;
  const ramp = '#%@#*+%#@*=#%+';
  let out = '';
  for (let row = 0; row < 7; row++) {
    const bits = [...word].map((c) => GLYPH[c].split(',')[row]).join('0');
    for (const run of bits.matchAll(/1+/g)) for (let half = 0; half < 2; half++) {
      const n = run[0].length * 2;
      const chars = Array.from({ length: n }, (_, i) => ramp[(run.index * 2 + i * 3 + row * 5 + half * 7) % ramp.length]).join('');
      out += `<text class="m b" x="${(x0 + run.index * cw).toFixed(1)}" y="${(y0 + (row * 2 + half) * lh).toFixed(1)}" textLength="${n * cw / 2 - 1}" font-size="13.4">${chars}</text>`;
    }
  }
  const h = 252, tw = cols * cw + 16;
  const css = `.cover{animation:type 2.4s steps(${cols}) .3s both}@keyframes type{from{transform:none}to{transform:translateX(${tw}px)}}.cur{animation:blink 1.1s steps(1) 2.8s 5 both}@keyframes blink{50%{opacity:0}}`;
  return svg(W, h, 'Tommisan', ['m4', 'm7'], css, `${windowBar(h, 'tommyrg04@github ~ $ ./hola.sh')}${out}<svg x="${x0 - 6}" y="52" width="${tw}" height="190"><g class="cover" style="transform:translateX(${tw}px)"><rect width="${tw}" height="190" fill="${C.ink}"/><rect class="cur" width="9" height="172" y="8" fill="${C.mint}"/></g></svg>`);
}

function hero(t, stats) {
  const h = 360;
  const rows = [['TypeScript', 'JavaScript', 'Python', 'C++', 'HTML', 'CSS'], ['React', 'Next.js', 'Astro', 'Supabase', 'Cloudflare']];
  let chipSvg = '';
  rows.forEach((chips, row) => { let x = 44; const y = 222 + row * 54; for (const c of chips) { const w = c.length * 11.2 + 36; chipSvg += `<rect x="${x}" y="${y}" width="${w}" height="42" rx="21" fill="#0e2a23" stroke="${C.line}" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + 27}" font-size="19" text-anchor="middle">${c}</text>`; x += w + 12; } });
  return svg(W, h, `Tommisan Regalado. ${t.role}. ${t.open}.`, ['g5', 'g7'], '', `${frame(h)}<clipPath id="av"><circle cx="112" cy="122" r="66"/></clipPath><image x="46" y="56" width="132" height="132" clip-path="url(#av)" xlink:href="data:image/jpeg;base64,${b64('img/avatar.jpg')}"/><circle cx="112" cy="122" r="68" fill="none" stroke="${C.mint}" stroke-width="3"/>
<text class="b" x="206" y="98" font-size="46" letter-spacing="-1">Tommisan Regalado</text><text class="b k" x="206" y="135" font-size="25">${t.role}</text><text class="s" x="206" y="167" font-size="21">${t.role2}</text><circle cx="213" cy="192" r="6" fill="${C.mint}"/><text x="228" y="199" font-size="20">${t.open}</text>
<text class="b k" x="796" y="152" font-size="44" text-anchor="end">${stats.total}</text><text class="s" x="796" y="177" font-size="17" text-anchor="end">${t.contrib}</text><text class="s" x="796" y="198" font-size="17" text-anchor="end">${t.year}</text>${chipSvg}`);
}

function card(id, t, flip) {
  const [name, tag, state] = t.cards[id], h = 560;
  const macX = flip ? 196 : 34, telX = flip ? 50 : 622;
  const sw = state.length * 10 + 44;
  return svg(W, h, `${name}: ${tag}`, ['g5', 'g7'], '', `${frame(h)}<defs><clipPath id="in"><rect x="14" y="14" width="${W - 28}" height="${h - 28}" rx="18"/></clipPath><radialGradient id="fl" cx=".5" cy="1" r=".8"><stop offset="0" stop-color="#2a8f8a" stop-opacity=".6"/><stop offset="1" stop-color="#2a8f8a" stop-opacity="0"/></radialGradient></defs><rect x="14" y="14" width="${W - 28}" height="${h - 28}" rx="18" fill="url(#fl)"/>
<text class="b" x="44" y="76" font-size="44" letter-spacing="-1">${name}</text><text class="s" x="44" y="112" font-size="23">${tag}</text><rect x="${796 - sw}" y="44" width="${sw}" height="38" rx="19" fill="#0e2a23" stroke="${C.line}" stroke-width="1.5"/><circle cx="${796 - sw + 19}" cy="63" r="5" fill="${id === 'madekick' ? '#febc2e' : C.mint}"/><text x="${796 - sw + 32}" y="69" font-size="18">${state}</text>
<image x="${macX}" y="132" width="610" height="401.6" xlink:href="data:image/webp;base64,${b64(`img/${id}-mac.webp`)}"/><image x="${telX}" y="168" width="176" height="359.8" xlink:href="data:image/webp;base64,${b64(`img/${id}-tel.webp`)}"/>`);
}

function activity(t, stats) {
  const h = 400, size = 22, step = 28, gx = (W - (26 * step - 6)) / 2, gy = 142, jetY = 366, T0 = 16, fly = 0.82;
  const at = (x) => ((x + 40) / (W + 80)) * fly; // share of the loop when the jet passes x
  const targets = stats.weeks.map((w, i) => ({ i, d: w.reduce((a, b) => (b[1] > a[1] ? b : a)) })).filter((x) => x.d[1] > 0).sort((a, b) => b.d[1] - a.d[1]).slice(0, 10);
  let css = `.jet{animation:fly ${T0}s linear infinite}@keyframes fly{0%{transform:translateX(-40px)}${fly * 100}%,100%{transform:translateX(${W + 40}px)}}`, cells = '', shots = '', months = '', last = '';
  stats.weeks.forEach((w, i) => {
    const m = w[0][0].slice(5, 7), x = gx + i * step;
    if (m !== last && i < 25) { months += `<text class="s" x="${x}" y="${gy - 12}" font-size="17">${new Intl.DateTimeFormat(t.locale, { month: 'short', timeZone: 'UTC' }).format(new Date(w[0][0]))}</text>`; }
    last = m;
    for (const [date, n, level, day] of w) {
      const y = gy + day * step, hit = targets.find((q) => q.i === i && q.d[0] === date);
      cells += `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="5" fill="${LEVEL[level]}"${hit ? ` class="h h${i}"` : ''}/>`;
      if (hit) {
        const p = at(x + size / 2) * 100, q = p + 2.2;
        css += `.h${i}{animation:h${i} ${T0}s infinite}@keyframes h${i}{0%,${q}%{fill:${LEVEL[level]};transform:none}${q + 0.6}%{fill:#fff;transform:scale(1.35)}${q + 3}%,90%{fill:${C.cell};transform:scale(.8)}96%,100%{fill:${LEVEL[level]};transform:none}}.s${i}{animation:s${i} ${T0}s linear infinite}@keyframes s${i}{0%,${p}%{opacity:0;transform:none}${p + 0.1}%{opacity:1;transform:none}${q}%{opacity:1;transform:translateY(${y + size - jetY + 14}px)}${q + 0.1}%,100%{opacity:0;transform:translateY(${y + size - jetY + 14}px)}}`;
        shots += `<rect class="shot s${i}" opacity="0" x="${x + size / 2 - 2}" y="${jetY - 26}" width="4" height="13" rx="2" fill="${C.text}"/>`;
      }
    }
  });
  css += '.h{transform-box:fill-box;transform-origin:center}';
  const legend = Object.values(LEVEL).map((c, i) => `<rect x="${647 + i * 21}" y="43" width="16" height="16" rx="4" fill="${c}"/>`).join('');
  return svg(W, h, `${t.actTitle}. ${t.actSub(stats.total)}`, ['g5', 'g7'], css, `${frame(h)}<text class="b" x="${gx}" y="64" font-size="32">${t.actTitle}</text><text class="s" x="${gx}" y="96" font-size="19">${t.actSub(stats.total)}</text><text class="s" x="639" y="57" font-size="16" text-anchor="end">${t.less}</text>${legend}<text class="s" x="756" y="57" font-size="16">${t.more}</text>${months}${cells}${shots}<svg x="14" y="330" width="${W - 28}" height="56"><g transform="translate(-14 -330)"><g class="jet" style="transform:translateX(${W - 60}px)"><path d="M0 ${jetY - 20}l5 15 9 9v5l-10-3-2 5h-4l-2-5-10 3v-5l9-9z" fill="${C.text}"/><path d="M-3 ${jetY + 13}h6l-3 9z" fill="${C.mint}"/></g></g></svg>`);
}

function scan(t, stats) {
  const h = 470, px = 24, py = 60, pw = 384, ph = 386;
  const rows = JSON.parse(readFileSync(here('portrait.json')));
  const cw = 4.36, lh = 7.9, x0 = px + (pw - 84 * cw) / 2, y0 = py + 20;
  let art = '';
  rows.forEach((r, i) => { const lead = r.search(/\S/), s = r.trim(); if (s) art += `<text class="m" xml:space="preserve" x="${(x0 + lead * cw).toFixed(1)}" y="${(y0 + i * lh).toFixed(1)}" textLength="${(s.length * cw).toFixed(1)}" font-size="7.6" style="fill:#7fd6e8;white-space:pre">${esc(s)}</text>`; });
  const info = [...t.info.slice(0, 6), [t.contribRow, stats.total], t.info[6]];
  const list = info.map(([k, v], i) => `<text class="s" x="446" y="${98 + i * 46}" font-size="18">${k}</text><text class="b" x="794" y="${98 + i * 46}" font-size="18" text-anchor="end">${v}</text>${i < info.length - 1 ? `<path d="M446 ${115 + i * 46}H794" stroke="${C.line}"/>` : ''}`).join('');
  const css = `.cover{animation:open 12s infinite}@keyframes open{0%{opacity:0;transform:none}5%{opacity:1;transform:none;animation-timing-function:cubic-bezier(.45,0,.3,1)}32%,100%{opacity:1;transform:translateY(${ph + 60}px)}}`;
  return svg(W, h, info.map((r) => r.join(': ')).join('. '), ['g5', 'g7', 'm4'], css, `${windowBar(h, 'tommyrg04@github ~ $ ./profile-scan')}<defs><linearGradient id="band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.mint}" stop-opacity="0"/><stop offset="1" stop-color="${C.mint}" stop-opacity=".75"/></linearGradient></defs><rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="12" fill="${C.panel}" stroke="${C.line}" stroke-width="1.5"/><rect x="424" y="${py}" width="392" height="${ph}" rx="12" fill="${C.panel}" stroke="${C.line}" stroke-width="1.5"/>${art}${list}<svg x="${px + 2}" y="${py + 2}" width="${pw - 4}" height="${ph - 4}"><g class="cover" style="transform:translateY(${ph + 60}px)"><rect width="${pw}" height="${ph}" fill="${C.panel}"/><rect y="-46" width="${pw}" height="46" fill="url(#band)"/></g></svg>`);
}

const button = (label, primary) => { const w = Math.round(label.length * 11.5 + 52); return svg(w, 48, label, ['g7'], '', `<rect x="1" y="1" width="${w - 2}" height="46" rx="23" fill="${primary ? C.mint : C.panel}" stroke="${primary ? C.mint : '#3b7566'}" stroke-width="1.5"/><text class="b" x="${w / 2}" y="31" font-size="19" text-anchor="middle" ${primary ? `style="fill:${C.ink}"` : ''}>${label}</text>`); };

const stats = await loadStats();
for (const [lang, t] of Object.entries(T)) {
  const dir = here(`../panels/${lang}/`);
  mkdirSync(dir, { recursive: true });
  const files = { nombre: nameplate(), inicio: hero(t, stats), actividad: activity(t, stats), escaner: scan(t, stats), quotemade: card('quotemade', t, false), jevi: card('jevi', t, true), madekick: card('madekick', t, false), 'boton-contacto': button(t.buttons.contact, true), 'boton-quotemade': button('QuoteMade', false), 'boton-jevi': button('jevilab.com', false), 'boton-portafolio': button(t.buttons.portfolio, false), 'boton-linkedin': button('LinkedIn', false), 'boton-instagram': button(t.buttons.instagram, false) };
  for (const [name, content] of Object.entries(files)) writeFileSync(new URL(`${name}.svg`, dir), content);
}
