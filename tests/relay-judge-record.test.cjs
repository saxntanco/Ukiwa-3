const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const R = require('../relay-judge-record.js'), J = require('../relay-judge-core.js'), page = fs.readFileSync(path.join(__dirname, '..', 'relay-judge-range.html'), 'utf8');

test('記録：範囲の端は良、少しでも外れれば否', () => {
  assert.deepEqual([['3.6', 3.6, 4.4], ['4.4', 3.6, 4.4], ['3.59', 3.6, 4.4], ['4.41', 3.6, 4.4], ['0.05', 0, 0.05], ['', 1, 2], ['5', undefined, undefined], ['4', '3.6', '4.4']].map(x => R.verdict(...x)), ['ok', 'ok', 'low', 'high', 'ok', '', '', 'ok']);
});
test('記録：整定が空・ロックの項目は入れない。数字の範囲がない項目は、自分で良否を選ぶ', () => {
  for (const x of ['整定を入力', 'レバーを入力', '瞬時整定なし（ロック）', '—', '公称動作時間を入力', '定格より低い値を入力']) assert.equal(R.manual({ range: x }), false, x);
  for (const x of ['動作しないこと', '動作値の 95% 以上', 'メーカーが示す範囲内', '判定しません（下限が0秒以下）']) assert.equal(R.manual({ range: x }), true, x);
  const l = R.items([{ key: 'a', title: '不動作', unit: '', cond: '<b>2,000 mA</b> で', range: '動作しないこと' }, { key: 'b', title: '時間', unit: 's', cond: '読む', range: '1 〜 2 s', lo: 1, hi: 2 }, { key: 'c', title: '瞬時', range: '—' }], { 'a#v': '動作なし', 'a#j': '良', b: '2.1' });
  assert.deepEqual(l.map(x => [x.title, x.cond, x.value, x.result]), [['不動作', '2,000 mA で', '動作なし', '良'], ['時間', '', '2.1 s', '否（範囲より大きい）']]); assert.deepEqual(R.summary(l), { all: 2, done: 2, ng: ['時間'] });
});
test('記録：どの継電器でも、文章と表が作れる。表は全行が同じ項目の並び', () => {
  for (const T of J.TABS) {
    const r = J.calc(T.id, J.defaults(T.id)), rows = r.rows.map(x => Object.assign({}, x, { key: T.id + '-' + x.key })), m = {}; rows.forEach(x => { if (x.lo !== undefined || x.hi !== undefined) m[x.key] = String(((x.lo ?? 0) + (x.hi ?? x.lo)) / 2); });
    const d = { name: T.h, date: '2026/12/27', place: '', type: 'X\tY', memo: '', settings: '整定 1', list: R.items(rows, m), src: R.plain(r.src) }; assert.ok(d.list.length, T.id); assert.deepEqual(R.summary(d.list).ng, [], T.id);
    const t = R.text(d), q = R.table(d).split('\n').map(x => x.split('\t')); assert.ok(!/<|undefined|NaN/.test(t), T.id + t); assert.ok(!t.includes('場所：')); assert.deepEqual(q.find(x => x[0] === '型式・製番'), ['型式・製番', 'X Y']);
    const i = q.findIndex(x => x[0] === '試験項目'); assert.ok(q.slice(i, i + 1 + d.list.length).every(x => x.length === 5), T.id);
  }
});
test('記録：ページが、保存・復元・コピーの部品とつながっている', () => {
  assert.ok(page.indexOf('relay-judge-record.js') < page.lastIndexOf('<script>')); for (const id of ['restored', 'rec', 'recSum', 'recPlace', 'recType', 'recMemo', 'recText', 'recTable', 'recAll', 'recStatus', 'recBack', 'recView', 'recClear']) assert.equal(page.split(`id="${id}"`).length, 2, id);
  assert.match(page, /e\.target\.dataset\.meas\|\|e\.target\.dataset\.man\|\|e\.target\.closest\('\.rec'\)\)return;/, '良否を選んでも整定を変えない'); assert.match(page, /前回（\$\{t\}）の測定値が残っています/);
});
