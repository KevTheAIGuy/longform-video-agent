/* Operator Desk v6 kit. Part of the Operator Desk v6 kit (cine scenes, marks, talking-head circle).
   Two fly-out cards that take a company's own mark (window.EPP): ask (a mark set into a line: "goes to {claude}Claude first?")
   and note ("logo": "claude" in place of the icon). Loaded after assets/desk-flyouts.js. */
(() => {
 const {clamp, out3, io, back, lerp, rnd, S, C, T, TG, at, op, pop, fadeIn, line, dline, drawOn, rect, icon, token, tile, vis} = window.EPK, V = window.EPV, P = window.EPP;
 // a fly-out card: a heading, an icon, one or two big lines and a small one
 // v4: the closing question card, with a company's own mark set into a line: "goes to {claude}Claude first?"
 P.ask = (svg, s) => {
  const LG = (window.EP && window.EP.logos) || {}; at(icon(svg, 'chat', 62, C.y, 6), 66, 62);
  const ls = s.lines.map((str, i) => { const y = 148 + i * 52, m = /^(.*)\{([a-z]+)\}(.*)$/.exec(str);
   if (!m || !LG[m[2]]) return {t: T(svg, 30, y, str.replace(/\{[a-z]+\}/g, ''), 40, '#fff', 800, 'start')};
   const t = T(svg, 30, y, '', 40, '#fff', 800, 'start'), a = S('tspan', {}, t), b = S('tspan', {dx: 46}, t); a.textContent = m[1]; b.textContent = m[3]; t.setAttribute('xml:space', 'preserve'); t.style.whiteSpace = 'pre';
   return {t, a, im: S('image', {href: LG[m[2]], x: 30, y: y - 33, width: 38, height: 38, opacity: 0}, svg)}; });
  const chip = S('g', {opacity: 0}, svg); rect(chip, 30, 250, 440, 58, 29, C.y); T(chip, 250, 289, s.chip, 28, C.navy, 800);
  return u => { ls.forEach((l, i) => { fadeIn(l.t, u, .3 + i * .2); if (l.im) { l.im.setAttribute('x', (30 + l.a.getComputedTextLength() + 4).toFixed(1)); l.im.setAttribute('opacity', l.t.getAttribute('opacity') || 0); } }); pop(chip, 0, 0, u, s.chipAt); };
 };
 P.note = (svg, s) => {
  const h = T(svg, 30, 52, s.head.toUpperCase(), 24, C.y, 800, 'start'); h.setAttribute('letter-spacing', '2.2');
  const LG = (window.EP && window.EP.logos) || {}, src = s.logo && LG[s.logo];
  let tk; if (src) { const gg = S('g', {opacity: 0}, svg), dark = s.logo !== 'claude'; S('circle', {r: 54, fill: dark ? '#0b1118' : '#f6f1e8', stroke: C.y, 'stroke-width': 5}, gg); S('image', {href: src, x: -33, y: -33, width: 66, height: 66}, gg); tk = {g: gg}; }   // v4: the company's own mark
  else tk = token(svg, s.icon, '', {r: 54, color: s.hot ? C.coral : C.y, ink: s.hot ? C.coral : C.y});
  const a = T(svg, 150, s.t2 ? 138 : 162, s.t, 38, '#fff', 800, 'start'), b = s.t2 ? T(svg, 150, 184, s.t2, 38, '#fff', 800, 'start') : null;
  const sub = s.sub ? T(svg, 30, 276, s.sub, 27, C.sky, 700, 'start') : null;
  return u => { pop(tk.g, 84, 152, u, .25); fadeIn(a, u, .35); if (b) fadeIn(b, u, .5); if (sub) fadeIn(sub, u, s.subAt != null ? s.subAt : .7); };
 };
})();
