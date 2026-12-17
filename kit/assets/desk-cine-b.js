/* Operator Desk v6 kit. Part of the Operator Desk v6 kit (cine scenes, marks, talking-head circle).
   Full-frame cine scenes, set B (window.CINE). Same rules as set A. */
/* Spectacle cut (v3), project file. Full-frame scenes for chapters 2 to 7. Kit: src/cine-kit.js. */
(() => {
 const {clamp, io, back, lerp, el, S, K, e5, seg, pulse, I, P, T, KW, G, FS, ICO, OBJ, KEY, SP, RING, GL, LOGO, CY, GD, MT, RD, W} = window.CK, CINE = window.CINE;
 // v4: a company's own mark on a light disc, where a scene used to show a stand-in icon
 const DISC = (parent, name, size) => { const n = I(parent, 'cn-obj cn-disc'); Object.assign(n.c.style, {width: size + 'px', height: size + 'px'}); LOGO(n.c, name, Math.round(size * .62)); return n; };

 /* an office hallway: a copy of the key for every door; some get handed out, some hidden, one lost */
 CINE.cDoors = (ctx, c) => {
  const {rig, hud} = ctx, N = c.doors.length, ds = c.doors.map((t, i) => { const g = G(rig, 250, 540, 'cn-door'); g.c.append(el('div', 'cn-door-p', t), el('div', 'cn-door-k')); return {g, key: KEY(rig, {depth: 7}), x: 330 + i * 315, z: -i * 60}; });
  const caps = c.caps.map(t => KW(hud, t, 84)), T0 = [c.keysAt, c.handAt, c.hideAt, c.loseAt], q = T(rig, '?', 220, RD, 900), ppl = OBJ(rig, 'people', 210, CY), sign = T(rig, c.sign, 34, CY, 800, 'cn-kickc');
  ctx.band(); ctx.shakes.push([c.loseAt + .55, 10]);
  ctx.cam = u => ({ry: lerp(-13, 5, io(seg(u, 0, ctx.full))), x: lerp(-60, 80, seg(u, 0, ctx.full)), z: 60 * clamp(u / 8), rx: 3, y: 30});
  return u => { P(sign, 960, 150, 0, 1, 0, 0, 0, seg(u, .1, .3));
   ds.forEach((d, i) => { const p = seg(u, .05 + i * .07, .55); P(d.g, d.x, 560 + (1 - e5(p)) * 120, d.z - (1 - e5(p)) * 300, 1, 0, -16, 0, clamp(p * 3));
    const t0 = c.keysAt + i * .11; let x = d.x + 40, y = 590 + Math.sin(u * 2 + i) * 6, z = d.z + 70, s = .55 * back(seg(u, t0, .4)), rz = 0, o = seg(u, t0, .1);
    if (i === N - 1) { const k = Math.max(0, u - c.loseAt - .15); y += k * k * 900; rz = k * 300; x += k * 120; z += k * 300; }                                                 // lost
    else if (i % 2 === 0) { const h = io(seg(u, c.handAt + i * .07, .7)); x = lerp(x, 1640 + (i - 1) * 40, h); y = lerp(y, 260, h) - Math.sin(h * Math.PI) * 160; z += h * 120; rz = h * 360; s *= 1 - .35 * h; }   // handed out
    else { const h = io(seg(u, c.hideAt + (i - 1) * .1, .6)); y += h * 330; o *= 1 - h * .85; s *= 1 - .3 * h; }                                                              // hidden
    P(d.key, x, y, z, s, 0, -16 + Math.sin(u * 1.7 + i) * 18, rz, o); });
   P(ppl, 1660, 250, 40, back(seg(u, c.handAt - .1, .4)), 0, -10, 0, seg(u, c.handAt - .1, .1));
   const L = ds[N - 1]; P(q, L.x + 40, 590, L.z + 130, back(seg(u, c.loseAt + .55, .35)), 0, 0, 0, seg(u, c.loseAt + .55, .1));
   caps.forEach((k, i) => { P(k, 960, 968, 0); k.show(u, T0[i], .05, T0[i + 1] != null ? T0[i + 1] - .12 : undefined); }); };
 };

 /* a kinetic title on its own, with an optional object above it */
 CINE.cTitle = (ctx, c) => {
  const {rig, hud} = ctx, kw = KW(rig, c.t, c.size || 190), sub = c.sub ? T(hud, c.sub, 58, '#cfeaff', 600) : null, ob = c.logo ? DISC(rig, c.logo, 230) : c.icon ? OBJ(rig, c.icon, 230, GD) : null, rg = RING(rig, GD), pre = c.pre ? KW(rig, c.pre.t, c.pre.size || 150) : null;
  ctx.shakes.push([c.at ?? .1, 10]); ctx.cam = u => ({z: 90 * clamp(u / 3), ry: Math.sin(u * .7) * 5});
  return u => { if (pre) { P(pre, 960, 500, 80); pre.show(u, c.pre.at ?? .1, .08, (c.at ?? .05) - .12); } if (ob) P(ob, 960, 240, 40, back(seg(u, .02, .45)), 0, Math.sin(u * 1.2) * 20); P(kw, 960, ob ? 610 : 500, 80); kw.show(u, c.at ?? .05, .09);
   if (sub) P(sub, 960, ob ? 900 : 790, 0, 1, 0, 0, 0, seg(u, c.subAt ?? .6, .3)); P(rg, 960, ob ? 240 : 500, 0); rg.fire(u, c.at ?? .1, 800, .8); };
 };

 /* the visitor badge: it spins in on its strap, and it can be pulled back up */
 CINE.cBadge = (ctx, c) => {
  const {rig, hud} = ctx, strap = I(rig, 'cn-strap'), b = G(rig, 520, 700, 'cn-badge'); b.c.append(el('div', 'cn-badge-h', 'VISITOR')); const av = el('div', 'cn-badge-a'); b.c.append(av); if (c.logo) { av.classList.add('lg'); LOGO(av, c.logo, 96); } else { const sv = S('svg', {viewBox: '-60 -60 120 120'}, av); K.icon(sv, 'bot', 80, '#06121f', 7); } b.c.append(el('div', 'cn-badge-n', c.name));
  c.rooms.forEach(r => { const row = el('div', 'cn-badge-r' + (r.ok ? '' : ' no')); row.append(el('span', '', r.t), el('b', '', r.ok ? '✓' : '✕')); b.c.append(row); });
  const back2 = KW(hud, c.back, 150), rg = RING(rig, GD), sp = SP(rig, 24, GD); ctx.flashes.push([c.badgeAt + .5, GD, .2]);
  ctx.cam = u => ({z: 50 * clamp(u / 5), ry: Math.sin(u * .5) * 4});
  return u => { const p = e5(seg(u, c.badgeAt - .2, .9)), k = io(seg(u, c.backAt - .1, .7)), sw = Math.sin(u * 1.6) * 4 * (1 - k), x = lerp(960, 1500, k), y = lerp(610, 520, k) - (1 - p) * 950, s = lerp(1, .66, k);
   P(b, x, y, 60, s, 0, (1 - p) * 540 + sw * 2, sw, 1); P(strap, x, y - 350 * s - 600, 40, 1, 0, 0, sw * .5);
   P(rg, 960, 610, 0); rg.fire(u, c.badgeAt + .5, 800, .8); P(sp, 960, 610, 100); sp.fire(u, c.badgeAt + .5, 480, .8);
   P(back2, 690, 540, 0); back2.show(u, c.backAt + .15, .08); };
 };

 /* what the official one changes: three panels that light up one at a time */
 CINE.cChanges = (ctx, c) => {
  const {rig, hud} = ctx, head = KW(hud, c.head.t, 88), ps = c.items.map((d, i) => { const g = G(rig, 500, 600, 'cn-chg'); g.c.append(el('div', 'cn-chg-n', String(i + 1)), el('div', 'cn-chg-t', d.t), el('div', 'cn-chg-s', d.sub));
   return {d, g, ob: d.count ? null : OBJ(rig, d.icon, 210, CY), cnt: d.count ? T(rig, '36', 128, GD, 900) : null, rg: RING(rig, GD), x: 357 + i * 480}; });
  c.items.forEach(d => ctx.shakes.push([d.at, 8]));
  ctx.cam = u => ({rx: 4, ry: Math.sin(u * .35) * 2, z: 40 * clamp(u / 8)});
  return u => { P(head, 960, 182, 0); head.show(u, c.head.at, .05);
   ps.forEach((q, i) => { const p = seg(u, .05 + i * .08, .5), on = e5(seg(u, q.d.at, .45)), b = back(seg(u, q.d.at, .45));
    P(q.g, q.x, 672 + (1 - e5(p)) * 200, on * 30, .9 * (1 + .03 * on), 0, (1 - on) * (i - 1) * -16 + (i - 1) * -2, 0, clamp(p * 3) * lerp(.42, 1, on)); q.g.c.classList.toggle('on', u >= q.d.at);
    if (q.ob) P(q.ob, q.x, 580, 80, b, 0, Math.sin(u * 1.4 + i) * 16, 0, seg(u, q.d.at, .1)); P(q.rg, q.x, 580, 50); q.rg.fire(u, q.d.at, 500, .7);
    if (q.cnt) { const k = seg(u, q.d.at + .3, 1.2); q.cnt.c.textContent = k >= 1 ? '100s' : String(Math.round(lerp(36, 99, io(k)))); P(q.cnt, q.x, 606, 60, b * (1 + .25 * pulse(u, q.d.at + 1.5, .35)), 0, 0, 0, seg(u, q.d.at, .1)); } }); };
 };

 /* over to HighLevel to sign in: a hand-off from one window to the other, dots in the fields, signed in */
 CINE.cSignin = (ctx, c) => {
  const {rig, hud} = ctx, fs = FS(rig), a = G(rig, 520, 420, 'cn-win'), b = G(rig, 660, 640, 'cn-win'); a.c.append(el('div', 'cn-win-h', c.from)); b.c.append(el('div', 'cn-win-h', c.to)); if (c.logo) LOGO(a.c, c.logo, 176, 'display:block;margin:64px auto 0'); else ICO(a.c, 'spark', 190, GD, 6, 'margin:50px auto 0');
  const f1 = el('div', 'cn-fld'), f2 = el('div', 'cn-fld'), btn = el('div', 'cn-btn', 'Sign in'); f1.append(el('small', '', 'Email'), el('span')); f2.append(el('small', '', 'Password'), el('span')); b.c.append(f1, f2, btn);
  const ln = GL(fs.svg, 'M790 480 C900 300 990 300 1010 470', GD, 7), cap = KW(hud, c.cap.t, 80), rg = RING(rig, MT), sp = SP(rig, 20, MT); ctx.band(); ctx.flashes.push([c.okAt, MT, .18]);
  ctx.cam = u => { const m = io(seg(u, c.goAt, .9)); return {x: lerp(-120, 170, m), z: lerp(0, 120, m), ry: lerp(8, -5, m)}; };
  return u => { const m = io(seg(u, c.goAt, .9)), ok = u >= c.okAt; P(a, 520, 540, -100 * m, 1, 0, 12, 0, lerp(1, .55, m)); P(b, 1300, 540, 60 * m, .92 + .08 * back(seg(u, .1, .5)), 0, -10 + 8 * m);
   ln.grow(seg(u, c.goAt - .1, .6)); ln.dot(seg(u, c.goAt, .7));
   f1.lastChild.textContent = '•'.repeat(Math.floor(seg(u, c.typeAt, .7) * 14)); f2.lastChild.textContent = '•'.repeat(Math.floor(seg(u, c.typeAt + .8, .6) * 10));
   btn.classList.toggle('ok', ok); btn.textContent = ok ? 'Signed in ✓' : 'Sign in'; btn.style.transform = `scale(${(1 - .06 * pulse(u, c.okAt - .12, .24)).toFixed(3)})`;
   P(rg, 1300, 716, 80); rg.fire(u, c.okAt, 520, .7); P(sp, 1300, 716, 120); sp.fire(u, c.okAt, 340, .8); P(cap, 890, 985, 0); cap.show(u, c.cap.at, .05); };
 };

 /* every single one has its own switch: a wall of 184 switches flips on in a wave */
 CINE.cSwitches = (ctx, c) => {
  const {rig, hud} = ctx, COLS = 23, ROWS = 8, MID = 3 * COLS + 11, wall = I(rig), sw = Array.from({length: COLS * ROWS}, (_, i) => { const d = el('div', 'cn-sw'), cx = i % COLS, cy = Math.floor(i / COLS); d.style.cssText = `position:absolute;left:${(cx - 11) * 104 - 42}px;top:${(cy - 3.5) * 84 - 22}px`; d.append(el('i')); wall.c.append(d); return d; });
  ctx.band(); const pan = G(hud, 600, 310, ''), bar = G(hud, 1300, 156, ''), big = T(hud, c.big, 190, GD, 900), bt = T(hud, c.bigT, 50, W, 700), ar = c.areas.map(d => KW(hud, d.t, 130)), each = KW(hud, c.each, 96);
  ctx.cam = u => { const z = io(seg(u, c.eachAt - .2, 1)), f = seg(u, 0, ctx.full); return {ry: lerp(-16, 10, f) * (1 - z), rx: 8 * (1 - z), x: lerp(-220, 220, f) * (1 - z), y: -62 * 2.6 * z, s: lerp(1, 2.6, z)}; };
  return u => { P(wall, 960, 520, 0); sw.forEach((d, i) => { const cx = i % COLS, cy = Math.floor(i / COLS); let on = seg(u, .1 + (cx + cy * 1.7) * .045, .18); if (i === MID) on *= 1 - pulse(u, c.eachAt + .5, 1.1);
    d.classList.toggle('on', on > .5); d.firstChild.style.transform = `translate(${(on * 40).toFixed(1)}px,0px)`; });
   const o = 1 - seg(u, c.eachAt - .3, .3); P(pan, 340, 296, 0, back(seg(u, .05, .45)), 0, 0, 0, o); P(bar, 880, 930, 0, 1, 0, 0, 0, seg(u, .2, .3)); P(big, 340, 249, 0, back(seg(u, .05, .45)), 0, 0, 0, o); P(bt, 340, 379, 0, 1, 0, 0, 0, seg(u, .3, .3) * o);
   ar.forEach((k, i) => { P(k, 880, 930, 0); k.show(u, c.areas[i].at, .05, c.areas[i + 1] ? c.areas[i + 1].at - .1 : c.eachAt - .15); });
   P(each, 880, 930, 0); each.show(u, c.eachAt, .06); };
 };

 /* shutting it off: unplug either side, and the badge goes back up */
 CINE.cRevoke = (ctx, c) => {
  const {rig, hud} = ctx, fs = FS(rig), mk = (d, x, ic, i) => { const g = G(rig, 520, 520, 'cn-win'); g.c.append(el('div', 'cn-win-h', d.t)); if (d.logo === 'highlevel') LOGO(g.c, d.logo, 400, 'display:block;margin:96px auto 0'); else if (d.logo) LOGO(g.c, d.logo, 176, 'display:block;margin:52px auto 0'); else ICO(g.c, ic, 200, W, 6, 'margin:36px auto 0'); const s = el('div', 'cn-win-s', d.sub); g.c.append(s); return {d, g, x, s, i, xo: OBJ(rig, 'x', 150, RD), sp: SP(rig, 18, RD)}; };
  const A = mk(c.a, 430, 'spark', 0), B = mk(c.b, 1490, 'site', 1), l1 = GL(fs.svg, 'M960 470 C860 470 800 540 690 540', CY, 8), l2 = GL(fs.svg, 'M960 470 C1060 470 1120 540 1230 540', CY, 8);
  const bd = G(rig, 190, 250, 'cn-badge cn-mini'); const bav = el('div', 'cn-badge-a'); bd.c.append(el('div', 'cn-badge-h', 'VISITOR'), bav); if (c.badge) { bav.classList.add('lg'); LOGO(bav, c.badge, 66); } const kw = KW(hud, c.stamp.t, 96);
  ctx.band(); [c.a.at, c.b.at].forEach(t => ctx.shakes.push([t, 9]));
  ctx.cam = u => ({z: 40 * clamp(u / 6), rx: 3});
  return u => { [A, B].forEach(w => { const k = seg(u, w.d.at, .4); P(w.g, w.x, 540, 0, .9 + .1 * back(seg(u, .05 + w.i * .1, .5)), 0, w.i ? -12 : 12); w.g.c.classList.toggle('off', u >= w.d.at); w.s.style.opacity = seg(u, w.d.at - .1, .25);
     P(w.xo, w.x + 210, 320, 90, back(k), 0, 0, 0, clamp(k * 5)); P(w.sp, w.i ? 1230 : 690, 540, 60); w.sp.fire(u, w.d.at, 240, .6); });
   l1.grow(Math.min(seg(u, .3, .5), 1 - e5(seg(u, c.a.at, .35)))); l2.grow(Math.min(seg(u, .3, .5), 1 - e5(seg(u, c.b.at, .35))));
   P(bd, 960, 600 - io(seg(u, c.stamp.at - .15, .6)) * 900, 80, back(seg(u, .35, .45)), 0, Math.sin(u * 1.5) * 12, Math.sin(u * 1.9) * 5);
   P(kw, 960, 968, 0); kw.show(u, c.stamp.at, .06); };
 };

 /* HighLevel said no: the workflow runs at the gate and bounces off */
 CINE.cDenied = (ctx, c) => {
  const {rig, hud} = ctx, win = G(rig, 520, 600, 'cn-win'); win.c.append(el('div', 'cn-win-h', c.who)); ICO(win.c, 'lock', 220, W, 6, 'margin:70px auto 0');
  const ns = c.nodes.map(t => { const g = G(rig, 250, 130, 'cn-node'); g.c.textContent = t; return g; }), no = KW(hud, c.no, 400, {color: RD}), not = KW(hud, c.not, 100), sp = SP(rig, 30, RD), rg = RING(rig, RD);
  ctx.band(); ctx.shakes.push([c.noAt, 22]); ctx.flashes.push([c.noAt, RD, .45]);
  ctx.cam = u => ({ry: -6 + 4 * seg(u, 0, ctx.full), z: 50 * clamp(u / 4)});
  return u => { const k = u - c.noAt, adv = e5(seg(u, .05, Math.max(.3, c.noAt - .05))), rec = k > 0 ? e5(k / .5) : 0;
   P(win, 1400, 492, 0, .94 * (1 + .05 * pulse(u, c.noAt, .3)), 0, -14); win.c.classList.toggle('off', k > 0);
   ns.forEach((g, i) => { const j = ns.length - 1 - i; P(g, lerp(-300 - j * 290, 985 - j * 290, adv) - rec * (160 + j * 40), 540 + Math.sin(u * 2 + i) * 8, 30, 1, 0, 10, k > 0 ? Math.sin(k * 30 + i) * 6 * Math.max(0, 1 - k / .5) : 0, k > 0 ? 1 - .9 * seg(k, .15, .45) : 1); });
   P(no, 860, 470, 0, 1 + (1 - e5(seg(u, c.noAt, .22))) * 1.6, 0, 0, -8); no.show(u, c.noAt - .02, .02);
   P(sp, 1128, 530, 100); sp.fire(u, c.noAt, 420, .7); P(rg, 1128, 530, 40); rg.fire(u, c.noAt, 700, .6); P(not, 960, 950, 0); not.show(u, c.notAt, .07); };
 };

 /* the verdict: four jobs go through the MCP door, "1 sign-in beats 3 keys", then the two jobs that keep their keys */
 CINE.cVerdict = (ctx, c) => {
  const {rig, hud} = ctx, GX = 2400, fs = FS(rig), t1 = KW(rig, c.sw.title, 130, {align: 'left'}), door = G(rig, 360, 600, 'cn-portal'); door.c.append(el('div', 'cn-portal-t', 'MCP'));
  const mk = (d, i, x0) => { const g = G(rig, 690, 124, 'cn-job'); ICO(g.c, d.icon, 84, W, 7); g.c.append(el('span', '', d.t), el('b', '', '✓')); const y = 405 + i * 150; return {d, g, y, x0, ln: x0 ? null : GL(fs.svg, `M988 ${y} C1120 ${y} 1130 600 1258 600`, MT, 6)}; };
  const sw = c.sw.items.map((d, i) => mk(d, i, 0)), kp = c.keep.items.map((d, i) => mk(d, i + .7, GX)), beat = KW(hud, c.beat.t, 150), more = KW(hud, c.more.t, 66), t2 = KW(rig, c.keep.title, 130, {align: 'left'}), sub2 = T(rig, c.keep.sub, 56, '#cfeaff', 600), key = KEY(rig, {depth: 16});
  ctx.shakes.push([c.beat.at, 14]); ctx.flashes.push([c.beat.at, GD, .25]);
  ctx.cam = u => ({x: GX * io(seg(u, c.keep.at - .5, .9)), ry: Math.sin(u * .3) * 3, z: 30 * clamp(u / 10)});
  return u => { const bt = seg(u, c.beat.at - .1, .25), dim = 1 - bt;   // the list is fully gone under the headline (a faint ghost of it read as an unfinished fade)
   P(t1, 640, 232, 40, 1, 0, 0, 0, dim); t1.show(u, .05, .06); P(door, 1440, 600, 0, .9 + .1 * back(seg(u, .1, .5)), 0, -16, 0, dim); fs.style.opacity = dim.toFixed(3);
   sw.forEach(j => { const p = seg(u, j.d.at, .45); P(j.g, 642 - (1 - e5(p)) * 900, j.y, 30, 1, 0, 8, 0, clamp(p * 4) * dim); j.ln.grow(seg(u, j.d.at + .25, .45)); j.ln.dot(seg(u, j.d.at + .25, .6)); j.g.c.classList.toggle('on', u >= j.d.at + .7); });
   P(beat, 960, 470, 0, 1 + (1 - e5(seg(u, c.beat.at, .25))) * .8); beat.show(u, c.beat.at, .05, c.keep.at - .55); P(more, 960, 650, 0); more.show(u, c.more.at, .04, c.keep.at - .55);
   P(t2, GX + 640, 232, 40); t2.show(u, c.keep.at, .06); P(sub2, GX + 420, 358, 40, 1, 0, 0, 0, seg(u, c.keep.at + .5, .3));
   kp.forEach(j => { const p = seg(u, j.d.at, .45); P(j.g, GX + 642 - (1 - e5(p)) * 900, j.y, 30, 1, 0, 8, 0, clamp(p * 4)); j.g.c.classList.toggle('kept', u >= j.d.at + .3); });
   P(key, GX + 1170, 650, 60, 2.15 * back(seg(u, c.keep.at - .1, .6)), 8, -20 + Math.sin(u * .8) * 30, -18); };
 };

 /* three rules: big numbered slabs, the one being said comes forward */
 CINE.cRules = (ctx, c) => {
  const {rig, hud} = ctx, head = KW(hud, c.head.t, 110), rs = c.items.map((d, i) => { const g = G(rig, 1260, 196, 'cn-rule'); g.c.append(el('b', '', String(i + 1))); ICO(g.c, d.icon, 120, CY, 7); g.c.append(el('span', '', d.t)); return {d, g, rg: RING(rig, GD)}; });
  c.items.forEach(d => ctx.shakes.push([d.at, 9]));
  ctx.cam = u => ({rx: 5, ry: Math.sin(u * .4) * 4, z: 40 * clamp(u / 8), y: -30});
  return u => { P(head, 960, 150, 0); head.show(u, c.head.at, c.head.stagger || .07);
   rs.forEach((r, i) => { const p = seg(u, r.d.at, .5), nx = c.items[i + 1] ? c.items[i + 1].at : 1e9, act = Math.min(e5(p), 1 - io(seg(u, nx - .1, .4)));
    P(r.g, 850, 370 + i * 222, act * 90, 1 + .05 * act, (1 - back(p)) * -88, 0, 0, clamp(p * 4)); r.g.c.classList.toggle('on', u >= r.d.at && u < nx); P(r.rg, 290, 370 + i * 222, 60); r.rg.fire(u, r.d.at, 420, .6); }); };
 };
})();
