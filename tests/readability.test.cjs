const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const pages = fs.readdirSync(root).filter(f => f.endsWith('.html') && read(f).includes('class="siteBar'));
const finder = ['protective-relay.html', 'measuring-instruments.html', 'test-measurement.html', 'glossary.html'];

test('上の帯：どのページも同じ形で1つだけ。関連ページの行き先がある', () => {
  assert.ok(pages.length >= 76, String(pages.length));
  for (const f of pages) {
    const s = read(f); assert.equal(s.split('class="siteBar').length, 2, f); assert.ok(s.includes('site-bar.css?v='), f);
    assert.match(s, /<a class="sbHome" href="index\.html">/, f); assert.ok(s.includes('<div class="sbTools"></div>'), f);
    const up = s.match(/<nav class="siteUp[^>]*>(.*?)<\/nav>/s);
    for (const m of (up ? up[1] : '').matchAll(/href="([^"#?]+)/g)) assert.ok(fs.existsSync(path.join(root, m[1])), f + ' → ' + m[1]);
  }
});
test('探す・用語のボタンは、上の帯の中に入る', () => { assert.ok(read('content-guide.js').includes(".siteBar .sbTools")); assert.ok(read('term-help.js').includes('.siteBar .sbTools')); });
test('探すページ：文字は12.5px以上、押す所は44px以上、動きに使う部品がそろう', () => {
  const css = read('finder.css'); for (const m of css.matchAll(/font-size:([\d.]+)px/g)) assert.ok(+m[1] >= 12.5, m[0]);
  for (const f of finder) {
    const s = read(f), body = s.slice(s.indexOf('<body')); assert.ok(body.startsWith('<body class="finder">'), f); assert.ok(s.includes('finder.css?v='), f);
    const ids = new Set([...body.matchAll(/id="([\w-]+)"/g)].map(m => m[1])); for (const m of body.matchAll(/\$\('#([\w-]+)'\)/g)) assert.ok(ids.has(m[1]), f + ' #' + m[1]);
    assert.ok(!/font-size:(?:[1-9]|1[01])(?:\.\d+)?px/.test(body), f);
  }
});
test('探すページ：最初に出すのは少しだけ。安全の前提は全文が残っている', () => {
  assert.ok(read('protective-relay.html').includes('PAGE_SIZE=12')); assert.ok(read('glossary.html').includes('PAGE=20'));
  for (const w of ['無電圧確認', '放電', '誤投入防止', '復旧確認を省略できる操作手順としては使用しないでください']) assert.ok(read('measuring-instruments.html').includes(w), w);
  for (const w of ['停復電', '整定変更', '操作票', 'このページだけを根拠に実操作しないでください']) assert.ok(read('test-measurement.html').includes(w), w);
  assert.ok(read('protective-relay.html').includes('絶縁監視の試験は人工地絡'));
});
test('名前：メニュー・検索・ページの題名がそろっている', () => {
  const home = read('index.html'), js = read('home-island.js'), data = read('content-guide-data.js');
  for (const [f, n] of [['relay-judge-range.html', 'リレーの良否を計算'], ['relay-anchoko.html', 'リレー試験のアンチョコ'], ['protective-relay.html', '継電器を型式で調べる'], ['measuring-instruments.html', '測定器を型式で調べる'], ['test-measurement.html', '試験のやり方を調べる'], ['ac-withstand-test-simulator.html', '耐圧の充電電流を計算'], ['glossary.html', '用語を引く']]) {
    assert.ok(home.includes(`<a href="${f}"><span><b>${n}</b>`), 'メニュー ' + n); assert.ok(js.includes(`['${n}'`), '札 ' + n); assert.ok(data.includes(`"title": "${n}`), '検索 ' + n); assert.ok(read(f).includes(`<h1>${n}`), '題名 ' + n);
  }
});
