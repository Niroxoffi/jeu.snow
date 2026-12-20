import * as T from "three";
import { renderer } from "../core/view";
export function grain(size, scale) {
  const data = new Uint8Array(size * size * 4);
  let seed = 21;
  for (let i = 0; i < data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    data[i] = 128 + (seed >> 25);
    data[i + 1] = 96 + ((seed >> 13) & 63);
    data[i + 2] = 240;
    data[i + 3] = 255;
  }
  const tex = new T.DataTexture(data, size, size);
  tex.generateMipmaps = true;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.setScalar(scale);
  tex.needsUpdate = true;
  return tex;
}
