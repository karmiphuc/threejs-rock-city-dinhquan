// The adjacent replay page drives only this local, opt-in test path.
// No capture or message channel is active during an ordinary visit.
if(probeMode){
 const tick=()=>new Promise(r=>requestAnimationFrame(r)),report={coldMs:Math.round(performance.now()),userAgent:navigator.userAgent,tests:[],frames:[],errors:faults};
 const send=data=>parent.postMessage(data,'*');
 const check=(name,ok)=>{if(!ok)throw Error(name);report.tests.push(name)};
 const waitSize=async(w,h,scale)=>{
   send({size:[w,h]});
   for(let tries=0;tries<120&&(w!==innerWidth||h!==innerHeight);tries++)await tick();
   check('viewport '+w+'x'+h,innerWidth===w&&innerHeight===h);
   testDpr=scale;size();render();await tick();check('pixel ratio '+w,canvas.width===w*scale&&canvas.height===h*scale);
   const boxes=[...document.querySelectorAll('.pane button, #scrub, #date')].map(el=>el.getBoundingClientRect());
   check('controls in bounds at '+w,boxes.every(b=>b.top>=0&&b.right<=w&&b.bottom<=h&&b.left>=0));
   check('controls clear at '+w,boxes.every((b,i)=>boxes.slice(0,i).every(a=>
     a.right<=b.left+.2||b.right<=a.left+.2||b.bottom<=a.top+.2||a.bottom<=b.top+.2)))
 };
 const capture=async(name,bench=false)=>{
   send({status:'Rendering '+name});
   for(let i=0;i<5;i++)await tick();
   const times=[];
   if(bench){
    let last=await tick();
    for(let i=0;i<90;i++){const t=await tick();times.push(t-last);last=t}
   }
   // Lock only the still. Benchmarks above run with animation enabled.
   const elapsed=common.clock.value;
   common.clock.value=0;render();
   if(name==='desktop'||name==='shoulder')checkLight(name);
   const snapshot=canvas.toDataURL('image/png');
   common.clock.value=elapsed;
   const glError=gl.getError();
   check(name+' WebGL',glError===0);
   const thumb=surface(40,24);thumb.drawImage(canvas,0,0,40,24);
   const gray=Array.from(thumb.getImageData(0,0,40,24).data).filter((_,i)=>!(i%4));
   check(name+' nonblank',max(...gray)-min(...gray)>65&&snapshot.length>30000);
   const ms=times.reduce((a,b)=>a+b,0);
   times.sort((a,b)=>a-b);
   const metrics={name,year,clock:0,pose:pose.slice(),css:[innerWidth,innerHeight],pixels:[canvas.width,canvas.height],camera:camera.position.toArray(),fov:camera.fov,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles};
   if(bench)Object.assign(metrics,{frames:times.length,fps:+(times.length*1000/ms).toFixed(1),medianMs:+((times[44]+times[45])/2).toFixed(2),p95Ms:+times[85].toFixed(2)});
   report.frames.push(metrics);send({name,snapshot})
 };
 // Read small patches from the actual display buffer. Coordinates have
 // their origin at the upper left of the locked 1440 x 900 camera frame.
 function patch(x,y,w,h){
   const bytes=new Uint8Array(w*h*4),rgb=[0,0,0];
   gl.readPixels(x,canvas.height-y-h,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
   for(let i=0;i<bytes.length;i+=4)for(let k=0;k<3;k++)rgb[k]+=bytes[i+k];
   const [r,g,b]=rgb.map(c=>+(c/(w*h)).toFixed(1));
   return {r,g,b,luma:+(.2126*r+.7152*g+.0722*b).toFixed(1)}
 }
 function checkLight(name){
   if(name==='shoulder'){
     const joint=patch(699,212,25,11),edge=patch(552,244,39,26);
     check('deep joint and open underside',joint.luma>4&&edge.luma>joint.luma*1.65);
     report.shoulderLight={joint,edge};return
   }
   const rock=scene.children.find(o=>o.material?.defines?.ROCK);
   const ray=new T.Raycaster();
   function blocked(x,y){
     ray.setFromCamera({x:x/720-1,y:1-y/450},camera);
     const hit=ray.intersectObject(rock)[0];
     check('middle rock at '+x,hit&&hit.point.y>15&&hit.point.y<25);
     ray.set(hit.point.clone().addScaledVector(sun,.04),sun);
     return ray.intersectObject(rock)[0]
   }
   const blocker=blocked(787,316);
   check('capstone casts onto middle rock',blocker&&blocker.point.y>25&&!blocked(824,309));
   const shade=patch(782,312,10,9),lit=patch(813,303,22,13);
   const tar=patch(517,819,104,19),gap=patch(507,792,70,13);
   check('warm sun and cool capstone shadow',lit.luma>shade.luma*1.7&&lit.r>lit.b+8&&shade.b>shade.r+4);
   check('broken canopy shadow across QL20',gap.luma>tar.luma*1.38&&tar.b>tar.r+9);
   report.roadLight={shade,lit,tar,gap}
 }
 // Hold the simulation clock and compare the rendered framebuffer, scene
 // membership and actual geometry identities through a round trip.
 async function verifyTimeline(){
   motion(true);common.clock.value=0;
   const startPose=pose.slice(),startSeed=seed;
   const initial=scene.children.map(o=>o.geometry);
   const rgba=new Uint8Array(canvas.width*canvas.height*4);
   const samples={},seen=new Set();
   for(const backwards of [false,true]){
     for(let i=0;i<=56;i++){
       const y=backwards?2026-i:1970+i;
       slider.value=y;slider.oninput();render();
       gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
       let hash=2166136261;
       for(const byte of rgba)hash=Math.imul(hash^byte,16777619);
       const stamp=(hash>>>0).toString(16).padStart(8,'0');
       const assets=periods.flatMap((part,j)=>part.visible?[j]:[]).join(',');
       if(year!==y||Number($('year').textContent)!==y||!$('evidence').textContent||
          (!evidence[y]&&!$('evidence').textContent.includes('Inferred'))||
          gl.getError()!==0||pose.some((v,k)=>v!==startPose[k])||seed!==startSeed||
          scene.children.length!==initial.length||scene.children.some((o,k)=>o.geometry!==initial[k]))
         throw Error('Year, label, camera, geometry or WebGL at '+y);
       if(!backwards){samples[y]={stamp,assets};seen.add(stamp)}
       else if(samples[y].stamp!==stamp||samples[y].assets!==assets)throw Error('Round trip '+y);
       if(i%4===0)await tick()
     }
   }
   report.timeline={width:canvas.width,height:canvas.height,uniqueBuffers:seen.size,samples};
   check('57 fixed-camera years in both directions',Object.keys(samples).length===57);
   check('four visually distinct eras',new Set(yearPins.map(n=>samples[n].stamp)).size===4);
   check('first endpoint',$('prev').disabled&&year===1970);
   $('next').click();check('single step',year===1971);
   $('prev').click();check('step back',year===1970);
   for(const n of yearPins){$('y'+n).click();check('anchor '+n,year===n&&!playing)}
   check('latest verified publication',$('evidence').textContent.includes('22 Feb 2026')&&$('next').disabled);
   $('play').click();check('restart at beginning',year===1970&&playing);
   tickYears(0);tickYears(550);check('play advances',year===1971);
   $('play').click();tickYears(3000);check('pause holds',!playing&&year===1971);
   $('play').click();tickYears(0);tickYears(5000);check('no skipped frames',year===1972);
   slider.onpointerdown();check('scrub pauses playback',!playing);
   $('y2026').click();$('prev').click();$('play').click();tickYears(0);tickYears(550);
   check('stop at end',year===2026&&!playing);
   $('play').click();motion(true);check('motion pause stops years',!playing);
   $('y1988').click();render()
 }
 async function run(){
   await tick();report.firstRAFms=Math.round(performance.now());
   check('WebGL2',gl instanceof WebGL2RenderingContext);
   check('UI ready',$('loading').hidden&&$('error').hidden);
   // Cast through the actual indexed triangles, one closed rock at a time.
   const rock=scene.children.find(o=>o.material?.defines?.ROCK),geo=rock.geometry;
   const ray=new T.Raycaster(V(16,43,1),V(0,-1,0));
   let first=0;
   report.stack=profiles.map((p,i)=>{
     let count=164*12*6*(p.length-1);
     geo.setDrawRange(first,count);
     const hits=ray.intersectObject(rock,false).map(h=>+h.point.y.toFixed(3));
     let low=Infinity,high=-Infinity;
     const start=first/6+164*i,stop=start+count/6+164;
     for(let j=start;j<stop;j++){
       const y=geo.attributes.position.getY(j);low=min(low,y);high=max(high,y)
     }
     first+=count;
     return {minY:+low.toFixed(3),maxY:+high.toFixed(3),crossings:hits}
   });
   geo.setDrawRange(0,Infinity);
   check('summit height',abs(report.stack[2].maxY-37)<1);
   for(let i=1;i<3;i++){
     const prev=report.stack[i-1].crossings,next=report.stack[i].crossings;
     check('connected granite '+i,prev.length>=2&&next.length>=2&&max(...prev)>=min(...next))
   }
   const field=geo.attributes.lightField;
   check('bake covers granite',field?.count===geo.attributes.position.count&&field.normalized);
   report.seed=seed;
   check('stable generator state',seed===2969974775);
   check('1988 default',year===1988&&!playing);
   if(stationary)$('motion').click();
   await waitSize(1440,900,1);await capture('desktop',true);
   const opening=camera.position.clone(),yaw=pose[3];
   // Exercise the same handlers. Synthetic pointer events have no implicit capture.
   const dragEvent=(type,x)=>canvas.dispatchEvent(new PointerEvent(type,{clientX:x,clientY:135,pointerId:1,pointerType:'touch'}));
   dragEvent('pointerdown',185);dragEvent('pointermove',116);dragEvent('pointerup',116);
   await tick();check('drag rotates camera',abs(pose[3]-yaw)>.08);
   $('forward').click();await tick();check('forward moves',camera.position.z<opening.z);
   $('back').click();await tick();check('back returns',camera.position.distanceTo(opening)<.01);
   buttons[1].click();
   while(flight)await tick();
   check('shoulder moves',camera.position.distanceTo(opening)>25);await capture('shoulder',true);
   $('motion').click();const time=common.clock.value;buttons[2].click();await tick();await tick();
   check('motion paused and cut',stationary&&!flight&&common.clock.value===time);
   check('overlook elevated',camera.position.y>10);await capture('overlook');
   $('reset').click();await tick();
   check('reset',camera.position.distanceTo(opening)<.001&&pose[3]===yaw);
   $('motion').click();
   await waitSize(390,844,2);await capture('phone-portrait',true);
   await waitSize(844,390,2);await capture('phone-landscape',true);
   motion(true);
   for(const [w,h] of [[320,568],[568,320]]){
     await waitSize(w,h,2);
     check('touch targets '+w,[...document.querySelectorAll('.pane button, #scrub')].every(b=>{
       const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44
     }));
     buttons[1].click();await tick();
     check('phone shoulder '+w,pose[0]===shots[1][0]&&buttons[1].getAttribute('aria-pressed')==='true');
     $('reset').click();await tick();
     check('phone reset '+w,camera.position.distanceTo(opening)<.001&&gl.getError()===0)
   }
   await waitSize(390,844,1);await verifyTimeline();
   await waitSize(1440,900,1);
   for(const n of [1970,1988,2011,2026]){$('y'+n).click();await capture('year-'+n)}
   $('y1988').click();
   $('info').click();check('place notes open',$('story').open);
   $('close').click();check('notes return',!$('story').open);
   travel(200);await tick();check('near travel limit',camera.position.z===3.5);
   travel(-200);await tick();check('far travel limit',camera.position.z===85);
   motion(true);$('reset').click();await tick();
   check('returns to road',camera.position.distanceTo(opening)<.001);
   check('no page errors',!faults.length);
   report.resources=performance.getEntriesByType('resource').map(r=>r.name.split('/').pop());
   check('no remote resources',!performance.getEntriesByType('resource').some(r=>/^https?:/.test(r.name)));
   motion(true);send({done:report})
 }
 run().catch(e=>send({failure:String(e),report}))
}
