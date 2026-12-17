(() => {
 const wide=Object.freeze({x:0,y:0,scale:1}),inset=Object.freeze({x:1300,y:675,scale:.4}),recordingInset=inset;
 const legacy=Object.freeze({standard:{x:1128,y:566,scale:.52},wideGesture:{x:1234,y:718,scale:.35}}),dockSeconds=Object.freeze({blueStudio:.57,oneShot:.59,recordingHandoff:.325}),ease='sine.inOut';
 function mount(timeline,{stage,presenter,duration,episodeStart=0}){if(!stage?.querySelector('.stage-grain-field')||!presenter||!(duration>0)||!Number.isFinite(episodeStart))throw Error('Stage, presenter and finite clock required');if(typeof window.addStageRipple!=='function')throw Error('Locked stage ripple missing');timeline.set(presenter,{...wide},0);window.addStageRipple(timeline,duration,episodeStart);timeline.to(stage.querySelector('.stage-grain-wash'),{x:-46,y:25,duration,ease},0);}
 function dock(timeline,presenter,at,treatment='cut',pose=inset){if(treatment==='cut')return timeline.set(presenter,{...pose},at);const duration=dockSeconds[treatment];if(!duration)throw Error('Unknown explicit handoff');return timeline.to(presenter,{...pose,duration,ease},at);}
 function poseForBounds([x0,y0,x1,y1],{scale=.4,right=42.4,bottom=43.4,width=1920,height=1080}={}){if(!(x1>x0&&y1>y0&&scale>0))throw Error('Measured positive alpha bounds required');return{x:width-right-x1*scale,y:height-bottom-y1*scale,scale};}
 /* v4 (November 20, 2026). The main box beside the corner presenter, and the hard-cut punch-in for full-avatar scenes. */
 const proofArea=Object.freeze({x:40,y:92,width:1500,height:860}),chipColumnX=1560;
 const punchDefaults=Object.freeze({scale:1.4,origin:Object.freeze({x:960,y:120}),topMargin:56,shareTarget:.3,shareRange:Object.freeze([.25,.35])});
 // Where to scale from so the head stays in frame: centered on the face, head top kept `topMargin` px below the frame edge.
 function punchOrigin([x0,y0,x1,y1],{scale=punchDefaults.scale,topMargin=punchDefaults.topMargin,width=1920,height=1080}={}){
  if(!(x1>x0&&y1>y0&&scale>1))throw Error('Measured head box and a scale above 1 required');
  const clip=(v,max)=>Math.max(0,Math.min(max,v));
  return{x:clip((x0+x1)/2,width),y:clip((scale*y0-topMargin)/(scale-1),height)};
 }
 // The tighter crop as a pose (same x/y/scale form as wide and inset), for an element whose transform origin is 0 0.
 function punchPose(origin=punchDefaults.origin,scale=punchDefaults.scale){return{x:origin.x*(1-scale),y:origin.y*(1-scale),scale};}
 // Hard cut in, hard cut back. `windows` are [in,out] seconds local to the scene; `offset` is the scene's start on the timeline.
 // Cuts must sit on the frame grid and come from tools/punch_windows.py, which places them in the silence before a sentence.
 function punchIn(timeline,target,windows,{offset=0,scale=punchDefaults.scale,origin=punchDefaults.origin,fps=24}={}){
  if(!target||!Array.isArray(windows))throw Error('Punch-in needs the wide presenter wrapper and its windows');
  const tight=punchPose(origin,scale),onGrid=t=>Math.abs(t*fps-Math.round(t*fps))<1e-3;let last=-Infinity;
  // Fire each cut a hair before its own frame. A time rounded to six decimals can sit just after the frame, which shows the cut
  // one frame late; firing early also lets the next scene's own pose win when a window runs to the scene's end.
  const frame=t=>Math.max(0,Math.round(t*fps)/fps-1e-4);
  for(const[a,b]of windows){
   if(!(b>a)||a<last)throw Error('Punch windows must be positive, ordered and separate');
   if(!onGrid(offset+a)||!onGrid(offset+b))throw Error('Punch cuts belong on whole frames: '+a+' to '+b);
   timeline.set(target,{...tight,transformOrigin:'0 0'},frame(offset+a));
   timeline.set(target,{...wide,transformOrigin:'0 0'},frame(offset+b));last=b;
  }
  return tight;
 }
 window.OperatorDeskStage=Object.freeze({wide,inset,recordingInset,legacy,dockSeconds,ease,mount,dock,poseForBounds,proofArea,chipColumnX,punchDefaults,punchOrigin,punchPose,punchIn});
})();
