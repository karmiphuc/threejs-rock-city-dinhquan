// Each canopy spray is painted once. Angled, crossing sprays sit on real branches.
function leafAtlas(){
 const ctx=surface(512);
 for(let i=0;i<72;i++){
   const a=i*2.4,l=rand(.23,1),x=256+cos(a)*201*l,y=261+sin(a)*191*l;
   ctx.beginPath();ctx.moveTo(256,278);ctx.quadraticCurveTo(x,260,x,y);ctx.lineWidth=2;ctx.strokeStyle='#584535';ctx.stroke();
   for(let j=0;j<54;j++){
     let d=rand(0,59),b=rand(0,TAU),u=x+cos(b)*d,v=y+sin(b)*d;
     let lum=floor(rand(117,212)+(256-v)*.19);
     ctx.fillStyle='rgb('+lum+','+lum+','+lum+')';
     ctx.beginPath();ctx.ellipse(u,v,rand(4,15),rand(1.7,5.3),b+rand(-.9,.9),0,TAU);ctx.fill()
   }
 }
 return paint(ctx)
}
function spray(v,r,c,n=4) {
 const phase=rand(0,PI);
 for(let j=0;j<n;j++){
   const a=phase+PI*j/n,w=rad(a,r*rand(.8,1.22)),h=rad(a+PI/2,r*rand(-.72,.72),r*rand(.55,.94)),k=v.clone().sub(h),l=v.clone().add(h);
   crowns.quad(k.clone().sub(w),k.add(w),l.clone().add(w),l.sub(w),tint(c,rand(.9,1.15)),min(r*.07,.18))
 }
}
const bark=ink(0x62503c),leafTones=[0x93a442,0x7d9f46,0x4e823e,0x5e8f40,0x4b783e,0x8caa4b,0x719947];
function tree(x,z,h,distant=false){
 if(x>0&&z>26&&z<70)x=max(x,15.5+(51-z)*.18);
 if(abs(x-road(z))<5.4)x=road(z)+(x<road(z)?-5.6:5.6);
 const v=base(x,z),r=h*rand(.25,.41),shadeColor=ink(pick(leafTones)),trunk=plus(v,h*rand(-.08,.08),h*.49,h*rand(-.05,.05));
 timber.stem(v,trunk,h*.022,h*.013,bark);shade(x,z,r,r,.75);
 const n=distant?5:11;
 for(let j=0;j<n;j++){
   let a=j*2.4,zf=rand(.35,1),head=trunk.clone().add(rad(a,r*zf,h*(.57-.28*zf)+rand(-.7,.7)));
   let elbow=trunk.clone().lerp(head,.53);elbow.y-=.12*h;
   if(distant)timber.stem(trunk,head,.014*h,.002*h,bark,4);
   if(!distant){
    timber.stem(trunk,elbow,h*.012,h*.007,bark,5);timber.stem(elbow,head,h*.007,.018,bark,4);
    for(let k=0;k<2;k++){
      let end=head.clone().add(rad(rand(0,TAU),r*.45,rand(-.13,.04)*h));
      timber.stem(elbow,end,h*.004,.015,bark,4);
      spray(end,r*.38,tint(shadeColor,rand(.63,1.06)),2)
    }
   }
   spray(head,r*rand(.58,.95),tint(shadeColor,rand(.82,1.33)),distant?2:4)
 }
}
function palm(x,z,H,lean){
 const root=base(x,z);let p=root;
 for(let j=1;j<=21;j++){
   let t=j/21,n=plus(root,lean*(1-(1-t)**2),H*t,sin(t*2)*H*.042),r=.12+.11*(1-t)**3;
   timber.stem(p,n,r+.022,r,ink(0x88705b,rand(.79,1.16)),8);p=n
 }
 shade(x,z,1.9,1.8);
 const len=clamp(H*.43,2.3,5.7);
 for(let j=0;j<17;j++){
   const a=j*2.4,sz=len*rand(.72,1.1),c=ink(pick([0x748832,0x708c2d,0x608139,0x9da445,0x436c36]),rand(.78,1.27));
   const q=.88-j*.091;
   const along=t=>p.clone().add(rad(a,sz*t*(1-.55*max(q,0)),sz*t*(q+.73-t*.96)));
   for(let k=0;k<30;k++){
     let t=k/30,m=along(t),n=along(t+1/30);
     if(k%3===0)timber.stem(m,along(t+.1),.038*(1-t)+.009,.028*(1-t),tint(c,1.15),4);
     for(let s of [-1,1]){
       const w=sz*.178*rand(.77,1.18)*pow(sin(PI*(.06+.93*t)),.66);
       let b=along(t+.084).add(rad(a+s*1.31,w,-w*rand(.59,1.19)));
       fronds.quad(m,n,b.clone().add(rad(a,.013,-.033)),b,tint(c,rand(.81,1.25)),.104)
     }
   }
 }
 for(let j=0;j<9;j++){
  const v=p.clone().add(rad(j*2.4,.22,-rand(.25,.66)));
  timber.stem(v,plus(v,0,.28,0),.117,.09,ink(0x887423),7)
 }
}
function banana(x,z,h){
 let v=base(x,z),p=plus(v,.11,h*.6,0);shade(x,z,h*.53,h*.6);
 timber.stem(v,p,h*.034,h*.016,ink(0x87783c));
 for(let j=0;j<10;j++){
   let a=j*2.4,r=h*rand(.47,.74),c=ink(pick([0x759c31,0x859a36,0x709534,0x508137,0x779923]),rand(.74,1.19)),q=j*.073;
   let point=(t,s,w=1)=>p.clone().add(rad(a,r*t*(.46+q),r*t*(1.54-q-.99*t))).add(rad(a+PI/2,w*s*r*.126*pow(max(0,sin(PI*t)),.59),-abs(s)*r*.052));
   for(let k=0;k<16;k++){
     let t=k/16,b=(k+1)/16;
     for(let sign of [-1,1]){
       let end=rand()<.28?b-.019:b;
       // Preserve the existing tears. Carry one rib pattern along the blade.
       const color=tint(c,sign===1?.86:1.1);
       const i=fronds.point(point(t,0),color,0,t,2);
       fronds.point(point(b,0),color,0,b,2);
       fronds.point(point(end,sign),color,.042,end,3);
       fronds.point(point(t,sign),color,.042,t,3);
       fronds.face(i,i+1,i+2,i+3);
     }
   }
 }
}
function tuft(v,h,n,color){
 for(let j=0;j<n;j++){
   let a=rand(0,TAU),l=rand(.42,1.28)*h,c=tint(color,rand(.65,1.3)),b=v.clone().add(rad(a,h*.19)),s=rad(a+PI/2,l*rand(.016,.05)),
   p=b.clone().add(rad(a,l*.2,l*.58)),q=p.clone().add(rad(a,l*rand(.13,.78),l*rand(-.11,.52)));
   let i=herbs.point(b.clone().sub(s),tint(c,.44));herbs.point(b.clone().add(s),tint(c,.44));herbs.point(p.clone().add(s),c,l*.04);herbs.point(p.sub(s),c,l*.04);herbs.point(q,tint(c,1.3),l*.16);
   herbs.face(i,i+1,i+2,i+3);herbs.tri(i+2,i+3,i+4)
 }
}
function vines(){
 for(const [idx,center,t0,n] of [[0,2.36,4.86,19],[0,1.42,4.7,26],[1,1.47,6.68,17],[2,2.04,6.95,10],[1,.63,6.7,16]]){
   for(let i=0;i<n;i++){
    let a=center+rand(-.29,.29),start=t0+rand(-.47,.21),len=rand(.2,2.7);
    let last;
    for(let t=0;t<len;t+=.065){
      let b=a+.024*sin(t*5+i),p=sculpt(idx,b,start-t).add(rad(b,.105));
      if(!last)spray(p,rand(.23,.95),ink(pick(leafTones)),3);
      else timber.stem(last,p,.021,.017,ink(0x484326),3);
      if(rand()<.66)spray(p,rand(.07,.31),ink(pick(leafTones),rand(.79,1.19)),2);
      last=p
    }
   }
 }
}
function grow(){
 for(let i=0;i<154;i++){
   let z=rand(-84,69),x=pick([-1,1])*rand(z<0?9:24,62);
   tree(x,z,rand(7,24),true)
 }
 for(let i=0;i<62;i++){
   let z=rand(-55,69),s=pick([-1,1]),x=road(z)+s*rand(6,26);
   if(s>0&&z>-15&&z<44)continue;
   tree(x,z,rand(5.2,15))
 }
 for(const t of [[-9,46,10],[-10,39,11],[-9,25,9],[-8,-21,11],[17,47,9],[17,38,9],[21,16,12],[15,14,8],[23,-5,13],[28,5,16],[7,-23,7]])tree(...t);
 for(const t of [[-8.7,31,14,2.14],[-8,22,9,-1],[-6.8,-6,12,1.4],[18,29,11,-1.8],[13,24,8.4,1.2],[26,15,13,1.9],[8,-21,11,1.5],[-8.25,46,12,2.39]])palm(...t);
 for(let j=0;j<130;j++){
  let s=pick([-1,1]),z=rand(-32,53),x=road(z)+s*rand(5.1,14.4);
  if(s>0&&z>19&&z<37)continue;
  if(j%3===0)banana(x,z,rand(1.7,4.7));
  else spray(plus(base(x,z),0,.9,0),rand(.89,2.25),ink(pick(leafTones)),5)
 }
 for(const p of [[-5.7,39,4.8],[6.2,38,3.4],[5.3,17,3.4],[5.1,42,5.1],[-5.7,23,3.1]])banana(...p);
 for(let i=0;i<2450;i++){
   const s=pick([-1,1]),z=rand(-14,62),d=rand(3.5,7.6),x=road(z)+s*d;
   if(s>0&&z>21&&z<34&&d>4)continue;
   let h=rand(.082,.27)*min(4,(d-3)*1.43);
   tuft(base(x,z),h,9,ink(pick([0xa5ae41,0xb3a340,0x72932e,0x759039,0x698030])));
   if(i%3===0)shade(x,z,.57,.49,.39)
 }
 for(let i=0;i<75;i++)tree(rand(-30,29),rand(-87,-60),rand(5,13),true);
 for(let i=0;i<54;i++){
   let z=rand(-49,-11),x=road(z)+pick([-1,1])*rand(4.8,10);
   spray(plus(base(x,z),0,1.15,0),rand(1.9,3.8),ink(pick(leafTones)),4)
 }
 vines();verge();
 // Continue behind the visitor and around the far bend, including low understory.
 for(let j=0;j<60;j++){
   const s=j%2?1:-1,z=rand(68,149),x=road(z)+s*rand(5.7,26);
   tree(x,z,rand(5,17),true);
   if(j%4===0)banana(road(z)+s*5.3,z,3.6)
 }
 for(let i=0;i<145;i++){
   let s=pick([-1,1]),z=pick([rand(-97,-47),rand(70,147)]),x=road(z)+s*rand(5.8,13);
   spray(plus(base(x,z),0,1.42,0),rand(2.3,4.36),ink(pick(leafTones)),3)
 }
 for(let j=0;j<40;j++){
   let z=rand(30.5,34),x=rand(10,16);
   tuft(base(x,z),rand(.26,.79),12,ink(0x799234))
 }
 herbs.finish(material('LEAF'));fronds.finish(material('LEAF'));crowns.finish(material('LEAF CROWN',leafAtlas()))
}

function verge(){
 // Fine seedheads against the shade. Keep them clear of the road itself.
 for(let j=0;j<440;j++){
   const z=rand(8,56),x=road(z)+pick([-1,1])*rand(3.96,6.14);
   if(x>0&&z>20&&z<34)continue;
   const p=base(x,z),h=rand(.35,.85),q=plus(p,.12*h,h,rand(-.16,.16)),c=ink(pick([0xdac781,0xc1a461,0xdebf76]));
   herbs.stem(p,q,.005,.003,ink(0xa69033),3);
   const r=plus(q,.055,.13,.015);
   herbs.quad(q,plus(q,.017,0,.009),plus(r,.012,0,0),r,c,.049)
 }
 for(const [x,z,h] of [[-5.15,42,1.72],[5.31,34.6,1.68],[6.2,32.9,2.21],[6.28,20,1.54],[-6,17,2],[7.1,15,1.46],[-5,46,1]]){
   const p=plus(base(x,z),0,h*.4,0);
   for(let j=0;j<19;j++){
    const a=j*2.4,b=p.clone().add(rad(a,h*rand(.14,.54),rand(0,.49)*h));
    spray(b,h*rand(.24,.52),ink(pick([0x477337,0x7f973b,0x386738,0x587536])),3);
    for(let k=0;k<15;k++){
     const q=b.clone().add(rad(a+rand(-1,1),rand(.13,.41)*h,rand(.05,.27)*h));
     const c=ink(pick([0xff6026,0xfc7f29,0xd73420,0xd83213,0xffb33d]),rand(.87,1.25));
     for(let i=0;i<3;i++){
       let tip=q.clone().add(rad(i*2.1,.061,rand(.013,.081)));
       herbs.quad(q,plus(q,.017,.008,0),plus(tip,.026,0,.021),tip,c,.019)
     }
    }
   }
 }
}

// Small silhouettes banking in the gap above the road. Wing tips flex independently.
function makeSwifts(){
 const group=new T.Group(),birds=[];
 for(let i=0;i<4;i++){
   const g=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(3*11),3);
   g.setAttribute('position',xyz);
   g.setIndex([0,1,2,0,2,3,1,4,5,1,5,2,5,6,2,2,7,8,2,8,3,7,9,8,2,10,1]);
   const o=new T.Mesh(g,new T.MeshBasicMaterial({color:0x495451,side:T.DoubleSide}));
   o.frustumCulled=false;group.add(o);birds.push([o,xyz])
 }
 scene.add(group);
 return time=>birds.forEach(([o,v],i)=>{
   const t=time*.33+i*.36-.54,r=8.4+i*.67;
   o.position.set(-3.1+r*sin(t),21.6+2.5*sin(t*1.37+i*.51)+i*.34,7.2+r*cos(t)-i*1.76);
   o.rotation.set(.11,t+1.57,.31+.43*cos(t*1.43),'YXZ');
   const h=.062+sin(time*12+i*1.4)*(.078+.055*sin(t*5));
   v.setXYZ(0,0,0,.22);v.setXYZ(1,.046,0,.039);v.setXYZ(2,0,-.03,-.18);v.setXYZ(3,-.046,0,.039);
   v.setXYZ(4,.224,h,.025);v.setXYZ(5,.39,h*1.45,-.15);v.setXYZ(6,.165,h*.8,-.07);
   v.setXYZ(7,-.165,h*.8,-.07);v.setXYZ(8,-.224,h,.025);v.setXYZ(9,-.39,h*1.45,-.15);
   v.setXYZ(10,.082,0,-.253);v.needsUpdate=true
 })
}
