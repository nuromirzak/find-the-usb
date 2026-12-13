import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { halfWidth, halfDepth, pavementY } from './layout'

const surface = {
  name: 'Pavement / rainwater',
  uniforms: {
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    color: { value: null },
    clock: { value: 0 },
  },
  vertexShader: `
    varying vec4 proj;
    varying vec3 world;
    uniform mat4 textureMatrix;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      proj=textureMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }
  `,
  fragmentShader: `
    varying vec4 proj;
    varying vec3 world;
    uniform sampler2D tDiffuse;
    uniform float clock;
    vec3 seed(vec2 id){
      vec3 v=fract(id.xyx*vec3(.1031,.1191,.0973));
      v+=dot(v,v.yzx+32.33);
      return fract((v.xxy+v.yzz)*v.zyx);
    }
    float speck(vec2 coord){
      vec2 i=floor(coord), f=fract(coord);
      f=f*f*(3.-2.*f);
      return mix(mix(seed(i).x,seed(i+vec2(1.,0.)).x,f.x),
                 mix(seed(i+vec2(0.,1.)).x,seed(i+vec2(1.)).x,f.x),f.y);
    }
    // Short expanding wavefronts with a sharp crest and a softer trough.
    vec3 circle(vec2 st, float t){
      vec3 id=seed(floor(st));
      vec2 d=fract(st)-.5+.35*(id.xy-.5);
      float r=length(d);
      float age=fract(id.z+t*(.38+.71*id.y));
      float delta=r-age*.39;
      float lip=(1.-smoothstep(.006,.021,abs(delta)))*(1.-smoothstep(.02,.737,age));
      float wake=(1.-smoothstep(.019,.063,abs(delta+.017)))*(1.-smoothstep(.0,.664,age));
      return vec3((lip-.57*wake)*d/(r+.001),lip);
    }
    void main(){
      vec3 viewDir=cameraPosition-world;
      float distanceToEye=length(viewDir);
      vec2 st=world.xz;
      // Keep the ground beneath the glazed entry awning almost dry.
      float exposed=max(smoothstep(2.74,3.27,abs(st.x)),smoothstep(40.32,40.82,st.y));
      if(st.y<30.)exposed=1.;
      float noise=.64*speck(st*.72)+.23*speck(2.47*st)+.13*speck(st*8.71);
      float wet=smoothstep(.386,.684,noise)*(.35+.65*exposed);
      float up=viewDir.y/distanceToEye;
      float fresnel=.15+.59*pow(1.-max(.0,up),3.);
      float aa=1.-smoothstep(7.,16.,distanceToEye);
      vec3 drops=(circle(st*1.548,clock)+.82*circle(st.yx*2.475+38.17,clock*1.247).yxz)*aa*exposed;
      vec2 warp=vec2(speck(st*26.331),speck(st.yx*8.27))-.5;
      vec2 uv=proj.xy/proj.w+(warp*vec2(.006,.015)+drops.xy*.023)/(1.+distanceToEye*.114);
      vec3 reflection=texture2D(tDiffuse,clamp(uv,.004,.996)).rgb;
      vec3 shimmer=vec3(.677,.85,1.)*drops.z*.69;
      float opacity=(fresnel*(.291+.82*wet)+.242*drops.z)*(1.-smoothstep(20.,34.,distanceToEye));
      gl_FragColor=vec4(reflection*.87+shimmer,min(.818,opacity));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
}

function pavement() {
  const a = halfWidth + 9.468,
    b = halfDepth + 9.468,
    w = halfWidth + 0.192,
    h = halfDepth + 0.192
  const shape = new T.Shape()
  shape.moveTo(-a, -b).lineTo(-a, b).lineTo(a, b).lineTo(a, -b).closePath()
  const slab = new T.Path()
  slab.moveTo(-w, -h).lineTo(w, -h).lineTo(w, h).lineTo(-w, h).closePath()
  shape.holes.push(slab)
  return new T.ShapeGeometry(shape)
}

export function wetWalk(scene: T.Scene) {
  let mirror: Reflector | undefined
  let time = 0
  let active = false
  function set(enabled: boolean, high: boolean) {
    active = enabled
    if (!enabled) {
      if (mirror) mirror.visible = false
      return
    }
    const width = high ? 792 : 440
    if (!mirror) {
      mirror = new Reflector(pavement(), {
        shader: surface,
        textureWidth: width,
        textureHeight: Math.round(width * 0.582),
        multisample: 0,
        clipBias: 0.0017,
      })
      mirror.name = surface.name
      mirror.position.y = pavementY + 0.004
      mirror.rotation.x = -Math.PI / 2
      const mat = mirror.material as T.ShaderMaterial
      mat.transparent = true
      mat.depthWrite = false
      mirror.renderOrder = -4
      scene.add(mirror)
    } else mirror.getRenderTarget().setSize(width, Math.round(width * 0.582))
  }
  function update(dt: number, camera: T.PerspectiveCamera) {
    if (!active || !mirror) return
    time += dt
    const { x, z } = camera.position
    const edge = Math.max(Math.abs(x) - halfWidth, Math.abs(z) - halfDepth)
    mirror.visible = edge > -9.5
    const water = mirror.material as T.ShaderMaterial
    water.uniforms.clock.value = time
  }
  return { set, update }
}
