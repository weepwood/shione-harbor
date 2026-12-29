import { paint } from './art.js';
// Colours are linear. Heads, bodies and moving extremities all use the same fill
// and ink. Use rest positions for markings so a bent hock does not slide under a stripe.
export const bounce = `
outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(1.015,.999,.967),.244);
`;
export const tabby = `
vec3 apricot=vec3(.904,.347,.076);
vec3 toast=vec3(.45,.112,.033);
vec3 cream=vec3(.992,.87,.687);
float strand=noise2(P.xy*vec2(127.,175.)+P.z*81.);
float edge=.0048*(strand-.5)+.0029*(noise2(P.xz*88.)-.5);
vec3 furBase=apricot*(.975+.049*strand);
`;
const patterns = {
  MugiBody: `
  // Broken, tapered ribs: the marks are narrow at the flanks.
  float spine=Y+.021*sin(28.*Z)-.044*smoothstep(.1,.23,Z);
  float lines=0.;
  for(int i=0;i<5;i++){
    float k=float(i);
    float u=Z+.023*cos(Y*18.+k*.81)+.004*sin(k*2.19+Y*47.)+.011*P.x;
    float taper=smoothstep(-.033+.048*sin(k*4.),.133,spine);
    float w=(.006+.013*taper)*sqrt(taper);
    lines=max(lines,(1.-smoothstep(w-.002,w+.002,abs(u+.269-k*.108+edge)))*smoothstep(.0,.17,taper));
  }
  float front=smoothstep(.116,.306,Z);
  float belly=Y+.063-.009*sin(Z*27.)-front*.148+X*front*.46;
  fur=mix(fur,toast,lines*.77);
  fur=mix(fur,cream,1.-smoothstep(-.004,.005,belly+edge));
  `,
  MugiEar: `
  float outer=smoothstep(.064,.155,Y);
  fur=mix(furBase,toast,.87*outer);
  float pink=step(.155,diffuseColor.b)*step(diffuseColor.b,.48);
  fur=mix(fur,mix(vec3(.825,.186,.142),vec3(1.,.493,.329),smoothstep(.008,.10,Y)),pink);
  fur=mix(fur,cream,step(.5,diffuseColor.b));
  `,
  MugiPaw: `
  float ankle=Y+.117+.011*sin(P.x*47.+Z*18.)+edge;
  float bars=(1.-smoothstep(.004,.012,abs(Y+.073+.27*Z+edge)))*smoothstep(.013,.057,X);
  fur=mix(fur,toast,.68*bars);
  fur=mix(fur,cream,1.-smoothstep(-.003,.003,ankle));
  if (diffuseColor.b>.12 && diffuseColor.g<.5) fur=vec3(.859,.351,.266);
  `,
  MugiHaunch: `
  float ankle=Y+.139+.007*sin(P.x*43.+Z*25.)+edge;
  float bars=abs(sin((Y+.22*Z+.17*X+.013+edge)*60.));
  fur=mix(fur,toast,.52*(1.-smoothstep(.16,.54,bars))*smoothstep(.009,.06,X)*(1.-smoothstep(-.057,.024,Y)));
  fur=mix(fur,cream,1.-smoothstep(-.003,.003,ankle));
  if (diffuseColor.b>.12 && diffuseColor.g<.5) fur=vec3(.859,.351,.266);
  `,
  MugiTail: `
  fur=mix(fur,toast,.87*(1.-step(.29,diffuseColor.g)));
  fur=mix(fur,cream,step(.46,diffuseColor.b));`,
};
export function furMaterial(id) {
  const m = paint(id),
    compile = m.onBeforeCompile;
  const deformed = ['MugiPaw', 'MugiHaunch', 'MugiTail'].includes(id);
  m.onBeforeCompile = (s) => {
    compile(s);
    s.vertexShader =
      'varying vec3 P;' +
      (deformed ? 'attribute vec3 furRest;' : '') +
      '\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nP=' + (deformed ? 'furRest' : 'position') + ';',
      );
    s.fragmentShader =
      'varying vec3 P;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n' +
            tabby +
            'float X=abs(P.x),Y=P.y,Z=P.z;vec3 fur=furBase;' +
            patterns[id] +
            '\ndiffuseColor.rgb=fur;\n',
        )
        .replace('#include <opaque_fragment>', bounce + '\n#include <opaque_fragment>');
  };
  return m;
}
export function featherMaterial(id) {
  const m = paint(id),
    compile = m.onBeforeCompile;
  m.onBeforeCompile = (s) => {
    compile(s);
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      bounce + '\n#include <opaque_fragment>',
    );
  };
  return m;
}
