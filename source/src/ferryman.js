// A voice at both fires in each province. One optional account per chapter.
const Ferryman = (() => {
  const lines = [
    'Six people crossed on my last boat. When I got back, there were six fares in my hand. No footprints on the bank.',
    'I went looking under the ice. Found a little brass bell. Still had a piece of blue thread round its neck.',
    'A girl at the mill knew that bell. Said her father wore it so she could hear him coming home.',
    'I asked the potter for six bowls. He made me seven. Said I ought to sit down and eat with them.',
    "Last night, the girl came back. She tied the bell around my wrist. Asked me why I'd stopped coming home.",
    'I counted the fares again. Six coins, and a wedding ring. Now I know who never made it to the bank.',
  ];
  const names = [
    'Kinu, the weaver',
    'Sota, the diver',
    'Chiyo, the miller',
    'Iwao, the potter',
    'Hana, the midwife',
    'Isamu, the bell founder',
  ];
  const titles = [
    'The fare',
    'Blue thread',
    'The little bell',
    'A seventh bowl',
    'A visitor',
    'The last crossing',
  ];
  let voice = null;
  function stop() {
    if (!voice) return;
    voice.pause();
    voice.removeAttribute('src');
    voice.load();
    voice = null;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  function play(i) {
    stop();
    if (!prefs.voice || !prefs.volume) return;
    const a = (voice = new Audio(url('assets/ferry' + i + '.mp3')));
    a.volume = prefs.volume;
    a.play().catch(() => {
      if (voice === a) toast('Voice paused · Select Replay');
    });
  }
  function recover() {
    const r = journey.region,
      f = expedition();
    if (
      f.heard.includes(r) &&
      !f.rescue.includes(r) &&
      f.best.slice(3 * r, 3 * r + 3).every((n) => n > 0)
    ) {
      f.rescue.push(r);
      return true;
    }
    return false;
  }
  function visit(p, i = journey.region) {
    const f = expedition(),
      r = journey.region;
    if (!f.heard.includes(r)) f.heard.push(r);
    const found = recover(),
      wins = f.best.slice(i * 3, i * 3 + 3).filter(Boolean).length;
    const action = [
      ['Field notes', Hunts.record],
      ['Back to camp', () => Roam.camp(p)],
    ];
    if (f.heard.length > 1) action.unshift(['Earlier accounts', () => index(p)]);
    if (prefs.voice && prefs.volume) action.unshift(['Replay', () => play(i)]);
    if (f.rescue.length === 6)
      action.unshift([
        'Ring the bell',
        () => {
          close();
          ring(2);
          sceneStart(
            'The seventh bowl',
            'R Six names, all living. The boat came back for the one who steered it.|M There is a seventh bowl at the hearth. See that little girl beside it?|R Shall I tell her?|M Let her hear it, Ren.|R The bell rings once. A door opens on the far side of the river.',
            () => ring(1),
            false,
            0
          );
        },
      ]);
    page(
      'The ferryman  /  ' + (i + 1) + ' of 6',
      titles[i],
      '<div class="glyphMedal">' +
        Desk.mark((i + 1) % 6) +
        '</div><blockquote>“' +
        lines[i] +
        '”</blockquote><p>' +
        (f.rescue.includes(i)
          ? 'Passenger · ' + names[i] + (found && i === r ? ' · 2 amber recovered' : '')
          : provinces[i] + ' · ' + wins + ' / 3 challenges') +
        '</p><p class="minor">Finish archery, fishing and flight in each province to read its passenger’s name. Recover all six to hear the bell.</p>',
      action
    );
    play(i);
  }
  function index(p) {
    page('The ferryman', 'Passenger book', '<p>Six fares. Seven bowls.</p>', [
      ...expedition()
        .heard.slice()
        .sort()
        .map((i) => [i + 1 + ' · ' + titles[i], () => visit(p, i)]),
      ['Back to camp', () => Roam.camp(p)],
    ]);
  }
  return { visit, recover, stop };
})();
