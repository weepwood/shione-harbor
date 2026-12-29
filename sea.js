import { wakeSources, activeWake } from './wake.js';
import { tideField } from './watercolor.js';
import {
  T,
  PI,
  darkness,
  sin,
  sqrt,
  rand,
  pick,
  fx,
  seaFloor,
  clock,
  noiseGL,
  group,
  bake,
  box,
  ball,
  ring,
  standard,
} from './art.js';
import { pool } from './render.js';
import { tire } from './quay.js';
export function water() {
  const base = group(seaFloor);
  box(base, 0x4a938f, 0, -2.826, 0, 24.13, 0.22, 24.13, 0.092);
  box(base, 0x285660, 0, -3.014, 0, 24.175, 0.19, 24.175, 0.063);
  box(base, 0xc39c56, 0, -2.921, 0, 24.168, 0.036, 24.168, 0.015);
  box(base, 0xa2ceb3, 3.7, -2.606, 0, 16.6, 0.229, 24);
  for (let i = 0; i < 950; i++) {
    const x = rand(-4.53, 11.8),
      z = rand(-11.8, 11.8),
      s = rand(0.05, 0.28);
    ball(
      base,
      pick([0x658787, 0x739693, 0x86a297, 0xb3bfa1, 0x54807d]),
      x,
      -2.47,
      z,
      s,
      s * rand(0.44, 0.94),
      s * 0.8,
      standard,
      'rock',
    ).rotation.y = rand(0, 6);
  }
  tire(base, 5, -2.29, 10.46, 0.59, 'y');
  tire(base, 10.8, -2.27, 2.39, 0.46, 'y');
  for (let i = 0; i < 33; i++) {
    const x = 2 + i * 0.17;
    ring(base, 0x162c2f, x, -2.262, 10.46 + sin(x * 1.42) * 0.78, 0.12, 0.028, i % 2 ? 'y' : 'z', standard, 9);
  }
  bake(base, false);
  const water = new T.Mesh(new T.PlaneGeometry(16.6, 24, 145, 185), pool());
  water.rotation.x = -PI / 2;
  water.position.x = 3.7;
  water.renderOrder = 1;
  fx.add(water);
  // Air pearls rise in staggered clusters beside the chain and reeds.
  const pearl = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time: clock },
    vertexShader: `
    uniform float time;
    varying vec2 coord; varying float alpha;
    void main(){
      vec3 origin=instanceMatrix[3].xyz;
      float k=instanceMatrix[0].x;
      float h=fract(k*13.47+time*(.12+.079*k));
      alpha=smoothstep(.02,.214,h)*(1.-smoothstep(.851,.971,h));
      origin.y=-2.33+2.34*h;
      origin.x+=.078*sin(6.283*h+7.2*k)+.057*cos(2.*time+k);
      vec4 e=viewMatrix*vec4(origin,1.);
      e.xy+=position.xy*(.008+.031*k)*(.66+.34*h);
      gl_Position=projectionMatrix*e;
      coord=position.xy;
    }`,
    fragmentShader: `varying vec2 coord; varying float alpha;
    void main(){
      float edge=length(coord);
      float rim=smoothstep(.526,.896,edge)*(1.-smoothstep(.86,.99,edge));
      float glint=1.-smoothstep(.064,.277,length(coord-vec2(-.34,.455)));
      gl_FragColor=vec4(.809,.993,.988,(.48*rim+glint)*alpha);
    }`,
  });
  const air = new T.InstancedMesh(new T.PlaneGeometry(2, 2), pearl, 84);
  let count = 0;
  for (const [x, z] of [
    [2.51, 11.04],
    [4.74, 11.23],
    [6.74, 10.37],
    [-0.15, 11.22],
    [11.05, 2.41],
    [11.44, -2.65],
    [11.38, 6.613],
  ]) {
    for (let i = 0; i < 12; i++) {
      let k = Math.abs(sin((count + 23) * 265.23));
      let m = new T.Matrix4().setPosition(x + 0.204 * sin(k * 6.28), 0, z + 0.199 * sin(k * 99.3));
      m.elements[0] = k;
      air.setMatrixAt(count++, m);
    }
  }
  air.count = count;
  air.frustumCulled = false;
  air.renderOrder = 1;
  fx.add(air);
  const sideMat = new T.ShaderMaterial({
    uniforms: { time: clock, dim: darkness, wakeSources, activeWake },
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    vertexShader: `${tideField}
uniform float time;varying vec3 W;void main(){vec4 p=modelMatrix*vec4(position,1.);p.y+=uv.y*(tide(p.xz,time)-.008);W=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `varying vec3 W;uniform float time,dim;${noiseGL}
 void main(){float y=clamp(-W.y*.408,0.,1.);
 float x=W.x+W.z;
 float k=x-1.14*W.y+.153*sin(time*.83+x*3.);
 float ray=noise2(vec2(k*1.69,.21*time))*.69+noise2(vec2(k*4.6,.32*time))*.31;
 float ribbons=noise2(vec2(2.34*x+.61*time,12.4*W.y+.496*sin(time+x*5.)));
 float wash=.44+.56*(1.-dim);
 vec3 c=mix(vec3(.011,.668,.747),vec3(.006,.112,.154),sqrt(y));
 c+=vec3(.031,.107,.109)*ribbons;
 float light=smoothstep(.58,.755,ray)*(1.-.914*y)*wash;
 c+=vec3(.481,.697,.557)*light;
 c+=vec3(.37,.492,.528)*(1.-smoothstep(.011,.075,-W.y))*(.72+.28*ribbons);
 c+=vec3(.147,.347,.299)*(1.-smoothstep(.003,.031,abs(W.y+.087+.046*ribbons)));
 gl_FragColor=vec4(c,.216+.16*y+.119*light);}`,
  });
  for (const [x, z, w, a] of [
    [3.7, 12, 16.6, 0],
    [12, 0, 24, PI / 2],
    [5.91, -12, 12.18, PI],
  ]) {
    let s = new T.Mesh(new T.PlaneGeometry(w, 2.56, Math.ceil(w * 9), 1), sideMat);
    s.position.set(x, -1.27, z);
    s.rotation.y = a;
    fx.add(s);
    s.renderOrder = 2;
  }
}
