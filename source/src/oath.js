// The gauntlet never writes to campaign progression. Every transition is explicit.
const Oath = (() => {
  const rewards = [
    ['Hearth', 'Restore 40 vitality now.'],
    ['Crucible', 'Deal 15% more sword damage for the rest of the run.'],
    ['North wind', 'Regenerate 8 more stamina per second for the rest of the run.'],
    ['Thunder', 'Start each remaining duel with 40 more resolve.'],
    ['Deep roots', 'Increase maximum and current vitality by 20.'],
    ['Paper crane', 'Each perfect evade restores 8 vitality for the rest of the run.'],
  ];
  const offers = [
    [0, 1, 3],
    [0, 2, 4],
    [0, 5, 1],
    [0, 3, 2],
    [0, 4, 1],
  ];
  function create() {
    let phase = 'battle',
      wins = 0,
      life = 100,
      maxLife = 100,
      seconds = 0;
    const counts = [0, 0, 0, 0, 0, 0];
    function settle(won, remaining, time) {
      if (phase !== 'battle') return false;
      seconds += time;
      life = Math.max(0, Math.min(maxLife, remaining));
      if (!won || life <= 0) {
        phase = 'lost';
        return true;
      }
      wins++;
      phase = wins === 6 ? 'won' : 'offer';
      return true;
    }
    function choose(i) {
      if (phase !== 'offer' || !offers[wins - 1].includes(i)) return false;
      if (i === 0 && life >= maxLife) return false;
      if (i === 0) life = Math.min(maxLife, life + 40);
      if (i === 4) {
        life += 20;
        maxLife += 20;
      }
      counts[i]++;
      phase = 'battle';
      return true;
    }
    function view() {
      return {
        phase,
        wins,
        life,
        maxLife,
        seconds,
        options: phase === 'offer' ? offers[wins - 1].slice() : [],
        power: 1 + 0.15 * counts[1],
        breath: 8 * counts[2],
        resolve: Math.min(100, 40 * counts[3]),
        heal: 8 * counts[5],
      };
    }
    return { settle, choose, view };
  }
  return { rewards, create };
})();
