export const atmospheres=['rain','storm','fireworks','stars'];
const between=(a,b)=>a+Math.random()*(b-a);
const colors=['#fff9fd','#dceaff','#ffe3f2','#efdafa'];
const rainbow=['#ff9eb8','#ffbe91','#ffde8b','#a1eac0','#97dfff','#a7b4ff','#e7a6f5'];
export function createAtmosphere(canvas,ctx){
 let active='',particles=[],bursts=[],nextBurst=0,bolt=null,nextBolt=0,last=0,age=0,w=0,h=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function drop(initial=false){return{x:between(-30,w+40),y:initial?between(0,h):between(-100,-10),length:between(12,35),speed:between(140,365),alpha:between(.12,.36)}}
 function star(initial=true){return{x:between(-20,w+20),y:initial?between(0,h):between(-65,-10),r:between(2.8,7.0),phase:between(0,6.28),speed:between(.55,1.6),vy:between(24,66),vx:between(-13,14),alpha:between(.32,.69),color:colors[Math.floor(between(0,colors.length))]}}
 function reset(mode){active=mode;particles=[];bursts=[];bolt=null;age=0;nextBolt=.9;nextBurst=.2;w=canvas.width;h=canvas.height;last=0;
  if(mode==='rain'||mode==='storm')particles=Array.from({length:Math.min(75,Math.max(35,Math.floor(w/10)))},()=>drop(true));
  if(mode==='stars')particles=Array.from({length:Math.min(54,Math.max(32,Math.floor(w/12)))},()=>star(true));
 }
 function drawRain(dt){ctx.save();ctx.lineWidth=1.25;ctx.lineCap='round';ctx.strokeStyle='#e0ecff';
  for(const p of particles){p.y+=p.speed*dt;p.x-=p.speed*dt*.10;if(p.y>h+50||p.x<-45)Object.assign(p,drop());
   ctx.globalAlpha=p.alpha;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+p.length*.17,p.y-p.length);ctx.stroke()}
  ctx.restore()}
 function makeBolt(){let side=Math.random()<.5;let x=side?between(w*.06,w*.24):between(w*.76,w*.94);let y=between(0,h*.12);let points=[[x,y]];
  for(let i=0;i<7;i++){x+=between(-23,23);y+=between(12,30);points.push([x,y]);}return{points,at:age}}
 function strokeBolt(){if(!bolt)return;let t=age-bolt.at;if(t>1.5){bolt=null;return}let alpha=Math.sin(Math.PI*Math.min(1,t/1.5))*.47;ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#e3e9ff';ctx.globalAlpha=alpha*.42;ctx.lineWidth=5;ctx.shadowBlur=7;ctx.shadowColor='#c5ceff';
  ctx.beginPath();bolt.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.globalAlpha=alpha;ctx.lineWidth=1.5;ctx.stroke();ctx.restore()}
 function sparkle(x,y,r,alpha,color){ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+r*.2,y-r*.2,x+r,y);ctx.quadraticCurveTo(x+r*.2,y+r*.2,x,y+r);ctx.quadraticCurveTo(x-r*.2,y+r*.2,x-r,y);ctx.quadraticCurveTo(x-r*.2,y-r*.2,x,y-r);ctx.fill();ctx.restore()}
 function createBurst(){let side=Math.random()<.5,x=side?between(w*.09,w*.29):between(w*.71,w*.91),y=between(h*.10,h*.34);
  let radius=Math.min(105,Math.max(48,w*.15)),phase=Math.floor(between(0,rainbow.length));return{x,y,at:age,specks:Array.from({length:35},(_,i)=>({a:i*6.28/35+between(-.06,.06),speed:between(radius*.72,radius*1.13),r:between(1.35,2.5),color:rainbow[(Math.floor(i/5)+phase)%rainbow.length]}))}}
 function drawBursts(){bursts=bursts.filter(b=>age-b.at<2.8);
  for(const b of bursts){let t=age-b.at,fade=Math.sin(Math.PI*Math.min(1,t/2.8));if(t<0)continue;for(const p of b.specks){const speed=p.speed*(1-Math.exp(-1.7*t)),x=b.x+Math.cos(p.a)*speed,y=b.y+Math.sin(p.a)*speed+t*t*5;
   ctx.save();ctx.strokeStyle=p.color;ctx.globalAlpha=.47*fade;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-Math.cos(p.a)*8,y-Math.sin(p.a)*8);ctx.stroke();ctx.restore();sparkle(x,y,p.r,.78*fade,p.color)}}}
 function draw(mode,now=performance.now()){
  if(mode!==active||w!==canvas.width||h!==canvas.height)reset(mode);
  if(!atmospheres.includes(mode))return;
  let dt=last?Math.min(.045,Math.max(0,(now-last)/1000)):.016;last=now;
  if(reduced.matches){if(mode==='stars')for(const p of particles)sparkle(p.x,p.y,p.r,p.alpha*.45,p.color);return}
  age+=dt;
  if(mode==='rain'||mode==='storm'){drawRain(dt);if(mode==='storm'){if(age>=nextBolt){bolt=makeBolt();nextBolt=age+between(7,11)}strokeBolt()}}
  if(mode==='stars'){for(const p of particles){p.y+=p.vy*dt;p.x+=(p.vx+Math.sin(age*.9+p.phase)*9)*dt;if(p.y>h+18||p.x<-30||p.x>w+30)Object.assign(p,star(false));const a=p.alpha*(.65+.35*Math.sin(age*p.speed+p.phase));sparkle(p.x,p.y,p.r,a,p.color);if(p.r>5.6){ctx.save();ctx.globalAlpha=a*.22;ctx.strokeStyle=p.color;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x,p.y-p.r);ctx.lineTo(p.x-3,p.y-p.r-12);ctx.stroke();ctx.restore()}}}
  if(mode==='fireworks'){if(age>=nextBurst){bursts.push(createBurst());nextBurst=age+between(2.8,4.6)}drawBursts()}
 }
 return{draw,reset};
}
