/* Operator Desk v5 kit. Part of the Operator Desk kit.
   Builds every scene from window.EP (written by tools/desk_build.py): proof, wide, board, fullvis, clip3d, teaser. */
/* v6: plus the v6 additions: a recording playing in the box
   (sh.node), a shot that pushes in (sh.zoom), full-frame cine scenes (window.CINE), the corner presenter under the right-hand column
   (EP.pose), marks in 3D clip chips (EP.logos) and the talking-head circle on every stretch of full-frame graphics (EP.pips). */
/* Builds every scene from window.EP (written by tools/desk_build.py) on the Operator Desk v4 kit.
   Everything visible is a function of timeline time. Scene times are on the approved narration's clock.
   The motion graphics live in vis-kit.js, vis-a.js and vis-b.js (window.EPK, window.EPV). */
(() => {
 const EP = window.EP, K = window.EPK, V = window.EPV, P = window.EPP, tl = gsap.timeline({paused: true}), $ = id => document.getElementById(id);
 const {clamp, out3, io, back, lerp, rnd, el, makeBoard} = K;
 const [W0, W1] = EP.window || [0, EP.duration], OUT = W1 - W0, FPS = EP.fps;
 function clock(start, duration, elapsed, draw) {
  let t = elapsed; const state = {get seconds() { return t; }, set seconds(v) { t = v; draw(v); }};
  draw(t); tl.fromTo(state, {seconds: elapsed}, {seconds: elapsed + duration, duration, ease: 'none', immediateRender: false}, start);
 }

 const inset = OperatorDeskStage.poseForBounds(EP.bounds, {scale: .4});
 // v4 (v6): the corner presenter stands in the middle of the right-hand column, same size (the plan sets how far right)
 if (EP.pose && EP.pose.corner_x != null) inset.x = EP.pose.corner_x;
 // The stage and its ripple, as OperatorDeskStage.mount does it, but without mount's zero-time "wide" set on the presenter.
 // This episode opens on a corner-presenter scene, and with that set in place frame 0 rendered the presenter full size (seen in three
 // test renders). The cutout element is only ever used in its docked poses here, so it starts in the corner pose.
 if (typeof window.addStageRipple !== 'function') throw Error('Locked stage ripple missing');
 gsap.set($('presenter'), {...inset, transformOrigin: '0 0'});
 window.addStageRipple(tl, OUT, W0);
 tl.to($('stage').querySelector('.stage-grain-wash'), {x: -46, y: 25, duration: OUT, ease: OperatorDeskStage.ease}, 0);
 const adopt = (parent, ids) => ids.forEach(id => { const v = $(id); if (v) parent.append(v); });

 // the dark full-frame world used by the chapter board (it matches the 3D clips): soft lights drifting far behind
 const backdrop = host => {
  const bg = el('div', 'cut'); host.append(bg); const dots = Array.from({length: 8}, () => { const d = el('i', 'cut-dot'); bg.append(d); return d; });
  return {bg, draw(t) { dots.forEach((d, i) => { d.style.transform = `translate(${(rnd(i * 3 + 1) * 1920 + Math.sin(t * .22 + i) * 70).toFixed(1)}px,${(rnd(i * 5 + 2) * 1080 + Math.cos(t * .18 + i * 2) * 46).toFixed(1)}px) scale(${(.7 + rnd(i) * 1.3).toFixed(2)})`; }); }};
 };

 for (const s of EP.scenes) {
  const a = Math.max(s.start, W0), b = Math.min(s.end, W1); if (b - a <= 1e-6) continue;
  const start = a - W0, dur = b - a, elapsed = a - s.start, full = s.end - s.start, sec = $('scene-' + s.id);
  if (s.kind === 'wide') {
   const wrap = el('div', 'operator-desk-punch'); $('studio').append(wrap); adopt(wrap, [s.sources[0]]);
   if (s.pops && s.pops.length) {
    // Graphics that fly out from behind the presenter. The full picture is underneath, the graphics are in the middle, and the cutout of
    // the same take is drawn again on top, clipped to the graphics' own boxes, so the presenter's shoulder and hands pass in front of them.
    const over = el('div', 'operator-desk-punch'); $('over').append(over); adopt(over, [s.sources[1]]);
    const made = s.pops.map(p => {
     const [x, y, w, h] = p.rect, host = el('div', 'pop-card' + (p.bare ? ' pop-bare' : '')); Object.assign(host.style, {left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px'}); sec.append(host);
     if (!P[p.card.type]) throw Error('No fly-out graphic called ' + p.card.type);
     const vw = p.bare || p.card.type === 'logo' ? w : 500, vh = p.bare || p.card.type === 'logo' ? h : 330, svg = K.S('svg', {viewBox: `0 0 ${vw} ${vh}`, class: 'pop-svg'}, host), draw = P[p.card.type](svg, p.card, vw, vh);
     return {p, host, draw, fx: x + w / 2, fy: y + h / 2, w, h, ox: p.front ? x + w / 2 : p.side === 'L' ? 660 : 1260, oy: p.front ? y + h / 2 : 600};
    });
    clock(start, dur, elapsed, u => {
     let d = '';
     made.forEach(m => {
      const a = m.p.at, b = m.p.until, on = u >= a && (m.p.hold || u < b), f = !on ? 0 : !m.p.hold && u > b - .3 ? io((b - u) / .3) : back((u - a) / .5);
      const cx = lerp(m.ox, m.fx, f), cy = lerp(m.oy, m.fy, f), sc = lerp(m.p.front ? .7 : .1, 1, f);
      m.host.style.opacity = clamp(f * 5); m.host.style.transform = `translate(${(cx - m.fx).toFixed(2)}px,${(cy - m.fy).toFixed(2)}px) scale(${Math.max(.001, sc).toFixed(4)})`;
      if (on) m.draw(u - a);
      if (on && !m.p.front) { const hw = m.w * sc / 2 + 36, hh = m.h * sc / 2 + 36; d += `M${(cx - hw).toFixed(1)} ${(cy - hh).toFixed(1)}H${(cx + hw).toFixed(1)}V${(cy + hh).toFixed(1)}H${(cx - hw).toFixed(1)}Z`; }
     });
     over.style.opacity = d ? 1 : 0; over.style.clipPath = `path('${d || 'M0 0H1V1H0Z'}')`;
    });
   }
   if (s.title3d) {
    // The presenter's name as an extruded 3D title just above the desk: each letter is a stack of layers in real 3D space, flipping up in turn.
    const t = s.title3d, wrap = el('div', 'k3-wrap'), row = el('div', 'k3'), DEPTH = 22; sec.append(wrap); wrap.append(row); row.style.top = t.y + 'px';
    const bar = el('div', 'k3-bar'); wrap.append(bar); bar.style.top = (t.y + 104) + 'px';
    const letters = [...t.text].map(ch => { const L = el('span', 'k3-l' + (ch === ' ' ? ' k3-sp' : ''));
     if (ch !== ' ') { for (let i = DEPTH; i >= 1; i--) { const d = el('i', 'k3-d', ch); d.style.transform = `translateZ(${-i * 2.8}px)`; d.style.color = `hsl(48 100% ${Math.round(lerp(46, 22, i / DEPTH))}%)`; L.append(d); }
      const sh = el('i', 'k3-sh', ch); L.prepend(sh); L.append(el('i', 'k3-o', ch)); L.append(el('b', 'k3-f', ch)); }
     row.append(L); return L; });
    clock(start, dur, elapsed, u => {
     const k = u - t.at, on = k >= 0 && u < t.until, out = clamp((t.until - u) / .3);
     wrap.style.opacity = on ? out : 0; if (!on) return;
     row.style.transform = `translate(-50%,-50%) rotateY(${(Math.sin(k * 1.5) * 8).toFixed(2)}deg) rotateX(${(7 + Math.sin(k * 1.1) * 2.5 - (1 - out) * 60).toFixed(2)}deg) scale(${(1 + .03 * clamp(k / 4)).toFixed(4)})`;
     letters.forEach((L, i) => { const p = clamp((k - i * .035) / .5), e = p <= 0 ? 0 : back(p); L.style.opacity = clamp(p * 6); L.style.transform = `translateY(${((1 - out3(p)) * 80).toFixed(1)}px) rotateX(${((1 - e) * 96).toFixed(2)}deg)`;
      const f = L.lastChild; if (f && f.className === 'k3-f') f.style.backgroundPosition = `${(140 - ((k * 60 + i * 9) % 280)).toFixed(1)}% 0`; });
     const bw = 760 * out3((k - .45) / .45); bar.style.width = bw.toFixed(1) + 'px'; bar.style.marginLeft = (-bw / 2).toFixed(1) + 'px';
    });
   }
   if (s.blur) {
    // after the presenter stops talking, a blurred copy of the same picture fades in over the presenter, so the end-screen guides are what is sharp
    const soft = el('div', 'operator-desk-punch'); $('studio').append(soft); adopt(soft, [s.blur.source]);
    clock(start, dur, elapsed, u => { soft.style.opacity = io((u - s.blur.at) / s.blur.fade).toFixed(3); });
   }
   const off = s.start - W0, wins = (s.windows || []).filter(w => off + w[1] > 0).map(w => [Math.max(w[0], -off), w[1]]).filter(w => off + w[0] < OUT);
   if (wins.length) OperatorDeskStage.punchIn(tl, wrap, wins, {offset: off, fps: FPS, origin: EP.punchOrigin});
  } else if (s.kind === 'proof') {
   OperatorDeskStage.dock(tl, $('presenter'), start, 'cut', inset); adopt($('presenter'), s.sources);
   if (s.track) {
    // where we are in the video: a section's title appears when it starts and stays; earlier ones dim; later ones are not shown
    const k = s.track.n, box = el('div', 'trk'); sec.append(box); box.append(el('div', 'trk-h', 'In this video'));
    const rows = s.track.titles.slice(0, k).map((t, i) => { const r = el('div', 'trk-row'), b = el('b', '', s.track.marks[i]); r.append(b, el('span', '', t)); box.append(r); return r; });
    clock(start, dur, elapsed, u => {
     const p = s.track.enter ? out3((u - .3) / .5) : 1;
     rows.forEach((r, i) => {
      const cur = i === k - 1, was = i === k - 2;
      r.className = 'trk-row' + (cur && p > .5 ? ' cur' : '') + (!cur && !(was && p <= .5) ? ' done' : was && p <= .5 ? ' cur' : '');
      r.style.opacity = (cur ? p : was ? lerp(1, .5, p) : .5).toFixed(3); r.style.transform = `translate(${cur ? ((1 - p) * 26).toFixed(1) : 0}px,0px)`;
     });
    });
   }
   OperatorDeskElements.proofShots({container: sec, tl, start, duration: dur, elapsed, fullDuration: full, steps: [],
    shots: s.shots.map(sh => {
     if (!sh.card) return {at: sh.at, until: sh.until, label: sh.label, src: sh.src, node: sh.node ? $(sh.node) : undefined, native: sh.native, cues: sh.cues, zoom: sh.zoom, kicker: sh.kicker, caption: sh.caption};
     if (!V[sh.card.type]) throw Error('No graphic called ' + sh.card.type);
     const len = sh.until - sh.at;
     return {at: sh.at, until: sh.until, label: '', card: box => { const draw = V[sh.card.type](box, sh.card); return u => { if (u >= -.5 && u <= len + .5) draw(u); }; }};
    })});
  } else if (s.kind === 'fullvis' && window.CINE && window.CINE[s.card.type]) {
   // spectacle cut: a full-frame cinematic scene with its own world and camera (assets/desk-cine-*.js)
   const draw = window.CK.mount(sec, s, full); clock(start, dur, elapsed, u => draw(u, s.start + u));
  } else if (s.kind === 'fullvis') {
   // a motion graphic on its own, full frame, in the dark world (no presenter)
   const {bg, draw: drawBg} = backdrop(sec), host = el('div', 'fv-host'); bg.append(host); if (!V[s.card.type]) throw Error('No graphic called ' + s.card.type);
   const draw = V[s.card.type](host, s.card);
   clock(start, dur, elapsed, u => { drawBg(s.start + u); draw(u); const p = out3(u / .35); host.style.opacity = s.instant ? 1 : clamp(u / .1); host.style.transform = `translate(-50%,-50%) scale(${(1.24 * (.965 + .035 * (s.instant ? 1 : p)) * (1 + .02 * clamp(u / full))).toFixed(4)})`; });
  } else if (s.kind === 'board') {
   // The chapter board. Six cards, out of focus until their chapter; a bar of light crosses the next one and leaves it sharp.
   const {bg, draw: drawBg} = backdrop(sec), prog = el('div', 'cb-prog'); bg.append(el('div', 'cb-head', s.head), prog);
   const pips = EP.chapters.map(() => { const p = el('i'); prog.append(p); return p; });
   const cards = makeBoard(bg, EP.chapters), n = s.index, gx = [440, 960, 1480], gy = [400, 790], gs = .42;
   let move = null; if (n >= 6) { move = el('div', 'cb-move'); move.append(el('div', 'cb-k', s.kicker), el('div', 'cb-t', s.title)); bg.append(move); }
   clock(start, dur, elapsed, u => {
    drawBg(s.start + u);
    cards.forEach((c, i) => {
     const p0 = clamp((u - i * .025) / .3), enter = p0 <= 0 ? .001 : lerp(.9, 1, out3(p0)), X = gx[i % 3], Y = gy[i < 3 ? 0 : 1];
     if (n >= 6) { c.set(165 + i * 318, 250, .27 * enter, 0, p0 * 3, 1); c.reveal(1); c.done(1); c.glow(0); return; }
     const p = io((u - .3) / .75);
     if (i === n) {
      const r = clamp((u - .6) / .75), push = 1 + .035 * clamp((u - 1) / Math.max(.5, full - 1));
      c.set(lerp(X, 960, p), lerp(Y, 575, p), lerp(gs, 1.06, p) * enter * push, Math.sin(Math.PI * p) * -26, p0 * 3, 5); c.reveal(r); c.done(0); c.glow(r > 0 && r < 1 ? .7 : 0);
     } else { c.set(X + (X - 960) * .12 * p, Y + (Y - 575) * .14 * p, gs * enter * (1 - .05 * p), -5 + Math.sin(u * .7 + i) * 2, p0 * 3 * lerp(1, .34, p), 1); c.reveal(i < n ? 1 : 0); c.done(i < n ? 1 : 0); c.glow(0); }
    });
    pips.forEach((p, i) => { p.className = i < n ? 'on' : i === n && u > .9 ? 'cur' : ''; });
    if (move) { const p = clamp((u - .35) / .5); move.style.opacity = clamp((u - .35) / .15); move.style.transform = `translate(-50%,-50%) scale(${p <= 0 ? .001 : back(p)})`; }
   });
  } else if (s.kind === 'clip3d') {
   // A 3D clip full frame, with its words pinned to the objects (words stay out of the 3D so they can be edited).
   const wrap = el('div', 'operator-desk-punch'); $('studio').append(wrap); adopt(wrap, s.sources);
   const tr = (window.BLENDER_TRACKS || {})[s.clip]; if (!tr) throw Error('No 3D track for ' + s.clip);
   sec.append(el('div', 'c3-tint')); if (s.kicker) sec.append(el('div', 'cn-kick', s.kicker));   // spectacle cut: the clip sits in the same navy world, with the same corner label
   const k = 1920 / tr.width, labs = s.labels.map(L => { const pin = el('div', 'c3-pin'), chip = el('div', 'c3-chip' + (L.cls ? ' ' + L.cls : ''), L.text); pin.append(chip);
    if (L.logo && (EP.logos || {})[L.logo]) { const im = el('img', 'c3-logo'); im.src = EP.logos[L.logo]; im.alt = ''; chip.prepend(im); chip.classList.add('c3-haslogo'); }   // v4: the company's own mark beside its name
    sec.append(pin); if (!tr.anchors[L.anchor]) throw Error('No anchor ' + L.anchor); return {pin, chip, L, a: tr.anchors[L.anchor]}; });
   clock(start, dur, elapsed, u => {
    const i = Math.max(0, Math.min(tr.frames - 1, Math.round(u * tr.fps)));
    labs.forEach(({pin, chip, L, a}) => {
     const fx = L.fixed, x = fx ? fx[0] : a.x[i] * k + (L.dx || 0), y = fx ? fx[1] : a.y[i] * k + (L.dy || 0);
     pin.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; const p = out3((u - L.from) / .3) * (L.to != null ? clamp((L.to - u) / .18) : 1);
     chip.style.opacity = p; chip.style.transform = `translate(-50%,${L.below ? '0%' : '-100%'}) translate(0px,${((1 - p) * (L.below ? -14 : 14)).toFixed(1)}px)`;
    });
   });
  } else if (s.kind === 'teaser') {
   const wrap = el('div', 'operator-desk-punch'); $('studio').append(wrap); adopt(wrap, s.sources);
   const head = el('div', 'tz-head', s.head); sec.append(head);
   const labs = s.cuts.map(c => { const n = el('div', 'tz-lab', c.label); sec.append(n); return n; });
   clock(start, dur, elapsed, u => {
    head.style.opacity = clamp(u / .15);
    s.cuts.forEach((c, i) => { const on = u >= c.at && u < c.until, p = out3((u - c.at) / .22); labs[i].style.opacity = on ? 1 : 0; labs[i].style.transform = `translate(-50%,0) scale(${on ? lerp(1.25, 1, p).toFixed(4) : 1})`; });
    wrap.style.transform = `scale(${(1.04 + .03 * ((u * 1.11) % 1)).toFixed(4)})`;
   });
  } else if (s.kind === 'end') {
   const pose = OperatorDeskStage.poseForBounds(EP.bounds, {scale: s.scale}); pose.x = s.centerX - (EP.bounds[0] + EP.bounds[2]) / 2 * s.scale;
   OperatorDeskStage.dock(tl, $('presenter'), start, 'cut', pose); adopt($('presenter'), s.sources);
   const root = OperatorDeskElements.endScreen({container: sec, title: s.title}), ask = el('div', 'ep-ask', s.ask); root.append(ask);
   clock(start, dur, elapsed, u => { root.style.opacity = clamp(u / .25); const p = out3((u - s.askAt) / .34); ask.style.opacity = p; ask.style.transform = `translate(0px,${(1 - p) * 16}px)`; });
  }
 }
 // v4: the talking-head circle. On every unbroken stretch of full-frame graphics the presenter's face sits small in the bottom right corner;
 // the build cut one square clip per stretch from the takes, on the narration clock (tools/desk_build.py, PIP in the plan).
 for (const p of EP.pips || []) {
  const a = Math.max(p.start, W0), b = Math.min(p.end, W1), v = $(p.id); if (b - a <= 1e-6 || !v) continue;
  const ring = el('div', 'pip'), face = el('div', 'pip-face'), len = p.end - p.start; face.append(v); ring.append(el('i', 'pip-halo'), face); $('front-layer').append(ring);
  clock(a - W0, b - a, a - p.start, u => { const on = u >= 0 && u < len - 1e-4, q = clamp(u / .36);
   ring.style.opacity = on ? clamp(u / .1).toFixed(3) : 0; ring.style.transform = `scale(${(on && q > 0 ? lerp(.5, 1, back(q)) : .001).toFixed(4)})`; });
 }
 window.__episodeTimeline = tl;
})();
