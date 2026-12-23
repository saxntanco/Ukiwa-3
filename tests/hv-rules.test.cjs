// 360°図鑑：機器ごとの「いじる」の決まりごと（電気の筋が通っているか）
const test = require('node:test');
const assert = require('node:assert/strict');
global.window = global.window || {};
['ds-3d', 'lbs-pf-3d', 'vcs-3d', 'pas-vtla-model', 'ct-3d', 'zct-3d', 'vt-3d', 'evt-3d', 'tr-3d', 'scott-3d', 'sc-3d', 'sr-3d', 'la-3d'].forEach(f => require('../' + f + '.js'));
const M = global.window.HV_MODELS, clone = o => JSON.parse(JSON.stringify(o));
const init = m => Object.assign({}, clone(m.initial || {}), clone(m.ops.init || {}));
const mk = m => (...a) => {
  const L = init(m); let r = {};
  a.forEach(k => { const o = m.ops.list.find(q => q.id === k); assert.ok(o, k); r = o.do(L) || {}; (r.seq || []).forEach(e => Object.assign(L, e.st || {})); });
  return { L, r, rd: Object.fromEntries(m.ops.read(L).map(x => [x[0], String(x[1])])) };
};
const tickUntil = (m, x) => { const V = clone(x.L); for (let i = 0; i < 4000; i++) { const r = m.ops.tick(x.L, V, 0.05, false); if (r && r.seq) return r; } return null; };

test('DS：電流を切れない・検電と接地の順番', () => {
  const run = mk(M.ds); let x;
  x = run('open'); assert.equal(x.r.s, 'ng', '負荷電流のまま開く'); assert.equal(x.L.oU, 1); assert.match(x.r.x, /欠相/);
  x = run('vcb', 'open', 'open', 'open'); assert.notEqual(x.r.s, 'ng');
  x = run('vcb', 'open', 'open', 'open', 'test', 'gnd'); assert.equal(x.L.gnd, true); assert.equal(x.L.bus, true);
  x = run('gnd'); assert.equal(x.r.s, 'ng', '検電せずに充電中へ接地'); assert.equal(x.L.bus, false);
  x = run('vcb', 'open', 'open', 'open', 'gnd', 'close'); assert.equal(x.r.s, 'ng'); assert.equal(x.L.bus, false);
  x = run('half'); assert.equal(x.r.s, 'ng'); assert.equal(x.L.rU, true);
  x = run('vcb', 'open', 'vcb', 'close'); assert.equal(x.r.s, 'ng', '負荷電流の投入');
});

test('LBS・PF：2相短絡で1相溶断、ストライカで3相が開く', () => {
  const run = mk(M.lbs); let x;
  x = run('off'); assert.equal(x.L.mo, 1); assert.equal(x.L.ao, 1); assert.equal(x.L.arc, 0);
  x = run('shortf'); assert.equal(x.L.bV, true); assert.equal(x.L.bU, false); assert.equal(x.L.dU, true, '溶断しなかった相も劣化のおそれ'); assert.equal(x.L.mo, 1); assert.equal(x.L.fault, false);
  x = run('shortf', 'on'); assert.equal(x.L.mo, 1); assert.equal(x.r.s, 'warn');
  x = run('shortf', 'shortf', 'fuse3', 'on'); assert.equal(x.L.mo, 0);
  x = run('stuckf', 'shortf'); assert.equal(x.r.s, 'ng'); assert.equal(x.L.mo, 0, '引外し機構の固着で欠相運転');
  x = run('fuse3'); assert.equal(x.r.s, 'ng', '入のまま交換しない');
});

test('VCS：ラッチ式と常時励磁式・LS2・投入コイル焼損', () => {
  const m = M.vcs, run = mk(m); let x;
  x = run('on'); assert.equal(x.L.closed, 1); assert.equal(x.L.ccCur, false);
  x = run('on', 'power', 'off'); assert.equal(x.L.closed, 1); assert.equal(x.r.s, 'ng');
  x = run('on', 'power', 'trip'); assert.equal(x.L.closed, 0, '手動引外しなら切れる');
  x = run('on', 'bus', 'bus'); assert.equal(x.L.closed, 1); assert.equal(x.L.run, true, 'ラッチ式は復電で再始動');
  x = run('typ', 'on', 'bus', 'bus'); assert.equal(x.L.closed, 0); assert.equal(x.L.run, false, '常時励磁式は停電で開く');
  x = run('on', 'shortf'); assert.equal(x.L.blown, 'V'); assert.equal(x.L.closed, 0);
  x = run('on', 'ls2f', 'shortf'); assert.equal(x.L.closed, 1, 'LS2が働かないと欠相のまま'); assert.equal(x.r.s, 'ng');
  x = run('on', 'shortf', 'fusex'); assert.equal(x.L.blown, 'V', '接続位置では交換しない');
  x = run('ls1f', 'on'); assert.equal(x.L.ccCur, true); const ev = tickUntil(m, x); assert.ok(ev); ev.seq.forEach(e => Object.assign(x.L, e.st || {})); assert.equal(x.L.ccDead, true);
});

test('PAS：SOG・Vc端子・耐圧試験のつかみ忘れ', () => {
  const run = mk(M.pas); let x;
  x = run('gf'); assert.equal(x.L.on, 0); assert.equal(x.L.feeder, true);
  x = run('sc'); assert.equal(x.L.on, 0); assert.equal(x.L.feeder, true, '無電圧で開き、再送電で近所はもどる');
  x = run('vcgnd', 'gf'); assert.equal(x.L.feeder, false, '波及事故');
  x = run('lockf', 'sc'); assert.equal(x.L.feeder, false); assert.equal(x.r.s, 'ng');
  x = run('handle', 'test', 'ac'); assert.equal(x.r.s, 'ok');
  x = run('handle', 'test', 'miss', 'ac'); assert.equal(x.L.miss, 'U'); assert.equal(x.L.vtHot, true, 'VTはU–W間');
  x = run('handle', 'test', 'miss', 'miss', 'ac'); assert.equal(x.L.miss, 'V'); assert.equal(x.L.vtHot, false);
  x = run('test', 'ac'); assert.equal(x.r.s, 'warn', 'PAS入なら電源側まで充電');
  x = run('handle', 'test', 'dc'); assert.equal(x.L.laHurt, true);
});

test('CT：二次開放・試験端子・極性・耐圧試験', () => {
  const run = mk(M.ct); let x;
  x = run('meter'); assert.equal(x.L.vhigh, true, '短絡せずに計器を外すと二次開放'); assert.equal(x.r.s, 'ng');
  x = run('ctt', 'meter'); assert.equal(x.L.vhigh, false); assert.equal(x.L.im, false);
  x = run('ctt', 'openf'); assert.equal(x.L.vhigh, true, 'CTTよりCT側で開くと防げない');
  x = run('power', 'openf'); assert.equal(x.L.vhigh, false);
  x = run('revf'); assert.equal(x.L.rev, true); assert.equal(x.r.s, 'warn');
  x = run('test'); assert.equal(x.L.test, false, '送電中は結線しない');
  x = run('power', 'test', 'apply'); assert.equal(x.L.apply, true); assert.notEqual(x.r.s, 'ng');
  x = run('power', 'test', 'klf', 'apply'); assert.equal(x.r.s, 'ng');
});

test('ZCT：3線の和・構内と構外の地絡・シールド接地線', () => {
  const run = mk(M.zct); let x;
  x = run('unb'); assert.equal(x.L.ry, false, '不平衡でも合計は0');
  x = run('gf'); assert.equal(x.L.ry, true); assert.equal(x.L.live, false);
  x = run('shf', 'gf'); assert.equal(x.L.ry, false, 'シールド接地線の処理で打ち消し合う');
  x = run('sf'); assert.equal(x.L.ry, false, '構外の地絡では方向性継電器は動かない');
  x = run('onef'); assert.equal(x.L.ry, true); x = run('cur', 'onef'); assert.equal(x.L.ry, false);
  x = run('kt'); assert.equal(x.L.ry, true);
});

test('VT：耐圧試験の結線（U–V短絡を忘れたとき）', () => {
  const run = mk(M.vt); let x;
  x = run('load', 'ss'); assert.equal(x.L.sfb, true); assert.equal(x.L.sic, false);
  x = run('sfo', 'ss'); assert.equal(x.L.sic, true); assert.equal(x.r.s, 'ng');
  x = run('live', 'lead', 'uv', 's2', 'tv'); assert.equal(x.r.s, 'ok');
  x = run('live', 'lead', 's2', 'vg', 'tv'); assert.equal(x.r.s, 'ng');
  x = run('live', 'lead', 'uv', 'vg', 'tv'); assert.equal(x.L.tv, false, '試験器の出力が大地へ短絡');
  x = run('live', 'pull', 'probe'); assert.equal(x.L.probe, 0);
});

test('EVT：零相電圧と逆加圧', () => {
  const run = mk(M.evt); let x;
  x = run('live', 'sgnd', 'back'); assert.equal(x.r.s, 'ng');
  x = run('live', 'back'); assert.match(x.r.x + JSON.stringify(x.rd), /3,810/);
  x = run('fault'); assert.match(JSON.stringify(x.rd), /190/);
  x = run('egf', 'fault'); assert.doesNotMatch(JSON.stringify(x.rd), /190 ?V/, 'Eの接地外れで検出できない');
});

test('TR：負荷・タップ・B種接地', () => {
  const run = mk(M.tr); let x;
  x = run('up', 'up'); assert.equal(x.L.load, 100); assert.equal(x.rd['一次電流'], '約8.75A'); assert.equal(x.rd['二次電流'], '約275A');
  x = run('up', 'up', 'up'); assert.equal(x.r.s, 'ng');
  x = run('tapU'); assert.equal(x.L.tap, 1); assert.equal(x.r.s, 'ng', '通電中はタップを回さない');
  x = run('hv', 'tapU', 'hv'); assert.equal(x.rd['二次電圧'], '約215V');
  x = run('vin', 'hv', 'tapU', 'hv'); assert.equal(x.rd['二次電圧'], '約210V');
  x = run('bg'); assert.equal(x.L.bg, true, '通電中はB種接地線を外さない');
  x = run('mix'); assert.equal(x.L.trip, '地絡'); x = run('bcut', 'mix'); assert.equal(x.L.trip, ''); assert.equal(x.r.s, 'ng');
  x = run('short', 'hv', 'hv'); assert.equal(x.L.trip, '内部故障');
});

test('スコット：両座の負荷とR・S・Tの電流', () => {
  const run = mk(M.scott); let x;
  x = run('a', 'a', 'b', 'b'); assert.equal(x.rd['R線'], '11.55A'); assert.equal(x.rd['S線'], '11.55A'); assert.equal(x.rd['三相側'], '平衡');
  x = run('a', 'a'); assert.equal(x.rd['R線'], '0A'); assert.equal(x.rd['S線'], '10.00A');
  x = run('b', 'b'); assert.equal(x.rd['R線'], '11.55A'); assert.equal(x.rd['S線'], '5.77A');
  x = run('a', 'a', 'a'); assert.equal(x.L.a, 0, '0台にもどる');
  x = run('par'); assert.equal(x.r.s, 'ng');
});

test('SC：残留電荷・放電・保安装置', () => {
  const run = mk(M.sc); let x;
  x = run('sw'); assert.equal(x.L.closed, false); assert.equal(x.L.q, 1);
  x = run('sw', 'touch'); assert.equal(x.r.s, 'ng');
  x = run('sw', 'wait'); assert.ok(x.L.q < 0.01); assert.equal(x.L.mins, 5);
  x = run('sw', 'sw'); assert.equal(x.r.s, 'ng', '電荷が残ったまま再投入');
  x = run('sw', 'wait', 'gnd', 'sw'); assert.equal(x.L.closed, false);
  x = run('resf', 'sw', 'wait'); assert.ok(x.L.q > 0.5); assert.equal(x.r.s, 'ng');
  x = run('fault'); assert.equal(x.L.guard, true); assert.equal(x.L.bulge, 1);
  x = run('fault', 'sw', 'wait', 'gnd', 'gnd', 'ir'); assert.equal(x.r.s, 'warn');
});

test('SR：第5調波・温度センサ・6%と13%の混在', () => {
  const run = mk(M.sr); let x;
  x = run('harm'); assert.equal(x.L.closed, false); assert.equal(x.L.tempOn, true); assert.equal(x.L.burn, false);
  x = run('wire', 'harm'); assert.equal(x.L.burn, true); assert.equal(x.r.s, 'ng');
  x = run('harm', 'cb'); assert.equal(x.L.closed, false);
  x = run('cb', 'mix', 'cb'); assert.equal(x.r.s, 'ng');
  x = run('mix'); assert.equal(x.L.mix, 0, '運転中は組み合わせを変えない');
});

test('LA：接地線・劣化・耐圧試験の前の切り離し', () => {
  const run = mk(M.la); let x;
  x = run('surge'); assert.equal(x.L.eqpDmg, false); assert.equal(x.L.follow, false); assert.equal(x.L.live, true);
  x = run('gndf', 'surge'); assert.equal(x.L.eqpDmg, true);
  x = run('deg', 'surge'); assert.equal(x.L.broken, true); assert.equal(x.L.live, false);
  x = run('ds', 'surge'); assert.equal(x.L.eqpDmg, true);
  x = run('pwr', 'test'); assert.equal(x.r.s, 'ng'); assert.equal(x.L.test, false);
  x = run('pwr', 'ds', 'test'); assert.equal(x.L.test, true);
});
