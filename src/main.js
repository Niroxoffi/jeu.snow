import {scene,camera,renderer} from './core/view'
let last=performance.now()
renderer.setAnimationLoop(now=>{
const dt=Math.min(.08,(now-last)/1000)
last=now
renderer.render(scene,camera)
document.querySelector('#load')?.remove()
})
import './game/start'
