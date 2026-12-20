import * as T from 'three'
import {scene} from '../core/view'
export const sections=['North Face','The Gully','Wind Lip','Rock Step','Glades','Powder Bowl'],length=1248
const {sin,cos,exp,abs,max}=Math
export const center=d=>6*sin(d*.025)
export function h(x,d){
const a=x-center(d),bank=max(0,abs(a)-9)
let y=-.34*d+2*sin(.048*d)+.32*sin(x*.34+d*.12)+.19*cos(.72*x-.28*d)+.5*cos(.3*x+.07*d)
y+=bank*bank*(.0008+.004*exp(-(((d-320)/106)**2))+.0006*sin(.04*d)**2)+bank*.05*sin(x*.21+d*.13)
for(const lip of [146,370,526,730,933,1130])if(abs(d-lip)<32)y+=(lip===526?7:3)*exp(-(((d-lip)/10)**2))
return y
}
export function terrain(){
const snow=new T.MeshStandardMaterial({color:0xfff9f1,roughness:.89})
snow.onBeforeCompile=s=>{
s.vertexShader='varying vec3 ground;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nground=position;')
s.fragmentShader='varying vec3 ground;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float grain=fract(sin(dot(floor(ground.xz*105.),vec2(12.9898,78.233)))*43758.);
diffuseColor.rgb*=.95+.012*sin(ground.x*8.+sin(ground.z*2.))+.11*grain+step(.996,grain)*.6;`)
}
for(let z=-64;z<1370;z+=64){
const g=new T.PlaneGeometry(144,64,144,64).rotateX(-Math.PI/2),p=g.attributes.position
for(let i=0;i<p.count;i++)p.setY(i,h(p.getX(i),z+32-p.getZ(i)))
g.computeVertexNormals()
const m=new T.Mesh(g,snow)
m.position.z=-z-32;m.receiveShadow=true;scene.add(m)
}
}
