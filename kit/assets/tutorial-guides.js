/* Measured, source-coordinate tutorial cues. The SVG and the real media share
   one contain-fit viewport; no independent image zoom can move a target. */
(() => {
  const ns = "http://www.w3.org/2000/svg";
  const targets = [];
  const node = (name, attrs = {}) => {
    const item = document.createElementNS(ns, name);
    for (const [key, value] of Object.entries(attrs)) item.setAttribute(key, value);
    return item;
  };
  function mount(box, tl, spec) {
    if (!spec.cues?.length) return;
    const [width, height] = spec.native || [];
    if (![width,height].every(v=>Number.isFinite(v)&&v>0)) throw Error("Supply the real native source dimensions for tutorial cues");
    const svg = node("svg", {viewBox:`0 0 ${width} ${height}`, "aria-label":"Instruction highlights"});
    svg.classList.add("tutorial-guides"); box.append(svg);
    let previous;
    for (const cue of spec.cues) {
      const [x, y, w, h] = cue.rect;
      const pad = cue.pad ?? 12;
      const bounds = [Math.max(6,x-pad), Math.max(6,y-pad), Math.min(width-6,x+w+pad), Math.min(height-6,y+h+pad)];
      if (bounds[0] > x || bounds[1] > y || bounds[2] < x+w || bounds[3] < y+h)
        throw Error(`Clipped tutorial target: ${cue.label}`);
      targets.push({scene:spec.title, at:cue.at, label:cue.label, target:cue.rect, bounds, native:[width,height]});
      const group = node("g", {opacity:0, "data-tutorial-target":cue.label});
      const attrs = {x:bounds[0],y:bounds[1],width:bounds[2]-bounds[0],height:bounds[3]-bounds[1],rx:cue.radius ?? 16,fill:"none"};
      group.append(node("rect", {...attrs,stroke:"#10243b","stroke-width":13}),
        node("rect", {...attrs,stroke:"#ffe14f","stroke-width":6}));
      const textWidth = cue.label.length * 19 + 38;
      const lx = cue.labelAt?.[0] ?? Math.min(width-textWidth-20, x+w+42);
      const ly = cue.labelAt?.[1] ?? Math.min(height-65, Math.max(65, y+h/2-24));
      group.append(node("rect", {x:lx,y:ly,width:textWidth,height:58,rx:12,fill:"#ffe14f",stroke:"#10243b","stroke-width":4}));
      const text = node("text", {x:lx+19,y:ly+40,class:"tutorial-guide-label"}); text.textContent=cue.label;
      group.append(text); svg.append(group);
      const end = Math.min(cue.until ?? cue.at+1.55, spec.start+spec.duration-.04);
      tl.to(group,{attr:{opacity:1},duration:.12},Math.max(spec.start,cue.at-.12));
      tl.to(group,{attr:{opacity:0},duration:.16},end-.16);
      if (cue.cursor === false) continue;
      const point = cue.point || [x+w*.80, y+h*.74];
      const from = cue.from || previous || [Math.min(width-50,point[0]+210),Math.min(height-50,point[1]+160)];
      previous = point;
      const pointer = node("g", {opacity:0});
      pointer.append(node("path", {d:"M0 0 L1 43 L12 32 L23 55 L33 50 L22 28 L39 27 Z",fill:"#ffffff",stroke:"#10243b","stroke-width":4,"stroke-linejoin":"round"}));
      svg.append(pointer);
      tl.set(pointer,{x:from[0],y:from[1]},Math.max(spec.start,cue.at-.62));
      tl.to(pointer,{attr:{opacity:1},duration:.1},Math.max(spec.start,cue.at-.62));
      tl.to(pointer,{x:point[0],y:point[1],duration:.46,ease:"power2.inOut"},Math.max(spec.start,cue.at-.50));
      if (cue.click !== false) {
        const pulse = node("circle",{cx:point[0],cy:point[1],r:5,fill:"none",stroke:"#ffe14f","stroke-width":6,opacity:0});svg.append(pulse);
        tl.fromTo(pulse,{attr:{r:6,opacity:1}},{attr:{r:31,opacity:0},duration:.45,ease:"power2.out",immediateRender:false},cue.at);
        tl.to(pointer,{scale:.85,transformOrigin:"0 0",duration:.075},cue.at);
        tl.to(pointer,{scale:1,duration:.12},cue.at+.075);
      }
      tl.to(pointer,{attr:{opacity:0},duration:.15},Math.min(end-.15,cue.at+1.15));
    }
  }
  window.TutorialGuides = {mount, targets};
})();
