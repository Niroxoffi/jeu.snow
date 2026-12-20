import * as T from 'three'
import {scene,camera} from '../core/view'
import {terrain} from '../terrain/slope'
terrain()
camera.position.set(0,2.7,3)
camera.rotation.x=-.35
scene.add(new T.HemisphereLight(0xdaebff,0xffffff,1.7))
const sun=new T.DirectionalLight(0xffebce,2)
sun.position.set(-5,4,-2)
scene.add(sun)
