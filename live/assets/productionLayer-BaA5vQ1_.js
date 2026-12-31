import{$t as e,Ht as t,I as n,J as r,Qt as i,U as a,W as o,Wt as s,X as c,_n as l,an as u,ct as d,et as f,g as p,h as m,hn as h,k as g,mn as _,p as v,pn as y,zt as b}from"./three-core-DOd_Us2d.js";import{$ as x,Cn as S,Dn as C,En as w,I as T,Y as ee,fn as E,hn as te,mn as D,pn as O,q as k}from"./science--6a_wGav.js";import{m as A,p as j,q as ne}from"./index-HHqgKxOh.js";import{D as re,M as ie,S as M,j as N,w as P,x as F,y as ae}from"./sky-renderer-DRUBIN8C.js";import{J as oe,Tt as se,W as ce}from"./registry-BUNwkQjV.js";function I(e){let{beam:t}=O(e,32),n=new Float64Array(20480);return(e,r)=>{let{x:i,y:a,z:o}=e,s=((Math.imul(r*4,97)^Math.imul(i*100,193)^Math.imul(a*100,389)^Math.imul(o*100,769))&4095)*5;if(n[s]===r&&n[s+1]===i&&n[s+2]===a&&n[s+3]===o&&(i||a||o))return n[s+4];let c=t(e,r);return n[s]=r,n[s+1]=i,n[s+2]=a,n[s+3]=o,n[s+4]=c,c}}var L=`// Receiver normals are ENU, celestial uniforms east/up/south.
uniform bool weatherLit;
uniform float eclipseLight;
// Local direct losses (Sun, Moon), diffuse ratio, auroral ratio.
// The sky above a sheltered valley still sees the unmasked disk fractions.
uniform vec4 terrainWeather;
vec3 weatherSurface(vec3 base,vec3 n,float access,vec3 solar,vec3 lunar,float phase,float city){
  float day=smoothstep(-.10,.24,solar.y);
  float moonlit=(1.-day)*smoothstep(.0,.15,lunar.y)*phase*phase*eclipseLight;
  float sunward=max(0.,dot(n,vec3(solar.x,-solar.z,solar.y)));
  float moonward=max(0.,dot(n,vec3(lunar.x,-lunar.z,lunar.y)));
  float sunWeight=day*smoothstep(0.,.12,solar.y)*(.34+.39*sunward);
  float moonWeight=moonlit*(.26+.36*moonward);
  float loss=sunWeight*terrainWeather.x+moonWeight*terrainWeather.y;
  float diffuse=clamp(terrainWeather.z,.16,2.4)-1.;
  vec3 fill=mix(vec3(1.),vec3(1.2,.88,.68),city*(1.-day));
  float material=.44+.56*access;
  vec3 response=vec3(1.-material*loss)+fill*(material*diffuse*(1.-sunWeight-moonWeight)*.56);
  return base*sqrt(clamp(response,vec3(.11),vec3(2.)));
}
`;function R(){let e,t=null,r={cloudBurst:{value:t},burstScale:{value:0}};function i(i){if(r.burstScale.value=0,!i?.gain)return;let{width:a,height:o,rgba:c}=i;e&&t&&t.image.width===a&&t.image.height===o||(t?.dispose(),e=new Uint16Array(a*o*4),t=new m(e,a,o,d,g),t.minFilter=t.magFilter=n,t.wrapS=s,r.cloudBurst.value=t);let l=0;for(let e=0;e<c.length;e++)l=Math.max(l,Math.abs(c[e]));if(!(l>0))return;let u=1024/l;for(let t=0;t<c.length;t++)e[t]=p.toHalfFloat(u*c[t]);t.needsUpdate=!0,r.burstScale.value=i.gain/u}return{uniforms:r,upload:i,dispose:()=>t?.dispose()}}function z(e){let t=x(),n=R(),r={...n.uniforms,curtainTint:{value:new _},weatherLit:{value:!1},cloudLight:{value:new h(1,1,0,0)},terrainWeather:{value:new h(0,0,1,1)}},i=r;Object.assign(e.uniforms,i),e.defines.CLOUD_RECEIVER=1,e.fragmentShader=L+`
`+e.fragmentShader;let a,o;function s(n,r,s,c,l){a!==c&&(a=c,o=c?e=>T(c,e):void 0);let u=t(n,r,s,o);i.weatherLit.value=!!r,i.cloudLight.value.set(u.sun,u.moonBeam,u.cityReturn,u.diskFill),i.terrainWeather.value.set(u.sunLoss,u.moonLoss,u.diffuseWithoutAurora,u.aurora);let d=e.uniforms.auroraAmbient?.value;return d&&l?i.curtainTint.value.set(d.r,d.g,d.b).divideScalar(Math.max(1e-12,d.r,d.g,d.b)):i.curtainTint.value.setScalar(0),u}return{uniforms:r,prepare:s,upload:n.upload,dispose:n.dispose}}var B=`// Mirrors simulation/clouds/field.ts. East, up, south in local km.
// Profiles: cumulus, stratocumulus, stratus, cirrus, cirrostratus.
uniform highp sampler3D billows;
uniform sampler2D weatherMap;
uniform vec4 decks[2]; // coverage, depth, base, extent
uniform vec4 form[2];  // family, inverse scale, advancing front flag, position
uniform vec3 offsets[10];
uniform vec4 aim[8];   // direction and radius
uniform vec4 mods[8];  // drift, strength (+cloud, -gap), softness
uniform ivec2 ranges;  // first high region, end
uniform float siteRadius;

float distanceToLayer(float height,float up){
  float b=siteRadius*up, c=height*(2.*siteRadius+height);
  return c/(sqrt(b*b+c)+b);
}
float levelAt(float up,float s,vec4 layer){
  float c=s*(s+2.*siteRadius*up);
  float h=c/(sqrt(siteRadius*siteRadius+c)+siteRadius);
  return clamp((h-layer.z)/layer.w,0.,1.);
}
vec2 limits(int k,float up,float stopKm){
  vec4 l=decks[k];
  return vec2(distanceToLayer(l.z,up), min(stopKm,distanceToLayer(l.z+l.w,up)));
}
vec4 pattern(vec2 uv){return textureLod(weatherMap,uv,0.);}

// A rounding error in the warp moves every downstream sample. Interpolate
// this coordinate field explicitly to avoid platform filter quantization.
vec2 displacementMap(vec2 uv){
  ivec2 n=textureSize(weatherMap,0);
  vec2 q=fract(uv)*vec2(n)-.5;
  ivec2 p=ivec2(floor(q))+n;
  vec2 f=fract(q);
  vec2 a=mix(texelFetch(weatherMap,p & (n-1),0).rg,texelFetch(weatherMap,(p+ivec2(1,0)) & (n-1),0).rg,f.x);
  vec2 b=mix(texelFetch(weatherMap,(p+ivec2(0,1)) & (n-1),0).rg,texelFetch(weatherMap,(p+1) & (n-1),0).rg,f.x);
  return mix(a,b,f.y);
}

#ifdef MORPHOLOGY
// Mirror simulation/clouds/formation.ts. All coordinates are spatial or
// anchored to the simulation clock. Neither viewer orientation nor frame
// history participates in the generator.
uniform int shapeModel;
uniform vec4 shapeLow; // development, clustering, variation, erosion
uniform vec3 shapeEdge; // lifecycle, shear, fine frequency
uniform vec4 shapeIce; // length, curvature, definition, frequency
uniform vec3 shapeMotion; // high shear, variation, lifecycle
uniform vec3 shapeOffset[4]; // low and high body/detail pairs
uniform vec3 shapeLocal[8];
uniform vec4 shapeCells; // cell offsets and frequency
uniform vec4 shapeRoll; // roll offsets, shear
uniform vec3 shapeCycle; // low growth, secondary growth, ice growth

float growthPulse(float t){
  return smoothstep(.06,.90,1.-abs(2.*fract(t)-1.));
}

#ifdef ARTISTIC_STUDY
#define ARTISTIC_BANK 1
// D.1.5. Matches simulation/clouds/artistic.ts. Reuse the ordinary uniform
// slots for the five wrapped octaves and the finest 3D edge pattern.
// The original Phase A textures were normalized 8-bit (/255) instead of
// the /256 half floats shared with the CPU observer.
const float artisticGain=256./255.;
float artisticBank(vec2 xy,float h,float amount,float front){
  vec2 shift=displacementMap(xy*(.43/12.)+offsets[0].xy)*artisticGain-.5;
  vec4 cloud=pattern(xy/12.+offsets[1].xy+.024*shift)*artisticGain;
  float fine=pattern(xy*.225+offsets[2].xy+.0648*shift).b*artisticGain;
  float rank=cloud.r+.115*(fine-.5)+.055*(cloud.a-.5);
  float mask=smoothstep(1.-amount-.1364,1.-amount+.31,rank);
  mask=mix(mask,1.,smoothstep(.88,1.,amount))*(.64+.36*cloud.b)*smoothstep(0.,.1,amount);
  if(form[0].z>0.)mask*=1.-smoothstep(-3.,3.,front+4.*shift.x);
  if(mask<=.001)return 0.;
  vec3 q=vec3(xy,.56*h)*.47;
  float body=textureLod(billows,q+offsets[3],0.).r*artisticGain-.5;
  float tuft=textureLod(billows,q*3.81+offsets[4],0.).r*artisticGain-.5;
  if(shapeModel==4){
    float mass=body+.52*tuft;
    float bottom=mass*.2,cap=.25+.86*mask+.27*mass;
    float column=mask*smoothstep(bottom,bottom+.12,h)*(1.-smoothstep(cap-.29,cap,h));
    float lace=textureLod(billows,q*12.5+shapeOffset[0],0.).r*artisticGain;
    float erosion=(mass-.06)*.96+(lace-.53)*.27;
    return max(0.,column+erosion*min(1.,column*2.15))*1.46;
  }
  float base=max(0.,.085-.2*body-.077*tuft+.065*(fine-.5));
  float age=growthPulse(shapeCycle.x+cloud.r)-.5;
  float cap=.21+(.7+.39*shapeLow.x)*mask+(.29+.23*shapeLow.z)*body+
    .13*tuft+.13*shapeEdge.x*age;
  float profile=smoothstep(base,base+.115,h)*(1.-smoothstep(cap-.23,cap,h))*
    (1.-smoothstep(.91,1.,h));
  if(profile==0.)return 0.;
  float column=mask*profile;
  float margin=1.-smoothstep(.14,.58,column);
  float lace=margin>0.?margin*(textureLod(billows,q*12.5+shapeOffset[0],0.).r*artisticGain-.555):0.;
  float detail=.77*body+.35*tuft+shapeLow.w*(.39*lace+.13*(fine-.5)-.091);
  return max(0.,column+detail*min(1.,column*2.4))*1.54;
}
#endif

float crown(vec2 q){
  ivec2 cell=ivec2(floor(q));
  float height=0.;
  for(int a=0;a<4;a++){
    ivec2 p=cell+ivec2(a&1,a>>1);
    ivec2 address=ivec2(p.x*7+p.y*16,p.y*47-p.x*13);
    vec4 id=texelFetch(weatherMap,(address&31)*15+ivec2(3,2),0);
    vec2 jitter=id.xy-.5;
    vec2 r=q-vec2(p)-jitter*.36;
    float life=mix(1.,growthPulse(shapeCycle.x+id.z),shapeEdge.x);
    float size=(.47+.18*shapeLow.y+.11*id.w)*(.84+.16*life);
    float primary=max(0.,1.-dot(r,r)/(size*size));
    vec2 t=r+vec2(jitter.y,-jitter.x)*.64;
    float bud=max(0.,1.-8.*dot(t,t));
    float growth=life*(1.+shapeLow.z*(id.w-.5)*.95);
    float branch=.51+.37*growthPulse(shapeCycle.y+id.w);
    height=max(height,growth*max(primary*(1.75-.75*primary),branch*bud*(1.7-.7*bud)));
  }
  return height;
}

float iceCloud(int f,vec2 uv,vec2 bend,float fine){
  float curve=pattern(bend).a-.5;
  float bundle=displacementMap(bend*vec2(2.,5.)).r-.5;
  float local=sin(6.28318530718*(5.*bend.x+7.*bend.y+shapeCycle.z+.38*shapeMotion.y*bundle));
  float sweep=(.018+.049*shapeIce.y+.036*shapeMotion.x)*curve+
    (.005+.081*shapeIce.y*shapeIce.y+.02*shapeMotion.x)*local*(.67+1.2*shapeMotion.y*bundle);
  float wave=(.15+.85*shapeMotion.y)*shapeMotion.z*(growthPulse(shapeCycle.z+fine)-.5);
  float a=uv.y+sweep+wave*.006;
  float trail=pattern(vec2(uv.x,a)).r;
  float strand=pattern(vec2(uv.x+.135,a*2.+trail*.009)).g;
  float hook=shapeModel==3?shapeIce.y*(sweep*.48+.013*(strand-.5)):0.;
  float fibre=pattern(vec2(uv.x,2.*(uv.y+sweep+hook)+wave*.012)).b;
  float shape=smoothstep(.18,.85,.49*trail+.26*strand+.16*fibre+.09*fine+.22*shapeMotion.y*bundle);
  float contrast=(.64+.72*shapeIce.z)*(.92+.16*shapeMotion.y);
  float lace=mix(.70,1.65*shape+.33*(fibre-.5)-.025,contrast);
  return f==4?(.64+.25*lace+.14*fine+(shapeModel==3?.12*curve:0.)):
    max(0.,lace+.18*wave);
}

float bankDensity(int f,vec2 xy,float h,float mask,float broad,float fine){
  if(mask<=0.)return 0.;
  if(f>=3){
    float plumes=iceCloud(f,xy*vec2(shapeIce.w,.36)+shapeOffset[2].xy,xy*vec2(.039,.011)+shapeOffset[3].xy,fine);
    return f==3?mask*max(0.,plumes-.61*(1.-mask)):mask*plumes;
  }
  #ifdef PROFILE_VOLUME
  // A vanishing envelope cannot contribute. Placed formations have
  // already been evaluated separately before this generated-bank call.
  if(h<=.029 || h>=1.)return 0.;
  #endif
  float body=textureLod(billows,vec3(xy*.325,h*.295)+shapeOffset[0],0.).r-.5;
  float small=textureLod(billows,vec3(xy*shapeEdge.z,h*.79)+shapeOffset[1],0.).r-.5;
  float edge=.58*small+.42*(fine-.5);
  float cycle=growthPulse(shapeCycle.x+broad)-.5;
  float variation=(.20+.8*shapeLow.z)*(body+.25*cycle*shapeEdge.x);
  float rough=f==2?.15:f==1?.65:1.;
  float base=.062+rough*(.04*body+.025*small);
  float floorMass=smoothstep(base,base+.078,h);
  #ifdef PROFILE_VOLUME
  if(floorMass==0.)return 0.;
  #endif
  float erosion=shapeLow.w*rough*(.23*edge-.046);
  float knead=(.22+.52*shapeLow.y)*variation+.055*edge;
  float taper=smoothstep(.01,1.,mask+erosion);
  float top;
  if(f==0&&shapeModel>1){
    float cells=crown(xy*shapeCells.z+shapeCells.xy);
    top=.115+taper*(.225+(.26+.54*shapeLow.x)*cells+.12*shapeLow.x+knead*.52);
  }else if(f==1&&shapeModel==3){
    float rolls=pattern(vec2(.04*(xy.x*1.08+xy.y*.54),.235*(xy.y-.5*xy.x))+shapeRoll.xy).r;
    top=.19+taper*(.25+.27*shapeLow.x+.27*rolls+knead*.52);
  }else if(f==2){
    top=.34+taper*(.35+.32*shapeLow.x+knead*(shapeModel==3?.19:.36));
  }else{
    top=.118+taper*((f==0?.38:.41)+.43*shapeLow.x+rough*knead);
  }
  float ceiling=1.-smoothstep(max(.018,top-.17+erosion),max(.025,top+erosion),h);
  float envelope=floorMass*ceiling*(1.-smoothstep(.91,1.,h));
  float column=f==0?(shapeModel>1?2.34:2.16):f==1?1.94:1.56;
  float mass=(column+rough*(.86*variation+.36*edge))*mask;
  return envelope*max(0.,mass+erosion);
}

#ifndef GENERATED_ONLY
float placedDensity(int f,vec3 seed,vec2 xy,float h,float soft){
  if(f>=3){
    vec2 p=vec2(xy.x,xy.y+xy.x*(seed.z-.5)*.7);
    float radius=length(p*vec2(1.,f==3?1.+shapeIce.x*1.2:1.));
    float value=iceCloud(f,p*vec2(shapeIce.w,.28)+seed.xy,xy*vec2(.07,.035)+seed.zx,seed.z);
    return (1.-smoothstep(1.-soft,1.,radius))*(.27+.82*value);
  }
  vec2 p=xy+(h-.24)*shapeEdge.y*(seed.xy-.5);
  p.y+=xy.x*(seed.z-.5)*.83;
  float body=textureLod(billows,vec3(.28*p,h*.31)+seed,0.).r-.5;
  float tuft=textureLod(billows,vec3(shapeEdge.z*p,h*.69)+seed.yzx,0.).r-.5;
  float t=growthPulse(shapeCycle.x+seed.z)-.5;
  float radial=length(p*vec2(.85+.41*seed.x,.91+.42*seed.y))+.12*(h-.32)*(h-.32)-.48*body-.26*shapeLow.w*tuft;
  float envelope=1.-smoothstep(1.-soft,1.,radial);
  float lobes=shapeModel>1&&f!=2?crown(p*shapeCells.z*.56+4.*seed.xy):.47+body;
  float height=(f==2?.62:.27)+.32*shapeLow.x+.17*body+
    (f==2?.025:.13)*shapeEdge.x*t+(.36+.34*shapeLow.z)*lobes;
  float peak=height*(1.-.72*radial*radial)+.13*shapeLow.w*tuft;
  float base=.06+.033*body;
  return 1.55*envelope*smoothstep(base,base+.088,h)*(1.-smoothstep(peak-.13,peak+.04,h))*(1.-smoothstep(.92,1.,h));
}
#endif
#endif

float density(int k,vec2 p,float h){
  vec4 l=decks[k],profile=form[k];
  if(l.y<=0.)return 0.;
#ifdef UNIFORM_SLAB
  return 1.;
#endif
  float added=0.,opening=1.;
  #ifndef GENERATED_ONLY
  int start=k==0?0:ranges.x;
  int end=k==0?ranges.x:ranges.y;
  for(int n=start;n<end;n++){
    vec4 a=aim[n], b=mods[n];
    vec2 center=a.xz*distanceToLayer(l.z+(b.z<0.?h:.5)*l.w,a.y)+b.xy;
    vec2 local=(p-center)/a.w;
    float radial=length(local);
    if(radial>1.5)continue;
    #ifdef MORPHOLOGY
    if(b.z>0.){
      float fade=1.-smoothstep(1.35,1.5,radial);
      added=max(added,fade*b.z*placedDensity(int(profile.x),shapeLocal[n],local,h,b.w));
      continue;
    }
    #else
    if(b.z>0.){
      float body=textureLod(billows,vec3(.27*local+vec2(.14,.65),h*.42+.36),0.).r-.5;
      float tuft=textureLod(billows,vec3(.81*local+vec2(.15,.31),h*.73),0.).r-.5;
      radial+=.38*(h-.32)*(h-.32)-.42*body-.18*tuft;
      radial=max(radial,.8*h-.24-.47*body);
    }
    #endif
    float v=abs(b.z)*(1.-smoothstep(1.-b.w,1.,radial));
    if(b.z<0.)opening*=1.-v;
    else added=max(added,v);
  }
  #endif
  if(opening==0.||(added==0.&&l.x==0.))return 0.;
  int f=int(profile.x);
  #ifdef MORPHOLOGY
  if(l.x==0.)return opening*added;
  if(k==0)p+=(h-.14)*shapeRoll.zw/profile.y;
  #ifdef ARTISTIC_BANK
  if(shapeModel>=4 && k==0)
    return opening*max(added,artisticBank(p*profile.y,h,l.x,p.x-profile.w));
  #endif
  #endif
  vec2 xy=p*profile.y;
  if(f==3)xy=mat2(.8,.6,-.6,.8)*xy*vec2(.68,1.65);
  int j=5*k;
  vec2 warp=displacementMap(xy*.019+offsets[j].xy)-.5;
  vec4 map=pattern(xy*.074+offsets[j+1].xy+warp*.029);
  float fine=pattern(xy*.221+offsets[j+2].xy+warp*.062).b;
  float broad=k==1?map.g:map.r;
  float edge=f==2||f==4?.21:f==1?.135:.105;
  float mask=smoothstep(1.-l.x-edge,1.-l.x+edge,broad+.093*(fine-.5));
  float cover=mix(mask,1.,smoothstep(.90,1.,l.x))*smoothstep(0.,.08,l.x);
  if(profile.z>0.)cover*=1.-smoothstep(-3.,3.,p.x-profile.w+4.*warp.x);
  #ifdef MORPHOLOGY
  if(f==3){
    float margin=smoothstep(.66-l.x,1.34-l.x,broad)*smoothstep(0.,.08,l.x);
    cover=mix(cover,margin,shapeModel==3?.96:.6);
  }
  return opening*max(added,bankDensity(f,xy,h,cover,broad,fine));
  #else
  cover=max(cover,added);
  if(cover<=0.)return 0.;
  if(k==1)return opening*cover*(f==3?.19+.8*fine+.21*broad:.68+.22*broad+.15*fine);
  float mass=textureLod(billows,vec3(xy*.19,h*.235)+offsets[j+3],0.).r-.5;
  float detail=textureLod(billows,vec3(xy*.79,h*.68)+offsets[j+4],0.).r-.5;
  float lobes=mass+.39*detail;
  float rough=f==2?.18:f==1?.68:1.;
  float bottom=.055+rough*lobes*.093;
  float top=(f==2?.94:f==1?.65+.26*cover:.32+.56*cover)+rough*(.46*lobes+.21*(broad-.5));
  float shape=cover*smoothstep(bottom,bottom+.098,h)*(1.-smoothstep(top-.245,min(1.,top),h));
  return opening*max(0.,shape+rough*(lobes*.98+.32*(fine-.5))*min(1.,shape*2.2))*1.48;
  #endif
}

float depthAlong(int k,vec3 d,float stopKm,int steps){
  vec4 l=decks[k];
  if(l.y==0.)return 0.;
  vec2 range=limits(k,d.y,stopKm);
  if(range.y<=range.x)return 0.;
  int count=k==1?1:steps;
  float stride=(range.y-range.x)/float(count),sum=0.;
  for(int i=0;i<count;i++){
    float s=range.x+(float(i)+.5)*stride;
    sum+=density(k,s*d.xz,levelAt(d.y,s,l));
  }
  return sum*l.y*stride/l.w;
}

float beamAt(vec3 d,float stopKm,int steps){
  return exp(-depthAlong(0,d,stopKm,steps)-depthAlong(1,d,stopKm,1));
}
`,V=`// Mirrors simulation/clouds/environment.ts. The clear sky table already
// contains the atmospheric column. T is the additional cloud transmission.
// Inputs: visible Sun fraction, visible lit Moon fraction, artificial
// return, disk light redistributed into cloud luminance in cd/m².
uniform vec4 cloudLight;

float cloudVeil(float T){
  return T+(1.-T)*(.08+.18*sqrt(sqrt(T)));
}

vec4 cloudComponents(vec3 d,float T){
  float q=sqrt(sqrt(T)), cover=1.-T;
  float scattered=T+cover*(.35+.45*q);
  float foreground=.28*(1.-max(d.y,0.));
  return vec4(
    T+cover*(.45+.32*q),
    scattered*mix(.56+foreground,1.,cloudLight.y),
    scattered*mix(.72+foreground,1.,cloudLight.x),
    1.+cloudLight.z*cover
  );
}

float cloudSkyMag(vec3 d,float T){
  vec4 b=skyAt(d);
  float clearMag=auroraMagnitude(d,b.r);
  if(cloudLight.z==0. && cloudLight.w==0. && T==1.)return clearMag;
  float base=108065.*exp2(-1.32877124*b.r);
  float extra=max(0.,108065.*exp2(-1.32877124*clearMag)-base);
  float natural=max(0.,1.-dot(b.gba,vec3(1.)));
  float light=base*dot(vec4(natural,b.gba),cloudComponents(d,T));
  light+=extra*cloudVeil(T)+cloudLight.w*(1.-T)*(.20+.80*sqrt(sqrt(T)));
  return -.75257499*log2(max(1.e-15,light/108065.));
}

// Crumey point limit with the same joins as visibility/environment.ts.
// The caller adds the 0.20 mag reference column for apparent flux.
float cloudStellarLimit(float mag){
  float L=108064.73*exp2(-1.32877124*mag);
  if(L>.005 && L<5.){
    // pointLimit(.005,true) and pointLimit(5.,false) on a log scale.
    return mix(5.37850543,2.50362023,log2(L/.005)/log2(1000.));
  }
  float t=sqrt(sqrt(L));
  float v=t*(L<=.005 ? 6.505e-4-8.461e-4*t : 1.772e-4+7.167e-5*t);
  return -.75257499*log2(1.4*v*v/2.54e-6);
}

// Shared sky and cloud fields. Never apply the weather multiplier twice.
// The ordinary flash map represents air, the second map radiance at the bank.
#define D2_INTERACTION 1
uniform bool weatherLit;
uniform float burstScale;
uniform sampler2D cloudBurst;
uniform vec3 curtainTint;

vec4 burstAt(vec3 d){
  if(burstScale<=0.)return vec4(0.);
  vec2 size=vec2(textureSize(cloudBurst,0));
  float bearing=dot(d.xz,d.xz)<1.e-12?0.:atan(d.x,-d.z)/6.2831853;
  vec2 uv=vec2(bearing,sqrt(altitudeFraction(d.y))*(1.-1./size.y));
  return texture2D(cloudBurst,uv+.5/size)*burstScale;
}

float weatherMagnitude(vec3 d,float T) {
  float mag=cloudSkyMag(d,T);
  float transient=flashScale>0.?max(0.,flashAt(d).a)*(.2+.8*T):0.;
  transient+=max(0.,burstAt(d).a)*(1.-T);
  return mag-.75257499*flashStops(mag,transient);
}

// Store the flash separately from steady fill. The volume can shade it
// using its own local folds without changing the photometric direction.
vec3 bankFlash;
vec3 bankAmbient(vec3 d,float night,float day,float city) {
  vec4 b=skyAt(d);
  float cityLight=clamp(city*b.a*(1.+cloudLight.z),0.,3.);
  vec3 dark=vec3(.00055,.00086,.0018)+vec3(.067,.040,.024)*cityLight;
  vec3 fill=mix(dark,vec3(.010,.016,.036)*(1.-day),1.-night);
  if(auroraWeights.x+auroraWeights.y>0.) {
    // Feather angular illumination across adjacent ribbons while preserving
    // the clear auroral structure in the background.
    vec3 across=normalize(vec3(-d.z,.001,d.x));
    float gain=.5*(b.r-auroraMagnitude(d,b.r));
    gain+=.25*(b.r-auroraMagnitude(normalize(d+.11*across),b.r));
    gain+=.25*(b.r-auroraMagnitude(normalize(d-.11*across),b.r));
    fill+=.006*curtainTint*min(4.,gain);
  }
  vec4 burst=burstAt(d);
  bankFlash=vec3(0.);
  if(burst.a>0.){
    float stops=flashStops(auroraMagnitude(d,b.r),burst.a);
    vec3 tint=clamp(burst.rgb/burst.a,.35,1.6);
    bankFlash=tint*min(.54,.048*stops);
  }
  // Air between the bank and the observer remains luminous. The rear
  // part of the atmospheric flash is already behind the cloud composite.
  if(flashScale>0.) {
    vec4 flash=flashAt(d);
    fill+=clamp(flash.rgb/max(flash.a,1.e-16),.4,1.5)*min(.10,.004*flashStops(b.r,max(flash.a,0.)));
  }
  return fill;
}
`,H=[B,N,V,ae].join(`
`),U=[N,`#define MORPHOLOGY 1
#define ARTISTIC_STUDY 1`,B,V,`float movingBackground(vec3 d) {
      if(!weatherLit || d.y<=0.)return sceneMagnitude(d);
      return weatherMagnitude(d,beamAt(d,1.e5,32));
    }
    #define sceneMagnitude movingBackground`].join(`
`),W={pattern:`blue`,jitter:75,filter:`linear`,footprint:`angular`,strength:70,sensitivity:50,width:384,glow:`luminous`},le={detail:{...W,width:512,footprint:`texel`},smooth:{...W,filter:`adaptive`},linear:W,balanced:{...W,width:448,filter:`adaptive`,strength:40}},G={...le,high:{...le.detail,width:640}},ue={copy:1,blend:2,detect:3,beam:4,complete:5},K={light:`optimized`,air:`contrast`,highlight:`source`,sampler:`combined`,placement:`screen`};function q(e,t,n=`complete`){let r=t?e.profileView:`final`,i={light:`analytical`,air:`transport`};return{integration:{stage:n,variant:e.profileVariant,sources:r===`sources`},study:{pair:[i,i],diagnostic:`final`,tuning:e.tuning},optimization:{pair:[K,K],view:`final`},spatial:{pair:[G[e.profileLeft],G[e.profileRight]],view:r===`raw`||r===`rendered`?r:`final`},traversal:{marchLeft:`combined`,marchRight:`combined`,patternLeft:`screen`,patternRight:`screen`,maxSamples:64,spacingM:350,hierarchy:!0,samplingDiagnostic:r===`samples`?`count`:`final`},reconstruction:{filters:[`linear`,`linear`],precision:e.precision}}}var de=`varying vec3 ray;

uniform bool airLit;
#ifdef PROFILE_VOLUME
const int shadows=1;
#else
uniform int shadows;
#endif
#ifndef ADAPTIVE_STUDY
uniform int samples;
uniform int lightGroup;
float localMass;
#endif
uniform bool transmissionOnly;
uniform float urban;
#ifdef RECONSTRUCTION_STUDY
uniform bool storeLinear;
#endif

float phaseGlow(float c,float g){
  float v=max(.01,1.+g*g-2.*g*c);
  return (1.-g*g)/(v*sqrt(v));
}

// Unit source above this sample. Query Phase B with the local vertical.
// The higher deck can intercept either incoming beam.
float legacyShadow;
vec3 legacyDirect;
vec3 diskLight(vec3 p,float h,vec3 source,int k,vec3 d,float level){
  float up=(siteRadius*source.y+dot(source,p))/(siteRadius+h);
  vec3 incident=incidentLight(h,up);
  if(max(incident.r,incident.b)<.0001)return vec3(0.);
  if(k==0 && decks[1].y>0. && up>-.02){
    float t=distanceToLayer(decks[1].z+.5*decks[1].w-h,max(up,0.));
    float ice=density(1,p.xz+source.xz*t,.5)*decks[1].y;
    incident*=mix(1.,.14+.86*exp(-ice/max(up,.065)),smoothstep(-.02,.04,up));
  }
  vec4 l=decks[k];
  float shade=0.,last=0.;
  if(k==1){
    shade=.43*l.y*density(k,p.xz+source.xz*l.w*.36,.5);
  }else{
    float extent=min(1.6,(1.-level)/max(.05,up));
    for(int i=1;i<=shadows;i++){
      float t=float(i)/float(shadows);
      float end=t*t*extent,mid=.5*(end+last);
      float y=level+up*mid;
      if(y>=0.&&y<=1.)shade+=(end-last)*density(0,p.xz+source.xz*l.w*mid,y)*l.y;
      last=end;
    }
  }
  // The receiver sits inside a cell of finite optical thickness. Use
  // its own density near the probe to soften transitions to empty space.
  if(k==0)shade=mix(shade,localMass*l.y*max(.03,.82-level),.36);
  float c=dot(d,source);
  float forward=.045*phaseGlow(c,.76)+.12*phaseGlow(c,.41)+.24*phaseGlow(c,-.25);
  legacyShadow=max(legacyShadow,1.-exp(-shade));
  legacyDirect=incident*(forward+.19)*exp(-shade);
  // Approximate broad multiple scattering and the forward rim separately.
  return incident*((forward+.19)*exp(-shade)+.24*exp(-.38*shade)+.10*exp(-.09*shade));
}

vec3 ambient;
float daylight,lunar;
vec3 shadeCloud(vec3 p,vec3 d,int k,float level){
  float h=decks[k].z+level*decks[k].w;
  float up=(siteRadius*sun.y+dot(sun,p))/(siteRadius+h);
  legacyShadow=0.;
  vec3 directional=vec3(0.);
  float fill=.3+.72*level;
  vec3 light=ambient*(.73+.45*level);
  if(airLit && sun.y>-.21){
    vec3 skylight=fillAt(h,up);
    light+=fill*(vec3(.18,.26,.41)*daylight+skylight*1.9);
    legacyDirect=vec3(0.);
    vec3 direct=diskLight(p,h,sun,k,d,level);
    vec3 warmth=mix(vec3(1.05,.75,.60),vec3(1.05,1.,.99),smoothstep(.0,.26,up));
    directional+=legacyDirect*warmth*1.33*smoothstep(-.19,-.03,sun.y);
    light+=direct*warmth*1.33*smoothstep(-.19,-.03,sun.y);
  }
  if(airLit && lunar>.0001){
    legacyDirect=vec3(0.);
    light+=lunar*(vec3(.015,.025,.049)*fill+
         diskLight(p,h,moon,k,d,level)*vec3(.066,.095,.156));
    directional+=lunar*legacyDirect*vec3(.066,.095,.156);
  }
  // Broad variations in how much of the overhead sky reaches the
  // underside. Tie these to the field's moving coordinates.
  if(k==0){
    vec2 q=p.xz*form[0].y;
    float soft=pattern(q*.074+offsets[1].xy).r;
    float fine=pattern(q*.221+offsets[2].xy).b;
    float variation=.7*(soft-.5)+.4*(fine-.5);
    directional*=1.+variation*(form[0].x>1.5?.64:.39)*(1.-level);
    light*=1.+variation*(form[0].x>1.5?.64:.39)*(1.-level);
  }
#ifdef LIGHT_STUDY
  if(diagnostic==3)return vec3(legacyShadow);
  if(diagnostic==1)light=directional;
  if(diagnostic==2)light=max(light-directional,vec3(0.));
#endif
  return 1.-exp(-light);
}

void main(){
  vec3 d=normalize(ray);
  if(d.y<0.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
  if(transmissionOnly){gl_FragColor=vec4(0.,0.,0.,beamAt(d,1e5,64));return;}
  #ifdef SPATIAL_STUDY
  if(spatialView==5){
    float phase=spatialOffset(d,floor(gl_FragCoord.xy));
    float value=.5+offsetAlong(d,0.,0,phase);
    gl_FragColor=vec4(vec3(storeLinear?value:sqrt(value)),1.);
    return;
  }
  #endif
  daylight=smoothstep(-.06,.32,sun.y);
  float night=1.-smoothstep(-.15,-.04,sun.y);
  lunar=moonRadius>0.?smoothstep(.0,.23,moon.y)*moonPhase*moonPhase*eclipseLight*(1.-smoothstep(-.11,.04,sun.y)):0.;
  #ifdef D2_INTERACTION
  if(weatherLit)ambient=bankAmbient(d,night,daylight,urban);
  else
  #endif
  {
  ambient=mix(vec3(.0012,.0019,.0041)+vec3(.114,.063,.032)*urban,
        vec3(.010,.016,.036)*(1.-daylight),1.-night);
  if(flashScale>0.){
    vec4 flash=flashAt(d);
    float stops=flashStops(skyAt(d).r,max(0.,flash.a));
    ambient+=clamp(flash.rgb/max(1e-16,flash.a),.4,1.5)*min(.29,.015*stops);
  }
  if(auroraWeights.x+auroraWeights.y>0.){
    float mag=skyAt(d).r;
    ambient+=vec3(.0017,.0072,.0043)*min(3.,mag-auroraMagnitude(d,mag));
  }
  }
  // Stratify the volume integral in space. A paused sample has no
  // dependence on frame history. The direct beam is always unjittered.
  vec2 pixel=floor(gl_FragCoord.xy);
  // Mix the interleaved pixel pattern with a spatial hash so that
  // aligned thin layers do not form repeating stripes.
  vec3 random=fract(pixel.xyx*vec3(.1031,.1030,.0973));
  random+=dot(random,random.yzx+33.33);
  float jitter=fract((random.x+random.y)*random.z)-.5;
  float beam=1.;
  vec3 lit=vec3(0.);
#ifdef ADAPTIVE_STUDY
  MarchStats stats;
  beam=marchLow(d,pixel,lit,stats);
  #ifdef TEMPORAL_STUDY
    float lowBeam=beam;
  #endif
  if(sampleView!=0){
    if(decks[1].y>0. && beam>=.0001)beam*=exp(-depthAlong(1,d,1e5,1));
    float v=readMarch(stats,beam,d);
    gl_FragColor=vec4(storeLinear?vec3(v):vec3(sqrt(max(0.,v))),beam);
    return;
  }
  const int firstDeck=1;
#else
  const int firstDeck=0;
#endif
  for(int k=firstDeck;k<2;k++){
    vec4 l=decks[k];
    if(l.y<=0.||beam<.0001)continue;
    vec2 range=limits(k,d.y,1e5);
    // Thin high ice and a cheaper distant volume. No cutoff at a
    // fixed distance. Distant layers still extinguish the direct ray.
    int count=k==1?1:int(mix(float(samples),float(samples)*.7,smoothstep(40.,180.,range.x)));
    float stride=(range.y-range.x)/float(count);
    // Integrate extinction at every step. Only the slowly changing
    // illumination is evaluated at the optical centroid of each group.
    // Reference uses a separate light sample at every occupied step.
    int groupSize=k==1?1:lightGroup;
    for(int begin=0;begin<count;begin+=groupSize){
      int stop=min(count,begin+groupSize);
      float weight=0.,moment=0.,mass=0.;
      for(int i=begin;i<stop;i++){
        float t=range.x+(float(i)+.5+(k==0?.94*(fract(jitter+.5+float(i)*.382)-.5):0.))*stride;
        float h=levelAt(d.y,t,l);
        float rho=density(k,d.xz*t,h);
        if(rho<=0.)continue;
        float pass=exp(-rho*stride*l.y/l.w);
        float scatter=beam*(1.-pass);
        weight+=scatter;
        moment+=scatter*t;
        mass+=scatter*rho;
        beam*=pass;
        if(beam<.0001)break;
      }
      if(weight>.000001){
        float s=moment/weight;
        localMass=mass/weight;
#ifdef LIGHT_STUDY
        lit+=weight*studyGroup(d,s,k,levelAt(d.y,s,l));
#else
        lit+=weight*shadeCloud(d*s,d,k,levelAt(d.y,s,l));
#endif
      }
      if(beam<.0001)break;
    }
  }
#ifdef LIGHT_STUDY
  float opacity=max(1.e-6,1.-beam);
  #ifdef OPTIMIZATION_STUDY
  if(diagnostic==7||diagnostic==8||diagnostic==9)lit=clamp(lit/opacity,0.,1.);
  if(diagnostic==11)lit=clamp(log2(1.+max(lit/opacity,vec3(0.)))*.25,0.,1.);
  if(diagnostic==12)lit=vec3(min(1.,lightWork/4.));
  if(diagnostic==13)lit=vec3(min(1.,airWork/56.));
  if(diagnostic==10)lit=opacity*(1.-exp(-lit/opacity));
  #endif
  if(diagnostic==5){
    // A thin sheet and an opaque one at the same distance should agree.
    float km=lit.x/opacity;
    lit=vec3(log(1.+min(200.,km))/log(201.));
  }else if(lightModel!=0 && diagnostic<3){
    lit=opacity*(1.-exp(-lit/opacity));
  }
#endif
  // Keep extra precision for dark tones in both byte paths.
#ifdef TEMPORAL_STUDY
  gl_FragColor=resolveCloud(d,lowBeam,vec4(lit,beam));
#elif defined(RECONSTRUCTION_STUDY)
  gl_FragColor=vec4(storeLinear?lit:sqrt(lit),beam);
#else
  gl_FragColor=vec4(sqrt(lit),beam);
#endif
}
`,J=`// Solo timing trial only. Apply Adaptive once per cloud texel, then
// upscale with one bilinear read. Keep RGB and transmission together.
uniform sampler2D unfiltered;
uniform vec2 filterRadius;
uniform ivec2 filterModes;
void main(){
  vec2 uv=gl_FragCoord.xy/vec2(textureSize(unfiltered,0)),guide;
  vec4 v=spatialLayer(unfiltered,uv,filterRadius.x,filterModes.x,spatialLeft,vec3(0.,1.,0.),guide);
  if(filterModes.x==2)v.rgb=sqrt(max(vec3(0.),v.rgb));
  gl_FragColor=v;
}
`,fe=`varying vec3 ray;
#ifdef TEMPORAL_STUDY
uniform bool showHistory;
#endif
uniform mat4 projectionMatrix;
uniform sampler2D original;
#ifdef INTEGRATED_STUDY
uniform bool separateDirect;
#else
const bool separateDirect=false;
#endif
uniform sampler2D layerLeft;
uniform sampler2D layerRight;
uniform vec2 imageSize;
uniform vec2 filterRadius;
uniform float divider;
uniform ivec2 modes;
#ifdef PROFILE_SOLO
const int sampleView=0;
#elif defined(ADAPTIVE_STUDY)
uniform int sampleView;
#endif
#ifdef RECONSTRUCTION_STUDY
uniform ivec2 filterModes;
#endif
#ifdef LIGHT_STUDY
uniform ivec2 treatments;
#ifdef PROFILE_SOLO
const int diagnostic=0;
#else
uniform int diagnostic;
#endif
#endif
uniform vec3 nearAir; // effective vertical depths of molecules and aerosols, scale height


vec3 adjacent(ivec2 p){
  return texelFetch(original,clamp(p,ivec2(0),ivec2(imageSize)-1),0).rgb;
}
#ifdef COMET_WEATHER
float cometCloudT=1.;
void compositeWeather(){
#else
void main(){
#endif
  vec3 d=normalize(ray);
  #ifdef OPTIMIZATION_STUDY
  float pixel=max(length(dFdx(d)),length(dFdy(d)));
  #endif
  ivec2 xy=ivec2(gl_FragCoord.xy);
  vec4 inputColor=texelFetch(original,xy,0);
  #ifdef PROFILE_SOLO
  const bool first=true;
  // Ablations keep the terrain in place. The normal solo program always
  // includes source detection, the direct ray and the optical highlight.
  #if PROFILE_SOLO == 1
  gl_FragColor=inputColor;return;
  #endif
  #else
  bool first=gl_FragCoord.x<divider*imageSize.x;
  #endif
  int mode=first?modes.x:modes.y;
  if(mode==0||d.y<0.){ gl_FragColor=inputColor; return; }
  #ifdef OPTIMIZATION_STUDY
  #ifdef PROFILE_SOLO
  const int highlight=2;
  #else
  int highlight=first?highlights.x:highlights.y;
  #endif
  if(diagnostic==14){gl_FragColor=inputColor;return;}
  if(diagnostic==15){gl_FragColor=vec4(diskGlow(d,pixel),1.);return;}
  #endif
  vec2 uv=gl_FragCoord.xy/imageSize;
  #ifdef INTEGRATED_STUDY
  if(sampleView==1){
    // Read the actual ray's count before any diffuse reconstruction.
    ivec2 size=first?textureSize(layerLeft,0):textureSize(layerRight,0);
    ivec2 at=min(ivec2(uv*vec2(size)),size-1);
    float count=first?texelFetch(layerLeft,at,0).r:texelFetch(layerRight,at,0).r;
    if((first?filterModes.x:filterModes.y)==2)count*=count;
    gl_FragColor=vec4(vec3(count),1.);
    return;
  }
  if(diagnostic==16 && decks[0].y==0. && decks[1].y==0.){
    gl_FragColor=vec4(0.,0.,0.,1.);return;
  }
  #endif
  #ifdef TEMPORAL_STUDY
  if(showHistory){
    float map=first?textureLod(layerLeft,uv,0.).r:textureLod(layerRight,uv,0.).r;
    gl_FragColor=vec4(vec3(map),1.);
    return;
  }
  #endif
#ifdef RECONSTRUCTION_STUDY
  #ifdef SPATIAL_STUDY
  glowProfile=first?solarProfiles.x:solarProfiles.y;
  vec2 guide;
  vec4 layer;
  #ifdef PROFILE_PREFILTER
  layer=cloudTap(layerLeft,uv,filterModes.x);
  #else
  if(first)layer=spatialLayer(layerLeft,uv,filterRadius.x,filterModes.x,spatialLeft,d,guide);
  else layer=spatialLayer(layerRight,uv,filterRadius.y,filterModes.y,spatialRight,d,guide);
  #endif
  if(spatialView==1){gl_FragColor=sRGBTransferOETF(vec4(layer.rgb,1.));return;}
  if(spatialView>1 && spatialView<=6){
    float value=layer.a;
    if(spatialView==3)value=min(1.,4.*abs(value-beamAt(d,1e5,256)));
    if(spatialView==4)value=guide.x;
    if(spatialView==5)value=layer.r;
    if(spatialView==6)value=guide.y;
    gl_FragColor=vec4(vec3(value),1.);
    return;
  }
  #else
  vec4 layer=first?filteredLayer(layerLeft,uv,filterRadius.x,filterModes.x)
                  :filteredLayer(layerRight,uv,filterRadius.y,filterModes.y);
  #endif
  vec3 diffuse=layer.rgb;
#else
  vec4 layer=first?reconstruct(layerLeft,uv,filterRadius.x):reconstruct(layerRight,uv,filterRadius.y);
  vec3 diffuse=layer.rgb*layer.rgb;
#endif
  #ifdef COMET_WEATHER
  cometCloudT=layer.a;
  #endif
  if(mode==3){gl_FragColor=vec4(vec3(layer.a),1.);return;}
#ifdef ADAPTIVE_STUDY
  if(sampleView!=0){
    gl_FragColor=vec4(sampleView==5?vec3(layer.a):diffuse,1.);
    return;
  }
#endif
#ifdef LIGHT_STUDY
  int airMode=first?treatments.x:treatments.y;
  if(diagnostic>0 && diagnostic!=10 && diagnostic!=16 && (airMode!=0 || diagnostic!=4)){
    #ifdef OPTIMIZATION_STUDY
    if(diagnostic>=8){gl_FragColor=vec4(diffuse,1.);return;}
    #endif
    gl_FragColor=sRGBTransferOETF(vec4(diffuse,1.));
    return;
  }
  if(diagnostic==4 && layer.a>=1.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
#endif
  #ifdef OPTIMIZATION_STUDY
  float sunRange=distance(d,sun),moonRange=distance(d,moon);
  bool resolveDisk=highlight==2 && ((sunRadius>0. && sunRange<.38)||
                  (moonRadius>0. && moonRange<drawnMoon()+pixel));
  bool rolloff=highlight==1 && sunRadius>0. && sunRange<.38;
  // The disk can be covered even when this ray sees the open sky.
  // Use the same background transfer inside and outside the glare radius.
  if(layer.a>=1. && dot(layer.rgb,layer.rgb)==0. && !resolveDisk && !rolloff
    #ifdef D2_INTERACTION
    && !weatherLit
    #endif
    ){
    if(diagnostic==16){gl_FragColor=vec4(0.,0.,0.,1.);return;}
    gl_FragColor=diagnostic==10?saturated(inputColor):inputColor;
    return;
  }
  #else
  if(layer.a>=1. && dot(layer.rgb,layer.rgb)==0.){gl_FragColor=inputColor;return;}
  #endif

  // Preserve sharp source extinction separately from the cheaper, diffuse
  // field. Sample a local diffuse floor away from isolated disk/star cores.
  vec3 clear=sRGBTransferEOTF(inputColor).rgb;
  bool disk=(moonRadius>0.&&distance(d,moon)<drawnMoon()*1.2)||
            (sunRadius>0.&&distance(d,sun)<drawnSun()*1.2);
  #ifdef OPTIMIZATION_STUDY
  if(resolveDisk)disk=(moonRadius>0.&&moonRange<drawnMoon()+pixel)||
                       (sunRadius>0.&&sunRange<drawnSun()+.5*pixel);
  #endif
  vec3 floorLight=clear;
  // A large gradient near the setting Sun is not a star. Resolve only
  // the actual disk and narrow sources above the surrounding sky.
  #if defined(PROFILE_SOLO) && PROFILE_SOLO==2
  gl_FragColor=sRGBTransferOETF(vec4(clear*layer.a+diffuse,1.));
  return;
  #endif
  vec3 local=inputColor.rgb;
  if(disk){
    int stepPx=max(4,int(max(drawnMoon(),drawnSun())*imageSize.y*projectionMatrix[1][1]*.8));
    local=min(min(adjacent(xy+ivec2(stepPx,0)),adjacent(xy-ivec2(stepPx,0))),
              min(adjacent(xy+ivec2(0,stepPx)),adjacent(xy-ivec2(0,stepPx))));
  #ifdef PROFILE_SOLO
  // A nonnegative local floor cannot lift a dim pixel over the threshold.
  }else if(!separateDirect && sun.y<-.04 && dot(inputColor.rgb,vec3(.213,.715,.072))>.045){
  #else
  }else if(!separateDirect && sun.y<-.04){
  #endif
    local=.5*(adjacent(xy+ivec2(2,2))+adjacent(xy-ivec2(2,2)));
  }
  float direct=layer.a;
  bool retrace=disk||dot(inputColor.rgb-local,vec3(.213,.715,.072))>.045;
  #ifdef OPTIMIZATION_STUDY
  if(diagnostic==16){gl_FragColor=vec4(vec3(retrace?1.:0.),1.);return;}
  #endif
  if(retrace){
    floorLight=min(clear,sRGBTransferEOTF(vec4(local,1.)).rgb);
    #if defined(PROFILE_SOLO) && PROFILE_SOLO==3
    // Keep the detector observable without tracing the beam.
    direct=1.;
    #else
    // D.1 receives only diffuse sky and extended disks here. Stars,
    // planets, meteor samples and trains are already handled at source.
    direct=beamAt(d,1e5,separateDirect?96:64);
    #endif
  }
  #ifdef OPTIMIZATION_STUDY
  // All optimization variants already integrated air at the occupied
  // distances. No layer-base estimate is needed in this composite.
  vec3 sky=floorLight*layer.a+(clear-floorLight)*direct+diffuse;
  #if !defined(PROFILE_SOLO) || PROFILE_SOLO>=5
  if(rolloff){
    float amount=(1.-smoothstep(.16,.38,sunRange))*smoothstep(drawnSun(),drawnSun()*2.,sunRange);
    sky=mix(sky,shoulder(sky),amount);
  }
  if(resolveDisk)sky=resolveSource(d,pixel,layer.a,direct,diffuse,sky,clear,sunRange,moonRange);
  #ifdef D2_INTERACTION
  if(weatherLit){
    // Reduce broad glare in open sightlines when a cloud covers the
    // source elsewhere. Disk pixels keep their own single beam.
    vec4 b=skyAt(d);
    float shadow=dot(b.gb,vec2(.44,.28)*(1.-cloudLight.yx));
    sky=max(vec3(0.),sky-min(sky,floorLight*layer.a)*shadow);
  }
  #endif
  #endif
  #else
  vec3 foreground=floorLight;
  if(sun.y<-.065){
    vec3 night=nightAir(skyAt(d),altitudeFraction(d.y),1.-exp(-.45*lossAt(d.y)));
    foreground=mix(min(floorLight,sRGBTransferEOTF(vec4(night,1.)).rgb),floorLight,smoothstep(-.19,-.065,sun.y));
  }
  vec3 point=clear-floorLight;
  // An estimate of intervening diffuse air, with an effective chord for
  // the curvature near the horizon. No extinction is applied to the
  // already attenuated Phase B background a second time.
  float h=decks[0].y>0.?decks[0].z:decks[1].z;
  float chord=distanceToLayer(h,d.y);
  float tau=nearAir.x*(1.-exp(-h/8.))+nearAir.y*(1.-exp(-h/nearAir.z));
  float front=1.-exp(-tau*chord/h);
  vec3 sky=floorLight*layer.a+foreground*front*(1.-layer.a)+point*direct+diffuse*(1.-front);
#ifdef LIGHT_STUDY
  if(airMode!=0)sky=floorLight*layer.a+point*direct+diffuse;
  else if(diagnostic==4)sky=foreground*front*(1.-layer.a);
#endif
  #endif
  gl_FragColor=sRGBTransferOETF(vec4(sky,1.));
  #ifdef OPTIMIZATION_STUDY
  if(diagnostic==10)gl_FragColor=saturated(gl_FragColor);
  #endif
}

// In weather the initial sky omits the comet. Resolve it once against
// the reconstructed local background, including open-ray early returns.
#ifdef COMET_WEATHER
void main(){
  vec3 d=normalize(ray);
  float angularPixel=max(length(dFdx(d)),length(dFdy(d)));
  compositeWeather();
  gl_FragColor.rgb=weatherComet(gl_FragColor.rgb,d,angularPixel,cometCloudT);
}
#endif
`,pe=`// The footprint is identical on both sides. Alpha is always reconstructed
// with the original four hardware-filtered taps, including on RGBA8.
vec4 reconstruct(sampler2D tex,vec2 uv,float radius){
  vec2 r=vec2(radius)/vec2(textureSize(tex,0));
  return .25*(textureLod(tex,uv+r,0.)+textureLod(tex,uv-r,0.)+
    textureLod(tex,uv+vec2(-r.x,r.y),0.)+textureLod(tex,uv+vec2(r.x,-r.y),0.));
}

#ifdef RECONSTRUCTION_STUDY
vec3 decodeTexel(sampler2D tex,ivec2 at,ivec2 last){
  vec3 encoded=texelFetch(tex,clamp(at,ivec2(0),last),0).rgb;
  return encoded*encoded;
}

// Decoding the output of textureLod would still blend four square roots.
// Decode each neighbor first, matching the texture's clamp-to-edge rule.
vec3 decodedBilinear(sampler2D tex,vec2 p,ivec2 last){
  ivec2 at=ivec2(floor(p));
  vec2 f=fract(p);
  vec3 lo=mix(decodeTexel(tex,at,last),decodeTexel(tex,at+ivec2(1,0),last),f.x);
  vec3 hi=mix(decodeTexel(tex,at+ivec2(0,1),last),decodeTexel(tex,at+ivec2(1),last),f.x);
  return mix(lo,hi,f.y);
}

vec4 filteredLayer(sampler2D tex,vec2 uv,float radius,int method){
  vec4 layer=reconstruct(tex,uv,radius);
  if(method==0)layer.rgb*=layer.rgb;
  if(method==2){
    ivec2 size=textureSize(tex,0),last=size-1;
    vec2 p=uv*vec2(size)-.5;
    vec2 r=vec2(radius),other=vec2(-radius,radius);
    layer.rgb=.25*(decodedBilinear(tex,p+r,last)+decodedBilinear(tex,p-r,last)+
      decodedBilinear(tex,p+other,last)+decodedBilinear(tex,p-other,last));
  }
  return layer;
}
#endif
`,Y=`// C.5.4.4a only. RGB already carries opacity. Alpha stores remaining
// transmission. Every operation below uses the same convex weights for
// all four channels. Never filter the sky, a sharp source or a prior frame.
#if defined(PROFILE_SOLO) || defined(PROFILE_FILTER)
const int spatialView=0;
#else
uniform int spatialView;
#endif
uniform vec4 spatialLeft,spatialRight; // method, strength, sensitivity, reserved

vec4 cloudTap(sampler2D tex,vec2 uv,int encoding){
  vec4 tap=textureLod(tex,uv,0.);
  if(encoding==2){
    ivec2 size=textureSize(tex,0);
    tap.rgb=decodedBilinear(tex,uv*vec2(size)-.5,size-1);
  }
  return tap;
}
float separation(vec4 a,vec4 b){
  vec4 diff=abs(a-b);
  return max(diff.a,dot(diff.rgb,vec3(.213,.715,.072)));
}
float affinity(vec4 a,vec4 b,float t,float scale){
  float delta=scale*max(abs(a.a-t),.4*separation(a,b));
  return 1./(1.+delta*delta);
}
vec4 spatialLayer(sampler2D tex,vec2 uv,float radius,int encoding,vec4 settings,vec3 direction,
                  out vec2 guide){
  guide=vec2(0.);
  vec2 size=vec2(textureSize(tex,0));
  if(spatialView==1||spatialView==5){
    vec4 raw=texelFetch(tex,min(ivec2(uv*size),ivec2(size)-1),0);
    if(encoding==2)raw.rgb*=raw.rgb;
    return raw;
  }
  int filterId=int(settings.x);
  if((filterId==0||settings.y==0.) && spatialView!=4)
    return filteredLayer(tex,uv,radius,encoding);
  vec2 r=radius/size;
  vec4 a=cloudTap(tex,uv+r,encoding),b=cloudTap(tex,uv-r,encoding);
  vec4 c=cloudTap(tex,uv+vec2(-r.x,r.y),encoding);
  vec4 e=cloudTap(tex,uv+vec2(r.x,-r.y),encoding);
  vec4 base=.25*(a+b+c+e);
  float low=min(min(a.a,b.a),min(c.a,e.a));
  float high=max(max(a.a,b.a),max(c.a,e.a));
  guide.x=high-low;
  if(spatialView==4||filterId==0||settings.y==0.)return base;
  float change=max(high-low,max(separation(a,b),separation(c,e)));
  float threshold=mix(.32,.035,settings.z);
  if(change==0.)return base;
  if(filterId==1){
    // A broad, balanced cross reduces independent sampling error. Fade
    // back to the inner footprint on a coherent edge. Opposite-corner
    // disagreement is evidence of noise rather than a consistent slope.
    float slope=max(separation(a+c,b+e),separation(a+e,b+c))*.5;
    float noise=.5*separation(a+b,c+e);
    float edge=smoothstep(.35*threshold,2.*threshold,max(0.,slope-noise));
    vec2 crossRadius=2.45*r;
    vec2 x=vec2(crossRadius.x,0.),y=vec2(0.,crossRadius.y);
    vec4 wide=.25*(cloudTap(tex,uv+x,encoding)+cloudTap(tex,uv-x,encoding)+
                   cloudTap(tex,uv+y,encoding)+cloudTap(tex,uv-y,encoding));
    float varied=smoothstep(0.,.04,change);
    return mix(base,wide,settings.y*varied*mix(.68,.22,edge));
  }
  #if defined(PROFILE_FILTER) || defined(PROFILE_SOLO)
  return base;
  #else
  vec4 center=cloudTap(tex,uv,encoding);
  low=min(low,center.a);
  high=max(high,center.a);
  float edge=smoothstep(.15*threshold,threshold,max(change,high-low));
  float t=center.a;
  if(filterId==3 && high-low>threshold){
    // Only a material transition earns a short independent trace. Its
    // transmission guides the weights, never replaces the sharp beam.
    guide.y=settings.y*smoothstep(threshold,threshold+.25,high-low);
    float target=beamAt(direction,1e5,32);
    t=mix(t,clamp(target,low,high),guide.y);
  }
  float scale=mix(3.,18.,settings.z);
  float wc=2.*affinity(center,center,t,scale);
  vec4 w=vec4(affinity(a,center,t,scale),affinity(b,center,t,scale),
              affinity(c,center,t,scale),affinity(e,center,t,scale));
  vec4 filtered=(wc*center+w.x*a+w.y*b+w.z*c+w.w*e)/(wc+dot(w,vec4(1.)));
  return mix(base,filtered,settings.y*edge);
  #endif
}
`,me={linear:0,adaptive:1,edge:2,refine:3},X={screen:0,midpoint:1,blue:2,direction:3},he={source:0,luminous:1,radiant:2},ge={final:0,raw:1,rendered:2,error:3,edges:4,pattern:5,refined:6,saturation:7,transmission:8},_e=[640,512,448,384,320],Z=64;function ve(){let e=4096,t=new Uint8Array(e),n=new Int32Array(e),r=[];for(let e=-5;e<=5;e++)for(let t=-5;t<=5;t++)r.push([t,e,Math.round(65536*Math.exp(-(t*t+e*e)/4.5))]);function i(e,i){let a=e%Z,o=Math.floor(e/Z);t[e]=Number(i);let s=i?1:-1;for(let[e,t,i]of r){let r=(a+e&63)+Z*(o+t&63);n[r]=n[r]+s*i}}function a(r){let i=-1,a=-1/0;for(let o=0;o<e;o++){if(t[o]!==Number(r))continue;let e=r?n[o]:-n[o];e>a&&(i=o,a=e)}return i}let o=872141,s=0;for(;s<e/2;){o=Math.imul(1664525,o)+0x3c6ef35f>>>0;let e=o>>>20;t[e]||(i(e,!0),s++)}for(let t=0;t<e;t++){let e=a(!0);i(e,!1);let t=a(!1);if(n[t]>=n[e]){i(e,!0);break}i(t,!0)}let c=t.slice(),l=n.slice(),u=new Uint8Array(e);for(let t=e/2-1;t>=0;t--){let e=a(!0);u[e]=t>>4,i(e,!1)}t.set(c),n.set(l);for(let t=e/2;t<e;t++){let e=a(!1);u[e]=t>>4,i(e,!0)}return u}function ye(e,t,n){return e.footprint===`texel`?n:n*t/512}function be(){let e={blueRanks:{value:null},jitterScale:{value:1},placementId:{value:0},spatialView:{value:0},spatialLeft:{value:new h},spatialRight:{value:new h},solarProfiles:{value:new y}},n;function i(){e.blueRanks.value?.dispose(),e.blueRanks.value=null}function a(a,o){e.spatialView.value=a?ge[a.view]:0;let s=a?.pair;if(s?.some((e,t)=>(t===0||o)&&e.pattern===`blue`&&e.jitter>0)){if(!e.blueRanks.value){n??=ve();let i=new m(n,Z,Z,t);i.magFilter=i.minFilter=r,i.needsUpdate=!0,e.blueRanks.value=i}}else i();for(let t of[0,1]){let n=s?.[t],r=t?e.spatialRight:e.spatialLeft;if(n){if(!_e.includes(n.width)||![n.strength,n.sensitivity,n.jitter].every(e=>e>=0&&e<=100)||!Object.hasOwn(X,n.pattern)||!Object.hasOwn(me,n.filter)||!Object.hasOwn(he,n.glow)||![`angular`,`texel`].includes(n.footprint))throw RangeError(`Invalid spatial choice`);r.value.set(me[n.filter],n.strength*.01,n.sensitivity*.01,0)}else r.value.set(0,0,0,0);e.solarProfiles.value.setComponent(t,n?he[n.glow]:0)}}function o(t){e.placementId.value=t?X[t.pattern]:0,e.jitterScale.value=t?t.pattern===`midpoint`?0:t.jitter*.01:1}return{uniforms:e,prepare:a,select:o,release:i,get bytes(){return e.blueRanks.value?4096:0}}}var xe={final:0,weight:1,rejected:2,difference:3,rendered:0,transmission:0};function Se(e){return e===`camera`||e===`sequence`||e===`wind`}function Ce(e,t){let n=e=>({reason:e,weight:0,dt:0,duplicate:!1});if(!(t.strength>=0&&t.strength<=85&&Number.isFinite(t.utc)))throw RangeError(`Invalid temporal sample`);if(!Se(t.profile))return n(`Independent`);if(t.mode===`paused`)return n(`Paused`);if(t.mode===`fast`)return n(`Fast playback`);if(t.strength===0)return n(`Disabled`);if(t.transient)return n(`Transient light`);if(!e||e.transient||e.key!==t.key||e.mode!==t.mode||e.profile!==t.profile||e.strength!==t.strength)return n(`Fresh`);let r=t.utc-e.utc;if(r<0||r>80)return n(`Time jump`);if(r===0&&e.projection.equals(t.projection))return{...n(`Stationary`),duplicate:t.mode===`track`&&t.step===e.step};if(e.rotation.angleTo(t.rotation)>.16*t.fov*Math.PI/180||Math.max(e.fov/t.fov,t.fov/e.fov)>1.12)return n(`Rapid motion`);let i=t.strength*.01*Math.exp(-Math.max(0,r-1e3/60)/54);return{reason:t.profile===`wind`?`Wind`:t.profile===`sequence`?`Sequence`:`Reprojecting`,weight:i,dt:r/1e3,duplicate:!1}}function we(e,t){let n=e.heading*Math.PI/180,r=e.speed*.001*t;return[r*Math.sin(n),-r*Math.cos(n)]}function Te(){return{previousCloud:{value:null},previousClip:{value:new a},previousLimits:{value:new y},temporalWeight:{value:0},temporalOffset:{value:new y},temporalWind:{value:new h},temporalMoving:{value:!1},temporalMap:{value:0},showHistory:{value:!1}}}function Ee(e,t,n,r,i,a,o,s){let{weight:c,dt:l}=r;if(e.previousCloud.value=c?i:null,e.temporalWeight.value=c,e.temporalMoving.value=l>0,e.previousLimits.value.set(o,s),t&&c&&e.previousClip.value.copy(t.projection),e.temporalOffset.value.set(0,0),e.temporalWind.value.set(0,0,0,0),c&&l>0){if(n.profile===`sequence`&&(a.low.speed>0||a.low.evolution>0)){let t=(n.utc-a.epochMs)%2e3*Math.PI/1e3;e.temporalOffset.value.set(Math.cos(t),Math.sin(t))}if(n.profile===`wind`){let t=e=>a.regions.some(t=>t.deck===e&&!t.drift)?[0,0]:we(a[e],l);e.temporalWind.value.set(...t(`low`),...t(`high`))}}}var De=`// Single previous diffuse cloud image. The camera has no translation.
// Alpha is transmission, RGB is premultiplied cloud + foreground light.
uniform sampler2D previousCloud;
uniform mat4 previousClip;
uniform vec2 previousLimits;
uniform float temporalWeight;
uniform vec4 temporalWind;
uniform bool temporalMoving;
uniform int temporalMap;

vec4 readCloud(vec2 uv,vec2 size){
  if(storeLinear)return textureLod(previousCloud,uv,0.);
  // Decode each byte texel before interpolation, including across a
  // translucent edge. Transmission is linear on both formats.
  vec2 p=uv*size-.5;
  ivec2 i=ivec2(floor(p)),end=ivec2(size)-1;
  vec2 f=fract(p);
  vec4 v=vec4(0.);
  for(int k=0;k<4;k++){
    ivec2 o=ivec2(k&1,k>>1);
    vec4 q=texelFetch(previousCloud,clamp(i+o,ivec2(0),end),0);
    vec2 w=mix(1.-f,f,vec2(o));
    v+=w.x*w.y*vec4(q.rgb*q.rgb,q.a);
  }
  return v;
}

float maximumChannel(vec4 v){return max(max(v.r,v.g),max(v.b,v.a));}

float reuseCloud(vec3 d,float lowBeam,vec4 fresh,out vec4 old){
  old=fresh;
  if(temporalWeight<=0.||fresh.a>=.9999)return 0.;
  float low=1.-lowBeam,high=lowBeam-fresh.a;
  // Moving decks share one image. Avoid assigning a common velocity
  // where both contribute appreciably, even on the camera-only trial.
  if(temporalMoving && min(low,high)>.025)return 0.;
  // Retain the independent full-resolution disk and compact source glow.
  if((sunRadius>0. && distance(d,sun)<.06)||
     (moonRadius>0. && distance(d,moon)<.03))return 0.;
  vec3 prior=d;
  vec2 drift=low>=high?temporalWind.xy:temporalWind.zw;
  if(dot(drift,drift)>0.){
    vec4 l=low>=high?decks[0]:decks[1];
    float km=distanceToLayer(l.z+.5*l.w,d.y);
    prior.xz-=drift/max(km,.001);
  }
  vec4 clip=previousClip*vec4(prior,0.);
  if(clip.w<=0.)return 0.;
  vec2 uv=.5+.5*clip.xy/clip.w;
  vec2 size=vec2(textureSize(previousCloud,0)),pixel=uv*size;
  if(dot(drift,drift)>0.){
    vec4 still=previousClip*vec4(d,0.);
    if(still.w<=0. || length((uv-.5-.5*still.xy/still.w)*size)>1.5)return 0.;
  }
  // Every bilinear neighbor must be backed by the previous scissor.
  if(pixel.x<previousLimits.x+.5||pixel.x>previousLimits.y-.5||
     pixel.y<.5||pixel.y>size.y-.5)return 0.;
  old=readCloud(uv,size);
  if(old.a>=.9999)return 0.;
  vec4 delta=abs(old-fresh);
  float opacity=1.-smoothstep(.04,.28,delta.a);
  float color=1.-smoothstep(.025,.18,maximumChannel(vec4(delta.rgb,0.)));
  return temporalWeight*opacity*color;
}

vec4 resolveCloud(vec3 d,float lowBeam,vec4 fresh){
  vec4 old;
  float weight=reuseCloud(d,lowBeam,fresh,old);
  vec4 result=mix(fresh,old,weight);
  if(temporalMap!=0){
    float value=temporalMap==1?weight:temporalMap==2?(weight>0.?0.:1.):
        min(1.,10.*maximumChannel(abs(result-fresh)));
    return vec4(vec3(value),1.);
  }
  if(!storeLinear)result.rgb=sqrt(max(vec3(0.),result.rgb));
  return result;
}
`;function Oe(e,t){return e===`encoded`?0:t?1:2}var ke={light:{cap:420,steps:12,shadows:1,group:6,radius:.73},standard:{cap:512,steps:18,shadows:1,group:6,radius:.73},fine:{cap:1152,steps:36,shadows:3,group:3,radius:.73},reference:{cap:1280,steps:80,shadows:5,group:1,radius:.73}},Ae=`// A finite version of the Phase B dome integral. Use the same local vertical,
// species, Earth shadow, segment weights and column lookup as the full ray.
// The probe can isolate single scattering before any display response.
uniform sampler2D indirect;
vec3 fillAt(float height,float up){
  vec2 coord=texelUV(vec2(.5+.5*sign(up)*sqrt(abs(up)),sqrt(.01*height)),textureSize(indirect,0));
  return unpackLight(textureLod(indirect,coord,0.).rgb);
}

void airSegment(float up,float km,float sourceUp,float cosine,int steps,bool illuminated,
                bool multiple,out vec3 pass,out vec3 added){
  float b=groundRadius*up,last=0.;
  pass=vec3(1.);
  added=vec3(0.);
  for(int i=1;i<=steps;i++){
    float t=float(i)/float(steps);
    float end=km*t*t,s=.5*(last+end);
    float h=heightOnRay(s*(2.*b+s));
    vec3 ds=airDensity(h)*(end-last);
    vec3 loss=extinctionRGB(ds);
    if(illuminated){
      float mu=clamp((groundRadius*sourceUp+cosine*s)/(groundRadius+h),-1.,1.);
      vec3 light=incidentLight(h,mu)*scatterSource(ds,cosine);
      if(multiple)light+=fillAt(h,mu)*(molecular*ds.x+singleAlbedo*aerosol*ds.y);
      added+=pass*segmentWeight(loss)*light;
    }
    pass*=exp(-loss);
    last=end;
  }
}
`,Q=`// Low layer light paths, in km. Clip at the spherical boundary, or at a
// finite search radius for grazing beams. More samples near the receiver.
float pathDepth(vec2 xz,float level,vec3 src,float up,int taps,float reach){
  vec4 l=decks[0];
  float h=l.z+level*l.w;
  float r=siteRadius+h, b=up*r;
  // Evaluate the remaining thickness directly. Subtracting two absolute
  // altitudes at the top slice can produce a small negative chord.
  float dh=(1.-level)*l.w;
  float top=dh*(2.*r+dh);
  float bottom=level*l.w*(2.*r-level*l.w);
  float root=sqrt(max(0.,b*b+top));
  float span=min(reach,b>=0.?top/max(.0001,root+b):root-b);
  if(b<0. && b*b>bottom)span=min(span,bottom/max(.0001,-b+sqrt(b*b-bottom)));
  float last=0.,tau=0.;
  for(int i=1;i<=taps;i++){
    float u=float(i)/float(taps);
    float end=span*u*u,s=.5*(end+last);
    float delta=s*(2.*b+s);
    float z=level+delta/((sqrt(r*r+delta)+r)*l.w);
    tau+=density(0,xz+src.xz*s,clamp(z,0.,1.))*(end-last);
    last=end;
  }
  return tau*l.y/l.w;
}

// Atlas layout: twelve altitudes in four columns. Level 0 and 1 sit at
// slice centers. The extra border used during lookup stays within a slice.
uniform float gridRadius;
const vec2 tiles=vec2(4.,3.);
const float lastSlice=11.;
`,je=`uniform float sliceSize;
float trace(vec3 src,vec3 p,float h,float level){
  float up=(siteRadius*src.y+dot(src,p))/(siteRadius+h);
  if(up<-.06)return 0.;
  return pathDepth(p.xz,level,src,up,7,16.);
}

void main(){
  vec2 cell=gl_FragCoord.xy/sliceSize;
  float level=dot(floor(cell),vec2(1.,tiles.x))/lastSlice;
  vec2 xz=(2.*fract(cell)-1.)*gridRadius;
  float h=decks[0].z+level*decks[0].w;
  float r=siteRadius+h;
  vec3 p=vec3(xz.x,h-dot(xz,xz)/(r+sqrt(r*r-dot(xz,xz))),xz.y);
  vec2 depth=vec2(0.);
  if(sunRadius>0.)depth.x=trace(sun,p,h,level);
  if(moonRadius>0. && moon.y>0. && sun.y<.04)depth.y=trace(moon,p,h,level);
  // Square root encoding gives the byte fallback precision in thin areas.
  gl_FragColor=vec4(sqrt(clamp(depth/24.,0.,1.)),0.,1.);
}
`,Me=`uniform vec4 tuning; // angular response, fill, shadow softness, penetration
uniform sampler2D shadowGrid;
uniform bool gridActive;
uniform vec3 nearAir;

vec2 sliceDepth(vec2 uv,float slice){
  vec2 cell=vec2(mod(slice,tiles.x),floor(slice/tiles.x));
  vec2 z=textureLod(shadowGrid,(cell+uv)/tiles,0.).rg;
  return z*z*24.;
}

float lowShadow(vec3 p,float level,vec3 src,float up,bool isMoon){
  float contact=localMass*decks[0].y*min(.55,(1.-level)/max(.15,up));
  #if defined(OPTIMIZATION_STUDY) && LIGHT_TRIAL == 1
  return mix(pathDepth(p.xz,level,src,up,shadows+3,12.),contact,.12);
  #elif defined(OPTIMIZATION_STUDY) && LIGHT_TRIAL == 2
  // Move continuously toward local extinction for distant, opaque
  // material. Protect thin edges and forward-scattering directions.
  float rim=smoothstep(.84,.98,dot(normalize(p),src));
  float farBank=smoothstep(6.,23.,length(p));
  float reduced=smoothstep(1.4,4.8,contact+1.6*farBank)*(1.-rim);
  if(reduced>=1.)return contact;
  float estimate=pathDepth(p.xz,level,src,up,shadows+3,12.);
  return mix(mix(estimate,contact,.12),contact,reduced);
  #else
  vec2 uv=p.xz*(.5/gridRadius)+.5;
  float radius=2.*max(abs(uv.x-.5),abs(uv.y-.5));
  float blend=gridActive && lightModel>=2 ? 1.-smoothstep(.76,.98,radius):0.;
  float broad=0.;
  if(blend>0.){
    vec2 margin=.5*tiles/vec2(textureSize(shadowGrid,0));
    uv=clamp(uv,margin,1.-margin);
    float z=level*lastSlice,n=min(floor(z),lastSlice-1.);
    vec2 depth=mix(sliceDepth(uv,n),sliceDepth(uv,n+1.),z-n);
    broad=isMoon?depth.y:depth.x;
  }
  // B uses only the broad field inside the grid. C restores shadow detail
  // around the sample. Both fade to the same local estimate at long range.
  if(lightModel==2 && blend>=1.)return broad;
  int count=shadows+3;
  #if defined(OPTIMIZATION_STUDY) && LIGHT_TRIAL == 4
  // Use the atlas for the long path and two close taps for relief. In
  // the small border band, fade to the regular path without a hard seam.
  if(blend>0.){
    float nearDepth=pathDepth(p.xz,level,src,up,2,min(1.25,decks[0].w));
    float local=mix(nearDepth,contact,.18);
    float estimate=mix(broad,local,.36);
    if(blend>=1.)return estimate;
    return mix(mix(pathDepth(p.xz,level,src,up,count,12.),contact,.12),estimate,blend);
  }
  #endif
  float path=pathDepth(p.xz,level,src,up,count,12.);
  float detail=mix(path,contact,.12);
  return mix(detail,broad,blend*(lightModel==3?.46:1.));
  #endif
}

// Scattering within the ice sheet and interception by ice above a lower
// sample. Measure the angle at the sheet rather than at the observer.
float iceDepth(vec3 p,float h,vec3 src,float up,int k){
  vec4 ice=decks[1];
  if(ice.y==0.)return 0.;
  float r=siteRadius+h;
  float dh=ice.z+.5*ice.w-h;
  float b=r*up,c=dh*(2.*r+dh);
  float mu=sqrt(max(0.,b*b+c))/(r+dh);
  float t=k==1?.22*ice.w/max(.17,abs(up)):sqrt(max(0.,b*b+c))-b;
  float rho=density(1,p.xz+src.xz*t,.5);
  return ice.y*(k==1?.5*mix(localMass,rho,.44):rho)/max(.12,mu);
}

void illuminate(vec3 p,float h,vec3 d,int k,float level,bool isMoon,
                inout vec3 direct,inout vec3 diffuse,inout float shadow){
  vec3 src=isMoon?moon:sun;
  float up=(siteRadius*src.y+dot(src,p))/(siteRadius+h);
  vec3 incoming=incidentLight(h,up);
  if(max(incoming.r,incoming.b)<.0001)return;
  #ifdef OPTIMIZATION_STUDY
  available+=incoming*(isMoon?lunar:1.);
  #endif
  float depth=iceDepth(p,h,src,up,k);
  if(k==0)depth+=lowShadow(p,level,src,up,isMoon);
  float tau=depth*mix(1.48,.52,tuning.z*.5);
  #ifdef OPTIMIZATION_STUDY
  maxDepth=max(maxDepth,tau);
  #endif
  float open=exp(-tau);
  shadow=max(shadow,1.-open);
  // Thin edges scatter strongly forward. Deeper contributions are
  // broader. Reduce angular contrast as light penetrates the interior.
  float thin=exp(-.65*localMass*decks[k].y);
  #if defined(OPTIMIZATION_STUDY) && (LIGHT_TRIAL==1 || LIGHT_TRIAL==2 || LIGHT_TRIAL==4)
  vec2 phase=cachedPhase(d,isMoon);
  float forward=phase.x,back=phase.y;
  #else
  float c=clamp(dot(d,src),-1.,1.);
  float forward=.054*phaseGlow(c,.79)+.13*phaseGlow(c,.48);
  float back=.26*phaseGlow(c,-.27);
  #endif
  float angular=mix(.32,back,.88)+.11+forward*tuning.x*(.65+.48*thin);
  float spread=exp(-.37*tau);
  float bounce=.40*spread+.17*exp(-.155*tau);
  vec3 power=isMoon?lunar*vec3(.072,.097,.146):
      mix(vec3(1.65,1.38,1.18),vec3(1.63,1.59,1.56),smoothstep(-.03,.23,up));
  direct+=incoming*power*angular*open;
  diffuse+=incoming*power*tuning.w*bounce*(.78+.28*thin);
}

vec3 advancedLight(vec3 p,vec3 d,int k,float level){
  vec4 l=decks[k];
  float h=l.z+level*l.w;
  float up=(siteRadius*sun.y+dot(sun,p))/(siteRadius+h);
  // Visible sky above the local cloud. Keep the probes in world space so
  // shading follows advancing formations, including hand-placed clouds.
  float mass=localMass;
  if(k==0){
    float z=mix(level,1.,.31);
    vec2 w=vec2(.16,.09)*l.w;
    #ifdef ARTISTIC_BANK
    if(shapeModel==5){
      // A wider view of the sky above low folds. The two existing fill
      // probes converge toward the top and follow the shared volume.
      w*=1.+.86*(1.-level);
      z=mix(level,1.,.42);
    }
    #endif
    #if defined(OPTIMIZATION_STUDY) && LIGHT_TRIAL==2
    float detail=1.-smoothstep(5.,20.,length(p));
    if(detail>0.)mass=mix(mass,.42*mass+.29*(density(k,p.xz+w,z)+density(k,p.xz-w,z)),detail);
    #else
    mass=.42*mass+.29*(density(k,p.xz+w,z)+density(k,p.xz-w,z));
    #endif
  }
  float openness=exp(-mass*l.y*(1.-level)*.23);
  float skyFill=.12+.34*level+.62*openness;
  vec3 diffuse=ambient*(.70+.24*openness+.2*(1.-level));
  vec3 direct=vec3(0.);
  float shadow=0.;
  if(airLit && sun.y>-.21){
    vec3 skyLight=fillAt(h,up);
    // Below the horizon, let the indirect table carry the dusk gradient.
    diffuse+=skyFill*(vec3(.19,.31,.52)*daylight+skyLight*2.6);
    diffuse+=vec3(.037,.035,.033)*daylight*(1.-level);
    illuminate(p,h,d,k,level,false,direct,diffuse,shadow);
  }
  if(airLit && lunar>.0001){
    diffuse+=lunar*vec3(.013,.022,.045)*skyFill;
    illuminate(p,h,d,k,level,true,direct,diffuse,shadow);
  }
  #ifdef D2_INTERACTION
  vec3 flash=vec3(0.);
  if(weatherLit) {
    // The flash grid describes broad incident light. Resolve shielding
    // inside each billow with the same local probes as the steady fill.
    // The march applies outgoing opacity once, independent of this gain.
    flash=bankFlash*mix(.76,1.29,openness);
    // Redistribute the broad sky response. Local incident probes still
    // decide whether the illuminated side of a bank sees a disk.
    float visibility=mix(cloudLight.y,cloudLight.x,daylight);
    float cover=1.-visibility;
    float lightLevel=clamp(daylight+lunar,0.,1.);
    diffuse*=1.-lightLevel*cover*.18*(1.-level);
    float rim=pow(max(0.,dot(d,daylight>.5?sun:moon)),38.);
    direct*=1.+rim*(.26*openness-.20*(1.-openness));
    diffuse+=vec3(.012,.019,.037)*lunar*rim*openness;
  }
  #endif
  diffuse*=tuning.y;
  #ifdef ARTISTIC_BANK
  if(k==0 && shapeModel==5){
    // Modulate bounced light only. Keep the soft underside tied to the
    // same drifting billows as the cloud edges, even during a long seek.
    float base=(1.-smoothstep(.12,.76,level))*(1.-smoothstep(7.,24.,length(p)));
    if(base>0.){
      vec3 q=vec3(p.xz*form[0].y+(level-.14)*shapeRoll.zw,.56*level)*.47;
      float broad=textureLod(billows,q+offsets[3],0.).r*artisticGain-.5;
      float fold=textureLod(billows,q*3.81+offsets[4],0.).r*artisticGain-.5;
      // Keep deep interiors cool. Thin edges retain their incident light.
      float core=daylight*(1.-openness);
      float relief=clamp(.79+.32*openness-.25*core-.60*broad-.18*fold,.39,1.18);
      #ifdef D2_INTERACTION
      if(weatherLit && burstScale>0.){
        // Sharpen only the transient component. Both octaves move with
        // the bank, so a replay has no frame history or screen-space grain.
        float folds=clamp(1.-.72*broad-.68*fold,.45,1.5);
        flash*=mix(1.,folds,base);
      }
      #endif
      // Blend a fifth of the way back to unmodulated fill in dense
      // interiors only. Keep the wider probes, thin rims and direct beam.
      float strength=base*(1.-.20*smoothstep(.25,.85,1.-openness));
      vec3 modulation=mix(vec3(1.),vec3(.98,1.,1.035)*relief,strength);
      diffuse*=modulation;
      #ifdef D2_INTERACTION
      flash*=modulation;
      #endif
    }
  }
  #endif
  #ifdef D2_INTERACTION
  diffuse+=flash*tuning.y;
  #endif
  #ifdef OPTIMIZATION_STUDY
  blocked=shadow;
  if(diagnostic==7)return available;
  if(diagnostic==8)return vec3(min(1.,maxDepth/8.));
  #endif
  if(diagnostic==3)return vec3(shadow);
  return diagnostic==1?direct:diagnostic==2?diffuse:direct+diffuse;
}

// Both new treatments work at each occupied group's distance. Only
// diffuse air belongs in front of the cloud. Disks, stars and meteors
// remain in the full-resolution background and get one direct beam.
vec3 interveningAir(vec3 d,float s,float h,vec3 source){
  vec4 sky=skyAt(d);
  float alt=altitudeFraction(d.y),haze=1.-exp(-.45*lossAt(d.y));
  vec3 night=nightAir(sky,alt,haze);
  vec3 oldSun=solarAir(d,alt,haze,smoothstep(-.095,.148,sun.y));
  vec3 air=sRGBTransferEOTF(vec4(clearAirColor(d,sky,night,oldSun),1.)).rgb;
  vec3 pass,veil;
  if(airModel==1){
    float tau=nearAir.x*(1.-exp(-h/8.))+nearAir.y*(1.-exp(-h/nearAir.z));
    pass=vec3(exp(-tau*s/max(h,.001)));
    veil=air*(1.-pass);
  }else{
    // Scale the finite diffuse integral to the Phase B sky response.
    // A weak source carries little directional information. Preserve
    // empirical night and twilight brightness as the tables fade out.
    bool solar=airLit && sun.y>-.21 && sky.b>0.;
    bool moonlit=airLit && lunar>.0001 && sky.g>0.;
    vec3 added;
    int steps=shadows>=5?18:7;
    #ifdef OPTIMIZATION_STUDY
    airWork+=float(steps)*(moonlit?2.:1.);
    #endif
    // Contributions overlap at dusk. Cross-fade with the sky fractions
    // instead of switching the dominant source at a single time.
    airSegment(d.y,s,sun.y,dot(d,sun),steps,solar,true,pass,added);
    vec3 fraction=1.-pass;
    if(solar){
      vec3 dome=fromDome(solarView,d,sun);
      vec3 share=clamp(added/max(dome,vec3(1.e-7)),0.,1.);
      float amount=sky.b*smoothstep(-.12,.025,sun.y);
      fraction+=(share-(1.-pass))*amount*smoothstep(vec3(0.),vec3(.0005),dome);
    }
    if(moonlit){
      vec3 unused;
      airSegment(d.y,s,moon.y,dot(d,moon),steps,true,true,unused,added);
      vec3 dome=fromDome(lunarView,d,moon);
      vec3 share=clamp(added/max(dome,vec3(1.e-7)),0.,1.);
      fraction+=(share-(1.-pass))*sky.g*smoothstep(vec3(0.),vec3(.0005),dome);
    }
    veil=air*clamp(fraction,0.,1.);
  }
  #ifdef OPTIMIZATION_STUDY
  if(diagnostic==9)return pass;
  #endif
  if(diagnostic==4)return veil;
  if(lightModel==0)return source*pass+veil;
  // Transfer the empirical air colour to the same exposure domain as the
  // advanced light estimate before the shared response at the end of the ray.
  return source*pass-log(max(vec3(.0001),1.-veil));
}

vec3 studyGroup(vec3 d,float s,int k,float level){
  if(diagnostic==5)return vec3(s);
  #ifdef OPTIMIZATION_STUDY
  lightWork+=1.;
  available=vec3(0.);
  maxDepth=0.;
  #endif
  vec3 source=lightModel==0?shadeCloud(d*s,d,k,level):advancedLight(d*s,d,k,level);
  // Inspect illumination at the cloud, before any foreground air.
  if((diagnostic>=1&&diagnostic<=3)||airModel==0)return source;
  #ifdef OPTIMIZATION_STUDY
  if(diagnostic==7||diagnostic==8)return source;
  #if AIR_TRIAL>=1 && AIR_TRIAL<=3
  return sharedAir(d,s,source,lunar,airLit,shadows>=5?18:7);
  #endif
  #endif
  return interveningAir(d,s,decks[k].z+level*decks[k].w,source);
}
`,Ne={existing:0,analytical:1,spatial:2,hybrid:3},Pe={existing:0,distance:1,transport:2},Fe={final:0,direct:1,indirect:2,shadow:3,air:4,distance:5,transmission:6},Ie=96;function Le(e){let t,n=``,r=0,i=!1,a={shadowGrid:{value:null},sliceSize:{value:Ie},gridRadius:{value:14}};function o(){i=!1,t?.dispose(),t=void 0,a.shadowGrid.value=null,n=``}function s(){let n=e.extensions.has(`EXT_color_buffer_float`);for(let r of n?[!0,!1]:[!1]){let n=new l(384,288,{depthBuffer:!1,format:r?b:d,type:r?g:u});try{ce(e,n),t=n;return}catch(t){if(e.setRenderTarget(null),n.dispose(),e.getContext().isContextLost())throw t}}i=!0}function c(c,l,u){i||(t&&!e.properties.has(t)&&o(),t||s(),t&&(l||n!==c)&&(ce(e,t),u(),a.shadowGrid.value=t.texture,n=c,r++))}return{uniforms:a,release:o,prepare:c,get stats(){return{atlas:t?t.texture.type===1016?`RG16F`:`RGBA8`:i?`Unavailable`:`Off`,atlasBytes:t?t.width*t.height*4:0,rebuilds:r}}}}function Re(){let e={shapeModel:{value:0},shapeLow:{value:new h},shapeEdge:{value:new _},shapeIce:{value:new h},shapeMotion:{value:new _},shapeOffset:{value:Array.from({length:4},()=>new _)},shapeLocal:{value:Array.from({length:8},()=>new _)},shapeCells:{value:new h},shapeRoll:{value:new h},shapeCycle:{value:new _}};function t(t){let{shape:n}=t.low,{shape:r}=t.high;if(!n||!r)return;let i=n.cfg,a=r.cfg;e.shapeModel.value=n.model,e.shapeLow.value.set(i.development,i.clustering,i.variation,i.erosion),e.shapeEdge.value.set(i.lifecycle,i.shear,n.fineScale),e.shapeIce.value.set(a.length,a.curvature,a.definition,r.iceScale),e.shapeMotion.value.set(a.shear,a.variation,a.lifecycle),e.shapeCells.value.set(n.cells[0],n.cells[1],n.cellScale,0),e.shapeRoll.value.set(n.rollX,n.rollZ,n.leanX,n.leanZ),e.shapeCycle.value.set(n.age,n.youth,r.age);let o=0;for(let[n,r]of[t.low,t.high].entries()){e.shapeOffset.value[2*n].fromArray(r.shape.body),e.shapeOffset.value[2*n+1].fromArray(r.shape.detail);for(let t of r.regions)e.shapeLocal.value[o++].fromArray(w(t.seed))}}return{uniforms:e,load:t}}function ze(e){let t=0;for(let n=0;n<512;n++)for(let r=0;r<512;r++){let i=4*(r+n*512),a=4*((r+1&511)+n*512),o=4*(r+(n+1&511)*512);for(let n=0;n<2;n++)t=Math.max(t,Math.abs(e[i+n]-e[a+n]),Math.abs(e[i+n]-e[o+n]))}let n=[],r=0;for(let t=256;t>=1;t/=2){let i=n.at(-1)?.data??e,a=n.length?1:4,o=2*t*a,s=new Uint8Array(t*t);for(let e=0;e<t;e++)for(let n=0;n<t;n++){let r=2*(n*a+e*o);s[e*t+n]=Math.max(i[r],i[r+a],i[r+o],i[r+o+a])}n.push({data:s,width:t,height:t}),r+=s.byteLength}return{levels:n,bytes:r,slope:t/256}}function Be(){let e={broadMax:{value:null},warpSlope:{value:-1}},n=0;function r(){if(e.broadMax.value)return;let r=ze(C().map),i=r.levels[0],a=new m(i.data,i.width,i.height,t);a.mipmaps=r.levels,a.minFilter=c,a.generateMipmaps=!1,a.needsUpdate=!0,e.broadMax.value=a,e.warpSlope.value=r.slope,n=r.bytes}function i(){e.broadMax.value?.dispose(),e.broadMax.value=null,e.warpSlope.value=-1,n=0}return{uniforms:e,load:r,release:i,get bytes(){return n}}}var $={fixed:0,distance:1,adaptive:2,skip:3,combined:4},Ve={screen:0,midpoint:1,direction:2,world:3},He={final:0,count:1,spacing:2,occupancy:3,skipped:4,rendered:5,error:6,budget:7,lighting:8};function Ue(){let e={marcher:{value:0},phasePattern:{value:0},marchCap:{value:64},targetKm:{value:.35},useHierarchy:{value:!1},sampleView:{value:0}};function t(t,n=!1,r=!1){let i=n?t.marchRight:t.marchLeft,a=n?t.patternRight:t.patternLeft;if(!(Object.hasOwn($,i)&&Object.hasOwn(Ve,a)&&Object.hasOwn(He,t.samplingDiagnostic))||!Number.isInteger(t.maxSamples)||t.maxSamples<18||t.maxSamples>96||!(t.spacingM>=100&&t.spacingM<=1200))throw RangeError(`Invalid sampling settings`);e.marcher.value=r?0:$[i],e.phasePattern.value=r?0:Ve[a],e.marchCap.value=t.maxSamples,e.targetKm.value=.001*t.spacingM,e.useHierarchy.value=t.hierarchy,e.sampleView.value=r?0:He[t.samplingDiagnostic]}return{uniforms:e,load:t}}var We=`// Low layer only. A false return reserves the entire interval for the
// marcher. No probe of a single density value can certify an empty span.
uniform highp sampler2D broadMax;
uniform float warpSlope;

// The rectangle of generated coordinates includes height-dependent lean.
// Bound its warp using the maximum periodic change per input texel. Since
// the warp is bilinear, directional derivatives cannot exceed that bound
// even between texels. Clamp the excursion to the full displacement range.
bool emptyFootprint(vec2 center,vec2 extent,float threshold,vec3 rates,float gain,float margin){
  int size=textureSize(weatherMap,0).x;
  float n=float(size);
  vec2 warp=displacementMap(center*rates.x+offsets[0].xy)*gain-.5;
  float change=min(1.,warpSlope*gain*n*rates.x*(extent.x+extent.y)+.0001);
  vec2 base=(center*rates.y+offsets[1].xy+warp*rates.z)*n-.5;
  vec2 radius=(extent*rates.y+change*rates.z)*n+.05;
  // Include both neighbors of every possible broad lookup. Keep unwrapped
  // coordinates until choosing a block size, including across negative UVs.
  ivec2 lo=ivec2(floor(base-radius)),hi=ivec2(floor(base+radius))+1;
  ivec2 diff=hi-lo;
  int width=max(diff.x,diff.y);
  if(width>=size)return false;
  int mip=int(log2(float(width)+.25));
  if((2<<mip)<=width||(2<<mip)>size)return false;
  // Blocks span 2^(mip+1) source texels, so at most two per dimension.
  ivec2 a=(lo&(size-1))>>(mip+1),b=(hi&(size-1))>>(mip+1);
  float peak=max(max(texelFetch(broadMax,a,mip).r,texelFetch(broadMax,b,mip).r),
                 max(texelFetch(broadMax,ivec2(a.x,b.y),mip).r,
                     texelFetch(broadMax,ivec2(b.x,a.y),mip).r));
  return peak+margin<threshold;
}

bool emptySpan(vec3 d,float startKm,float endKm,bool hierarchy){
  #ifdef UNIFORM_SLAB
  return false;
  #endif
  vec4 l=decks[0],profile=form[0];
  // The height and coverage bounds below apply only to upward low-deck
  // rays and the three current liquid families.
  if(d.y<0.||profile.x<0.||profile.x>2.||endKm<startKm)return false;
  vec2 a=d.xz*startKm,b=d.xz*endKm;
  float h1=levelAt(d.y,endKm,l);
  // The artistic banks may occupy the very bottom of the layer.
  // Earlier models have positive minima, including placed formations.
  #ifdef ARTISTIC_BANK
  if(shapeModel<4 && h1<.029)return true;
  #elif defined(MORPHOLOGY)
  if(h1<.029)return true;
  #else
  if(h1<.008)return true;
  #endif
  #ifndef GENERATED_ONLY
  // Additions are tested before generated weather. Their exact density
  // (and any overlapping clearing) is still evaluated inside this envelope.
  vec2 delta=b-a;
  for(int i=0;i<ranges.x;i++){
    vec4 m=mods[i];
    if(m.z<=0.)continue;
    vec4 r=aim[i];
    vec2 p=r.xz*distanceToLayer(l.z+.5*l.w,r.y)+m.xy-a;
    float t=clamp(dot(p,delta)/max(1.e-12,dot(delta,delta)),0.,1.);
    vec2 q=p-delta*t;
    float radius=1.5*r.w+.002;
    if(dot(q,q)<=radius*radius)return false;
  }
  #endif
  if(l.x<=0.)return true;
  vec2 center=.5*(a+b),extent=.5*abs(b-a)+.002;
  #ifdef MORPHOLOGY
  float h0=levelAt(d.y,startKm,l);
  vec2 lean=shapeRoll.zw/profile.y;
  center+=(.5*(h0+h1)-.14)*lean;
  extent+=.5*abs(h1-h0)*abs(lean);
  #endif
  // The front is zero past +3 km with at most 2 km warp in either direction.
  if(profile.z>0. && center.x-extent.x>profile.w+5.)return true;
  #ifdef ARTISTIC_BANK
  if(shapeModel>=4){
    // Phase A fills the mask past 88% and samples a /255 warp. Account for
    // both extra channels in rank, whose maximum contribution is .085.
    if(!hierarchy||warpSlope<0.||l.x>=.88)return false;
    return emptyFootprint(center*profile.y,extent*profile.y,1.-l.x-.1364,
                          vec3(.43/12.,1./12.,.024),artisticGain,.09);
  }
  #endif
  // Beyond 90% coverage the mask fills independently of its broad texels.
  if(!hierarchy||warpSlope<0.||l.x>=.90)return false;
  float edge=profile.x==2.?.21:profile.x==1.?.135:.105;
  // fine is at most one, so .093*(fine-.5) adds at most .0465.
  return emptyFootprint(center*profile.y,extent*profile.y,1.-l.x-edge,
                        vec3(.019,.074,.029),1.,.05);
}
`,Ge=`// Shared by the diffuse low-cloud pass and the numerical readback. Neither
// the high sheet nor the full-resolution direct beam uses this sampler.
#ifdef PROFILE_VOLUME
// Fixed profile contract. Discard all other marchers and diagnostics at
// compile time while retaining the established allocation and positions.
const int marcher=4,marchCap=64,sampleView=0,phasePattern=0;
const int samples=18,lightGroup=6;
const float targetKm=.35;
#else
uniform int marcher,phasePattern,marchCap,sampleView;
uniform int samples,lightGroup;
uniform float targetKm;
#endif
float localMass;
uniform bool useHierarchy;

struct MarchStats {
  int count;
  int lights;
  float largest;
  float occupied;
  float skipped;
  bool capped;
};

// Screen reproduces the C.5.4.1 sequence. The two smoothly varying
// alternatives use a direction or a fixed position (km), never frame time.
float screenOffset(vec2 pixel){
  vec3 random=fract(pixel.xyx*vec3(.1031,.1030,.0973));
  random+=dot(random,random.yzx+33.33);
  return fract((random.x+random.y)*random.z)-.5;
}
#ifdef SPATIAL_STUDY
#ifdef PROFILE_VOLUME
const int placementId=2,spatialView=0;
const float jitterScale=.75;
#else
uniform int placementId,spatialView;
uniform float jitterScale;
#endif
uniform sampler2D blueRanks;
#ifdef TEMPORAL_STUDY
uniform vec2 temporalOffset;
float complementary=0.;
#endif
// A continuous 3D field on the unit direction. Fixed angular frequency,
// independent of viewport width, with no azimuth wrap or zenith singularity.
float phaseAt(ivec3 p){
  uvec3 q=uvec3(p)*uvec3(1664525u,1013904223u,22695477u);
  uint v=q.x^q.y^q.z;
  v=(v^(v>>16u))*2246822519u;
  return float(v^(v>>13u))/4294967296.;
}
float spatialOffset(vec3 d,vec2 pixel){
  if(jitterScale==0.)return 0.;
  if(placementId==2){
    float rank=texelFetch(blueRanks,ivec2(pixel)&63,0).r;
    #ifdef TEMPORAL_STUDY
    if(any(notEqual(temporalOffset,vec2(0.)))){
      float angle=6.2831853*rank;
      complementary=.06*(1.+dot(temporalOffset,vec2(cos(angle),sin(angle))));
    }
    #endif
    return (rank*255.+.5)/256.-.5;
  }
  if(placementId==3){
    vec3 p=d*400., f=smoothstep(vec3(0.),vec3(1.),fract(p));
    ivec3 origin=ivec3(floor(p));
    float sum=0.;
    for(int i=0;i<8;i++){
      ivec3 corner=ivec3(i&1,(i>>1)&1,i>>2);
      vec3 w=mix(1.-f,f,vec3(corner));
      sum+=w.x*w.y*w.z*phaseAt(origin+corner);
    }
    return sum-.5;
  }
  return screenOffset(pixel);
}
#endif
float offsetAlong(vec3 d,float center,int index,float jitter){
  #ifdef SPATIAL_STUDY
  // Fold the angular phase continuously instead of wrapping a sawtooth
  // at a fixed direction. Zero amplitude is exactly the midpoint.
  if(placementId==3)
    return .94*jitterScale*(abs(2.*fract(jitter+.25+float(index)*.382)-1.)-.5);
  float locationInCell=fract(jitter+.5+float(index)*.382)-.5;
  #ifdef TEMPORAL_STUDY
  // Interpolate *inside* the bin. Changing ranks outright made slow
  // weather flicker. A half-interval partner bounds movement to 6%.
  locationInCell+=complementary*(locationInCell<0.?.5:-.5);
  #endif
  return jitterScale*(.94*locationInCell);
  #else
  if(phasePattern==0)return .94*(fract(jitter+.5+float(index)*.382)-.5);
  if(phasePattern==1)return 0.;
  vec3 v=phasePattern==2?d*450.:d*center*7.;
  // Bounded away from both ends even where the two waves coincide.
  return .235*(sin(dot(v,vec3(1.13,-.93,.73))+float(index)*2.4)+
               sin(dot(v,vec3(-.55,1.41,.94))-float(index)*1.77));
  #endif
}

// A cheap column estimate steers subdivision. It can never authorize a
// skip. Keep a sample even when the midpoint falls outside the footprint.
// Resolve a small local addition before it disappears between two probes.
int requested(vec3 d,float midpoint,float width){
  vec4 l=decks[0];
  float rate=width/targetKm;
  float desired=.75*rate;
  if(l.x>0. && rate>.50){
    vec2 xy=d.xz*midpoint*form[0].y;
#ifdef MORPHOLOGY
    xy+=(levelAt(d.y,midpoint,l)-.14)*shapeRoll.zw;
#endif
    // Ordinary hardware filtering suffices for priority. Only the
    // independent conservative bounds may remove an interval.
    float priority;
    #ifdef ARTISTIC_BANK
    if(shapeModel>=4){
      vec2 warp=pattern(xy*(.43/12.)+offsets[0].xy).rg*artisticGain-.5;
      float rank=pattern(xy/12.+offsets[1].xy+warp*.024).r*artisticGain;
      priority=smoothstep(-.245,0.,rank+l.x-1.);
    }else
    #endif
    {
      vec2 warp=pattern(xy*.019+offsets[0].xy).rg-.5;
      float rank=pattern(xy*.074+offsets[1].xy+warp*.029).r;
      float edge=form[0].x==2.?.21:form[0].x==1.?.135:.105;
      priority=smoothstep(-edge-.11,0.,rank+l.x-1.);
    }
    desired=rate*mix(.75,1.95,priority);
  }
#ifndef GENERATED_ONLY
  for(int i=0;i<ranges.x;i++){
    vec4 a=aim[i],m=mods[i];
    // Clearings follow the viewing ray through the full thickness.
    float h=m.z<0.?levelAt(d.y,midpoint,l):.5;
    vec2 center=a.xz*distanceToLayer(l.z+h*l.w,a.y)+m.xy;
    if(distance(d.xz*midpoint,center)<1.5*a.w+.5*width)
      desired=max(desired,width/max(.025,.38*a.w));
  }
#endif
  return max(1,int(ceil(desired)));
}

float marchLow(vec3 d,vec2 pixel,inout vec3 lit,out MarchStats stats){
  stats=MarchStats(0,0,0.,0.,0.,false);
  vec4 l=decks[0];
  if(l.y<=0.)return 1.;
  vec2 range=limits(0,d.y,1e5);
  float lengthKm=range.y-range.x;
  int count=int(mix(float(samples),float(samples)*.7,smoothstep(40.,180.,range.x)));
  float stepKm=lengthKm/float(count);
  #ifdef SPATIAL_STUDY
  float jitter=spatialOffset(d,pixel);
  #else
  float jitter=screenOffset(pixel);
  #endif
  float beam=1.;
  bool distanceOnly=marcher==1;
  bool refine=marcher==2||marcher==4;
  bool skip=marcher>=3;
  if(skip && l.x==0. && emptySpan(d,range.x,range.y,false)){
    stats.skipped=1.;
    return 1.;
  }
  // For a short unedited path even maximum priority requests just
  // one sample per cell. Test a group once instead of asking six times.
  bool shortPath=ranges.x==0 && (marcher==3 ? stepKm<=.175 :
                  stepKm<=.5*targetKm && count<=marchCap);
  if(shortPath)refine=false;
  int wanted=max((count*2+2)/3,int(ceil(lengthKm/targetKm)));
  if(distanceOnly)stats.capped=wanted>marchCap;
  int total=distanceOnly?min(marchCap,wanted):marchCap;
  // Fix the physical boundaries, including the shorter final light group.
  // Rounding the cumulative quota prevents any overruns or uncovered tail.
  for(int begin=0;begin<count;begin+=lightGroup){
    int stop=min(count,begin+lightGroup);
    int prior=(begin*total+count/2)/count;
    int quota=(stop*total+count/2)/count-prior;
    int cells=distanceOnly?1:refine?min(stop-begin,quota):stop-begin;
    float width=cells==stop-begin?stepKm:stepKm*float(stop-begin)/float(cells);
    float start=range.x+float(begin)*stepKm;
    if(skip && shortPath && emptySpan(d,start,range.x+float(stop)*stepKm,useHierarchy)){
      stats.skipped+=float(stop-begin)*stepKm;
      continue;
    }
    // The existing profiles have at most six intervals per group.
    // Each word stores three 10-bit requests. Zero means proven air.
    uvec2 plan=uvec2(0);
    int reserved=0,extras=0;
    if(refine){
      for(int i=0;i<cells;i++){
        float a=start+float(i)*width;
        if(skip && emptySpan(d,a,a+width,useHierarchy))continue;
        int need=requested(d,a+.5*width,width);
        if(need>1023)stats.capped=true;
        need=min(1023,need);
        plan[i/3]|=uint(need)<<(10*(i%3));
        reserved++;
        extras+=need-1;
      }
      if(reserved+extras>quota)stats.capped=true;
    }
    int grant=min(extras,quota-reserved),prefix=0;
    float weight=0.,moment=0.,mass=0.;
    for(int i=0;i<cells;i++){
      float a=start+float(i)*width;
      int steps=distanceOnly?quota:1;
      if(refine){
        int need=int((plan[i/3]>>(10*(i%3)))&1023u);
        if(need==0)steps=0;
        else if(extras>0){
          int next=prefix+need-1;
          steps+=((next*grant+extras/2)/extras)-((prefix*grant+extras/2)/extras);
          prefix=next;
        }
      }else if(skip && !shortPath && emptySpan(d,a,a+width,useHierarchy))steps=0;
      if(steps==0){
        stats.skipped+=width;
        continue;
      }
      float ds=width/float(steps);
      stats.largest=max(stats.largest,ds);
      for(int j=0;j<steps;j++){
        // Fixed and Skip have identical coordinates, even after long skips.
        int sampleId=distanceOnly?prior+j:begin+i+j*count;
        float center=a+(float(j)+.5)*ds;
        float shift=offsetAlong(d,center,sampleId,jitter);
        float t=refine||distanceOnly?a+(float(j)+.5+shift)*ds:
          range.x+(float(begin+i)+.5+shift)*stepKm;
        stats.count++;
        float rho=density(0,d.xz*t,levelAt(d.y,t,l));
        if(rho<=0.)continue;
        stats.occupied+=ds;
        float pass=exp(-rho*ds*l.y/l.w);
        float scatter=beam*(1.-pass);
        weight+=scatter;
        moment+=scatter*t;
        mass+=scatter*rho;
        beam*=pass;
        if(beam<.0001)break;
      }
      if(beam<.0001)break;
    }
    if(weight>.000001){
      stats.lights++;
#ifndef MEASURE_MARCH
      if(sampleView==0){
        float s=moment/weight;
        localMass=mass/weight;
        lit+=weight*studyGroup(d,s,0,levelAt(d.y,s,l));
      }
#endif
    }
    if(beam<.0001)break;
  }
  stats.skipped/=lengthKm;
  stats.occupied/=lengthKm;
  return beam;
}

float readMarch(MarchStats s,float beam,vec3 d){
  #ifdef INTEGRATED_STUDY
  if(sampleView==1)return float(s.count)/float(marchCap);
  #else
  if(sampleView==1)return float(s.count)/96.;
  #endif
  if(sampleView==2)return min(1.,s.largest*.5);
  if(sampleView==3)return s.occupied;
  if(sampleView==4)return s.skipped;
  if(sampleView==5)return beam;
  if(sampleView==6)return min(1.,4.*abs(beam-beamAt(d,1e5,256)));
  if(sampleView==7)return s.capped?1.:0.;
  return float(s.lights)/ceil(float(samples)/float(lightGroup));
}
`,Ke=`// One ray, two sources. Integrate the atmospheric column only once at
// each quadrature point. Nothing persists between fragments or frames.
struct AirPath {
  float km;
  vec3 pass;
  vec3 solar;
  vec3 lunar;
};
AirPath emptyPath(){
  return AirPath(0.,vec3(1.),vec3(0.),vec3(0.));
}
vec3 airSource(float h,float s,vec3 ds,float sourceUp,float cosine,bool multiple){
  float mu=clamp((groundRadius*sourceUp+cosine*s)/(groundRadius+h),-1.,1.);
  vec3 light=incidentLight(h,mu)*scatterSource(ds,cosine);
  if(multiple)light+=fillAt(h,mu)*(molecular*ds.x+singleAlbedo*aerosol*ds.y);
  return light;
}
// Keep the same quadratic nodes for a first or independent segment.
// Later occupied groups advance from the previous centroid. If the next
// layer overlaps and places a centroid nearer, recompute from the eye.
int transferAir(inout AirPath path,float up,float km,vec2 elevation,vec2 cosine,
                int steps,bvec2 activeSources,bool multiple,bool incremental){
  if(!incremental || km<path.km)path=emptyPath();
  float span=km-path.km;
  if(span<=0.)return 0;
  int count=path.km==0.?steps:max(2,int(ceil(float(steps)*sqrt(span/km))));
  float b=groundRadius*up,last=path.km;
  for(int i=1;i<=count;i++){
    float t=float(i)/float(count);
    float end=path.km+span*t*t,s=.5*(last+end);
    float h=heightOnRay(s*(2.*b+s));
    vec3 ds=airDensity(h)*(end-last);
    vec3 loss=extinctionRGB(ds);
    if(any(activeSources)){
      vec3 weight=path.pass*segmentWeight(loss);
      if(activeSources.x)path.solar+=weight*airSource(h,s,ds,elevation.x,cosine.x,multiple);
      if(activeSources.y)path.lunar+=weight*airSource(h,s,ds,elevation.y,cosine.y,multiple);
    }
    path.pass*=exp(-loss);
    last=end;
  }
  path.km=km;
  return count;
}
`,qe=`// Dedicated C.5.4.3 diagnostics. Each counter records the actual work
// performed by this fragment, including the separate high sheet.
float lightWork=0.,airWork=0.,blocked=0.,maxDepth=0.;
vec3 available=vec3(0.);
vec2 directionCosine;
vec2 phaseSun,phaseMoon;
vec4 fractions;
vec3 airColor,sunDome,moonDome;
bvec2 activeLight;
AirPath accumulated;
bool readyAir=false;
bool haveSun=false,haveMoon=false;
float phaseGlow(float c,float g);

// The two phase lobes depend only on the eye and source directions.
vec2 lobes(float c){
  c=clamp(c,-1.,1.);
  return vec2(.054*phaseGlow(c,.79)+.13*phaseGlow(c,.48),.26*phaseGlow(c,-.27));
}
vec2 cachedPhase(vec3 d,bool isMoon){
  if(isMoon){
    if(!haveMoon)phaseMoon=lobes(dot(d,moon));
    haveMoon=true;
    return phaseMoon;
  }
  if(!haveSun)phaseSun=lobes(dot(d,sun));
  haveSun=true;
  return phaseSun;
}
void preparePath(vec3 d,float lunarGain,bool lit){
  if(readyAir)return;
  accumulated=emptyPath();
  fractions=skyAt(d);
  directionCosine=vec2(dot(d,sun),dot(d,moon));
  activeLight=bvec2(lit && sun.y>-.21 && fractions.b>0.,
                    lit && lunarGain>.0001 && fractions.g>0.);
  float alt=AIR_TRIAL==3?d.y:altitudeFraction(d.y);
  float haze=1.-exp(-.45*lossAt(d.y));
  vec3 night=nightAir(fractions,alt,haze);
  vec3 oldSun=solarAir(d,alt,haze,smoothstep(-.095,.148,sun.y));
  airColor=sRGBTransferEOTF(vec4(clearAirColor(d,fractions,night,oldSun),1.)).rgb;
  if(activeLight.x)sunDome=fromDome(solarView,d,sun);
  if(activeLight.y)moonDome=fromDome(lunarView,d,moon);
  readyAir=true;
}
vec3 differential(vec3 sum,vec3 dome,vec3 loss,float amount){
  vec3 share=clamp(sum/max(dome,vec3(1.e-7)),0.,1.);
  return (share-loss)*amount*smoothstep(vec3(0.),vec3(.0005),dome);
}
vec3 sharedAir(vec3 d,float s,vec3 source,float lunarGain,bool lit,int count){
  preparePath(d,lunarGain,lit);
  airWork+=float(transferAir(accumulated,d.y,s,vec2(sun.y,moon.y),directionCosine,
                  count,activeLight,true,AIR_TRIAL==2));
  vec3 pass=accumulated.pass,loss=1.-pass;
  if(diagnostic==9)return pass;
  vec3 fraction=loss;
  if(activeLight.x)fraction+=differential(accumulated.solar,sunDome,loss,
                                       fractions.b*smoothstep(-.12,.025,sun.y));
  if(activeLight.y)fraction+=differential(accumulated.lunar,moonDome,loss,fractions.g);
  fraction=clamp(fraction,0.,1.);
  #if AIR_TRIAL == 3
  // Only the excess directional veil is eligible. Interpolate toward
  // the local loss where the cloud itself receives little direct light.
  // This display estimate does not trace a shadow at each point in air.
  float day=fractions.b*smoothstep(-.08,.16,sun.y);
  float moonlit=activeLight.y?fractions.g:0.;
  float shade=clamp(.50*day+.72*moonlit,0.,.72)*(.35+.65*blocked);
  fraction-=shade*max(fraction-loss,vec3(0.));
  #endif
  vec3 veil=airColor*fraction;
  if(diagnostic==4)return veil;
  return source*pass-log(max(vec3(.0001),1.-veil));
}
`,Je=`// The sky capture already contains display-referred disks. Only rebuild
// the immediate neighborhood of a known source, from the same astronomy,
// Phase B dome and lunar mosaic as the sky pass. No HDR screen allocation.
uniform ivec2 highlights;
uniform float solarVisibility;
#ifdef SPATIAL_STUDY
uniform ivec2 solarProfiles;
int glowProfile;
#endif
vec3 shoulder(vec3 value){
  vec3 excess=max(value-.68,vec3(0.));
  return min(value,vec3(.68))+.32*excess/(.32+excess);
}
vec3 diskGlow(vec3 d,float pixel){
  vec3 sunPart=sunDisk(vec3(0.),d,pixel);
  return lunarDisk(sunPart,d,pixel,smoothstep(-.095,.148,sun.y),skyAt(d).r);
}
// Separate the reconstructed soft background from the sharp disk. The
// latter uses the independent high-resolution cloud beam exactly once.
vec3 resolveSource(vec3 d,float pixel,float beam,float direct,vec3 diffuse,vec3 composed,vec3 captured,
                   float sunRange,float moonRange){
  bool solar=sunRadius>0. && sun.y>0. && sunRange<.38;
  bool lunarHere=moonRadius>0. && moon.y>=-moonRadius && moonRange<drawnMoon()+pixel;
  if(!solar&&!lunarHere)return composed;
  vec4 light=skyAt(d);
  float day=smoothstep(-.095,.148,sun.y);
  float haze=1.-exp(-.45*lossAt(d.y));
  vec3 base=clearAirColor(d,light,nightAir(light,d.y,haze),solarAir(d,d.y,haze,day));
  float mask=0.;
  vec3 disk=vec3(0.),extra=vec3(0.);
  if(solar){
    float edge=1.-smoothstep(drawnSun()-.5*pixel,drawnSun()+.5*pixel,sunRange);
    vec3 tint=redden(lossAt(sun.y));
    vec3 sunPart=sunDisk(vec3(0.),d,pixel);
    vec3 halo=max(vec3(0.),sunPart-2.*edge*tint);
    // Preserve visible contributions above the modeled sky and disk,
    // e.g. a bright flash. Saturated channels have no recoverable excess.
    float enhancement=glareWeight();
    vec3 backdrop=enhancement>0. ? sunDisk(base,d,pixel) : base+sunPart;
    vec3 expected=sRGBTransferEOTF(vec4(min(vec3(1.),backdrop),1.)).rgb;
    extra=max(captured-expected,vec3(0.));
    // The narrow optical glare follows disk visibility. Keep the broad
    // atmospheric tint and roll off its brightest values gradually.
    float glare=mix(.12,.82,solarVisibility);
    #ifdef D2_INTERACTION
    if(weatherLit)glare=mix(.04,.68,solarVisibility);
    #endif
    base+=halo*glare;
    // Adjust only the sky behind the weather. The cloud's own radiance,
    // direct beam and light from eclipsing clouds remain independent.
    if(enhancement>0.)base=mix(base,solarShoulder(base,sunRange),
                                enhancement*(1.-smoothstep(.12,.38,sunRange)));
    disk=edge*2.*tint;
    // At sunset the central ray crosses the horizon before the limb.
    // Hand the last few degrees back to Phase B without flashing the
    // glare when the terrestrial shadow probe switches to the Moon.
    mask=(1.-smoothstep(.16,.38,sunRange))*smoothstep(0.,.045,sun.y);
  }
  if(lunarHere){
    vec3 full=lunarDisk(base,d,pixel,day,light.r);
    disk+=max(vec3(0.),sRGBTransferEOTF(vec4(full,1.)).rgb-
                           sRGBTransferEOTF(vec4(base,1.)).rgb);
    mask=1.-smoothstep(drawnMoon(),drawnMoon()+pixel,moonRange);
  }
  vec3 sky=sRGBTransferEOTF(vec4(base,1.)).rgb*beam+diffuse;
  if(solar){
    sky=shoulder(sky);
    // A compact aureole keeps the disk luminous without lifting the
    // entire bright bank. It fades with the visible central beam.
    float peak=.90,falloff=38.;
    #ifdef SPATIAL_STUDY
    if(glowProfile==1){peak=.96;falloff=30.;}
    if(glowProfile==2){peak=.99;falloff=21.;}
    #endif
    float glow=peak*solarVisibility;
    #ifdef D2_INTERACTION
    if(weatherLit) {
      // Restore up to 12% of the remaining headroom at a passing edge.
      // The extra glow vanishes at full coverage and on a clear disk.
      float partialDisk=4.*solarVisibility*(1.-solarVisibility);
      glow=.84*glow+.12*partialDisk;
      falloff*=1.22;
    }
    #endif
    sky+=max(vec3(0.),1.-sky)*(glow*exp(-falloff*sunRange));
  }
  sky+=(disk+extra)*direct;
  return mix(composed,sky,mask);
}
vec4 saturated(vec4 value){
  // Match rounding in the final 8-bit attachment.
  bvec3 clipped=greaterThanEqual(value.rgb,vec3(254.5/255.));
  vec3 tint=all(clipped)?vec3(1.,.08,.03):any(clipped)?vec3(1.,.68,.10):
    vec3(dot(value.rgb,vec3(.213,.715,.072))*.34);
  return vec4(tint,1.);
}
`,Ye={analytical:0,optimized:1,adaptive:2,hybrid:3,refined:4},Xe={transport:0,shared:1,incremental:2,contrast:3,distance:4},Ze={existing:0,shoulder:1,source:2},Qe={final:0,direct:1,indirect:2,shadow:3,air:4,distance:5,transmission:6,incident:7,depth:8,pass:9,saturation:10,brightness:11,lighting:12,steps:13,background:14,halo:15},$e={light:`analytical`,air:`transport`,highlight:`existing`,sampler:`combined`,placement:`screen`};function et(e){return{light:e.light===`refined`||e.light===`hybrid`?`hybrid`:`analytical`,air:e.air===`distance`?`distance`:`transport`}}function tt(e,t){let n=t.sampler===`geometry`?`combined`:t.sampler;return{marchLeft:n,marchRight:n,patternLeft:t.placement,patternRight:t.placement,spacingM:e.spacingM,maxSamples:e.maxSamples,hierarchy:t.sampler===`combined`,samplingDiagnostic:`final`}}var nt={clear:0,clouds:1,reference:2,transmission:3};function rt(){let e=Re(),r={...e.uniforms,siteRadius:{value:6371},weatherMap:{value:null},billows:{value:null},decks:{value:[new h,new h]},form:{value:[new h,new h]},offsets:{value:Array.from({length:10},()=>new _)},aim:{value:Array.from({length:8},()=>new h)},mods:{value:Array.from({length:8},()=>new h)},ranges:{value:new y}};function i(i){if(e.load(i),!r.weatherMap.value){let{map:e,volume:i}=C(),a=e=>p.toHalfFloat(e/256),o=new m(Uint16Array.from(e,a),512,512,d,g),c=new v(Uint16Array.from(i,a),64,64,64);c.format=t,c.type=g,c.wrapR=s;for(let e of[o,c])e.minFilter=e.magFilter=n,e.wrapS=e.wrapT=s,e.needsUpdate=!0;r.weatherMap.value=o,r.billows.value=c}r.siteRadius.value=i.low.radius;let a=0;for(let[e,t]of[i.low,i.high].entries()){let n=t.layer;r.decks.value[e].set(.01*n.coverage,t.enabled?n.depth:0,n.base,n.thickness),r.form.value[e].set(t.family,1/n.scale,+n.front,t.front);for(let[n,i]of t.offsets.entries())r.offsets.value[e*5+n].fromArray(i);for(let e of t.regions){let{ray:t,radius:n,shift:i,strength:o,softness:s,clearing:c}=e;r.aim.value[a].set(t.x,t.y,t.z,n),r.mods.value[a++].set(i.x,i.z,c?-o:o,s)}}r.ranges.value.set(i.low.regions.length,a)}function a(){r.weatherMap.value?.dispose(),r.billows.value?.dispose(),r.weatherMap.value=r.billows.value=null}return{uniforms:r,load:i,release:a}}function it(n,r,s,c,d,p=`clouds`,m){let v=p===`temporal`,b=p===`artistic`||p===`production`,x=p===`integrated`||b,C=x||v||p===`spatial`,w=C||p===`optimization`,T=w||p===`sampling`,ee=T||p===`reconstruction`,E=ee||p===`lighting`,O=n.extensions.has(`EXT_color_buffer_float`)||n.extensions.has(`EXT_color_buffer_half_float`),k=O,A=rt(),j=Be(),ae=Ue(),I=be(),L=Te(),R=Le(n),z=new f(2,2),V=new l(1,1,{depthBuffer:!1}),H={...m?.uniforms,...A.uniforms,...j.uniforms,...ae.uniforms,...I.uniforms,...L,...R.uniforms,gridActive:{value:!1},lightModel:{value:0},airModel:{value:0},diagnostic:{value:0},tuning:{value:new h(1,1,1,1)},treatments:{value:new y},highlights:{value:new y},solarVisibility:{value:1},separateDirect:{value:!1},solarView:{value:null},lunarView:{value:null},groundRadius:{value:0},asymmetry:{value:0},scaleHeight:{value:0},singleAlbedo:{value:0},...d,original:{value:V.texture},unfiltered:{value:null},layerLeft:{value:null},layerRight:{value:null},imageSize:{value:new y},divider:{value:1},modes:{value:new y},samples:{value:20},shadows:{value:2},lightGroup:{value:6},filterRadius:{value:new y},filterModes:{value:new y},storeLinear:{value:!1},transmissionOnly:{value:!1},urban:{value:0},airColumns:{value:null},indirect:{value:null},airLit:{value:!1},molecular:{value:new _},aerosol:{value:new _},ozone:{value:new _},nearAir:{value:new _},groundShade:{value:1}};function U(t){b&&(t=`#define ARTISTIC_STUDY 1
`+t);let n=new e({uniforms:H,vertexShader:ie,fragmentShader:t,depthTest:!1,depthWrite:!1}),r=new i,a=new o(z,n);a.frustumCulled=!1,r.add(a);let s=new Map([[0,n]]);function c(n,r,i=0){let o=r?1+Ye[r.light]+5*Xe[r.air]:0,c=+!n.regions.length+(n.morphology?2:0)+4*o+128*i,l=s.get(c);l||(l=new e({uniforms:H,vertexShader:ie,fragmentShader:t,depthTest:!1,depthWrite:!1,defines:{...i&&r?{PROFILE_VOLUME:1}:i?{PROFILE_SOLO:i,...i===6&&{PROFILE_PREFILTER:1}}:{},...!n.regions.length&&{GENERATED_ONLY:1},...n.morphology&&{MORPHOLOGY:1},...r&&{LIGHT_TRIAL:Ye[r.light],AIR_TRIAL:Xe[r.air]}}}),s.set(c,l)),a.material=l}return{scene:r,select:c,dispose(){for(let e of s.values())e.dispose()}}}let W=(x?`#define INTEGRATED_STUDY 1
`:``)+(v?`#define TEMPORAL_STUDY 1
`:``)+(C?`#define SPATIAL_STUDY 1
`:``)+(w?`#define OPTIMIZATION_STUDY 1
`:``)+(T?`#define ADAPTIVE_STUDY 1
`:``)+(E?`#define LIGHT_STUDY 1
`:``)+(ee?`#define RECONSTRUCTION_STUDY 1
`:``),le=E?[M,P,Q,`#ifdef PROFILE_VOLUME
        const int lightModel=1,airModel=2,diagnostic=0;
        #else
        uniform int lightModel,airModel,diagnostic;
        #endif
        vec3 studyGroup(vec3 d,float s,int k,float level);`].join(`
`):``,G=U([W,B,N,m?.shader??``,re,Ae,le,...w?[Ke,qe]:[],...T?[We,Ge]:[],...v?[`vec4 resolveCloud(vec3 d,float lowBeam,vec4 fresh);`]:[],de,...v?[De]:[],E?Me:``].join(`
`)),K=E&&!x?U([B,N,Q,je].join(`
`)):null,q=U([W,B,N,m?.shader??``,M,pe,C?Y:``,...w?[P,F,Je]:[],m?.cometShader??``,fe].join(`
`)),me=x&&p!==`production`?U([`#define RECONSTRUCTION_STUDY 1
#define PROFILE_FILTER 1`,pe,Y,J].join(`
`)):null,X;function he(){X?.dispose(),X=void 0,H.unfiltered.value=null}p!==`production`&&(c.material.defines.CLOUD_COMPARISON=1,Object.assign(c.material.uniforms,{groundShade:H.groundShade,modes:H.modes,divider:H.divider,imageSize:H.imageSize}));let ge=[],_e=[],Z=[],ve=[],we=[],Ie=[];function Re(e,t=!1){ve[e]=void 0,_e[e]?.dispose(),_e[e]=void 0,t||(Z[e]?.dispose(),Z[e]=void 0),L.previousCloud.value=null,we[e]=`Clear`,Ie[e]=!1}let ze=!1;function $(e){v&&Re(e),e===0&&X&&he(),ge[e]?.dispose(),ge[e]=void 0,(e===0?H.layerLeft:H.layerRight).value=null}function Ve(){ze&&=(j.release(),I.release(),R.release(),A.release(),$(0),$(1),V.dispose(),!1)}function He(e,i,o,f,_,y){let{left:b,right:T,quality:ee,weather:E,reconstruction:re,optimization:ie}=e,M=b===`clouds`?e.temporal:void 0,N=M?xe[M.view]:0;L.showHistory.value=N!==0;let P=ie&&(b===`clouds`||C?ie.pair:[$e,$e]),F=b===`clouds`?e.spatial:void 0;if(C&&!e.spatial)throw Error(`Missing spatial settings`);let z=e.study,B=P?[et(P[0]),et(P[1])]:z?.pair;if(w&&(!P||!z||!e.traversal))throw Error(`Missing optimization settings`);let U=D(E,i),W=T&&e.rightWeather?D(e.rightWeather,i):void 0,le=x&&b===`clouds`&&(e.integration?.sources||F?.view!==`final`||e.traversal?.samplingDiagnostic===`count`),de=(e,t)=>!le&&!t.low.enabled&&!t.high.enabled&&e!==`transmission`?0:nt[e],J=H;if(re){let e=O&&re.precision===`auto`;k!==e&&($(0),$(1),k=e),J.filterModes.value.set(Oe(re.filters[0],k),Oe(re.filters[1],k))}if(J.modes.value.set(de(b,U),T?de(T,W??U):0),J.groundShade.value=1,!J.modes.value.x&&!J.modes.value.y){Ve(),c.parent!==s&&s.add(c),n.render(s,r);return}c.parent!==q.scene&&q.scene.add(c),ze=!0;let fe=Math.round(o.x*e.divide/100),pe=M?JSON.stringify([M.revision,M.pair,M.view,o.x,o.y,fe,T,ee,k,E,_,f,z?.tuning,e.traversal?.maxSamples,e.traversal?.spacingM,d.sunRadius.value>0,d.moonRadius.value>0]):``;C&&I.prepare(F,!!T),(x||v)&&b===`reference`&&J.solarProfiles.value.set(1,1),A.load(U);let Y=e.traversal,be=e=>e===`skip`||e===`combined`;(P?P[0].sampler===`combined`||T&&P[1].sampler===`combined`:Y?.hierarchy&&(be(Y.marchLeft)||T&&be(Y.marchRight)))&&b===`clouds`&&U.low.enabled&&E.low.coverage>0&&E.low.coverage<90?j.load():j.release();let Te=x&&e.integration&&e.integration.variant!==`baseline`&&b===`clouds`&&F?.view===`final`&&Y?.samplingDiagnostic===`final`&&!e.integration.sources,De=Te&&T===null,Ae=De&&e.integration?.variant===`prefilter`&&F?.pair[0].filter===`adaptive`;if(!Ae&&X&&he(),P||G.select(E),q.select(E,void 0,De?Ae?6:ue[e.integration?.stage??`complete`]:0),J.imageSize.value.copy(o),J.divider.value=T?W||z?fe/o.x:e.divide/100:1,J.urban.value=f,J.airLit.value=!!y&&(d.sun.value.y>-.21||d.moonRadius.value>0&&d.moon.value.y>0),J.solarView.value=y?.solar.texture??null,J.lunarView.value=y?.lunar.texture??null,J.groundRadius.value=_.radius,J.scaleHeight.value=_.aerosolHeight,J.singleAlbedo.value=_.albedo,J.asymmetry.value=_.directionality,z&&B){J.diagnostic.value=C?F?.view===`saturation`?10:0:ie?b===`clouds`?Qe[ie.view]:0:Fe[z.diagnostic],e.integration?.sources&&(J.diagnostic.value=16),P&&J.highlights.value.set(Ze[P[0].highlight],Ze[P[1].highlight]);let t=z.tuning;J.tuning.value.set(t.direction,t.fill,t.softness,t.penetration),J.treatments.value.set(Pe[B[0].air],Pe[B[1].air])}J.airColumns.value=y?.columns??null,J.indirect.value=y?.indirect??null,J.molecular.value.fromArray(_.molecularRGB),J.aerosol.value.fromArray(_.aerosolRGB),J.ozone.value.fromArray(_.ozoneRGB),J.nearAir.value.set(_.molecularDepth,_.aerosolDepth,_.aerosolHeight);let Q=d.sun.value,je=Q.y>0?Q:d.moonRadius.value?d.moon.value:null;function Me(e){let t=je&&je.y>0?te(e,je,1/0,32):1;J.solarVisibility.value=Q.y>0?t:1;let n=[`low`,`high`].map(t=>{let{layer:n,regions:r,radius:i}=e[t],a=n.base+.5*n.thickness,o=0,s=1;for(let e of r){let t=S(i,a,e.ray.y),n=Math.hypot(t*e.ray.x+e.shift.x,t*e.ray.z+e.shift.z,a),r=e.strength*(1-n/Math.hypot(n,e.radius));e.clearing?s*=1-r:o+=r}return s*Math.min(1,.01*n.coverage+o)*(1-Math.exp(-.65*n.depth))}),r=1-(1-n[0])*(1-n[1]);return 1-.28*(1-t)-r*(Q.y>0?.22:.19-.28*f)}let Le=m?.uniforms.weatherLit.value?1:Me(U);J.separateDirect.value=!!e.sourcePass?.separated,e.sourcePass?.solar!==void 0&&(J.solarVisibility.value=e.sourcePass.solar),J.groundShade.value=Le,V.setSize(o.x,o.y);function Be(s,c,f,m){if(!J.modes.value.getComponent(s)){$(s);return}if(B){let e=B[s];J.lightModel.value=Ne[e.light],J.airModel.value=Pe[e.air]}P&&G.select(E,P[s],+!!Te);let h=F?.pair[s];C&&I.select(h),Y&&ae.load(P?tt(Y,P[s]):Y,s===1,c!==`clouds`),e.integration&&c===`clouds`&&Y?.samplingDiagnostic===`count`&&(J.sampleView.value=1);let _=c===`reference`?e.comparison??ke.reference:ke[ee],y=c===`transmission`?768:h?.width??_.cap,b=Math.min(1,y/Math.max(o.x,o.y)),x=Math.max(1,Math.round(o.x*b)),S=Math.max(1,Math.round(o.y*b)),w=()=>new l(x,S,{depthBuffer:!1,type:k?g:u}),T=ge[s]??=w();T.setSize(x,S);let te=C?3:2,D=Math.max(0,Math.floor(f*x)-te),O=Math.min(x,Math.ceil(m*x)+te),A=s===0?J.layerLeft:J.layerRight;if(v){if(L.temporalWeight.value=0,L.temporalOffset.value.set(0,0),L.previousCloud.value=null,M&&Se(M.pair[s])){let e=_e[s]??=w();e.setSize(x,S);let t={key:pe,step:M.step,mode:M.mode,profile:M.pair[s],strength:M.strength,utc:i,transient:M.aurora||d.flashScale.value>0||d.auroraWeights.value.lengthSq()>0,fov:r.fov,rotation:r.quaternion.clone(),projection:new a().multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse)},o=n.properties.has(T)?ve[s]:void 0,c=Ce(o,t);if(c.duplicate){A.value=Z[s]?.texture??T.texture;return}Ee(L,o,t,c,T.texture,E,D,O),we[s]=c.reason,Ie[s]=c.weight>0,c.weight>0&&(_e[s]=T,T=ge[s]=e),ve[s]=t}else Re(s,N!==0),we[s]=M?`Independent`:c===`reference`?`Dense`:`Transmission`;!N&&Z[s]&&(Z[s]?.dispose(),Z[s]=void 0)}T.scissorTest=!0,T.scissor.set(D,0,O-D,S),J.transmissionOnly.value=c===`transmission`,J.storeLinear.value=J.filterModes.value.getComponent(s)===1,J.samples.value=_.steps,J.shadows.value=_.shadows,J.lightGroup.value=_.group,J.filterRadius.value.setComponent(s,h?ye(h,Math.max(x,S),_.radius):_.radius);try{ce(n,T)}catch(e){if(p!==`production`||!(e instanceof se)||e.issue!==`allocation`)throw e;n.setRenderTarget(null),$(s);try{oe(n.getContext())}catch(e){if(!(e instanceof se)||e.issue!==`allocation`)throw e}throw new ne(e)}if(n.render(G.scene,r),A.value=T.texture,Ae&&me&&(X??=w(),X.setSize(x,S),H.unfiltered.value=T.texture,ce(n,X),n.render(me.scene,r),A.value=X.texture),N){let e=Z[s]??=new l(x,S,{depthBuffer:!1,format:t,type:u});e.setSize(x,S),e.scissorTest=!0,e.scissor.copy(T.scissor),J.temporalMap.value=N;try{ce(n,e),n.render(G.scene,r),A.value=e.texture}finally{J.temporalMap.value=0}}}let He=z&&K&&U.low.enabled&&(Q.y>-.06||d.moonRadius.value>0&&d.moon.value.y>0)&&B?.some((e,t)=>Ne[e.light]>=2&&[1,2].includes(J.modes.value.getComponent(t)));He||R.release();function Ue(){if(!He||!K)return;let e=JSON.stringify([i,E,Q,d.moon.value,d.moonRadius.value]);R.prepare(e,!!z?.forceRebuild,()=>{K.select(E),n.render(K.scene,r)})}let We=e.measure??((e,t)=>t());try{We(`sky`,()=>{ce(n,V),n.render(s,r)}),He&&e.measure&&z.forceRebuild&&We(`field`,Ue),We(`volume`,()=>{Ue(),J.gridActive.value=!!R.uniforms.shadowGrid.value,Be(0,b,0,J.divider.value),W&&e.rightWeather&&(A.load(W),G.select(e.rightWeather)),Be(1,T??`clear`,J.divider.value,1)})}finally{n.setRenderTarget(null)}if(!W||!e.rightWeather){We(`composite`,()=>n.render(q.scene,r));return}let Ge=n.getScissor(new h),Ke=n.getScissorTest(),qe=n.getPixelRatio();try{n.setScissorTest(!0),n.setScissor(0,0,fe/qe,o.y/qe),A.load(U),n.render(q.scene,r),n.setScissor(fe/qe,0,(o.x-fe)/qe,o.y/qe),A.load(W),q.select(e.rightWeather),J.groundShade.value=Me(W),n.render(q.scene,r)}finally{n.setScissor(Ge),n.setScissorTest(Ke)}}return{render:He,fieldUniforms:A.uniforms,prepareMovingSources(e,t){A.load(D(e,t))},routeSources(e,t){let n=t?q.scene:s;e.parent!==n&&n.add(e)},get stats(){let e=R.stats,t=ge.filter(e=>e!==void 0),n=t.reduce((e,t)=>e+t.width*t.height*(t.texture.type===1016?8:4),0),r=X?X.width*X.height*(k?8:4):0,i=ze?V.width*V.height*4:0,a=_e.reduce((e,t)=>e+(t?t.width*t.height*(t.texture.type===1016?8:4):0),0),o=Z.reduce((e,t)=>e+(t?t.width*t.height:0),0),s=ze?2*(512**2*4+64**3):0;return{...e,dimensions:t.map(e=>[e.width,e.height]),prefilterBytes:r,historyBytes:a,mapBytes:o,historyStatus:we.slice(0,t.length),historyUsed:Ie.slice(0,t.length),boundsBytes:j.bytes,noiseBytes:I.bytes,widths:t.map(e=>Math.max(e.width,e.height)),floatSupported:O,floating:k,diffuseFormat:t.length?t[0].texture.type===1016?`RGBA16F`:`RGBA8`:`Off`,diffuseBytes:n,skyBytes:i,densityBytes:s,targets:t.length,bytes:r+a+o+I.bytes+j.bytes+e.atlasBytes+n+i+s}},dispose(){Ve(),me?.dispose(),K?.dispose(),G.dispose(),q.dispose(),z.dispose()}}}function at(e){return q({profileLeft:e,profileRight:e,profileView:`final`,profileVariant:`integrated`,precision:`auto`,tuning:{direction:1,fill:1,softness:1,penetration:1}},!0)}function ot(t,n,r,a,s,c,l){let u=new e({uniforms:{...a.material.uniforms},vertexShader:a.material.vertexShader,fragmentShader:a.material.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1}),d=new o(a.geometry,u);d.frustumCulled=!1,d.renderOrder=a.renderOrder;let f=z(u),p=it(t,n,r,d,s,`production`,{uniforms:{...f.uniforms,...c.comet.uniforms},cometShader:c.comet.cloudShader,shader:V}),m={...p.fieldUniforms,...f.uniforms},h=new i,g=j(t,h,a.geometry,l,c.pixelScale,{...s,...m},c.faintGain,U),_=[c.points,c.planets].map(t=>{let n=t.material;return{points:t,clear:n,material:new e({vertexShader:H,fragmentShader:n.fragmentShader,uniforms:{...n.uniforms,...m},defines:{...n.defines,MORPHOLOGY:1,ARTISTIC_STUDY:1},transparent:!0,blending:n.blending,depthTest:!1,depthWrite:!1})}});a.visible=!1;for(let{points:e,material:t}of _)e.material=t,h.add(e);p.routeSources(h,!0);let v,y,b;function x(e){v!==e&&(y=I(e),b=O(e,96),v=e)}function S(e,t,n){let r=e.sample(A(n),t);return ee(k(r.skyMag))+.2-E(b.depth(n,t))}function C(e,t,n,r,i,a,o){let{baselineLux:s}=f.prepare(n,e,t,r,i);return f.upload(o),a&&{...a,light:{...a.light,baselineLux:s}}}let w=`balanced`,T=at(w);function te(e,t,r,i,a,o,s=`balanced`){if(!r.air)throw Error(`Clouds require the current atmosphere`);w!==s&&(w=s,T=at(s)),(a?.flights.length||a?.selected||o)&&p.prepareMovingSources(e,t),g.update(n,a&&{...a,directBeam:y},r.conditions.extinction,o),p.render({...T,weather:e,sourcePass:{separated:!0,solar:f.uniforms.cloudLight.value.x},quality:`standard`,left:`clouds`,right:null,divide:100},t,l,i,r.air,c.air.tables)}return{configure:x,threshold:S,prepare:C,draw:te,dispose(){a.visible=!0;for(let{points:e,material:t,clear:n}of _)e.material=n,r.add(e),t.dispose();h.removeFromParent(),d.removeFromParent(),g.dispose(),p.dispose(),f.dispose(),u.dispose()}}}export{ot as createCloudLayer};