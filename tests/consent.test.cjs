const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), js = read('ukiwa-analytics.js'), html = read('index.html');

test('アクセス解析の確認：トップでは検索欄より下の、ページの流れの中に出す', () => {
  const at = html.indexOf('data-consent-slot'); assert.ok(at > html.indexOf('id="siteSearch"') && at > html.indexOf('id="placeBody"') && at < html.indexOf('id="categories"')); assert.equal(html.split('data-consent-slot').length, 2);
  assert.ok(js.includes("querySelector('[data-consent-slot]')")); assert.ok(js.includes("if(!choice)open('slot')"));
});
test('アクセス解析の確認：許可・許可しないが同じ見た目で並び、Cookieと送信先と説明ページを示す', () => {
  assert.equal(js.match(/data-choice="no">許可しない</g).length, 1); assert.equal(js.match(/data-choice="yes">許可する</g).length, 1); assert.ok(!/\[data-choice/.test(js));
  assert.equal(js.match(/href="analytics-info\.html"/g).length, 2); assert.ok(js.includes('Google・Cookie使用')); assert.ok(js.includes('計算の入力値や検索語は送信しません'));
});
test('答えるまでは、解析を始めない', () => { assert.ok(js.includes("if(choice==='yes')start();else stop()")); assert.equal(js.match(/\bstart\(\)/g).length, 3); });
test('版の番号：3つの読み込み元でそろっている', () => {
  const v = ['index.html', 'analytics-info.html', 'island-pages.js'].map(f => read(f).match(/ukiwa-analytics\.js\?v=(\w+)/)[1]); assert.equal(new Set(v).size, 1);
});
