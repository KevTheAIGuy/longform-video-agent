/* Operator Desk v6 kit. Part of the Operator Desk v6 kit (cine scenes, marks, talking-head circle).
   The full-frame cine layer: window.CK (stage, camera, glass panels, type, LOGO and the {name} mark tokens). Its builders are
   assets/desk-cine-a.js and assets/desk-cine-b.js; a full-frame scene goes there when its card type is in window.CINE. */
/* Spectacle cut (v3), project file. The full-frame "cine" layer: a dark glass world with a floor grid, light beams and a
   moving camera. window.CK is the kit, window.CINE holds one builder per scene type (src/cine-a.js, src/cine-b.js).
   A builder gets (ctx, card) and returns draw(u), a pure function of scene-local seconds, so a frame is the same however it
   is reached. Positions are frame pixels (1920 x 1080) inside the camera rig; z is toward the viewer. Loaded before
   assets/desk-scenes.js, which sends a full-frame scene here when its card type is in window.CINE. */
(() => {
 const K = window.EPK, {clamp, out3, io, back, lerp, rnd, el, S} = K;
 const CY = '#18bfea', GD = '#ffe14f', MT = '#7df0b4', RD = '#ff5d5d', W = '#fff';
 const e5 = p => 1 - Math.pow(1 - clamp(p), 5), seg = (u, a, d) => clamp((u - a) / d);
 const pulse = (u, a, d = .5) => { const p = (u - a) / d; return p > 0 && p < 1 ? Math.sin(Math.PI * p) : 0; };

 // an item: a zero-size 3D anchor; its content box is centered on it
 function I(parent, cls) { const n = el('div', 'cn-i'), c = el('div', 'cn-c' + (cls ? ' ' + cls : '')); n.append(c); parent.append(n); n.c = c; return n; }
 const P = (n, x, y, z = 0, s = 1, rx = 0, ry = 0, rz = 0, o) => {
  n.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${Math.max(.001, s).toFixed(4)})`;
  if (o != null) n.style.opacity = clamp(o).toFixed(3);
 };
 // v4: the companies' own marks (window.EP.logos, set in the plan). LOGO() is the mark on its own; in any text, {claude} or
 // {codex} becomes the mark, inline, sized to the type around it.
 const LOGOS = (window.EP && window.EP.logos) || {};
 const LOGO = (parent, name, size, style = '') => { if (!LOGOS[name]) throw Error('No logo called ' + name); const im = el('img', 'cn-logo'); im.src = LOGOS[name]; im.alt = ''; im.style.cssText = `width:${size}px;height:auto;${style}`; parent.append(im); return im; };
 const rich = (node, text) => { node.textContent = ''; String(text).split(/(\{[a-z]+\})/).forEach(part => { const m = /^\{([a-z]+)\}$/.exec(part);
  if (m && LOGOS[m[1]]) { const im = el('img', 'cn-il'); im.src = LOGOS[m[1]]; im.alt = ''; node.append(im); } else if (part) node.append(part); }); return node; };
 const T = (parent, text, size = 60, color = W, weight = 800, cls = '') => { const n = I(parent, 'cn-t ' + cls); rich(n.c, text); Object.assign(n.c.style, {fontSize: size + 'px', color, fontWeight: weight}); return n; };
 // kinetic type: "|" breaks the line, *word* is gold; show(u, t0, stagger, outAt) flips each word up in turn
 function KW(parent, text, size = 110, o = {}) {
  const n = I(parent, 'cn-kw'); n.c.style.fontSize = size + 'px'; if (o.color) n.c.style.color = o.color; if (o.align) n.c.style.textAlign = o.align; n.ws = [];
  text.split('|').forEach(ln => { const row = el('div', 'cn-ln'); n.c.append(row); ln.split(' ').forEach(w => { const s = el('span', 'cn-w' + (w.includes('*') ? ' hot' : '') + (w[0] === '{' ? ' cn-wl' : '')); rich(s, w.replace(/\*/g, '')); row.append(s, ' '); n.ws.push(s); }); });
  n.show = (u, t0, st = .06, out) => { const q = out != null ? seg(u, out, .22) : 0;
   n.ws.forEach((s, i) => { const p = seg(u, t0 + i * st, .36); s.style.opacity = (clamp(p * 3) * (1 - q)).toFixed(3); s.style.transform = `translate(0px,${((1 - e5(p)) * 64 - q * 46).toFixed(1)}px) rotateX(${((1 - back(p)) * -78).toFixed(1)}deg)`; }); };
  return n;
 }
 const G = (parent, w, h, cls = '') => { const n = I(parent, 'cn-glass ' + cls); n.c.style.width = w + 'px'; n.c.style.height = h + 'px'; return n; };
 const V = (parent, w, h) => { const n = I(parent); n.svg = S('svg', {viewBox: `${-w / 2} ${-h / 2} ${w} ${h}`, width: w, height: h, style: 'display:block'}, n.c); return n; };
 const FS = parent => { const n = I(parent, 'cn-fs'); n.svg = S('svg', {viewBox: '0 0 1920 1080', width: 1920, height: 1080, style: 'display:block'}, n.c); return n; };
 const ICO = (parent, name, size, color = W, sw = 6, style = '') => { const sv = S('svg', {viewBox: '-60 -60 120 120', width: size, height: size, style: 'display:block;' + style}, parent); K.icon(sv, name, 84, color, sw); return sv; };
 function OBJ(parent, icon, size = 300, color = CY) { const n = I(parent, 'cn-obj'); Object.assign(n.c.style, {width: size + 'px', height: size + 'px', borderColor: color}); const sv = S('svg', {viewBox: '-60 -60 120 120'}, n.c); K.icon(sv, icon, 70, W, 6); return n; }
 // an extruded key; its origin is the middle of the hole in its head, the shaft runs along +x
 const KEYD = 'M60 8a52 52 0 1 0 49 70h96v26h24V78h22v20h26V78h13a8 8 0 0 0 8-8V50a8 8 0 0 0-8-8H109A52 52 0 0 0 60 8zM60 38a22 22 0 1 1 0 44a22 22 0 1 1 0-44z';
 function KEY(parent, o = {}) {
  const n = I(parent, 'cn-key'), D = o.depth || 11, hue = o.hue ?? 48; n.c.append(el('div', 'cn-kglow'));
  for (let i = D; i >= 0; i--) { const sv = S('svg', {viewBox: '0 0 306 112', width: 306, height: 112, class: 'cn-kl'});
   S('path', {d: KEYD, 'fill-rule': 'evenodd', fill: i ? `hsl(${hue} 92% ${Math.round(lerp(40, 17, i / D))}%)` : `hsl(${hue} 100% 66%)`}, sv);
   if (!i) S('path', {d: 'M120 51H284', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .6}, sv);
   sv.style.transform = `translateZ(${(-i * 3).toFixed(1)}px)`; n.c.append(sv); }
  return n;
 }
 function SP(parent, n = 18, color = GD) { const g = I(parent, 'cn-sp'), ps = Array.from({length: n}, () => { const d = el('i', 'cn-spark'); d.style.background = color; d.style.color = color; g.c.append(d); return d; });
  g.fire = (u, t0, pow = 260, d = .7) => { const p = (u - t0) / d, on = p > 0 && p < 1; g.style.opacity = on ? 1 : 0; if (!on) return;
   ps.forEach((s, i) => { const a = rnd(i * 7 + 3) * 6.283, r = (.35 + rnd(i * 3 + 1) * .65) * pow * e5(p); s.style.transform = `translate(${(Math.cos(a) * r).toFixed(1)}px,${(Math.sin(a) * r + p * p * 70).toFixed(1)}px) scale(${(1 - p).toFixed(3)})`; }); };
  return g; }
 function RING(parent, color = CY) { const n = I(parent, 'cn-ring'); n.c.style.borderColor = color;
  // the ring is drawn at its real size each frame (a scaled-up small ring showed stair-stepped edges in the render)
  n.fire = (u, t0, r = 300, d = .6) => { const p = (u - t0) / d, on = p > 0 && p < 1, k = on ? .1 + e5(p) * r / 100 : .1, st = n.c.style; st.opacity = on ? (1 - p).toFixed(3) : 0;
   st.width = st.height = (200 * k).toFixed(1) + 'px'; st.borderWidth = Math.min(34, 6 * k).toFixed(1) + 'px'; st.transform = 'translate(-50%,-50%)'; }; return n; }
 // a glowing line: grow(p) draws it on, dot(p) runs a packet along it
 function GL(svg, d, color = CY, w = 6) {
  const g = S('g', {}, svg), at = {d, fill: 'none', stroke: color, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1};
  const a = S('path', {...at, 'stroke-width': w * 3.4, opacity: .16}, g), b = S('path', {...at, 'stroke-width': w}, g), pt = K.along(d);
  const halo = S('circle', {r: w * 4.5, fill: color, opacity: 0}, g), dot = S('circle', {r: w * 1.7, fill: '#fff', opacity: 0}, g);
  g.grow = p => { p = clamp(p); const o = (1 - p).toFixed(4); a.setAttribute('stroke-dashoffset', o); b.setAttribute('stroke-dashoffset', o); a.style.visibility = b.style.visibility = p > 0 ? '' : 'hidden'; };
  g.dot = p => { const on = p > 0 && p < 1; dot.setAttribute('opacity', on ? 1 : 0); halo.setAttribute('opacity', on ? .4 : 0); if (!on) return; const q = pt(p);
   for (const c of [dot, halo]) { c.setAttribute('cx', q.x.toFixed(1)); c.setAttribute('cy', q.y.toFixed(1)); } };
  g.grow(0); return g;
 }
 // a glass monitor showing a real screen (an image, or a timed video already declared in the page)
 function MON(parent, w, h, media) { const n = I(parent, 'cn-mon'); n.c.style.width = w + 'px'; n.c.style.height = h + 'px'; const scr = el('div', 'cn-scr'); n.c.append(scr, el('div', 'cn-glare')); scr.append(media); n.scr = scr; return n; }
 function HL(mon, rect, k) { const n = el('div', 'cn-hl'); Object.assign(n.style, {left: (rect[0] * k - 8) + 'px', top: (rect[1] * k - 8) + 'px', width: (rect[2] * k + 16) + 'px', height: (rect[3] * k + 16) + 'px'}); mon.scr.append(n);
  n.draw = (u, at, dur) => { n.style.opacity = Math.min(seg(u, at, .25), clamp((at + dur - u) / .2)).toFixed(3); n.style.transform = `scale(${(1.22 - .22 * e5(seg(u, at, .3))).toFixed(3)})`; }; return n; }

 function mount(sec, s, full) {
  const card = s.card, root = el('div', 'cn'), bg = el('div', 'cn-bg'), fw = el('div', 'cn-floorwrap'), floor = el('div', 'cn-floor'), cam = el('div', 'cn-cam'), rig = el('div', 'cn-rig');
  const hud = el('div', 'cn-hud'), fx = el('div', 'cn-fx'), flash = el('div', 'cn-flash'), sweep = el('div', 'cn-sweep'), b1 = el('div', 'cn-beam'), b2 = el('div', 'cn-beam b2');
  fw.append(floor); bg.append(b1, b2, fw, el('div', 'cn-haze'));
  const dots = Array.from({length: 14}, (_, i) => { const d = el('i', 'cn-bok' + (i % 4 === 0 ? ' g' : '')); bg.append(d); return d; });
  const kick = card.kicker ? el('div', 'cn-kick', card.kicker) : null;
  cam.append(rig); fx.append(el('div', 'cn-vig'), sweep, flash); if (kick) fx.append(kick); root.append(bg, cam, hud, fx); sec.append(root);
  const ctx = {root, rig, hud, fx, card, full, s, cam: null, shakes: [], flashes: [], node: id => document.getElementById(id), band() { hud.prepend(el('div', 'cn-band')); }};
  if (!window.CINE[card.type]) throw Error('No cine scene called ' + card.type);
  const draw = window.CINE[card.type](ctx, card);
  return (u, t) => {
   draw(u);
   const c = (ctx.cam && ctx.cam(u)) || {}, ent = e5(u / .5); let sx = 0, sy = 0;
   for (const [t0, pow] of ctx.shakes) { const k = u - t0; if (k > 0 && k < .45) { const a = (1 - k / .45) ** 2 * (pow || 12); sx += Math.sin(k * 95) * a; sy += Math.cos(k * 77) * a * .7; } }
   const ry = (c.ry || 0) + Math.sin(t * .31) + (1 - ent) * 6, rx = (c.rx || 0) + Math.cos(t * .27) * .6;
   rig.style.transform = `translate3d(${(-(c.x || 0) + sx).toFixed(1)}px,${(-(c.y || 0) + sy).toFixed(1)}px,${((c.z || 0) - (1 - ent) * 240).toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${((c.s || 1) * (1 + .035 * clamp(u / full))).toFixed(4)})`;
   rig.style.opacity = u < .1 ? clamp(u / .1 + .2).toFixed(3) : '';
   floor.style.backgroundPosition = `0px ${((t * 50) % 120).toFixed(1)}px`;
   b1.style.transform = `translate(${(700 + Math.sin(t * .13) * 500).toFixed(1)}px,0px) rotate(${(24 + Math.sin(t * .17) * 6).toFixed(2)}deg)`;
   b2.style.transform = `translate(${(1500 + Math.cos(t * .11) * 420).toFixed(1)}px,0px) rotate(${(-20 + Math.cos(t * .19) * 5).toFixed(2)}deg)`;
   dots.forEach((d, i) => { const dep = .4 + rnd(i * 2 + 9) * 1.2; d.style.transform = `translate(${(rnd(i * 3 + 1) * 1920 + Math.sin(t * .2 + i) * 80 - ry * dep * 9 - (c.x || 0) * dep * .05).toFixed(1)}px,${(rnd(i * 5 + 2) * 900 + Math.cos(t * .16 + i * 2) * 50).toFixed(1)}px) scale(${dep.toFixed(2)})`; });
   const sw = u / .5; sweep.style.opacity = sw < 1 ? 1 : 0; sweep.style.transform = `translate(${(-500 + sw * 2900).toFixed(1)}px,0px) skewX(-18deg)`;
   let f = 0, fc = '#fff'; for (const [t0, col, amt] of ctx.flashes) { const k = u - t0; if (k >= 0 && k < .4) { const v = (1 - k / .4) ** 2 * (amt || .5); if (v > f) { f = v; fc = col || '#fff'; } } }
   flash.style.opacity = f.toFixed(3); flash.style.background = fc;
   if (kick) { kick.style.opacity = clamp(.55 + u / .25).toFixed(3); kick.style.transform = `translate(${((1 - e5(u / .4)) * -40).toFixed(1)}px,0px)`; }
  };
 }
 window.CK = {clamp, out3, io, back, lerp, rnd, el, S, K, e5, seg, pulse, I, P, T, KW, G, V, FS, ICO, OBJ, KEY, SP, RING, GL, MON, HL, LOGO, rich, mount, CY, GD, MT, RD, W};
 window.CINE = {};
})();
