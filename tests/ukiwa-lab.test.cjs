const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('ukiwa-lab.html'), js = read('ukiwa-lab.js'), css = read('ukiwa-lab.css');

test('動きに使う部品がページにそろっている', () => {
  const ids = new Set([...js.matchAll(/\$\('([\w]+)'\)/g)].map(m => m[1]).concat('setupPanel', 'loginPanel', 'deniedPanel', 'appPanel'));
  for (const id of ids) assert.ok(html.includes(`id="${id}"`), id);
  for (const t of ['learning', 'field', 'question']) assert.ok(html.includes(`data-template="${t}"`) && js.includes(`${t}: '`), t);
});
test('本人確認と記事の保存先は前のまま', () => {
  for (const s of ["cfg.ownerEmailHash", "'users', user.uid, 'articles'", "orderBy('updatedAt', 'desc')", 'browserLocalPersistence', 'serverTimestamp()', 'confirm(\'この記事を削除しますか？\')']) assert.ok(js.includes(s), s);
  assert.ok(html.indexOf('ukiwa-lab-config.js') < html.indexOf('ukiwa-lab.js?'));
  assert.ok(!/innerHTML/.test(js), '記事の文字をそのままHTMLにしない');
});
test('絵と書体がある・検索よけが付いている', () => {
  for (const f of ['lab-out', 'lab-out-sp', 'lab-in']) { assert.ok(html.includes(`assets/lab/${f}.webp`)); assert.ok(fs.statSync(path.join(root, `assets/lab/${f}.webp`)).size > 20000); }
  assert.ok(html.includes('noindex,nofollow'));
  const chars = new Set(read('assets/fonts/zenmaru-home-chars.txt') + read('assets/fonts/zenmaru-rooms-chars.txt'));
  const round = [...html.matchAll(/<(h1|button)[^>]*>([^<]+)</g)].map(m => m[2]).join('') + [...html.matchAll(/<option>([^<]+)/g)].map(m => m[1].replace(/^\S+\s/, '')).join('') + 'すべて編集';
  assert.deepEqual([...new Set(round)].filter(c => c.charCodeAt(0) > 0x7f && !chars.has(c)), []);
  assert.ok(css.includes('prefers-reduced-motion'));
});
test('トップにラボの名前が出ていない', () => { for (const f of ['index.html', 'home-island.js', 'home-island.css', 'content-guide-data.js']) assert.ok(!/うきわラボ|UKIWA LAB|ukiwa-lab\.html/.test(read(f)), f); });
test('入り方の合図や個人の連絡先を、公開ファイルに出さない', () => {
  assert.ok(!/createElement|textContent|role/.test(read('ukiwa-lab-entry.js')));
  assert.ok(!/@gmail\.com|長押し/.test(read('UKIWA-LAB-SETUP.md')));
});
