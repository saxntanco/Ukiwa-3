const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'insulation-resistance-principle.html'), 'utf8');
const { CIRCUITS, MAX, measure } = require('../insulation-meter.js');

test('法令の下限とレンジ例：ページの表と、動く図の数字が同じ', () => {
  const rows = [...page.matchAll(/<tr><td>(単相100V|単相200V|三相200V|400V級)[\s\S]*?<\/td><td>([\d.]+)MΩ<\/td><td>(\d+)V<\/td><\/tr>/g)].map(m => [m[1], Number(m[2]), Number(m[3])]);
  assert.deepEqual(rows, [['単相100V', 0.1, 125], ['単相200V', 0.1, 250], ['三相200V', 0.2, 250], ['400V級', 0.4, 500]]);
  assert.deepEqual(Object.values(CIRCUITS).map(c => [c.limit, c.range]), rows.map(r => r.slice(1)));
});

test('下限ちょうどでは、どの回路も漏れ電流が1mA', () => {
  for (const k of Object.keys(CIRCUITS)) { const m = measure(k, CIRCUITS[k].limit); assert.equal(m.ok, true, k); assert.ok(Math.abs(m.leakUa - 1000) < 1e-6, k); }
  assert.equal(measure('t200', 0.19).ok, false); assert.equal(measure('s200', 0.1).ok, true);
});

test('レンジの電圧を保てる抵抗（IR4052の仕様）より下では、電圧が下がる', () => {
  assert.equal(measure('s100', 0.125).volt, '約125V'); assert.equal(measure('s100', 0.1).volt, '約100〜120V');
  assert.equal(measure('t200', 0.25).volt, '約250V'); assert.equal(measure('t200', 0.2).volt, '約200〜240V');
  assert.equal(measure('t400', 0.4).volt, '約400〜480V'); assert.equal(measure('t400', 0).volt, '0V');
  assert.deepEqual(MAX, { 125: 250, 250: 500, 500: 2000 });
  assert.equal(measure('t200', 500).over, false); assert.equal(measure('t200', 501).over, true);
});

test('対地と線間の違い、判定の初期値、放電を載せている', () => {
  for (const t of ['つないだまま。', '外した状態。', '1MΩ、1000Vレンジが10MΩ', '放電中のマークが消えてから外します', 'EARTHが＋、LINEが−', '電技解釈 第14条']) assert.ok(page.includes(t), t);
  assert.ok(!page.includes('全機器共通の合格値や'));
});
