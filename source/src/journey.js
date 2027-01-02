// Persistent data lives here. Transient encounters and rendering objects never enter a save.
const Journey = (() => {
  const integer = (n, limit) => Number.isInteger(n) && n >= 0 && n < limit;
  function extension(data) {
    const valid = (list, max) =>
      Array.isArray(list) ? [...new Set(list.filter((n) => integer(n, max)))] : [];
    return {
      front: Frontier.create(data?.front),
      seal: integer(data?.seal, 6) ? data.seal : -1,
      paths: valid(data?.paths, 60),
      boards: valid(data?.boards, 60),
      letters: valid(data?.letters, 6),
      rivals: Array.from({ length: 6 }, (_, i) => Opponent.restore(data?.rivals?.[i])),
    };
  }
  function create(data = {}) {
    const s = {
      cleared: new Set(data.clear),
      collected: new Set(data.items),
      tales: new Set(data.tales),
      seen: new Set(data.seen),
      decisions: { ...data.choices },
      state: { ...data.state },
      extra: extension(data.extra),
      region: data.region || 0,
      deaths: data.deaths || 0,
      elapsed: data.time || 0,
      finale: data.end || '',
      destination: data.destination || null,
    };
    function clearPass(id, via) {
      if (!integer(id, 60) || s.cleared.has(id)) return false;
      if (['paths', 'boards'].includes(via) && !s.extra[via].includes(id)) s.extra[via].push(id);
      if (via === 'boards') delete s.state[id];
      s.cleared.add(id);
      return true;
    }
    function reset() {
      for (const name of ['cleared', 'collected', 'tales', 'seen']) s[name].clear();
      for (const obj of [s.decisions, s.state]) for (const key of Object.keys(obj)) delete obj[key];
      s.extra = extension();
      s.region = s.deaths = s.elapsed = 0;
      s.finale = '';
      s.destination = null;
    }
    function serialize(prefs, q, pos) {
      return {
        region: s.region,
        prefs,
        q,
        time: s.elapsed,
        deaths: s.deaths,
        clear: [...s.cleared],
        items: [...s.collected],
        tales: [...s.tales],
        choices: s.decisions,
        destination: s.destination,
        state: s.state,
        seen: [...s.seen],
        pos,
        end: s.finale,
        extra: s.extra,
      };
    }
    function endings() {
      const keys = ['ash', 'ice'];
      if (Object.values(s.decisions).filter((x) => x === 0).length >= 3 || s.collected.size >= 19)
        keys.push('dawn');
      return keys;
    }
    function unlocked(i) {
      return (
        i === 0 ||
        i === s.region ||
        s.cleared.has(i * 10) ||
        (s.cleared.has(i * 10 - 1) && s.decisions[i - 1] !== undefined)
      );
    }
    return Object.assign(s, { clearPass, reset, serialize, endings, unlocked });
  }
  return Object.freeze({ create, extension });
})();
