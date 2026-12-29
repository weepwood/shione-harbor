// The wave field is shared by the surface, the side meniscus and the rings.
// Frequencies are in harbour units, so detail stays attached to the model when orbiting.
export const tideField = `
float squall(vec2 p,float t){
 float g=mod(t,60.)+dot(p,vec2(.24,-.10));
 return 1.-smoothstep(.39,2.14,min(abs(g-4.5),abs(g-31.5)));
}
uniform vec4 wakeSources[16];
uniform float activeWake;
float wakeElev(vec2 p){
 if(activeWake==0.)return 0.;
 float h=0.;
 for(int j=0;j<16;j++){
  vec4 s=wakeSources[j];
  float d=distance(p,s.xy)-s.z;
  float f=max(0.,1.-.61*d*d);
  h+=s.w*f*f*cos(4.1*d);
 }
 return .042*h;
}
float windTide(vec2 p,float t){
 float a=dot(p,vec2(1.35,1.81));
 float b=dot(p,vec2(-1.14,2.83));
 return .018*sin(a-t*1.28+.43*sin(.67*b+t*.37)) + .0095*sin(b+t*1.13)+
 (.004+.008*squall(p,t))*sin(2.57*a+t*2.31+sin(b*.81));
}
float tide(vec2 p,float t){return windTide(p,t)+wakeElev(p);}
`;
export const seaInks = `
// Smooth exactly one fragment at a colour break instead of shimmering subpixel foam.
float cut(float h,float v){
 float w=clamp(fwidth(v)*.61,.003,.064);
 return smoothstep(h-w,h+w,v);
}
float glints(vec2 p,float t){
 vec2 cell=floor(p);
 float seed=hash(cell+31.9);
 vec2 q=fract(p)-.5+.36*(vec2(hash(cell+9.),hash(cell))-.5);
 q.y+=.069*sin(seed*31.+t*1.12);
 float f=pow(max(0.,cos(t*(1.39+.94*seed)+seed*59.)),9.)*step(.65,seed);
 float s=max(.005,.83*f);
 vec2 u=abs(q)/s;
 float ray=1.-smoothstep(.51,.648,sqrt(u.x*1.54)+sqrt(u.y));
 return ray*f+.24*exp(-dot(q,q)*59.)*f;
}
float smoothBox(vec2 p,vec2 wh){
 vec2 q=abs(p)-wh;
 return min(max(q.x,q.y),0.)+length(max(q,0.));
}
float shoreDistance(vec2 p){
 float d=min(p.x+4.6,max(max(p.x-4.,p.y+4.4),min(-p.y-9.93,p.x+.18)));
 d=min(d,smoothBox(p-vec2(6.16,-5.752),vec2(2.19,.54)));
 d=min(d,smoothBox(p-vec2(7.235,-4.26),vec2(1.115,.955)));
 d=min(d,smoothBox(p-vec2(-3.11,6.06),vec2(1.45,.975)));
 d=min(d,smoothBox(p-vec2(-3.24,9.78),vec2(1.35,1.212)));
 return min(d,smoothBox(p-vec2(2.36,-11.61),vec2(2.55,.352)));
}
uniform sampler2D seabed, soundings;
vec2 bedCoord(vec2 p){return vec2((p.x+4.6)/16.6,.5-p.y/24.);}
float column(vec2 q){
 return clamp(texture2D(soundings,q).r*5.95-.95,.021,2.56);
}
vec3 underGlass(vec3 P,vec3 ray,vec3 normal,vec3 colour,float f,float focus,float sun){
 // A top-down capture of the actual animated school and reef. Follow the transmitted
 // ray at n=1.333, bracketing a surface crossing against the orthographic depth.
 vec3 transmission=refract(-ray,normal,.75019);
 vec2 slope=transmission.xz/max(.12,-transmission.y);
 vec2 at=bedCoord(P.xz);
 vec2 rate=slope*vec2(.06024096,-.04166667);
 vec2 q=at;float lo=.0,hi=2.5;
 for(int i=1;i<=6;i++){
   float h=float(i)*.4166667;
   if(h>=column(at+rate*h)){hi=h;break;}
   lo=h;
 }
 for(int i=0;i<3;i++){
   float h=(lo+hi)*.5;
   if(h>=column(at+rate*h))hi=h;else lo=h;
 }
 q=at+rate*hi;
 float fade=smoothstep(0.,.013,min(min(q.x,q.y),1.-max(q.x,q.y)));
 vec3 sand=texture2D(seabed,clamp(q,.001,.999)).rgb;
 float path=hi/max(.16,-transmission.y);
 vec3 absorption=exp(-path*vec3(.697,.196,.123));
 vec3 filtered=sand*absorption+vec3(.006,.431,.54)*(1.-absorption);
 float flash=1.-smoothstep(.65,2.18,hi);
 vec3 body=mix(filtered,vec3(.016,.225,.314),.14*(1.-sun));
 return mix(colour,body,fade*(1.-f)*(.194+.196*focus+.27*flash));
}


vec4 lagoon(vec3 P){
 vec2 p=P.xz;
 float t=time;
 float breeze=squall(p,t);
 float sun=(1.-.43*dim)*(.55+.45*smoothstep(1.,8.,abs(p.x-.54*p.y-cloudX)));
 vec2 st=mat2(.854,.52,-.52,.854)*p;
 vec3 eye=normalize(cameraPosition-P);
 float h=windTide(p,t);
 vec2 grad=(vec2(windTide(p+vec2(.054,0.),t),windTide(p+vec2(.0,.054),t))-h)/.054;
 vec3 normal=normalize(vec3(-grad.x,1.,-grad.y));
 float graze=1.-clamp(dot(normal,eye),0.,1.);
 float fres=.0204+.9796*pow(graze,5.);
 float shore=shoreDistance(p), ship=20., hull=20.;
 // Each boat has a tapered footprint. The lee is displaced opposite the sun.
 for(int i=0;i<4;i++){
  vec2 bow=boats[i].zw,across=vec2(bow.y,-bow.x);
  vec2 d=p-boats[i].xy;
  float size=i==0?1.057:i==1?.944:i==2?.78:.638;
  vec2 local=vec2(dot(d,across),dot(d,bow))/size;
  float halfWidth=.835-.176*pow(max(0.,local.y+.07),1.86);
  float df=max(abs(local.x)-halfWidth,max(-local.y-2.32,local.y-2.35));
  hull=min(hull,df*size);
  d+=vec2(.34,.26);
  ship=min(ship,length(vec2(dot(d,bow)*.415,dot(d,across)))/size);
 }
 // Broad washes of ink and the moving lip of each wave.
 float swell=noise2(st*vec2(.388,.816)+vec2(.081*t,-.194*t));
 float fold=noise2(st*vec2(.741,2.17)+vec2(-.127*t,.291*t)+swell*.733);
 float mid=noise2(st*vec2(1.15,4.57)+vec2(.18*t,-.514*t)+.317*sin(st.yx+vec2(.0,.38*t))+fold*.677);
 float fine=noise2(st*vec2(2.62,10.8)+vec2(.168*t,.623*t)+vec2(.32,1.12)*fold);
 float wash=noise2(st*.195-.04*t)*.42+swell*.33+fold*.25;
 float crest=.428*fold+.382*mid+.132*fine+.058*swell;
 float distanceShadow=.47+.53*smoothstep(-.18,2.63,shore+fold*.44);
 float shadow=.46+.54*smoothstep(.63,1.79,ship);
 float band=wash*.66+.34*crest;
 vec3 deep=vec3(.009,.287,.409), lagoon=vec3(.012,.579,.629), mint=vec3(.124,.847,.756);
 vec3 c=mix(deep,lagoon,.29+.45*cut(.334,band)+.26*cut(.456,band));
 c=mix(c,mint,.19*cut(.479,band)+.37*cut(.566,band)+.21*cut(.662,band));
 c*=.86+.21*wash;
 c=mix(c,vec3(.011,.265,.36),.372*(1.-cut(.355,crest)));
 c+=vec3(.033,.084,.084)*cut(.56,crest)+vec3(.042,.096,.097)*cut(.672,crest);
 c=mix(c,vec3(.606,.904,.994),.67*fres);
 vec3 surface=normalize(normal+vec3(fold-.5,.0,mid-.5)*vec3(.129,.0,.217));
 vec3 bounce=reflect(-eye,surface);
 float clear=smoothstep(.153,.662,eye.y)*(1.-cut(.548,wash));
 if(cameraPosition.y>.025)c=underGlass(P,eye,surface,c,fres,clear,sun);
 c*=distanceShadow*shadow;
 vec3 skyBlue=mix(vec3(.839,.951,.945),vec3(.19,.718,.92),clamp(bounce.y,.0,1.));
 c=mix(c,skyBlue,.156*fres+.039*(1.-clear));
 // The colour image rendered by the reflected camera is offset in horizontal runs.
 vec4 pr=proj*vec4(p.x,0.,p.y,1.);
 vec2 uv=pr.xy/max(.01,pr.w)*.5+.5;
 float wr=.6*fold+.28*mid+.12*fine-.5;
 float bands=(cut(.12,wr)-cut(.12,-wr))*.074+(cut(.235,wr)-cut(.235,-wr))*.085;
 vec2 shift=vec2(.28*(fold-.5)+.29*(mid-.5),.85*wr+bands);
 shift*=vec2(.016,.080)*(1.+.183*breeze)*clamp(26./max(pr.w,1.),.59,2.25);
 shift*=.18+.82*smoothstep(.012,.399,min(hull,shore));
 shift+=vec2(surface.x,-surface.z)*vec2(.018,.038)*smoothstep(.0,.49,min(hull,shore));
 vec2 refUV=uv+shift;
 vec4 r=texture2D(map,clamp(refUV,.001,.999));
 float l=dot(r.rgb,vec3(.23,.645,.125));
 vec3 reflection=mix(vec3(.008,.12,.202),vec3(.012,.284,.386),cut(.149,l));
 reflection=mix(reflection,vec3(.062,.489,.537),cut(.372,l));
 reflection=mix(reflection,vec3(.554,.858,.85),cut(.534,l));
 reflection=mix(reflection,vec3(.98,.995,.959),cut(.793,l));
 if(r.r>r.g*1.51)reflection=mix(reflection,vec3(.864,.228,.123),.63);
 float coverage=(.84+.148*fres)*r.a*(1.-smoothstep(.84,1.,abs(2.*refUV.y-1.)));
 c=mix(c,reflection,coverage);
 float peak=wavePower;
 c=mix(c,vec3(.132,.882,.888),smoothstep(.008,.058,peak)*.36*cut(.394,mid));
 c+=vec3(.41,.382,.261)*cut(.051,peak+.035*(fine-.5))*cut(.525,fine*.55+mid*.45);
 // Shore foam follows a pair of moving distance contours, also around the blocks.
 float reef=length((p-vec2(7.24,-4.52))*vec2(.961,1.009));
 float stoneEdge=reef-1.753-.34*noise2(p*2.25);
 float dist=min(shore,hull);
 float foamDist=min(dist,stoneEdge);
 float rise=sin(2.024*t+st.x*2.03+2.46*fold)*.5+.5;
 float lace=abs(foamDist-.05-.114*rise-.062*fine);
 float thread=1.-smoothstep(.012,.041+.025*mid,lace);
 float froth=(1.-smoothstep(.0,.463+.126*rise,abs(stoneEdge)))*cut(.434,mid*.4+fine*.6);
 float foam=max(thread*cut(.317,fine),froth);
 // Mooring spheres break the surface with small, concentric waterlines.
 float floatEdge=min(min(length(p-vec2(-.75,7.957)),length(p-vec2(6.863,.936))),
                     min(length(p-vec2(1.107,4.325)),length(p-vec2(8.631,1.891))));
 float d=floatEdge-.241-.043*(fine-.5);
 float ring=1.-smoothstep(.006,.033,abs(d));
 float heave=.5+.5*sin(2.86*t+p.y*.71+p.x);
 float loop=1.-smoothstep(.004,.022,abs(d-.076-.233*heave));
 foam=max(foam,ring*.91+loop*cut(.39,mid)*(1.-.83*heave));
 foam=max(foam,(1.-smoothstep(.012,.027,abs(lace-.148)))*cut(.631,fine)*.76);
 c=mix(c,vec3(.708,.993,.969),foam*.91);
 // Wind brings a front of short glints. Leave large quiet areas between sun trails.
 float vein=.5+.5*cos(st.x*.883+sin(.74*st.y-t*.33)+swell*2.6);
 float glint=cut(.752-.067*breeze,.55*mid+.45*fine)*(.21+.79*vein);
 float slit=cut(.872-.052*breeze,fine)*cut(.52,fold);
 c=mix(c,vec3(.883,1.,.982),max(glint,slit)*.932);
 // A fragmented glitter path under the bright cloud break.
 float columnOfSun=pow(max(0.,dot(bounce,normalize(vec3(-.45,.493,-.766)))),26.);
 float glare=columnOfSun*cut(.674,.497*mid+.503*fine)*sun*(1.-.62*coverage);
 c+=vec3(.512,.426,.223)*glare;
 float spark=glints(st*.891,t)*sun*(.83+columnOfSun);
 c*=.47+.53*sun;
 c+=vec3(1.47,1.285,.77)*spark;
 float rim=min(min(abs(p.x-12.),abs(p.y-12.)),abs(p.y+12.));
 c+=vec3(.68,.81,.7)*(1.-smoothstep(.005,.037,rim));
 if(cameraPosition.y<=.025)return vec4(mix(vec3(.061,.47,.59),vec3(.424,.92,.93),crest),.803);
 return vec4(c,clamp(.919+.107*r.a+.085*fres+.27*foam+.34*glint+spark,.88,1.));
}
`;
