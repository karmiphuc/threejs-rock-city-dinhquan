const red=ink(0xb13a1d),white=ink(0xe8debe),iron=ink(0x36302a),wood=ink(0x69432d);
function letter(x,y,z,w,h,title,small,paper,foreground,angle){
 const label=surface(768,360),g=label.canvas;
 label.fillStyle=paper;label.fillRect(0,0,g.width,g.height);label.strokeStyle=foreground;label.lineWidth=7;label.strokeRect(13,13,742,334);
 label.fillStyle=foreground;label.textAlign='center';label.font='bold 128px Georgia,serif';label.fillText(title,384,172,694);
 label.font='bold 80px Arial,sans-serif';label.fillText(small,384,291,676);
 for(let i=0;i<1800;i++){label.fillStyle='rgba(53,33,19,.25)';label.fillRect(rand(0,768),rand(0,360),rand(.7,5),rand(1,5))}
 let plate=new Batch(),a=rad(angle,w*.5),p=V(x,y,z),left=p.clone().sub(a),right=p.clone().add(a);
 plate.quad(left,right,plus(right,0,h,0),plus(left,0,h,0),ink(0xffffff));plate.finish(material('SIGN',paint(label)))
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

// Roof ridge runs back into the lot. Make the fascia, purlins, shutter
// leaves, shaded recess and porch independently visible from the walk.
const coal=ink(0x241e1b), metal=ink(0x98958a), lime=ink(0xddd1ad), teal=ink(0x37665d);
function house(x,z,w,d,eave,wall,roof,shop=false){
 const s=Math.sign(x),end=x+s*d,X=(x+end)*.5,plinth=.39;
 const pitch=roof===0x994f33?.44:.33,peak=eave+Math.tan(pitch)*w/2;
 const c=ink(wall),tile=ink(roof),shutter=wall===0xcaa667?teal:ink(0x765641);
 const bar=(p,q,r,col)=>timber.stem(p,q,r,r,col,5);
 const box=(...args)=>timber.box(...args);
 shade(X,z,d*.9,w*.82,.95);shade(x,z,2.2,w*.63,.85);
 box(X,plinth-.49,z,d+.16,.98,w+.14,ink(0x877466));
 box(x-.59*s,plinth-.47,z,1.2,.94,w+.04,ink(0xa49379));
 box(x-1.38*s,plinth-.31,z,.5,.28,w*.66,ink(0xb0a48a));
 box(X+.35*s,(plinth+eave)/2,z,d-.7,eave-plinth,w,coal);
 for(const sign of [-1,1]){
   const l=w/2+.52,a=sign*pitch,mid=z+sign*l/2;
   box(X,peak-l*.5*Math.tan(pitch),mid,d+1.36,.102,l/cos(a),tile,a);
   const count=Math.ceil((d+1.36)/.172);
   for(let i=0;i<count;i++){
     const u=x+s*(-.68+(d+1.36)*(i+.5)/count);
     box(u,peak+.058-l*.5*Math.tan(pitch),mid,.073,.057,l/cos(a),tint(tile,rand(.61,1.29)),a)
   }
   for(let j=.32;j<l;j+=.32)box(X,peak+.087-j*Math.tan(pitch),z+sign*j,d+1.37,.018,.026,tint(tile,.78),a);
   box(X,eave-.22,z+sign*l,d+1.41,.19,.094,wood);
   box(x-s*.68,peak-.04-l*.5*Math.tan(pitch),mid,.13,.19,l/cos(a),shutter,a);
   box(X,eave-.15,z+sign*w/2,d+.3,.19,.21,wood);
   for(let j=.11;j<d;j+=.222){
     box(x+j*s,(plinth+eave)/2,z+sign*w*.5,.213,eave-plinth,.08,tint(c,rand(.75,1.07)))
   }
   const corner=z+sign*(w*.5-.07);
   box(x,(plinth+eave)*.5,corner,.19,eave-plinth,.18,wood);
   // Recessed, louvred window in the party wall.
   const u=x+2.26*s,v=z+sign*(w*.5+.07);
   box(u,1.94,v,1.48,1.49,.084,coal);
   for(let k=-1;k<=1;k++)box(u+k*.78,1.94,v+sign*.055,.09,1.68,.14,shutter);
   for(let k=-1;k<2;k+=2)box(u,1.94+k*.77,v+sign*.04,1.81,.12,.19,shutter);
   for(let k=0;k<12;k++)box(u,1.29+k*.115,v+sign*.059,1.42,.064,.103,shutter,.26);
   for(let dz=.126;dz<w/2;dz+=.242){
     const h=(w/2-dz)*Math.tan(pitch)+.15;
     box(x,eave+h/2-.14,z+sign*dz,.13,h,.234,tint(c,rand(.72,1.08)));
     if(dz>(shop?w*.34:.94))box(x,(eave+plinth)/2,z+sign*dz,.14,eave-plinth,.237,tint(c,rand(.76,1.07)))
   }
   for(const u of [x-.58*s,end])box(u,eave-.18,corner,.19,.21,.21,shutter);
   const post=x-s*1.89;
   bar(V(post,.04,corner),V(post,2.65,corner),.061,wood);
   bar(V(post,1.88,corner),V(x-.89*s,2.73,corner),.046,wood);
   box(post,.34,corner,.19,.63,.19,metal);
   if(shop)continue;
   for(let k=0;k<5;k++)box(x-.12*s,1.57,z+sign*(.97+k*.172),.14,2.31,.166,tint(shutter,rand(.87,1.18)));
   for(const h of [.62,1.65,2.55])box(x-.205*s,h,z+sign*1.33,.063,.103,.91,shutter)
 }
 box(X,peak+.073,z,d+1.62,.17,.22,tint(tile,1.21));
 box(x-s*.096,eave-.16,z,.19,.24,w+.33,shutter);
 for(let i=0;i<6;i++)box(x-s*.106,eave+.015+i*.101,z,.07,.061,1.12,wood);
 // Slanted lean-to roof with a ragged lower edge and exposed rafters.
 awning(x,z,w+.52,eave-.27,2.13,s,shop?ink(0x78775e):tint(tile,.81));
 box(x-1.9*s,2.45,z,.134,.126,w+.27,wood)
}
function awning(x,z,w,h,len,s,c,striped=false){
 const dz=w/Math.ceil(w/.151);
 for(let i=0;i<w/dz-.01;i++){
   const v=z-w/2+i*dz,L=len+rand(-.036,.046),end=x-s*L;
   const cloth=striped&&i%4<2?lime:c,y=h-L*.194;
   timber.quad(V(x,h,v),V(x,h,v+dz),V(end,y,v+dz),V(end,y,v),tint(cloth,rand(.84,1.08)));
   timber.stem(V(x,h,v),V(end,y,v),.014,.015,tint(cloth,1.11),4);
   timber.box(end,y-.082,v+dz*.5,.042,.174,dz,tint(cloth,.87))
 }
}
function bench(x,z,l,h,c){
 timber.box(x,h,z,.56,.088,l,c);
 for(const s of [-1,1])for(const j of [-1,1])timber.box(x+j*.21,h/2,z+s*(l*.5-.086),.065,h,.071,wood)
}
function pottery(x,y,z,r,c){
 const ring=(h,k,t,l,col)=>timber.stem(V(x,y+h*r,z),V(x,y+t*r,z),r*k,r*l,col,12);
 ring(0,.57,1.17,.94,c);ring(1.17,.94,1.44,.79,c);ring(1.44,.84,1.6,.88,tint(c,1.17));ring(1.6,.74,1.61,.73,coal)
}
function gardenPot(x,z,r){
 const y=ground(x,z);
 pottery(x,y,z,r,ink(0xb5603e));shade(x,z,r*1.4,r*1.5);
 for(let i=0;i<7;i++){
   const v=V(x,y+r*1.47,z),p=v.clone().add(rad(i*2.4,r*rand(.4,1.3),r*rand(.9,3.1)));
   timber.stem(v,p,.019,.009,bark,4);spray(p,r*rand(.71,1.35),ink(pick(leafTones)),3)
 }
}
function provisions(x,z){
 const s=Math.sign(x);
 // Baskets, low benches and a counter in the open bay.
 bench(x-s*.27,z,3.4,.96,wood);
 for(let i=0;i<15;i++){
   const u=x-s*.27,v=z-1.36+i*.186,r=rand(.049,.092),h=rand(1.2,1.46);
   const c=ink(pick([0x4f6532,0x734f28,0x977741,0xb85e32,0x97a284]));
   timber.stem(V(u,1,v),V(u,h,v),r,r*.93,c);
   timber.stem(V(u,h,v),V(u,h+.094,v),r*.49,r*.47,c)
 }
 const front=x-s*2.4;
 bench(front,z+.46,2.31,.55,ink(0x95613b));bench(front-s*.76,z-.56,1.2,.34,teal);
 for(let j=0;j<3;j++){
   const v=z-.27+.69*j;
   pottery(front,.58,v,.22,ink(0xad7b3f));
   for(let k=0;k<15;k++){
     const p=V(front+rand(-.16,.16),rand(.95,1.02),v+rand(-.14,.14));
     timber.stem(p,plus(p,0,.104,0),.071,.045,ink([0xecad38,0x829328,0xd67025][j],rand(.74,1.25)),6)
   }
 }
 pottery(front,.06,z+2.07,.42,ink(0x72452d));
 shade(front,z,1.4,2.6,.73);gardenPot(front,z-1.95,.32)
}

function shophouse(x,z,w,h,plaster,trim,loft,striped=false){
 const d=8,c=ink(plaster),frame=ink(trim),front=x+2.06;
 const box=(...a)=>timber.box(...a);
 shade(x-2,z,6,w,.98);shade(front,z,2.16,w*.61,.78);
 box(x-d/2,.04,z,d+.2,.71,w,metal);
 box(x-d/2-.78,h/2,z,d-1.56,h,w,tint(c,.65));
 box(x-1.34,1.83,z,.08,3.32,w-.3,coal);
 for(const sign of [-1,1]){
   const v=z+sign*(w/2-.155);
   box(x-d/2,h*.5,v,d,h,.29,c);
   box(x,.5*h,v,.41,h,.31,c);
   box(x,.39,v,.51,.78,.41,tint(frame,.68));
   box(x-.1,3.34,v,.5,.23,.42,frame);
   box(front-.18,1.45,v,.06,2.91,.065,metal);
   for(let j=0;j<4;j++)box(x-.05,1.67,v-sign*(.22+j*.09),.125,2.87,.071,frame)
 }
 for(let j=0;j<9;j++)box(x-.42,3.49-.09*j,z,.055,.073,w-.55,tint(metal,rand(.54,.86)));
 box(x-d/2,h,z,d+.64,.19,w+.12,c);box(x+.19,h+.13,z,.17,.26,w+.09,frame);
 if(loft){
   // Projecting balcony, casements, recessed glazing, sun screen.
   box(x-.55,5.16,z,1.21,3.42,w-.54,c);
   box(x+.51,3.71,z,1.44,.19,w,frame);
   for(let j=-1;j<=1;j++){
     const v=z+j*w*.258;
     box(x+.09,5.1,v,.08,2.15,w*.207,ink(0x263633));
     for(const side of [-1,1]){
       box(x+.18,5.1,v+side*w*.106,.16,2.31,.093,lime);
       box(x+.18,5.1+side*1.086,v,.17,.085,w*.225,lime)
     }
     box(x+.19,5.1,v,.09,2.1,.047,lime);
     box(x+.22,5.72,v,.08,.046,w*.212,lime)
   }
   for(let j=0;j<w;j+=.157)box(x+1.15,4.22,z-w/2+j,.039,.89,.026,iron);
   for(const y of [3.91,4.48,4.66])box(x+1.15,y,z,.069,.052,w,iron);
   for(const sign of [-1,1])box(x+1.09,5.3,z+sign*(w/2-.17),.27,3.51,.28,c);
   box(x+.55,h,z,1.94,.24,w+.11,c);box(x+1.51,h-.14,z,.112,.19,w+.13,frame);
   for(let i=0;i<7;i++)box(x+.14,h-.56,z+(i-3)*w*.106,.06,.22,w*.071,tint(frame,.49))
 }
 awning(x,z,w-.08,3.36,2.35,-1,frame,striped);
 box(front,2.73,z,.092,.096,w,metal);
 for(const s of [-1,1])gardenPot(front+.34,z+s*(w*.5-.35),rand(.19,.35))
}

function lines(modern){
 const poles=[],n=modern?7:2;
 for(let z=modern?74.9:71;z>=-74;z-=25){
   const v=base(road(z)-(modern?5.54:4.07),z),p=plus(v,-.095,modern?10.47:7.69,0);
   timber.stem(v,p,.15,.088,modern?metal:bark,9);shade(v.x,v.z,.68,.6);
   timber.box(p.x,p.y-.25,p.z,1.79,.132,.11,modern?iron:wood);
   if(modern){
     timber.box(p.x,p.y-2.92,z,1.63,.097,.092,iron);
     timber.box(p.x+.13,3.35,z,.26,.53,.39,metal);
     for(let k=0;k<7;k++)timber.stem(plus(p,0,-6.1+k*.57,0),plus(p,.04,-6.1+k*.57,.21),.022,.025,iron)
   }
   for(const t of [-.78,.78]){
     timber.stem(plus(p,t,-.27,0),plus(p,t,.01,0),.045,.046,iron);
     timber.stem(plus(p,t,-.145,0),plus(p,t,0,0),.092,.068,white)
   }
   poles.push(p)
 }
 const offsets=[[-.78,0],[.78,0],[0,.17],[.68,-2.89],[-.68,-2.89],[.13,-4],[.12,-4.14]];
 for(let j=1;j<poles.length;j++)for(let i=0;i<n;i++){
   const [x,h]=offsets[i];
   const wire=k=>poles[j-1].clone().lerp(poles[j],k).add(V(x,h-k*(1-k)*(2.04+.29*i),0));
   const r=i===5?.042:.0125;
   for(let t=0;t<18;t++)timber.stem(wire(t/18),wire((t+1)/18),r,r,iron,4)
 }
}
function lamp(x,z){
 const s=Math.sign(x),c=ink(0xb3b6af),v=base(x,z),p=V(x,8.44,z);
 timber.stem(v,p,.116,.056,c,10);timber.stem(v,plus(v,0,1,0),.163,.132,c);
 const arc=a=>plus(p,s*1.16*(cos(a)-1),1.16*sin(a),0);
 for(let k=0;k<9;k++)timber.stem(arc(.144*k),arc(.144*(k+1)),.059,.058,c);
 const q=plus(arc(1.296),-2.34*s,.54,0);
 timber.stem(arc(1.296),q,.056,.046,c);timber.box(q.x,q.y,z,.97,.126,.33,metal);
 timber.box(q.x,q.y-.066,z,.84,.047,.254,white);shade(x,z,.48,.52)
}
function fence(x,z0,z1){
 const n=Math.ceil((z1-z0)/3.06),dz=(z1-z0)/n;
 for(let j=0;j<=n;j++){
   const z=z0+dz*j,h=1.37;
   if(j%3===0||j===n){
     timber.box(x,h-.14,z,.31,2.69,.338,lime);
     timber.box(x,h+1.21,z,.42,.132,.44,white)
   }else timber.box(x,h+.19,z,.083,1.93,.087,metal);
   if(j===n)break;

   timber.box(x,h-.94,z+dz/2,.24,1.85,dz+.04,ink(0x807562));
   for(let k=0;k<19;k++){
     const v=z+k*dz/19,y=h;
     timber.box(x,y+.48,v,.034,1.22,.038,metal);
     timber.stem(V(x,y+1.07,v),V(x,y+1.18,v),.044,.002,metal,4)
   }
   for(const dy of [.044,.88,1])timber.stem(V(x,h+dy,z),V(x,h+dy,z+dz),.033,.033,metal)
 }
}
function forecourt(){
 for(let i=0;i<22;i++){
   const z=22.22+i*1.02,v=base(road(z)+4.61,z);
   timber.box(v.x,v.y+.054,z,.23,.167,1.023,i%2?red:white);
   if(i%3===1){
     const p=base(v.x+.57,z);
     timber.stem(p,plus(p,0,.64,0),.044,.044,red);
     for(const h of [.23,.54])timber.stem(plus(p,0,h,0),plus(p,0,h+.081,0),.046,.046,white)
   }
 }
}
function mast(){
 const v=base(11.37,33.2),p=plus(v,0,15.66,0);
 timber.stem(v,p,.221,.109,metal,12);timber.stem(v,plus(v,0,1.13,0),.39,.28,metal,12);
 for(let j=0;j<14;j++){
   const a=j*TAU/14,u=p.clone().add(rad(a,.93)),q=p.clone().add(rad(a+TAU/14,.93));
   timber.stem(u,q,.039,.039,iron,5);timber.stem(p,u,.024,.024,metal);
   timber.stem(u,plus(u,0,.28,0),.077,.137,metal,6)
 }
}
function scooter(x,z,c,rider=true){
 const p=(u,y,t)=>V(x+u-.124*t,y,z+t);
 const tube=(a,b,r,col,end=r)=>timber.stem(p(...a),p(...b),r,end,col,9);
 for(const t of [-.58,.58]){
   const rim=a=>[0,.271+.219*sin(a),t+.219*cos(a)];
   for(let j=0;j<20;j++){
     tube(rim(j*PI/10),rim((j+1)*PI/10),.057,coal);
     if(j%4===0)tube([0,.271,t],rim(j*PI/10),.024,metal)
   }
   tube([-.071,.271,t],[.071,.271,t],.095,iron)
 }
 tube([0,.39,-.41],[0,.39,.57],.13,coal);
 tube([0,.33,-.55],[0,.94,-.45],.089,c,.191);
 tube([0,.54,.17],[0,.65,.74],.234,c,.15);
 tube([0,.72,.06],[0,.799,.71],.15,coal,.135);
 tube([0,.47,.65],[0,.47,.83],.134,iron,.092);
 tube([0,.66,.73],[0,.67,.93],.109,red,.063);
 timber.box(x-.112,.5,z+.85,.224,.128,.032,white);
 for(const side of [-1,1]){
   tube([.139*side,.59,.36],[.14*side,.67,.77],.094,c,.053);
   tube([.131*side,.658,.73],[.127*side,.679,.827],.047,ink(0xe3a144));
   tube([.139*side,.233,.255],[.15*side,.313,.78],.057,metal,.049)
 }
 tube([-.31,.96,-.46],[.31,.96,-.46],.048,iron);
 for(const s of [-1,1]){
   tube([.24*s,.95,-.46],[.34*s,1.18,-.46],.009,iron);
   tube([.34*s,1.17,-.46],[.34*s,1.23,-.46],.052,coal)
 }
 if(rider){
   const shirt=ink(z>40?0x92392a:0x456b84),helmet=z>40?ink(0x273543):white;
   for(const s of [-1,1]){
     tube([s*.13,.8,.18],[s*.18,.712,-.22],.103,iron,.083);
     tube([s*.18,.712,-.22],[s*.142,.37,-.16],.084,iron,.059);
     tube([s*.153,1.29,-.042],[s*.277,.97,-.446],.071,shirt,.043)
   }
   tube([0,.786,.19],[0,1.34,-.053],.198,shirt,.209);
   tube([0,1.32,-.063],[0,1.573,-.098],.096,wood,.146);
   tube([0,1.46,-.098],[0,1.639,-.098],.161,helmet,.124);
   tube([0,1.639,-.098],[0,1.684,-.098],.124,helmet,.045)
 }
 shade(x,z,.68,1.27,.87)
}
// A cane cart left beside the open drinks counter. Two splayed handles,
// a pair of spoked wheels and a light rack carry the cut stalks.
function cart(x,z){
 for(let side of [-1,1]){
   const rim=a=>V(x+side*.46,.425+.381*sin(a),z+.381*cos(a));
   const hub=V(x+side*.46,.425,z);
   for(let i=0;i<24;i++){
     const a=i*PI/12;
     timber.stem(rim(a),rim(a+PI/12),.032,.032,coal,6);
     if(i%2===0)timber.stem(hub,rim(a),.012,.009,metal,4)
   }
   timber.stem(V(x+side*.29,.58,z-.63),V(x+side*.35,1.02,z+1.56),.042,.037,wood,6);
   for(let t of [-1,1])timber.box(x+side*.346,.78,z+t*.53,.059,.76,.053,wood);
   for(let h of [.67,.85,1.04])timber.box(x+side*.34,h,z,.043,.107,1.29,teal)
 }
 timber.stem(V(x-.55,.425,z),V(x+.55,.425,z),.049,.049,metal);
 timber.box(x,.56,z,.73,.088,1.33,wood);
 timber.box(x,.32,z+.48,.08,.46,.08,wood);
 for(let i=0;i<33;i++){
   const p=V(x+rand(-.28,.28),rand(.61,.96),z-rand(.69,1.19));
   timber.stem(p,plus(p,rand(-.09,.06),rand(.24,.53),rand(1.66,2.13)),.033,.026,ink(pick([0xafa14d,0xc6ac63,0x948f39])),6)
 }
 shade(x,z,.87,1.59,.81)
}
function flowering(x,z,h){
 const root=base(x,z);
 for(let i=0;i<18;i++){
   const a=i*2.4,b=root.clone().add(rad(a,h*rand(.18,.59),h*rand(.41,.9)));
   timber.stem(root,b,.024,.009,bark,4);
   spray(b,h*rand(.22,.39),ink(pick([0x527137,0x79903b,0x406536])),3);
   for(let j=0;j<17;j++){
     const p=b.clone().add(rad(a+rand(-1,1),rand(.12,.32)*h,rand(.05,.32)*h));
     const c=ink(pick([0xce3219,0xff7623,0xd9391c,0xf68e2a]));
     herbs.quad(p,plus(p,.034,.01,0),plus(p,.062,.056,.014),plus(p,0,.047,.018),c,.014)
   }
 }
 shade(x,z,h,h*.78)
}
function laundry(x,z){
 const p=V(x,2.38,z),q=V(x+.66,2.16,z+4.3);
 timber.stem(base(x,z),p,.041,.037,wood);
 timber.stem(base(q.x,q.z),q,.047,.037,wood);
 const line=t=>p.clone().lerp(q,t).add(V(0,-t*(1-t)*.49,0));
 for(let i=0;i<17;i++)timber.stem(line(i/17),line((i+1)/17),.009,.009,iron,4);
 for(let i=0;i<4;i++){
   const c=ink([0xc9be9e,0x3b6174,0x905044,0xabb29e][i]),h=[1,.81,1.16,.67][i];
   for(let j=0;j<9;j++){
     const end=k=>plus(line(.051+i*.24+.019*k),.096+.085*cos(k*1.7),-h+.041*sin(k),0);
     const t=.051+i*.24+.019*j;
     fronds.quad(line(t),line(t+.019),end(j+1),end(j),tint(c,.91+.09*sin(j*1.7)),.076)
   }
 }
}

function settlement(){
 // Keep both sides settled even in the first reconstruction. Break the row
 // at the low outcrops and leave the main stack clear on the right.
 during(1970,2027,()=>{
   for(const [x,z,w,d,h,c,r] of [
     [-9,-21,5.1,7,3.31,0xba9a72,0x725846],[8.7,-25,6.3,6,3.2,0xcaa667,0x916343],
     [10,-36,7.1,7,3.19,0xccac7c,0x994f33],[-8.6,-42.5,6,5,3.26,0x956446,0x7a7165],
     [14,-57,7.3,8,3.56,0x8e6649,0x746859],[-7.4,66,6.1,8,3.4,0x978661,0x994f33]
   ])house(x,z,w,d,h,c,r);
   pottery(-7.87,.05,26.6,.48,wood);gardenPot(-7.6,22.53,.34)
 });
 during(1970,2017,()=>house(-10.1,25.4,6.4,7,3.46,0xbb8a59,0x994f33));
 during(1970,2016,()=>house(12.5,26.4,6.1,7,3.37,0x937244,0x857b66));
 during(1970,2000,()=>lines(false));
 during(1970,1993,()=>{
   for(let j=0;j<14;j++){
     const z=30+j*.52;
     timber.box(8,.23,z,.22,.63,.521,ink(0x9a8062,rand(.94,1.04)));
     if(j%4===0)timber.box(8,.39,z,.34,.88,.27,lime)
   }
 });
 during(1970,2001,()=>bicycle(road(10)+1.63,10,ink(0xe7d594)));
 during(1971,1995,()=>{
   for(let z=47;z>-39;z-=9)for(let s of [-1,1]){
     if(s>0&&z>20&&z<49)continue;
     const v=base(road(z)+3.46*s,z);
     shade(v.x,v.z,.48,.36,.7);
     timber.box(v.x,v.y+.34,v.z,.194,.74,.194,white);timber.box(v.x,v.y+.74,v.z,.196,.207,.196,red)
   }
 });
 during(1973,1998,()=>house(-9.77,40.8,6.48,7.2,3.24,0xcaa667,0x994f33,true));
 during(1975,1996,()=>house(9.3,53,6.2,7,3.09,0x977348,0x7c7966));
 during(1977,2027,()=>house(-9.1,-33,6,6,3.51,0x9f7949,0x994f33));
 during(1979,1998,()=>{
   provisions(-9.77,40.8);
   letter(-7.77,2.78,42.89,2.35,.92,'CÀ PHÊ','NƯỚC MÍA','#f8d998','#9a2714',-.86)
 });
 during(1980,2004,()=>bicycle(road(39)+1.92,39,ink(0xc04920)));
 during(1981,2008,()=>house(10.1,33.6,6.22,7.2,3.17,0xad7242,0x994f33,true));
 during(1983,2008,()=>{
   provisions(10.1,33.6);
   awning(8.42,33.61,5.61,2.71,1.32,1,ink(0x815532),true);
   for(const v of [30.92,36.23])timber.stem(base(7.11,v),V(7.11,2.47,v),.043,.038,wood);
   letter(7.66,2.61,35.32,2.44,.923,'TRÁI CÂY','ĐỊNH QUÁN','#f6d78f','#963019',1.03)
 });
 during(1984,2005,()=>{
   const m=base(road(44)+3.86,44);
   timber.box(m.x,.575,m.z,.736,1.17,.384,white);timber.box(m.x,1.24,m.z,.74,.27,.386,red);
   letter(m.x,.56,m.z+.202,.737,.478,'ĐỊNH QUÁN','QL 20','#ebdfbe','#362d1c',0);shade(m.x,m.z,.9,.62,.92)
 });
 during(1987,2027,()=>house(16.1,59,5.12,6.2,3.18,0xb58b64,0x994f33));
 during(1989,2027,()=>house(11,-45.2,6,6,3.53,0x9d754b,0x807c6c));
 during(1991,2027,()=>house(-7.9,-51,6.24,6,3.3,0xc4a074,0x994f33));
 during(1992,2027,()=>shophouse(-9.12,31.84,5.75,4.37,0xd0ba82,0x486355,false));
 during(1994,2027,()=>house(-11.4,57.7,6.57,8,3.1,0xa78c6b,0x994f33));
 during(1996,2027,()=>scooter(-6.14,30.7,red,false));
 during(1998,2027,()=>{
   shophouse(-8.62,42.7,6.01,4.64,0xdcd1aa,0x436855,false);
   letter(-8.29,3.49,42.7,4.91,1.12,'CÀ PHÊ','GIẢI KHÁT','#ffd56b','#922112',-PI/2);
   provisions(-8.32,42.7)
 });
 during(1999,2027,()=>house(9.26,-16.4,6.5,7,3.23,0xc5a574,0x994f33));
 during(2000,2027,()=>lines(true));
 during(2002,2027,()=>shophouse(-10.34,-27.1,6.36,4.54,0xe5c589,0x41697b,false));
 during(2003,2027,()=>shophouse(-8.99,37.19,4.93,6.96,0xc4d8c4,0x387167,true));
 during(2005,2027,()=>{lamp(-5.47,34.9);lamp(5.9,17.6);lamp(-6.72,-28)});
 during(2008,2027,()=>gardenPot(-6.14,44.71,.38));
 during(2011,2027,()=>{scooter(road(35)+2.24,35,red);scooter(road(-5)+1.43,-5,teal)});
 during(2012,2027,()=>shophouse(-9.25,48.85,6.2,4.7,0xede1be,0x256382,false,true));
 during(2014,2027,()=>shophouse(-9.37,19.86,4.35,4.59,0xe5c991,0x934131,false));
 during(2022,2027,()=>{
   letter(-5.52,2.15,44.39,1.48,1.62,'BÁNH MÌ','NÓNG','#972b19','#ffefb7',-.66);
   timber.stem(V(-5.74,.08,44.02),V(-5.74,3.72,44.02),.055,.045,metal)
 });
 during(2018,2027,()=>{scooter(-5.45,40.9,teal,false);scooter(-5.27,43.95,white,false)});
 during(2019,2027,()=>lamp(5.44,55.86));
 during(2020,2027,()=>{fence(13.78,15.2,28.5);fence(14.3,35,50)});
 during(2021,2027,forecourt);
 during(2021,2027,()=>shophouse(-8.91,53.5,2.99,4.2,0xbeb896,0x9d3b25,false));
 during(2022,2027,()=>letter(-8.69,3.41,48.85,5.65,1.29,'TẠP HÓA','BÁNH • NƯỚC','#245988','#ffdf92',-PI/2));
 during(2023,2027,()=>mast());
 during(2025,2027,()=>scooter(road(43)+2.84,43,ink(0x414953)));
 during(2026,2027,()=>scooter(-5.41,37.6,red,false));
 during(1970,1981,()=>{
   house(12.36,35.4,4.81,6,2.91,0xa17f51,0x7e6a52);
 });
 during(1970,1975,()=>laundry(-7.16,23.54));
 during(1972,1990,()=>laundry(8.81,25.3));
 during(1974,1996,()=>flowering(-6.43,21.93,1.56));
 during(1988,2002,()=>cart(-5.12,41.16));
 during(1987,1994,()=>flowering(6.24,40.6,1.22));
 during(1990,2008,()=>flowering(6.19,35.85,1.38));
 during(2017,2027,()=>{
   shophouse(-8.93,25.47,6.93,7.11,0xe6c197,0x96472d,true,true);
   letter(-8.54,3.13,25.43,5.46,.79,'SỬA XE','PHỤ TÙNG','#244764','#fff1d6',-PI/2)
 })
}
