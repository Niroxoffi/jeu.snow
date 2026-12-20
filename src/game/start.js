import * as T from 'three'
import {scene,camera} from '../core/view'
import {terrain} from '../terrain/slope'
terrain()
camera.position.set(0,2.7,3)
camera.rotation.x=-.35
import '../render/sky'
import '../terrain/decor'
import '../player/rider'
