/* トップページ「島めぐり」：札で行き先を選ぶ・その場で検索・景色・設定 */
(() => {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const root = document.documentElement;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const go = path => (window.ukiwaNavigate || (u => { location.href = u; }))(path);
  const calm = () => root.dataset.motion === 'paused' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 1000px)');

  // スマホの「PC版サイト」表示（画面は小さいのに幅が980pxなど）のときは、文字と押す所を大きくする
  const fit = () => root.classList.toggle('big', matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600 && innerWidth >= 700 && innerWidth < 1000 && innerHeight > innerWidth);
  fit(); addEventListener('resize', fit);

  // 名前・場所・絵の中の位置（札の先 x%, y%）・ひとこと・行き先
  const PLACES = [
    ['ノート', '日誌の家', 7, 36.5, '現場から帰って、書いておくところ。', [['ぷかぷか日誌', '仕事・勉強・サイトづくり', 'pukapuka-diary.html'], ['やらかし・ヒヤリメモ', '失敗から残したこと', 'near-miss.html'], ['現場に必要なもの', '持ち物と、あると便利な工具', 'field-essentials.html'], ['今日の「なんで？」', '現場で生まれた疑問', 'why-today.html']]],
    ['試験', '灯台', 13.5, 21, '良か否かを、照らして確かめる。', [['リレーの良否を計算', '整定値から、何〜何なら良か', 'relay-judge-range.html'], ['リレー試験のアンチョコ', 'OVGR・RPR・K2・DUT・3E', 'relay-anchoko.html'], ['試験のやり方を調べる', '手順・復旧・使う測定器', 'test-measurement.html'], ['VCBを点検する', '12の手順・合格の目安・記録', 'vcb-inspection-guide.html'], ['非常用発電機の試験', '自動始動・停止と保護装置', 'generator-rescue-island.html']]],
    ['計算', '桟橋', 17.5, 77, '荷を降ろして、数をかぞえる。', [['耐圧の充電電流を計算', 'ケーブルの太さと長さから', 'ac-withstand-test-simulator.html'], ['OCRのタップを計算', '限時・瞬時・ダイヤル', 'ocr-tap-calculator.html'], ['CT比を選ぶ', '変圧器を1台ずつ入れるだけ', 'ct-calculator.html'], ['電線の太さを選ぶ', '許容電流と電圧降下から', 'cable-size-simulator.html'], ['三相の電力の√3は、どこから来る？', '1相分×3', 'three-phase-sqrt3.html']]],
    ['耐圧', '滝', 20, 60, '高いところから、力をかける。', [['耐圧試験のつなぎ方', 'どこに印加、どこを接地', 'withstand-connections.html'], ['VT（計器用変圧器）を3Dで見る', '単体の耐圧で、電圧のかかり方', 'vt-withstand-3d.html'], ['ケーブルはよくて、PASがだめな理由', 'つかんでいない点に残る道', 'vt-water-analogy.html'], ['防具の耐圧試験', '手袋・長靴・防具', 'ppe-withstand-guide.html']]],
    ['測定器', '観測の島', 32, 47, 'はかって、見えないものを読む。', [['測定器を型式で調べる', '絶縁抵抗計・接地・試験器', 'measuring-instruments.html'], ['測定器の原理', '何を測っているか', 'measurement-principles.html'], ['絶縁抵抗測定の原理', '測る二点と範囲', 'insulation-resistance-principle.html'], ['接地抵抗測定の原理（ET-5）', '三極法と二極法', 'earth-resistance-et5.html'], ['計器を校正する', '誤差の計算と記録例', 'instrument-calibration-guide.html']]],
    ['雷と停電', '山のふもとの街', 70, 57, '雷を落としたら、どこまで消える？', [['雷と停電の街', '変電所と街の立体模型', 'lightning-town.html'], ['動く単線結線図', '負荷を変えて電流を見る', 'single-line-lab.html'], ['OCRのタップを計算', '上位との協調を考える', 'ocr-tap-calculator.html']]],
    ['学ぶ', '海の門', 81.5, 47, 'くぐると、しくみが見えてくる。', [['リレーシーケンス', '接点・自己保持・タイマ', 'sequence-basics.html'], ['まず覚える4つの継電器', 'OCR・DGR・OVGR・RPRのちがい', 'relay-basics.html'], ['非常用発電機とスコット', '逆相電流を比べる', 'scott-transformer.html'], ['V結線60°のしくみ', '2相の試験器で三相がそろう理由', 'v-connection-60.html'], ['三角関数をまるごと', '単位円を動かして確かめる', 'trigonometry.html']]],
    ['継電器', 'きのこの丘', 91.5, 68, '似た形を、型式で見分ける。', [['継電器を型式で調べる', '保護継電器・ELR・絶縁監視', 'protective-relay.html'], ['10型式の試験早見表', '管理値と、困ったとき', 'relay-test-reference.html'], ['K2DG-AV1の配線と試験', '試験配線と常設配線', 'relay-wiring.html'], ['K2OV・K2UVの配線と試験', '試験配線と常設配線', 'relay-wiring-k2ov-k2uv.html'], ['モータ保護リレー（1E・2E・3E）', '何から守るか', 'motor-protection-relays.html']]],
    ['図鑑', '風車の島', 89.5, 27, '回して、切り開いて、名前を知る。', [['360°で見る高圧機器', '21台とキュービクル全体', 'zukan.html#models3d'], ['用語を引く', '略語・読み・英語で461語', 'glossary.html'], ['機器の図から探す', 'キュービクルの絵を押す', 'equipment-map.html'], ['ケーブルの端末処理', '種類の見分け方', 'cable-termination-guide.html']]]
  ];
  // 場所の絵。PLACES と同じ順。[絵の名前, 動くもの（クラス名, 位置と速さ…）]。絵は assets/home/menu/（昼 -day・夕 -sunset・夜 -night）
  const spots = (cls, list) => list.map(([x, y, d = 0, t = 0]) => [cls, x, y, d, t]);
  const SCENES = [
    ['ie', spots('leaf', [[22, 4, 0, 7], [40, -6, -2.4, 8], [58, 2, -4.6, 7.4], [74, -4, -1.2, 9], [88, 6, -6, 8.2], [50, 20, -3.4, 9.4], [30, 30, -5.4, 8.6]])],
    ['toudai', [['beam'], ['beam back'], ['flow'], ...spots('bird', [[-8, 30, 0, 26], [-12, 36, 1.6, 26], [-9, 41, .7, 26]])]],
    ['sanbashi', spots('glint', [[93, 34, 0, 3.2], [82, 12, -1.1, 3.8], [62, 9, -2, 3.4], [97, 62, -.6, 4], [48, 92, -1.7, 3.6], [84, 86, -2.6, 3.1], [57, 84, -.9, 4.2], [98, 14, -3, 3.7]])],
    ['taki', [['flow']]],
    ['kansoku', [['flow'], ...spots('bird', [[-8, 16, 0, 30], [-12, 22, 1.8, 30], [-10, 9, 3, 30]])]],
    ['kaminari', [['rain'], ['bolt']]],
    ['mon', [['flow'], ...spots('glint', [[35, 74, 0, 4], [41, 62, -1.6, 3.6], [38, 88, -2.7, 4.3], [46, 80, -.8, 3.8]])]],
    ['kinoko', spots('spore', [[56, 60, 0, 6], [62, 54, -1.4, 7], [70, 50, -3, 6.4], [77, 58, -4.4, 7.4], [84, 66, -2.2, 6.8], [66, 78, -5, 7.2], [52, 76, -3.6, 6.2], [90, 74, -.9, 6.6], [44, 82, -5.6, 7.6], [73, 70, -2.7, 5.8]])],
    ['fuusha', [['flow'], ['hane'], ...spots('bird', [[-8, 20, 0, 28], [-11, 27, 1.5, 28]])]]
  ];
  // 行き先ごとのアイテム絵（assets/home/menu/名前.webp）。ここにないページは絵なしで出る
  const ICON = {
    'pukapuka-diary': 'nikki', 'near-miss': 'hiyari', 'field-essentials': 'dougu', 'why-today': 'nande',
    'relay-judge-range': 'ryohi', 'relay-anchoko': 'anchoko', 'test-measurement': 'shiken', 'vcb-inspection-guide': 'vcb', 'generator-rescue-island': 'hatsuden',
    'ac-withstand-test-simulator': 'juuden', 'ocr-tap-calculator': 'tap', 'ct-calculator': 'ct', 'cable-size-simulator': 'futosa', 'three-phase-sqrt3': 'root3',
    'withstand-connections': 'test', 'vt-withstand-3d': 'vt', 'vt-water-analogy': 'pas', 'ppe-withstand-guide': 'glove',
    'measuring-instruments': 'keiki', 'measurement-principles': 'genri', 'insulation-resistance-principle': 'megger', 'earth-resistance-et5': 'setti', 'instrument-calibration-guide': 'kousei',
    'lightning-town': 'kaminari', 'single-line-lab': 'tansen',
    'sequence-basics': 'sequence', 'relay-basics': 'yottsu', 'scott-transformer': 'scott', 'v-connection-60': 'vketsu', 'trigonometry': 'sankaku',
    'protective-relay': 'keiden', 'relay-test-reference': 'hayami', 'relay-wiring': 'haisen', 'relay-wiring-k2ov-k2uv': 'haisen2', 'motor-protection-relays': 'motor',
    'zukan': 'cubicle', 'glossary': 'jisho', 'equipment-map': 'chizu', 'cable-termination-guide': 'tanmatsu'
  };
  function icon(href, size, lazy) {
    const k = ICON[href.split(/[?#]/)[0].replace(/\.html$/, '')]; if (!k) return null;
    const box = el('i', 'slot'), im = el('img'); if (lazy) im.loading = 'lazy'; im.decoding = 'async'; im.alt = ''; im.width = im.height = size; im.src = `assets/home/menu/${k}.webp?v=2`; box.append(im); return box;
  }
  const DAILY = [['リレーの良否を計算', '整定値から、何〜何なら良か', 'relay-judge-range.html'], ['リレー試験のアンチョコ', 'OVGR・RPR・K2・DUT・3E', 'relay-anchoko.html'], ['耐圧の充電電流を計算', 'ケーブルの太さと長さから', 'ac-withstand-test-simulator.html'], ['耐圧試験のつなぎ方', 'どこに印加、どこを接地', 'withstand-connections.html']];

  // スマホの最初の画面に出す、現場でよく使う4つ
  const TOOLS = [['良否を計算', 'リレーの判定範囲', 'relay-judge-range.html'], ['アンチョコ', 'リレー試験', 'relay-anchoko.html'], ['充電電流', '耐圧の計算', 'ac-withstand-test-simulator.html'], ['つなぎ方', '耐圧試験', 'withstand-connections.html']];

  const isle = $('#search'), view = $('#isleView'), land = $('.land'), spot = $('.spot'), sheet = $('.sheet'), body = $('#placeBody'), input = $('#siteSearch'), cross = $('#crossIsle');
  let picked = -1, lastQuery = '';

  /* 札と行き先ボタン */
  const signs = PLACES.map((p, i) => {
    const b = el('button', 'sign'); b.type = 'button'; b.style.setProperty('--x', p[2]); b.style.setProperty('--y', p[3]); b.style.animationDelay = -i * 0.7 + 's';
    b.append(p[0], el('small', '', p[1]), el('i')); b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => pick(i)); land.append(b); return b;
  });
  $('.places').append(...TOOLS.map(([t, s, href]) => { const a = el('a', '', t); a.href = href; a.append(el('small', '', s), icon(href, 44)); return a; }));
  document.querySelectorAll('.menu a').forEach(a => { const s = icon(a.getAttribute('href'), 38, true); if (s) { a.classList.add('has'); a.prepend(s); } });

  function rows(list) { return list.map(([t, s, href], k) => { const a = el('a', 'row'), i = icon(href, 58); a.href = href; if (i) { a.classList.add('has'); a.style.setProperty('--k', k); a.append(i); } const x = el('span'); x.append(el('b', '', t), el('small', '', s)); a.append(x); return a; }); }
  function scene(title, place, line, [name, fx]) {
    const box = el('div', 'scene scene-' + name), pic = el('div', 'pic'), plate = el('div', 'plate');
    pic.append(...fx.map(([cls, x, y, d, t]) => { const n = el('i', 'fx ' + cls); if (x != null) n.style.cssText = `left:${x}%;top:${y}%;animation-delay:${d}s;animation-duration:${t}s`; return n; }));
    plate.append(el('small', '', place), el('h2', '', title)); box.append(pic, plate); return [box, el('p', 'note', line)];
  }
  function show(title, note, list) { body.replaceChildren(el('h2', '', title), el('p', 'note', note), ...rows(list)); }
  function pan(x) { view.scrollTo({ left: x, behavior: calm() ? 'auto' : 'smooth' }); }
  function pick(i, quiet) {
    picked = i === picked && !quiet ? -1 : i; input.value = ''; lastQuery = ''; isle.classList.remove('asking', 'finding'); body.classList.remove('found');
    signs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === picked)));
    const p = PLACES[picked];
    if (p) { spot.style.background = `radial-gradient(circle at ${p[2]}% ${p[3] + 5}%, rgba(4,26,46,0) 9%, rgba(4,26,46,.5) 22%)`; body.replaceChildren(...scene(p[0], p[1], p[4], SCENES[picked]), ...rows(p[5])); }
    else if (wide.matches) show('どこへ行く？', '島の札を押すと、行き先が出ます。よく使うのはこちら。', DAILY);
    else body.replaceChildren();
    spot.classList.toggle('on', !!p); sheet.scrollTop = 0;
    try { sessionStorage.setItem('ukiwa-isle', String(picked)); } catch { /* 使えない端末では覚えない */ }
    if (!p || quiet) return;
    if (!wide.matches) {
      pan(land.offsetWidth * p[2] / 100 - view.clientWidth / 2);
      setTimeout(reveal, calm() ? 0 : 650);
    }
  }
  // スマホ：場所の絵が、上の帯のすぐ下に来るところまで送る（その場所に入った感じにする）
  function reveal() {
    const need = body.firstElementChild ? body.firstElementChild.getBoundingClientRect().top - $('.top').getBoundingClientRect().height - 12 : 0;
    if (Math.abs(need) > 4) window.scrollBy({ top: need, behavior: calm() ? 'auto' : 'smooth' });
  }

  /* 左右の島・浮き輪の流れ */
  let right = false;
  function drifted() {
    const max = view.scrollWidth - view.clientWidth; $('.float').style.setProperty('--drift', (max > 4 ? view.scrollLeft * 0.45 : 0) + 'px');
    const r = max > 4 && view.scrollLeft > max / 2; if (r !== right) { right = r; cross.textContent = r ? '← 左の島へ' : '右の島へ →'; cross.classList.toggle('back', r); }
  }
  view.addEventListener('scroll', drifted, { passive: true }); addEventListener('resize', drifted); drifted();
  cross.addEventListener('click', () => pan(right ? 0 : view.scrollWidth));

  /* 検索：言葉から直接開くページ（Enter・虫めがね・よく調べる言葉） */
  function direct(raw) {
    const q = (raw || '').trim(); if (!q) return null;
    const n = q.normalize('NFKC').toLowerCase(), has = list => list.some(k => n.includes(k));
    if (/ocr.*(?:タップ|整定|ダイヤル|レバー|計算)|(?:限時|瞬時).*タップ|ダイヤル計算/.test(n)) return ['ocr-tap-calculator.html', 'OCRのタップを計算'];
    if (/電圧降下|電線.*(?:太さ|サイズ)|ケーブル.*(?:太さ|サイズ|選定)|許容電流/.test(n)) return ['cable-size-simulator.html', '電線の太さを選ぶ'];
    if (/(?:^|[^a-z])ct(?:$|[^a-z])|変流比|変流器.*(?:比|換算|計算|選定)|変圧器.*電流/.test(n) && !/(?:zct|vct|零相)/.test(n)) return ['ct-calculator.html', 'CT比を選ぶ'];
    const one = [[['ip-1110', 'ip1110'], 'IP-1110'], [['di-05n', 'di05n', 'di-05', 'di05'], 'DI-05N'], [['di-11n', 'di11n', 'di-11', 'di11'], 'DI-11N'], [['ir4052'], 'IR4052-11'], [['et-5', 'et5'], 'ET-5'], [['kew 4300', 'kew4300'], 'KEW 4300'], [['ip-r2000', 'ipr2000'], 'IP-R2000'], [['wps-22', 'wps22'], 'WPS-22'], [['i2v2', 'rx47022'], 'RX47022'], [['bt3554'], 'BT3554-11']].find(([keys]) => has(keys));
    if (one) return ['measuring-instruments.html?model=' + encodeURIComponent(one[1]), '測定器 ' + one[1]];
    if (has(['スコット', 'scott', 't座', 'm座', '逆相電流', '逆v結線', '単相負荷の不平衡', '三相単相変換'])) return ['scott-transformer.html', '非常用発電機とスコット'];
    if (has(['リアクトル始動', 'コンドルファ', '始動方式', '始動法'])) return ['motor-starting-insulation.html', '電動機の始動と絶縁'];
    if (has(['シーケンス', '自己保持', 'インターロック', 'a接点', 'b接点'])) return ['sequence-basics.html', 'リレーシーケンス'];
    if (has(['測定原理', '絶縁抵抗の原理', '大地間', '3極法', '2極法', '補助極', '交流電位差計'])) return ['measurement-principles.html', '測定器の原理'];
    if (has(['非常用発電機', '発電機', '自動起動', '自動停止', '復電', 'タイムチャート', '同期', '並列運転'])) return ['generator-rescue-island.html', '非常用発電機の試験'];
    if (has(['充電電流', 'リアクトル', 'r-1220k', 'dr-1220mh', 'dr-1250mh'])) return ['ac-withstand-test-simulator.html', '耐圧の充電電流を計算'];
    if (has(['di-05', 'di05', 'di-11', 'di11', 'ir4052', 'et-5', 'et5', 'kew', '4300', 'bt3554', 'ip-r2000', 'ipr2000', 'gcr', '測定器', '試験器', '接地抵抗', '絶縁抵抗', 'バッテリ'])) return ['test-measurement.html?q=' + encodeURIComponent(q), '試験のやり方で「' + q + '」'];
    if (/(?:^|[^a-z])i?gr(?:$|[^a-z])/.test(n) || has(['mdg', 'moc', 'mgr', 'k2', 'ocr', 'dgr', 'ovgr', 'rpr', '逆電力', 'uvr', 'ovr', 'ufr', 'ofr', '地絡', '過電流', '不足電圧', '過電圧', '周波数'])) return ['protective-relay.html?q=' + encodeURIComponent(q), '継電器の型式で「' + q + '」'];
    return null;
  }
  /* 見つかったものを「用語・ページ・日誌」に分けて出す。さがす中身は home-search.js */
  const F = window.UkiwaFind; let diary = null, asked = false, missed = false;
  function stock() { // 用語と日誌は、検索欄にさわったときに読む
    if (asked) return; asked = true; const again = () => { if (input.value.trim() && isle.classList.contains('asking')) find(); };
    const help = window.UkiwaTermHelp; // 用語のデータは term-help.js が読む。まだ無いときだけ、ここで読む
    if (help && help.need) help.need().then(again, () => {});
    else if (!window.UkiwaGlossary) { const s = el('script'); s.src = 'glossary-data.js?v=20261226'; s.onload = again; document.head.append(s); }
    F.diaryPage().then(doc => { diary = F.readDiary(doc); missed = false; again(); }).catch(() => { diary = []; missed = true; again(); asked = false; }); // 読めなかったら、次に打ったときにもう一度
  }
  const look = q => F.search(q, { pages: window.UkiwaContents, glossary: window.UkiwaGlossary, extra: (window.UkiwaTermData || {}).entries, diary });
  function group(name, list, few) {
    if (!list.length) return []; const head = el('h3', '', name); head.append(el('small', '', `${list.length}件`)); const out = [head, ...rows(list.slice(0, few))];
    if (list.length > few) {
      const b = el('button', 'moreHits', `${name}をあと${list.length - few}件見る`); b.type = 'button';
      b.addEventListener('click', () => { const r = rows(list.slice(few)); b.replaceWith(...r); r[0].focus({ preventScroll: true }); });
      out.push(b);
    }
    return out;
  }
  function find() {
    const q = input.value.trim(); lastQuery = q;
    if (!F.words(q).length) { isle.classList.remove('finding'); body.classList.remove('found'); const keep = isle.classList.contains('asking'); pick(picked, true); isle.classList.toggle('asking', keep); if (keep && !wide.matches) blank(); return; }
    stock(); isle.classList.add('asking', 'finding'); body.classList.add('found');
    const r = look(q), d = F.route(direct(q), r.exact), pages = r.pages.filter(x => !d || x.path !== d[0]).map(x => [x.title, x.category, x.path]);
    const terms = r.terms.map(x => [(x.abbr && x.abbr !== x.ja ? x.abbr + ' ' : '') + x.ja, x.desc, 'glossary.html#' + encodeURIComponent(x.id)]), notes = r.diary.map(x => [x.title, x.inTitle ? x.date : x.date + '　' + F.snippet(x.raw, r.words), x.href]);
    const G = group('用語', terms, r.exact.length ? 3 : 4), P = group('ページ', pages, 6), N = group('日誌', notes, 4), n = (d ? 1 : 0) + pages.length + terms.length + notes.length;
    if (n) { show(`「${q}」${n}件`, d ? '型式や試験名は、いちばん上から。' : missed ? '用語とページからさがしました。日誌は読み込めませんでした。' : '用語・ページ・日誌からさがしました。', d ? [[d[1] + 'を開く', '検索ボタンでも、ここへ進みます', d[0]]] : []); body.append(...(r.exact.length ? [...G, ...P] : [...P, ...G]), ...N); }
    else if (!diary) show(`「${q}」をさがしています`, '日誌の中を見ています。', []);
    else show(`「${q}」は見つかりませんでした`, (missed ? '日誌は読み込めませんでした。' : '') + '短い言葉や、ひらがなでも試せます。型式やメーカー名なら、下の一覧にあるかもしれません。', [['継電器を型式で調べる', `「${q}」で開く`, 'protective-relay.html?q=' + encodeURIComponent(q)], ['測定器を型式で調べる', `「${q}」で開く`, 'measuring-instruments.html?q=' + encodeURIComponent(q)]]);
  }
  function jump(raw) { const d = F.route(direct(raw), look(raw).exact); if (d) { go(d[0]); return; } input.value = (raw || '').trim(); if (!input.value) { input.focus(); return; } ask(); find(); input.blur(); }
  function ask() { stock(); if (isle.classList.contains('asking')) return; isle.classList.add('asking'); if (!wide.matches) { if (!input.value.trim()) blank(); scrollTo({ top: 0, behavior: 'instant' }); } }
  const blank = () => show('なにをさがす？', '打つと候補が出ます。よく使うのはこちら。', DAILY);
  function leave() { input.blur(); pick(picked, true); if (!wide.matches) { scrollTo({ top: 0, behavior: 'instant' }); if (picked >= 0) view.scrollLeft = land.offsetWidth * PLACES[picked][2] / 100 - view.clientWidth / 2; drifted(); } }
  $('#leaveFind').addEventListener('click', leave);
  input.addEventListener('focus', ask); input.addEventListener('input', find);
  input.addEventListener('keydown', e => { if (e.isComposing) return; if (e.key === 'Enter') { e.preventDefault(); jump(input.value); } else if (e.key === 'Escape') leave(); });
  document.addEventListener('pointerdown', e => { if (wide.matches && !input.value.trim() && !e.target.closest('.search,.quick,.uc-home-search')) isle.classList.remove('asking'); });
  $('#searchBtn').addEventListener('click', () => jump(input.value));
  document.querySelectorAll('.quick [data-q]').forEach(b => b.addEventListener('click', () => jump(b.dataset.q)));
  document.querySelectorAll('a[href="#search"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'instant' }); input.focus({ preventScroll: true }); }));

  /* 景色：昼・夕・夜（時刻に合わせる自動は「設定」の中） */
  const picker = $('#sceneSelect'), skies = [...document.querySelectorAll('[data-sky]')];
  const sky = () => { const t = root.dataset.theme; root.classList.add('seen-' + t); skies.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sky === t))); };
  skies.forEach(b => b.addEventListener('click', () => { picker.value = b.dataset.sky; picker.dispatchEvent(new Event('change', { bubbles: true })); sky(); }));
  picker.addEventListener('change', () => setTimeout(sky)); addEventListener('ukiwa-theme-change', sky); sky();

  /* 動きの停止 */
  const motion = $('#motionToggle'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } }, save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* 保存できない端末 */ } };
  let paused = read('ukiwa-motion') === 'paused';
  function applyMotion() { const stop = paused || reduced.matches; root.dataset.motion = stop ? 'paused' : 'running'; motion.setAttribute('aria-pressed', String(stop)); motion.textContent = reduced.matches ? '端末の設定で動きを停止中' : stop ? '▶ 動きを再開する' : '⏸ 動きを止める'; motion.disabled = reduced.matches; }
  motion.addEventListener('click', () => { paused = !paused; save('ukiwa-motion', paused ? 'paused' : 'running'); applyMotion(); }); reduced.addEventListener('change', applyMotion); applyMotion();

  /* 設定パネルと、あとから差し込まれる部品（時計・天気・BGM・用語ヒント）の置き場所 */
  const settings = $('.homeSettings'), panel = $('.homeSettingsPanel'), chip = $('.skyChip');
  function settle() {
    const clock = $('#islandClock'); if (clock && clock.parentElement !== chip) chip.prepend(clock);
    const weather = $('.weather-open'); if (weather && weather.parentElement !== chip) chip.append(weather);
    const music = $('#islandMusicCredits'); if (music && !panel.contains(music)) panel.append(music);
    const tools = $('.uc-home-search'), hint = $('.ut-entry'); if (tools && hint && hint.parentElement !== tools) tools.append(hint);
    chip.hidden = !clock;
  }
  settle(); new MutationObserver(settle).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('click', e => { if (!settings.contains(e.target)) settings.open = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && settings.open) { settings.open = false; $('summary', settings).focus(); } });
  const byHash = () => { if (!['#sceneSelect', '#islandMusicCredits'].includes(location.hash)) return; settings.open = true; const credit = $('#islandMusicCredits'); if (credit && location.hash === '#islandMusicCredits') credit.open = true; };
  addEventListener('hashchange', byHash); addEventListener('load', byHash);

  const top = $('.top'), bar = () => top.classList.toggle('on', scrollY > 30); addEventListener('scroll', bar, { passive: true }); bar();
  // 図鑑などから「戻る」で帰ってきたら、選んでいた島をそのままにする
  let back = -1; try { if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') back = Number(sessionStorage.getItem('ukiwa-isle') ?? -1); } catch { back = -1; }
  pick(PLACES[back] ? back : -1, true); if (PLACES[back] && !wide.matches) view.scrollLeft = land.offsetWidth * PLACES[back][2] / 100 - view.clientWidth / 2;
  wide.addEventListener('change', () => { if (!lastQuery) pick(picked, true); drifted(); });
})();
