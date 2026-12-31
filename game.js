const canvas=document.getElementById('pitch'),ctx=canvas.getContext('2d');
let W,H,playing=false,last=0,clock=64*60+28,score=[2,1];
const ball={x:0,y:0,vx:0,vy:0,r:5,owner:null};
const keys={};
let players=[];
function resize(){const d=canvas.getBoundingClientRect();W=d.width;H=d.height;canvas.width=W*devicePixelRatio;canvas.height=H*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);}
window.addEventListener('resize',resize);resize();
function makeTeam(team,count=6){for(let i=0;i<count;i++){const ix=i/(count-1||1);players.push({team,x:(team?-.72:-.72)+ix*.35*(team?-1:1),y:(i%2-.5)*.38+(team?.08:-.08),vx:0,vy:0,controlled:i===2&&team===0,name:i===2?'N. E11EVEN':`JOGADOR ${i+1}`,homeX:0,homeY:0});}}
players=[];makeTeam(0,6);makeTeam(1,6);players.forEach(p=>{p.homeX=p.x;p.homeY=p.y});
function worldToScreen(x,y){const pad=Math.min(W*.05,35);const top=H*.16,bottom=H*.88;return{x:pad+(x+1)/2*(W-2*pad),y:top+(y+1)/2*(bottom-top)}}
function draw(){ctx.clearRect(0,0,W,H);
 const top=H*.16,bottom=H*.88,pad=Math.min(W*.05,35);
 let g=ctx.createLinearGradient(0,top,0,bottom);g.addColorStop(0,'#2f9a54');g.addColorStop(1,'#1f713a');ctx.fillStyle=g;ctx.fillRect(0,top,W,bottom-top);
 ctx.strokeStyle='rgba(220,255,225,.75)';ctx.lineWidth=2;ctx.strokeRect(pad,top,W-2*pad,bottom-top);
 ctx.beginPath();ctx.moveTo(pad+(W-2*pad)/2,top);ctx.lineTo(pad+(W-2*pad)/2,bottom);ctx.stroke();ctx.beginPath();ctx.arc(pad+(W-2*pad)/2,(top+bottom)/2,55,0,Math.PI*2);ctx.stroke();
 ctx.strokeStyle='rgba(220,255,225,.55)';ctx.beginPath();ctx.rect(pad,top+(bottom-top)/2-90,105,180);ctx.stroke();ctx.beginPath();ctx.rect(W-pad-105,top+(bottom-top)/2-90,105,180);ctx.stroke();
 for(let y=top;y<bottom;y+=44){ctx.fillStyle='rgba(255,255,255,.025)';ctx.fillRect(pad,y,W-2*pad,22)}
 ctx.fillStyle='#111';ctx.fillRect(pad-4,(top+bottom)/2-38,4,76);ctx.fillRect(W-pad,(top+bottom)/2-38,4,76);
 players.forEach(p=>{const s=worldToScreen(p.x,p.y);ctx.save();ctx.translate(s.x,s.y);ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(0,12,11,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=p.team?'#ec3e50':'#35b9dc';ctx.beginPath();ctx.arc(0,-2,9,0,Math.PI*2);ctx.fill();ctx.fillStyle=p.team?'#aa1731':'#146187';ctx.fillRect(-7,5,14,13);ctx.fillStyle='#7b563d';ctx.beginPath();ctx.arc(0,-10,5,0,Math.PI*2);ctx.fill();if(p.controlled){ctx.strokeStyle='#65efff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-12,-19);ctx.lineTo(0,-25);ctx.lineTo(12,-19);ctx.stroke()}ctx.restore();});
 const bs=worldToScreen(ball.x,ball.y);ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(bs.x,bs.y+7,7,3,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(bs.x,bs.y,ball.r,0,Math.PI*2);ctx.fill();ctx.fillStyle='#222';ctx.beginPath();ctx.arc(bs.x-2,bs.y-2,2,0,Math.PI*2);ctx.fill();
}
function update(dt){if(!playing)return;const controlled=players.find(p=>p.controlled);let dx=keys.dx||0,dy=keys.dy||0;const sprint=keys.sprint?.1:0;const len=Math.hypot(dx,dy);if(len>1){dx/=len;dy/=len}const target=controlled?1.55+sprint:.55;if(controlled){controlled.vx+=(dx*target-controlled.vx)*Math.min(1,dt*7);controlled.vy+=(dy*target-controlled.vy)*Math.min(1,dt*7);controlled.x+=controlled.vx*dt*.55;controlled.y+=controlled.vy*dt*.55;controlled.x=Math.max(-.98,Math.min(.98,controlled.x));controlled.y=Math.max(-.98,Math.min(.98,controlled.y));}
 players.forEach(p=>{if(p===controlled)return;if(p.team===0){p.x+=(p.homeX+Math.sin(performance.now()/900+p.homeY*8)*.03-p.x)*dt*.18;p.y+=(p.homeY-p.y)*dt*.25}else{p.x+=(p.homeX+(ball.x-p.homeX)*.12-p.x)*dt*.25;p.y+=(p.homeY+(ball.y-p.homeY)*.12-p.y)*dt*.25}});
 if(ball.owner){ball.x=ball.owner.x+(len>.1?dx*.08:.03);ball.y=ball.owner.y+(len>.1?dy*.08:.03)}else{ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.vx*=Math.pow(.985,dt*60);ball.vy*=Math.pow(.985,dt*60);}
 if(controlled&&ball.owner!==controlled){const d=Math.hypot(controlled.x-ball.x,controlled.y-ball.y);if(d<.045){ball.owner=controlled}}
 if(ball.owner&&Math.hypot(ball.x,ball.y)>.98){} clock+=dt*.8;const m=Math.floor(clock/60),s=Math.floor(clock%60);document.getElementById('clock').textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}
function loop(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
const joy=document.getElementById('joystick'),stick=document.getElementById('stick');let joyId=null;
function joyMove(e){const r=joy.getBoundingClientRect(),touch=[...e.touches].find(t=>t.identifier===joyId)||e.changedTouches?.[0];if(!touch)return;let dx=touch.clientX-(r.left+r.width/2),dy=touch.clientY-(r.top+r.height/2);const m=Math.hypot(dx,dy),max=r.width*.32;if(m>max){dx=dx/m*max;dy=dy/m*max}keys.dx=dx/max;keys.dy=dy/max;stick.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)`}
joy.addEventListener('touchstart',e=>{e.prevent.preventDefault?.();const t=e.changedTouches[0];joyId=t.identifier;joyMove(e)},{passive:false});joy.addEventListener('touchmove',joyMove,{passive:false});function joyEnd(){joyId=null;keys.dx=0;keys.dy=0;stick.style.transform='translate(-50%,-50%)'}joy.addEventListener('touchend',joyEnd);joy.addEventListener('touchcancel',joyEnd);
document.querySelectorAll('.action').forEach(btn=>btn.addEventListener('pointerdown',e=>{e.preventDefault();const a=btn.dataset.action;if(a==='shoot'||a==='pass'||a==='through'){const p=players.find(p=>p.controlled);if(!ball.owner||ball.owner!==p)return;ball.owner=null;const dx=keys.dx||0,dy=keys.dy||0;const power=a==='shoot'?1.25:a==='through'?1.05:.72;ball.vx=(dx*.75+.55)*power;ball.vy=(dy*.75)*power;if(a==='through')ball.vx*=1.2}else if(a==='sprint'){keys.sprint=true}else if(a==='switch'){const p=players.find(p=>p.controlled);p.controlled=false;let nearest=players.filter(p=>p.team===0).sort((a,b)=>Math.hypot(a.x-ball.x,a.y-ball.y)-Math.hypot(b.x-ball.x,b.y-ball.y))[0];nearest.controlled=true;document.getElementById('tagName').textContent=nearest.name}}));
document.querySelectorAll('.action').forEach(btn=>btn.addEventListener('pointerup',()=>{if(btn.dataset.action==='sprint')keys.sprint=false}));
window.addEventListener('keydown',e=>{const k=e.key.toLower;keys.dx=(k==='d'?1:0)-(k==='a'?1:0)||keys.dx;keys.dy=(k==='s'?1:0)-(k==='w'?1:0)||keys.dy;if(k==='shift')keys.sprint=true});window.addEventListener('keyup',e=>{if(e.key==='Shift')keys.sprint=false});
document.getElementById('play').onclick=()=>{document.getElementById('menu').classList.remove('active');playing=true};
document.getElementById('pause').onclick=()=>{playing=false;document.getElementById('pauseMenu').classList.add('active')};document.getElementById('resume').onclick=()=>{playing=true;document.getElementById('pauseMenu').classList.remove('active')};document.getElementById('restart').onclick=()=>{location.reload()};document.getElementById('quit').onclick=()=>{location.reload()};
