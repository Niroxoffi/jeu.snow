import * as T from "three";
import { scene, renderer } from "../core/view";
scene.fog = new T.FogExp2(0xb7c9dc, 0.004);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
export const light = new T.DirectionalLight(0xffdfb4, 3.2);
light.castShadow = true;
Object.assign(light.shadow.camera, {
  left: -36,
  right: 36,
  top: 36,
  bottom: -36,
  near: 1,
  far: 170,
});
light.shadow.mapSize.set(1024, 1024);
light.shadow.normalBias = 0.035;
scene.add(light, light.target, new T.HemisphereLight(0xc0d9ff, 0x69769c, 1.52));
export const sky = new T.Mesh(
  new T.SphereGeometry(1600, 48, 32),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 v;
float hash(vec2 p){return fract(sin(dot(mod(p,413.),vec2(41.3,289.1)))*43758.54);}
float noise(vec2 p){
vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
float ridge(vec2 p){
float n=0.,w=.5;
for(int i=0;i<7;i++){n+=w*abs(noise(p)-.5);p=mat2(1.7,-1.2,1.2,1.7)*p+13.;w*=.54;}
return n;}
void main(){
vec3 ray=normalize(v);
vec2 p=vec2(atan(ray.x,-ray.z),asin(ray.y)+.17);
float sun=length(p-vec2(-.61,.12));
vec3 haze=vec3(.87,.86,.83);
vec3 col=mix(haze,vec3(.31,.56,.81),smoothstep(.01,.47,p.y));
col+=.09*noise(p*vec2(6,60))+vec3(1.,.68,.34)*.24*exp(-sun*4.);
for(int i=0;i<4;i++){
float f=float(i);
vec2 q=p*vec2(6.,1.3)+f*38.;
q.x+=.09*sin(q.y*4.)+.025*noise(q*4.);
float n=ridge(q);
float peak=max(0.,.19-abs(p.x+.12)*.92);
float y=.015-.079*f+(.32-n)*.45+(i==1?peak:0.)+.075*sin(p.x*8.+f*4.);
if(p.y<y){
float s=(ridge(q+vec2(.007,0))-n)*14.;
float snow=smoothstep(-.27,.14,s+.27-2.6*(y-p.y)-.23*noise(q*45.));
vec3 rock=mix(vec3(.13,.19,.28),vec3(.54,.51,.5),smoothstep(.0,.48,s));
vec3 ice=mix(vec3(.52,.63,.77),vec3(1.,.95,.85),smoothstep(-.04,.42,s));
col=mix(mix(rock,ice,snow),vec3(.72,.79,.87),clamp(.39-.12*f+1.9*(y-p.y),.1,.94));
}}
col+=vec3(1.,.77,.5)*.49*exp(-sun*7.);
gl_FragColor=vec4(col,1.);}`,
  }),
);
scene.add(sky);
export function illuminate(x, y, d) {
  sky.position.set(x, y, -d);
  light.position.set(x - 60, y + 30, -d - 38);
  light.target.position.set(x, y - 4, -d - 14);
}
illuminate(0, 0, 0);
// Cache the static skyline once on the GPU. The camera always looks downhill.
const target = new T.WebGLRenderTarget(2048, 1024, { depthBuffer: false });
const quad = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    vertexShader:
      "varying vec3 v;void main(){v=vec3(position.xy*vec2(2.6,1.6),-1.);gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: sky.material.fragmentShader,
  }),
);
renderer.setRenderTarget(target);
renderer.render(quad, new T.OrthographicCamera(-1, 1, 1, -1, 0, 2));
renderer.setRenderTarget(null);
quad.geometry.dispose();
quad.material.dispose();
sky.material.uniforms = { panorama: { value: target.texture } };
sky.material.fragmentShader =
  "varying vec3 v;uniform sampler2D panorama;void main(){gl_FragColor=texture2D(panorama,clamp(.5+v.xy/max(1.,-v.z)/vec2(5.2,3.2),0.,1.));gl_FragColor.rgb=pow(gl_FragColor.rgb,vec3(2.2));\n#include <colorspace_fragment>\n}";
