$('echoPlay').onclick = Exhibit.enter;
// Rolling snapshot of recent play, excluding menus and time in a background tab.
const FrameReport = (() => {
  const history = new Float32Array(240);
  let used = 0,
    next = 0,
    skip = true;
  const clear = () => {
    used = next = 0;
    skip = true;
  };
  document.addEventListener('visibilitychange', () => {
    skip = true;
  });
  function record(dt) {
    if (skip) {
      skip = false;
      return;
    }
    if (!(dt > 0)) return;
    history[next] = dt * 1000;
    next = (next + 1) % history.length;
    used = Math.min(used + 1, history.length);
  }
  function summary() {
    if (used < 30) return 'Play for a few seconds, then return to see recent frame timing.';
    const times = history.slice(0, used).sort(),
      fps = (1000 * used) / times.reduce((a, b) => a + b, 0);
    return (
      'Last ' +
      used +
      ' frames · ' +
      fps.toFixed(1) +
      ' fps · 95th percentile ' +
      times[Math.ceil(used * 0.95) - 1].toFixed(1) +
      ' ms · ' +
      canvas.width +
      ' × ' +
      canvas.height
    );
  }
  return { record, clear, summary };
})();
let ready = false,
  justLoaded = performance.now(),
  lagCount = 0;
function init() {
  if (!modelReady || !foeMix || (propReady < 2 && performance.now() - justLoaded < 8500)) {
    if (performance.now() - justLoaded > 22000)
      $('loading').textContent =
        'The character assets could not load. Reopen the extracted index.html in Chrome.';
    return;
  }
  let q = journey.region;
  journey.region = 0;
  hero.position.copy(place(0, 6));
  ren.rotation.y = PI;
  stream(true);
  cam.position.set(-0.42, 2.07, -2.29);
  cam.lookAt(-1.41, 1.38, -6.14);
  cam.updateMatrixWorld();
  titleCamera(0);
  animate(0.033, 0, 'Idle');
  effects(0.04);
  draw();
  $('loading').hidden = true;
  ready = true;
  journey.region = q;
}
function stepGame(dt) {
  if (paused || document.hidden) return;
  if (movie) {
    movieFrame(dt);
    return;
  }
  tickBasics(dt);
  saveClock -= dt;
  clock += dt;
  if (hitStop > 0) {
    hitStop -= dt;
    return;
  }
  if (openLand) Roam.discover(dt);
  weapon(dt);
  motion(dt);
  stream();
  connect();
  if (movie || paused) return;
  combat(dt);
  if (movie || paused) return;
  if (trial) trialTick(dt);
  if (movie || paused) return;
  if (toastClock > 0 && (toastClock -= dt) <= 0) $('toast').hidden = true;
  camera(dt);
  if (saveClock < 0) storeState();
  refresh();
}
function loop(t) {
  requestAnimationFrame(loop);
  if (!ready) {
    init();
    prev = t;
    return;
  }
  let delta = (t - prev) / 1000;
  prev = t;
  if (
    started &&
    !movie?.hold &&
    !document.hidden &&
    (!paused || $('matrix') || $('gardenGrid') || $('desk'))
  )
    journey.elapsed += clamp(delta, 0, 1);
  if (document.hidden || movie?.hold || (paused && (started || !$('layer').hidden))) return;
  if (!started && frame % 2 !== 0) {
    frame++;
    return;
  }
  if (started && !movie) FrameReport.record(delta);
  if (started && prefs.adaptive && delta > 0) {
    let threshold = touch ? 0.038 : 0.031;
    lagCount = clamp(lagCount + (delta > threshold ? 2 : delta < 0.02 ? -1 : 0), -200, 55);
    if (lagCount >= 50 && res > 0.65) {
      res = max(0.64, res - 0.12);
      lagCount = 0;
      size();
    }
    if (lagCount <= -190 && res < 0.999) {
      res = min(1, res + 0.06);
      lagCount = 0;
      size();
    }
  }
  let dt = clamp(delta, 0, 0.1);
  time.value += dt;
  frame++;
  if (!started) {
    animate(dt, 0, 'Idle');
    titleCamera(dt);
  } else if (movie) movieFrame(dt);
  else
    for (let n = Math.ceil(dt / 0.01667); n > 0; n--) {
      stepGame(dt / n);
      dt -= dt / n;
      if (movie || paused) break;
    }
  effects(clamp(delta, 0, 0.095));
  draw();
}
requestAnimationFrame(loop);
