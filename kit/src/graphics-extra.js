/* This episode's own graphics. Add builders to window.EPV (box and full-frame graphics) or window.EPP (fly-out cards).
   A builder draws once and returns draw(u), u = seconds since the graphic started; everything visible is a function of u.
   Copy the pattern from assets/desk-graphics-a.js. Words come from the plan, never from this file.

   (() => {
    const {S, C, T, at, op, pop, fadeIn, line, dline, drawOn, rect, icon, token, vis} = window.EPK, V = window.EPV;
    V.myidea = (box, s) => { const svg = vis(box, s), a = token(svg, 'spark', s.t, {r: 80}); return u => pop(a.g, 750, 430, u, s.at); };
   })();
*/
