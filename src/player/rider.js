import * as T from 'three'
import {scene,renderer} from '../core/view'
const V=(...a)=>new T.Vector3(...a)
function group(parent,x=0,y=0,z=0){
const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
function mat(color,opts={}){return new T.MeshStandardMaterial({color,roughness:.78,...opts})}
const shell=mat(0x141d2a,{roughness:.32}),rubber=mat(0x10131c),edge=mat(0xa6c0c6,{metalness:.65}),cyan=mat(0x03e3da),trim=mat(0xf14a27),pants=mat(0x202c40)
const cloth=document.createElement('canvas');cloth.width=cloth.height=1024
const c=cloth.getContext('2d')
for(let i=0;i<2;i++){
for(let j=0;j<8;j++){
c.fillStyle=['#182b4b','#ff3521','#ee5432','#172c49','#ede2da','#185677','#fd5423','#b6271a'][j];c.fillRect(j*128,0,128,1024)
c.fillStyle='#061127';c.fillRect(j*128,0,12,1024);c.fillRect(j*128+88,0,4,1024)
}
c.rotate(Math.PI/2);c.translate(0,-1024);c.globalAlpha=.46
}
c.globalAlpha=.15;c.fillStyle='#fff'
for(let x=0;x<1024;x+=4)c.fillRect(x,0,1,1024)
const plaid=new T.CanvasTexture(cloth);plaid.colorSpace=T.SRGBColorSpace;plaid.anisotropy=renderer.capabilities.getMaxAnisotropy()
const coat=mat(0xffffff,{map:plaid,bumpMap:plaid,bumpScale:.0015})
function mesh(p,g,m,x=0,y=0,z=0){
const a=new T.Mesh(g,m);p.add(a);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;return a
}
function oval(p,m,x,y,z,w,l,b){
const a=mesh(p,new T.SphereGeometry(1,24,16),m,x,y,z);a.scale.set(w,l,b);return a
}
// Cross sections along a bone. Fold phase varies around the fabric.
function cut(parent,m,profile,depth=1,fold=.006){
const pts=[],uv=[],idx=[],N=28
profile.forEach(([y,r],i)=>{
for(let j=0;j<=N;j++){
const a=j*Math.PI*2/N,rad=r+fold*Math.sin(2.4*i+2*Math.cos(a*3+i*.3))
pts.push(Math.sin(a)*rad,y+fold*Math.sin(a*4+i),-Math.cos(a)*rad*depth)
uv.push(j/N,i/(profile.length-1))
if(i&&j){const k=i*(N+1)+j;idx.push(k-N-2,k-N-1,k,k-N-2,k,k-1)}
}})
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx.reverse());g.computeVertexNormals()
return mesh(parent,g,m)
}
export const rider=group(scene),axis=group(rider,0,.62),rig=group(axis,0,-.62)
const deck=new T.BoxGeometry(1.64,.032,.315,64,1,16),pos=deck.attributes.position
for(let i=0;i<pos.count;i++){
const x=pos.getX(i),z=pos.getZ(i),t=Math.abs(x)
pos.setXYZ(i,x-Math.sign(x)*Math.max(0,t-.65)**2*4*(z/.158)**2,pos.getY(i)+Math.max(0,t-.55)**2*1.65,z*(.88+.23*t))
}
deck.computeVertexNormals()
mesh(rig,deck,cyan,0,.03)
const rail=mesh(rig,deck,edge,0,.019);rail.scale.set(1.003,.36,1.01)
const hips=group(rig),chest=group(hips),head=group(chest,0,.665,-.018)
oval(hips,pants,0,.015,0,.235,.145,.164)
cut(chest,coat,[[-.055,.02],[-.045,.24],[0,.253],[.059,.234],[.12,.243],[.16,.22],[.245,.23],[.33,.236],[.44,.259],[.51,.255],[.56,.198],[.6,.126],[.61,.01]],.72,.009)
cut(chest,rubber,[[-.05,.247],[-.026,.251]],.72,0)
oval(chest,coat,0,.54,.106,.192,.117,.127)
oval(head,rubber,0,.008,0,.116,.172,.12)
oval(head,shell,0,.11,0,.149,.153,.158)
oval(head,trim,0,.077,0,.152,.024,.16)
oval(head,mat(0xff9e4f,{roughness:.1,metalness:.45}),0,.064,-.096,.15,.063,.096)
function segment(m,r){
return cut(rig,m,[[-.05,.01],[0,r*.86],[.1,r],[.27,r*.96],[.44,r*1.02],[.64,r*.93],[.71,r],[.91,r*.81],[1,r*.72],[1.04,.01]],.96,.005)
}
function span(b,p,q){
const delta=q.clone().sub(p);b.position.copy(p);b.scale.y=delta.length();b.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize())
}
const sides=[-1,1].map(side=>{
const foot=group(rig,side*.286,.055,0);foot.rotation.y=-side*.33
oval(foot,rubber,0,.074,-.039,.094,.084,.173)
oval(foot,shell,0,.144,.032,.089,.142,.093)
for(const y of [.04,.111])mesh(foot,new T.BoxGeometry(.202,.032,.138),rubber,0,y,-.021)
mesh(foot,new T.BoxGeometry(.18,.21,.03),shell,0,.116,.12).rotation.x=.18
mesh(foot,new T.BoxGeometry(.036,.038,.075),edge,side*.1,.114,-.013)
return {side,thigh:segment(pants,.123),shin:segment(pants,.108),arm:segment(coat,.087),fore:segment(coat,.078),hand:oval(rig,rubber,0,0,0,.062,.095,.075)}
})
let grab=0,squat=0,lean=0
export function pose(s,dt=.016){
const k=1-Math.exp(-16*dt)
lean+=(s.turn-lean)*k
grab+=((s.grab?1:0)-grab)*k
squat+=((s.charge*.14+grab*.17+Math.min(1,s.air*3)*.06+Math.max(0,(s.landAt||0)-s.t)*.6)-squat)*k
const down=Math.min(1,s.fall*4,Math.max(0,1.2-s.fall)*5)
rider.position.set(s.x,s.y+.008,-s.d)
rider.rotation.set(s.pitch,0,s.bank,'ZXY')
axis.rotation.set(s.flip,(s.switch?-1:1)*-.96-lean*.57+s.spin,-lean*.09,'YXZ')
hips.position.set(lean*.092,.652-squat-.055*Math.abs(lean)-down*.33,.117)
chest.rotation.set(-.31-grab*.65-s.charge*.31,s.switch?-.73:.73,-lean*.41-down*1.25,'ZXY')
head.rotation.set(.19+grab*.48,s.switch?-.43:.43,lean*.12)
for(const {side:a,thigh,shin,arm,fore,hand} of sides){
const hip=hips.position.clone().add(V(a*.122,0,0)),ankle=V(a*.286,.205,.02)
const knee=hip.clone().lerp(ankle,.5).add(V(a*.088+lean*.056,.013,-.238-squat*.43))
span(thigh,hip,knee);span(shin,knee,ankle)
const shoulder=V(a*.207,.489,.002).applyQuaternion(chest.quaternion).add(hips.position)
const reach=a<0?grab:0
const glove=shoulder.clone().add(V(a*(.28+Math.abs(lean)*.18),-.481+a*lean*.21,-.103+.1*Math.sin(s.t*3+a))).lerp(V(-.47,.077,-.12),reach)
if(!reach)glove.applyAxisAngle(V(0,1,0),s.switch?-.33:.33);const elbow=shoulder.clone().lerp(glove,.51).add(V(.067*a,.011,.115))
span(arm,shoulder,elbow);span(fore,elbow,glove);hand.position.copy(glove)
}
}
