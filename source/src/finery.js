// World-space surface detail and elongated reflections from the nearest lights.
// The light calculation uses the roughness and actual normal of each paving fragment.
const polish = { value: 1 };
const groundSetup = groundMat.onBeforeCompile;
groundMat.onBeforeCompile = (s) => {
  groundSetup(s);
  Object.assign(s.uniforms, {
    lanternPositions: grade.uniforms.sourceP,
    lanternColors: grade.uniforms.sourceC,
    polish,
  });
  s.vertexShader =
    'varying vec3 roadPos;\n' +
    s.vertexShader.replace('#include <project_vertex>', 'roadPos=position;\n#include <project_vertex>');
  s.fragmentShader =
    'varying vec3 roadPos;uniform vec3 lanternPositions[6],lanternColors[6];uniform float polish;\n' +
    s.fragmentShader
      .replace(
        'vec3 base=mix(snowColor',
        `
 vec3 fineSoil=texture2D(earth,vMapUv*1.18+vec2(.23,.72)).rgb;
 float rimFrost=smoothstep(.15,.67,soil*.71+grain*.22+pool*.18);
 path=clamp(path*.94+(fineSoil.r-.15)*.64,0.,1.);
 snowColor*=.88+rimFrost*.24;
 vec3 base=mix(snowColor`
      )
      .replace(
        'diffuseColor.rgb*=mix(base',
        `
 float cuts=texture2D(bumpMap,vMapUv).r;
 float fleck=smoothstep(.48,.83,grain+crumbs.b*.96);
 float wetFace=smoothstep(.22,.62,soil*.82+pool*.87+.14*grain)*smoothstep(.29,.69,cuts);
 base*=mix(1.,.86+fineSoil.g*.78,path);
 stoneTint*=.72+.29*cuts+.32*soil;
 diffuseColor.rgb*=mix(base`
      )
      .replace(
        '#include <opaque_fragment>',
        `
 if(polish>.5){
 vec3 normalWorld=normalize((vec4(normal,0.)*viewMatrix).xyz);
 vec3 view=normalize(cameraPosition-roadPos);
 float glaze=pow(1.-max(.0,min(1.,dot(view,normalWorld))),3.);
 float bed=vColor.r*(.26+.66*wetFace)+(1.-vColor.r)*(.06+.26*path);
 vec3 luster=vec3(0.);
 vec3 refl=reflect(-view,normalize(mix(vec3(0.,1.,0.),normalWorld,.48)));
 for(int j=0;j<4;j++){
 vec3 lightRay=lanternPositions[j]-roadPos;
 float d2=dot(lightRay,lightRay);
 float slope=clamp(dot(normalize(lightRay),refl),0.,1.);
 float amount=pow(slope,24.+77.*(1.-roughnessFactor));
 luster+=lanternColors[j]*(.14+amount*15.)/(1.+d2*.33);
 }
 outgoingLight+=luster*bed*(.20+.58*glaze);
 outgoingLight+=vec3(.46,.65,.93)*glaze*bed*.21;
 vec2 seed=floor(roadPos.xz*122.);
 float star=fract(52.982*fract(dot(seed,vec2(.06711056,.00583715))));
 float glint=max(0.,dot(view,normalize(vec3(.41,.94,.18))));
 float angle=sin(dot(seed,view.xz)*.06);
 outgoingLight+=vec3(.43,.72,1.)*smoothstep(.979,.999,star)*smoothstep(.72,1.,angle)*(1.-path)*(1.-vColor.r)*(.49+glint);
 }
 #include <opaque_fragment>`
      );
};
const jewelSetup = ice.onBeforeCompile;
ice.onBeforeCompile = (s) => {
  jewelSetup(s);
  s.fragmentShader = s.fragmentShader
    .replace(
      'float refractEdge=',
      `
 vec3 facet=normalize((vec4(normal,0.)*viewMatrix).xyz);
 vec3 eyeDir=normalize((vec4(vViewPosition,0.)*viewMatrix).xyz);
 vec3 internal=refract(-eyeDir,facet,.712);
 float fire=.5+.5*sin(dot(internal,vec3(8.4,4.7,6.1))+cutP.y*5.6);
 float side=.49+.38*facet.x+.23*facet.z;
 float ribbon=fract(cutP.x*.62+cutP.z*.42+cutP.y*3.2+.05*internal.x);
 float fracture=1.-smoothstep(0.,.016,min(ribbon,1.-ribbon));
 vec3 heart=mix(vec3(.095,.14,.59),vec3(.07,.8,1.),smoothstep(.16,.91,side+.18*fire));
 diffuseColor.rgb=mix(diffuseColor.rgb,heart,.73)*(.54+.5*clamp(cutP.y,0.,1.));
 totalEmissiveRadiance=heart*(.075+.38*fire*fire+.097*fracture+.25*smoothstep(.78,.97,cutP.y));
 float refractEdge=`
    )
    .replace('.42*vein+.36*gleam*gleam', '.12*vein+.19*gleam*gleam');
};
const archBadge = paint(512, (c, n) => {
  c.translate(n / 2, n / 2);
  c.lineWidth = 3;
  c.strokeStyle = '#ffebbc';
  for (let r of [28, 37, 101, 181, 193, 228, 234]) {
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.stroke();
  }
  for (let k = 0; k < 16; k++) {
    c.rotate(PI / 8);
    c.beginPath();
    c.moveTo(0, 34);
    c.bezierCurveTo(-85, 128, -22, 152, 0, 199);
    c.bezierCurveTo(22, 152, 85, 128, 0, 34);
    c.closePath();
    c.fillStyle = k % 2 ? '#9d39346b' : '#4da7c86b';
    c.fill();
    c.stroke();
    c.fillStyle = '#ffda85';
    c.fillRect(-3, 199, 6, 22);
    for (let s of [-1, 1]) c.fillRect(24 * s - 1, 198, 2, 12);
  }
});
const wheelMat = flat(0xffffff, {
  map: archBadge,
  transparent: true,
  side: T.DoubleSide,
  depthWrite: false,
  blending: T.AdditiveBlending,
});
wheelMat.color.setRGB(2.11, 1.3, 0.61);
const brassLamp = new T.LatheGeometry(
  [
    [0, -0.5],
    [0.28, -0.5],
    [0.45, -0.39],
    [0.5, -0.24],
    [0.51, 0.24],
    [0.45, 0.39],
    [0.28, 0.5],
    [0, 0.5],
  ].map((p) => new T.Vector2(...p)),
  10
);
const silkGlow = flat(0xff9426);
silkGlow.color.setRGB(3.26, 0.76, 0.13);
function votive(x, y, z, s, kind = 0) {
  let c = kind === 1 ? cold : silkGlow;
  put(brassLamp, c, 0xffffff, x, y, z, s * 0.78, s, s * 0.78);
  for (let q of [-1, 1]) post(0x432522, x, y + 0.5 * s * q, z, s * 0.26, 0.088 * s);
  for (let q of [-0.32, 0, 0.32]) post(0xa54d2c, x, y + s * q, z, s * (q ? 0.372 : 0.405), 0.025 * s);
  put(thinStrip, paperPrayer, 0xffebbf, x, y - s * 0.54, z, 0.136 * s, 0.61 * s, 1);
  put(gemG, brass, bronze, x, y - 0.56 * s, z, 0.32 * s, 0.41 * s, 0.32 * s);
}
function lanternRun(x, y, z, w, k) {
  let a = [x - w, y + 1.19, z];
  for (let j = 1; j <= 20; j++) {
    let v = (j - 10) / 10,
      b = [x + v * w, y + 1.19 * v * v, z + 0.64 * sin(v * 2.4)];
    beam(0x463025, a, b, 0.024, wood);
    if (j % 2 === 0 && j !== 20) {
      let h = j % 4 ? 0.39 : 0.78;
      beam(bronze, b, [b[0], b[1] - h, b[2]], 0.012, brass);
      votive(b[0], b[1] - h - 0.22, b[2], j % 4 ? 0.48 : 0.65, k);
    }
    a = b;
  }
}
const shardShell = new T.MeshStandardMaterial({
  color: 0x445680,
  side: T.DoubleSide,
  roughness: 0.37,
  metalness: 0.38,
  flatShading: true,
  vertexColors: true,
});
function galleryShell(n) {
  let P = [],
    I = [],
    C0 = [];
  for (let i = 0; i <= 22; i++) {
    let z = -80 * n - (80 * i) / 22,
      x = road(z),
      b = land(x, z);
    for (let l = 0; l <= 16; l++) {
      let f = (l * PI) / 16,
        w = 58 + sin(l * 4.28 + i) * 1.4,
        h = 17 + 2.41 * cos(0.6 * i + 2 * f);
      let index = P.length / 3;
      P.push(x + cos(f) * w, b - 3 + h * sin(f), z);
      C0.push(...new C(pick([0x8499c3, 0x726299, 0x4faec6, 0x6075b2])).toArray());
      if (i && l) I.push(index - 18, index - 1, index, index, index - 17, index - 18);
    }
  }
  let b = mesh(tile.root, geo(P, C0, I), shardShell, 0, 0, 0, false);
  b.userData.dispose = true;
}
function embellish(n, j, k) {
  if (n < 0 || n > 19) return;
  let start = -80 * n;
  if (k === 1) galleryShell(n);
  if (!(n % 2)) {
    let a = cachePlace(j),
      gem = mesh(tile.root, gemG, silkGlow, a.x, a.y + 0.89, a.z, false);
    gem.scale.set(0.32, 0.61, 0.32);
    tile.offering = { gem, base: a.y + 0.89, id: gateID(j) };
    let z = start - (n === 0 ? 13 : 32),
      x = road(z),
      y = land(x, z);
    if (k === 0 || k === 4 || k === 2 || !n) {
      let level = y + (n === 0 ? 7.15 : 6.85);
      put(newPlane, wheelMat, 0xffffff, x, level, z + 0.33, n ? 2.28 : 3.04, n ? 2.28 : 3.04, 1);
      for (let b of [-1, 1]) {
        let xx = x + b * (n === 0 ? 4.86 : 3.22),
          u = xx - b * 0.73;
        put(stick, brass, bronze, xx, y + 3.18, z, 0.751, 0.18, 0.751);
        beam(bronze, [xx, y + 5.85, z + 0.84], [u, y + 5.85, z + 0.84], 0.056, brass);
        post(bronze, u, y + 5.26, z + 0.84, 0.016, 1.16);
        votive(u, y + 4.49, z + 0.84, 0.72);
      }
    }
  }
  if (n % 2) {
    let a = place(j, 146);
    put(newPlane, wheelMat, 0xffffff, a.x, a.y + 8.61, a.z + 1.05, 4.88, 4.88, 1);
    for (let side of [-1, 1])
      for (let i = 0; i < 6; i++) {
        let x = a.x + side * (6.6 + 7.7 * i),
          z = a.z + 1.08,
          b = land(x, z);
        put(unitBox, stoneMat, 0xbfcede, x, b + 4.92, z, 7.72, 0.37, 0.49);
        put(unitBox, snowBank, white, x, b + 5.17, z, 7.7, 0.19, 0.53);
        if (i % 2 === 0) {
          put(bannerG, crimson, 0xffffff, x, b + 4.84, z + 0.32, 1.72, 3.74, 1);
          for (let dir of [-1, 1]) votive(x + dir * 1.61, b + 3.78, z + 0.45, 0.61);
        }
      }
  }
  if (k === 3 || k === 2 || k === 4 || k === 1 || j === 9) {
    let z = start - (n % 2 ? 24 : 15),
      x = road(z),
      y = land(x, z) + 5.43;
    lanternRun(x, y, z, k === 2 ? 13 : 9, k === 1 ? 1 : 0);
    for (let side of [-1, 1]) {
      let u = x + side * (k === 2 ? 13 : 9),
        h = land(u, z);
      if (k !== 2) post(0x422e31, u, (h + y + 1.3) * 0.5, z + side * 0.58, 0.138, y + 1.3 - h);
    }
  }
  // Ribs, split crystals and flooded seams in the galleries.
  if (k === 1) {
    for (let q = 0; q < 6; q++) {
      let z = start - 6 - q * 13.2,
        x = road(z),
        y = land(x, z);
      for (let b of [-1, 1]) {
        let span = n % 2 && q > 1 ? 15 : 9.7;
        let m = x + b * span;
        if (paths(m, z) < 3.7) continue;
        for (let i = 0; i < 3; i++) {
          let u = m + b * i * 1.29;
          put(
            pebble,
            stoneMat,
            0x6293be,
            u,
            y + 3.78,
            z,
            1.1,
            8.4,
            3.75,
            b * 0.05 * i,
            i * 0.37,
            b * 0.16
          );
        }
        for (let r = -1; r <= 1; r++) {
          let u = m - b * 2.02 + 0.57 * r;
          put(
            prism,
            ice,
            0x819bed,
            u,
            y - 0.43,
            z + 0.62 * r,
            0.29,
            4.32 - 0.9 * abs(r),
            0.36,
            0,
            0,
            b * 0.17 + r * 0.26
          );
          put(prism, ice, 0x96a8ff, u, y + 10, z + r, 0.31, 2.22 + cos(r * 2.6), 0.28, PI, 0, -b * 0.17);
        }
        beam(0x7686aa, [m, y + 4.16, z], [x, y + 10.62, z], 0.42, stoneMat, unitBox);
        beam(bronze, [m, y + 3.57, z], [x, y + 10, z], 0.061, brass);
      }
    }
  }
  if (k === 2 || k === 5) {
    for (let q = 0; q < 6; q++) {
      let z = start - 5 - 13 * q,
        x = road(z),
        y = land(x, z);
      for (let b of [-1, 1]) {
        let u = x + b * (k === 2 ? 18 : 23),
          h = land(u, z),
          v = 8 + 3.1 * sin(q * 2.31 + j);
        if (paths(u, z) < 4.5) continue;
        put(unitBox, stoneMat, 0xa6b3d0, u, h + v * 0.5, z, 2.43, v, 2.43);
        put(spire, stoneMat, 0x51607c, u, h + v + 3.7, z, 1.73, 7.44, 1.73);
        for (let l of [-1, 1]) put(spire, brass, 0xb68344, u + l, h + v + 1, z, 0.21, 3, 0.21);
        put(unitBox, snowBank, white, u, h + v, z, 2.61, 0.26, 2.61);
        if (q % 2 === 0) put(bannerG, crimson, 0xffffff, u, h + v - 0.12, z + 1.32, 1.65, 4.62, 1);
      }
    }
  }
}
function lifeOnRoad(dt) {
  polish.value = quality;
  for (let t of tiles.values())
    if (t.offering) {
      let { id, gem, base } = t.offering;
      gem.visible = !journey.collected.has('cache' + id);
      if (gem.visible) {
        gem.position.y = base + 0.094 * sin(time.value * 2.1);
        gem.rotation.y = time.value * 0.87;
      }
    }
}
