import { summerClouds, pigmentMap } from './gouache.js';
import { fishDetail } from './models.js';
import { wakeSources, activeWake } from './wake.js';
import { afternoon } from './afternoon.js';
import { seaInks, tideField } from './watercolor.js';
import {
  T,
  V,
  scene,
  clock,
  cloud,
  darkness,
  town,
  seaFloor,
  fx,
  noiseGL,
  pulse,
  cos,
  sin,
  min,
  max,
} from './art.js';
export const renderer = new T.WebGLRenderer({
  antialias: false,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: true,
  alpha: false,
});
document.body.append(renderer.domElement);
renderer.setClearColor(0x000000, 0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
export const camera = new T.PerspectiveCamera(34, 1, 0.1, 132);
const hemi = new T.HemisphereLight(0xbedfff, 0x76b9d2, 1.74);
const key = new T.DirectionalLight(0xffe8c7, 3.15);
key.position.set(10.6, 15.0, 3.8);
key.castShadow = true;
Object.assign(key.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 0.05, far: 48 });
key.shadow.mapSize.set(3072, 3072);
key.shadow.bias = -0.00017;
key.shadow.normalBias = 0.014;
key.shadow.radius = 1.5;
scene.add(hemi, key);
hemi.layers.enableAll();
key.layers.enableAll();
scene.fog = new T.FogExp2(0xcdf5f4, 0.0048);
const mirror = new T.PerspectiveCamera(),
  reflection = new T.WebGLRenderTarget(640, 400);
// Orthographic colour and depth for refracting through the top face only.
const reefCam = new T.OrthographicCamera(-8.3, 8.3, 12, -12, 0.05, 6);
reefCam.up.set(0, 0, -1);
reefCam.position.set(3.7, 1, 0);
reefCam.lookAt(3.7, -1, 0);
reefCam.layers.set(3);
const reef = new T.WebGLRenderTarget(872, 1260, { depthTexture: new T.DepthTexture(872, 1260) });
const projected = { value: new T.Matrix4() },
  mirrorPlane = new T.Plane(V(0, 1, 0), 0.018);
const wetMap = new T.WebGLRenderTarget(460, 256),
  wetProjection = { value: new T.Matrix4() };
const wetClip = new T.Plane(V(0, 1, 0), -1.24),
  wetEnabled = { value: 0 };
const view = new T.Matrix4(),
  look = V();
const seaClips = [mirrorPlane],
  wetClips = [wetClip],
  noClips = [];
const waterBounds = new T.Box3(V(-4.601, 0, -12.001), V(12.001, 0, 12.001));
const viewCone = new T.Frustum(),
  wetBounds = new T.Box3(V(-11, 1.19, -6.6), V(2.15, 1.29, 10.1));
const target = new T.WebGLRenderTarget(900, 600, { depthTexture: new T.DepthTexture(900, 600), samples: 4 });
const post = new T.Scene(),
  ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2),
  px = { value: new T.Vector2() };
const filter = new T.ShaderMaterial({
  uniforms: {
    skyTex: { value: summerClouds() },
    sheet: { value: pigmentMap },
    img: { value: target.texture },
    zmap: { value: target.depthTexture },
    px,
    time: clock,
    dark: darkness,
    nearFar: { value: new T.Vector2(camera.near, camera.far) },
    sunPos: { value: new T.Vector2(0.83, 0.9) },
  },
  depthTest: false,
  depthWrite: false,
  vertexShader: `varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `varying vec2 v;
 uniform sampler2D img,zmap,skyTex,sheet;uniform vec2 px,nearFar,sunPos;uniform float time,dark;
 ${noiseGL}
 float depth(vec2 uv){float raw=texture2D(zmap,uv).r;return nearFar.x*nearFar.y/(nearFar.y-raw*(nearFar.y-nearFar.x));}
 ${afternoon}
 void main(){
 vec4 raw=texture2D(img,v);
 vec3 c=raw.rgb;if(raw.a<.998)c+=sky(v)*(1.-raw.a);
 float z=depth(v),ao=0.,edge=0.;
 float s=clamp(.00108/px.y,1.,2.7);
 vec3 bleed=vec3(0.);
 if(z<130.){
 for(int i=0;i<4;i++){
 vec2 dir=vec2(cos(float(i)*1.5707963),sin(float(i)*1.5707963));
 float zn=depth(v+dir*px*s*.88);
 edge+=smoothstep(.003,.018,(zn-z)/max(z,2.));
 float a=z-depth(v+dir*px*s*3.);
 float b=z-depth(v+dir*px*s*9.);
 ao+=smoothstep(.005,.06,a)*(1.-smoothstep(.18,.65,a))+.85*smoothstep(.012,.13,b)*(1.-smoothstep(.3,1.,b));
 vec3 n=texture2D(img,v+dir*px*s*3.).rgb;bleed+=max(n-vec3(.84),0.);
 }
 c*=1.-.057*ao;
 c=mix(c,vec3(.011,.038,.069),min(.724,edge*.489)*(.78+.22*smoothstep(1.,6.,z)));
 c+=bleed*vec3(.082,.078,.073);
 }
 c=mix(vec3(dot(c,vec3(.215,.715,.07))),c,1.119);
 c=c*vec3(1.,.996,.972)+vec3(.004,.008,.013);
 vec2 at=v-vec2(.82,1.05);
 float flare=exp(-dot(at,at)*6.6);
 float light=pow(max(0.,c.r*.63+c.g*.37),2.);
 c+=vec3(.109,.073,.026)*flare*(1.-dark)*(.2+light);
 c=mix(c,c*vec3(1.018,1.009,1.)+vec3(.013,.018,.025),smoothstep(.4,1.,light));
 
 c=mix(c,scatter(v,c),.36+.64*smoothstep(3.,15.,z));
 c=pow(max(c,vec3(.0001)),vec3(.985,.993,.983));
 c+=vec3(.003,.007,.016)*(1.-smoothstep(.0,.29,c.g));
 float paper=texture2D(sheet,v*vec2(px.y/px.x,1.)*1.531).r;
 c+=.0065*(hash(gl_FragCoord.xy)-.5)+.017*(paper-.5);
 c*=1.-.076*smoothstep(.202,.69,dot(v-.5,v-.5));
 
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
});
post.add(new T.Mesh(new T.PlaneGeometry(2, 2), filter));
export function resize(exporting = false) {
  const w = max(1, innerWidth),
    h = max(1, innerHeight),
    scale = exporting ? 1 : min(devicePixelRatio, 2, Math.sqrt(4000000 / (w * h)));
  let W = Math.round(w * scale),
    H = Math.round(h * scale);
  if (renderer.domElement.width !== W || renderer.domElement.height !== H) renderer.setSize(W, H, false);
  renderer.domElement.style.width = w + 'px';
  renderer.domElement.style.height = h + 'px';
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  target.setSize(W, H);
  px.value.set(1 / W, 1 / H);
  reflection.setSize(Math.ceil(W * 0.565), Math.ceil(H * 0.565));
  const side = Math.min(1440, Math.max(680, Math.round(H * 0.89)));
  reef.setSize(Math.ceil((side * 16.6) / 24), side);
  wetMap.setSize(Math.ceil(W * 0.285), Math.ceil(H * 0.285));
}
// Reflect opaque silhouettes. Bypass tiny text, glass and submerged assemblies in both mirrors.
export function prepareMirrors() {
  // Actors finish moving before draw(). Share one world transform update across all passes.
  scene.matrixWorldAutoUpdate = false;
  seaFloor.traverse((o) => o.layers.enable(3));
  scene.traverse((o) => {
    if (!o.isMesh || o.material.transparent || o.material.map || o.isInstancedMesh) return;
    const a = o.geometry.attributes.position;
    if (a.count > 120 || o.parent === town) o.layers.enable(1);
    if ((o.parent === town || a.count >= 3500 || o.name.startsWith('Tern')) && o.material.isMeshLambertMaterial)
      o.layers.enable(2);
  });
}
export function draw(t) {
  clock.value = t;
  let q = t % 60;
  cloud.value = q < 28 ? (q - 9.5) * 3.3 : (q - 38) * 3.1;
  darkness.value = pulse(34.5, 37.8, 38.7, 42.5, q);
  key.intensity = 3.12 - darkness.value * 1.65;
  hemi.intensity = 1.74 - 0.23 * darkness.value;
  scene.updateMatrixWorld();
  camera.updateMatrixWorld();
  fishDetail(camera, target.height);
  const pos = camera.position;
  renderer.shadowMap.needsUpdate = true;
  wetEnabled.value = 0;
  if (pos.y > 0.025) {
    mirror.copy(camera);
    mirror.layers.set(1);
    mirror.position.y *= -1;
    look.set(0, 0, -1).applyQuaternion(camera.quaternion);
    look.y *= -1;
    mirror.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    mirror.up.y *= -1;
    mirror.lookAt(look.add(mirror.position));
    mirror.updateMatrixWorld();
    projected.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse);
    fx.visible = seaFloor.visible = false;
    renderer.clippingPlanes = seaClips;
    renderer.setRenderTarget(reflection);
    renderer.render(scene, mirror);
    // Concrete has its own reflection plane, above the waterline.
    viewCone.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    if (pos.y > 1.22 && viewCone.intersectsBox(wetBounds)) {
      wetEnabled.value = 1;
      mirror.layers.set(2);
      mirror.position.y += 2.44;
      mirror.updateMatrixWorld();
      wetProjection.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse);
      renderer.clippingPlanes = wetClips;
      renderer.setRenderTarget(wetMap);
      renderer.render(scene, mirror);
    }
    renderer.clippingPlanes = noClips;
    fx.visible = seaFloor.visible = true;
    // Only the top face reads the seabed. Bound all three wind terms and the
    // absolute sum of current wakes so a crest never crosses a culled edge.
    let tide = 0.041;
    if (activeWake.value) for (const source of wakeSources.value) tide += 0.042 * Math.abs(source.w);
    waterBounds.min.y = -tide;
    waterBounds.max.y = tide;
    if (viewCone.intersectsBox(waterBounds)) {
      renderer.setRenderTarget(reef);
      renderer.render(scene, reefCam);
    }
  }
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  renderer.render(post, ortho);
}
export const boatsU = { value: Array.from({ length: 4 }, () => new T.Vector4()) };
export function pool(puddle = false) {
  const m = new T.ShaderMaterial({
    uniforms: {
      time: clock,
      map: { value: puddle ? wetMap.texture : reflection.texture },
      wet: wetEnabled,
      proj: puddle ? wetProjection : projected,
      cloudX: cloud,
      dim: darkness,
      boats: boatsU,
      seabed: { value: reef.texture },
      soundings: { value: reef.depthTexture },
      wakeSources,
      activeWake,
    },
    side: T.DoubleSide,
    transparent: true,
    forceSinglePass: true,
    depthWrite: !puddle,
    vertexShader: `${tideField}
uniform float time;varying vec3 P; varying float wavePower; varying vec2 v;
 void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);
 ${puddle ? '' : `wavePower=wakeElev(p.xz); p.y+=windTide(p.xz,time)+wavePower;`}
 P=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform mat4 proj;uniform sampler2D map;
 varying vec3 P; varying float wavePower;varying vec2 v;uniform float time,cloudX,dim,wet;uniform vec4 boats[4];
 ${noiseGL}
${tideField}
 ${puddle ? '' : seaInks}
 void main(){
 ${
   puddle
     ? `
 if(wet<.5)discard;
 vec2 p=P.xz;
 vec4 clip=proj*vec4(P.x,1.22,P.z,1.);
 vec2 uv=clip.xy/clip.w*.5+.5;
 float wave=noise2(p*vec2(2.27,6.9)+vec2(.074,.516)*time);
 float edges=1.-smoothstep(.847,.916,length(v-.5)*2.+noise2(p*3.)*.315+.024*wave);
 vec3 s=texture2D(map,uv+vec2(.0019,.008)*(wave-.5)).rgb;
 gl_FragColor=vec4(mix(vec3(.478,.757,.911),s,.77*step(.02,length(s)))+.158*step(.751,wave),edges*.69);`
     : `gl_FragColor=lagoon(P);`
 }
 }`,
  });
  return m;
}
