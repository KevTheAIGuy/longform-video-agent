/* Operator Desk v5 kit. Part of the Operator Desk kit.
   Box graphics, set A (window.EPV). Worked examples: copy the pattern for a new idea; every word comes from the plan. */
/* Motion graphics for the cold open and chapters 1 to 3. Canvas is the 1500x860 box.
   Keep clear of x > 1400 with y > 600: the corner presenter stands there. */
(() => {
 const {clamp, out3, io, back, lerp, rnd, el, S, C, T, TG, at, op, pop, fadeIn, line, dline, drawOn, rect, icon, token, tile, vis, along, makeBoard} = window.EPK, V = window.EPV;

 // the goal: a track from $0 to $10,000 a month
 V.goal = (box, s) => {
  const svg = vis(box, s), x0 = 170, x1 = 1230, y = 440;
  line(svg, `M${x0} ${y} H${x1}`, C.dim, 16);
  for (let i = 0; i <= 10; i++) { const x = lerp(x0, x1, i / 10); line(svg, `M${x} ${y - 26} V${y + 26}`, i % 5 ? C.dim : C.line, 5); }
  const d = `M${x0} ${y} C${x0 + 260} ${y - 300} ${x1 - 320} ${y - 300} ${x1} ${y - 44}`, pt = along(d), arc = dline(svg, d, C.y, 8);
  T(svg, x0, y + 150, s.left, 120, '#fff', 800); const gt = T(svg, x1, y + 132, s.right, 100, C.mint, 800), gm = T(svg, x1, y + 182, 'a month', 42, C.sky, 600);
  const halo = S('circle', {cx: x0, cy: y, r: 22, fill: 'none', stroke: C.mint, 'stroke-width': 5}, svg); S('circle', {cx: x0, cy: y, r: 22, fill: C.mint}, svg);
  const flag = icon(svg, 'flag', 130, C.y, 7), run = S('circle', {r: 14, fill: '#fff5a3', opacity: 0}, svg), q = TG(svg, '?', 150, C.coral);
  const chips = s.chips.map((c, i) => { const t = token(svg, c.icon, c.t, {r: 58, size: 34, color: c.strike ? C.coral : C.line}); if (c.strike) line(t.g, 'M-46 46 L46 -46', C.coral, 9); return {t, x: 330 + i * 300, at: c.at}; });
  return u => {
   const ph = (u * .9) % 1; halo.setAttribute('r', 22 + ph * 46); op(halo, 1 - ph); drawOn(arc, u, s.toAt, 1.3);
   fadeIn(gt, u, s.toAt + .5); fadeIn(gm, u, s.toAt + .6); pop(flag, x1 + 31, y - 44 - 49, u, s.toAt + 1.0);
   const w = u >= s.watchAt ? ((u - s.watchAt) / 2.4) % 1 : -1; op(run, w < 0 ? 0 : Math.sin(Math.PI * w) * 2); if (w >= 0) { const p = pt(w); at(run, p.x, p.y); }
   pop(q, x1 + 150, y - 190, u, s.notAt); chips.forEach(c => pop(c.t.g, c.x, 700, u, c.at));
  };
 };

 // the chapter board inside the box: six cards, blurred until their chapter
 V.boardbox = (box, s) => {
  const host = el('div', 'vx'); box.append(host); if (s.kicker) host.append(el('div', 'od-kicker vx-k', s.kicker));
  const cards = makeBoard(host, s.titles), gx = [300, 750, 1200], gy = [345, 635], sc = .355;
  return u => cards.forEach((c, i) => {
   const t0 = .1 + i * .11, p = clamp((u - t0) / .45), lit = (s.lit || []).filter(l => l.i === i)[0];
   const bump = lit ? Math.max(0, 1 - Math.abs(u - lit.at - .22) / .3) : 0, hold = lit && u >= lit.at ? 1 : 0;
   const wig = s.nextI === i && u >= s.nextAt ? Math.sin((u - s.nextAt) * 9) * 9 * Math.max(0, 1 - (u - s.nextAt) / 1.6) : 0;
   c.set(gx[i % 3], gy[i < 3 ? 0 : 1] + (1 - out3(p)) * 40, sc * (p <= 0 ? .001 : back(p)) * (1 + .1 * bump), -5 + wig, p * 4, hold ? 3 : 1);
   const sharp = s.mode === 'recap' && i !== s.nextI; c.reveal(sharp ? 1 : 0); c.done(sharp ? (u - t0 - .3) / .3 : 0);
   c.glow(Math.max(bump, hold * .55, s.nextI === i && u >= s.nextAt ? .8 : 0));
  });
 };

 // three storefronts on a street
 V.locals = (box, s) => {
  const svg = vis(box, s), gy = 650, cols = [C.mint, C.y, C.lilac], xs = [320, 750, 1180]; line(svg, 'M70 650 H1430', C.line, 6);
  const shops = s.shops.map((sh, i) => {
   const g = S('g', {opacity: 0}, svg); rect(g, -140, -240, 280, 240, 10, C.panel, C.line, 5);
   S('path', {d: 'M-164 -240 L-140 -304 H140 L164 -240 Z', fill: cols[i], stroke: C.navy, 'stroke-width': 4}, g);
   rect(g, -38, -120, 76, 120, 6, C.deep, C.line, 4); rect(g, -118, -200, 62, 62, 6, C.deep, C.line, 4); rect(g, 56, -200, 62, 62, 6, C.deep, C.line, 4);
   S('circle', {cy: -372, r: 60, fill: C.navy, stroke: cols[i], 'stroke-width': 6}, g); at(icon(g, sh.icon, 70), 0, -372); T(g, 0, 66, sh.t, 40, '#fff', 700);
   const stars = [0, 1, 2, 3, 4].map(k => { const st = icon(g, 'star', 34, C.y, 3, C.y); st.setAttribute('opacity', 0); return st; });
   return {g, x: xs[i], at: sh.at, stars};
  });
  return u => shops.forEach((sh, i) => { pop(sh.g, sh.x, gy, u, sh.at, 1, .5); sh.stars.forEach((st, k) => pop(st, (k - 2) * 44, -470, u, s.goodAt + i * .22 + k * .07, 1, .3)); });
 };

 // the work is only half: five more jobs arrive around the shop
 V.needs = (box, s) => {
  const svg = vis(box, s), cx = 300, cy = 440, R = 140;
  S('circle', {cx, cy, r: R, fill: 'none', stroke: C.dim, 'stroke-width': 16}, svg);
  const ring = S('circle', {cx, cy, r: R, fill: 'none', stroke: C.mint, 'stroke-width': 16, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 0, transform: `rotate(-90 ${cx} ${cy})`}, svg);
  const shop = token(svg, 'shop', '', {r: 98}), labs = s.labels.map(t => T(svg, cx, cy + R + 76, t, 38, '#fff', 700)), n = s.items.length;
  const items = s.items.map((it, i) => {
   const a = (-64 + i * 32) * Math.PI / 180, x = cx + 640 * Math.cos(a), y = cy + 310 * Math.sin(a), ux = (x - cx) / Math.hypot(x - cx, y - cy), uy = (y - cy) / Math.hypot(x - cx, y - cy);
   return {ln: dline(svg, `M${cx + 168 * ux} ${cy + 168 * uy} L${x - 76 * ux} ${y - 76 * uy}`, C.line, 4), t: token(svg, it.icon, '', {r: 60}), lab: T(svg, x + 80, y + 13, it.t, 36, '#fff', 700, 'start'), x, y, at: it.at};
  });
  const last = Math.max(...s.items.map(i => i.at));
  return u => {
   pop(shop.g, cx, cy, u, .05); let f = lerp(1, .5, io((u - s.halfAt) / .5));
   items.forEach(it => { f += .5 / n * out3((u - it.at) / .4); drawOn(it.ln, u, it.at - .3, .4); pop(it.t.g, it.x, it.y, u, it.at); fadeIn(it.lab, u, it.at + .1); it.t.ring.setAttribute('stroke', u >= it.at && u < it.at + .9 ? C.y : C.line); });
   ring.setAttribute('stroke-dashoffset', (1 - f).toFixed(4));
   const k = u < s.halfAt ? 0 : u < last + .5 ? 1 : 2; labs.forEach((l, i) => op(l, i === k ? 1 : 0)); labs[1].setAttribute('fill', C.amber); labs[2].setAttribute('fill', C.mint);
  };
 };

 // no time: it does not get done, or somebody else gets paid to do it
 V.fork = (box, s) => {
  const svg = vis(box, s), dA = 'M650 400 C810 400 810 250 990 250', dB = 'M650 450 C810 450 810 610 990 610', ptB = along(dB), ptA = along(dA);
  const pA = dline(svg, dA, C.coral, 7), pB = dline(svg, dB, C.mint, 7);
  const owner = token(svg, 'person', 'The owner', {r: 96, size: 36}), clock = token(svg, 'clock', '', {r: 46, color: C.coral, ink: C.coral}), b = s.busy.map(ic => token(svg, ic, '', {r: 46, color: C.y, ink: C.y}));
  const tiles = s.icons.map(ic => tile(svg, ic, {w: 128, h: 78, size: 50}));
  const no = token(svg, 'x', "Doesn't get done", {r: 62, color: C.coral, ink: C.coral, size: 34}), pay = token(svg, 'dollar', 'Pay somebody else', {r: 62, color: C.mint, ink: C.mint, size: 34});
  const dots = [0, 1, 2].map(() => S('circle', {r: 12, fill: C.mint, opacity: 0}, svg)), lost = [0, 1].map(() => S('circle', {r: 12, fill: C.coral, opacity: 0}, svg));
  return u => {
   pop(owner.g, 250, 480, u, .05); pop(clock.g, 250, 300, u, .4); b.forEach((t, i) => pop(t.g, i ? 400 : 100, 380, u, s.busyAt[i]));
   tiles.forEach((t, i) => { const t0 = .5 + i * .2, p = clamp((u - t0) / .35); at(t.g, 570, 250 + i * 88, p <= 0 ? .001 : back(p), Math.sin(u * 2.2 + i * 1.7) * 4); op(t.g, (u - t0) / .1); });
   drawOn(pA, u, s.noAt, .6); drawOn(pB, u, s.payAt, .6); pop(no.g, 1070, 250, u, s.noAt + .45); pop(pay.g, 1070, 610, u, s.payAt + .45);
   lost.forEach((c, k) => { const f = u < s.noAt + .5 ? -1 : ((u - s.noAt) / 1.6 + k / 2) % 1; op(c, f < 0 ? 0 : (1 - f * 1.6)); if (f >= 0) { const p = ptA(f * .7); at(c, p.x, p.y); } });
   dots.forEach((c, k) => { const f = u < s.payAt + .5 ? -1 : ((u - s.payAt) / 1.4 + k / 3) % 1; op(c, f < 0 ? 0 : Math.sin(Math.PI * f) * 2); if (f >= 0) { const p = ptB(f); at(c, p.x, p.y); } });
  };
 };

 // the agency does the work every month, the business pays every month
 V.monthly = (box, s) => {
  const svg = vis(box, s), ax = 310, bx = 1090, y = 440, mx = (ax + bx) / 2;
  const dU = `M${ax + 86} ${y - 112} C${ax + 250} ${y - 300} ${bx - 250} ${y - 300} ${bx - 86} ${y - 112}`, dL = `M${bx - 86} ${y + 112} C${bx - 250} ${y + 300} ${ax + 250} ${y + 300} ${ax + 86} ${y + 112}`;
  const pU = dline(svg, dU, C.y, 6), pL = dline(svg, dL, C.mint, 6), ptU = along(dU), ptL = along(dL);
  const A_ = token(svg, s.left.icon, s.left.t, {r: 112, size: 40, color: C.y, ink: C.y}), B_ = token(svg, s.right.icon, s.right.t, {r: 112, size: 40});
  const tU = T(svg, mx, y - 308, s.work, 38, C.y, 700), tL = T(svg, mx, y + 336, s.pay, 38, C.mint, 700);
  const work = ['post', 'chat', 'cal'].map(ic => tile(svg, ic, {w: 84, h: 64, rx: 12, fill: C.navy, color: C.y, ink: C.y, size: 42, isw: 8}));
  const coins = [0, 1, 2].map(() => { const g = S('g', {opacity: 0}, svg); S('circle', {r: 32, fill: C.mint}, g); T(g, 0, 16, '$', 46, C.navy, 800); return g; });
  const cal = S('g', {opacity: 0}, svg); rect(cal, -104, -96, 208, 192, 24, C.panel, C.line, 5); rect(cal, -104, -96, 208, 58, 24, C.y); rect(cal, -104, -62, 208, 24, 0, C.y);
  T(cal, 0, -54, 'MONTH', 30, C.navy, 800); const mN = T(cal, 0, 66, '1', 110, '#fff', 800);
  return u => {
   pop(A_.g, ax, y, u, s.leftAt); pop(B_.g, bx, y, u, s.rightAt); drawOn(pU, u, s.workAt, .7); drawOn(pL, u, s.payAt, .7); fadeIn(tU, u, s.workAt + .3); fadeIn(tL, u, s.payAt + .3);
   work.forEach((t, k) => { const f = u < s.workAt ? -1 : ((u - s.workAt) / s.period + k / 3) % 1; op(t.g, f < 0 ? 0 : Math.sin(Math.PI * f) * 3); if (f >= 0) { const p = ptU(f); at(t.g, p.x, p.y); } });
   coins.forEach((g, k) => { const f = u < s.payAt ? -1 : ((u - s.payAt) / s.period + k / 3) % 1; op(g, f < 0 ? 0 : Math.sin(Math.PI * f) * 3); if (f >= 0) { const p = ptL(f); at(g, p.x, p.y); } });
   const w = u < s.payAt ? 0 : (u - s.payAt) / s.period, m = Math.floor(w), f = w - m, p = clamp((u - s.calAt) / .4);
   mN.textContent = String(m + 1); at(cal, mx, y, (p <= 0 ? .001 : back(p)) * (1 + (m > 0 ? .14 * Math.max(0, 1 - f * 5) : 0))); op(cal, (u - s.calAt) / .1);
  };
 };

 // one sale goes back to zero; monthly clients stack
 V.stackchart = (box, s) => {
  const svg = vis(box, s), bx = i => 170 + i * 205, by = 700, bw = 165, H = 132, AH = 270;
  line(svg, `M120 ${by} H1400`, C.line, 6); for (let i = 0; i < 6; i++) T(svg, bx(i) + bw / 2, by + 50, 'Month ' + (i + 1), 28, C.sky, 600);
  const legend = (fill, str) => { const g = S('g', {opacity: 0}, svg); rect(g, 130, 150, 36, 36, 8, fill); T(g, 182, 180, str, 36, '#fff', 700, 'start'); return g; };
  const legA = legend(C.amber, s.labelA), legB = legend(C.mint, s.labelB), gA = S('g', {}, svg), gB = S('g', {}, svg);
  const bar = i => rect(gA, bx(i), by, bw, 0, 12, C.amber), a1 = bar(0), a2 = bar(2), z1 = TG(gA, '$0', 72, C.coral), z2 = TG(gA, '$0', 72, C.coral);
  const zig = dline(gA, `M${bx(0) + bw / 2} ${by - AH} L${bx(1) + bw / 2} ${by - 8} L${bx(2) + bw / 2} ${by - AH} L${bx(3) + bw / 2} ${by - 8}`, C.coral, 6);
  const cols = [C.mint, C.y, C.lilac], blocks = [];
  cols.forEach((c, k) => { for (let i = k; i < 6; i++) { const g = S('g', {opacity: 0}, gB); rect(g, -bw / 2, -H / 2 + 4, bw, H - 8, 12, c); if (i === k) T(g, 0, 12, 'Client ' + (k + 1), 34, C.navy, 800); blocks.push({g, x: bx(i) + bw / 2, y: by - H / 2 - k * H, k, i}); } });
  const stair = dline(svg, `M${bx(0)} ${by - H - 20} H${bx(1) - 20} V${by - 2 * H - 20} H${bx(2) - 20} V${by - 3 * H - 20} H${bx(5) + bw + 20}`, '#fff', 6);
  const when = b => b.k === 0 ? (b.i === 0 ? s.agencyAt + .5 : b.i === 1 ? s.nextAt : s.afterAt + (b.i - 2) * .22) : b.k === 1 ? s.stackAt + (b.i - 1) * .1 : s.thirdAt + (b.i - 2) * .1;
  return u => {
   const grow = (n, t0) => { const h = AH * out3((u - t0) / .45); n.setAttribute('height', h.toFixed(1)); n.setAttribute('y', (by - h).toFixed(1)); };
   grow(a1, s.sellAt); grow(a2, s.againAt); pop(z1, bx(1) + bw / 2, by - 60, u, s.zeroAt); pop(z2, bx(3) + bw / 2, by - 60, u, s.againAt + 1.3);
   zig.setAttribute('stroke-dashoffset', (1 - (out3((u - s.sellAt) / .4) * .01 + clamp((u - s.zeroAt) / .5) * .33 + clamp((u - s.againAt) / .5) * .33 + clamp((u - s.againAt - 1.3) / .5) * .33)).toFixed(4));
   const fa = 1 - clamp((u - s.agencyAt) / .4); op(gA, fa); op(legA, Math.min(clamp((u - .2) / .3), fa)); fadeIn(legB, u, s.agencyAt + .3);
   blocks.forEach(b => { const t0 = when(b), p = out3((u - t0) / .4); at(b.g, b.x, b.y - (1 - p) * 70); op(b.g, (u - t0) / .15); });
   drawOn(stair, u, s.realAt, 1.2);
  };
 };

 // the trap: round and round, and never a conversation
 V.trap = (box, s) => {
  const svg = vis(box, s), cx = 470, cy = 470, R = 245, ang = [-90, 0, 90, 180];
  S('circle', {cx, cy, r: R, fill: 'none', stroke: C.dim, 'stroke-width': 12}, svg);
  const trail = Array.from({length: 8}, (_, k) => S('circle', {r: 17 - k * 1.7, fill: C.y, opacity: 0}, svg));
  const st = s.steps.map((x, i) => { const a = ang[i] * Math.PI / 180; return {t: token(svg, x.icon, x.t, {r: 66, size: 30}), x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), at: x.at}; });
  const ready = T(svg, cx, cy + 20, s.ready, 60, '#fff', 800), lap = TG(svg, '', 76, C.y), again = T(svg, cx, cy + 74, s.again, 34, C.sky, 600);
  line(svg, `M${cx + R + 80} 450 H1040`, C.dim, 6, {'stroke-dasharray': '4 22'}); const cut = icon(svg, 'x', 60, C.coral, 12); cut.setAttribute('opacity', 0);
  const own = token(svg, 'shop', s.owner.t, {r: 84, size: 34, color: C.coral}), never = T(svg, 1150, 624, s.owner.sub, 30, C.coral, 700);
  const t = st.map(x => x.at), last = t[3];
  const A_ = v => { if (v <= t[0]) return -90 - (t[0] - v) * 140; for (let i = 0; i < 3; i++) if (v <= t[i + 1]) return ang[i] + 90 * io((v - t[i]) / (t[i + 1] - t[i])); const w = v - last; return 180 + 360 * (w / 1.5 + .07 * w * w); };
  return u => {
   st.forEach((x, i) => { pop(x.t.g, x.x, x.y, u, .25 + i * .12); if (u < x.at) x.t.g.setAttribute('opacity', (clamp((u - .25 - i * .12) / .15) * .3).toFixed(3)); x.t.ring.setAttribute('stroke', u >= x.at ? C.y : C.line); });
   op(ready, Math.min(clamp((u - .5) / .3), u < last ? 1 : 0) * (.7 + .3 * Math.sin(u * 4)));
   trail.forEach((d, k) => { const a = A_(u - k * .035) * Math.PI / 180; d.setAttribute('cx', (cx + R * Math.cos(a)).toFixed(1)); d.setAttribute('cy', (cy + R * Math.sin(a)).toFixed(1)); op(d, u < t[0] - .55 ? 0 : (1 - k / 8) * .95); });
   const laps = u < last ? 0 : Math.floor((A_(u) + 90) / 360); lap.t.textContent = 'Lap ' + (laps + 1); at(lap, cx, cy - 14); op(lap, laps >= 1 ? 1 : 0); op(again, laps >= 2 ? 1 : 0);
   pop(own.g, 1150, 450, u, s.owner.at); fadeIn(never, u, s.owner.at + .5); pop(cut, 900, 450, u, s.owner.at + .3);
  };
 };

 // what an owner wants: not a genius, a fix for the problem they have right now
 V.problem = (box, s) => {
  const svg = vis(box, s), cap = token(svg, 'grad', s.smart, {r: 104, size: 36}), xx = dline(svg, 'M650 300 L850 500 M850 300 L650 500', C.coral, 16);
  const ph = () => { const g = S('g', {opacity: 0}, svg); rect(g, -150, -270, 300, 540, 40, C.deep, C.line, 6); rect(g, -40, -252, 80, 12, 6, C.dim); return g; }, A_ = ph(), B_ = ph();
  S('circle', {cx: -96, cy: -188, r: 24, fill: C.dim}, A_); rect(A_, -60, -198, 130, 20, 10, C.dim); rect(A_, -124, -146, 248, 196, 14, C.panel, C.dim, 3); at(icon(A_, 'post', 96, C.dim, 5), 0, -48);
  at(icon(A_, 'heart', 40, C.dim, 8), -100, 92); T(A_, -66, 105, '0', 36, C.dim, 700, 'start'); at(icon(A_, 'chat', 40, C.dim, 8), 30, 92); T(A_, 64, 105, '0', 36, C.dim, 700, 'start');
  const pill = (g, y, fill, str, ink = C.navy, dash) => { const k = S('g', {opacity: 0}, g); rect(k, -122, y, 244, 68, 18, dash ? 'none' : fill, dash ? fill : null, 4, dash ? {'stroke-dasharray': '10 10'} : null); T(k, 0, y + 45, str, 32, ink, 800); return k; };
  const dead = pill(A_, 150, C.coral, s.dead), rings = [0, 1, 2].map(() => S('circle', {cx: 0, cy: -110, r: 40, fill: 'none', stroke: C.y, 'stroke-width': 5, opacity: 0}, B_)), call = icon(B_, 'call', 116, C.y, 6);
  const miss = pill(B_, 20, C.coral, s.missed), nor = pill(B_, 112, C.sky, s.noreply, C.sky, true), fix = pill(B_, 112, C.mint, s.fixed);
  const halo = rect(B_, -162, -282, 324, 564, 48, null, C.y, 8, {opacity: 0}), wr = token(svg, 'wrench', s.fix, {r: 72, size: 30, color: C.y, ink: C.y});
  return u => {
   const gone = clamp((s.nowAt - u) / .3); pop(cap.g, 750, 400, u, .1); cap.g.setAttribute('opacity', Math.min(clamp((u - .1) / .1), gone).toFixed(3)); drawOn(xx, u, s.smartAt, .4); op(xx, gone);
   [[A_, 440], [B_, 1060]].forEach(([g, x], k) => { const p = out3((u - s.nowAt - k * .15) / .5); at(g, x, 470 + (1 - p) * 90); op(g, p * (k === 0 && u >= s.fixAt ? lerp(1, .45, clamp((u - s.fixAt) / .4)) : 1)); });
   op(dead, (u - s.deadAt) / .25); const r = u >= s.ringAt && u < s.ringAt + 1.5; at(call, r ? Math.sin(u * 42) * 5 : 0, -110, 1, r ? Math.sin(u * 42) * 9 : 0);
   rings.forEach((c, k) => { const f = ((u - s.ringAt) / .9 + k / 3) % 1; c.setAttribute('r', Math.max(1, 40 + f * 80).toFixed(1)); op(c, r ? 1 - f : 0); });
   op(miss, (u - s.ringAt - 1.4) / .25); op(nor, Math.min((u - s.ringAt - 1.9) / .25, u >= s.fixAt + .5 ? 0 : 1)); op(fix, (u - s.fixAt - .5) / .3); op(halo, (u - s.fixAt - .5) / .3); pop(wr.g, 750, 430, u, s.fixAt);
  };
 };

 // my rule: not everything. One problem, one kind of business, real people early.
 V.rule = (box, s) => {
  const svg = vis(box, s), tiles = [], pick = 13;
  for (let i = 0; i < 30; i++) tiles.push(rect(svg, 140 + (i % 10) * 123, 150 + Math.floor(i / 10) * 66, 108, 50, 12, C.dim, null, 0, {opacity: 0}));
  const hook = dline(svg, `M${140 + 3 * 123 + 54} 268 C${140 + 3 * 123 + 54} 360 320 360 320 446`, C.y, 5);
  const toks = s.picks.map(p => token(svg, p.icon, p.t, {r: 92, size: 34})), xs = [320, 750, 1160];
  const prog = S('circle', {cx: xs[2], cy: 560, r: 108, fill: 'none', stroke: C.y, 'stroke-width': 9, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, transform: `rotate(-90 ${xs[2]} 560)`}, svg), sub = T(svg, xs[2], 742, s.early.t, 30, C.amber, 700);
  return u => {
   tiles.forEach((t, i) => { const a = clamp((u - .1 - rnd(i) * .5) / .2), dimmed = lerp(1, .25, clamp((u - s.everyAt) / .4)); op(t, a * (i === pick && u >= s.picks[0].at - .3 ? 1 : dimmed)); t.setAttribute('fill', i === pick && u >= s.picks[0].at - .3 ? C.y : C.dim); });
   drawOn(hook, u, s.picks[0].at - .3, .4); toks.forEach((t, i) => { pop(t.g, xs[i], 560, u, s.picks[i].at); t.ring.setAttribute('stroke', u >= s.picks[i].at && (i === 2 || u < s.picks[i + 1].at) ? C.y : C.line); });
   prog.setAttribute('stroke-dashoffset', (1 - .6 * out3((u - s.early.at) / .8)).toFixed(4)); fadeIn(sub, u, s.early.at);
  };
 };

 // one problem + one kind of business = your offer and your niche
 V.offerniche = (box, s) => {
  const svg = vis(box, s), xs = [430, 1070], y = 400, link = dline(svg, `M${xs[0] + 156} ${y} H${xs[1] - 156}`, C.y, 8), plus = TG(svg, '+', 110, C.y);
  const sides = s.sides.map((d, i) => { const t = token(svg, d.icon, '', {r: 150, isw: 5}), a = T(svg, xs[i], y + 226, d.t, 46, '#fff', 700), g = S('g', {opacity: 0}, svg); rect(g, -190, -44, 380, 88, 22, C.y); T(g, 0, 17, d.name, 50, C.navy, 800); return {t, a, g, at: d.at}; });
  return u => { sides.forEach((d, i) => { pop(d.t.g, xs[i], y, u, d.at); const m = clamp((u - s.meanAt - i * .5) / .3); op(d.a, Math.min(clamp((u - d.at - .2) / .3), 1 - m)); pop(d.g, xs[i], y + 214, u, s.meanAt + i * .5); d.t.ring.setAttribute('stroke', m > 0 ? C.y : C.line); }); drawOn(link, u, sides[1].at + .2, .4); pop(plus, 750, y - 6, u, sides[1].at + .3); };
 };

 // the whole menu, and one person trying to juggle it
 V.menu = (box, s) => {
  const svg = vis(box, s), X = 110, Y = 130, W = 520, sheet = S('g', {opacity: 0}, svg); rect(sheet, X, Y, W, 690, 18, C.paper, C.navy, 4); T(sheet, X + W / 2, Y + 72, s.head, 48, C.navy, 800); line(sheet, `M${X + 60} ${Y + 96} H${X + W - 60}`, C.navy, 4);
  const rows = s.items.map((it, i) => { const g = S('g', {opacity: 0}, sheet), y = Y + 144 + i * 56; at(icon(g, it.icon, 38, C.navy, 9), X + 66, y - 12); T(g, X + 106, y, it.t, 34, C.navy, 700, 'start'); line(g, `M${X + 330} ${y - 4} H${X + W - 50}`, '#9aa7b4', 3, {'stroke-dasharray': '2 12'}); return {g, at: it.at}; });
  const me = token(svg, 'person', s.one.t, {r: 84, size: 36}), balls = s.items.map(it => tile(svg, it.icon, {w: 76, h: 76, rx: 38, size: 44, fill: C.navy, color: C.y, ink: C.y, isw: 8})), q = [0, 1, 2].map(() => TG(svg, '?', 110, C.coral));
  const px = 1010, n = balls.length;
  return u => {
   fadeIn(sheet, u, .05, .25); rows.forEach(r => { const p = out3((u - r.at) / .3); op(r.g, p); r.g.setAttribute('transform', `translate(${((1 - p) * -24).toFixed(1)},0)`); });
   pop(me.g, px, 570, u, s.one.at); const live = Math.round(lerp(4, n, clamp((u - s.one.at) / Math.max(.1, s.tenAt - s.one.at)))), fall = Math.max(0, u - s.explainAt);
   balls.forEach((b, k) => { const on = u >= s.one.at + .3 && k < live, f = (u * .55 + k / n) % 1, x = px + lerp(-250, 250, f) + (fall ? (k - n / 2) * 30 * fall : 0), y = 470 - 310 * Math.sin(Math.PI * f) + 700 * fall * fall; at(b.g, x, Math.min(y, 780), 1, u * 140 + k * 40); op(b.g, on ? Math.min(1, Math.sin(Math.PI * f) * 6) * (1 - clamp(fall / 1.2) * .6) : 0); });
   q.forEach((g, k) => pop(g, px - 110 + k * 110, 300 - (k === 1 ? 50 : 0), u, s.explainAt + .25 + k * .15));
  };
 };

 // one thing, in one sentence: content, the people who respond, leads, booked appointments
 V.sentence = (box, s) => {
  const svg = vis(box, s), dots = Array.from({length: 10}, () => S('circle', {r: 26, fill: C.navy, stroke: C.y, 'stroke-width': 4, opacity: 0}, svg));
  const one = S('g', {opacity: 0}, svg); S('circle', {r: 120, fill: C.y}, one); T(one, 0, 56, '1', 170, C.navy, 800); const oneT = T(svg, 750, 600, s.one, 48, '#fff', 700);
  const xs = [230, 580, 930, 1270], y = 330, arrows = [0, 1, 2].map(i => dline(svg, `M${xs[i] + 120} ${y} H${xs[i + 1] - 128} m-22 -18 l22 18 l-22 18`, C.y, 7));
  const g0 = S('g', {opacity: 0}, svg); [-1, 0, 1].forEach(k => { const t = tile(g0, 'post', {w: 120, h: 120, size: 78}); at(t.g, k * 44, k * -16, 1, k * 9); op(t.g, 1); });
  const g1 = S('g', {opacity: 0}, svg); [[-64, 10, 'heart'], [0, -24, 'chat'], [64, 10, 'heart']].forEach(([x, yy, ic]) => { const t = token(g1, 'person', '', {r: 44}); at(t.g, x, yy + 30); op(t.g, 1); at(icon(g1, ic, 40, C.coral, 9), x + 30, yy - 30); });
  const g2 = S('g', {opacity: 0}, svg); rect(g2, -100, -70, 200, 140, 18, C.panel, C.mint, 5); S('circle', {cx: -52, cy: -12, r: 26, fill: C.mint}, g2); line(g2, 'M-8 -28 H70 M-8 4 H50 M-70 44 H70', C.mint, 8);
  const g3 = S('g', {opacity: 0}, svg); rect(g3, -100, -90, 200, 180, 20, C.panel, C.y, 5); rect(g3, -100, -90, 200, 50, 20, C.y); line(g3, 'M-44 26 L-12 58 L50 -8', C.mint, 16);
  const gs = [g0, g1, g2, g3], labs = s.labels.map((t, i) => T(svg, xs[i], y + 160, t, 36, i > 1 ? C.y : '#fff', 700));
  const l1 = T(svg, 750, 650, '', 42, '#fff', 700), l2 = T(svg, 750, 712, '', 42, '#fff', 700); l1.textContent = s.line1; l2.setAttribute('xml:space', 'preserve'); s.line2.forEach(([str, hot]) => { const sp = S('tspan', hot ? {fill: C.y} : {}, l2); sp.textContent = str; });
  return u => {
   const g = clamp((s.at[0] - .5 - u) / .35), merge = io((u - s.oneAt) / .6);
   dots.forEach((d, k) => { const a = k / 10 * Math.PI * 2 + u * .8, r = lerp(300, 0, merge); d.setAttribute('cx', (750 + r * Math.cos(a)).toFixed(1)); d.setAttribute('cy', (360 + r * .62 * Math.sin(a)).toFixed(1)); op(d, Math.min(clamp((u - k * .04) / .2), 1 - merge)); });
   pop(one, 750, 360, u, s.oneAt + .45); if (g < 1) op(one, g); op(oneT, Math.min(clamp((u - s.oneAt - .6) / .3), g));
   gs.forEach((n, i) => { pop(n, xs[i], y, u, s.at[i]); fadeIn(labs[i], u, s.at[i] + .15); if (i) drawOn(arrows[i - 1], u, s.at[i] - .35, .35); });
   fadeIn(l1, u, s.at[0]); fadeIn(l2, u, s.at[1]);
  };
 };

 // not posts: the phone ringing and appointments on the calendar
 V.ring = (box, s) => {
  const svg = vis(box, s), y = 420, xs = [260, 750, 1220];
  const path = dline(svg, `M${xs[0] + 120} ${y} H${xs[1] - 150} m-22 -18 l22 18 l-22 18 M${xs[1] + 150} ${y} H${xs[2] - 160} m-22 -18 l22 18 l-22 18`, C.y, 7);
  const post = tile(svg, 'post', {w: 200, h: 200, size: 130, rx: 24}), strike = dline(svg, `M${xs[0] - 130} ${y + 130} L${xs[0] + 130} ${y - 130}`, C.coral, 14), lp = T(svg, xs[0], y + 170, s.labels[0], 38, '#fff', 700);
  const ph = S('g', {opacity: 0}, svg), rings = [0, 1, 2].map(() => S('circle', {r: 60, fill: 'none', stroke: C.y, 'stroke-width': 6, opacity: 0}, ph)); rect(ph, -86, -150, 172, 300, 30, C.deep, C.line, 6); const call = icon(ph, 'call', 96, C.y, 7), lr = T(svg, xs[1], y + 216, s.labels[1], 38, C.y, 700);
  const cal = S('g', {opacity: 0}, svg); rect(cal, -140, -130, 280, 260, 22, C.panel, C.line, 5); rect(cal, -140, -130, 280, 54, 22, C.line); rect(cal, -140, -98, 280, 22, 0, C.line);
  const slots = []; for (let i = 0; i < 9; i++) slots.push(rect(cal, -118 + (i % 3) * 82, -56 + Math.floor(i / 3) * 60, 72, 48, 10, C.deep)); const lc = T(svg, xs[2], y + 186, s.labels[2], 38, C.mint, 700), order = [4, 1, 6, 8, 3];
  return u => {
   pop(post.g, xs[0], y, u, .1); fadeIn(lp, u, .3); drawOn(strike, u, s.notAt, .35); const back_ = clamp((u - s.howAt) / .4); op(strike, 1 - back_); post.box.setAttribute('stroke', back_ > 0 ? C.y : C.line);
   const pp = out3((u - s.ringAt + .4) / .4), ringing = u >= s.ringAt; at(ph, xs[1] + (ringing ? Math.sin(u * 44) * 4 : 0), y + (1 - pp) * 60, 1, ringing ? Math.sin(u * 44) * 5 : 0); op(ph, pp); fadeIn(lr, u, s.ringAt);
   rings.forEach((c, k) => { const f = ((u - s.ringAt) / 1.1 + k / 3) % 1; c.setAttribute('r', Math.max(1, 70 + f * 150).toFixed(1)); op(c, ringing ? (1 - f) * .9 : 0); });
   pop(cal, xs[2], y, u, s.calAt - .35); fadeIn(lc, u, s.calAt); slots.forEach((r, i) => { const k = order.indexOf(i); r.setAttribute('fill', k >= 0 && u >= s.calAt + k * .28 ? C.mint : C.deep); });
   drawOn(path, u, s.howAt, .7);
  };
 };

 // three pieces working together
 V.pieces = (box, s) => {
  const svg = vis(box, s), PX = [70, 510, 950], PY = 160, PW = 400, PH = 540, cols = [C.mint, C.y, C.lilac];
  const panes = s.panes.map((p, i) => { const g = S('g', {}, svg), fr = rect(g, PX[i], PY, PW, PH, 26, C.panel, C.line, 5); S('circle', {cx: PX[i] + 52, cy: PY + 54, r: 30, fill: cols[i]}, g); T(g, PX[i] + 52, PY + 68, String(i + 1), 40, C.navy, 800); T(g, PX[i] + 98, PY + 68, p.t, 40, '#fff', 800, 'start'); return {g, fr, at: p.at}; });
  const pipes = [0, 1].map(i => { line(svg, `M${PX[i] + PW + 4} ${PY + PH / 2} H${PX[i + 1] - 4}`, C.y, 8); return S('circle', {r: 10, fill: '#fff5a3', opacity: 0}, svg); });
  // pane 1: a week of posts landing
  const g1 = panes[0].g, days = ['M', 'T', 'W', 'T', 'F'], posts = []; days.forEach((d, k) => T(g1, PX[0] + 62 + k * 69, PY + 150, d, 30, C.sky, 700));
  for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { const t = tile(g1, 'post', {w: 58, h: 58, size: 40, rx: 10, fill: C.navy, color: cols[0], ink: cols[0], isw: 9}); posts.push({t, x: PX[0] + 62 + k * 69, y: PY + 210 + r * 78, n: r * 5 + k}); }
  const live = S('g', {opacity: 0}, g1); rect(live, PX[0] + 100, PY + 448, 200, 58, 29, cols[0]); T(live, PX[0] + 200, PY + 488, s.live, 30, C.navy, 800);
  // pane 2: a comment gets a message back, and a like becomes a lead
  const g2 = panes[1].g, cx2 = PX[1] + PW / 2, c1 = tile(g2, 'post', {w: 110, h: 100, size: 66}), cm = tile(g2, 'chat', {w: 100, h: 84, size: 56, color: C.coral, ink: C.coral}), dn = dline(g2, `M${cx2} ${PY + 232} V${PY + 286} m-16 -18 l16 18 l16 -18`, C.y, 6);
  const msg = S('g', {opacity: 0}, g2); rect(msg, -150, -42, 300, 84, 22, C.navy, C.y, 5); at(icon(msg, 'bolt', 46, C.y, 8), -108, 0); line(msg, 'M-66 -14 H112 M-66 16 H60', C.y, 8);
  const hrt = icon(g2, 'heart', 70, C.coral, 7), swap = dline(g2, `M${cx2 - 58} ${PY + 448} H${cx2 + 22} m-18 -16 l18 16 l-18 16`, C.sky, 6), lead = S('g', {opacity: 0}, g2); rect(lead, -64, -46, 128, 92, 14, C.navy, C.mint, 5); S('circle', {cx: -30, cy: -8, r: 16, fill: C.mint}, lead); line(lead, 'M0 -18 H40 M0 6 H30 M-44 28 H44', C.mint, 7);
  // pane 3: answered fast, booked, and it runs by itself
  const g3 = panes[2].g, cx3 = PX[2] + PW / 2, ld = S('g', {opacity: 0}, g3); rect(ld, -64, -46, 128, 92, 14, C.navy, C.mint, 5); S('circle', {cx: -30, cy: -8, r: 16, fill: C.mint}, ld); line(ld, 'M0 -18 H40 M0 6 H30 M-44 28 H44', C.mint, 7);
  const fast = dline(g3, `M${cx3} ${PY + 232} V${PY + 286} m-16 -18 l16 18 l16 -18`, C.y, 6), bolt = icon(g3, 'bolt', 54, C.y, 8), bk = S('g', {opacity: 0}, g3); rect(bk, -90, -80, 180, 160, 18, C.navy, cols[2], 5); rect(bk, -90, -80, 180, 44, 18, cols[2]); const ck = dline(bk, 'M-40 22 L-10 52 L46 -6', C.mint, 14);
  const gear = icon(g3, 'gear', 70, C.sky, 6); gear.setAttribute('opacity', 0);
  return u => {
   panes.forEach((p, i) => { const on = u >= p.at - .2, cur = on && (i === 2 || u < panes[i + 1].at - .2); op(p.g, on ? 1 : .32); p.fr.setAttribute('stroke', cur ? cols[i] : C.line); });
   pipes.forEach((d, i) => { const t0 = panes[i + 1].at - .5, f = u < t0 ? -1 : ((u - t0) / 1.2) % 1; op(d, f < 0 ? 0 : Math.sin(Math.PI * f) * 2); d.setAttribute('cx', (PX[i] + PW + 4 + (f < 0 ? 0 : f) * 36).toFixed(1)); d.setAttribute('cy', PY + PH / 2); });
   posts.forEach(p => { const t0 = panes[0].at + .7 + p.n * .32, q = out3((u - t0) / .3); at(p.t.g, p.x, p.y - (1 - q) * 40); op(p.t.g, (u - t0) / .12); }); const lv = (u - s.aliveAt) / .3; op(live, clamp(lv) * (.75 + .25 * Math.sin(u * 5)));
   pop(c1.g, cx2 - 70, PY + 170, u, panes[1].at + .1); pop(cm.g, cx2 + 78, PY + 180, u, s.commentAt); drawOn(dn, u, s.msgAt - .35, .3); pop(msg, cx2, PY + 340, u, s.msgAt);
   const sw = clamp((u - s.leadAt) / .4); pop(hrt, cx2 - 110, PY + 448, u, s.msgAt + .6); drawOn(swap, u, s.leadAt - .1, .3); pop(lead, cx2 + 100, PY + 448, u, s.leadAt + .15); if (sw > 0) op(hrt, 1 - sw * .65);
   pop(ld, cx3, PY + 170, u, panes[2].at + .1); drawOn(fast, u, s.fastAt - .2, .3); pop(bolt, cx3 + 64, PY + 258, u, s.fastAt); pop(bk, cx3 - 20, PY + 390, u, s.bookAt - .3); drawOn(ck, u, s.bookAt, .35);
   at(gear, cx3 + 130, PY + 460, 1, u * 70); op(gear, (u - s.selfAt) / .3);
  };
 };

 // one post to one appointment, on a phone
 V.salon = (box, s) => {
  const svg = vis(box, s), PX = 150, PY = 124, PW = 340, PH = 690, id = 'clip-' + Math.round(rnd(PX + s.at[0]) * 1e6);
  rect(svg, PX - 14, PY - 14, PW + 28, PH + 28, 54, C.deep, C.line, 6); const defs = S('defs', {}, svg), cp = S('clipPath', {id}, defs); rect(cp, PX, PY, PW, PH, 42); rect(svg, PX, PY, PW, PH, 42, '#f7f3ea');
  const scr = S('g', {'clip-path': `url(#${id})`}, svg), strip = S('g', {}, scr), page = i => S('g', {transform: `translate(${PX + i * PW},${PY})`}, strip), ink = C.navy;
  // screen 1: the post
  const a = page(0); S('circle', {cx: 44, cy: 52, r: 24, fill: C.lilac}, a); T(a, 82, 62, s.name, 30, ink, 800, 'start'); const tue = S('g', {}, a); rect(tue, PW - 106, 30, 84, 44, 22, ink); T(tue, PW - 64, 62, s.day, 26, '#fff', 800);
  rect(a, 16, 96, PW - 32, PW - 32, 20, '#e9c9ff'); [-1, 0, 1].forEach(k => at(icon(a, 'nail', 110, '#7a3fb0', 5, '#ffffff66'), PW / 2 + k * 86, 96 + (PW - 32) / 2 + (k ? 14 : -6), 1, k * 10));
  at(icon(a, 'heart', 40, ink, 8), 44, 436); at(icon(a, 'chat', 40, ink, 8), 100, 436);
  const cmt = S('g', {opacity: 0}, a); S('circle', {cx: 40, cy: 520, r: 22, fill: C.blue}, cmt); rect(cmt, 76, 486, 216, 70, 22, '#e3e8ef'); const cmtT = T(cmt, 96, 532, '', 32, ink, 800, 'start');
  // screen 2: the message back
  const b = page(1); S('circle', {cx: 44, cy: 52, r: 24, fill: C.lilac}, b); T(b, 82, 62, s.name, 30, ink, 800, 'start'); line(b, `M0 92 H${PW}`, '#d9d4c7', 3);
  const bub = S('g', {opacity: 0}, b); rect(bub, 20, 120, 290, 330, 26, '#e3e8ef'); T(bub, 44, 170, s.priceHead, 30, ink, 800, 'start'); s.prices.forEach((p, k) => { T(bub, 44, 226 + k * 46, p[0], 26, ink, 600, 'start'); T(bub, 286, 226 + k * 46, p[1], 26, ink, 800, 'end'); });
  const btn = rect(bub, 44, 370, 242, 60, 30, C.y); T(bub, 165, 410, s.book, 28, ink, 800); const tap = S('circle', {cx: 165, cy: 400, r: 10, fill: 'none', stroke: ink, 'stroke-width': 5, opacity: 0}, b);
  const auto = S('g', {opacity: 0}, b); at(icon(auto, 'bolt', 30, '#7a6a00', 9), 40, 486); T(auto, 62, 496, s.auto, 24, '#6b6558', 700, 'start');
  // screen 3: the booking
  const c = page(2); T(c, PW / 2, 70, s.pick, 34, ink, 800); const dd = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, k) => { const r = rect(c, 16 + k * 63, 104, 56, 64, 14, '#e3e8ef'); T(c, 44 + k * 63, 146, d, 24, ink, 700); return r; });
  const sl = s.slots.map((t, k) => { const r = rect(c, 30, 204 + k * 84, PW - 60, 66, 18, '#e3e8ef'); T(c, PW / 2, 248 + k * 84, t, 30, ink, 700); return r; });
  const done = S('g', {opacity: 0}, c); rect(done, 24, 480, PW - 48, 120, 24, C.navy); line(done, 'M56 540 L76 560 L112 518', C.mint, 11); T(done, 132, 532, s.booked[0], 28, C.mint, 800, 'start'); T(done, 132, 570, s.booked[1], 30, '#fff', 800, 'start');
  // the four beats on a rail, and the owner who did nothing
  const RX = 690, ry = i => 210 + i * 150, rail = line(svg, `M${RX} ${ry(0)} V${ry(3)}`, C.dim, 8), fill = dline(svg, `M${RX} ${ry(0)} V${ry(3)}`, C.y, 8);
  const beats = s.beats.map((bt, i) => { const t = token(svg, bt.icon, '', {r: 46}); return {t, lab: T(svg, RX + 76, ry(i) + 14, bt.t, 38, '#fff', 700, 'start'), at: s.at[i]}; });
  const own = token(svg, 'person', s.owner.t, {r: 70, size: 32}), z = TG(svg, s.owner.sub, 34, C.amber), eq = S('g', {opacity: 0}, svg); rect(eq, -260, -46, 520, 92, 24, C.y); T(eq, 0, 15, s.equals, 40, C.navy, 800);
  return u => {
   const sc = io((u - s.at[2] + .25) / .45) + io((u - s.at[3] + .45) / .45); strip.setAttribute('transform', `translate(${(-sc * PW).toFixed(1)},0)`);
   op(cmt, (u - s.at[1]) / .2); cmtT.textContent = s.comment.slice(0, Math.round(clamp((u - s.at[1] - .1) / .5) * s.comment.length));
   const bp = out3((u - s.at[2]) / .35); op(bub, bp); bub.setAttribute('transform', `translate(0,${((1 - bp) * 30).toFixed(1)})`); fadeIn(auto, u, s.at[2] + .5);
   const tp = (u - s.at[3] + .75) / .4; tap.setAttribute('r', (10 + clamp(tp) * 50).toFixed(1)); op(tap, tp > 0 && tp < 1 ? 1 - tp : 0); btn.setAttribute('fill', tp > 0 ? C.amber : C.y);
   dd[3].setAttribute('fill', u >= s.at[3] ? C.y : '#e3e8ef'); sl[s.slotPick].setAttribute('fill', u >= s.at[3] + .45 ? C.y : '#e3e8ef'); const dp = out3((u - s.at[3] - .9) / .35); op(done, dp); done.setAttribute('transform', `translate(0,${((1 - dp) * 30).toFixed(1)})`);
   let prog = 0; beats.forEach((bt, i) => { pop(bt.t.g, RX, ry(i), u, bt.at - .1); fadeIn(bt.lab, u, bt.at); const on = u >= bt.at; bt.t.ring.setAttribute('stroke', on ? C.y : C.line); bt.t.ring.setAttribute('fill', on && i === 3 ? C.blue : C.panel); if (i && on) prog = (i - 1 + clamp((u - bt.at + .4) / .4)) / 3; });
   fill.setAttribute('stroke-dashoffset', (1 - clamp(prog)).toFixed(4)); pop(own.g, 1240, 300, u, s.owner.at); pop(z, 1240, 470, u, s.owner.at + .5); pop(eq, 1040, 760, u, s.equalsAt);
  };
 };

 // one kind of business, so every client makes the next one easier
 V.onekind = (box, s) => {
  const svg = vis(box, s), cx = 330, cy = 420, frame = rect(svg, cx - 170, cy - 170, 340, 340, 40, C.panel, C.line, 6), kinds = s.kinds.map(k => { const g = icon(svg, k, 190, '#fff', 5); g.setAttribute('opacity', 0); return g; });
  const q = TG(svg, '?', 230, C.y), tag = [s.week[0], s.week[1], s.one].map((t, i) => T(svg, cx, cy + 236, t, 40, i === 2 ? C.y : C.coral, 800)), strike = dline(svg, `M${cx - 150} ${cy + 150} L${cx + 150} ${cy - 150}`, C.coral, 14);
  const bars = s.learn.map((l, i) => { const y = 250 + i * 118; T(svg, 640, y - 22, l.t, 36, '#fff', 700, 'start'); rect(svg, 640, y, 700, 34, 17, C.deep, C.dim, 3); return {f: rect(svg, 640, y, 0, 34, 17, [C.mint, C.y, C.lilac][i]), at: l.at}; });
  const ez = S('g', {}, svg), steps = [0, 1, 2, 3].map(k => { const h = 150 - k * 38, r = rect(ez, 640 + k * 150, 760 - h, 124, h, 12, C.blue, null, 0, {opacity: 0}); return r; }), ezT = T(svg, 1250, 660, s.easier.t, 34, C.mint, 700, 'start'); ezT.setAttribute('x', 640); ezT.setAttribute('y', 590);
  return u => {
   const locked = u >= s.oneAt, idx = u < s.gymAt ? Math.floor(u / .16) % kinds.length : u < s.lawAt ? 0 : 1; kinds.forEach((g, i) => { at(g, cx, cy); op(g, !locked && i === idx ? 1 : 0); });
   pop(q, cx, cy - 6, u, s.oneAt); frame.setAttribute('stroke', locked ? C.y : u >= s.gymAt ? C.coral : C.line); drawOn(strike, u, s.lawAt + .5, .3); op(strike, locked ? 0 : 1);
   tag.forEach((t, i) => op(t, (i === 0 && u >= s.gymAt && u < s.lawAt) || (i === 1 && u >= s.lawAt && !locked) || (i === 2 && locked) ? 1 : 0));
   bars.forEach(b => b.f.setAttribute('width', (700 * out3((u - b.at) / 1.1)).toFixed(1))); fadeIn(ezT, u, s.easier.at); steps.forEach((r, k) => op(r, (u - s.easier.at - k * .22) / .25));
  };
 };
})();
