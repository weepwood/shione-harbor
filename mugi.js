import {
  T,
  V,
  PI,
  sin,
  cos,
  abs,
  min,
  max,
  floor,
  smooth,
  pulse,
  scene,
  group,
  on,
  bake,
  ball,
  arc,
  ring,
  standard,
  ivory,
  gold,
  ink,
} from './art.js';
import { model } from './models.js';
import { camera } from './render.js';
import { expressionMaterial } from './expressions.js';

export const kitten = V();
const wrap = (a) => Math.atan2(sin(a), cos(a));
function wink(t, start, d = 0.19) {
  return pulse(0, d * 0.39, d * 0.55, d, t - start);
}
const contactMaterial = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -1,
  polygonOffsetUnits: -1,
  uniforms: { opacity: { value: 0.33 } },
  vertexShader:
    'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:
    'uniform float opacity; varying vec2 v; void main(){vec2 q=v-.5;float k=max(0.,1.-4.*dot(q,q));gl_FragColor=vec4(.011,.041,.076,k*k*opacity);}',
});
function contact(parent, w, h) {
  const o = new T.Mesh(new T.PlaneGeometry(w, h), contactMaterial.clone());
  o.rotation.x = -PI / 2;
  o.position.y = 0.002;
  o.renderOrder = 5;
  parent.add(o);
  return o;
}
// The four animated legs have tightly packed, indexed GLB attributes. Accumulate
// area-weighted normals in index order, reusing the same GPU upload buffers.
function legNormals(geo) {
  const p = geo.attributes.position.array,
    n = geo.attributes.normal.array,
    idx = geo.index.array;
  n.fill(0);
  for (let i = 0; i < idx.length; i += 3) {
    const a = 3 * idx[i],
      b = 3 * idx[i + 1],
      c = 3 * idx[i + 2];
    const x = p[c] - p[b],
      y = p[c + 1] - p[b + 1],
      z = p[c + 2] - p[b + 2];
    const u = p[a] - p[b],
      v = p[a + 1] - p[b + 1],
      w = p[a + 2] - p[b + 2];
    const nx = y * w - z * v,
      ny = z * u - x * w,
      nz = x * v - y * u;
    n[a] += nx;
    n[a + 1] += ny;
    n[a + 2] += nz;
    n[b] += nx;
    n[b + 1] += ny;
    n[b + 2] += nz;
    n[c] += nx;
    n[c + 1] += ny;
    n[c + 2] += nz;
  }
  for (let i = 0; i < n.length; i += 3) {
    const x = n[i],
      y = n[i + 1],
      z = n[i + 2],
      inv = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
    n[i] = x * inv;
    n[i + 1] = y * inv;
    n[i + 2] = z * inv;
  }
  geo.attributes.normal.needsUpdate = true;
}
function movingPart(g, center, radius) {
  g.attributes.position.setUsage(T.DynamicDrawUsage);
  g.attributes.normal.setUsage(T.DynamicDrawUsage);
  // Conservative local bounds include both the folded and extended poses.
  g.boundingSphere = new T.Sphere(center, radius);
  g.boundingBox = null;
}
// Tapering from a planted paw to each separate shoulder or folded haunch.
function leg(g, side, fore) {
  const mesh = model(g, fore ? 'MugiPaw' : 'MugiHaunch');
  const shade = contact(g, 0.216, 0.27);
  const geo = (mesh.geometry = mesh.geometry.clone()),
    dst = geo.attributes.position,
    src = dst.clone();
  geo.setAttribute('furRest', src);
  const q = V();
  movingPart(geo, V(0, 0.21, fore ? 0.245 : -0.2), 0.64);
  const skin = Array.from({ length: src.count }, (_, k) => {
    q.fromBufferAttribute(src, k);
    const s = (q.y + 0.214) / (fore ? 0.315 : 0.343);
    const blend = smooth(0.142, 0.974, s);
    return {
      x: q.x,
      y: q.y + 0.214,
      z: q.z,
      blend,
      hip: smooth(0.696, 1, s),
      thigh: sin(PI * smooth(0.27, 1, s)),
      knee: sin(PI * smooth(0.246, 1, s)),
      ankle: sin(PI * smooth(0.087, 0.553, s)),
    };
  });
  return (height, foot, lift, lean, stance) => {
    const x = side * (fore ? 0.083 : 0.093),
      z = fore ? 0.185 : -0.217;
    shade.position.set(x, 0.002, z + foot + 0.033);
    shade.material.uniforms.opacity.value = 0.47 - 0.39 * smooth(0.0, 0.069, lift);
    for (let k = 0; k < skin.length; k++) {
      const a = skin[k];
      const fold = 1 - stance;
      let joint = fore
        ? (-0.015 - 0.033 * fold - 0.48 * lift) * a.knee
        : (0.032 + 0.027 * fold + 0.417 * lift) * a.knee - (0.023 + 0.017 * fold + 0.32 * lift) * a.ankle;
      const Y = a.y + lift + (height - 0.219 - lift) * a.blend - (fore ? 0.014 : 0.023) * a.hip;
      const shrink = 1 - 0.164 * a.hip - 0.156 * fold * a.thigh;
      dst.setXYZ(
        k,
        x * (1 - 0.217 * a.hip + (fore ? 0.04 : 0.067) * a.thigh - 0.19 * fold * a.thigh) +
          a.x * shrink +
          a.blend * lean,
        Y,
        z + a.z * (1 - 0.08 * a.hip) + foot * (1 - a.blend) + joint,
      );
    }
    dst.needsUpdate = true;
    legNormals(geo);
  };
}
// Bend the already subdivided tail along a spline. Positions and normals move together.
function tailRig(p) {
  const mesh = model(p, 'MugiTail'),
    g = (mesh.geometry = mesh.geometry.clone());
  const P = g.attributes.position,
    N = g.attributes.normal,
    src = P.clone(),
    norm = N.clone();
  g.setAttribute('furRest', src);
  movingPart(g, V(0.14, 0.19, 0), 0.82);
  const rest = (s) => V(0.137 * s, 0.608 * s - 0.175 * sin(s * PI), -0.32 * sin(s * PI * 0.91) - 0.069 * s);
  const bins = Array.from({ length: 91 }, (_, i) => rest(i / 90));
  const frames = bins.map((v, i) => {
    const d = bins[min(90, i + 1)]
      .clone()
      .sub(bins[max(0, i - 1)])
      .normalize();
    return { v, d, q: new T.Quaternion(), keys: [] };
  });
  const v = V();
  for (let k = 0; k < src.count; k++) {
    v.fromBufferAttribute(src, k);
    let nearest = 999,
      slot;
    for (const b of frames) {
      const dist = v.distanceToSquared(b.v);
      if (dist < nearest) {
        nearest = dist;
        slot = b;
      }
    }
    slot.keys.push(k);
  }
  const pts = Array.from({ length: 6 }, () => V()),
    curve = new T.CatmullRomCurve3(pts);
  const point = V(),
    dir = V();
  return (a, h, up, turn) => {
    mesh.position.set(0, h + 0.044, -0.298);
    const swing = 0.068 * sin(a * 1.64) + 0.021 * sin(a * 4.27) - 0.078 * turn;
    pts[0].set(0, 0, 0);
    pts[1].set(0.079 - 0.061 * up, -0.064 + 0.126 * up, -0.136);
    pts[2].set(0.197 - (0.18 - swing) * up, -0.107 + 0.368 * up, -0.199 - 0.011 * up);
    pts[3].set(0.257 - 0.229 * up + swing * (0.52 + 0.48 * up), -0.099 + 0.514 * up, -0.052 - 0.156 * up);
    pts[4].set(0.253 - 0.175 * up + swing * (0.44 + 0.56 * up), -0.082 + 0.556 * up, 0.107 - 0.295 * up);
    pts[5].set(
      0.226 - 0.101 * up + swing * (0.292 + 0.708 * up),
      -0.066 + 0.512 * up + 0.037 * sin(2.9 * a),
      0.239 - 0.341 * up + 0.047 * sin(a * 2.3),
    );
    // Lower the tail tip as it passes beneath the rim at z=10.65.
    const ca = cos(p.rotation.y),
      sa = sin(p.rotation.y);
    for (const pt of pts) {
      const z = p.position.z + (pt.z + mesh.position.z) * ca - pt.x * sa;
      const roof = 0.486 + 0.47 * smooth(10.711, 10.887, z);
      pt.y = min(pt.y, roof - mesh.position.y);
    }
    for (let i = 0; i <= 90; i++) {
      const b = frames[i];
      curve.getPoint(i / 90, point);
      curve.getTangent(i / 90, dir);
      b.q.setFromUnitVectors(b.d, dir);
      for (const k of b.keys) {
        v.fromBufferAttribute(src, k).sub(b.v).applyQuaternion(b.q).add(point);
        P.setXYZ(k, v.x, v.y, v.z);
        v.fromBufferAttribute(norm, k).applyQuaternion(b.q);
        N.setXYZ(k, v.x, v.y, v.z);
      }
    }
    P.needsUpdate = N.needsUpdate = true;
  };
}
export function cat() {
  const p = group(scene),
    torso = model(p, 'MugiBody'),
    head = group(p),
    face = model(head, 'MugiHead');
  const eyes = (face.material = expressionMaterial(false));
  const ears = [],
    legs = [];
  head.scale.setScalar(0.748);
  const bib = group(head);
  const whiskers = [];
  for (let f of [-1, 1]) {
    const ear = model(head, 'MugiEar', f * 0.116, 0.096, -0.025);
    ear.scale.x = f;
    ears.push(ear);
    legs.push(leg(p, f, false), leg(p, f, true));
    const fan = group(head, 0.067 * f, -0.069, 0.21);
    whiskers.push(fan);
    for (let j = 0; j < 3; j++) {
      arc(
        fan,
        0xfff6dc,
        [
          [0, -0.01 * j, 0],
          [f * 0.072, 0.009 - 0.021 * j, 0.014],
          [f * (0.191 - 0.013 * j), 0.031 - 0.041 * j, -0.029],
        ],
        0.00099,
        standard,
        13,
      );
      ball(bib, 0xac6951, f * (0.049 + 0.013 * j), -0.063 - 0.012 * (j % 2), 0.225 - j * 0.007, 0.0021);
    }
    bake(fan, false);
    arc(
      bib,
      0x512333,
      [
        [0, -0.055, 0.233],
        [0, -0.072, 0.23],
        [f * 0.015, -0.082, 0.226],
        [f * 0.027, -0.081, 0.224],
        [f * 0.036, -0.073, 0.224],
      ],
      0.00298,
    );
    ball(bib, 0x622837, f * 0.008, -0.045, 0.231, 0.012, 0.009, 0.007);
  }
  ball(bib, 0x572638, 0, -0.049, 0.231, 0.015, 0.012, 0.01);
  ball(bib, 0xfa9385, 0, -0.043, 0.236, 0.016, 0.008, 0.007);
  ball(bib, 0xffece4, -0.006, -0.04, 0.243, 0.0039, 0.0018, 0.002);
  bake(bib, false);
  const collar = group(torso, 0, 0.079, 0.279);
  collar.rotation.x = 0.789;
  const band = ring(collar, 0xb7202a, 0, 0, 0, 0.116, 0.0125, 'y', standard, 48);
  band.scale.x = 0.943;
  for (let j of [-1, 1]) {
    const trim = ring(collar, 0xfa6441, 0, j * 0.009, 0, 0.122, 0.002, 'y', standard, 48);
    trim.scale.x = 0.943;
  }
  bake(collar);
  const bellRig = group(p);
  ring(bellRig, 0xffcb54, 0, -0.01, 0, 0.014, 0.0031);
  bake(bellRig);
  const bell = model(bellRig, 'Charm', 0, -0.041, 0, 0.74);
  const clasp = V();

  const shade = contact(p, 0.633, 1.03);
  const wag = tailRig(p);
  const paths = [0, 1, 2].map(
    (k) =>
      new T.CatmullRomCurve3(
        [
          [-6.346, 10.217],
          [-6.272, 10.793],
          [-6.474 - 0.112 * k, 11.284],
          [-7.33 - 0.19 * k, 11.377],
          [-7.681 - 0.21 * k, 11.077],
          [-7.38 - 0.135 * k, 10.868],
          [-6.653, 10.828],
          [-6.354, 10.607],
          [-6.346, 10.217],
        ].map(([x, z]) => V(x, 1.201, z)),
      ),
  );
  const diff = V(),
    a = V(),
    b = V();
  on((t) => {
    const q = t % 60,
      route = paths[floor(t / 60) % 3],
      len = route.getLength();
    const rise = pulse(16.136, 17.393, 22.83, 23.784, q) * (1 - 0.57 * smooth(21.347, 22.033, q));
    const stretch = pulse(15.685, 16.068, 16.255, 16.78, q);
    const run = smooth(20.42, 21.45, q);
    const progress = 0.382 * smooth(16.132, 19.518, q) + 0.618 * smooth(20.655, 24.431, q);
    const pt = route.getPointAt(progress),
      d = route
        .getPointAt(min(1, progress + 0.244 / len), a)
        .sub(route.getPointAt(max(0, progress - 0.244 / len), b));
    const slope = route
      .getPointAt(min(1, progress + 0.286 / len))
      .sub(route.getPointAt(max(0, progress - 0.05 / len)));
    const turn = wrap(Math.atan2(slope.x, slope.z) - Math.atan2(d.x, d.z));
    const angle = Math.atan2(d.x, d.z);
    const stand = pulse(15.35, 16.497, 24.04, 24.95, q);
    // The paws travel back at the actual path speed while planted. Each lifts on a different beat.
    const distance = progress * len;
    const gait = pulse(16.149, 16.666, 19.066, 19.47, q) + pulse(20.659, 21.16, 24.14, 24.47, q);
    const stride = 0.46,
      cycle = distance / stride;
    const beat = sin(4 * PI * cycle - 0.37) * gait;
    const rock = 0.013 * gait * sin(2 * PI * cycle);
    p.position.copy(pt);
    const yaw = progress > 0.82 && angle < 0 ? angle + PI * 2 : angle;
    p.rotation.y = 0.263 + (yaw - 0.263) * stand;
    const breath = 0.006 * sin(t * 3.057) + 0.002 * sin(t * 6.114);
    const h = 0.132 + 0.165 * rise + 0.007 * beat + breath;
    const shoulder = h - 0.021 * stretch;
    shade.material.uniforms.opacity.value = 0.42 - 0.23 * rise;
    torso.position.set(rock, h + 0.032 * stretch, 0);
    torso.rotation.set(0.171 * stretch, 0.077 * turn, (-0.07 * rock) / 0.013, 'YXZ');
    torso.scale.y = 0.823 + 0.177 * rise + 0.027 * sin(t * 3.057);
    torso.scale.x = 1.043 - 0.05 * rise;
    for (let i = 0; i < 4; i++) {
      const front = i % 2 === 1;
      const phase = (cycle + [0.05, 0.826, 0.55, 0.326][i]) % 1;
      const swing = smooth(0.6, 1, phase);
      const offset = (0.3 - phase + swing) * stride * gait;
      let up = Math.pow(max(0, sin((PI * max(0, phase - 0.6)) / 0.4)), 1.19) * gait * (0.062 + 0.025 * run);
      legs[i](
        front ? shoulder : h + 0.061 * stretch,
        offset + (1 - rise) * (front ? 0.155 : 0.043) + stretch * (front ? 0.076 : -0.024),
        up,
        rock,
        rise,
      );
    }
    // Keep the tail down whenever the hindquarters are underneath the boat.
    const stern = pt.z - 0.298 * cos(p.rotation.y);
    const free = smooth(10.719, 11.043, stern);
    wag(t, h, rise * free, turn);
    // Gaze settles first, then the muzzle and shoulders. Short breaks in eye contact
    // let the cat check its next step without fixing its head to the camera.
    const dist = pt.distanceTo(camera.position),
      near = 1 - smooth(1.45, 4.65, dist);
    diff.copy(camera.position).sub(pt);
    const look = wrap(Math.atan2(diff.x, diff.z) - p.rotation.y);
    const elevation = Math.atan2(diff.y - h - 0.105, Math.hypot(diff.x, diff.z));
    const listen = pulse(14.696, 15.212, 15.514, 15.942, q);
    const side = pulse(17.451, 17.863, 18.31, 18.913, q);
    const pause = pulse(19.226, 19.61, 20.08, 20.655, q);
    const attention = (0.458 + 0.534 * listen + 0.209 * pause + 0.114 * cos(t * 1.23)) * (1 - 0.592 * gait);
    const focus = near * attention * (1 - smooth(1.84, 2.61, abs(look)));
    const gaze =
      0.755 * sin(look) * focus +
      0.215 * turn +
      0.144 * sin(t * 1.017) * (1 - focus) -
      0.079 * side -
      0.021 * pause +
      0.926 * pulse(18.446, 19.342, 19.872, 20.37, q) * sin(look) * near;
    const neck = rise * 0.159 + (1 - rise) * 0.096 - 0.032 * pulse(16.38, 16.793, 17.06, 17.421, q);
    head.position.set(
      rock + 0.037 * sin(gaze),
      h + neck + 0.018 * near + 0.028 * listen - 0.039 * stretch + 0.0035 * beat,
      0.315 + 0.028 * stretch + 0.006 * sin(t * 1.38) - 0.013 * focus,
    );
    head.rotation.set(
      0.0 +
        0.218 * stretch -
        focus * (0.113 + 0.37 * max(-0.42, min(0.7, elevation))) -
        0.092 * listen +
        0.02 * sin(t * 2.58) +
        0.025 * beat,
      gaze,
      0.022 * sin(2.33 * t) + 0.133 * listen - 0.111 * side - 0.038 * turn,
      'YXZ',
    );
    const blink = max(
      wink((t + 0.386) % 4.756, 0.798),
      wink((t + 1) % 7.57, 2.173, 0.234),
      wink(q, 15.658, 0.295),
      wink(q, 17.269, 0.152),
    );
    const alert = pulse(14.476, 14.961, 15.51, 16.123, q);
    const ease = 0.789 + 0.047 * sin(t * 2.137) - 0.326 * pulse(12.15, 14.18, 14.43, 14.843, q) - 0.185 * stretch;
    const flick = pulse(14.482, 14.57, 14.687, 14.843, q) - pulse(17.36, 17.43, 17.65, 17.884, q);
    eyes.userData.pose.set(
      0.191 * sin(look - gaze) * focus + 0.151 * flick - 0.076 * side + 0.045 * sin(t * 1.837),
      0.052 * focus + 0.036 * sin(t * 1.49) + 0.039 * alert - 0.112 * stretch,
      min(1, ease + 0.098 * near + 0.14 * alert + 0.044 * pause) * (1 - blink),
    );
    for (let j = 0; j < 2; j++) {
      const twitch =
        pulse(0.02, 0.12, 0.169, 0.334, (t + 0.61 * j) % 3.655) +
        pulse(14.481 + 0.137 * j, 14.589 + 0.137 * j, 14.653 + 0.137 * j, 14.917 + 0.137 * j, q);
      ears[j].rotation.set(
        -0.068 + 0.144 * stretch + 0.138 * twitch,
        0.088 * sin(2 * t + j) + 0.143 * gaze,
        (2 * j - 1) * (-0.044 - 0.301 * twitch - 0.111 * stretch + 0.106 * listen),
      );
      whiskers[j].rotation.y = (2 * j - 1) * (0.056 + 0.146 * listen - 0.071 * stretch + 0.026 * sin(t * 4.21));
    }
    // Parent the clasp to the throat. Let the little brass charm hang in gravity.
    collar.updateWorldMatrix(true, false);
    p.worldToLocal(collar.localToWorld(clasp.set(0, 0, 0.123)));
    bellRig.position.copy(clasp);
    bellRig.rotation.set(-0.129 - 0.119 * beat, -0.074 * sin(t * 4.2), 0.138 * beat + 0.173 * turn, 'YXZ');

    kitten.copy(pt);
    kitten.y += head.position.y + 0.016;
  });
}
