import * as T from "three";
import { renderer, scene, camera } from "../core/view";
import { tier } from "../core/quality";
const target = new T.WebGLRenderTarget(1, 1, { samples: 2 });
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
gl_FragColor=vec4(c/6.,1.);
#include <colorspace_fragment>
}`,
  }),
);
export function draw(s) {
  if (tier < 2 || s.v < 25) {
    renderer.render(scene, camera);
    return;
  }
  target.setSize(renderer.domElement.width, renderer.domElement.height);
  screen.material.uniforms.amount.value = (s.v - 25) * 0.00072;
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  renderer.render(screen, lens);
}
