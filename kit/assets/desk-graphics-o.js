/* Operator Desk v5 kit. Part of the Operator Desk kit.
   Opening graphics (window.EPV): zero (the number hits on the first word), race (the goal counter), fall (the risk). */
/* The opening: three full-frame graphics built to hold the first seconds.
   zero  the number slams down to $0 on the first word
   race  the goal: the counter climbs from $0 to $10,000 along a rising line
   fall  "or you're going to watch me not get there": the number drops back to $0
   Each returns draw(u), u = seconds since the graphic started. */
(() => {
 const {clamp, out3, io, back, lerp, rnd, S, C, T, TG, at, op, pop, fadeIn, line, dline, drawOn, rect, icon, token, vis, along} = window.EPK, V = window.EPV;
 const money = v => '$' + Math.round(v).toLocaleString('en-US');
 const spaced = (t, v) => { t.setAttribute('letter-spacing', v); return t; };

 V.zero = (box, s) => {
  const svg = vis(box, {}), world = S('g', {}, svg), hit = s.at;
  const glow = S('circle', {cx: 750, cy: 430, r: 520, fill: C.coral, opacity: 0}, world); glow.setAttribute('style', 'filter:blur(120px)');
  const rings = [0, 1, 2].map(i => S('circle', {cx: 750, cy: 430, r: 10, fill: 'none', stroke: i ? C.y : C.coral, 'stroke-width': 16 - i * 4, opacity: 0}, world));
  const shards = Array.from({length: 18}, (_, i) => { const a = i / 18 * Math.PI * 2 + rnd(i) * .4; return {n: line(world, 'M0 0 H60', i % 3 ? C.y : '#fff', 9, {opacity: 0}), a, v: 620 + rnd(i + 9) * 620}; });
  const num = S('g', {}, world), big = T(num, 0, 190, money(10000), 300, C.mint, 800);
  const tag = S('g', {opacity: 0}, world); rect(tag, 750 - 360, 44, 720, 78, 39, '#061120cc', C.y, 4); spaced(T(tag, 750, 97, s.tag.toUpperCase(), 34, C.y, 800), '4');
  const per = T(world, 750, 772, s.per, 96, C.sky, 700), bar = rect(world, 750, 800, 0, 12, 6, C.y);
  const flash = rect(svg, -500, -400, 2500, 1700, 0, '#fff', null, 0, {opacity: 0});
  return u => {
   const k = u - hit;
   if (k < 0) {        // the number tumbles down before the first word
    const p = clamp(u / Math.max(.04, hit)); big.textContent = money(10000 * Math.pow(1 - p, 2.2)); big.setAttribute('font-size', 300); big.setAttribute('fill', C.mint); big.setAttribute('y', 105);
    at(num, 750, 430 - (1 - p) * 60, .9 + p * .2); op(glow, 0); op(flash, 0); op(per, 0); op(tag, 0); bar.setAttribute('width', 0);
    rings.forEach(r => op(r, 0)); shards.forEach(sh => op(sh.n, 0)); world.setAttribute('transform', ''); return;
   }
   const slam = out3(k / .16), decay = Math.max(0, 1 - k / .55), sx = Math.sin(k * 95) * 22 * decay, sy = Math.cos(k * 83) * 16 * decay;
   big.textContent = '$0'; big.setAttribute('font-size', 560); big.setAttribute('fill', '#fff'); big.setAttribute('y', 196);
   at(num, 750, 430, lerp(2.5, 1, slam) * (1 + .035 * clamp(k / 2.5))); world.setAttribute('transform', `translate(${sx.toFixed(1)},${sy.toFixed(1)})`);
   op(flash, .85 - k * 5); op(glow, .5 * Math.max(0, 1 - k / 1.4) + .12);
   rings.forEach((r, i) => { const p = clamp((k - i * .09) / .8); r.setAttribute('r', (80 + out3(p) * (760 + i * 160)).toFixed(1)); op(r, p <= 0 ? 0 : (1 - p) * .9); });
   shards.forEach((sh, i) => { const p = out3(k / .6), d = 250 + sh.v * p; at(sh.n, 750 + Math.cos(sh.a) * d, 430 + Math.sin(sh.a) * d * .62, 1 - p * .5, sh.a * 180 / Math.PI); op(sh.n, k < .02 ? 0 : (1 - p) * 1.4); });
   op(tag, (k - .12) / .2); const pp = out3((u - s.perAt) / .3); op(per, pp); per.setAttribute('y', (772 + (1 - pp) * 26).toFixed(1));
   const bw = 520 * out3((u - s.perAt - .1) / .4); bar.setAttribute('x', (750 - bw / 2).toFixed(1)); bar.setAttribute('width', bw.toFixed(1));
  };
 };

 V.race = (box, s) => {
  const svg = vis(box, {}), d = 'M120 790 C420 780 640 700 860 520 C1010 398 1150 250 1400 120', pt = along(d);
  for (let i = 0; i < 6; i++) line(svg, `M120 ${790 - i * 130} H1420`, '#35587a66', 3);
  const area = S('path', {d: d + ' L1400 790 Z', fill: C.y, opacity: 0}, svg), base = line(svg, d, '#35587a', 8), arc = dline(svg, d, C.y, 14);
  const dots = [.25, .5, .75].map(f => { const p = pt(f), g = S('g', {opacity: 0}, svg); S('circle', {r: 15, fill: C.navy, stroke: C.y, 'stroke-width': 6}, g); return {g, f, p}; });
  const head = S('g', {opacity: 0}, svg); S('circle', {r: 44, fill: C.y, opacity: .28}, head); S('circle', {r: 20, fill: '#fff'}, head);
  const kick = spaced(T(svg, 110, 96, s.kicker.toUpperCase(), 36, C.y, 800, 'start'), '5');
  const num = T(svg, 104, 300, '$0', 220, '#fff', 800, 'start'), per = T(svg, 112, 368, s.per, 52, C.sky, 600, 'start');
  const flag = icon(svg, 'flag', 150, C.mint, 8), burst = [0, 1].map(i => S('circle', {cx: 1400, cy: 120, r: 10, fill: 'none', stroke: C.mint, 'stroke-width': 10 - i * 4, opacity: 0}, svg));
  const chips = s.chips.map((c, i) => { const t = token(svg, c.icon, c.t, {r: 62, size: 36, color: c.strike ? C.coral : C.y, fill: C.navy}); if (c.strike) line(t.g, 'M-50 50 L50 -50', C.coral, 10); return {t, x: 180 + i * 230, at: c.at}; });
  return u => {
   const p = io((u - s.toAt) / s.span), v = 10000 * p, q = pt(p), done = p >= 1;
   num.textContent = money(Math.round(v / 50) * 50); num.setAttribute('fill', done ? C.mint : '#fff'); num.setAttribute('font-size', (220 * (1 + .08 * Math.max(0, 1 - Math.abs(u - s.toAt - s.span) / .25))).toFixed(1));
   arc.setAttribute('stroke-dashoffset', (1 - p).toFixed(4)); op(area, p * .1); op(head, p > 0 && !done ? 1 : 0); at(head, q.x, q.y, 1 + .2 * Math.sin(u * 22));
   dots.forEach(k => { pop(k.g, k.p.x, k.p.y, u, s.toAt + s.span * k.f * .92); });
   pop(flag, 1400 + 36, 120 - 56, u, s.toAt + s.span); burst.forEach((b, i) => { const e = clamp((u - s.toAt - s.span - i * .12) / .7); b.setAttribute('r', (20 + out3(e) * 220).toFixed(1)); op(b, e <= 0 ? 0 : 1 - e); });
   op(kick, u / .2); op(per, u / .2); chips.forEach(c => pop(c.t.g, c.x, 478, u, c.at));
   const idle = u < s.toAt ? 1 + .03 * Math.sin(u * 7) : 1; num.setAttribute('transform', `translate(104,300) scale(${idle.toFixed(4)}) translate(-104,-300)`);
  };
 };

 V.fall = (box, s) => {
  const svg = vis(box, {}), g = S('g', {}, svg), num = T(g, 0, 110, money(10000), 300, C.mint, 800);
  const cracks = ['M-380 -150 L-250 -20 L-300 60 L-170 190', 'M120 -190 L60 -60 L150 30 L80 200', 'M420 -120 L330 0 L400 110'].map(c => dline(g, c, C.navy, 12));
  const glow = S('circle', {cx: 750, cy: 430, r: 480, fill: C.coral, opacity: 0}, svg); glow.setAttribute('style', 'filter:blur(120px)');
  const q = TG(svg, '?', 380, C.coral);
  return u => {
   const k = u - s.notAt, pre = clamp(u / Math.max(.2, s.notAt));
   if (k < 0) {
    num.textContent = money(10000); num.setAttribute('fill', C.mint); at(g, 750 + Math.sin(u * 60) * 7 * pre, 430 + Math.cos(u * 53) * 5 * pre, 1 - .04 * pre, Math.sin(u * 40) * 1.2 * pre);
    cracks.forEach((c, i) => { drawOn(c, u, s.notAt * (.25 + i * .22), .22); op(c, 1); }); op(glow, 0); op(q, 0); num.setAttribute('font-size', 300); return;
   }
   const p = clamp(k / .45), drop = p * p;
   num.textContent = money(10000 * Math.pow(1 - clamp(k / .5), 2)); num.setAttribute('fill', k > .25 ? C.coral : '#fff');
   num.setAttribute('font-size', lerp(300, 440, out3(clamp((k - .3) / .3)))); at(g, 750 - 190 * drop, 430 + 70 * Math.sin(Math.PI * clamp(k / .6)) + 40 * out3(p), 1, -6 * out3(p));
   cracks.forEach(c => op(c, 1 - k * 5)); op(glow, .4 * clamp(k / .3)); pop(q, 1090, 440, u, s.notAt + .28, 1, .35);
  };
 };
})();
