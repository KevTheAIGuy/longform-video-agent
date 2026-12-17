/* Operator Desk v5 kit. Part of the Operator Desk kit.
   Drawing helpers, the icon set, tokens and the chapter board. window.EPK (also window.DeskDraw). */
/* Drawing kit for the motion graphics: SVG helpers, the icon set, tokens, and the chapter board.
   Every builder returns a draw(u) function of shot-local seconds, so a frame is the same however it is reached. */
(() => {
 const NS = 'http://www.w3.org/2000/svg';
 const clamp = x => Math.max(0, Math.min(1, x)), out3 = p => 1 - Math.pow(1 - clamp(p), 3);
 const io = p => { p = clamp(p); return p * p * (3 - 2 * p); };
 const back = p => { p = clamp(p); const c = 1.70158; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
 const lerp = (a, b, p) => a + (b - a) * p;
 const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
 const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
 const S = (tag, a, parent) => { const n = document.createElementNS(NS, tag); if (a) for (const k in a) n.setAttribute(k, a[k]); if (parent) parent.append(n); return n; };
 const C = {navy: '#10243b', deep: '#0b1b2e', panel: '#183652', line: '#7e9fba', dim: '#35587a', y: '#ffe14f', mint: '#aaf6c9', amber: '#ffd684', lilac: '#D7B5FF', coral: '#FFABA7', sky: '#aac6e0', blue: '#2866bb', w: '#fff', paper: '#f4efe2'};
 const FONT = 'Outfit,Arial,sans-serif';
 const T = (p, x, y, str, size = 40, fill = '#fff', weight = 700, anchor = 'middle') => { const t = S('text', {x, y, 'font-size': size, fill, 'font-weight': weight, 'text-anchor': anchor, 'font-family': FONT}, p); t.textContent = str; return t; };
 // text centered on its own origin, so it can be popped and moved like any other group
 const TG = (p, str, size = 40, fill = '#fff', weight = 800) => { const g = S('g', {opacity: 0}, p); g.t = T(g, 0, size * .35, str, size, fill, weight); return g; };
 const at = (n, x, y, s = 1, r = 0) => n.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${Math.max(.001, s).toFixed(4)})`);
 const op = (n, v) => n.setAttribute('opacity', clamp(v).toFixed(3));
 const pop = (n, x, y, u, t0, s = 1, d = .4) => { const p = clamp((u - t0) / d); at(n, x, y, p <= 0 ? .001 : back(p) * s); op(n, (u - t0) / .1); return p; };
 const fadeIn = (n, u, t0, d = .3) => op(n, (u - t0) / d);
 const line = (p, d, color = C.line, w = 5, extra) => S('path', {d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...extra}, p);
 const dline = (p, d, color, w) => line(p, d, color, w, {pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1});
 const drawOn = (n, u, t0, d = .6) => n.setAttribute('stroke-dashoffset', (1 - out3((u - t0) / d)).toFixed(4));
 const rect = (p, x, y, w, h, rx, fill, stroke, sw = 4, extra) => S('rect', {x, y, width: w, height: h, rx, fill: fill || 'none', ...(stroke ? {stroke, 'stroke-width': sw} : {}), ...extra}, p);

 const spokes = (r0, r1, n = 8) => Array.from({length: n}, (_, i) => { const a = i * 2 * Math.PI / n, c = Math.cos(a), s = Math.sin(a); return `M${(50 + r0 * c).toFixed(1)} ${(50 + r0 * s).toFixed(1)} L${(50 + r1 * c).toFixed(1)} ${(50 + r1 * s).toFixed(1)}`; });
 const IC = {
  shop: ['M14 40 L22 18 H78 L86 40 Z', 'M20 44 V84 H80 V44', 'M44 84 V60 H60 V84'],
  scissors: ['c:28,74,11', 'c:72,74,11', 'M35 65 L74 14', 'M65 65 L26 14'],
  tooth: ['M30 18 C16 18 14 36 21 52 C26 62 26 84 34 84 C42 84 41 62 50 62 C59 62 58 84 66 84 C74 84 74 62 79 52 C86 36 84 18 70 18 C60 18 58 25 50 25 C42 25 40 18 30 18 Z'],
  roof: ['M10 52 L50 16 L90 52', 'M22 44 V84 H78 V44', 'M42 84 V62 H58 V84'],
  nail: ['M41 12 H59 V40 H41 Z', 'M32 40 H68 C78 52 78 76 68 88 H32 C22 76 22 52 32 40 Z'],
  post: ['M16 16 H84 V84 H16 Z', 'M16 68 L38 46 L54 62 L66 52 L84 68', 'c:66,34,7'],
  site: ['M10 20 H90 V80 H10 Z', 'M10 36 H90', 'c:21,28,2', 'c:31,28,2', 'M24 52 H58', 'M24 66 H76'],
  chat: ['M14 20 H86 V64 H46 L28 82 V64 H14 Z', 'c:36,42,3', 'c:50,42,3', 'c:64,42,3'],
  cal: ['M14 24 H86 V86 H14 Z', 'M14 42 H86', 'M32 14 V30', 'M68 14 V30', 'M30 58 H42', 'M56 58 H70', 'M30 72 H42'],
  phone: ['M30 8 H70 Q78 8 78 16 V84 Q78 92 70 92 H30 Q22 92 22 84 V16 Q22 8 30 8 Z', 'M43 81 H57'],
  call: ['M24 16 L38 13 L45 32 L34 40 C40 53 48 61 60 66 L68 55 L87 62 L84 77 C58 90 10 42 24 16 Z'],
  play: ['M10 20 H90 V80 H10 Z', 'M42 36 L64 50 L42 64 Z'],
  gear: ['c:50,50,11', 'c:50,50,25', ...spokes(27, 40)],
  person: ['c:50,32,17', 'M16 88 C16 62 32 54 50 54 C68 54 84 62 84 88'],
  people: ['c:36,36,13', 'M10 84 C10 62 22 56 36 56 C50 56 62 62 62 84', 'c:70,32,10', 'M66 52 C80 52 90 60 90 78'],
  dollar: ['c:50,50,38', 'M61 37 C57 30 39 30 39 41 C39 51 61 48 61 60 C61 71 43 71 38 63', 'M50 24 V76'],
  check: ['M18 52 L41 75 L84 26'],
  x: ['M24 24 L76 76', 'M76 24 L24 76'],
  target: ['c:50,50,38', 'c:50,50,22', 'c:50,50,6'],
  spark: ['M50 8 L59 41 L92 50 L59 59 L50 92 L41 59 L8 50 L41 41 Z'],
  eye: ['M6 50 C24 22 76 22 94 50 C76 78 24 78 6 50 Z', 'c:50,50,13'],
  heart: ['M50 84 C18 60 10 44 17 29 C24 14 44 17 50 32 C56 17 76 14 83 29 C90 44 82 60 50 84 Z'],
  case: ['M10 34 H90 V82 H10 Z', 'M36 34 V20 H64 V34', 'M10 56 H90'],
  book: ['M50 26 C40 17 24 17 12 21 V79 C24 75 40 75 50 84 C60 75 76 75 88 79 V21 C76 17 60 17 50 26 Z', 'M50 26 V84'],
  flag: ['M26 88 V12', 'M26 16 H78 L65 33 L78 50 H26'],
  warn: ['M50 12 L92 84 H8 Z', 'M50 40 V60', 'c:50,71,2'],
  list: ['c:24,26,6', 'M42 26 H86', 'c:24,50,6', 'M42 50 H86', 'c:24,74,6', 'M42 74 H86'],
  mail: ['M10 22 H90 V78 H10 Z', 'M10 26 L50 58 L90 26'],
  bolt: ['M57 6 L20 56 H46 L39 94 L80 42 H54 Z'],
  mega: ['M12 42 V58 H28 L66 80 V20 L28 42 Z', 'M76 38 C83 44 83 56 76 62', 'M30 58 L36 82 H47 L43 64'],
  bot: ['M22 34 H78 V80 H22 Z', 'M50 34 V20', 'c:50,15,4', 'c:39,54,5', 'c:61,54,5', 'M40 68 H60'],
  lock: ['M22 46 H78 V86 H22 Z', 'M34 46 V32 C34 10 66 10 66 32 V46'],
  loop: ['M82 50 A32 32 0 1 1 68 24', 'M68 6 V26 H88'],
  clock: ['c:50,50,38', 'M50 26 V50 L67 61'],
  pin: ['M50 92 C30 64 20 52 20 38 C20 22 33 10 50 10 C67 10 80 22 80 38 C80 52 70 64 50 92 Z', 'c:50,38,10'],
  wrench: ['M70 12 C56 10 45 22 49 36 L15 70 C10 77 23 90 30 85 L64 51 C78 55 90 44 88 30 L73 44 L58 42 L56 27 Z'],
  tag: ['M12 12 H50 L90 52 L52 90 L12 50 Z', 'c:31,31,6'],
  key: ['c:28,50,17', 'M45 50 H90', 'M73 50 V65', 'M86 50 V61'],
  pen: ['M16 84 L23 60 L66 17 L83 34 L40 77 Z', 'M57 26 L74 43'],
  text: ['M14 26 H86', 'M14 46 H86', 'M14 66 H60'],
  star: ['M50 10 L62 37 L91 40 L69 59 L76 88 L50 72 L24 88 L31 59 L9 40 L38 37 Z'],
  dumbbell: ['M12 36 V64', 'M26 26 V74', 'M26 50 H74', 'M74 26 V74', 'M88 36 V64'],
  scale: ['M50 14 V86', 'M30 86 H70', 'M18 28 H82', 'M18 28 L8 56 H28 Z', 'M82 28 L72 56 H92 Z'],
  grad: ['M8 40 L50 20 L92 40 L50 60 Z', 'M28 51 V70 C40 80 60 80 72 70 V51', 'M92 40 V64'],
  home: ['M12 50 L50 16 L88 50', 'M24 42 V84 H76 V42'],
  globe: ['c:50,50,38', 'M12 50 H88', 'M50 12 C30 30 30 70 50 88', 'M50 12 C70 30 70 70 50 88'],
 };
 function icon(parent, name, size = 100, color = '#fff', sw = 6, fill = 'none') {
  if (!IC[name]) throw Error('No icon ' + name);
  const g = S('g', {}, parent), k = S('g', {transform: `scale(${size / 100}) translate(-50,-50)`, fill, stroke: color, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, g);
  for (const d of IC[name]) { if (d.startsWith('c:')) { const [cx, cy, r] = d.slice(2).split(',').map(Number); S('circle', {cx, cy, r}, k); } else S('path', {d}, k); }
  return g;
 }
 // a round badge with an icon and a short label under it
 function token(p, ic, label, o = {}) {
  const r = o.r || 70, size = o.size || 32, g = S('g', {opacity: 0}, p), ring = S('circle', {r, fill: o.fill || C.panel, stroke: o.color || C.line, 'stroke-width': o.sw || 5}, g);
  const i = ic ? icon(g, ic, r * 1.1, o.ink || '#fff', o.isw || 6) : null, t = label ? T(g, 0, r + size + 12, label, size, o.text || '#fff', 700) : null;
  return {g, ring, i, t};
 }
 // a rounded tile with an icon
 function tile(p, ic, o = {}) {
  const w = o.w || 120, h = o.h || 90, g = S('g', {opacity: 0}, p), box = rect(g, -w / 2, -h / 2, w, h, o.rx || 16, o.fill || C.panel, o.color || C.line, o.sw || 4);
  const i = ic ? icon(g, ic, o.size || Math.min(w, h) * .62, o.ink || '#fff', o.isw || 6) : null; return {g, box, i};
 }
 const vis = (box, s) => { const card = el('div', 'vx'); box.append(card); if (s.kicker) card.append(el('div', 'od-kicker vx-k', s.kicker)); if (s.tag) card.append(el('div', 'ep-note vx-tag', s.tag)); return S('svg', {viewBox: '0 0 1500 860', class: 'vx-svg'}, card); };
 let refs = null; // measuring paths live in one hidden svg so their length is always available
 const along = d => { if (!refs) { refs = S('svg', {width: 0, height: 0, style: 'position:absolute;left:0;top:0;overflow:hidden'}); document.body.append(refs); } const ref = S('path', {d, fill: 'none'}, refs), L = ref.getTotalLength(); return p => ref.getPointAtLength(clamp(p) * L); };

 /* ---------- the chapter board ---------- */
 const ART = (window.EP && window.EP.chapterArt) || ['shop', 'warn', 'chat', 'dollar', 'gear', 'flag'];   // v6: "chapter_art" in src/desk.json names each chapter card's icon
 function makeBoard(host, titles) {
  const stage = el('div', 'cb-stage'); host.append(stage);
  return titles.map((title, i) => {
   const card = el('div', 'cb-card'), face = () => {
    const f = el('div', 'cb-face'), inn = el('div', 'cb-in'); inn.append(el('div', 'cb-k', 'Chapter ' + (i + 1)), el('div', 'cb-t', title));
    const art = el('div', 'cb-art'), svg = S('svg', {viewBox: '-70 -70 140 140'}, art); S('circle', {r: 64, fill: '#0b1b2e', stroke: '#ffe14f', 'stroke-width': 3}, svg); icon(svg, ART[i], 78, '#ffe14f', 6); f.append(inn, art); return f;
   };
   const wrap = el('div', 'cb-blurwrap'), beam = el('div', 'cb-beam'), glow = el('div', 'cb-glow'), num = el('div', 'cb-num', String(i + 1)), ok = el('div', 'cb-ok');
   const oks = S('svg', {viewBox: '0 0 100 100'}, ok); S('path', {d: 'M22 52 L43 73 L80 30', fill: 'none', stroke: '#10243b', 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, oks);
   wrap.append(face(), el('div', 'cb-frost')); card.append(face(), wrap, beam, glow, num, ok); stage.append(card);
   return {card, i,
    set(cx, cy, s, ry = 0, o = 1, z = 1) { card.style.transform = `translate(${(cx - 552).toFixed(2)}px,${(cy - 345).toFixed(2)}px) rotateY(${ry.toFixed(2)}deg) scale(${s.toFixed(4)})`; card.style.opacity = clamp(o).toFixed(3); card.style.zIndex = z; },
    reveal(p) { // 0 = blurred, 1 = sharp; a slanted bar of light crosses the card and leaves it in focus
     const W = 1104, k = 200, x = lerp(-k, W + 2 * k, clamp(p));
     wrap.style.clipPath = `polygon(${x.toFixed(1)}px 0px,${W + 2}px 0px,${W + 2}px 692px,${(x - k).toFixed(1)}px 692px)`; wrap.style.opacity = p >= 1 ? 0 : 1;
     beam.style.opacity = p > 0 && p < 1 ? Math.sin(Math.PI * clamp(p)) ** .5 : 0; beam.style.transform = `translate(${(x - k / 2 - 45).toFixed(1)}px,0px) skewX(-16deg)`;
    },
    done(v) { ok.style.opacity = clamp(v); ok.style.transform = `scale(${v <= 0 ? .001 : back(v)})`; },
    glow(v) { glow.style.opacity = clamp(v); },
   };
  });
 }
 window.DeskDraw = window.EPK = {clamp, out3, io, back, lerp, rnd, el, S, C, T, TG, at, op, pop, fadeIn, line, dline, drawOn, rect, icon, token, tile, vis, along, makeBoard, IC};
 window.EPV = {};
})();
