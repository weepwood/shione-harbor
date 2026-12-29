import {
  V,
  poly,
  paint,
  PI,
  sin,
  cos,
  pow,
  sqrt,
  rand,
  pick,
  scene,
  town,
  group,
  dynamic,
  box,
  ball,
  cyl,
  rod,
  ring,
  arc,
  quad,
  label,
  standard,
  glass,
  glow,
  ivory,
  white,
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
  cement,
  gust,
} from './art.js';
import { drops, tire, bucket, buoyRing, crate, wire } from './quay.js';
import { plant } from './village.js';
import { wakeAt } from './wake.js';
import { swell } from './boats.js';
function umbrella() {
  const p = group(town, -5.86, 1.203, 6.233, -0.628);
  // Wet, clear vinyl panels stretch across eight bent ribs.
  let b = group(p, 0, 0.663, 0);
  b.rotation.z = -0.884;
  b.rotation.x = -0.156;
  const at = (a, r) => [cos(a) * r, 0.41 - 0.56 * r * r, sin(a) * r];
  const vinyl = paint('vinyl', { transparent: true, opacity: 0.197, depthWrite: false, side: 2 });
  for (let k = 0; k < 8; k++) {
    const a = (k * PI) / 4,
      A = a + PI / 4;
    const seam = (f, r) => {
      const pos = V(...at(a, r)).lerp(V(...at(A, r)), f);
      const tension = 4 * f * (1 - f) * r;
      pos.y += tension * (0.015 + 0.051 * (1 - r));
      pos.x += tension * 0.029 * cos((a + A) * 0.5);
      pos.z += tension * 0.029 * sin((a + A) * 0.5);
      return pos.toArray();
    };
    arc(b, 0x52728c, [at(a, 0), at(a, 0.31), at(a, 0.551), at(a, 0.817)], 0.0074);
    arc(
      b,
      0xbdefff,
      [at(a, 0.22), at(a, 0.471), at(a, 0.631), at(a, 0.81)].map(([x, y, z]) => [x, y + 0.007, z]),
      0.0038,
    );
    arc(
      b,
      0xe3fbff,
      [0, 0.25, 0.5, 0.75, 1].map((f) => seam(f, 0.809)),
      0.0096,
    );
    ball(b, white, ...at(a, 0.818), 0.021);
    rod(b, zinc, [0, -0.103, 0], at(a, 0.476), 0.0067);
    ball(b, 0xd0e2dd, ...at(a, 0.477), 0.014);
    for (let j = 0; j < 9; j++)
      for (let v = 0; v < 6; v++) {
        const i = v / 6,
          f = (v + 1) / 6,
          r = j * 0.09,
          h = r + 0.09;
        poly(
          b,
          0xaffeef,
          [seam(i, r), seam(f, r), seam(f, h), seam(i, h)],
          j ? [0, 2, 1, 0, 3, 2] : [0, 3, 2],
          vinyl,
        );
      }
    for (let i = 0; i < 9; i++) {
      const f = rand(0.1, 0.94),
        r = rand(0.164, 0.804),
        d = rand(0.004, 0.0154);
      const [x, y, z] = seam(f, r);
      ball(b, 0x67bbcf, x, y + 0.005, z, d, 0.738 * d, 1.066 * d, vinyl, 'ico');
      ball(
        b,
        i % 3 ? white : 0xffeebf,
        x + 0.33 * d,
        y + 0.009 + 0.42 * d,
        z + 0.14 * d,
        d * 0.492,
        d * 0.47,
        d * 0.41,
        glow,
        'ico',
      );
    }
  }
  cyl(b, ivory, 0, 0.467, 0, 0.031, 0.136);
  cyl(b, zinc, 0, -0.218, 0, 0.018, 1.235);
  arc(
    b,
    0x5283a0,
    [
      [0, -0.658, 0],
      [0, -0.918, 0],
      [0.119, -1.013, 0],
      [0.226, -0.964, 0],
      [0.243, -0.871, 0],
    ],
    0.036,
  );
  b.updateWorldMatrix(true, false);
  for (let i of [0, 1, 7]) drops.push(b.localToWorld(V(...at((i * PI) / 4, 0.816))).toArray());
  for (let j = 0; j < 2; j++) {
    let k = group(town, -6.938 + j * 0.44, 1.213, 6.436 + j * 0.061, 0.077 - j * 0.14);
    k.scale.setScalar(j ? 0.91 : 1);
    box(k, 0xb4c6ca, 0, 0.254, 0, 0.337, 0.509, 1.604, 0.089);
    for (let x of [-0.069, 0.069]) box(k, 0x536976, x, 0.258, 0, 0.023, 0.519, 1.611, 0.011);
    for (let f of [-1, 1]) {
      for (let z of [-0.553, 0.553]) {
        box(k, zinc, 0.169 * f, 0.247, z, 0.028, 0.427, 0.075, 0.012);
        box(k, iron, 0, 0.524, z, 0.196, 0.044, 0.07, 0.014);
        box(k, 0xefe1b9, 0, 0.547, z, 0.061, 0.008, 0.052);
      }
      box(k, ivory, 0.164 * f, 0.244, -0.268, 0.008, 0.171, 0.222, 0.004).rotation.x = 0.195;
    }
    arc(
      k,
      ink,
      [
        [0, 0.503, -0.204],
        [0, 0.611, -0.157],
        [0, 0.611, 0.152],
        [0, 0.504, 0.192],
      ],
      0.027,
    );
    label(k, '吹奏楽部', 0.176, 0.245, -0.262, 0.207, 0.063, null, '#24516d', PI / 2);
  }
}
function skiff() {
  const p = group(town, -6.804, 1.2, 9.795, -PI / 2);
  p.scale.y = 1.132;
  for (let x of [-0.52, 0.52])
    for (let z of [-1.141, 1.06]) {
      box(p, 0x78543c, x, 0.272, z, 0.187, 0.569, 0.172, 0.02);
      box(p, wood, 0, 0.55, z, 1.389, 0.096, 0.189);
    }
  let levels = [
    [-1.741, 0.617],
    [-1.461, 0.761],
    [-0.4, 0.852],
    [0.378, 0.83],
    [0.92, 0.657],
    [1.498, 0.327],
    [1.841, 0.022],
  ];
  for (let f of [-1, 1])
    for (let i = 1; i < levels.length; i++) {
      function point(j, h) {
        let [z, w] = levels[j];
        return [f * w * (1 - 0.71 * h * h), 0.567 + 0.571 * h + 0.134 * pow(z / 1.841, 4), z * (1 - h * 0.073)];
      }
      for (let j = 0; j < 6; j++) {
        const h = j / 6,
          H = h + 0.161;
        quad(
          p,
          j === 0 ? 0x258985 : pick([0xaf5732, 0xc57944, 0xc67d45, 0xe1965d]),
          point(i - 1, h),
          point(i, h),
          point(i, H),
          point(i - 1, H),
        );
        rod(p, 0x8c4c33, point(i - 1, h), point(i, h), 0.011);
      }
      let a = point(i - 1, 1),
        b = point(i, 1);
      quad(p, wood, a, b, [-b[0], b[1], b[2]], [-a[0], a[1], a[2]]);
      rod(p, 0x6f4733, [0, a[1], a[2]], [0, b[1], b[2]], 0.048);
      rod(p, 0x522f26, point(i - 1, 0), point(i, 0), 0.039);
    }
  box(p, wood, 0, 0.851, -1.636, 0.882, 0.367, 0.055).rotation.x = 0.185;
  label(p, 'こなみ', 0, 0.861, -1.679, 0.636, 0.142, null, '#fff4d5', PI);
  for (let j = 0; j < 2; j++)
    rod(p, wood, [-0.312 + j * 0.218, 1.217, -1.62], [0.29 + j * 0.185, 1.291, 1.524], 0.039);
}
function vending() {
  let p = group(town, -8.529, 1.2, 5.182, 0.315);
  box(p, red, 0, 1.084, 0, 1.331, 2.137, 0.829, 0.054);
  box(p, ivory, 0, 1.527, 0.419, 1.218, 1.079, 0.058, 0.019, glow);
  label(p, '汐 音 サ イ ダ ー', 0, 1.948, 0.457, 1.107, 0.166, '#1f8bb4', '#f5fffe');
  for (let j = 0; j < 3; j++) {
    for (let k = 0; k < 8; k++) {
      let x = -0.471 + 0.134 * k,
        y = 1.703 - j * 0.261;
      cyl(p, pick([blue, teal, gold, red, ivory, 0x8ab861]), x, y, 0.471, 0.046, 0.168);
      cyl(p, white, x, y + 0.089, 0.471, 0.029, 0.024);
      cyl(p, 0xffe8b5, x, y, 0.471, 0.048, 0.041);
      ball(p, k === 3 ? red : 0x94cfec, x, y - 0.136, 0.532, 0.039, 0.016, 0.013, glow);
    }
    box(p, navy, 0, 1.566 - j * 0.261, 0.493, 1.135, 0.053, 0.055);
  }
  label(p, 'ラムネ', -0.251, 0.727, 0.425, 0.637, 0.194, null, '#fff5d6');
  box(p, ink, 0.39, 0.732, 0.432, 0.353, 0.371, 0.065, 0.03);
  for (let j = 0; j < 2; j++) box(p, j ? gold : zinc, 0.39, 0.813 - j * 0.139, 0.469, 0.216, 0.042, 0.014);
  box(p, ink, 0, 0.266, 0.442, 0.897, 0.236, 0.065, 0.035);
  box(p, iron, 0, 0.311, 0.481, 0.807, 0.067, 0.018);
  for (let x of [-0.692, 0.692]) cyl(p, rust, x, 1.193, -0.394, 0.044, 2.391);
  box(p, 0x8c745a, 0, 2.39, 0.052, 1.724, 0.097, 1.379).rotation.x = 0.1;
  for (let j = 0; j < 13; j++)
    box(p, pick([zinc, rust, 0x977059]), -0.827 + j * 0.138, 2.433, 0.046, 0.044, 0.049, 1.39).rotation.x = 0.1;
  bucket(town, -9.85, 1.214, 5.14);
  plant(town, -7.768, 1.2, 5.985, 0.439);
}
function net(x, z, ry) {
  const g = group(town, x, 1.2, z, ry);
  for (let f of [-1, 1]) {
    cyl(g, iron, f * 1.579, 1.337, 0, 0.042, 2.675);
    box(g, cement, f * 1.579, 0.109, 0, 0.445, 0.218, 0.439, 0.036);
  }
  rod(g, iron, [-1.632, 2.457, 0], [1.632, 2.457, 0], 0.042);
  dynamic(
    scene,
    x,
    3.638,
    z,
    (q) => {
      const uv = (u, v) => [
        u * 3 - 1.5,
        -v * (1.671 + 0.281 * sin(u * PI)) - 0.163 * sin(u * PI),
        0.042 * sin(23 * u + v) + 0.195 * v * v,
      ];
      for (let f of [-1, 1])
        for (let j = -11; j <= 34; j++) {
          let verts = [];
          for (let i = 0; i <= 13; i++) {
            let u = (j + f * i * 0.74) / 23;
            if (u >= 0 && u <= 1) verts.push(uv(u, i / 13));
          }
          for (let i = 1; i < verts.length; i++)
            rod(q, j % 4 ? 0x286b6d : 0x679181, verts[i - 1], verts[i], 0.008, standard, 4);
        }
      arc(q, wood, [uv(0, 0), uv(0.5, 0), uv(1, 0)], 0.018);
      for (let k = 0; k < 19; k++) ball(q, k % 3 ? orange : ivory, ...uv(k / 18, 0), 0.073, 0.09, 0.078);
    },
    (t, o) => (o.rotation.x = -0.057 - 0.042 * sin(2 * t) - gust(t, x, z) * (0.364 + 0.071 * cos(t * 5))),
    ry,
  );
}
function windsock(x, z) {
  const h = 5.96;
  cyl(town, zinc, x, 3.579, z, 0.042, 4.81, 0.067);
  ball(town, red, x, h, z, 0.068);
  dynamic(
    scene,
    x,
    h - 0.117,
    z,
    (g) => {
      for (let j = 0; j < 6; j++) {
        let X = -0.26 - j * 0.238,
          Y = -0.066 - j * 0.045;
        rod(
          g,
          j % 2 ? ivory : red,
          [X, Y, 0],
          [X - 0.24, Y - 0.045, 0],
          0.243 - 0.024 * j,
          standard,
          16,
          0.219 - 0.024 * j,
        );
      }
      for (let f of [-1, 1]) rod(g, iron, [0, 0, 0], [-0.26, -0.066 + 0.215 * f, 0], 0.013);
      ring(g, iron, -0.263, -0.06, 0, 0.244, 0.016, 'x');
    },
    (t, o) => {
      let b = gust(t, x, z);
      o.rotation.y = 0.47 + 0.27 * sin(t * 0.917) + 0.183 * b;
      o.rotation.z = 0.315 + 0.082 * sin(t * 2.08) - b * 0.237;
    },
  );
}
export function flag(x, y, z, c, s = 1) {
  cyl(town, iron, x, y - 0.675, z, 0.024, 1.469);
  dynamic(
    scene,
    x,
    y,
    z,
    (g) => {
      quad(g, c, [0, 0, 0], [-0.461, -0.098, 0.059], [-0.461, -0.447, 0.059], [0, -0.368, 0]);
      quad(
        g,
        c,
        [-0.461, -0.098, 0.059],
        [-0.841, -0.026, -0.032],
        [-0.84, -0.362, -0.032],
        [-0.461, -0.447, 0.059],
      );
    },
    (t, o) => {
      o.rotation.y = 0.198 + 0.432 * sin(t * 1.823) + 0.81 * gust(t, x, z);
      o.rotation.z = 0.12 + 0.158 * sin(t * 2.4);
    },
  ).scale.setScalar(s);
}
function crane() {
  const p = group(town, 2.517, 1.204, -5.63, 0.594);
  box(p, iron, 0, 0.101, 0, 0.94, 0.202, 0.85, 0.031);
  cyl(p, 0x937150, 0, 0.61, 0, 0.284, 0.913, 0.381);
  cyl(p, iron, 0, 1.206, 0, 0.328, 0.38);
  rod(p, 0xce7a2c, [0, 1.19, -0.396], [0, 3.072, 1.537], 0.115);
  rod(p, rust, [0, 1.03, -0.16], [0, 2.157, -0.349], 0.064);
  wire(p, [0, 2.137, -0.339], [0, 3.072, 1.54], 0.083, 0.024);
  rod(p, ink, [0, 3.08, 1.54], [0, 1.84, 1.54], 0.017);
  ring(p, iron, 0.052, 1.716, 1.541, 0.118, 0.031, 'z', standard, 16, PI * 1.52);
  for (let f of [-1, 1]) ring(p, rust, 0.371 * f, 1.263, 0, 0.294, 0.055, 'x');
  rod(p, 0xae6937, [-0.377, 1.263, 0], [0.399, 1.263, 0], 0.206);
  for (let j = 0; j < 10; j++) ring(p, 0xd2a268, -0.251 + j * 0.054, 1.263, 0, 0.211, 0.031, 'x', standard, 14);
  rod(p, iron, [0.449, 1.263, 0], [0.449, 0.934, 0.265], 0.034);
  rod(p, wood, [0.432, 0.941, 0.265], [0.734, 0.941, 0.265], 0.049);
}
export function props() {
  umbrella();
  skiff();
  vending();
  crane();
  net(-9.355, 8.443, PI / 2);
  net(0.339, -8.913, 0.135);
  windsock(3.409, -8.71);
  flag(-8.727, 4.746, 10.277, orange, 0.95);
  cyl(town, iron, -8.727, 2.488, 10.277, 0.032, 2.55);
  for (let [x, z, ry] of [
    [-9.086, 11.541, 0.191],
    [-6.132, -0.366, 1.304],
  ]) {
    let p = group(town, x, 1.2, z, ry),
      isFront = z > 0;
    for (let f of [-1, 1]) cyl(p, rust, 0.697 * f, 0.797, 0, 0.036, 1.595);
    box(p, zinc, 0, 1.288, 0, 1.822, 0.782, 0.086, 0.037);
    label(
      p,
      isFront ? '汐 音 漁 港' : '注意落水',
      0,
      1.399,
      0.051,
      1.778,
      0.489,
      isFront ? '#186077' : '#e9b942',
      isFront ? '#fff1bd' : '#902d24',
    );
    label(
      p,
      isFront ? 'SHIONE   FISHING   PORT' : '足もとに ご注意ください',
      0,
      1.027,
      0.051,
      1.779,
      0.219,
      '#f5e7cc',
      '#294d52',
    );
  }
  for (let [x, z, n] of [
    [-8.31, 7.666, 3],
    [-8.11, 8.254, 2],
    [-8.76, 7.462, 1],
    [-7.186, 3.466, 3],
    [-6.471, 3.328, 2],
    [-7.074, 2.927, 1],
    [1.562, -7.074, 3],
    [1.621, -7.645, 2],
    [2.343, -7.67, 3],
    [-1.65, -6.843, 3],
    [-0.94, -6.843, 1],
  ]) {
    for (let i = 0; i < n; i++) crate(town, x, 1.209 + i * 0.326, z, i % 3 === 0 ? blue : ivory);
  }
  for (let i = 0; i < 2; i++) {
    let x = -7.65,
      y = 1.2,
      z = 3.824 + i * 0.366;
    rod(town, wood, [x, y, z], [x - 0.548, y + 1.95, z], 0.029);
    ring(town, iron, x - 0.55, y + 2.156, z, 0.324, 0.023, 'x');
    for (let k = -3; k <= 3; k++) {
      let v = k * 0.079,
        w = sqrt(0.31 * 0.31 - v * v);
      arc(
        town,
        teal,
        [
          [x - 0.54, y + 2.156 - w, z + v],
          [x - 0.317, y + 2.067, z + v],
          [x - 0.54, y + 2.156 + w, z + v],
        ],
        0.009,
      );
    }
  }
  bucket(town, -7.267, 1.209, 4.13, orange);
  buoyRing(town, -7.806, 2.203, 3.768, 0.337, 'x');
  for (let i = 0; i < 8; i++)
    ring(town, i < 3 ? 0x854123 : 0xd28038, -6.13, 1.241 + 0.058 * i, -1.708, 0.341 + 0.03 * cos(i), 0.037, 'y');
  for (let j = 0; j < 3; j++) tire(town, -10.375, 1.312 + 0.243 * j, 8.529, 0.406, 'y');
  for (let [i, x, z] of [
    [1, -0.75, 7.957],
    [2, 6.863, 0.936],
    [3, 1.107, 4.325],
    [4, 8.631, 1.891],
  ]) {
    dynamic(
      scene,
      x,
      0,
      z,
      (p) => {
        ball(p, i % 2 ? orange : 0xf8bb34, 0, 0.127, 0, 0.263, 0.306, 0.263);
        ring(p, ivory, 0, 0.134, 0, 0.252, 0.019, 'y');
        cyl(p, ink, 0, 0.445, 0, 0.065, 0.12);
        ring(p, iron, 0, 0.538, 0, 0.056, 0.012);
        label(p, '0' + i, 0, 0.263, 0.25, 0.256, 0.13, null, '#fff9ce');
      },
      (t, o) => {
        let a = 1 + 2.54 * swell(t, x, z);
        o.rotation.z = 0.121 * a * sin(t * 2.53 + x);
        o.position.y = 0.033 * sin(t * 1.82 + z) + 1.8 * wakeAt(x, z);
        o.rotation.x = 0.083 * cos(t * 2.16 + z) + 2.65 * wakeAt(x + 0.3, z - 0.26);
      },
    );
  }
}
