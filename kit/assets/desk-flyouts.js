/* Operator Desk v5 kit. Part of the Operator Desk kit.
   Fly-out cards for full-avatar scenes (window.EPP), including the end-screen guides and the logo card. */
/* Small graphics that fly out from behind the full-size presenter and sit beside the presenter.
   Each builder draws into a card-sized svg (w x h, 500 x 330 unless the plan gives a rect) and returns draw(u),
   u = seconds since the graphic appeared. The flight and the "behind the presenter" layering are done in episode.js. */
(() => {
 const {clamp, out3, io, back, lerp, rnd, S, C, T, TG, at, op, pop, fadeIn, line, dline, drawOn, rect, icon, token, tile} = window.EPK, P = window.EPP = {};
 const head = (svg, str) => { const t = T(svg, 30, 52, str.toUpperCase(), 24, C.y, 800, 'start'); t.setAttribute('letter-spacing', '2.2'); return t; };

 // the opening: the number, and "not tell, show"
 P.zerocard = (svg, s) => {
  head(svg, s.head); const n = T(svg, 30, 190, '$0', 150, '#fff', 800, 'start'), per = T(svg, 250, 186, s.per, 40, C.sky, 600, 'start'), sub = T(svg, 34, 272, s.sub, 26, C.amber, 700, 'start');
  const tell = token(svg, 'chat', '', {r: 38}), x = dline(svg, 'M322 234 l56 56 m0 -56 l-56 56', C.coral, 9), show = token(svg, 'eye', '', {r: 38, color: C.y, ink: C.y});
  const ar = dline(svg, 'M394 262 h12 m-7 -7 l7 7 l-7 7', C.y, 5);
  return u => { const p = out3((u - .15) / .3); n.setAttribute('opacity', p); per.setAttribute('opacity', p); fadeIn(sub, u, .5);
   pop(tell.g, 350, 262, u, s.tellAt - .3); drawOn(x, u, s.tellAt + .1, .25); drawOn(ar, u, s.showAt - .25, .2); pop(show.g, 450, 262, u, s.showAt - .1); show.ring.setAttribute('stroke-width', 5 + 3 * Math.max(0, Math.sin((u - s.showAt) * 9))); };
 };
 // most teachers already run a big agency; I'm at day one
 P.versus = (svg, s) => {
  head(svg, s.head); const a = S('g', {opacity: 0}, svg), b = S('g', {opacity: 0}, svg);
  rect(a, 24, 76, 452, 104, 18, C.panel, C.line, 3); at(icon(a, s.a.icon, 62), 82, 128); T(a, 138, 120, s.a.t, 32, '#fff', 800, 'start'); T(a, 138, 156, s.a.sub, 24, C.sky, 600, 'start');
  rect(b, 24, 200, 452, 104, 18, '#1f4467', C.y, 4); at(icon(b, s.b.icon, 62, C.y), 82, 252); T(b, 138, 244, s.b.t, 32, C.y, 800, 'start'); T(b, 138, 280, s.b.sub, 24, '#fff', 700, 'start');
  return u => { op(a, (u - .3) / .3); const p = out3((u - s.b.at) / .35); op(b, p); b.setAttribute('transform', `translate(${((1 - p) * -30).toFixed(1)},0)`); };
 };
 // what a beginner does not have
 P.xlist = (svg, s) => {
  head(svg, s.head); const rows = s.items.map((it, i) => { const y = 116 + i * 76, g = S('g', {opacity: 0}, svg); rect(g, 24, y - 34, 452, 64, 14, C.panel, C.line, 3); at(icon(g, it.icon, 40), 64, y - 2); T(g, 104, y + 10, it.t, 32, '#fff', 700, 'start'); return {g, x: dline(svg, `M416 ${y - 19} l34 34 m0 -34 l-34 34`, C.coral, 8), at: it.at}; });
  return u => rows.forEach(r => { op(r.g, out3((u - r.at + .3) / .3)); drawOn(r.x, u, r.at + .1, .25); });
 };
 // six months of setting up
 P.months = (svg, s) => {
  head(svg, s.head); rect(svg, 150, 76, 200, 186, 24, C.panel, C.line, 4); rect(svg, 150, 76, 200, 52, 24, C.y); rect(svg, 150, 106, 200, 22, 0, C.y); T(svg, 250, 113, 'MONTH', 26, C.navy, 800);
  const n = T(svg, 250, 232, '1', 104, '#fff', 800), lab = T(svg, 250, 304, s.t, 30, C.amber, 700);
  return u => { n.textContent = String(Math.min(6, 1 + Math.floor(clamp((u - s.at) / 1.3) * 5.999))); fadeIn(lab, u, s.at + .9); };
 };
 // the same system, stamped onto every client
 P.stamp = (svg, s) => {
  head(svg, s.head); const chip = S('g', {opacity: 0}, svg); rect(chip, 120, 70, 260, 76, 22, C.navy, C.y, 4); ['post', 'chat', 'cal'].forEach((ic, k) => at(icon(chip, ic, 40, C.y, 8), 180 + k * 70, 108)); line(chip, 'M204 108 h22 M274 108 h22', C.y, 5);
  const shops = [110, 250, 390].map((x, i) => { const t = token(svg, 'shop', '', {r: 46}), ln = dline(svg, `M250 150 Q${x} 160 ${x} 196`, C.line, 4), st = S('g', {opacity: 0}, svg); S('circle', {r: 22, fill: C.y}, st); line(st, 'M-10 0 L-3 8 L11 -8', C.navy, 6); return {t, ln, st, x}; });
  return u => { op(chip, (u - .25) / .25); shops.forEach((sh, i) => { pop(sh.t.g, sh.x, 250, u, .4 + i * .1); drawOn(sh.ln, u, s.at[i] - .3, .3); pop(sh.st, sh.x + 36, 214, u, s.at[i]); sh.t.ring.setAttribute('stroke', u >= s.at[i] ? C.y : C.line); }); };
 };
 // who do I sell it to? one kind of business
 P.who = (svg, s) => {
  head(svg, s.head); const tg = S('g', {opacity: 0}, svg), q = TG(svg, '?', 130, C.y), chip = S('g', {opacity: 0}, svg); rect(chip, 90, 262, 320, 54, 27, C.y); T(chip, 250, 299, s.t, 28, C.navy, 800);
  S('circle', {r: 86, fill: C.panel, stroke: C.line, 'stroke-width': 5}, tg); const kinds = ['dumbbell', 'scale', 'tooth', 'scissors'].map(k => { const g = icon(svg, k, 54, C.sky, 6); g.setAttribute('opacity', 0); return g; });
  return u => { pop(tg, 250, 158, u, .25); pop(q, 250, 156, u, .5); kinds.forEach((g, i) => pop(g, i < 2 ? 70 + i * 62 : 368 + (i - 2) * 62, 158 + (i % 2 ? 34 : -34), u, .6 + i * .12)); pop(chip, 0, 0, u, s.oneAt); };
 };
 // what the next video covers
 P.next = (svg, s) => {
  head(svg, s.head); const toks = s.items.map(it => token(svg, it.icon, it.t, {r: 50, size: 28}));
  return u => toks.forEach((t, i) => { pop(t.g, 96 + i * 154, 166, u, s.items[i].at); t.ring.setAttribute('stroke', u >= s.items[i].at && (i === 2 || u < s.items[i + 1].at) ? C.y : C.line); });
 };
 // one person, twenty clients?
 P.q20 = (svg, s) => {
  head(svg, s.head); const me = token(svg, 'person', '', {r: 46, color: C.y, ink: C.y}), ar = dline(svg, 'M132 180 H176 m-16 -14 l16 14 l-16 14', C.y, 6), cells = [];
  for (let i = 0; i < 20; i++) cells.push(rect(svg, 196 + (i % 5) * 56, 78 + Math.floor(i / 5) * 56, 46, 46, 10, C.deep, C.dim, 2));
  const q = TG(svg, '?', 190, C.coral), lab = T(svg, 336, 322, s.t, 28, C.sky, 700);
  return u => { pop(me.g, 76, 180, u, .25); drawOn(ar, u, s.gridAt - .2, .3); cells.forEach((c, i) => { const on = u >= s.gridAt + i * .07; c.setAttribute('fill', on ? C.mint : C.deep); c.setAttribute('stroke', on ? C.mint : C.dim); }); fadeIn(lab, u, s.gridAt); pop(q, 336, 178, u, s.qAt); };
 };
 // setting up twenty accounts by hand, one at a time
 P.byhand = (svg, s) => {
  head(svg, s.head); const cells = []; for (let i = 0; i < 20; i++) cells.push(rect(svg, 30 + (i % 5) * 56, 78 + Math.floor(i / 5) * 56, 46, 46, 10, C.deep, C.dim, 2));
  const w = icon(svg, 'wrench', 44, C.y, 8), n = T(svg, 408, 170, '0 / 20', 46, '#fff', 800), cl = icon(svg, 'clock', 70, C.coral, 6), lab = T(svg, 408, 300, s.t, 26, C.sky, 700);
  return u => { const done = Math.max(0, Math.floor((u - .5) / 1.25)), cur = Math.min(19, done), f = clamp(((u - .5) / 1.25) % 1);
   cells.forEach((c, i) => { c.setAttribute('fill', i < done ? C.mint : C.deep); c.setAttribute('stroke', i === cur ? C.y : i < done ? C.mint : C.dim); });
   at(w, 53 + (cur % 5) * 56 + 8, 101 + Math.floor(cur / 5) * 56 - 6, 1, Math.sin(u * 9) * 18); op(w, (u - .4) / .2); n.textContent = done + ' / 20'; at(cl, 408, 230, 1 + .06 * Math.sin(u * 5)); fadeIn(lab, u, .6); };
 };
 // the question for the comments
 P.ask = (svg, s) => {
  at(icon(svg, 'chat', 62, C.y, 6), 66, 62); const ls = s.lines.map((t, i) => T(svg, 30, 148 + i * 52, t, 40, '#fff', 800, 'start')), chip = S('g', {opacity: 0}, svg); rect(chip, 30, 250, 440, 58, 29, C.y); T(chip, 250, 289, s.chip, 28, C.navy, 800);
  return u => { ls.forEach((l, i) => fadeIn(l, u, .3 + i * .2)); pop(chip, 0, 0, u, s.chipAt); };
 };
 // end screen guides: where YouTube's own Subscribe button and next video go (placed later in Studio)
 P.subscribe = (svg, s, w) => { S('circle', {cx: w / 2, cy: 150, r: 146, fill: '#10243bdd', stroke: C.y, 'stroke-width': 5}, svg); const g = S('g', {}, svg); rect(g, w / 2 - 110, 312, 220, 52, 26, C.y); T(g, w / 2, 348, s.t, 28, C.navy, 800); return () => {}; };
 P.nextvideo = (svg, s, w) => { const g = S('g', {}, svg); rect(g, 2, 0, w - 4, 48, 14, C.navy, C.line, 2); T(g, w / 2, 33, s.t, 26, '#fff', 800); rect(svg, 2, 56, w - 4, (w - 4) * 9 / 16, 16, '#10243bdd', C.y, 5); return () => {}; };
 // an official logo, as supplied by the company, on the dark card
 P.logo = (svg, s, w, h) => { const iw = w - 80, ih = iw * (s.ratio || 38 / 172); S('image', {href: s.src, x: 40, y: 30, width: iw, height: ih}, svg); const t = T(svg, w / 2, h - 28, s.t, 28, C.y, 700); return u => fadeIn(t, u, .5); };
})();
