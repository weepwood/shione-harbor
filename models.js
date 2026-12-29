import { furMaterial, featherMaterial } from './coat.js';
import { T, standard, paint, clock } from './art.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';

// Keep control points and edit modifiers in Blender. The GLB contains the evaluated silhouettes.
const src = await new GLTFLoader().loadAsync(new URL('assets/shione.glb', import.meta.url).href);
const geometry = new Map();
for (const library of src.scenes)
  library.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry;
    // Only linear RGB is needed for the local cel materials.
    const tint = g.getAttribute('color'),
      rgb = new Float32Array(tint.count * 3);
    for (let k = 0; k < tint.count; k++) {
      rgb[k * 3] = tint.getX(k);
      rgb[k * 3 + 1] = tint.getY(k);
      rgb[k * 3 + 2] = tint.getZ(k);
    }
    g.setAttribute('color', new T.BufferAttribute(rgb, 3));
    geometry.set(o.name, g);
  });
// Only the shoal has a second level of detail. Calculate size after the tour
// has chosen its field of view, independently of the previously displayed frame.
const shoal = [];
const eye = new T.Vector3();
const full = geometry.get('Aji'),
  distant = geometry.get('AjiFar');
export function fishDetail(camera, height) {
  if (!distant) return;
  const focal = height * camera.projectionMatrix.elements[5] * 0.5;
  for (const fish of shoal) {
    eye.setFromMatrixPosition(fish.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
    // Radius includes the shader-driven tail deflection.
    const radius = 0.38 * fish.matrixWorld.getMaxScaleOnAxis();
    const near = -eye.z - radius;
    fish.geometry = 2 * radius * focal < 54 * near ? distant : full;
  }
}
function costume(name, edit, warp = '') {
  const m = paint(name),
    code = m.onBeforeCompile;
  m.onBeforeCompile = (s) => {
    code(s);
    s.vertexShader =
      'varying vec3 localP;uniform float uTime;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nlocalP=position;\n' + warp + '\n',
      );
    s.fragmentShader =
      'varying vec3 localP;\n' +
      s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + edit + '\n');
    if (name === 'fish')
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float glint=.43+.29*cos(wp.x*1.67+uTime*1.95);
      outgoingLight+=flank*vec3(.059,.119,.133)*(.57+glint);
      if(iris)outgoingLight=mix(outgoingLight,vec3(.005,.014,.026),.82);
      if(pearl)outgoingLight=vec3(1.,1.,.90);
      #include <opaque_fragment>`,
      );
  };
  return m;
}
const costumes = {
  ...Object.fromEntries(
    ['MugiBody', 'MugiHaunch', 'MugiPaw', 'MugiEar', 'MugiTail'].map((id) => [id, furMaterial(id)]),
  ),
  ...Object.fromEntries(
    ['TernBody', 'TernCoverts', 'TernArm', 'TernPinions', 'TernFoot', 'TernBill'].map((id) => [
      id,
      featherMaterial(id),
    ]),
  ),
  Aji: costume(
    'fish',
    `
 float Z=localP.z,Y=localP.y,X=abs(localP.x);
 bool pearl=diffuseColor.b>.84 && diffuseColor.r>.87;
 bool iris=diffuseColor.g<.056 && diffuseColor.b<.076 && Y>-.011 && Z>.119;
 
 float blue=step(diffuseColor.r,diffuseColor.g)*step(.126,diffuseColor.g)*step(diffuseColor.g,.81);
 vec2 atlas=vec2(Z*93.,Y*157.+3.*sin(Z*8.6));
 atlas.x+=.5*mod(floor(atlas.y),2.);
 float scales=1.-smoothstep(.029,.104,abs(length(fract(atlas)-.5)-.382));
 float scaleBand=abs(sin(71.*Z-12.*Y+1.13*sin(94.*Y)));
 float glimmer=pow(max(.0,sin(Z*12.+uTime*1.95+wp.x*.83)),7.);
 float flank=blue*smoothstep(-.158,-.074,Z)*(1.-smoothstep(.058,.097,Z))*smoothstep(.024,.047,X);
 diffuseColor.rgb*=1.-.292*(1.-smoothstep(.201,.53,scaleBand))*smoothstep(.024,.05,Y)*flank;
 diffuseColor.rgb+=vec3(.16,.31,.31)*(glimmer+.18)*(.28+.72*scales)*flank;
 diffuseColor.rgb+=vec3(.37,.28,.11)*(1.-smoothstep(.001,.004,abs(Y-.011*cos(Z*9.))))*flank;
 diffuseColor.rgb+=vec3(.27,.45,.59)*step(.898,diffuseColor.b);
 `,
    `
 float d=max(0.,.084-localP.z);
 float phase=uTime*(10.4+1.42*sin(modelMatrix[3].z*.79))+modelMatrix[3].x*1.51;
 float amplitude=.017+.042*smoothstep(.09,.33,d);
 float beat=sin(phase-12.1*d);
 transformed.x+=beat*amplitude*smoothstep(.02,.32,d);
 transformed.y+=.007*cos(phase*.51-9.*d)*smoothstep(.24,.394,d);
 transformed.z+=.011*beat*beat*smoothstep(.22,.39,d);
 float gill=1.-smoothstep(.002,.021,abs(localP.z-.081));
 transformed.x+=.0014*sign(localP.x)*gill*sin(phase*.49);
 `,
  ),
  ShioneHull: costume(
    'hull',
    `
float grime=noise2(localP.zy*vec2(51.,24.)+vec2(82.,6.));
float run=max(0.,1.-abs(sin(localP.z*3.72-.53)) * 12.);
float coat=step(.53,diffuseColor.r)*smoothstep(.29,.57,localP.y);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.53,.208,.08),coat*step(.58,grime)*run*.64);
diffuseColor.rgb*=1.-.09*step(.79,grime)*coat;
`,
  ),
};
export function model(p, id, x = 0, y = 0, z = 0, s = 1) {
  const g = geometry.get(id);
  if (!g) throw new Error('Missing model ' + id);
  const obj = new T.Mesh(g, costumes[id] ?? standard);
  obj.position.set(x, y, z);
  obj.scale.setScalar(s);
  obj.name = id;
  if (id === 'Aji') shoal.push(obj);
  obj.castShadow = id !== 'Aji';
  obj.receiveShadow = true;
  p.add(obj);
  return obj;
}
export function paintHull(p, c) {
  let hull = model(p, 'ShioneHull');
  let g = (hull.geometry = hull.geometry.clone()),
    col = g.attributes.color;
  const shade = new T.Color(c);
  for (let i = 0; i < col.count; i++) {
    if (col.getZ(i) > 0.35 && col.getX(i) < 0.01) col.setXYZ(i, shade.r, shade.g, shade.b);
  }
  return hull;
}
