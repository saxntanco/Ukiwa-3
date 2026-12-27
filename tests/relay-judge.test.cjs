const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const J = require('../relay-judge-core.js');
const row = (id, v, key) => { const r = J.calc(id, Object.assign(J.defaults(id), v)).rows.find(x => x.key === key); assert.ok(r, id + ' ' + key); return r; };
const near = (a, b, d = 0.0006) => assert.ok(Math.abs(a - b) <= d, `${a} ≒ ${b}`);
const is = (r, lo, hi, d) => { near(r.lo, lo, d); near(r.hi, hi, d); };
test('OVGR：ZPD形は一次換算、±25%・150%・±5%（最小50ms）', () => {
  is(row('ovgr', { set: 10, time: 1 }, 'pickV'), 285.79, 476.31, 0.05); is(row('ovgr', { set: 10, time: 1 }, 'time'), 0.95, 1.05); is(row('ovgr', { set: 5, time: 0.2 }, 'time'), 0.15, 0.25);
  assert.match(row('ovgr', { set: 5 }, 'time').cond, /285\.8 V/); is(row('ovgr', { model: 'a4', set: 10 }, 'pick'), 9, 11); is(row('ovgr', { model: 'nt', set: 15 }, 'pick'), 14.25, 15.75); assert.match(row('ovgr', { model: 'nt', set: 15 }, 'time').cond, /22\.5 V/);
  is(row('ovgr', { model: 'a3', time: 0 }, 'time'), 0, 0.06); is(row('ovgr', { model: 'dut', set: 20, time: 0 }, 'time'), 0, 0.07);
});
test('OVR・UVR：メーカーごとの急変条件と時間の幅', () => {
  is(row('volt', { set: 130 }, 'ovPick'), 123.5, 136.5); assert.match(row('volt', { set: 115 }, 'ovTime').cond, /138 V/); assert.match(row('volt', { kind: 'uv', set: 100 }, 'uvTime').cond, /70 V/);
  is(row('volt', { time: 0.1 }, 'ovTime'), 0.05, 0.15); is(row('volt', { model: 'mel', time: 0.2 }, 'ovTime'), 0.15, 0.25); is(row('volt', { model: 'mel', time: 0.5 }, 'ovTime'), 0.45, 0.55); is(row('volt', { model: 'mel', kind: 'uv', set: 85, time: 0.1 }, 'uvTime'), 0.08, 0.12); is(row('volt', { model: 'dut', time: 1 }, 'ovTime'), 0.93, 1.07);
});
test('RPR・UPR：1相試験の電流が取扱説明書の表と合う', () => {
  // 三相平衡用：4%で 1相電流 0.173A・×0.95 で 0.165A、10%で 0.433A
  const nr = row('power', { model: 'nr', set: 4 }, 'rpPick'); near((nr.lo + nr.hi) / 2, 0.165); is(nr, 0.1559, 0.1732); near(row('power', { model: 'nr', set: 10 }, 'rpPick').hi, 0.433); const nt = row('power', { model: 'nt', set: 4 }, 'rpPick'); is(nt, 0.1472, 0.1819);
  is(row('power', { model: 'ns', set: 4 }, 'rpPick'), 0.18, 0.2); is(row('power', { model: 'kp', set: 1 }, 'rpPick'), 0.0823, 0.0909); assert.match(row('power', { model: 'kp', set: 1 }, 'rpTime').cond, /0\.1039 A/); is(row('power', { model: 'kp', time: 1 }, 'rpTime'), 0.95, 1.05);
  const u = row('power', { model: 'una', set: 4 }, 'upPick'); near((u.lo + u.hi) / 2, 0.182); is(row('power', { model: 'unt', set: 4 }, 'upPick'), 0.1645, 0.1992); assert.match(row('power', { model: 'una', set: 4 }, 'upTime').cond, /150%.*95%/); assert.match(row('power', { model: 'unt', set: 4 }, 'upTime').cond, /150%.*90%/); assert.match(row('power', { model: 'uns', set: 4 }, 'upTime').cond, /記載がない/);
});
test('周波数・DSR・3E・ELR・手入力', () => {
  is(row('freq', { set: 49 }, 'ufPick'), 48.9, 49.1); assert.match(row('freq', { set: 49 }, 'ufTime').cond, /44 Hz/); assert.match(row('freq', { kind: 'of', set: 51 }, 'ofTime').cond, /56 Hz/); assert.equal(row('freq', { set: 51 }, 'ufPick').lo, undefined, '定格より高いUFR整定は判定しない');
  is(row('dsr', { i: 1 }, 'dI'), 0.9, 1.1); is(row('dsr', { v: 90 }, 'dV'), 81, 99); assert.match(row('dsr', {}, 'dT').cond, /1\.3 A.*63 V/);
  is(row('motor', { i: 3 }, 'oc'), 3.105, 3.795); is(row('motor', { dial: 6 }, 't6'), 5.4, 6.6); is(row('motor', { dial: 6, mul: '4' }, 't6'), 21.6, 26.4); is(row('motor', { model: 'k2cm', i: 4 }, 'oc'), 4.2, 5); assert.equal(row('motor', { model: 'k2cm' }, 't2').lo, undefined, '許容幅がない項目は判定しない'); is(row('motor', { model: 'k2cm', i: 4 }, 'op'), 0, 3.4);
  is(row('elr', { i: 200 }, 'eI'), 100, 200); is(row('elr', { type: 'a' }, 'eT'), 0.15, 0.45); is(row('elr', { type: 'b' }, 'eT'), 0.6, 1.2); is(row('free', { set: 110, lo: 5, hi: NaN }, 'fV'), 104.5, 115.5); is(row('free', { time: 0.2, tp: 10, tm: 50 }, 'fT'), 0.15, 0.25);
});
test('どの型式・どの入力でも、おかしな表示が出ない', () => {
  for (const T of J.TABS) {
    const sel = T.fields.filter(q => q.opts), all = sel.reduce((a, q) => a.flatMap(o => q.opts.map(p => Object.assign({}, o, { [q.id]: p[0] }))), [{}]);
    for (const o of all) for (const x of [undefined, NaN, 0, -1, 0.1, 7, 100]) {
      const v = Object.assign(J.defaults(T.id), o); if (x !== undefined) T.fields.forEach(q => { if (!q.opts) v[q.id] = x; }); const r = T.calc(v);
      assert.ok(r.rows.length && r.src); assert.ok(!/undefined|NaN|Infinity/.test(JSON.stringify([r.rows.map(q => [q.title, q.cond, q.range, q.sub, q.note]), r.note, r.table && r.table.rows])), T.id + JSON.stringify(v));
      r.rows.forEach(q => { if (q.lo !== undefined && q.hi !== undefined) assert.ok(q.lo <= q.hi, T.id + q.key); }); assert.equal(new Set(r.rows.map(q => q.key)).size, r.rows.length);
      if (r.times) J.timeTable(r.times).rows.forEach(q => assert.ok(!/NaN|undefined/.test(q.join())));
    }
    T.fields.forEach(q => { if (typeof q.small === 'function') assert.ok(q.small(J.defaults(T.id))); });
  }
  const h = fs.readFileSync(path.join(__dirname, '..', 'relay-judge-range.html'), 'utf8'); assert.match(h, /relay-judge-core\.js/);
  for (const m of (fs.readFileSync(path.join(__dirname, '..', 'relay-judge-core.js'), 'utf8') + h).matchAll(/href="([^"#:]+\.html)"/g)) assert.ok(fs.existsSync(path.join(__dirname, '..', decodeURIComponent(m[1]))), m[1]);
});
test('中心 ± 幅：c がある項目は、範囲のちょうど真ん中', () => {
  let n = 0;
  for (const T of J.TABS) for (const o of T.fields.filter(q => q.opts).reduce((a, q) => a.flatMap(x => q.opts.map(p => Object.assign({}, x, { [q.id]: p[0] }))), [{}])) T.calc(Object.assign(J.defaults(T.id), o)).rows.forEach(r => { if (r.c === undefined) return; n++; assert.ok(r.lo > 0, T.id + r.key); near(r.hi - r.c, r.c - r.lo, r.c * 1e-6); });
  assert.ok(n > 60); assert.equal(row('motor', { model: 'k2cm' }, 'oc').c, undefined, '105〜125%は±の決まりではない'); assert.equal(row('elr', { type: 'a' }, 'eT').c, undefined); assert.equal(row('volt', { time: 1 }, 'ovTime').c, 1); assert.equal(row('volt', { time: 0.05 }, 'ovTime').c, undefined);
});
test('OCR：タップ5・レバー3・瞬時30の判定値と、瞬時ロックの注意', () => {
  const h = fs.readFileSync(path.join(__dirname, '..', 'relay-judge-range.html'), 'utf8'), js = h.slice(h.lastIndexOf('<script>') + 8, h.lastIndexOf('</script>'));
  const run = (tap, lever, inst) => {
    const el = {}, val = { ocrTap: tap, ocrLever: lever, ocrInst: inst, ocrCurve: 'EI' }; const src = js.slice(js.indexOf('const $='), js.indexOf('// 時限整定を入れたとき')).replace(/document\.addEventListener\('input'[^\n]*\n/, '\n'); let got;
    const doc = { getElementById: id => el[id] || (el[id] = { value: String(val[id] ?? ''), set innerHTML(v) { if (id === 'ocrRows') got = v; }, querySelectorAll: () => [] }) };
    const all = js.slice(js.indexOf('const curves='), js.indexOf('const all=()=>')); new Function('document', 'window', src + (src.includes('const curves=') ? '' : all) + ';ocr();')(doc, { RelayRecord: require('../relay-judge-record.js') }); return got.split('class="row"').slice(1).map(s => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  };
  const r = run(5, 3, 30); assert.match(r[0], /4\.5 〜 5\.5 A 5 A ±0\.5 A/); assert.match(r[1], /1\.3 〜 4\.7 s 3 s ±1\.7 s/); assert.match(r[1], /2\.49 〜 3\.51 s/); assert.ok(!/ロック/.test(r[1])); assert.match(r[2], /0\.3 〜 0\.7 s 0\.5 s ±0\.2 s/); assert.match(r[2], /35 A は、瞬時の整定 30 A より大きい.*ロック/); assert.match(r[3], /25\.5 〜 34\.5 A 30 A ±4\.5 A/);
  assert.ok(!/先に動く/.test(run(4, 5, 40).join())); assert.match(run(4, 10, 30)[2], /30 A に近いので/); assert.ok(!/±1\.7 s<\/b>/.test(run(5, 1, 30)[1]));
});
