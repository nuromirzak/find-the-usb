import * as T from 'three'
import { halfWidth, halfDepth } from './layout'
import { rise } from './kit'

// The outdoor model continues above the two playable storeys. A shared mesh
// holds the open stone joints, glass pier, twin towers and barrel vaults.
type P = [number, number, number]
const STONE = 0,
  GLASS = 1,
  CROWN = 2,
  SLAB = 3,
  PIER = 4,
  VAULT = 5
function shell() {
  const vertices: number[] = [],
    normals: number[] = [],
    surface: number[] = [],
    triangles: number[] = []
  const va = new T.Vector3(),
    vb = new T.Vector3()
  function quad(a: P, b: P, c: P, d: P, kind: number) {
    const i = vertices.length / 3
    vertices.push(...a, ...b, ...c, ...d)
    va.set(...b).sub(new T.Vector3(...a))
    vb.set(...d).sub(new T.Vector3(...a))
    const w = va.length(),
      h = vb.length()
    va.cross(vb).normalize()
    for (let j = 0; j < 4; j++) normals.push(va.x, va.y, va.z)
    surface.push(0, 0, kind, w, 0, kind, w, h, kind, 0, h, kind)
    triangles.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  // The corner cuts are real planes and each reflects a different direction.
  function volume(
    x: number,
    z: number,
    w: number,
    d: number,
    cut: number,
    low: number,
    high: number,
    kind: number,
  ) {
    const l = x - w / 2,
      r = x + w / 2,
      back = z - d / 2,
      front = z + d / 2
    const loop = [
      [l + cut, front],
      [r - cut, front],
      [r, front - cut],
      [r, back + cut],
      [r - cut, back],
      [l + cut, back],
      [l, back + cut],
      [l, front - cut],
    ]
    for (let i = 0; i < 8; i++) {
      if (!cut && i % 2) continue
      const [ax, az] = loop[i],
        [bx, bz] = loop[(i + 1) % 8]
      quad([ax, low, az], [bx, low, bz], [bx, high, bz], [ax, high, az], kind)
    }
    for (const y of [low, high]) {
      const start = vertices.length / 3
      for (const [u, v] of loop) {
        vertices.push(u, y, v)
        normals.push(0, 1, 0)
        surface.push(u - l, v - back, SLAB)
      }
      for (let j = 1; j < 7; j++) triangles.push(start, start + j, start + j + 1)
    }
  }
  const base = rise * 2 - 0.27
  volume(0, 0, 114.28, 75.31, 0.21, base - 0.31, base + 0.14, SLAB)
  volume(0, 0, 113.53, 74.53, 1.56, base, 18.73, STONE)
  volume(0, 0, 113.94, 74.95, 1.61, 18.67, 18.94, SLAB)
  for (const side of [-1, 1]) {
    // Four floors of podium and 21 bands to the top of the curtain wall.
    const x = side * 28.05,
      z = -18.426
    const roof = 18.94 + 21 * 3.81
    volume(x, z, 22.86, 25.43, 3.55, 18.9, roof, GLASS)
    volume(x, z, 23.04, 25.67, 3.64, roof - 0.16, roof + 0.19, SLAB)
    volume(x, z, 23.22, 25.89, 3.69, roof + 0.19, roof + 4.36, CROWN)
    volume(x, z, 23.32, 25.91, 3.71, roof + 4.36, roof + 4.62, SLAB)
    for (const k of [-1, 1])
      volume(x + k * 8.3, z + side * 12.121, 0.112, 0.112, 0, roof + 4.62, roof + 5.55, CROWN)
  }
  volume(0, 34.926, 8.724, 6.716, 0.093, 10.21, 23.41, PIER)
  volume(0, 34.926, 8.81, 6.8, 0.116, 23.41, 23.579, SLAB)
  volume(0, 18, 60.24, 21.919, 0.23, 18.9, 24.26, STONE)
  // Three arched roof sections from the published aerial views.
  for (let bay = -1; bay <= 1; bay++) {
    const path = (i: number) => {
      const u = (i - 9) / 9
      return [bay * 20 + 10 * u, 24.26 + 4.327 * (1 - u * u)]
    }
    for (let i = 0; i < 18; i++) {
      const [x, y] = path(i),
        [X, Y] = path(i + 1)
      quad([x, y, 29.16], [X, Y, 29.16], [X, Y, 6.85], [x, y, 6.85], VAULT)
      for (const z of [7.01, 28.976]) {
        quad([x, 22.92, z], [X, 22.92, z], [X, Y - 0.718, z], [x, y - 0.718, z], PIER)
        quad([x, y - 0.718, z], [X, Y - 0.718, z], [X, Y, z], [x, y, z], SLAB)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  g.setAttribute('surface', new T.Float32BufferAttribute(surface, 3))
  g.setIndex(triangles)
  return g
}
export function almatyTowers(scene: T.Scene, daylight: { value: T.Vector4 }) {
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { daylight },
    vertexShader: `
    attribute vec3 surface;
    varying vec3 vP,vN,vPanel;
    void main(){
      vP=position;
      vPanel=surface;
      vN=normal;
      gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
    }
  `,
    fragmentShader: `
    uniform vec4 daylight;
    varying vec3 vP,vN,vPanel;
    float h(vec2 p){
      p=fract(p*vec2(.10631,.11329));
      p+=dot(p,p.yx+19.71);
      return fract((p.x+p.y)*p.x);
    }
    float joinAt(float u,float size){
      float aa=max(.0005,fwidth(u)*.52);
      return 1.-smoothstep(size-aa,size+aa,abs(fract(u+.5)-.5));
    }
    void main(){
      vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.);
      vec3 v=cameraPosition-vP;
      float dist=length(v);
      v/=dist;
      vec3 r=reflect(-v,n);
      float night=daylight.w, sun=daylight.y, wet=daylight.z;
      float shine=pow(1.-max(0.,dot(n,v)),4.);
      float direct=max(0.,dot(n,normalize(vec3(-.89,.28,.47))));
      float elevation=clamp(.46+r.y*.48,0.,1.);
      vec3 horizon=mix(vec3(.756,.831,.897),vec3(.135,.346,.617),elevation);
      horizon=mix(horizon,vec3(.77,.484,.253),smoothstep(.86,1.32,sun)*(1.-.68*elevation));
      horizon=mix(horizon,vec3(.253,.332,.404),wet*.68);
      horizon=mix(horizon,vec3(.021,.043,.094),night);
      vec3 sky=mix(vec3(.012,.033,.042),horizon,.336+.31*shine+.317*elevation);
      float refraction=.5+.5*cos(11.*r.x+4.*r.y-8.*r.z);
      float dark=1.-.82*night;
      vec3 sunTint=mix(vec3(.986,.952,.9),vec3(1.,.602,.327),smoothstep(.54,1.3,sun));
      vec3 light=(.48+.93*sun*direct)*sunTint*dark;
      float tag=vPanel.z;
      vec2 st=vPanel.xy;
      vec3 rgb;
      if(tag<.5) {
        vec2 tile=st/vec2(1.178,.642);
        float joint=max(joinAt(tile.x,.009),joinAt(tile.y,.016));
        float noise=h(floor(tile));
        float row=mod(st.y,4.06);
        float panelSpan=fract(st.x/14.78);
        float paneMask=smoothstep(.56,.611,row)*(1.-smoothstep(2.526,2.57,row))*step(.29,panelSpan)*step(.13,fract(st.x/1.74));
        vec3 stone=vec3(.777,.651,.484)*(.87+noise*.135-joint*.314);
        stone*=light*mix(.61,1.,smoothstep(.12,1.06,st.y));
        vec3 pane=sky*vec3(.225,.621,.711)*(.69+.142*refraction);
        pane+=step(.682,h(floor(st/vec2(1.746,4.06))))*night*vec3(.841,.498,.222);
        rgb=mix(stone,pane,paneMask);
      }else if(abs(tag-1.)<.5||abs(tag-4.)<.5){
        vec2 uv=st/vec2(1.355,tag<2.?3.81:2.197);
        float seed=h(floor(uv)+floor(vN.xz*39.));
        float band=smoothstep(.39,.405,fract(uv.y));
        float frame=max(joinAt(uv.x,.033),joinAt(uv.y,.015));
        frame=max(frame,joinAt(uv.y-.4,.009)*.75);
        float specular=pow(max(0.,dot(r,normalize(vec3(-.63,.43,.55)))),54.);
        vec3 glass=sky*vec3(.127,.703,.878)*(.64+.29*seed+.12*refraction)+vec3(.019,.107,.119)*dark;
        glass+=.591*sun*specular*sunTint;
        glass*=.544+.426*band;
        glass=mix(glass,vec3(.116,.379,.451)*dark,(1.-band)*.53);
        float occupied=step(.738,seed)*band;
        vec3 room=mix(vec3(.832,.563,.311),vec3(.314,.657,.812),step(.906,seed));
        glass+=room*occupied*(.056+.84*night+.163*wet);
        rgb=mix(glass,vec3(.029,.064,.079)*dark+.021,frame);
      }else if(tag<2.5){
        rgb=vec3(.017,.022,.031)*dark*(1.+.74*joinAt(st.x*2.804,.113));
      }else if(tag<3.5){
        rgb=vec3(.692,.642,.561)*light*(.37+max(0.,n.y)*.59+abs(n.x)*.55+abs(n.z)*.525);
      }else{
        rgb=vec3(.066,.386,.479)*(.73-.266*joinAt(st.x*4.,.063))*light;
      }
      float air=(1.-exp(-.00131*dist))*(1.+.62*wet);
      gl_FragColor=vec4(mix(rgb,horizon,air),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const envelope = new T.Mesh(shell(), material)
  envelope.name = 'Almaty Towers / skyline'
  scene.add(envelope)
  return (eye: T.Vector3) => {
    envelope.visible = Math.abs(eye.x) > halfWidth - 1 || Math.abs(eye.z) > halfDepth - 1
  }
}
