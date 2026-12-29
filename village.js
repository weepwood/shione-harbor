import { crown, pothos, bankGarden } from './garden.js';
import { facade, roofEnds, eaves } from './hamlet.js';
import { market, ferryRoom } from './interiors.js';
import {
  PI,
  poly,
  tau,
  sin,
  cos,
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
  stone,
  leaf,
  glass,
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
  wood,
  iron,
  wall,
  cement,
  gust,
} from './art.js';
import { crate, wire, bucket } from './quay.js';
const roofBlue = 0x387796,
  clay = 0xc06642,
  plaster = 0xfff2cf,
  timber = 0x77513a;
function gable(p, w, d, y, rise, color, tile = false) {
  roofEnds(p, w, d, y, rise, color, tile);
  const D = d * 0.5 + 0.217,
    W = w + 0.484,
    L = Math.hypot(D, rise),
    theta = Math.atan2(rise, D);
  for (let f of [-1, 1]) {
    const a = group(p, 0, y + rise / 2, D * 0.5 * f);
    a.rotation.x = theta * f;
    box(a, 0x42565a, 0, -0.059, 0, W, 0.116, L);
    box(a, color, 0, 0.014, 0, W + 0.03, 0.059, L + 0.04);
    let n = Math.ceil(W / (tile ? 0.144 : 0.28));
    for (let i = 0; i <= n; i++) {
      let x = (i / n - 0.5) * W;
      if (tile) rod(a, color, [x, 0.051, -L * 0.5], [x, 0.051, L * 0.5], 0.042, standard, 6);
      else box(a, color, x, 0.07, 0, 0.04, 0.061, L + 0.063);
    }
    if (tile) for (let i = 0; i < L / 0.21; i++) box(a, 0x394e58, 0, 0.085, -L * 0.5 + i * 0.21, W, 0.013, 0.019);
    if (!tile)
      for (let j = 0; j < 28; j++) {
        let x = rand(-W * 0.49, W * 0.49);
        box(
          a,
          pick([0x477b8a, 0x537f83, 0x9b6954]),
          x,
          0.046,
          (L * 0.5 - rand(0.065, 0.316)) * f,
          rand(0.024, 0.077),
          0.004,
          rand(0.079, 0.27),
        );
      }
    box(a, tile ? timber : ivory, 0, -0.05, L * 0.5 * f, W + 0.04, 0.124, 0.077);
    for (let side of [-1, 1]) box(a, tile ? timber : ivory, side * W * 0.5, -0.023, 0, 0.065, 0.14, L + 0.08);
    const x = w * 0.498 * f;
    quad(p, plaster, [x, y, -D], [x, y, D], [x, y + rise - 0.054, 0], [x, y + rise - 0.054, 0]);
  }
  rod(p, color, [-W * 0.5 - 0.04, y + rise + 0.055, 0], [W * 0.5 + 0.04, y + rise + 0.055, 0], 0.093);
}
function rack(p, x, y, z, w, h, lines, theme = false) {
  box(p, wood, x, y, z, w + 0.081, h + 0.08, 0.056);
  const bg = theme ? '#234747' : '#f6e6bf',
    fg = theme ? '#f7eec9' : '#225478';
  box(p, theme ? 0x245247 : ivory, x, y, z + 0.032, w, h, 0.011);
  for (let i = 0; i < lines.length; i++)
    label(
      p,
      lines[i],
      x,
      y + h * (0.5 - (i + 0.5) / lines.length),
      z + 0.042,
      w - 0.02,
      h / lines.length,
      bg,
      fg,
      0,
      { plain: true },
    );
}
function warehouse() {
  let p = group(town, -9.781, 1.202, 1.578, PI / 2);
  const W = 5.92,
    D = 3.68,
    H = 3.574;
  box(p, 0xabbcb9, 0, 0.033, 0, W, 0.067, D);
  box(p, wall, 0, H / 2, -D * 0.5, W, H, 0.111);
  for (let f of [-1, 1]) {
    const X = (W / 2) * f;
    box(p, wall, X, 1.296, 0, 0.11, 2.594, D);
    box(p, wall, X, 3.417, 0, 0.11, 0.36, D);
    for (let x of [-1.75, -0.91, 0, 0.91, 1.75]) box(p, teal, X, 2.919, x, 0.142, 0.74, 0.055);
    box(p, 0x85cdd6, X, 2.91, 0, 0.026, 0.679, D, 0, glass);
    box(p, 0x4d8b91, X, 0.491, 0, 0.138, 0.982, D);
    box(p, wall, X * 0.857, H / 2, D / 2, 0.87, H, 0.14);
    box(p, 0x599699, X * 0.857, 0.51, D / 2, 0.88, 1.02, 0.17);
    for (let k = 0; k < 12; k++) box(p, 0xd0d4c4, X, 1.776, -1.735 + k * 0.314, 0.148, 1.56, 0.032);
    rod(p, zinc, [X, 0, D / 2 + 0.15], [X, H, D / 2 + 0.15], 0.057);
    box(p, iron, f * 2.081, 1.363, D / 2, 0.14, 2.726, 0.204);
    for (let i = 0; i < 3; i++) box(p, 0x617775, X, 2.55 + i * 0.351, 0, 0.16, 0.052, D + 0.07);
  }
  box(p, 0x3f707c, 0, 3.183, 1.85, W, 0.791, 0.184);
  box(p, 0x4b6165, 0, 2.812, 1.982, 4.42, 0.287, 0.308, 0.04);
  for (let i = 0; i < 7; i++) box(p, 0xa8babc, 0, 2.124 + 0.093 * i, 1.888, 4.072, 0.09, 0.088, 0.019);
  box(p, iron, 0, 2.056, 1.89, 4.166, 0.082, 0.124);
  label(p, '汐 音 漁 業 協 同 組 合', 0, 3.21, 1.952, 4.516, 0.509, '#f6edcf', '#1f5665');
  label(p, '市 場', 2.521, 1.68, 1.925, 0.71, 0.299, '#226f86', '#fbefcd');
  label(p, '01', -2.549, 1.617, 1.933, 0.589, 0.478, '#efda9c', '#284957');
  const side = group(p, -3.048, 1.77, 0.173, -PI / 2);
  label(side, '汐 音 漁 協', 0, -0.253, 0.003, 2.458, 0.389, null, '#245765');
  label(side, '', 0, 0.292, 0.01, 1.94, 0.597, null, '#1d7486', 0, {
    key: 'fishlogo',
    draw: (c, w, h) => {
      c.fillStyle = '#267385';
      c.beginPath();
      c.ellipse(w * 0.449, h * 0.48, w * 0.318, h * 0.322, 0, 0, tau);
      c.fill();
      c.beginPath();
      c.moveTo(w * 0.684, h * 0.49);
      c.lineTo(w * 0.916, h * 0.149);
      c.lineTo(w * 0.848, h * 0.47);
      c.lineTo(w * 0.916, h * 0.864);
      c.fill();
      c.fillStyle = 'ivory';
      c.beginPath();
      c.arc(w * 0.231, h * 0.45, 11, 0, tau);
      c.fill();
      for (let i = 0; i < 2; i++) {
        c.beginPath();
        c.ellipse(w * 0.374, h * 0.46, 22 + i * 28, 39, 0, -1, 1);
        c.lineWidth = 5;
        c.strokeStyle = 'ivory';
        c.stroke();
      }
    },
  });
  eaves(p, W, D, H);
  gable(p, W, D, H, 1.04, roofBlue);
  for (let x of [-2.286, 1.521]) {
    box(p, iron, x, 4.239, -0.766, 0.557, 0.776, 0.549);
    box(p, zinc, x, 4.638, -0.766, 0.723, 0.098, 0.689);
    for (let j = 0; j < 3; j++) box(p, navy, x, 4.369 + j * 0.078, -0.483, 0.47, 0.035, 0.024);
  }
  for (let x of [-1.8, 0, 1.8]) {
    box(p, timber, x, 3.275, 0, 0.122, 0.235, D);
    cyl(p, ink, x, 3.118, 0.44, 0.018, 0.461);
    cyl(p, teal, x, 2.827, 0.44, 0.087, 0.16, 0.26);
    ball(p, 0xffe2a6, x, 2.747, 0.44, 0.17, 0.073, 0.17, glow);
  }
  for (let k = 0; k < 4; k++)
    for (let j = 0; j < (k === 2 ? 2 : 4); j++)
      crate(p, -2.291 + k * 0.743, 0.069 + j * 0.326, -0.959, j % 3 ? ivory : blue);
  for (let j = 0; j < 3; j++) crate(p, -1.664, 0.067 + j * 0.32, 0.942, j === 1 ? blue : ivory);
  box(p, 0xe3efde, 1.585, 0.529, -0.988, 1.859, 0.919, 0.955, 0.052);
  box(p, iron, 1.585, 1, -0.988, 1.866, 0.036, 0.958);
  for (let x of [1.149, 2.05]) box(p, ivory, x, 1.039, -0.979, 0.894, 0.07, 0.935, 0.034);
  label(p, '氷', 1.566, 0.593, -0.496, 0.51, 0.399, '#f8fcf9', '#1666a0');
  for (let x of [2.19, 2.49]) {
    cyl(p, gold, x, 1.926, -1.534, 0.114, 0.498, 0.09);
    box(p, 0xe69914, x, 1.712, -1.472, 0.187, 0.18, 0.351, 0.061);
    box(p, iron, x, 1.629, -1.47, 0.195, 0.06, 0.36, 0.023);
    ring(p, iron, x, 2.209, -1.594, 0.088, 0.014);
  }
  rack(
    p,
    -0.543,
    1.983,
    -1.735,
    2.153,
    1.064,
    [' 本 日 の 競 り  値 ', '鯵    680 円 / kg', '鯛   1,250 円 / kg', '鰹    890 円 / kg'],
    true,
  );
  let scale = group(p, 0.994, 0.07, 0.737);
  box(scale, teal, 0, 0.066, 0, 0.698, 0.134, 0.671, 0.029);
  cyl(scale, iron, 0, 0.441, -0.262, 0.051, 0.759);
  box(scale, zinc, 0, 0.164, 0.045, 0.601, 0.06, 0.482, 0.02);
  ring(scale, teal, 0, 0.813, -0.224, 0.265, 0.053);
  rod(scale, ivory, [0, 0.813, -0.246], [0, 0.813, -0.205], 0.249, standard, 28);
  for (let i = 0; i < 18; i++)
    rod(
      scale,
      iron,
      [sin(i * 0.304) * 0.184, 0.813 + cos(i * 0.304) * 0.184, -0.2],
      [sin(i * 0.304) * 0.231, 0.813 + cos(i * 0.304) * 0.231, -0.2],
      0.009,
    );
  rod(scale, red, [0, 0.813, -0.188], [0.113, 0.966, -0.188], 0.016);
  market(p, scale);
  bucket(p, 0.202, 0.077, 0.13, orange);
  for (let i = 0; i < 27; i++)
    box(
      p,
      0xdcfafb,
      rand(-1.19, 1.456),
      0.105,
      rand(0.369, 1.697),
      0.094,
      0.083,
      rand(0.065, 0.146),
      0.024,
    ).rotation.y = rand(0, PI);
}
function waiting() {
  const p = group(town, -9.633, 1.2, -3.463, PI / 2);
  box(p, wood, 0, 0.054, 0, 3.378, 0.108, 3.138);
  box(p, plaster, 0, 1.36, -1.529, 3.38, 2.72, 0.14);
  for (let f of [-1, 1]) {
    box(p, plaster, f * 1.652, 1.36, 0, 0.131, 2.719, 3.127);
    box(p, 0x509a95, f * 1.652, 0.44, 0, 0.143, 0.88, 3.17);
    for (let z of [-1.47, 1.466]) box(p, timber, 1.653 * f, 1.375, z, 0.168, 2.75, 0.17);
  }
  box(p, plaster, 0, 2.45, 1.5, 3.37, 0.541, 0.124);
  poly(
    p,
    0x89ceda,
    [
      [-1.585, 0.087, 1.532],
      [1.585, 0.087, 1.532],
      [1.585, 2.236, 1.532],
      [-1.585, 2.236, 1.532],
    ],
    [0, 1, 2, 0, 2, 3],
    glass,
  );
  for (let x of [-1.57, -0.701, 0.717, 1.568]) box(p, 0x37626b, x, 1.137, 1.553, 0.067, 2.25, 0.073);
  for (let y of [0.134, 2.16]) box(p, teal, 0, y, 1.559, 3.243, 0.092, 0.094);
  gable(p, 3.434, 3.128, 2.721, 0.699, 0x415c70, true);
  label(p, '汐音港　待合所', 0, 2.434, 1.578, 2.31, 0.366, '#1c646e', '#f8e4b7');
  for (let i = 0; i < 8; i++) {
    const x = -1.48 + i * 0.423;
    box(p, i % 2 ? ivory : 0xe45b32, x, 2.134, 1.844, 0.424, 0.063, 0.635).rotation.x = 0.227;
    box(p, i % 2 ? ivory : 0xe45b32, x, 2.008, 2.149, 0.424, 0.176, 0.063, 0.025);
  }
  for (let j = 0; j < 3; j++) {
    box(p, wood, -0.427, 0.511, -0.569 - 0.163 * j, 1.964, 0.059, 0.142, 0.013);
    box(p, 0xab6339, -0.427, 0.71 + 0.154 * j, -0.995, 1.964, 0.135, 0.061, 0.012);
  }
  for (let f of [-1, 1])
    for (let z of [-0.537, -0.945]) box(p, iron, -0.427 + f * 0.812, 0.307, z, 0.072, 0.409, 0.067);
  rack(p, -0.456, 1.69, -1.422, 1.276, 0.909, [
    '出 航 時 刻 表',
    '07:10　青　島',
    '10:35　白　浜',
    '14:20　青　島',
    '17:15　最終便',
  ]);
  const k = group(p, 0.695, 1.96, -1.337);
  k.rotation.z = 0.164;
  ring(k, 0x964322, 0, 0, 0, 0.312, 0.04);
  rod(k, ivory, [0, 0, -0.04], [0, 0, 0.006], 0.299, standard, 36);
  for (let i = 0; i < 12; i++)
    rod(
      k,
      navy,
      [0.243 * sin((i * PI) / 6), 0.243 * cos((i * PI) / 6), 0.017],
      [0.278 * sin((i * PI) / 6), 0.278 * cos((i * PI) / 6), 0.017],
      0.01,
    );
  rod(k, ink, [0, 0, 0.03], [-0.011, -0.244, 0.03], 0.013);
  rod(k, ink, [0, 0, 0.03], [0.172, -0.072, 0.03], 0.018);
  box(p, timber, 1.053, 0.432, -0.681, 0.811, 0.681, 0.716, 0.02);
  box(p, wood, 1.053, 0.802, -0.681, 0.937, 0.07, 0.746, 0.022);
  cyl(p, ivory, 1.325, 0.927, -0.57, 0.081, 0.179, 0.071);
  ring(p, navy, 1.325, 1.019, -0.57, 0.078, 0.011, 'y');
  ring(p, ivory, 1.406, 0.938, -0.57, 0.061, 0.012);
  cyl(p, 0x6f441b, 1.325, 1.019, -0.57, 0.069, 0.006);
  const r = group(p, 0.237, 0.549, -0.688);
  box(r, 0xad6944, 0, 0.184, 0, 0.473, 0.339, 0.208, 0.04);
  box(r, ivory, 0, 0.184, 0.111, 0.416, 0.272, 0.022);
  for (let i = -3; i <= 3; i++) box(r, iron, -0.069, 0.182 + i * 0.029, 0.127, 0.213, 0.012, 0.016);
  for (let y of [0.133, 0.243]) rod(r, ink, [0.131, y, 0.124], [0.131, y, 0.167], 0.042);
  rod(r, zinc, [0.136, 0.335, 0], [0.38, 0.816, 0], 0.009);
  ferryRoom(p, k, r);
  plant(p, -1.23, 0.118, 0.716, 0.467);
}
export function plant(p, x, y, z, s) {
  let q = group(p, x, y, z);
  q.scale.setScalar(s);
  cyl(q, clay, 0, 0.386, 0, 0.457, 0.777, 0.314);
  ring(q, 0xcf8254, 0, 0.758, 0, 0.435, 0.053, 'y');
  pothos(q);
  for (let i = 0; i < 22 * 5; i++) rand();
}
function home(x, y, z, a, s, col) {
  let p = group(town, x, y, z, a);
  p.scale.setScalar(s);
  box(p, pick([plaster, 0xffdaac, 0xe4e7d5]), 0, 1.112, 0, 3.43, 2.245, 2.388);
  for (let f of [-1, 1]) {
    let q = group(p, 0, 0, 0, f === 1 ? 0 : PI);
    for (let x of [-1.615, -0.144, 1.633]) box(q, timber, x, 1.094, 1.193, 0.074, 2.234, 0.082);
    for (let x of [-0.893, 0.716]) {
      box(q, timber, x, 1.346, 1.218, 1.123, 1.079, 0.061);
      box(q, 0x568aa0, x, 1.357, 1.262, 1.008, 0.913, 0.03);
      for (let j = -1; j <= 1; j++) box(q, plaster, x + j * 0.378, 1.356, 1.289, 0.032, 0.928, 0.033);
      box(q, ivory, x, 1.389, 1.295, 1.033, 0.037, 0.016);
      box(q, col, x, 1.941, 1.31, 1.292, 0.093, 0.413);
    }
    for (let i = 0; i < 5; i++) box(q, 0xa77353, 0, 0.068 + 0.115 * i, 1.209, 3.428, 0.104, 0.078);
    box(q, navy, 1.728, 1.258, 0, 0.079, 0.888, 1.371);
    for (let k = -2; k <= 2; k++) box(q, ivory, 1.772, 1.258, k * 0.292, 0.025, 0.905, 0.034);
  }
  facade(p, col === 0xbb5d3d ? 1 : col === 0x3e6772 ? 2 : 0);
  gable(p, 3.47, 2.428, 2.224, 0.898, col, true);
  cyl(p, iron, 1.14, 3.44, 0, 0.027, 1.548);
  for (let j = 0; j < 3; j++) box(p, iron, 1.14, 3.89 + j * 0.148, 0, 0.76, 0.026, 0.03);
}
function tree(x, y, z, s) {
  const p = group(town, x, y, z);
  cyl(p, timber, 0, s * 0.454, 0, 0.087 * s, s, 0.174 * s, 7);
  let a = rand(0, 6.28);
  for (let i = 0; i < 6; i++) {
    const phase = i * 2.41;
    rod(
      p,
      timber,
      [0, s * 0.382, 0],
      [s * 0.396 * sin(phase), s * (0.74 + i * 0.087), s * 0.396 * cos(phase)],
      s * 0.061,
      standard,
      8,
      s * 0.021,
    );
  }
  dynamic(
    scene,
    x,
    y + s * 0.565,
    z,
    (g) => {
      for (let i = 0; i < 22; i++) {
        const k = rand(0, tau),
          h = rand(0.2, 1.05),
          r = rand(0.085, 0.62) * (1.12 - h * 0.45),
          b = rand(0.255, 0.519);
        const X = cos(k) * r,
          Z = sin(k) * r;
        const col =
          h > 0.798
            ? pick([0x93ba4c, 0xb1c942, 0x7aad45, 0x94c552])
            : h < 0.495
              ? pick([0x266c51, 0x367952, 0x4b8e45])
              : pick([0x448f48, 0x66a447, 0x87ad40]);

        crown(g, X, h, Z, b, k);
        for (let i = 0; i < 12; i++) rand();
      }
    },
    (t, g) => {
      g.rotation.z = 0.031 * sin(t * 1.23 + a) + gust(t, x, z) * (0.116 + 0.039 * sin(t * 4 + a));
    },
  ).scale.setScalar(s);
}
function hill() {
  // Stone terraces rise in two stages behind the fish market.
  for (let [x, z, w, d, y] of [
    [-7.707, -9.077, 8.47, 5.746, 1.18],
    [-8.48, -10.176, 6.957, 3.56, 2.481],
  ]) {
    box(town, 0x788a77, x, 1.202 + y / 2, z, w, y, d, 0.071, stone);
    box(town, 0x7d9b4a, x, 1.206 + y, z, w, 0.116, d, 0.055);
    for (let side = 0; side < 2; side++) {
      const q = group(town, x + (side ? w / 2 : 0), 1.2, z + (side ? 0 : d / 2), (PI / 2) * side),
        L = side ? d : w;
      let N = Math.ceil(L / 0.518),
        M = Math.ceil(y / 0.37);
      for (let i = 0; i < N; i++)
        for (let j = 0; j < M; j++)
          box(
            q,
            pick([0x849784, 0x82978d, 0x819077, 0x69827b]),
            ((i + 0.5) * L) / N - L / 2,
            ((j + 0.5) * y) / M,
            0,
            L / N - 0.009,
            y / M - 0.008,
            0.121,
            0.039,
            stone,
          );
    }
  }
  for (let i = 0; i < 10; i++)
    box(town, cement, -3.109, 1.248 + 0.059 * i, -5.876 - 0.307 * i, 1.013, 0.131 + i * 0.118, 0.32, 0.018, stone);
  home(-9.78, 3.697, -10.131, 0, 0.951, 0x475f75);
  home(-6.614, 3.721, -10.415, 0.024, 0.766, 0xbb5d3d);
  home(-5.652, 2.387, -7.279, 0.111, 0.74, 0x3e6772);
  for (let [x, y, z, s] of [
    [-10.679, 2.4, -7.56, 1.41],
    [-8.403, 2.39, -7.43, 1.317],
    [-4.549, 2.425, -10.318, 1.438],
    [-3.44, 1.2, -10.979, 1.22],
    [-1.82, 1.2, -10.839, 1.806],
    [-0.582, 1.2, -11.074, 1.057],
    [-10.89, 1.2, 6.66, 1.186],
    [-10.649, 1.2, 10.619, 1.819],
    [-11.398, 3.79, -10.67, 0.708],
  ])
    tree(x, y, z, s);
  for (let i = 0; i < 116; i++) {
    let x = rand(-11.65, -3.812),
      z = rand(-6.38, -6.056),
      s = rand(0.141, 0.364);
    ball(town, pick([0x4c8946, 0x96bd4b, 0x648b42]), x, 2.38, z, s, s * 0.931, s, leaf, 'rock');
  }
  for (let i = 0; i < 4; i++) box(town, 0x9ba798, -1.77 + i * 0.433, 1.438, -11.821, 0.429, 0.478, 0.28, 0, stone);
  const poles = [
    [-10.23, 7.15, 5.435],
    [-7.54, -5.593, 6.02],
    [-2.289, -9.464, 5.072],
    [2.998, -9.674, 4.628],
  ];
  for (let [i, [x, z, h]] of poles.entries()) {
    cyl(town, 0x768786, x, 1.18 + h * 0.5, z, 0.075, h, 0.127);
    for (let y of [h, h + 0.776]) box(town, iron, x, y, z, 1.44, 0.063, 0.111);
    cyl(town, 0xacbab9, x + 0.262, h - 0.688, z, 0.251, 0.649);
    for (let f of [-1, 0, 1]) {
      cyl(town, ivory, x + f * 0.56, h + 0.878, z, 0.06, 0.168);
      if (i > 0) {
        const [X, Z, H] = poles[i - 1];
        wire(town, [X + f * 0.56, H + 0.929, Z], [x + f * 0.56, h + 0.929, z], 0.712, 0.011);
      }
    }
  }
}
export function village() {
  hill();
  bankGarden();
  warehouse();
  waiting();
}
