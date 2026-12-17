// A fixed sun allows one shadow pass, including cut-out leaves, at startup.
const sun=V(-.91,.698,.51).normalize(), focus=V(1,6,17),light=new T.OrthographicCamera(-48,48,52,-52,1,230);
light.position.copy(focus).addScaledVector(sun,108);light.lookAt(focus);light.updateMatrixWorld();
const pixels=min(3072,gl.getParameter(gl.MAX_TEXTURE_SIZE)), shadows=new T.WebGLRenderTarget(pixels,pixels);
shadows.depthTexture=new T.DepthTexture(pixels,pixels,T.UnsignedIntType);
const common={sun:{value:sun},atlas:{value:noiseMap()},clock:{value:0},baked:{value:null},projectSun:{value:new T.Matrix4().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)},occlusion:{value:null}};
const vert=`
attribute float wave;attribute vec3 pigment;
uniform float clock;
varying vec3 P,N,C;varying vec2 st;
void main(){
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
vec3 mist(vec3 d){float a=max(0.,dot(d,sun));return mix(vec3(.80,.862,.824),vec3(1.,.898,.717),pow(a,3.));}
`;
const frag=shared+`
uniform sampler2D baked,occlusion,art;
uniform mat4 projectSun;
varying vec3 P,N,C;varying vec2 st;
float lighting(vec3 n) {
 vec3 z=(projectSun*vec4(P+n*.035,1.)).xyz*.5+.5;
 vec2 stepSize=1./vec2(textureSize(baked,0));
 float bias=.00021+.00035*(1.-abs(dot(n,sun)));
 float s=0.;
 for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
  s+=smoothstep(-.0001,.0001,texture2D(baked,z.xy+vec2(float(i),float(j))*stepSize).x-z.z+bias);
 }
 return mix(1.,s/9.,1.-smoothstep(.45,.50,max(abs(z.x-.5),abs(z.y-.5))));
}
void main(){
 vec3 n=normalize(N),D=P-cameraPosition;float dist=length(D);D/=dist;
 if(dot(n,D)>0.)n=-n;
 vec3 col=C;
 float amb=1.,backlight=0.;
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
 col*=mix(vec3(.28,.26,.25),vec3(.685,.602,.522),wash);
 vec4 fines=texture2D(atlas,side*2.53+vec2(.05,.04));
 float bright=smoothstep(.49,.69,(1.-runs)*.46+m.g*.32+l.g*.25);
 vec3 bleached=vec3(.17,.139,.084)*bright*max(n.y+.3,.22);
 col=col*(1.-.69*stain)+scl+quartz*.095+bleached;
 col+=.107*(fines.g-.5)+.093*(fines.a-.5);
 float band=sin(.84*P.x+P.z*.4-.39*P.y+.57*(h.r-.5)+.74*m.r+2.1*l.r);
 float fault=smoothstep(.976,.998,band)*smoothstep(.47,.67,l.g);
 col-=fault*.147;
 float lichen=smoothstep(.684,.766,m.g*.58+h.g*.3+fines.g*.22);
 col=mix(col,vec3(.67,.664,.442)+.19*(fines.a-.5),.71*lichen);
 col*=vec3(.98,1.,1.044);
 col+=vec3(.10,.072,.055)*smoothstep(.57,.77,l.g+m.r*.21);
 float moss=smoothstep(.60,.68,(1.-l.r)*.39+m.g*.27+h.g*.19+.18*n.y+.11*r.g);
 col=mix(col,vec3(.35,.397,.186)*(.64+1.1*h.r)+scl,moss*.85);
 col+=vec3(.14,.15,.094)*smoothstep(.685,.745,m.g*.53+h.g*.42+l.g*.23);
 float gray=m.r*.39+h.r*.084+l.g*.6;
 vec3 tangent=cross(dFdy(P),n),bi=cross(n,dFdx(P));
 n=normalize(n-.53*(dFdx(gray)*tangent+dFdy(gray)*bi)/max(.0001,abs(dot(dFdx(P),tangent))));
 amb*=.60+.40*smoothstep(0.,1.8,P.y);
 #endif
 #ifdef EARTH
 vec2 e=P.xz;
 vec4 a=texture2D(atlas,e*.115),b=texture2D(atlas,e*.44),c=texture2D(atlas,e*1.55);
 float d=abs(st.x);
 float g=d+(a.g-.52)*.53+(b.b-.5)*.11+(c.a-.5)*.064;
 vec3 dirt=mix(vec3(.44,.244,.143),vec3(.91,.659,.402),a.r*.8+b.g*.27);
 dirt=mix(dirt,vec3(.31,.35,.106)*(.65+b.g),smoothstep(4.04,6.15,g+a.r*.93));
 vec3 tar=vec3(.323,.307,.286)+.066*a.g+.018*b.r;
 tar+=.027*(1.-smoothstep(.13,.6,abs(abs(d-1.36)-.72)))+.11*smoothstep(2.36,3.1,g);
 tar+=.029*texture2D(atlas,vec2(e.x*.33,e.y*.014)).b;
 col=mix(tar,dirt,smoothstep(2.67,2.92,g));
 vec4 sand=texture2D(atlas,e*3.65);
 float split=abs(sin(P.x*1.3-P.z*.54+3.*a.r+1.35*b.g+.26*c.b));
 float joints=(1.-smoothstep(.0,.055,split))*smoothstep(.61,.81,a.g);
 col-=vec3(.094,.107,.098)*joints;
 col+=.123*(sand.a-.5)+.077*(sand.b-.5)+.089*(sand.r-.5);
 col+=.12*(c.a-.5)+.09*(c.b-.5)+.038*(b.b-.5)+.06*(a.b-.5);
 col+=smoothstep(.79,.91,c.b)*.09;
 amb*=texture2D(occlusion,(P.xz+vec2(64.,48.))/128.).r;
 #endif
 #ifdef WOOD
 col*=.90+.2*texture2D(atlas,vec2(P.x+P.z,P.y*.12)).b;
 #endif
 float ndl=max(dot(n,sun),0.);
 float sky=.64+.36*n.y;
 #ifdef LEAF
 ndl=.44+.56*abs(dot(n,sun));sky=.95;
 backlight=pow(max(0.,dot(D,sun)),3.);
 col.gb=mix(col.gb,vec2(col.g*.88,col.b+.053),.64);
 #ifndef CROWN
 col*=.978+.037*sin(st.x*156.+st.y*12.);
 #endif
 #endif
 #ifdef CROWN
 ndl=.72+.28*abs(dot(n,sun));sky=.86;
 #endif
 #ifdef EARTH
 ndl=.79;
 #endif
 float shadow=lighting(n);
 vec3 bounce=mix(vec3(.36,.33,.32),vec3(.53,.625,.728),sky);
 vec3 rgb=col*(bounce*amb+vec3(.85,.678,.421)*ndl*shadow);
 rgb+=vec3(.24,.24,.066)*col*backlight*(.3+.7*shadow);
 rgb=clamp((rgb-.19)*1.095+.18,0.,1.15);
 float fog=1.-exp(-pow(dist*.00685,1.58));
 fog*=1.-.46*smoothstep(1.,28.,P.y);
 #ifdef HILL
 fog=clamp(fog,.5,.95);
 #endif
 rgb=mix(rgb,mist(D),fog);
 float air=1.-exp(-.009*dist);
 rgb+=vec3(.095,.064,.037)*air*pow(max(0.,dot(D,normalize(vec3(-.79,.44,-.7)))),4.);
 rgb=rgb*.969+vec3(.02,.021,.021);
 rgb.r+=.036*rgb.r*rgb.r;
 rgb.b+=.026*(1.-rgb.b)*(1.-rgb.b);
 gl_FragColor=vec4(rgb+grit()*.014,1.);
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
     vec3 color=mix(mist(d),vec3(.245,.505,.679),smoothstep(0.,.87,pow(h,.64)));
     vec2 p=d.xz/(h+.067)*.13+vec2(.231+clock*.00043,.002);
     float f=cloud(p),lit=cloud(p+sun.xz*.022);
     vec3 vapor=mix(vec3(.663,.758,.808),vec3(1.,.976,.879),smoothstep(.22,.64,f*1.68-lit*.83+.18));
     color=mix(color,vapor,smoothstep(.409,.598,f)*smoothstep(0.,.14,h)*.94);
     color+=vec3(1.,.77,.39)*(.29*pow(s,6.)+.5*pow(s,80.)+1.6*pow(s,1000.));
     gl_FragColor=vec4(color+grit()*.013,1.);
   }`
 }));
 sky.renderOrder=-1;sky.frustumCulled=false
}
