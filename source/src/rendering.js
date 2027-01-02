// Working space is linear HDR. Fog, contact shading, optical bloom and final film response share one depth buffer.
const moods = [
  [0x435d7b, 0xb1d8ff, 0x6e9cc4, 0xffac51, 0x4fa1be],
  [0x275971, 0x96dcf3, 0x95b9cc, 0x5ffcff, 0x126b82],
  [0x615871, 0xf4ddcb, 0x91acdc, 0xffc867, 0x7e5c66],
  [0x493e54, 0xffbd9f, 0x92a1c7, 0xff5215, 0x963d33],
  [0x596f87, 0xd3f7ff, 0x86cde5, 0x9fe8ff, 0x356ba0],
  [0x424669, 0xc9cafa, 0x6f80c6, 0xd678ff, 0x6d3fa9],
].map((row) => row.map((n) => new C(n)));
const shade = new C(),
  fogInk = new C(0x10304b),
  worldWind = { value: 0 },
  storm = { value: 0.18 },
  frostLevel = { value: 0.13 },
  actorPos = { value: hero.position };
let magic = 0,
  shockwave = 0,
  lastGrade = -1,
  shadowWait = 0,
  season = 0,
  indoor = 0;
let screenSize = new T.Vector2(),
  shadowAnchor = new V();
const spells = add(scene, new T.PointLight(0xadfbff, 0, 6, 1.83)),
  rim = add(scene, new T.DirectionalLight(0x89e1ff, 0.68));
rim.target = hero;
function flashLight(pos, col, power) {
  spells.position.copy(pos);
  spells.color.setHex(col);
  spells.intensity = max(spells.intensity, power * (prefs.safe ? 0.21 : 1));
  magic = max(magic, min(1, power / 42));
}
const emitters = lamps.map(() => ({ slot: null, amount: 0 })),
  gather = new V(),
  keyPos = new V(),
  sunDir = new V(-14, 25, -20);
const sunPalette = [new C(0x526b91), new C(0xffb489), new C(0x64458a)];
function atmosphere(dt, h, t, eye) {
  let table = moods[started ? journey.region : 0],
    k = kindAt(h.z),
    f = fight,
    phase = f?.phase || 1;
  let transient = movie?.opening || movie?.j === 9 || phase >= 2;
  storm.value = damp(
    storm.value,
    clamp(
      0.36 +
        0.18 * sin(t * 0.19 + journey.region) +
        0.15 * cos(t * 0.43) +
        0.36 * Number(transient) +
        0.21 * Number(k === 5)
    ),
    0.64,
    dt
  );
  worldWind.value =
    (0.34 + 0.34 * sin(t * 0.77 + journey.region) + 0.29 * sin(t * 0.32) + 0.21 * sin(t * 1.16)) *
    prefs.wind *
    (1 + storm.value);
  frostLevel.value = clamp(0.14 + 0.21 * storm.value + 0.09 * sin(t * 0.027));
  indoor = damp(indoor, k === 3 ? 1 : 0, 1.74, dt);
  season = damp(season, f?.boss ? 0.35 + 0.24 * (phase - 1) : 0, 2, dt);
  fogTint.lerp(
    shade
      .copy(table[0])
      .lerp(fogInk, cavern * 0.88)
      .lerp(table[4], season * 0.72)
      .lerp(sunPalette[openLand ? expedition().sun : 0], openLand && expedition().sun ? 0.47 : 0),
    1 - Math.exp(-dt * 2.1)
  );
  sun.position.copy(h).add(sunDir);
  sun.target.position.copy(h);
  sun.intensity = (1.34 - 0.33 * storm.value) * (1 - 0.91 * cavern);
  sun.color.copy(table[1]).lerp(table[3], season * 0.24);
  hemi.color.setHex(0xc7dbff).lerp(table[1], 0.43);
  hemi.groundColor.copy(table[2]);
  hemi.intensity = (0.792 - 0.135 * storm.value) * (1 - 0.61 * cavern);
  rim.position.copy(h).add(keyPos.set(8, 3, -9));
  rim.color.setHex(0x93caff).lerp(table[3], season);
  rim.intensity = 0.32 + 0.27 * cavern + 0.14 * season;
  for (let a of tiles.values())
    if (a.gate) {
      let { j, gate } = a.gate;
      gate.visible = !journey.cleared.has(gateID(j)) || j === 9;
    }
  let shimmer = prefs.safe ? 0.23 : 1;
  etch.color.setRGB(3.45 + 0.4 * sin(t * 2.4) * shimmer, 1.3 + 0.18 * sin(t * 2.4) * shimmer, 0.1);
  spells.intensity *= Math.exp(-dt * 9);
  magic *= Math.exp(-dt * 5.5);
  shockwave = max(0, shockwave - dt * 3.1);
  if (ctx && brook && frame % 10 === 0)
    brook.gain.setTargetAtTime(
      0.009 + 0.011 * storm.value + 0.008 * abs(worldWind.value),
      ctx.currentTime,
      0.28
    );
  let all = sources.filter((l) => l.v.distanceToSquared(eye) < 1936);
  gather.copy(h).lerp(eye, movie ? 0.47 : 0.15);
  let near = all.filter((l) => l.p > 0.1 && (!l.gate || l.gate.visible));
  for (let a of near)
    a.score =
      ((1 + gather.distanceToSquared(a.v)) / a.p) * (emitters.some((e) => e.slot === a) ? 0.82 : 1);
  near.sort((a, b) => a.score - b.score);
  near.length = min(near.length, quality === 0 ? 4 : 6);
  let available = near.filter((src) => !emitters.some((e) => e.slot === src));
  for (let [i, l] of lamps.entries()) {
    let e = emitters[i];
    if (!near.includes(e.slot)) e.slot = available.shift() || null;
    let s = e.slot;
    if (!s) {
      l.intensity = 0;
      continue;
    }
    let nearby = l.position.distanceToSquared(s.v) < 0.01;
    let w =
      1 +
      shimmer *
        (0.059 * sin(t * 9.2 + s.k) + 0.061 * cos(t * 5.2 + 3 * s.k) + 0.057 * sin(t * 3.23 - s.k));
    l.position.copy(s.v);
    l.color.setHex(s.color);
    let power = s.p * w * (s.p > 100 ? (f ? 0.14 : 0.8) : s.fire > 0.25 ? 1.2 : 1);
    l.intensity = nearby ? damp(l.intensity, power, 17, dt) : power;
    l.distance = (s.p > 65 ? 17 : s.p > 30 ? 11 : 8) * (0.6 + w * 0.4);
  }
  return all;
}
const grade = postPass(
  {
    src: { value: sceneRT.texture },
    depth: { value: sceneRT.depthTexture },
    soft: { value: b2.texture },
    wide: { value: b4.texture },
    inv: { value: new T.Matrix4() },
    eye: { value: cam.position },
    h: { value: 0 },
    tint: { value: fogTint },
    t: time,
    heroD: { value: 4 },
    tr: { value: 0 },
    mist: storm,
    flash: { value: 0 },
    glare: { value: 1 },
    mood: { value: new C() },
    film: { value: 1 },
    heat: { value: 1 },
    pix: { value: new T.Vector2() },
    sourceP: { value: lamps.map((l) => l.position) },
    sourceC: { value: lamps.map((l) => new C()) },
    cine: { value: 0 },
    stage: { value: 0 },
    low: { value: 0 },
    inside: { value: 0 },
    level: { value: 1 },
  },
  `uniform sampler2D src,depth,soft,wide;
uniform mat4 inv;uniform vec3 tint,eye,sourceP[6],sourceC[6],mood;
uniform float h,t,mist,heroD,flash,glare,film,heat,cine,stage,inside,level;uniform vec2 pix;
float depthZ(vec2 uv){float q=texture2D(depth,uv).x;return .055/(1.-q*(1.-.055/250.));}
float hash(vec2 q){return fract(52.982*fract(dot(q,vec2(.06711056,.00583715))));}
float shadow(vec2 uv,float d,float f){
 float dz=d-depthZ(uv);return smoothstep(.022,.13,dz)*(1.-smoothstep(.23,.95,dz))*f;
}
void main(){
 float z=texture2D(depth,v).x;
 vec4 wp=inv*vec4(v*2.-1.,z*2.-1.,1.);
 vec3 delta=wp.xyz/wp.w-eye;float d=max(.01,length(delta));vec3 ray=delta/d;
 vec2 uv=v;float j=hash(gl_FragCoord.xy);
 vec3 bloomA=texture2D(soft,v).rgb,bloomB=texture2D(wide,v).rgb;
 if(heat>.01&&level>.5&&glare>.01){
 float f=smoothstep(.5,2.,bloomB.r-bloomB.b)*heat;
 uv+=pix*vec2(sin(uv.y*48.+t*6.),cos(uv.x*112.+t*9.))*(1.9*f);
 }
 vec3 c=texture2D(src,uv).rgb;vec2 off=uv-.5;
 if(level>.5){
 // Local contrast on cloth, branches and stone, limited at high-energy edges.
 vec2 sampleStep=pix*.98;
 vec3 avg=.25*(texture2D(src,uv+sampleStep).rgb+texture2D(src,uv-sampleStep).rgb+
 texture2D(src,uv+vec2(sampleStep.x,-sampleStep.y)).rgb+texture2D(src,uv+vec2(-sampleStep.x,sampleStep.y)).rgb);
 vec3 weight=vec3(.21,.72,.07);
 float l=dot(weight,c),l1=dot(weight,avg);
 float aa=smoothstep(.18,.59,abs(l1-l)/(.13+max(l,l1)));
 c=mix(c+clamp(c-avg,-.25*c,.05+.18*c)*.38,avg,.335*aa);
 }
 if(flash>.04){vec2 dif=off*flash*.009;c.r=texture2D(src,uv+dif).r;c.b=texture2D(src,uv-dif).b;}
 if(level>=1.&&d<23.){
 float vz=depthZ(v),occ=0.;vec2 du=pix*clamp(28./vz,2.,10.);
 vec2 a=vec2(.924,.383)*du,b=vec2(-.383,.924)*du;
 occ+=shadow(v+a,vz,1.)+shadow(v-a,vz,1.)+shadow(v+b,vz,1.)+shadow(v-b,vz,1.);
 if(level>1.5){a=du*vec2(1.5,-.66);b=du*vec2(.66,1.5);
 occ+=shadow(v+a,vz,.6)+shadow(v-a,vz,.6)+shadow(v+b,vz,.6)+shadow(v-b,vz,.6);}
 c*=1.-min(.38,occ*.097)*(1.-smoothstep(12.,23.,d));
 }
 if(cine>.1&&level>1.5){
 float f=clamp(abs(d-heroD)*.32-.42,0.,1.)*cine;
 vec2 u=pix*(1.25+f)*f;
 vec3 q=texture2D(src,uv+u).rgb+texture2D(src,uv-u).rgb+texture2D(src,uv+vec2(u.x,-u.y)).rgb+texture2D(src,uv+vec2(-u.x,u.y)).rgb;
 c=mix(c,q*.25,f*.68);
 }
 float count=level<.5?3.:level<1.5?5.:level<2.5?7.:11.;
 float stepL=min(d,51.)/count;vec3 scatter=vec3(0.);float fog=0.;
 for(int i=0;i<11;i++){
 if(float(i)>=count)break;
 vec3 p=eye+ray*((float(i)+j)*stepL);
 float band=.5+.5*sin(.38*p.z+sin(.57*p.x+t*.28)*1.7+p.x*.43+t*.48);
 float cloud=band*exp(-abs(p.y-h-.59)*1.32);fog+=cloud;
 float shaft=sin(.58*p.x+.3248*p.y+t*.085+sin(.34*p.z+.272*p.y)*1.16);
 float beam=max(0.,shaft);beam=beam*beam*beam;beam*=beam;
 scatter+=vec3(.037,.073,.116)*beam*beam*(.34+cloud)*(1.-.81*inside);
 for(int k=0;k<4;k++){vec3 q=sourceP[k]-p;scatter+=sourceC[k]/(1.+dot(q,q))*(.4+cloud);}
 }
 float ext=1.-exp(-(.0074+.006*mist)*d-.000098*d*d-fog*stepL*.041);
 vec3 sky=mix(tint,c,smoothstep(186.,198.,d));
 c=mix(c,sky,ext)+scatter*stepL*.085;
 c+=glare*(.165*bloomA+.313*bloomB);
 c*=vec3(.962,1.022,1.038);float value=dot(c,vec3(.213,.715,.072));
 c=mix(vec3(value),c,1.09);
 // Cool the deep values. Retain the amber of lit paper and polished metal.
 c*=mix(vec3(.918,.99,1.074),vec3(1.062,1.01,.987),smoothstep(.06,.52,value));
 c+=vec3(.002,.004,.008)*(1.-smoothstep(.0,.13,value));
 c+=stage*mood*.038*dot(off,off);
 c*=1.1-dot(off,off)*(1.+.47*stage+.31*cine);
 c=max(vec3(0.),c-.004);
 c=c*(2.35*c+.032)/(c*(2.35*c+.64)+.149);
 c=pow(max(c,vec3(0.)),vec3(.465));
 float grain=hash(gl_FragCoord.xy+floor(t*21.))-.5;
 gl_FragColor=vec4(c+grain*film*.018,1.);
}`
);
const bloomSteps = [b1, b2, b3, b4];
function draw() {
  renderer.getDrawingBufferSize(screenSize);
  let w = screenSize.x,
    h = screenSize.y;
  sceneRT.setSize(w, h);
  renderer.shadowMap.enabled = !!prefs.shadows;
  let local = quality === 3 && prefs.shadows;
  lamps[0].castShadow = local;
  if (lastGrade !== quality) {
    let N = [512, 1024, 1536, 2048][quality];
    sun.shadow.mapSize.set(N, N);
    if (sun.shadow.map) {
      sun.shadow.map.dispose();
      sun.shadow.map = null;
    }
    sun.shadow.radius = quality > 1 ? 2 : 1;
    lastGrade = quality;
    shadowWait = 0;
  }
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate =
    !!prefs.shadows && (--shadowWait <= 0 || hero.position.distanceToSquared(shadowAnchor) > 3);
  if (renderer.shadowMap.needsUpdate) {
    shadowWait = quality === 0 ? 4 : quality === 1 ? 2 : 1;
    shadowAnchor.copy(hero.position);
  }
  filterScenery();
  renderer.setRenderTarget(sceneRT);
  renderer.render(scene, cam);
  let source = sceneRT;
  if (prefs.bloom) {
    for (let i = 0; i < (quality === 0 ? 2 : 4); i++) {
      let out = bloomSteps[i],
        s = quality === 0 ? 5 : i < 2 ? (quality === 3 ? 2 : 3) : 10;
      out.setSize(Math.ceil(w / s), Math.ceil(h / s));
      let u = blur.uniforms;
      pass.material = blur;
      u.src.value = source.texture;
      u.start.value = i === 0 ? 1 : 0;
      u.axis.value.set(i % 2 ? 0 : s / w, i % 2 ? s / h : 0);
      renderer.setRenderTarget(out);
      renderer.render(screen, lens);
      source = out;
    }
  }
  let u = grade.uniforms;
  u.wide.value = quality === 0 ? b2.texture : b4.texture;
  u.glare.value = prefs.bloom ? (prefs.safe ? 0.37 : quality === 0 ? 0.69 : 1) : 0;
  u.h.value = land(cam.position.x, cam.position.z);
  u.inside.value = cavern;
  u.inv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse);
  u.level.value = quality;
  lamps.forEach((l, i) => u.sourceC.value[i].copy(l.color).multiplyScalar(l.intensity * 0.0115));
  u.mood.value.copy(moods[journey.region][3]);
  u.stage.value = season;
  u.heat.value = prefs.cinema && !prefs.safe ? 1 : 0;
  u.heroD.value = shotFocus || hero.position.distanceTo(cam.position);
  u.cine.value = movie && prefs.cinema ? 1 : 0;
  u.film.value = prefs.grain ? 1 : 0;
  u.flash.value = prefs.cinema && !prefs.safe ? max(shockwave, magic * 0.73) : 0;
  u.pix.value.set(1 / w, 1 / h);
  pass.material = grade;
  renderer.setRenderTarget(null);
  renderer.render(screen, lens);
}
