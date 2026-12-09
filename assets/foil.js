const sleeve="   <div class=\"pack-touch\" id=\"packTouch\" data-colorway=\"silver\"><div class=\"pack-touch-visual\" id=\"packTouchVisual\"><div class=\"tear-package\" id=\"tearPackage\">\n    <div class=\"tear-shell\" id=\"tearShell\">\n     <div class=\"pack-ribs bottom\"></div><div class=\"pack-edge\"></div>\n     <div class=\"pack-print\"><span>kairos</span><small>CREATOR SERIES / Q3</small></div>\n     <div class=\"booster-art\"><i aria-hidden=\"true\"></i><i aria-hidden=\"true\"></i><i aria-hidden=\"true\"></i><div class=\"foil-emblem brand-imprint\" role=\"img\" aria-label=\"Kairos K 型星芒 Logo\"><span class=\"brand-stamp\"></span><span class=\"brand-stamp-shine\" aria-hidden=\"true\"></span></div></div>\n     <div class=\"pack-edition\">CREATOR<br>COLLECTION<small>创作者收藏卡 · Q3 补充包</small></div>\n     <div class=\"pack-meta\"><span>轻薄本选购 · 演示</span><span id=\"packCandidateCount\">18 位虚构博主 ↗</span></div>\n     <div class=\"package-glint\"></div>\n    </div>\n    <div class=\"seal-rest\" id=\"sealRest\"><span>TEAR TO DISCOVER →</span></div>\n    <div class=\"seal-peel\" id=\"sealPeel\"><span>TEAR TO DISCOVER →</span></div>\n    <div class=\"tear-seam\" id=\"tearSeam\"></div>\n    <button id=\"chestTrigger\" class=\"tear-control\" aria-label=\"从左向右拖动撕开卡包，也可按回车打开\"><span id=\"chestPrompt\">向右撕开 →</span><i id=\"tearGrip\" aria-hidden=\"true\">›</i></button>\n   </div>\n   </div></div>";
// Pixel-edged spectral ribbons on one bounded canvas, rather than thousands
// of SVG path commands updated during the simultaneous 18-card reveal.
const colors=['#77c4fa','#a18af2','#e183ca','#f1879e','#f9b07b','#f9df8e','#88d8b8'];
function createRainbowStream(){
 const canvas=document.querySelector('.rainbow-stream canvas'),ctx=canvas.getContext('2d');
 const count=14,steps=70,unit=3,flow={phase:0,x:350,y:174,width:250};let last=-1,origin='';
 // Reuse coordinates and calculate the shared wave once per row. Geometry,
 // pixel snapping and the original 54-step phase cadence remain identical.
 const edges=Array.from({length:count+1},()=>new Float64Array((steps+1)*2));
 const rows=Array.from({length:steps+1},(_,i)=>{
  const t=i/steps;return {t,power:Math.pow(t,.88),root:Math.sqrt(t),ripple:Math.min(t*4,2)};
 });
 const snap=n=>Math.round(n/unit)*unit;
 function edge(k,t,phase){
  const spread=flow.width+670*Math.pow(t,.88);
  const bend=Math.sin(t*43-phase*.7)*34*Math.sqrt(t)+Math.sin(t*73-phase*1.15)*7*t;
  const sweep=Math.sin(t*4+phase*.12)*t*36;
  const ripple=Math.sin(t*35-phase*.8+k*.64)*Math.min(t*4,2);
  return [snap(flow.x+(k/count-.5)*spread+bend+sweep+ripple),snap(flow.y-t*420)];
 }
 function draw(){
  const frame=Math.floor(flow.phase*6),key=`${flow.x},${flow.y},${flow.width}`;
  if(frame===last&&key===origin)return;last=frame;origin=key;
  ctx.clearRect(0,0,700,660);const phase=frame/6;
  for(let i=0;i<=steps;i++){
   const {t,power,root,ripple}=rows[i],spread=flow.width+670*power;
   const bend=Math.sin(t*43-phase*.7)*34*root+Math.sin(t*73-phase*1.15)*7*t;
   const sweep=Math.sin(t*4+phase*.12)*t*36,y=snap(flow.y-t*420);
   for(let k=0;k<=count;k++){
    edges[k][i*2]=snap(flow.x+(k/count-.5)*spread+bend+sweep+Math.sin(t*35-phase*.8+k*.64)*ripple);
    edges[k][i*2+1]=y;
   }
  }
  for(let k=0;k<count;k++){
   const a=edges[k],b=edges[k+1];ctx.beginPath();ctx.moveTo(a[0],a[1]);
   for(let i=1;i<=steps;i++){ctx.lineTo(a[i*2],a[(i-1)*2+1]);ctx.lineTo(a[i*2],a[i*2+1]);}
   ctx.lineTo(b[steps*2],b[steps*2+1]);
   for(let i=steps-1;i>=0;i--){ctx.lineTo(b[(i+1)*2],b[i*2+1]);ctx.lineTo(b[i*2],b[i*2+1]);}
   ctx.closePath();ctx.fillStyle=colors[k%7];ctx.fill();
  }
  for(let i=0;i<24;i++){
   const t=(i*.073+phase*.047)%1,[x,y]=edge(i%2?count:0,t,phase),offset=(i%2?1:-1)*(9+i%5*6),size=i%4===0?6:3;
   ctx.fillStyle=colors[i%7];ctx.fillRect(snap(x+offset),y,size,size);
  }
 }
 draw();return {flow,draw};
}

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const byId=id=>document.getElementById(id);
let idle, timeline, waiting, ribbon;
const waitTargets='.waiting-orbit,.package-glint,.foil-emblem,.tear-aura';
const animated='#tearPackage,#tearShell,#sealRest,#sealPeel,#tearGrip,#tearSeam,.tear-aura,.tear-floor,.chest-flare,.rainbow-stream';
function stop(){idle?.kill();timeline?.kill();waiting?.kill();waiting=null;gsap.killTweensOf(animated);gsap.killTweensOf(waitTargets);}
function drag(p){
 idle?.kill();p=Math.max(0,Math.min(1,p));
 gsap.set('#sealRest',{clipPath:`inset(0 0 0 ${p*100}%)`});
 gsap.set('#sealPeel',{clipPath:`inset(0 ${100-p*100}% 0 0)`,rotation:-p*13,y:-p*15,x:p*9});
 gsap.set('#tearGrip',{x:p*240});
 gsap.set('#tearSeam',{scaleX:p,opacity:p>0?1:0});
 gsap.set('#tearPackage',{rotationZ:-p*2,rotationY:p*4});
}
const tearMotion={
 stop,
 reset(){stop();gsap.set(animated,{clearProps:'all'});gsap.set(waitTargets,{clearProps:'all'});drag(0);},
 ready(){idle?.kill();waiting?.kill();waiting=null;gsap.killTweensOf(waitTargets);if(!reduced()){gsap.to('.package-glint,.foil-emblem,.tear-aura',{clearProps:'all',duration:.35});}if(!reduced())idle=gsap.to('#tearPackage',{y:-7,rotationZ:1.2,duration:2.2,ease:'sine.inOut',repeat:-1,yoyo:true});},
 wait(speed=1){
  idle?.kill();
  if(reduced())return;
  if(waiting){waiting.timeScale(speed===3?2.1:1).resume();return;}
  gsap.killTweensOf(waitTargets);
  const width=byId('packStage').getBoundingClientRect().width;
  waiting=gsap.timeline({repeat:-1});
  waiting.fromTo('#tearPackage',{y:3,rotationZ:-1},{y:-9,rotationZ:1.2,duration:2.4,ease:'sine.inOut'},0)
   .to('#tearPackage',{y:3,rotationZ:-1,duration:2.4,ease:'sine.inOut'},2.4)
   .fromTo('.package-glint',{xPercent:-100,opacity:0},{xPercent:100,opacity:.8,duration:2.8,ease:'sine.inOut'},.15)
   .to('.package-glint',{opacity:0,duration:.6},3)
   .fromTo('.tear-aura',{opacity:.2,scale:.8},{opacity:.6,scale:1.3,duration:2.4,ease:'sine.inOut'},0)
   .to('.tear-aura',{opacity:.2,scale:.8,duration:2.4},2.4)
   .fromTo('.waiting-orbit',{rotation:0},{rotation:360,duration:4.8,ease:'none'},0);
  waiting.timeScale(speed===3?2.1:1);
 },
 pauseWait(){waiting?.pause();},
 drag,
 open(slots,onDone,{stacked=false,simultaneous=false}={}){
  idle?.kill();waiting?.kill();waiting=null;gsap.killTweensOf(animated);
  const stage=byId('packStage').getBoundingClientRect();
  const pack=byId('tearPackage').getBoundingClientRect();
  const ox=pack.left+pack.width/2,oy=pack.top+pack.height*.38;
  const delta=slots.map(el=>{const r=el.getBoundingClientRect();return {x:ox-r.left-r.width/2,y:oy-r.top-r.height/2}});
  if(reduced()){
   gsap.set('#tearPackage,.tear-floor',{opacity:0});gsap.set(slots,{opacity:1,x:0,y:0,scale:1});onDone();return null;
  }
  ribbon=createRainbowStream();
  const mouth=byId('tearShell').getBoundingClientRect();
  Object.assign(ribbon.flow,{phase:0,x:(mouth.left+mouth.width/2-stage.left)/stage.width*700,y:(mouth.top-stage.top+5)/stage.height*660,width:mouth.width/stage.width*700});ribbon.draw();
  gsap.set(slots,{opacity:0,scale:.34,x:i=>delta[i].x,y:i=>delta[i].y+50,rotationY:95,rotationZ:i=>(i-2.5)*3});
  gsap.set(slots,{willChange:'transform,opacity',force3D:true});
  timeline=gsap.timeline({onComplete:()=>{gsap.set(slots,{clearProps:'willChange'});onDone()}});
  timeline.to('#tearPackage',{scaleX:.95,scaleY:1.035,rotationZ:-4,y:3,duration:.13,ease:'power2.in'},0)
   .to('#sealRest',{clipPath:'inset(0 0 0 100%)',duration:.2},0)
   .to('#sealPeel',{clipPath:'inset(0 0% 0 0)',rotation:-20,y:-24,duration:.2},0)
   .to('#tearSeam',{scaleX:1,opacity:1,duration:.15},0)
   .to('#tearPackage',{scaleX:1.065,scaleY:.94,rotationZ:5,y:14,duration:.1,ease:'power3.out'},.2)
   .to('#tearPackage',{scaleX:1,scaleY:1,rotationZ:0,y:0,duration:.48,ease:'elastic.out(1,.42)'},.3)
   .to('#sealPeel',{x:-45,y:-85,rotation:-22,rotationX:50,skewY:-8,borderRadius:'50% 12% 45% 10%',duration:.3,ease:'power3.out'},.2)
   .to('#sealPeel',{x:-200,y:stage.height*.7,rotation:-125,rotationX:210,skewY:15,opacity:0,duration:.95,ease:'power2.in'},.5)
   .to('#sealPeel',{backgroundImage:'linear-gradient(110deg,#dfdce3 0%,#ffffff 30%,#bdb7c7 49%,#e9e8ed 70%,#ce5e83 75%)',duration:.12},.35)
   .to('#tearSeam',{opacity:0,duration:.2},.25)
   .fromTo('.rainbow-stream',{opacity:0,clipPath:`inset(${ribbon.flow.y/6.6}% 0 ${100-ribbon.flow.y/6.6}% 0)`,scaleX:.92},{opacity:1,clipPath:'inset(0% 0 0 0)',scaleX:1,duration:.32,ease:'power2.out'},.18)
   .to(ribbon.flow,{phase:9,duration:1.5,ease:'none',onUpdate:ribbon.draw},.18)
   .to('.rainbow-stream',{opacity:0,y:-100,duration:.65,ease:'power2.in'},1.3)
   .fromTo('.chest-flare',{scale:.25,opacity:0},{scale:.8,opacity:.24,duration:.16},.2)
   .to('.chest-flare',{scale:2,opacity:0,duration:.38},.36)
   .to('.tear-aura',{opacity:.3,scale:1.2,duration:.2},.2)
   .fromTo('#burst i',{x:0,y:0,opacity:1,scale:.4},{x:(_,el)=>parseFloat(el.style.getPropertyValue('--x'))*1.1,y:(_,el)=>parseFloat(el.style.getPropertyValue('--y'))*.7-140,scale:1,rotation:150,duration:.62,ease:'power3.out'},.47)
   .to('#burst i',{y:'+=220',x:'+=28',rotation:300,opacity:0,duration:.65,stagger:.002,ease:'power1.in'},1.09)
   .to('#tearShell',{y:stage.height*.8,rotation:18,rotationX:-25,opacity:0,duration:.68,ease:'power2.in'},.76)
   .to('.tear-floor',{opacity:0,duration:.4},.65);
  // A single wave with tiny offsets; all candidates settle together.
  slots.forEach((slot,i)=>{
   const at=.7+i*(simultaneous?Math.min(.008,.15/Math.max(1,slots.length-1)):stacked?Math.min(.065,1.1/Math.max(1,slots.length-1)):.14);
   timeline.to(slot,{opacity:1,scale:.8,x:delta[i].x+(stacked?(i%3-1)*55:(i-2.5)*35),y:delta[i].y-110,rotationY:0,rotationZ:stacked?(i%3-1)*15:(i-2.5)*10,duration:.29,ease:'power3.out'},at)
    .to(slot,{x:0,y:0,scale:1,rotationY:0,rotationZ:stacked?0:(i%3-1)*1.5,duration:.48,ease:'power3.out'},at+.32);
  });
  timeline.to('.tear-aura',{opacity:.15,scale:1,duration:.65},1.4);
  return timeline;
 }
};
