const Hunts = (() => {
  const entries = ['Spirit archery', 'Beneath the ice', 'Flight of the crane'];
  const hints = [
    'Aim ahead of the moving target. Hold to preview the arc, then release. The wind bends each arrow. Ten arrows.',
    'Hold to lift the hook. Release to let it sink. Keep the fish in the golden band to reel it in. A red line can snap.',
    'Glide through nine golden hoops before time runs out. Move and steer as usual. The next arch glows blue.',
  ];
  const gates = Array.from({ length: 9 }, () => {
    const ring = mesh(scene, ringG, hot, 0, 0, 0, false);
    ring.visible = false;
    ring.scale.setScalar(5.4);
    return ring;
  });
  function reset() {
    for (const v of gates) v.visible = false;
    if (trial?.flight) {
      Wings.reset();
      hero.position.y = floor(hero.position.x, hero.position.z);
    }
  }
  function record() {
    const w = province(),
      f = expedition();
    page(
      'Expedition  /  ' + Frontier.balance(f) + ' amber',
      'Field notes',
      '<p>Waystations offer a forge and a ferryman’s story. Finish a province’s three challenges and listen to his account to recover one lost name.</p><div class="flightLog">' +
        provinces
          .map(
            (title, i) =>
              '<div><b>' +
              title +
              '</b><span>' +
              entries
                .map((_, j) => (f.best[i * 3 + j] ? (f.best[i * 3 + j] / 100).toFixed(1) + 's' : ' · '))
                .join(' / ') +
              '</span><em>' +
              (f.rescue.includes(i) ? 'Recovered' : f.heard.includes(i) ? 'Heard' : 'Unread') +
              '</em></div>'
          )
          .join('') +
        '</div><p class="minor">Personal bests in archery, fishing and flight · ' +
        f.rescue.length +
        ' / 6 names</p>',
      [
        ...entries.map((e, i) => ['Track ' + e, () => Roam.track(w.nodes[i + 12])]),
        ['Province map', openTrail],
        ['Close', close],
      ]
    );
  }
  function open(p) {
    const k = p.index - 12,
      b = expedition().best[3 * journey.region + k];
    page(
      p.name,
      entries[k],
      '<div class="glyphMedal">' +
        Desk.mark([0, 3, 5][k]) +
        '</div><p>' +
        hints[k] +
        '</p><p class="minor">' +
        (b ? 'Best · ' + (b / 100).toFixed(2) + ' s' : 'First clear · 1 amber') +
        '</p>',
      [
        [k === 2 ? 'Launch' : 'Begin', () => (k === 2 ? launch(p) : play(p))],
        ['Field notes', record],
        ['Leave', close],
      ]
    );
  }
  function outcome(p, result, time) {
    let f = expedition(),
      i = journey.region * 3 + p.index - 12;
    const win = result > 0,
      score = Math.max(1, Math.round(time * 100));
    let note = '';
    if (win) {
      if (Frontier.award(f, p.key)) note = ' · Amber received';
      if (!f.best[i] || score < f.best[i]) {
        f.best[i] = score;
        note += ' · Personal best';
      }
      if (Ferryman.recover()) note += ' · A name recovered';
      storeState();
      ring(2);
    }
    page(
      p.name,
      win ? 'The wind remembers' : 'Out of reach',
      '<p>' + entries[p.index - 12] + ' · ' + time.toFixed(2) + ' s' + note + '</p>',
      [
        ['Try again', () => open(p)],
        ['Field notes', record],
        ['Leave', close],
      ]
    );
  }
  function launch(p) {
    close();
    clean();
    const race = WildRules.flight(province());
    trial = { flight: true, race, site: p, j: 0 };
    hero.position.copy(groundPoint(p));
    stream();
    Wings.toggle();
    tilt = 0.28;
    const a = race.pts[0];
    yaw = atan2(a.x - p.x, p.z - a.z);
    ren.rotation.y = PI - yaw;
    race.pts.forEach((q, i) => {
      const v = gates[i],
        prior = i ? race.pts[i - 1] : p;
      v.position.copy(groundPoint(q));
      v.position.y += 6;
      v.rotation.y = atan2(q.x - prior.x, q.z - prior.z);
    });
    $('trial').hidden = false;
    tick(0);
    camera(0.24);
  }
  function tick(dt) {
    const { race, site } = trial,
      h = hero.position,
      before = race.next,
      result = race.tick(h.x, h.z, dt, air > 2.5 && Wings.active);
    if (before !== race.next) {
      burst(h, 28, 0xffda74, 3);
      ringNote(before % 6);
    }
    if (result) {
      stopTrial();
      clean();
      return outcome(site, result, race.age);
    }
    for (const [i, g] of gates.entries()) {
      g.visible = i >= race.next && i <= race.next + 2;
      g.material = i === race.next ? hot : cold;
    }
    const q = race.pts[race.next],
      turn = diff(atan2(q.x - h.x, h.z - q.z), yaw);
    $('trial').textContent =
      'Flight  ' +
      race.next +
      '/9 · ' +
      Math.ceil(race.limit - race.age) +
      ' s   ' +
      (abs(turn) < 0.22 ? '↑' : turn > 0 ? '→' : '←') +
      ' ' +
      Math.ceil(dist(h.x, h.z, q)) +
      ' m';
  }
  function play(p) {
    const fish = p.k === 'lake',
      k = fish ? 1 : 0,
      model = (fish ? WildRules.lake : WildRules.range)(journey.region),
      s = model.s;
    let last = 0,
      holding = false,
      aim = [260, 116],
      playing = false,
      pausedGame = false;
    const { sheet, c, listen, point, tick } = Desk.stage(
      entries[k],
      p.name,
      hints[k] + (fish ? '' : ' Hit ' + s.need + ' gold targets.'),
      [['Leave', close]]
    );
    function line(x, y, u, v, color, w = 1) {
      c.strokeStyle = color;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(u, v);
      c.stroke();
    }
    function circle(x, y, r, col) {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    }
    function draw() {
      const b = c.createLinearGradient(0, 0, 0, 320);
      b.addColorStop(0, fish ? '#386786' : '#78a4b2');
      b.addColorStop(1, '#06101f');
      c.fillStyle = b;
      c.fillRect(0, 0, 520, 320);
      if (fish) {
        for (let i = 0; i < 22; i++) {
          c.fillStyle = '#addef625';
          c.beginPath();
          const x = i * 24;
          c.moveTo(x, 0);
          c.lineTo(x + 27, 0);
          c.lineTo(x + 12, 18 + 14 * cos(i * 45));
          c.fill();
        }
        const yy = 43 + 223 * s.fish,
          h = 43 + 223 * s.line,
          xx = 262 + 10 * cos(s.age * 3);
        for (let i = 0; i < 70; i++)
          circle((i * 79) % 519, 310 - wrap(5 * i * i + 12 * s.age, 312), 1 + (i % 3), '#a9e7ff32');
        c.fillStyle = '#d4a85355';
        let hh = 223 * (0.16 - journey.region * 0.007);
        c.fillRect(176, h - hh, 168, 2 * hh);
        c.strokeStyle = '#efcc89';
        c.strokeRect(176, h - hh, 168, 2 * hh);
        line(260, 0, 260, h, s.strain > 0.3 ? '#f67472' : '#ffe5a5', 1.5);
        circle(260, h, 4, '#ffe3a4');
        c.save();
        c.translate(xx, yy);
        c.rotate(0.09 * sin(s.age * 4));
        c.beginPath();
        c.moveTo(-17, 0);
        c.lineTo(-45, 13);
        c.lineTo(-42, 0);
        c.lineTo(-45, -13);
        c.fillStyle = '#d8d6ac';
        c.fill();
        c.fillStyle = '#a6e6ee';
        c.beginPath();
        c.ellipse(0, 0, 29, 12, 0, 0, TAU);
        c.fill();
        circle(17, -2, 3, '#203047');
        c.restore();
        for (let [i, f, col] of [
          [0, s.catch, '#b7f0d6'],
          [1, s.strain, '#ef7678'],
        ]) {
          line(45, 288 + i * 13, 475, 288 + i * 13, '#06101c', 6);
          line(45, 288 + i * 13, 45 + 430 * f, 288 + i * 13, col, 6);
        }
        $('inkResult').textContent =
          'Catch ' +
          Math.round(s.catch * 100) +
          '% · Tension ' +
          Math.round(s.strain * 100) +
          '% · ' +
          Math.ceil(s.limit - s.age) +
          ' s';
      } else {
        for (let l = 0; l < 3; l++) {
          for (let i = 0; i <= 28; i++) {
            const x = i * 20,
              h = 111 + 55 * l + 45 * sin(i * 0.81 + l) + 24 * cos(15 * i);
            c.fillStyle = ['#3e6076', '#23405a', '#112436'][l];
            c.beginPath();
            c.moveTo(x, h);
            c.lineTo(x - 57, 326);
            c.lineTo(x + 57, 326);
            c.fill();
          }
        }
        for (let [i, x] of [55, 465].entries()) {
          line(x, 320, x, 26, '#241a2a', 13);
          line(x, 26, x, 76, '#993a28', 9);
        }
        line(18, 33, 502, 33, '#452334', 11);
        line(13, 22, 507, 22, '#bddbea', 5);
        const [x, y] = model.target();
        line(x, 25, x, y, '#603627', 2);
        for (let i = 0; i < 5; i++)
          circle(x, y, 35 - 7 * i, ['#e3c783', '#56252c', '#fff3d6', '#9e3225', '#ffbf59'][i]);
        let shot = s.shot || { x: aim[0], y: aim[1], wind: s.wind };
        for (let u = 0; u < (s.shot ? s.shot.u : 1); u += 0.042)
          circle(...model.point(shot, u), 1.65, '#ffebb295');
        if (s.shot) circle(...model.point(shot, shot.u), 6, '#fff8bc');
        else {
          let q = model.point(shot, 1);
          line(q[0] - 8, q[1], q[0] + 8, q[1], 'white');
          line(q[0], q[1] - 8, q[0], q[1] + 8, 'white');
        }
        c.beginPath();
        c.arc(260, 329, 62, 3.48, 5.94);
        c.lineWidth = 5;
        c.strokeStyle = '#bd793d';
        c.stroke();
        c.fillStyle = '#fff3c9';
        c.font = 'bold 15px Georgia';
        c.textAlign = 'center';
        c.fillText(
          'Wind ' +
            (s.wind > 0 ? '→' : '←') +
            ' ' +
            Math.round(abs(s.wind)) +
            '    ·    ' +
            s.shots +
            ' arrows',
          260,
          238
        );
        $('inkResult').textContent =
          s.hit +
          ' / ' +
          s.need +
          ' targets · ' +
          (s.flash > 0 ? (s.success ? 'Hit' : 'Miss') : 'Draw and release');
      }
      if (!playing || pausedGame) {
        c.fillStyle = '#06101a99';
        c.fillRect(0, 0, 520, 320);
        c.fillStyle = '#ffe6ae';
        c.textAlign = 'center';
        c.font = '24px Georgia';
        c.fillText(pausedGame ? 'Press to resume' : fish ? 'Hold to reel' : 'Hold to draw', 260, 162);
      }
    }
    function change(v) {
      holding = v;
      if (v) {
        if (!playing || pausedGame) last = 0;
        playing = true;
        pausedGame = false;
      }
    }
    listen(sheet, 'pointerdown', (e) => {
      e.preventDefault();
      sheet.setPointerCapture(e.pointerId);
      aim = point(e);
      change(true);
    });
    listen(sheet, 'pointermove', (e) => {
      aim = point(e);
    });
    listen(sheet, 'pointerup', (e) => {
      if (holding && !fish && model.release(...point(e))) swish(0.16, 770);
      change(false);
    });
    listen(sheet, 'pointercancel', () => change(false));
    if (fish) {
      listen(window, 'keydown', (e) => {
        if (e.code === 'Space') {
          e.preventDefault();
          change(true);
        }
      });
      listen(window, 'keyup', (e) => {
        if (e.code === 'Space') change(false);
      });
    }
    listen(window, 'blur', () => {
      pausedGame = true;
      holding = false;
      draw();
    });
    function update(now) {
      if (playing && !pausedGame && now - last >= 14) {
        const dt = last ? Math.min(0.06, (now - last) * 0.001) : 0;
        last = now;
        const old = s.hit,
          win = model.tick(dt, holding);
        if (s.hit > old) ringNote(s.hit % 6);
        draw();
        if (win) return outcome(p, win, s.age);
      }
      tick(update);
    }
    draw();
    tick(update);
  }
  return { open, record, reset, tick };
})();
