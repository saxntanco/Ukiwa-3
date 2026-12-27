const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');

test('組作業カレンダー：公開ファイルに実在の住所を書かない。出発地は空から始める', () => {
  for (const f of ['kumi-calendar.js', 'kumi-calendar.html']) assert.deepEqual(read(f).match(/[^\s'"<>○]{2,3}[都道府県][^\s'"<>○]{1,6}[市区町村郡][^\s'"<>○]*[0-9０-９]/g), null, f);
  const js = read('kumi-calendar.js'); assert.ok(!js.includes('BASE_DEFAULT')); assert.ok(js.includes("localStorage.getItem('kumi.travel.base'); $('base').value=sb||''"));
});
