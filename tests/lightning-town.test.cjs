const test = require('node:test');
const assert = require('node:assert/strict');
const { SYS, SITES, HOMES, shortI, ocr, subT, Grid, makeWave } = require('../lightning-town-grid.js');
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);
const set = patch => ({ kind: 'short', curve: 'EI', lever: 1, inst: true, sog: true, dir: true, ...patch });
// 事故を起こして、落ち着くまで進める。出来事の順番を返す
function run(patch, k) {
  const g = new Grid(), log = []; Object.assign(g.set, set(patch));
  g.emit = (name, d) => log.push([name, g.t, g.outage()]);
  if (k === 'line') g.strikeLine();
  else if (k === 'pole') g.begin({ f: 0, s: 1, km: 1.2, kind: 'short', temp: true });
  else { const s = SITES[k]; g.c[k].bad = g.set.kind; g.begin({ k, f: s.f, s: s.s, km: s.km, kind: g.set.kind }); }
  for (let i = 0; g.busy && i < 9000; i++) g.step(1 / 60);
  assert.equal(g.busy, false, '途中で止まらず最後まで進む');
  return { g, log, names: log.map(x => x[0]) };
}

test('短絡電流：%インピーダンスから手計算した値と一致し、遠いほど小さい', () => {
  const x = 6600 ** 2 / 20e6 * .15 + 6600 ** 2 / 1500e6;            // 0.3557Ω
  near(shortI(0).I, 6600 / Math.sqrt(3) / Math.hypot(x, x * .04), 1e-6);
  near(shortI(.8).I, 5447, 2); near(shortI(3).I, 2206, 2);
  for (let km = 0; km < 5; km += .5) assert.ok(shortI(km).I > shortI(km + .5).I);
  near(shortI(0).v, 0, 1e-12);                                      // 母線直近では母線電圧は0
});
test('継電器：公称式、20倍で頭打ち、0.05秒の下限、始動しない領域', () => {
  const s = SITES[1], pick = s.ct / 5 * s.tap;                      // 100A
  near(ocr(pick * 5, s, set({ inst: false, lever: 10 })).t, 80 / 24, 1e-9);
  near(ocr(pick * 5, s, set({ inst: false, lever: 10, curve: 'VI' })).t, 13.5 / 4, 1e-9);
  near(ocr(pick * 5, s, set({ inst: false, lever: 10, curve: 'NI' })).t, .14 / (5 ** .02 - 1), 1e-9);
  near(ocr(pick * 5, s, set({ inst: false, lever: 10, curve: 'DT' })).t, 2, 1e-9);
  assert.equal(ocr(pick * 30, s, set({ inst: false, lever: 10 })).t, ocr(pick * 20, s, set({ inst: false, lever: 10 })).t);
  assert.equal(ocr(pick, s, set()).t, Infinity);
  assert.equal(ocr(pick * 20, s, set({ inst: false, lever: 1 })).t, .05);
  const edge = s.ct / 5 * s.inst;                                   // 瞬時 800A
  assert.equal(ocr(edge, s, set({ lever: 10 })).by, '瞬時'); assert.equal(ocr(edge - 1, s, set({ lever: 10 })).by, '限時');
  assert.deepEqual([subT(359), subT(360), subT(719), subT(720)], [Infinity, .5, .5, .2]);
});
test('協調の境目：需要家の遮断が0.18秒より早いときだけ1軒で済む', () => {
  for (let lever = 1; lever <= 10; lever++) {
    const { g, names } = run({ inst: false, lever }, 1), ok = ocr(shortI(.8).I, SITES[1], set({ inst: false, lever })).t + SYS.cb < .18;
    assert.equal(names.includes('feeder'), !ok, 'レバー' + lever); assert.equal(g.outage(), 1);
  }
  for (let k = 1; k <= 6; k++) assert.deepEqual(run({}, k).names, ['fault', 'cust', 'done']);
});
test('SOGあり：停電中にPASが開き、再送電が成功する', () => {
  const { g, names } = run({ inst: false, lever: 10, curve: 'VI' }, 5);
  assert.deepEqual(names, ['fault', 'feeder', 'pas', 'reclose', 'sw', 'sw', 'done']);
  assert.equal(g.outage(), 1); assert.equal(g.c[5].pas, false);
});
test('SOGなし：再送電で再び遮断し、事故区間だけが残る', () => {
  for (const [k, homes] of [[1, 640], [5, 510], [6, 320]]) {
    const { g, log } = run({ inst: false, lever: 10, curve: 'VI', sog: false }, k);
    assert.equal(g.outage(), homes + 1); assert.equal(log.filter(x => x[0] === 'feeder').length, 2);
    const re = log.find(x => x[0] === 'reclose'), f = log.find(x => x[0] === 'feeder'); near(re[1] - f[1], 60, .11);
    assert.equal(g.tie, SITES[k].s < 2);
    g.isolate(k); for (let i = 0; g.busy && i < 9000; i++) g.step(1 / 60); assert.equal(g.outage(), 1);
    g.repair(k); assert.equal(g.outage(), 0); assert.equal(g.tie, false);
  }
});
test('電柱と送電線の事故は、自動で全部戻る', () => {
  assert.equal(run({}, 'pole').g.outage(), 0);
  const { g, log } = run({}, 'line'); assert.equal(Math.max(...log.map(x => x[2])), HOMES.reduce((a, b) => a + b) + 6);
  assert.equal(g.outage(), 0); assert.deepEqual(g.rx, [false, true]);
});
test('地絡：電圧は下がらず、方向性がないと長いケーブルの需要家だけがもらい動作する', () => {
  near(3 * 2 * Math.PI * 50 * .32e-6 * SYS.E, SYS.Ic, .001);        // 0.32µF/km → 1.149A/km
  const a = run({ kind: 'ground', dir: false }, 1), b = run({ kind: 'ground' }, 1);
  assert.equal(a.g.last.dip, 1); assert.equal(a.g.outage(), 2); assert.equal(a.g.lit(2), false); assert.equal(b.g.outage(), 1);
  assert.equal(run({ kind: 'ground', sog: false }, 3).g.outage(), 261);
});
test('波形：遮断は電流の零点で起き、その後の事故電流は流れない', () => {
  const g = new Grid(); g.set.inst = false; g.set.lever = 10; const s = SITES[2]; g.begin({ k: 2, f: s.f, s: s.s, km: s.km, kind: 'short' });
  const w = makeWave(g.flt), at = t => Math.round((t - w.t0) / (w.t1 - w.t0) * (w.n - 1));
  for (const i of w.i) { assert.ok(i.slice(at(.29)).every(v => v === 0)); assert.ok(Math.max(...i) > g.flt.I * 1.3); }
});
