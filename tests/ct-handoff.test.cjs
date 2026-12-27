const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const { toOcr } = require('../ct-handoff.js'), row = (p, c, k, n = 1) => ({ p, c, k: String(k), n: String(n) });

test('CT比→OCR：電圧・CT・変圧器が、OCRのページの形で渡る', () => {
  const h = toOcr({ v: '6600', ct: [75, 5], worst: null, rows: [row('single', 'TR', 50, 2), row('three', '?', 300)] });
  assert.equal(h.voltage, 6.6); assert.deepEqual(h.ct, [75, 5]); assert.equal(h.assumed, ''); assert.equal(h.merged, false);
  assert.deepEqual(h.trs, [{ type: '1ph', conn: 'TR', kva: '50' }, { type: '1ph', conn: 'TR', kva: '50' }, { type: '3ph', conn: 'RS', kva: '300' }]);
});
test('CT比→OCR：相間不明は寄せ先を伝え、台数が多いときは容量を変えずにまとめる', () => {
  assert.equal(toOcr({ v: '6600', ct: null, worst: 'ST', rows: [row('single', '?', 100)] }).assumed, 'S–T');
  const h = toOcr({ v: '6600', ct: null, worst: 'RS', rows: [row('single', '?', 20, 8), row('single', 'RS', 10, 2), row('three', '?', 100, 3)] });
  assert.equal(h.merged, true); assert.equal(h.ct, null); assert.deepEqual(h.trs.map(t => [t.type, t.conn, t.kva]), [['3ph', 'RS', '300'], ['1ph', 'RS', '180']]);
});
test('CT比→OCR：おかしい中身は使わない', () => {
  for (const x of [null, {}, { v: '6600', rows: [] }, { v: '0', rows: [row('three', '?', 1)] }, { v: '6600', rows: [row('three', '?', 'x')] }, { v: '6600', rows: [row('three', '?', 1, 1.5)] }, { v: '6600', rows: [row('single', '?', 100)] }]) assert.equal(toOcr(x), null);
});
test('CT比→OCR：両方のページがつながり、値をURLに入れず、CT比は候補だと伝える', () => {
  const ct = read('ct-calculator.html'), ocr = read('ocr-tap-calculator.html'), js = read('ct-bank.js');
  for (const s of [ct, ocr]) assert.match(s, /<script src="ct-handoff\.js\?v=/); assert.ok(ct.indexOf('ct-handoff.js') < ct.indexOf('ct-bank.js'));
  assert.match(js, /href="ocr-tap-calculator\.html\?from=ct#commonPanel"/); assert.ok(ocr.includes('id="commonPanel"'));
  assert.match(ocr, /CT比は候補の値です。<\/b>もう付いているCTがあれば、銘板の値に直してください/); assert.match(ocr, /const bank=window\.UkiwaCtHandoff\?\.read\(\);\$\('#useBank'\)\.hidden=!bank\|\|bank\.sample/);
});
