// Each control ring describes left and right extent, height at each end,
// centre along the road and front-to-back radius. Rounded triangular sections.
const profiles=[
 [[2.5,36,-2,-3,0,11],[2.9,36,1.7,1,0,11.7],[3.6,35,5,3.8,0,11.3],
  [4.9,33,8.7,6,-.3,10.8],[7.3,30,11.6,9,.1,9.1],[10.8,25,13.35,12.9,.45,7.5],
  [13,21,14,14.15,.7,4.6],[16,16.02,14.36,14.37,1,.01]],
 [[14.4,14.42,13.15,13.15,1,.01],[10.2,20.5,13.43,13.58,1,4.3],
  [8.3,22.2,13.97,14.1,.78,6.6],[6.85,23.8,15.44,16.7,.62,8.05],
  [6.07,23.88,18.31,18.9,.6,8.48],[6.98,23.7,21.9,22.7,.04,7.96],
  [9.4,22.91,24.35,24.24,0,6.85],[12.9,21.4,25.9,25.7,.26,5.68],
  [14.8,19.3,26.48,26.45,.5,3.33],[17,17.01,26.73,26.73,.45,.01]],
 [[15.9,15.92,25.66,25.66,.6,.005],[12.9,19.48,25.94,26.04,.3,3.08],
  [9.8,21.06,26.58,26.94,0,4.95],[4.7,21.75,25.22,28.02,-.3,6.77],
  [3.13,21.45,26.09,30.51,-.35,7.48],[3.1,20.32,28.46,32.25,.2,7.66],
  [5.14,18.8,31.8,34,.73,6.88],[7.6,17.6,35.32,36.21,1.1,5.23],
  [9.5,15.94,36.45,36.77,1.3,3.01],[12.7,12.71,36.79,36.79,1,.01]]
];
function ring(arr,t){
 const k=min(floor(t),arr.length-2),u=t-k;
 return arr[k].map((b,i)=>{
   let a=arr[max(0,k-1)][i],c=arr[k+1][i],d=arr[min(k+2,arr.length-1)][i];
   return b+.5*u*((c-a)+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
 })
}
const signed=(x,p)=>Math.sign(x)*pow(abs(x),p);
function sculpt(idx,a,t) {
 const profile=profiles[idx],last=profile.length-1;
 const [left,right,yl,yr,cz,r]=ring(profile,t),q=signed(cos(a),.81),w=signed(sin(a),.81);
 const u=(q+1)*.5;
 let x=mix(left,right,u),y=mix(yl,yr,u),z=cz+r*w;
 const k=clamp(t,0,1)*smooth(clamp((last-t)/1.8)),f=.57*x+.31*z;
 const ridge=.38*sin(f+y*.53)+.24*cos(1.35*z-.54*y+.2*x)+.15*sin(x*1.43+z*.42-y*.67);
 const cut=.41*pow(max(0,cos(f*2.5+.32*y)),12)+.1*pow(max(0,sin(z*3.+y*1.12)),8);
 const edge=sin(a*3+idx)*.57+sin(a*5+1.6)*.49+sin(a*9+t*.3)*.24;
 const ruff=(edge+.85*ridge-.73*cut+.062*sin(x*3-y*2+z*2))*k;
 x+=q*ruff+.38*w*k;z+=w*ruff+.77*q*k;
 y+=k*(.27*ridge+.35*edge+(.64*sin(a*2-.5)+.28*sin(a*5))*w);
 if(idx===2)y+=k*w*.8*sin(a+.77)*clamp((last-t)/3.);
 return V(x,y,z)
}
function makeCrag(idx){
 const rows=(profiles[idx].length-1)*12,N=164;
 for(let j=0;j<=rows;j++){
  for(let i=0;i<N;i++){
   const v=sculpt(idx,TAU*i/N,j/12);
   let contact=idx===1?.57+.43*clamp((v.y-13.35)*.68):1;
   if(idx!==0)contact*=1-.52*clamp((2.45-abs(v.y-26))*1.4)*clamp((v.x-8)/6);
   if(idx===0)contact*=1-.47*clamp((v.y-11.2)*.45);
   const a=stone.point(v,ink(0xffffff,contact));
   if(j){
     let b=a+(i===N-1?1-N:1);stone.face(a-N,a,b,b-N)
   }
  }
 }
}
function boulder(x,y,z,w,h,d,lean=0){
 const n=24,phase=rand(0,TAU);
 for(let j=0;j<=14;j++)for(let i=0;i<n;i++){
   let a=i*TAU/n,b=PI*(j/14-.5),p=pow(max(0,cos(b)),.77),m=p*(1+.074*sin(a*5+b+phase)+.053*cos(a*4-3*b)+.04*sin(a*8-2*b));
   let l=sin(b),v=V(x+w*(m*cos(a)+l*lean),y+h*(signed(l,.78)+p*.09*cos(a*3+phase)),z+d*m*sin(a));
   let k=stone.point(v,ink(0xe9e6da,.94+l*.14));if(j){let t=k+(i===n-1?1-n:1);stone.face(k-n,k,t,t-n)}
 }
 shade(x,z,w*1.6,d*1.42,.94)
}
function land(){
 const soil=new Batch(),w=104;
 for(let j=0;j<=328;j++)for(let i=0;i<=w;i++){
   const z=158-j*.85,side=i-w/2,dx=side*.48+Math.sign(side)*max(0,abs(side)-28)**2*.14,x=road(z)+dx;
   const v=base(x,z),k=soil.point(v,ink(0xffffff),0,dx,z);
   if(i*j)soil.face(k-w-2,k-w-1,k,k-1)
 }
 soil.finish(material('EARTH'));
 profiles.forEach((_,i)=>makeCrag(i));shade(12,0,17,16,.97);
 boulder(5.3,1,9.6,2.9,3.9,3.7,.41);boulder(4.8,.7,11.8,2.1,1.85,2.9,.37);
 boulder(28,2,8,6.6,5.8,6,-.16);boulder(-10.6,.45,8,5.5,6.1,7.5,-.26);
 boulder(-9,0,15,3.45,2.87,3.3,-.2);boulder(-13,.4,-9,5.12,3.5,6.41);
 for(let i=0;i<45;i++){
   let z=rand(-20,50),x=road(z)+pick([-1,1])*rand(5.8,18),s=rand(.25,1.32);
   boulder(x,ground(x,z)-.09,z,1.2*s,.96*s,s,rand(-.19,.19))
 }
 stone.finish(material('ROCK'));
 const hills=new Batch();
 for(let j=0;j<3;j++)for(let i=0;i<=360;i++){
   let a=TAU*i/360,r=134+j*37,h=12+11*j+6*cos(a*8+j)+3*sin(a*17-j)+rand(-1,1);
   const k=hills.point(rad(a,r,-4),ink(0x3b634c));
   hills.point(rad(a,r,h),ink(0x56766d));if(i)hills.face(k-2,k,k+1,k-1)
 }
 hills.finish(material('HILL'))
}
