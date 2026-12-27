/* うきわの隠れ家の入口：部屋を押すと家の中へ寄る・昼と夜・前回の部屋・小さなしかけ */
(() => {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), root = document.documentElement;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  // 鍵・札・名前・ひとこと・行き先・部屋の枠（絵の中の左,右,上,下）・寄りの絵の枠
  const ROOMS = [
    ['oly', 'オリンピック', 'オリンピックの間', '天文学・経済・哲学・AIまで13分野。入門問題から、数学・物理の大会問題へ。', 'olympiad.html', [.4349, .5854, .2038, .3921], [.414823, .605477, .18497, .41093]],
    ['ter', '幻想の島', '幻想の島の図鑑', '静かな風景と小さな物語。屋上のテラスから、気ままな島巡りへ。', 'island-game.html', [.5919, .757, .2394, .3981], [.580343, .768557, .207216, .430284]],
    ['den', '電験二種', '電験二種 学習室', '解説から学んで、自分の力で解く。過去問の続きをここから。', 'denken-study.html', [.4364, .5855, .4106, .5538], [.425963, .595937, .381475, .582925]],
    ['lib', '図書室', 'うきわ図書室', '哲学・経済学から自然科学まで、85人の問いと考えを読む。科学の6つの本棚も。', 'library.html', [.5919, .7487, .4171, .563], [.580924, .759676, .384123, .595977]],
    ['wor', '組作業', '組作業カレンダー', '予定表（Excel・文字入りPDF）から自分の作業を抜き出して、Googleカレンダー用のCSVに。予定表は端末の外に出ません。', 'kumi-calendar.html', [.4378, .5856, .5752, .7125], [.427454, .595946, .544003, .743697]],
    ['gre', '偉人', 'もっと評価されていい偉人', '大きな仕事をしたのに、名前が知られていない28人。電気・通信から医療、世界を救った判断まで。', 'unsung-greats.html', [.592, .7473, .5851, .7249], [.581129, .758171, .550086, .759914]],
    ['boi', 'エネルギー管理士', 'エネルギー管理士 学習室', '熱144問・電気128問。原理・問題・解説を切り替えながら学ぶ。', 'energy-study.html', [.4766, .7126, .7472, .8662], [.46008, .72912, .647269, .966131]]
  ];
  const stage = $('.stage'), scene = $('.scene'), guide = $('.guide'), hello = $('.hello'), dim = $('.dim'), lamp = $('.lamp');
  const wide = matchMedia('(min-width: 1000px)'), pct = v => v * 100 + '%';
  const keep = (store, k, v) => { try { if (v === undefined) return window[store].getItem(k); window[store].setItem(k, v); } catch { /* 保存できない端末 */ } return null; };
  const place = (n, [a, b, c, d]) => { n.style.left = pct(a); n.style.top = pct(c); n.style.width = pct(b - a); n.style.height = pct(d - c); };
  let now = -1;

  const remember = key => keep('localStorage', 'ukiwa-hideout-last', key);
  const doors = ROOMS.map((r, i) => {
    const b = el('button', 'room'); b.type = 'button'; b.setAttribute('aria-label', r[2] + 'をのぞく'); place(b, r[5]); b.append(el('span', 'plate', r[1]));
    b.addEventListener('click', e => { e.stopPropagation(); if (now === i) { remember(r[0]); location.href = r[4]; } else look(i); }); scene.append(b); return b;
  });
  document.querySelectorAll('.door').forEach(a => a.addEventListener('click', () => remember(a.dataset.room)));

  /* 寄りの絵：見る部屋だけ読む */
  const tiles = {};
  function tile(i) {
    const mode = root.dataset.light, key = mode + ROOMS[i][0];
    if (!tiles[key]) { const im = el('img', 'tile'); im.alt = ''; place(im, ROOMS[i][6]); im.decoding = 'async'; im.src = `assets/hideout/${mode}-${ROOMS[i][0]}.webp?v=1`; dim.before(im); tiles[key] = im; }
    return tiles[key];
  }
  function sharpen() { const t = now < 0 ? null : tile(now); Object.values(tiles).forEach(x => { if (x !== t) x.classList.remove('on'); }); if (!t) return; const on = () => { if (now >= 0 && tile(now) === t) t.classList.add('on'); }; t.complete && t.naturalWidth ? on() : t.addEventListener('load', on, { once: true }); }
  function camera() {
    if (now < 0) { scene.style.transform = ''; return; }
    const [a, b, c, d] = ROOMS[now][6], w = scene.offsetWidth, h = scene.offsetHeight, W = stage.clientWidth, H = matchMedia('(max-width: 679px)').matches ? Math.min(h, W * .667 + 74) : stage.clientHeight, x0 = wide.matches ? W * .35 : 0, x1 = wide.matches ? W * .985 : W, y0 = wide.matches ? 84 : 8, y1 = H - (wide.matches ? 30 : 26);
    const s = Math.min((x1 - x0) / ((b - a) * w), (y1 - y0) / ((d - c) * h));
    let x = (x0 + x1) / 2 - s * (a + b) / 2 * w - scene.offsetLeft, y = (y0 + y1) / 2 - s * (c + d) / 2 * h - scene.offsetTop;
    y = Math.min(-scene.offsetTop, Math.max(H - s * h - scene.offsetTop, y));
    scene.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  }
  function look(i) {
    now = i; stage.classList.toggle('near', i >= 0); $('.card')?.remove(); hello.hidden = i >= 0; camera();
    doors.forEach((b, k) => { b.setAttribute('aria-pressed', String(k === i)); });
    if (i < 0) { sharpen(); return; }
    const r = ROOMS[i]; place(dim, r[6]); sharpen();
    const card = el('section', 'card'), go = el('a', 'enter', 'この部屋に入る'), nav = el('nav'); card.setAttribute('aria-label', r[2]); go.href = r[4]; go.addEventListener('click', () => remember(r[0]));
    [['←', 'ひとつ前の部屋', () => look((i + 6) % 7)], ['家ぜんたい', '', () => look(-1)], ['→', '次の部屋', () => look((i + 1) % 7)]].forEach(([t, label, f]) => { const b = el('button', '', t); b.type = 'button'; if (label) b.setAttribute('aria-label', label); b.addEventListener('click', f); nav.append(b); });
    card.append(el('h2', '', r[2]), el('p', '', r[3]), go, nav); guide.append(card);
    const above = stage.getBoundingClientRect().top; if (!wide.matches && above < 0) scrollBy({ top: above - 8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  stage.addEventListener('click', e => { if (now >= 0 && !e.target.closest('.poke,.float')) look(-1); });
  addEventListener('keydown', e => { if (now < 0) return; if (e.key === 'Escape') { const b = doors[now]; look(-1); b.focus(); } else if (e.key === 'ArrowRight') look((now + 1) % 7); else if (e.key === 'ArrowLeft') look((now + 6) % 7); });
  let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(camera, 80); });

  /* 昼と夜：はじめはいつも明るい昼 */
  function shine(mode) {
    root.dataset.light = mode; const night = mode === 'night'; lamp.lastChild.textContent = night ? '昼にする' : '夜にする'; lamp.setAttribute('aria-pressed', String(night)); keep('sessionStorage', 'ukiwa-hideout-light', mode);
    $('meta[name="theme-color"]').content = night ? '#141f45' : '#fff7e6';
    if (night) { const src = $('.night source'), im = $('.night img'); if (src.dataset.set) { src.srcset = src.dataset.set; delete src.dataset.set; } if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } }
    sharpen();
  }
  lamp.addEventListener('click', () => shine(root.dataset.light === 'night' ? 'day' : 'night')); shine(keep('sessionStorage', 'ukiwa-hideout-light') === 'night' ? 'night' : 'day');

  /* 前回の部屋 */
  const last = ROOMS.find(r => r[0] === keep('localStorage', 'ukiwa-hideout-last'));
  if (last) { const a = $('.again'), t = el('span'); t.append(el('small', '', '前回の部屋'), document.createTextNode(last[2])); a.append(t); a.href = last[4]; a.hidden = false; }

  /* 小さなしかけ：ねこ・かもめ */
  [['cat', .6896, .5445, .03, 'にゃー|ごろごろ…|（本の上で寝たい）'], ['gull', .6945, .134, .03, 'くぇー|ここ、いい眺め']].forEach(([k, x, y, w, say]) => { const b = el('button', 'poke ' + k); b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); b.dataset.say = say; b.style.cssText = `left:${pct(x)};top:${pct(y)};width:${pct(w)};aspect-ratio:1.5`; b.append(el('b')); scene.append(b); });
  document.querySelectorAll('.poke').forEach(p => { let t; p.addEventListener('click', e => { e.stopPropagation(); const say = p.dataset.say.split('|'); $('b', p).textContent = say[Math.floor(Math.random() * say.length)]; p.classList.add('say'); clearTimeout(t); t = setTimeout(() => p.classList.remove('say'), 1500); }); });

  /* 教材を探す・用語のヒント（あとから差し込まれる）を、下のまとまりへ */
  const tools = $('.tools'), settle = () => ['.uc-entry', '.ut-entry'].forEach(s => { const b = $(s); if (b && b.parentElement !== tools) tools.append(b); });
  settle(); new MutationObserver(settle).observe(document.body, { childList: true, subtree: true });
})();
