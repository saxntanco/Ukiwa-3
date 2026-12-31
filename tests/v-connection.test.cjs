const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'v-connection-60.html'), 'utf8');
const js = html.slice(html.indexOf('{ // VT2台のV結線で120°が出る理由'));

test('V結線の120°：つなぎ方ごとのT-R間の電圧と、3つの和', () => {
  const TP = new Function('H', 'return ' + js.match(/const TP=(\{[^}]+\})/)[1])(Math.sqrt(3) / 2);
  const deg = p => (Math.atan2(p[1], p[0]) * 180 / Math.PI + 360) % 360, V = p => Math.hypot(...p) * 110;
  for (const [k, tr, lag] of [['n', 110, 120], ['r', 190.5, 300], ['o', 220, 0]]) {
    const T = TP[k], rs = [1, 0], st = [-T[0], -T[1]], gap = [T[0] - 1, T[1]];
    assert.ok(Math.abs(V(st) - 110) < 1e-6, k); assert.equal(+V(gap).toFixed(1), tr, k); assert.equal(Math.round(deg(st)) % 360, lag, k);
    for (const i of [0, 1]) assert.ok(Math.abs(rs[i] + st[i] + gap[i]) < 1e-9, '一周すると0');
  }
  assert.equal(Math.round(deg([TP.n[0] - 1, TP.n[1]])), 240, '正しいつなぎ方ではT-Rも120°おき');
});
test('V結線の120°：6つの段階と、入口・測るときの注意がある', () => {
  assert.equal((js.match(/^ \['[①-⑥] /gm) || []).length, 6);
  assert.ok(html.includes('href="#vt120"') && html.includes('id="vt120"')); assert.match(html, /短絡させない/);
  const ids = [...html.matchAll(/ id="([\w-]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length, 'idの重なり');
});
