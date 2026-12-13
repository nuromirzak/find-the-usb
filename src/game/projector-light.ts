import * as T from 'three'
import { painted, sequence } from '../materials'
import { part } from '../objects'
import { lens, picture } from './projector-layout'

const depth = lens.z - picture.z - 0.018
const drop = lens.y - picture.y
const pupil = new T.Vector2(0.045, 0.028)
const spread = new T.Vector2(picture.w / 2, picture.h / 2).sub(pupil).multiplyScalar(1 / depth)

// Render only the far side of the frustum. Clip the eye ray against all
// six planes in a coordinate system aligned with the falling beam. This
// keeps the edge soft, even when the player walks through the projection.
function shaft(map: T.Texture) {
  const volume = new T.BoxGeometry(2, 2, 1)
  const vertices = volume.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    const t = 0.5 - vertices.getZ(i)
    vertices.setXYZ(
      i,
      vertices.getX(i) * (pupil.x + depth * t * spread.x),
      vertices.getY(i) * (pupil.y + depth * t * spread.y) - drop * t,
      -depth * t,
    )
  }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.BackSide,
    uniforms: {
      film: { value: map },
      size: { value: pupil },
      growth: { value: spread },
      lengthM: { value: depth },
      slope: { value: drop / depth },
      intensity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec3 edge;
      varying vec3 eye;
      uniform float slope;
      vec3 aligned(vec3 p){return vec3(p.x,p.y-p.z*slope,-p.z);}
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        eye=aligned(position-view.xyz*mat3(modelViewMatrix));
        edge=aligned(position);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 edge;
      varying vec3 eye;
      uniform sampler2D film;
      uniform vec2 size;
      uniform vec2 growth;
      uniform float lengthM;
      uniform float intensity;
      float limitRay(float extent, float delta){
        if(delta<.00001)return 100.;
        return max(0.,extent/delta);
      }
      void main(){
        vec3 diff=edge-eye;
        float span=length(diff);
        vec3 ray=diff/max(.0001,span);
        vec2 side=size+growth*edge.z;
        vec2 rate=growth*ray.z;
        span=min(span,limitRay(side.x-edge.x,rate.x-ray.x));
        span=min(span,limitRay(side.x+edge.x,rate.x+ray.x));
        span=min(span,limitRay(side.y-edge.y,rate.y-ray.y));
        span=min(span,limitRay(side.y+edge.y,rate.y+ray.y));
        span=min(span,limitRay(edge.z,ray.z));
        span=min(span,limitRay(lengthM-edge.z,-ray.z));
        if(span<.001)discard;
        vec3 colour=vec3(0.);
        for(int i=0;i<8;i++){
          vec3 p=edge-ray*(float(i)+.5)*span*.125;
          vec2 uv=p.xy/(size+p.z*growth);
          float feather=1.-smoothstep(.85,1.,max(abs(uv.x),abs(uv.y)));
          vec3 filmLight=texture2D(film,uv*.5+.5).rgb;
          float glow=1./(1.+p.z*.49);
          colour+=(vec3(.76,.49,.22)+.84*filmLight)*glow*feather;
        }
        float angle=1.-.94*smoothstep(.55,1.,ray.z);
        gl_FragColor=vec4(colour*.125,angle*span*.104*intensity);
        #include <colorspace_fragment>
      }`,
  })
  return new T.Mesh(volume, material)
}

function motes() {
  const random = sequence(17398)
  const cloud = new T.BufferGeometry()
  const xyz: number[] = [],
    attributes: number[] = []
  for (let i = 0; i < 787; i++) {
    const t = random() ** 0.71
    const w = pupil.x + depth * t * spread.x
    const h = pupil.y + depth * t * spread.y
    xyz.push((random() - 0.5) * w * 1.83, (random() - 0.5) * h * 1.83 - t * drop, -t * depth)
    attributes.push(random() * Math.PI * 2, random(), random())
  }
  cloud.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  cloud.setAttribute('seed', new T.Float32BufferAttribute(attributes, 3))
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { seconds: { value: 0 }, intensity: { value: 0 } },
    vertexShader: /* glsl */ `
      uniform float seconds;
      attribute vec3 seed;
      varying float energy;
      void main() {
        float theta=seed.x+seconds*(.27+.34*seed.y);
        vec3 pos=position+min(1.,abs(position.z)*.4)*vec3(.135*sin(theta),.12*cos(theta*1.37),.206*sin(theta*.81));
        vec4 p=modelViewMatrix*vec4(pos,1.);
        energy=(.58+.4*sin(theta*3.1))*(.07+.78*seed.z*seed.z)*smoothstep(.12,.95,-p.z);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp((8.+7.*seed.y)/max(.5,-p.z),1.,4.1);
      }`,
    fragmentShader: /* glsl */ `
      varying float energy;
      uniform float intensity;
      void main() {
        vec2 d=gl_PointCoord*2.-1.;
        float fade=max(0.,1.-dot(d,d));
        gl_FragColor=vec4(1.,.748,.417,fade*energy*intensity);
        #include <colorspace_fragment>
      }`,
  })
  return new T.Points(cloud, material)
}

export function projectionLight(root: T.Group, map: T.Texture) {
  const rig = part(root)
  const source = part(rig, lens.x, lens.y, lens.z)
  const cone = shaft(map)
  const dust = motes()
  source.add(cone, dust)
  const glass = new T.Mesh(
    new T.CircleGeometry(0.08, 28),
    new T.MeshBasicMaterial({ color: 0xffedbf, toneMapped: false }),
  )
  glass.rotation.y = Math.PI
  source.add(glass)
  const halo = painted(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#fffaff')
    g.addColorStop(0.13, '#ffdfa1c8')
    g.addColorStop(0.32, '#ff985844')
    g.addColorStop(0.63, '#ff8c3711')
    g.addColorStop(1, '#ff843700')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  })
  const flare = new T.Sprite(
    new T.SpriteMaterial({ map: halo, transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
  )
  flare.scale.setScalar(1.073)
  flare.position.z = -0.054
  source.add(flare)
  // A lens should only flare when viewed from the illuminated side.
  const towardEye = new T.Vector3()
  const aperturePosition = new T.Vector3()
  let flareEnergy = 0
  flare.onBeforeRender = (_renderer, _scene, camera) => {
    camera.getWorldPosition(towardEye)
    source.getWorldPosition(aperturePosition)
    towardEye.sub(aperturePosition).normalize()
    flare.material.opacity = flareEnergy * T.MathUtils.smoothstep(towardEye.x, -0.07, 0.53)
  }
  // One broad, short throw from the screen lets the actual stage, clothing
  // and seat geometry reflect a different colour as day gives way to dusk.
  const bounce = new T.SpotLight(0xffc583, 60, 11.45, 0.881, 0.81, 1.32)
  bounce.position.set(picture.x, picture.y, picture.z + 0.157)
  bounce.target.position.set(picture.x, 0.65, picture.z + 6.8)
  rig.add(bounce, bounce.target)
  rig.visible = false
  return {
    rig,
    show(time: number, tint: T.Color, power: number) {
      const aperture = T.MathUtils.smoothstep(time, 0.08, 0.615)
      const energy = aperture * (0.48 + 0.67 * power)
      bounce.color.copy(tint)
      bounce.intensity = aperture * power * 74
      cone.material.uniforms.intensity.value = energy
      dust.material.uniforms.seconds.value = time
      dust.material.uniforms.intensity.value = energy
      flareEnergy = energy
      glass.visible = time > 0.132
    },
  }
}
