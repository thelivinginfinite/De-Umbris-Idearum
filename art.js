const TAU=Math.PI*2;
export const STEP=TAU/30;
export function rng(seed){return ()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)}
function circle(c,r,color,width=1){c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function line(c,x,y,a,b,color,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function annulus(c,r,R,fill){c.beginPath();c.arc(0,0,R,0,TAU);if(r)c.arc(0,0,r,0,TAU,true);c.fillStyle=fill;c.fill()}
function brass(c,r,R){
 const g=c.createLinearGradient(-R,-R,R,R);[[0,'#684423'],[.19,'#dfce92'],[.37,'#9e7840'],[.52,'#e2ce91'],[.72,'#9c7943'],[.89,'#d1ad66'],[1,'#78572c']].forEach(([p,v])=>g.addColorStop(p,v));annulus(c,r,R,g)
}
function lip(c,r,w=3){circle(c,r,'#503e29',w+2);circle(c,r-.6,'#ddc38a',w);circle(c,r-1.8,'#a17e49',1)}
function ticks(c,r,count,minor,major,ink){for(let i=0;i<count;i++){c.save();c.rotate(i*TAU/count);line(c,0,-r,0,-r+(i%5===0?major:minor),ink,i%5===0?1.7:1);c.restore()}}
function layer(draw){const el=document.createElement('canvas');el.width=el.height=1024;const c=el.getContext('2d');c.translate(512,512);draw(c);return el}
function speckle(c,r,R,seed,n){const rand=rng(seed);for(let i=0;i<n;i++){const a=rand()*TAU,d=Math.sqrt(r*r+rand()*(R*R-r*r));c.fillStyle=i%2?'#fff6cb23':'#0b0b111f';c.fillRect(Math.cos(a)*d,Math.sin(a)*d,1+rand()*1.6,1)}}
function ring(labels,outer){return layer(c=>{
 const r=outer?345:214,R=outer?445:340;
 if(outer){const g=c.createLinearGradient(-400,-440,360,420);g.addColorStop(0,'#425461');g.addColorStop(.35,'#182f43');g.addColorStop(.7,'#273d51');g.addColorStop(1,'#142735');annulus(c,r,R,g)}else brass(c,r,R);
 speckle(c,r,R,outer?58:32,9000);lip(c,R-2,4);lip(c,r+3,3);
 const ink=outer?'#beae81':'#5f472a';
 circle(c,R-14,ink,1.4);circle(c,r+14,ink);ticks(c,R-5,300,3,8,ink);
 labels.forEach((entry,i)=>{c.save();c.rotate(i*STEP);c.save();c.rotate(-STEP/2);line(c,0,-R+15,0,-r-13,ink,1.3);const d=(r+R)/2;c.fillStyle=ink;c.beginPath();c.moveTo(0,-d-5);c.lineTo(2.6,-d);c.lineTo(0,-d+5);c.lineTo(-2.6,-d);c.fill();c.restore();
 c.font=(outer?'39':'37')+'px Georgia, serif';c.textAlign='center';c.textBaseline='middle';const y=-(r+R)/2-1;c.fillStyle=outer?'#070e12':'#edda9f';c.fillText(entry.label,.9,y+1.6);c.fillStyle=outer?'#ebddb4':'#3b3022';c.fillText(entry.label,0,y);c.restore()});
})}
function rose(c,r){for(let i=0;i<16;i++){const len=i%2?r*.56:r;c.save();c.rotate(i*TAU/16);for(const side of [-1,1]){c.beginPath();c.moveTo(0,-len);c.lineTo(side*(i%2?5:10),-18);c.lineTo(0,0);c.closePath();c.fillStyle=side===1?'#ab925b':'#4b4940';c.fill();c.strokeStyle='#c0ab77';c.lineWidth=.9;c.stroke()}c.restore()}}
export function makeArt(data){const base=layer(c=>{brass(c,0,476);speckle(c,445,475,3,2400);lip(c,474,4);lip(c,466,2);lip(c,448,3);ticks(c,463,360,6,11,'#54442f');});
const hub=layer(c=>{const g=c.createRadialGradient(-49,-80,10,0,0,212);g.addColorStop(0,'#33444c');g.addColorStop(1,'#14232e');annulus(c,0,211,g);speckle(c,0,209,61,6500);lip(c,208,4);ticks(c,202,180,4,8,'#ac986b');
[194,184,161,124,90,64].forEach(r=>circle(c,r,'#ad9c725f',1));for(let i=0;i<12;i++){c.save();c.rotate(i*TAU/12);line(c,0,-185,0,0,'#b3a27358');c.restore()}
for(let i=0;i<3;i++){c.save();c.rotate(i*Math.PI/3+.22);c.beginPath();c.ellipse(0,0,168,68,0,0,TAU);c.strokeStyle='#bdad7a90';c.stroke();c.restore()}
const rand=rng(1582);for(let i=0;i<155;i++){const a=rand()*TAU,d=Math.sqrt(rand())*181;c.fillStyle='#d3c6a3';c.globalAlpha=.35+rand()*.55;c.beginPath();c.arc(Math.cos(a)*d,Math.sin(a)*d,rand()*1.45+.4,0,TAU);c.fill()}c.globalAlpha=1;rose(c,151);brass(c,0,48);lip(c,46);annulus(c,0,38,'#453c29');lip(c,33,2)});
return {base,outer:ring(data.intentions,true),inner:ring(data.ideas,false),hub}}
export function drawSky(canvas,w,h){const d=Math.min(devicePixelRatio,1.5);canvas.width=w*d;canvas.height=h*d;const c=canvas.getContext('2d');c.scale(d,d);const rand=rng(784);
for(let i=0;i<w*h/590;i++){const x=rand()*w,y=rand()*h,s=rand();c.fillStyle='rgba(220,219,196,'+(.15+.44*s)+')';c.beginPath();c.arc(x,y,.23+s*.7,0,TAU);c.fill();if(s>.975){line(c,x-2.5,y,x+2.5,y,'#c2b99575',.7);line(c,x,y-3,x,y+3,'#c2b99575',.7)}}
c.translate(w*.5,h*.48);c.rotate(-.24);for(let i=1;i<6;i++){c.beginPath();c.ellipse(0,0,w*(.29+i*.095),h*(.23+i*.093),0,0,TAU);c.strokeStyle='#b3a07223';c.stroke()}for(let i=0;i<16;i++){c.rotate(TAU/16);line(c,w*.3,0,w,0,'#b7a77b13')}
}
