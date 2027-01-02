// Local backups are optional. The browser save remains the primary save slot.
function readProgress(record) {
  let fail = () => {
      throw new Error('Unknown save');
    },
    int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
  let ok = (condition) => {
    if (!condition) fail();
  };
  let list = (a, test) => {
    ok(Array.isArray(a) && a.every(test));
    return [...new Set(a)];
  };
  let object = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
  ok(object(record) && record.game === 'winds.court.v1' && record.format === 1);
  let d = record.progress;
  ok(object(d) && int(d.region, 5) && Number.isFinite(d.time) && d.time >= 0 && int(d.deaths, 1e8));
  ok(
    Array.isArray(d.pos) &&
      d.pos.length === 4 &&
      d.pos.every(Number.isFinite) &&
      (d.extra?.front?.open
        ? abs(d.pos[0]) <= Frontier.span + 1 && abs(d.pos[1]) <= Frontier.span + 1
        : abs(d.pos[0]) < 99 && d.pos[1] >= -1600 && d.pos[1] <= 5)
  );
  ok(['', 'ash', 'ice', 'dawn'].includes(d.end));
  let out = {
    region: d.region,
    pos: d.pos,
    end: d.end,
    deaths: d.deaths,
    time: d.time,
    state: {},
    choices: {},
    prefs: { ...prefs },
    q: quality,
  };
  out.items = list(
    d.items,
    (x) =>
      typeof x === 'string' &&
      /^(?:(?:cache|branch)[0-5]?[0-9]|garden(?:[0-9]|1[0-9]|2[0-3])|vow[0-5])$/.test(x)
  );
  out.clear = list(d.clear, (x) => int(x, 59));
  out.tales = list(d.tales, (x) => int(x, 23));
  out.seen = list(d.seen, (x) => int(x, 59));
  for (let [k, v] of Object.entries(d.choices)) {
    ok(/^[0-5]$/.test(k) && int(v, 1));
    out.choices[k] = v;
  }
  for (let [k, v] of Object.entries(d.state)) {
    ok(/^(?:[0-9]|[1-5][0-9])$/.test(k) && int(v.round, 1));
    let t = routeTypes[Math.floor(+k / 10)][+k % 10];
    ok('NOCTQSL'.includes(t));
    let board = makeBoard(t, +k, v.round),
      a = (out.state[k] = { round: v.round });
    if (v.b) {
      let limit = { N: 2, O: 15, Q: 1, L: 1, T: board.n, S: board.n * board.n - 1, C: 7 }[t];
      ok(Array.isArray(v.b) && v.b.length === board.b.length && v.b.every((x) => int(x, limit)));
      if (t === 'S') ok(new Set(v.b).size === v.b.length);
      if (t === 'C' || t === 'O') ok(v.b.every((x) => x > 0));
      if (board.fixed) ok(board.fixed.every((i) => v.b[i] === board.b[i]));
      a.b = v.b;
    }
    if (v.log) {
      ok(
        t === 'C' &&
          Array.isArray(v.log) &&
          v.log.every(
            (z) =>
              Array.isArray(z) &&
              z.length === 3 &&
              typeof z[0] === 'string' &&
              /^[1-7 ]{4,26}$/.test(z[0]) &&
              int(z[1], 7) &&
              Number.isInteger(z[2]) &&
              abs(z[2]) <= 7
          )
      );
      a.log = v.log.slice(-40);
    }
  }
  // Keep performance and accessibility preferences local to each device.
  for (let key of ['coat', 'armor', 'hem', 'scarf', 'map', 'beacon']) {
    let v = d.prefs?.[key];
    if (typeof v !== typeof prefs[key]) continue;
    if (typeof v === 'boolean' || int(v, key === 'coat' ? 3 : 2)) out.prefs[key] = v;
  }
  let p = d.destination;
  if (p && int(p.j, 9) && p.r === out.region && ['side', 'cache', 'letter'].includes(p.k))
    out.destination = { r: p.r, j: p.j, k: p.k };
  out.extra = Journey.extension(d.extra);
  return out;
}
function backups() {
  let current = started ? snapshot() : saved,
    options = [];
  let summary = current
    ? provinces[current.region] +
      ' · ' +
      current.clear.length +
      ' of 60 crossings · ' +
      Math.floor(current.time / 60) +
      ' min'
    : 'No local journey yet.';
  if (Exhibit.active) return;
  if (current)
    options.push([
      'Export save',
      () => {
        let link = document.createElement('a'),
          file = new Blob([JSON.stringify({ game: SAVE, format: 1, progress: current })], {
            type: 'application/json',
          });
        let href = URL.createObjectURL(file);
        link.href = href;
        link.download = 'Winter-Court-' + current.clear.length + '-crossings.json';
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(href), 7000);
      },
    ]);
  if (!started) options.push(['Import save', () => $('restoreFile').click()]);
  options.push(['Back', settings], ['Close', close]);
  page(
    'Winter Court',
    'Save files',
    '<p>' +
      summary +
      '</p><p id="restoreNote" aria-live="polite">' +
      (started
        ? 'Export a copy before changing browsers or moving the game. Import from Settings on the title screen.'
        : 'Select a Winter Court backup to review its progress before restoring it.') +
      '</p><input type="file" hidden accept=".json,application/json" id="restoreFile">',
    options
  );
  let file = $('restoreFile');
  file.onchange = async () => {
    let selected = file.files[0];
    if (!selected) return;
    try {
      if (selected.size > 1024 * 1024) throw new Error('Size');
      let incoming = readProgress(JSON.parse(await selected.text()));
      if (!file.isConnected || started) return;
      let summary =
        provinces[incoming.region] +
        ' · ' +
        incoming.clear.length +
        ' of 60 crossings · ' +
        Math.floor(incoming.time / 60) +
        ' min';
      page(
        'Save files',
        'Restore this journey?',
        '<p>' +
          summary +
          '</p><p id="restoreNote">' +
          (saved
            ? 'This replaces your current progress. Export your current save first if you want to keep both.'
            : 'This will become your local save.') +
          '</p>',
        [
          ['Cancel', backups],
          [
            'Restore',
            () => {
              if (!slots.save(incoming)) {
                $('restoreNote').textContent =
                  'The browser blocked saving. Your current progress was left unchanged.';
                return;
              }
              location.reload();
            },
          ],
        ]
      );
    } catch {
      if (file.isConnected) {
        file.value = '';
        $('restoreNote').textContent =
          'Could not read this Winter Court backup. Your save was left unchanged.';
      }
    }
  };
}
