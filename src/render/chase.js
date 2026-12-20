import * as T from 'three'
import {scene,camera} from '../core/view'
import {h} from '../terrain/slope'
const count=380,trail=new T.BufferGeometry(),dust=new T.BufferGeometry()
for(const g of [trail,dust]){g.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));g.setDrawRange(0,0)}
const line=new T.LineSegments(trail,new T.LineBasicMaterial({color:0x7288a3,transparent:true,opacity:.6}))
const powder=new T.Points(dust,new T.PointsMaterial({color:0xffffff,size:.09,transparent:true,opacity:.62,depthWrite:false}))
line.frustumCulled=powder.frustumCulled=false
scene.add(line,powder)
let index=0,n=0,prev
export function chase(s,dt){
const {x,y,d,v,turn}=s,a=1-Math.exp(-7*dt)
const back=4.45+.036*v+Math.min(s.air,1)
if(!prev||prev.d>d||d===0){camera.position.set(x,y+2.35,back-d);prev=null;index=n=0;trail.setDrawRange(0,0);dust.setDrawRange(0,0)}
const c=camera.position
c.x+=(x-turn*.35-c.x)*a
c.z=back-d
c.y=Math.max(h(c.x,d-back)+.85,T.MathUtils.lerp(c.y,y+2.32+.039*v,a))
camera.rotation.set(-.263-.055*Math.min(1,s.air),-.048*turn,-turn*.029)
camera.fov=55+v*.29;camera.updateProjectionMatrix()
if(!dt)return
const t=trail.attributes.position,p=dust.attributes.position
if(!s.air&&prev&&!prev.air){
t.setXYZ(index,prev.x,prev.y+.035,-prev.d)
t.setXYZ(index+1,x,y+.035,-d)
index=(index+2)%count
trail.setDrawRange(0,Math.max(index,trail.drawRange.count));t.needsUpdate=true
}
for(let i=0;i<dust.drawRange.count;i++)p.setY(i,p.getY(i)+dt*.7)
if(!s.air)for(let i=0;i<(prev?.air?72:4+Math.abs(turn)*14);i++){
const spread=Math.random()*(.28+Math.abs(turn)*.7)
p.setXYZ(n,x+(Math.random()-.5)*spread-turn*spread,y+Math.random()*spread*.6,-d+Math.random()*.55)
n=(n+1)%count
dust.setDrawRange(0,Math.max(n,dust.drawRange.count))
}
p.needsUpdate=true
prev={x,y,d,air:s.air}
}
