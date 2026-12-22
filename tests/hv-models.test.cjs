const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.window = global.window || {};
const files = ['vcb-model', 'ds-3d', 'lbs-pf-3d', 'vcs-3d', 'ct-3d', 'vt-3d', 'evt-3d', 'zct-3d', 'tr-3d', 'sc-3d', 'sr-3d', 'la-3d', 'scott-3d', 'pas-vtla-model'];
files.forEach(f => require('../' + f + '.js'));
const M = global.window.HV_MODELS;
const clone = o => JSON.parse(JSON.stringify(o));
const init = m => Object.assign({}, clone(m.initial || {}), clone(m.ops.init || {}));
// 画面と同じ順で状態を進める（seq の st を重ねる）
function press(m, L, id) {
  const o = m.ops.list.find(q => q.id === id); assert.ok(o, m.title + ' ' + id);
  const r = o.do(L) || {}; const before = clone(L); (r.seq || []).forEach(e => Object.assign(L, e.st || {}));
  return { r, before };
}
function rnd(seed) { let s = seed; return () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; }

for (const [id, m] of Object.entries(M)) {
  test(`${m.title}：部品の説明がそろっている`, () => {
    assert.deepEqual(new Set(m.partOrder), new Set(Object.keys(m.parts)), '一覧と部品が一致');
    for (const [k, p] of Object.entries(m.parts)) {
      assert.ok(p.name && p.role && ['doc', 'simp', 'unk'].includes(p.ev) && p.note, id + ' ' + k);
      (p.links || []).forEach(q => assert.ok(m.parts[q], `${id} ${k} → ${q}`));
    }
    (m.labels || []).forEach(l => l.part && assert.ok(m.parts[l.part], l.part));
  });
  if (!m.ops) continue;
  test(`${m.title}：どの順でいじっても、結果と説明が出る`, () => {
    m.ops.list.forEach(o => { assert.ok(o.id && o.t && typeof o.do === 'function'); if (o.part) assert.ok(m.parts[o.part], o.part); });
    (m.ops.tries || []).forEach(t => { const L = Object.assign(init(m), t.set || {}); t.ops.forEach(k => press(m, L, k)); });
    for (let seed = 1; seed <= 40; seed++) {
      const R = rnd(seed * 7919), L = init(m);
      for (let i = 0; i < 60; i++) {
        const can = m.ops.list.filter(o => !o.show || o.show(L)); assert.ok(can.length);
        const o = can[Math.floor(R() * can.length)], { r } = press(m, L, o.id);
        assert.ok(r.t, `${id} ${o.id}：結果の見出し`); assert.ok(['ok', 'warn', 'ng', undefined].includes(r.s));
        (r.seq || []).forEach(e => { if (e.p) assert.ok(m.parts[e.p], `${id} ${o.id} ${e.p}`); if (e.t) assert.ok(e.t.length < 62, e.t); });
        const text = JSON.stringify(r); assert.ok(!/undefined|NaN/.test(text), text);
        m.ops.read(L).forEach(x => assert.ok(x[0] && x[1] !== undefined && !/undefined|NaN/.test(String(x[1])), JSON.stringify(x)));
        if (m.ops.check) m.ops.check(L);
      }
    }
  });
}

test('VCB：操作の決まりごと', () => {
  const m = M.vcb, run = (...a) => { const L = init(m); let r; a.forEach(k => { r = press(m, L, k).r; }); return { L, r }; };
  let x = run('on'); assert.equal(x.L.closed, 1); assert.equal(x.L.aux, 1); assert.equal(x.L.load, true); assert.equal(x.L.rot % 2, 1);
  x = run('on', 'draw'); assert.equal(x.L.pos, 0, '入のままでは引き出せない'); assert.equal(x.r.s, 'ng');
  x = run('on', 'off', 'draw'); assert.equal(x.L.pos, 1); x = run('on', 'off', 'draw', 'on'); assert.equal(x.L.load, false, '断路位置では主回路に流れない');
  x = run('on', 'trip67'); assert.equal(x.L.closed, 0); assert.equal(x.L.tcCur, false); assert.equal(x.L.rot % 2, 0, '引外したあとに蓄勢する');
  x = run('on', 'linkf', 'trip67'); assert.equal(x.L.closed, 0); assert.equal(x.L.aux, 1); assert.equal(x.L.stuck, true); assert.equal(x.L.tcCur, true);
  x = run('on', 'power', 'trip67'); assert.equal(x.L.closed, 1, '操作電源がないと引外せない'); x = run('on', 'power', 'off'); assert.equal(x.L.closed, 0, 'レバーでは切れる'); assert.equal(x.L.rot % 2, 1);
  x = run('on', 'power', 'off', 'on'); assert.equal(x.L.closed, 0, '放勢のままでは入らない'); x = run('on', 'power', 'off', 'crank', 'on'); assert.equal(x.L.closed, 1);
  x = run('on', 'power', 'shortf'); assert.equal(x.L.fault, true); assert.equal(x.L.closed, 1); assert.equal(x.r.s, 'ng');
  x = run('shortf', 'cs1'); assert.equal(x.L.closed, 0); assert.equal(x.L.fault, false); assert.equal(x.L.short, true);
  const n0 = init(m).n; x = run('shortf', 'hold'); assert.equal(x.L.n - n0, 1, '52Xがあれば1回で止まる'); x = run('shortf', 'x52f', 'hold'); assert.equal(x.L.n - n0, 3, '52Xがないとくり返す'); assert.equal(x.L.closed, 0);
  x = run('on', 'vacf', 'trip67'); assert.equal(x.L.arcStay, true); assert.equal(x.L.load, true); x = run('on', 'vacf', 'trip67', 'bus'); assert.equal(x.L.arcStay, false); assert.equal(x.L.load, false);
  // 焼損：流れ続けると焼け、以後は電気で引外せない
  x = run('on', 'linkf', 'trip67'); const V = clone(x.L); let ev; for (let i = 0; i < 2000 && !ev; i++) { const r = m.ops.tick(x.L, V, 0.05, false); if (r && r.seq) ev = r; } assert.ok(ev); ev.seq.forEach(e => Object.assign(x.L, e.st)); assert.equal(x.L.tcDead, true);
});
test('360°図鑑のページは、エンジン・スタイル・three.js の組がそろっている', () => {
  const root = path.join(__dirname, '..');
  for (const f of fs.readdirSync(root).filter(f => /-3d\.html$/.test(f))) { const h = fs.readFileSync(path.join(root, f), 'utf8'), n = [/assets\/three\/three\.min\.js/, /hv-studio\.js/, /hv-studio\.css/].map(r => r.test(h)), o = /hv3d\.(js|css)/.test(h); assert.ok(n.every(Boolean) !== o && (n.every(Boolean) || !n.some(Boolean)), f); }
});
