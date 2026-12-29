import { T, fx, clock, darkness, noiseGL, on, pulse, sin, cos, smooth, max, min } from './art.js';
import { tideField } from './watercolor.js';

// Positions of crests are analytic functions of shot time. Seeking to a frame does not
// depend on particles from a previous frame. The same sources rock buoys and moored hulls.
export const wakeSources = { value: Array.from({ length: 16 }, () => new T.Vector4(0, 0, 0, 0)) };
export const activeWake = { value: 0 };
export function wakeAt(x, z, amplitude = false) {
  if (activeWake.value === 0) return 0;
  let h = 0;
  for (const s of wakeSources.value) {
    let d = Math.hypot(x - s.x, z - s.y) - s.z;
    if (Math.abs(d) > 1.28) continue;
    const f = max(0, 1 - d * d * 0.61);
    h += s.w * f * f * (amplitude ? 1 : cos(4.1 * d));
  }
  return amplitude ? min(h * 0.61, 1) : 0.042 * h;
}
export function wake(sail) {
  const n = 82,
    width = 12;
  const geo = new T.PlaneGeometry(1, 1, width, n);
  const a = geo.attributes.position;
  a.setUsage(T.DynamicDrawUsage);
  const opacity = { value: 0 };
  const ink = new T.ShaderMaterial({
    uniforms: { time: clock, dim: darkness, power: opacity, wakeSources, activeWake },
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    forceSinglePass: true,
    vertexShader: `${tideField}
   uniform float time;
   varying vec2 path;
   varying vec2 world;
   void main(){
    path=vec2(uv.x*2.-1.,1.-uv.y);
    world=position.xz;
    float h=tide(world,time)+.016;
    gl_Position=projectionMatrix*viewMatrix*vec4(world.x,h,world.y,1.);
   }`,
    fragmentShader: `${noiseGL}
   uniform float time,dim,power;
   varying vec2 path;
   varying vec2 world;
   void main(){
    if(max(abs(world.y),abs(world.x))>11.99)discard;
    float u=path.y;
    vec2 q=world+vec2(.16,-.12)*time;
    float eddy=noise2(q*4.62+.52*sin(q.yx*3.+time));
    float streak=noise2(vec2(path.x*16.,u*21.-time*3.1)+eddy);
    float flake=noise2(world*19.+streak*.82);
    float grain=.33*streak+.42*eddy+.25*flake;
    float w=abs(path.x+.091*(grain-.5));
    float edge=w-(.427+.26*u);
    float lip=1.-smoothstep(.017,.141+.048*grain,abs(edge+.079*sin(36.*u-2.*time+8.*grain)));
    float slit=1.-smoothstep(.01,.038,abs(edge-.193+.076*eddy));
    float curl=.72*(1.-smoothstep(.06,.51,w))*(1.-smoothstep(.19,.789,u));
    float foam=lip*.675+slit*.45+curl;
    float fleck=smoothstep(.69,.79,grain+.374*foam);
    float fade=power*(1.-smoothstep(.38,.992,u))*smoothstep(.005,.116,u);
    float strength=fade*(.32*(1.-smoothstep(.12,.721,w))+.66*foam+.74*fleck);
    vec3 c=mix(vec3(.061,.812,.82),vec3(.887,1.,.966),smoothstep(.42,.732,.36*foam+grain));
    gl_FragColor=vec4(c*(1.-.346*dim),min(1.,strength)*(1.-smoothstep(.878,1.,w)));
   }`,
  });
  const trail = new T.Mesh(geo, ink);
  trail.renderOrder = 2;
  trail.frustumCulled = false;
  fx.add(trail);
  on((t) => {
    const q = t % 60;
    activeWake.value = q > 41 && q < 59.99 ? 1 : 0;
    opacity.value = pulse(41.72, 43.8, 55.99, 57.96, q);
    trail.visible = opacity.value > 0;
    if (!activeWake.value) return;
    const step = 0.274;
    for (let j = 0; j < 16; j++) {
      const born = 41 + step * (Math.floor((q - 41) / step) - j);
      const age = q - born;
      const energy = pulse(41.36, 43.9, 54.9, 56.1, born) * pulse(0.045, 0.41, 1.27, 4.092, age);
      const [x, z, b] = sail(max(41, born));
      wakeSources.value[j].set(x - 0.77 * sin(b), z - 0.77 * cos(b), 0.48 + age * 2.67, energy);
    }
    if (!trail.visible) return;
    for (let j = 0; j <= n; j++) {
      const u = j / n;
      // Attach foam near the waterline, then follow the centreline through bends.
      const [x, z, b] = sail(max(41, q - u * 2.613));
      const [, , early] = sail(max(41, q - u * 2.613 - 0.247));
      const [, , late] = sail(min(59.94, q - u * 2.613 + 0.247));
      const tight = Math.min(0.85, Math.abs(sin(late - early)));
      let hw = (1.17 + 2.68 * u) * (1 - 0.688 * tight);
      const lag = 0.62 + 0.813 * Math.exp(-u * 6);
      for (let i = 0; i <= width; i++) {
        let s = ((i * 2) / width - 1) * hw;
        a.setXYZ(j * (width + 1) + i, x - lag * sin(b) + s * cos(b), 0, z - lag * cos(b) - s * sin(b));
      }
    }
    a.needsUpdate = true;
  });
}
