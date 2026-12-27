const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), size = f => fs.statSync(path.join(root, f)).size;
const css = read('home-island.css'), index = read('index.html');

test('絵：AVIFがあり、WebPより小さく、対応しない端末にはWebPが残っている', () => {
  for (const f of ['ukiwa-island-day', 'ukiwa-island-sunset', 'ukiwa-island-night', 'assets/home/float-under', 'assets/home/float-under-sunset', 'assets/home/float-under-night']) {
    assert.equal(fs.readFileSync(path.join(root, f + '.avif')).toString('latin1', 4, 12), 'ftypavif', f); assert.ok(size(f + '.avif') < size(f + '.webp') * .8, f);
    const plain = css.indexOf(`background-image:url("${f}.webp`), set = css.indexOf(`image-set(url("${f}.avif`); assert.ok(plain > 0 && set > plain, f);
  }
  const pages = read('island-pages.css'); for (const n of ['sunset', 'night']) assert.ok(pages.indexOf(`image-set(url("ukiwa-island-${n}.avif")`) > pages.indexOf(`url('ukiwa-island-${n}.webp')`), n);
});
test('ロゴ：トップは小さいWebPを使う', () => { assert.ok(index.includes('<img src="assets/home/logo.webp"')); assert.ok(size('assets/home/logo.webp') < 8000); });
test('日誌：トップで全文を読む所は1か所だけで、更新欄が近づくまで読まない', () => {
  const all = index + read('home-island.js') + read('home-search.js'); assert.equal((all.match(/fetch\([^)]*pukapuka-diary/g) || []).length, 1);
  assert.ok(index.includes("window.UkiwaFind.diaryPage()")); assert.ok(index.includes("document.addEventListener('DOMContentLoaded', wait, { once: true })")); assert.ok(read('home-island.js').includes('F.diaryPage()'));
});
test('用語：後回しにするのはトップだけ。ほかのページは今までどおりすぐ読む', () => {
  const late = fs.readdirSync(root).filter(f => f.endsWith('.html') && /<html[^>]*data-late-terms/.test(read(f))); assert.deepEqual(late, ['index.html']);
  const v = f => read(f).match(/glossary-data\.js\?v=(\w+)/)[1]; assert.equal(v('home-island.js'), v('term-help.js'));
});
