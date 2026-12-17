const $=id=>document.getElementById(id), canvas=$('view');
const probeMode=location.protocol==='file:' && location.hash==='#measure' && parent!==window;
const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl) { fail(); return; }
const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false});
renderer.debug.onShaderError=(g,p,v,f)=>{throw Error([g.getProgramInfoLog(p),g.getShaderInfoLog(v),g.getShaderInfoLog(f)].join(' '))};
const ao=surface(1024);
ao.fillStyle='#fff';ao.fillRect(0,0,1024,1024);
function shade(x,z,w,d,k=.6) {
  ao.save();ao.translate((x+64)*8,(80-z)*8);ao.scale(w*8,d*8);
  const g=ao.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(0,0,0,'+k+')');g.addColorStop(1,'rgba(0,0,0,0)');
  ao.fillStyle=g;ao.fillRect(-1,-1,2,2);ao.restore()
}
// A fixed sun allows one shadow pass, including cut-out leaves, at startup.
const focus=V(1,6,17),light=new T.OrthographicCamera(-48,48,52,-52,1,230);
light.position.copy(focus).addScaledVector(sun,108);light.lookAt(focus);light.updateMatrixWorld();
const pixels=min(3072,gl.getParameter(gl.MAX_TEXTURE_SIZE)), shadows=new T.WebGLRenderTarget(pixels,pixels);
shadows.depthTexture=new T.DepthTexture(pixels,pixels,T.UnsignedIntType);
const depthMap=shadows.depthTexture;
depthMap.compareFunction=T.LessEqualCompare;
depthMap.magFilter=depthMap.minFilter=T.LinearFilter;

function applyIrradiance(rock){
 const bytes=Uint8Array.from(atob('/* IRRADIANCE */'),c=>c.charCodeAt(0));
 if(bytes.length!==3*rock.geometry.attributes.position.count)throw Error('Stale granite bake');
 rock.geometry.setAttribute('lightField',new T.BufferAttribute(bytes,3,true));
}
const common={sun:{value:sun},atlas:{value:noiseMap()},clock:{value:0},baked:{value:null},projectSun:{value:new T.Matrix4().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)},occlusion:{value:null}};
const vert=`
#ifdef ROCK
attribute vec3 lightField; varying vec3 indirect;
#endif
attribute float wave;attribute vec3 pigment;
uniform float clock;
varying vec3 P,N,C;varying vec2 st;
void main(){
 #ifdef ROCK
 indirect=lightField;
 #endif
 P=position;N=normal;C=pigment;st=uv;
 if(wave>0.){
   float p=P.z*.56+P.x*.37+clock*1.38;
   P+=wave*vec3(sin(p)+.36*sin(1.9*p+P.y*2.7),.29*sin(1.6*p),.56*sin(p*.7+1.4));
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const shared=`
uniform sampler2D atlas;uniform vec3 sun;uniform float clock;
float grit(){return fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;}
// All lighting and aerial perspective are combined before the display curve.
const vec3 sunlight=vec3(2.86,2.23,1.52), skylight=vec3(.30,.49,.80);
vec3 mist(vec3 d){
 float a=max(0.,dot(d,sun));
 return mix(vec3(.64,.79,.93),vec3(1.52,1.29,1.03),pow(a,3.));
}
vec4 displayColor(vec3 linearRGB){
 vec3 x=max(linearRGB,vec3(0.));
 // A soft shoulder above middle grey preserves detail in sunlit foliage.
 x=min(x,.34)+.66*(1.-exp(-max(x-.34,0.)/.66));
 vec3 srgb=mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(vec3(.0031308),x));
 return vec4(srgb+grit()*.006,1.);
}
`;
const frag=shared+`
uniform highp sampler2DShadow baked;
uniform sampler2D occlusion,art;
uniform mat4 projectSun;
varying vec3 P,N,C;varying vec2 st;
#ifdef ROCK
varying vec3 indirect;
#endif
float lighting(vec3 n) {
 vec3 z=(projectSun*vec4(P+n*.039,1.)).xyz*.5+.5;
 vec2 pixel=1./vec2(textureSize(baked,0));
 z.z-=.00011+.00016*(1.-abs(dot(n,sun)));
 // Four bilinear comparisons across the solar penumbra.
 vec2 a=pixel*vec2(.78,.34),b=pixel*vec2(-.34,.78);
 float s=texture(baked,z+vec3(a,0.))+texture(baked,z-vec3(a,0.))
        +texture(baked,z+vec3(b,0.))+texture(baked,z-vec3(b,0.));
 return mix(1.,s*.25,1.-smoothstep(.45,.50,max(abs(z.x-.5),abs(z.y-.5))));
}
#if defined(EARTH) || defined(ROCK)
// Dielectric GGX distribution with Smith visibility. Returns pi * BRDF * N.L.
float reflection(vec3 n,vec3 v,float nl,float roughness){
 vec3 h=normalize(v+sun);
 float nv=max(.001,dot(n,v)),nh=max(dot(n,h),0.),vh=clamp(dot(v,h),0.,1.);
 float a=roughness*roughness,a2=a*a,f=nh*nh*(a2-1.)+1.;
 float gv=nl*sqrt(nv*nv*(1.-a2)+a2),gl=nv*sqrt(nl*nl*(1.-a2)+a2);
 float fresnel=.035+.965*pow(1.-vh,5.);
 return fresnel*a2*nl*.5/max(.00001,f*f*(gv+gl));
}
#endif
void main(){
 vec3 n=normalize(N),D=P-cameraPosition;float dist=length(D);D/=dist;
 if(dot(n,D)>0.)n=-n;
 vec3 col=C;
 vec3 normalFace=n;
 float amb=1.,roughness=.7;
 #if defined(CROWN) || defined(SIGN)
 vec4 a=texture2D(art,st);
 if(a.a<.4)discard;
 col*=a.rgb;
 #endif
 #ifdef ROCK
 // A folded surface projection keeps runoff vertical across each chipped face.
 vec2 side=vec2(P.x+P.z*.72,P.y-.26*P.z),top=P.xz;
 float k=smoothstep(.56,.95,abs(n.y));
 vec4 l=mix(texture2D(atlas,side*.048),texture2D(atlas,top*.049),k);
 vec2 e=side+vec2(l.r,l.g)*.34;
 vec4 m=mix(texture2D(atlas,e*.27),texture2D(atlas,top*.27),k);
 vec4 h=mix(texture2D(atlas,e*1.36),texture2D(atlas,top*1.35),k);
 vec4 r=texture2D(atlas,e*vec2(.24,.012)+l.r*.034);
 float runs=mix(r.r,.52,k);
 float wash=smoothstep(.33,.64,l.r*.46+m.r*.18+runs*.36);
 float stain=smoothstep(.48,.79,runs*.7+r.b*.20+m.r*.1)*(1.-k);
 float quartz=smoothstep(.55,.92,h.a)*smoothstep(.3,.79,m.g);
 float scl=(h.g-.5)*.18+(h.a-.5)*.125+(m.b-.5)*.081;
 col*=mix(vec3(.244,.239,.235),vec3(.72,.662,.609),wash);
 vec4 fines=texture2D(atlas,side*2.53+vec2(.05,.04));
 float bright=smoothstep(.49,.69,(1.-runs)*.46+m.g*.32+l.g*.25);
 vec3 bleached=vec3(.17,.139,.084)*bright*max(n.y+.3,.22);
 col=col*(1.-vec3(.61,.67,.72)*stain)+scl+quartz*.136+bleached;
 // Granular inclusions and pale edges of eroded seams.
 col+=.16*(h.b-.5)+.083*(m.g-.5);
 col+=vec3(.078,.060,.046)*smoothstep(.54,.68,m.b*.47+r.g*.53);
 col+=.107*(fines.g-.5)+.093*(fines.a-.5);
 float band=sin(.84*P.x+P.z*.4-.39*P.y+.57*(h.r-.5)+.74*m.r+2.1*l.r);
 float fault=smoothstep(.976,.998,band)*smoothstep(.47,.67,l.g);
 col-=fault*.19;
 float lichen=smoothstep(.684,.766,m.g*.58+h.g*.3+fines.g*.22);
 col=mix(col,vec3(.67,.664,.442)+.19*(fines.a-.5),.71*lichen);
 col*=vec3(.98,1.,1.044);
 col+=vec3(.10,.072,.055)*smoothstep(.57,.77,l.g+m.r*.21);
 float moss=smoothstep(.60,.68,(1.-l.r)*.39+m.g*.27+h.g*.19+.18*n.y+.11*r.g);
 col=mix(col,vec3(.35,.397,.186)*(.64+1.1*h.r)+scl,moss*.85);
 col+=vec3(.14,.15,.094)*smoothstep(.685,.745,m.g*.53+h.g*.42+l.g*.23);
 // Dark, damp mineral band follows the actual terrain under each stone.
 float dry=smoothstep(.01,.79,st.x+.26*(m.g-.5)+.15*(h.b-.5));
 col*=mix(vec3(.45,.455,.42),vec3(1.065),dry);
 roughness=clamp(.81-.18*m.g-.16*quartz+.15*moss,.48,.92);
 float gray=m.r*.32+h.r*.039+l.g*.47+.014*fines.g-.025*fault;
 vec3 tangent=cross(dFdy(P),n),bi=cross(n,dFdx(P));
 n=normalize(n-.36*(dFdx(gray)*tangent+dFdy(gray)*bi)/max(.0000001,abs(dot(dFdx(P),tangent))));

 #endif
 #ifdef EARTH
 vec2 e=P.xz;
 vec4 a=texture2D(atlas,e*.115),b=texture2D(atlas,e*.44),c=texture2D(atlas,e*1.55);
 float d=abs(st.x);
 float g=d+(a.g-.52)*.53+(b.b-.5)*.11+(c.a-.5)*.064;
 vec3 dirt=mix(vec3(.44,.244,.143),vec3(.808,.577,.36),a.r*.8+b.g*.27);
 dirt=mix(dirt,vec3(.31,.35,.106)*(.65+b.g),smoothstep(4.04,6.15,g+a.r*.93));
 vec3 tar=vec3(.237,.237,.233)+.106*a.g+.036*b.r+.05*(a.r-.5);
 tar+=.027*(1.-smoothstep(.13,.6,abs(abs(d-1.36)-.72)))+.125*smoothstep(2.16,3.1,g);
 tar+=.029*texture2D(atlas,vec2(e.x*.33,e.y*.014)).b;
 col=mix(tar,dirt,smoothstep(2.55,3.01,g+(b.r-.5)*.36));
 vec4 sand=texture2D(atlas,e*3.65);
 float split=abs(sin(P.x*1.3-P.z*.54+3.*a.r+1.35*b.g+.26*c.b));
 float joints=(1.-smoothstep(.0,.055,split))*smoothstep(.61,.81,a.g);
 col-=vec3(.094,.107,.098)*joints;
 col+=.123*(sand.a-.5)+.077*(sand.b-.5)+.089*(sand.r-.5);
 col+=.12*(c.a-.5)+.09*(c.b-.5)+.038*(b.b-.5)+.06*(a.b-.5);
 col+=smoothstep(.79,.91,c.b)*.09+.12*(b.g-.5)+.092*(c.g-.5);
 // Break up the grazing sky reflection across the aggregate.
 n=normalize(n+.064*vec3(b.b-.5,0.,c.b-.5));
 roughness=mix(.64,.9,smoothstep(2.5,3.,g));
 amb*=texture2D(occlusion,(P.xz+vec2(64.,48.))/128.).r;
 col*=mix(.66,1.,smoothstep(.10,.69,amb));
 #endif
 #ifdef WOOD
 vec4 grain=texture2D(atlas,vec2(P.x+P.z,P.y*.12));
 col*=.75+.21*grain.b+.31*grain.g;
 #endif
 float nl=max(dot(n,sun),0.),shadow=lighting(normalFace);
 float sky=.5+.5*n.y;
 vec3 indirectLight=skylight*sky+vec3(.155,.127,.096)*(1.-sky);
 #ifdef ROCK
 // Cosine-weighted sky visibility, then one reflection from rock or soil.
 indirectLight=skylight*indirect.r+vec3(.123,.114,.104)*
                (sunlight*indirect.g+skylight*indirect.b)+vec3(.007,.008,.01);
 #endif
 #ifdef LEAF
 // Cutout sprays represent many leaf orientations. Let direct light through
 // the thin reverse side of a frond, but keep the transmitted light shadowed.
 float through=max(0.,-dot(n,sun));
 nl=.16+.76*nl+.64*through;
 indirectLight=skylight*mix(.47,.92,sky)+vec3(.052,.045,.02);
 #ifdef CROWN
 nl=.41+.49*abs(dot(n,sun));
 #else
 // Ribbed banana blades carry continuous coordinates from stem to tip.
 float ribPhase=st.x*342.-st.y*8.;
 float ribs=sin(ribPhase)*(1.-smoothstep(.45,3.,fwidth(ribPhase)));
 col*=1.+.056*ribs;
 if(st.y>1.5){
   float edge=st.y-2.;
   col*=mix(1.12,.78,edge)+.13*textureLod(atlas,st*vec2(1.,.12),1.5).g;
   col+=vec3(.126,.084,.012)*(1.-smoothstep(0.,.068,edge));
 }
 #endif
 col*=vec3(.918,.847,1.015);
 col+=vec3(.04,.026,.039);
 col+=vec3(.105,.065,.004)*through*shadow;
 #endif
 #ifdef EARTH
 indirectLight*=.65+.35*amb;
 #endif
 vec3 albedo=pow(clamp(col,vec3(.018),vec3(1.)),vec3(2.2));
 vec3 rgb=albedo*(indirectLight*amb+sunlight*nl*shadow);
 #if defined(EARTH) || defined(ROCK)
 rgb+=sunlight*shadow*reflection(n,-D,nl,roughness);
 #endif
 #ifdef EARTH
 float sheen=pow(1.-clamp(dot(n,-D),0.,1.),4.);
 rgb+=skylight*(.006+.038*sheen)*(1.-smoothstep(2.2,3.,g))*amb;
 #endif
 float fog=1.-exp(-pow(dist*.0051,3.12));
 fog*=1.-.73*smoothstep(1.,27.,P.y);
 #ifdef HILL
 fog=clamp(fog,.53,.95);
 #endif
 gl_FragColor=displayColor(mix(rgb,mist(D),fog));
}`;
function material(flags,art=null){
 const defines={};for(const flag of flags.split(' '))defines[flag]=1;
 return new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:{...common,art:{value:art}},defines,side:T.DoubleSide})
}
function illuminate() {
 common.occlusion.value=paint(ao);
 const swaps=[],depth=new T.MeshBasicMaterial({side:T.DoubleSide});
 for(const o of scene.children){
   const m=o.material,tex=m.uniforms.art.value;swaps.push([o,m]);
   o.material=tex?new T.MeshBasicMaterial({map:tex,alphaTest:.53,side:T.DoubleSide}):depth
 }
 renderer.setRenderTarget(shadows);renderer.render(scene,light);renderer.setRenderTarget(null);
 for(const [o,m] of swaps){if(o.material!==depth)o.material.dispose();o.material=m}depth.dispose();
 common.baked.value=shadows.depthTexture;
 const sky=mesh(new T.SphereGeometry(430,32,16),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:common,vertexShader:`
    varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0);}`,
   fragmentShader:shared+`
   varying vec3 dir;
   float cloud(vec2 uv){
    vec4 a=texture2D(atlas,uv),b=texture2D(atlas,uv*3.83+a.r*.17);
    return a.r+.29*(b.r-.5)+.08*(b.g-.5);
   }
   void main(){
     vec3 d=normalize(dir);
     float h=max(.001,d.y),s=max(dot(d,sun),0.);
     vec3 color=mix(mist(d),vec3(.038,.21,.47),smoothstep(0.,.87,pow(h,.64)));
     vec2 p=d.xz/(h+.067)*.13+vec2(.231+clock*.00043,.002);
     float f=cloud(p),lit=cloud(p+sun.xz*.022);
     vec3 vapor=mix(vec3(.40,.52,.66),vec3(1.86,1.76,1.52),smoothstep(.22,.64,f*1.68-lit*.83+.18));
     color=mix(color,vapor,smoothstep(.409,.598,f)*smoothstep(0.,.14,h)*.94);
     color+=vec3(1.,.77,.39)*(.29*pow(s,6.)+.5*pow(s,80.)+1.6*pow(s,1000.));
     gl_FragColor=displayColor(color);
   }`
 }));
 sky.renderOrder=-1;sky.frustumCulled=false
}
