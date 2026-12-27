const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), has = f => fs.existsSync(path.join(root, f.split(/[?#]/)[0]));
const html = read('hidden-menu.html'), js = read('hideout-home.js');
const rooms = [...js.matchAll(/^\s+\['(\w+)', '([^']+)', '([^']+)', '([^']+)', '([\w-]+\.html)', \[([^\]]+)\], \[([^\]]+)\]\]/gm)].map(m => ({ key: m[1], name: m[3], href: m[5], room: m[6].split(',').map(Number), tile: m[7].split(',').map(Number) }));

test('7つの部屋：行き先・絵（昼と夜）・一覧がそろっている', () => {
  assert.equal(rooms.length, 7);
  const list = [...html.matchAll(/<a class="door" href="([^"]+)" data-room="(\w+)">/g)].map(m => m[2] + ':' + m[1]).sort();
  assert.deepEqual(list, rooms.map(r => r.key + ':' + r.href).sort());
  for (const r of rooms) { assert.ok(has(r.href), r.href); for (const f of ['day-', 'night-', 'thumb-']) assert.ok(has(`assets/hideout/${f}${r.key}.webp`), f + r.key); }
  for (const f of ['day-house', 'day-house-sp', 'night-house', 'night-house-sp']) assert.ok(has(`assets/hideout/${f}.webp`), f);
});
test('部屋の枠：寄りの絵の中におさまり、部屋どうしは重ならない', () => {
  for (const { key, room: [a, b, c, d], tile: [A, B, C, D] } of rooms) assert.ok(a < b && c < d && A < a && b < B && C < c && d < D, key);
  for (const p of rooms) for (const q of rooms) if (p.key < q.key) { const [a, b, c, d] = p.room, [e, f, g, h] = q.room; assert.ok(b <= e || f <= a || d <= g || h <= c, p.key + q.key); }
});
test('前からあったリンクが残っている', () => { for (const h of ['index.html', 'energy-formulas.html', 'energy-open-practice.html', 'denken-foundations.html', 'denken-study.html', 'content-guide.js']) assert.ok(html.includes(h), h); });
test('隠れ家は人目につかない：トップに名前も見た目の合図もない・検索よけ', () => {
  assert.ok(html.includes('name="robots" content="noindex"'));
  for (const f of ['index.html', 'home-island.js', 'home-island.css', 'content-guide-data.js']) assert.ok(!/隠れ家|hidden-menu/.test(read(f)), f);
  assert.ok(!/setProperty|classList|setAttribute|\.style/.test(read('island-secret.js')));
});
test('丸い書体に、隠れ家の文字がそろっている', () => {
  const chars = new Set(read('assets/fonts/zenmaru-home-chars.txt')), text = html.slice(html.indexOf('<body>')).replace(/<[^>]+>/g, '') + rooms.map(r => r.name).join('');
  assert.deepEqual([...new Set(text)].filter(c => !/[\s°]/.test(c) && !chars.has(c)), []);
});
