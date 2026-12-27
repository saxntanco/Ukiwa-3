const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const F = require('../home-search.js'), box = { window: {} }; vm.createContext(box);
vm.runInContext(read('glossary-data.js'), box); vm.runInContext(read('content-guide-data.js'), box);
const extra = require('../term-help-data.js').entries, html = read('pukapuka-diary.html');
// 日誌は、ブラウザーでは DOMParser で読む。ここでは同じ目次と本文を文字のまま取り出す
const plain = s => s.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const bodies = new Map([...html.matchAll(/<article class="entry[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)].map(m => [m[1], plain(m[2])]));
const toc = [...html.slice(html.search(/<nav[^>]*diary-contents/)).split('</nav>')[0].matchAll(/<a href="#([^"]+)">([\s\S]*?)<\/a>/g)];
const diary = toc.map(m => ({ href: 'pukapuka-diary.html#' + m[1], title: plain(m[2]), raw: bodies.get(m[1]) || '', head: F.fold(plain(m[2])), body: F.fold(bodies.get(m[1])) }));
const data = { pages: box.window.UkiwaContents, glossary: box.window.UkiwaGlossary, extra, diary }, find = q => F.search(q, data);

test('日誌：目次の全部の題名が、同じidの記事につながっている（検索はこれを読む）', () => {
  assert.ok(toc.length >= 32); assert.equal(toc.length, bodies.size); for (const m of toc) assert.ok(bodies.get(m[1]), m[1]);
});
test('行き止まりだった言葉：しゃだんき・三相短絡・検相・ほあんけいでんき', () => {
  const cb = find('しゃだんき'); assert.equal(cb.exact[0].id, 'circuit-breaker'); assert.ok(cb.pages.some(p => p.path === 'vcb-inspection-guide.html'));
  assert.ok(find('三相短絡').diary.length > 0); const k = find('検相'); assert.equal(k.terms[0].id, 'phase-sequence-indicator'); assert.ok(k.diary.length > 0);
});
test('書き方のちがい：カタカナ・全角・小文字・ハイフンでも同じ結果', () => {
  const ids = q => find(q).terms.map(t => t.id); assert.deepEqual(ids('シャダンキ'), ids('しゃだんき')); assert.deepEqual(ids('ＶＣＢ'), ids('vcb')); assert.equal(find('vcb').exact[0].id, 'vcb');
  assert.equal(F.fold('MDG-A3'), F.fold('ｍｄｇ　a3'));
});
test('用語：略語・日本語・読みのどれで引いても、その語がぴったりに入る', () => {
  for (const r of data.glossary) for (const k of [0, 2, 3]) if (r[k]) assert.ok(find(r[k]).exact.some(t => t.id === r[7]), r[k]);
});
test('2語は両方をふくむものだけ（用語・日誌）。空と記号だけなら何も出さない', () => {
  for (const x of find('PAS 制御線').diary) assert.ok((x.head + x.body).includes('pas') && (x.head + x.body).includes('制御線'));
  for (const q of ['', '　', '-', '・']) { const r = find(q); assert.equal(r.words.length + r.pages.length + r.terms.length + r.diary.length, 0, q); }
  const none = find('ぬるぽがっ'); assert.equal(none.pages.length + none.terms.length + none.diary.length, 0);
});
test('前後の切り出し：さがした言葉が入り、長すぎない', () => {
  const x = find('三相短絡').diary[0], s = F.snippet(x.raw, ['三相短絡']); assert.ok(s.includes('三相短絡'), s); assert.ok(s.length <= 48);
  assert.ok(F.snippet('ＶＣＢを しゃだんした', ['vcb']).startsWith('ＶＣＢ')); assert.equal(F.snippet('あいう', ['え']), '');
});
test('直接開くページ：用語の名前は、略語に直すか説明へ。型式や略語はそのまま', () => {
  const d = q => ['protective-relay.html?q=' + encodeURIComponent(q), q];
  assert.equal(F.route(d('周波数低下継電器'), find('周波数低下継電器').exact)[0], 'protective-relay.html?q=UFR');
  assert.equal(F.route(d('過電流定数'), find('過電流定数').exact), null);
  assert.equal(F.route(d('MDG-A3'), find('MDG-A3').exact)[0], 'protective-relay.html?q=MDG-A3'); assert.equal(F.route(d('OCR'), find('OCR').exact)[0], 'protective-relay.html?q=OCR');
  const page = ['ct-calculator.html', 'CT比を選ぶ']; assert.equal(F.route(page, find('CT').exact), page); assert.equal(F.route(null, []), null);
});
test('トップは home-search.js を先に読み、検索に使っている', () => {
  const index = read('index.html'); assert.ok(index.indexOf('home-search.js') > 0 && index.indexOf('home-search.js') < index.indexOf('src="home-island.js')); assert.ok(read('home-island.js').includes('F.search('));
});
