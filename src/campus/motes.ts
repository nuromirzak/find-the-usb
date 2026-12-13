import * as T from 'three'
import { randomSource, rise } from './kit'
import type { Palette } from './palette'
import { sunShader } from './sun'

// Dust is fixed to the air in each room. A slight circulating current
// carries individual specks into and out of the projected window openings.
export function dustInLight(scene: T.Scene, palette: Palette) {
  const rng = randomSource(795269)
  const positions: number[] = []
  const params: number[] = []
  for (let i = 0; i < 20480; i++) {
    positions.push(112.8 * rng() - 56.4, (i % 2) * rise + 0.2 + 2.9 * rng(), 37.17 - 8.1 * rng())
    params.push(6.28 * rng(), 0.41 + rng() * 0.59, rng() ** 2)
  }
  const dust = new T.BufferGeometry()
  dust.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  dust.setAttribute('grain', new T.Float32BufferAttribute(params, 3))
  const elapsed = { value: 0 }
  const light = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    blending: T.AdditiveBlending,
    uniforms: {
      lowSun: palette.lowSun,
      southDepth: { value: palette.southDepth },
      elapsed,
      day: palette.daylight,
    },
    vertexShader:
      sunShader +
      /* glsl */ `
     attribute vec3 grain;
     uniform float elapsed;
     uniform vec4 day;
     varying float energy;
     void main(){
       float phase=elapsed*.51*grain.y+grain.x;
       vec3 p=position+vec3(.38*sin(.72*phase+position.z)+.025*sin(3.9*phase),.15*sin(phase*1.34)+.018*cos(phase*3.),.214*cos(phase*.61));
       vec4 view=modelViewMatrix*vec4(p,1.);
       gl_Position=projectionMatrix*view;
       gl_PointSize=1.;
       energy=0.;
       if(view.z>-.25 || view.z< -9.8) return;
       float v=transmission(p,day.y);
       float distance=length(view.xyz);
       float focus=smoothstep(.23,1.16,distance)*(1.-smoothstep(3.6,9.8,distance));
       float catching=.68+.32*sin(phase*4.6);
       energy=v*focus*day.y*(.09+.23*grain.z)*catching;
       gl_PointSize=clamp(projectionMatrix[1][1]*(1.54+grain.z*2.4)/distance,1.7,5.5);
     }`,
    fragmentShader: /* glsl */ `
     varying float energy;
     void main(){
       float r=length(gl_PointCoord-.5);
       float halo=1.-smoothstep(.03,.5,r);
       gl_FragColor=vec4(1.,.86,.64,energy*halo);
       #include <colorspace_fragment>
     }`,
  })
  const cloud = new T.Points(dust, light)
  cloud.renderOrder = 6
  scene.add(cloud)
  return (dt: number, eye: T.Vector3, enabled: boolean) => {
    elapsed.value += dt
    cloud.visible = enabled && palette.daylight.value.y > 0 && eye.z > 19 && eye.z < 42.5
  }
}
