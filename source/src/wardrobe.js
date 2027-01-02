// Each robe is layered over the original rig. Reuse the textures, trim and geometry on every change.
const uniformsByCoat = [
  {
    cloth: '#102452',
    edge: '#f2c774',
    plate: 0x1b326f,
    metal: 0xf4b94f,
    scarf: 0xd32432,
    fleece: 0x677699,
    shape: 'Gold crane • short mantle',
  },
  {
    cloth: '#00916a',
    edge: '#ffeeab',
    plate: 0x087a60,
    metal: 0xe5b14d,
    scarf: 0x94ecbf,
    fleece: 0x72b5a0,
    shape: 'Woven rain hat • split cloak',
  },
  {
    cloth: '#ce1747',
    edge: '#ffdda6',
    plate: 0x9c0e39,
    metal: 0xffbd6e,
    scarf: 0xfc8192,
    fleece: 0xffb2c5,
    shape: 'Flower pins • one-shoulder silk',
  },
  {
    cloth: '#e8f6ff',
    edge: '#4b7ba3',
    plate: 0xa4d4ed,
    metal: 0xf3fcff,
    scarf: 0x338bbb,
    fleece: 0xffffff,
    shape: 'Snow fur • ice mantle',
  },
];
let garments = null;
const suitPlate = metal(0x143249, 0.34),
  suitRim = metal(0xd6a663, 0.265);
suitPlate.metalness = 0.42;
function brocade(idx) {
  let palette = uniformsByCoat[idx],
    ink = palette.edge;
  let map = paint(512, (c, n) => {
    let fold = c.createLinearGradient(0, 0, 0, 512);
    fold.addColorStop(0, palette.cloth);
    fold.addColorStop(0.72, palette.cloth);
    fold.addColorStop(1, ['#061536', '#004e4f', '#660c38', '#93ccf4'][idx]);
    c.fillStyle = fold;
    c.fillRect(0, 0, 512, 512);
    c.strokeStyle = ink;
    for (let y = 0; y < 512; y += 4) {
      c.globalAlpha = 0.12;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(512, y + 1);
      c.stroke();
    }
    c.globalAlpha = 0.19;
    c.lineWidth = 1.55;
    for (let i = 0; i <= 14; i++)
      for (let x = -40 + (i % 2) * 26; x < 550; x += 52) {
        c.beginPath();
        for (let j = 0; j <= 6; j++)
          c.lineTo(x + 26 * sin((TAU * j) / 6), 40 * i + 25 * cos((TAU * j) / 6));
        c.stroke();
      }
    c.globalAlpha = 1;
    c.fillStyle = ink;
    for (let k of [8, 21, 39]) {
      c.lineWidth = k === 21 ? 8 : 2;
      c.strokeRect(k, 0, n - 2 * k, n - k);
    }
    for (let x = 48; x < 490; x += 32) {
      c.save();
      c.translate(x, 444);
      c.rotate(PI / 4);
      c.fillRect(-6, -6, 12, 12);
      c.restore();
    }
    c.translate(256, 242);
    function stroke(points, w = 4, col = ink) {
      c.beginPath();
      for (let p of points) c.lineTo(...p);
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    }
    function leaf(x, y, angle, length, width, col) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-width, -length * 0.41, -width, -length * 0.66, 0, -length);
      c.bezierCurveTo(width, -length * 0.62, width, -length * 0.34, 0, 0);
      c.fill();
      c.restore();
    }
    function ringAt(x, y, r, w = 4, col = ink) {
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.strokeStyle = col;
      c.lineWidth = w;
      c.stroke();
    }
    if (idx === 0) {
      ringAt(0, 14, 134, 6);
      ringAt(0, 14, 125, 2);
      for (let sign of [-1, 1]) {
        c.save();
        c.scale(sign, 1);
        c.fillStyle = ink;
        for (let i = 0; i < 6; i++) {
          let y = i * 13;
          c.beginPath();
          c.moveTo(0, 36 + y * 0.61);
          c.quadraticCurveTo(46, -68 + y, 176 - i * 15, -113 + 1.67 * y);
          c.quadraticCurveTo(81, -65 + y * 1.34, 0, 42 + y * 0.71);
          c.fill();
        }
        for (let i = 0; i <= 3; i++) leaf(0, 63, sign * (PI - 0.14 * i), 91 - i * 13, 15, ink);
        c.restore();
      }
      stroke(
        [
          [0, 76],
          [0, -35],
          [15, -72],
          [39, -71],
        ],
        14,
        '#fff4cc'
      );
      stroke(
        [
          [40, -71],
          [74, -64],
        ],
        5
      );
      ringAt(25, -73, 8, 8, '#df4b34');
    } else if (idx === 1) {
      for (let s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        {
          stroke(
            [
              [55, 166],
              [68, 97],
              [124, -19],
              [149, -94],
              [181, -188],
            ],
            7
          );
          leaf(99, -1, -0.38, 124, 16, '#91edb8');
          leaf(139, -61, 0.42, 119, 13, ink);
          leaf(64, 101, 0.98, 153, 19, '#caffb4');
          leaf(86, 128, 1.45, 104, 15, ink);
          leaf(153, -105, -0.99, 108, 11, ink);
        }
        c.restore();
      }
    } else if (idx === 2) {
      stroke(
        [
          [-194, 128],
          [-123, 109],
          [-53, 12],
          [59, -67],
          [120, -82],
          [197, -173],
        ],
        11,
        '#571b40'
      );
      stroke(
        [
          [-64, 22],
          [-92, -60],
          [-181, -118],
        ],
        8,
        '#571b40'
      );
      for (let [x, y, w] of [
        [-98, 84, 52],
        [41, -66, 39],
        [-102, -81, 32],
        [105, 45, 63],
        [9, 131, 31],
        [148, -111, 28],
      ]) {
        for (let i = 0; i < 5; i++) leaf(x, y, (TAU * i) / 5 + 0.48, w, w * 0.44, '#ffe2d9');
        ringAt(x, y, w * 0.24, 6, ink);
      }
    } else {
      for (let i = 0; i < 8; i++) {
        c.rotate(PI / 4);
        stroke(
          [
            [0, 0],
            [0, -157],
          ],
          7
        );
        stroke(
          [
            [-39, -91],
            [0, -121],
            [39, -91],
          ],
          6
        );
        leaf(0, -19, 0, 66, 23, '#4375ad');
        leaf(0, -125, 0, 43, 11, '#b68b4c');
      }
      ringAt(0, 0, 98, 3);
      ringAt(0, 0, 176, 4);
    }
  });
  map.anisotropy = 4;
  return map;
}
function tailor() {
  let back = group(ren),
    crown = group(ren),
    stormCowl = group(back),
    hat = group(crown),
    blossoms = group(crown);
  let maps = uniformsByCoat.map((_, i) => brocade(i)),
    cloth = new T.MeshStandardMaterial({
      map: maps[0],
      side: T.DoubleSide,
      roughness: 0.7,
      metalness: 0.066,
    });
  let panels = [];
  for (let d of [-1, 1]) {
    let p = [],
      uv = [],
      ix = [];
    for (let i = 0; i <= 18; i++)
      for (let j = 0; j <= 10; j++) {
        let at = i * 11 + j;
        p.push(0, 0, 0);
        uv.push(0.5 - (0.5 * d * j) / 10, 1 - i / 18);
        if (i && j) ix.push(at - 12, at - 11, at, at, at - 1, at - 12);
      }
    let g = geo(p, null, ix, uv),
      o = mesh(back, g, cloth);
    o.frustumCulled = false;
    panels.push([d, g]);
  }
  // Plaited rim and copper ribs.
  let straw = new T.MeshStandardMaterial({
    color: 0xb5823c,
    roughness: 0.69,
    map: weave('#f9c780', '#67380d'),
    side: T.DoubleSide,
  });
  straw.map.wrapS = T.RepeatWrapping;
  straw.map.repeat.x = 5;
  mesh(hat, new T.CylinderGeometry(0.083, 0.515, 0.208, 40, 1, true), straw, 0, 0.207, 0.015);
  mesh(hat, new T.CylinderGeometry(0.538, 0.536, 0.025, 48), suitPlate, 0, 0.1, 0.015);
  mesh(hat, new T.CylinderGeometry(0.541, 0.541, 0.012, 48), suitRim, 0, 0.088, 0.015);
  mesh(hat, new T.CylinderGeometry(0.073, 0.106, 0.04, 16), suitPlate, 0, 0.319, 0.015);
  let bars = new T.InstancedMesh(stick, suitRim, 18);
  for (let i = 0; i < 18; i++) {
    let a = (TAU * i) / 18,
      u = new V(0.441 * sin(a), -0.209, 0.441 * cos(a));
    dummy.position.set(0.296 * sin(a), 0.211, 0.296 * cos(a) + 0.015);
    dummy.scale.set(0.0045, u.length(), 0.0045);
    dummy.quaternion.setFromUnitVectors(upV, u.normalize());
    dummy.updateMatrix();
    bars.setMatrixAt(i, dummy.matrix);
  }
  hat.add(bars);
  hat.rotation.x = -0.085;
  let satin = lit(0xff4673, { emissive: 0x5c1136 });
  for (let n = 0; n < 3; n++) {
    let g = group(blossoms, -0.18 - 0.05 * sin(n * 2.3), 0.12 - n * 0.095, -0.164 + 0.06 * cos(n * 2.3));
    g.rotation.z = n * 1.74;
    for (let i = 0; i < 5; i++) {
      let a = (i * TAU) / 5,
        p = mesh(g, ball, satin, 0.052 * sin(a), 0.052 * cos(a), 0, false);
      p.scale.set(0.038, 0.059, 0.023);
      p.rotation.z = -a;
    }
    mesh(g, ball, suitRim, 0, 0, -0.023, false).scale.setScalar(0.029);
    if (n === 0) {
      let pin = mesh(g, stick, suitRim);
      pin.scale.set(0.009, 0.55, 0.009);
      pin.rotation.z = 1.07;
    }
  }
  let tufts = new T.InstancedMesh(pebble, fur, 57);
  for (let i = 0; i < 57; i++) {
    let a = (i * TAU) / 57;
    dummy.position.set(
      0.351 * cos(a),
      0.012 - 0.094 * abs(cos(a)) + 0.034 * sin(13 * a),
      0.196 * sin(a) - 0.027
    );
    dummy.rotation.set(0.24 * cos(a * 13), a * 5, cos(a * 9));
    dummy.scale.set(0.134, 0.106 + 0.045 * Math.abs(sin(a * 16)), 0.138);
    dummy.updateMatrix();
    tufts.setMatrixAt(i, dummy.matrix);
  }
  stormCowl.add(tufts);
  let silver = new T.MeshStandardMaterial({
    color: 0xbcecff,
    metalness: 0.49,
    roughness: 0.16,
    emissive: 0x12395c,
  });
  for (let side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      let tip = mesh(stormCowl, prism, silver, side * (0.21 + 0.04 * i), -0.096, -0.082);
      tip.scale.set(0.058, 0.39 - 0.05 * i, 0.072);
      tip.rotation.z = -side * (0.48 + i * 0.319);
    }
  return { back, crown, panels, maps, cloth, hat, blossoms, stormCowl };
}
function applyDyes() {
  if (!garments) garments = tailor();
  let k = prefs.coat,
    p = uniformsByCoat[k],
    g = garments;
  suitPlate.color.setHex(p.plate);
  suitRim.color.setHex(p.metal);
  suitRim.emissive.setHex(p.metal).multiplyScalar(0.048);
  fur.color.setHex(p.fleece);
  g.hat.visible = k === 1;
  g.blossoms.visible = k === 2;
  g.stormCowl.visible = k === 3;
  g.cloth.map = g.maps[k];
  g.cloth.emissive.setHex(parseInt(p.cloth.slice(1), 16)).multiplyScalar(0.074);
  g.cloth.emissiveMap = g.maps[k];
  g.cloth.needsUpdate = true;
  if (scarfMesh) scarfMesh.material.color.setHex(p.scarf);
  if (bones.Neck) fitMantle(vel.length());
}
function fitMantle(speed) {
  if (!garments || !bones.Neck) return;
  let { back, crown, panels } = garments,
    k = prefs.coat,
    t = time.value;
  let shoulder = ren.worldToLocal(worldPos(bones.Neck)),
    head = ren.worldToLocal(worldPos(bones.Head));
  back.position.copy(shoulder);
  back.position.y -= 0.039;
  crown.position.copy(head);
  crown.position.z += 0.016;
  crown.position.y += 0.049;
  crown.rotation.z = 0.25 * ren.rotation.z + 0.022 * sin(t * 1.94);
  let flutter = clamp(speed / 6 + 0.27 * Number(!!move) + 0.35 * Number(dodgeTime > 0));
  let width = [0.293, 0.32, 0.34, 0.394][k],
    height = [0.682, 1.25, 1.28, 1.16][k];
  let limb = [];
  for (let side of ['Left', 'Right']) {
    let start = ren.worldToLocal(worldPos(bones[side + 'Arm'])).sub(shoulder);
    for (let joint of ['ForeArm', 'Hand']) {
      let end = ren.worldToLocal(worldPos(bones[side + joint])).sub(shoulder);
      limb.push(start, start.clone().lerp(end, 0.5));
      start = end;
    }
  }
  for (let [side, g] of panels) {
    let a = g.attributes.position;
    for (let i = 0; i <= 18; i++) {
      let s = i / 18,
        v = s * s;
      let airwave = 0.035 * sin(s * 6.81 - t * 3.45) + 0.042 * worldWind.value;
      for (let j = 0; j <= 10; j++) {
        let u = j * 0.1,
          b = side * u,
          opening = k === 1 ? 0.13 * s * s * s : k === 3 ? 0.004 * v : 0;
        let span = width * (0.81 + 0.17 * sin(s * PI * 0.6) + 0.22 * s * flutter);
        let x =
          b * span + side * opening + v * (lagX * 0.72 + airwave) + 0.02 * sin(t * 3.46 + s * 6) * s;
        let length =
          k === 2
            ? 1 - 0.51 * (0.5 + 0.5 * b)
            : k === 0
              ? 1 - 0.29 * u
              : k === 3
                ? 1 - 0.21 * u + 0.043 * cos(b * PI * 4)
                : 1 - 0.13 * abs(u - 0.42);
        let y =
          -height * s * length * (1 - 0.28 * flutter * s) - 0.05 * u + 0.025 * sin(b * 7 + t * 4) * v;
        let z =
          -0.229 +
          0.097 * u * u -
          0.217 * s -
          (0.13 + height * flutter * 0.47 + 0.29 * lagZ) * v +
          0.027 * cos(14.6 * b + s * 2 + t * 1.89) * (0.42 + s) +
          0.033 * sin(t * 2.6 - s * 9) * s;
        for (let arm of limb) {
          let d = (arm.x - x) ** 2 + (arm.y - y) ** 2;
          if (d < 0.0484 && arm.z < z + 0.18)
            z = min(z, mix(arm.z - 0.166, z, smooth(0.011, 0.0484, d)));
        }
        a.setXYZ(i * 11 + j, x, y, z);
      }
    }
    a.needsUpdate = true;
    g.computeVertexNormals();
  }
}

// A render-on-demand fitting mirror. It shares Ren's actual meshes and never ticks combat.
let mirror = null,
  turntable = -0.26;
function fitView() {
  let out = $('outfitView');
  if (!out || !garments || !bones.Neck) return;
  if (!mirror) {
    let room = new T.Scene(),
      eye = new T.PerspectiveCamera(34, 0.77, 0.05, 10);
    room.environment = scene.environment;
    add(room, new T.HemisphereLight(0xcfe1ff, 0xd3dae0, 1.36));
    add(room, new T.DirectionalLight(0xffddad, 2.36), -2, 3, -2);
    add(room, new T.DirectionalLight(0x7cdaff, 2.4), 1, 2, 2);
    let buffer = new T.WebGLRenderTarget(320, 416, { samples: quality > 0 ? 2 : 0 });
    buffer.texture.colorSpace = T.SRGBColorSpace;
    mirror = { room, eye, buffer, raw: new Uint8Array(320 * 416 * 4) };
  }
  let { room, eye, buffer, raw } = mirror;
  let at = hero.position.clone(),
    q = ren.rotation.clone(),
    prevTarget = renderer.getRenderTarget();
  let cc = renderer.getClearColor(new C()),
    alpha = renderer.getClearAlpha(),
    sh = renderer.shadowMap.enabled;
  try {
    room.add(hero);
    hero.position.setScalar(0);
    ren.rotation.set(0, turntable, 0);
    eye.position.set(0, 1.28, -4.1);
    eye.lookAt(0, 1.074, 0);
    renderer.setRenderTarget(buffer);
    renderer.setClearColor(0, 0);
    renderer.shadowMap.enabled = false;
    renderer.render(room, eye);
    renderer.readRenderTargetPixels(buffer, 0, 0, 320, 416, raw);
    let c = out.getContext('2d');
    c.putImageData(new ImageData(new Uint8ClampedArray(raw.buffer), 320, 416), 0, 0);
  } finally {
    scene.add(hero);
    hero.position.copy(at);
    ren.rotation.copy(q);
    hero.updateMatrixWorld(true);
    renderer.setClearColor(cc, alpha);
    renderer.setRenderTarget(prevTarget);
    renderer.shadowMap.enabled = sh;
  }
}
function attire() {
  page(
    'Ren',
    'Attire',
    `<div class="fitting"><div class="mirror"><canvas id="outfitView" width="320" height="416" aria-label="Ren in the selected outfit"></canvas>
 <div><button aria-label="Turn left" id="turnLeft">‹</button><button aria-label="Turn right" id="turnRight">›</button></div></div>
 <div class="swatches"><div id="cutsList"></div><p id="garmentName"></p><div class="tailorOpts"><button id="weight"></button><button id="streamers"></button></div></div></div>`,
    [
      ['Settings', settings],
      ['Close', close],
    ]
  );
  function show() {
    for (let [i, b] of [...$('cutsList').children].entries())
      b.setAttribute('aria-pressed', i === prefs.coat);
    $('garmentName').textContent = uniformsByCoat[prefs.coat].shape;
    $('weight').textContent = 'Armor · ' + ['Silk', 'Lacquer', 'Iron'][prefs.armor];
    $('streamers').textContent = 'Sashes · ' + (prefs.scarf ? 'On' : 'Off');
    fitView();
  }
  function update() {
    changeCoat();
    saveOptions();
    show();
  }
  for (let [i, look] of looks.entries()) {
    let b = document.createElement('button'),
      p = uniformsByCoat[i];
    b.innerHTML =
      '<i style="background:linear-gradient(45deg,' +
      p.cloth +
      ' 60%,' +
      p.edge +
      ' 61%)"></i>' +
      look[0];
    b.onclick = () => {
      prefs.coat = i;
      update();
    };
    $('cutsList').append(b);
  }
  $('weight').onclick = () => {
    prefs.armor = (prefs.armor + 1) % 3;
    update();
  };
  $('streamers').onclick = () => {
    prefs.scarf = !prefs.scarf;
    update();
  };
  for (let [i, id] of ['turnLeft', 'turnRight'].entries())
    $(id).onclick = () => {
      turntable += ((i ? 1 : -1) * PI) / 4;
      fitView();
    };
  show();
}
