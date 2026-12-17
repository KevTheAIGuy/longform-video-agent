/* Neutral adapters from the Operator Desk reference build. No media generation or episode clocks. */
(() => {
 const NS='http://www.w3.org/2000/svg',colors=['#AAF6C9','#ffe14f','#D7B5FF','#FFABA7'];
 const clamp=x=>Math.max(0,Math.min(1,x));
 const out3=p=>1-Math.pow(1-clamp(p),3);
 const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n;};
 const svg=(tag,attrs={})=>{const n=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,v);return n;};
 function clock(tl,start,duration,elapsed,draw){if(!(duration>0)||start<0||elapsed<0)throw Error('Invalid finite element clock');let t=elapsed;const state={get seconds(){return t;},set seconds(v){t=v;draw(v);}};draw(t);tl.fromTo(state,{seconds:elapsed},{seconds:elapsed+duration,duration,ease:'none',immediateRender:false},start);}
 function signalGraph({container,tl,start=0,duration,elapsed=0,nodes,edges,width=1700,height=688}){
  if(!nodes.length||new Set(nodes.map(n=>n.id)).size!==nodes.length)throw Error('Graph nodes need unique IDs');
  const root=el('div','od-graph'),routes=svg('svg',{viewBox:`0 0 ${width} ${height}`,class:'od-routes'});root.style.width=width+'px';root.style.height=height+'px';root.append(routes);container.append(root);
  const tiles=nodes.map((n,i)=>{const[x,y,w,h]=n.rect;if(x<0||y<0||x+w>width||y+h>height)throw Error('Node outside graph: '+n.id);const card=el('article','od-node'+(n.compact||h<210||w<500?' od-node-compact':''));Object.assign(card.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});card.append(el('b','',n.number||String(i+1).padStart(2,'0')),el('strong','',n.title),el('span','',n.detail||''));root.append(card);return{n,card,color:n.color||colors[i%colors.length]};});
  const paths=edges.map(e=>{const from=nodes.find(n=>n.id===e.from),to=nodes.find(n=>n.id===e.to);if(!from||!to)throw Error('Unknown graph endpoint');const arrive=e.arrive??to.at,depart=e.depart??Math.max(from.at+.24,arrive-.85);if(!(arrive>depart)||Math.abs(arrive-to.at)>.001)throw Error('Packet arrival and receiver activation must agree');const group=svg('g'),rail=svg('path',{d:e.path,fill:'none',stroke:'#91aac5','stroke-width':6,opacity:.25}),ink=svg('path',{d:e.path,fill:'none',stroke:'#ffe14f','stroke-width':5,'stroke-linecap':'round'});group.append(rail,ink);routes.append(group);const length=ink.getTotalLength();ink.setAttribute('stroke-dasharray',length);const p=ink.getPointAtLength(length),q=ink.getPointAtLength(Math.max(0,length-1)),angle=Math.atan2(p.y-q.y,p.x-q.x),c=Math.cos(angle),s=Math.sin(angle);const tip=svg('polygon',{points:`${p.x},${p.y} ${p.x-13*c-9*s},${p.y-13*s+9*c} ${p.x-13*c+9*s},${p.y-13*s-9*c}`,fill:'#ffe14f'});group.append(tip);const dots=[7,6,5].map(r=>svg('circle',{r,fill:'#fff5a3',stroke:'#fff','stroke-width':1.5}));dots.forEach(d=>group.append(d));return{group,ink,tip,length,dots,arrive,depart};});
  clock(tl,start,duration,elapsed,t=>{
   tiles.forEach(({n,card,color})=>{const reveal=n.reveal??Math.max(0,n.at-.38),p=clamp((t-reveal)/.38),ease=Math.sin(p*Math.PI/2);gsap.set(card,{opacity:p,y:16*(1-ease),rotationX:-10*(1-ease),scale:.97+.03*ease});card.style.borderColor=t>=n.at?color:'#7e9fba';card.querySelector('b').style.color=color;});
   paths.forEach(({group,ink,tip,length,dots,arrive,depart})=>{const travel=arrive-depart,time=t-depart,p=clamp(time/travel);group.setAttribute('opacity',clamp(time/.2));ink.setAttribute('stroke-dashoffset',(1-p)*length);tip.setAttribute('opacity',p>.96?1:0);dots.forEach((d,j)=>{const e=time-j*.24,phase=e<travel?e/travel:((e-travel)/1.35)%1,point=ink.getPointAtLength(clamp(phase)*length);d.setAttribute('cx',point.x);d.setAttribute('cy',point.y);d.setAttribute('opacity',e>=0?Math.sin(Math.PI*clamp(phase))**.42:0);});});
  });return root;
 }
 function fourStepFlow({container,tl,start=0,duration,elapsed=0,fullDuration=duration,title,items}){
  if(items.length!==4)throw Error('Four-step layout needs four items');const panel=el('section','od-panel');panel.append(el('h2','',title));container.append(panel);
  const rects=[[0,0,740,270],[960,0,740,270],[960,418,740,270],[0,418,740,270]],nodes=items.map((item,i)=>({...item,id:item.id||String(i),at:item.at??(i+.5)*fullDuration/5,rect:rects[i]}));
  signalGraph({container:panel,tl,start,duration,elapsed,nodes,edges:['M750 135 H948','M1330 280 V408','M950 553 H752'].map((path,i)=>({from:nodes[i].id,to:nodes[i+1].id,path}))});return panel;
 }
 function focus({proof,tl,start=0,duration,elapsed=0,native,cues}){
  const[W,H]=native,root=svg('svg',{viewBox:`0 0 ${W} ${H}`,class:'tutorial-guides od-focus'});proof.append(root);
  const groups=cues.map(c=>{const[x,y,w,h]=c.rect;if(x<0||y<0||w<=0||h<=0||x+w>W||y+h>H||!(c.until>c.at))throw Error('Invalid full target/time: '+c.label);const g=svg('g'),pd=[].concat(c.pad??10),padX=pd[0],padY=pd[1]??pd[0],thin=padY<6,b={x:Math.max(0,x-padX),y:Math.max(0,y-padY),width:Math.min(W,x+w+padX)-Math.max(0,x-padX),height:Math.min(H,y+h+padY)-Math.max(0,y-padY),rx:thin?8:12,fill:'none'};g.append(svg('path',{d:`M${-W} ${-H}H${2*W}V${2*H}H${-W}ZM${b.x} ${b.y}h${b.width}v${b.height}h${-b.width}Z`,fill:'#0b1b2e','fill-rule':'evenodd',opacity:.34}));g.append(svg('rect',{...b,stroke:'#ffe14f','stroke-width':thin?14:26,opacity:.22}));g.append(svg('rect',{...b,stroke:'#10243b','stroke-width':thin?8:13}));const border=svg('rect',{...b,stroke:'#ffe14f','stroke-width':thin?4:6});g.append(border);const side=c.side||(x+w+100<W?'right':x>100?'left':y>100?'top':'bottom'),p=side==='right'?[x+w+14,y+h/2,0]:side==='left'?[x-14,y+h/2,Math.PI]:side==='top'?[x+w/2,y-14,-Math.PI/2]:[x+w/2,y+h+14,Math.PI/2],px=p[0],py=p[1],a=p[2],dx=Math.cos(a),dy=Math.sin(a);const transform=(u,v)=>`${px+u*dx-v*dy},${py+u*dy+v*dx}`,points=[[0,0],[28,-24],[28,-10],[86,-10],[86,10],[28,10],[28,24]].map(q=>transform(...q)).join(' ');g.append(svg('polygon',{points,fill:'#ffe14f',stroke:'#10243b','stroke-width':4,'stroke-linejoin':'round'}));root.append(g);const length=2*(b.width+b.height)+40;border.style.strokeDasharray=String(length);return{c,g,border,length};});
  clock(tl,start,duration,elapsed,t=>groups.forEach(({c,g,border,length})=>{g.setAttribute('opacity',Math.min(clamp((t-c.at)/.15),clamp((c.until-t)/.12)));border.setAttribute('stroke-dashoffset',(1-clamp((t-c.at)/.3))*length);}));return root;
 }
 function previewRail({container,frontLayer,tl,start=0,duration,elapsed=0,fullDuration=duration,items,logo}){
  if(items.length<3)throw Error('Preview rail needs actual source items');const root=el('div','od-rail'),used=new Set(),cards=[];container.append(root);
  for(let i=-4;i<=3;i++){const item=items[(i+4)%items.length],card=el('article','od-screen');let media;if(item.node&&!used.has(item.node)){media=item.node;used.add(media);if(media.tagName==='VIDEO'&&!media.classList.contains('clip'))throw Error('Declare timed video in HTML first');}else{media=el('img');media.src=item.src||item.poster;if(!media.src)throw Error('Repeated video needs an actual poster');media.alt=item.alt||'Recorded preview';}card.append(media);root.append(card);cards.push([i,card]);}
  let brand;if(logo){if(!frontLayer||frontLayer.parentElement!==container.closest('main'))throw Error('Logo needs a sibling front layer above the cutout');const timed=el('div','clip');timed.id='od-brand-'+frontLayer.children.length;timed.dataset.start=start;timed.dataset.duration=duration;Object.assign(timed.style,{position:'absolute',inset:'0'});brand=el('div','od-brand');const img=el('img');img.src=logo.src;img.alt=logo.alt||'Official product logo';brand.append(img,el('span','',logo.caption??'Link in description'));if(logo.style)Object.assign(brand.style,logo.style);timed.append(brand);frontLayer.append(timed);}
  clock(tl,start,duration,elapsed,t=>{const pos=t/fullDuration*3.5;cards.forEach(([i,card])=>{const x=(i+pos)*770-385,center=(x+360-960)/960;gsap.set(card,{x,y:18*Math.sin((i+pos)*.7),scale:.93+.07*Math.exp(-center*center*3),rotationY:Math.max(-12,Math.min(12,-center*9)),rotationZ:Math.max(-2,Math.min(2,center*1.5)),opacity:.97});});if(brand)brand.style.opacity=Math.min(clamp((t-.24)/.2),clamp((fullDuration-.15-t)/.12));});return{root,brand};
 }
 function endScreen({container,title='Watch another build',subscribe=[223.196492,581.291687,296.247402,296.416687],video=[1213.676275,566.500061,619.471850,348.625]}){
  const root=el('div','od-end-screen');root.append(el('h2','',title));for(const [name,box]of [['Subscribe',subscribe],['Next video',video]]){const[x,y,w,h]=box,target=el('div','od-end-target'),label=el('div','od-end-label',name);Object.assign(target.style,{left:(x-3)+'px',top:(y-3)+'px',width:(w+6)+'px',height:(h+6)+'px',borderRadius:name==='Subscribe'?'50%':'20px'});Object.assign(label.style,{left:x+'px',top:(y-66)+'px'});root.append(target,label);}container.append(root);return root;
 }
 /* v4 (November 20, 2026), the larger box beside the corner presenter.
    Real screens in the larger box beside the corner presenter. One box per shot. Each screen settles in on its cut and
    pushes slowly while it is up; its label slides in with an underline wipe; a progress rail runs under the box; the step
    chips sit in the column above the presenter. Shot times are local to the scene; cue times are local to their shot. */
 function proofShots({container,tl,start=0,duration,elapsed=0,fullDuration=elapsed+duration,shots,steps=[],area,chipX,label=true,rail=true,motion={}}){
  const stage=window.OperatorDeskStage||{},A=area||stage.proofArea||{x:40,y:92,width:1500,height:860},CX=chipX??stage.chipColumnX??1560;
  const M={settle:.44,rise:26,from:.95,push:.03,...motion};
  if(!shots?.length)throw Error('Proof scene needs at least one shot');
  shots.forEach((s,i)=>{if(!(s.until>s.at)||s.at<0||s.until>fullDuration+1e-6)throw Error('Shot outside its scene: '+(s.label||i));if(i&&s.at<shots[i-1].until-1e-6)throw Error('Shots overlap: '+(s.label||i));});
  const root=el('div','od-proof-scene'),lay=el('div','operator-desk-proof-layout od-proof-area');Object.assign(lay.style,{left:A.x+'px',top:A.y+'px',width:A.width+'px',height:A.height+'px'});root.append(lay);container.append(root);
  const tag=label?el('div','od-chip od-label'):null,bar=el('i','od-labelbar');if(tag){Object.assign(tag.style,{left:A.x+'px',top:Math.max(8,A.y-68)+'px'});root.append(tag);}
  const chips=steps.map((s,i)=>{const n=el('div','od-chip',s.text);Object.assign(n.style,{left:CX+'px',top:(A.y+12+i*70)+'px'});root.append(n);return{n,s};});
  let fill=null;if(rail){const r=el('div','od-progress');Object.assign(r.style,{left:A.x+'px',top:(A.y+A.height+12)+'px',width:A.width+'px'});fill=el('i');r.append(fill);steps.forEach(s=>{const k=el('b');k.style.left=Math.round(A.width*s.at/fullDuration)+'px';r.append(k);});root.append(r);}
  const boxes=shots.map(sh=>{
   const box=el('div','operator-desk-proof od-shot');lay.append(box);let draw=null;
   if(sh.card){box.classList.add('od-shot-card');Object.assign(box.style,{left:'0px',top:'0px',width:A.width+'px',height:A.height+'px'});draw=sh.card(box)||null;return{box,sh,draw};}
   const[nw,nh]=sh.native||[];if(!(nw>0&&nh>0))throw Error('Shot needs its native dimensions: '+(sh.label||''));
   let media=sh.node;if(media){if(media.tagName==='VIDEO'&&!media.classList.contains('clip'))throw Error('Declare timed video in HTML first');}else{if(!sh.src)throw Error('Shot needs a declared node or an image src: '+(sh.label||''));media=el('img');media.src=sh.src;media.alt=sh.alt||sh.label||'';}
   const strip=nw/nh>4,k=strip?(A.width-146)/nw:Math.min((A.width-26)/nw,(A.height-26)/nh),w=Math.round(nw*k)+26,h=Math.round(nh*k)+26;let frame=box;
   if(strip){ // a thin strip never floats alone: it sits in a labelled card with its line in large type underneath
    box.classList.remove('operator-desk-proof');box.classList.add('od-strip-card');Object.assign(box.style,{left:'0px',top:'0px',width:A.width+'px',height:A.height+'px'});box.append(el('div','od-kicker',sh.kicker||sh.label||''));
    frame=el('div','operator-desk-proof od-strip-frame');Object.assign(frame.style,{left:Math.round((A.width-w)/2)+'px',top:'270px',width:w+'px',height:h+'px'});box.append(frame);
    const cap=el('div','od-strip-caption',sh.caption||sh.label||'');cap.style.top=(270+h+64)+'px';box.append(cap);
   }else Object.assign(box.style,{left:Math.round((A.width-w)/2)+'px',top:Math.round((A.height-h)/2)+'px',width:w+'px',height:h+'px'});
   media.classList.add('proof-media');const zc=el('div','od-zoomclip');frame.append(zc);zc.append(media); // spectacle cut: the picture leans in inside its own clip, so the frame edge stays put
   let guides=null;
   if(sh.cues?.length){const a=Math.max(sh.at,elapsed),b=Math.min(sh.until,elapsed+duration);if(b>a)guides=focus({proof:zc,tl,start:start+a-elapsed,duration:b-a,elapsed:a-sh.at,native:sh.native,cues:sh.cues.map(c=>({label:sh.label,...c}))});}
   return{box,sh,draw,media,guides};
  });
  clock(tl,start,duration,elapsed,t=>{
   let cur=shots[0],index=0;
   boxes.forEach(({box,sh,draw,media,guides},i)=>{
    const on=t>=sh.at&&t<sh.until;box.style.opacity=on?1:0;if(draw)draw(t-sh.at,t);if(!on)return;cur=sh;index=i;
    const u=t-sh.at,p=out3(u/M.settle),push=1+M.push*clamp(u/Math.max(1,sh.until-sh.at));
    // spectacle cut: each screen swings in on its cut, and the picture leans in toward the line being highlighted
    box.style.transform=`perspective(1900px) translate(0px,${((1-p)*M.rise).toFixed(2)}px) rotateY(${((1-p)*-9).toFixed(2)}deg) rotateX(${((1-p)*3).toFixed(2)}deg) scale(${((M.from+(1-M.from)*p)*push).toFixed(5)})`;
    if(media&&sh.cues?.length&&sh.native){const[W,H]=sh.native;let wz=0,cx=.5,cy=.5,zm=1;
     for(const c of sh.cues){const w=Math.min(clamp((u-c.at)/.6),clamp((c.until-u)/.4)),e=w*w*(3-2*w);if(e>wz){const[x,y,rw,rh]=c.rect,mx=x+rw/2,my=y+rh/2;wz=e;cx=mx/W;cy=my/H;zm=Math.max(1,Math.min(1.16,mx/(rw/2+110),(W-mx)/(rw/2+110),my/(rh/2+30),(H-my)/(rh/2+30)));}}
     if(sh.zoom){const z=sh.zoom,w0=clamp((u-sh.cues[0].at)/(z.d||.55));wz=w0*w0*(3-2*w0);zm=z.k;cx=z.ox;cy=z.oy;} // a shot can push in hard on its target (k times, about the point ox, oy) and hold there until the cut
     const tf=`scale(${(1+(zm-1)*wz).toFixed(5)})`,og=`${(cx*100).toFixed(2)}% ${(cy*100).toFixed(2)}%`;for(const n of[media,guides])if(n){n.style.transformOrigin=og;n.style.transform=tf;}}
   });
   if(tag){if(tag.dataset.shot!==String(index)){tag.dataset.shot=String(index);tag.textContent='';String(cur.label||'').split(/(\{[a-z]+\})/).forEach(p=>{const m=/^\{([a-z]+)\}$/.exec(p),L=(window.EP&&window.EP.logos)||{};if(m&&L[m[1]]){const im=document.createElement('img');im.src=L[m[1]];im.alt='';im.className='od-label-logo';tag.append(im);}else if(p)tag.append(p);});tag.append(bar);}
    const u=t-cur.at,p=out3(u/.32);tag.style.transform=`translate(${(1-p)*-34}px,0)`;tag.style.opacity=cur.label?clamp(u/.12):0;bar.style.transform=`scaleX(${out3((u-.12)/.45)})`;}
   if(fill)fill.style.transform=`scaleX(${clamp(t/fullDuration)})`;
   chips.forEach(({n,s},i)=>{const p=out3((t-Math.max(.12,s.at))/.36);n.style.opacity=p;n.style.transform=`translate(${(1-p)*22}px,0)`;n.classList.toggle('od-on',t>=s.at&&(i===chips.length-1||t<steps[i+1].at));});
  });
  return{root,layout:lay,boxes:boxes.map(b=>b.box)};
 }
 // A dark teaching card in the same larger area, for a diagram or statement beside the corner presenter.
 function besideCard({container,title='',kicker='',area}){
  const A=area||window.OperatorDeskStage?.proofArea||{x:40,y:92,width:1500,height:860},card=el('section','od-card');Object.assign(card.style,{left:A.x+'px',top:A.y+'px',width:A.width+'px',height:A.height+'px'});
  if(kicker)card.append(el('div','od-kicker',kicker));if(title)card.append(el('h2','',title));container.append(card);return card;
 }
 window.OperatorDeskElements=Object.freeze({signalGraph,fourStepFlow,focus,previewRail,endScreen,proofShots,besideCard});
})();
