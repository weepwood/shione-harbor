import { model } from './models.js';
import {
  T,
  PI,
  tau,
  sin,
  cos,
  floor,
  rand,
  pick,
  pulse,
  town,
  fx,
  group,
  on,
  box,
  ball,
  cyl,
  rod,
  ring,
  arc,
  quad,
  label,
  canvas,
  standard,
  stone,
  glow,
  ivory,
  ink,
  navy,
  blue,
  teal,
  red,
  gold,
  orange,
  zinc,
  rust,
  wood,
  iron,
  wall,
  cement,
} from './art.js';
import { pool } from './render.js';
export const bollards = [],
  drops = [],
  pools = [];
export function tire(p, x, y, z, r = 0.28, axis = 'x') {
  const o = model(p, 'Fender', x, y, z, r);
  if (axis === 'y') o.rotation.z = Math.PI / 2;
  if (axis === 'z') o.rotation.y = Math.PI / 2;
}
export function buoyRing(p, x, y, z, R, axis = 'z') {
  ring(p, orange, x, y, z, R, 0.25 * R, axis);
  for (let i = 0; i < 4; i++) {
    let o = ring(p, ivory, x, y, z, R, 0.27 * R, axis, standard, 6, 0.43);
    o.rotateZ((i * PI) / 2 + 0.4);
  }
}
export function crate(p, x, y, z, c = ivory, w = 0.69, h = 0.32, d = 0.49) {
  box(p, c, x, y + 0.03, z, w, 0.06, d);
  box(p, c, x, y + h * 0.45, z, w - 0.034, h * 0.8, d - 0.034);
  box(p, c === ivory ? 0xbbc6c3 : 0x14618d, x, y + h - 0.034, z, w - 0.041, 0.023, d - 0.045);
  for (let f of [-1, 1]) {
    box(p, c, x, y + h - 0.03, z + f * (d / 2 - 0.014), w, 0.067, 0.034);
    box(p, c, x + f * (w / 2 - 0.014), y + h - 0.03, z, 0.036, 0.067, d);
    box(p, iron, x + f * (w / 2 - 0.006), y + h * 0.65, z, 0.16, 0.045, 0.02).rotation.y = PI / 2;
    for (let k = -2; k <= 2; k++)
      box(p, c, x + k * w * 0.18, y + h * 0.49, z + f * (d / 2 - 0.014), 0.028, h * 0.82, 0.035);
  }
}
export function bucket(p, x, y, z, c = blue) {
  cyl(p, c, x, y + 0.16, z, 0.2, 0.32, 0.14);
  cyl(p, ink, x, y + 0.324, z, 0.186, 0.01);
  ring(p, ivory, x, y + 0.32, z, 0.198, 0.015, 'y');
  ring(p, zinc, x, y + 0.29, z, 0.206, 0.012, 'z', standard, 15, PI);
}
export function wire(p, a, b, slack = 0.36, r = 0.013, c = ink) {
  let mid = a.map((k, i) => (k + b[i]) / 2);
  mid[1] -= slack;
  return arc(p, c, [a, mid, b], r);
}
function block(x, y, z, w, h, d, c = cement, r = 0.03) {
  return box(town, c, x, y, z, w, h, d, r, stone);
}
const slabs = [0xd8d8cb, 0xd7d8ce, 0xdfe0d1, 0xd1d6cc, 0xd8dacf];
function deck(x, z, w, d, H, n, m) {
  block(x + w / 2, (H - 2.72) / 2 - 0.12, z + d / 2, w, H + 2.5, d, 0x8a9fa0);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      block(
        x + ((i + 0.5) * w) / n,
        H - 0.115,
        z + ((j + 0.5) * d) / m,
        w / n - 0.008,
        0.23,
        d / m - 0.008,
        pick(slabs),
        0.016,
      );
    }
}
function quaySide(x, z, len, ry, H = 1.2, details = false) {
  const p = group(town, x, 0, z, ry),
    n = Math.ceil(len / 1.6);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 6; j++)
      box(
        p,
        pick([0x99aaa5, 0xb9c1b5, 0xadb6b0, 0xabb7b3, 0x879f9d]),
        ((i + 0.5) * len) / n,
        H - 0.53 - j * 0.63,
        0.022,
        len / n - 0.014,
        0.625,
        0.123,
        0.021,
        stone,
      );
    if (!details) continue;
    const u = ((i + 0.5) * len) / n;
    if (i % 2 === 0) {
      ring(p, rust, u, 0.67, 0.138, 0.132, 0.035);
      rod(p, iron, [u, 0.78, 0], [u, 0.78, 0.21], 0.045);
    }
    for (let a = 0; a < 16; a++) {
      let X = u + rand(-0.52, 0.52),
        Y = rand(-0.37, 0.17);
      ball(
        p,
        pick([0xc7bc94, 0x627856, 0xe1d9c2, 0x839479]),
        X,
        Y,
        0.095,
        0.05,
        rand(0.04, 0.115),
        0.046,
        standard,
        'rock',
      );
    }
  }
}
function stripes(x, z, len, ry) {
  let p = group(town, x, 1.2, z, ry);
  box(p, ink, 0, 0.117, 0, len, 0.234, 0.215, 0.024);
  const n = Math.floor(len / 0.44),
    k = (len - 0.16) / n;
  for (let i = 0; i < n; i++) {
    const X = -len / 2 + i * k + 0.014;
    quad(
      p,
      gold,
      [X, 0, 0.109],
      [X + k * 0.55, 0, 0.109],
      [X + k * 0.55 + 0.15, 0.234, 0.109],
      [X + 0.15, 0.234, 0.109],
    );
    quad(
      p,
      gold,
      [X + 0.15, 0.119 * 2, 0.108],
      [X + 0.15 + k * 0.55, 0.238, 0.108],
      [X + 0.15 + k * 0.55, 0.238, -0.108],
      [X + 0.15, 0.238, -0.108],
    );
  }
  for (let i = 0; i < len * 8; i++)
    box(
      p,
      pick([iron, cement, rust]),
      rand(-len * 0.48, len * 0.48),
      rand(0.024, 0.21),
      0.112,
      rand(0.01, 0.05),
      0.017,
      0.004,
    );
}
function bollard(x, z) {
  let p = group(town, x, 1.2, z);
  box(p, iron, 0, 0.053, 0, 0.54, 0.1, 0.48, 0.036);
  cyl(p, ink, 0, 0.27, 0, 0.139, 0.39, 0.19);
  cyl(p, 0x273941, 0, 0.468, 0, 0.21, 0.113, 0.216);
  for (let f of [-1, 1]) for (let g of [-1, 1]) cyl(p, 0x736254, 0.215 * f, 0.11, 0.17 * g, 0.034, 0.04, 0.034, 6);
  for (let i = 0; i < 3; i++) model(p, 'Hawser', 0, 0.163 + i * 0.077, 0, 0.208 - i * 0.009).rotation.y = i * 0.27;
  bollards.push([x, 1.73, z]);
}
function ladder(y, z) {
  const p = group(town, -4.48, y, z, PI / 2);
  for (let f of [-1, 1])
    arc(
      p,
      rust,
      [
        [0.29 * f, -2, 0.13],
        [0.29 * f, 0, 0.13],
        [0.29 * f, 0.36, 0.12],
        [0.29 * f, 0.47, -0.07],
        [0.29 * f, 0.36, -0.31],
        [0.29 * f, 0, -0.35],
      ],
      0.034,
    );
  for (let i = 0; i < 9; i++)
    rod(p, i % 3 ? iron : rust, [-0.29, 0.2 - 0.26 * i, 0.13], [0.29, 0.2 - 0.26 * i, 0.13], 0.03);
}
function light(x, z, h) {
  const p = group(town, x, 1.2, z);
  cyl(p, iron, 0, 0.31, 0, 0.18, 0.62, 0.21);
  cyl(p, 0x507780, 0, h / 2, 0, 0.052, h, 0.086);
  for (let i of [0.18, 0.63, h - 0.58, h - 0.24]) cyl(p, zinc, 0, i, 0, i < 1 ? 0.18 : 0.087, 0.07);
  for (let i = 0; i < 3; i++) {
    let a = (i * tau) / 3;
    rod(p, iron, [0, h - 0.42, 0], [0.33 * cos(a), h, 0.33 * sin(a)], 0.025);
  }
  ring(p, navy, 0, h, 0, 0.34, 0.052, 'y');
  ring(p, 0xfff8c6, 0, h + 0.056, 0, 0.324, 0.038, 'y', glow);
  cyl(p, 0x47717a, 0, h + 0.14, 0, 0.104, 0.14, 0.413);
  ball(p, zinc, 0, h + 0.237, 0, 0.077);
  drops.push([x + 0.32, h + 1.19, z]);
  return [x, h + 0.99, z];
}
function tower() {
  deck(4, -6.292, 4.35, 1.072, 1.05, 3, 2);
  deck(6.12, -5.22, 2.23, 1.91, 1.05, 2, 2);
  for (let i = 0; i < 7; i++) block(4.32 + 0.61 * i, 1.32, -6.109, 0.61, 0.56, 0.47, cement);
  for (let i = 0; i < 4; i++) block(8.13, 1.32, -5.645 + 0.628 * i, 0.46, 0.56, 0.623, cement);
  const p = group(town, 7.16, 1.05, -4.57);
  cyl(p, cement, 0, 0.144, 0, 1.02, 0.29, 1.09, 16, stone);
  cyl(p, ink, 0, 0.33, 0, 0.89, 0.105, 0.91);
  const profile = [
    [0.39, 0.84],
    [0.6, 0.84],
    [1.65, 0.73],
    [2.63, 0.63],
    [3.46, 0.54],
    [3.66, 0.81],
    [3.78, 0.83],
  ];
  for (let i = 1; i < profile.length; i++) {
    let [y, r] = profile[i],
      [a, b] = profile[i - 1];
    cyl(p, [0, red, ivory, red, ivory, red, 0xcc3925][i], 0, (y + a) / 2, 0, r, y - a, b, 24);
  }
  for (let y of [3.8, 4.23]) ring(p, red, 0, y, 0, 0.775, 0.026, 'y');
  for (let i = 0; i < 12; i++) cyl(p, red, cos((i * PI) / 6) * 0.775, 4, 0.775 * sin((i * PI) / 6), 0.021, 0.48);
  cyl(p, red, 0, 3.91, 0, 0.48, 0.3);
  cyl(p, 0x395965, 0, 4.35, 0, 0.423, 0.57);
  for (let i = 0; i < 8; i++) {
    let a = (i * PI) / 4;
    let w = group(p, 0, 0, 0, a);
    box(w, 0xffda73, 0, 4.356, 0.401, 0.272, 0.465, 0.017, 0, glow);
    cyl(w, red, 0.163, 4.35, 0.405, 0.026, 0.63);
  }
  cyl(p, red, 0, 4.65, 0, 0.54, 0.104);
  cyl(p, 0xe83925, 0, 4.82, 0, 0.092, 0.29, 0.56);
  ball(p, red, 0, 5, 0, 0.1);
  cyl(p, iron, 0, 5.26, 0, 0.024, 0.49);
  box(p, red, 0, 1.05, 0.775, 0.6, 1.33, 0.095, 0.04);
  box(p, ivory, 0, 1, 0.834, 0.468, 1.21, 0.036);
  ball(p, iron, 0.14, 0.99, 0.878, 0.039);
  for (let i = 0; i < 4; i++) {
    let w = group(p, 0, 0, 0, (i * PI) / 2);
    box(w, navy, 0, 2.96, 0.6, 0.208, 0.34, 0.05);
    box(w, red, 0, 2.77, 0.61, 0.31, 0.073, 0.126);
  }
  label(p, '汐音港', 0, 2.1, 0.726, 0.82, 0.24, null, '#fffce5');
  const flareMap = canvas(128, 128, (c) => {
    let a = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    a.addColorStop(0, '#ffffdd');
    a.addColorStop(0.16, '#ffce74ab');
    a.addColorStop(1, '#ffad2000');
    c.fillStyle = a;
    c.fillRect(0, 0, 128, 128);
  });
  const s = new T.Sprite(new T.SpriteMaterial({ map: flareMap, depthWrite: false, blending: T.AdditiveBlending }));
  s.position.set(7.18, 5.4, -4.14);
  s.scale.setScalar(4.5);
  fx.add(s);
  on((t) => (s.material.opacity = pulse(37.1, 37.8, 38.5, 39.6, t % 60)));
  for (let i = 0; i < 22; i++) {
    let a = (i / 21) * PI * 1.13 - 0.27,
      x = 7.18 + 1.49 * cos(a) + rand(-0.45, 0.45),
      z = -4.66 + 1.75 * sin(a) + rand(-0.42, 0.42);
    if ((x < 6 && z < -4.8) || z < -5.813) continue;
    const q = group(town, x, rand(-0.13, 0.62), z, rand(0, tau));
    q.rotation.x = rand(-0.85, 0.85);
    for (let k = 0; k < 4; k++)
      rod(
        q,
        pick(slabs),
        [0, 0, 0],
        k === 3 ? [0, 0.73, 0] : [0.72 * cos((k * tau) / 3), -0.26, 0.72 * sin((k * tau) / 3)],
        0.264,
        stone,
        9,
        0.171,
      );
  }
  for (let i = 0; i < 7; i++) {
    const x = 0.18 + i * 0.73;
    block(x, -1.037, -11.61, 0.72, 3.11, 0.697, 0xa6bbba);
    block(x, 0.66, -11.75, 0.71, 0.32, 0.39, 0xc1cfcb);
  }
  cyl(town, teal, 4.61, 1.07, -11.5, 0.128, 1.16, 0.236);
  ball(town, ivory, 4.61, 1.66, -11.5, 0.112);
}
export function land() {
  deck(-12, -12, 7.4, 24, 1.2, 4, 12);
  deck(-4.6, -12, 4.42, 7.6, 1.2, 3, 4);
  deck(-0.18, -9.93, 4.18, 5.53, 1.2, 3, 3);
  quaySide(-4.6, 12, 16.4, PI / 2, 1.2, true);
  quaySide(-12, 12, 7.4, 0);
  quaySide(-4.6, -4.4, 8.6, 0, 1.2, true);
  quaySide(4, -4.4, 5.53, PI / 2);
  quaySide(4, -9.93, 4.18, PI);
  quaySide(-0.18, -9.93, 2.07, PI / 2);
  quaySide(-12, -12, 24, -PI / 2);
  quaySide(-0.18, -12, 11.82, PI);
  for (let [z, l] of [
    [-2.35, 2.8],
    [1.15, 1.95],
    [3.93, 1.23],
    [7.98, 1.06],
    [11.58, 0.71],
  ])
    stripes(-4.82, z, l, PI / 2);
  for (let x of [-3.22, -0.18, 2.85]) stripes(x, -4.64, 2.1, 0);
  for (let z of [-3.97, -0.48, 2.8, 4.97, 7.17, 11.28]) bollard(-5.05, z);
  for (let x of [-1.71, 1.36, 3.65]) bollard(x, -4.93);
  for (let z of [1.2, 7.9, -2.65]) ladder(1.2, z);
  for (let i = 0; i < 4; i++) block(-4.35 + i * 0.365, 0.46 - 0.088 * i, 6.06, 0.47, 1.25 - 0.176 * i, 1.715);
  block(-2.27, 0.02, 6.06, 1.19, 0.746, 1.95);
  for (let z of [5.3, 6.82]) cyl(town, wood, -1.85, 0.27, z, 0.105, 1.13);
  for (let z of [-3.66, -1.65, 1.96, 4.34, 7.23, 11.32]) {
    tire(town, -4.393, 0.391, z, 0.32);
    wire(town, [-4.9, 1.24, z], [-4.395, 0.54, z], 0.108, 0.024, iron);
  }
  for (let i = 0; i < 3; i++)
    wire(town, [-5, 1.47, 2.8], [-4.04, -0.32, 3.5 + i * 0.13], 0.33, 0.034, i ? 0x95522f : orange);
  const r = group(town, -4.62, 1.2, 9.78);
  r.rotation.z = -0.34;
  box(r, cement, 2, -0.21, 0, 4, 0.39, 2.41, 0.035, stone);
  for (let i = 1; i < 16; i++) box(r, 0x97a5a1, i * 0.25, -0.005, 0, 0.049, 0.036, 2.38);
  for (let z of [-1.2, 1.2]) box(r, wall, 2, 0.063, z, 4, 0.16, 0.133, 0.025, stone);
  const lights = [light(-5.62, 7.53, 4.24), light(-5.4, -3.57, 4.15), light(3.42, -5.66, 3.73)];
  for (let i = 0; i < 2; i++) wire(town, lights[i], lights[i + 1], 0.73, 0.016);
  tower();
  // inlaid drains and faded paint
  for (let i = 0; i < 14; i++) {
    let z = -4 + i * 1.1;
    box(town, iron, -7.37, 1.211, z, 0.184, 0.02, 1.08);
    for (let j = 0; j < 12; j++) box(town, zinc, -7.37, 1.224, z - 0.5 + j * 0.09, 0.18, 0.012, 0.035);
  }
  for (let i = 0; i < 12; i++) box(town, ivory, -5.77, 1.207, -3.7 + i * 1.27, 0.064, 0.012, 0.79);
  const mat = pool(true);
  for (let [x, z, w, d, h = 1.219] of [
    [-6.43, 4.32, 1.89, 2.75],
    [-5.84, 0.37, 1.92, 3.04],
    [-6.48, -2.95, 1.76, 1.84],
    [0.16, -5.71, 3.42, 1.6],
    [-7.82, 8.7, 3.34, 1.97],
    [-9.37, 1.91, 2.27, 2.33, 1.27],
  ]) {
    let o = new T.Mesh(new T.PlaneGeometry(w, d), mat);
    o.rotation.x = -PI / 2;
    o.position.set(x, h, z);
    o.renderOrder = 1;
    fx.add(o);
    pools.push([x, h, z, w, d]);
  }
}
