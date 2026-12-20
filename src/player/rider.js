import * as T from 'three'
import {scene} from '../core/view'
import {h} from '../terrain/slope'
export const rider=new T.Group()
scene.add(rider)
const canvas=document.createElement('canvas')
canvas.width=canvas.height=256
const ctx=canvas.getContext('2d')
for(let i=0;i<2;i++){
for(let j=0;j<8;j++){
ctx.fillStyle=['#ff1005','#172449','#f16b37','#162441','#ff4030','#146084','#c93227','#141a34'][j]
ctx.fillRect(32*j,0,32,256)
ctx.fillStyle='#141629';ctx.fillRect(32*j,0,3,256)
}
ctx.rotate(Math.PI/2);ctx.translate(0,-256);ctx.globalAlpha=.54
}
const coat=new T.MeshStandardMaterial({map:new T.CanvasTexture(canvas)})
const dark=new T.MeshStandardMaterial({color:0x202533}),black=new T.MeshStandardMaterial({color:0x10131a})
function part(parent,material,x,y,z,w,l,b,geo=new T.SphereGeometry(1,18,14)){
const o=new T.Mesh(geo,material)
o.position.set(x,y,z);o.scale.set(w,l,b);o.castShadow=true;parent.add(o);return o
}
const board=part(rider,new T.MeshStandardMaterial({color:0x00e3dd}),0,.043,0,.81,.032,.168)
for(const s of [-1,1]){
part(rider,board.material,s*.69,.066,0,.15,.025,.13).rotation.z=s*.24
part(rider,black,s*.28,.154,0,.115,.118,.185)
part(rider,dark,s*.29,.325,-.08,.114,.24,.124).rotation.x=-.5
part(rider,dark,s*.21,.55,-.037,.136,.26,.14).rotation.set(.98,0,-s*.44)
}
const body=new T.Group()
body.position.set(0,.63,.084);rider.add(body)
part(body,dark,0,0,0,.265,.162,.183)
part(body,coat,0,.305,0,.277,.399,.205,new T.CapsuleGeometry(.86,.64,6,20))
part(body,coat,0,.64,.07,.224,.128,.176)
part(body,black,0,.796,0,.166,.183,.163)
part(body,new T.MeshStandardMaterial({color:0xff6935,metalness:.45}),0,.793,-.08,.172,.074,.122)
const arms=[-1,1].map(s=>{
const a=new T.Group();body.add(a);a.position.set(.212*s,.496,0)
part(a,coat,0,-.158,0,.096,.222,.103)
part(a,coat,0,-.433,-.058,.09,.19,.09).rotation.x=.29
part(a,black,0,-.62,-.116,.074,.117,.075)
return a
})
export function pose({x,d,y,switch:reverse,turn=0,spin=0,flip=0,grab=false,charge=0,fall=0}){
rider.position.set(x,y+.035,-d)
rider.rotation.set(Math.atan((h(x,d+1)-h(x,d-1))/2)+flip,(reverse?-.76:.76)-turn*.8+spin,-.12*turn+Math.min(1,fall*4)*1.5,'XYZ')
body.rotation.set(-.31-charge*.43-(grab?.75:0),-.59,-turn*.43)
arms.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(.59+Math.abs(turn)*.48)+turn*.34;a.rotation.x=grab?.24:-.47+.25*Math.sin(d*.18+i)})
}
pose({x:0,d:0,y:h(0,0)})
