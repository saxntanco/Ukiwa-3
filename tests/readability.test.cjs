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
test('名前：計算・解説のページも、メニューと題名が同じ', () => {
  const home = read('index.html'), island = read('home-island.js'), data = read('content-guide-data.js');
  for (const [f, n] of [['ct-calculator', 'CT比を選ぶ'], ['ocr-tap-calculator', 'OCRのタップを計算'], ['cable-size-simulator', '電線の太さを選ぶ'], ['vcb-inspection-guide', 'VCBを点検する'], ['instrument-calibration-guide', '計器を校正する'], ['ppe-withstand-guide', '防具の耐圧試験'], ['generator-rescue-island', '非常用発電機の試験'], ['withstand-connections', '耐圧試験のつなぎ方'], ['sequence-basics', 'リレーシーケンス'], ['equipment-map', '機器の図から探す'], ['relay-test-reference', '10型式の試験早見表'], ['v-connection-60', 'V結線60°のしくみ'], ['scott-transformer', '非常用発電機とスコット']]) {
    const s = read(f + '.html'); assert.ok(s.includes(`<h1>${n}</h1>`), '題名 ' + n); assert.ok(home.includes(`<a href="${f}.html"><span><b>${n}</b>`) || island.includes(`['${n}'`) || data.includes(`"title": "${n}`), 'メニューか検索 ' + n);
  }
});
test('道具のページ：復習カードと図は道具のあと。主役のボタンは塗りつぶし', () => {
  for (const f of ['learning-workbench.js', 'visual-learning.js']) assert.match(read(f), /ct-calculator\|cable-size-simulator\|ocr-tap-calculator\|relay-test-reference/);
  for (const f of ['ct-calculator.html', 'ocr-tap-calculator.html', 'cable-size-simulator.html', 'ac-withstand-test-simulator.html']) assert.match(read(f), /<style id="main-button">[^<]*background:#0a66a8/);
});
test('つなぎ方：上の機器選びから、全部の機器へ行ける。安全の前提は隠れない', () => {
  const s = read('withstand-connections.html'), nav = s.slice(s.indexOf('<nav class="which"'), s.indexOf('</nav>', s.indexOf('<nav class="which"')));
  const to = [...nav.matchAll(/href="#(\w+)"/g)].map(m => m[1]); assert.equal(to.length, 12); for (const id of to) assert.ok(s.includes(`id="${id}"`), id);
  assert.equal((s.match(/<details class="eq"/g) || []).length, 10); assert.ok(s.indexOf('停電・検電・放電・接地の措置') < s.indexOf('<nav class="which"')); assert.ok(s.includes('<div class="point warn"><b>作業の前に</b>'));
});
test('3Dのページ：題名のすぐ下に模型。説明と資料の範囲は消えていない', () => {
  const pages = fs.readdirSync(root).filter(f => /-3d\.html$/.test(f)); assert.equal(pages.length, 22);
  for (const f of pages) {
    const s = read(f), hero = s.indexOf('<section class="hero hero3d">'), root3 = s.indexOf('<div id="hvRoot">'), lead = s.indexOf('<p class="lead">'); assert.ok(hero > 0 && hero < root3 && root3 < lead, f);
    assert.ok(s.slice(hero, root3).replace(/<[^>]+>/g, '').trim().length < 70, '模型の前が長い ' + f); assert.equal((s.match(/<h1>/g) || []).length, 1, f);
    const about = s.slice(s.indexOf('<details class="hv-about">')); assert.match(about.slice(0, about.indexOf('</details>')), /おまかせ案内/, f);
    for (const id of [...s.slice(s.indexOf('class="guide-nav"'), s.indexOf('</nav>', s.indexOf('class="guide-nav"'))).matchAll(/href="#([\w-]+)"/g)].map(m => m[1])) assert.ok(s.includes(`id="${id}"`), f + ' #' + id);
  }
});
test('下の案内：トップ・探すページ・図鑑・発電機・404で、同じ5つが同じ順にならぶ', () => {
  for (const f of ['index.html', 'protective-relay.html', 'measuring-instruments.html', 'test-measurement.html', 'glossary.html', 'zukan.html', 'generator-rescue-island.html', '404.html']) {
    const s = read(f), m = s.match(/<nav class="(?:siteNav|mobileNav)" aria-label="下の案内">(.*?)<\/nav>/s); assert.ok(m, f);
    assert.equal(m[1].replace(/<[^>]+>/g, '|').replace(/\|+/g, ' ').trim(), 'ホーム 試験 測定器 継電器 図鑑', f);
    assert.deepEqual([...m[1].matchAll(/href="(?:\/Ukiwa-3\/)?([^"]*)"/g)].map(x => x[1] || 'index.html'), ['index.html', 'test-measurement.html', 'measuring-instruments.html', 'protective-relay.html', 'zukan.html'], f);
  }
  const home = read('index.html'); for (const h of ['#updates', '#field-notes']) assert.ok(home.includes(`<a href="${h}"`), h);
});
test('図鑑：22台の札が、絵・略称・名前つきでそろう', () => {
  const s = read('zukan.html'), cards = [...s.matchAll(/<a class="zkCard[^"]*" href="([\w-]+\.html)"><img src="([^"?]+)[^>]*alt="[^"]+"/g)]; assert.equal(cards.length, 22); assert.equal(new Set(cards.map(c => c[1])).size, 22);
  for (const c of cards) { assert.ok(fs.existsSync(path.join(root, c[1])), c[1]); assert.ok(fs.existsSync(path.join(root, c[2])), c[2]); }
  assert.ok(s.includes('<main class="in" id="models3d">')); assert.ok(!/bottom-nav|chat-bubble|route-section/.test(s));
});
