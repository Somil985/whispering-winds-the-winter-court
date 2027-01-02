// Linear HDR scene, depth-aware participating mist and bloom at two scales
let fogTint = new C(0x6684a3);
const hemi = add(scene, new T.HemisphereLight(0xbedaff, 0x91baff, 1.08));
const sun = add(scene, new T.DirectionalLight(0xbce9ff, 2.25), -25, 33, -13);
scene.add(sun.target);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(touch ? 768 : 1536);
Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 0.5, far: 95 });
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias = -0.00035;
sun.shadow.normalBias = 0.028;
const sky = mesh(
  scene,
  new T.SphereGeometry(211, 32, 16),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { t: time, tint: { value: fogTint } },
    vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 dir;uniform float t;uniform vec3 tint;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.13,71.11)))*24574.477);}
float n(vec2 p){vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(q),hash(q+vec2(1.,0.)),f.x),mix(hash(q+vec2(0.,1.)),hash(q+1.),f.x),f.y);}
void main(){vec3 d=normalize(dir);float a=max(0.,d.y);
vec2 u=d.xz/(a+.08)*1.2+vec2(.014*t,.002*t);
float h=n(u)*.52+n(u*2.)*.24+n(u*4.5)*.15+n(u*9.)*.07+n(u*22.)*.04;
vec3 c=mix(tint*1.83,vec3(.012,.022,.046),smoothstep(.025,.57,a+h*.33-.135));
c*=.46+smoothstep(.26,.75,h)*.81;
vec2 w=u*.7+vec2(.14*t,0.);
 float veil=smoothstep(.17,.96,.62*h+.44*n(w*.76));
 c+=vec3(.15,.24,.35)*veil*.3;
 c+=vec3(.24,.31,.39)*smoothstep(.64,.86,h)*exp(-a*2.4);gl_FragColor=vec4(c,1.);}`,
  }),
  0,
  0,
  0,
  false
);
const aurora = paint(256, (c, n) => {
  let g = c.createLinearGradient(0, 0, 0, n);
  for (let [i, k] of [
    [0, '#254275'],
    [0.35, '#89baff'],
    [0.47, '#f2faff'],
    [0.5, '#22304d'],
    [0.73, '#475879'],
    [1, '#0b1122'],
  ])
    g.addColorStop(i, k);
  c.fillStyle = g;
  c.fillRect(0, 0, n, n);
  c.fillStyle = '#fff6d8';
  c.fillRect(20, 0, 6, 158);
  c.fillStyle = '#f98a42';
  c.fillRect(179, 117, 10, 57);
});
aurora.mapping = T.EquirectangularReflectionMapping;
scene.environment = aurora;
let lamps = Array.from({ length: 6 }, (_, i) => {
  let l = add(scene, new T.PointLight(0xff812c, 0, 10, 1.84));
  if (!i) {
    l.castShadow = true;
    l.shadow.mapSize.setScalar(256);
    l.shadow.bias = -0.002;
    l.shadow.normalBias = 0.04;
    l.shadow.camera.near = 0.24;
  }
  return l;
});
let canHDR = !!renderer.extensions.has('EXT_color_buffer_float');
function target(full = false) {
  let o = new T.WebGLRenderTarget(4, 4, {
    depthBuffer: full,
    type: canHDR ? T.HalfFloatType : T.UnsignedByteType,
  });
  if (full) o.depthTexture = new T.DepthTexture(4, 4);
  return o;
}
const sceneRT = target(true),
  b1 = target(),
  b2 = target(),
  b3 = target(),
  b4 = target(),
  screen = new T.Scene(),
  lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const pass = mesh(screen, new T.PlaneGeometry(2, 2), flat(0xffffff), 0, 0, 0, false);
function postPass(uniforms, fragmentShader) {
  return new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'varying vec2 v;' + fragmentShader,
  });
}
const blur = postPass(
  { src: { value: null }, axis: { value: new T.Vector2() }, start: { value: 0 } },
  `
uniform sampler2D src;uniform vec2 axis;uniform float start;
vec3 val(float j){vec3 c=texture2D(src,v+axis*j).rgb;return c*smoothstep(.58,1.46,max(c.r,max(c.g,c.b))+1.6-start*1.6);}
void main(){gl_FragColor=vec4(val(0.)*.224+(val(1.38)+val(-1.38))*.31+(val(3.23)+val(-3.23))*.078,1.);}`
);
const peaks = group(scene);
for (let j = 0; j < 3; j++) {
  let pts = [],
    idx = [],
    col = [],
    N = 360;
  for (let i = 0; i <= N; i++) {
    let a = (i * TAU) / N,
      t = 20 + j * 4 + 9 * sin(a * 13 + j * 2) + 5 * sin(27 * a) + 3 * cos(39 * a + j) + r(-3, 3);
    for (let l = 0; l < 4; l++) {
      let d = 62 + j * 19 + l * 3 + r(-3, 3),
        k = pts.length / 3;
      pts.push(d * sin(a), l === 0 ? -22 : l === 1 ? t * 0.4 : l === 2 ? t * 0.83 : t, cos(a) * d);
      col.push(...new C(l < 2 ? 0x172439 : l === 2 ? 0x385376 : 0xb0c6da).toArray());
      if (i && l) idx.push(k - 5, k - 1, k, k, k - 4, k - 5);
    }
  }
  let hill = mesh(
    peaks,
    geo(pts, col, idx),
    lit(0xffffff, { vertexColors: true, flatShading: true, side: T.DoubleSide }),
    0,
    -4 + j * 3,
    0,
    false
  );
  hill.material.color.multiplyScalar(0.56 + j * 0.11);
}
