/* 直列リアクトル（参考：日新電機 HM-LN3 油入空気密封式・6%、カタログ「電力用コンデンサ 関連機器」Cat.No.237 R5 2023年10月）
   資料で確かめたこと（ページはカタログに印刷されたページ番号。2026年12月23日にPDFで再確認）
   ・油入自冷式で油の取り替えのいらない空気密封式、全機種に温度センサを付属し高調波過負荷による2次事故への拡大を防止（p.10）
   ・標準仕様（p.10）：リアクタンスはコンデンサリアクタンスを100%とした%で6%（13%品もある）、準拠 JIS C 4902-2（2010）、
     最大許容電流 種別Ⅰ 120%（第5調波含有率35%）・種別Ⅱ 130%（同55%）、最大瞬時許容電流 定格電流の25倍×2秒、
     温度上昇 巻線55℃・油55℃、絶縁強度 6.6kV 22/60kV。第5調波電圧歪4%超過なら L=13% を推奨
   ・外形 p.11 図9（6% 種別Ⅰ 31.9kvar）：A530（幅）・B340（奥行）・C750（絶縁キャップ上端までの全高）・D520（タンク上面の高さ）・
     E470×F200（取付穴 4-φ12）、油量35L、総重量90kg（50Hz）。ブッシング6本：上から見て奥の列 W・V・U、手前の列 Z・Y・X、
     左右150ピッチ、前後は中心から75ずつ。寸法180はタンク上面から端子（ブッシング頂部）までで、その上に絶縁キャップがかぶって
     全高 C750 になる（図9から読み取り。750−520−180＝50mm がキャップの出っ張り分で、これは差からの計算）。吊り耳は上ぶたの左右、
     銘板・温度センサ・接地端子の位置も図9。温度センサにはファストン端子が付属、制御線0.75〜2.27mm²（p.11）
   ・6%用と旧JIS/現JISの組み合わせの注意（p.25）。点検項目：油もれ・端子部の緩みや過熱・容器の汚損さび・機器温度・大地間絶縁抵抗（p.24）
   鉄心とギャップ・コイル・中の配線・温度センサの中のしくみと動作温度・接点の種類は資料に記述がなく模式。1 = 100mm */
(function () {
  'use strict';
  var W = 5.3, D = 3.4, TT = 5.2, BW = 4.7, BD = 2.5, PX = { U: 1.5, V: 0, W: -1.5 }, PH = ['U', 'V', 'W'], ZB = -0.75, ZF = 0.75, YC = 2.5, TERM = 7.0, CAPY = 6.42;
  var STEEL = 0x9aa2a8, POR = 0xe9e9e4, CU = 0xc9874a, SV = 0xc9cacc, CORE = 0x5e6266;
  var parts = {
    tank: { name: 'タンク', role: '鉄心・コイルと絶縁油を収める鋼板の箱。空気密封式で、油の上に封じた空気の層があり、油の取り替えがいらない。', touch: '点検では、油もれ・汚損・さび・温度を見る。', trouble: '油がもれると絶縁と冷却が落ちる。', links: ['oil', 'lid', 'base'], ev: 'doc', note: '油入自冷・空気密封式（p.10）。幅A530・奥行B340、タンク上面の高さD520（p.11 図9）。胴の幅と奥行の細かな比率は図からの読み取り。点検項目は p.24。' },
    lid: { name: '上ぶた・吊り耳', role: 'タンクの上の板。左右の吊り耳でクレーンなどで吊り上げる。', touch: '吊るときは吊り耳を使う（ブッシングに掛けない）。', links: ['tank', 'bush'], ev: 'doc', note: '吊り耳は上ぶたの左右（p.11 図9）。吊り耳を使う注意は p.23。形は模式。' },
    base: { name: '取付足', role: '据え付けのボルトを通す足。', links: ['tank'], ev: 'doc', note: '取付穴 4-φ12、ピッチ E470×F200（p.11 図9）。足の形は模式。' },
    bush: { name: 'ブッシング（6本）', role: '各相のコイルの両端を外へ出す磁器の管。奥の列 U・V・W が電源側、手前の列 X・Y・Z がコンデンサ側（この模型の結線）。', trouble: '端子が緩むと接触抵抗で発熱する（点検項目「端子部の緩みや過熱」）。', links: ['capi', 'lead', 'coil'], ev: 'doc', note: '6本、奥の列 W・V・U、手前の列 Z・Y・X、左右150mmピッチ、前後は中心から75mm（p.11 図9）。タンク上面から端子までの高さ180mm。結線は U–X・V–Y・W–Z（結線図）。どちらの列を電源側にするかは設備の結線図で確かめる。' },
    capi: { name: '絶縁キャップ', role: '端子と電線のつなぎ目を覆うキャップ。', links: ['bush'], ev: 'doc', note: '名前と位置は p.11 図9。端子（180mm）の上にかぶり、上端が全高 C750。色と形は模式。' },
    np: { name: '銘板', role: '形式・定格容量・リアクタンス（6%か13%か）・適用するコンデンサの定格を確かめる。', touch: '組み合わせるコンデンサの銘板と照らし合わせる（6%用 SC は7.02kV、13%用は7.59kV）。', links: ['tank', 'sc'], ev: 'doc', note: '位置は p.11 図9。文字は模式。' },
    temp: { name: '温度センサ（ファストン端子）', role: 'リアクトルの温度が上がると動く接点。高調波で過負荷になったとき、制御線を通して開閉器を引き外したり警報を出したりして、2次事故への拡大を防ぐ。', touch: '温度が下がると復帰する（この模型での扱い）。制御線がつながっているかを点検で確かめる。', trouble: '制御線が外れていると、接点が動いても何も起きず、過熱が続く。', links: ['ctl', 'coil', 'feed'], ev: 'doc', note: '全機種付属・2次事故への拡大を防止（p.10）、ファストン端子・制御線0.75〜2.27mm²（p.11）、位置は図9。何℃で動くか、接点の種類（a・b）、自動で復帰するかは資料になく未確認。引外しか警報かは設備の設計による。' },
    ctl: { name: '温度センサの制御線', role: '温度センサの接点を、開閉器の引外し回路や警報につなぐ線。', links: ['temp', 'feed'], ev: 'simp', note: 'ファストン端子で接続（p.11）。経路は場面の説明用。' },
    gnd: { name: '接地端子', role: 'タンクを接地する端子。', links: ['tank'], ev: 'doc', note: '正面の右下（p.11 図9）。' },
    oil: { name: '絶縁油と封じた空気', role: 'コイルを絶縁し、熱をタンクへ運ぶ。上に封じた空気の層が、油の伸び縮みを受ける。', links: ['tank', 'coil'], ev: 'doc', note: '油入自冷・空気密封式（p.10）、油量35L（31.9kvar、p.11）。空気の層の厚みは模式。' },
    core: { name: '鉄心', role: '磁束の通り道。脚の途中にすき間（ギャップ）を入れて、電流が増えても飽和しにくく、インダクタンスがほぼ一定になるようにする。', links: ['coil', 'gap'], ev: 'unk', note: 'ギャップ付き鉄心はリアクトルの一般的な形。この形式の鉄心の形・ギャップの数は資料に記述がなく模式。' },
    gap: { name: 'ギャップ（すき間）', role: '鉄心の途中の絶縁物のすき間。磁気抵抗を大きくして、インダクタンスを安定させる。', links: ['core'], ev: 'unk', note: '数・位置は模式。' },
    coil: { name: 'コイル（各相）', role: '電源とコンデンサのあいだに直列に入る。第5調波などに対してコンデンサ回路を誘導性にし、投入時の突入電流も抑える。', trouble: '高調波で電流が増えると温度が上がる。', links: ['core', 'lead', 'temp'], ev: 'unk', note: '巻き方・材質は資料に記述がなく模式。突入電流を抑える役目は p.23。' },
    lead: { name: '口出し線', role: 'コイルの両端をブッシングへつなぐ線。', links: ['coil', 'bush'], ev: 'unk', note: '経路は模式。' },
    feed: { name: 'コンデンサ用開閉器（電源側）', role: 'リアクトルとコンデンサをまとめて入れたり切ったりする開閉器。温度センサの接点で引き外す回路の例として描いた。', links: ['bush', 'ctl'], ev: 'simp', note: '場面の説明用。開閉器の種類（VCS・VCBなど）は設備による。' },
    sc: { name: '進相コンデンサ（負荷側）', role: 'リアクトルと直列につながるコンデンサ。6%のリアクトルには6%用（7.02kV）、13%には13%用（7.59kV）を組み合わせる。', links: ['bush', 'np'], ev: 'simp', note: '場面の説明用。6%用7.02kV・13%用7.59kV はカタログ p.2。' },
    load: { name: '高調波を出す負荷', role: 'インバータや整流器など。第5調波などの高調波電流を出し、母線の電圧をひずませる。', links: ['feed'], ev: 'simp', note: '場面の説明用。' }
  };
  function P(part, mat, x) { var o = { part: part }; if (mat) o.mat = mat; for (var k in x || {}) o[k] = x[k]; return o; }

  function build(G, st, mode) {
    var op = mode === 'op';
    G.box(BW, TT - 0.25, BD, 0, 0.25 + (TT - 0.25) / 2 - 0.06, 0, STEEL, P('tank', 'paint', { shell: true, shellAlpha: 0.12 }), 0.04);
    G.fix('lid', function (g) {
      g.box(W, 0.12, D, 0, TT - 0.06, 0, 0x8c939a, P('lid', 'paint', { shell: true, shellAlpha: 0.1 }), 0.02);
    });
    [-1, 1].forEach(function (s) { G.at(s * (W / 2 - 0.3), TT - 0.12, 0, function () { G.plate([[0, 0], [0.32, 0], [0.32, -0.42], [0.2, -0.42], [0.2, -0.12], [0, -0.12]], [], 0.3, 0, 0, 0, 0x7f8a90, P('lid', 'paint')); }, { ry: s > 0 ? 0 : Math.PI }); });
    G.fix('base', function (g) {
      [-1, 1].forEach(function (s) { g.plate({ b: [0, 0, 5.1, 0.6, 0.05] }, [{ c: [-2.35, 0], r: 0.06 }, { c: [2.35, 0], r: 0.06 }], 0.08, 0, 0.04, s * 1.0, 0x6f777c, P('base', 'paint'), { axis: 'y' }); g.box(BW, 0.25, 0.08, 0, 0.16, s * (BD / 2 - 0.04), 0x6f777c, P('base', 'paint')); });
      g.bolt(0.06, 0.12, BW / 2 - 0.25, 0.42, BD / 2, 'z', P('gnd', 'silver')); g.cyl(0.1, 0.02, BW / 2 - 0.25, 0.42, BD / 2 + 0.01, SV, 'z', P('gnd', 'silver'));
      g.decal(0.2, 0.14, BW / 2 - 0.55, 0.42, BD / 2 + 0.004, { id: 'srE', px: 70, bg: '#f2f2ea', draw: function (x, w, h) { x.strokeStyle = '#1f5d14'; x.lineWidth = h * 0.1; x.beginPath(); x.moveTo(w / 2, h * 0.1); x.lineTo(w / 2, h * 0.45); [[0.25, 0.45], [0.35, 0.65], [0.44, 0.85]].forEach(function (q) { x.moveTo(w * q[0], h * q[1]); x.lineTo(w * (1 - q[0]), h * q[1]); }); x.stroke(); } }, P('gnd'));
      /* 銘板（正面の右上）と温度センサ（右の端面） */
      g.box(0.8, 0.55, 0.05, 1.7, 4.45, BD / 2 + 0.03, 0xd9dde0, P('np', 'silver'), 0.01);
      g.decal(0.74, 0.5, 1.7, 4.45, BD / 2 + 0.058, { id: 'srNp', px: 150, bg: '#d9dcdd', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.17 + 'px ' + F; x.fillText('直列リアクトル', w / 2, h * 0.18); x.font = '600 ' + h * 0.12 + 'px ' + F; ['リアクタンス 6%', '6.6kV 3相', '（学習用の模型）'].forEach(function (t, i) { x.fillText(t, w / 2, h * (0.45 + i * 0.19)); }); } }, P('np'));
      g.box(0.18, 0.7, 0.7, BW / 2 + 0.09, 3.9, 0, 0x3f4a55, P('temp', 'paint'), 0.04);
      [-0.18, 0, 0.18].forEach(function (z) { g.box(0.05, 0.16, 0.08, BW / 2 + 0.2, 3.75, z, 0xd9a227, P('temp', 'cu')); });
      g.decal(0.5, 0.16, BW / 2 + 0.184, 4.12, 0, { t: '温度センサ', fg: '#fff', px: 60, fs: 0.8 }, P('temp'), { ry: Math.PI / 2 });
    });
    G.box(0.04, 0.12, 0.2, BW / 2 + 0.19, 3.98, 0, st.tempOn ? 0xe24b3a : 0x39a35a, P('temp', 'glow', { emit: st.tempOn ? 2 : 0.8 }));
    /* ブッシング */
    PH.forEach(function (ph) {
      [ZB, ZF].forEach(function (z, r) {
        var x = PX[ph], c = r ? 'c' : 'v';
        G.fix('b' + ph + r, function (g) {
          g.cyl(0.24, 0.08, x, TT + 0.04, z, 0x8c939a, 'y', P('lid', 'paint'));
          g.ins(0.15, 0.3, 1.2, 4, x, TT + 0.68, z, POR, P('bush', 'ceramic', { ph: ph }), { span: 0.86, r2: 0.25 });
          g.cyl(0.06, 0.6, x, TERM - 0.3, z, CU, 'y', P('bush', 'cu', { cond: c, ph: ph, layer: 'int' }));
          g.cyl(0.09, 0.08, x, TERM - 0.12, z, SV, 'y', P('bush', 'silver', { cond: c, ph: ph, layer: 'int' }), { seg: 6 });
          g.lathe([[0, 0], [0.2, 0], [0.23, 0.08], [0.2, 0.7], [0.15, 1.0], [0.1, 1.08], [0, 1.08]], x, CAPY, z, 0xd5d8da, P('capi', 'plastic', { shell: true, shellAlpha: 0.2 }), { seg: 26 });
        });
        if (st.loose && ph === 'U' && r === 0) G.cyl(0.11, 0.12, x, TERM - 0.22, z, 0xe24b3a, 'y', P('bush', 'glow', { emit: 1.6, layer: 'int' }));
      });
    });
    G.fix('decals', function (g) { PH.forEach(function (ph) { g.decal(0.32, 0.22, PX[ph], TT + 0.02, ZB - 0.38, { t: ph, fg: '#203b50', px: 60, fs: 0.9 }, P('lid'), { rx: -Math.PI / 2 }); g.decal(0.32, 0.22, PX[ph], TT + 0.02, ZF + 0.38, { t: { U: 'X', V: 'Y', W: 'Z' }[ph], fg: '#203b50', px: 60, fs: 0.9 }, P('lid'), { rx: -Math.PI / 2 }); }); });
    /* ---------- 中（模式） ---------- */
    G.box(BW - 0.14, 3.9, BD - 0.14, 0, 0.35 + 1.95, 0, 0xd9a93a, P('oil', 'oil', { layer: 'int', alpha: 0.12, nopick: true, noex: true }));
    G.fix('core', function (g) {
      PH.forEach(function (ph) {
        var x = PX[ph];
        for (var b = 0; b < 4; b++) g.box(0.78, 0.5, 0.78, x, YC - 0.99 + b * 0.66, 0, CORE, P('core', 'core', { layer: 'int', lam: 'z' }));
        for (var k = 0; k < 3; k++) g.box(0.8, 0.14, 0.8, x, YC - 0.66 + k * 0.66, 0, 0xe9dfc8, P('gap', 'paper', { layer: 'int' }));
      });
      g.box(3.9, 0.6, 0.78, 0, YC + 1.62, 0, CORE, P('core', 'core', { layer: 'int', lam: 'x' })); g.box(3.9, 0.6, 0.78, 0, YC - 1.62, 0, CORE, P('core', 'core', { layer: 'int', lam: 'x' }));
      [-1, 1].forEach(function (s) { g.box(4.1, 0.12, 0.12, 0, YC + 1.62, s * 0.46, 0x6f777c, P('core', 'steel', { layer: 'int' })); g.box(4.1, 0.12, 0.12, 0, YC - 1.62, s * 0.46, 0x6f777c, P('core', 'steel', { layer: 'int' })); });
    });
    var hot = Math.min(1, st.heat || 0), cc = hot > 0.05 ? ((Math.round(201 + 40 * hot) << 16) | (Math.round(135 * (1 - hot * 0.5)) << 8) | Math.round(74 * (1 - hot * 0.6))) : CU;
    PH.forEach(function (ph) {
      var x = PX[ph];
      G.lathe([[0.44, -1.15], [0.66, -1.15], [0.7, -1.1], [0.7, 1.1], [0.66, 1.15], [0.44, 1.15], [0.44, -1.15]], x, YC, 0, st.burn ? 0x2a2320 : cc, P('coil', 'coil', { layer: 'int', cond: 'k', ph: ph, emit: hot > 0.4 && !st.burn ? hot * 0.6 : 0 }), { seg: 36 });
      G.fix('ld' + ph, function (g) {
        g.tube([[x, YC + 1.1, -0.6], [x, YC + 1.9, -0.75], [x, TT - 0.1, ZB]], 0.04, 0xd8c9a3, P('lead', 'paper', { layer: 'int', cond: 'v', ph: ph }), { sides: 8 });
        g.tube([[x, YC - 1.1, 0.6], [x + 0.45, YC - 0.4, 0.85], [x + 0.45, YC + 1.8, 0.85], [x, TT - 0.1, ZF]], 0.04, 0xd8c9a3, P('lead', 'paper', { layer: 'int', cond: 'c', ph: ph }), { sides: 8 });
      });
    });
    G.wire([[BW / 2, 3.9, 0], [1.9, 3.9, 0.3], [PX.U + 0.72, YC + 0.8, 0.2]], 0x3f4a55, 1.6, P('temp', 'cable', { layer: 'int' }));
    if (st.burn) G.tube([[PX.U - 0.3, YC + 0.4, 0.72], [PX.U, YC + 0.8, 0.75], [PX.U + 0.2, YC + 1.3, 0.72]], 0.05, 0x9aa0a6, P('coil', 'paper', { layer: 'int', alpha: 0.4, nopick: true }), { sides: 6 });
    if (op) scene(G, st);
  }
  function coilPath(x, up) { var pts = [[x, TT + 3.2, ZB - 0.9], [x, TERM + 0.5, ZB - 0.2], [x, TERM - 0.12, ZB], [x, TT - 0.1, ZB], [x, YC + 1.9, -0.75], [x, YC + 1.15, -0.72]]; for (var t = 0; t <= 12; t++) { var a = t / 12 * Math.PI * 5; pts.push([x + 0.74 * Math.sin(a), YC + 1.05 - t * 0.175, -0.74 * Math.cos(a)]); } return pts.concat([[x + 0.45, YC - 0.4, 0.85], [x + 0.45, YC + 1.8, 0.85], [x, TT - 0.1, ZF], [x, TERM - 0.12, ZF], [x, TERM + 0.5, ZF + 0.3], [x, 4.2, 3.3]]); }
  function scene(G, st) {
    G.fix('scene', function (g) {
      g.box(5.0, 0.8, 0.7, 0, TT + 3.6, ZB - 1.0, 0xdfe6ea, P('feed', 'paint'), 0.05);
      g.decal(2.6, 0.36, -0.9, TT + 3.62, ZB - 0.646, { t: 'コンデンサ用開閉器（電源側）', fg: '#1a2a3a', px: 90, fs: 0.7 }, P('feed'));
      PH.forEach(function (ph) { var x = PX[ph]; g.tube([[x, TT + 3.2, ZB - 0.9], [x, TERM + 0.5, ZB - 0.2], [x, TERM - 0.1, ZB]], 0.06, 0x33383d, P('feed', 'rubber', { cond: 'v', ph: ph }), { sides: 10 }); g.tube([[x, TERM - 0.1, ZF], [x, TERM + 0.5, ZF + 0.3], [x, 4.2, 3.3], [x, 2.4, 3.6]], 0.06, 0x33383d, P('sc', 'rubber', { cond: 'c', ph: ph }), { sides: 10 }); });
      g.box(4.6, 1.4, 1.0, 0, 1.6, 3.9, 0xb9c0c5, P('sc', 'paint'), 0.04);
      PH.forEach(function (ph) { g.ins(0.12, 0.24, 0.6, 2, PX[ph], 2.55, 3.65, POR, P('sc', 'ceramic')); });
      g.box(3.0, 1.5, 1.2, -6.2, 0.75, 0, 0x5f7f8c, P('load', 'paint'), 0.05);
      g.decal(2.4, 0.6, -6.2, 0.9, 0.604, { lines: ['インバータなど', '高調波を出す負荷'], fg: '#fff', px: 110, fs: 0.62 }, P('load'));
      g.tube([[-6.2, 1.5, -0.2], [-6.2, TT + 3.6, -0.2], [-2.5, TT + 3.6, ZB - 1.0]], 0.06, 0x33383d, P('load', 'rubber'), { sides: 10 });
      g.tube([[BW / 2 + 0.2, 3.75, 0], [3.4, 3.75, 0], [3.4, TT + 3.3, ZB - 1.0], [2.5, TT + 3.5, ZB - 1.0]], 0.035, 0x2f6fa8, P('ctl', 'cable'), { sides: 8 });
    });
    var m = mixInfo(st.mix || 0);
    G.decal(2.2, 0.5, 0, 1.75, 4.404, { lines: ['進相コンデンサ', m.scName], fg: '#1a2a3a', px: 110, fs: 0.62, bg: '#eef2f4' }, P('sc'));
    G.box(0.5, 0.34, 0.05, 1.9, TT + 3.6, ZB - 0.64, st.closed ? 0xc0392b : 0x2f8a4e, P('feed', 'plastic'));
    G.decal(0.42, 0.28, 1.9, TT + 3.6, ZB - 0.61, { t: st.closed ? '入' : '切', fg: '#fff', px: 70, fs: 0.85 }, P('feed'));
    if (!st.wired) G.tube([[BW / 2 + 0.2, 3.75, 0], [2.8, 3.4, 0.4], [2.95, 3.2, 0.6]], 0.04, 0xe24b3a, P('ctl', 'cable'), { sides: 8 });
    if (st.closed && !st.burnOff) {
      PH.forEach(function (ph) { G.flow(coilPath(PX[ph]), { ac: true, col: st.harm ? 'bad' : 'cur', m: P('coil', null, { layer: 'int' }) }); });
      var sp = st.harm ? 1.0 : 0.5; [[PX.U, PX.V], [PX.W, PX.V]].forEach(function (q) { G.flux([[q[0], YC - 1.62, 0.45], [q[0], YC + 1.62, 0.45], [q[1], YC + 1.62, 0.45], [q[1], YC - 1.62, 0.45]], { speed: sp, w: 2.2, m: P('core', null, { layer: 'int' }) }); });
      if (st.harm) G.flow([[-6.2, 1.5, -0.2], [-6.2, TT + 3.6, -0.2], [-2.5, TT + 3.6, ZB - 1.0]], { col: 'bad', ac: true, m: P('load') });
    }
    if (st.tempOn && st.wired) G.flow([[BW / 2 + 0.2, 3.75, 0], [3.4, 3.75, 0], [3.4, TT + 3.3, ZB - 1.0], [2.5, TT + 3.5, ZB - 1.0]], { speed: 0.6, m: P('ctl') });
  }
  function tint(m, st, mode) {
    if (mode !== 'op' || !m.cond) return null;
    if (st.burn && m.cond === 'k') return null;
    if (!st.closed) return null;
    if (m.cond === 'k') return st.heat > 0.3 ? { c: [226, 75, 74], k: 0.25 + st.heat * 0.4 } : { c: [240, 153, 123], k: 0.35 };
    return { c: [240, 153, 123], k: 0.55 };
  }
  function explode(part) {
    var E = { capi: [0, 2.6, 0], bush: [0, 1.6, 0], lid: [0, 1.0, 0], lead: [0, 0.7, 0], coil: [0, 0.2, 3.6], core: [0, 0.2, 2.0], gap: [0, 0.2, 2.6], temp: [1.4, 0, 0], np: [0, 0, 0.9], gnd: [0.4, 0, 0.6], base: [0, -0.6, 0], tank: [0, 0, -2.2], oil: false };
    var o = E[part]; return o === false ? false : o || [0, 0, 0];
  }
  var labels = [
    { part: 'capi', t: '絶縁キャップ', p: [-1.5, 7.3, ZF] }, { part: 'bush', t: 'ブッシング（U・V・W／X・Y・Z）', p: [1.5, 6.0, ZF] }, { part: 'temp', t: '温度センサ', p: [BW / 2 + 0.2, 3.9, 0] }, { part: 'np', t: '銘板', p: [1.7, 4.45, BD / 2] },
    { part: 'lid', t: '上ぶた・吊り耳', p: [-BW / 2 - 0.2, TT - 0.3, 0] }, { part: 'gnd', t: '接地端子', p: [BW / 2 - 0.25, 0.42, BD / 2] }, { part: 'base', t: '取付足', p: [-2.35, 0.05, 1.0], layer: 'ext-only' }, { part: 'tank', t: 'タンク（空気密封）', p: [-1.0, 1.8, BD / 2], layer: 'ext-only' },
    { part: 'core', t: '鉄心（模式）', p: [0, YC + 1.62, 0.4], layer: 'int' }, { part: 'gap', t: 'ギャップ（模式）', p: [PX.W, YC, 0.4], layer: 'int' }, { part: 'coil', t: 'コイル（模式）', p: [PX.U, YC - 0.6, 0.7], layer: 'int' }, { part: 'oil', t: '絶縁油', p: [-2.0, 0.8, 1.0], layer: 'int' }, { part: 'lead', t: '口出し線', p: [PX.V + 0.45, YC + 1.0, 0.85], layer: 'int' },
    { part: 'feed', t: '開閉器', p: [0, TT + 3.6, ZB - 1.0], modes: ['op'] }, { part: 'sc', t: '進相コンデンサ', p: [0, 1.6, 3.9], modes: ['op'] }, { part: 'load', t: '高調波の負荷', p: [-6.2, 0.75, 0], modes: ['op'] }, { part: 'ctl', t: '制御線', p: [3.4, 6.0, -0.4], modes: ['op'] },
    { t: '高調波で電流が増える', p: [0, TERM + 0.8, 0], hot: true, modes: ['op'], when: function (s) { return s.harm && s.closed; } },
    { t: 'コイルが熱い', p: [PX.U, YC + 1.2, 0.7], hot: true, layer: 'int', when: function (s) { return s.heat > 0.4 && !s.burn; } },
    { t: '焼損', p: [PX.U, YC + 1.2, 0.7], hot: true, layer: 'int', when: function (s) { return s.burn; } },
    { t: '制御線が外れている', p: [2.9, 3.2, 0.6], hot: true, modes: ['op'], when: function (s) { return !s.wired; } },
    { t: '端子が発熱', p: [PX.U, TERM - 0.2, ZB], hot: true, layer: 'int', when: function (s) { return s.loose && s.closed; } },
    { t: '組み合わせ違い', p: [0, 2.6, 3.9], hot: true, modes: ['op'], when: function (s) { return s.mix > 0; } }
  ];

  /* 公称値での計算：設備容量30kvar（6%用 SC 7.02kV 31.9kvar、13%用 SC 7.59kV 34.5kvar）、容量裕度と損失は無視 */
  var XC6 = 7.02 * 7.02 / 0.0319, XC13 = 7.59 * 7.59 / 0.0345, XL6 = 0.06 * XC6, XL13 = 0.13 * XC13;
  function mixInfo(k) {
    var L = k === 1 ? XL13 : XL6, C = k === 2 ? XC13 : XC6, Vr = k === 2 ? 7.59 : 7.02, Ir = k === 2 ? 34.5 / Math.sqrt(3) / 7.59 : 31.9 / Math.sqrt(3) / 7.02;
    var pct = L / C * 100, Vc = 6.6 * C / (C - L), I = 6600 / Math.sqrt(3) / (C - L);
    return { k: k, name: ['6%用 SR ＋ 6%用 SC', '13%用 SR ＋ 6%用 SC', '6%用 SR ＋ 13%用 SC'][k], scName: k === 2 ? '13%用 7.59kV' : '6%用 7.02kV', pct: pct, Vc: Vc, Vr: Vr, vp: Vc / Vr * 100, I: I, ip: I / Ir * 100, n: 1 / Math.sqrt(pct / 100), h5: 5 * pct };
  }
  function f(v, d) { return v.toFixed(d); }
  function mixText(m) { return '実際の%は ' + f(m.pct, 2) + '%。コンデンサの電圧は 6.6kV×Xc÷(Xc−XL)＝' + f(m.Vc, 2) + 'kV（定格' + m.Vr + 'kVの' + f(m.vp, 0) + '%）、電流は' + f(m.I, 2) + 'A（SC定格電流の' + f(m.ip, 0) + '%）、共振は基本波の' + f(m.n, 2) + '倍。'; }
  var NOTE = '（設備容量30kvarの公称値で計算。容量裕度・損失は無視）';
  function Seq(L) { var s = [], V = Object.assign({}, L); return { L: V, list: s, add: function (e) { if (Array.isArray(e)) e.forEach(this.add, this); else { if (e.st) Object.assign(V, e.st); s.push(e); } return this; } }; }
  function overheat(q, why) {
    var V = q.L;
    q.add({ t: why, p: 'coil', s: 'warn', st: { heat: 0.7 }, d: 1.2 });
    if (V.wired) {
      q.add({ t: '温度センサの接点が動く', p: 'temp', s: 'warn', st: { tempOn: true }, d: 0.3 });
      q.add({ t: '制御線を通って開閉器を引き外す', p: 'ctl', d: 0.3 });
      q.add({ t: '開閉器が切れ、電流が止まる', p: 'feed', st: { closed: false, heat: 0.6 } });
      return { s: 'warn', t: '温度センサが働いて、開閉器が切れた', x: '高調波で電流が増え、リアクトルが熱くなった。温度センサの接点が動き、制御線を通して開閉器を引き外した（カタログ「全機種に温度センサ付属、2次事故への拡大を防止」p.10）。何℃で動くか、引外しか警報かは、機種・設備で確かめる。', hz: '温度が下がっても、原因（高調波の量、組み合わせ）を調べずに入れ直さない。第5調波電圧歪が4%を超えるなら L＝13% の採用をメーカーは推奨している（p.10）。', seq: q.list };
    }
    q.add({ t: '温度センサは動くが、信号が届かない', p: 'temp', s: 'ng', st: { tempOn: true }, d: 0.3 });
    q.add({ t: '過熱が続き、コイルの絶縁が焼ける', p: 'coil', s: 'ng', st: { heat: 1, burn: true }, d: 1.4, w: 1.8 });
    return { s: 'ng', t: '制御線が外れていて、守れなかった', x: '温度センサは付いていても、制御線がつながっていなければ、開閉器は切れない。過熱が続いて焼損した。焼損が進むと地絡・短絡になり、上位の保護で停電が広がるおそれ。', hz: '点検で、ファストン端子と制御線が開閉器の引外し回路（または警報）までつながっているかを確かめる。', seq: q.list };
  }
  var ops = {
    init: { closed: true, harm: false, heat: 0, tempOn: false, wired: true, mix: 0, loose: false, burn: false },
    hello: '橙色の名前か、下のボタンを押してください', about: 'はじめは「運転中・6%用どうしの組み合わせ」。高調波をふやす、制御線を外す、組み合わせを変えるなどで、何が起きるかを確かめられます。',
    tries: [
      { t: '第5調波がふえると？', ops: ['harm'] },
      { t: '制御線が外れていたら？', ops: ['wire', 'harm'] },
      { t: '13%用SR＋6%用SCにすると？', ops: ['cb', 'mix', 'cb'] },
      { t: '6%用SR＋13%用SCでは？', ops: ['cb', 'mix', 'mix', 'cb'] },
      { t: '端子が緩んでいたら？', ops: ['loose'] }
    ],
    read: function (s) {
      var m = mixInfo(s.mix || 0);
      return [['開閉器', s.closed ? '入' : '切', s.closed ? 'warn' : ''], ['組み合わせ', m.name, s.mix ? 'on' : 'good'], ['実際の%', f(m.pct, 2) + '%', s.mix ? 'on' : ''], ['SC の電圧', s.closed ? f(m.Vc, 2) + 'kV（定格の' + f(m.vp, 0) + '%）' : '―', s.closed && m.vp > 100.5 ? 'on' : ''], ['第5調波', s.harm ? '多い' : 'ふつう', s.harm ? 'on' : ''], ['コイルの温度', s.burn ? '焼損' : s.heat > 0.4 ? '高い' : 'ふつう', s.burn || s.heat > 0.4 ? 'on' : ''], ['温度センサ', s.tempOn ? '動作' : '復帰', s.tempOn ? 'warn' : ''], ['制御線', s.wired ? 'つながっている' : '外れている', s.wired ? '' : 'on']];
    },
    list: [
      { id: 'cb', g: '運転', t: function (L) { return L.closed ? '開閉器を切る' : '開閉器を入れる'; }, tag: '開閉器', part: 'feed', at: [1.9, TT + 3.6, ZB - 0.6], do: function (L) {
        if (L.closed) return { t: '開閉器を切った', x: '電流が止まる。コンデンサには電荷が残るので、触る前は放電・接地する（進相コンデンサのページ）。', seq: [{ t: '開閉器を切る', p: 'feed', st: { closed: false } }] };
        if (L.burn) return { s: 'ng', t: '入れない：焼損している', x: '焼損したリアクトルは交換する。', seq: [{ t: 'コイルが焼損している', p: 'coil', s: 'ng' }] };
        if (L.tempOn && L.wired) return { s: 'warn', t: '入らない：温度センサが動作したまま', x: '温度センサの接点が引外し回路に入っているので、温度が下がるまで入れてもすぐ切れる（この模型の結線）。', seq: [{ t: '開閉器を入れようとする', p: 'feed' }, { t: '温度センサが動作したまま', p: 'temp', s: 'warn' }] };
        var m = mixInfo(L.mix), q = Seq(L);
        q.add({ t: '開閉器を入れる', p: 'feed', st: { closed: true }, d: 0.4 }); q.add({ t: 'コイルを通ってコンデンサへ電流が流れる', p: 'coil' });
        if (L.mix === 1) { q.add({ t: 'コンデンサに定格を超える電圧がかかる', p: 'sc', s: 'ng' }); return { s: 'ng', t: '13%用リアクトルに6%用コンデンサ：SC が過電圧', x: mixText(m) + NOTE + ' 6%用コンデンサに、定格の約109%の電圧がかかり続ける。カタログの最高許容電圧は110%で24時間中12時間以内（p.2）。コンデンサの寿命を縮め、絶縁破壊のおそれ。', hz: '銘板で、リアクトルの%と、コンデンサの定格電圧（6%用7.02kV・13%用7.59kV）の組み合わせを確かめる。', seq: q.list }; }
        if (L.mix === 2) { q.add({ t: '共振点が第5調波に近づく', p: 'coil', s: 'warn' }); return { s: 'warn', t: '6%用リアクトルに13%用コンデンサ：第5調波が入りやすい', x: mixText(m) + NOTE + ' 第5調波ではまだ誘導性（' + f(m.h5, 1) + '% > 20%）だが、共振点が4.08倍から' + f(m.n, 2) + '倍へ5倍に近づき、第5調波電流が設計より多く流れ込む。リアクトルの過熱につながる。', hz: 'カタログは旧JIS品と現JIS品の混在でも、%が6%にならずSRの焼損やSCの過電圧につながると注意している（p.25）。組み合わせはメーカーの指定どおりに。', seq: q.list }; }
        q.add({ t: 'コンデンサの電圧は約7.02kV', p: 'sc' });
        return { t: '入れた（6%用どうし）', x: mixText(m) + NOTE + ' 基本波では、リアクトルはコンデンサのリアクタンスの6%。そのぶんコンデンサの電圧が 1÷(1−0.06)≒1.064倍になるので、6%用コンデンサは定格7.02kV。', seq: q.list };
      } },
      { id: 'harm', g: '運転', t: function (L) { return L.harm ? '高調波をもとにもどす' : '第5調波をふやす'; }, tag: '高調波', part: 'load', at: [-6.2, 1.5, 0.6], on: function (L) { return L.harm; }, do: function (L) {
        if (L.harm) return { t: '高調波がもとにもどった', x: '', seq: [{ t: '負荷の高調波が減る', p: 'load', st: { harm: false } }] };
        if (!L.closed) return { s: 'warn', t: '第5調波がふえた（開閉器は切）', x: '開閉器が切れているので、リアクトルには電流が流れない。入れると違いが出る。', seq: [{ t: '負荷の高調波がふえる', p: 'load', st: { harm: true } }] };
        if (L.burn) return { s: 'ng', t: 'もう焼損している', x: '開閉器を切って交換する。', seq: [{ t: '負荷の高調波がふえる', p: 'load', st: { harm: true } }] };
        var m = mixInfo(L.mix), q = Seq(L);
        q.add({ t: '負荷から第5調波が出る', p: 'load', s: 'warn', st: { harm: true }, d: 0.3 });
        q.add({ t: '第5調波では SR ' + f(m.h5, 0) + '% > SC 20%：誘導性', p: 'coil', w: 2.0 });
        q.add({ t: '拡大はしないが、高調波電流は流れ込む', p: 'sc', s: 'warn' });
        return overheat(q, L.mix === 2 ? '共振点が近く、第5調波電流がさらに増える' : '許容を超える高調波が続き、コイルが熱くなる');
      } },
      { id: 'cool', g: '運転', t: '温度が下がるのを待つ', part: 'temp', show: function (L) { return L.tempOn && !L.burn; }, do: function (L) {
        return { s: 'warn', t: '温度センサが復帰した', x: 'リアクトルが冷えて、接点がもどった（この模型では自動で復帰するとした。実機の復帰のしかたは取扱説明書で確かめる）。', hz: '高調波が多いまま入れ直すと、また過熱する。高調波の量・組み合わせ・L＝13%の検討を先に。', seq: [{ t: 'コイルが冷える', p: 'coil', st: { heat: 0 }, d: 1.2 }, { t: '温度センサの接点がもどる', p: 'temp', st: { tempOn: false } }] };
      } },
      { id: 'mix', g: 'わざとまちがえる', bad: true, t: '組み合わせを変える', part: 'sc', at: [1.8, 2.3, 4.45], tag: '組み合わせ', do: function (L) {
        if (L.closed) return { s: 'warn', t: '先に開閉器を切る', x: '機器の入れ替えは、開閉器を切り、コンデンサを放電・接地してから。', seq: [{ t: '開閉器が入っている', p: 'feed', s: 'warn' }] };
        var k = (L.mix + 1) % 3, m = mixInfo(k);
        return { s: k ? 'warn' : 'ok', t: m.name + ' にした', x: k ? '開閉器を入れると、違いが出る。' : '6%どうしの正しい組み合わせにもどした。', seq: [{ t: m.name, p: 'sc', s: k ? 'warn' : '', st: { mix: k } }] };
      } },
      { id: 'wire', g: 'わざと故障させる', bad: true, t: function (L) { return L.wired ? '温度センサの制御線を外す' : '制御線をつなぐ'; }, on: function (L) { return !L.wired; }, part: 'ctl', do: function (L) {
        if (!L.wired) return { t: '制御線をつないだ', x: 'ファストン端子に差し込み、引外し回路（または警報）までつながったことを確かめる。', seq: [{ t: 'ファストン端子に制御線を差す', p: 'temp', st: { wired: true } }] };
        return { s: 'warn', t: '見た目ではわかりにくい', x: 'ふだんは何も起きない。高調波で過熱したときに、違いが出る。', seq: [{ t: '制御線がファストン端子から外れる', p: 'ctl', s: 'warn', st: { wired: false } }] };
      } },
      { id: 'loose', g: 'わざと故障させる', bad: true, t: function (L) { return L.loose ? '端子を締め直す' : '端子を緩ませる（U）'; }, on: function (L) { return L.loose; }, part: 'bush', do: function (L) {
        if (L.loose) return L.closed ? { s: 'warn', t: '停電してから締め直す', x: '充電中の端子には触らない。開閉器を切り、コンデンサを放電・接地してから。', seq: [{ t: '運転中。手を出さない', p: 'feed', s: 'warn' }] } : { t: '締め直した', x: '締付けトルクは取扱説明書の値で。', seq: [{ t: 'U 端子を締め直す', p: 'bush', st: { loose: false } }] };
        return { s: 'warn', t: L.closed ? '緩んだ端子が熱を持つ' : '端子が緩んだ（開閉器は切）', x: '緩みで接触抵抗が増え、電流が流れると熱を持つ。カタログの点検項目「端子部の緩みや過熱」（p.24）。絶縁キャップの変色・におい・温度で気づく。', seq: [{ t: 'U 端子のナットが緩む', p: 'bush', s: 'warn', st: { loose: true } }] };
      } },
      { id: 'swap', g: 'わざと故障させる', bad: true, t: 'リアクトルを交換する', part: 'tank', show: function (L) { return L.burn; }, do: function (L) {
        if (L.closed) return { s: 'warn', t: '先に開閉器を切る', x: '', seq: [{ t: '開閉器が入っている', p: 'feed', s: 'warn' }] };
        return { t: '交換した', x: '原因（制御線・高調波）も直してから入れる。', seq: [{ t: 'リアクトルを交換する', p: 'tank', st: { burn: false, heat: 0, tempOn: false }, d: 0.6 }] };
      } }
    ]
  };
  var base = { closed: true, harm: false, heat: 0, tempOn: false, wired: true, mix: 0, loose: false, burn: false };
  var scenarios = [
    { name: 'ふだん', steps: [
      { t: 'コンデンサと直列に電流が流れる', x: '電流の通り道：開閉器 → 奥の端子（U・V・W）→ コイル → 手前の端子（X・Y・Z）→ コンデンサ。交流なので向きは半周期ごとに入れかわる。鉄心には磁束が回る（青い破線）。ギャップがあるので、電流が増えてもインダクタンスがほぼ一定に保たれる。', s: 'ok', st: { closed: true } }
    ] },
    { name: 'なぜ6%なのか', steps: [
      { t: '6%は、コンデンサのリアクタンスに対する割合', x: '基本波（50/60Hz）で、リアクトルのリアクタンスがコンデンサのリアクタンスの6%（カタログ p.10）。', s: 'ok', st: { closed: true } },
      { t: '第5調波では、リアクトルの方が大きくなる', x: 'リアクトルのリアクタンスは周波数に比例して 6%×5＝30%、コンデンサは反比例して 100%÷5＝20%。30% > 20% なので、第5調波に対してコンデンサ回路は誘導性になり、高調波を拡大しにくい。共振は 1÷√0.06 ≒ 4.08倍の周波数で、第5調波より下にくる。', s: 'ok', st: {} },
      { t: 'そのかわり、コンデンサの電圧が上がる', x: 'コンデンサにかかる電圧は 1÷(1−0.06) ≒ 1.064倍。6.6kV×1.064 ≒ 7.02kV。だから6%用のコンデンサは定格電圧7.02kV（カタログ p.2）。13%なら 6.6÷0.87 ≒ 7.59kV。', s: 'warn', st: {}, hz: 'リアクトルとコンデンサは組み合わせで選ぶ。旧JIS品と現JIS品の混在も避ける（カタログ p.25）。' }
    ] },
    { name: '高調波が多いとき', steps: [
      { t: '高調波で電流が増える', x: 'まわりの負荷（インバータなど）から高調波が多く入ると、リアクトルに流れる電流が増え（赤い粒）、コイルが熱くなる。種別Ⅰは最大120%（第5調波35%）、種別Ⅱは130%（同55%）まで（p.10）。', s: 'ng', st: { closed: true, harm: true, heat: 0.7 } },
      { t: '温度センサが動く', x: '温度センサの接点が動いて、制御線を通して開閉器を引き外し（または警報を出し）、焼損などの2次事故を防ぐ。', s: 'warn', st: { tempOn: true, closed: false, harm: false, heat: 0.5 }, hz: '温度センサの制御線（ファストン端子）がつながっていないと保護できない。' }
    ] }
  ];
  function stateList(st) { return [['開閉器', st.closed ? '入' : '切', false], ['電流', st.closed ? (st.harm ? '高調波で増加' : 'ふだん') : 'なし', !!(st.closed && st.harm)], ['コイルの温度', st.heat > 0.4 ? '上昇' : 'ふだん', st.heat > 0.4], ['温度センサ', st.tempOn ? '動作' : '復帰', !!st.tempOn]]; }
  function svgUpdate(svg, st) {
    var q = function (id) { return svg.querySelector('#' + id); };
    var h = q('sr-harm'); if (h) h.style.display = st.harm && st.closed ? '' : 'none';
    var t = q('sr-temp'); if (t) t.setAttribute('fill', st.tempOn ? '#f4c0b8' : '#fff');
    var c = q('sr-cb'); if (c) c.setAttribute('d', st.closed ? 'M60 80 H96' : 'M60 80 l32 -16');
    var x = q('sr-ctlx'); if (x) x.style.display = st.wired === false ? '' : 'none';
    var f = q('sr-flow'); if (f) { f.style.display = st.closed ? '' : 'none'; f.setAttribute('stroke', st.harm ? '#e24b4a' : '#f2b233'); }
    var m = q('sr-mix'); if (m) m.textContent = mixInfo(st.mix || 0).name + (st.mix ? '（組み合わせ違い）' : '');
  }
  var M = {
    title: '直列リアクトル', parts: parts,
    partOrder: ['tank', 'lid', 'base', 'bush', 'capi', 'np', 'temp', 'ctl', 'gnd', 'oil', 'core', 'gap', 'coil', 'lead', 'feed', 'sc', 'load'],
    initial: base, build: build, tint: tint, labels: labels, explode: explode, ops: ops, scenarios: scenarios, stateList: stateList, svg: '#srWire', svgUpdate: svgUpdate,
    view: { yaw: -0.55, pitch: 0.25 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.08 }, side: { label: '右の端面', yaw: -1.57, pitch: 0.08 }, top: { label: '上（端子の並び）', yaw: 0, pitch: 1.4 }, cut: { label: '断面', yaw: -0.3, pitch: 0.15, zoom: 1.3, target: [0, 2.6, 0], mode: 'int', cut: true } },
    modeView: { op: { yaw: -0.45, pitch: 0.22 }, exp: { yaw: -0.75, pitch: 0.28 } },
    banner: { ext: ['参考：日新電機 HM-LN3（油入空気密封式・6%・31.9kvar用）', '外形と端子6本の位置はカタログの外形図（図9）に合わせた'], int: ['!中は模式：鉄心・ギャップ・コイル・配線は資料に記述なし'], op: ['!電流の大きさ・温度・時間は模式（交流の向きは入れかわる）', '組み合わせの電圧・電流は公称値の計算'], wire: [] }
  };
  if (typeof window !== 'undefined') { window.HV_MODELS = window.HV_MODELS || {}; window.HV_MODELS.sr = M; }
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})();
