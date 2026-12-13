import * as T from 'three'
import panorama from '../../assets/environment/almaty.webp'
import { type Lighting, between, presets } from './skies'

// Shared with vehicles and trees so they react to changes in the same frame.
export const outdoorSky = new WeakMap<T.Scene, Lighting>()

export function skyline(scene: T.Scene) {
  const texture = new T.Texture()
  const uniforms = {
    panorama: { value: texture },
    horizon: { value: new T.Color() },
    zenith: { value: new T.Color() },
    streetHaze: { value: new T.Color() },
    blueHour: { value: 0 },
    overcast: { value: 0 },
    evening: { value: 0 },
  }
  const ready = new T.TextureLoader().loadAsync(panorama).then((map) => {
    map.wrapS = T.ClampToEdgeWrapping
    map.colorSpace = T.SRGBColorSpace
    uniforms.panorama.value = map
  })
  const material = new T.ShaderMaterial({
    uniforms,
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vDirection;
      void main(){
        vDirection=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }
    `,
    fragmentShader: `
      varying vec3 vDirection;
      uniform vec3 horizon,zenith,streetHaze;
      uniform float blueHour,overcast,evening;
      uniform sampler2D panorama;
      float hash(vec2 p){return fract(sin(dot(p,vec2(18.216,63.04)))*32854.234);}
      // Sloping wooded ridge, tapered mast and two observation decks.
      vec3 kokTobe(vec3 color, vec2 eye){
        vec2 p=eye-vec2(.048,.078);
        float x=abs(p.x);
        float trees=.0018*sin(257.*p.x)+.001*sin(711.*p.x);
        float ridge=.067*exp(-x*x*14.)+.009*cos(p.x*13.)+.003*cos(p.x*31.)+trees;
        float contour=smoothstep(ridge-.002,ridge+.002,eye.y);
        vec3 green=mix(vec3(.102,.163,.116),vec3(.014,.022,.039),blueHour);
        float shadow=.77+.17*cos(p.x*46.+p.y*28.);
        vec3 hillside=mix(green*shadow,horizon,.314+overcast*.26+evening*.081);
        vec3 result=mix(hillside,color,contour);
        if(x>.04||p.y<-.01||p.y>.165)return result;
        float mast=mix(.0047,.0011,smoothstep(.0,.119,p.y));
        float balcony=1.-smoothstep(.004,.0055,abs(p.y-.071));
        float top=1.-smoothstep(.003,.0045,abs(p.y-.105));
        float width=mast+.007*balcony+.006*top;
        float solid=(1.-smoothstep(width-.00076,width+.00076,x))*(1.-smoothstep(.144,.146,p.y));
        vec3 sandstone=vec3(.245,.212,.194);
        vec3 red=vec3(.314,.043,.021);
        vec3 aerial=mix(sandstone,red,step(.113,p.y)*step(.49,fract((p.y-.112)*143.)));
        vec3 tower=mix(mix(aerial,vec3(.089,.11,.133),balcony+top),horizon,.196+.27*overcast);
        tower=mix(tower,vec3(.038,.042,.068)+vec3(.82,.42,.11)*(balcony+top)*.69,blueHour);
        result=mix(result,tower,solid);
        float beacon=length(vec2(x,p.y-.145));
        result+=vec3(1.,.07,.016)*(blueHour+.44*evening)*exp(-beacon*392.);
        return result;
      }
      vec3 district(vec3 color, vec2 location, float band){
        float id=floor(location.x);
        vec2 uv=vec2(fract(location.x),location.y);
        float style=hash(vec2(id,band*1.4));
        float offset=hash(vec2(id+10.,band));
        float top=.237+.557*style*style+.094*offset;
        float w=.451-.167*offset;
        float edge=abs(uv.x-.5);
        top+=step(edge,w*.41)*.05*step(.34,offset);
        float silhouette=1.-smoothstep(w-.018,w+.018,edge);
        silhouette*=1.-smoothstep(top-.016,top+.012,uv.y);
        float glass=step(.22+offset*.27,uv.x)*step(.2,style);
        vec3 grey=mix(vec3(.108,.161,.226),vec3(.562,.47,.362),offset);
        vec3 wall=mix(grey*mix(.61,.953,glass),vec3(.014,.029,.053),blueHour);
        vec2 slots=vec2(uv.x*11.,uv.y*17.);
        float lamp=hash(vec2(id*11.,713.)+floor(slots));
        float windowMask=step(.28,fract(slots.x))*step(.35,fract(slots.y));
        wall*=1.-.32*glass*windowMask;
        wall+=step(.688,lamp)*(blueHour+.26*evening)*vec3(.68,.35,.087)*windowMask;
        vec3 distant=mix(wall,horizon,.239+band*.183+.157*overcast);
        return mix(color,distant,silhouette*.954);
      }
      void main(){
        vec3 eye=normalize(vDirection);
        float south=smoothstep(-.25,1.,eye.z);
        float elevation=eye.y;
        // Project the source ridge once across the southern arc. Start above
        // the tiny distant mast in the wallpaper, drawn separately below.
        float theta=atan(eye.x,eye.z);
        float u=theta*1.27323954+.825;
        float ridge=.548-.497*theta;
        float v=.372+max(0.,elevation)*mix(4.539,1.837,south);
        vec3 image=texture2D(panorama,vec2(ridge,min(1.,v))).rgb;
        if(abs(theta)>.773){
          vec2 flank=vec2(.093+.57*(abs(theta)-.773),min(1.,v+.045));
          vec3 foothills=texture2D(panorama,flank).rgb;
          image=mix(image,foothills,smoothstep(.773,.934,abs(theta)));
        }
        vec3 sky=mix(horizon,zenith,smoothstep(.0,.67,elevation));
        vec3 tint=mix(vec3(1.06,1.12,1.17),vec3(1.24,.94,.85),evening);
        float depth=1.-smoothstep(.347,.688,v);
        float haze=mix(.27,.58,depth)+.18*overcast;
        vec3 distant=mix(tint*image*1.47,horizon,haze);
        distant=mix(distant,vec3(.031,.061,.126)*image+.12*horizon,blueHour);
        float peaks=smoothstep(.12,.61,south);
        vec3 valley=mix(horizon*.63,distant,peaks);
        vec3 skyline=mix(valley,sky,smoothstep(mix(.16,.742,peaks),1.019,v));
        if(eye.z>.65&&elevation<.258)skyline=kokTobe(skyline,eye.xy);
        if(elevation<.109){
          skyline=district(skyline,vec2(u*16.+.372,elevation*9.6),1.0);
          skyline=district(skyline,vec2(u*9.,elevation*12.+.117),.0);
          // The infinitely distant city fades into the same fog as the
          // furthest road mesh, including at the two upper corner windows.
          skyline=mix(streetHaze+.019,skyline,smoothstep(-.021,.036,elevation));
        }
        vec3 west=normalize(vec3(-.874,.162,.453));
        float glow=max(0.,dot(eye,west));
        skyline+=evening*vec3(1.,.48,.14)*smoothstep(.024,.132,elevation)
          *(.24*pow(glow,11.)+.49*pow(glow,133.)+1.32*pow(glow,3140.));
        gl_FragColor=vec4(skyline,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
  const mesh = new T.Mesh(new T.BoxGeometry(), material)
  mesh.frustumCulled = false
  mesh.renderOrder = 998
  scene.add(mesh)
  const other = new T.Color()
  function change(mode: Lighting) {
    outdoorSky.set(scene, mode)
    const a = presets[mode.from],
      b = presets[mode.to]
    uniforms.horizon.value.set(a.sky).lerp(other.set(b.sky), mode.alpha)
    uniforms.zenith.value.set(a.dome).lerp(other.set(b.dome), mode.alpha)
    uniforms.streetHaze.value.set(a.haze).lerp(other.set(b.haze), mode.alpha)
    uniforms.overcast.value = a.rain
    uniforms.evening.value = between(mode, { day: 0, sunset: 1, night: 0, rain: 0 })
    uniforms.blueHour.value = T.MathUtils.lerp(a.night, b.night, mode.alpha)
  }
  return { ready, change }
}
