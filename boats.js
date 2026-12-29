import { cabinDetails } from './interiors.js';
import { wake, wakeAt } from './wake.js';
import { paintHull } from './models.js';
import {
  T,
  V,
  PI,
  tau,
  sin,
  cos,
  max,
  rand,
  smooth,
  pulse,
  scene,
  group,
  on,
  clock,
  bake,
  box,
  ball,
  cyl,
  rod,
  ring,
  arc,
  quad,
  poly,
  label,
  standard,
  glass,
  ivory,
  white,
  ink,
  navy,
  blue,
  teal,
  red,
  gold,
  zinc,
  rust,
  wood,
  iron,
} from './art.js';
import { boatsU } from './render.js';
import { buoyRing, tire, crate, bucket, wire } from './quay.js';
export const ships = [];
const stations = [
  [-2.53, 0.74, 0.79],
  [-2.18, 0.91, 0.76],
  [-1.22, 0.97, 0.74],
  [0.06, 0.988, 0.76],
  [1.03, 0.938, 0.81],
  [1.65, 0.74, 0.91],
  [2.21, 0.41, 1.072],
  [2.66, 0.027, 1.25],
];
function hull(p, trim, n) {
  paintHull(p, trim);
  for (let f of [-1, 1]) {
    for (let i = 0; i < stations.length; i++) {
      let [z, r, h] = stations[i],
        x = r * f;
      if (i) {
        const [Z, R, H] = stations[i - 1];
        if (i >= 4 || i < 3) {
          for (let a of [0.21, 0.41]) rod(p, ivory, [x * 0.95, h + a, z], [R * f * 0.95, H + a, Z], 0.018);
        }
      }
      if (i !== 3 || n === 3) rod(p, white, [x * 0.95, h, z], [x * 0.95, h + 0.424, z], 0.022);
    }
    for (let j = 0; j < 4; j++) {
      let z = -1.79 + j * 0.83;
      cyl(p, iron, 0.84 * f, 0.823, z, 0.043, 0.164);
      rod(p, iron, [0.84 * f, 0.9, z - 0.096], [0.84 * f, 0.9, z + 0.096], 0.029);
      for (let i = 0; i < 3; i++)
        ball(p, rust, 0.974 * f, 0.58 - i * 0.031, z + 0.03 * i, 0.012, 0.052 - i * 0.01, 0.021, standard, 'ico');
    }
    for (let z of [-1.38, -0.49, 0.56]) {
      if (z < 0 && z > -0.7 && f > 0) continue;
      tire(p, f * 1.005, 0.422, z, 0.198);
      wire(p, [0.88 * f, 0.838, z - 0.18], [1.022 * f, 0.51, z], 0.032, 0.018, rust);
    }
    label(
      p,
      ['第七 汐音丸', '凪　丸', 'みさき', '潮 風'][n],
      0.914 * f,
      0.501,
      1.097,
      0.516,
      0.115,
      null,
      '#193843',
      (f * PI) / 2 - 0.192 * f,
    );
  }
  rod(p, ink, [-0.74, 0.794, -2.53], [0.74, 0.794, -2.53], 0.04);
  box(p, ivory, 0, 0.729, 1.51, 1.08, 0.143, 0.54, 0.05);
  box(p, trim, 0, 0.809, 1.51, 0.99, 0.035, 0.44, 0.014);
  for (let i = 0; i < 5; i++)
    ring(p, i % 2 ? 0xdba463 : 0xd39652, 0.12, 0.83 + i * 0.03, 1.43, 0.203 - i * 0.007, 0.021, 'y');
  for (let i = 0; i < 6; i++) box(p, 0x667774, 0, 0.623, -2.38 + i * 0.18, 1.37, 0.019, 0.016);
  box(p, ink, 0, 0.504, -2.572, 0.38, 0.83, 0.26, 0.075);
  box(p, 0x536372, 0, 0.84, -2.58, 0.423, 0.297, 0.33, 0.07);
  label(p, '75', 0, 0.833, -2.754, 0.227, 0.147, null, '#ffffff', PI);
}
export function chart(p, x, y, z, r = 0, s = 1, kind = 0) {
  let o = group(p, x, y, z, r);
  o.scale.setScalar(s);
  box(o, wood, 0, 0, 0, 0.49, 0.49, 0.025, 0.008);
  label(o, '', 0, 0, 0.015, 0.46, 0.45, '#ffefca', '#483d23', 0, {
    key: 'map' + kind,
    plain: true,
    draw: (c, w, h) => {
      c.fillStyle = '#a6d5d1';
      c.fillRect(5, 6, w - 10, h - 11);
      c.fillStyle = '#e8ddaa';
      c.beginPath();
      c.moveTo(0, 0);
      for (let i = 0; i <= 23; i++) {
        c.lineTo(33 + 18 * sin(i * 0.7) + rand(0, 16), i * 8);
      }
      c.lineTo(0, h);
      c.fill();
      c.lineWidth = 1;
      c.strokeStyle = '#418299';
      for (let i = 0; i < 9; i++) {
        c.strokeRect(i * 22, 0, 22, h);
        c.strokeRect(0, i * 22, w, 22);
      }
      c.strokeStyle = '#eb352a';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(43, 34);
      c.lineTo(124, 68);
      c.lineTo(87, 155);
      c.stroke();
    },
  });
  box(o, iron, 0, 0.226, 0.023, 0.14, 0.047, 0.018);
  label(o, '潮汐表', 0.121, -0.058, 0.035, 0.182, 0.059, '#fffefa', '#514946');
  for (let i = 0; i < 5; i++) box(o, ivory, 0.12, -0.101 - i * 0.024, 0.035, 0.18, 0.02, 0.006);
}
export function tea(p, x, y, z) {
  cyl(p, 0xa4caca, x, y + 0.185, z, 0.081, 0.37);
  cyl(p, iron, x, y + 0.389, z, 0.083, 0.086);
  ring(p, navy, x, y + 0.046, z, 0.081, 0.006, 'y');
  ring(p, ivory, x, y + 0.319, z, 0.081, 0.007, 'y');
  label(p, 'しおね', x, y + 0.234, z + 0.084, 0.112, 0.043, '#1e5c7a', '#e4ffef');
  arc(
    p,
    iron,
    [
      [x - 0.044, y + 0.272, z],
      [x - 0.124, y + 0.261, z],
      [x - 0.122, y + 0.137, z],
      [x - 0.044, y + 0.132, z],
    ],
    0.012,
  );
  cyl(p, ivory, x + 0.175, y + 0.071, z, 0.066, 0.142, 0.057);
  ring(p, navy, x + 0.175, y + 0.139, z, 0.064, 0.011, 'y');
  ring(p, ivory, x + 0.238, y + 0.071, z, 0.043, 0.011);
  cyl(p, 0x995932, x + 0.175, y + 0.14, z, 0.049, 0.006);
}
function cabin(p, trim, n) {
  let a = group(p, 0, 0.616, -0.025);
  box(a, ivory, 0, 0.254, 0.495, 1.355, 0.53, 0.368, 0.038);
  box(a, navy, 0, 0.45, 0.308, 1.282, 0.189, 0.064);
  box(a, trim, 0, 0.18, -0.64, 1.27, 0.41, 0.07);
  box(a, white, -0.632, 0.588, -0.02, 0.065, 1.194, 1.345);
  box(a, ivory, 0.629, 0.188, 0.32, 0.065, 0.383, 0.641);
  box(a, white, 0, 0.845, -0.671, 1.337, 0.84, 0.057);
  for (let f of [-1, 1]) {
    for (let z of [-0.663, 0.704]) {
      box(a, white, f * 0.65, 0.637, z, 0.078, 1.285, 0.077, 0.012);
    }
    box(a, trim, f * 0.664, 1.236, 0.03, 0.074, 0.079, 1.39);
  }
  box(a, white, 0.65, 0.817, -0.033, 0.059, 0.859, 0.068);
  box(a, 0x8be1ed, 0.663, 0.82, 0.313, 0.018, 0.798, 0.625, 0, glass);
  box(a, 0x94d3e8, 0, 0.865, 0.71, 1.26, 0.693, 0.022, 0, glass);
  for (let x of [-0.22, 0.22]) box(a, white, x, 0.881, 0.711, 0.04, 0.735, 0.042);
  for (let x of [-0.4, 0, 0.4]) {
    rod(a, iron, [x, 1.21, 0.739], [x - 0.141, 0.752, 0.739], 0.009);
    rod(a, ink, [x - 0.128, 0.694, 0.738], [x - 0.128, 0.995, 0.738], 0.012);
  }
  box(a, trim, 0, 1.285, -0.03, 1.604, 0.104, 1.866, 0.045);
  box(a, white, 0, 1.369, -0.032, 1.566, 0.093, 1.856, 0.044);
  // helm is mounted on the aft face of the dashboard
  let helm = group(a, 0.173, 0.486, 0.221);
  helm.rotation.x = -0.34;
  ring(helm, 0x9b592a, 0, 0, 0, 0.177, 0.026);
  for (let i = 0; i < 6; i++)
    rod(helm, zinc, [0, 0, 0], [0.17 * sin((i * PI) / 3), 0.17 * cos((i * PI) / 3), 0], 0.011);
  rod(helm, iron, [0, 0, -0.048], [0, 0, 0.1], 0.049);
  for (let j = 0; j < 2; j++) {
    const x = -0.405 + j * 0.35;
    box(a, 0x26393c, x, 0.688, 0.47, 0.317, 0.292, 0.107, 0.018);
    label(a, '', x, 0.692, 0.412, 0.276, 0.242, '#102e36', '#94f5b7', PI, {
      key: 'screen' + j,
      plain: true,
      draw: (c, w, h) => {
        c.lineWidth = 2;
        c.strokeStyle = '#5edc8e';
        c.fillStyle = '#a1fff7';
        if (!j) {
          for (let i = 0; i < 4; i++) {
            c.beginPath();
            c.arc(w / 2, h / 2, 20 + i * 18, 0, tau);
            c.stroke();
          }
          c.beginPath();
          c.moveTo(w / 2, 12);
          c.lineTo(w / 2, h - 12);
          c.moveTo(14, h / 2);
          c.lineTo(w - 14, h / 2);
          c.stroke();
          for (let i = 0; i < 12; i++) c.fillRect(rand(44, w - 42), rand(33, h - 32), rand(2, 8), 5);
        } else {
          for (let i = 0; i < 33; i++) {
            c.fillStyle = i % 3 ? '#6cd6be' : '#ffad47';
            c.fillRect(i * 6, h * 0.82, 5, -rand(20, 95) + sin(i * 0.52) * 22);
          }
        }
      },
    });
    for (let k = -1; k <= 1; k++) ball(a, k ? red : gold, x + 0.063 * k, 0.519, 0.26, 0.017);
  }
  chart(a, -0.588, 0.878, 0.019, PI / 2, 1.12);
  box(a, wood, -0.44, 0.478, -0.28, 0.346, 0.044, 0.702);
  let bar = group(a, -0.411, 0.505, -0.101, PI / 2);
  tea(bar, 0, 0, 0);
  cyl(a, iron, 0.13, 0.18, -0.235, 0.04, 0.37);
  box(a, 0x4a7378, 0.13, 0.37, -0.256, 0.334, 0.091, 0.34, 0.047);
  box(a, 0x3b6169, 0.13, 0.492, -0.42, 0.34, 0.303, 0.064, 0.039);
  // oilskin coat, talisman, and a mounted catch photograph
  let coat = group(a, -0.245, 0.757, -0.553);
  ring(coat, iron, 0, 0.34, 0, 0.045, 0.012);
  cabinDetails(a, coat);
  label(a, '大漁', 0.509, 1.056, -0.593, 0.182, 0.111, '#be3419', '#ffdf7b');
  // mast and electronics
  let h = 1.416;
  cyl(a, zinc, 0, h + 0.46, -0.432, 0.035, 1.078, 0.057);
  rod(a, ivory, [-0.56, h + 0.811, -0.43], [0.56, h + 0.811, -0.43], 0.034);
  box(a, white, 0, h + 0.986, -0.43, 0.585, 0.154, 0.224, 0.067);
  cyl(a, white, 0.31, h + 0.091, 0.415, 0.191, 0.19, 0.212);
  ball(a, white, 0.31, h + 0.182, 0.415, 0.194, 0.131, 0.192);
  for (let f of [-1, 1]) {
    rod(a, iron, [0.586 * f, h, -0.577], [0.682 * f, h + 1.379, -0.849], 0.012);
    cyl(a, f > 0 ? teal : red, 0.587 * f, h + 0.079, 0.34, 0.064, 0.146);
    wire(a, [0, h + 0.78, -0.424], [0.691 * f, h + 0.06, -0.723], 0.072, 0.009, ink);
  }
  cyl(a, ivory, 0, h + 1.27, -0.429, 0.02, 0.536);
  ball(a, red, 0, h + 1.55, -0.429, 0.04);
  for (let x of [-0.807, 0.807]) {
    rod(p, ivory, [x, 0.75, -2.277], [x, 1.883, -2.277], 0.03);
    rod(p, white, [x, 1.883, -2.277], [x, 1.902, -0.604], 0.024);
  }
  rod(p, ivory, [-0.807, 1.883, -2.277], [0.807, 1.883, -2.277], 0.028);
  if (n !== 0) box(p, n === 1 ? 0x3196af : 0xf1d493, 0, 1.921, -1.586, 1.688, 0.037, 1.454, 0.018);
  buoyRing(p, 0.063, 1.293, -0.79, 0.265);
  buoyRing(p, -0.724, 1.268, -0.065, 0.275, 'x');
  crate(p, -0.339, 0.645, -1.626, blue);
  crate(p, -0.339, 0.957, -1.626);
  bucket(p, 0.344, 0.62, -1.9);
  for (let i = 0; i < 3; i++) {
    let x = 0.455 + i * 0.117;
    rod(p, navy, [x, 0.679, -2.38], [x + 0.24, 1.846 + i * 0.14, -2.926], 0.014);
    ball(p, gold, x, 0.963, -2.524, 0.053);
  }
}
const loop = new T.CatmullRomCurve3(
  [
    [3.21, -1.45],
    [3.23, 1.73],
    [3.54, 4.82],
    [5.15, 7.94],
    [8.18, 8.05],
    [9.91, 5.16],
    [10.48, 0.24],
    [10.44, -4.42],
    [10.1, -6.75],
    [9.24, -8.117],
    [7.94, -8.368],
    [7.14, -8.568],
    [6.973, -9.282],
    [7.368, -9.986],
    [8.12, -10.189],
    [9.49, -9.941],
    [10.07, -8.525],
    [10.433, -5.36],
    [10.39, 0.67],
    [9.33, 5.35],
    [6.87, 6.89],
    [4.53, 5.48],
    [3.39, 2.71],
    [3.21, -1.45],
  ].map(([x, z]) => V(x, 0, z)),
);
export const depart = (t) => smooth(41, 60, t % 60);
export function sail(t) {
  const u = depart(t);
  let p = loop.getPointAt(u),
    dir = loop.getTangentAt(u);
  let a = Math.atan2(dir.x, dir.z);
  if (u > 0.5) a += PI * smooth(0.88, 0.956, u);
  return [p.x, p.z, a];
}
export const swell = (t, x, z) => wakeAt(x, z, true);
function hawser(ship, anchor, tip, isFree) {
  const segments = new T.InstancedMesh(
    new T.CylinderGeometry(0.022, 0.022, 1, 7),
    new T.MeshLambertMaterial({ color: 0xb86632 }),
    12,
  );
  segments.frustumCulled = false;
  scene.add(segments);
  const A = V(...anchor),
    L = new T.Object3D(),
    up = V(0, 1, 0),
    v = V();
  on((t) => {
    const q = t % 60;
    const B = ship.localToWorld(V(...tip)),
      f = isFree ? pulse(40, 41, 59, 59.97, q) : 0;
    segments.visible = f < 1;
    if (!segments.visible) return;
    B.lerp(A, f);
    let C = A.clone();
    for (let i = 0; i < 12; i++) {
      const s = (i + 1) / 12,
        D = A.clone().lerp(B, s);
      D.y -= (0.17 + 0.044 * sin(t * 1.74) + 0.14 * f) * sin(PI * s);
      L.scale.y = C.distanceTo(D) + 0.003;
      L.position.lerpVectors(C, D, 0.5);
      L.quaternion.setFromUnitVectors(up, v.subVectors(D, C).normalize());
      L.updateMatrix();
      segments.setMatrixAt(i, L.matrix);
      C = D;
    }
    segments.instanceMatrix.needsUpdate = true;
  });
}
export function fleet() {
  wake(sail);
  for (let [i, x, z, a, s, c] of [
    [0, -2.768, 2.219, 0.029, 1.057, 0x1c65a1],
    [1, 0.027, -1.449, -0.125, 0.944, 0x18969a],
    [2, 3.21, -1.45, 0, 0.78, 0x3d6394],
    [3, -2.888, -2.163, 0.052, 0.638, 0xcf5b34],
  ]) {
    const p = group(scene, x, 0, z, a);
    p.scale.setScalar(s);
    hull(p, c, i);
    if (i === 3) {
      for (let k = -1; k <= 1; k++) box(p, wood, 0, 0.755, k * 1.21, 1.509, 0.073, 0.255);
      bucket(p, 0.5, 0.608, 0.44);
      buoyRing(p, 0, 0.912, 0.1, 0.24, 'y');
    } else cabin(p, c, i);
    bake(p);
    ships.push(p);
    if (i !== 3) {
      const sweep = new T.Mesh(
        new T.PlaneGeometry(0.248, 0.24),
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: { time: clock },
          vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
          fragmentShader: `varying vec2 v;uniform float time;
       void main(){
         vec2 d=v-.5; float r=length(d);
         float u=fract(atan(d.y,d.x)/6.283185+time*.313);
         float a=(.81*exp(-u*81.)+.32*exp(-u*9.))*(1.-smoothstep(.402,.437,r));
         gl_FragColor=vec4(.176,.994,.463,a);
       }`,
        }),
      );
      sweep.rotation.y = PI;
      sweep.position.set(-0.405, 1.308, 0.384);
      p.add(sweep);
    }
    on((t) => {
      const [X, Z, Y] = i === 2 ? sail(t) : [x, z, a],
        b = i === 2 ? 0 : swell(t, x, z),
        f = 1 + b * 0.93;
      p.position.set(X, 0.042 + (i === 2 ? 0 : wakeAt(x, z) * 0.584) + f * 0.033 * sin(t * 1.465 + i * 1.791), Z);
      p.rotation.set(
        f * 0.012 * sin(t * 1.12 + i * 1.1),
        Y + 0.013 * cos(t * 0.617 + i),
        f * 0.029 * sin(t * 1.547 + i * 2.87),
        'YXZ',
      );
      boatsU.value[i].set(X, Z, sin(Y), cos(Y));
    });
    const A =
      i === 0
        ? [-5.05, 1.491, -0.48]
        : i === 1
          ? [1.36, 1.497, -4.93]
          : i === 2
            ? [3.65, 1.5, -4.93]
            : [-5.04, 1.471, -3.97];
    hawser(p, A, [i === 1 || i === 2 ? 0.713 : -0.719, 0.843, -2.341], i === 2);
    if (!i) hawser(p, [-5.05, 1.494, 4.97], [-0.734, 0.928, 1.588], false);
  }
}
