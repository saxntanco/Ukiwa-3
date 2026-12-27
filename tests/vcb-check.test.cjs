const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const V = require('../vcb-check.js');

test('VCB：絶縁抵抗の線は、三菱・富士が30MΩ、東芝が50MΩ', () => {
  for (const m of ['mitsubishi', 'fuji']) assert.deepEqual([500, 499, 30, 29.9].map(x => V.judgeIR(x, m)), [0, 1, 1, 2]);
  assert.deepEqual([500, 499, 50, 49].map(x => V.judgeIR(x, 'toshiba')), [0, 1, 1, 2]);
  assert.equal(V.judgeIR('', 'fuji'), null); assert.equal(V.judgeIR('＞２０００', 'fuji'), 0);
  assert.deepEqual([2, 1.9].map(V.judgeCtl), [0, 2]);
});
test('VCB：開極時間は定格の110%、引外しは定格の60%', () => {
  assert.deepEqual([33, 33.1].map(x => V.judgeOpen(x, 30)), [0, 2]); assert.equal(V.judgeOpen(33, ''), null);
  assert.deepEqual([60, 61].map(x => V.judgeTrip(x, 100)), [0, 2]);
  assert.ok(Math.abs(V.spread(['29.2', '34.1', '29.4']) - 4.9) < 1e-9); assert.equal(V.spread(['1', '', '2']), null);
  assert.ok(Math.abs(V.heat(82, 600) - 29.52) < 1e-9, '600Aで約29.5W');
});
test('VCB：一覧・項目・模型・入力欄がつながっている', () => {
  const s = read('vcb-inspection-guide.html'), js = read('vcb-check.js');
  const ids = [...s.matchAll(/<section class="vcP" id="([a-z]+)"/g)].map(m => m[1]), list = [...s.matchAll(/<a href="#([a-z]+)" data-n="(\d+)"/g)];
  assert.equal(ids.length, 17); assert.equal(list.length, 12); list.forEach((m, i) => { assert.equal(m[1], ids[i]); assert.equal(Number(m[2]), i + 1); });
  for (const [, id] of s.matchAll(/href="#([^"]+)"/g)) assert.ok(s.includes(`id="${id}"`), '#' + id);
  for (const [, m] of s.matchAll(/data-mode="(\w+)"/g)) assert.match(js, new RegExp(`\\n    ${m}: \\{\\n`), m);
  for (const n of ['maker', 'e0', 'p2', 'g1', 'c', 'v1', 'r2', 'rl', 'o0', 'or', 'tv', 'tr', 'memo']) assert.ok(s.includes(`name="${n}"`), n);
  for (const k of 'epgcvrot') assert.ok(s.includes(`class="vcIn" data-k="${k}"`), k);
  assert.ok(s.includes('id="visual-overview"'), '昔のリンク先');
});
test('VCB：大事な数字と注意が、ページにある', () => {
  const s = read('vcb-inspection-guide.html');
  for (const t of ['500MΩ以上', '30MΩ未満', '50MΩ未満', '22kV・10秒', '電磁接触器（VMC）に22kVをかけない', '14kV', '82μΩ', '60〜125%', '75〜125%', '85〜110%', '定格の110%以内', '0.03秒を引いて', '20年、または10,000回', '11.8〜14.7 N·m']) assert.ok(s.includes(t), t);
  assert.match(s, /検索結果に出る本文で確かめました。冊子そのものは開けていません/);
});
