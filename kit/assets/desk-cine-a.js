/* Operator Desk v6 kit. Part of the Operator Desk v6 kit (cine scenes, marks, talking-head circle).
   Full-frame cine scenes, set A (window.CINE). Worked examples: copy the pattern for a new idea; every word comes from the plan.
   Keep the bottom right corner clear for the talking-head circle: nothing below y 810 to the right of x 1630. */
/* Spectacle cut (v3), project file. Full-frame scenes for the opening and chapters 1 and 2. Kit: src/cine-kit.js. */
(() => {
 const {clamp, io, back, lerp, rnd, el, S, K, e5, seg, pulse, I, P, T, KW, G, V, FS, ICO, OBJ, KEY, SP, RING, GL, MON, HL, LOGO, CY, GD, MT, RD, W} = window.CK, CINE = window.CINE;

 /* the cold open: three real screens in glass monitors, the camera whips from one to the next */
 CINE.cScreens = (ctx, c) => {
  const {rig} = ctx, [NW, NH] = c.native, k = 1240 / NW, w = 1240 + 28, h = Math.round(NH * k) + 28, GAP = 2400;
  const sc = c.screens.map((d, i) => { const sh = d.shot != null ? (ctx.s.shots || [])[d.shot] : null; let media = sh && sh.node ? ctx.node(sh.node) : null;
   if (!media) { media = el('img'); media.src = d.src; }
   const m = MON(rig, w, h, media); return {d, m, x: 960 + i * GAP, hl: d.hl ? HL(m, d.hl.rect, k) : null, head: KW(rig, d.head, d.size || 100), sub: d.sub ? T(rig, d.sub, 40, '#bfe9ff', 600) : null, tm: d.timer ? T(rig, '0:00', 130, GD, 900, 'cn-mono') : null}; });
  ctx.cam = u => { let x = 0, i = 0; sc.forEach((q, j) => { if (j) x += GAP * io(seg(u, q.d.at - .14, .4)); if (u >= q.d.at) i = j; }); return {x: x * (1 + .035 * clamp(u / ctx.full)), z: 50 * clamp((u - sc[i].d.at) / 3)}; };   // v4: times the scene's slow push-in, so each screen sits centered
  return u => sc.forEach(q => { const d = q.d, l = u - d.at, p = e5(seg(l, -.1, .6));
   P(q.m, q.x, 440, -160 * (1 - p), 1, 2.5, lerp(-14, -4, io(clamp(l / 3.5))), 0);
   P(q.head, q.x, 912, 150); q.head.show(l, .16, .07); if (q.sub) P(q.sub, q.x, 1006, 120, 1, 0, 0, 0, seg(l, .55, .3));
   if (q.hl) q.hl.draw(u, d.hl.at, d.hl.dur);
   if (q.tm) { const secs = Math.round(d.timer.to * io(seg(u, d.timer.at, d.timer.dur))); q.tm.c.textContent = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0'); P(q.tm, q.x + 548, 136, 150, back(seg(u, d.timer.at - .15, .4)), 0, 0, -5, seg(u, d.timer.at - .15, .12)); } });
 };

 /* "No API key. No code. Never opened HighLevel.": one thing at a time fills the frame and gets struck out */
 CINE.cNo = (ctx, c) => {
  const {rig} = ctx, its = c.items.map(d => { const g = I(rig), isKey = d.icon === 'key', obj = isKey ? KEY(g, {depth: 14}) : OBJ(g, d.icon, 300), bar = I(g, 'cn-strike'), sp = SP(g, 22, RD), rg = RING(g, RD), kw = KW(g, d.t, d.size || 150, {align: 'left'});
   ctx.shakes.push([d.strikeAt, 16]); ctx.flashes.push([d.strikeAt, RD, .26]); return {d, g, obj, bar, sp, rg, kw, isKey}; });
  const ttl = c.title ? KW(ctx.hud, c.title.t, c.title.size || 170) : null;
  ctx.cam = u => ({z: 60 * clamp(u / ctx.full)});
  return u => { if (ttl) { P(ttl, 960, 520, 0); ttl.show(u, .12, .09, c.items[0].at - .1); } its.forEach((q, i) => { const d = q.d, nx = c.items[i + 1] ? c.items[i + 1].at : 1e9, a = e5(seg(u, d.at, .34)), b = io(seg(u, nx - .04, .24)), st = seg(u, d.strikeAt, .14), k = u - d.strikeAt, jit = k > 0 && k < .4 ? Math.sin(k * 44) * 7 * (1 - k / .4) : 0;
   P(q.g, 960 + (1 - a) * 1700 - b * 2000, 540, (1 - a) * -260, 1, 0, (1 - a) * -38 + b * 34, 0, u >= d.at - .02 && b < 1 ? 1 : 0);
   if (q.isKey) P(q.obj, -690, Math.sin(u * 2.2) * 10, 60, 1.75, 10, -22 + Math.sin(u * 1.4) * 14 + jit, -14, st > 0 ? .5 : 1);
   else P(q.obj, -440, Math.sin(u * 2.2 + i) * 10, 60, 1.5 * (1 - .08 * e5(st)), 0, Math.sin(u * 1.4 + i) * 16 + jit, 0, st > 0 ? .5 : 1);
   P(q.bar, -770, 96, 130, 1, 0, 0, -20); q.bar.c.style.transform = `translate(0px,-50%) scaleX(${e5(st).toFixed(3)})`;
   P(q.sp, -440, 0, 150); q.sp.fire(u, d.strikeAt, 420, .7); P(q.rg, -440, 0, 40); q.rg.fire(u, d.strikeAt, 620, .6);
   P(q.kw, 330, 0, 90); q.kw.show(u, d.at + .05, .07); }); };
 };

 /* the key ring: extruded keys hang from a ring and swing; they can be tossed, or float away one by one */
 CINE.cKeyring = (ctx, c) => {
  const {rig, hud} = ctx, n = c.keys.length, RY = 250, R = 150, ring = V(rig, 400, 400);
  S('circle', {r: R, fill: 'none', stroke: GD, 'stroke-width': 30, opacity: .16}, ring.svg); S('circle', {r: R, fill: 'none', stroke: GD, 'stroke-width': 10}, ring.svg); S('circle', {r: R, fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: .7, 'stroke-dasharray': '120 823'}, ring.svg);
  const ks = c.keys.map((d, i) => ({d, piv: KEY(rig, {depth: 12}), tag: T(rig, d.t, 36, W, 800, 'cn-kickc'), a0: (i - (n - 1) / 2) * 42}));
  const cap = c.cap ? KW(hud, c.cap.t, 84) : null, big = c.big ? KW(rig, c.big.t, 240) : null, q = c.tossAt != null ? T(rig, '?', 320, GD, 900) : null;
  if (c.tossAt != null) ctx.shakes.push([c.tossAt, 10]); if (c.big) { ctx.shakes.push([c.big.at, 12]); ctx.flashes.push([c.big.at, GD, .2]); }
  ctx.cam = u => ({ry: Math.sin(u * .5) * 7, z: 40 * clamp(u / 4), y: -40});
  return u => { P(ring, 960, RY, 0, back(seg(u, 0, .45)), 14, 0, u * 9);
   ks.forEach((k, i) => { const at = k.d.at ?? .08 + i * .12, p = back(seg(u, at, .5)), l = Math.max(0, u - at), ang = k.a0 + Math.sin(l * 2.3 + i * 1.3) * 9 * Math.exp(-l * .3) + Math.sin(u * 1.1 + i) * 2.5, ar = ang * Math.PI / 180;
    const dx = Math.sin(ar), dy = Math.cos(ar); let x = 960 + dx * R, y = RY + dy * R, z = 24 + i * 16, s = 1.2 * p, o = seg(u, at, .1), rz = 90 - ang, to = 1;
    if (c.tossAt != null && u > c.tossAt) { const k2 = u - c.tossAt, e = 1 - Math.exp(-k2 * 3.4); x += (i - (n - 1) / 2) * 300 * e; y -= 250 * e - 26 * k2; rz += (i % 2 ? -1 : 1) * (190 * e + k2 * 16); z += 170 * e; to = 1 - e; }
    if (k.d.dimAt != null && u > k.d.dimAt) { const k2 = seg(u, k.d.dimAt, 1.7); y -= 300 * io(k2); o *= 1 - .8 * k2; s *= 1 - .22 * k2; to = 1 - k2; }
    P(k.piv, x, y, z, s, 0, Math.sin(u * 1.3 + i) * 16, rz, o);
    P(k.tag, 960 + dx * (R + 355), RY + dy * (R + 355) + 6, z + 10, 1, 0, 0, 0, seg(u, at + .25, .25) * to); });
   if (q) P(q, 960, 430, 120, back(seg(u, c.tossAt + .3, .4)), 0, 0, 0, seg(u, c.tossAt + .3, .12));
   if (big) { P(big, 1560, 300, 120, 1 + (1 - e5(seg(u, c.big.at, .3))) * .7); big.show(u, c.big.at, .05); }
   if (cap) { P(cap, 880, 975, 0); cap.show(u, c.cap.at, .06); } };
 };

 /* the four tests as glass tiles: ticks, the one that fails, the test that is up next, the score */
 CINE.cTests = (ctx, c) => {
  const {rig, hud} = ctx, hd = c.head ? KW(hud, c.head, 190) : null, sub = c.sub ? T(hud, c.sub, 56, '#cfeaff', 600) : null, foot = c.foot ? KW(hud, c.foot.t, 66) : null, title = c.title ? KW(hud, c.title.t, c.title.size || 120) : null;
  const top = hd || title, Y = hd ? 700 : title ? 600 : 520, SC = hd ? .8 : title ? .92 : 1;
  const ts = c.items.map(d => { const g = G(rig, 380, 430, 'cn-test'); g.c.append(el('div', 'cn-test-k', d.k), el('div', 'cn-test-t', d.t)); if (d.icon) ICO(g.c, d.icon, 150, '#7fe0ff', 6, 'position:absolute;left:50%;bottom:44px;margin-left:-75px;opacity:.55'); const st = el('div', 'cn-test-s'); g.c.append(st); const sv = S('svg', {viewBox: '-50 -50 100 100'}, st); K.icon(sv, d.state === 'fail' ? 'x' : 'check', 56, '#06121f', 12);
   const col = d.state === 'fail' ? RD : MT; if (d.state === 'fail') { ctx.shakes.push([d.at, 14]); ctx.flashes.push([d.at, RD, .22]); } return {d, g, st, rg: RING(rig, col), sp: SP(rig, 16, col)}; });
  ctx.cam = u => ({ry: Math.sin(u * .45) * 5, rx: 2, z: 40 * clamp(u / 5)});
  return u => { if (hd) { P(hd, 960, 215, 0); hd.show(u, .05, .08); } if (sub) P(sub, 960, 368, 0, 1, 0, 0, 0, seg(u, .35, .3)); if (title) { P(title, 960, 190, 0); title.show(u, c.title.at, .08); }
   ts.forEach((q, i) => { const d = q.d, x = 960 + (i - 1.5) * 430 * SC, p = seg(u, .04 + i * .07, .5), done = d.state && u >= d.at, k = d.state ? u - d.at : -1, isCur = c.cur === i;
    const lift = isCur ? io(seg(u, .5, .5)) : 0, gl = d.state === 'fail' && k > 0 && k < .4 ? Math.sin(k * 80) * 10 * (1 - k / .4) : 0;
    P(q.g, x + gl, Y - lift * 26 + (1 - e5(p)) * 260, lift * 90 + (done && d.state === 'ok' ? pulse(u, d.at, .35) * 40 : 0), SC * (1 + lift * .1), (1 - back(p)) * 60, (i - 1.5) * -5, 0, clamp(p * 3) * (c.cur != null && !isCur ? lerp(1, .5, io(seg(u, .5, .5))) : 1));
    q.g.c.className = 'cn-c cn-glass cn-test' + (done ? ' ' + d.state : '') + (isCur ? ' cur' : '');
    q.st.style.transform = `scale(${done ? back(seg(u, d.at, .32)).toFixed(3) : 0})`;
    const t0 = d.state ? d.at : 1e9; P(q.rg, x, Y + 96 * SC, 60); q.rg.fire(u, t0, 380, .6); P(q.sp, x, Y + 96 * SC, 80); q.sp.fire(u, t0, 300, .7); });
   if (foot) { P(foot, 960, top ? 990 : 900, 0); foot.show(u, c.foot.at, .05); } };
 };

 /* the plan: a road across the floor with six stops; a light runs along it and each stop lights on its line */
 CINE.cRoad = (ctx, c) => {
  const {rig} = ctx, N = c.titles.length, TILT = 62, th = TILT * Math.PI / 180, PY = 640, xs = i => -1250 + i * 500, ys = i => (i % 2 ? 105 : -105);
  const pl = I(rig), sv = S('svg', {viewBox: '-1800 -400 3600 800', width: 3600, height: 800, style: 'display:block'}, pl.c), fr = [];
  const len = dd => { const m = S('path', {d: dd, fill: 'none'}, sv), L = m.getTotalLength(); m.remove(); return L; };
  let d = `M-1800 ${ys(0)} L${xs(0)} ${ys(0)}`;
  for (let i = 0; i < N; i++) { if (i) d += ` C${xs(i - 1) + 250} ${ys(i - 1)} ${xs(i) - 250} ${ys(i)} ${xs(i)} ${ys(i)}`; fr.push(len(d)); }
  d += ` L1800 ${ys(N - 1)}`; const L = len(d);
  S('path', {d, fill: 'none', stroke: CY, 'stroke-width': 90, opacity: .09, 'stroke-linecap': 'round'}, sv); S('path', {d, fill: 'none', stroke: '#3a7db5', 'stroke-width': 8, 'stroke-dasharray': '26 22'}, sv);
  const lit = GL(sv, d, GD, 12), pads = c.titles.map((t, i) => S('circle', {cx: xs(i), cy: ys(i), r: 62, fill: '#0b2440', stroke: CY, 'stroke-width': 8}, sv));
  const at = c.lit.map(x => x.at), stops = c.titles.map((t, i) => { const g = G(rig, 400, 180, 'cn-stop'); g.c.append(el('b', '', 'Chapter ' + (i + 1)), el('span', '', t)); return {g, rg: RING(rig, GD)}; });
  const prog = u => { let pa = 0, pp = fr[0] / L * .35; for (let i = 0; i < N; i++) { if (u <= at[i]) return lerp(pp, fr[i] / L, io(seg(u, pa, Math.max(.01, at[i] - pa)))); pa = at[i]; pp = fr[i] / L; } return lerp(pp, 1, seg(u, pa, 2.4) * .4); };
  const pt = K.along(d), endAt = at[N - 1] + .45;
  ctx.cam = u => { const e = io(seg(u, endAt, .9)), sc = lerp(1.1, .52, e); return {x: lerp(pt(prog(u)).x * sc, 60, e), y: 62 * e, s: sc, rx: 2}; };
  return u => { P(pl, 960, PY, 0, 1, TILT); const p = prog(u), e = io(seg(u, endAt, .9)); lit.grow(p); lit.dot(p);
   stops.forEach((s, i) => { const on = u >= at[i], b = back(seg(u, at[i], .45)), X = 960 + xs(i), Y = PY + ys(i) * Math.cos(th), Z = ys(i) * Math.sin(th);
    pads[i].setAttribute('fill', on ? GD : '#0b2440'); pads[i].setAttribute('stroke', on ? '#fff' : CY);
    P(s.g, X, i % 2 ? Y + 130 + 60 * b + 50 * e : Y - 150 - 60 * b - 50 * e, Z, (.4 + .9 * b) * (1 + .28 * e), 0, 0, 0, on ? 1 : .32); P(s.rg, X, Y - 40, Z); s.rg.fire(u, at[i], 420, .6); }); };
 };

 /* GoHighLevel: the official logo on a plate, its features orbit it and then fly into it: all in one place */
 CINE.cGHL = (ctx, c) => {
  const {rig, hud} = ctx, plate = I(rig, 'cn-plate'), img = el('img'); img.src = c.logo; plate.c.append(img);
  const orb = V(rig, 1700, 800), o1 = S('ellipse', {rx: 650, ry: 273, fill: 'none', stroke: CY, 'stroke-width': 4, 'stroke-dasharray': '18 26', opacity: .55}, orb.svg), o2 = S('ellipse', {rx: 800, ry: 350, fill: 'none', stroke: GD, 'stroke-width': 3, 'stroke-dasharray': '6 40', opacity: .4}, orb.svg);
  const sub = KW(hud, c.sub, 62), all = KW(hud, c.all, 120), rg = RING(rig, GD), sp = SP(rig, 26, GD);
  const fs = c.feats.map(d => { const g = G(rig, 250, 250, 'cn-feat'); ICO(g.c, d.icon, 130); g.c.append(el('div', 'cn-feat-t', d.t)); return {d, g}; });
  ctx.flashes.push([c.allAt, GD, .22]); ctx.shakes.push([c.allAt, 8]);
  ctx.cam = u => ({z: 60 * clamp(u / 6), rx: 4});
  return u => { const m = io(seg(u, c.allAt - .4, .42));
   P(orb, 960, 500 - 50 * m, -10, lerp(1, .2, m), 0, 0, 0, seg(u, c.nameAt + .2, .5) * (1 - m)); o1.setAttribute('stroke-dashoffset', (-u * 46).toFixed(1)); o2.setAttribute('stroke-dashoffset', (u * 30).toFixed(1));
   P(plate, 960, 440 - 20 * m, 0, 1.3 * back(seg(u, c.nameAt, .5)) * (1 + .12 * pulse(u, c.allAt, .5)), 0, Math.sin(u * .6) * 6, 0, seg(u, c.nameAt, .1));
   P(sub, 960, 760, 0); sub.show(u, c.runsAt, .05, c.feats[0].at - .15);
   fs.forEach((f, i) => { const p = back(seg(u, f.d.at, .45)), a = (i / fs.length) * 6.283 + u * .35 + 1.2, R = lerp(650, 0, m);
    P(f.g, 960 + Math.cos(a) * R, 500 - 60 * m + Math.sin(a) * R * .42, Math.sin(a) * 320 * (1 - m), p * lerp(1, .15, m), 0, -Math.cos(a) * 14, 0, seg(u, f.d.at, .12) * (1 - seg(u, c.allAt - .12, .14))); });
   P(rg, 960, 420, 20); rg.fire(u, c.allAt, 900, .8); P(sp, 960, 420, 60); sp.fire(u, c.allAt, 520, .9);
   P(all, 960, 740, 0); all.show(u, c.allAt, .07); };
 };

 /* how I do it today: Claude and Codex send work across to HighLevel */
 CINE.cHub = (ctx, c) => {
  const {rig} = ctx, fs = FS(rig), ais = c.ais.map((d, i) => { const g = G(rig, 420, 180, 'cn-ai'); if (d.logo) LOGO(g.c, d.logo, 96, 'flex:0 0 96px'); else ICO(g.c, d.icon, 110, i ? W : GD); g.c.append(el('div', 'cn-ai-t', d.t)); const y = 300 + i * 240; return {d, g, y, ln: GL(fs.svg, `M616 ${y} C860 ${y} 840 540 1086 540`, i ? CY : GD, 6)}; });
  const hub = G(rig, 620, 480, 'cn-win'); hub.c.append(el('div', 'cn-win-h', c.hub)); const rows = c.rows.map(t => { const r = el('div', 'cn-row'); r.append(el('i'), el('span', '', t)); hub.c.append(r); return r; });
  const bar = G(rig, 800, 112, 'cn-prompt'), txt = el('span'); bar.c.append(txt); const rg = RING(rig, MT);
  ctx.cam = u => ({ry: lerp(9, -5, io(seg(u, 0, ctx.full))), z: 60 * clamp(u / 5)});
  return u => { const k = u - c.goAt;
   ais.forEach((a, i) => { P(a.g, 400, a.y, 30, back(seg(u, .08 + i * .1, .45)) * (1 + .1 * pulse(u, a.d.at, .4)), 0, 14, 0, seg(u, .08 + i * .1, .12) * lerp(.3, 1, seg(u, a.d.at - .05, .15))); a.ln.grow(seg(u, a.d.at + .2, .5)); a.ln.dot(k < 0 ? 0 : ((k * .95 + i * .5) % 1.3)); });
   P(hub, 1400, 540, 0, .9 + .1 * e5(seg(u, c.hubAt, .5)), 0, -12, 0, seg(u, .2, .2) * lerp(.3, 1, seg(u, c.hubAt, .15)));
   rows.forEach((r, i) => r.classList.toggle('on', k >= .5 + i * .3));
   P(bar, 620, 880, 70, back(seg(u, c.typeAt - .35, .4)), 0, 8, 0, seg(u, c.typeAt - .35, .1)); txt.textContent = c.prompt.slice(0, Math.floor(seg(u, c.typeAt, 1.5) * c.prompt.length));
   P(rg, 1400, 540, 40); rg.fire(u, c.goAt + .5, 700, .7); };
 };

 /* an API key: a big turning key, then the really long password it is */
 CINE.cKey = (ctx, c) => {
  const {rig, hud} = ctx, key = KEY(rig, {depth: 16}), field = G(rig, 2400, 150, 'cn-pw'), txt = el('span'); field.c.append(txt); const cap = KW(hud, c.cap.t, 92), rg = RING(rig, GD);
  const HEX = 'abcdef0123456789', fin = 'pit-EXAMPLE-ONLY-7f3a-NOT-A-REAL-KEY-b21c-EXAMPLE-ONLY-90de-NOT-A-REAL-KEY', L = fin.length;   // a prop: it says so itself
  txt.textContent = fin; const cw = (txt.offsetWidth || L * 48) / L; txt.textContent = '';
  ctx.band(); ctx.shakes.push([c.nameAt, 8]);
  const name = KW(hud, c.name, 200);   // v4: in front of the dark band (behind it, the words faded to black at the bottom)
  ctx.cam = u => ({z: 70 * clamp(u / 7), ry: Math.sin(u * .4) * 3});
  return u => { const m = io(seg(u, c.pwAt - .35, .7)), n = Math.floor(seg(u, c.pwAt, 2.6) * L), tick = Math.floor(u * 24);
   P(key, lerp(640, 720, m), lerp(470, 290, m), 60, lerp(2.9, 2.0, m) * back(seg(u, 0, .6)), 8 + Math.sin(u * .9) * 5, -18 + Math.sin(u * .8) * 34, lerp(-12, -6, m));
   P(name, 960, 838, 0, 1, 0, 0, 0, 1 - seg(u, c.pwAt - .4, .25)); name.show(u, c.nameAt, .08);
   P(rg, 960, 470, 0); rg.fire(u, c.nameAt, 900, .8);
   let tail = ''; for (let i = 0; i < 5 && n + i < L; i++) tail += HEX[Math.floor(rnd((n + i) * 7.3 + tick * 3.1) * 16)];
   txt.textContent = u < c.pwAt ? '' : fin.slice(0, n) + (n < L ? tail : ''); txt.style.transform = `translate(${(-Math.max(0, (n + 5) * cw - 1500)).toFixed(1)}px,0px)`;
   P(field, 1160, 640, 110, 1, 0, -6, -2.5, seg(u, c.pwAt - .15, .25));
   P(cap, 900, 905, 0); cap.show(u, c.cap.at, .06); };
 };

 /* guard it: a ring closes around the key and a lock drops on */
 CINE.cGuard = (ctx, c) => {
  const {rig} = ctx, sv = V(rig, 760, 760), halo = S('circle', {r: 300, fill: CY, opacity: 0}, sv.svg);
  const arc = d => S('path', {d, fill: 'none', stroke: CY, 'stroke-width': 16, 'stroke-linecap': 'round'}, sv.svg), a1 = arc('M-300 0A300 300 0 0 1 300 0'), a2 = arc('M300 0A300 300 0 0 1 -300 0');
  const key = KEY(rig, {depth: 12}), lock = OBJ(rig, 'lock', 190, GD), ls = c.lines.map(d => ({d, kw: KW(rig, d.t, 120, {align: 'left'})})), rg = RING(rig, GD);
  ctx.shakes.push([c.lockAt, 12]); ctx.flashes.push([c.lockAt, GD, .2]); c.lines.forEach(d => ctx.shakes.push([d.at, 7]));
  ctx.cam = u => ({z: 50 * clamp(u / 4), ry: 4});
  return u => { const cl = e5(seg(u, c.lockAt - .25, .3)), gap = (1 - cl) * 70, rot = (u * 40 * (1 - cl)).toFixed(1);
   P(sv, 540, 560, 0, back(seg(u, 0, .5))); a1.setAttribute('transform', `rotate(${rot}) translate(0,${(-gap).toFixed(1)})`); a2.setAttribute('transform', `rotate(${rot}) translate(0,${gap.toFixed(1)})`); halo.setAttribute('opacity', (.07 + .1 * cl).toFixed(3));
   P(key, 410, 560, 40, 1.45 * back(seg(u, .05, .5)), 8, -18 + Math.sin(u * .9) * 24, -16);
   P(lock, 540, 250 - (1 - cl) * 300, 90, back(seg(u, c.lockAt - .25, .4)), 0, 0, 0, seg(u, c.lockAt - .25, .1)); P(rg, 540, 560, 20); rg.fire(u, c.lockAt, 760, .7);
   ls.forEach((l, i) => { P(l.kw, 1370, 440 + i * 210, 60); l.kw.show(u, l.d.at, .07); }); };
 };

 /* one key, one account: three accounts, a key flies down and docks in each */
 CINE.cThree = (ctx, c) => {
  const {rig, hud} = ctx, cap = KW(hud, c.cap.t, 92), big = KW(hud, c.big.t, 250), as = c.accts.map((d, i) => { const g = G(rig, 400, 470, 'cn-acct'); g.c.append(el('div', 'cn-test-k', 'Account'), el('div', 'cn-acct-t', d.t), el('div', 'cn-hole')); return {d, g, key: KEY(rig, {depth: 8}), rg: RING(rig, GD), x: 400 + i * 480}; });
  ctx.shakes.push([c.big.at, 14]); ctx.flashes.push([c.big.at, GD, .22]);
  ctx.cam = u => ({rx: 6, ry: Math.sin(u * .4) * 5, z: 40 * clamp(u / 6)});
  return u => { P(cap, 960, 185, 0); cap.show(u, c.cap.at, .06, c.big.at - .2); P(big, 960, 200, 0, 1 + (1 - e5(seg(u, c.big.at, .3))) * .6); big.show(u, c.big.at, .05);
   as.forEach((a, i) => { const p = seg(u, .05 + i * .08, .5), fly = io(seg(u, a.d.at - .6, .6)), on = u >= a.d.at;
    P(a.g, a.x, 660 + (1 - e5(p)) * 300, 0, 1, (1 - back(p)) * 40, (i - 1) * -7, 0, clamp(p * 3)); a.g.c.classList.toggle('on', on);
    P(a.key, lerp(960 + (i - 1) * 160, a.x - 62, fly), lerp(-180, 779, fly), lerp(320, 30, fly), lerp(1.3, .62, fly), 0, (1 - fly) * 200 + Math.sin(u * 2 + i) * 6 * fly, lerp(70, 0, fly), u >= a.d.at - .6 ? 1 : 0);
    P(a.rg, a.x, 779, 40); a.rg.fire(u, a.d.at, 420, .6); }); };
 };

 /* 36 tools: a wall of tiles and a counter; then the camera pulls back and the wall is one small lit patch */
 CINE.cWall = (ctx, c) => {
  const {rig, hud} = ctx, CX = 1260, CYY = 560, field = I(rig, 'cn-field'), ICN = ['person', 'chat', 'cal', 'mail', 'site', 'tag', 'dollar', 'list', 'phone', 'call', 'gear', 'post', 'star', 'pin', 'clock', 'text', 'people', 'bolt'];
  const tiles = Array.from({length: 36}, (_, i) => { const g = I(rig, 'cn-tile'); ICO(g.c, ICN[i % ICN.length], 66, '#dff3ff', 7); return g; });
  const wk = KEY(rig, {depth: 12}), num = T(rig, '0', 340, GD, 900), lab = T(rig, c.t, 62, W, 700), more = KW(hud, c.more, 98), hot = [18, 1, 20], cdx = [-70, 30, 110], names = c.names.map((d, i) => ({d, i: hot[i], dx: cdx[i], chip: T(rig, d.t, 44, '#06121f', 800, 'cn-chipg')}));
  ctx.band(); ctx.shakes.push([c.moreAt, 10]);
  ctx.cam = u => { const m = io(seg(u, c.moreAt - .25, 1.2)), s = lerp(1, .36, m); return {s, x: (CX - 960) * s * m, y: (CYY - 540) * s * m, rx: lerp(3, 12, m), ry: lerp(-9, 5, m)}; };
  return u => { P(field, CX - 12, CYY - 12, -6, 1, 0, 0, 0, seg(u, c.moreAt - .25, .6) * .85);
   tiles.forEach((g, i) => { const col = i % 6, row = Math.floor(i / 6), t0 = .1 + (col + row) * .04, nm = names.find(n => n.i === i), h = nm ? io(seg(u, nm.d.at, .3)) * (1 - seg(u, c.moreAt - .3, .3)) : 0;
    P(g, CX + (col - 2.5) * 120, CYY + (row - 2.5) * 120, h * 90, back(seg(u, t0, .36)) * (1 + h * .45), 0, 0, 0, seg(u, t0, .1)); if (nm) g.c.classList.toggle('hot', h > .3); });
   names.forEach(n => { const col = n.i % 6, row = Math.floor(n.i / 6); P(n.chip, CX + (col - 2.5) * 120 + n.dx, CYY + (row - 2.5) * 120 - 92, 130, back(seg(u, n.d.at + .08, .35)), 0, 0, 0, seg(u, n.d.at + .08, .1) * (1 - seg(u, c.moreAt - .3, .2))); });
   num.c.textContent = String(Math.round(36 * io(seg(u, c.nAt, .9)))); P(wk, 316, 210, 60, 1.3 * back(seg(u, .05, .5)), 8, -18 + Math.sin(u * .9) * 26, -12); P(num, 440, 520, 40, back(seg(u, c.nAt - .1, .45)), 0, 10, 0, seg(u, c.nAt - .1, .1)); P(lab, 440, 745, 40, 1, 0, 10, 0, seg(u, c.nAt + .3, .3));
   P(more, 860, 930, 0); more.show(u, c.moreAt + .1, .06); };
 };

 /* eight calendars: five by script, three with no key, and then by hand, one time box at a time */
 CINE.cEight = (ctx, c) => {
  const {rig, hud} = ctx, head = KW(hud, c.head, 96), foot = KW(hud, c.foot, 84);
  const cs = Array.from({length: 8}, (_, i) => { const g = G(rig, 310, 280, 'cn-cal'); g.c.append(el('div', 'cn-cal-h')); const bx = Array.from({length: 12}, (_, j) => { const b = el('i'); b.style.left = (25 + (j % 4) * 66) + 'px'; b.style.top = (92 + Math.floor(j / 4) * 58) + 'px'; g.c.append(b); return b; });
   const tag = el('div', 'cn-cal-tag', i < 5 ? c.script : c.nokey); g.c.append(tag); return {g, bx, tag, x: 370 + (i % 4) * 360, y: 400 + Math.floor(i / 4) * 330}; });
  const cur = I(rig, 'cn-cursor'), csv = S('svg', {viewBox: '0 0 40 56', width: 50, height: 70}, cur.c); S('path', {d: 'M3 3 L3 44 L13 35 L20 52 L28 49 L21 32 L35 32 Z', fill: '#fff', stroke: '#06121f', 'stroke-width': 3, 'stroke-linejoin': 'round'}, csv);
  ctx.band(); ctx.shakes.push([c.noKeyAt, 12]); ctx.flashes.push([c.noKeyAt, RD, .2]);
  const FX = 1090, FY = 730, STEP = .19, T0 = c.handAt + .7;
  const pos = n => { n = Math.max(0, Math.min(35, n)); const q = cs[5 + Math.floor(n / 12)], j = n % 12; return [q.x - 155 + 25 + (j % 4) * 66 + 30, q.y - 140 + 92 + Math.floor(j / 4) * 58 + 22]; };
  ctx.cam = u => { const m = io(seg(u, c.handAt - .1, 1)), s = lerp(1, 1.5, m); return {s, x: (FX - 960) * s * m, y: (FY - 540) * s * m, rx: 5, ry: lerp(-6, 4, seg(u, 0, ctx.full))}; };
  return u => { P(head, 960, 150, 0); head.show(u, c.headAt ?? c.at, .06, c.handAt - .2);
   const f = (u - T0) / STEP, n = Math.floor(f);
   cs.forEach((q, i) => { const p = seg(u, c.at + i * .06, .5), scr = i < 5, t0 = scr ? c.scriptAt + .25 + i * .32 : c.noKeyAt, k = u - t0, bad = !scr && k > 0;
    P(q.g, q.x + (bad && k < .4 ? Math.sin(k * 60) * 8 * (1 - k / .4) : 0), q.y + (1 - e5(p)) * 240, scr && k > 0 ? pulse(u, t0 + .5, .4) * 40 : 0, 1, (1 - back(p)) * 70, 0, 0, clamp(p * 3));
    q.tag.style.opacity = clamp(k / .15); q.g.c.classList.toggle('bad', bad); q.g.c.classList.toggle('done', scr && k > .6);
    q.bx.forEach((b, j) => { b.className = scr ? (k > .1 + j * .04 ? 'm' : '') : (u >= T0 && (i - 5) * 12 + j <= n ? 'g' : ''); }); });
   const a = pos(n - 1), b = pos(n), e = e5((f - n) / .5), bob = pulse(u, T0 + Math.max(0, n) * STEP + STEP * .5, STEP * .5) * 7;
   P(cur, lerp(a[0], b[0], e), lerp(a[1], b[1], e) + bob, 60, 1.25, 0, 0, 0, seg(u, c.handAt + .2, .2));
   P(foot, 960, 965, 0); foot.show(u, c.handAt + .4, .06); };
 };
})();
