// Six optional letters form a separate story. They never affect the discovery count for Dawn.
const Letters = (() => {
  const sites = [
    [0, 32, 1.65],
    [2, 51, -1.85],
    [4, 74, 2.12],
    [3, 92, -2.25],
    [6, 38, 1.78],
    [8, 102, -1.91],
  ];
  const pieces = [
    [
      'The cuff',
      'Mei, the boy arrived in your coat this morning. You made one sleeve half an inch longer. He said you never could sew a straight line. I nearly laughed.',
    ],
    [
      'The needle',
      'His left wrist turns inward when he rows. I showed him how to stitch the cuff himself. He did it backwards, the way your father taught him.',
    ],
    [
      'Blue thread',
      'He asked why I keep a spool of blue thread in a jar. I told him the truth. Every time I forget a day, I put one knot in the thread.',
    ],
    [
      'A small repair',
      'I woke to find the jar empty. All afternoon we looked for it together. At dusk he gave me the coat. He had sewn all my days into the lining.',
    ],
    [
      'Instructions for washing',
      'There is a winter in every fold. Wash it by hand. The river takes out the knots.',
    ],
    [
      'The sixth spring',
      'I found your first letter, Mei. You asked how to tell which boy came home. The one who stayed up all night sewing my days together is the one I want at my table. Set a place.',
    ],
  ];
  const root = group(scene),
    paperBoat = boat.clone();
  root.add(paperBoat);
  root.visible = false;
  const glint = mesh(root, newPlane, wheelMat, 0, 0.22, -0.1, false);
  glint.scale.setScalar(2.7);
  const fireflies = Array.from({ length: 9 }, () => mesh(root, gemG, hot, 0, 0, 0, false));
  const startFlag = mesh(scene, newPlane, wheelMat, 0, 0, 0, false);
  startFlag.visible = false;
  startFlag.scale.setScalar(3.25);
  const loc = () => (openLand ? groundPoint(province().letter) : place(...sites[journey.region]));
  function near(h, j) {
    return (
      sites[journey.region][0] === j &&
      !journey.extra.letters.includes(journey.region) &&
      dist(h.x, h.z, loc()) < 3.25
    );
  }
  function update() {
    const h = hero.position,
      j = idxAt(h.z),
      t = time.value;
    const free = started && !movie && !fight && !trial && !Exhibit.active;
    startFlag.visible =
      free &&
      Rites.pathFor(gateID(j), routeTypes) === 5 &&
      !journey.cleared.has(gateID(j)) &&
      -h.z - 160 * j < 34;
    if (openLand) startFlag.visible = false;
    if (startFlag.visible) {
      startFlag.position.copy(place(j, 19));
      startFlag.position.y += 1.83;
      startFlag.rotation.z = t * 0.35;
    }
    root.visible =
      free &&
      (openLand || sites[journey.region][0] === j) &&
      !journey.extra.letters.includes(journey.region);
    if (!root.visible) return;
    root.position.copy(loc());
    root.position.y += 1.26 + 0.14 * sin(t * 2);
    paperBoat.rotation.set(0.09 * sin(t), 0.53 * sin(0.71 * t), 0.11 * cos(t * 1.5));
    glint.rotation.z = t * 0.33;
    fireflies.forEach((v, i) => {
      let a = t * 0.85 + i * 2.4;
      v.position.set(sin(a) * 1.2, 0.75 * sin(i * 3 + t) + 0.35, 0.62 * cos(a));
      v.scale.setScalar(0.072 + 0.036 * cos(a * 3));
    });
  }
  function read(i, back) {
    page(
      'Aya to Mei  /  ' + (i + 1) + ' of 6',
      pieces[i][0],
      '<div class="glyphMedal">' + icon('River') + '</div><blockquote>' + pieces[i][1] + '</blockquote>',
      [['Keep the letter', back]]
    );
  }
  function showScene() {
    sceneStart(
      'The seventh coat',
      'M I made another coat.|R It looks too small for me.|M It is. Mother always complained that the winter came in through the seams.|R Did you leave the left sleeve long?|M Half an inch.',
      () => {},
      false,
      0
    );
  }
  function open() {
    const i = journey.region;
    if (!journey.extra.letters.includes(i)) journey.extra.letters.push(i);
    root.visible = false;
    storeState();
    ring(1);
    read(i, () => {
      close();
      if (journey.extra.letters.length === 6) {
        showScene();
      }
    });
  }
  function book() {
    const found = journey.extra.letters;
    page(
      'Between the stitches',
      'Lost letters',
      '<p>' + found.length + ' of 6 · A folded boat carries a letter in each province.</p>',
      [
        ...pieces.map(([title], i) => [
          found.includes(i) ? title : provinces[i] + ' · Unread',
          found.includes(i) ? () => read(i, book) : () => {},
        ]),
        ...(found.length === 6
          ? [
              [
                'The seventh coat',
                () => {
                  close();
                  showScene();
                },
              ],
            ]
          : []),
        ['Journal', journal],
      ]
    );
    [...$('page').querySelectorAll('.actions button')].forEach((b, i) => {
      if (i < 6) b.disabled = !found.includes(i);
    });
  }
  return { near, open, book, update, sites };
})();
