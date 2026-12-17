// Creative Studio project format v2. Never persist credentials or hydrated remote bytes.
import {contentURL,githubRequest} from './github-assets.js?v=2.0.0';
export const PRIMITIVES=['sphere','box','cone','plane','cylinder','ring','rock','annulus'];
const EXT=['glb','fbx','png','jpg','jpeg','webp','mp4','webm'];
const IMG=['png','jpg','jpeg','webp'];
const MIME={glb:'model/gltf-binary',fbx:'application/octet-stream',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',mp4:'video/mp4',webm:'video/webm'};
const MAX_ASSET=50*1024*1024,MAX_TOTAL=100*1024*1024;
const isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const number=x=>typeof x==='number'&&Number.isFinite(x);
const vec=x=>Array.isArray(x)&&x.length===3&&x.every(number);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const hex=x=>typeof x==='string'&&/^#[\da-f]{6}$/i.test(x);
const safePath=x=>typeof x==='string'&&x.length>0&&x.length<=2048&&!x.includes('\\')&&!x.startsWith('/')&&!x.split('/').some(k=>!k||k==='.'||k==='..');
function assert(ok,message){if(!ok)throw Error(message)}
export function cleanSource(s){
  assert(isObj(s)&&s.type==='github'&&typeof s.repo==='string'&&/^[\w-]+\/[\w.-]+$/.test(s.repo)&&safePath(s.path),'Asset GitHub không hợp lệ.');
  assert(typeof (s.ref??'')==='string'&&(s.ref??'').length<=256,'Ref GitHub không hợp lệ.');
  assert(!s.sha||/^[a-f0-9]{40}$/i.test(s.sha),'Git blob SHA không hợp lệ.');
  contentURL(s.repo,s.ref??'',s.path);
  return {type:'github',repo:s.repo,ref:s.ref??'',path:s.path,...(s.sha?{sha:s.sha.toLowerCase()}:{}),...(Number.isSafeInteger(s.size)&&s.size>=0?{size:s.size}:{})};
}
function cleanPose(v){
  if(v==null)return {};
  assert(isObj(v)&&Object.keys(v).length<=2048,'Pose không hợp lệ.');
  const out={};
  for(const [k,b] of Object.entries(v)){assert(/^(0|[1-9]\d{0,4})$/.test(k)&&isObj(b)&&vec(b.p)&&vec(b.s)&&b.s.every(x=>x>0)&&Array.isArray(b.q)&&b.q.length===4&&b.q.every(number)&&Math.abs(Math.hypot(...b.q)-1)<.001,'Bone transform không hợp lệ.');out[k]={p:b.p.slice(),q:b.q.slice(),s:b.s.slice()}}
  return out;
}
function cleanMesh(edits){
  if(edits==null)return [];
  assert(Array.isArray(edits)&&edits.length<=256,'Mesh edits không hợp lệ.');
  let total=0;const parts=new Set();
  return edits.map(e=>{assert(isObj(e)&&Number.isInteger(e.part)&&e.part>=0&&!parts.has(e.part)&&Number.isInteger(e.count)&&e.count>0&&e.count<=2000000&&Array.isArray(e.d)&&e.d.length<=e.count,'Mesh không hợp lệ.');parts.add(e.part);total+=e.d.length;assert(total<=2000000,'Quá nhiều vertex chỉnh sửa.');const ids=new Set();return {part:e.part,count:e.count,d:e.d.map(row=>{assert(Array.isArray(row)&&row.length===4&&Number.isInteger(row[0])&&row[0]>=0&&row[0]<e.count&&!ids.has(row[0])&&row.slice(1).every(number),'Vertex delta không hợp lệ.');ids.add(row[0]);return row.slice()})}})
}
function cleanState(v){
  assert(isObj(v)&&vec(v.p)&&vec(v.r)&&vec(v.s)&&v.s.every(n=>n>0)&&v.s.every(n=>n<=1000),'Transform không hợp lệ.');
  assert(v.color==null||hex(v.color),'Màu không hợp lệ.');
  assert(v.opacity==null||number(v.opacity)&&v.opacity>=0&&v.opacity<=1,'Opacity không hợp lệ.');
  assert(v.glow==null||number(v.glow)&&v.glow>=0&&v.glow<=4,'Glow không hợp lệ.');
  return {p:v.p.slice(),r:v.r.slice(),s:v.s.slice(),color:v.color??null,opacity:v.opacity??1,glow:v.glow??0,clipName:typeof v.clipName==='string'?v.clipName.slice(0,200):null,pose:cleanPose(v.pose)};
}
function cleanCamera(v){assert(isObj(v)&&vec(v.p)&&vec(v.target)&&number(v.fov)&&v.fov>=10&&v.fov<=120,'Camera không hợp lệ.');return {p:v.p.slice(),target:v.target.slice(),fov:v.fov}}
function cleanKeys(keys,duration,fn){
  assert(Array.isArray(keys)&&keys.length<=1000,'Keyframe không hợp lệ.');
  return keys.map(k=>{assert(isObj(k)&&number(k.t)&&k.t>=0&&k.t<=60,'Mốc thời gian không hợp lệ.');return {t:k.t,v:fn(k.v)}}).sort((a,b)=>a.t-b.t).filter((k,i,a)=>i===a.length-1||a[i+1].t!==k.t);
}
function cleanAsset(a){
  assert(isObj(a)&&typeof a.name==='string'&&EXT.includes(a.ext),'Asset không hợp lệ.');
  const out={name:a.name.slice(0,500),ext:a.ext};
  if(a.source){out.source=cleanSource(a.source);assert(out.source.path.toLowerCase().endsWith('.'+a.ext),'Định dạng asset không khớp đường dẫn.')}
  else{assert(typeof a.data==='string'&&/^data:[^,]*;base64,/i.test(a.data)&&a.data.length<=MAX_ASSET*1.4,'Asset nhúng không hợp lệ.');out.data=a.data}
  if(typeof a.texture==='string')out.texture=a.texture;
  if(a.textureFilter==='nearest')out.textureFilter='nearest';
  if(isObj(a.textures))out.textures=Object.fromEntries(Object.entries(a.textures).filter(([k,v])=>typeof k==='string'&&typeof v==='string').slice(0,40));
  return out;
}
const depIds=a=>[a?.texture,...Object.values(a?.textures??{})].filter(Boolean);
export function collectAssetIds(objects,assets){
  const ids=new Set();
  function visit(k){
    if(!k||ids.has(k))return;
    assert(typeof k==='string'&&has(assets,k),'Thiếu asset '+String(k));
    ids.add(k);for(const d of depIds(assets[k]))visit(d);
  }
  for(const o of objects)visit(o.asset);
  return ids;
}
export function toProject(raw){
  const ids=collectAssetIds(raw.objects,raw.assets);
  const reduced=Object.fromEntries([...ids].map(k=>[k,cleanAsset(raw.assets[k])]));
  return validateProject({...raw,version:2,assets:reduced});
}
export function validateProject(p){
  assert(isObj(p)&&[1,2].includes(p.version)&&Array.isArray(p.objects)&&p.objects.length<=250&&isObj(p.assets)&&isObj(p.settings)&&number(p.duration)&&p.duration>=1&&p.duration<=60,'JSON không đúng định dạng Studio v1/v2.');
  assert(Object.keys(p.assets).length<=250,'Project quá nhiều asset.');
  const duration=p.duration, assets=Object.create(null);
  for(const [k,v] of Object.entries(p.assets)){assert(/^[\w.-]{1,120}$/.test(k),'ID asset không hợp lệ.');assets[k]=cleanAsset(v)}
  for(const a of Object.values(assets))for(const id of depIds(a))assert(has(assets,id)&&IMG.includes(assets[id].ext),'Texture không có hoặc sai định dạng.');
  const objects=p.objects.map((o,i)=>{
    assert(isObj(o)&&typeof o.name==='string'&&(o.asset?typeof o.asset==='string'&&has(assets,o.asset):PRIMITIVES.includes(o.kind)),'Đối tượng không hợp lệ.');
    return {uid:typeof o.uid==='string'?o.uid.slice(0,120):'object-'+i,kind:o.asset?assets[o.asset].ext:o.kind,name:o.name.slice(0,200),asset:o.asset||null,base:cleanState(o.base),keys:cleanKeys(o.keys,duration,cleanState),meshEdits:cleanMesh(o.meshEdits),clip:Number.isInteger(o.clip)&&o.clip>=0?o.clip:0,...(typeof o.clipName==='string'?{clipName:o.clipName.slice(0,200)}:{})};
  });
  const keys=cleanKeys(p.cameraKeys,duration,cleanCamera),s=p.settings;
  const settings={aspect:['9:16','16:9','1:1'].includes(s.aspect)?s.aspect:'9:16',background:hex(s.background)?s.background:'#263746',light:number(s.light)?Math.max(0,Math.min(5,s.light)):2.5,ambient:number(s.ambient)?Math.max(0,Math.min(3,s.ambient)):1.35,floor:s.floor!==false,grid:s.grid!==false};
  const markers=(Array.isArray(p.markers)?p.markers:[]).filter(m=>isObj(m)&&number(m.t)&&m.t>=0&&m.t<=duration&&typeof m.label==='string').slice(0,30).map(m=>({t:m.t,label:m.label.slice(0,70)})).sort((a,b)=>a.t-b.t);
  const result={version:2,name:typeof p.name==='string'?p.name.slice(0,150):'Creative',duration,settings,camera:cleanCamera(p.camera),cameraKeys:keys,markers,assets,objects};
  if(typeof p.notes==='string')result.notes=p.notes.slice(0,8000);
  return result;
}
export const referencedAssets=p=>Object.entries(p.assets).filter(([,a])=>!!a.source);
export const referencedRepos=p=>[...new Set(referencedAssets(p).map(([,a])=>a.source.repo))];
async function blobSHA(blob){
  const data=new Uint8Array(await blob.arrayBuffer()),hdr=new TextEncoder().encode('blob '+data.length+'\0'),bytes=new Uint8Array(hdr.length+data.length);bytes.set(hdr);bytes.set(data,hdr.length);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-1',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
}
export async function fetchProjectAsset(a,token,signal,request=githubRequest){
  const s=cleanSource(a.source);
  assert(!s.size||s.size<=MAX_ASSET,'Asset vượt 50 MB.');
  const blob=await request(contentURL(s.repo,s.ref,s.path),token,signal,true);
  assert(blob.size>0&&blob.size<=MAX_ASSET,'Asset rỗng hoặc vượt 50 MB.');
  assert(!(blob.size<1024&&(await blob.text()).startsWith('version https://git-lfs.github.com/spec/v1')),'Git LFS chưa hỗ trợ.');
  if(s.sha)assert(await blobSHA(blob)===s.sha,'Asset đã thay đổi hoặc không khớp Git SHA: '+a.name);
  return new Blob([blob],{type:MIME[a.ext]});
}
function dataURL(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Không đọc được asset'));reader.readAsDataURL(blob)})}
export async function hydrateAssets(p,token,signal,progress=()=>{},request=githubRequest,encode=dataURL){
  const ids=collectAssetIds(p.objects,p.assets),assets=Object.create(null);
  let total=0,n=0;
  // Fetch only referenced files, and never reset the user's scene until hydration succeeds.
  for(const id of ids){
    const a=p.assets[id];progress(++n,ids.size,a.name);
    if(!a.source){assets[id]={...a};continue}
    const blob=await fetchProjectAsset(a,token,signal,request);
    total+=blob.size;assert(total<=MAX_TOTAL,'Tổng asset GitHub vượt 100 MB.');
    assets[id]={...a,data:await encode(blob)};
  }
  return assets;
}
