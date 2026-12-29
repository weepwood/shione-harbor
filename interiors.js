import {
  T,
  PI,
  tau,
  sin,
  cos,
  group,
  box,
  rod,
  ring,
  ball,
  arc,
  label,
  ivory,
  ink,
  navy,
  teal,
  iron,
  red,
  gold,
  zinc,
  wood,
  glow,
  standard,
  scene,
  on,
  bake,
  clock,
} from './art.js';
import { model } from './models.js';

// Posters are painted into small sRGB textures at load time. All details are original.
function card(p, x, y, z, w, h, kind, ry = 0) {
  return label(p, '', x, y, z, w, h, '#ffedc7', '#315168', ry, {
    key: kind,
    plain: true,
    draw(c, W, H) {
      c.scale(W / 240, H / 180);
      const rect = (color, ...a) => {
        c.fillStyle = color;
        c.fillRect(...a);
      };
      const text = (txt, x, y, size, col) => {
        c.textAlign = 'left';
        c.textBaseline = 'alphabetic';
        c.font = 'bold ' + size + 'px "Hiragino Sans", sans-serif';
        c.fillStyle = col;
        c.fillText(txt, x, y, 226 - x);
      };
      const hole = (x, y, r, k, col) => {
        c.fillStyle = col;
        c.beginPath();
        c.ellipse(x, y, r, k, 0, 0, tau);
        c.fill();
      };
      if (kind === 'market') {
        rect('#e5dec5', 4, 5, 232, 170);
        rect('#c3442a', 8, 8, 224, 43);
        text('朝 市 だ よ り', 22, 41, 30, '#fff7e4');
        text('毎週日曜日   朝六時', 16, 83, 23, '#2a4562');
        text('地 魚 祭 り', 18, 137, 40, '#1c7785');
        rect('#d55839', 15, 150, 210, 3);
        return;
      }
      if (kind === 'weather') {
        rect('#356e8a', 6, 5, 228, 40);
        text('今 日 の 潮', 32, 36, 26, '#fff6da');
        text('満 潮    06:15', 22, 83, 23, '#315367');
        text('干 潮    12:27', 22, 117, 23, '#315367');
        text('満 潮    18:43', 22, 150, 23, '#b25332');
        return;
      }
      rect('#8ed5ef', 7, 8, 226, 142);
      for (let j = 0; j < 6; j++) hole(122 + 19 * j, 61 - 13 * sin(0.63 * j), 21, 11 + (j % 3) * 6, '#ffffee');
      hole(34, 102, 69, 31, '#47918b');
      hole(115, 105, 61, 18, '#488c92');
      rect('#218dac', 7, 99, 226, 54);
      for (let j = 0; j < 37; j++)
        rect(j % 2 ? '#5ecfcb' : '#e1f4dc', 9 + ((51 * j) % 188), 101 + ((13 * j) % 48), 7 + 25 * sin(j) ** 2, 2);
      if (kind === 'catch') {
        c.beginPath();
        c.moveTo(63, 86);
        c.lineTo(24, 56);
        c.lineTo(33, 88);
        c.lineTo(24, 112);
        c.closePath();
        c.fillStyle = '#ffc456';
        c.fill();
        hole(129, 85, 78, 32, '#185279');
        hole(129, 94, 74, 24, '#9cd6c2');
        hole(174, 79, 10, 10, '#ffc957');
        hole(174, 79, 7, 7, '#072631');
        hole(177, 76, 3, 3, 'ivory');
        for (let j = 0; j < 6; j++) rect('#166682', 85 + j * 10, 66, 6, 12 - (j % 3) * 3);
        text('6. 21   汐音丸', 39, 173, 17, '#945438');
      } else {
        rect('#18385b', 100, 101, 105, 17);
        rect('ivory', 115, 77, 78, 27);
        rect('#db5433', 107, 90, 94, 6);
        rect('#f95038', 162, 60, 14, 17);
        for (let j = 0; j < 5; j++) rect('#325367', 121 + 13 * j, 81, 9, 6);
        rect('#ffefcd', 7, 7, 226, 21);
        text('青 島 へ', 26, 54, 39, '#204770');
        text('汐 音 連 絡 船', 35, 173, 18, '#21526b');
      }
    },
  });
}

export function ferryRoom(p, k, r) {
  // The clock hand is a moving part outside the static building batch.
  p.updateMatrixWorld(true);
  k.updateWorldMatrix(true, false);
  const hand = group(scene);
  k.matrixWorld.decompose(hand.position, hand.quaternion, hand.scale);
  const needle = group(hand);
  rod(needle, red, [0, -0.046, 0.061], [0, 0.257, 0.061], 0.006);
  ball(needle, gold, 0, 0, 0.063, 0.023);
  bake(needle);
  on((t) => (needle.rotation.z = (-tau * (t + 33)) / 60));
  for (let j = 0; j < 4; j++)
    label(
      k,
      ['12', '3', '6', '9'][j],
      0.192 * sin((j * PI) / 2),
      0.192 * cos((j * PI) / 2),
      0.019,
      0.082,
      0.07,
      null,
      '#362f2e',
    );
  for (let i = -6; i <= 6; i++) {
    box(p, 0x784729, 0.253 * i, 0.11, 0, 0.006, 0.006, 3.062);
    box(p, i % 2 ? 0xbb814d : 0xb77950, 0.252 * i, 0.116, 0.71 + 0.144 * cos(i * 7), 0.203, 0.004, 0.008);
  }
  for (let f of [-1, 1]) {
    box(p, 0x4a543f, 1.575 * f, 0.873, 0, 0.067, 0.047, 3.03);
    box(p, 0x867362, 1.571 * f, 0.176, 0, 0.059, 0.126, 2.922);
    for (let j = 0; j < 10; j++) box(p, 0x568c87, 1.573 * f, 0.498, -1.361 + 0.3 * j, 0.029, 0.704, 0.012);
    for (let j = 0; j < 3; j++) ball(p, 0xd7b578, -0.427 + 0.811 * f, 0.71 + 0.154 * j, -0.958, 0.014);
  }
  // Machined brass knobs, a varnished fascia, and a short wave tuning scale.
  box(r, navy, -0.069, 0.29, 0.137, 0.223, 0.049, 0.016);
  for (let i = 0; i < 15; i++)
    box(r, ivory, -0.16 + i * 0.013, 0.294, 0.148, 0.004, i % 5 ? 0.013 : 0.024, 0.005, 0, glow);
  box(r, red, -0.031, 0.287, 0.151, 0.007, 0.037, 0.004);
  for (let y of [0.133, 0.243]) {
    rod(r, 0xd8b863, [0.131, y, 0.165], [0.131, y, 0.187], 0.031);
    ball(r, ink, 0.15, y + 0.007, 0.189, 0.005);
  }
  arc(
    r,
    0x654536,
    [
      [-0.176, 0.327, 0],
      [-0.17, 0.414, 0],
      [0, 0.431, 0],
      [0.139, 0.409, 0],
      [0.154, 0.325, 0],
    ],
    0.014,
  );
  ball(r, 0xb95933, 0.38, 0.816, 0, 0.016);
  // Slatted cabinet and a steaming kettle.
  for (let i = 0; i < 2; i++) {
    box(p, 0xc48a5b, 1.052, 0.323 + i * 0.279, -0.313, 0.713, 0.261, 0.05, 0.018);
    box(p, 0xb16c42, 1.052, 0.323 + i * 0.279, -0.287, 0.643, 0.201, 0.008, 0.004);
    ball(p, 0xd4a440, 1.052, 0.387 + i * 0.279, -0.268, 0.043, 0.034, 0.028);
  }
  model(p, 'Kettle', 1.016, 0.84, -0.733).rotation.y = 0.346;
  const steam = new T.Mesh(
    new T.PlaneGeometry(0.243, 0.565),
    new T.ShaderMaterial({
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      uniforms: { time: clock },
      vertexShader:
        'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 q;uniform float time;
   void main(){float v=q.y;float u=q.x-.45-v*(.29*sin(v*8.-time*3.)+.09);
   float a=.234*exp(-u*u/(.003+.045*v))*sin(3.14*v)*(.66+.34*sin(v*14.-time*4.));
   gl_FragColor=vec4(.99,1.,.92,a);}`,
    }),
  );
  steam.rotation.y = PI / 2;
  steam.position.set(-10.27, 2.594, -4.211);
  scene.add(steam);
  card(p, 1.162, 1.275, -1.432, 0.635, 0.512, 'island');
  card(p, -1.561, 1.64, -0.478, 0.845, 0.767, 'weather', PI / 2);
  // A forgotten book and punched return ticket.
  const book = group(p, -0.825, 0.547, -0.69, -0.13);
  for (const y of [0.0, 0.037]) box(book, 0xd95832, 0, y, 0, 0.331, 0.008, 0.253);
  box(book, ivory, 0, 0.019, 0, 0.324, 0.032, 0.239);
  box(book, 0xedc56d, 0.09, 0.046, 0.082, 0.193, 0.006, 0.097).rotation.y = 0.428;
  for (let i = 0; i < 3; i++) box(book, ivory, -0.065, 0.049, -0.067 + 0.024 * i, 0.141, 0.005, 0.009);
}

export function market(p, scale) {
  for (let j = 0; j < 4; j++) {
    const x = -2.291 + j * 0.743,
      h = 0.069 + (j === 2 ? 2 : 4) * 0.326;
    label(p, '汐音  0' + (j + 1), x, h - 0.182, -0.686, 0.259, 0.081, '#f7eed6', '#19467b');
    for (let k = -1; k <= 1; k++) {
      let f = model(p, 'Aji', x - 0.016, h + 0.012, -0.964 + 0.131 * k, 0.916);
      f.rotation.set(0.005, 1.52 + 0.146 * k + PI * ((k + j + 3) % 2), PI / 2, 'YXZ');
      f.material = standard;
    }
  }
  for (let i = 0; i < 2; i++) {
    const x = 1.152 + 0.91 * i;
    box(p, iron, x, 0.921, -0.49, 0.215, 0.047, 0.035, 0.01);
    box(p, navy, x, 0.962, -0.49, 0.315, 0.022, 0.031);
  }
  for (let i = 0; i < 6; i++) box(p, iron, 2.202, 0.235 + 0.039 * i, -0.494, 0.253, 0.015, 0.013);
  label(p, '−18°', 0.886, 0.828, -0.487, 0.302, 0.113, '#132e3d', '#a4f1e6');
  card(p, 1.165, 1.984, -1.74, 1.011, 0.773, 'market');
  card(p, -2.278, 1.923, -1.74, 0.841, 0.863, 'island');
  box(p, wood, -0.576, 1.404, -1.652, 2.288, 0.04, 0.187);
  for (let i = 0; i < 3; i++)
    rod(p, i ? ivory : gold, [-1.404 + i * 0.182, 1.442, -1.598], [-1.251 + i * 0.182, 1.442, -1.598], 0.015);
  label(scale, '20 kg', 0, 0.721, -0.182, 0.156, 0.059, null, '#275c52');
  rod(scale, ink, [0, 0.813, -0.173], [0, 0.813, -0.183], 0.025);
  for (let i = -1; i <= 1; i++) ball(scale, 0xceb269, i * 0.121, 0.051, 0.335, 0.016);
}

export function cabinDetails(a, coat) {
  model(coat, 'Oilskin');
  card(a, 0.293, 0.901, -0.602, 0.391, 0.271, 'catch');
  card(a, -0.557, 0.79, -0.097, 0.202, 0.179, 'weather', PI / 2);
  for (let i = 0; i < 6; i++)
    box(a, i % 2 ? 0x7b8b87 : 0x6c807e, -0.283 + 0.115 * i, 0.015, -0.054, 0.109, 0.017, 0.588, 0.004);
  for (let i = 0; i < 4; i++) {
    const x = 0.263 + i * 0.098;
    rod(a, ink, [x, 0.625, 0.466], [x, 0.625, 0.388], 0.043);
    rod(a, ivory, [x, 0.625, 0.38], [x, 0.625, 0.39], 0.036);
    rod(a, red, [x, 0.625, 0.374], [x + 0.023 * cos(i), 0.625 + 0.023 * sin(i), 0.374], 0.0033);
  }
  box(a, ink, 0.501, 0.558, 0.361, 0.117, 0.054, 0.166, 0.008);
  rod(a, iron, [0.501, 0.556, 0.336], [0.501, 0.697, 0.333], 0.01);
  ball(a, red, 0.501, 0.699, 0.338, 0.028);
  for (let i = 0; i < 3; i++) box(a, 0x716251, -0.418 + 0.131 * i, 0.469, -0.612, 0.046, 0.078, 0.052, 0.011);
  for (let i = 0; i < 3; i++)
    box(a, i % 2 ? 0xda471e : 0xffefcc, -0.368, 0.52 + i * 0.014, -0.473, 0.184, 0.013, 0.121).rotation.y = 0.21;
}
