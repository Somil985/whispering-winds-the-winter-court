// Both charts are rendered from the exact same world data used by physics.
const WildMap = (() => {
  const paper = document.createElement('canvas');
  paper.width = paper.height = 960;
  const tones = {
    myth: '#ff9bfa',
    seal: '#ffd09b',
    camp: '#a0f6c7',
    range: '#ffae8f',
    roost: '#b7f6ff',
    lake: '#8eccff',
    cache: '#ffa9b6',
    letter: '#efc1ff',
    side: '#6bdef4',
    exit: '#faebe5',
  };
  const icons = {
    myth: '★',
    seal: '◆',
    camp: '▲',
    range: '◎',
    lake: '≋',
    roost: '✦',
    letter: '✉',
    side: '△',
    cache: '•',
    exit: '✧',
  };
  let painted = -1,
    filter = 0,
    selected = null;
  const groups = [
    ['seal', 'exit'],
    ['camp', 'roost', 'range', 'lake', 'myth'],
    ['cache', 'side', 'letter'],
  ];
  function prepare(w) {
    const c = paper.getContext('2d');
    painted = w.region;
    c.setTransform(1.52, 0, 0, 1.52, 480, 480);
    c.fillStyle = '#0d1824';
    c.fillRect(-320, -320, 640, 640);
    const back = ['#19313b', '#113546', '#383643', '#3b2530', '#1c3345', '#272840'][w.region];
    c.fillStyle = back;
    c.fillRect(-286, -286, 572, 572);
    let rows = [];
    for (let x = -284; x <= 284; x += 4) {
      let row = 0;
      for (let z = -284; z <= 284; z += 4) {
        const u = w.height(x, z),
          i = Math.floor(u / 3.3);
        c.fillStyle = i !== rows[z] || i !== row ? '#bddcd32d' : u > 10 ? '#a8c8db13' : '#02132821';
        c.fillRect(x, z, 4, 4);
        rows[z] = row = i;
      }
    }
    for (let i = 0; i < 1200; i++) {
      const x = 279 * sin(i * 8.21 + 0.5),
        z = 278 * cos(i * 5.67);
      if (w.trail(x, z) > 6)
        inkLine(c, '#95cfca3d', 0.81, [
          [x - 2, z + 3],
          [x, z - 2],
          [x + 2, z + 3],
        ]);
    }
    c.beginPath();
    c.ellipse(w.lake.x, w.lake.z, 30 + 2 * w.region, 25, 0, 0, TAU);
    c.fillStyle = '#336882';
    c.fill();
    setPen(c, '#b0eeff88', 2);
    c.stroke();
    for (const l of w.links) {
      let pts = l.path.map((p) => [p.x, p.z]);
      inkLine(c, '#0a1524', l.main ? 5.5 : 3.5, pts);
      inkLine(c, l.main ? '#c8b693' : '#8ba4ac', l.main ? 2.4 : 1.4, pts);
    }
    c.strokeStyle = '#c7dcde13';
    c.lineWidth = 0.86;
    for (let x = -258; x < 285; x += 64) for (let z = -258; z < 285; z += 64) c.strokeRect(x, z, 64, 64);
    c.strokeStyle = '#d4b7848c';
    c.lineWidth = 1.6;
    c.strokeRect(-286, -286, 572, 572);
  }
  function allowed(p) {
    return p.k !== 'start' && (p.k !== 'exit' || journey.cleared.has(gateID(9)));
  }
  function draw(c, large = false) {
    const w = province();
    if (painted !== w.region) prepare(w);
    const h = hero.position,
      size = large ? 610 : 172,
      m = size / 2,
      k = large ? 1 : 0.74,
      angle = large ? 0 : yaw;
    const center = large ? { x: 0, z: 0 } : h,
      goal = Roam.target().node;
    const xy = (p) => {
      const x = p.x - center.x,
        z = p.z - center.z;
      return [m + k * (x * cos(angle) + z * sin(angle)), m + k * (z * cos(angle) - x * sin(angle))];
    };
    c.save();
    c.setTransform(c.canvas.width / size, 0, 0, c.canvas.height / size, 0, 0);
    c.clearRect(0, 0, size, size);
    if (!large) {
      c.beginPath();
      c.arc(m, m, m, 0, TAU);
      c.clip();
    }
    c.fillStyle = '#091723';
    c.fillRect(0, 0, size, size);
    c.save();
    c.translate(m, m);
    c.rotate(-angle);
    const half = (k * 480) / 1.52;
    c.drawImage(paper, -half - center.x * k, -half - center.z * k, 2 * half, 2 * half);
    c.restore();
    for (const p of w.nodes) {
      if (!allowed(p)) continue;
      let [x, z] = xy(p),
        s = p.k === 'seal' || p.k === 'camp';
      let pin = p === goal && prefs.beacon,
        d = hypot(x - m, z - m);
      if (!large && d > 75) {
        if (!pin) continue;
        x = m + ((x - m) * 73) / d;
        z = m + ((z - m) * 73) / d;
      }
      c.save();
      const focus = large && selected === p;
      const scale = large ? (s ? 12 : 9) : s ? 8 : 6.5,
        t = tones[p.k],
        done = Roam.done(p);
      if (large && !groups[filter].includes(p.k) && !focus && !pin) c.globalAlpha = 0.52;
      if (pin || focus) disk(c, x, z, scale + 5, '#dfb14355', focus ? '#fff3cb' : '#f4b43e', 1.9);
      disk(
        c,
        x,
        z,
        scale,
        done ? '#29514a' : '#071424',
        done ? '#aeefcd' : p.j === 9 && p.k === 'seal' ? '#ff715c' : t,
        1.4
      );
      c.fillStyle = done ? '#d8ffdc' : t;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'bold ' + scale * 1.3 + 'px Georgia';
      c.fillText(done ? '✓' : s && p.k === 'seal' && large ? String(p.j + 1) : icons[p.k], x, z + 0.6);
      c.restore();
    }
    let [x, z] = xy(h);
    c.save();
    c.translate(x, z);
    c.rotate(yaw - angle);
    c.beginPath();
    c.moveTo(0, -12);
    c.lineTo(7, 9);
    c.lineTo(0, 5);
    c.lineTo(-7, 9);
    c.closePath();
    c.fillStyle = '#fff9dd';
    c.fill();
    setPen(c, '#060c18', 2);
    c.stroke();
    c.restore();
    c.fillStyle = '#ffe5ae';
    c.font = 'bold ' + (large ? 17 : 14) + 'px Georgia';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('N', large ? m : m - 72 * sin(angle), large ? 10 : m - 72 * cos(angle));
    c.restore();
  }
  function open() {
    const w = province(),
      f = expedition();
    selected = Roam.target().node;
    filter = groups.findIndex((g) => g.includes(selected.k));
    if (filter < 0) filter = 0;
    page(
      'The open provinces  /  ' +
        Frontier.beforeBoss(journey.cleared, journey.region) +
        ' of 9 memories',
      provinces[journey.region],
      '<div id="openMap"><canvas id="bigMap" width="910" height="910" aria-label="Province map. Tap a symbol or use the index."></canvas><div><div id="chartFilters"></div><div id="placeList"></div><div id="siteDetail"></div></div></div>',
      [
        [
          prefs.beacon ? 'Hide marker' : 'Show marker',
          () => {
            close();
            setBeacon(!prefs.beacon);
          },
        ],
        ['Atlas', atlas],
        ['Field notes', Hunts.record],
        ['Close', close],
      ]
    );
    const sheet = $('bigMap'),
      c = sheet.getContext('2d');
    const btn = (box, text, fn) => {
      let b = document.createElement('button');
      b.textContent = text;
      b.onclick = fn;
      $(box).append(b);
      return b;
    };
    const tabs = ['Seals', 'Wilds', 'Finds'].map((s, i) =>
      btn('chartFilters', s, () => {
        filter = i;
        selected =
          i === 1 ? w.nodes[38] : w.nodes.find((p) => allowed(p) && groups[filter].includes(p.k));
        render();
      })
    );
    function render() {
      draw(c, true);
      $('placeList').replaceChildren();
      tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === filter));
      for (const p of w.nodes
        .filter((p) => allowed(p) && groups[filter].includes(p.k))
        .sort((a, b) =>
          filter === 1
            ? (b.k === 'myth') - (a.k === 'myth')
            : filter !== 2
              ? 0
              : Frontier.dist2(hero.position.x, hero.position.z, a) -
                Frontier.dist2(hero.position.x, hero.position.z, b)
        )) {
        const b = btn('placeList', '', () => {
          selected = p;
          render();
        });
        b.innerHTML =
          '<i style="color:' +
          tones[p.k] +
          '">' +
          (Roam.done(p) ? '✓' : p.k === 'seal' ? p.j + 1 : icons[p.k]) +
          '</i><span>' +
          Roam.name(p) +
          '</span><em>' +
          Math.round(dist(hero.position.x, hero.position.z, p)) +
          ' m</em>';
        b.setAttribute('aria-pressed', p === selected);
        if (p === selected) b.dataset.current = '1';
      }
      const list = $('placeList'),
        item = list.querySelector('[data-current]');
      if (item)
        list.scrollTop =
          item.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop - 35;
      let p = selected,
        visited = f.known.includes(p.key) || Roam.done(p);
      let detail =
        p.k === 'seal'
          ? p.j === 9
            ? bosses[journey.region]
            : Rites.names[Rites.pathFor(gateID(p.j), routeTypes)] ||
              { D: 'Duel', H: 'Elite duel', I: 'Bell choir', F: 'Reed harvest' }[
                routeTypes[journey.region][p.j]
              ]
          : {
              myth: 'Wild tale · ' + Legends.tales[journey.region][4] + ' wings',
              camp: 'Rest · Forge · The ferryman',
              roost: 'Crane flight',
              lake: 'Ice fishing',
              range: 'Spirit archery',
            }[p.k] || stageName(p.j);
      $('siteDetail').innerHTML = '<strong>' + Roam.name(p) + '</strong><small>' + detail + '</small>';
      btn('siteDetail', 'Track', () => Roam.track(p));
      let fast = btn('siteDetail', visited ? 'Travel' : 'Unvisited', () => Roam.fast(p));
      fast.disabled = !visited;
    }
    sheet.onclick = (e) => {
      const b = sheet.getBoundingClientRect(),
        x = (610 * (e.clientX - b.left)) / b.width - 305,
        z = (610 * (e.clientY - b.top)) / b.height - 305;
      const p = w.near(x, z, w.nodes.filter(allowed));
      if (Frontier.dist2(x, z, p) > 25 ** 2) return;
      selected = p;
      filter = groups.findIndex((g) => g.includes(p.k));
      render();
    };
    render();
  }
  return { open, draw };
})();
