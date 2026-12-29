import * as T from 'three';
export function stream(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const R = stream(39187),
  tau = 2 * Math.PI;
function make(W, H) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  return c.getContext('2d', { willReadFrequently: true });
}
function texture(ctx) {
  const t = new T.CanvasTexture(ctx.canvas);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
// A broad broken stroke with a bristle fringe. Three independent plates are packed
// into RGB: granular wash, long dry marks, flaked paint and pits.
function stroke(c, x, y, w, h, a, tone, alpha) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(w, h);
  c.fillStyle = tone;
  c.globalAlpha = alpha;
  c.beginPath();
  c.moveTo(-0.55, 0.09);
  c.lineTo(-0.416, -0.38);
  c.bezierCurveTo(-0.26, -0.73, 0.32, -0.49, 0.51, -0.28);
  c.lineTo(0.42, 0.132);
  c.lineTo(0.53, 0.28);
  c.bezierCurveTo(0.048, 0.423, -0.206, 0.6, -0.44, 0.26);
  c.fill();
  c.globalAlpha = alpha * 0.64;
  for (let j = 0; j < 4; j++) c.fillRect(-0.62 + 0.17 * R(), R() - 0.48, 0.47 + 0.64 * R(), 0.019 + 0.064 * R());
  c.restore();
}
function paper() {
  const N = 768,
    c = make(N, N),
    out = c.createImageData(N, N);
  for (let k = 0; k < 3; k++) {
    c.globalAlpha = 1;
    c.fillStyle = k === 2 ? '#222' : '#808080';
    c.fillRect(0, 0, N, N);
    const layers = [
      [
        [230, 138, 57, 0.12],
        [1700, 41, 12, 0.177],
        [6500, 13, 4, 0.144],
        [13300, 4, 1.8, 0.21],
      ],
      [
        [832, 121, 11, 0.185],
        [3500, 72, 2.24, 0.309],
        [3800, 26, 1, 0.43],
      ],
      [
        [682, 34, 18, 0.167],
        [1193, 13, 4, 0.546],
        [5713, 4, 2, 0.811],
        [3875, 2, 1, 0.85],
      ],
    ][k];
    for (let [count, W, H, A] of layers) {
      for (let i = 0; i < count; i++) {
        const x = R() * N,
          y = R() * N,
          w = W * (0.28 + R()),
          h = H * (0.39 + R());
        const angle =
          k === 1
            ? (R() - 0.5) * 0.045
            : k === 0
              ? -0.37 + Math.sin((y * tau) / N) * 0.32 + R() * 0.256
              : R() * tau;
        const tone = R() > (k === 2 ? 0.31 : 0.5) ? '#fff' : '#000';
        const alpha = A * (0.42 + 0.63 * R());
        for (const dx of [0, x < N / 2 ? N : -N])
          for (const dy of [0, y < N / 2 ? N : -N]) {
            if (x + dx < -w || y + dy < -w || x + dx > N + w || y + dy > N + w) continue;
            stroke(c, x + dx, y + dy, w, h, angle, tone, alpha);
          }
      }
    }
    const src = c.getImageData(0, 0, N, N).data;
    for (let j = 0; j < src.length; j += 4) {
      out.data[j + k] = src[j] + (R() - 0.5) * 6;
      out.data[j + 3] = 255;
    }
  }
  c.putImageData(out, 0, 0);
  return texture(c);
}
export const pigmentMap = paper();
export const gouache = `
 vec3 paintNormal=abs(n);
 vec2 brushUV=paintNormal.y>.68 ? wp.xz : vec2(paintNormal.z>.68?wp.x:wp.z,wp.y);
 vec3 paintA=texture2D(pigments,brushUV*.363).rgb;
 vec3 paintB=texture2D(pigments,brushUV.yx*.081+vec2(.4,.3)).rgb;
 vec3 paintC=texture2D(pigments,brushUV*.762+vec2(.22,.38)).rgb;
 float wash=(paintA.r-.5)*.69+(paintB.r-.5)*.7+(paintC.r-.5)*.23;
 vec3 tint=mix(vec3(.566,.824,.948),vec3(1.11,.971,.756),smoothstep(-.103,.131,wash));
 outgoingLight*=1.+.224*wash;
 outgoingLight+=.083*(tint-vec3(.794,.88,.821))*(.317+diffuseColor.rgb);
 float flake=smoothstep(.417,.694,paintA.b);
`;
export const timberWash = `
 float warm=step(albedo.b*1.641,albedo.r)*step(.036,albedo.g)*step(albedo.g,albedo.r*.756);
 if(warm>.0){
   vec2 k=brushUV*vec2(.51,1.815);
   float warp=.045*(paintB.r-.5)+.018*sin(k.x*9.+k.y*3.8);
   float streak=texture2D(pigments,k+vec2(.0,warp)).g;
   float grain=paintA.g-.5+.68*(streak-.5);
   outgoingLight*=1.+grain*.36;
   outgoingLight+=vec3(.131,.061,.022)*smoothstep(.633,.797,streak);
   outgoingLight*=1.-.247*flake;
 }
 float whitewash=step(.4,albedo.r)*step(.49,albedo.g);
 float chalk=paintC.b*.74+paintA.b*.39;
 outgoingLight*=1.-.154*whitewash*smoothstep(.41,.712,chalk);
 if(wp.y>3.12 && n.y>.416){
  float scuff=(paintB.g-.5)*.72+paintA.g-.5;
  outgoingLight*=.974+.213*scuff;
  outgoingLight+=vec3(.156,.193,.178)*smoothstep(.24,.41,scuff)*cover;
 }
`;
export const mineral = `
 outgoingLight*=1.-.337*flake-.111*paintC.b;
 outgoingLight+=vec3(.14,.132,.097)*smoothstep(.516,.722,paintC.b)*step(paintA.r,.42);
 if(paintNormal.y<.57){
   float tideBleed=1.-smoothstep(.23,1.17,wp.y+.68*(paintB.r-.5)-.51*(paintB.g-.5));
   vec3 mineral=mix(vec3(.133,.294,.192),vec3(.053,.168,.207),smoothstep(.46,.51,paintA.r));
   outgoingLight=mix(outgoingLight,min(outgoingLight*1.5,mineral),.61*tideBleed);
   outgoingLight*=1.-.253*smoothstep(.58,.714,paintB.g);
 }
`;
// Stacked sky washes. Keep empty paper between the banks for the afternoon shafts.
export function summerClouds() {
  const c = make(2048, 1024);
  const R = stream(4486);
  const ellipse = (x, y, w, h, fill) => {
    c.beginPath();
    c.ellipse(x, y, w, h, -0.04, 0, tau);
    c.fillStyle = fill;
    c.fill();
  };
  function cloud(cx, cy, s) {
    const lobes = [];
    for (let i = 0; i < 14; i++) {
      const u = (i - 6.5) / 6.5;
      const w = (52 + R() * 58) * s,
        h = (33 + R() * 50) * s;
      const x = cx + u * 271 * s,
        y = cy - (1 - u * u) * s * (38 + R() * 83);
      lobes.push([x, y, w, h]);
      for (let j = 0; j < 11; j++) {
        let a = R() * tau,
          r = 0.78 + 0.17 * R();
        lobes.push([x + w * Math.cos(a) * r, y + h * Math.sin(a) * r, s * (12 + R() * 27), s * (8 + R() * 22)]);
      }
    }
    for (const [x, y, w, h] of lobes) ellipse(x, y, w, h, '#fffef3');
    for (const [x, y, w, h] of lobes) {
      if (w > 47 * s) ellipse(x - 0.34 * w, y + 0.546 * h, 0.99 * w, 0.79 * h, '#b5ddf2');
    }
    for (const [x, y, w, h] of lobes) {
      if (h < 33 * s && R() > 0.72) ellipse(x - 0.26 * w, y + 0.35 * h, 0.84 * w, 0.59 * h, '#cae5f5');
    }
    for (let j = 0; j < 39; j++) {
      const x = cx + (R() - 0.5) * s * 715,
        y = cy + (R() - 0.5) * s * 84;
      stroke(c, x, y, (R() * 238 + 19) * s, (3 + 17 * R()) * s, -0.055, R() > 0.41 ? '#f6ffff' : '#a8d2ef', 0.44);
    }
  }
  for (const l of [
    [322, 258, 1.16],
    [690, 319, 0.62],
    [1047, 333, 0.5],
    [1376, 301, 0.85],
    [1710, 217, 1.036],
    [2002, 278, 0.711],
    [87, 338, 0.51],
  ])
    cloud(...l);
  for (let j = 0; j < 42; j++)
    stroke(c, R() * 2048, 18 + R() * 233, 112 + R() * 469, 3 + R() * 14, -0.132, '#fffcf0', 0.044 + 0.103 * R());
  const t = texture(c);
  t.wrapT = T.ClampToEdgeWrapping;
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

// A tile of Voronoi edge distances. Evaluate the neighbourhood once on load,
// then bend and advect the coordinates in world space as sunlight crosses the reef.
function causticPlate() {
  const N = 480,
    cells = 10,
    random = stream(4026);
  const data = new Uint8Array(N * N);
  const sites = Array.from({ length: cells * cells }, () => [0.13 + random() * 0.74, 0.13 + random() * 0.74]);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const u = ((x + 0.5) * cells) / N,
        v = ((y + 0.5) * cells) / N;
      const ux = Math.floor(u),
        vy = Math.floor(v);
      let first = 8,
        second = 8;
      for (let j = vy - 1; j <= vy + 1; j++)
        for (let i = ux - 1; i <= ux + 1; i++) {
          const pt = sites[((i + cells) % cells) + ((j + cells) % cells) * cells];
          const dx = i + pt[0] - u,
            dy = j + pt[1] - v;
          const d = dx * dx + dy * dy;
          if (d < first) {
            second = first;
            first = d;
          } else if (d < second) second = d;
        }
      data[y * N + x] = Math.min(255, Math.round(255 * (Math.sqrt(second) - Math.sqrt(first))));
    }
  const texture = new T.DataTexture(data, N, N, T.RedFormat, T.UnsignedByteType);
  texture.wrapT = texture.wrapS = T.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return texture;
}
export const caustics = causticPlate();
