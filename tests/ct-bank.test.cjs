const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const CT = require('../ct-core.js'), { totals, solve } = require('../ct-bank.js');
const r = (p, c, k, n = 1) => ({ p, c, k: String(k), n: String(n) }), pick = x => CT.candidates({ current: x.load.max, margin: 1.5, secondary: 5, voltage: 6600 }).first;

test('CT比：三相は全部足せる。単相は相間で答えが変わる', () => {
  assert.ok(Math.abs(solve(CT, '6600', [r('three', '', 200), r('three', '', 100)]).load.max - solve(CT, '6600', [r('three', '', 300)]).load.max) < 1e-9);
  const lump = solve(CT, '6600', [r('single', 'RS', 100, 3)]), spread = solve(CT, '6600', ['RS', 'ST', 'TR'].map(c => r('single', c, 100)));
  assert.ok(Math.abs(lump.load.max - 45.4545) < 1e-3); assert.ok(Math.abs(spread.load.max - 26.2432) < 1e-3); assert.equal(pick(lump), 75); assert.equal(pick(spread), 40);
  assert.deepEqual(totals([r('single', 'RS', 100, 2), r('single', 'TR', 50), r('single', '?', 30), r('three', '', 200)]), { three: 200, RS: 200, ST: 0, TR: 50, unknown: 30, units: 5 });
});
test('CT比：相間が不明なら、どの割り振りよりも大きい電流で選ぶ', () => {
  const base = [r('three', '', 150), r('single', 'ST', 75), r('single', 'TR', 30)], u = [50, 30, 100], m = solve(CT, '6600', [...base, ...u.map(k => r('single', '?', k))]);
  assert.ok(['RS', 'ST', 'TR'].includes(m.worst));
  for (let q = 0; q < 27; q++) assert.ok(solve(CT, '6600', [...base, ...u.map((k, i) => r('single', ['RS', 'ST', 'TR'][Math.floor(q / 3 ** i) % 3], k))]).load.max <= m.load.max + 1e-9, String(q));
  assert.equal(solve(CT, '6600', base).worst, null);
});
test('CT比：ページと計算の部品がつながっている', () => {
  const s = read('ct-calculator.html'), js = read('ct-bank.js');
  for (const [, id] of js.matchAll(/\$\('([\w-]+)'\)/g)) assert.ok(s.includes(`id="${id}"`), id);
  assert.ok(s.indexOf('ct-record.js') < s.indexOf('ct-bank.js'), '記録の部品が先'); assert.doesNotMatch(s, /id="(s|t|pair|rs|st|tr)"/);
  for (const t of ['三相は、容量を全部足せます', '同じ相間のものだけ足せます', 'V結線・スコット結線の変圧器には使えません', 'いま入っているのは見本です']) assert.ok(s.includes(t), t);
  const core = read('ct-core.js'), body = core.slice(core.indexOf("const polar="), core.indexOf('const api=')).replace(/\s+/g, ''); assert.ok(s.replace(/\s+/g, '').includes(body), 'ページ内の計算と ct-core.js が同じ');
});
