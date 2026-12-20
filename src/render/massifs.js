import * as T from 'three'
import {scene} from '../core/view'
const {abs,floor,sin,max,min,exp}=Math
function hash(x,z){
let n=Math.imul(x,1597334677)^Math.imul(z,3812015801)
n=Math.imul(n^(n>>>16),0x45d9f3b)
return ((n^(n>>>16))>>>0)/4294967296
}
function noise(x,z){
const i=floor(x),j=floor(z),u=x-i,v=z-j
return (1-v)*((1-u)*hash(i,j)+u*hash(i+1,j))+v*((1-u)*hash(i,j+1)+u*hash(i+1,j+1))
}
export const mountains=new T.Group()
scene.add(mountains)
for(let layer=0;layer<3;layer++){
const radius=[1150,770,435][layer],nx=layer===1?600:310,nz=layer===1?132:64
const g=new T.PlaneGeometry(1,1,nx,nz),p=g.attributes.position
for(let i=0;i<p.count;i++){
const x=p.getX(i)*3,z=p.getY(i)*.56,off=layer*71
const a=x+.034*sin(z*23+x*12)+.042*noise(x*19,z*17)
let r=0,amp=.068
for(let f=5;f<250;f*=2.13){
r+=amp*(.48-abs(noise(a*f+off,z*f*.86)*2-1))
amp*=.54
}
const crest=abs(z+.032*sin(9*x+layer))
const peak=max(0,.224-abs(x+.185+.24*z)*.89-abs(z)*.44)
const altitude=[-.176,-.25,-.345][layer]+(layer===1?peak:0)+.039*sin(16*x+off)+.023*sin(37*x+off)-crest*.73+1.35*r+(layer===2?.135*min(1,abs(x)*1.6):0)
p.setXYZ(i,x*radius,altitude*radius,-radius*(1+z))
}
g.computeVertexNormals()
const normal=g.attributes.normal,colors=[]
const shade=new T.Color(0x7793b3),lit=new T.Color(0xffefd7),rock=new T.Color(0x34455c),mist=new T.Color(0xb4c7df)
for(let i=0;i<p.count;i++){
const light=-normal.getX(i)*.83+normal.getY(i)*.43-normal.getZ(i)*.24
const snow=T.MathUtils.smoothstep(normal.getY(i)+.12*hash(i,layer),.47,.84)
const color=rock.clone().multiplyScalar(.73+max(0,light)).lerp(shade.clone().lerp(lit,T.MathUtils.smoothstep(light,-.12,.64)),snow)
color.lerp(mist,min(.83,[.47,.12,.19][layer]+max(0,-p.getY(i)/radius-.12)*1.6))
colors.push(...color.toArray())
}
g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide}))
mountains.add(m)
}
