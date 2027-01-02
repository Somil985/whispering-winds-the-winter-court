// Coordinates are the same ones used by the roads, seals and branches. The small chart
// rotates with the camera. Its full-size companion keeps north at the top.
const mapInk = {
  letter: '#e9c3ff',
  seal: '#ffd38a',
  gate: '#ffe1a7',
  cache: '#f4aeae',
  side: '#7de3eb',
  ren: '#fff9df',
};
const compass = $('skyMap'),
  rose = compass.getContext('2d');
let mapUpdate = -Infinity,
  markerLabel = '',
  markActive = null;
function siteInfo(j, k) {
  let id = gateID(j),
    goal = { j, k, done: false, name: '', p: null };
  if (k === 'letter') {
    const [pass, depth, x] = Letters.sites[journey.region];
    goal.p = place(pass, depth, x);
    goal.name = 'Lost letter';
    goal.done = j !== pass || journey.extra.letters.includes(journey.region);
  } else if (k === 'cache') {
    goal.p = cachePlace(j);
    goal.name = 'Offering';
    goal.done = journey.collected.has('cache' + id);
  } else if (k === 'side') {
    goal.p = sidePlace(j);
    goal.name = j === 8 ? 'The unburied' : j % 2 ? tasks[j][0] : 'Stone garden';
    goal.done =
      j === 8
        ? journey.collected.has('vow' + journey.region)
        : j % 2
          ? journey.collected.has('branch' + id)
          : journey.tales.has(journey.region * 4 + j / 2);
  } else if (k === 'gate') {
    goal.p = place(j, 146);
    goal.name =
      j === 9
        ? journey.region < 5
          ? 'Cross to ' + provinces[journey.region + 1]
          : journey.finale
            ? 'Atlas'
            : 'Winter Court'
        : 'Passage';
    goal.done = journey.cleared.has(id);
  } else {
    goal.p = place(j);
    goal.name = stageName(j);
    goal.done = journey.cleared.has(id);
  }
  return goal;
}
function navGoal() {
  if (openLand) return Roam.target();
  let h = hero.position,
    j = idxAt(h.z);
  if (journey.destination) {
    let a = siteInfo(journey.destination.j, journey.destination.k);
    if (journey.destination.r !== journey.region || journey.destination.j !== j || a.done)
      journey.destination = null;
    else return a;
  }
  // Guide a returning player through the open arch before pointing to the next seal.
  if (journey.cleared.has(gateID(j))) {
    if (
      j === 9 ||
      (h.z > -(j * 160 + 146) && (abs(h.x - road(-j * 160 - 146)) > 2.08 || h.z > -(j * 160 + 139)))
    )
      return siteInfo(j, 'gate');
    j++;
  }
  return siteInfo(j, journey.cleared.has(gateID(j)) ? 'gate' : 'seal');
}
function setBeacon(on, mark = journey.destination) {
  journey.destination = mark;
  prefs.beacon = on;
  mapUpdate = -Infinity;
  saveOptions();
  navigation(true);
}
function toggleBeacon() {
  if (!started || fight || trial || paused || movie) return;
  setBeacon(!prefs.beacon);
  if (!touch) canvas.focus({ preventScroll: true });
}
function setPen(c, color, w) {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.lineJoin = 'round';
}
function inkLine(c, color, w, points) {
  c.beginPath();
  for (let i = 0; i < points.length; i++) i ? c.lineTo(...points[i]) : c.moveTo(...points[i]);
  setPen(c, color, w);
  c.stroke();
}
function disk(c, x, y, r, color, edge, w = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  if (color) {
    c.fillStyle = color;
    c.fill();
  }
  if (edge) {
    setPen(c, edge, w);
    c.stroke();
  }
}
function routeSymbol(c, x, y, k, done, pin, scale) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  let color = done ? '#bbd1d4' : mapInk[k];
  if (pin) disk(c, 0, 0, 12, '#ecbc5a33', '#ffdb99', 1.3);
  if (done) c.globalAlpha = 0.69;
  disk(c, 0, 0, 7.6, '#0b1725', color, 1.15);
  if (done && k !== 'gate')
    inkLine(c, color, 1.8, [
      [-3, 0],
      [-0.5, 2.6],
      [3.7, -2.5],
    ]);
  else if (k === 'letter') {
    inkLine(c, color, 1.1, [
      [-4, -3],
      [4, -3],
      [4, 3],
      [-4, 3],
      [-4, -3],
      [0, 0.4],
      [4, -3],
    ]);
  } else if (k === 'side') {
    for (let s of [-1, 1])
      inkLine(c, color, 1.45, [
        [s * 3.4, 3],
        [0, -3.9],
        [-s * 3.4, 3],
      ]);
    inkLine(c, color, 1.25, [
      [-3.4, 3],
      [3.4, 3],
    ]);
  } else if (k === 'cache') {
    disk(c, 0, 0, 3, color);
  } else if (k === 'gate') {
    inkLine(c, color, 1.4, [
      [-3.3, 3.6],
      [-3.3, -2],
      [0, -4],
      [3.3, -2],
      [3.3, 3.6],
    ]);
  } else {
    c.rotate(PI / 4);
    c.fillStyle = color;
    c.fillRect(-3.1, -3.1, 6.2, 6.2);
  }
  c.restore();
}
// Paint terrain once per province. Three pixels per metre suffice even in the large chart.
const trailPaper = document.createElement('canvas');
let inkRegion = -1;
function sketchProvince() {
  inkRegion = journey.region;
  const c = trailPaper.getContext('2d');
  trailPaper.width = 540;
  trailPaper.height = 3360;
  c.setTransform(3, 0, 0, 2, 270, 3280);
  c.fillStyle = '#091623';
  c.fillRect(-90, -1640, 180, 1680);
  let line = (side, from, to, branch = 0) => {
    let p = [];
    for (let z = from; z <= to; z += 1) p.push([road(z) + side + branch * fork(z), z]);
    return p;
  };
  for (let j = 0; j < 10; j++) {
    let z = -j * 160,
      kind = +worlds[journey.region][j];
    let shore = (i) => line(i, z - 160, z);
    let fill = (w, ink) => {
      c.beginPath();
      for (let [x, y] of [...shore(w), ...shore(-w).reverse()]) c.lineTo(x, y);
      c.closePath();
      c.fillStyle = ink;
      c.fill();
    };
    fill(49, ['#182e38', '#152842', '#2c3042', '#353138', '#352737', '#223244'][kind]);
    fill(42, '#829db018');
    for (let side of [-1, 1])
      for (let w of [16, 29, 38, 44, 48]) {
        let pts = shore(side * w);
        for (let xy of pts) xy[0] += 0.9 * sin(0.25 * xy[1] + w) + 0.55 * sin(xy[1] * 0.53);
        inkLine(c, '#b1c1cb20', 0.37, pts);
      }
    for (let i = 0; i < 109; i++) {
      let y = z - 160 * wrap(i * 0.731, 1),
        x = road(y) + 46 * sin(i * 19.73 + journey.region);
      if (paths(x, y) < 4 || y < z - 140) continue;
      let s = 1.55 + 0.5 * sin(i * 4);
      if (kind === 3 && i % 4 === 0) {
        c.fillStyle = '#e8be883e';
        c.fillRect(x - 1.8, y - 1.7, 3.6, 3.4);
      } else
        inkLine(c, '#b4d1dd31', 0.52, [
          [x - s, y + s],
          [x, y - 1.7 * s],
          [x + s, y + s],
        ]);
    }
    if (river(j)) {
      let pts = [];
      for (let x = -87; x < 87; x += 1) pts.push([x, bankLine(j, x)]);
      inkLine(c, '#456c88', 8.3, pts);
      inkLine(c, '#28546e', 6.8, pts);
      inkLine(c, '#b6eeff40', 0.55, pts);
    }
    for (let branch of [-1, 1, 0]) {
      let points = line(0, z - 160, z, branch);
      inkLine(c, '#0b131e', branch ? 2.38 : 4.06, points);
      inkLine(c, branch ? '#9db3b9' : '#e2c697', branch ? 1.02 : 2.19, points);
    }
    if (river(j)) for (let a of [-1, 1]) inkLine(c, '#ffdb9f', 0.65, line(a * 2.14, z - 49, z - 37));
    let g = z - 146,
      x = road(g);
    for (let i of [-1, 1])
      inkLine(c, '#8393a2', 1.45, [
        [x + i * 3, g],
        [x + i * 49, g],
      ]);
  }
}
function chart(c, large = false) {
  if (openLand) return WildMap.draw(c, large);
  if (inkRegion !== journey.region) sketchProvince();
  let n = large ? 320 : 172,
    h = hero.position,
    j = idxAt(h.z),
    mx = large ? 0 : h.x,
    mz = large ? -j * 160 - 78 : h.z,
    rot = large ? 0 : yaw;
  let s = large ? 1.77 : 0.99,
    u = n * 0.5,
    goal = navGoal(),
    target = prefs.beacon;
  const xy = (p) => [
    u + s * ((p.x - mx) * cos(rot) + (p.z - mz) * sin(rot)),
    u + s * ((p.z - mz) * cos(rot) - (p.x - mx) * sin(rot)),
  ];
  c.save();
  c.setTransform(c.canvas.width / n, 0, 0, c.canvas.height / n, 0, 0);
  c.clearRect(0, 0, n, n);
  if (!large) {
    c.beginPath();
    c.arc(u, u, u - 1, 0, TAU);
    c.clip();
  }
  c.fillStyle = '#091623';
  c.fillRect(0, 0, n, n);
  c.save();
  c.translate(u, u);
  c.rotate(-rot);
  c.drawImage(trailPaper, (-90 - mx) * s, (-1640 - mz) * s, 180 * s, 1680 * s);
  c.restore();
  let [x, y] = xy(h),
    az = yaw - rot;
  if (large) {
    for (let l = 20; l < n; l += 40) {
      inkLine(c, '#cedaff13', 0.55, [
        [0, l],
        [n, l],
      ]);
      inkLine(c, '#cedaff13', 0.55, [
        [l, 0],
        [l, n],
      ]);
    }
  }
  c.save();
  c.translate(x, y);
  c.rotate(az);
  let g = c.createRadialGradient(0, 0, 2, 0, 0, large ? 45 : 51);
  g.addColorStop(0, '#ffe7af5c');
  g.addColorStop(1, '#e4efff00');
  c.beginPath();
  c.moveTo(0, 0);
  c.arc(0, 0, 51, -2.12, -1.02);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.restore();
  for (let q = max(j - 1, 0); q <= min(j + 1, 9); q++) {
    if ((large && q !== j) || (!large && abs(-q * 160 - 80 - h.z) > 152)) continue;
    for (let k of ['gate', 'seal', 'cache', 'side', 'letter']) {
      if (k === 'letter' && q !== Letters.sites[journey.region][0]) continue;
      let a = siteInfo(q, k),
        [px, py] = xy(a.p),
        on = target && q === goal.j && k === goal.k;
      if (!large && hypot(px - u, py - u) > u - 10) continue;
      routeSymbol(c, px, py, k, a.done, on, large ? 1.38 : 1);
    }
  }
  if (!large) {
    let g = c.createRadialGradient(u, u, 49, u, u, 86);
    g.addColorStop(0, '#07132200');
    g.addColorStop(1, '#040d18c9');
    c.fillStyle = g;
    c.fillRect(0, 0, n, n);
    for (let i = 0; i < 48; i++) {
      let a = (TAU * i) / 48 - rot,
        x = sin(a),
        y = -cos(a);
      inkLine(c, i % 3 ? '#d8e1eb61' : '#ffdea5', i % 12 ? 0.8 : 1.4, [
        [u + x * 82, u + y * 82],
        [u + x * (i % 3 ? 80 : 77), u + y * (i % 3 ? 80 : 77)],
      ]);
    }
    if (target) {
      let [a, b] = xy(goal.p),
        ang = atan2(b - u, a - u);
      if (hypot(a - u, b - u) > u - 10) {
        c.save();
        c.translate(u, u);
        c.rotate(ang);
        inkLine(c, '#001321', 5, [
          [65, -5],
          [71, 0],
          [65, 5],
        ]);
        inkLine(c, '#ffda76', 2.85, [
          [65, -5],
          [71, 0],
          [65, 5],
        ]);
        c.restore();
      }
    }
  }
  c.font = large ? 'bold 13px Georgia' : 'bold 14px Georgia';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  let nx = large ? n - 19 : u - 70 * sin(rot),
    ny = large ? 18 : u - 70 * cos(rot);
  c.lineWidth = 3;
  c.strokeStyle = '#071320';
  c.strokeText('N', nx, ny);
  c.fillStyle = '#ffdfaa';
  c.fillText('N', nx, ny);
  c.translate(x, y);
  c.rotate(az);
  c.beginPath();
  c.moveTo(0, -9);
  c.lineTo(6.7, 6);
  c.lineTo(0, 3.7);
  c.lineTo(-6.7, 6);
  c.closePath();
  c.fillStyle = mapInk.ren;
  c.fill();
  setPen(c, '#081222', 1.6);
  c.stroke();
  c.restore();
}
function navigation(force = false) {
  let disabled = !started || paused || !!movie || !!fight || !!trial;
  let marker = $('beacon'),
    box = $('locator'),
    map = $('trailMap');
  if (map.hidden !== (disabled || !prefs.map)) map.hidden = disabled || !prefs.map;
  if (marker.hidden !== disabled) marker.hidden = disabled;
  if (disabled) {
    box.hidden = true;
    return;
  }
  if (force || markActive !== prefs.beacon) {
    markActive = prefs.beacon;
    marker.setAttribute('aria-pressed', markActive);
    marker.title = (markActive ? 'Hide' : 'Show') + ' marker (G)';
    marker.setAttribute('aria-label', marker.title);
  }
  if (prefs.map && (force || time.value - mapUpdate > (touch ? 0.084 : 0.054))) {
    chart(rose);
    mapUpdate = time.value;
  }
  if (!prefs.beacon) {
    box.hidden = true;
    return;
  }
  let a = navGoal(),
    h = hero.position,
    p = a.p,
    d = dist(h.x, h.z, p);
  if (d < (a.k === 'gate' ? 2.8 : 1.74) && active) {
    box.hidden = true;
    return;
  }
  let v = p.clone();
  v.y += a.k === 'gate' ? 3.3 : a.k === 'cache' ? 1.34 : 2.4;
  v.project(cam);
  let W = innerWidth,
    H = innerHeight,
    X = W * (v.x * 0.5 + 0.5),
    Y = H * (0.5 - v.y * 0.5);
  let angle = diff(atan2(p.x - h.x, h.z - p.z), yaw),
    behind = v.z > 1 || v.z < -1;
  let edge = behind || X < 51 || X > W - 51 || Y < H * 0.13 || Y > H * 0.83;
  if (!edge && Y > H * 0.255 && Y < H * 0.61 && abs(X - W * 0.46) < W * 0.12) Y = H * 0.255;
  if (!edge && X > W * 0.72 && Y < max(H * 0.39, 182)) {
    X = min(X, W * 0.68);
    Y = max(Y, H * 0.23);
  }
  if (edge) {
    let ang = angle;
    if (!behind && abs(angle) < 0.68 && Y > H * 0.83) ang = PI;
    let ax = sin(ang),
      ay = -cos(ang),
      w = W * 0.5 - 50,
      b = H * 0.34;
    let scale = min(w / max(0.0001, abs(ax)), b / max(0.0001, abs(ay)));
    X = W * 0.5 + ax * scale;
    Y = H * 0.5 + ay * scale;
    if (X > 0.7 * W && (Y < 0.39 * H || (touch && Y > 0.58 * H))) Y = 0.46 * H;
    if (X < 0.29 * W && (Y < 0.24 * H || (touch && Y > 0.58 * H))) Y = 0.46 * H;
    box.style.setProperty('--aim', ang + 'rad');
  }
  box.dataset.edge = edge ? 'yes' : 'no';
  box.style.transform =
    'translate3d(' + Math.round(X) + 'px,' + Math.round(Y) + 'px,0) translate(-50%,-50%)';
  let label =
    (edge || W < 500 || d < 7 || X < 122 || X > W - 122 ? '' : a.name + ' · ') + Math.ceil(d) + ' m';
  if (label !== markerLabel) {
    markerLabel = label;
    $('range').textContent = label;
  }
  box.hidden = false;
}
function openTrail() {
  if (openLand && !movie && !fight && !trial && started) return WildMap.open();
  if (!started || movie || fight || trial) return;
  let h = hero.position,
    j = idxAt(h.z),
    goal = navGoal(),
    main = siteInfo(j, journey.cleared.has(gateID(j)) ? 'gate' : 'seal');
  let list = [main, siteInfo(j, 'side'), siteInfo(j, 'cache')];
  if (j === Letters.sites[journey.region][0]) list.push(siteInfo(j, 'letter'));
  page(
    provinces[journey.region] + '   /   ' + (j + 1) + ' of 10',
    stageName(j),
    '<div id="chartWrap"><canvas id="bigMap" width="640" height="640" aria-label="Local map, north up"></canvas><div id="destinations"><small>Track a destination</small></div></div>',
    [
      [
        prefs.beacon ? 'Hide marker' : 'Show marker',
        () => {
          close();
          setBeacon(!prefs.beacon);
        },
      ],
      ['Atlas', atlas],
      ['Close', close],
    ]
  );
  chart($('bigMap').getContext('2d'), true);
  for (let [i, a] of list.entries()) {
    let b = document.createElement('button');
    let label = i === 0 ? (a.k === 'gate' ? a.name : 'Story seal') : a.name;
    b.innerHTML =
      '<b style="color:' +
      mapInk[a.k] +
      '">' +
      ['◆', '△', '●', '✉'][i] +
      '</b><span>' +
      label +
      '</span><em>' +
      (i && a.done ? '✓' : Math.ceil(dist(h.x, h.z, a.p)) + ' m') +
      '</em>';
    b.disabled = !!(i && a.done);
    b.setAttribute('aria-pressed', prefs.beacon && a.k === goal.k && j === goal.j);
    b.onclick = () => {
      close();
      setBeacon(true, i ? { j, k: a.k, r: journey.region } : null);
    };
    $('destinations').append(b);
  }
}
