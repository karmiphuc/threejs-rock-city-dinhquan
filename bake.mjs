// Optional offline step. Regenerate the vertex lighting after changing the
// terrain, rock mesh or sun. No renderer, DOM, or third-party bake tools.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import * as THREE from './vendor/three.core.js';

const {Vector3,Ray,Box3}=THREE;
const source=file=>readFileSync(new URL('src/'+file+'.js',import.meta.url),'utf8');
// noiseMap advances the shared PRNG before land places loose boulders.
// Only these two project sources take part, in the same order as build.py.
const {scene,sun}=runInNewContext([source('world'),source('rocks'),
  'noiseMap(); land(); ({scene,sun})'].join('\n'),{
  THREE, material:()=>new THREE.MeshBasicMaterial(), shade(){}, applyIrradiance(){}
});
const [earth,rock]=scene.children;
const points=[], normals=[], faces=[];
for(const mesh of [rock,earth]){
  const {attributes:{position,normal},index}=mesh.geometry, offset=points.length;
  for(let i=0;i<position.count;i++){
    points.push(new Vector3().fromBufferAttribute(position,i));
    normals.push(new Vector3().fromBufferAttribute(normal,i));
  }
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i)+offset,b=index.getX(i+1)+offset,c=index.getX(i+2)+offset;
    const center=points[a].clone().add(points[b]).add(points[c]).multiplyScalar(1/3);
    faces.push({a,b,c,center,id:faces.length});
  }
}
const count=rock.geometry.attributes.position.count;
function tree(list){
  const box=new Box3();
  for(const {a,b,c} of list)box.expandByPoint(points[a]).expandByPoint(points[b]).expandByPoint(points[c]);
  if(list.length<=8)return {box,list};
  const {x,y,z}=box.getSize(new Vector3());
  const k=x>=y&&x>=z?'x':y>=z?'y':'z';
  list.sort((a,b)=>a.center[k]-b.center[k]);
  const mid=list.length>>1;
  return {box,left:tree(list.slice(0,mid)),right:tree(list.slice(mid))};
}
const root=tree(faces.slice()),ray=new Ray(),hit=new Vector3();
let nearest,distance;
function visit(node){
  if(!ray.intersectsBox(node.box))return;
  if(!node.list){visit(node.left);visit(node.right);return}
  for(const {a,b,c,id} of node.list){
    if(!ray.intersectTriangle(points[a],points[b],points[c],false,hit))continue;
    const d=hit.distanceToSquared(ray.origin);
    if(d<distance){nearest=id;distance=d}
  }
}
function cast(dir){
  ray.direction.copy(dir);nearest=-1;distance=Infinity;visit(root);
  return nearest;
}

// Equal solid angles on the sphere. Reuse first hits to integrate one
// diffuse reflection of sunlight and sky from the surrounding surfaces.
const samples=256;
const directions=Array.from({length:samples},(_,i)=>{
  const y=2*(i+.5)/samples-1,r=Math.sqrt(1-y*y),a=i*Math.PI*(3-Math.sqrt(5));
  return new Vector3(r*Math.cos(a),y,r*Math.sin(a));
});
const sky=new Float32Array(points.length),direct=new Float32Array(points.length);
const hits=new Int32Array(count*samples).fill(-1);
for(let i=0;i<points.length;i++){
  const n=normals[i];
  ray.origin.copy(points[i]).addScaledVector(n,.025);
  if(n.dot(sun)>0&&cast(sun)===-1)direct[i]=n.dot(sun);
  if(i>=count){sky[i]=.72;continue} // approximate diffuse illumination of the ground
  let total=0,open=0;
  for(let j=0;j<samples;j++){
    const d=directions[j],weight=n.dot(d);
    if(weight<=0)continue;
    total+=weight;
    const id=cast(d);
    hits[i*samples+j]=id;
    if(id===-1&&d.y>0)open+=weight;
  }
  sky[i]=open/(total||1);
}
// Pack sky, reflected sun and reflected sky separately. Reflected terms
// use a shared average diffuse albedo, applied in the shader.
const out=Buffer.alloc(count*3);
for(let i=0;i<count;i++){
  let sunlit=0,skylit=0,total=0;
  for(let j=0;j<samples;j++){
    const w=normals[i].dot(directions[j]);
    if(w<=0)continue;
    total+=w;
    const f=faces[hits[i*samples+j]];
    if(!f)continue;
    const {a,b,c}=f;
    sunlit+=w*(direct[a]+direct[b]+direct[c])/3;
    skylit+=w*(sky[a]+sky[b]+sky[c])/3;
  }
  out[i*3]=Math.round(255*sky[i]);
  out[i*3+1]=Math.round(255*sunlit/(total||1));
  out[i*3+2]=Math.round(255*skylit/(total||1));
}
const target=new URL('src/irradiance.bin',import.meta.url);
if(process.argv.includes('--check')){
  if(!out.equals(readFileSync(target)))throw Error('Granite bake differs from source geometry or lighting');
}else writeFileSync(target,out);
console.log(createHash('sha256').update(out).digest('hex'));
console.log(count,'vertices,',samples,'directions,',out.length,'bytes');
