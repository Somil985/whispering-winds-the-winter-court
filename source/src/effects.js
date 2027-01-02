// A fixed particle field is wrapped around the lens in world space.
const fallG = new T.BufferGeometry(),
  flakes = new Float32Array(3 * 4400);
for (let i = 0; i < flakes.length; i++) flakes[i] = rnd();
fallG.setAttribute('position', new T.BufferAttribute(flakes, 3));
const fallMat = new T.ShaderMaterial({
  depthWrite: false,
  transparent: true,
  uniforms: {
    t: time,
    wind: worldWind,
    squall: storm,
    px: { value: 1 },
    cave: { value: 0 },
    sourceP: grade.uniforms.sourceP,
    sourceC: grade.uniforms.sourceC,
  },
  vertexShader: `uniform float t,wind,squall,px,cave;uniform vec3 sourceP[6],sourceC[6];varying vec4 ink;
 void main(){
 vec3 p=position*vec3(32.,19.,32.);
 float seed=p.z,weight=.3+.61*fract(seed*2.56);
 p.y-=t*(.81+weight*1.23);
 p.x+=t*.79+wind*weight+.64*sin(t*.72+seed);
 p.z+=.43*cos(t*.98+p.x)+t*.18;
 vec3 d=mod(p-cameraPosition+vec3(16.,9.5,16.),vec3(32.,19.,32.))-vec3(16.,9.5,16.);
 p=cameraPosition+d;float a=length(d);
 vec3 tint=mix(vec3(.85,1.15,1.41),vec3(.26,1.3,2.),cave);
 for(int i=0;i<4;i++){vec3 v=p-sourceP[i];float f=1./(1.+dot(v,v));tint+=sourceC[i]*f*23.;}
 ink=vec4(tint,(1.-smoothstep(9.,16.,a))*smoothstep(.7,2.,a)*(.59+.23*squall)*(.93-.58*cave));
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 gl_PointSize=clamp(px*(.014+.025*weight)/max(a,1.),1.,7.);
 }`,
  fragmentShader: `varying vec4 ink;void main(){gl_FragColor=vec4(ink.rgb,ink.a*(1.-smoothstep(.07,.5,length(gl_PointCoord-.5))));}`,
});
const snowfall = add(scene, new T.Points(fallG, fallMat));
snowfall.frustumCulled = false;
function billboards(count, fragmentShader, additive) {
  let m = new T.ShaderMaterial({
    uniforms: { t: time, wind: worldWind, soft: { value: dustMap } },
    depthWrite: false,
    blending: additive ? T.AdditiveBlending : T.NormalBlending,
    transparent: true,
    vertexShader: `varying vec2 q;varying float seed;void main(){
 q=uv;seed=instanceMatrix[3].x+instanceMatrix[3].y;
 vec4 a=modelViewMatrix*instanceMatrix[3];
 a.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
 gl_Position=projectionMatrix*a;
 }`,
    fragmentShader:
      'uniform float t,wind;uniform sampler2D soft;varying vec2 q;varying float seed;\n' +
      fragmentShader,
  });
  let b = new T.InstancedMesh(newPlane, m, count);
  b.instanceMatrix.setUsage(T.DynamicDrawUsage);
  b.frustumCulled = false;
  scene.add(b);
  return b;
}
const blaze = billboards(
  48,
  `void main(){
 float y=q.y,a=t*5.+seed;
 float x=abs(q.x-.5-y*y*(.12*wind+.091*sin(a+y*4.)+.058*cos(a*1.52-8.*y)));
 float burn=.7+.15*sin(a+q.x*14.-5.*y)+.084*cos(2.*a-26.*q.x);
 float d=y/burn+x*(2.6+.43*cos(14.*y-a))-.24;
 float f=(1.-smoothstep(.63,1.02,d))*smoothstep(.0,.16,y)*(1.-smoothstep(.72,1.,y));
 gl_FragColor=vec4(mix(vec3(13.,7.,1.38),vec3(5.52,.43,.046),smoothstep(.18,.82,d)),f);
 }`,
  true
);
const vapour = billboards(
  88,
  `void main(){
 vec2 a=q+vec2(.041*cos(seed+t*1.32+q.y*13.),.052*sin(seed+t*.52+q.x*9.));
 float v=texture2D(soft,a).a;
 gl_FragColor=vec4(.34,.47,.59,.16*v);
 }`,
  false
);
const sparkCloud = cloud(580, 0.064, true),
  bbM = new T.Matrix4();
function evolveWeather(dt, all, h, t, eye) {
  fallMat.uniforms.px.value = canvas.height;
  fallMat.uniforms.cave.value = cavern;
  fallG.setDrawRange(0, Math.floor((0.44 + 0.56 * storm.value) * [840, 1950, 3100, 4400][quality]));
  let nb = 0,
    nv = 0,
    ns = 0;
  function puff(p, sz, i, smoke) {
    if (nv >= 88) return;
    let a = wrap(t * (smoke ? 0.29 : 0.12) + i * 0.31 + p.x * 0.81, 1),
      w = sz * (0.4 + 0.97 * a) * sin(PI * a);
    let x = p.x + a * (1.13 + worldWind.value) + 0.16 * sin(i + a * 5);
    bbM
      .makeScale(w * (smoke ? 1 : 2.66), w * (smoke ? 1.14 : 0.56), 1)
      .setPosition(x, p.y + 0.13 + (smoke ? 3.54 * a : 0.59 * a), p.z + 0.51 * cos(i + t * 0.63));
    vapour.setMatrixAt(nv++, bbM);
  }
  function frost(p, sz, height, c, n) {
    for (let i = 0; i < n && ns < 580; i++) {
      let a = i * 2.4 + t * 0.97,
        w = wrap(i * 0.63 + t * 0.31, 1),
        gl = sin(PI * w),
        d = sz * (0.69 + 0.33 * cos(i + 2 * w));
      sparkCloud.position.setXYZ(ns, p.x + d * cos(a), p.y + height * w, p.z + d * sin(a));
      sparkCloud.color.setXYZ(ns++, gl * c.r * 3, gl * c.g * 3, gl * c.b * 3);
    }
  }
  for (let f of all) {
    let p = f.v;
    if (f.fire > 0.25 && nb < 48) {
      let w = f.fire;
      bbM.makeScale(w * 1.49, w * 1.49, 1).setPosition(p.x, p.y + 0.26 * w, p.z);
      blaze.setMatrixAt(nb++, bbM);
      if (w > 0.8) for (let i = 0; i < 4; i++) puff(p, 1.35, i, true);
    }
    if (f.gate?.visible) frost(f.gate.position, 2.14, 6.88, shade.setHex(0x7cdeff), 130);
    else if (!f.fire && f.p > 10 && f.color !== 0xff741b && p.distanceToSquared(h) < 225)
      frost(p, 0.81, 1.75, shade.setHex(f.color), 22);
  }
  for (let a of tiles.values())
    for (let v of a.emit)
      if (v.distanceToSquared(eye) < 576) {
        for (let i = 0; i < 44 && ns < 580; i++) {
          let f = i / 44,
            angle = t * 1.31 + f * 1.27,
            d = 1.18 + 0.15 * sin(t + angle * 3);
          sparkCloud.position.setXYZ(
            ns,
            v.x + cos(angle) * d,
            v.y + 0.12 + f * 0.59 + 0.18 * sin(t * 2 + angle),
            v.z + d * sin(angle)
          );
          sparkCloud.color.setXYZ(ns++, 3.45 * f, 1.52 * f, 0.176);
        }
      }
  if (fight)
    frost(foe.position, fight.boss ? 1.58 : 0.76, 3.36, moods[journey.region][3], fight.boss ? 92 : 29);
  for (let a of tiles.values())
    for (let m of a.mist)
      if (m.v.distanceToSquared(eye) < 1225) for (let i = 0; i < 4; i++) puff(m.v, m.size, i, m.smoke);
  for (let i = 0; i < (quality + 1) * 5; i++) {
    let x = h.x + wrap(i * 11.1 + t * 0.7 - h.x, 38) - 19,
      z = h.z + wrap(i * 13.2 - h.z, 38) - 19;
    puff(gather.set(x, land(x, z) + 0.08, z), 5, i, false);
  }
  for (let [o, n] of [
    [blaze, nb],
    [vapour, nv],
  ]) {
    o.count = n;
    o.instanceMatrix.needsUpdate = true;
  }
  sparkCloud.g.setDrawRange(0, ns);
  sparkCloud.position.needsUpdate = sparkCloud.color.needsUpdate = true;
}
let shotFocus = 0;
function titleCamera(dt) {
  let h = hero.position,
    t = prefs.cinema ? time.value * 0.22 : 0;
  cam.position.set(
    h.x - 0.52 + sin(t) * 0.48,
    h.y + 1.76 + 0.19 * cos(t),
    h.z + 3.51 + 0.23 * cos(t * 0.57)
  );
  cam.lookAt(h.x - (innerWidth > 650 ? 1.23 : 0.46), h.y + 1.31, h.z - 0.17);
  cam.updateMatrixWorld();
}

// The timer line advances across the exact collision annulus. Empty centers stay clear.
const teleDisk = new T.PlaneGeometry(2, 2),
  battleTint = [0xff9935, 0x35e5ff, 0xffdc59, 0xff583e, 0x81ddff, 0xd57cff];
function warningMaterial(inner) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: {
      age: { value: 0 },
      gap: { value: inner },
      sides: { value: [6, 3, 8, 4, 12, 5][journey.region] },
      mark: { value: new C(battleTint[journey.region]) },
      phase: { value: fight?.phase || 1 },
    },
    vertexShader: `varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 q;uniform float age,gap,sides,phase;uniform vec3 mark;
 void main(){
 float r=length(q);if(r>1.||r<gap)discard;
 float a=atan(q.y,q.x),band=smoothstep(.955,.982,r)+1.-smoothstep(gap,gap+.035,r);
 float front=1.-smoothstep(.012,.045,abs(r-mix(gap,1.,age)));
 float petal=pow(.5+.5*cos(a*sides+age*1.75),3.);
 float crest=1.-smoothstep(.008,.032,abs(r-.71-.14*petal));
 vec3 ink=mix(mark,vec3(1.,.066,.14),.09*(phase-1.));
 gl_FragColor=vec4(ink*(.61+band*1.25+front*.78)+vec3(.47,.11,.04)*age,clamp(.12+age*.091+band*.91+front*.64+crest*.5,0.,1.));
 }`,
  });
}
function discharge(z) {
  let c = battleTint[journey.region],
    p = z.o.position;
  flashLight(p, c, 24);
  tone(82, 0.42, 0.072, 0.36);
  swish(0.32, 880 + journey.region * 116);
  for (let i = 0; i < 26; i++) {
    let a = (TAU * i) / 26;
    let v = new V(p.x + sin(a) * z.rad, p.y, p.z + cos(a) * z.rad);
    burst(v, i % 2 === 0 ? 2 : 1, c, 0.94 + sin(a * (journey.region + 1)) ** 2);
  }
}
let duelZoom = 0,
  combatMix = 0,
  eyeHeight = NaN,
  enemyArm,
  enemyBack,
  enemyHead,
  raiseArm = 0;
const swordRest = new T.Euler(0, 0, 0, 'YXZ'),
  swordQ = new T.Quaternion();
function poised(action, dt) {
  let f = fight,
    sw = f?.action === 'wind',
    release = f?.action === 'rest',
    p = sw ? clamp(1 - f.age / f.duration) : 0;
  raiseArm = damp(raiseArm, sw ? 0.45 + 0.55 * p : 0, sw ? 11 : 16, dt);
  if (enemyBack) {
    enemyBack.rotation.y -= raiseArm * 0.46;
    enemyBack.rotation.x += raiseArm * (f?.mode === 'charge' ? 0.38 : -0.127);
  }
  if (enemyArm) enemyArm.rotation.z += raiseArm * 0.52;
  if (enemyHead) enemyHead.rotation.x += sin(time.value * 3) * 0.042;
  let a = sw ? (f.mode === 'charge' ? 1.39 : 0.39 - p * 0.63) : release ? 1.98 : 1.09;
  swordRest.set(a, sw ? -1.38 : release ? 1.14 : -0.56, sw ? -0.54 : -0.22);
  enemySword.quaternion.slerp(swordQ.setFromEuler(swordRest), 1 - Math.exp(-(release ? 27 : 14) * dt));
  if (!f) {
    gleam.emissiveIntensity = 0.93;
    return;
  }
  if (f.boss) {
    let u = f.phase,
      h = 1 + 0.084 * (u - 1) + 0.049 * sin(time.value * 2.2);
    halo.scale.setScalar(h);
    for (let [i, o] of horns.entries()) {
      let ang = (i * PI) / 6 + sin(time.value * 0.77 + journey.region) * 0.21;
      o.position.set(h * sin(ang), 2.16 + h * cos(ang), -0.33);
      o.rotation.z = -ang;
    }
  }
  if (prefs.safe) gleam.emissiveIntensity = min(gleam.emissiveIntensity, 1.72);
}
function travelVeil() {
  if (!prefs.cinema || prefs.safe) return;
  let v = $('veil');
  v.getAnimations().forEach((a) => a.cancel());
  v.animate([{ opacity: 1 }, { opacity: 0.82, offset: 0.27 }, { opacity: 0 }], 940);
}
