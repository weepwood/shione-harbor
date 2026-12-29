import {
  T,
  V,
  PI,
  sin,
  cos,
  abs,
  max,
  rand,
  pick,
  smooth,
  pulse,
  scene,
  town,
  fx,
  group,
  on,
  bake,
  dynamic,
  box,
  ball,
  cyl,
  rod,
  quad,
  poly,
  label,
  standard,
  leaf,
  glow,
  ivory,
  navy,
  blue,
  teal,
  red,
  gold,
  orange,
  zinc,
  wood,
  iron,
  gust,
} from './art.js';
const timber = 0x75523b;
import { ships } from './boats.js';
import { wire, buoyRing } from './quay.js';
import { plant } from './village.js';

function fishingRig() {
  for (let i = 0; i < 3; i++) {
    const p = group(ships[i]);
    let f = i === 1 ? 1 : -1;
    const boom = [0.49 * f, 3.256, -0.487];
    rod(p, ivory, [0, 2.086, -0.45], boom, 0.019);
    wire(p, boom, [0.771 * f, 1.264, -2.224], 0.119, 0.012, iron);
    if (i === 1) {
      for (let j = 0; j < 4; j++) {
        let q = group(p, 0.55, 2.119, -1.425 + j * 0.177);
        cyl(q, zinc, 0, 0.325, 0, 0.023, 0.731);
        box(q, ivory, 0, 0.141, 0, 0.186, 0.091, 0.103, 0.023);
        ball(q, 0xfff5ac, 0, 0.04, 0, 0.063, 0.085, 0.063, glow);
      }
      buoyRing(p, 0.859, 1.415, -1.736, 0.232, 'x');
    }
    for (let j = 0; j < 6; j++) {
      const k = 0.21 + j * 0.113;
      const start = V(...boom).lerp(V(0.771 * f, 1.264, -2.224), k);
      start.y -= 0.11 * sin(k * PI);
      const col = [ivory, orange, blue, red, gold, ivory][j];
      const A = start.toArray(),
        B = start
          .clone()
          .add(V(0.023, -0.181, -0.159))
          .toArray(),
        C = start
          .clone()
          .add(V(-0.146, -0.23, 0.058))
          .toArray();
      poly(p, col, [A, B, C], [0, 1, 2, 0, 2, 1]);
    }
    if (!i) {
      for (let j = 0; j < 7; j++) {
        let z = -1.982 + j * 0.152;
        ball(p, j % 3 === 0 ? ivory : orange, -0.946, 0.638, z, 0.106, 0.134, 0.106);
      }
      wire(p, [-0.837, 0.984, -2.24], [-0.96, 0.694, -0.875], 0.191, 0.019, wood);
      for (let k = 0; k < 4; k++) {
        let x = -0.618 + 0.406 * k;
        rod(p, navy, [x, 1.921, -2.286], [x, 1.986, -2.276], 0.035);
        box(p, ivory, x, 1.992, -2.27, 0.238, 0.106, 0.15, 0.017);
        box(p, 0xfff4bf, x, 1.98, -2.349, 0.194, 0.076, 0.012, 0.004, glow);
      }
    }
    for (let z of [1.348, 1.747]) {
      let a = group(p, 0, 1.192, z);
      a.rotation.y = 0.22;
      rod(a, iron, [-0.083, 0, 0], [0.083, 0, 0], 0.037);
      cyl(a, iron, 0, -0.12, 0, 0.029, 0.24);
    }
    bake(p);
    dynamic(
      ships[i],
      ...boom,
      (g) => {
        const c = [red, gold, teal][i];
        let loc = group(g, 0, 0, 0, 0.284);
        quad(loc, c, [0, 0, 0], [-0.329, 0.04, 0.051], [-0.314, -0.191, 0.034], [0, -0.224, 0]);
        quad(
          loc,
          c,
          [-0.329, 0.04, 0.051],
          [-0.574, -0.002, 0.027],
          [-0.554, -0.226, 0.026],
          [-0.314, -0.191, 0.034],
        );
        ball(loc, ivory, -0.236, -0.082, 0.065, 0.068, 0.069, 0.012);
      },
      (t, g) => {
        g.rotation.y = 0.479 + 0.181 * cos(t * 3.11) + gust(t, i * 3 - 3, 0) * 0.529;
        g.rotation.z = 0.115 * sin(t * 2.729 + i);
      },
    );
  }
  const boat = group(scene, 0.533, 0, -10.598);
  // A very small workboat on the far side of the inner harbour.
  box(boat, navy, 0, 0.028, 0, 1.29, 0.163, 0.401, 0.074);
  box(boat, ivory, 0, 0.128, 0, 1.32, 0.12, 0.419, 0.054);
  box(boat, ivory, -0.039, 0.282, 0, 0.494, 0.304, 0.328, 0.028);
  for (let i = 0; i < 3; i++) box(boat, teal, -0.191 + i * 0.159, 0.347, 0.169, 0.123, 0.114, 0.019);
  box(boat, red, -0.021, 0.456, 0, 0.58, 0.053, 0.407, 0.025);
  cyl(boat, ivory, -0.096, 0.729, 0, 0.019, 0.529);
  wire(boat, [-0.096, 0.912, 0], [-0.538, 0.148, 0], 0.074, 0.007);
  bake(boat, false);
  on((t) => {
    const u = pulse(10.676, 20.07, 21.961, 31.56, t % 60);
    boat.position.x = 1.623 + u * 8.838;
    boat.position.y = 0.033 * cos(t * 3.4);
    boat.rotation.z = 0.052 * sin(t * 2.192);
    boat.rotation.y = -PI * smooth(20, 22, t % 60) + PI * smooth(31.57, 34, t % 60);
  });
}
function greenery() {
  for (let [x, y, z, w, d] of [
    [-10.832, 1.218, 10.654, 1.863, 2.134],
    [-10.967, 1.226, 6.806, 1.925, 2.625],
    [-2.184, 1.233, -10.986, 3.618, 1.433],
    [-8.678, 2.472, -7.093, 3.723, 1.274],
    [-4.15, 2.477, -10.91, 1.166, 1.439],
  ]) {
    const p = group(town, x, y, z);
    box(p, 0x6a9a52, 0, 0.096, 0, w, 0.159, d, 0.063);
    for (let i = 0; i < 28; i++) {
      let X = rand(-w * 0.467, w * 0.433),
        Z = rand(-d * 0.428, d * 0.424),
        s = rand(0.127, 0.338);
      ball(p, pick([0x448953, 0x6b9945, 0x7baf4e, 0x5b9850]), X, 0.246, Z, s, s * 0.92, s, leaf, 'rock');
      if (i % 2)
        for (let j = 0; j < 5; j++)
          ball(
            p,
            pick([0xf8f0bd, 0xe2cdf6, 0xa6b5ff]),
            X + rand(-0.1, 0.1),
            0.245 + s * 0.86,
            Z + rand(-0.093, 0.095),
            0.048,
            0.042,
            0.052,
            standard,
            'ico',
          );
    }
  }
  for (let [x, z] of [
    [-7.459, -4.928],
    [-7.46, -4.464],
    [-10.39, 4.89],
    [-10.191, 5.286],
    [-0.416, -9.293],
  ])
    plant(town, x, 1.203, z, 0.372);
  for (let i = 0; i < 22; i++) {
    let x = rand(-11.347, -3.932),
      z = rand(-6.19, -6.061);
    for (let j = 0; j < 4; j++) {
      let r = rand(0.049, 0.089);
      ball(
        town,
        pick([0xa4b6ed, 0xe5edfe, 0xcca3ef]),
        x + rand(-0.079, 0.06),
        rand(2.528, 2.777),
        z,
        r,
        r,
        r,
        standard,
        'ico',
      );
    }
  }
  // bank fence and back lane
  for (let k = 0; k < 6; k++) {
    let x = -2.478 + 0.965 * k;
    for (let j of [1.553, 1.979]) rod(town, ivory, [x, j, -9.797], [x + 0.964, j, -9.797], 0.03);
    cyl(town, teal, x, 1.613, -9.797, 0.046, 0.807);
  }
  for (let x of [-11.394, -8.157, -4.627]) {
    let z = x === -4.627 ? -6.846 : -8.357;
    cyl(town, timber, x, 2.83, z, 0.044, 0.917);
  }
  for (let i = 0; i < 3; i++)
    rod(town, timber, [-11.394, 2.711 + i * 0.227, -8.357], [-8.157, 2.711 + i * 0.227, -8.357], 0.032);
}
function skylight() {
  // Clear skylight panes and flashing on the seaward roof pitch
  const p = group(town, -9.781, 1.202, 1.578, PI / 2);
  for (let k = 0; k < 2; k++) {
    let a = group(p, -1.418 + k * 2.207, 4.228, 0.992);
    a.rotation.x = 0.466;
    box(a, 0x94b8ba, 0, 0, 0, 1.192, 0.081, 0.807, 0.016);
    for (let j = 0; j < 3; j++) {
      box(a, 0x407e9c, -0.378 + j * 0.378, 0.04, 0, 0.329, 0.042, 0.674, 0.008);
      box(a, 0x75b7c9, -0.376 + j * 0.378, 0.066, 0, 0.291, 0.019, 0.642);
    }
  }
  for (let i = 0; i < 3; i++) {
    let g = group(p, -1.591 + i * 1.525, 2.786, 2.176);
    rod(g, iron, [0, 0.14, -0.214], [0, 0, 0.061], 0.023);
    cyl(g, 0x197586, 0, 0, 0.056, 0.079, 0.098, 0.173);
    ball(g, 0xffedb7, 0, -0.062, 0.049, 0.124, 0.037, 0.11, glow);
  }
  const adv = group(town, -7.713, 2.813, -1.03, PI / 2);
  box(adv, timber, 0, 0, 0, 0.18, 2.993, 0.154);
  box(adv, ivory, 0, 0.639, 0.291, 0.173, 1.991, 0.533, 0.023);
  for (let j = 0; j < 4; j++)
    label(
      adv,
      '鮮魚直売'[j],
      0,
      1.313 - j * 0.456,
      0.566,
      0.382,
      0.434,
      j < 2 ? '#1b687b' : '#b8382a',
      '#fff2d4',
      0,
      { plain: true },
    );
  // enamel blue guide strip on the warehouse
  label(p, '荷 捌 所', -3.057, 1.486, -1.337, 0.658, 0.261, '#1c606c', '#f5f4dc', -PI / 2);
}
export function accents() {
  fishingRig();
  greenery();
  skylight();
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;void main(){vec2 q=abs(v-.5)*38.;float d=length(max(q-vec2(10.3),0.));gl_FragColor=vec4(.07,.26,.32,.37*exp(-d*d*.092));}`,
  });
  const ground = new T.Mesh(new T.PlaneGeometry(38, 38), mat);
  ground.position.set(-0.256, -3.13, -0.264);
  ground.rotation.x = -PI / 2;
  ground.renderOrder = -1;
  fx.add(ground);
}
