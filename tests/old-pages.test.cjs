const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, '404.html'), 'utf8'), code = html.match(/<script>(\/\* 消した古い[\s\S]*?)<\/script>/)[1];
const go = (name, search = '', hash = '') => { let to = null; vm.runInNewContext(code, { location: { pathname: '/Ukiwa-3/' + encodeURIComponent(name), search, hash, replace: u => { to = u; } }, decodeURIComponent, Map }); return to; };
const old = [...code.matchAll(/\['([^']+)','([^']+)'\]/g)].map(m => [m[1], m[2]]);

test('消した古いページ：ファイルはなく、404から今あるページへ送られる', () => {
  assert.equal(old.length, 8);
  for (const [from, to] of old) { assert.ok(!fs.existsSync(path.join(root, from + '.html')), from); assert.ok(fs.existsSync(path.join(root, to + '.html')), to); assert.equal(go(from + '.html'), `/Ukiwa-3/${to}.html`); }
  assert.equal(go('protective-relay (1).html', '?q=MDG-A3', '#top'), '/Ukiwa-3/protective-relay.html?q=MDG-A3#top');
  for (const n of ['nai-page.html', 'index.html', '', '公開前チェック.html']) assert.equal(go(n), null, n);
});
test('「(1)」のついた写しのページが、また増えていない', () => { assert.deepEqual(fs.readdirSync(root).filter(f => /\(\d+\)\.html$/.test(f)), []); });
