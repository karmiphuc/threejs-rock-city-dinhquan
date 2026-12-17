land();crownMat=material('LEAF CROWN',leafAtlas());grow();settlement();illuminate();
const swifts=makeSwifts();
const shots=[
 // distance along road, eye height, lateral offset, yaw, pitch, vertical FOV
 [59,1.62,-.78,.109,.232,47],
 [20.7,1.66,-1.36,.556,.458,76],
 [78,14.7,-.3,.14,.019,38]
];
const buttons=[...document.querySelectorAll('[data-id]')],keyset=new Set(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let stationary=reduced.matches,previous=performance.now(),pose=shots[0].slice(),flight=null,grip=null,walk=0,dirty=true,aspect=1;
let testDpr=0,quality=1,sampleTime=0,sampleCount=0;
 // One-way steps avoid oscillation on slower GPUs. Do not adapt during a replay benchmark.
 function balance(dt){
   if(probeMode||stationary||quality<.61||dt<=0)return;
   sampleTime+=dt;sampleCount++;
   if(sampleCount===72){
     if(sampleTime>2.43){quality*=.8;size()}
     sampleTime=0;sampleCount=0
   }
 }
function size(){
 const w=innerWidth,h=innerHeight;
 aspect=w/h;
 renderer.setPixelRatio(min(testDpr||devicePixelRatio,2,sqrt(2400000/(w*h)))*quality);
 renderer.setSize(w,h,false);dirty=true
}
function render(){
 updateLight();
 const [z,h,dx,yaw,pitch,fov]=pose,vertical=clamp((1.15-aspect)*1.35);
 camera.position.set(road(z)+dx,h,z);
 camera.rotation.set(pitch,yaw*-1-vertical*.065,0,'YXZ');
 camera.aspect=aspect;camera.fov=fov+vertical*min(21,94-fov);
 camera.updateProjectionMatrix();swifts(common.clock.value);renderer.render(scene,camera);dirty=false
}
function hintOff(){$('hint').style.opacity=0}
function choose(i){
 hintOff();walk=0;keyset.clear();
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 const dest=shots[i].slice();
 pose[3]=dest[3]+Math.atan2(sin(pose[3]-dest[3]),cos(pose[3]-dest[3]));
 if(stationary){pose=dest;flight=null}
 else flight={from:pose.slice(),dest,t:0};
 dirty=true
}
function travel(step){
 flight=null;pose[0]=clamp(pose[0]-step,3.5,85);dirty=true;hintOff()
}
function motion(pause){
 stationary=pause;
 if(pause)playYears(false);
 if(pause&&flight){pose=flight.dest;flight=null}
 $('motion').setAttribute('aria-pressed',pause);
 $('motion').title=pause?'Resume motion':'Pause motion';
 $('motion').setAttribute('aria-label',$('motion').title);
 $('playIcon').setAttribute('d',pause?'M8 5l10 7-10 7z':'M9 6v12m6-12v12');
 dirty=true
}
function stop(){walk=0;grip=null;keyset.clear()}
function frame(t){
 const dt=clamp((t-previous)*.001,0,.075);previous=t;
 if(!document.hidden&&!$('story').open){
   tickYears(t);
   if(!playing)balance(dt);
   if(!stationary&&!playing){common.clock.value+=dt;dirty=true}
   if(flight){
     flight.t+=dt/1.36;
     const u=smooth(clamp(flight.t));
     pose=flight.from.map((a,k)=>mix(a,flight.dest[k],u));if(u===1)flight=null;
     dirty=true
   }
   const pressed=(...codes)=>Number(codes.some(x=>keyset.has(x)));
   const m=walk+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown');
   if(m)travel(m*dt*7.3);
   const turn=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft');
   if(turn){pose[3]+=turn*dt*.84;dirty=true;flight=null}
 }
 if(dirty)render();
 requestAnimationFrame(frame)
}
canvas.addEventListener('pointerdown',e=>{
 if(grip||e.button!==0)return;
 grip={x:e.clientX,y:e.clientY,id:e.pointerId};if(e.isTrusted)canvas.setPointerCapture(e.pointerId);hintOff()
});
canvas.addEventListener('pointermove',e=>{
 if(!grip||grip.id!==e.pointerId)return;
 const k=.0028*clamp(590/innerHeight,1,1.79);
 pose[3]-=(e.clientX-grip.x)*k;pose[4]=clamp(pose[4]+(e.clientY-grip.y)*k,-.73,1.49);
 grip.x=e.clientX;grip.y=e.clientY;flight=null;dirty=true
});
for(let e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,()=>grip=null);
canvas.addEventListener('wheel',e=>{e.preventDefault();travel(clamp(-e.deltaY*.022,-2.6,2.6))},{passive:false});
for(const [id,direction] of [['forward',1],['back',-1]]){
 const b=$(id);
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);walk=direction;travel(direction*.53)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>walk=0;
 b.onclick=e=>{if(e.detail===0)travel(direction*1.5)}
}
buttons.forEach((b,i)=>b.onclick=()=>choose(i));
$('reset').onclick=()=>choose(0);$('motion').onclick=()=>motion(!stationary);
$('info').onclick=()=>{playYears(false);stop();$('story').showModal()};$('close').onclick=()=>$('story').close();
$('story').onclick=e=>{const b=$('story').getBoundingClientRect();
 if(e.target===$('story')&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))$('story').close()};
addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||$('story').open)return;
 if(e.code==='BracketLeft'||e.code==='BracketRight'){
   e.preventDefault();seek(year+(e.code==='BracketLeft'?-1:1));return
 }
 if(e.code==='Space'&&e.target?.tagName!=='BUTTON'){
   e.preventDefault();if(!e.repeat)playYears(!playing);return
 }
 if(e.target===slider&&e.code.startsWith('Arrow'))return;
 if(e.code==='KeyH'&&!e.repeat)document.body.classList.toggle('clean');
 if(e.code==='Escape')document.body.classList.remove('clean');
 if(e.code==='KeyR')choose(0);
 if(/^Digit[123]$/.test(e.code))choose(Number(e.code.slice(-1))-1);
 if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
  keyset.add(e.code);hintOff();e.preventDefault()
 }
});
addEventListener('keyup',e=>keyset.delete(e.code));addEventListener('blur',()=>{stop();playYears(false)});
addEventListener('resize',size);document.addEventListener('visibilitychange',()=>{stop();playYears(false);dirty=true});
reduced.addEventListener('change',()=>motion(reduced.matches));
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('The graphics context was lost.')});
size();timeline();motion(stationary);render();$('loading').hidden=true;
setTimeout(hintOff,6100);requestAnimationFrame(frame);
