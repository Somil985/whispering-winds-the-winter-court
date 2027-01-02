function applyAccess() {
  document.body.classList.toggle('contrast', !!prefs.contrast);
  document.body.classList.toggle('steady', !!prefs.safe);
}
applyAccess();
function saveOptions() {
  applyAccess();
  if (started) storeState();
  else {
    saveOK = slots.options(prefs, quality, saved);
  }
}
function settings() {
  page(
    'The Winter Court',
    'Settings',
    `<div class="tabset" id="tabset" aria-label="Settings"></div>
 <div id="pane"></div><p id="tip"></p>`,
    [
      ['Controls', controls],
      ['Attire', attire],
      ['Save files', backups],
      ['Close', close],
    ]
  );
  function pane(j) {
    let area = $('pane');
    area.replaceChildren();
    [...$('tabset').children].forEach((b, i) => b.setAttribute('aria-pressed', i === j));
    function tileset(arr, selected, fn, n = arr.length) {
      let g = document.createElement('div');
      g.className = 'choices';
      g.style.gridTemplateColumns = 'repeat(' + n + ',1fr)';
      arr.forEach((label, i) => {
        let b = document.createElement('button');
        b.textContent = label;
        b.setAttribute('aria-pressed', i === selected);
        b.onclick = () => {
          fn(i);
          saveOptions();
          pane(j);
          area.querySelectorAll('.choices button')[i]?.focus({ preventScroll: true });
        };
        g.append(b);
      });
      area.append(g);
    }
    function option(k, label) {
      let b = document.createElement('button');
      b.className = 'opt';
      b.setAttribute('aria-pressed', !!prefs[k]);
      b.innerHTML = '<span>' + label + '</span><b>' + (prefs[k] ? 'On' : 'Off') + '</b>';
      b.onclick = () => {
        prefs[k] = !prefs[k];
        if (k === 'adaptive') {
          res = 1;
          size();
        }
        if (k === 'shadows') shadowWait = 0;
        b.setAttribute('aria-pressed', !!prefs[k]);
        b.lastChild.textContent = prefs[k] ? 'On' : 'Off';
        saveOptions();
      };
      area.append(b);
    }
    function slider(k, label, lo, hi) {
      let l = document.createElement('label'),
        v = () => (k === 'distance' ? prefs[k].toFixed(2) : Math.round(prefs[k] * 100) + '%');
      l.innerHTML =
        label +
        ' <b>' +
        v() +
        '</b><input aria-label="' +
        label +
        '" type="range" step=".05" min="' +
        lo +
        '" max="' +
        hi +
        '" value="' +
        prefs[k] +
        '">';
      l.lastChild.oninput = (e) => {
        prefs[k] = +e.target.value;
        l.firstElementChild.textContent = v();
        if (k === 'scale') {
          FrameReport.clear();
          size();
        }
        if (k === 'volume') {
          sound();
          score.volume = prefs.volume * 0.41;
        }
        saveOptions();
      };
      area.append(l);
    }
    if (j === 0) {
      tileset(levels, quality, (i) => {
        quality = i;
        FrameReport.clear();
        res = 1;
        lagCount = 0;
        size();
      });
      slider('scale', 'Render scale', 0.55, 1.15);
      option('adaptive', 'Adaptive resolution');
      option('shadows', 'Shadows');
      option('bloom', 'Bloom');
      option('grain', 'Film grain');
      $('tip').textContent = [
        'Fewer snow particles and smaller shadows. Recommended for phones.',
        'Soft shadows, contact shading and layered fog.',
        'Sharper shadows and cinematic depth of field.',
        'Full fog sampling and an extra shadow from nearby light.',
      ][quality];
      if (started) $('tip').textContent += ' ' + FrameReport.summary();
    } else if (j === 1) {
      slider('distance', 'Camera distance', 2.8, 6);
      slider('gain', 'Mouse sensitivity', 0.2, 2.3);
      option('cinema', 'Cinematic effects');
      option('map', 'Minimap');
      option('beacon', 'Objective marker');
      option('revX', 'Invert X');
      option('revY', 'Invert Y');
      tileset(
        ['Off', 'Reduced', 'Full'],
        prefs.shake ? (prefs.shakeLevel === 1 ? 2 : 1) : 0,
        (i) => {
          prefs.shake = i !== 0;
          prefs.shakeLevel = i === 1 ? 0.28 : 1;
        },
        3
      );
      area.lastChild.before(
        Object.assign(document.createElement('small'), { textContent: 'Camera shake' })
      );
      $('tip').textContent = 'Cinematic effects control camera pushes, lens distortion and transitions.';
    } else {
      slider('volume', 'Sound', 0, 1);
      option('voice', 'Voices');
      option('contrast', 'High-contrast subtitles');
      option('safe', 'Reduced flashing');
      $('tip').textContent =
        'Subtitles stay on. The prologue and ferryman have recorded voices. Other dialogue uses English voices on your device.';
    }
  }
  for (let [i, s] of ['Graphics', 'Camera', 'Audio & access'].entries()) {
    let b = document.createElement('button');
    b.textContent = s;
    b.onclick = () => pane(i);
    $('tabset').append(b);
  }
  pane(0);
}
function bookItems(labels) {
  return '<div class="tokens">' + labels.map((v) => '<span>' + v + '</span>').join('') + '</div>';
}

// Chrome can suppress a synthetic click immediately after a swipe. Use a single tap on release.
$('trailMap').onclick = openTrail;
$('beacon').onclick = toggleBeacon;
for (let id of ['atlas', 'journal', 'pause', 'call', 'trailMap', 'beacon']) {
  const b = $(id),
    command = b.onclick;
  let lastTouch = -Infinity,
    down = null;
  b.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') down = [e.pointerId, e.clientX, e.clientY];
  });
  b.addEventListener('pointercancel', () => (down = null));
  b.addEventListener('pointerup', (e) => {
    if (!down || e.pointerId !== down[0]) return;
    let tap = hypot(e.clientX - down[1], e.clientY - down[2]) < 19;
    down = null;
    lastTouch = performance.now();
    if (tap) command();
  });
  b.onclick = (e) => {
    if (e.detail && performance.now() - lastTouch < 530) return;
    command();
  };
}
