import {
  T,
  PI,
  tau,
  cos,
  sin,
  group,
  V,
  box,
  cyl,
  ring,
  standard,
  leaf,
  rod,
  town,
  arc,
  wood,
  ivory,
  teal,
} from './art.js';
import { stream } from './gouache.js';
// Folded leaf blades share a centre vein. Lit tips and shadowed stems keep the
// mass of a tree readable from the overview. No sprites or camera-facing planes.
const R = stream(72962);
export function sprig(parent) {
  let pts = [],
    norms = [],
    colors = [],
    faces = [];
  const co = new T.Color();
  function blade(x, y, z, a, r, h, bend, width, c, shade = 1, petal = false) {
    let n = pts.length / 3;
    const u = cos(a),
      v = sin(a);
    co.setHex(c);
    const sections = petal
      ? [
          [0, 0],
          [0.46, 0.87],
          [0.839, 0.81],
          [1, 0.04],
        ]
      : [
          [0, 0],
          [0.295, 0.846],
          [0.59, 1],
          [0.862, 0.547],
          [1, 0],
        ];
    for (let k = 0; k < sections.length; k++) {
      let [s, w] = sections[k];
      let lift = s * h + sin(PI * s) * bend,
        tilt = (h + cos(s * PI) * bend * PI) / Math.max(0.015, r);
      let N = V(-u * tilt, 0.99, -v * tilt).normalize();
      for (let f = -1; f <= 1; f++) {
        const side = f * w * width;
        pts.push(x + u * s * r - v * side, y + lift - Math.abs(side) * 0.32, z + v * s * r + u * side);
        let normal = V(N.x - f * 0.37 * v, N.y + 0.14, N.z + f * 0.37 * u).normalize();
        norms.push(normal.x, normal.y, normal.z);
        let color = shade * (0.63 + 0.45 * s) * (f === 0 ? 1.215 : f === 1 ? 0.97 : 0.829);
        colors.push(co.r * color, co.g * color, co.b * color);
      }
      if (!k) continue;
      let i = n + (k - 1) * 3;
      for (let j = 0; j < 2; j++, i++) {
        // At each zero-width tip the three vertices coincide. Only one half of the quad has area.
        if (sections[k - 1][1]) faces.push(i, i + 1, i + 3);
        if (w) faces.push(i + 1, i + 4, i + 3);
      }
    }
  }
  function finish(m = leaf) {
    if (!pts.length) return;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(norms, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    g.setIndex(faces);
    const twig = new T.Mesh(g, m);
    twig.userData.smallLeaves = true;
    parent.add(twig);
    pts = [];
    norms = [];
    colors = [];
    faces = [];
  }
  return { blade, finish };
}

export function crown(g, X, h, Z, b, k) {
  const { blade, finish } = sprig(g);
  const tufts = new T.SphereGeometry(1, 13, 9),
    attr = tufts.attributes.position;
  const tints = [];
  const mid = new T.Color(h > 0.792 ? 0x78ac38 : h > 0.593 ? 0x53953e : 0x2c7748);
  for (let j = 0; j < attr.count; j++) {
    const x = attr.getX(j),
      y = attr.getY(j),
      z = attr.getZ(j);
    let lobes = 0.668 + 0.09 * cos(8 * x + 3 * z + k) + 0.07 * sin(9 * z - 3 * x + 5 * y);
    attr.setXYZ(j, x * lobes, y * lobes * 0.843, z * lobes);
    const value = 0.78 + y * 0.339 + z * 0.078 + sin(7 * y + k + 4 * x) * 0.072;
    tints.push(mid.r * value, mid.g * value, mid.b * value);
  }
  tufts.setAttribute('color', new T.Float32BufferAttribute(tints, 3));
  tufts.computeVertexNormals();
  const cluster = new T.Mesh(tufts, leaf);
  cluster.scale.setScalar(b);
  cluster.position.set(X, h, Z);
  g.add(cluster);
  // Sweep sprigs out from the canopy instead of distributing isolated diamonds.
  for (let j = 0; j < 27; j++) {
    const a = k + 2.39996 * j;
    const y = R() * 1.56 - 0.63,
      rx = Math.sqrt(1 - y * y);
    const x = X + cos(a) * rx * b * 0.57,
      z = Z + sin(a) * rx * b * 0.57;
    const tint =
      h + y * 0.39 > 0.73
        ? [0x8fb336, 0xb0cb4a, 0xd3d96a, 0x92bd43]
        : h + y * 0.38 > 0.42
          ? [0x368852, 0x669e43, 0x549d4b, 0x8eb444]
          : [0x225f4c, 0x2e7649, 0x54954a, 0x2d704e];
    const l = b * (0.315 + 0.216 * R());
    for (let i = -1; i <= 1; i++) {
      const dir = a + i * (0.54 + R() * 0.39),
        s = l * (1 - 0.14 * Math.abs(i));
      blade(
        x,
        h + y * b * 0.517,
        z,
        dir,
        s,
        s * (y * 0.694 + 0.02 + R() * 0.42),
        s * 0.175,
        s * (0.293 + 0.167 * R()),
        tint[Math.floor(R() * 4)],
      );
    }
  }
  finish();
}
export function pothos(q) {
  const { blade, finish } = sprig(q);
  cyl(q, 0x664436, 0, 0.778, 0, 0.39, 0.018);
  for (let j = 0; j < 15; j++) {
    const a = j * 2.4,
      l = 0.39 + R() * 0.43,
      H = 0.21 + 0.42 * R();
    const x = cos(a) * 0.31,
      z = sin(a) * 0.31;
    rod(q, 0x517e36, [0, 0.769, 0], [x, 0.79 + H, z], 0.012, standard, 5);
    for (let k = -1; k <= 1; k++)
      blade(
        x,
        0.78 + H,
        z,
        a + k * 0.86,
        l * 0.679,
        (-0.38 + 0.645 * R()) * l,
        l * 0.22,
        l * 0.231,
        [0x29804f, 0x8db537, 0x37854c, 0x6aab41][j % 4],
      );
  }
  for (let i = 0; i < 3; i++) {
    let t = 1.1 + 0.81 * i;
    const knots = [];
    for (let n = 0; n < 9; n++) {
      const a = t + 0.11 * sin(n * 1.32);
      let x = cos(a) * 0.52,
        z = sin(a) * 0.52,
        y = 1.07 - 0.109 * n;
      knots.push([x, y, z]);
      blade(x, y, z, a + 1.04 * (n % 2 ? 1 : -1), 0.15, -0.092, 0.052, 0.086, n % 2 ? 0x7cb73a : 0x34975c);
    }
    arc(q, 0x436a36, knots, 0.012);
  }
  finish();
}
export function hydrangea(sprays, x, y, z, r, col) {
  let { blade } = sprays;
  for (let j = 0; j < 9; j++) {
    let a = j * 2.4,
      u = cos(a),
      v = sin(a);
    blade(
      x,
      y - r * 0.67,
      z,
      a,
      r * (0.95 + R() * 0.72),
      r * (R() - 0.64),
      r * 0.411,
      r * 0.405,
      j % 2 ? 0x348454 : 0x4a994d,
    );
  }
  for (let j = 0; j < 18; j++) {
    const f = (j + 0.5) / 18,
      a = j * 2.399,
      u = Math.sqrt(f) * 0.898;
    let X = x + cos(a) * r * u,
      Z = z + sin(a) * r * u,
      Y = y + Math.sqrt(1 - f) * r * 0.72;
    const c = R() > 0.81 ? 0xfff3eb : col;
    for (let v = 0; v < 4; v++)
      blade(
        X,
        Y,
        Z,
        a + (v * PI) / 2,
        r * 0.275,
        r * (0.043 + 0.142 * R()),
        r * 0.037,
        r * 0.139,
        c,
        0.92 + R() * 0.33,
        true,
      );
  }
}
export function bankGarden() {
  const patch = sprig(town);
  const lavender = [0x98b8fb, 0xa49ae6, 0xc4dafa, 0x8eaae8, 0xd4aeed];
  for (let j = 0; j < 26; j++) {
    let x = -11.434 + 0.289 * j;
    hydrangea(
      patch,
      x,
      2.604 + 0.068 * cos(j * 5),
      -6.093 + 0.077 * sin(j * 2.45),
      0.153 + 0.069 * R(),
      lavender[j % 5],
    );
    for (let k = 0; k < 4; k++) {
      let X = x + 0.14 * R(),
        y = 2.597 - 0.13 * k + 0.045 * sin(x * 8),
        z = -6.011 + 0.098 * R();
      for (let l = 0; l < 5; l++)
        patch.blade(
          X,
          y,
          z,
          l * 1.62,
          0.124 + R() * 0.104,
          -0.051 - 0.127 * R(),
          0.066,
          0.061,
          k % 2 ? 0x367b39 : 0x73ac46,
        );
    }
  }
  for (let [x, y, z, w, d] of [
    [-10.812, 1.56, 6.915, 1.73, 1.86],
    [-1.917, 1.61, -10.56, 3.31, 0.84],
    [-10.79, 1.61, 10.42, 1.71, 2.01],
    [-8.539, 2.766, -7.042, 3.54, 1.401],
  ]) {
    for (let j = 0; j < 14; j++)
      hydrangea(
        patch,
        x + (R() - 0.5) * w,
        y + R() * 0.176,
        z + (R() - 0.5) * d,
        0.104 + 0.047 * R(),
        j % 4 ? lavender[j % 5] : 0xf4e198,
      );
  }
  for (let j = 0; j < 61; j++) {
    let x = -3.779 - R() * 0.427,
      z = -6.24 - R() * 2.292,
      y = 2.448;
    for (let k = 0; k < 7; k++)
      patch.blade(
        x,
        y,
        z,
        R() * tau,
        0.027 + R() * 0.094,
        0.052 + R() * 0.15,
        0.034,
        0.014,
        k % 2 ? 0xa9be45 : 0x659243,
      );
  }
  patch.finish();
  // Broken path up to the blue-eaved house, moss at each side of the slabs.
  for (let i = 0; i < 6; i++)
    box(
      town,
      i % 2 ? 0xa3ada0 : 0xb7bd9d,
      -3.8 - i * 0.195,
      2.46,
      -8.32 + i * 0.262,
      0.433,
      0.059,
      0.24,
      0.027,
    ).rotation.y = 0.231;
  for (let f of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const z = -5.783 - k * 0.942,
        y = 1.244 + k * 0.353;
      cyl(town, 0x43646a, -3.109 + f * 0.468, y + 0.302, z, 0.023, 0.665);
    }
    rod(town, 0x577475, [-3.109 + f * 0.468, 1.873, -5.782], [-3.109 + f * 0.468, 2.954, -8.631], 0.032);
  }
}
