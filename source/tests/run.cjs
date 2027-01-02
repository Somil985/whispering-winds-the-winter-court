// Optional command line runner. The HTML runner loads exactly the same scripts.
const fs = require('node:fs'),
  vm = require('node:vm'),
  path = require('node:path');
const read = (name) => fs.readFileSync(path.resolve(__dirname, name), 'utf8');
const env = vm.createContext({ console });
for (const [, file] of read('index.html').matchAll(/<script src="([^"]+)"/g)) {
  vm.runInContext(read(file), env, { filename: file });
}

// Additional cross-file checks require the optional command-line reader.
const assert = require('node:assert/strict');
const companion = read('../../wiki/Whispering-Winds-Wiki.html');
function guide(name) {
  const key = 'const ' + name + '=';
  const line = companion.split('\n').find((s) => s.startsWith(key));
  return JSON.parse(line.slice(key.length, -1));
}
function value(code) {
  return JSON.parse(vm.runInContext('JSON.stringify(' + code + ')', env));
}
const wiki = guide('DATA'),
  notes = guide('edition');
for (const key of [
  'prologue',
  'script',
  'vows',
  'outcomes',
  'margins',
  'provinces',
  'bosses',
  'titles',
  'worlds',
  'routeTypes',
]) {
  assert.deepEqual(value(key), wiki[key], key);
}
for (const [key, expr] of Object.entries({
  alternatives: 'all.map(i=>Rites.pathFor(i,routeTypes))',
  rules: 'Rites.rules',
  names: 'Rites.names',
  glyphs: 'Rites.classes',
  counters: 'Opponent.names',
  paths: 'Rites.paths',
  seals: 'all.map(i=>Rites.inkSequence(i))',
})) {
  assert.deepEqual(value(expr), notes[key], key);
}
console.log('PASS  Guide text, chronology, alternatives, seal sequences and keeper techniques');
for (const [r, province] of guide('unbound').entries()) {
  const map = 'Frontier.world(' + r + ')';
  assert.deepEqual(province.points, value(map + '.nodes.map(p=>[p.x,p.z,p.k,p.name,p.j])'));
  assert.deepEqual(
    province.roads,
    value(map + '.links.map(l=>[+l.main,l.path.map(p=>Math.round(p.x)+","+Math.round(p.z)).join(" ")])')
  );
  assert.deepEqual(province.tale, value('Legends.tales[' + r + ']'));
  assert(fs.statSync(path.join(__dirname, '../assets/ferry' + r + '.mp3')).size > 1000);
}
console.log('PASS  Six atlas layouts, wild tales and bundled voice clips');
