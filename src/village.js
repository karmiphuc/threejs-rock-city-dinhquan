const red=ink(0xb13a1d),white=ink(0xe8debe),iron=ink(0x36302a),wood=ink(0x69432d);
function letter(x,y,z,w,h,title,small,paper,foreground,angle){
 const label=surface(768,360),g=label.canvas;
 label.fillStyle=paper;label.fillRect(0,0,g.width,g.height);label.strokeStyle=foreground;label.lineWidth=7;label.strokeRect(13,13,742,334);
 label.fillStyle=foreground;label.textAlign='center';label.font='bold 113px Arial,sans-serif';label.fillText(title,384,172,694);
 label.font='bold 83px Arial,sans-serif';label.fillText(small,384,291,676);
 for(let i=0;i<6800;i++){label.fillStyle='rgba(53,33,19,.13)';label.fillRect(rand(0,768),rand(0,360),rand(.7,5),rand(1,5))}
 let plate=new Batch(),a=rad(angle,w*.5),p=V(x,y,z),left=p.clone().sub(a),right=p.clone().add(a);
 plate.quad(left,right,plus(right,0,h,0),plus(left,0,h,0),ink(0xffffff));plate.finish(material('SIGN',paint(label)))
}
function hut(x,z,w,d,h,shop){
 const g=ground(x,z)-.26,top=g+h,wall=shop?0xa27344:0x91693f;
 shade(x,z,w*.98,d*.91,.97);
 timber.box(x,g+h/2,z,w,h,d,ink(0x493428));
 for(let j=-w/2;j<w/2;j+=.21){
   if(abs(j)<.96||shop&&j<.9)continue;
   timber.box(x+j,g+h/2,z+d/2+.02,.201,h,.094,ink(wall,rand(.68,1.14)))
 }
 for(let j=-d/2;j<d/2;j+=.19){
   if(shop&&j>.1)continue;
   timber.box(x-w/2-.05,g+h/2,z+j,.11,h,.18,ink(wall,rand(.64,1.1)))
 }
 for(let s of [-1,1]){
  const l=d/2+.74,a=s*.43,roof=shop?0xa5522e:0x857468;
  timber.box(x,top+.31,z+s*l/2,w+1.53,.14,l/cos(a),ink(roof),a);
  for(let j=-w/2-.75;j<w/2+.75;j+=.143){
    timber.box(x+j,top+.397,z+s*l/2,.041,.043,l/cos(a),ink(roof,rand(.71,1.27)),a)
  }
  timber.box(x,top+.31-l*.228,z+s*l,w+1.53,.16,.12,wood);
  for(let q of [-1,1])timber.stem(V(x+q*w/2,g-.52,z+s*d/2),V(x+q*w/2,top,z+s*d/2),.085,.083,wood)
 }
 timber.box(x,g-.36,z,w+.06,.75,d+.06,ink(0x4b392b));
 for(let i=0;i<4;i++)timber.box(x,top-.42-i*.25,z+d/2+.11,1.53,.058,.06,ink(0x785639));
 for(let s of [-1,1])timber.box(x+s*.86,top-1.3,z+d/2+.094,.14,2.45,.11,wood);
 if(!shop)return;
 for(let k=-9;k<=-4;k++){
    timber.box(x+k*.218,g+h/2,z+d/2+.055,.203,h,.08,ink(0x886041,1+.19*cos(k*2.3)))
 }
 const shutter=ink(0x466557);
 for(let j=0;j<7;j++)timber.box(x-.63+j*.21,top-1.28,z+d/2+.17,.2,1.13,.054,shutter);
 for(let s of [-1,1])timber.box(x,top-1.28+s*.54,z+d/2+.219,1.67,.082,.12,wood);
 timber.box(x-2.68,g+h/2,z+d/2+.06,.52,h,.09,ink(0x765235));
 const stall=x-w/2;
 timber.box(stall-1.4,top-.34,z,3,.12,d+.92,ink(0x927967));
 for(let k of [-1,1])timber.stem(base(stall-2.78,z+k*2.7),V(stall-2.78,top-.36,z+k*2.7),.067,.056,wood);
 timber.box(stall-.87,1.01,z+.5,1.61,1.2,3.87,ink(0x64442c));
 for(let j=0;j<7;j++){
   let x=stall-rand(.66,1.5);
   timber.stem(V(x,1.61,z+j*.27),V(x,1.82,z+j*.27),.072,.058,ink(pick([0x596132,0xb77828,0x485342])),7)
 }
 letter(stall-2.93,top-1.19,z+1.28,2.09,.75,'NƯỚC MÍA','CÀ PHÊ','#f6cd76','#9e2712',1.13);
 for(let j=0;j<14;j++){
   const a=V(stall-2.23,.25,z-1.35+rand(-.26,.26));
   timber.stem(a,plus(a,rand(.21,.56),rand(1.28,2.12),rand(-.27,.27)),.034,.026,ink(0xadaa5a),5)
 }
}
function bicycle(x,z,dress,hat=true){
 // Upright step-through bicycle heading down the road, with a rear pannier rack.
 const p=(u,h,t)=>V(x+u+.16*t,h,z+t);
 const bar=(a,b,r=.017,c=iron,s=r)=>timber.stem(p(...a),p(...b),r,s,c,7);
 for(const v of [-.53,.53]){
   for(let j=0;j<30;j++){
    const a=j*TAU/30,next=a+TAU/30,rim=t=>[0,.34+.323*sin(t),v+.323*cos(t)];
    bar(rim(a),rim(next),.022,ink(0x211f1a));
    bar(rim(a),[0,.34,v],.0041,ink(0xa19d8d))
   }
 }
 for(const e of [[[0,.34,.53],[0,.81,.14]],[[0,.34,.53],[0,.27,0]],[[0,.27,0],[0,.84,.14]],[[0,.27,0],[0,.72,-.39]],[[0,.34,-.53],[0,1,-.33]],[[0,.84,.14],[0,.72,-.39]],[[-.29,1,-.33],[.29,1,-.33]],[[0,.68,.77],[0,.68,.25]]])bar(...e,.019,ink(0x312e23));
 const skin=ink(0xad6842),pants=ink(0x222332);
 for(const s of [-1,1]){
   const knee=[s*.12,.57-s*.11,-.17],foot=[s*.12,.26-s*.12,.01];
   bar([s*.062,.83,.11],knee,.096,pants,.072);bar(knee,foot,.077,pants,.047);bar(foot,[s*.12,foot[1],-.133],.044,iron);
   bar([s*.165,1.31,-.037],[s*.218,1.058,-.164],.064,dress,.049);bar([s*.218,1.058,-.164],[s*.25,1,-.33],.05,skin,.034);
   bar([s*.23,.38,.48],[s*.23,.72,.48],.114,ink(0xbb863f),.198);
   for(let k=0;k<5;k++)bar([s*.23,.42+k*.071,.48],[s*.23,.44+k*.071,.48],.134+k*.017,wood);
 }
 bar([0,.785,.11],[0,1.34,-.03],.168,dress,.183);
 bar([0,1.3,-.03],[0,1.59,-.1],.092,skin,.103);bar([0,1.43,-.034],[0,1.62,-.08],.126,iron,.082);
 if(hat)timber.stem(p(0,1.56,-.076),p(0,1.77,-.11),.313,.009,ink(0xfbd68c),21);
 shade(x,z,.56,1.08,.58)
}
function settlement(){
 hut(11.7,27.5,6,5.9,3.22,true);hut(16.1,20.5,6.3,4.8,3.61,false);hut(-11,-22,6.1,5.1,3.56,false);
 const poles=[];
 for(let z=68;z>=-70;z-=23){
   let v=base(road(z)-4.23,z),p=plus(v,-.09,7.45,0);
   timber.stem(v,p,.128,.079,bark,8);shade(v.x,v.z,.68,.6);
   timber.box(p.x,p.y-.25,p.z,1.49,.132,.11,wood);
   for(let t of [-.62,.62]){
     timber.stem(plus(p,t,-.27,0),plus(p,t,.01,0),.045,.046,iron);
     timber.stem(plus(p,t,-.145,0),plus(p,t,0,0),.092,.068,white)
   }
   poles.push(p)
 }
 for(let j=1;j<poles.length;j++)for(let s of [-.62,.62]){
   function wire(k){return poles[j-1].clone().lerp(poles[j],k).add(V(s,-k*(1-k)*2.5,0))}
   for(let t=0;t<18;t++)timber.stem(wire(t/18),wire((t+1)/18),.015,.015,iron,4)
 }
 for(let z=47;z>-39;z-=9)for(let s of [-1,1]){
   if(s>0&&z>20&&z<49)continue;
   const v=base(road(z)+3.46*s,z);
   shade(v.x,v.z,.48,.36,.7);
   timber.box(v.x,v.y+.34,v.z,.194,.74,.194,white);timber.box(v.x,v.y+.74,v.z,.196,.207,.196,red)
 }
 // Painted route marker. Its distance-free lettering avoids inventing a chainage.
 const m=base(road(44)+3.86,44);
 timber.box(m.x,.575,m.z,.736,1.17,.384,white);timber.box(m.x,1.24,m.z,.74,.27,.386,red);
 letter(m.x,.56,m.z+.202,.737,.478,'ĐỊNH QUÁN','QL 20','#ebdfbe','#362d1c',0);shade(m.x,m.z,.9,.62,.92);
 bicycle(road(39)+1.92,39,ink(0xc04920));bicycle(road(10)+1.63,10,ink(0xe7d594));
 for(let j=0;j<1500;j++){
   const z=rand(2,60),x=road(z)+pick([-1,1])*rand(2.74,4.57),v=base(x,z),r=rand(.009,.06);
   timber.stem(v,plus(v,r*.21,r*.44,0),r,.44*r,ink(pick([0xae774e,0x6e5237,0xd7ac71,0x68472c])),4)
 }
}
