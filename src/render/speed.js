import { shadows } from "./cascades";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import * as T from "three";
import { renderer, scene, camera } from "../core/view";
import { tier } from "../core/quality";
const target = new T.WebGLRenderTarget(1, 1, { samples: 2 });
const aa = new SMAAPass(),
  clean = new T.WebGLRenderTarget(1, 1);
const lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const screen = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    uniforms: { frame: { value: target.texture }, amount: { value: 0 } },
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `uniform sampler2D frame;
uniform float amount;
varying vec2 v;
void main(){
vec2 p=v-.5;
vec2 delta=p*amount*smoothstep(.22,.62,length(p));
vec3 c=vec3(0.);
for(int i=0;i<6;i++)c+=texture2D(frame,v-delta*float(i)).rgb;
c/=6.;vec2 px=1./vec2(textureSize(frame,0));vec3 bloom=vec3(0.);for(int j=0;j<4;j++){float a=1.57*float(j);bloom+=texture2D(frame,v+px*vec2(cos(a),sin(a))*5.).rgb;}c+=.07*max(bloom*.25-.68,0.);c=mix(c,c*vec3(1.035,1.,.952),smoothstep(.38,.9,c.r));c=c*(1.15+.09*c)/(1.+.25*c);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`,
  }),
);
export function draw(s) {
  shadows(tier >= 3);
  if (tier < 2) {
    renderer.render(scene, camera);
    return;
  }
  target.setSize(renderer.domElement.width, renderer.domElement.height);
  screen.material.uniforms.amount.value = Math.max(0, s.v - 25) * 0.00072;
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  if (tier >= 3) {
    if (clean.width !== target.width || clean.height !== target.height) {
      clean.setSize(target.width, target.height);
      aa.setSize(target.width, target.height);
    }
    aa.render(renderer, clean, target);
    screen.material.uniforms.frame.value = clean.texture;
  } else screen.material.uniforms.frame.value = target.texture;
  renderer.setRenderTarget(null);
  renderer.render(screen, lens);
}
