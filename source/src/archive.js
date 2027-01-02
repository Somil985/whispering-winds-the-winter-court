const archiveTitles = [
  'The ferryman’s ink',
  'Rain on canvas',
  'Swallows at dawn',
  'The potter’s seal',
  'A winter lantern',
  'The final knot',
];
const fragments = [
  [
    'The ferryman ordered ink by the barrel. It took a long time for anyone to wonder where it went.',
    'The empty barrels bobbed at the mouth of the river. Their insides were scrubbed clean.',
    'Under the pier, the names of the missing were written on the planks. Every spring the water washed them away.',
    'The ferryman kept a brush in his sleeve. When the river rose, he wrote the names again.',
  ],
  [
    'A canvas awning stretches from the post house to a willow. A thousand marks are stitched along its edge.',
    'Each sailor took a needle off a fine red string and added one mark for returning home.',
    'Mei finds a little fish stitched upside down. The tail is unfinished.',
    '“I was short,” she says. “Mother lifted me up, but I couldn’t reach the end.” She stitches the tail.',
  ],
  [
    'When the first swallows came, the children put cups of milk on the windowsills.',
    'Nobody ever saw a bird drink the milk. The cups were always empty by dawn.',
    'A potter stayed up all night. At four, a small orange cat climbed past the window.',
    'The potter kept the secret for sixty years. The town still sets out milk.',
  ],
  [
    'All the cups in the valley have a tiny thumbprint on the bottom.',
    'The potter claimed this was a signature. Ren measures the marks. Each belongs to a different hand.',
    'Mei points to a row of chipped cups. “That was my class. We never got the handles right.”',
    'The potter sold every cup at the same price. There was no such thing as a bad first try.',
  ],
  [
    'Someone carries a lantern up the winter pass each night, though nobody lives on the far side.',
    'The lantern hangs on the last pine until dawn. There is never any oil left in the bowl.',
    'As the snow melts, the shape of a roof appears underneath the tree.',
    'There used to be a house here. An old woman still leaves the porch light on.',
  ],
  [
    'Mei unties the last knot. A red stain runs along the thread like a line of ink.',
    'There are letters in the stain. Tiny, crooked letters written with a child’s brush.',
    'Ren turns the thread around. It is a set of instructions for folding a paper boat.',
    'At the end, in a different hand, someone has added a step. “Find a friend to run beside it.”',
  ],
];
let stoneMove = null,
  stoneUndo = null;
function archives() {
  page(
    'Ren’s journal · ' + journey.tales.size + ' / 24',
    'Stone gardens',
    '<p>Restore a stone garden to uncover a page about life in the valley. Each group of four pages tells one story.</p><div id="chapters"></div>',
    [['Back to journal', journal]]
  );
  archiveTitles.forEach((name, j) => {
    let b = document.createElement('button');
    b.textContent =
      name + '   ·   ' + [0, 1, 2, 3].filter((k) => journey.tales.has(4 * j + k)).length + ' / 4';
    b.onclick = () => book(j);
    $('chapters').append(b);
  });
}
function book(j) {
  page(pointName(j), archiveTitles[j], '<div id="chapters"></div>', [['All stories', archives]]);
  for (let n = j * 4; n < j * 4 + 4; n++) {
    if (!journey.collected.has('garden' + n)) continue;
    let b = document.createElement('button');
    b.textContent = 'Garden ' + ((n % 4) + 1) + (journey.tales.has(n) ? '    ✓   Replay' : '');
    b.onclick = () => stoneBoard(n);
    $('chapters').append(b);
    if (journey.tales.has(n)) {
      let node = document.createElement('p');
      node.textContent = fragments[j][n % 4];
      $('chapters').append(node);
    }
  }
}
function stoneBoard(n) {
  let { h, b, cells, goals, path } = boards[n],
    hist = [],
    dirs = [-7, 1, 7, -1],
    arrows = ['↑', '→', '↓', '←'],
    j = Math.floor(n / 4);
  b = b.slice();
  page(
    'Stone gardens · ' + (n + 1) + ' / 24',
    archiveTitles[j],
    '<div id="gardenGrid"></div><p>Move the crane. Push each amber stone onto a gold ring. You can only push one at a time.</p><div id="dirPad" class="grid"></div><p id="steps"></p><div class="places" id="helpers"></div>'
  );
  let grid = $('gardenGrid');
  function render() {
    grid.replaceChildren();
    for (let i = 0; i < 49; i++) {
      let c = document.createElement('div');
      c.className = !cells.includes(i) ? 'moss' : goals.includes(i) ? 'goal' : 'pathway';
      if (i === h) c.innerHTML = icon('Sparrow');
      else if (b.includes(i)) c.innerHTML = '<i></i>';
      c.onclick = () => {
        if (!cells.includes(i)) return;
        let d = dirs.indexOf(i - h);
        if (d >= 0) {
          move(d);
          return;
        }
        let q = [h],
          roads = { [h]: [] };
        for (let p of q) {
          if (p === i) {
            for (let k of roads[p]) move(k);
            break;
          }
          for (let [k, dx] of dirs.entries()) {
            let y = p + dx;
            if (cells.includes(y) && !b.includes(y) && !roads[y]) {
              q.push(y);
              roads[y] = [...roads[p], k];
            }
          }
        }
      };
      grid.append(c);
    }
    $('steps').textContent = 'Moves · ' + hist.length;
  }
  function move(k) {
    const next = gardenStep(boards[n], h, b, k);
    if (!next) return;
    hist.push([h, b, k]);
    h = next.h;
    b = next.b;
    if (next.pushed >= 0) tone(goals.includes(b[next.pushed]) ? 884 : 222, 0.19, 0.043);
    if (next.solved) {
      journey.tales.add(n);
      storeState();
      ring(2);
      page(
        'Restored · ' + journey.tales.size + ' / 24',
        archiveTitles[j],
        '<blockquote>' + fragments[j][n % 4] + '</blockquote><p>' + hist.length + ' moves</p>',
        [
          ['Read the story', () => book(j)],
          ['Back to the valley', close],
        ]
      );
      return;
    }
    render();
  }
  stoneMove = move;
  stoneUndo = () => {
    if (hist.length) {
      [h, b] = hist.pop();
      render();
    }
  };
  function button(id, label, cb) {
    let x = document.createElement('button');
    x.textContent = label;
    x.onclick = cb;
    $(id).append(x);
  }
  for (let k of [3, 0, 2, 1]) button('dirPad', arrows[k], () => move(k));
  button('helpers', 'Undo', stoneUndo);
  button('helpers', 'Reset', () => stoneBoard(n));

  button('helpers', 'Story list', archives);
  render();
}
addEventListener('keydown', (e) => {
  if (!paused || !$('gardenGrid')) return;
  let k = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.code);
  if (k >= 0) {
    e.preventDefault();
    stoneMove(k);
  } else if (e.code === 'KeyZ') stoneUndo();
});
