const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('index.html'), js = read('home-island.js');
const exists = href => fs.existsSync(path.join(root, href.split(/[?#]/)[0]));

test('札と行き先：9か所、行き先のページがすべてある', () => {
  const block = js.slice(js.indexOf('const PLACES'), js.indexOf('const DAILY'));
  assert.equal([...block.matchAll(/^    \['/gm)].length, 9);
  const links = [...js.slice(js.indexOf('const PLACES'), js.indexOf('const isle')).matchAll(/'([\w-]+\.html(?:#[\w-]+)?)'/g)].map(m => m[1]);
  assert.ok(links.length > 40); for (const l of links) assert.ok(exists(l), l);
  for (const m of js.matchAll(/'(assets\/home\/[^']+)'/g)) assert.ok(exists(m[1]), m[1]);
});
test('ぜんぶのメニュー：22個、札からも全部行ける', () => {
  const menu = html.slice(html.indexOf('id="categories"'), html.indexOf('class="lower"'));
  const links = [...menu.matchAll(/<a href="([^"]+)"/g)].map(m => m[1]);
  assert.equal(links.length, 22); for (const l of links) { assert.ok(exists(l), l); assert.ok(js.includes(`'${l}'`), '札にない: ' + l); }
  for (const id of ['quick-menu', 'zukan-menu', 'work-menu', 'learn-menu', 'updates', 'field-notes', 'search', 'sceneSelect']) assert.ok(html.includes(`id="${id}"`), id);
});
test('更新情報：静的な一覧と BASE_UPDATES の先頭がそろっている', () => {
  const still = [...html.slice(html.indexOf('id="updatesList"'), html.indexOf('</div>', html.indexOf('id="updatesList"'))).matchAll(/<a href="([^"]+)"><time datetime="([^"]+)">[^<]*<\/time><b>([^<]*)<\/b>/g)].slice(0, 5).map(m => [m[2], m[3], m[1]]);
  const base = [...html.slice(html.indexOf('const BASE_UPDATES')).matchAll(/date:'([^']+)',title:'([^']+)',href:'([^']+)'/g)].slice(0, 5).map(m => m.slice(1, 4));
  assert.deepEqual(still, base);
});
test('隠れ家・BGM・天気などの部品を読み込んでいる', () => {
  for (const s of ['island-pages.js', 'island-bgm.js', 'island-secret.js', 'ukiwa-lab-entry.js', 'ukiwa-analytics.js', 'home-island.js']) assert.ok(html.includes(`src="${s}`), s);
  assert.ok(html.includes('class="characterFrame"')); assert.equal(html.match(/data-secret-ring/g).length, 2);
});
test('丸い書体に、札・見出し・メニューの文字がそろっている', () => {
  const chars = new Set(read('assets/fonts/zenmaru-home-chars.txt'));
  const text = (html.slice(html.indexOf('<header'), html.indexOf('id="updatesList"')) + html.slice(html.indexOf('id="field-notes"'), html.indexOf('<p class="notice"'))).replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '') + js.slice(js.indexOf('const PLACES'), js.indexOf('const isle'));
  assert.deepEqual([...new Set(text)].filter(c => !/[\s°]/.test(c) && !chars.has(c)), []);
});
test('ぷかぷか浮き輪：昼・夕・夜の絵と、水ぎわで切る型がそろっている', () => {
  const css = read('home-island.css');
  for (const layer of ['under', 'wet', 'ring']) for (const sky of ['', '-sunset', '-night']) { const f = `assets/home/float-${layer}${sky}.webp`; assert.ok(css.includes(f), f); assert.ok(exists(f), f); }
  for (const f of ['mask', 'foam']) { assert.ok(css.includes(`assets/home/float-${f}.webp`)); assert.ok(exists(`assets/home/float-${f}.webp`)); }
  for (const c of ['under', 'wet bob', 'dry', 'ring bob', 'foam', 'rip']) assert.ok(html.includes(`<i class="${c}">`), c);
});

test('場所の絵とアイテム絵（見本）：?mihon のときだけ。項目の数と絵の数が合い、ファイルがある', () => {
  const fs = require('node:fs'), path = require('node:path'), root = path.resolve(__dirname, '..'), js = fs.readFileSync(path.join(root, 'home-island.js'), 'utf8'), css = fs.readFileSync(path.join(root, 'home-island.css'), 'utf8');
  assert.match(js, /has\('mihon'\) \? \{ 3: \{ scene: 'taki', items: \['test', 'vt', 'pas', 'glove'\] \} \} : \{\}/);
  for (const f of ['test', 'vt', 'pas', 'glove']) assert.ok(fs.existsSync(path.join(root, 'assets/home/menu', f + '.webp')), f);
  for (const m of css.matchAll(/url\("(assets\/home\/menu\/[^"?]+)/g)) assert.ok(fs.existsSync(path.join(root, m[1])), m[1]);
  assert.ok(!fs.readFileSync(path.join(root, 'index.html'), 'utf8').includes('mihon'));
});
