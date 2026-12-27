const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'ocr-tap-calculator.html'), 'utf8'), K = require('../ocr-knobs.js');
const core = (() => { const m = { exports: {} }, code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x => x[1]).find(x => x.includes('root.OCRCore=factory()')); new Function('module', code)(m); return m.exports; })();
const time = (M, D) => core.nominalTime('EI', M, D), see = (tap, inst, dial) => { const r = K.check({ tap, inst, dial }, time); return [+r.t.toFixed(2), r.rows.filter(x => !x.ok).map(x => x.key)]; };

test('図の設備は、計算ページの見本と同じ数字', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < .05, a + ' ' + b); near(K.SITE.load, 200 / (Math.sqrt(3) * 6.6 * .9)); assert.equal(K.SITE.r, 50 / 5); assert.equal(K.low, .7); assert.equal(K.high, 2.74);
  for (const s of ["ctP:'50'", "kw:'200'", "avoidA:'200'", "pickupA:'500'", "marginSec:'.2'", "dialVcbSec:'.06'", "newPt('90','.5'", "newPt('90','3'"]) assert.ok(html.includes(s), s);
});
test('4つの条件：始めは瞬時だけ合わず、30Aで全部合う', () => {
  assert.deepEqual(see(K.START.tap, K.START.inst, K.START.dial), [2, ['avoid']]); assert.deepEqual(see(3, 30, 2), [2, []]);
  assert.deepEqual(see(3, 25, 2)[1], []); assert.deepEqual(see(3, 50, 2)[1], []); assert.deepEqual(see(3, 60, 2)[1], ['pick']);
});
test('限時タップを3A→4Aにすると90Aで2.0秒→3.9秒。本文の数字とボタンが同じ', () => {
  assert.deepEqual(see(4, 30, 2), [3.94, ['time']]); assert.deepEqual(see(4, 30, 1), [1.97, []]);
  assert.ok(html.includes('90Aで切れる時間は2.0秒から3.9秒に延びます')); assert.deepEqual([...html.matchAll(/data-kn-set="([^"]+)"/g)].map(m => m[1]), ['3,30,2', '4,30,2', '4,30,1']);
});
test('ダイヤルの範囲：1〜2.5が合い、0.5は早すぎ、3は遅すぎ', () => {
  for (const d of [1, 1.5, 2, 2.5]) assert.deepEqual(see(3, 30, d)[1], [], 'D' + d); assert.deepEqual(see(3, 30, .5), [.5, ['time']]); assert.deepEqual(see(3, 30, 3), [3, ['time']]);
  assert.match(K.check({ tap: 3, inst: 30, dial: .5 }, time).rows[3].fix, /ダイヤルを上げる/); assert.match(K.check({ tap: 3, inst: 30, dial: 3 }, time).rows[3].fix, /ダイヤルを下げる/);
});
test('ページ：仕組みは1回開けば読め、図は OCRCore のあとに読む', () => {
  assert.ok(html.indexOf('src="ocr-knobs.js') > html.indexOf('root.OCRCore=factory()')); assert.equal((html.match(/id="ocrKnobs"/g) || []).length, 1);
  assert.ok(!fs.readFileSync(path.join(__dirname, '..', 'menu-layout.js'), 'utf8').includes('ocr-introduction')); for (const id of ['source-jeea', 'source-k2-tap', 'source-k2-time', 'learning', 'imax-method']) assert.ok(html.includes(`id="${id}"`), id);
});
