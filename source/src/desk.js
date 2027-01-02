// An activity owns its own listeners and frame request. Changing the active panel tears both down.
const Desk = (() => {
  let dispose = () => {};
  function clearDesk() {
    dispose();
    dispose = () => {};
  }
  const gold = '#f5cf89',
    blue = '#92e7ff',
    white = '#fff3d9',
    pink = '#ffa490';
  function line(c, pts, color, width = 1, glow = 0) {
    if (!pts.length) return;
    c.beginPath();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = color;
    c.lineWidth = width;
    c.shadowColor = color;
    c.shadowBlur = glow;
    for (let p of pts) c.lineTo(...p);
    c.stroke();
    c.shadowBlur = 0;
  }
  function dot(c, x, y, r, color, blur = 0) {
    c.shadowBlur = blur;
    c.shadowColor = color;
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;
  }
  function mark(i) {
    const pts = BrushWeights.shapes[i].map(([x, y]) => [x * 34 + 7, y * 34 + 7].join(',')).join(' ');
    return (
      '<svg viewBox="0 0 48 48" aria-hidden="true"><polyline points="' +
      pts +
      '" stroke-width="3" /></svg>'
    );
  }
  function stage(title, kicker, guide, actions, extra = '') {
    page(
      kicker,
      title,
      '<div class="folio"><div><p>' +
        guide +
        '</p>' +
        extra +
        '<div id="inkResult" aria-live="polite"></div></div><canvas id="desk" width="1040" height="640" aria-label="' +
        title +
        '"></canvas></div>',
      actions
    );
    const sheet = $('desk'),
      c = sheet.getContext('2d'),
      abort = new AbortController();
    c.scale(2, 2);
    let next = 0;
    dispose = () => {
      abort.abort();
      cancelAnimationFrame(next);
    };
    const point = (e) => {
      const b = sheet.getBoundingClientRect();
      return [((e.clientX - b.x) * 520) / b.width, ((e.clientY - b.y) * 320) / b.height];
    };
    const listen = (node, k, fn) => node.addEventListener(k, fn, { signal: abort.signal });
    const tick = (fn) => {
      if (!abort.signal.aborted) next = requestAnimationFrame(fn);
    };
    function paper() {
      const g = c.createRadialGradient(255, 158, 12, 262, 155, 329);
      g.addColorStop(0, '#1c3950');
      g.addColorStop(1, '#040f1e');
      c.fillStyle = g;
      c.fillRect(0, 0, 520, 320);
      for (let k = 0; k < 95; k++)
        dot(c, (k * 73.4) % 520, (k * k * 137.23) % 320, 0.5 + (k % 4) * 0.16, '#c2eaff60');
    }
    return { sheet, c, listen, point, paper, tick };
  }
  function ink(id, onWin, onExit, free = false) {
    const sequence = Rites.inkSequence(id);
    let next = 0,
      points = [],
      pointer = null,
      choice = -1;
    let teaching = false,
      exam = null;
    const bank = () => expedition().samples;
    function teach() {
      if (exam) return;
      if (!points.length || pointer !== null) {
        $('inkResult').textContent = 'Draw a mark first, then choose Teach mark.';
        return;
      }
      teaching = true;
      $('inkResult').textContent = 'Tap the correct symbol below to save this stroke.';
    }
    function testBrush() {
      teaching = false;
      points = [];
      paintInk();
      if (exam) {
        exam = null;
        symbols();
        $('inkResult').textContent = 'Test stopped.';
        return;
      }
      exam = { i: 0, hits: 0, misses: 0 };
      promptTest();
    }
    function promptTest() {
      $('inkResult').textContent =
        'Test ' +
        (exam.i + 1) +
        ' of 6 · Draw ' +
        Rites.classes[exam.i][0] +
        ' · ' +
        exam.hits +
        ' correct';
    }
    function apply() {
      if (choice < 0) return;
      journey.extra.seal = choice;
      storeState();
      ring(1);
      onWin();
    }
    const guide = free
      ? 'Draw a mark to bind its power, or select it below. One bond can be active at a time.'
      : Rites.rules[0];
    const options = free
      ? [
          ['Bind mark', apply],
          ['Teach mark', teach],
          ['Test brush', testBrush],
          [
            'Forget examples',
            () => {
              if (exam) return;
              teaching = false;
              expedition().samples = Frontier.create().samples;
              storeState();
              $('inkResult').textContent = 'Personal examples cleared.';
            },
          ],
          [
            'Remove bond',
            () => {
              journey.extra.seal = -1;
              storeState();
              onWin();
            },
          ],
          ['Back', onExit],
        ]
      : [['Leave', onExit]];
    const panel = stage(
      free ? 'Ink bonds' : Rites.names[0],
      free ? 'Six forms  /  A single oath' : 'Seal  /  ' + (id + 1),
      guide,
      options,
      '<div id="glyphs"></div>'
    );
    const { sheet, c, listen, point, paper } = panel;
    function paintInk() {
      paper();
      for (let n = 0; n < 2; n++) {
        c.beginPath();
        c.arc(260, 160, 125 + n * 9, 0.13 + n, Math.PI * 2 - 0.25 + n);
        c.lineWidth = 1.5;
        c.strokeStyle = '#e2c89a40';
        c.stroke();
      }
      for (let i = 0; i < 32; i++) {
        const a = (i * Math.PI) / 16;
        line(
          c,
          [129, 134].map((r) => [260 + Math.cos(a) * r, 160 + Math.sin(a) * r]),
          '#b999615e',
          2
        );
      }
      line(c, points, '#fbb95177', 10, 13);
      line(c, points, white, 4);
    }
    function symbols() {
      const row = $('glyphs');
      row.replaceChildren();
      for (const [i, g] of (free ? [0, 1, 2, 3, 4, 5] : sequence).entries()) {
        const b = document.createElement(free ? 'button' : 'span');
        b.innerHTML = mark(g) + '<em>' + Rites.classes[g][0] + '</em>';
        if (free) {
          b.onclick = () => {
            if (exam) return;
            if (!teaching) return select(g);
            teaching = false;
            if (!Rites.learn(bank(), g, points)) {
              $('inkResult').textContent = 'Cannot learn that shape. Draw it again.';
              return;
            }
            storeState();
            select(g, ' · Learned ' + bank()[g].length + ' / 4');
            points = [];
          };
          b.setAttribute('aria-pressed', choice === g);
        } else b.className = i < next ? 'inscribed' : i === next ? 'active' : '';
        row.append(b);
      }
      if (free) $('page').querySelector('.actions button').disabled = choice < 0;
    }
    function select(g, score = '') {
      choice = g;
      symbols();
      const [, name, power] = Rites.classes[g];
      $('inkResult').innerHTML = '<b>' + name + '</b> ' + score + '<br>' + power;
    }
    function finish() {
      const p = Rites.read(points, bank());
      if (exam) {
        if (p.id === exam.i) exam.hits++;
        if (p.id < 0) exam.misses++;
        points = [];
        if (++exam.i < 6) return promptTest();
        $('inkResult').textContent =
          exam.hits + ' / 6 correct · ' + exam.misses + ' unreadable · Test strokes were not saved.';
        exam = null;
        return;
      }
      if (p.id < 0 || Math.max(...points.map((x) => x[0])) - Math.min(...points.map((x) => x[0])) < 24) {
        $('inkResult').textContent = 'Unclear stroke. Try a larger mark.';
        return;
      }
      const score = Math.round(p.confidence * 100) + '%';
      const name = Rites.classes[p.id][0];
      if (free) {
        select(p.id, p.personal ? ' · Your brush' : ' · ' + score + ' match');
        ringNote(p.id);
        return;
      }
      if (sequence[next] !== p.id) {
        $('inkResult').textContent = 'Read as ' + name + '. Redraw the highlighted mark.';
        tone(139, 0.17, 0.06);
        return;
      }
      next++;
      symbols();
      ringNote(p.id);
      $('inkResult').textContent = name + ' · ' + score + ' match';
      if (next === sequence.length) onWin();
    }
    if (free && journey.extra.seal >= 0) select(journey.extra.seal);
    else {
      symbols();
      $('inkResult').textContent = 'Draw inside the panel.';
    }
    paintInk();
    listen(sheet, 'pointerdown', (e) => {
      if (pointer !== null) return;
      e.preventDefault();
      pointer = e.pointerId;
      sheet.setPointerCapture(pointer);
      teaching = false;
      points = [point(e)];
      paintInk();
    });
    listen(sheet, 'pointermove', (e) => {
      if (pointer !== e.pointerId || points.length >= 1600) return;
      const p = point(e),
        q = points.at(-1);
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.3) return;
      points.push(p);
      line(c, [q, p], '#ffbd6480', 9, 12);
      line(c, [q, p], white, 4);
    });
    listen(sheet, 'pointerup', (e) => {
      if (e.pointerId === pointer) {
        pointer = null;
        points.push(point(e));
        finish();
      }
    });
    listen(sheet, 'lostpointercapture', (e) => {
      if (e.pointerId === pointer) pointer = null;
    });
  }
  function thread(id, onWin, onExit) {
    const net = Rites.thread(id),
      { edges, points, path } = net;
    const { sheet, c, listen, point, paper } = stage(
      Rites.names[2],
      'Star chart  /  ' + (id + 1),
      Rites.rules[2],
      [
        [
          'Undo',
          () => {
            path.pop();
            render();
          },
        ],
        [
          'Reset',
          () => {
            path.length = 0;
            render();
          },
        ],
        ['Leave', onExit],
      ]
    );
    function render() {
      paper();
      for (const [a, b] of edges) {
        const bright = net.used(a, b);
        line(c, [points[a], points[b]], bright ? gold : '#8fbeda93', bright ? 3 : 1.6, bright ? 8 : 0);
      }
      for (const [i, [x, y]] of points.entries()) {
        const selected = path.at(-1) === i;
        const ink = selected ? gold : blue;
        dot(c, x, y, 17, '#0b1c2d');
        c.strokeStyle = ink;
        c.lineWidth = selected ? 3 : 1;
        c.stroke();
        dot(c, x, y, 5, ink, 15);
        for (let a of [0, Math.PI / 2])
          line(
            c,
            [-10, 10].map((t) => [x + t * Math.cos(a), y + t * Math.sin(a)]),
            white,
            1
          );
      }
      $('inkResult').textContent = Math.max(path.length - 1, 0) + ' / ' + edges.length + ' threads';
    }
    render();
    listen(sheet, 'pointerdown', (e) => {
      const [x, y] = point(e);
      const v = points.findIndex(([a, b]) => Math.hypot(x - a, y - b) < 30);
      if (v < 0) return;
      if (net.join(v)) {
        ringNote(v % 6);
        render();
        if (net.won()) onWin();
      } else {
        $('inkResult').textContent = 'No unused thread there.';
        tone(159, 0.14, 0.036);
      }
    });
  }
  function river(id, onWin, onExit, onFail) {
    const { boat: b, step } = Rites.river(id);
    let playing = false,
      goal = null,
      dir = 0,
      last = 0,
      drag = null;
    const { sheet, c, listen, point, tick } = stage(
      Rites.names[1],
      'The far bank  /  ' + (id + 1),
      Rites.rules[1],
      [
        ['Set sail', toggle],
        ['Leave', onExit],
      ]
    );
    const btn = $('page').querySelector('.actions button');
    function toggle() {
      playing = !playing;
      last = 0;
      btn.textContent = playing ? 'Pause' : 'Set sail';
      if (!playing) dir = 0;
      draw();
    }
    // Keep the far bank in perspective. The collision line stays level with the boat.
    function project(x, y) {
      return (
        260 +
        (x - 260) * (0.66 + (0.34 * y) / 244) +
        Math.sin(b.age * 1.5 + y * 0.019) * (244 - y) * 0.035
      );
    }
    function polygon(points, color) {
      c.fillStyle = color;
      c.beginPath();
      for (const p of points) c.lineTo(...p);
      c.closePath();
      c.fill();
    }
    function draw() {
      const g = c.createLinearGradient(0, 0, 0, 320);
      g.addColorStop(0, '#497990');
      g.addColorStop(0.45, '#194960');
      g.addColorStop(1, '#071827');
      c.fillStyle = g;
      c.fillRect(0, 0, 520, 320);
      for (let side of [-1, 1]) {
        const coast = [];
        for (let y = -6; y < 335; y += 6)
          coast.push([
            project(
              260 +
                side * (240 + 8 * Math.cos(y * 0.07 - b.age * 5) + 7 * Math.sin(y * 0.16 - b.age * 10)),
              y
            ),
            y,
          ]);
        polygon([[260 + side * 350, -10], ...coast, [260 + side * 350, 340]], '#091828');
        line(c, coast, '#b7e6f4', 3);
        for (let i = 0; i < 32; i++) {
          let y = ((i * 55 + b.age * 80) % 369) - 20,
            x = project(260 + side * (252 + (i % 4) * 11), y);
          polygon(
            [
              [x - 10, y],
              [x, y - 24 - (i % 5) * 4],
              [x + 11, y],
            ],
            i % 2 ? '#112836' : '#173b50'
          );
        }
      }
      for (let i = 1; i < 138; i++) {
        const y = ((i * 67 + b.age * 95) % 340) - 10,
          x = project(45 + ((i * 157) % 430), y);
        line(
          c,
          [
            [x - 4, y],
            [x + 2, y + 0.6],
            [x + 6, y],
          ],
          '#ceeafa44',
          1
        );
      }
      for (const row of b.rows) {
        const y = 244 + (b.age - row.t) * 104;
        if (y < -30 || y > 365) continue;
        const x = project(row.x, y);
        for (let col of row.rocks) {
          const rx = project(col, y);
          polygon(
            [
              [rx - 26, y + 9],
              [rx - 20, y - 12],
              [rx + 7, y - 22],
              [rx + 22, y - 5],
              [rx + 28, y + 13],
              [rx - 4, y + 19],
            ],
            '#101725'
          );
          line(
            c,
            [
              [rx - 20, y - 12],
              [rx + 7, y - 22],
              [rx + 22, y - 5],
            ],
            pink,
            3
          );
        }
        if (!row.saved) {
          dot(c, x, y, 12, gold, 27);
          dot(c, x, y, 7, '#fff5c9');
          for (let d of [-13, 13])
            line(
              c,
              [
                [x - 9, y + d],
                [x + 9, y + d],
              ],
              '#5a321d',
              4
            );
          line(
            c,
            [
              [x, y + 14],
              [x, y + 25],
            ],
            gold,
            2
          );
        }
      }
      const x = b.x;
      for (let d of [-1, 1])
        line(
          c,
          [
            [x + d * 13, 249],
            [x + d * 26, 287],
            [x + d * 46, 320],
          ],
          '#9cdef599',
          2
        );
      polygon(
        [
          [x - 21, 253],
          [x, 209],
          [x + 21, 253],
          [x, 273],
        ],
        white
      );
      polygon(
        [
          [x, 209],
          [x + 21, 253],
          [x, 273],
          [x + 6, 246],
        ],
        '#ba8047'
      );
      polygon(
        [
          [x - 21, 253],
          [x + 6, 246],
          [x, 273],
        ],
        '#efc88d'
      );
      if (!playing) {
        c.fillStyle = '#03101abd';
        c.fillRect(0, 0, 520, 320);
        c.fillStyle = white;
        c.font = '26px Georgia';
        c.textAlign = 'center';
        c.fillText('Set sail', 260, 157);
        c.font = '15px system-ui';
        c.fillStyle = gold;
        c.fillText('Gather ' + b.needed + ' of ' + b.rows.length + ' lanterns', 260, 187);
      }
      $('inkResult').textContent = b.lit + ' / ' + b.needed + ' lanterns    ·    ' + b.lives + ' lives';
    }
    function animateRiver(now) {
      if (playing && now - last >= 20) {
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
        last = now;
        const lit = b.lit,
          lives = b.lives;
        const result = step(dt, goal === null ? dir : Math.max(-1, Math.min(1, (goal - b.x) / 47)));
        if (b.lit > lit) ringNote(b.lit % 5);
        if (lives > b.lives) swish(0.34, 230);
        draw();
        if (result !== 0) {
          if (result > 0) onWin();
          else onFail();
          return;
        }
      }
      tick(animateRiver);
    }
    listen(sheet, 'pointerdown', (e) => {
      drag = e.pointerId;
      sheet.setPointerCapture(drag);
      goal = point(e)[0];
      if (!playing) toggle();
    });
    listen(sheet, 'pointermove', (e) => {
      if (e.pointerId === drag) goal = point(e)[0];
    });
    listen(sheet, 'lostpointercapture', () => {
      drag = null;
    });
    listen(window, 'keydown', (e) => {
      if (['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
        goal = null;
        dir = ['KeyA', 'ArrowLeft'].includes(e.code) ? -1 : 1;
        if (!playing) toggle();
      }
    });
    listen(window, 'keyup', (e) => {
      if (['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(e.code)) dir = 0;
    });
    listen(window, 'blur', () => {
      if (playing) toggle();
    });
    draw();
    tick(animateRiver);
  }
  return { stage, mark, ink, thread, river, clear: clearDesk };
})();
