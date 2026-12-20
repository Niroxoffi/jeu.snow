import {scene,camera,renderer} from './core/view'
let last=performance.now()
renderer.setAnimationLoop(now=>{
const dt=Math.min(.08,(now-last)/1000)
last=now
adapt(dt);frame(dt);renderer.render(scene,camera)
document.querySelector('#load')?.remove()
})
import './game/start'
import {frame} from './game/session'
import {adapt} from './core/quality'
