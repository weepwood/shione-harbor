import { cat } from './mugi.js';
export { kitten } from './mugi.js';
import { expressionMaterial } from './expressions.js';
import { ships } from './boats.js';
import { model } from './models.js';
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
  rand,
  pick,
  smooth,
  pulse,
  scene,
  seaFloor,
  group,
  on,
  bake,
  dynamic,
  ball,
  cyl,
  rod,
  ring,
  arc,
  quad,
  poly,
  standard,
  ivory,
  white,
  ink,
  red,
  gold,
  orange,
} from './art.js';
import { camera } from './render.js';

function seaLife() {
  for (let i = 0; i < 42; i++) {
    let x = i < 12 ? rand(-4, 11.3) : i < 24 ? rand(10.2, 11.72) : i < 32 ? -4.34 : rand(-2, 9);
    let z = i < 12 ? rand(10.91, 11.78) : i < 24 ? rand(-9, 10) : rand(-4.1, 10.8);
    let s = rand(0.53, 1.54),
      phase = rand(0, 6.2);
    dynamic(
      seaFloor,
      x,
      i >= 24 && i < 32 ? -0.895 : -2.461,
      z,
      (g) => {
        for (let k = 0; k < 10; k++) {
          let a = rand(-0.24, 0.24),
            b = rand(-0.216, 0.216),
            d = rand(-0.35, 0.35),
            c = pick([0x0f6553, 0x42a85d, 0x83ae40, 0x14655e]),
            H = rand(0.398, 1.07);
          const f = (u, v) => [
            a + 0.068 * sin(v * 5.22 + phase) + v * d + 0.062 * Math.pow(1 - v, 0.522) * u * cos(v * 2.17),
            H * v,
            b + 0.175 * sin(v * 2.56) + 0.056 * u * Math.pow(1 - v, 0.683) * sin(v * 2.17),
          ];
          for (let j = 0; j < 11; j++)
            quad(g, c, f(-1, j / 11), f(1, j / 11), f(1, (j + 1) / 11), f(-1, (j + 1) / 11));
        }
      },
      (t, o) => {
        o.rotation.z = 0.183 * sin(t * 1.56 + phase);
        o.rotation.x = 0.134 * sin(t * 1.12 + phase);
      },
    ).scale.setScalar(s);
  }
  for (let j = 0; j < 3; j++) {
    const centre = [
      [4, -1.29, 10.36],
      [10.61, -0.919, 3.13],
      [1.061, -0.68, 4.65],
    ][j];
    const home = V(...centre);
    let cautious = false,
      alarm = -60;

    on((t, touring) => {
      let d = camera.position.distanceTo(home);
      if (touring) return;
      if (d > 8.72) cautious = false;
      if (!cautious && d < 7.23) {
        cautious = true;
        alarm = t;
      }
    });
    for (let i = 0; i < 13; i++) {
      let a = rand(0, 6.27),
        s = rand(0.65, 1.467),
        b = rand(-0.372, 0.49);
      const body = model(seaFloor, 'Aji');
      if (i === 4) {
        const m = body.material;
        body.material = m.clone();
        body.material.onBeforeCompile = m.onBeforeCompile;
        body.material.customProgramCacheKey = m.customProgramCacheKey;
        body.material.color.setHex(0xffd297);
      }
      body.scale.setScalar(s);
      const forward = V(),
        behind = V();
      // Heading follows the curved track, including the short burst away from the viewer.
      // Use centred differences in scene time rather than history from previously drawn frames.
      const path = (t, touring, out) => {
        const lag = (0.124 + 0.104 * sin(a)) * ((i % 3) + 1) * 0.59;
        const age = t - lag;
        const e = touring
          ? j === 0
            ? pulse(34.42, 35.08, 35.43, 37.224, age)
            : 0
          : pulse(0.01, 0.478, 1.16, 3.65, age - alarm);
        const u = t * 0.716 + i * 0.547;
        const phase = 0.634 * t + 0.591 + 0.117 * cos(a) + 0.055 * cos(t * 0.915 + i) + 0.149 * e * cos(a);
        const drift = 0.158 * sin(2.12 * t + i * 1.234);
        const x = 1.812 * cos(phase) + (0.693 + 1.129 * e) * cos(a) + 0.243 * sin(u) + 0.064 * cos(t * 1.784 + i);
        const z = 0.46 * sin(phase) + (0.392 + 0.214 * e) * sin(a) + 0.12 * cos(u) + 0.031 * cos(2.13 * t + a);
        const y = centre[1] + b * (1 + 0.614 * e) + 0.104 * sin(u) + drift * 0.323 + e * 0.091 * cos(3.62 * t + a);
        out.set(centre[0] + (j === 1 ? z : x), min(-0.285, max(-2.115, y)), centre[2] + (j === 1 ? x : z));
        return e;
      };
      on((t, touring) => {
        const e = path(t, touring, body.position);
        path(t + 0.143, touring, forward);
        path(t - 0.143, touring, behind);
        forward.sub(behind);
        const yr = Math.atan2(forward.x, forward.z);
        const pitch = -0.57 * Math.atan2(forward.y, Math.max(0.217, Math.hypot(forward.x, forward.z)));
        body.rotation.set(
          pitch + 0.034 * cos(uPhase(t)),
          yr + (0.066 + 0.11 * e) * sin(uPhase(t)),
          0.087 * sin(t * 1.96 + i) + 0.238 * e * cos(a),
          'YXZ',
        );
      });
      function uPhase(t) {
        return 11.2 * t + a + 0.59 * sin(2.56 * t + i);
      }
    }
  }
}
export const lead = V();
function attentionAngle(eye, p) {
  return Math.atan2(eye.y - p.y - 0.41, Math.hypot(eye.x - p.x, eye.z - p.z));
}
function gull(i) {
  const p = group(scene),
    b = model(p, 'TernBody'),
    head = model(p, 'TernHead', 0, 0.375, 0.164);
  head.material = expressionMaterial(true);
  const jaw = model(head, 'TernBill', 0, -0.012, 0.135);
  const wings = [],
    feet = [];
  for (let f of [-1, 1]) {
    const w = group(p, 0.084 * f, 0.245, 0.034);
    w.scale.x = f;
    model(w, 'TernArm');
    const elbow = group(w, 0.375, 0.069, 0.009);
    model(elbow, 'TernPinions');
    const mantle = model(p, 'TernCoverts');
    mantle.scale.x = f;
    wings.push([w, elbow, f, mantle]);
    feet.push(model(p, 'TernFoot', f * 0.062, 0.155, 0.032));
  }
  const rest = [
    [-5.05, 1.738, 4.97],
    [9.61, 0.024, 9.31],
    [-5.05, 1.738, -0.48],
    [3.65, 1.738, -4.93],
    [0.98, 0.025, 6.5],
  ][i];
  let offset = i * 6.5;
  let scared = -20,
    alerted = false;
  const perch = V(...rest);
  const launch = V();
  p.scale.setScalar(i === 0 ? 1.22 : rand(0.864, 1.12));
  on((t, touring) => {
    if (i === 2) ships[0].localToWorld(perch.set(-0.32, 1.91, -2.277));
    const d = camera.position.distanceTo(perch);
    let q = (t + offset) % 30,
      near = 0;
    if (!touring) {
      if (d > 3.69) alerted = false;
      if (d < 2.86 && !alerted && t - scared > 6.7) {
        scared = t;
        alerted = true;
      }
      near = pulse(0.0, 1.56, 4.21, 6.7, t - scared);
    }
    let fly = max(pulse(8.785, 11.65, 25, 29.422, q), near);
    if (i === 0 && t % 60 > 7 && t % 60 < 11.7) fly = max(fly, smooth(8.79, 11.65, t % 60));
    const speed = (PI * 2) / 15;
    const a = t * speed + i * 1.653;
    // Tie low passes to the open side of the bay. The inner arc passes over
    // masts, electric lines and the breakwater. Leave the shipping lane clear.
    const x = 2.31 + 6.91 * cos(a),
      z = 2.08 + 6.08 * sin(a);
    const harbour = smooth(2.77, -1.6, z);
    const bank = smooth(-2.3, -4.5, x);
    const cruise = 5.035 + 0.526 * sin(t * 1.59 + i) + 0.246 * i + 1.3 * harbour + 1.386 * bank;
    const freeWater = smooth(2.56, 5.01, z) * smooth(-1.5, 2.6, x);
    const busy = pulse(41, 43.21, 57.5, 59.64, t % 60);
    const swoop =
      (i < 3 ? 1 : 0.4) *
      pulse(13.13, 16.65, 20.82, 24.86, q) *
      freeWater *
      (1 - 0.67 * busy) *
      smooth(0.76, 1, fly);
    const y = cruise + (0.296 + 0.143 * (1 + sin(2.02 * t + i)) - cruise) * swoop;
    p.position.lerpVectors(perch, launch.set(x, y, z), fly);
    // The gull on the aft rail climbs above the antenna before crossing the cabin.
    if (i === 2) {
      p.position.x = perch.x + (x - perch.x) * fly * fly;
      p.position.z = perch.z + (z - perch.z) * fly * fly;
    }
    p.position.y += sin(fly * PI) * (1.526 + 0.766 * harbour);
    if (rest[1] < 1) p.position.y += (0.032 * cos(t * 3) - 0.093) * (1 - fly);
    if (!i) lead.copy(p.position).y += 0.24;
    const inspect = pulse(6.33, 6.626, 7.063, 7.412, q);
    const check = pulse(1.031, 1.243, 1.644, 1.977, q) + pulse(4.436, 4.577, 4.866, 5.103, q);
    const settle = pulse(28.95, 29.448, 29.544, 29.998, q);
    const nod = pulse(5.796, 6.01, 6.084, 6.298, q) + pulse(2.311, 2.56, 2.661, 2.923, q);
    const flick = pulse(6.186, 6.253, 6.484, 6.751, q);
    const peek = attentionAngle(camera.position, perch);
    const chirp = pulse(7.643, 7.8, 7.916, 8.13, q) + pulse(8.185, 8.28, 8.353, 8.53, q);
    const crouch = pulse(8.246, 8.714, 8.771, 9.029, q);
    const heading = 1.433 + 0.098 * sin(0.98 * t + i);
    const look = Math.atan2(camera.position.x - perch.x, camera.position.z - perch.z);
    const toCamera = Math.sin(look - heading);
    const attention = 1 - smooth(2, 5.45, d);
    const launchHold = pulse(8.695, 8.967, 9.624, 10.443, q);
    const tucked = max(crouch, settle);
    const breathe = sin(t * 3.172 + i * 1.71);
    const pickup = pulse(8.737, 8.914, 9.02, 9.144, q);
    p.position.y += 0.009 * pickup - 0.01 * tucked;
    p.rotation.order = 'YXZ';
    p.rotation.x = 0.128 * tucked - 0.152 * launchHold + 0.062 * fly * sin(t * 2);
    jaw.rotation.x = 0.303 * chirp + 0.031 * launchHold - 0.028;
    head.position.y = 0.38 + 0.005 * breathe + 0.015 * chirp - 0.031 * tucked - 0.013 * nod + 0.012 * pickup;
    head.position.z = 0.156 + 0.018 * inspect + 0.02 * tucked + 0.023 * fly + 0.008 * nod;
    b.scale.y = 1 - 0.058 * tucked + 0.013 * breathe;
    b.scale.x = 1 + 0.018 * tucked + 0.009 * breathe;
    const anchor = near > 0 ? (t - scared < 3 ? scared : scared + 6.7) : t - q + (q < 17 ? 8.785 : 29.422);
    const k = Math.round((speed * anchor + i * 1.653 + 1.433) / (PI * 2));
    p.rotation.y = heading + (-a - heading + 2 * PI * k) * fly;
    head.rotation.y =
      (1 - fly) *
        (0.065 * sin(t * 1.69 + 0.81 * i) +
          0.053 * cos(2.75 * t) +
          0.38 * check +
          toCamera * attention * 0.579 -
          0.456 * inspect) +
      0.166 * fly * sin(t * 1.33);
    head.rotation.order = 'YXZ';
    head.rotation.z = (0.046 * sin(2.31 * t + i) + 0.299 * inspect - 0.153 * check - 0.086 * chirp) * (1 - fly);
    head.rotation.x =
      0.036 * cos(2.8 * t + i) +
      0.061 * inspect -
      0.197 * chirp +
      0.103 * tucked +
      0.143 * nod -
      0.47 * attention * peek * (1 - fly);
    // A short upsweep while the feet are still on the perch. On the first
    // downstroke the legs push clear, then the primaries finish the beat.
    const prep = pulse(8.517, 8.904, 9.18, 9.496, q);
    const opening = max(prep, 0.092 * crouch, smooth(0, 0.044, fly));
    const glide = max(smooth(0.04, 0.773, sin(t * 1.24 + i)) * smooth(0.77, 1, fly), swoop);
    const stroke = 11.3 * t + i * 1.32 - 0.541 * sin(2.24 * t);
    const push = pulse(8.447, 8.687, 9.27, 9.747, q);
    const drive = (lag) => (1 - push) * sin(stroke - lag) + push * cos((q - 8.851) * 10.8 - lag);
    const amplitude = 1 - 0.866 * glide;
    let flap = amplitude * drive(0);
    // When just lifting off or settling, don't drive a low wingtip into the pier.
    flap = max(flap, -0.166 - 0.834 * smooth(0.003, 0.074, fly));
    const blink = max(
      pulse(0.026, 0.094, 0.127, 0.204, (t + 0.123 * i) % 3.571),
      pulse(5.954, 6.016, 6.04, 6.106, q),
    );
    head.material.userData.pose.set(
      (0.096 * toCamera * attention - 0.129 * flick + 0.05 * check) * (1 - fly),
      0.104 * attention * peek - 0.082 * nod + 0.046 * inspect,
      (0.967 - 0.108 * tucked + 0.024 * inspect) * (1 - blink),
    );

    feet.forEach((o, j) => {
      const curl = smooth(0.022 + 0.041 * j, 0.375 + 0.072 * j, fly);
      o.rotation.x = 1.832 * curl;
      o.position.y = 0.155 - 0.013 * curl - 0.015 * tucked;
      o.position.z = 0.024 + 0.011 * j + 0.012 * fly;
      o.scale.y = 1 - 0.125 * tucked;
      o.rotation.y = (2 * j - 1) * 0.153;
    });

    p.rotation.z = -0.034 * inspect + (0.125 + 0.243 * sin(t * 1.13 + i)) * fly;
    for (let [w, elbow, f, mantle] of wings) {
      // Scapulars lie against the folded primaries at rest and draw up at launch.
      mantle.scale.set(f * (1 - 0.178 * opening), 1 - 0.31 * opening - 0.058 * tucked, 0.985 - 0.552 * opening);
      mantle.position.y = 0.069 * opening - 0.004 * tucked + 0.004 * breathe;
      w.position.x = f * (0.062 + 0.021 * opening);
      w.position.y = 0.245 + 0.012 * opening - 0.015 * tucked;
      w.position.z = 0.014 + 0.019 * opening;
      w.rotation.order = 'YZX';
      w.rotation.y = f * 1.502 * (1 - opening);
      w.rotation.z = f * ((1 - opening) * 0.015 + opening * (0.134 + flap * (0.685 + 0.186 * cos(2 * t))));
      w.scale.x = f * (0.503 + 0.497 * opening);
      w.scale.z = 0.224 + 0.776 * opening;
      elbow.rotation.y = (1 - opening) * 0.013 + 0.079 * opening * sin(t * 6.7);
      elbow.rotation.z = -0.161 + opening * 0.338 * (1 - 0.74 * glide) * drive(0.786);
      elbow.scale.x = 0.27 + 0.73 * opening;
    }
  });
}
export function creatures() {
  seaLife();
  for (let i = 0; i < 5; i++) gull(i);
  cat();
}
