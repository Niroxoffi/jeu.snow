import {camera} from '../core/view'
import {controls,read} from '../core/input'
import {fresh,step} from '../physics/run'
import {pose} from '../player/rider'
import {illuminate} from '../render/sky'
export let s=fresh(),mode='run'
controls(code=>{
if(code==='KeyR'){s=fresh();mode='run'}
if(code==='Escape')mode=mode==='pause'?'run':mode==='run'?'pause':mode
if(code==='blur'&&mode==='run')mode='pause'
})
function event(name,value){
if(name==='crash')Object.assign(s,{fall:1.2,v:0,vx:0,air:0,vy:0})
if(name==='finish')mode='end'
}
let rest=0
export function frame(dt){
const k=read()
rest+=dt
while(rest>=1/120){
if(mode==='run')step(s,k,1/120,event)
rest-=1/120
}
pose(s);illuminate(s.x,s.y,s.d)
camera.position.set(s.x,s.y+2.25,4.2-s.d)
camera.rotation.x=-.26
}
