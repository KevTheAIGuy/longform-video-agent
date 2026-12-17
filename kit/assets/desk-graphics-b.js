/* Operator Desk v5 kit. Part of the Operator Desk kit.
   Box graphics, set B (window.EPV), including channels (official logos into or out of one hub) and the data-driven cost card. */
/* Motion graphics for chapters 4 to 6 and the viewer's move. Canvas is the 1500x860 box.
   Keep clear of x > 1400 with y > 600: the corner presenter stands there. */
(() => {
 const {clamp, out3, io, back, lerp, rnd, el, S, C, T, TG, at, op, pop, fadeIn, line, dline, drawOn, rect, icon, token, tile, vis, along} = window.EPK, V = window.EPV;
 const money = n => '$' + Math.round(n).toLocaleString('en-US');

 // three ways to the same $10,000
 V.math = (box, s) => {
  const svg = vis(box, s), X = 400, W = 600, H = 118, ys = [240, 440, 640];
  // the question first: from $0 to $10,000 a month
  const intro = S('g', {}, svg), z = T(intro, 330, 480, '$0', 180, '#fff', 800), arrow = dline(intro, 'M500 425 H800 m-36 -32 l36 32 l-36 32', C.y, 13), goal = T(intro, 1130, 480, '$10,000', 150, C.mint, 800), mo = T(intro, 1130, 552, 'a month', 50, C.sky, 600), dep = T(intro, 750, 700, s.depends, 48, C.y, 700);
  const rows = s.rows.map((r, i) => {
   const g = S('g', {}, svg), y = ys[i], fr = rect(g, 50, y - 86, 1370, 172, 26, 'none', C.y, 5, {opacity: 0}); rect(g, 70, y - 52, 280, 104, 22, C.panel, C.line, 4); T(g, 210, y + 8, money(r.price), 60, '#fff', 800); T(g, 210, y + 40, 'a month', 24, C.sky, 600);
   const per = 10, nr = r.n / per, th = (H - (nr - 1) * 7) / nr, tw = (W - 9 * 8) / 10, cells = [];
   for (let k = 0; k < r.n; k++) cells.push(rect(g, X + (k % per) * (tw + 8), y - H / 2 + Math.floor(k / per) * (th + 7), tw, th, Math.min(10, th / 2), C.deep, C.dim, 2));
   const cnt = T(g, 1050, y - 16, '', 40, '#fff', 700, 'start'), tot = T(g, 1050, y + 44, '', 58, C.mint, 800, 'start'); return {g, fr, cells, cnt, tot, r};
  });
  return u => { op(intro, (s.rows[0].at - .45 - u) / .3); fadeIn(z, u, .15); drawOn(arrow, u, s.toAt - .5, .5); fadeIn(goal, u, s.toAt); fadeIn(mo, u, s.toAt + .2); fadeIn(dep, u, s.dependsAt); rows.forEach((row, i) => {
   const t0 = row.r.at, n = Math.round(clamp((u - t0) / .9) * row.r.n), p = out3((u - t0 + .3) / .35), dim = s.pickAt != null && u >= s.pickAt && i !== s.pick;
   row.g.setAttribute('transform', `translate(0,${((1 - p) * 24).toFixed(1)})`); op(row.g, p * (dim ? .38 : 1)); row.cells.forEach((c, k) => { c.setAttribute('fill', k < n ? C.mint : C.deep); c.setAttribute('stroke', k < n ? C.mint : C.dim); });
   row.cnt.textContent = n + ' client' + (n === 1 ? '' : 's'); row.tot.textContent = '= ' + money(n * row.r.price); op(row.fr, s.pickAt != null && i === s.pick ? (u - s.pickAt) / .25 : 0);
  }); };
 };

 const grid20 = (svg, x0, y0, w, h, gap) => Array.from({length: 20}, (_, i) => ({x: x0 + (i % 5) * (w + gap) + w / 2, y: y0 + Math.floor(i / 5) * (h + gap) + h / 2}));

 // the target: twenty empty seats
 V.twenty = (box, s) => {
  const svg = vis(box, s), pos = grid20(svg, 80, 170, 160, 128, 22), seats = pos.map(p => { const t = tile(svg, 'shop', {w: 160, h: 128, size: 76, fill: 'none', color: C.line, ink: C.dim}); t.box.setAttribute('stroke-dasharray', '12 10'); const lk = icon(t.g, 'loop', 34, C.sky, 9); at(lk, 56, -42); lk.setAttribute('opacity', 0); return {t, lk, ...p}; });
  const big = T(svg, 1210, 330, '0 / 20', 110, '#fff', 800), sub = T(svg, 1210, 386, s.signed, 36, C.sky, 600), stamp = S('g', {opacity: 0}, svg); rect(stamp, -170, -58, 340, 116, 20, 'none', C.y, 7); T(stamp, 0, -4, s.target[0], 46, C.y, 800); T(stamp, 0, 36, s.target[1], 30, C.y, 700);
  return u => {
   seats.forEach((st, i) => { pop(st.t.g, st.x, st.y, u, .1 + i * .035, 1, .3); const f = u >= s.findAt ? ((u - s.findAt) / .14) % 20 : -1, hot = f >= 0 && Math.floor(f) === i && u < s.keepAt; st.t.box.setAttribute('stroke', hot ? C.y : C.line); op(st.lk, (u - s.keepAt - i * .04) / .2); });
   const p = clamp((u - s.notAt) / .3); at(stamp, 1210, 520, p <= 0 ? .001 : lerp(1.6, 1, out3(p)), -7); op(stamp, p * 3); fadeIn(big, u, .3); fadeIn(sub, u, .5);
  };
 };

 // what twenty clients means: a wall of work
 V.load = (box, s) => {
  const svg = vis(box, s), pos = grid20(svg, 80, 150, 252, 142, 18), cells = pos.map((p, i) => {
   const g = S('g', {opacity: 0}, svg); rect(g, -126, -71, 252, 142, 16, C.panel, C.line, 4); const head = rect(g, -112, -58, 150, 20, 10, C.dim), av = S('circle', {cx: 96, cy: -48, r: 0, fill: C.coral}, g), n = T(g, 96, -39, '', 24, C.navy, 800), dots = [];
   for (let k = 0; k < 21; k++) dots.push({c: rect(g, -112 + (k % 7) * 27, -24 + Math.floor(k / 7) * 27, 20, 20, 5, C.deep), at: rnd(i * 31 + k) * 3.2});
   return {g, head, av, n, dots, ...p};
  });
  return u => cells.forEach((c, i) => {
   pop(c.g, c.x, c.y, u, .08 + i * .03, 1, .3); c.dots.forEach(d => d.c.setAttribute('fill', u >= s.contentAt + d.at ? C.mint : C.deep)); c.head.setAttribute('fill', u >= s.pagesAt + i * .06 ? C.y : C.dim);
   let k = 0; for (let j = 0; j < 9; j++) if (u >= s.leadsAt + rnd(i * 17 + j * 3) * 5.5) k++; const last = Math.max(0, ...Array.from({length: 9}, (_, j) => { const t = s.leadsAt + rnd(i * 17 + j * 3) * 5.5; return u >= t ? t : 0; }));
   c.av.setAttribute('r', k ? (17 * (1 + .5 * Math.max(0, 1 - (u - last) / .25))).toFixed(1) : 0); c.n.textContent = k ? String(k) : '';
  });
 };

 // an agency has a team. I have me, and AI.
 V.team = (box, s) => {
  const svg = vis(box, s), xs = i => 190 + i * 280, y0 = 360;
  const roles = s.roles.map((r, i) => { const t = token(svg, 'person', r.t, {r: 76, size: 32}), b = S('g', {}, t.g); S('circle', {cx: 58, cy: -58, r: 34, fill: C.y}, b); at(icon(b, r.icon, 38, C.navy, 9), 58, -58); return {t, at: r.at, b}; });
  const me = roles[2], meT = T(svg, 0, 0, s.me, 36, C.y, 800), eye = S('g', {opacity: 0}, svg); S('circle', {r: 38, fill: C.mint}, eye); icon(eye, 'eye', 46, C.navy, 9);
  const ai = S('g', {opacity: 0}, svg); rect(ai, -92, -92, 184, 184, 40, C.y); icon(ai, 'spark', 110, C.navy, 7); T(ai, 0, 142, s.ai, 36, C.y, 800);
  const belt = line(svg, 'M360 540 H930', C.dim, 10, {'stroke-dasharray': '2 26', opacity: 0}), drafts = s.drafts.map(d => ({t: tile(svg, d.icon, {w: 104, h: 88, size: 58, color: C.y, ink: C.y}), at: d.at}));
  return u => {
   const solo = io((u - s.soloAt) / .5), mv = io((u - s.meAt) / .6);
   roles.forEach((r, i) => { const mine = r === me, born = .2 + i * .1; pop(r.t.g, mine ? lerp(xs(i), 1080, mv) : xs(i), (mine ? lerp(y0, 540, mv) : y0) + (mine ? 0 : solo * 60), u, born); r.t.g.setAttribute('opacity', (clamp((u - born) / .15) * (u >= r.at ? 1 : .28) * (mine ? 1 : 1 - solo)).toFixed(3)); if (mine) { op(r.t.t, 1 - solo); op(r.b, 1 - clamp((u - s.checkAt) / .25)); } });
   meT.setAttribute('x', 1080); meT.setAttribute('y', 672); meT.textContent = u >= s.checkAt ? s.check : s.me; op(meT, mv); pop(eye, 1138, 482, u, s.checkAt);
   pop(ai, 250, 540, u, s.aiAt); fadeIn(belt, u, s.aiAt + .2); belt.setAttribute('stroke-dashoffset', (-u * 60).toFixed(1));
   drafts.forEach((d, k) => { const p = io((u - d.at) / .7); at(d.t.g, lerp(360, 900 - k * 122, p), 540 - Math.sin(Math.PI * p) * 30, .6 + .4 * p); op(d.t.g, (u - d.at) / .12); });
  };
 };

 // the software an agency runs on
 V.ghl = (box, s) => {
  const svg = vis(box, s), name = S('g', {opacity: 0}, svg), plate = rect(svg, 210, 420, 1080, 16, 8, C.y, null, 0, {opacity: 0}), sub = T(svg, 750, 496, s.sub, 42, C.sky, 600);
  S('image', {href: s.logo, x: -430, y: -95, width: 860, height: 190}, name);   // the official mark, as supplied (172 x 38)
  const feats = s.feats.map((f, i) => token(svg, f.icon, f.t, f.hot ? {r: 56, size: 28, color: C.y, ink: C.y, text: C.y} : {r: 56, size: 28}));
  return u => { pop(name, 750, 330, u, s.nameAt, 1, .5); const p = out3((u - s.runsAt) / .5); plate.setAttribute('width', (1080 * p).toFixed(1)); op(plate, p * 3); fadeIn(sub, u, s.runsAt + .2); feats.forEach((t, i) => pop(t.g, 250 + i * 200, 650, u, s.showAt + i * .13)); };
 };

 // six tools, six logins, or one
 V.sixinone = (box, s) => {
  const svg = vis(box, s), P = i => ({x: 300 + (i % 3) * 320, y: 280 + Math.floor(i / 3) * 290}), Q = i => ({x: 470 + (i % 3) * 150, y: 370 + Math.floor(i / 3) * 150});
  const tang = [[0, 4], [1, 3], [2, 4], [0, 5], [1, 5], [2, 3]].map(([a, b], k) => { const p = P(a), q = P(b); return dline(svg, `M${p.x} ${p.y} C${p.x + (k % 2 ? 180 : -120)} ${p.y + 160} ${q.x + (k % 2 ? -160 : 140)} ${q.y - 170} ${q.x} ${q.y}`, C.coral, 5); });
  const frame = rect(svg, 370, 270, 500, 350, 40, C.deep, C.y, 7, {opacity: 0}), toks = s.items.map(it => ({t: token(svg, it.icon, it.t, {r: 62, size: 30}), at: it.at})), keys = toks.map(() => { const g = S('g', {opacity: 0}, svg); S('circle', {r: 30, fill: C.amber}, g); icon(g, 'key', 38, C.navy, 9); return g; });
  const one = S('g', {opacity: 0}, svg); S('circle', {r: 64, fill: C.amber}, one); icon(one, 'key', 80, C.navy, 8); T(one, 0, 116, s.one, 40, C.y, 800); const ar = dline(svg, 'M900 445 H1010 m-22 -18 l22 18 l-22 18', C.y, 7);
  return u => {
   const m = io((u - s.oneAt) / .7);
   toks.forEach((k, i) => { const a = P(i), b = Q(i), p = clamp((u - k.at) / .4); at(k.t.g, lerp(a.x, b.x, m), lerp(a.y, b.y, m), (p <= 0 ? .001 : back(p)) * lerp(1, .82, m)); op(k.t.g, (u - k.at) / .1); op(k.t.t, 1 - m * 2);
    const kp = clamp((u - s.loginsAt - i * .06) / .3); at(keys[i], a.x + 54, a.y - 54, kp <= 0 ? .001 : back(kp), Math.sin(u * 30 + i) * 8 * Math.max(0, 1 - (u - s.loginsAt) / 1.4)); op(keys[i], Math.min(kp * 4, 1 - m * 3)); });
   tang.forEach((t, k) => { drawOn(t, u, s.connectAt + k * .12, .5); op(t, 1 - m * 2.5); }); op(frame, (m - .5) * 2); pop(one, 1110, 430, u, s.oneAt + .7); drawOn(ar, u, s.oneAt + .6, .3);
  };
 };

 // there is a lot in here, so one part at a time
 V.alot = (box, s) => {
  const svg = vis(box, s), names = ['list', 'mail', 'cal', 'post', 'site', 'bolt', 'chat', 'gear', 'tag', 'star', 'mega', 'bot', 'phone', 'globe', 'text', 'people', 'dollar', 'play', 'pin', 'key'];
  const cells = Array.from({length: 40}, (_, i) => ({t: tile(svg, names[Math.floor(rnd(i * 5 + 1) * names.length)], {w: 148, h: 108, size: 62, ink: C.sky}), x: 174 + (i % 8) * 164, y: 205 + Math.floor(i / 8) * 122, i}));
  return u => cells.forEach(c => {
   const t0 = .1 + rnd(c.i * 3) * (s.lotAt + .9), p = clamp((u - t0) / .25), k = s.pick.indexOf(c.i), hot = k >= 0 && u >= s.at[k], cur = hot && (k === s.pick.length - 1 || u < s.at[k + 1]);
   const calm = clamp((u - s.onlyAt) / .4), j = (1 - calm) * 3; at(c.t.g, c.x + Math.sin(u * 7 + c.i) * j, c.y + Math.cos(u * 6 + c.i * 2) * j, (p <= 0 ? .001 : back(p)) * (cur ? 1.16 : 1)); op(c.t.g, p * 4 * (hot ? 1 : lerp(1, .16, calm)));
   c.t.box.setAttribute('stroke', cur ? C.y : hot ? C.mint : C.line); c.t.box.setAttribute('fill', cur ? '#1f4467' : C.panel);
  });
 };

 // not twenty separate builds
 // channels and one hub: several things flowing into one place ('in'), or one place sending out to several ('out').
 // An item with img is an official logo, shown complete and unaltered on a plain white tile with clear space around it.
 V.channels = (box, s) => {
  const svg = vis(box, s), out = s.mode === 'out', n = s.items.length, hx = out ? 400 : 1110, ix = out ? 1080 : 330, gap = n > 2 ? 150 : 250, y0 = 450 - (n - 1) * gap / 2;
  const items = s.items.map((it, i) => { const y = y0 + i * gap, g = S('g', {opacity: 0}, svg), d = out ? `M${hx + 150} 450 C${hx + 330} 450 ${ix - 300} ${y} ${ix - 96} ${y}` : `M${ix + 96} ${y} C${ix + 300} ${y} ${hx - 330} 450 ${hx - 150} 450`;
   if (it.img) { rect(g, -64, -64, 128, 128, 26, '#fff'); S('image', {href: it.img, x: -42, y: -42, width: 84, height: 84}, g); } else { S('circle', {r: 62, fill: C.panel, stroke: C.line, 'stroke-width': 5}, g); icon(g, it.icon, 70, '#fff', 6); }
   T(g, out ? 96 : -96, 14, it.t, 40, '#fff', 700, out ? 'start' : 'end'); return {g, y, ln: dline(svg, d, C.y, 6), pt: along(d), dot: S('circle', {r: 11, fill: '#fff5a3', opacity: 0}, svg), at: it.at}; });
  const hub = S('g', {opacity: 0}, svg); rect(hub, -150, -150, 300, 300, 40, C.deep, C.y, 7); at(icon(hub, s.hub.icon, 150, C.y, 6), 0, -22); T(hub, 0, 112, s.hub.t, s.hub.size || 38, C.y, 800);
  return u => { pop(hub, hx, 450, u, out ? .2 : s.hubAt, 1, .45);
   items.forEach(k => { pop(k.g, ix, k.y, u, k.at); drawOn(k.ln, u, k.at + .15, .45); const w = u < k.at + .6 ? -1 : ((u - k.at - .6) / 1.3) % 1; op(k.dot, w < 0 ? 0 : Math.sin(Math.PI * w) * 1.6); if (w >= 0) { const p = k.pt(w); at(k.dot, p.x, p.y); } }); };
 };
 // the two AI tools the presenter uses the most
 V.twoai = (box, s) => {
  const svg = vis(box, s), tiles = s.items.map((it, i) => { const x = 420 + i * 660, g = S('g', {opacity: 0}, svg); rect(g, -270, -190, 540, 380, 34, C.panel, C.line, 5);
   at(icon(g, it.icon, 170, '#fff', 6), 0, -40); const sp = S('g', {}, g); S('circle', {r: 44, fill: C.y}, sp); icon(sp, 'spark', 54, C.navy, 7, C.navy); at(sp, 120, -120);
   T(g, 0, 118, it.t, 62, '#fff', 800); T(g, 0, 164, it.sub, 32, C.sky, 600); const ring = rect(g, -270, -190, 540, 380, 34, 'none', C.y, 9, {opacity: 0}); return {g, ring, x, at: it.at}; });
  const chip = S('g', {opacity: 0}, svg); rect(chip, -150, -40, 300, 80, 40, C.y); T(chip, 0, 16, s.both, 44, C.navy, 800);
  return u => { tiles.forEach(t => { pop(t.g, t.x, 440, u, t.at, 1, .45); op(t.ring, (u - s.bothAt) / .2); }); pop(chip, 750, 730, u, s.bothAt); };
 };
 // "a lot of that happens right in here": AI makes, I check, inside the software
 V.inhere = (box, s) => {
  const svg = vis(box, s), frame = rect(svg, 230, 150, 1040, 600, 44, C.deep, C.y, 7, {opacity: 0}), logo = S('image', {href: s.logo, x: 750 - 250, y: 196, width: 500, height: 110, opacity: 0}, svg);
  const a = token(svg, 'spark', s.a, {r: 92, size: 44, color: C.y, ink: C.y}), b = token(svg, 'eye', s.b, {r: 92, size: 44, color: C.mint, ink: C.mint}), ar = dline(svg, 'M650 500 H850 m-30 -26 l30 26 l-30 26', C.line, 9);
  return u => { pop(a.g, 520, 500, u, s.aAt); drawOn(ar, u, s.bAt - .3, .3); pop(b.g, 980, 500, u, s.bAt); const p = out3((u - s.hereAt) / .45); op(frame, p); op(logo, (u - s.hereAt - .15) / .3); };
 };
 V.builds = (box, s) => {
  const svg = vis(box, s), pos = grid20(svg, 150, 170, 216, 128, 30), cells = pos.map((p, i) => { const t = tile(svg, 'gear', {w: 216, h: 128, size: 0}); const gi = icon(t.g, 'gear', 62, C.sky, 6); rect(t.g, -84, 34, 168, 14, 7, C.deep); return {t, gi, bar: rect(t.g, -84, 34, 0, 14, 7, C.amber), ...p, sp: .12 + rnd(i * 7) * .22}; });
  const X = dline(svg, 'M170 180 L1330 780 M1330 180 L170 780', C.coral, 22);
  return u => { const d = clamp((u - s.xAt) / .3); cells.forEach((c, i) => { pop(c.t.g, c.x, c.y, u, .08 + i * .03, 1, .3); if (u > .2) c.t.g.setAttribute('opacity', lerp(1, .3, d).toFixed(3)); at(c.gi, 0, -14, 1, u * 90 * (i % 2 ? 1 : -1)); c.bar.setAttribute('width', (168 * clamp(u * c.sp)).toFixed(1)); }); drawOn(X, u, s.xAt, .45); };
 };

 // the hard work happens one time
 V.once = (box, s) => {
  const svg = vis(box, s), big = TG(svg, s.big, 330, C.y), g = token(svg, 'gear', s.t, {r: 120, size: 44, isw: 5}), cp = [0, 1, 2, 3, 4].map(() => tile(svg, 'gear', {w: 92, h: 76, size: 46, ink: C.mint, color: C.mint}));
  return u => { pop(big, 400, 420, u, .1, 1, .5); pop(g.g, 960, 360, u, .25); at(g.i, 0, 0, 1, u * 40); cp.forEach((c, i) => pop(c.g, 740 + i * 110, 660, u, .7 + i * .12)); };
 };

 // what it costs to start: read from pricing.json so the numbers can be corrected without a new voice take
 V.cost = (box, s) => {
  const card = el('div', 'ep-card'); box.append(card); card.append(el('div', 'od-kicker', s.kicker)); if (s.logo) { const lg = el('img', 'ep-costlogo'); lg.src = s.logo; lg.alt = 'HighLevel'; card.append(lg); } const body = el('div', 'ep-body'); body.style.display = 'flex'; body.style.flexDirection = 'column'; card.append(body);
  const plans = el('div', 'ep-plans' + (s.plans.length > 2 ? ' ep-three' : '')); body.append(plans);
  const made = s.plans.map((p, i) => { const n = el('div', 'ep-plan' + (p.hot ? ' ep-hot' : '')), price = el('strong', '', p.price); price.append(el('small', '', p.per)); n.append(el('b', '', p.name), price, el('span', '', p.detail)); plans.append(n); return {n, at: .15 + i * .35}; });
  const row = el('div', 'ep-trialrow'), trial = el('div', 'ep-trial', s.trial); if (s.usual) trial.append(el('small', '', s.usual)); row.append(trial); body.append(row); const link = el('div', 'ep-trial ep-link', s.link.t); row.append(link); body.append(el('div', 'ep-foot', s.foot));
  const rev = (node, u, t0, dy = 18) => { const p = out3((u - t0) / .34); node.style.opacity = p; node.style.transform = `translate(0px,${(1 - p) * dy}px)`; };
  return u => { made.forEach((m, i) => { rev(m.n, u, m.at); if (s.hotAt != null && i === 0) m.n.style.borderColor = u >= s.hotAt ? '#ffe14f' : ''; }); rev(trial, u, s.trialAt != null ? s.trialAt : 1.0, 14); rev(link, u, s.link.at, 14); };
 };

 // the plan as a road with six stops
 V.road = (box, s) => {
  const svg = vis(box, s), P = [[150, 690], [390, 520], [640, 690], [880, 520], [1110, 690], [1320, 500]], pts = [[20, 760], ...P, [1480, 380]];
  let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`; }
  line(svg, d, '#0b1b2e', 62); line(svg, d, C.dim, 62, {opacity: .35}); line(svg, d, C.y, 4, {'stroke-dasharray': '18 20', opacity: .8});
  const pt = along(d), frac = P.map(p => { let best = 0, bd = 1e9; for (let k = 0; k <= 400; k++) { const q = pt(k / 400), dd = Math.hypot(q.x - p[0], q.y - p[1]); if (dd < bd) { bd = dd; best = k / 400; } } return best; });
  const car = S('g', {}, svg); S('circle', {r: 26, fill: C.y, opacity: .3}, car); S('circle', {r: 15, fill: C.y}, car);
  const stops = s.steps.map((st, i) => { const g = S('g', {opacity: 0}, svg); S('path', {d: 'M0 0 C-34 -44 -52 -66 -52 -96 A52 52 0 1 1 52 -96 C52 -66 34 -44 0 0 Z', fill: C.panel, stroke: C.line, 'stroke-width': 5}, g); const num = T(g, 0, -78, String(i + 1), 60, '#fff', 800); return {g, num, pin: g.firstChild, lab: (() => { const k = S('g', {opacity: 0}, svg), w = st.t.length * 15 + 36; rect(k, P[i][0] - w / 2, P[i][1] + 40, w, 44, 22, C.deep, C.dim, 2); T(k, P[i][0], P[i][1] + 71, st.t, 27, C.sky, 700); return k; })(), at: st.at}; });
  const focus = s.steps.map((st, i) => { const g = S('g', {opacity: 0}, svg); T(g, 110, 178, 'Step ' + (i + 1), 34, C.y, 800, 'start'); T(g, 110, 250, st.t, 64, '#fff', 800, 'start'); (st.detail || []).forEach((dt, k) => { const t = token(g, dt.icon, dt.t, {r: 40, size: 24}); at(t.g, 730 + k * 165, 196); op(t.g, 1); }); if (st.chip) { const w = st.chip.length * 17 + 56; rect(g, 110, 284, w, 54, 27, C.y); T(g, 110 + w / 2, 321, st.chip, 28, C.navy, 800); } return g; });
  return u => {
   let cur = -1; stops.forEach((st, i) => { if (u >= st.at) cur = i; });
   stops.forEach((st, i) => { const p = clamp((u - st.at + .15) / .45), drop = p <= 0 ? -140 : (1 - back(p)) * -140, on = i === cur, em = i === s.hot && u >= s.hotAt ? 1 + .18 * Math.max(0, Math.sin((u - s.hotAt) * 5)) * Math.max(0, 1 - (u - s.hotAt) / 2.6) : 1;
    at(st.g, P[i][0], P[i][1] - 26 + drop, (on ? 1.12 : .9) * em); op(st.g, (u - st.at + .15) / .1); st.pin.setAttribute('fill', on ? C.y : i < cur ? C.blue : C.panel); st.pin.setAttribute('stroke', on ? '#fff' : C.line); st.num.setAttribute('fill', on ? C.navy : '#fff'); op(st.lab, i <= cur && !on ? 1 : 0); });
   focus.forEach((g, i) => { const a = clamp((u - s.steps[i].at) / .3), b = i < 5 ? clamp((s.steps[i + 1].at - .1 - u) / .2) : 1; op(g, Math.min(a, b)); g.setAttribute('transform', `translate(${((1 - out3(a)) * 30).toFixed(1)},0)`); });
   let f = 0; for (let i = 0; i < 6; i++) { const from = i ? frac[i - 1] : 0, t0 = s.steps[i].at - .7; if (u >= t0) f = lerp(from, frac[i], io((u - t0) / .7)); } const q = pt(f); at(car, q.x, q.y);
  };
 };

 // after the six steps, the videos follow the number
 V.milestones = (box, s) => {
  const svg = vis(box, s), d = 'M130 720 C330 690 430 600 560 540 S820 430 930 380 S1040 470 1110 440 S1260 250 1370 190', pt = along(d), path = dline(svg, d, C.mint, 9);
  line(svg, 'M110 760 H1400 M110 760 V170', C.dim, 5); T(svg, 126, 160, s.axis, 28, C.sky, 600, 'start');
  const marks = s.marks.map(m => { const q = pt(m.f), lab = T(svg, q.x, q.y - 226, m.t, 36, m.bad ? C.coral : '#fff', 700), t = token(svg, m.icon, '', {r: 54, color: m.bad ? C.coral : C.y, ink: m.bad ? C.coral : C.y}), stem = dline(svg, `M${q.x} ${q.y - 8} V${q.y - 96}`, m.bad ? C.coral : C.y, 5); return {...m, tok: t, stem, q, lab}; });
  const dot = S('circle', {r: 16, fill: '#fff'}, svg), ends = [.05, ...s.marks.map(m => m.f), 1], times = [.2, ...s.marks.map(m => m.at), s.marks[s.marks.length - 1].at + 1.6];
  return u => {
   let f = 0; for (let i = 0; i < times.length; i++) { const t0 = times[i] - .8; if (u >= t0) f = lerp(i ? ends[i - 1] : 0, ends[i], io((u - t0) / .8)); }
   path.setAttribute('stroke-dashoffset', (1 - f * 1.0).toFixed(4)); const q = pt(f); at(dot, q.x, q.y);
   marks.forEach(m => { fadeIn(m.lab, u, m.at + .1); drawOn(m.stem, u, m.at - .1, .3); pop(m.tok.g, m.q.x, m.q.y - 150, u, m.at); if (m.bad && u >= m.at) at(m.tok.g, m.q.x + Math.sin(u * 40) * 4 * Math.max(0, 1 - (u - m.at) / .8), m.q.y - 150); });
  };
 };

 // the two rules
 V.rules = (box, s) => {
  const svg = vis(box, s), cards = s.rules.map((r, i) => { const g = S('g', {opacity: 0}, svg), x = i ? 760 : 90; rect(g, x, 180, 610, 540, 30, C.panel, C.line, 5); S('circle', {cx: x + 70, cy: 250, r: 40, fill: C.y}, g); T(g, x + 70, 268, String(i + 1), 52, C.navy, 800); T(g, x + 305, 640, r.t, 42, '#fff', 800); if (r.sub) T(g, x + 305, 686, r.sub, 28, C.sky, 600); return {g, x, at: r.at}; });
  const a = cards[0].g, ax = cards[0].x + 305; rect(a, ax - 150, 300, 300, 190, 18, C.deep, C.line, 6); line(a, `M${ax - 60} 530 H${ax + 60} M${ax} 490 V530`, C.line, 8); const rec = S('circle', {cx: ax - 112, cy: 334, r: 14, fill: C.coral}, a); at(icon(a, 'eye', 110, '#fff', 5), ax, 400);
  const b = cards[1].g, bx = cards[1].x + 305; ['$', '0'].forEach((ch, k) => { rect(b, bx - 150 + k * 156, 300, 144, 190, 20, C.deep, C.line, 6); T(b, bx - 78 + k * 156, 440, ch, 130, '#fff', 800); });
  const st = S('g', {opacity: 0}, svg); rect(st, -110, -40, 220, 80, 14, 'none', C.mint, 7); T(st, 0, 16, s.stamp, 46, C.mint, 800);
  return u => { cards.forEach(c => { const p = out3((u - c.at) / .4); op(c.g, p); c.g.setAttribute('transform', `translate(0,${((1 - p) * 40).toFixed(1)})`); }); op(rec, .4 + .6 * (Math.sin(u * 6) > 0 ? 1 : 0)); const p = clamp((u - s.stampAt) / .3); at(st, bx + 150, 300, p <= 0 ? .001 : lerp(1.8, 1, out3(p)), -10); op(st, p * 3); };
 };

 // your move: two lists on two notepads
 V.lists = (box, s) => {
  const svg = vis(box, s), pads = s.cols.map((c, i) => {
   const g = S('g', {opacity: 0}, svg), x = i ? 760 : 100, w = 580; rect(g, x, 150, w, 600, 20, C.paper, C.navy, 4); rect(g, x, 150, w, 96, 20, i ? C.mint : C.y); rect(g, x, 206, w, 40, 0, i ? C.mint : C.y); T(g, x + 40, 216, c.title, 46, C.navy, 800, 'start');
   for (let k = 0; k < 9; k++) S('circle', {cx: x + 44 + k * 62, cy: 150, r: 11, fill: C.navy}, g);
   const rows = c.items.map((it, k) => { const y = 330 + k * 100, r = S('g', {opacity: 0}, g); line(r, `M${x + 30} ${y + 28} H${x + w - 30}`, '#c9c2b0', 3); at(icon(r, it.icon, 50, C.navy, 8), x + 66, y - 6); T(r, x + 114, y + 8, it.t, 40, C.navy, 700, 'start'); return {r, at: it.at}; });
   return {g, rows, at: c.at, x};
  });
  const st = S('g', {opacity: 0}, svg); rect(st, -230, -44, 460, 88, 16, C.navy, C.coral, 7); T(st, 0, 15, s.dont.t, 44, C.coral, 800);
  return u => { pads.forEach((p, i) => { const q = out3((u - .1 - i * .2) / .45); op(p.g, q); p.g.setAttribute('transform', `translate(0,${((1 - q) * 50).toFixed(1)}) rotate(${i ? 1.2 : -1.2} ${p.x + 290} 450)`); p.rows.forEach(r => { const k = out3((u - r.at) / .3); op(r.r, k); r.r.setAttribute('transform', `translate(${((1 - k) * -26).toFixed(1)},0)`); }); }); const p = clamp((u - s.dont.at) / .3); at(st, 730, 800, p <= 0 ? .001 : lerp(1.7, 1, out3(p)), -4); op(st, p * 3); };
 };
})();
