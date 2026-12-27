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
test('つなぎ方：機器ごとに結線図と4つの手順がそろい、番号が図と対応する。安全の前提は隠れない', () => {
  const s = read('withstand-connections.html'), nav = s.slice(s.indexOf('<nav class="which"'), s.indexOf('</nav>', s.indexOf('<nav class="which"')));
  const to = [...nav.matchAll(/href="#(\w+)"/g)].map(m => m[1]); assert.equal(to.length, 14); for (const id of to) assert.ok(s.includes(`id="${id}"`), id);
  assert.ok(s.indexOf('停電・検電・放電・接地の措置') < s.indexOf('<nav class="which"')); assert.ok(s.includes('<div class="point warn"><b>作業の前に</b>'));
  const panels = s.split('<section class="wcP"').slice(1).map(x => x.slice(0, x.indexOf('</section>'))); assert.equal(panels.length, 13);
  for (const x of panels) {
    const id = x.match(/id="(\w+)"/)[1]; if (id === 'secondary') continue;
    assert.equal((x.match(/<li data-s="[1-4]"/g) || []).length, 4, id); assert.equal((x.match(/<button type="button" data-s="[1-4]"/g) || []).length, 4, id);
    assert.match(x, /<svg viewBox="0 0 360 \d+" role="img" aria-label="[^"]{20,}"/, id);
    for (const n of [1, 2, 3, 4]) if (!['evt', 'la'].includes(id) || n === 1 || n === 3) if (!(n === 1 && id === 'zpd') && !(n === 1 && id === 'sc')) assert.ok(x.includes(`class="bd g${n}"`), `${id} の図に ${n} がない`);
  }
  const evt = panels.find(x => x.includes('id="evt"')), zpd = panels.find(x => x.includes('id="zpd"')), pas = panels.find(x => x.includes('id="pas"'));
  assert.match(evt, /外さないと焼損する/); assert.match(evt, /かけない。/); assert.match(zpd, /二次側のY1–Y2/); assert.match(pas, /戸上電機（KLT-PA形）/); assert.match(pas, /日本高圧電気（PAS-07）/); assert.match(pas, /1相ずつ・2相ずつかけない/);
  const vct = panels.find(x => x.includes('id="vct"')); assert.match(vct, /PASの3つと/); assert.match(vct, /ケーブルの1本/); assert.equal((vct.match(/class="op"/g) || []).length, 2, '上の残り2本は開放'); assert.match(vct, /ここにも10,350 Vがかかる/); assert.match(vct, /1つも忘れない/);
  assert.doesNotMatch(s, /平成20年版/); assert.match(s, /令和6年10月22日改正/);
  assert.match(read('connect-guide.css'), /\.wc-on \.wcP\{display:none\}/); // 台本が読めないときは、全部の機器がならぶ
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
test('名前：公開ページは、題名・タブ・検索の名前が1つにそろう', () => {
  const box = { window: {} }; require('node:vm').runInNewContext(read('content-guide-data.js'), box); let n = 0;
  for (const it of box.window.UkiwaContents) {
    if (!it.path.endsWith('.html') || it.path === 'index.html') continue;
    const s = read(it.path), h = s.match(/<h1[^>]*>([\s\S]*?)<\/h1>/); assert.ok(h, it.path);
    const h1 = h[1].replace(/<[^>]+>/g, '').trim(), tab = s.match(/<title>([\s\S]*?)<\/title>/)[1].trim(), name = /-3d\.html$/.test(it.path) ? h1 + 'を3Dで見る' : h1;
    assert.equal(tab, name + '｜うきわメモ', 'タブ ' + it.path); assert.equal(it.title, name, '検索 ' + it.path); n++;
  }
  assert.ok(n >= 70, String(n));
});
test('充電電流：入力→結果→実測Cの順に並び、押すと結果へ動く', () => {
  const s = read('ac-withstand-test-simulator.html'), at = x => { const i = s.indexOf(x); assert.ok(i > 0, x); return i; };
  assert.ok(at('id="cable-input"') < at('id="resultsHeading"') && at('id="resultsHeading"') < at('id="cards"') && at('id="cards"') < at('id="measured-input"') && at('id="measured-input"') < at('class="field-start"'));
  for (const w of ['10,350Vの適用可否をこの画面では判定しません', '最少台数とは限りません', '損失電流は未評価。5K使用・混在の実機適合は別途確認', '標準A2の測定範囲外です']) assert.ok(s.includes(w), w);
  assert.equal((s.match(/form="compareForm"/g) || []).length, 3); assert.match(s, /addEventListener\('submit'[\s\S]{0,240}scrollIntoView/);
});
test('題名の上に、英語だけの飾りを置かない', () => {
  for (const f of pages) for (const m of read(f).matchAll(/<(?:span|div|p|small) class="(?:eyebrow|k|kicker|label)"[^>]*>([^<]*)</g)) assert.ok(!/^[A-Z][A-Z0-9 .&;'’×·/→-]{7,}$/.test(m[1].trim()), f + ' ' + m[1]);
});

// ── 長い読みもの：見出しを押した所だけ開く ──
const FOLDED = ['ppe-withstand-guide', 'insulation-resistance-principle', 'pas-vt-withstand-simulator', 'scott-transformer', 'ukiwamemo_kyounonande_taiatsu_reactor_ic', 'ukiwamemo_kyounonande_shg_df3_ic_io', 'withstand-connections', 'relay-basics', 'ukiwamemo_kyounonande_b_ground_transformer', 'motor-starting-insulation', 'trigonometry', 'instrument-calibration-guide', 'three-phase-sqrt3', 'insulation-monitoring-test', 'cable-termination-guide', 'vcb-inspection-guide', 'pc-grounding-guide', 'earth-resistance-et5'];
test('長いページは節をたたみ、JavaScriptが使えないときは全文が見える', () => {
  const js = read('fold-guide.js'), css = read('fold-guide.css');
  assert.match(js, /window\.UkiwaFold = \{ open: reveal \}/); assert.match(js, /beforeprint/); assert.match(js, /hashchange/);
  assert.match(css, /html\.fold-js \[data-fold\]:not\(\[data-fold-open\]\)>:not\(\[data-fh\]\)\{display:none!important\}/);
  for (const f of FOLDED) {
    const s = read(f + '.html'), folds = (s.match(/<section data-fold\b/g) || []).length, heads = (s.match(/ data-fh\b/g) || []).length;
    assert.ok(folds >= 6, `${f}: たたむ節 ${folds}`); assert.equal(heads, folds, f);
    assert.equal((s.match(/ data-no-term-help data-no-term-help/g) || []).length, 0, f);
    assert.match(s, /fold-guide\.js\?v=[\w]+" onerror="document\.documentElement\.classList\.remove\('fold-js'\)"/, `${f}: 読み込めないときは全文を出す`);
    for (const [, id] of s.matchAll(/href="#([^"]+)"/g)) assert.ok(s.includes(`id="${id}"`), `${f}: #${id} がない`);
  }
});
test('防具の耐圧試験：品目を選ぶと、電圧・電極・周期が開く', () => {
  const s = read('ppe-withstand-guide.html');
  for (const id of ['gloves', 'boots', 'helmet', 'wear', 'sheet', 'rod', 'detector']) assert.match(s, new RegExp(`<details class="ppeItem" id="item-${id}">`));
  assert.equal((s.match(/10,000 V以上・1分<\/span><\/summary>/g) || []).length, 5);
  assert.equal((s.match(/<dt>電圧のかけ方<\/dt>/g) || []).length, 6, '検電器のほかは、電極の当て方がある');
  assert.match(s, /使う電圧の2倍・5分<\/span>/); assert.match(s, /試験中は、水・電極・試験物の全部が高電圧です/);
  assert.doesNotMatch(s, /特別高圧用を含む/); assert.doesNotMatch(s, /保護帽の規格による/);
  for (const v of ['AC 1,500 V以上・1分', 'AC 6,000 V以上・1分', 'AC 10,000 V以上・1分']) assert.ok(s.includes(v), v);
  assert.match(s, /告示第66号/); assert.match(s, /基発第990号/); assert.match(s, /資料確認 2026年9月20日・10月9日・12月27日/);
});

test('スマホのPC版サイト表示：トップ以外の公開ページが、大きくする仕組みを読み込む', () => {
  const js = read('pc-view.js');
  assert.match(js, /pointer:coarse/); assert.match(js, /mediaText/); assert.match(js, /ukiwa-pc-size/); assert.match(js, /字を小さく/);
  const skip = /^(index|google)|\(1\)|standalone|水タンス/;
  const pages = fs.readdirSync(root).filter(f => f.endsWith('.html') && !skip.test(f)); assert.ok(pages.length > 100);
  for (const f of pages) { const s = read(f), i = s.indexOf('<script src="pc-view.js?v='); assert.ok(i > 0 && i < s.indexOf('</head>'), f); assert.equal(s.split('<script src="pc-view.js').length, 2, f); }
  assert.match(read('hv-studio.js'), /window\.UkiwaZoom \|\| 1/); assert.match(read('term-help.js'), /innerWidth \/ \(window\.UkiwaZoom \|\| 1\) <= 600/);
});
