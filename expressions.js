import { bounce, tabby } from './coat.js';
import { T, paint } from './art.js';
// All features are defined in head space. Upper and lower lids travel over a fixed-size
// iris, so the pupil stays round through a blink and highlights follow the line of sight.
const ink = `
float lineAt(float d,float r){
 float a=clamp(fwidth(d)*.71,.00036,.006);
 return 1.-smoothstep(r-a,r+a,d);
}
float pigment(vec2 p){return noise2(p)*.58+noise2(2.17*p)*.28+noise2(4.1*p)*.14;}
`;
const cat = `
float x=abs(P.x),y=P.y,z=P.z;
float side=sign(P.x);
${tabby}
vec3 coat=furBase;
float fore=x-.17*(y-.091);
float stripes=0.;
for(int j=0;j<3;j++){
 float k=float(j);
 float f=smoothstep(.071+.015*k,.107+.02*k,y);
 float r=(.012+.004*sin(y*52.))*f;
 stripes=max(stripes,lineAt(abs(fore-.029-.041*k+.012*sin(y*31.+k*.57)+edge),r)*smoothstep(.0,.39,f));
}
float sideMark=smoothstep(.0,.085,.132-z)*smoothstep(-.167,-.094,z);
float u=y-.278*(.125-z)+edge;
stripes=max(stripes,max(lineAt(abs(u-.016),.013),lineAt(abs(u+.023),.01))*sideMark);
coat=mix(coat,toast,stripes*.84);
float muzzle=-.051+.019*cos(22.*x)+.072*exp(-x*40.)+.009*sin(41.*x)+edge;
float bib=(1.-smoothstep(muzzle-.003,muzzle+.003,y))*smoothstep(-.087,.119,z);
bib=max(bib,(1.-smoothstep(-.126,-.091,y))*smoothstep(-.088,.071,z));
coat=mix(coat,cream,bib);
float cheek=length(vec2((x-.129)/.054,(y+.046)/.026));
coat=mix(coat,vec3(.954,.197,.096),.53*(1.-smoothstep(.1,1.,cheek))*smoothstep(.07,.12,z));
float brow=(y-.068-.24*(x-.088)-.008*cos(45.*(x-.086)));
coat=mix(coat,cream,.73*lineAt(length(vec2(x-.092,brow*3.15)),.013)*step(.093,z));
`;
const gull = `
float x=abs(P.x),y=P.y,z=P.z;
float side=sign(P.x);
vec3 coat=diffuseColor.rgb;
float cheek=length((vec2(x*.5-z*.78,y)-vec2(-.007,-.018))/vec2(.039,.021));
if(coat.b>.5){
 coat=mix(coat,vec3(1.,.61,.353),.514*(1.-smoothstep(.15,1.,cheek)));
 coat*=.946+.097*pigment(P.xy*vec2(87.,58.));
}
`;
const features = `
float openE=clamp(expression.z,0.,1.);
vec2 uv=vec2((projected-(EX))/EW,(y-EY)/EH);
float live=FACE;
if(live>.0 && abs(uv.x)<1.25 && abs(uv.y)<1.45){
 float cap=pow(max(.0,1.-uv.x*uv.x),CURVE);
 float lid=mix(-.03+.18*(1.-uv.x*uv.x),.188*uv.x+.043,openE);
 float top=lid+cap*(.968-.08*uv.x)*openE;
 float base=lid-cap*.862*openE;
 float aa=clamp(fwidth(uv.y)*.68,.023,.183);
 float outside=max(max(uv.y-top,base-uv.y),abs(uv.x)-1.);
 float mask=1.-smoothstep(-aa,aa,outside);
 float margin=max(max(uv.y-top-.112-.066*uv.x,base-uv.y-.047),abs(uv.x)-1.041);
 float contour=1.-smoothstep(-aa,aa,margin);
 vec2 q=vec2(uv.x*side*STRETCH,uv.y*.936)-expression.xy;
 float iris=length(q);
 vec3 black=vec3(.034,.013,.026);
 vec3 irisColor=mix(BOTTOM,TOP,smoothstep(-.84,.33,q.y));
 float radial=sin(atan(q.y,q.x)*37.)*.5+.5;
 irisColor+=vec3(.101,.114,.035)*radial*smoothstep(.49,.96,iris);
 irisColor=mix(irisColor,vec3(.013,.055,.052),smoothstep(.792,.989,iris));
 float pupil=length(vec2(q.x*OVAL,(q.y-.081)*.906));
 irisColor=mix(irisColor,vec3(.0125,.009,.026),1.-smoothstep(PUPIL-aa,PUPIL+aa,pupil));
 float gleam=smoothstep(-.04,.49,q.y)*(1.-smoothstep(.42,.688,q.y));
 irisColor+=gleam*vec3(.017,.047,.083);
 float glitter=1.-smoothstep(.196-aa,.196+aa,length(q-vec2(-.303,.392)));
 glitter+=1.-smoothstep(.084-aa,.084+aa,length(q-vec2(.353,-.367)));
 irisColor=mix(irisColor,vec3(1.35,1.25,1.18),min(1.,glitter));
 irisColor+=vec3(.38,.31,.094)*(1.-smoothstep(.036,.115,length(q-vec2(-.21,-.757))));
 vec3 eyeColor=mix(vec3(.94,.821,.554),irisColor,1.-smoothstep(1.-aa,1.+aa,iris));
 portrait=mix(portrait,black,contour);
 portrait=mix(portrait,eyeColor,mask*smoothstep(.01,.11,openE));
}
`;
export function expressionMaterial(bird) {
  const m = paint(bird ? 'ternFace' : 'mugiFace'),
    compile = m.onBeforeCompile;
  const expression = { value: new T.Vector3(0, 0, 1) };
  m.onBeforeCompile = (s) => {
    compile(s);
    s.uniforms.expression = expression;
    s.vertexShader =
      'varying vec3 P;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nP=position;');
    const eye = features
      .replaceAll('CURVE', bird ? '.5' : '.693')
      .replaceAll('STRETCH', bird ? '1.' : '1.085')
      .replaceAll('OVAL', bird ? '1.08' : '1.34')
      .replaceAll('EX', bird ? '-.023' : '.0455')
      .replaceAll('EW', bird ? '.022' : '.043')
      .replaceAll('EY', bird ? '.025' : '.008')
      .replaceAll('EH', bird ? '.0218' : '.0355')
      .replace('FACE', bird ? 'step(.046,x)*step(.024,z)*step(.47,coat.b)' : 'smoothstep(.085,.114,z)')
      .replace('BOTTOM', bird ? 'vec3(.875,.451,.132)' : 'vec3(.612,.82,.254)')
      .replace('TOP', bird ? 'vec3(.16,.058,.016)' : 'vec3(.019,.209,.217)')
      .replaceAll('PUPIL', bird ? '.808' : '.686');
    s.fragmentShader =
      'varying vec3 P;uniform vec3 expression;\n' +
      s.fragmentShader
        .replace('#include <common>', '#include <common>\n' + ink)
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n' + (bird ? gull : cat) + '\ndiffuseColor.rgb=coat;',
        )
        .replace(
          '#include <opaque_fragment>',
          `
      ${bounce}
      vec3 portrait=outgoingLight;
      ${bird ? 'float projected=x*.686-z*.728;' : 'float projected=.968*x-.232*z;'}
      ${eye}
      outgoingLight=portrait;
      #include <opaque_fragment>`,
        );
  };
  m.userData.pose = expression.value;
  return m;
}
