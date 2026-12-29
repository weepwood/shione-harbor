import {
  group,
  town,
  arc,
  rod,
  ring,
  cyl,
  ball,
  label,
  box,
  poly,
  glass,
  glow,
  standard,
  teal,
  ivory,
  navy,
  wood,
  ink,
  PI,
  cos,
  sin,
} from './art.js';
import { stream } from './gouache.js';
import { sprig, hydrangea } from './garden.js';
const R = stream(52897),
  cedar = 0x824734,
  ecru = 0xf6e1bd;
function sash(p, x, k) {
  const r = group(p, x, 1.342, 1.281);
  // Paint the reflected skyline and curtain folds behind the three-dimensional wooden sash.
  label(r, '', 0, 0.002, 0.001, 1.021, 0.916, null, '#fff', 0, {
    key: 'sash' + k,
    draw(c, w, h) {
      let g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#243b50');
      g.addColorStop(0.44, '#438697');
      g.addColorStop(1, '#c1e3d5');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#2b5969';
      c.beginPath();
      c.moveTo(0, h);
      for (let j = 0; j <= 24; j++) c.lineTo((w * j) / 24, h * (0.72 + 0.081 * Math.sin(j * 0.61) + R() * 0.067));
      c.lineTo(w, h);
      c.fill();
      for (let f of [0, 1]) {
        c.save();
        if (f) {
          c.translate(w, 0);
          c.scale(-1, 1);
        }
        const pal =
          k === 0
            ? ['#edb577', '#f8d398', '#d69a69']
            : k === 1
              ? ['#a7c9cd', '#cbdfda', '#91b6b8']
              : ['#cdd2a5', '#ffefd1', '#d2c998'];
        for (let j = 5; j >= 0; j--) {
          c.fillStyle = pal[j % 3];
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(15 + j * 8, 0);
          c.bezierCurveTo(15 + j * 7, 57, 15 + j * 1.5, 102, 14 + j * 3, 135);
          c.lineTo(22 + j * 5, h);
          c.lineTo(0, h);
          c.fill();
        }
        c.restore();
      }
      c.fillStyle = '#e5fcff36';
      for (let i of [63, 99, 192]) {
        c.beginPath();
        c.moveTo(i, 0);
        c.lineTo(i + 17, 0);
        c.lineTo(i - 78, h);
        c.lineTo(i - 95, h);
        c.fill();
      }
      c.fillStyle = '#162c416e';
      c.fillRect(0, 0, w, h * 0.186);
    },
  });
  box(r, cedar, 0, -0.486, 0.014, 1.219, 0.074, 0.186, 0.013);
  for (let i of [-1, 1]) box(r, cedar, i * 0.555, 0, 0.02, 0.047, 0.957, 0.069);
  for (let i of [-1, 0, 1]) box(r, ivory, i * 0.378, 0, 0.025, 0.028, 0.93, 0.043);
  box(r, ecru, 0, 0.047, 0.031, 1.064, 0.032, 0.043);
  if (k === 0) {
    for (let i = 0; i < 11; i++) box(r, 0xb7884e, 0, 0.443 - i * 0.029, 0.068, 1.132, 0.025, 0.019);
    for (let j of [-1, 1]) cyl(r, cedar, j * 0.417, 0.292, 0.087, 0.009, 0.334);
  }
  if (k === 1 || k === 3) {
    box(r, 0x90553f, 0, -0.488, 0.15, 1.215, 0.171, 0.226, 0.017);
    for (let i = 0; i < 6; i++) box(r, 0xca8454, -0.5 + i * 0.2, -0.488, 0.271, 0.176, 0.124, 0.018);
    const planter = sprig(r);
    for (let j = 0; j < 7; j++)
      hydrangea(
        planter,
        -0.5 + 0.164 * j,
        -0.371 + 0.05 * R(),
        0.149,
        0.069 + 0.023 * R(),
        j % 3 ? 0xff9282 : 0xffe98f,
      );
    planter.finish();
  }
}
export function facade(p, k) {
  const wall = group(p, 0, 0, 0);
  for (let j = 0; j < 2; j++) sash(wall, j ? 0.716 : -0.893, (j + k) % 4);
  // Fascia, rainwater shoe, metal braces, insect screens and ventilation slats.
  for (let f of [-1, 1]) {
    let side = group(wall, 1.739 * f, 0, 0, (f * PI) / 2);
    for (let i = 0; i < 8; i++) box(side, 0xb97b4b, 0, 0.061 + i * 0.088, 0.004, 2.405, 0.082, 0.037);
    for (let x of [-1.118, 1.118]) box(side, cedar, x, 1.422, 0, 0.088, 1.67, 0.08);
    for (let i of [-1, 1]) box(side, cedar, i * 0.733, 1.281, 0.047, 0.061, 0.943, 0.082);
    box(side, 0x50463e, 0, 1.762, 0.098, 1.729, 0.066, 0.303);
    for (let i = -4; i <= 4; i++)
      box(side, i % 2 ? 0xd3c3a7 : 0xa89a84, i * 0.151, 1.315, 0.051, 0.018, 0.8, 0.029);
    box(side, 0x453739, 0, 2.473, 0.028, 0.607, 0.293, 0.03);
    for (let i = 0; i < 5; i++) box(side, 0xa15e39, 0, 2.351 + 0.061 * i, 0.047, 0.642, 0.038, 0.033);
    for (let j = 0; j < 9; j++) box(wall, 0x825341, -1.55 + j * 0.388, 2.15, f * 1.299, 0.088, 0.096, 0.418);
    rod(wall, 0x47646b, [-1.91, 2.135, f * 1.46], [1.91, 2.135, f * 1.46], 0.056);
    arc(
      wall,
      0x677771,
      [
        [1.688, 0.137, 1.286 * f],
        [1.69, 1.922, 1.286 * f],
        [1.695, 2.043, 1.344 * f],
        [1.69, 2.137, 1.452 * f],
      ],
      0.034,
      standard,
      8,
    );
    for (let j = 0; j < 4; j++)
      ring(wall, ink, 1.689, 0.367 + 0.459 * j, 1.287 * f, 0.041, 0.009, 'y', standard, 10);
  }
  for (let x of [-1.447, -0.196, 1.512]) box(wall, 0x493b38, x, 1.382, 1.224, 0.053, 1.69, 0.083);
  box(wall, 0x5b4838, 0, 2.066, 1.239, 3.384, 0.118, 0.132);
  if (k !== 0) {
    const q = group(wall, 0, 0.457, 1.429);
    box(q, 0x604b41, 0, 0, 0, 3.147, 0.105, 0.46);
    for (let i = 0; i < 19; i++) box(q, 0x735040, -1.491 + i * 0.166, 0.24, 0.198, 0.03, 0.492, 0.037);
    for (let j of [0.095, 0.454]) box(q, 0x894f36, 0, j, 0.191, 3.097, 0.041, 0.065);
  }
  const unit = group(wall, 1.786, 0.316, 0.375, PI / 2);
  box(unit, 0xc6c4ad, 0, 0, 0.116, 0.751, 0.46, 0.271, 0.037);
  box(unit, 0x29505c, -0.096, 0, 0.257, 0.41, 0.361, 0.011);
  for (let j = 0; j < 3; j++) ring(unit, 0xe1dfc8, -0.096, 0, 0.27, 0.061 + j * 0.051, 0.009, 'z', standard, 18);
  for (let i = -5; i <= 5; i++) box(unit, 0xe1dfc8, -0.095, i * 0.034, 0.282, 0.423, 0.008, 0.014);
  for (let i = 0; i < 5; i++) box(unit, 0x536669, 0.239, -0.106 + 0.041 * i, 0.261, 0.149, 0.018, 0.013);
  box(unit, teal, 0.229, 0.12, 0.261, 0.116, 0.056, 0.013);
  arc(
    unit,
    ivory,
    [
      [0.27, 0.176, 0.124],
      [0.464, 0.386, 0.058],
      [0.853, 0.539, 0.048],
      [0.881, 1.255, 0.048],
    ],
    0.022,
  );
  if (k === 2) {
    const lantern = group(wall, 1.438, 1.312, 1.313);
    box(lantern, cedar, 0, 0.016, 0, 0.155, 0.434, 0.136, 0.017);
    ball(lantern, 0xffdc8e, 0, 0.041, 0.062, 0.089, 0.139, 0.073, glow);
    box(lantern, ink, 0, 0.203, 0.061, 0.237, 0.068, 0.213, 0.014);
    box(wall, 0xc44329, 1.336, 0.604, 1.393, 0.334, 0.267, 0.163, 0.026);
    box(wall, ink, 1.336, 0.66, 1.484, 0.215, 0.029, 0.011);
    label(wall, '〒', 1.336, 0.563, 1.482, 0.106, 0.095, null, '#f9e1b1');
  }
}
export function roofEnds(p, w, d, y, rise, color, tile) {
  const x = w / 2 + 0.241,
    z = d / 2 + 0.215;
  for (let side of [-1, 1]) {
    for (let k of [-1, 1])
      rod(p, 0x654a40, [x * side, y - 0.072, z * k], [x * side, y + rise - 0.021, 0], 0.066, standard, 6);
    if (!tile) continue;
    let n = Math.ceil((2 * x) / 0.144);
    for (let j = 0; j <= n; j++) {
      const u = -x + (j * x * 2) / n;
      rod(
        p,
        j % 4 ? color : 0x526572,
        [u, y + 0.037, z * side],
        [u, y + 0.024, (z + 0.083) * side],
        0.05,
        standard,
        9,
      );
      rod(p, 0xb2b0a2, [u, y + 0.024, (z + 0.084) * side], [u, y + 0.023, (z + 0.089) * side], 0.019, standard, 7);
    }
    for (let j = 0; j < 3; j++)
      box(
        p,
        color,
        side * (x - 0.055),
        y + rise + 0.112 + j * 0.048,
        0,
        0.108 + j * 0.027,
        0.045,
        0.169 + j * 0.036,
        0.01,
      );
  }
  for (let j = 0; j < w / 0.194; j++)
    ring(p, 0x646f72, -w * 0.5 + j * 0.194, y + rise + 0.053, 0, 0.095, 0.009, 'x', standard, 10);
}
export function eaves(p, W, D, H) {
  const L = W * 0.5;
  for (let f of [-1, 1]) {
    rod(
      p,
      0x41626e,
      [-L - 0.221, H - 0.084, f * (D * 0.5 + 0.247)],
      [L + 0.221, H - 0.084, f * (D * 0.5 + 0.247)],
      0.062,
    );
    for (let j = 0; j < 9; j++)
      box(p, 0x717c77, -L + 0.71 * j, H - 0.126, f * (D * 0.5 + 0.189), 0.052, 0.063, 0.246);
  }
  for (let j = 0; j < 3; j++) {
    box(p, 0x375563, -0.883 + j * 0.882, 2.786, 2.194, 0.603, 0.105, 0.213, 0.023);
    box(p, 0xffe6a4, -0.883 + j * 0.882, 2.731, 2.194, 0.538, 0.019, 0.192, 0.01, glow);
  }
  const q = group(p, 2.526, 1.079, 1.995);
  box(q, 0x658689, 0, 0, 0, 0.375, 0.427, 0.143, 0.028);
  box(q, 0xd4d9c3, 0, 0, 0.082, 0.323, 0.389, 0.028, 0.01);
  for (let i = 0; i < 3; i++) ball(q, [0xb4382a, 0xeaba3d, 0x158675][i], -0.079, 0.101 - i * 0.091, 0.116, 0.027);
  for (let j = 0; j < 4; j++) box(q, ink, 0.058, 0.114 - j * 0.037, 0.099, 0.102, 0.013, 0.01);
  for (let x of [-0.071, 0.069])
    arc(
      q,
      ironGrey,
      [
        [x, -0.192, 0],
        [x, -0.404, 0],
        [-0.142, -0.553, 0],
        [-0.334, -0.57, 0],
      ],
      0.018,
    );
}
const ironGrey = 0x465966;
