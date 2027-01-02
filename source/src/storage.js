// Keep browser access behind an adapter. Tests can provide an isolated in-memory store.
// Some file viewers throw on first access to localStorage itself.
const StorageSlots = (() => {
  const key = 'winds.court.v1',
    scoreKey = 'winds.oath.best',
    optionKey = key + '.options';
  function create(getStorage, practicing = () => false) {
    function read(name) {
      try {
        return JSON.parse(getStorage().getItem(name));
      } catch {
        return null;
      }
    }
    function put(name, value) {
      try {
        getStorage().setItem(name, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    }
    function campaign() {
      const d = read(key);
      if (
        !d ||
        !Array.isArray(d.pos) ||
        d.pos.length !== 4 ||
        !d.pos.every(Number.isFinite) ||
        !Number.isInteger(d.region) ||
        d.region < 0 ||
        d.region > 5 ||
        ![d.clear, d.items, d.seen, d.tales].every((v) => v === undefined || Array.isArray(v))
      )
        return null;
      return d;
    }
    function save(data) {
      return !practicing() && put(key, data);
    }
    function options(prefs, q, saveSlot) {
      if (practicing()) return false;
      if (!saveSlot) return put(optionKey, { prefs, q });
      saveSlot.prefs = { ...prefs };
      saveSlot.q = q;
      return save(saveSlot);
    }
    function record() {
      const n = read(scoreKey);
      return Number.isInteger(n) && n >= 0 && n <= 6 ? n : 0;
    }
    const beat = (n) => Number.isInteger(n) && n > record() && n <= 6 && put(scoreKey, n);
    return { campaign, save, options, record, beat, display: () => read(optionKey) };
  }
  function displayPrefs(initial, data) {
    const ranges = {
      scale: [0.55, 1.15],
      gain: [0.2, 2.3],
      volume: [0, 1],
      shakeLevel: [0, 1],
      distance: [2.8, 6],
      coat: [0, 3],
      armor: [0, 2],
      hem: [0, 2],
      wind: [0, 2],
    };
    const result = { ...initial };
    for (const [key, baseline] of Object.entries(initial)) {
      const v = data?.[key];
      if (typeof v !== typeof baseline) continue;
      if (typeof v === 'number') {
        const range = ranges[key];
        if (!Number.isFinite(v) || !range || v < range[0] || v > range[1]) continue;
        if (['coat', 'armor', 'hem'].includes(key) && !Number.isInteger(v)) continue;
      }
      result[key] = v;
    }
    return result;
  }
  return Object.freeze({ key, create, displayPrefs });
})();
