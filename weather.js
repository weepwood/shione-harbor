import { wakeAt, wakeSources, activeWake } from './wake.js';
import { tideField } from './watercolor.js';
import {
  T,
  PI,
  sin,
  cos,
  pow,
  abs,
  min,
  max,
  rand,
  pulse,
  fx,
  clock,
  cloud,
  darkness,
  noiseGL,
  group,
  on,
  bake,
  ball,
  glow,
  gust,
  rainAt,
} from './art.js';

import { pools, drops } from './quay.js';
import { ships, sail, swell } from './boats.js';
function rainfall() {
  const intensity = { value: 1 },
    bend = { value: 1 };
  const N = 3630,
    arr = new Float32Array(N * 2 * 3),
    data = new Float32Array(N * 2 * 3);
  for (let i = 0; i < N; i++) {
    let x = rand(-12, 12),
      z = rand(-12, 12),
      y = rand(0, 12),
      u = rand(),
      speed = rand(6, 10);
    arr.set([x, y, z, x, y, z], i * 6);
    data.set([0, u, speed, 1, u, speed], i * 6);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(arr, 3));
  geo.setAttribute('seed', new T.BufferAttribute(data, 3));
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time: clock, intensity, shade: darkness },
    vertexShader: `uniform float time,intensity,shade;attribute vec3 seed;varying float a;varying float y;
 void main(){
 vec3 p=position;
 float t=mod(time,60.)+.24*p.x-.1*p.z;
 float gust=1.-smoothstep(.4,2.7,min(abs(t-4.5),abs(t-31.5)));
 float slope=.22+.287*gust;
 float v=mod(p.y-time*seed.z,12.);
 float l=.095+.214*fract(seed.z*82.);
 p.y=v+seed.x*l;
 p.x=mod(p.x+12.+v*slope,24.)-12.+seed.x*l*slope;
 p.z=mod(p.z+12.-v*.102,24.)-12.-seed.x*l*.102;
 float cutoff=(p.x< -4.6||(p.x<4.&&p.z< -4.4))?1.21:0.;
 if(p.x< -7.79&&p.z> -5.1&&p.z<4.64)cutoff=4.96;
 if(p.x< -3.49&&p.z< -6.3)cutoff=5.95;
 if(p.x< -5.1&&p.x> -8.7&&abs(p.z-9.77)<.851)cutoff=2.39;
 a=(.21+.49*seed.x)*step(seed.y,intensity)*smoothstep(cutoff,cutoff+.17,v)*(1.-smoothstep(7.5,11.5,v));
 a*=.75-.22*shade;
 y=fract(seed.z*82.);
 vec4 mv=modelViewMatrix*vec4(p,1.);
 a*=smoothstep(.61,2.95,-mv.z);
 gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying float a;varying float y;void main(){gl_FragColor=vec4(mix(vec3(1.,.945,.71),vec3(1.,.84,.41),y),a);}`,
  });
  const rain = new T.LineSegments(geo, m);
  rain.frustumCulled = false;
  rain.renderOrder = 6;
  fx.add(rain);
  on((t) => (intensity.value = max(0.121, rainAt(t))));
  // Instanced splash rings, with their own phase and wet boundary.
  const geom = new T.RingGeometry(0.914, 1, 21);
  const mr = new T.ShaderMaterial({
    uniforms: { time: clock, intensity, wakeSources, activeWake },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `${tideField}
uniform float time,intensity;varying float a;void main(){
 vec3 seed=instanceMatrix[0].xyz;
 float u=fract(time*seed.y+seed.x);vec3 p=instanceMatrix[3].xyz;
 float rad=seed.z*(u*.83+.17);
 p.xz+=position.xy*rad;if(p.y<.15)p.y=tide(p.xz,time)+.012;
 a=(1.-u*u)*smoothstep(.0,.12,u)*step(fract(seed.x*523.),intensity)*.69;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
    fragmentShader: `varying float a;void main(){gl_FragColor=vec4(.92,.992,1.,a);}`,
  });
  const rr = new T.InstancedMesh(geom, mr, 1350);
  let I = 0;
  function ripple(x, y, z, r) {
    let phase = rand(),
      s = rand(0.712, 1.416);
    for (let j = 0; j < 2; j++) {
      let m = new T.Matrix4().setPosition(x, y, z);
      m.elements[0] = phase + 0.171 * j;
      m.elements[1] = s;
      m.elements[2] = r;
      rr.setMatrixAt(I++, m);
    }
  }
  for (let i = 0; i < 342; i++) ripple(rand(-4.44, 11.77), 0.024, rand(-9.75, 11.79), rand(0.092, 0.214));
  for (let [x, y, z, w, d] of pools)
    for (let i = 0; i < 13; i++)
      ripple(x + w * rand(-0.252, 0.252), y + 0.004, z + d * rand(-0.231, 0.231), rand(0.058, 0.163));
  rr.count = I;
  rr.frustumCulled = false;
  rr.renderOrder = 4;
  fx.add(rr);
  for (let ship of ships.slice(0, 3)) {
    for (let j of [-1, 1]) {
      const local = group(ship);
      for (let i = 0; i < 8; i++)
        ball(local, 0xfffac3, 0.976 * j, 0.804, -0.93 + i * 0.216, 0.011, 0.017, 0.013, glow, 'ico');
      bake(local, false);
      drops.push([0.981 * j, 0.791, 0.13, ship]);
    }
  }
  for (const [x, y, z, parent] of drops) {
    const d = new T.Mesh(new T.SphereGeometry(0.019, 8, 5), new T.MeshBasicMaterial({ color: 0xfff9bd }));
    (parent || fx).add(d);
    const f = rand(0, 1.2);
    on((t) => {
      let u = (t + f) % 2.1;
      d.visible = u < 1;
      d.scale.set(1, 1.55 + 0.78 * u, 1);
      d.position.set(x, y - 8.53 * max(0, u - 0.239) ** 2, z);
      if (d.position.y < (parent ? 0.1 : 1.216)) d.visible = false;
    });
  }
}
function sunbeams() {
  const shaft = new T.ShaderMaterial({
    uniforms: { shade: darkness, time: clock, cloudX: cloud },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    vertexShader: `varying vec2 v;varying float x;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);p.x+=v.y*.38;p.z+=v.y*.41;x=p.x-.54*p.z;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform float shade,time,cloudX;varying vec2 v;varying float x;void main(){
 float a=pow(sin(v.x*3.14159),.73)*smoothstep(.0,.5,v.y)*(.1+.052*sin(31.*v.x+time*.91));
 gl_FragColor=vec4(1.,.724,.257,a*(1.-.82*shade)*(.17+.83*smoothstep(2.,9.,abs(x-cloudX))));}`,
  });
  function beam(p, x, y, z, w, h, a) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), shaft);
    m.rotation.y = a;
    m.position.set(x, y, z);
    m.renderOrder = 5;
    p.add(m);
  }
  for (let i = 0; i < 4; i++) beam(fx, -10.934 + 0.742 * i, 2.778, 2.347 + 0.37 * i, 0.93, 2.897, 1.281);
  for (let i = 0; i < 3; i++) beam(ships[i], -0.22, 1.197, 0.036, 0.357, 0.965, 1.067);
  const arch = new T.Mesh(
    new T.RingGeometry(6.41, 6.82, 128, 2, 0.191, PI - 0.38),
    new T.ShaderMaterial({
      uniforms: { fade: { value: 0 } },
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      vertexShader: `varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform float fade;void main(){float y=clamp((length(v)-6.41)/.41,0.,1.);vec3 color=.62+.38*cos(y*5.1+vec3(.94,3.1,5.1));gl_FragColor=vec4(color,fade*sin(y*3.1415)*smoothstep(1.26,2.89,v.y));}`,
    }),
  );
  arch.position.set(3.87, -0.34, -10.436);
  arch.rotation.y = 0.079;
  arch.renderOrder = 5;
  fx.add(arch);
  on((t) => (arch.material.uniforms.fade.value = 0.257 * pulse(16.5, 19, 21.6, 24.2, t % 60)));
  const mist = new T.Mesh(
    new T.PlaneGeometry(14, 3.4),
    new T.ShaderMaterial({
      uniforms: { time: clock },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform float time;${noiseGL}
 void main(){float fog=noise2(v*vec2(7.,4.)-vec2(time*.117,0.));gl_FragColor=vec4(.73,.948,1.,(.21+.17*fog)*sin(v.x*3.1415)*(1.-smoothstep(.08,.56,abs(v.y-.34))));}`,
    }),
  );
  mist.position.set(5, 0.63, -10.27);
  mist.renderOrder = 4;
  fx.add(mist);
}
function foam() {
  const geo = new T.CircleGeometry(1, 8),
    mat = new T.MeshBasicMaterial({
      color: 0xe4fffd,
      transparent: true,
      opacity: 0.816,
      depthWrite: false,
      side: T.DoubleSide,
    });
  const bubbles = new T.InstancedMesh(geo, mat, 820),
    dummy = new T.Object3D();
  const vel = Array.from({ length: 820 }, () => [rand(), rand(), rand(), rand()]);
  bubbles.frustumCulled = false;
  bubbles.renderOrder = 3;
  fx.add(bubbles);
  on((t) => {
    let n = 0;
    function circle(x, z, s, r, a = 0) {
      if (x > 11.98 || z > 11.97 || z < -11.98 || x < -4.51 || s < 0.002) return;
      dummy.position.set(x, 0.038 + wakeAt(x, z), z);
      dummy.scale.set(s, r, 1);
      dummy.rotation.set(-PI / 2, a, 0, 'YXZ');
      dummy.updateMatrix();
      bubbles.setMatrixAt(n++, dummy.matrix);
    }
    const q = t % 60,
      amp = pulse(41.84, 43.93, 56.19, 57.94, q);
    for (let i = 0; i < 260; i++) {
      let [u, v, w, f] = vel[i],
        a = u * 3.581 - 0.317,
        d = 1.539 + 0.913 * v + 0.19 * sin(t * 2.3 + u * 14);
      let r =
        (0.021 + w * 0.103) * (0.58 + 0.429 * cos(t * 2.838 + f * 6.28)) * (1 + 1.62 * swell(t, 7.29, -4.697));
      circle(7.29 + d * cos(a), -4.697 + d * sin(a), r * 1.479, r * 0.71, -a + 1.571);
    }
    for (let i = 260; i < 385; i++) {
      let [u, v, w, f] = vel[i];
      circle(
        -4.493 + v * 0.213,
        -4.312 + 15.73 * u,
        0.032,
        (0.128 + 0.49 * swell(t, -4.49, -4.312 + 15.73 * u)) * w * (1 + sin(t * 3.198 + f * 7)),
      );
    }
    if (amp > 0)
      for (let i = 385; i < 820; i++) {
        let [u, v, w, f] = vel[i],
          age = (u + t * 0.447) % 1;
        const [x, z, a] = sail(max(41, q - age * 2.026));
        let side = (age * 1.224 + 0.181 + 0.924 * v) * (f > 0.5 ? 1 : -1);
        let r = (0.011 + 0.054 * w) * (1 - age) * amp;
        if ((x < 8.76 && z < -5.2) || (z < -6.4 && x > 10)) side *= 0.65;
        circle(x - 1.717 * sin(a) + side * cos(a), z - 1.717 * cos(a) - side * sin(a), r, 1.82 * r, a);
      }
    bubbles.count = n;
    bubbles.instanceMatrix.needsUpdate = true;
  });
}
export function weather() {
  rainfall();
  sunbeams();
  foam();
}
