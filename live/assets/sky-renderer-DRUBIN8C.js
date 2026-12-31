import{W as e}from"./registry-BUNwkQjV.js";import{I as t,Y as n,q as r,vt as i,yt as a}from"./science--6a_wGav.js";import{$t as o,Ht as s,I as c,L as l,N as u,P as d,Qt as f,W as p,Wt as m,_n as h,a as g,an as _,b as v,c as y,g as b,h as x,hn as S,k as C,mn as w,pn as T,zt as E}from"./three-core-DOd_Us2d.js";var D=Float32Array.from({length:180},(e,t)=>Math.sin(t*2*Math.PI/180)),O=Float32Array.from({length:180},(e,t)=>Math.cos(t*2*Math.PI/180)),k=new WeakMap;function A(e){if(!e)return;let n=k.get(e);if(n)return n;let r=new Uint8Array(10980);for(let n=1;n<61;n++){let i=n*90/60;if(i>(e.stats?.highestDeg??90))break;for(let a=0;a<180;a++)r[n*180+a]=Number(t(e,{azimuthDeg:360*a/180,altitudeDeg:i}))}return k.set(e,r),r}function j(e,t){let n=0,r=0,i=0,a=0;for(let o=1;o<60;o++){let s=o*.5*Math.PI/60,c=Math.cos(s),l=Math.sin(s)*c;for(let s=0;s<180;s++){let u=o*180+s,d=e.luminance[u]*l;n+=d,t?.[u]||(r+=d,i+=d*c*D[s],a+=d*c*O[s])}}let o=e.ambient[0]+e.ambient[1]+e.ambient[2];return new w(i,a,r).multiplyScalar(n?o/n:0)}function ee(){let e=new Uint16Array(21960),t=new x(e,180,61,E,C);t.wrapS=m,t.minFilter=t.magFilter=c;let i=Uint16Array.from({length:512},(e,t)=>b.toHalfFloat(n(r(t*24/511)))),a=new x(i,i.length,1,s,C);a.minFilter=a.magFilter=c,a.needsUpdate=!0;let o=new w,l=new y,u={texture:t,response:a,mix:0,incident:o,ambient:l},d=new w,f=new w,p,h;function g(n,r,i,a,s,c){let{before:m,after:g,mix:_}=n,v=p?.before!==m||p.after!==g;if(v){for(let t=0;t<10980;t++)e[2*t]=b.toHalfFloat(1024*m.luminance[t]),e[2*t+1]=b.toHalfFloat(1024*g.luminance[t]);t.needsUpdate=!0}if(v||r!==h){let e=A(r);d.copy(j(m,e)),f.copy(j(g,e)),h=r}p=n,u.mix=_,o.lerpVectors(d,f,_);let y=o.z;y>0&&o.multiplyScalar(1/y);let x=e=>m.ambient[e]*(1-_)+g.ambient[e]*_,S=x(0),C=x(1),w=x(2);l.setRGB(S*i.r+C*a.r+w*s.r,S*i.g+C*a.g+w*s.g,S*i.b+C*a.b+w*s.b);let T=.2126*l.r+.7152*l.g+.0722*l.b,E=e=>Math.max(0,T+(e-T)*c);l.setRGB(E(l.r),E(l.g),E(l.b));let D=Math.max(l.r,l.g,l.b);return D&&l.multiplyScalar(y/D),u}return{prepare:g,bytes:e.byteLength+i.byteLength,dispose(){t.dispose(),a.dispose()}}}var te=`// Finite upper atmosphere strips. Positions in ENU kilometres.
attribute vec2 path;
attribute vec3 excitation;
varying vec2 parcel;
varying vec3 energy;
void main() {
  parcel = path;
  energy = excitation;
  vec3 world = vec3(position.x, position.z, -position.y) * .01;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
}
`,ne=`varying vec2 parcel;
varying vec3 energy;
uniform sampler2D turbulence;
uniform vec4 evolution;
uniform float activity;
uniform float detail;
uniform float storageScale;
uniform float quiet;
uniform float edgeWidth;
uniform float rayDensity;
uniform float rayDefinition;
uniform bool customPalette;
uniform vec3 primaryTint;
uniform vec3 upperTint;
uniform vec3 lowerTint;

float sq(float x) { return x*x; }
vec4 noiseAt(float x, float y) {
  vec2 p = vec2(x,y);
  vec2 f = fract(p);
  return textureLod(turbulence, (floor(p)+f*f*(3.-2.*f)+.5)/256., 0.);
}

void main() {
  // The entire oval spans 64 material units. All noise frequencies are
  // multiples of four so there is no texture seam around magnetic north.
  float u=parcel.x;
  float width=length(vec2(dFdx(u),dFdy(u)));
  float cover=1.-smoothstep(.018,.09,width);
  if(cover==0. || dot(energy,vec3(1.))<.00004) discard;
  vec4 drift=noiseAt(8.*u,evolution.x);
  vec4 island=noiseAt(4.*u+drift.b,evolution.x+37.);
  float h=parcel.y;
  float z=h-(100.+7.*(island.g-.5)+4.*(drift.r-.5));
  // Coherent ray bundles. Fine strands ride the larger moving folds and
  // fade towards their mean when the camera or transport cannot resolve them.
  float q=u+.041*drift.a+.021*island.g+.000058*z*(drift.b-.5);
  vec4 column=noiseAt(32.*q,evolution.y);
  vec4 pleat=noiseAt(104.*q+.92*column.b,evolution.z);
  vec4 strand=noiseAt(332.*q+1.3*pleat.a,evolution.w);
  vec4 hair=noiseAt(732.*q+1.85*strand.b,evolution.w+79.);
  float fine=detail*(1.-smoothstep(.0009,.007,width));
  // Blend octaves instead of scaling the domain. Both ends of the oval
  // still agree when the user stops halfway between two densities.
  float comb=1.34*sq(strand.r)+.71*sq(hair.g);
  if(rayDensity>1.) {
    float thread=noiseAt(1288.*q+hair.r,evolution.w+104.).g;
    comb=mix(comb,1.1*sq(hair.g)+.94*sq(thread),rayDensity-1.);
  }
  float filament=mix(.62,comb,fine);
  float rays=.10+1.34*sq(.58*pleat.g+.42*column.r)+(.38+1.25*pleat.a)*filament;
  float beam=smoothstep(.36,.97,.48*column.a+.30*pleat.b+.22*strand.b);
  rays*=1.+activity*(.66*beam+.49*sq(strand.a)-.22);
  rays=max(0.,mix(1.,rays,(.42+.58*detail)*(1.-quiet)*min(rayDensity,1.)*rayDefinition));
  float lengthScale=9.+13.*drift.g+10.*column.g+18.*beam+7.*pleat.g;
  float edge=(mix(7.,2.4,drift.b)+4.*quiet)*edgeWidth;
  float green=smoothstep(-edge,edge,z+2.)*exp(-max(0.,z)/lengthScale)*
    (.80+.38*smoothstep(0.,9.,z))+.32*exp(-sq((z-1.)/6.))+.05*exp(-sq((z-16.)/29.));
  float textureGain=mix(.70+.52*column.b,rays,smoothstep(-3.,12.,z));
  float rim=exp(-sq((z+2.)/4.8))*(.23+.77*column.g);
  float red=smoothstep(140.,203.,h)*exp(-sq((h-260.)/85.));
  vec3 greenTint=mix(vec3(.13,1.,.14),vec3(.035,.84,.69),island.a*.54+smoothstep(4.,82.,z)*.46);
  vec3 color=(customPalette?primaryTint:greenTint)*energy.x*green*textureGain+
    (customPalette?primaryTint:vec3(.13,.92,.57))*energy.x*exp(-sq((z-48.)/(31.+17.*beam)))*(.10+.9*beam)*rays*(.015+.22*activity)+
    lowerTint*energy.y*rim+
    upperTint*energy.z*red;
  float fade=smoothstep(80.,90.,h)*(1.-smoothstep(333.,420.,h));
  gl_FragColor=vec4(color*cover*fade*storageScale,1.);
}
`,re=`uniform sampler2D aurora;
uniform vec2 canvasSize;
uniform float halo;
uniform float gain;
uniform float glow;
uniform float saturation;

// Filter shoulders on both sides of each sample. A fixed angular footprint
// keeps softness stable across screen densities and inspection view offsets.
vec3 shoulder(vec2 uv,float level) {
  vec2 radius=.43*exp2(level)/vec2(textureSize(aurora,0));
  return .25*(textureLod(aurora,uv+radius,level).rgb+
              textureLod(aurora,uv-radius,level).rgb+
              textureLod(aurora,uv+vec2(-radius.x,radius.y),level).rgb+
              textureLod(aurora,uv+vec2(radius.x,-radius.y),level).rgb);
}

vec3 auroralLight(vec3 d, float mag) {
  vec2 uv=gl_FragCoord.xy/canvasSize;
  vec3 core=textureLod(aurora,uv,.5).rgb;
  vec3 field=core;
  if (glow>0.) {
    float level=halo+max(0.,glow-1.);
    vec3 soft=shoulder(uv,level-1.25)*.32+
      shoulder(uv,level+.6)*.17+shoulder(uv,level+2.2)*.13;
    field=mix(core,core*.38+soft,min(1.,glow));
  }
  float visible=smoothstep(0.,.09,d.y)*smoothstep(13.5,21.5,mag);
  vec3 energy=max(field,vec3(0.))*gain*visible;
  float brightness=dot(energy,vec3(.2126,.7152,.0722));
  return max(vec3(0.),mix(vec3(brightness),energy,saturation*(.79+.21*smoothstep(.003,.085,brightness))));
}
`;function M(e){return{settings:e,create:P}}function ie(){let e=new Uint8Array(262144),t=0x4a9d8c15;for(let n=0;n<e.length;n++)t^=t<<13,t^=t>>>17,t^=t<<5,e[n]=t>>>24;let n=new x(e,256,256);return n.wrapS=n.wrapT=m,n.minFilter=n.magFilter=c,n.needsUpdate=!0,n}function N(e,t){let n=new g,r=new u(new Float32Array(t*e*2*8),8).setUsage(v);n.setAttribute(`position`,new d(r,3,0)),n.setAttribute(`path`,new d(r,2,3)),n.setAttribute(`excitation`,new d(r,3,5));let i=[];for(let n=0;n<t;n++)for(let t=0;t<e-1;t++){let r=2*(n*e+t);i.push(r,r+1,r+2,r+1,r+3,r+2)}n.setIndex(i);function a(e){let t=0;for(let n of e.strips)for(let e of n)for(let n=0;n<2;n++){let i=n?e.top:e.bottom;r.array[t++]=i.x,r.array[t++]=i.y,r.array[t++]=i.z,r.array[t++]=e.along,r.array[t++]=n?420:80,r.array[t++]=e.green,r.array[t++]=e.violet,r.array[t++]=e.red}r.needsUpdate=!0}return{geometry:n,rows:e,count:t,write:a,bytes:r.array.byteLength+n.index.array.byteLength}}function P(t,n,r){let s=t.extensions.has(`EXT_color_buffer_float`)||t.extensions.has(`EXT_color_buffer_half_float`),c=new h(1,1,{type:s?C:_,depthBuffer:!1,generateMipmaps:!0,minFilter:l}),u=ie(),d={turbulence:{value:u},evolution:{value:new S},activity:{value:0},detail:{value:1},quiet:{value:0},edgeWidth:{value:1},rayDensity:{value:1},rayDefinition:{value:1},customPalette:{value:!1},primaryTint:{value:new y},lowerTint:{value:new y},upperTint:{value:new y},storageScale:{value:s?1:.65}},m=new f,g=N(1,0),v=new p(g.geometry,new o({uniforms:d,vertexShader:te,fragmentShader:ne,depthTest:!1,depthWrite:!1,side:2,transparent:!0,blending:2,forceSinglePass:!0}));v.frustumCulled=!1,m.add(v);let b={value:0},x={value:new T},w={value:1},E={value:1},D=new o({defines:{AURORA:1},uniforms:{...r.uniforms,aurora:{value:c.texture},halo:b,saturation:w,glow:E,canvasSize:x,gain:{value:1/d.storageScale.value}},vertexShader:r.vertexShader,fragmentShader:re+`
`+r.fragmentShader,depthTest:!1,depthWrite:!1}),O=new y,k,A,j;function M(e){e!==A&&(A=e,d.edgeWidth.value=Math.sqrt(e.thickness??1),d.rayDensity.value=e.rays??1,d.rayDefinition.value=e.definition??1,d.customPalette.value=e.palette===`custom`,d.customPalette.value?(d.lowerTint.value.set(e.lowerColor),d.primaryTint.value.set(e.primaryColor),d.upperTint.value.set(e.upperColor)):(d.lowerTint.value.setRGB(.9,.041,.6),d.upperTint.value.setRGB(.82,.064,.25),d.primaryTint.value.setRGB(.09,.94,.38)),w.value=e.saturation??1,E.value=e.glow??1)}function P(e,t,n,r,a,o=e){let s=i(o,t,n,r);return s?(M(e),k??=ee(),k.prepare(s,a,d.primaryTint.value,d.upperTint.value,d.lowerTint.value,w.value)):null}function F(r,i,o,s,l){if(M(r),j?.settings!==r||j.site!==i||j.utcMs!==o){let e=a(r,i,o),t=e.strips[0]?.length??0;if(j={settings:r,site:i,utcMs:o,visible:t>0},!t)return!1;(t!==g.rows||e.strips.length!==g.count)&&(g.geometry.dispose(),g=N(t,e.strips.length),v.geometry=g.geometry),g.write(e);let n=e.seconds,s=e=>(n*e%256+256)%256;d.evolution.value.set(s(.073),s(.157),s(-.213),s(.413)),d.activity.value=e.excitation,d.quiet.value=Number(e.quiet)}if(!j.visible)return!1;let u=r.quality===`low`;d.detail.value=(u?.7:1)*Math.min(1,8/Math.max(1,Math.abs(s)));let f=Math.min(u?.67:1,(u?900:1600)/l.x,(u?720:1200)/l.y),p=Math.max(1,Math.round(l.x*f)),h=Math.max(1,Math.round(l.y*f));c.setSize(p,h),x.value.copy(l),b.value=Math.max(1.1,Math.log2(.01*h*n.projectionMatrix.elements[5]*d.edgeWidth.value));let _=t.getClearAlpha();t.getClearColor(O),t.setClearColor(0,0);try{e(t,c),t.render(m,n)}finally{t.setRenderTarget(null),t.setClearColor(O,_)}return!0}return{prepare:P,draw:F,composite:D,get bytes(){return g.bytes+(k?.bytes??0)+u.image.data.byteLength+Math.ceil(c.width*c.height*(s?8:4)*4/3)},dispose(){k?.dispose(),v.material.dispose(),v.geometry.dispose(),c.dispose(),u.dispose(),D.dispose()}}}var F=`// Unproject the screen into world directions. The observer is always at the origin.
varying vec3 ray;

void main() {
  vec2 scale = vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
  ray = (vec4((position.xy + projectionMatrix[2].xy) / scale, -1.0, 0.0) * viewMatrix).xyz;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,I=`// All directions are world-space unit vectors (east, up, south).
uniform sampler2D skyLight;
uniform sampler2D auroraField;
uniform vec2 auroraWeights;
uniform sampler2D flashLight;
uniform float flashScale;
uniform sampler2D airLoss;
uniform vec3 sun;
uniform float sunRadius;
uniform vec3 moon;
uniform float moonRadius;
uniform vec3 lunarSun;
uniform float moonPhase;
uniform float eclipseLight;

float altitudeFraction(float y) {
  return asin(clamp(y, 0.0, 1.0)) * (2.0 / 3.14159265);
}

// R is sky surface brightness in mag/arcsec². G, B and A hold fractions
// of the local radiance from moonlight, sunlight and artificial light.
vec2 skyUV(vec3 d) {
  vec2 size = vec2(textureSize(skyLight, 0));
  float bearing = dot(d.xz, d.xz) < 1e-12 ? 0.0 : atan(d.x, -d.z) / 6.2831853;
  return vec2(bearing, altitudeFraction(d.y) * (1.0 - 1.0 / size.y)) + 0.5 / size;
}

vec4 skyAt(vec3 d) {
  return texture2D(skyLight, skyUV(d));
}

// Interpolate excess luminance in linear space between fixed UTC samples.
// RG16F carries milliscale values shifted by 1024 to preserve faint bands.
float auroraMagnitude(vec3 d, float clearMag) {
  if (auroraWeights.x + auroraWeights.y == 0. || d.y<=0.) return clearMag;
  vec2 size=vec2(textureSize(auroraField,0));
  float az=dot(d.xz,d.xz)<1e-12 ? 0. : atan(d.x,-d.z)/6.2831853;
  vec2 uv=vec2(az,altitudeFraction(d.y)*(1.-1./size.y))+.5/size;
  float extra=dot(auroraWeights,texture2D(auroraField,uv).rg)/1024.;
  return clearMag-.75257499*log2(1.+extra*exp2(1.32877124*clearMag)/108065.);
}

// This field is independent of the cached sky. The atmospheric grid uses
// square-root elevation coordinates to resolve longer paths near the horizon.
vec4 flashAt(vec3 d) {
  vec2 size = vec2(textureSize(flashLight, 0));
  float bearing = dot(d.xz, d.xz) < 1e-12 ? 0.0 : atan(d.x, -d.z) / 6.2831853;
  vec2 uv = vec2(bearing, sqrt(altitudeFraction(d.y)) * (1.0 - 1.0 / size.y));
  return texture2D(flashLight, uv + 0.5 / size) * flashScale;
}

// log2((background + transient) / background) in linear luminance.
// Zero V mag/arcsec² corresponds to 108065 cd/m² in visibility/environment.ts.
float flashStops(float skyMag, float transient) {
  return log2(1.0 + transient * exp2(1.32877124 * skyMag) / 108065.0);
}

float sceneMagnitude(vec3 d) {
  float mag = auroraMagnitude(d,skyAt(d).r);
  if (flashScale <= 0.0) return mag;
  return mag - 0.75257499 * flashStops(mag, flashAt(d).a);
}

float lossAt(float y) {
  float size = float(textureSize(airLoss, 0).x);
  float u = (sqrt(altitudeFraction(y)) * (size - 1.0) + 0.5) / size;
  return texture2D(airLoss, vec2(u, 0.5)).r;
}

// Display approximation for the loss of contrast against a bright sky.
// The visual observer's perception probability never switches an object off.
float contrastGain(float skyMag) {
  float deficit = max(0.0, 21.6 - skyMag);
  return exp2(-1.32877 * deficit * (0.64 + 0.19 * smoothstep(5.0, 15.0, deficit)));
}

vec3 redden(float loss) {
  return exp2(vec3(0.0, -0.105, -0.25) * loss);
}
`,L=`varying vec3 ray;
uniform sampler2D backdrop;

void main() {
  vec4 base = texelFetch(backdrop, ivec2(gl_FragCoord.xy), 0);
  vec3 d = normalize(ray);
#ifdef AURORA
  if (d.y > 0.0) {
    vec3 light = auroralLight(d, skyAt(d).r);
    // The clear sky sets the display exposure. Transmit the visual emission
    // once. The directional contrast field already includes this loss.
    if (auroraWeights.x + auroraWeights.y > 0.) light *= exp2(-1.32877124*lossAt(d.y));
    vec3 sky = sRGBTransferEOTF(base).rgb;
    base = sRGBTransferOETF(vec4(1.0 - (1.0 - sky) * exp(-light), 1.0));
  }
  if (flashScale <= 0.0) {
    gl_FragColor = base;
    return;
  }
#endif
  vec4 flash = flashAt(d);
  if (flash.a <= 0.0 || d.y < 0.0) {
    gl_FragColor = base;
    return;
  }
  float stops = flashStops(auroraMagnitude(d,skyAt(d).r), flash.a);
  // Preserve luminance while pulling signed colors toward neutral. This
  // is a broadband scattering model, so keep the color contribution mild.
  vec3 tint = flash.rgb / flash.a;
  float lo = min(min(tint.r, tint.g), tint.b);
  tint = mix(vec3(1.0), tint, 0.65 / max(1.0, 1.0 - lo));
  // The cached sky and stars are display values. Apply a bounded response
  // to the light increase in linear display space. This raises the sky
  // floor under the stars while preserving saturated cores and disk detail.
  vec3 remaining = exp2(-0.021 * stops * tint);
  vec3 linear = sRGBTransferEOTF(base).rgb;
  gl_FragColor = sRGBTransferOETF(vec4(1.0 - (1.0 - linear) * remaining, 1.0));
}
`,R=`uniform sampler2D ridgeline;
uniform bool prairieLighting;
uniform float centerBearing;
uniform float landscapeScale;
uniform int beamCount;
uniform vec4 beamDirections[8];
uniform vec4 beamLights[8];
uniform vec4 landscapeSky[18];
uniform vec3 auroraAmbient;
uniform vec3 auroraIncident;

// Mirror the receiver's real spherical harmonics in ENU coordinates.
// The projected cosine and solid-angle weights are in the coefficients.
vec4 skyIlluminance(vec3 n) {
  float x = n.x, y = n.y, z = n.z;
  float xx = x*x, yy = y*y, zz = z*z;
  float xz = x*z, yz = y*z, xy = 2.0*x*y, d = xx-yy;
  vec4 low = landscapeSky[0] + landscapeSky[1]*x + landscapeSky[2]*y + landscapeSky[3]*z
      + landscapeSky[4]*(3.0*zz - 1.0) + landscapeSky[5]*xz + landscapeSky[6]*yz
      + landscapeSky[7]*d + landscapeSky[8]*xy;
  vec4 high = landscapeSky[9]*(zz*(35.0*zz-30.0)+3.0)
      + (landscapeSky[10]*xz + landscapeSky[11]*yz)*(7.0*zz-3.0)
      + (landscapeSky[12]*d + landscapeSky[13]*xy)*(7.0*zz-1.0)
      + landscapeSky[14]*xz*(xx-3.0*yy) + landscapeSky[15]*yz*(3.0*xx-yy)
      + landscapeSky[16]*(d*d-xy*xy) + landscapeSky[17]*(2.0*xy*d);
  vec4 sky = low + high;
  return sky.a > 0.0 ? sky : vec4(0.0);
}

// Obstruction is evaluated at the observer, so it attenuates nearby
// receivers only. Preserve the lengths of the grouped direction vectors.
vec4 addDirectLight(vec4 light, vec3 n, float distant) {
  for (int i=0; i<beamCount; ++i) {
    vec4 beam = beamDirections[i];
    float visible = mix(1.0, distant, beam.w);
    light += beamLights[i] * (visible * max(0.0, dot(n, beam.xyz)));
  }
  return light;
}

// Compress negative spectral channels only for display. Apply inspection
// gain once, after measuring the reflected light. Decode and encode once.
vec3 showFlash(vec3 base, float stops, vec3 tint, vec3 material) {
  if (stops <= 0.0) return base;
  float lo = min(min(tint.r, tint.g), tint.b);
  tint = mix(vec3(1.0), tint, 0.65 / max(1.0, 1.0-lo));
  vec3 remaining = exp2(-0.064 * stops * material * tint);
  vec3 linear = sRGBTransferEOTF(vec4(base,1.0)).rgb;
  return sRGBTransferOETF(vec4(1.0 - (1.0-linear)*remaining, 1.0)).rgb;
}

// Sample the authored detail in texture space, independently of screen
// resolution or field of view. Suppress gradients across the cutout edge.
float relief(vec2 uv, float center) {
  vec4 tap = textureLod(ridgeline, uv, 1.75);
  float visible = smoothstep(0.5, 0.94, tap.a) * smoothstep(0.06, 0.16, tap.b);
  return mix(center, tap.g, visible);
}

vec3 landscapeResponse(vec3 base, vec3 rayDir, vec2 uv, vec4 texel,
                       vec3 solar, vec3 lunar, float phase, float city) {
  vec4 broad = textureLod(ridgeline, uv, 3.3);
  // Soft layers for this particular panorama. The near-black canopy
  // samples the light visible locally. Pale ridges see the open sky.
  float hills = smoothstep(0.035, 0.16, texel.b);
  // Tie the rock transition to world elevation, independent of the
  // panorama's vertical crop. Raise the rocky contribution near the horizon.
  float rock = hills * smoothstep(-0.089, 0.026, rayDir.y);
  vec4 branches = textureLod(ridgeline, uv, 1.4);
  float edge = clamp(1.0 - mix(branches.a, broad.a, 0.35)
                     + mix(branches.b, broad.b, 0.35) * 1.8, 0.0, 1.0);
  float skyAccess = mix(0.035 + 0.43 * edge, 0.64 + 0.34 * rock, hills);

  // Normal in the local panorama frame. Use broad relief for changes
  // of aspect and finer color information for material response.
  vec2 stepUV = 3.5 / vec2(textureSize(ridgeline, 0));
  float slope = relief(uv-stepUV*vec2(1,0), texel.g) - relief(uv+stepUV*vec2(1,0), texel.g);
  // Higher elevations use smaller v on the top-down panorama.
  float rise = relief(uv+stepUV*vec2(0,1), texel.g) - relief(uv-stepUV*vec2(0,1), texel.g);
  vec2 facing = vec2(-rayDir.x, rayDir.z) / max(1e-5, length(rayDir.xz));
  vec2 right = vec2(-facing.y, facing.x);
  vec2 aspect = facing * mix(0.9, 0.64, hills) + right * clamp(8.0*slope, -0.95, 0.95);
  float up = mix(0.36, 0.89 - 0.22*rock, hills) + clamp(3.2*rise, -0.32, 0.32);
  vec3 n = normalize(vec3(aspect, up));
  if (prairieLighting) {
    // Local grass faces mainly skyward. Feather its transition to the
    // distant folds; dark trees retain a mostly vertical receiving surface.
    float grass = 1.0 - smoothstep(-0.035, 0.002, rayDir.y);
    hills = smoothstep(0.045, 0.125, broad.b) * (1.0 - grass);
    rock = 0.0;
    n = normalize(mix(vec3(facing, 0.34 + 1.3*hills),
                      vec3(facing*0.24 + right*slope, 1.0), grass));
    skyAccess = mix(0.17 + 0.28*edge, 0.94, max(hills, grass));
  }
  // Preserve the original evaluation order on clear nights. A dark patch
  // can still receive diffuse auroral light with the meteor layer off.
  #ifdef CLOUD_RECEIVER
  if (weatherLit) base = weatherSurface(base, n, skyAccess, solar, lunar, phase, city);
  #endif
  vec4 light = vec4(0.);
  if (landscapeScale > 0.) {
    light = addDirectLight(skyIlluminance(n) * skyAccess, n, hills);
  }
  if (light.a <= 0. && auroraIncident.z <= 0.) return base;

  // Preserve the highlights and recesses in the source, while keeping
  // dark tree detail independent of noisy 0/1 texture values.
  float textureGreen = broad.g / max(0.7,broad.a);
  float detail = clamp(0.1 + 4.8*texel.g + 6.4*(texel.g-textureGreen), 0.08, 2.1);
  float exposure = prairieLighting ? smoothstep(0.03, 0.30, uv.y)
                                  : smoothstep(-0.222, -0.042, rayDir.y);
  float cover = mix(0.004, 0.31, edge) * exposure;
  float rho = mix(0.05, mix(0.05, 0.22, rock)*detail, hills);
  vec3 material = mix(vec3(0.71,1.07,1.10), vec3(0.96,0.99,1.26), rock);
  if (prairieLighting) {
    float grass = 1.0 - smoothstep(-0.035, 0.002, rayDir.y);
    // Meadow reflectance is an artistic approximation. Preserve blade
    // detail in the response without affecting the physical reference plane.
    float stalk = clamp(0.12 + 7.2*texel.g + 3.5*(texel.g-textureGreen), 0.07, 1.8);
    cover = mix(cover, 1.0, grass);
    rho = mix(rho, 0.17*stalk, grass);
    material = mix(material, vec3(1.1,1.05,0.82), grass);
  }
  // Diffuse glow reaches the meadow and exposed ridges more strongly
  // than sheltered foliage. The broad ENU moment biases facing slopes.
  float access = mix(cover, 1.0, hills);
  if (auroraIncident.z>0.) {
    float facingLight = max(0.,.25+.75*n.z+.55*dot(n.xy,auroraIncident.xy));
    vec3 reflected = rho * facingLight * skyAccess * access * material * auroraAmbient;
    #ifdef CLOUD_RECEIVER
    if (weatherLit) reflected *= terrainWeather.w;
    #endif
    vec3 linear = sRGBTransferEOTF(vec4(base,1.)).rgb;
    vec3 glow = .040*(1.-exp(-3.*reflected));
    base = sRGBTransferOETF(vec4(linear+(1.-linear)*glow,1.)).rgb;
  }

  if (light.a <= 0.0) return base;
  // A diffuse patch reflects rho*E/pi. Dividing by the reference sky
  // luminance (baselineLux/pi) cancels pi. Keep the original night image
  // as a fixed photographic baseline and add only the meteor response.
  float stops = log2(1.0 + rho * light.a * landscapeScale) * access;
  return showFlash(base, stops, light.rgb / light.a, material);
}
`,z=`varying vec3 ray;
uniform bool mapMode;
uniform bool openSky;
uniform vec2 airRange;
uniform vec3 groundLight;
uniform vec2 bandBounds;
uniform vec4 prairieWind;
uniform vec3 sun;
uniform vec3 moon;
uniform float moonPhase;
uniform float moonRadius;
#ifndef CLOUD_RECEIVER
uniform float eclipseLight;
#endif
uniform float artificialLight;
#ifdef CLOUD_COMPARISON
uniform vec2 imageSize;
uniform ivec2 modes;
uniform float divider, groundShade;
#endif

// A displaced inspection viewport can expose steep downward rays when
// the controls fold away. Roll off the final, ground-only portion smoothly.
// The derivative at the join is one, no sky-facing texel ever moves.
float groundExtension(float v, float margin) {
  float excess = max(0.0, margin - v);
  return max(0.0, v - margin) + margin * margin / (margin + excess);
}

// Project a traveling breeze onto the local ground plane, measured in eye
// heights. World-space positions stay continuous at the panorama's join.
vec2 grassOffset(vec3 d, float span) {
  vec2 ground = d.xz / -d.y;
  vec3 waves = sin(vec3(dot(ground, vec2(2.7, 1.3)),
                        dot(ground, vec2(0.6, -1.5)),
                        dot(ground, vec2(8.6, 2.7))) - prairieWind.xyz);
  vec2 breeze = vec2(0.91, 0.41) * (0.67 * waves.x + 0.17 * waves.z)
              + vec2(-0.41, 0.91) * (0.16 * waves.y);
  // Resolve lateral and depth motion in the observer's tangent frame.
  // The far grass stays rooted. The near tips bend up to 0.20 degrees.
  vec2 forward = d.xz / max(length(d.xz), 0.001);
  vec2 right = vec2(-forward.y, forward.x);
  float amplitude = 0.20 * prairieWind.w * smoothstep(0.1391731, 0.4067366, -d.y);
  return amplitude * vec2(dot(right, breeze) / 360.0,
                          dot(forward, breeze) * d.y / span);
}

void main() {
  vec3 d = normalize(ray);
  // Match the observer's clear horizon exactly. Leave all atmospheric and
  // celestial lighting above it intact, even for a partially set object.
  if (openSky) {
    if (d.y >= 0.0) discard;
    float rim = exp(22.0 * d.y);
    gl_FragColor = vec4(vec3(0.022, 0.027, 0.035) + vec3(0.060, 0.076, 0.097) * rim, 1.0);
    return;
  }
  float azimuth = atan(d.x, -d.z) - centerBearing;
  float elevation = asin(clamp(d.y, -1.0, 1.0));
  float u = azimuth / 6.2831853 + 0.5;
  float span = bandBounds.y - bandBounds.x;
  float v = groundExtension((degrees(elevation) - bandBounds.x) / span, min(10.0, -0.4 * bandBounds.x) / span);
  vec2 coord = vec2(u, 1.0 - v);
  // Correct mip gradients through the atan wrap, including the demo.
  vec2 dx = dFdx(coord);
  vec2 dy = dFdy(coord);
  dx.x -= round(dx.x);
  dy.x -= round(dy.x);
  if (v >= 1.0) discard;
  vec4 terrain = textureGrad(ridgeline, coord, dx, dy);
  // Only the opaque meadow below -8° can move. Keep original coverage,
  // mip gradients and the broad lighting pattern fixed even at the wrap.
  if (mapMode && prairieLighting && prairieWind.w > 0.0 && d.y < -0.1391731 && terrain.a == 1.0) {
    vec2 bent = coord + grassOffset(d, span);
    terrain.rgb = textureGrad(ridgeline, bent, dx, dy).rgb;
  }
  vec3 peaks = terrain.rgb * 0.84;
  if (!mapMode) {
    gl_FragColor = vec4(peaks, terrain.a);
    return;
  }

  // Qualitative exposure only. Keep the unlit, rural valley reference
  // unchanged. The atmosphere and the observer's photometry are separate.
  float lunar = moonRadius > 0.0 ? sqrt(max(0.0,moon.y)) * moonPhase * moonPhase * eclipseLight : 0.0;
  vec3 ambient = vec3(0.72,0.85,1.0) * lunar + vec3(0.68,0.48,0.30) * artificialLight;
  float day = smoothstep(-0.10, 0.24, sun.y);
  float twilight = smoothstep(-0.30, -0.035, sun.y) * (1.0-day);
  vec3 haze = vec3(0.21, 0.29, 0.35) * smoothstep(0.0, 0.22, terrain.b);
  vec3 base;
  if (prairieLighting) {
    // Irregular patches of dry stems and cooler shaded undergrowth. Keep
    // the canopy transition broad enough to avoid a straight horizon line.
    float ground = 1.0 - smoothstep(-0.061, 0.010, d.y + 0.02 * terrain.b);
    float patchTint = textureLod(ridgeline, coord, 4.0).g;
    float grain = sqrt(smoothstep(0.002, 0.11, terrain.g));
    vec3 tips = mix(vec3(0.51,0.51,0.27),vec3(0.74,0.58,0.36),smoothstep(0.023,0.046,patchTint));
    vec3 meadow = mix(vec3(0.086,0.096,0.069),tips,grain);
    vec3 distanceColor = vec3(0.075,0.095,0.089) + haze*1.54 + peaks*0.74;
    base = mix(peaks * (1.0 + ambient + twilight), mix(distanceColor,meadow,ground), day);
  } else {
    float canopy = 1.0-smoothstep(0.015,0.074,terrain.b);
    vec3 forest = vec3(0.042,0.073,0.061) + 2.1 * peaks;
    vec3 daylight = mix(peaks * 1.58 + haze, forest, canopy);
    base = mix(peaks * (1.0 + ambient + twilight), daylight, day);
  }
  if(gl_FragCoord.x>=airRange.x && gl_FragCoord.x<airRange.y)base*=groundLight;
  #ifdef CLOUD_COMPARISON
  if ((gl_FragCoord.x < divider * imageSize.x ? modes.x : modes.y) != 0) base *= groundShade;
  #endif
  bool lit = landscapeScale > 0.0 || auroraIncident.z > 0.0;
  #ifdef CLOUD_RECEIVER
  lit = lit || weatherLit;
  #endif
  if (terrain.a > 0.0 && lit)
    base = landscapeResponse(base, d, coord, terrain, sun, moon, moonPhase, artificialLight);
  gl_FragColor = vec4(perceivedDiffuse(base), terrain.a);
}
`,B=`// Ground-relative km. Sources use unit incident irradiance. All returned
// radiances are per steradian. No exposure, observer settings or display gain.
uniform sampler2D airColumns;
uniform vec3 molecular, aerosol, ozone;
uniform float groundRadius, scaleHeight, asymmetry, singleAlbedo;
uniform vec2 passSize;
const float invSphere = 0.07957747154594767;

vec2 texelUV(vec2 q, ivec2 n) {
  vec2 size = vec2(n);
  return (clamp(q,0.,1.)*(size-1.)+.5)/size;
}
vec3 extinctionRGB(vec3 path) {
  return molecular*path.x + aerosol*path.y + ozone*path.z;
}
vec3 airDensity(float h) {
  return vec3(exp(-h/8.),exp(-h/scaleHeight),max(0.,1.-abs(h-25.)/15.));
}
vec3 incidentLight(float h,float up) {
  vec2 uv = vec2(.5+.5*sign(up)*sqrt(abs(up)),sqrt(max(h,0.)*.01));
  vec4 value = textureLod(airColumns,texelUV(uv,textureSize(airColumns,0)),0.);
  // Shadow nodes have zero columns. Interpolate only the lit portion.
  return value.a*exp(-extinctionRGB(value.rgb/max(.0001,value.a)));
}
vec3 scatterSource(vec3 layer,float c) {
  float g=asymmetry;
  float f=max(.0001,1.+g*g-2.*g*c);
  return invSphere*(molecular*layer.x*.75*(1.+c*c)
      + aerosol*layer.y*singleAlbedo*(1.-g*g)/(f*sqrt(f)));
}
// Exact segment integral for a constant source, including zero loss.
vec3 segmentWeight(vec3 loss) {
  return mix(vec3(1.)-.5*loss,(1.-exp(-loss))/max(loss,vec3(.00001)),step(.001,loss));
}
float heightOnRay(float delta) {
  return max(0.,delta/(sqrt(groundRadius*groundRadius+delta)+groundRadius));
}
// Fourth-root encoding protects dim twilight and works on byte-only targets.
vec4 packLight(vec3 value) { return vec4(sqrt(sqrt(clamp(.25*value,0.,1.))),1.); }
vec3 unpackLight(vec3 encoded) { vec3 t=encoded*encoded; return 4.*t*t; }
`,V=`uniform float groundAlbedo;
// Average incoming single-scattered light and the survival of an isotropic
// incident field over equal solid angles. Sum successive orders by the
// local geometric-series approximation (Hillaire 2020, section 5.5).
void main(){
  vec2 uv=(gl_FragCoord.xy-.5)/(passSize-1.);
  float x=2.*uv.x-1.;
  float sourceUp=x*abs(x),h0=100.*uv.y*uv.y;
  float r=groundRadius+h0;
  vec3 sum=vec3(0.),feedback=vec3(0.);
  const int count=48;
  for(int i=0;i<count;i++){
    float up=(float(i)+.5)*(2./float(count))-1.;
    float a=2.39996323*float(i);
    float c=up*sourceUp+sqrt((1.-up*up)*(1.-sourceUp*sourceUp))*cos(a);
    float b=r*up;
    float inner=b*b-h0*(r+groundRadius);
    bool ground=up<0. && inner>=0.;
    float lengthKm=ground?-b-sqrt(max(0.,inner)):
        sqrt(max(0.,b*b+(100.-h0)*(r+groundRadius+100.)))-b;
    vec3 beam=vec3(1.);
    float last=0.;
    for(int j=1;j<=20;j++){
      float t=float(j)/20.;
      // Ground endpoints need extra samples in the lower atmosphere.
      float end=lengthKm*(ground?t*(2.-t):t*t);
      float s=.5*(last+end);
      float h=heightOnRay(h0*(r+groundRadius)+s*(2.*b+s));
      float mu=(r*sourceUp+c*s)/(groundRadius+h);
      vec3 ds=airDensity(h)*(end-last);
      vec3 loss=extinctionRGB(ds),factor=beam*segmentWeight(loss);
      sum+=factor*incidentLight(h,mu)*scatterSource(ds,c);
      feedback+=factor*(ds.x*molecular+ds.y*singleAlbedo*aerosol);
      beam*=exp(-loss);
      last=end;
    }
    if(ground){
      float mu=(r*sourceUp+c*lengthKm)/groundRadius;
      sum+=beam*groundAlbedo*max(0.,mu)*incidentLight(0.,mu)*(4.*invSphere);
      feedback+=beam*groundAlbedo;
    }
  }
  gl_FragColor=packLight(sum/max(vec3(.02*float(count)),vec3(float(count))-feedback));
}
`,H=`uniform float sourceUp;
uniform sampler2D indirect;
void main(){
  vec2 uv=(gl_FragCoord.xy-.5)/(passSize-1.);
  float up=uv.y*uv.y;
  float c=clamp(up*sourceUp+sqrt(max(0.,(1.-up*up)*(1.-sourceUp*sourceUp)))*cos(3.14159265*uv.x*uv.x),-1.,1.);
  float b=groundRadius*up;
  float lengthKm=sqrt(b*b+100.*(2.*groundRadius+100.))-b;
  vec3 beam=vec3(1.),sum=vec3(0.);
  float last=0.;
  for(int i=1;i<=40;i++){
    float t=float(i)/40.;
    float end=lengthKm*t*t,s=.5*(last+end);
    float h=heightOnRay(s*(2.*b+s));
    float mu=(groundRadius*sourceUp+c*s)/(groundRadius+h);
    vec3 ds=airDensity(h)*(end-last);
    vec3 loss=extinctionRGB(ds);
    vec2 coord=texelUV(vec2(.5+.5*sign(mu)*sqrt(abs(mu)),sqrt(.01*h)),textureSize(indirect,0));
    vec3 diffuse=unpackLight(textureLod(indirect,coord,0.).rgb);
    vec3 source=incidentLight(h,mu)*scatterSource(ds,c)+diffuse*(molecular*ds.x+singleAlbedo*aerosol*ds.y);
    sum+=beam*segmentWeight(loss)*source;
    beam*=exp(-loss);
    last=end;
  }
  gl_FragColor=packLight(sum);
}
`,U=`// Directional radiance, entirely independent of display controls.
// The reference sky remains intact outside the enabled viewport interval.
uniform vec2 airRange;
uniform sampler2D solarView;
uniform sampler2D lunarView;

vec3 fromDome(sampler2D dome,vec3 d,vec3 source) {
  vec2 size=vec2(textureSize(dome,0));
  float c=dot(d.xz,d.xz)<1e-10 || dot(source.xz,source.xz)<1e-10 ? 1. :
     dot(normalize(d.xz),normalize(source.xz));
  vec2 uv=sqrt(vec2(acos(clamp(c,-1.,1.))/3.14159265,clamp(d.y,0.,1.)));
  vec3 q=textureLod(dome,(uv*(size-1.)+.5)/size,0.).rgb;
  q*=q;
  return 4.*q*q;
}

vec3 clearAirColor(vec3 d,vec4 light,vec3 night,vec3 originalSun) {
  if(moonRadius>0. && moon.y>0. && light.g>0.){
    // Preserve the empirical lunar luminance and phase. Use only the
    // normalized chromaticity of scattered light for its diffuse tint.
    vec3 L=fromDome(lunarView,d,moon);
    vec3 tint=L/max(.000001,dot(L,vec3(.213,.715,.072)));
    night*=mix(vec3(1.),sqrt(clamp(tint,.35,1.8)),.54*light.g);
  }
  if(light.b<=0.)return night;
  vec3 sky=originalSun;
  if(sun.y>-.21) {
    vec3 L=fromDome(solarView,d,sun);
    float day=smoothstep(-.025,.38,sun.y);
    float golden=1.-smoothstep(.03,.21,abs(sun.y));
    float facing=max(0.,dot(d,sun));
    // Adapt to the astronomical clock rather than the camera's exposure
    // history. Ease into the measured twilight regime at deep depression.
    float exposure=mix(15.,10.,day)*(1.+8.*smoothstep(.0,.115,-sun.y));
    // Display white balance, independent of the linear light tables.
    vec3 tint=mix(vec3(.67,.92,1.34),vec3(1.18,.78,.72),golden*pow(facing,5.));
    vec3 mapped=1.-exp(-L*exposure*tint);
    float luma=dot(mapped,vec3(.213,.715,.072));
    mapped=clamp(mix(vec3(luma),mapped,1.1+.17*golden),0.,1.);

    vec3 twilight=sRGBTransferEOTF(vec4(originalSun,1.)).rgb;
    float weight=smoothstep(-.21,-.03,sun.y)*(1.-.34*golden*smoothstep(.0,.04,-sun.y));
    sky=sRGBTransferOETF(vec4(mix(twilight,mapped,weight),1.)).rgb;
  }
  vec3 base=sRGBTransferEOTF(vec4(night,1.)).rgb;
  vec3 solar=sRGBTransferEOTF(vec4(sky,1.)).rgb;
  return sRGBTransferOETF(vec4(mix(base,solar,light.b),1.)).rgb;
}
`,W=`// Normal tail probability at |x|, Abramowitz & Stegun 7.1.26.
float tail(float x) {
  float t = 1.0 / (1.0 + 0.231641888 * abs(x));
  return 0.5 * t * (0.254829592 + t * (-0.284496736 + t * (1.421413741
    + t * (-1.453152027 + t * 1.061405429)))) * exp(-0.5 * x * x);
}

// Average unit-integral Gaussian over a uniform line. The longitudinal
// and transverse axes may have different widths in a projected atmosphere.
float sweptGaussian(vec2 offset, float lenPx, vec2 widths) {
  float len = lenPx / widths.x;
  vec2 p = abs(offset) / widths;
  if (len < 0.35) {
    // Match the second moment instead of subtracting two near-equal CDFs.
    float variance = 1.0 + len*len/12.0;
    return 0.159154943 * exp(-0.5 * (p.x*p.x/variance + p.y*p.y))
           * inversesqrt(variance) / (widths.x * widths.y);
  }
  vec2 bounds = p.x + vec2(-0.5, 0.5) * len;
  float first = tail(bounds.x);
  float area = (bounds.x < 0.0 ? 1.0-first : first) - tail(bounds.y);
  return 0.3989422804 * exp(-0.5*p.y*p.y) * max(0.0, area) / (widths.x * widths.y * len);
}
`,G=`// Display colors for an unobstructed ray. The sampled sky brightness and
// contributions come from the shared linear-radiance model. None of this
// display response is fed back into that model.
vec3 nightAir(vec4 light, float h, float haze) {
  float horizon = exp(-5.5*h);
  float veil = exp(-2.4*h);
  vec3 color = vec3(.009,.016,.036) + vec3(.058,.078,.135)*veil;
  color += vec3(.068,.078,.086)*horizon*horizon;
  float glow = 1. - exp(-.19*max(0.,22.-light.r));
  vec3 city = mix(vec3(.356,.340,.360),vec3(.485,.362,.277),haze);
  color += light.a*glow*(city + vec3(.26,.148,.055)*horizon);
  vec3 lunar = mix(vec3(.147,.227,.367),vec3(.352,.398,.486),haze);
  color += light.g*glow*lunar;
  return color;
}

vec3 solarAir(vec3 d, float h, float haze, float day) {
  float toward = clamp(.5 + .5*dot(d.xz,sun.xz),0.,1.);
  float low = exp(-4.0*h);
  float twilight = smoothstep(-.309,-.066,sun.y);
  vec3 zenith = mix(vec3(.016,.031,.076),vec3(.070,.183,.374),twilight);
  vec3 horizon = mix(vec3(.048,.077,.153),vec3(.436,.554,.718),twilight);
  vec3 dusk = mix(zenith,horizon,low);
  // A broad cool arch and a narrower peach band face the true Sun.
  // Let the warm lobe expand upward as the Sun approaches the horizon.
  float warm = smoothstep(-.288,-.034,sun.y)*(1.-smoothstep(.0,.19,sun.y));
  float reach = mix(12.,4.6,warm);
  float arch = pow(toward,3.)*exp(-h*reach);
  float nearSun = pow(toward,12.)*exp(-h*reach*.48);
  dusk += warm*(arch*vec3(.47,.115,-.145)+nearSun*vec3(.226,.090,-.036));
  // Pink antisolar arch over the rising or setting shadow of Earth.
  float belt = h+sun.y-.033;
  float opposite = (1.-toward)*(1.-toward);
  float shadow = smoothstep(-.224,-.093,sun.y)*(1.-smoothstep(-.052,.01,sun.y));
  dusk += opposite*shadow*(exp(-275.*belt*belt)*vec3(.159,.044,.061)
                        - exp(-17.*h)*vec3(.184,.183,.148));
  vec3 blue = mix(vec3(.149,.371,.692),vec3(.812,.872,.931),
                  clamp(.46*haze+.69*low,0.,1.));
  vec3 sky = mix(dusk,blue,day);
  float separation = distance(d,sun);
  sky += day*exp(-1.8*separation*separation)*vec3(.26,.197,.126);
  return sky;
}

// Display radii belong to the sky and sharp cloud composite only. Whole-sky
// scattering, eclipse/contact geometry and shadowing use physical radii.
uniform vec2 diskScale;
uniform float diskGlare;
vec2 diskFactors() { return diskScale; }
float drawnSun() { return sunRadius * diskFactors().x; }
float drawnMoon() { return moonRadius * diskFactors().y; }
float glareWeight() { return diskGlare; }

// Compress only the brightest channels near the solar disk. Preserve more
// gold near sunset and keep a narrow, luminous shoulder at the enlarged limb.
vec3 solarShoulder(vec3 base,float separation) {
  vec3 ceiling = mix(vec3(1.,.970,.805),vec3(.928,.970,1.),smoothstep(.10,.30,sun.y));
  float crown = .017 * exp(-32.*max(0.,separation-drawnSun()));
  vec3 span = min(vec3(1.),ceiling+crown) - .765;
  vec3 excess = max(vec3(0.),base-.765);
  return base-excess + span*(1.-exp(-excess/span));
}

vec3 sunDisk(vec3 color,vec3 d,float pixel) {
  if (sunRadius<=0. || sun.y < -sunRadius) return color;
  float separation = distance(d,sun);
  float disk = 1. - smoothstep(drawnSun()-.5*pixel,drawnSun()+.5*pixel,separation);
  float halo = .69*exp(-31.*separation) + .21*exp(-4.*separation);
  float enhancement = glareWeight();
  // The cloud pass requests the direct source on black. Grading it here
  // would apply the glare adjustment twice.
  if (enhancement > 0. && separation < .38 && any(greaterThan(color,vec3(0.)))) {
    vec3 transmission = redden(lossAt(sun.y));
    vec3 base = color + transmission * halo * smoothstep(-sunRadius,.045,sun.y);
    vec3 mapped = solarShoulder(base,separation);
    float weight = enhancement*(1.-smoothstep(.12,.38,separation));
    // Mix fractional coverage after clipping to preserve the white limb.
    vec3 limb = mix(mapped,min(vec3(1.),mapped+2.*transmission),disk);
    return mix(min(vec3(1.),base+2.*disk*transmission),limb,weight);
  }
  return color + redden(lossAt(sun.y))*(2.*disk+halo*smoothstep(-sunRadius,.045,sun.y));
}
`,K=`uniform mat3 worldToLunar;
uniform sampler2D lunarSurface;
uniform bool lunarMapped;
uniform vec3 eclipseOffset; // shadow axis to lunar center, km
uniform vec3 eclipseAxis;   // away from Sun in east/up/south coordinates
uniform vec2 eclipseRadii;  // umbra, penumbra in km, both zero outside eclipse

const float lunarKm = 1737.4;

float axisDistanceKm(vec3 n) {
  vec3 inPlane = n - eclipseAxis * dot(n,eclipseAxis);
  return length(eclipseOffset + lunarKm * inPlane);
}

// Visible fraction of the finite solar disk from a point on the Moon.
// Integrate the two segments of the common chord using solar radii.
float directSolarFraction(float radiusKm) {
  if (radiusKm <= eclipseRadii.x) return 0.;
  if (radiusKm >= eclipseRadii.y) return 1.;
  float solar = .5 * (eclipseRadii.y - eclipseRadii.x);
  float earth = .5 * (eclipseRadii.y + eclipseRadii.x) / solar;
  float d = radiusKm / solar;
  float x = clamp(.5 * (d*d + 1. - earth*earth) / d,-1.,1.);
  float y = sqrt(max(0.,1. - x*x));
  float blocked = atan(y,x) + earth*earth*atan(y,d-x) - d*y;
  return clamp(1. - blocked/3.141592654,0.,1.);
}

// The source is the display-referred LROC color mosaic, with (0°,0°)
// at its center. Use an angular footprint instead of longitude derivatives
// across the wrap, or implicit derivatives inside a tiny moving branch.
vec3 moonTone(vec3 normal, float pixelRadius, float limb) {
  if (!lunarMapped) return vec3(.91,.90,.88);
  vec3 p = worldToLunar * normal;
  float r = length(p.xy);
  vec2 uv = vec2(.5 + (r > 1.e-6 ? atan(p.y,p.x)/6.283185307 : 0.),
                 .5 + atan(p.z,r)/3.141592654);
  float footprint = float(textureSize(lunarSurface,0).x) * pixelRadius /
                    (6.283185307 * max(.13,limb) * max(.15,r));
  vec3 texel = textureLod(lunarSurface,uv,log2(max(1.,footprint))).rgb;
  float value = dot(texel,vec3(.212639,.715169,.072192));
  return vec3(.846) + 1.10 * (value-.645) + .33 * (texel-value);
}

// Display transfer only. The physical, integrated light drives the
// environment separately. Average two points over a projected pixel in
// the shadow gradient, bounding both by the actual limb. In totality
// no sample can acquire direct light from outside the Moon.
vec3 eclipseTone(vec3 n, float scale) {
  float radiusKm = axisDistanceKm(n);
  float separation = length(eclipseOffset);
  float footprint = .288675 * lunarKm * min(scale,1.);
  float direct = .5 * (directSolarFraction(max(separation-lunarKm,radiusKm-footprint)) +
                       directSolarFraction(min(separation+lunarKm,radiusKm+footprint)));
  if (direct >= 1.) return vec3(1.);
  float depth = radiusKm / eclipseRadii.x;
  float rim = min(1., depth);
  vec3 copper = mix(vec3(.185,.052,.035),vec3(1.21,.78,.395),
                    pow(vec3(rim),vec3(1.30,1.65,2.1)));
  float cool = smoothstep(.925,1.045,depth) * (1.-smoothstep(.01,.23,direct));
  copper = mix(copper,vec3(.65,.79,.92),cool*.70);
  // Recover shadow texture gradually with passage into the umbra.
  // Respond to position rather than the much steeper loss of flux at
  // second contact, so a thin bright limb stays distinct on either side.
  float distanceToTotality = separation / (eclipseRadii.x - lunarKm);
  float gain = mix(.986,.125,smoothstep(.76,1.58,distanceToTotality));
  float contrast = 1. / (1. + 170. * eclipseLight);
  float shoulder = 3.5 + 160.*contrast*contrast;
  float response = (1.+shoulder)*direct / (1.+shoulder*direct);
  return sqrt(mix(copper*copper*gain*gain,vec3(1.),response));
}

vec3 lunarDisk(vec3 color, vec3 d, float pixel, float daylight, float skyMag) {
  if (moonRadius <= 0. || moon.y < -moonRadius) return color;
  float separation = distance(d,moon);
  float loss = lossAt(moon.y);
  vec3 transmitted = redden(loss) * exp2(-.598 * loss);
  // The physical sky grid already contains distributed moonlight. This
  // tight aureole belongs to display optics and never feeds sighting odds.
  float glare = pow(moonPhase,.72) * (1. - .95*daylight)
              * smoothstep(-moonRadius,.04,moon.y);
  float edge = separation - 2.*sin(.5*drawnMoon());
  float outside = max(0.,separation - 2.*sin(.5*moonRadius));
  // Separate the camera's few-pixel glare from the angular haze.
  vec3 tangent = d - moon * dot(moon,d);
  float facing = dot(tangent,lunarSun) / max(drawnMoon(),length(tangent));
  float brightSide = mix(smoothstep(-.18,.32,facing),1.,smoothstep(.64,.97,moonPhase));
  float optical = .24*brightSide*exp(-abs(edge) * max(190.,.55/pixel));
  if (eclipseRadii.x > 0.) {
    glare *= pow(clamp(eclipseLight,0.,1.),.65);
    if (optical > .0001) {
      vec3 rim = tangent / max(length(tangent),1.e-7);
      optical *= smoothstep(eclipseRadii.x,eclipseRadii.y,axisDistanceKm(rim));
    }
  }
  vec3 halo = vec3(.76,.85,1.) * transmitted * glare *
              (optical + .085*exp(-outside*29.));
  if (edge >= pixel) return color + halo;

  // Re-intersect the real sphere at the corresponding angle inside
  // the enlarged limb so surface features and phase stay registered.
  vec3 surfaceRay = d;
  float factor = diskFactors().y;
  float r = length(tangent);
  if (factor != 1. && r > 1.e-7) {
    float angle = atan(r,dot(d,moon)) / factor;
    surfaceRay = moon*cos(angle) + tangent*(sin(angle)/r);
  }
  vec3 impact = (surfaceRay * dot(moon,surfaceRay) - moon) / sin(moonRadius);
  float limb = sqrt(max(0.,1. - dot(impact,impact)));
  vec3 normal = normalize(impact - limb*surfaceRay);
  float mu = dot(normal,lunarSun);
  float scale = pixel / drawnMoon();
  float width = max(.0001,.5 * scale / max(.28,limb));
  float lit = smoothstep(-width,width,mu);
  float incidence = max(0.,mu);
  // A Lommel-Seeliger term preserves the bright full Moon's limb.
  // The small diffuse term softens the transition to the terminator.
  float scatter = 2.*incidence / max(.001,incidence+limb);
  float direct = .82*scatter + .18*sqrt(incidence);
  float excess = max(0.,direct-.89);
  direct = min(.89,direct)+excess/(1.+6.*excess);
  vec3 surface = moonTone(normal,scale,limb);
  vec3 sunlit = vec3(1.061,1.035,.997) * direct;
  if (eclipseRadii.x > 0.) sunlit *= eclipseTone(normal,scale);
  // A crescent has a nearly full Earth in its sky. Suppress the estimate
  // near conjunction, in daylight and under bright city skies.
  float earth = (1.-moonPhase)*(1.-moonPhase) * smoothstep(.002,.07,moonPhase)
              * smoothstep(14.,20.5,skyMag) * (1.-daylight);
  // The faint Earth-lit floor continues across the terminator. Fade it
  // only once direct light dominates, avoiding a dark line at grazing incidence.
  float shadow = 1.-smoothstep(.0,.40,direct*lit);
  vec3 reflected = vec3(.148,.169,.213)*earth*shadow + sunlit*lit;
  // Retain the diffuse haze across the dark hemisphere. Cutting off the
  // entire glow at the edge would leave a luminous ring around a crescent.
  vec3 disk = color + shadow*halo + transmitted * surface * reflected * max(vec3(.10),1.-color*1.03);
  float coverage = 1.-smoothstep(-.5*pixel,.5*pixel,edge);
  return mix(color + halo,disk,coverage);
}
`,q=`varying vec3 ray;
uniform sampler2D noiseMap;
uniform mat3 worldToGalactic;
uniform bool mapMode;
uniform bool milkyWay;
uniform bool detailed;
uniform float surveyBlend;
uniform sampler2D surveyLight;
uniform sampler2D surveyColor;

// The two channels carry independent noise for dust and dark lanes.
// Sampling the unit direction keeps detail fixed during a pan across north.
vec2 dustNoise(vec2 p) {
  vec2 sum = vec2(0.0);
  float weight = 0.46;
  for (int i = 0; i < 8; i++) {
    sum += weight * (texture2D(noiseMap, p / 256.0).rg - 0.5);
    p = mat2(1.76, 1.11, -1.11, 1.76) * p;
    weight *= 0.69;
  }
  return sum;
}

vec3 illustrativeGalaxy(vec3 d) {
  // Parametrize around the belt's own equator to avoid stretching at high altitudes.
  vec3 pole = normalize(vec3(-0.62, 0.803, 0.65));
  vec3 center = normalize(vec3(0.0, pole.z, -pole.y));
  vec3 gal = mapMode ? worldToGalactic * d : vec3(dot(d, center), dot(d, cross(center, pole)), dot(d, pole));
  float latitude = gal.z;
  if (abs(latitude) > 0.5) return vec3(0.0);
  float longitude = atan(gal.y, gal.x);
  // Wrap the galactic equator around a ring so the procedural texture
  // crosses the longitude seam continuously near the Galactic anticenter.
  vec2 p = mapMode ? normalize(gal.xy) * (1.0 + latitude) : vec2(longitude, latitude);
  p *= 16.0;
  vec2 cloud = dustNoise(p);
  vec2 fine = dustNoise(p * 5.8 + 24.3);
  float dist = abs(latitude + 0.115 * cloud.g + 0.029 * fine.r);
  float band = exp(-dist * dist * 74.0);
  float dust = exp(-dist * dist * 610.0) * clamp(0.98 + fine.g, 0.25, 1.0);
  float density = max(0.0, 0.56 + cloud.r * 1.2 + fine.r * 0.91);
  float core = exp(-9.0 * pow(abs(longitude + (mapMode ? 0.0 : 0.63)), 2.0));
  vec3 tint = mix(vec3(0.36, 0.43, 0.74), vec3(1.0, 0.66, 0.61),
                  clamp(0.82 * core + fine.g + cloud.g + 0.05, 0.0, 1.0));
  float wisps = texture2D(noiseMap, p * 0.37).r;
  float light = density * (0.29 + core * 0.39) * band * (1.0 - dust);
  return tint * light * (0.5 + wisps) + vec3(0.067, 0.080, 0.145) * sqrt(band) * density;
}

vec3 demoSky(vec3 d, float h) {
  // Art-directed display colors for the demo, without a photographic tone mapper.
  vec3 color = vec3(0.006, 0.015, 0.047);
  color += vec3(0.040, 0.103, 0.252) * exp(-h * 3.0);
  color += vec3(0.39, 0.37, 0.40) * exp(-h * 9.0);
  float west = smoothstep(-0.3, 0.6, -d.x);
  color += vec3(0.90, 0.38, 0.028) * exp(-h * (33.0 - 15.0 * west));
  color.b *= 0.64 + 0.36 * smoothstep(0.0, 0.09, h);
  return color + illustrativeGalaxy(d) * smoothstep(0.0, 0.2, h);
}

// NASA SVS Galactic plate carrée. Longitude increases left. The EXR
// decoder delivered south-first rows. Use an angular pixel footprint for
// mip selection so a +/-pi seam never appears as a screen-wide derivative.
vec3 surveyedGalaxy(vec3 d, float pixel) {
  vec3 g = worldToGalactic * d;
  float radius = length(g.xy);
  if (radius < 1e-6) return vec3(0.0);
  vec2 uv = vec2(0.5 - atan(g.y,g.x)/6.283185307,
                 0.5 + atan(g.z,radius)/3.141592654);
  float footprint = pixel * float(textureSize(surveyLight,0).x) / 6.283185307;
  float lod = log2(max(1.0,footprint/max(radius,.125)));
  float light = textureLod(surveyLight,uv,lod).r;
  vec2 tint = textureLod(surveyColor,uv,max(0.0,lod-2.0)).rg;
  vec2 ratio = exp2((tint-.5)/.42);
  vec3 hue = vec3(ratio.x,1.0,ratio.y);
  hue /= dot(hue,vec3(.212639,.715169,.072192));
  float chroma = (detailed ? .66 : .31) * smoothstep(.05,.65,light);
  vec3 silver = mix(vec3(.81,.90,1.12),vec3(.95,.98,1.04),light);
  float value = detailed ? .36 * light : .245 * light;
  return value * silver * mix(vec3(1.0),hue,chroma);
}

vec3 localSky(vec3 d, float h) {
  float pixel = max(length(dFdx(d)), length(dFdy(d)));
  vec4 light = skyAt(d);
  float day = smoothstep(-.095,.148,sun.y);
  float loss = lossAt(h);
  float haze = 1.-exp(-.45*loss);
  vec3 color = nightAir(light,h,haze);
#ifdef CLEAR_SKY
  if(gl_FragCoord.x>=airRange.x && gl_FragCoord.x<airRange.y){
    vec3 legacy=light.b>0. ? solarAir(d,h,haze,day) : color;
    color=clearAirColor(d,light,color,legacy);
  } else
#endif
  if (light.b>0.) color = mix(color, solarAir(d,h,haze,day),light.b);
  color = sunDisk(color,d,pixel);

  // This is a display term over the existing sky, independent of the
  // numerical observer. A dark lunar limb must occult Galactic structure.
  float background = contrastGain(light.r) * pow(10.0, -0.18 * loss);
  background *= smoothstep(16.9,20.4,light.r);
  if (moonRadius > 0.0)
    background *= smoothstep(drawnMoon()-.5*pixel,drawnMoon()+.5*pixel,distance(d,moon));
  if (milkyWay && background > .0001 && d.y > 0.0) {
    // Preserve both endpoints. Avoid procedural noise once the survey has
    // settled, and never sample survey textures before both are installed.
    vec3 band;
    if (surveyBlend >= 1.0) band = surveyedGalaxy(d,pixel);
    else if (surveyBlend <= 0.0) band = illustrativeGalaxy(d);
    else band = mix(illustrativeGalaxy(d), surveyedGalaxy(d,pixel), smoothstep(0.0,1.0,surveyBlend));
    color += band * background * redden(loss);
  }
  color = cometLight(color, d, pixel, light.r, loss);
  return lunarDisk(color, d, pixel, day, light.r);
}

void main() {
  vec3 d = normalize(ray);
  float h = max(d.y, 0.0);
  vec3 color = mapMode ? localSky(d, h) : demoSky(d, h);
  float grain = texture2D(noiseMap, gl_FragCoord.xy / 256.0).r - 0.5;
  float strength = 0.014 + color.b * 0.036;
  if (mapMode) strength = .009 + .006*clamp(color.b,0.,1.);
  gl_FragColor = vec4(color + grain * strength, 1.0);
}
`,J=`// Apparent visual magnitude above the atmosphere and a stable phase key.
attribute vec2 photometry;
attribute vec3 starTint;
#ifdef PLANET_LAYER
attribute float angularDiameter;
uniform float planetDeficit;
uniform float planetFocalPx;
#else
attribute float response;
uniform bool previewActive;
#endif
uniform bool detailed;
uniform float pixelScale;
uniform float phaseTime;
uniform float scintillation;
uniform mat3 celestialToWorld;
uniform vec2 drawingSize;
uniform vec2 diskScale;
uniform sampler2D starLimit;
uniform sampler2D auroraResponse;
varying vec2 centerPx;
varying vec3 starColor;
varying vec3 energy;
varying vec3 spread;

void hideStar() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  gl_PointSize = 1.0;
}

// Fixed observer optics evaluated against the same luminance as the flight
// samples. The lookup covers the whole display range, sampled at texel centers.
float thresholdAt(float mag) {
  float n=float(textureSize(auroraResponse,0).x);
  return texture2D(auroraResponse, vec2((.5+(n-1.)*mag/24.)/n,.5)).r;
}

// Whole cycles keep the wrap seamless. The HIP key varies the frequencies
// as well as the offsets. Only surviving points pay for the waves.
float twinkle(float key, float elevation, float amount, inout vec3 color) {
  vec3 phase = fract(key * vec3(1.0, 131.0, 977.0));
  vec3 cycles = floor(vec3(411.0, 1229.0, 3187.0) + phase*vec3(703., 1531., 2153.));
  vec3 wave = sin(6.2831853 * fract(phase.yzx + cycles*fract(phaseTime)));
  float low = 1.0 - elevation;
  float strength = 0.10 + 0.38 * low * low;
#ifndef PLANET_LAYER
  // Catalog magnitude controls prominence. Extinction and the visibility
  // cutoff have already been applied independently of this display effect.
  float prominent = 1.0 - smoothstep(1.8, 4.6, photometry.x);
  strength *= mix(0.14, 1.0, prominent);
  float tint = prominent * (1.0 - smoothstep(0.0, 0.5, elevation));
  if (tint > 0.0) {
    // A separate beat trades warm and cool light below 30 degrees. Remove
    // its luminance component so the color shift cannot brighten the star.
    float cyclesRGB = 1737.0 + floor(2093.0 * fract(37.0 * key));
    float chroma = sin(6.2831853 * fract(phase.z + cyclesRGB * fract(phaseTime)));
    vec3 shift = color * vec3(1.0, 0.0, -1.0);
    shift -= color * dot(shift, vec3(.212639,.715169,.072192));
    color += shift * (0.18 * tint * amount * chroma * (0.75 + 0.25 * wave.y));
  }
#endif
  return 1.0 + amount * strength * dot(wave,vec3(.47,.33,.20));
}

void main() {
  vec3 local = celestialToWorld * position;
  vec2 factor = diskScale;
  if (local.y <= 0.0 || distance(local, moon) < moonRadius*factor.y ||
      distance(local, sun) < sunRadius*factor.x) {
    hideStar();
    return;
  }
  vec4 clip = projectionMatrix * modelViewMatrix * vec4(local,1.0);
  if (clip.w <= 0.0 || any(greaterThan(abs(clip.xy), clip.ww * 1.15))) {
    hideStar();
    return;
  }

  float loss = lossAt(local.y);
  float magnitude = photometry.x + loss;
  // The display table has a fixed sensitivity. It is the threshold for
  // transmitted magnitudes; the free observer controls never enter it.
  vec2 uv = skyUV(local);
  float margin = texture2D(starLimit,uv).r - magnitude;
  float clearMag=texture2D(skyLight,uv).r;
  float skyMag=auroraMagnitude(local,clearMag);
  if (skyMag<clearMag)
    margin+=min(0.,thresholdAt(skyMag)-thresholdAt(clearMag));
#ifdef D2_INTERACTION
  // A neighboring shadow can increase contrast along a clear sightline.
  // Sample before the display cutoff and before spreading point light.
  vec3 sightline=normalize(local);
  float depth=depthAlong(0,sightline,1e5,96);
  magnitude+=1.08573620475813*depth;
  if (weatherLit) {
    #ifdef PLANET_LAYER
    skyMag=weatherMagnitude(sightline,exp(-depth));
    #else
    // Recovery's catalog response already includes flash contrast. Apply
    // it relative to the steady cloudy background exactly once.
    skyMag=previewActive ? cloudSkyMag(sightline,exp(-depth))
                         : weatherMagnitude(sightline,exp(-depth));
    #endif
    margin=cloudStellarLimit(skyMag)+.2-magnitude;
  } else margin-=1.08573620475813*depth;
#endif
#ifdef PLANET_LAYER
  // Recovery preview only. Planets have no HIP-indexed scientific history.
  margin -= planetDeficit;
#endif
  float visible = smoothstep(-.72,.5,margin + (detailed ? .52 : 0.0));
  if (visible <= 0.0) {
    hideStar();
    return;
  }

  float gain = contrastGain(skyMag);
  float intensity = 15.5 * exp2(-.74*magnitude) * pow(gain,.24);
  if (detailed) intensity *= mix(1.08,1.72,smoothstep(1.0,6.5,magnitude));
#ifdef PLANET_LAYER
  // Limit glare at magnitudes brighter than the brightest catalog star.
  float excess = max(0.0, intensity - 28.0);
  intensity = min(28.0, intensity) + excess / (1.0 + excess / 45.0);
#endif
  float bright = smoothstep(1.0,14.0,intensity);
  float envelope = .16 * smoothstep(.5,6.0,intensity);
  float halo = .18*bright;
#ifdef PLANET_LAYER
  float glare = smoothstep(25.0,72.0,intensity);
  halo += .24 * glare;
#endif
  float core = 1.0 - envelope - halo;
  // Broaden the bright end gradually. Intensity is the *integral* of
  // the display profile in CSS-pixel units, never a stellar angular size.
  float sigma = sqrt(.46*.46 + core * intensity / 5.25);
  spread = vec3(sigma, 1.18 + 1.10*bright, 3.1+1.7*bright) * pixelScale;
  float fluctuation = scintillation;
#ifdef PLANET_LAYER
  spread.yz += vec2(1.5,3.0) * (glare * pixelScale);
  // Match the variance of a small uniform disk along each axis (D²/16).
  // Size in screen pixels depends on zoom. Scintillation depends only on
  // angular diameter, with weaker variations for larger disks.
  float diskSigma = .25 * planetFocalPx * angularDiameter / clip.w;
  spread = sqrt(spread * spread + vec3(diskSigma * diskSigma));
  float diameterArcsec = angularDiameter * 206264.806;
  fluctuation *= .08 / (1.0 + diameterArcsec / 12.0);
  float weight = 1.0;
#else
  float weight = previewActive ? response : 1.0;
#endif
  vec3 hue = starTint * redden(loss);
  hue /= dot(hue, vec3(.212639,.715169,.072192));
  float saturation = mix(.10, detailed ? 1.15 : .9, smoothstep(0.15,2.8,intensity));
  starColor = mix(vec3(1.0), hue, saturation);
  float modulation = 1.0;
  if (fluctuation > 0.0)
    modulation = twinkle(photometry.y, min(1.0,local.y), fluctuation, starColor);
  energy = vec3(core, envelope, halo) * (intensity * visible * weight * modulation * pixelScale * pixelScale);

  // Integer coverage leaves room for a full pixel beyond the tail. Use
  // the unrounded projected center in the fragment shader, including DPR.
  float widest = halo > 0.0 ? spread.z : (envelope > 0.0 ? spread.y : spread.x);
  gl_PointSize = 2.0 * ceil(3.8 * widest + .75);
  centerPx = (clip.xy/clip.w*.5+.5) * drawingSize;
  gl_Position = clip;
}
`,Y=`varying vec2 centerPx;
varying vec3 starColor;
varying vec3 energy;
varying vec3 spread;

// Integrate each normalized Gaussian over a pixel. Subtract tail
// probabilities on one side of the center and use symmetry across it.
float pixelMass(float d, float sigma) {
  float nearEdge = (d - .5) / sigma;
  float lo = tail(nearEdge);
  float hi = tail((d + .5) / sigma);
  return max(0.0,(nearEdge < 0.0 ? 1.0-lo : lo) - hi);
}
float integral(vec2 p, float sigma) {
  return pixelMass(p.x,sigma)*pixelMass(p.y,sigma);
}
void main() {
  vec2 p = abs(gl_FragCoord.xy - centerPx);
  float amount = energy.x*integral(p,spread.x);
  if (energy.y > 0.0) amount += energy.y*integral(p,spread.y);
  if (energy.z > 0.0) amount += energy.z*integral(p,spread.z);
  gl_FragColor = vec4(amount*starColor,1.0);
}
`,ae=`// Preserve the original fictional hemisphere and its illustrative optics.
attribute vec2 photometry;
uniform float pixelScale;
varying vec3 tint;
varying float power;
varying float radius;
void main() {
  power = photometry.x;
  tint = mix(vec3(0.60, 0.72, 1.0), vec3(1.0, 0.77, 0.60), photometry.y);
  tint += vec3(0.08, 0.1, 0.15);
  tint *= smoothstep(0.01, 0.19, position.y);
  radius = 2.0 + 12.0 * pow(power, 3.0);
  gl_PointSize = pixelScale * 2.0 * radius;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,oe=`varying vec3 tint;
varying float power;
varying float radius;

void main() {
  vec2 p = (gl_PointCoord * 2.0 - 1.0) * radius;
  float r2 = dot(p, p);
  float r = sqrt(r2);
  float core = exp(-r2 / (0.37 + 0.58 * power * power));
  float bloom = 0.18 * exp(-r * 0.32);
  float spikes = 0.38 * exp(-min(abs(p.x), abs(p.y)) * 2.4 - r * 0.37);
  float flux = power * (core * 1.48 + (bloom + spikes) * pow(power, 9.0));
  gl_FragColor = vec4(tint * flux, 1.0);
}
`,se=`// The catalog uses its own magnitude-dependent response. Apply this
// qualitative transfer only to extended, predominantly dim features.
uniform float faintGain;

vec3 perceivedDiffuse(vec3 color) {
  float peak = max(color.r, max(color.g, color.b));
  return color * mix(faintGain, 1.0, smoothstep(0.15, 0.55, peak));
}
`,ce=`uniform sampler2D surroundings;

void main() {
  vec4 sky = texelFetch(surroundings, ivec2(gl_FragCoord.xy), 0);
  gl_FragColor = vec4(perceivedDiffuse(sky.rgb), sky.a);
}
`,le=`attribute vec4 bounds;
attribute vec3 style;
uniform vec2 viewport;
varying vec3 ray;
varying vec3 stroke;
varying vec3 distances;

void main(){
  vec2 delta = bounds.zw-bounds.xy;
  float span = length(delta);
  vec2 normal = vec2(-delta.y,delta.x)/span;
  float across = position.y*2.;
  vec2 point = mix(bounds.xy,bounds.zw,position.x)+normal*across;
  vec2 clip = (point/viewport-.5)*vec2(2.,-2.);
  vec2 scale = vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  ray = (vec4((clip + projectionMatrix[2].xy) / scale, -1., 0.) * viewMatrix).xyz;
  float t = position.x*span;
  stroke = style;
  distances = vec3(t,span-t,across);
  gl_Position = vec4(clip,0.,1.);
}
`,ue=`uniform float guideAlpha;
uniform vec3 moon;
uniform float moonRadius;
uniform vec3 sun;
uniform float sunRadius;
uniform vec2 diskScale;
varying vec3 ray;
varying vec3 stroke;
varying vec3 distances;

void main(){
  // The landscape composites after this annotation. Avoid
  // drawing above the projected disks or on the ground in a clear scene.
  vec3 dir = normalize(ray);
  float aa = max(.08,.55*fwidth(distances.z));
  vec2 factor = diskScale;
  if (dir.y<=0. || distance(dir,moon)<moonRadius*factor.y || distance(dir,sun)<sunRadius*factor.x) discard;
  bool selected = stroke.x>.5;
  bool trace = stroke.x>1.5;
  float radius = trace ? (stroke.x>2.5 ? 1.05 : .69) : (selected ? .67 : .47);
  float coverage = 1.-smoothstep(radius-aa,radius+aa,abs(distances.z));
  if (stroke.y>.5) coverage *= smoothstep(1.8,5.,distances.x);
  if (stroke.z>.5) coverage *= smoothstep(1.8,5.,distances.y);
  if (trace && stroke.x<2.5) {
    float dash = abs(mod(distances.x,11.)-3.1);
    coverage *= 1.-smoothstep(3.1-aa,3.1+aa,dash);
  }
  float day = smoothstep(-.17,.1,sun.y);
  vec3 ordinary = mix(vec3(.56,.83,.88),vec3(.08,.16,.29),day);
  vec3 highlight = mix(vec3(.53,.94,.87),vec3(.0,.23,.25),day);
  vec3 trail = mix(vec3(1.,.71,.37),vec3(.4,.15,.04),day);
  float alpha = min(trace ? .94 : .84,guideAlpha*(selected ? 1.72 : .82));
  alpha *= coverage * smoothstep(.0,.085,dir.y);
  gl_FragColor = vec4(trace?trail:(selected?highlight:ordinary),alpha);
}
`,de=`uniform float intensity;
uniform float progress;
uniform float eventId;
varying vec2 point;
varying float lengthPx;
varying float startT;
varying float endT;

// Small, sparse flecks move apart as the head recedes.
float sparks(float t, float y) {
  float spread = 2.5 + t * 16.0;
  vec2 p = vec2((progress - t * 0.667) * 132.0, y / spread);
  vec2 cell = floor(p) + eventId;
  vec3 seed = fract(vec3(cell.xyx) * vec3(0.1031, 0.1030, 0.0973));
  seed += dot(seed, seed.yzx + 33.33);
  vec3 random = fract((seed.xxy + seed.yzz) * seed.zyx);
  vec2 local = (fract(p) - random.xy) * vec2(5.0, spread);
  float falloff = exp(-abs(p.y) * 0.64 - 1.1 * dot(local, local));
  return step(0.68, random.z) * falloff * (1.0 - t);
}

void main() {
  float t = mix(startT, endT, clamp(point.x / lengthPx, 0.0, 1.0));
  float fade = 1.0 - t;
  float y = abs(point.y);
  float width = 0.33 + intensity * fade * fade * 1.24;
  float r = length(vec2(min(0.0, point.x) * 0.35, y));
  float core = exp(-r * r / (width * width)) * sqrt(fade);
  float glow = exp(-r * 0.29) * fade * fade;
  float head = startT > 0.0 ? 0.0 : exp(-length(point) * 0.087);
  vec3 white = vec3(1.0, 0.96, 0.89);
  vec3 amber = vec3(1.0, 0.38, 0.095);
  vec3 color = white * (1.9 * core + head * 0.38 * intensity);
  color += amber * intensity * (0.98 * glow + 0.61 * head);
  if (point.x > 0.0) {
    color += vec3(1.0, 0.58, 0.24) * sparks(t, point.y) * intensity * 3.3;
  }
  gl_FragColor = vec4(color * intensity, 1.0);
}
`,fe=`// Project both ends and expand only the visible streak to a screen-space strip.
// Clip the centerline first so a tail behind the camera never flips across the sky.
uniform vec3 head;
uniform vec3 tail;
uniform vec2 resolution;
uniform float pixelScale;
varying vec2 point;
varying float lengthPx;
varying float startT;
varying float endT;

void main() {
  vec4 a = projectionMatrix * viewMatrix * vec4(head, 1.0);
  vec4 b = projectionMatrix * viewMatrix * vec4(tail, 1.0);
  if (max(a.w, b.w) < 0.1) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  startT = a.w < 0.1 ? (0.1 - a.w) / (b.w - a.w) : 0.0;
  endT = b.w < 0.1 ? (a.w - 0.1) / (a.w - b.w) : 1.0;
  vec4 nearHead = mix(a, b, startT);
  vec4 nearTail = mix(a, b, endT);
  vec2 halfSize = 0.5 * resolution / pixelScale;
  vec2 origin = nearHead.xy / nearHead.w * halfSize;
  vec2 delta = nearTail.xy / nearTail.w * halfSize - origin;
  lengthPx = max(length(delta), 0.001);
  vec2 axis = delta / lengthPx;
  point = vec2(mix(-42.0, lengthPx + 1.0, uv.x), position.y * 42.0);
  vec2 offset = axis * point.x + vec2(-axis.y, axis.x) * point.y;
  gl_Position = vec4((origin + offset) / halfSize, 0.0, 1.0);
}
`,X=4,Z=4,pe=8,me=[`x`,`y`,`z`];function he(e){let t=`x`,n=0,r=0;for(let i of me){let a=1/0,o=-1/0;for(let t of e){let e=t.direction[i];a=Math.min(a,e),o=Math.max(o,e)}o-a>r&&(n=a,r=o-a,t=i)}return({direction:e,blocked:i})=>(r?Math.min(3,Math.floor((e[t]-n)*X/r)):0)+(i?X:0)}function Q(e,t){let n=e.direction.x-t.direction.x,r=e.direction.y-t.direction.y,i=e.direction.z-t.direction.z;return n*n+r*r+i*i}function ge(e){let t=[];function n(e){let n=-1,r=1/0;for(let i=0;i<t.length;i++){let a=t[i];if(a.blocked!==e.blocked)continue;let o=Q(a,e);o<r&&(r=o,n=i)}return n}for(;t.length<pe;){let r,i=0;for(let a of e){if(!(a.normalLux>0))continue;let e=n(a);if(e===-1){r=a;break}let o=Q(a,t[e]);o>i&&(i=o,r=a)}if(!r)break;t.push(r)}return n}function _e(e,t,n,r=!1){t.fill(0),n.fill(0);let i=r?ge(e):he(e);for(let r of e){let{direction:e,normalLux:a,color:o,blocked:s}=r;if(!(a>0))continue;let c=Z*i(r);t[c]=t[c]+a*e.x,t[c+1]=t[c+1]+a*e.y,t[c+2]=t[c+2]+a*e.z,t[c+3]=+!!s,n[c]=n[c]+a*o[0],n[c+1]=n[c+1]+a*o[1],n[c+2]=n[c+2]+a*o[2],n[c+3]=n[c+3]+a}let a=0;for(let e=0;e<n.length;e+=Z){let r=n[e+3];if(!r)continue;let i=Z*a++;for(let n=0;n<3;n++)t[i+n]=t[e+n]/r;t[i+3]=t[e+3];for(let t=0;t<4;t++)n[i+t]=n[e+t]}return a}function ve(){let e=new Float32Array(32),t=new Float32Array(32),n=new Float32Array(72),r={auroraAmbient:{value:new y(0)},auroraIncident:{value:new w},landscapeScale:{value:0},beamCount:{value:0},beamDirections:{value:e},beamLights:{value:t},landscapeSky:{value:n}},i=null,a=0;function o(e,t){e?(r.auroraAmbient.value.copy(e.ambient).multiplyScalar(1/t),r.auroraIncident.value.copy(e.incident)):(r.auroraAmbient.value.setRGB(0,0,0),r.auroraIncident.value.set(0,0,0))}function s(o,s=.001){if(o===i&&s===a)return;if(i=o,a=s,r.landscapeScale.value=r.beamCount.value=0,!o||o.mode===`sky`||!(o.gain>0)){n.fill(0);return}let{light:c,mode:l,gain:u}=o;l!==`scattered`&&(r.beamCount.value=_e(c.beams,e,t,o.multiple)),l===`direct`?n.fill(0):n.set(c.scattered),(r.beamCount.value||n[3])&&(r.landscapeScale.value=u/Math.max(s,c.baselineLux))}return{uniforms:r,update:s,setAurora:o}}var ye=`// Coordinates are full drawing pixels relative to the viewport center.
// Only the sampling grid is reduced for wide, well-resolved parcels.
attribute vec4 endpoints;
attribute vec3 covariance;
attribute vec4 radiance;
attribute vec3 sourceRay;
uniform vec2 resolution;
uniform vec3 sigma;
uniform float storeScale;
varying vec2 offsetPx;
varying float lengthPx;
varying vec3 alongSigma;
varying vec3 acrossSigma;
varying vec3 shear;
varying vec4 light;

void main() {
  vec2 a = endpoints.xy;
  vec2 b = endpoints.zw;
  lengthPx = length(b - a);
  vec2 axis = lengthPx > 1.e-4 ? (b-a) / lengthPx : vec2(1., 0.);
  vec2 normal = vec2(-axis.y, axis.x);

  // Convolution with the optical PSF adds isotropic variance. Factor the
  // resulting covariance into transverse and conditional along-track terms.
  vec3 xx = sigma * sigma + covariance.x;
  vec3 yy = sigma * sigma + covariance.z;
  shear = covariance.y / yy;
  acrossSigma = sqrt(yy);
  alongSigma = sqrt(max(vec3(1.e-6), xx - shear * covariance.y));
  vec2 radius = 4.5 * vec2(sqrt(xx.z), acrossSigma.z);
  offsetPx = position.xy * (radius + vec2(0.5 * lengthPx, 0.));
  vec2 corner = 0.5 * (a+b) + axis*offsetPx.x + normal*offsetPx.y;
  gl_Position = vec4(2.0 * corner / resolution, 0., 1.);
  light = radiance * (storeScale * contrastGain(sceneMagnitude(normalize(sourceRay))));
}
`,be=`uniform vec3 weight;
varying vec2 offsetPx;
varying float lengthPx;
varying vec3 alongSigma;
varying vec3 acrossSigma;
varying vec3 shear;
varying vec4 light;
#ifdef BYTE_TRAIN
  layout(location = 1) out highp vec4 faint;
#endif

void main() {
  vec3 x = offsetPx.x - shear * offsetPx.y;
  vec3 dx = max(vec3(0.), abs(x) - 0.5 * lengthPx) / alongSigma;
  vec3 dy = offsetPx.y / acrossSigma;
  vec3 d2 = dx*dx + dy*dy;
  vec3 coeff = weight * (1.0 - smoothstep(vec3(17.01), vec3(20.25), d2));
  float density = 0.;
  for (int i = 0; i < 3; ++i) {
    if (coeff[i] > 0.) {
      density += coeff[i] * sweptGaussian(vec2(x[i], offsetPx.y), lengthPx,
                                        vec2(alongSigma[i], acrossSigma[i]));
    }
  }
  if (density <= 0.) discard;
  gl_FragColor = light * density;
  #ifdef BYTE_TRAIN
    // Accumulate weak contributions in a second, more sensitive range.
    faint = gl_FragColor * 32.;
  #endif
}
`,$=`attribute vec3 energy;
attribute vec4 emission;
attribute vec3 sourceRay;
uniform float pixelScale;
varying vec3 light;
varying vec4 tint;
varying float radius;

void main() {
  vec3 d = normalize(sourceRay);
  // Gray extinction is already in the CPU exposure weights.
  light = energy * contrastGain(sceneMagnitude(d));
  // Spectral RGB already includes relative color loss at the sampled ray.
  tint = emission.w > 0.0 ? emission : vec4(redden(lossAt(d.y)), 0.0);
  float strength = clamp(log2(1.0 + light.z * 2.0) / 3.0, 0.0, 2.5);
  radius = 5.0 + 12.0 * strength;
  gl_PointSize = 2.0 * pixelScale * radius;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`,xe=`varying vec3 light;
varying vec4 tint;
varying float radius;

void main() {
  vec2 p = (gl_PointCoord - 0.5) * (2.0 * radius);
  float d2 = dot(p, p);
  float strength = (radius - 5.0) / 12.0;
  float headWidth = 0.76 + 0.26 * strength;
  float core = exp(-d2 / (headWidth * headWidth));
  float wake = exp(-d2 / 1.25);
  float glare = 0.006 * min(strength, 1.0) * exp(-9.0 * d2 / (radius * radius));
  float tail = light.y * wake + light.x * glare;
  float total = light.x * core + tail;
  vec3 energy = tint.w > 0.0 ? tint.rgb * total :
    tint.rgb * (vec3(1.0, 0.99, 0.97) * light.x * core + vec3(1.0, 0.81, 0.58) * tail);
  #ifdef DIRECT_LIGHT
    // 8-bit fallback. Each sample uses its share of the source response.
    float weight = displayPower(light.z) / max(light.z, 1e-12);
    vec3 outputLight = tint.w > 0.0 ?
      displayColor(tint.rgb, 1.48 * total * weight) :
      1.48 * energy * weight;
    gl_FragColor = vec4(outputLight, 1.0);
  #else
    gl_FragColor = vec4(energy, total);
  #endif
}
`,Se=`// One interval, one emitting branch. Keep the midpoint's original ray for
// the optical atmosphere even when a tracked shutter reprojects the path.
attribute vec3 sourceRay;
attribute vec3 startRay;
attribute vec3 endRay;
attribute vec3 energy;
attribute vec4 emission;
uniform vec2 resolution;
uniform float radius;
varying vec2 offsetPx;
varying float lengthPx;
varying vec3 light;
varying vec4 tint;

// Clip before perspective division. A head outside the image can still
// illuminate its edge. Leave the complete profile radius on both sides.
bool clipPlane(float a, float b, inout vec2 span) {
  if (a < 0.0 && b < 0.0) return false;
  if (a < 0.0) span.x = max(span.x, a / (a - b));
  if (b < 0.0) span.y = min(span.y, a / (a - b));
  return span.y > span.x;
}

void main() {
  vec4 p = projectionMatrix * viewMatrix * vec4(startRay, 1.0);
  vec4 q = projectionMatrix * viewMatrix * vec4(endRay, 1.0);
  vec2 span = vec2(0.0, 1.0);
  vec2 margin = 1.0 + 2.0 * radius / resolution;
  if (!clipPlane(p.w - 1.e-6, q.w - 1.e-6, span) ||
      !clipPlane(p.w * margin.x + p.x, q.w * margin.x + q.x, span) ||
      !clipPlane(p.w * margin.x - p.x, q.w * margin.x - q.x, span) ||
      !clipPlane(p.w * margin.y + p.y, q.w * margin.y + q.y, span) ||
      !clipPlane(p.w * margin.y - p.y, q.w * margin.y - q.y, span)) {
    gl_Position = vec4(2., 2., 0., 1.);
    return;
  }
  vec4 start = mix(p,q,span.x);
  vec4 finish = mix(p,q,span.y);
  vec2 a = 0.5 * resolution * start.xy / start.w;
  vec2 b = 0.5 * resolution * finish.xy / finish.w;
  lengthPx = length(b - a);
  vec2 along = lengthPx > 1.e-4 ? (b - a) / lengthPx : vec2(1., 0.);
  vec2 across = vec2(-along.y, along.x);
  offsetPx = position.xy * vec2(radius + 0.5 * lengthPx, radius);
  vec2 corner = 0.5 * (a + b) + along * offsetPx.x + across * offsetPx.y;
  gl_Position = vec4(2.0 * corner / resolution, 0., 1.);
  vec3 d = normalize(sourceRay);
  light = energy * contrastGain(sceneMagnitude(d));
  light.xy *= span.y - span.x;
  tint = emission.w > 0.0 ? emission : vec4(redden(lossAt(d.y)), 0.0);
}
`,Ce=`uniform vec3 sigma;
uniform vec3 weight;
uniform float detectorScale;
varying vec2 offsetPx;
varying float lengthPx;
varying vec3 light;
varying vec4 tint;

float sweep(float s) {
  return sweptGaussian(offsetPx, lengthPx, vec2(s));
}

void main() {
  vec2 nearest = vec2(max(0.0, abs(offsetPx.x) - 0.5 * lengthPx), offsetPx.y);
  float d2 = dot(nearest, nearest);
  // Feather the last part of each finite support. Very large gains would
  // otherwise reveal the rectangular geometry's corners around a fireball.
  vec3 limit = 4.5 * sigma;
  vec3 coeff = weight * (1.0 - smoothstep(0.84 * limit * limit, limit * limit, vec3(d2)));
  // Linear spreading commutes with superposition. Allocate real energy to
  // broad wings even on a very faint ray. The shared response after addition
  // makes the wings visible only where enough light has accumulated.
  float halo = coeff.z > 0.0 ? coeff.z * sweep(sigma.z) : 0.0;
  float shell = coeff.y > 0.0 ? coeff.y * sweep(sigma.y) : 0.0;
  float core = coeff.x > 0.0 ? coeff.x * sweep(sigma.x) : 0.0;
  float density = core + shell + halo;
  float total = density * (light.x + light.y);
  if (total <= 0.0) discard;
  vec3 rgb = tint.rgb * total;
  if (tint.w == 0.0) {
    vec3 head = vec3(1.0, 0.99, 0.97) * (core + shell);
    vec3 warm = vec3(1.0, 0.81, 0.58);
    rgb = tint.rgb * (light.x * head + warm * (light.y * density + light.x * halo));
  }
  #ifdef DIRECT_LIGHT
    // No floating-point accumulation. Apply the source's display response
    // to its fractional detector samples before blending into the canvas.
    float level = 1.48 * detectorScale * total * displayPower(light.z) / max(light.z, 1.e-12);
    gl_FragColor = vec4(displayColor(rgb / total,level), 1.0);
  #else
    gl_FragColor = vec4(rgb,total);
  #endif
}
`,we=`// The existing scalar response is a display value. For a unit-Y linear
// spectrum it sets the neutral gray point. Fit signed color differences
// around that point with a single scale, preserving relative luminance.
vec3 displayColor(vec3 tint, float gray) {
  float hi = max(max(tint.r, tint.g), tint.b);
  float lo = min(min(tint.r, tint.g), tint.b);
  // Classic tints are already bounded display multipliers. A spectral
  // color at Y=1 can satisfy this condition only if it is neutral.
  if (hi <= 1.0 && lo >= 0.0) return gray * tint;
  if (gray >= 1.0) return vec3(1.0);
  float y = gray <= 0.04045 ? gray / 12.92 : pow((gray + 0.055) / 1.055, 2.4);
  float chroma = 1.0 / max(1.0, 1.0 - lo);
  if (hi > 1.0) chroma = min(chroma, (1.0 - y) / max(y * (hi - 1.0), 1e-12));
  vec3 rgb = clamp(y * mix(vec3(1.0), tint, chroma), 0.0, 1.0);
  return mix(12.92 * rgb, 1.055 * pow(rgb, vec3(1.0 / 2.4)) - 0.055,
             greaterThan(rgb, vec3(0.0031308)));
}
`,Te=`uniform sampler2D accumulated;
uniform sampler2D trainMap;
#ifdef BYTE_TRAIN
  uniform sampler2D trainFaint;
#endif
uniform vec2 resolution;
uniform bool hasMeteor;
uniform float trainFactor;
uniform float faintGain;
uniform float detectorScale;
uniform bool refined;
void main() {
  // One display response after adding the light from all exposure samples.
  // A very bright, nearly stationary fireball can saturate a half-float
  // channel. Keep the tint calculation finite even on overexposed pixels.
  vec4 energy = vec4(0.);
  if (hasMeteor) {
    energy = clamp(texelFetch(accumulated, ivec2(gl_FragCoord.xy), 0), -65504.0, 65504.0);
  }
  if (trainFactor > 0.) {
    vec4 train = texture2D(trainMap, gl_FragCoord.xy / resolution);
    #ifdef BYTE_TRAIN
      // Fall back to the lower gain as each channel approaches saturation.
      vec4 faint = texture2D(trainFaint, gl_FragCoord.xy / resolution);
      train = mix(faint / 32., max(faint / 32., train), smoothstep(vec4(.6), vec4(.97), faint));
      // One quantization step of stray chroma divided by an almost zero
      // interpolated alpha would otherwise leave colored edge speckles.
      train.rgb = mix(vec3(train.a), train.rgb, smoothstep(0., 4. / (255. * 32.), train.a));
    #endif
    // Qualitative display loss only. Neither the head nor the emitted
    // train field participates in the adaptation history via this gain.
    energy += clamp(train, -65504.0, 65504.0) * (trainFactor / detectorScale) * faintGain;
  }
  if (energy.a <= 0.0) discard;
  float gray = 1.48 * displayPower(energy.a * detectorScale);
  vec3 tint = energy.rgb / energy.a;
  if (refined) {
    // Subdued color in the dimmest parts of the profile. Saturation near
    // white is limited by the available sRGB gamut in displayColor.
    tint = mix(vec3(1.0), tint, 0.22 + 0.78 * smoothstep(0.015, 0.36, gray));
  }
  gl_FragColor = vec4(displayColor(tint, gray), 1.0);
}
`;export{L as A,W as C,B as D,V as E,F as M,M as N,z as O,G as S,H as T,ae as _,xe as a,q as b,ye as c,de as d,ue as f,oe as g,se as h,Se as i,I as j,R as k,ve as l,ce as m,we as n,$ as o,le as p,Ce as r,be as s,Te as t,fe as u,Y as v,U as w,K as x,J as y};