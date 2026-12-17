// Each canopy spray is painted once. Angled, crossing sprays sit on real branches.
function leafAtlas(){
 const ctx=surface(512);
 for(let i=0;i<58;i++){
   const a=i*2.4,l=rand(.12,1),x=256+cos(a)*201*l,y=261+sin(a)*191*l;
   ctx.beginPath();ctx.moveTo(256,278);ctx.quadraticCurveTo(x,260,x,y);ctx.lineWidth=2;ctx.strokeStyle='#584535';ctx.stroke();
   for(let j=0;j<54;j++){
     let d=rand(0,59),b=rand(0,TAU),u=x+cos(b)*d,v=y+sin(b)*d;
     let lum=floor(rand(117,212)+(256-v)*.19);
     ctx.fillStyle='rgb('+lum+','+lum+','+lum+')';
     ctx.beginPath();ctx.ellipse(u,v,rand(4,13),rand(1.4,5.5),b+rand(-.9,.9),0,TAU);ctx.fill()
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
   let a=j*2.4+.37*x,r=h*rand(.47,.74),c=ink(pick([0x759c31,0x859a36,0x709534,0x508137,0x779923]),rand(.74,1.19)),q=j*.079+rand(-.14,.13);
   let point=(t,s,w=1)=>p.clone().add(rad(a,r*t*(.46+q),r*t*(1.54-q-.99*t))).add(rad(a+PI/2,w*s*r*.103*pow(max(0,sin(PI*t)),.59),-abs(s)*r*.052));
   for(let k=0;k<16;k++){
     let t=k/16,b=(k+1)/16;
     for(let sign of [-1,1]){
       let end=rand()<.42?b-.029:b;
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
 for(const [idx,center,t0,n] of [[0,2.36,4.46,3],[0,1.29,4.7,5],[1,1.32,6.64,4],[1,.63,6.7,5]]){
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
// Asymmetric, spreading crown. Smaller pendant leaf clusters at the tips
// leave gaps through to the wooden structure and throw a broken shadow.
function shadeTree(x,z,h,r,supported=false){
 const foot=base(x,z),fork=plus(foot,.49,h*.31,-.19),c=ink(supported?0x44672e:0x718539);
 timber.stem(foot,fork,h*.034,h*.022,bark,10);
 shade(x,z,r*.62,r*.68,.84);
 for(let j=0;j<10;j++){
   const a=j*2.4,t=rand(.41,1),f=fork.clone().add(rad(a,r*t*.53,h*rand(.12,.36)));
   const tip=f.clone().add(rad(a+.1,r*t*.38,h*(.42-.31*t)));
   timber.stem(fork,f,h*.016,h*.009,bark);timber.stem(f,tip,h*.009,.03,bark);
   for(let k=0;k<6;k++){
     const b=a+rand(-1.61,1.61),p=tip.clone().add(rad(b,r*rand(.14,.43),h*rand(-.068,.093)));
     const elbow=f.clone().lerp(p,.56);elbow.y-=.042*h;elbow.x+=.3*sin(k+j);
     timber.stem(f,elbow,.042,.026,bark,4);timber.stem(elbow,p,.026,.011,bark,4);
     spray(p,r*rand(.24,.38),tint(c,rand(.7,1.23)),4);
     for(let l=-1;l<2;l++){
       const u=p.clone().add(rad(b+l,r*.22,h*rand(-.093,.025)));
       timber.stem(p,u,.016,.005,bark,3);
       spray(u,r*rand(.113,.22),tint(c,rand(.68,1.31)),3)
     }
   }
 }
 for(let j=0;j<16;j++){
   const a=j*2.4,v=foot.clone().add(rad(a,rand(.3,1),-.15)),u=plus(v,.12,.4,-.06);
   const knee=u.clone().lerp(fork,.49).add(rad(a+1.9,rand(.05,.42)));
   timber.stem(v,u,.135,.087,bark);timber.stem(u,knee,.086,.069,bark);timber.stem(knee,fork,.07,.073,bark);
   if(supported&&j%4===0)timber.stem(foot.clone().add(rad(a,1.88,-.21)),fork,.065,.049,ink(0xb8a076))
 }
}
function margin(s,z0,z1,start,end,n){
 for(let i=0;i<n;i++){
   const z=rand(z0,z1),d=rand(start,end),x=road(z)+s*d;
   const p=base(x,z),h=rand(.052,.35)*(.54+(d-start)*.41)*(.92+.46*sin(z*1.4+x));
   const color=ink(pick([0xb4a260,0xb1a34c,0x7a832a,0x94843a,0x67742b]));
   tuft(p,h,7,color);
   if(i%5===0){
     const q=plus(p,.13*h,h*1.43,rand(-.1,.1));
     herbs.stem(p,q,.005,.002,ink(0x978136),3);
     herbs.quad(q,plus(q,.012,0,0),plus(q,.046,.11,0),plus(q,.034,.11,0),ink(0xdfc388),.04)
   }
   if(i%6===0)shade(x,z,.42,.47,.32)
 }
}
function grow(){
 during(1970,2027,()=>{
   // Low, broken tree line beyond roofs, with gaps to the ridge.
   for(let i=0;i<138;i++){
     const z=rand(-91,106),x=pick([-1,1])*rand(26,68);
     tree(x,z,rand(4,14)*(.79+.31*cos(z*.09)),true)
   }
   for(let i=0;i<62;i++){
     const z=rand(-94,-73),x=rand(-34,33);
     if(abs(x-road(z))>7)tree(x,z,rand(4,13),true)
   }
   for(const t of [[-19.8,18.7,8],[-19,33,7],[-24,44,11],[-12,3,9],[-19,-13,10],[22,25,8],[20,53,10],[26,-13,13],[31,18,11],[12,-17,7],[-18,60,9]])tree(...t);
   for(const t of [[-20.8,23.1,12.4,2.9],[-21.9,20,9,-1],[19,17,11,2.2],[22,46,9,-1.2],[-10,-19,10,-2.6],[18,-28,9,2]])palm(...t);
   for(let j=0;j<112;j++){
     const z=rand(-74,124),s=pick([-1,1]),x=road(z)+s*rand(16,28);
     spray(plus(base(x,z),0,.97,0),rand(1.24,3.14),ink(pick(leafTones)),4)
   }
   for(let i=0;i<32;i++){
     const z=rand(69,141),s=pick([-1,1]);tree(road(z)+s*rand(9,22),z,rand(5,16),true)
   }
   vines();
   for(let i=0;i<110;i++){
     const z=rand(-117,-76),x=road(z)+pick([-1,1])*rand(6.1,22.7);
     spray(plus(base(x,z),0,.93,0),rand(2,4.3),ink(pick(leafTones)),3);
     if(i%3===0)tree(x,z,rand(6,12),true)
   }
   for(let i=0;i<20;i++){
     const z=rand(-97,-80),x=road(z)+pick([-1,1])*rand(8,16);
     tree(x,z,rand(7,14),true)
   }
   margin(-1,2,17,5.3,8,270);margin(1,-11,12,4.4,8,290);
   for(let i=0;i<23;i++){
     const z=rand(-8,14),x=rand(25,33);
     spray(plus(base(x,z),0,.58,0),rand(.79,2.1),ink(pick(leafTones)),4)
   }
 });
 during(1970,1997,()=>{
   shadeTree(-7.65,50.1,12.2,4.58);
   for(const p of [[-6.4,34,3.5],[-7.9,35.4,4.1],[-6,19,3.1],[10,21,4.3],[12,19,3.6],[10.6,42,3.41],[11.2,44,3.1]])banana(...p);
   for(let s of [-1,1]){
     margin(s,-28,19,3.61,5.85,390);margin(s,44,72,3.52,6.91,460);
     margin(s,32,38,3.88,6.4,226);margin(s,15,46,3.9,8.1,340)
   }
 });
 during(1970,2003,()=>{
   palm(14.6,38.95,10.7,-.47);palm(15.7,40,8,.7);
   margin(1,12,23,4.11,9,360);margin(1,37,46,5.5,8,260);
   for(let j=0;j<29;j++){
     const x=rand(10,16),z=rand(35,42);
     spray(plus(base(x,z),0,.52,0),rand(.6,1.44),ink(pick(leafTones)),3)
   }
 });
 during(1976,1999,()=>palm(-7.4,19.1,10.5,1.9));
 during(1982,2006,()=>shadeTree(12.2,21,8.8,3.7));
 during(1985,2014,()=>shadeTree(-6.4,-14.3,8.4,3.9));
 during(1997,2020,()=>{
   margin(1,15,47,4.35,8.2,1140);margin(-1,-12,16,4.1,6,410)
 });
 during(2004,2017,()=>shadeTree(7.8,18.5,6.6,3.18,true));
 during(2006,2019,()=>shadeTree(8.4,24.5,6.1,2.9,true));
 during(2009,2027,()=>shadeTree(16.9,32,8.4,3.36));
 during(2013,2027,()=>shadeTree(-11.93,54,10.2,3.1));
 during(2020,2027,()=>{margin(1,45,69,5,9,580);margin(1,14,41,13.8,17.2,290)})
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
