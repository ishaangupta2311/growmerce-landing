// The folds are geometry; lighting follows their derivative normals. No baked texture.
export const silkVertex = /* glsl */`
uniform float uTime;
uniform float uProgress;
uniform float uAmplitude;
uniform vec4 uPokes[8];
varying vec2 vUv;
varying vec3 vWorld;
varying float vFold;
varying vec3 vNormal;

float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p) {
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p) { return noise(p)*.57+noise(p*2.03)*.28+noise(p*4.01)*.15; }
vec3 drape(vec2 coord) {
  float t=uTime;
  vec2 p=(coord-.5)*vec2(7.2,3.2);
  float drift=sin(p.x*.72+t*.17)*.65+sin(p.x*1.21-t*.12)*.18;
  float fold=p.y*4.2+p.x*.78+drift+sin(p.x*.62+p.y*.9)*1.55;
  float z=.30*sin(fold)*(.72+.28*cos(p.x*.55));
  z+=.105*sin(p.y*6.3-p.x*.72+drift*1.3)*(.65+.35*sin(p.x*.82+1.));
  z+=.18*pow(.5+.5*sin(p.y*2.4-p.x*.62+drift*.65),5.);
  z+=.16*(fbm(coord*vec2(2.2,1.6)+t*.06)-.5);
  z+=.12*sin(p.x*1.1+t*.22)*sin(p.y*1.3);
  z*=uAmplitude*(1.+uProgress*.6);
  for(int i=0;i<8;i++) {
    float age=max(0.,t-uPokes[i].z);
    vec2 d=(coord-uPokes[i].xy)*vec2(1.9,1.);
    float r=length(d);
    float ring=sin(r*34.-age*7.)*exp(-pow(r-age*.18,2.)/ .024);
    z+=uPokes[i].w*exp(-age/1.1)*(exp(-dot(d,d)/.035)+ring*.65);
  }
  z+=uProgress*.3*smoothstep(.3,1.,coord.y);
  return vec3(p.x,p.y+.08*sin(p.x*.85+t*.13),z);
}
void main() {
  vUv=uv;
  vec3 displaced=drape(uv);
  vFold=displaced.z;
  vec3 dx=drape(uv+vec2(.001,0.))-displaced;
  vec3 dy=drape(uv+vec2(0.,.001))-displaced;
  vNormal=normalize(mat3(modelMatrix)*cross(dx,dy));
  vec4 world=modelMatrix*vec4(displaced,1.);
  vWorld=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
}
`;

export const silkFragment = /* glsl */`
uniform float uTime;
uniform float uFlush;
uniform vec3 uPeach;
uniform vec3 uRose;
uniform vec3 uViolet;
uniform vec3 uSun;
varying vec2 vUv;
varying vec3 vWorld;
varying float vFold;
varying vec3 vNormal;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main() {
  vec3 N=normalize(vNormal);
  if(!gl_FrontFacing) N=-N;
  vec3 V=normalize(cameraPosition-vWorld);
  vec3 L=normalize(vec3(-2.,3.2,2.4));
  vec3 H=normalize(L+V);
  vec3 T=normalize(vec3(1.,.15,.05)-N*dot(vec3(1.,.15,.05),N));
  vec3 B=normalize(cross(N,T));
  float shift=vUv.x+.065*sin(vUv.y*4.+vFold)+uFlush*.08;
  vec3 base=mix(uPeach,uRose,smoothstep(.05,.48,shift));
  base=mix(base,uViolet,smoothstep(.42,.92,shift));
  base=mix(base,uSun,(1.-smoothstep(.05,.45,vUv.y))*(1.-smoothstep(.0,.38,vUv.x))*.6);
  float diffuse=.56+.42*max(dot(N,L),0.);
  float valley=smoothstep(-.3,.27,vFold);
  diffuse*=.85+.15*valley;
  // Elongated satin highlights: narrow across the fibre, broad along it.
  float nh=max(dot(N,H),.001);
  float spec=exp(-(pow(dot(H,T)/.42,2.)+pow(dot(H,B)/.14,2.))/(nh*nh));
  float sheen=pow(1.-max(dot(N,V),0.),2.5)*.35;
  float rim=pow(max(dot(reflect(-L,N),V),0.),32.);
  vec3 c=base*diffuse+vec3(1.,.94,.92)*(spec*.68+sheen+rim*.18);
  // Subpixel thread detail is filtered at oblique angles; static dither prevents banding.
  float thread=sin(vUv.x*3200.)*sin(vUv.y*1800.);
  float filterWidth=max(fwidth(vUv.x)*3200.,fwidth(vUv.y)*1800.);
  c*=1.+thread*.018*(1.-smoothstep(.7,2.,filterWidth));
  c+=(hash(gl_FragCoord.xy)-.5)*.016;
  vec2 q=abs(vUv-.5)-vec2(.34,.28);
  float sdf=length(max(q,0.))+min(max(q.x,q.y),0.)-.08;
  float alpha=1.-smoothstep(-.10,.08,sdf);
  gl_FragColor=vec4(c,alpha);
  #include <colorspace_fragment>
}
`;
