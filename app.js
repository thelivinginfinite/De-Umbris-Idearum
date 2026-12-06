import {makeArt,drawSky,STEP} from './art.js';
import {createFlat,createScene} from './scene.js';
const $=id=>document.getElementById(id);
const names=['Intentions of Shadows','Concepts of Ideas'],types=['Outer wheel','Inner wheel'];
const pad=n=>String(n).padStart(2,'0'),clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const normal=i=>((i%30)+30)%30;
async function start(){
 const response=await fetch('./bruno_wheels.json');if(!response.ok)throw Error('Passages unavailable');
 const data=await response.json(),collections=[data.intentions,data.ideas],art=makeArt(data);
 const s={w:1,h:1,az:0,tilt:.65,zoom:1,top:false,angles:[0,0]},target=[0,0],selected=[-1,-1];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),stage=$('stage');let canvas=$('display'),scene,frame=0,last=0,gesture=null;
 collections.forEach((rows,i)=>{
 const wheel=document.createElement('div');wheel.className='wheel';wheel.innerHTML='<div class="wheel-title"><i class="swatch '+(i?'gold':'')+'"></i>'+names[i]+'</div><div class="stepper"><span class="letter"></span><span class="idx"></span><button aria-label="Previous '+types[i].toLowerCase()+' segment">‹</button><button aria-label="Next '+types[i].toLowerCase()+' segment">›</button></div>';
 wheel.querySelectorAll('button').forEach((button,j)=>button.onclick=()=>{if(gesture)return;for(const k of affected(i))target[k]=(Math.round(target[k]/STEP)+(j?-1:1))*STEP;request()});$('wheelControls').append(wheel);
 const panel=document.createElement('article');panel.innerHTML='<header><div class="initial"></div><div><div class="eyebrow"></div><h3>'+names[i]+'</h3></div></header><p class="passage"></p>';$('panels').append(panel);
 });
 function update(){s.angles.forEach((angle,i)=>{const n=normal(Math.round(-angle/STEP));if(n===selected[i])return;selected[i]=n;const item=collections[i][n],wheel=$('wheelControls').children[i],panel=$('panels').children[i];wheel.querySelector('.letter').textContent=item.label;wheel.querySelector('.idx').textContent=pad(item.n)+' / 30';panel.querySelector('.initial').textContent=item.label;panel.querySelector('.eyebrow').textContent=types[i]+' · '+pad(item.n);panel.querySelector('.passage').textContent=item.text;})}
 function affected(i){return $('sync').checked?[0,1]:[i]}
 function render(now){frame=0;const dt=clamp(now-last,1,100);last=now;let moving=false;s.angles.forEach((a,i)=>{const diff=target[i]-a;if(Math.abs(diff)<.0002||reduced.matches)s.angles[i]=target[i];else{s.angles[i]+=diff*(1-Math.exp(-dt/65));moving=true}});scene.render(s);update();if(moving)request()}
 function request(){if(!frame)frame=requestAnimationFrame(render)}
 function fallback(){const next=canvas.cloneNode(false);canvas.replaceWith(next);canvas=next;scene=createFlat(canvas,art);mode();request()}
 try{scene=createScene(canvas,art);canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();finish();fallback()},{once:true})}catch{fallback()}
 function resize(){s.w=stage.clientWidth;s.h=stage.clientHeight;drawSky($('sky'),s.w,s.h);scene.render(s);update()}
 new ResizeObserver(resize).observe(stage);resize();
 function mode(){$('perspective').setAttribute('aria-pressed',!s.top);$('topdown').setAttribute('aria-pressed',s.top);$('viewLabel').textContent=(scene.flat?'2D · ':'')+(s.top?'Top-down view':'Perspective view')}
 $('perspective').onclick=()=>{s.top=false;mode();request()};$('topdown').onclick=()=>{s.top=true;mode();request()};
 $('reset').onclick=()=>{s.zoom=1;s.az=0;s.tilt=.65;request()};
 $('guide').onclick=()=>$('help').showModal();
 const pointers=new Map();
 function point(e){const r=stage.getBoundingClientRect();return scene.point(e.clientX-r.left,e.clientY-r.top)}
 function angle(p){return Math.atan2(p.x,p.y)}
 function finish(){if(gesture?.kind==='ring'){for(const k of gesture.indices)target[k]=Math.round(target[k]/STEP)*STEP}gesture=null;request()}
 function pinchDistance(){const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 stage.addEventListener('pointerdown',e=>{if(e.button!==0||pointers.size>=2)return;stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===2){finish();gesture={kind:'pinch',distance:Math.max(1,pinchDistance()),zoom:s.zoom};return}
 const p=point(e),r=Math.hypot(p.x,p.y);const i=r>=344&&r<=447?0:r>=212&&r<=342?1:-1;
 if(i>=0){const indices=affected(i);for(const k of indices){s.angles[k]=target[k]}gesture={kind:'ring',indices,angle:angle(p)}}else gesture={kind:'orbit',x:e.clientX,y:e.clientY};
 });
 stage.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||!gesture)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(gesture.kind==='pinch')s.zoom=clamp(gesture.zoom*pinchDistance()/gesture.distance,.65,2.5);
 if(gesture.kind==='ring'){const a=angle(point(e)),d=Math.atan2(Math.sin(a-gesture.angle),Math.cos(a-gesture.angle));for(const k of gesture.indices){s.angles[k]+=d;target[k]=s.angles[k]}gesture.angle=a}
 if(gesture.kind==='orbit'&&!s.top){s.az-=(e.clientX-gesture.x)*.007;s.tilt=clamp(s.tilt+(e.clientY-gesture.y)*.006,.05,1.12);gesture.x=e.clientX;gesture.y=e.clientY}request()});
 function release(e){if(pointers.delete(e.pointerId))finish()}
 for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,release);
 stage.addEventListener('wheel',e=>{e.preventDefault();s.zoom=clamp(s.zoom*Math.exp(-e.deltaY*(e.deltaMode===1?.035:.0013)),.65,2.5);request()},{passive:false});
 const nav=document.querySelectorAll('nav a');const observer=new IntersectionObserver(([entry])=>{nav[0].classList.toggle('active',!entry.isIntersecting);nav[1].classList.toggle('active',entry.isIntersecting)},{rootMargin:'0px 0px -60% 0px'});observer.observe($('readings'));mode();update()
}
start().catch(error=>{console.error(error);$('viewLabel').textContent='Unable to load instrument';$('panels').textContent='The passages could not be loaded. Reload the page to try again.'});

