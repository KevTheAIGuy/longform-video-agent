/* The demo film's own graphic: an example of adding a builder for one episode.
   A builder draws once and returns draw(u), u = seconds since the graphic started; everything visible is a function of u,
   so a frame looks the same however the renderer reaches it. Words and times come from the plan (src/plan.py), never from here.
   Helpers (window.EPK) are in assets/desk-draw.js: S, T, rect, line, dline, drawOn, icon, tile, token, pop, fadeIn, vis ... */
(() => {
 const {S, C, T, op, pop, fadeIn, rect, dline, drawOn, tile, vis} = window.EPK, V = window.EPV;

 // "tied": spoken phrases across the top, a picture under each; a wire is drawn from phrase to picture when its moment comes.
 // card: {type: "tied", kicker, words: [{t, icon, at}], note: {t, at}}       drawn on a 1500 x 860 canvas
 V.tied = (box, s) => {
  const svg = vis(box, s), n = s.words.length, gap = 1500 / n;
  const rows = s.words.map((w, i) => {
   const x = gap * (i + .5);
   const wire = dline(svg, `M${x} 262 C${x} 340 ${x} 380 ${x} 452`, C.y, 7);
   const chip = S('g', {opacity: 0}, svg); rect(chip, -190, -46, 380, 92, 46, C.panel, C.y, 4); T(chip, 0, 14, w.t, 38, '#fff', 800);
   const pic = tile(svg, w.icon, {w: 300, h: 230, rx: 26, size: 120, ink: C.mint, color: C.line});
   return {x, wire, chip, pic, at: w.at};
  });
  const note = T(svg, 750, 800, s.note.t, 46, C.sky, 700); op(note, 0);
  return u => {
   rows.forEach((r, i) => { pop(r.chip, r.x, 214, u, .15 + i * .12); drawOn(r.wire, u, r.at, .45); pop(r.pic.g, r.x, 572, u, r.at + .28); });
   fadeIn(note, u, s.note.at);
  };
 };
})();
