import { caustics, pigmentMap, gouache, timberWash, mineral } from './gouache.js';
import * as T from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
export { T };
export const PI = Math.PI,
  tau = 2 * PI,
  { sin, cos, pow, sqrt, abs, min, max, floor } = Math,
  V = (...p) => new T.Vector3(...p);
let seed = 280631;
export const rand = (a = 0, b = 1) =>
    a + (b - a) * ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296),
  pick = (a) => a[floor(rand(0, a.length))],
  sat = (v) => max(0, min(1, v)),
  smooth = (a, b, x) => {
    let k = sat((x - a) / (b - a));
    return k * k * (3 - 2 * k);
  },
  pulse = (a, b, c, d, t) => smooth(a, b, t) * smooth(d, c, t);
export const scene = new T.Scene(),
  clock = { value: 0 },
  cloud = { value: -50 },
  darkness = { value: 0 },
  actors = [];
export const on = (fn) => actors.push(fn);
export function group(p, x = 0, y = 0, z = 0, ry = 0) {
  const o = new T.Group();
  o.position.set(x, y, z);
  o.rotation.y = ry;
  p.add(o);
  return o;
}
export const town = group(scene),
  seaFloor = group(scene),
  fx = group(scene);
export const ivory = 0xfff9e8,
  white = 0xf9fffd,
  ink = 0x203844,
  navy = 0x245071,
  blue = 0x2286b2,
  teal = 0x218384,
  red = 0xf4472b,
  gold = 0xffb72f,
  orange = 0xff6828,
  zinc = 0x88a6a7,
  rust = 0xab5430,
  wood = 0xc9824b,
  iron = 0x43565c,
  wall = 0xe4deca,
  cement = 0xbac2ba;
export const noiseGL = `
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}`;
export function paint(kind = 'paint', options = {}) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, ...options });
  m.customProgramCacheKey = () => kind;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      pigments: { value: pigmentMap },
      seams: { value: caustics },
      uTime: clock,
      cloudX: cloud,
      shade: darkness,
    });
    s.vertexShader =
      'varying vec3 wp;\n' +
      s.vertexShader.replace(
        '#include <worldpos_vertex>',
        '#include <worldpos_vertex>\n wp=(modelMatrix*vec4(transformed,1.)).xyz;',
      );
    s.fragmentShader =
      `varying vec3 wp; uniform float uTime, cloudX, shade; uniform sampler2D pigments,seams;
 ${noiseGL}\n` +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 vec3 n=inverseTransformDirection(normal, viewMatrix);
 float sun=1.-.5*(1.-smoothstep(2.,9.,abs(wp.x-.54*wp.z-cloudX+noise2(wp.xz*.4)*1.5)));
 float nd=dot(n,normalize(vec3(10.6,15.,3.8)));
 float ndp=max(0.,nd);
 float band=.145*ndp+.178*smoothstep(.015,.083,ndp)+.211*smoothstep(.272,.315,ndp)+.249*smoothstep(.528,.604,ndp)+.162*smoothstep(.801,.85,ndp);
 float lightBand=band/max(.118,ndp);
 vec3 fill=reflectedLight.indirectDiffuse;
 fill*=mix(vec3(.931,.962,1.09),vec3(1.03,1.015,.978),smoothstep(-.46,.43,n.y));
 outgoingLight=fill+reflectedLight.directDiffuse*lightBand*sun+totalEmissiveRadiance;
 float cover=clamp(dot(reflectedLight.directDiffuse,vec3(.31,.61,.08))*1.7,0.,1.);
 outgoingLight+=vec3(.003,.014,.036)*(1.-cover);
 
 vec3 eye=normalize(cameraPosition-wp);
 float grazing=pow(1.-max(dot(n,eye),0.),4.);
 ${['paint', 'stone', 'hull'].includes(kind) ? gouache : ''}
 float caustic=sin(wp.x*6.+sin(wp.z*4.+uTime*1.7)+uTime)+sin(wp.z*8.+wp.x*2.-uTime*1.2);
 ${
   kind === 'stone'
     ? `
 vec2 uv=wp.xz+wp.y*vec2(.78,.94);
 float damp=noise2(uv*1.6)*.6+noise2(uv*6.)*.24+noise2(uv*30.)*.16;
 float patina=noise2(uv*vec2(18.,2.9)+damp*.3);
 ${mineral}
 float chip=paintC.r;
 outgoingLight*=.739+.31*damp+.076*step(.48,damp)+.133*(chip-.5);
 outgoingLight*=1.-.117*step(.744,patina)*step(.58,chip);
 float slick=step(.54,damp*.52+.36*patina+.12*chip);
 outgoingLight+=vec3(.082,.13,.136)*slick*sun*max(n.y,0.)*cover;
 outgoingLight+=vec3(.138,.166,.164)*step(.72,patina)*step(.64,damp)*max(n.y,0.);
 
 outgoingLight+=vec3(.60,.89,.95)*max(n.y,0.)*(.025+.22*grazing+.055*step(.6,damp))*sun;
 if(wp.y<.67) {
 float v=wp.y+damp*.32+noise2(uv*vec2(10.,.4))*.14;
 outgoingLight*=mix(vec3(.29,.49,.42),vec3(1.),.29*step(.37,v)+.29*step(.54,v)+.42*step(.74,v));}
 `
     : ''
 }
 ${
   kind === 'leaves'
     ? `vec2 twig=wp.xz+wp.y*vec2(.47,.77);
 float blot=noise2(twig*7.7+noise2(twig*2.4));
 float spot=noise2(twig*18.7+blot);
 float sunLeaf=spot*.337+blot*.45+.213*texture2D(pigments,twig*.437).r;
 vec3 base=diffuseColor.rgb;
 if(base.g>base.r&&base.g>base.b){
  vec3 shadowTint=vec3(.008,.086,.097);
  outgoingLight=mix(shadowTint,outgoingLight,.75+.25*cover);
  outgoingLight+=vec3(.035,.038,.002)*smoothstep(.3,.723,nd);
 }
 outgoingLight*=vec3(1.,1.038,.866)*(.723+.29*step(.38,sunLeaf)+.27*step(.576,sunLeaf));
 outgoingLight+=vec3(.149,.191,.008)*step(.637,sunLeaf)*smoothstep(-.27,.71,nd);
 `
     : ''
 }
 ${
   kind === 'paint' || kind === 'hull'
     ? `
 vec3 albedo=diffuseColor.rgb;
 ${timberWash}
 if(wp.y>3.1&&abs(n.y)>.48&&albedo.b>albedo.r*1.07){
  float tile=noise2(wp.xz*vec2(1.89,5.073));
  outgoingLight*=.842+.225*tile;
  outgoingLight+=vec3(.059,.092,.127)*smoothstep(.682,.765,tile)*cover;
 }
 `
     : ''
 }
 ${
   kind === 'vinyl'
     ? `
 float strand=fract(.531*wp.x+.912*wp.z-.394*wp.y+.114*dot(n,eye));
 float flare=.269*step(.899,strand)+.164*step(.828,strand)*step(strand,.859);
 outgoingLight=mix(outgoingLight,vec3(.449,.851,.913),.63)+vec3(.43,.37,.26)*step(.528,nd);
 diffuseColor.a=.116+.245*grazing+flare;
 `
     : ''
 }
 ${
   kind === 'glass'
     ? `
 float stripe=fract((wp.x+.79*wp.z)-wp.y*.525+.13*dot(n,eye));
 float gloss=.265*step(.918,stripe)+.132*step(.837,stripe)*step(stripe,.864);
 outgoingLight+=vec3(.213,.316,.361)*sun;
 diffuseColor.a+=.116*grazing+gloss;
 `
     : ''
 }
 if(wp.y<.38||n.y<-.6) outgoingLight+=vec3(.16,.65,.69)*(.037+.165*smoothstep(1.16,1.62,caustic))*sun;
 if(wp.y<0.){float d=clamp(-wp.y*.37,0.,1.);outgoingLight=mix(outgoingLight*vec3(.51,.94,1.),vec3(.012,.228,.271),d*.36);
 vec2 cPos=(wp.xz-wp.y*vec2(.442,.207))*1.372;
 cPos+=.167*sin(3.4*cPos.yx+uTime*.78)+.109*cos(cPos*4.25-uTime*.638);
 cPos+=vec2(.097,-.058)*uTime+.082*sin(cPos.yx*1.72+uTime*vec2(.39,-.47));
 float seam=texture2D(seams,cPos*.1).r;
 float edge=1.-smoothstep(.012,.067,seam);
 outgoingLight+=vec3(.217,.447,.364)*(.17*(1.-smoothstep(.02,.204,seam))+.83*edge)*(.35+.65*noise2(wp.zx*.82+uTime*.127))*max(.22,n.y)*sun;
 outgoingLight*=vec3(.78,.98,1.);}
 outgoingLight+=vec3(.028,.052,.057)*grazing;
 float rimlight=smoothstep(.48,.63,grazing)*smoothstep(.06,.51,nd);
 outgoingLight+=vec3(.23,.18,.09)*rimlight*sun;
 // Indirect sunlight on the waiting room timber and the pale fish market walls.
 if(wp.x< -7.95&&wp.y>1.2&&wp.y<4.46&&wp.z> -5.01&&wp.z<4.51){
   float light=smoothstep(-11.87,-8.,wp.x)+.25;
   float through=.37+.63*smoothstep(-1.21,1.17,sin((wp.z-wp.y*.28)*5.8));
   float warm=(.092+.119*light)*through*(1.-shade*.6);
   outgoingLight+=diffuseColor.rgb*vec3(1.,.48,.16)*warm;
 }
 if(wp.y>1.2)outgoingLight+=vec3(.04,.024,.008)*max(nd,0.)*sun;
 
 #include <opaque_fragment>`,
      );
  };
  return m;
}
export const standard = paint(),
  stone = paint('stone'),
  leaf = paint('leaves', { side: T.DoubleSide }),
  glass = paint('glass', { transparent: true, opacity: 0.123, depthWrite: false, side: T.DoubleSide }),
  glow = new T.MeshBasicMaterial({ vertexColors: true });
const units = {
  box: new T.BoxGeometry(),
  ball: new T.SphereGeometry(1, 12, 8),
  rock: new T.DodecahedronGeometry(1),
  ico: new T.IcosahedronGeometry(1),
  plane: new T.PlaneGeometry(),
};
export function part(p, g, c, x, y, z, m = standard) {
  const o = new T.Mesh(g, m);
  o.position.set(x, y, z);
  o.userData.tint = new T.Color(c);
  p.add(o);
  return o;
}
// RoundedBoxGeometry expands the 3×3 face grids to triangle soup. Recover the
// original face-local indices without welding seams or quantising positions.
const grid = new T.BoxGeometry(1, 1, 1, 3, 3, 3);
const firstCorner = new Uint16Array(grid.attributes.position.count);
for (let i = 0; i < grid.index.count; i++) firstCorner[grid.index.getX(i)] = i;
function roundedBox(w, h, d, r) {
  const g = new RoundedBoxGeometry(w, h, d, 1, min(r, w / 2, h / 2, d / 2));
  for (const [name, attr] of Object.entries(g.attributes)) {
    const compact = new T.BufferAttribute(new Float32Array(firstCorner.length * attr.itemSize), attr.itemSize);
    for (let i = 0; i < firstCorner.length; i++) compact.copyAt(i, attr, firstCorner[i]);
    g.setAttribute(name, compact);
  }
  g.setIndex(grid.index);
  return g;
}
export function box(p, c, x, y, z, w, h, d, r = 0, m = standard) {
  const o = part(p, r ? roundedBox(w, h, d, r) : units.box, c, x, y, z, m);
  if (!r) o.scale.set(w, h, d);
  return o;
}
export function ball(p, c, x, y, z, w, h = w, d = w, m = standard, k = 'ball') {
  const o = part(p, units[k], c, x, y, z, m);
  o.scale.set(w, h, d);
  return o;
}
export function cyl(p, c, x, y, z, r, h, b = r, N = 16, m = standard) {
  const key = [r / b, N].join('/');
  const g = (units[key] ??= new T.CylinderGeometry(r / b, 1, 1, N));
  const o = part(p, g, c, x, y, z, m);
  o.scale.set(b, h, b);
  return o;
}
export function rod(p, c, a, b, r = 0.025, m = standard, N = 7, r2 = r) {
  const A = V(...a),
    B = V(...b),
    C = A.clone().lerp(B, 0.5),
    D = B.sub(A);
  const o = cyl(p, c, ...C.toArray(), r2, D.length(), r, N, m);
  o.quaternion.setFromUnitVectors(V(0, 1, 0), D.normalize());
  return o;
}
export function arc(p, c, pts, r = 0.024, m = standard, seg = 14) {
  const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((a) => V(...a))), seg, r, 6, false);
  return part(p, g, c, 0, 0, 0, m);
}
export function ring(p, c, x, y, z, r, t, axis = 'z', m = standard, n = 24, length = tau) {
  let key = [r, t, n, length].join('|');
  let o = part(p, (units[key] ??= new T.TorusGeometry(r, t, 7, n, length)), c, x, y, z, m);
  if (axis === 'y') o.rotation.x = -PI / 2;
  if (axis === 'x') o.rotation.y = PI / 2;
  return o;
}
export function poly(p, c, verts, idx, m = standard) {
  let g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(verts.flat(), 3));
  g.setIndex(idx);
  g = g.toNonIndexed();
  g.computeVertexNormals();
  return part(p, g, c, 0, 0, 0, m);
}
export function quad(p, c, a, b, d, e, m = standard) {
  return poly(p, c, [a, b, d, e], [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2], m);
}
export function canvas(w, h, draw) {
  let el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  draw(el.getContext('2d'), w, h);
  const t = new T.CanvasTexture(el);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const signs = new Map();
export function label(p, str, x, y, z, w, h, bg = '#095363', fg = '#fffdeb', ry = 0, opts = {}) {
  const key = JSON.stringify([str, bg, fg, Math.round((w / h) * 100), opts.key]);
  if (!signs.has(key)) {
    const map = canvas(min(1536, Math.ceil((180 * w) / h)), 180, (ctx, W, H) => {
      if (bg) {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
        if (!opts.plain) {
          ctx.lineWidth = 4;
          ctx.strokeStyle = fg;
          ctx.strokeRect(8, 8, W - 16, H - 16);
        }
      }
      ctx.fillStyle = fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `bold ${Math.floor(min(H * 0.74, (W * 1.16) / str.length))}px "Hiragino Sans","PingFang SC",sans-serif`;
      ctx.fillText(str, W / 2, H * 0.53, W * 0.92);
      opts.draw?.(ctx, W, H);
    });
    signs.set(key, new T.MeshBasicMaterial({ map, alphaTest: 0.45, vertexColors: true, side: T.DoubleSide }));
  }
  const o = part(p, units.plane, 0xffffff, x, y, z, signs.get(key));
  o.scale.set(w, h, 1);
  o.rotation.y = ry;
  return o;
}
// Collapse static subtrees by material, keeping articulated assemblies independent.
export function bake(root, shadow = true) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(),
    bins = new Map(),
    mt = new T.Matrix4(),
    nt = new T.Matrix3();
  root.traverse((o) => {
    if (!o.isMesh) return;
    let list = bins.get(o.material);
    if (!list) bins.set(o.material, (list = []));
    list.push(o);
  });
  root.clear();
  for (const [m, list] of bins) {
    let N = 0,
      F = 0;
    for (const o of list) {
      const g = o.geometry;
      N += g.attributes.position.count;
      F += g.index?.count ?? g.attributes.position.count;
    }
    // Order large structural shapes first, keeping small interior props in the same
    // index buffer for normal views. Both mirrors can stop at the silhouette range.
    let mirrorCount = F;
    if ((m === standard && list.length > 65) || (m === leaf && list.length > 25)) {
      const silhouettes = [],
        trim = [];
      mirrorCount = 0;
      for (const o of list) {
        const g = o.geometry;
        if (!g.boundingSphere) g.computeBoundingSphere();
        mt.multiplyMatrices(inv, o.matrixWorld);
        const radius = g.boundingSphere.radius * mt.getMaxScaleOnAxis();
        if ((m === leaf ? !o.userData.smallLeaves : radius > 0.284) && o.name !== 'Hawser') {
          silhouettes.push(o);
          mirrorCount += g.index?.count ?? g.attributes.position.count;
        } else trim.push(o);
      }
      list.splice(0, list.length, ...silhouettes, ...trim);
    }
    const pos = new Float32Array(N * 3),
      norm = new Float32Array(N * 3),
      colors = new Float32Array(N * 3),
      uv = m.map || m.isShaderMaterial ? new Float32Array(N * 2) : null,
      indices = new (N > 65535 ? Uint32Array : Uint16Array)(F);
    let i = 0,
      j = 0;
    const v = V();
    for (const o of list) {
      const { attributes: a, index } = o.geometry,
        co = o.userData.tint ?? new T.Color(1, 1, 1);
      mt.multiplyMatrices(inv, o.matrixWorld);
      nt.getNormalMatrix(mt);
      for (let k = 0; k < (index ? index.count : a.position.count); k++)
        indices[j++] = i + (index ? index.getX(k) : k);
      if (uv && a.uv) uv.set(a.uv.array, i * 2);
      for (let k = 0; k < a.position.count; k++, i++) {
        v.fromBufferAttribute(a.position, k)
          .applyMatrix4(mt)
          .toArray(pos, i * 3);
        v.fromBufferAttribute(a.normal, k)
          .applyNormalMatrix(nt)
          .toArray(norm, i * 3);
        if (a.color) v.fromBufferAttribute(a.color, k).toArray(colors, i * 3);
        else co.toArray(colors, i * 3);
      }
    }
    const g = new T.BufferGeometry();
    for (let [key, val, n] of [
      ['position', pos, 3],
      ['normal', norm, 3],
      ['color', colors, 3],
    ])
      g.setAttribute(key, new T.BufferAttribute(val, n));
    if (uv) g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setIndex(new T.BufferAttribute(indices, 1));
    const o = new T.Mesh(g, m);
    if (mirrorCount < F) {
      o.onBeforeRender = (_renderer, _scene, cam) => {
        g.setDrawRange(0, cam.layers.mask === 1 ? F : mirrorCount);
      };
      o.onAfterRender = () => g.setDrawRange(0, F);
    }
    o.castShadow = shadow && !m.transparent && m.isMeshLambertMaterial;
    o.receiveShadow = true;
    if (m.transparent) o.renderOrder = 3;
    root.add(o);
  }
  return root;
}
export function dynamic(parent, x, y, z, make, fn, ry = 0) {
  const g = group(parent, x, y, z, ry);
  make(g);
  bake(g);
  on((t) => fn(t, g));
  return g;
}
export const gust = (t, x, z) => {
  const q = (t % 60) + 0.24 * x - 0.1 * z;
  return pulse(2, 4, 5, 7, q) + pulse(29, 31, 32, 35, q);
};
export const rainAt = (t) =>
  0.68 + 0.17 * sin(t * 0.8) + 0.12 * cos(t * 0.31) - 0.42 * pulse(12, 15, 24, 28, t % 60);
