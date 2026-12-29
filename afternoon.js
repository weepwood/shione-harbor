// Painted cloud banks, wisps and transparent shafts. This background does not replace any geometry.
export const afternoon = `
float bank(vec2 p,float seed){
 vec2 k=p*vec2(1.,1.3);
 float a=noise2(k*4.47+seed);
 float b=noise2(k*11.2+seed+1.48*a);
 float c=noise2(k*25.8+.14*a+seed);
 float f=noise2(k*52.+seed+b*.85);
 return .64*a+.204*b+.116*c+.04*f;
}
vec3 sky(vec2 uv){
 float ar=px.y/px.x;
 vec2 p=vec2((uv.x-.5)*ar,uv.y);
 float lift=smoothstep(.31,1.,uv.y);
 vec3 c=mix(vec3(.802,.952,.94),vec3(.103,.59,.885),lift);
 vec2 k=p+vec2(time*.005,.0);
 vec2 scroll=vec2(.519+.456*p.x+sin(time*.035)*.053,uv.y);
 scroll+=vec2(.018,.039)*(bank(k*vec2(1.52,1.74),17.43)-.5);
 scroll+=.006*(noise2(k*46.+2.57)-.5);
 vec4 banks=texture2D(skyTex,scroll);
 vec4 wisps=texture2D(skyTex,scroll*vec2(1.77,1.42)-vec2(.19,.202));
 c=mix(c,vec3(.777,.939,.984),wisps.a*.235*smoothstep(.277,.68,uv.y));
 float b=bank(k*vec2(.71,.91),1.747);
 vec3 paint=mix(banks.rgb,vec3(.846,.943,.983),smoothstep(.36,.715,b)*.258);
 c=mix(c,paint,banks.a*smoothstep(.566,.799,uv.y)*.865);
 float cirrus=noise2(k*vec2(2.28,29.4)+b*.513);
 c+=vec3(.023,.014,.011)*smoothstep(.567,.744,cirrus);
 vec2 sunray=(uv-vec2(.893,1.13))*vec2(ar,1.);
 float d=length(sunray);
 c+=vec3(.36,.169,.051)*exp(-3.96*d);
 c=mix(c,vec3(.997,.984,.932),.35*exp(-dot(p-vec2(.327,.517),p-vec2(.327,.517))*8.));
 return c*(1.-.135*exp(-dot(p*vec2(1.84,4.2)-vec2(0.,.805),p*vec2(1.84,4.2)-vec2(0.,.805))))*(1.-.198*dark);
}
vec3 scatter(vec2 uv,vec3 col){
 vec2 delta=uv-vec2(.911,1.24);
 float w=delta.x/(delta.y-.12)+.016*sin(.313*time);
 float stripes=.61*noise2(vec2(6.1*w,.041*time))+.282*noise2(vec2(24.*w,.438))+.101*noise2(vec2(65.*w,2.6));
 float degree=.156*smoothstep(.51,.78,stripes)*smoothstep(.12,1.1,uv.y);
 col+=vec3(.9,.668,.392)*degree*(1.-dark);
 return col;
}
`;
