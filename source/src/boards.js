// Generate every trial from a valid configuration. Accept any solution satisfying its visible rules.
function makeBoard(type, id, round) {
  let seed = 13 + 919 * id + round * 3145,
    random = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    int = (n) => Math.floor(random() * n);
  function array(n, f) {
    return Array.from({ length: n }, (_, i) => f(i));
  }
  function shuffle(a) {
    for (let i = a.length - 1; i; i--) {
      let j = int(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  let depth = Math.floor(id / 10),
    hard = round + Number(depth > 2);
  let n = {
    N: 6 + hard,
    O: 5 + hard,
    T: 4 + Number(hard > 0),
    Q: 7 + hard,
    S: 3 + Number(hard > 0),
    L: 5 + Number(hard > 0),
    C: 4 + Number(hard > 1),
  }[type];
  let ids = array(n * n, (i) => i),
    zero = ids.map(() => 0),
    row = (i) => Math.floor(i / n),
    col = (i) => i % n,
    rows = array(n, (j) => ids.filter((i) => row(i) === j)),
    cols = array(n, (j) => ids.filter((i) => col(i) === j)),
    lines = [...rows, ...cols],
    moves = [-n, 1, n, -1];
  let beside = (i, j) => j >= 0 && j < n * n && abs(row(i) - row(j)) + abs(col(i) - col(j)) === 1;
  let nbs = (i) => moves.map((d) => d + i).filter((j) => beside(i, j)),
    same = (a, b) => a.every((x, i) => x === b[i]);
  let s = { type, n, b: zero.slice(), html: (i) => s.b[i] || '', extras: [], reset: null },
    b = s.b;
  if (type === 'N') {
    let a = ids.map(() => Number(random() < 0.57));
    function runs(m, l) {
      return (
        (
          l
            .map((i) => (m[i] === 1 ? '1' : ' '))
            .join('')
            .trim()
            .match(/1+/g) || []
        )
          .map((x) => x.length)
          .join(' ') || '0'
      );
    }
    Object.assign(s, {
      title: 'Ink in snow',
      rules:
        'Fill the grid. Each number counts a solid run, in order, with a gap between runs. Tap again to mark an empty cell.',
      html: (i) => ['', '◆', '×'][b[i]],
      tap: (i) => (b[i] = (b[i] + 1) % 3),
      win: () => lines.every((l) => runs(b, l) === runs(a, l)),
      left: rows.map((l) => runs(a, l)),
      top: cols.map((l) => runs(a, l)),
      answer: a,
    });
  } else if (type === 'O') {
    let a = zero.slice(),
      seen = new Set([0]),
      fringe = [0];
    while (fringe.length) {
      let i = fringe[fringe.length - 1],
        opts = nbs(i).filter((j) => !seen.has(j));
      if (!opts.length) {
        fringe.pop();
        continue;
      }
      let j = opts[int(opts.length)],
        d = moves.indexOf(j - i);
      a[i] |= 1 << d;
      a[j] |= 1 << ((d + 2) % 4);
      seen.add(j);
      fringe.push(j);
    }
    let spin = (x) => ((x * 2) % 16) + (x >> 3);
    a.forEach((v, i) => {
      b[i] = v;
      for (let j = int(4); j; j--) b[i] = spin(b[i]);
    });
    Object.assign(s, {
      answer: a,
      title: 'Veins of ice',
      rules: 'Turn the pieces until every line joins the same network. No loose ends.',
      tap: (i) => (b[i] = spin(b[i])),
      html: (i) =>
        '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="3"/>' +
        [
          [20, 0],
          [40, 20],
          [20, 40],
          [0, 20],
        ]
          .map(([x, y], k) => (b[i] & (1 << k) ? '<path d="M20 20L' + x + ' ' + y + '"/>' : ''))
          .join('') +
        '</svg>',
      win: () => {
        let v = new Set([0]);
        for (let i of v)
          for (let k = 0; k < 4; k++)
            if (b[i] & (1 << k)) {
              let j = i + moves[k];
              if (!beside(i, j) || !(b[j] & (1 << ((k + 2) % 4)))) return false;
              v.add(j);
            }
        return v.size === n * n;
      },
    });
  } else if (type === 'T') {
    let rand = () => shuffle(array(n, (i) => i)),
      x = rand(),
      y = rand(),
      z = rand(),
      a = ids.map((i) => z[(x[row(i)] + y[col(i)]) % n] + 1);
    let sight = (grid, line) => {
      let m = 0,
        count = 0;
      for (let i of line)
        if (grid[i] > m) {
          count++;
          m = grid[i];
        }
      return count;
    };
    let both = lines.concat(lines.map((l) => l.slice().reverse())),
      clues = both.map((l) => sight(a, l));
    let fixed = shuffle(ids.slice()).slice(0, n - 1 - hard);
    for (let i of fixed) b[i] = a[i];
    Object.assign(s, {
      answer: a,
      title: 'Watchtowers',
      rules:
        'Each row and column contains heights 1 to ' +
        n +
        ' once each. Edge numbers count visible towers from that direction. Taller towers hide shorter ones.',
      fixed,
      tap: (i) => {
        if (!fixed.includes(i)) b[i] = (b[i] + 1) % (n + 1);
      },
      left: clues.slice(0, n),
      top: clues.slice(n, n * 2),
      right: clues.slice(2 * n, 3 * n),
      bottom: clues.slice(3 * n),
      win: () =>
        lines.every((l) => l.every((i) => b[i]) && new Set(l.map((i) => b[i])).size === n) &&
        both.every((l, i) => sight(b, l) === clues[i]),
    });
  } else if (type === 'Q') {
    let a = [];
    function safe(i, j) {
      return col(i) !== col(j) && row(i) !== row(j) && abs(row(i) - row(j)) !== abs(col(i) - col(j));
    }
    function rec(k) {
      if (k === n) return true;
      for (let i of shuffle(rows[k].slice()))
        if (a.every((j) => safe(i, j))) {
          a.push(i);
          if (rec(k + 1)) return true;
          a.pop();
        }
      return false;
    }
    rec(0);
    let rocks = ids.filter((i) => !a.includes(i) && random() < 0.23);
    b[a[0]] = 1;
    Object.assign(s, {
      answer: ids.map((i) => Number(a.includes(i))),
      title: 'The silent court',
      rules:
        'Place ' +
        n +
        ' crowns. No two can share a row, column or diagonal. Stone cells block placement only.',
      fixed: [a[0]],
      tap: (i) => {
        if (!rocks.includes(i) && i !== a[0]) b[i] ^= 1;
      },
      html: (i) => (rocks.includes(i) ? '▪' : b[i] ? '♛' : ''),
      win: () => {
        let pos = ids.filter((i) => b[i]);
        return pos.length === n && pos.every((i) => pos.every((j) => i === j || safe(i, j)));
      },
    });
  } else if (type === 'L') {
    function flip(i) {
      for (let k of [i, ...nbs(i)]) b[k] ^= 1;
    }
    for (let i of shuffle(ids.slice()).slice(0, 11 + hard * 4)) flip(i);
    Object.assign(s, {
      title: 'The black sun',
      rules: 'Extinguish every sun. A touch reverses the chosen tile and its orthogonal neighbors.',
      html: (i) => (b[i] ? '☀' : '·'),
      tap: flip,
      win: () => b.every((v) => !v),
    });
  } else if (type === 'S') {
    let a = ids.map((i) => (i + 1) % (n * n));
    b.splice(0, b.length, ...a);
    let old = -1;
    function tap(i) {
      let j = b.indexOf(0);
      if (beside(i, j)) {
        [b[i], b[j]] = [b[j], b[i]];
        old = j;
      }
    }
    for (let k = 0; k < 29 + hard * 17; k++) {
      let l = nbs(b.indexOf(0)).filter((i) => i !== old);
      tap(l[int(l.length)]);
    }
    Object.assign(s, {
      title: 'A broken calendar',
      rules: 'Slide the dates into ascending reading order. Leave the last space open.',
      tap,
      win: () => same(a, b),
    });
  } else if (type === 'C') {
    let a = shuffle(array(7, (i) => i + 1)).slice(0, n);
    b.length = n;
    b.fill(1);
    Object.assign(s, {
      answer: a,
      title: 'The salt cipher',
      rules:
        'A seal has ' +
        n +
        ' distinct digits from 1 to 7. Test a pattern. Gold counts exact matches. Silver counts correct digits in other positions.',
      log: [],
      tap: (i) => (b[i] = 1 + (b[i] % 7)),
      submit: () => {
        let exact = b.filter((x, i) => x === a[i]).length,
          part = [...new Set(b)].filter((x) => a.includes(x)).length - exact;
        s.log.push([b.join('  '), exact, part]);
      },
      win: () => same(a, b),
    });
  }
  return s;
}
