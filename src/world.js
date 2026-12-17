// Right handed, metres. Positive Z runs back towards the visitor.
const T=THREE, $=id=>document.getElementById(id), canvas=$('view');
const probeMode=location.protocol==='file:' && location.hash==='#measure' && parent!==window;
const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl) { fail(); return; }
const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false});
renderer.debug.onShaderError=(g,p,v,f)=>{throw Error([g.getProgramInfoLog(p),g.getShaderInfoLog(v),g.getShaderInfoLog(f)].join(' '))};
const scene=new T.Scene(), camera=new T.PerspectiveCamera(45,1,.07,540);
const V=(...a)=>new T.Vector3(...a), U=V(0,1,0), PI=Math.PI, TAU=2*PI, {sin,cos,sqrt,abs,pow,max,min,floor}=Math;
let seed=19881116;
function rand(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0; return a+(b-a)*seed/4294967296}
const pick=a=>a[floor(rand(0,a.length))], mix=(a,b,u)=>a+(b-a)*u, clamp=(x,a=0,b=1)=>max(a,min(b,x)), smooth=x=>x*x*(3-2*x);
const plus=(v,x,y,z)=>V(v.x+x,v.y+y,v.z+z), rad=(a,r,h=0)=>V(cos(a)*r,h,sin(a)*r);
const ink=(hex,gain=1)=>[(hex>>16)*gain/255,((hex>>8)&255)*gain/255,(hex&255)*gain/255];
const tint=(c,k)=>c.map(x=>x*k);
function surface(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function paint(ctx){const t=new T.CanvasTexture(ctx.canvas);t.anisotropy=4;return t}
function mesh(g,m){const o=new T.Mesh(g,m);scene.add(o);return o}
class Batch {
  constructor(){this.p=[];this.c=[];this.i=[];this.w=[];this.uv=[]}
  point(v,col,w=0,u=0,t=0) {
    this.p.push(v.x,v.y,v.z);this.c.push(...col);this.w.push(w);this.uv.push(u,t);
    return this.w.length-1
  }
  tri(a,b,c){this.i.push(a,b,c)}
  face(a,b,c,d){this.i.push(a,b,c,c,d,a)}
  quad(a,b,c,d,col,w=0){
    const n=this.point(a,col);this.point(b,col,0,1);this.point(c,col,w,1,1);this.point(d,col,w,0,1);this.face(n,n+1,n+2,n+3)
  }
  stem(a,b,r,s,col,N=6) {
    const d=b.clone().sub(a).normalize(),x=V().crossVectors(d,abs(d.y)>.95?V(1,0,0):U).normalize(),z=V().crossVectors(d,x);
    const n=this.w.length;
    for(let j=0;j<N;j++){
      const l=TAU*j/N,q=x.clone().multiplyScalar(cos(l)).addScaledVector(z,sin(l));
      this.point(a.clone().addScaledVector(q,r),col);this.point(b.clone().addScaledVector(q,s),col);
      const i=n+j*2,k=n+(j+1)%N*2;
      this.face(i,k,k+1,i+1)
    }
    for(let j=1;j<N-1;j++)this.tri(n+1,n+2*j+1,n+2*j+3)
  }
  box(x,y,z,a,b,c,col,angle=0) {
    const v=(i,j,k)=>V(x+i*a*.5,y+j*b*.5*cos(angle)-k*c*.5*sin(angle),z+j*b*.5*sin(angle)+k*c*.5*cos(angle));
    for(const s of [-1,1]){
      this.quad(v(-1,-1,s),v(1,-1,s),v(1,1,s),v(-1,1,s),col);
      this.quad(v(s,-1,-1),v(s,1,-1),v(s,1,1),v(s,-1,1),col);
      this.quad(v(-1,s,-1),v(-1,s,1),v(1,s,1),v(1,s,-1),col)
    }
  }
  finish(mat) {
    if(!this.i.length)return;
    const geo=new T.BufferGeometry();
    for(const [name,data,k] of [['position',this.p,3],['pigment',this.c,3],['wave',this.w,1],['uv',this.uv,2]])
      geo.setAttribute(name,new T.Float32BufferAttribute(data,k));
    geo.setIndex(this.i);geo.computeVertexNormals();
    this.p=this.c=this.w=this.i=this.uv=null;
    return mesh(geo,mat)
  }
}
const timber=new Batch(), herbs=new Batch(), fronds=new Batch(), crowns=new Batch(), stone=new Batch();
const road=z=>-1.15+1.15*clamp(z/55,-1,1)+max(0,-z-12)**2*.00164 - max(0,z-80)**2*.0037 + .4*sin(z*.09);
const ground=(x,z)=>{const k=clamp((abs(x-road(z))-3.3)/9);return k*(.34+.25*sin(x*.58+z*.25)+.25*sin(z*.74)+.95*clamp((abs(x)-8)/24))};
const base=(x,z)=>V(x,ground(x,z),z), ao=surface(1024);
ao.fillStyle='#fff';ao.fillRect(0,0,1024,1024);
function shade(x,z,w,d,k=.6) {
  ao.save();ao.translate((x+64)*8,(80-z)*8);ao.scale(w*8,d*8);
  const g=ao.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(0,0,0,'+k+')');g.addColorStop(1,'rgba(0,0,0,0)');
  ao.fillStyle=g;ao.fillRect(-1,-1,2,2);ao.restore()
}
function noiseMap(){
  const n=512, data=new Uint8Array(n*n*4),grid=Float32Array.from({length:n*n},()=>rand());
  function noise(x,y,m){
    let ix=floor(x),iy=floor(y),u=smooth(x-ix),v=smooth(y-iy),a=iy*n,b=((iy+1)%m)*n,k=(ix+1)%m;
    return mix(mix(grid[a+ix],grid[a+k],u),mix(grid[b+ix],grid[b+k],u),v)
  }
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){
    let f=0,g=0;
    for(let m=4,a=.43;m<=512;m*=2,a*=.57){
      let q=noise(x*m/n,y*m/n,m);
      f+=a*q;g+=a*abs(q-.5)*2
    }
    data[i]=clamp(f)*255;data[i+1]=clamp(g)*255;data[i+2]=255*noise(x/8,y/8,64);data[i+3]=255*rand()
  }
  const tex=new T.DataTexture(data,n,n);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;return tex
}
