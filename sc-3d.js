/* 高圧進相コンデンサ（参考：日新電機 PET-FK4N OF式・6%リアクトル用、カタログ「電力用コンデンサ 関連機器」Cat.No.237 R5 2023年10月）
   資料で確かめたこと（ページはカタログに印刷されたページ番号。2026年12月23日にPDFで再確認）
   ・完全密閉構造で絶縁油を収納したOF式（p.2）。6%用の定格電圧7.02kV、最高許容電圧 110%は24時間中12時間以内・115%は30分以内・
     120%は5分以内・130%は1分以内、最大許容電流は定格電流の130%以下、耐電圧（AC1分）端子ケース間22kV（6.6kV用）（p.2）
   ・放電抵抗内蔵で、開放5分後に50V以下（p.2・p.3）。放電抵抗付属のときは開放から再投入まで5分以上（放電コイル付属は5秒以上）。
     電荷が残ったまま再投入すると、コンデンサと母線に過電圧が出る（p.24）
   ・素子は金属蒸着フィルム（蒸着電極）で自己回復する（p.22）。自己回復しきれない故障では内圧が上がりケースが膨張する（p.22）
   ・保安装置はケースの変形力で電流路を切断する。断面図の部品名：支持金具・支持板（絶縁物）・可断片・電源側/負荷側可断片端子・
     上部端子・絶縁紙チューブ付リード線・容器胴・内部素子（p.22）。限流ヒューズによる保護も求めている（p.22）
   ・PET-FK4N（10.6〜31.9kvar）は保安装置内蔵。内圧式保護用接点は PET-FK4（53.2kvar以上）の方式で、このモデルには描いていない（p.2〜4・p.22）
   ・点検項目：油もれ・端子部の緩みや過熱・容器の汚損さび・機器温度・大地間絶縁抵抗・ケース膨張（OF式のみ。急に膨らみが大きくなって
     いないか、10.6〜38.3kvarの目安15mm）（p.24）
   ・外形は p.3 図1：ケース幅415・奥行110（上ぶた112）・高さ155、ブッシング3本（140ピッチ・ケース上面から195）、全高350、
     取付足を含む幅470、取付孔440×80（6-12×16長孔）。主回路端子 M12（14〜38mm²用締付形、締付トルク20〜30N・m）、絶縁キャップ、
     定格銘板とアースラベルは右の端面、接地端子 M6（接地線5.5mm²以上）は右の端面の下（床から75mm）、正面に容量表示と警告一覧ラベル
   ・結線は p.3 図1 の結線図のとおり Y：各相の素子と放電抵抗を並列にして端子と中性点のあいだに入れ、外側2相の中性点側に保安装置（F）
   素子の数・並び、放電抵抗の位置、線の通り道は資料になく模式。1 = 100mm。時間と電流の大きさは表さない */
(function () {
  'use strict';
  var W = 4.15, D = 1.1, H = 1.55, TOP = H, BX = [-1.4, 0, 1.4], PH = ['U', 'V', 'W'];
  var YE = 0.62, YN = 1.27, ZR = 0.38, YB = 0.12, XG = 0.7, CAPY = TOP + 1.15, TY = TOP + 1.72;
  var STEEL = 0x9aa2a8, POR = 0xe9e9e4, BLK = 0x2c2c2a, CU = 0xc9874a, SV = 0xc9cacc;
  var parts = {
    can: { name: '容器胴（ケース）', role: '素子と絶縁油を完全に密閉している鋼板のケース。中で大きな故障が起きるとガスで内圧が上がり、前後にふくらむ。', touch: '点検では、ケースのふくらみを見る。最近になって急に大きくなっていないか、目安より大きくないか。', trouble: 'ふくらみ・油もれがあれば使わず交換する。', links: ['guard', 'oil', 'label'], ev: 'doc', note: '完全密閉のOF式（p.2）。幅415・奥行110・高さ155mm（p.3 図1）。ふくらみの点検と目安15mm（10.6〜38.3kvar）は p.24。ふくらみの量は模型では大きめに描いた。' },
    foot: { name: '取付足', role: 'ケースの両端に付いた足。長孔でベースにボルト止めする。', links: ['can'], ev: 'doc', note: '足を含む幅470mm、取付孔440×80mm、6-(12×16)長孔（p.3 図1）。足の厚みは模式。' },
    label: { name: '容量表示・警告一覧ラベル・定格銘板', role: '正面に容量表示と警告一覧、右の端面に定格銘板。形式・定格電圧7.02kV・容量・製造年を確かめる手がかり。', touch: '6%用（7.02kV）か13%用（7.59kV）かを、組み合わせる直列リアクトルと照らし合わせる。', links: ['can'], ev: 'doc', note: '位置は p.3 図1・写真。文字は模式。' },
    bush: { name: 'ブッシング（磁器）', role: '主回路端子を、接地されたケースから絶縁して外へ出す磁器の管。ひだで表面の距離をかせぐ。', trouble: 'ひびや汚れがあると、表面を電流が走るおそれ。', links: ['capi', 'term', 'lead'], ev: 'doc', note: '3本・140mmピッチ・ケース上面から全高195mm（p.3 図1）。ひだ3枚は写真からの読み取り。' },
    capi: { name: '絶縁キャップ', role: '主回路端子と電線のつなぎ目を覆う黒い絶縁のキャップ。', touch: '点検で端子の締付けを確かめるときに外す。外すのは停電・放電・接地のあと。', links: ['term', 'bush'], ev: 'doc', note: '名前は p.3 図1、形は写真からの読み取り。' },
    term: { name: '主回路端子（M12）', role: '直列リアクトルからの電線を締め付ける端子。', touch: '開放した直後は、残った電荷で電圧がある。接地してから触る。', trouble: '緩むと接触抵抗で発熱する（点検項目「端子部の緩みや過熱」）。', links: ['capi', 'lead', 'gclamp'], ev: 'doc', note: 'M12、14〜38mm²用締付形、締付トルク20〜30N・m（p.3 図1）。発熱の点検は p.24。' },
    gnd: { name: '接地端子（M6）', role: 'ケースを接地する端子。絶縁抵抗計の E と、接地器具の接地側もここへつなぐ。', links: ['can', 'gclamp', 'meg'], ev: 'doc', note: '右の端面の下、床から75mm、M6ボルト、接地線5.5mm²以上（p.3 図1の正面図・側面図から読み取り）。' },
    oil: { name: '絶縁油', role: '素子のすき間を満たして絶縁し、熱をケースへ運ぶ。大きな故障では分解してガスになり、内圧を上げる。', links: ['can', 'elem'], ev: 'doc', note: 'OF式（p.2）。油量は4〜5L（p.3）。ガスで内圧が上がることは p.22。油の種類は未確認。' },
    elem: { name: '内部素子（金属蒸着フィルム）', role: 'フィルムに金属を蒸着した電極を巻いた素子。小さな絶縁破壊なら、まわりの蒸着膜が蒸発して絶縁が戻る（自己回復）。', trouble: '自己回復しきれない故障では、油が分解してガスが出て、ケースがふくらむ。', links: ['lead', 'res', 'neutral'], ev: 'doc', note: '金属蒸着フィルム・自己回復と、故障で内圧が上がることは p.22。各相の素子が端子と中性点のあいだに入る Y 結線（p.3 結線図）。素子の数・並び・形は資料になく模式。' },
    lead: { name: '絶縁紙チューブ付リード線', role: '上部端子と素子をつなぐリード線。絶縁紙のチューブで覆っている。', links: ['term', 'elem'], ev: 'simp', note: '部品名は p.22 の断面図。経路は模式。' },
    res: { name: '放電抵抗（内蔵）', role: '電源から切り離したあと、素子にたまった電荷を逃がす抵抗。各相の素子と並列に入っていて、中性点でつながる。', touch: '開放5分後に50V以下まで下げる。だから再投入は5分以上あける。', trouble: '断線していると、5分たっても電荷が残る。見た目ではわからない。', links: ['elem', 'neutral', 'term'], ev: 'doc', note: '内蔵・開放5分後50V以下は p.2〜3、再投入5分以上は p.24。素子と並列（端子と中性点のあいだ）は p.3 図1の結線図。位置・形は模式。' },
    neutral: { name: '中性点側の線', role: '3相の素子と放電抵抗の、端子と反対側をまとめる線。外側の2相は保安装置を通って中央の相につながる。', links: ['elem', 'res', 'guard'], ev: 'doc', note: 'Y 結線で、外側2相の中性点側に保安装置（F）が入る（p.3 図1の結線図）。線の通り道は模式。' },
    guard: { name: '保安装置（可断片）', role: '内部故障でケースがふくらむと、前後の壁が離れる力で可断片がちぎれ、電流路を切って事故の拡大を防ぐ。', touch: '自分では動かせない。動いたかどうかは、ケースのふくらみで判断する。', trouble: '動作すると中性点側の道が切れる。電源から切り離したわけではないので、端子には電圧が残る。', links: ['neutral', 'splate', 'can'], ev: 'doc', note: '方式と、前後の壁の支持金具に渡した支持板に付く構造は p.22 の断面図。外側2相の中性点側に入るのは p.3 の結線図。この模型では2つとも切れるとした（1つだけ切れることがあるかは未確認）。細かな形は模式。' },
    splate: { name: '支持板（絶縁物）・支持金具', role: '前後の壁の支持金具に渡した絶縁の板。可断片を載せている。素子の仕切りも同じ色で描いた。', links: ['guard', 'can'], ev: 'simp', note: '部品名と位置関係は p.22 の断面図。素子の仕切りは模式。' },
    feed: { name: '開閉器と直列リアクトル側の電線', role: 'コンデンサを入れたり切ったりする開閉器と、直列リアクトルからの電線。', touch: '開いたあとの再投入は5分以上あける（放電抵抗付き）。', links: ['term'], ev: 'simp', note: '場面の説明用。開閉器の種類（VCS・LBSなど）は設備による。' },
    gclamp: { name: '短絡接地器具', role: '停電した端子を3相まとめて接地し、残った電荷を抜き、誤って電圧が来ても作業者を守る。', touch: '接地側を先に接地端子へつなぎ、それから端子側を当てる。外すときは逆の順。', links: ['term', 'gnd'], ev: 'simp', note: '一般的な停電作業の器具。使い方は社内手順に従う。' },
    meg: { name: '絶縁抵抗計（メガ）', role: '直流の電圧をかけて、端子とケース（接地）のあいだの漏れ電流から絶縁抵抗を出す。L を端子、E を接地端子へ。', links: ['term', 'gnd'], ev: 'simp', note: '場面の説明用。測定電圧・判定値は社内基準に従う。大地間絶縁抵抗は p.24 の点検項目。' }
  };
  function P(part, mat, x) { var o = { part: part }; if (mat) o.mat = mat; for (var k in x || {}) o[k] = x[k]; return o; }
  function lerp(a, b, k) { return a + (b - a) * k; }

  function build(G, st, mode) {
    var bg = st.bulge || 0, Dz = D + bg * 0.3, op = mode === 'op';
    /* ---------- 外側 ---------- */
    G.box(W, H, Dz, 0, H / 2, 0, STEEL, P('can', 'paint', { shell: true, shellAlpha: 0.13 }), 0.03);
    G.fix('lid', function (g) {
      g.box(W + 0.04, 0.05, D + 0.02, 0, TOP + 0.01, 0, 0x8c939a, P('can', 'paint', { shell: true, shellAlpha: 0.1 }), 0.012);
    });
    [-1, 1].forEach(function (s) { G.at(s * (W / 2 + 0.03), 0.025, 0, function () { G.plate([[-0.03, -D / 2], [0.27, -D / 2], [0.27, D / 2], [-0.03, D / 2]], [{ b: [0.17, -0.4, 0.16, 0.12, 0.05] }, { b: [0.17, 0, 0.16, 0.12, 0.05] }, { b: [0.17, 0.4, 0.16, 0.12, 0.05] }], 0.05, 0, 0, 0, 0x7f8a90, P('foot', 'paint'), { axis: 'y' }); G.box(0.05, 0.3, D, 0, 0.17, 0, 0x7f8a90, P('foot', 'paint')); }, { ry: s > 0 ? 0 : Math.PI }); });
    /* 正面の表示と右の端面 */
    var zf = Dz / 2 + 0.004;
    G.decal(0.44, 0.5, -1.4, 0.8, zf, { id: 'scCap', px: 140, bg: '#f4f4ef', border: '#555', draw: function (x, w, h, F) { x.fillStyle = '#1a1a1a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.2 + 'px ' + F; x.fillText('容量表示', w / 2, h * 0.28); x.font = '900 ' + h * 0.24 + 'px ' + F; x.fillText('kvar', w / 2, h * 0.66); } }, P('label'));
    G.decal(0.56, 0.5, 0.55, 0.8, zf, { id: 'scWarn', px: 160, bg: '#f2f0e6', border: '#c79a12', draw: function (x, w, h, F) { x.fillStyle = '#f2c230'; x.fillRect(w * 0.06, h * 0.08, w * 0.88, h * 0.2); x.fillStyle = '#1a1a1a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 ' + h * 0.15 + 'px ' + F; x.fillText('⚠ 危険・注意', w / 2, h * 0.18); x.font = '700 ' + h * 0.1 + 'px ' + F; ['開放後も電荷が残る', '再投入は5分以上', '接地してから触る'].forEach(function (t, i) { x.fillText(t, w / 2, h * (0.45 + i * 0.17)); }); } }, P('label'));
    G.fix('side', function (g) {
      g.decal(0.62, 0.34, W / 2 + 0.004, 1.15, 0, { id: 'scNp', px: 140, bg: '#d9dcdd', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.22 + 'px ' + F; x.fillText('進相コンデンサ', w / 2, h * 0.25); x.font = '600 ' + h * 0.16 + 'px ' + F; x.fillText('7.02kV 3相 50/60Hz', w / 2, h * 0.55); x.fillText('（学習用の模型）', w / 2, h * 0.8); } }, P('label'), { ry: Math.PI / 2 });
      g.decal(0.2, 0.14, W / 2 + 0.004, 0.94, 0, { id: 'scE', px: 70, bg: '#f2f2ea', draw: function (x, w, h) { x.strokeStyle = '#1f5d14'; x.lineWidth = h * 0.1; x.beginPath(); x.moveTo(w / 2, h * 0.1); x.lineTo(w / 2, h * 0.45); [[0.25, 0.45], [0.35, 0.65], [0.44, 0.85]].forEach(function (q) { x.moveTo(w * q[0], h * q[1]); x.lineTo(w * (1 - q[0]), h * q[1]); }); x.stroke(); } }, P('gnd'), { ry: Math.PI / 2 });
      g.bolt(0.06, 0.12, W / 2, 0.75, 0, 'x', P('gnd', 'silver')); g.cyl(0.1, 0.02, W / 2 + 0.01, 0.75, 0, SV, 'x', P('gnd', 'silver'));
    });
    /* ブッシング・絶縁キャップ・主回路端子 */
    BX.forEach(function (x, i) {
      G.fix('bush' + i, function (g) {
        g.cyl(0.21, 0.08, x, TOP + 0.04, 0, 0x8c939a, 'y', P('can', 'paint'));
        g.ins(0.15, 0.34, 1.2, 3, x, TOP + 0.66, 0, POR, P('bush', 'ceramic'), { span: 0.8, r2: 0.29 });
        g.lathe([[0, 0], [0.24, 0], [0.27, 0.06], [0.27, 0.18], [0.24, 0.5], [0.2, 0.7], [0.12, 0.8], [0, 0.8]], x, CAPY, 0, BLK, P('capi', 'rubber', { shell: true, shellAlpha: 0.22 }), { seg: 30 });
        [0, Math.PI].forEach(function (a) { g.at(x, CAPY + 0.4, 0, function () { g.box(0.1, 0.12, 0.1, 0.24, 0, 0, BLK, P('capi', 'rubber', { shell: true, shellAlpha: 0.22 })); }, { ry: a + Math.PI / 2 }); });
      });
      var ph = PH[i];
      G.fix('term' + i, function (g) {
        g.cyl(0.06, 0.6, x, TOP + 1.42, 0, CU, 'y', P('term', 'cu', { layer: 'int', cond: 'v', ph: ph }));
        g.cyl(0.09, 0.08, x, TY - 0.12, 0, SV, 'y', P('term', 'silver', { layer: 'int', cond: 'v', ph: ph }), { seg: 6 });
        g.box(0.26, 0.06, 0.16, x, TY - 0.2, 0, SV, P('term', 'silver', { layer: 'int', cond: 'v', ph: ph }));
      });
    });
    /* ---------- 中（模式） ---------- */
    G.box(W - 0.1, H - 0.12, Dz - 0.1, 0, H / 2, 0, 0xd9a93a, P('oil', 'oil', { layer: 'int', alpha: 0.1, nopick: true, noex: true }));
    BX.forEach(function (x, i) {
      var ph = PH[i];
      G.fix('elem' + i, function (g) { for (var k = 0; k < 6; k++) g.box(0.12, 0.9, 0.66, x - 0.3 + k * 0.12, YE, -0.02, k % 2 ? 0x8a9399 : 0xbcc5cc, P('elem', 'steel', { layer: 'int', cond: 'e', ph: ph }), 0.02); });
      if (st.fault && i === 0) G.box(0.13, 0.92, 0.67, x - 0.06, YE, -0.02, 0xb83a2b, P('elem', 'plastic', { layer: 'int', emit: 0.4 }));
      G.fix('lead' + i, function (g) {
        g.tube([[x, TOP + 0.02, 0], [x, YN + 0.18, 0], [x, YE + 0.46, -0.02]], 0.035, 0xd8c9a3, P('lead', 'paper', { layer: 'int', cond: 'v', ph: ph }), { sides: 8 });
        g.tube([[x, YN + 0.12, 0], [x + 0.42, YN + 0.05, ZR], [x + 0.42, YE + 0.32, ZR]], 0.018, 0x2f6fa8, P('res', 'cable', { layer: 'int', cond: 'v', ph: ph }), { smooth: false, sides: 6 });
        g.cyl(0.055, 0.6, x + 0.42, YE, ZR, 0x2f6fa8, 'y', P('res', 'plastic', { layer: 'int', cond: 'r', ph: ph }));
        [-0.15, 0, 0.15].forEach(function (d) { g.cyl(0.058, 0.03, x + 0.42, YE + d, ZR, 0xd9a227, 'y', P('res', 'plastic', { layer: 'int', ph: ph })); });
        g.tube([[x + 0.42, YE - 0.32, ZR], [x + 0.42, YB, ZR], [x, YB, ZR]], 0.018, 0x2f6fa8, P('res', 'cable', { layer: 'int', cond: 'n', ph: ph }), { smooth: false, sides: 6 });
        g.tube([[x, YE - 0.46, -0.02], [x, YB + 0.05, 0.1], [x, YB, ZR]], 0.03, 0x6b7f4a, P('neutral', 'cable', { layer: 'int', cond: 'n', ph: ph }), { sides: 6 });
      });
    });
    G.fix('plates', function (g) { [-XG, XG].forEach(function (x) { g.box(0.04, 0.95, D - 0.3, x, YE, 0, 0xd9c9a3, P('splate', 'paper', { layer: 'int' })); }); });
    /* 中性点：外側2相は保安装置を通って中央へ */
    var cut = st.guard ? 0.17 : 0;
    [-1, 1].forEach(function (s) {
      var xo = s * 1.4, xg = s * XG, ph = s < 0 ? 'U' : 'W';
      G.wire([[xo, YB, ZR], [xg, YB, ZR + 0.06], [xg, YN + 0.03, ZR + 0.06], [xg, YN + 0.03, 0.17 + cut]], 0x6b7f4a, 2.2, P('neutral', 'cable', { layer: 'int', cond: 'n', ph: ph }));
      G.wire([[xg, YN + 0.03, -0.17 - cut], [xg, YN + 0.03, -ZR - 0.04], [xg * 0.55, YB, -ZR - 0.04], [0, YB, -0.2], [0, YB, ZR]], 0x6b7f4a, 2.2, P('neutral', 'cable', { layer: 'int', cond: 'n', ph: 'V' }));
      [-1, 1].forEach(function (sz) { G.box(0.3, 0.07, 0.14, xg, YN - 0.03, sz * (D / 2 - 0.1 + bg * 0.15), 0x6f777c, P('splate', 'steel', { layer: 'int' })); });
      G.box(0.26, 0.03, D - 0.34 + bg * 0.3, xg, YN - 0.05, 0, 0xd9c9a3, P('splate', 'paper', { layer: 'int' }));
      G.box(0.16, 0.05, 0.2, xg, YN + 0.02, 0.1 + cut, 0xd9a227, P('guard', 'zinc', { layer: 'int', ph: ph }));
      G.box(0.16, 0.05, 0.2, xg, YN + 0.02, -0.1 - cut, 0xd9a227, P('guard', 'zinc', { layer: 'int', ph: 'V' }));
      if (!st.guard) G.box(0.06, 0.03, 0.06, xg, YN + 0.05, 0, 0xb07a3a, P('guard', 'cu', { layer: 'int' }));
    });
    if (st.spark > 0.02) G.tube([[BX[0] - 0.06, YE + 0.2, 0.32], [BX[0] + 0.02, YE + 0.1, 0.34], [BX[0] - 0.04, YE, 0.33], [BX[0] + 0.05, YE - 0.08, 0.34]], 0.02 + 0.03 * st.spark, 0xb38cff, P('elem', 'arc', { layer: 'int', nopick: true }), { n: 4, sides: 6 });
    if (!op) return;
    scene(G, st, Dz);
  }
  function termPath(x) { return [[x, 5.0, -1.05], [x, 4.2, -0.8], [x, CAPY + 0.4, -0.45], [x, CAPY + 0.4, -0.08], [x, TY - 0.2, 0], [x, TOP + 0.02, 0], [x, YN + 0.18, 0], [x, YE + 0.46, -0.02], [x, YE - 0.46, -0.02], [x, YB, ZR]]; }
  function scene(G, st, Dz) {
    /* 開閉器（直列リアクトル側） */
    G.fix('feed', function (g) {
      g.box(3.8, 0.7, 0.6, 0, 5.5, -1.15, 0xdfe6ea, P('feed', 'paint'), 0.05);
      g.decal(2.2, 0.36, -0.45, 5.52, -0.846, { t: '開閉器 → 直列リアクトル → 電源', fg: '#1a2a3a', px: 90, fs: 0.7 }, P('feed'));
      BX.forEach(function (x, i) { g.tube([[x, 5.15, -1.05], [x, 4.2, -0.8], [x, CAPY + 0.4, -0.45], [x, CAPY + 0.4, -0.1]], 0.06, 0x33383d, P('feed', 'rubber', { cond: 'v', ph: PH[i] }), { sides: 10 }); });
    });
    G.box(0.4, 0.3, 0.05, 1.45, 5.52, -0.83, st.closed ? 0xc0392b : 0x2f8a4e, P('feed', 'plastic'));
    G.decal(0.34, 0.24, 1.45, 5.52, -0.80, { t: st.closed ? '入' : '開', fg: '#fff', px: 70, fs: 0.85 }, P('feed'));
    /* 充電電流：交流なので向きが入れかわる */
    if (st.closed && !st.guard && !st.gndOn) BX.forEach(function (x, i) { var p = termPath(x); if (i !== 1) p = p.concat([[i ? XG : -XG, YB, ZR + 0.06], [i ? XG : -XG, YN + 0.03, 0.1], [i ? XG : -XG, YN + 0.03, -0.3], [0, YB, -0.2], [0, YB, ZR]]); G.flow(p, { ac: true, col: st.surge ? 'bad' : 'cur', m: P('elem', null, { layer: 'int' }) }); });
    /* 放電：各相の素子 → 並列の放電抵抗 → 素子 */
    if (st.dis) BX.forEach(function (x) { G.flow([[x, YE + 0.46, -0.02], [x, YN + 0.12, 0], [x + 0.42, YN + 0.05, ZR], [x + 0.42, YE, ZR], [x + 0.42, YB, ZR], [x, YB, ZR], [x, YB + 0.05, 0.1], [x, YE - 0.46, -0.02], [x, YE, -0.02]], { closed: true, speed: 0.3, n: 8, m: P('res', null, { layer: 'int' }) }); });
    /* 短絡接地器具 */
    if (st.gndOn || st.arcG > 0.02) {
      var gp = [[1.75, TY + 0.32, 0.25], [2.55, 2.6, 0.45], [2.55, 0.75, 0.3], [W / 2 + 0.12, 0.75, 0]];
      G.box(3.2, 0.06, 0.06, 0, TY + 0.32, 0.25, SV, P('gclamp', 'silver'));
      BX.forEach(function (x) { G.box(0.14, 0.2, 0.12, x, TY - 0.04, 0, 0xd9a227, P('gclamp', 'zinc')); G.rod([x, TY + 0.06, 0.02], [x, TY + 0.32, 0.25], 0.025, SV, P('gclamp', 'silver')); });
      G.wire(gp, 0x3b6d11, 4, P('gclamp', 'cable'));
      if (st.arcG > 0.02) { BX.forEach(function (x) { G.tube([[x - 0.08, TY + 0.08, 0.06], [x + 0.05, TY + 0.02, 0.0], [x - 0.04, TY - 0.06, 0.05]], 0.03 + 0.04 * st.arcG, 0xb38cff, P('gclamp', 'arc', { nopick: true }), { n: 4, sides: 6 }); G.flow([[x, YE, -0.02], [x, TOP, 0], [x, TY, 0], [x, TY + 0.32, 0.25], [1.75, TY + 0.32, 0.25]], { col: 'bad', speed: 1.4, n: 5, m: P('gclamp') }); }); G.flow(gp, { col: 'bad', speed: 1.4, m: P('gclamp') }); }
    }
    /* 絶縁抵抗計 */
    if (st.ir) {
      var MG = [-3.2, 1.0, 1.35], Lp = [[MG[0] + 0.3, MG[1] + 0.32, MG[2] - 0.1], [-2.6, 3.9, 0.6], [BX[0], TY + 0.25, 0.1], [BX[0], TY - 0.08, 0]], Ep = [[MG[0] - 0.2, MG[1] - 0.33, MG[2]], [MG[0] - 0.2, 0.04, 1.4], [2.5, 0.04, 1.0], [2.5, 0.75, 0.3], [W / 2 + 0.12, 0.75, 0]];
      G.box(0.9, 0.66, 0.5, MG[0], MG[1], MG[2], 0xf2e6c9, P('meg', 'plastic'), 0.05); G.decal(0.6, 0.2, MG[0], MG[1] + 0.1, MG[2] + 0.252, { t: 'メガ（直流）', fg: '#1a2a3a', px: 60, fs: 0.8 }, P('meg'));
      G.wire(Lp, 0xd85a30, 3, P('meg', 'cable')); G.wire(Ep, 0x3b6d11, 3, P('meg', 'cable'));
      if (st.irflow) {
        var U = BX[0], path = Lp.concat([[U, TOP, 0], [U, YN + 0.12, 0], [U + 0.42, YN + 0.05, ZR], [U + 0.42, YB, ZR], [U, YB, ZR], [-XG, YB, ZR + 0.06], [-XG, YN + 0.03, ZR + 0.06], [-XG, YN + 0.03, 0.17]]);
        if (!st.guard) path = path.concat([[-XG, YN + 0.03, -0.3], [0, YB, -0.2], [0, YB, ZR], [0.42, YB, ZR], [0.42, YN + 0.05, ZR], [0, YN + 0.12, 0], [0, TY, 0]]);
        G.flow(path, { speed: 0.35, n: 12, m: P('res', null, { layer: 'int' }) });
        if (!st.guard) G.flow([[0, YB, ZR], [XG, YN + 0.03, -0.3], [XG, YN + 0.03, ZR + 0.06], [XG, YB, ZR + 0.06], [1.4, YB, ZR], [1.82, YB, ZR], [1.82, YN + 0.05, ZR], [1.4, YN + 0.12, 0], [1.4, TY, 0]], { speed: 0.35, n: 6, m: P('res', null, { layer: 'int' }) });
        G.flow([[-1.0, YE, 0.32], [-1.0, YE, Dz / 2], [W / 2, 0.75, 0.3], [W / 2 + 0.12, 0.75, 0]].concat(Ep.slice().reverse()), { col: 'bad', speed: 0.2, n: 6, m: P('can') });
      }
    }
  }
  function tint(m, st, mode) {
    if (mode !== 'op' || !m.cond) return null;
    var V = [240, 153, 123];
    if (st.ir && st.irflow && (m.cond === 'v' || m.cond === 'r' || m.cond === 'n' || m.cond === 'e')) { if (!st.guard || m.ph === 'U') return { c: V, k: 0.5 }; return null; }
    if (st.gndOn) return null;
    if (st.closed) { if (m.cond === 'n' && st.guard) return null; return { c: st.surge ? [226, 75, 74] : V, k: st.surge ? 0.6 : m.cond === 'n' ? 0.25 : 0.6 }; }
    if (st.q > 0.02 && m.cond !== 'n') return { c: V, k: lerp(0.18, 0.5, Math.min(1, st.q)) };
    return null;
  }
  function explode(part, m) {
    var s = m.ph === 'U' ? -1 : m.ph === 'W' ? 1 : 0;
    var E = { capi: [0, 1.5, 0], term: [0, 1.0, 0], bush: [0, 0.55, 0], lead: [0, 0.3, 0.9], elem: [0, 0, 1.7], res: [s * 0.25, -0.1, 2.4], neutral: [0, -0.55, 0.9], guard: [0, 1.3, 0.9], splate: [0, 0.9, 0.9], foot: [0, -0.3, 0], label: [0, 0, 0.35], gnd: [0.4, 0, 0], can: [0, 0, -1.1], oil: false };
    var o = E[part]; if (o === false) return false; return o || [0, 0, 0];
  }
  var labels = [
    { part: 'capi', t: '絶縁キャップ', p: [1.4, CAPY + 0.5, 0] }, { part: 'bush', t: 'ブッシング', p: [-1.4, TOP + 0.6, 0] }, { part: 'can', t: '容器胴', p: [-0.5, 0.3, 0.6], layer: 'ext-only' },
    { part: 'gnd', t: '接地端子 M6', p: [W / 2, 0.75, 0] }, { part: 'label', t: '容量表示・警告ラベル', p: [0.55, 0.8, 0.6], layer: 'ext-only' }, { part: 'foot', t: '取付足', p: [-2.2, 0.05, 0.3], layer: 'ext-only' },
    { part: 'term', t: '主回路端子 M12', p: [0, TY - 0.2, 0], layer: 'int' }, { part: 'elem', t: '内部素子（模式）', p: [-1.4, YE, 0.3], layer: 'int' }, { part: 'res', t: '放電抵抗', p: [1.82, YE, ZR], layer: 'int' },
    { part: 'guard', t: '保安装置（可断片）', p: [-XG, YN, 0], layer: 'int' }, { part: 'neutral', t: '中性点', p: [0, YB, ZR], layer: 'int' }, { part: 'lead', t: 'リード線', p: [1.4, YN, 0], layer: 'int' }, { part: 'splate', t: '支持板', p: [XG, YN - 0.05, 0.3], layer: 'int' },
    { part: 'feed', t: '開閉器・リアクトルへ', p: [0, 5.5, -1.15], layer: 'int', modes: ['op'] }, { part: 'gclamp', t: '短絡接地器具', p: [0, TY + 0.32, 0.25], modes: ['op'], when: function (s) { return s.gndOn; } }, { part: 'meg', t: '絶縁抵抗計', p: [-3.2, 1.0, 1.35], modes: ['op'], when: function (s) { return s.ir; } },
    { t: '電荷が残っている', p: [-0.3, TY + 0.6, 0], hot: true, modes: ['op'], when: function (s) { return !s.closed && s.q > 0.05 && !s.gndOn; } },
    { t: 'ケースがふくらむ', p: [0, 0.3, 0.85], hot: true, modes: ['op', 'int'], when: function (s) { return s.bulge > 0.3; } },
    { t: '可断片が切れた', p: [XG, YN + 0.2, 0], hot: true, layer: 'int', when: function (s) { return s.guard; } },
    { t: '自己回復', p: [-1.4, YE + 0.25, 0.4], hot: true, layer: 'int', when: function (s) { return s.spark > 0.5; } },
    { t: 'V・W に届かない', p: [1.4, TY + 0.3, 0], hot: true, modes: ['op'], when: function (s) { return s.ir && s.irflow && s.guard; } },
    { t: 'V・W も同じ電位', p: [1.4, TY + 0.3, 0], hot: true, modes: ['op'], when: function (s) { return s.ir && s.irflow && !s.guard; } }
  ];

  /* ================= いじる ================= */
  function Seq(L) { var s = [], V = Object.assign({}, L); return { L: V, list: s, add: function (e) { if (Array.isArray(e)) e.forEach(this.add, this); else { if (e.st) Object.assign(V, e.st); s.push(e); } return this; } }; }
  var PEAK = '約5.7kV（7.02kV×√2÷√3）';
  function volt(s) { return s.closed ? (s.gndOn ? '接地（危険な状態）' : '運転中（線間 約7.02kV）') : s.gndOn ? '0V（接地ずみ）' : s.dc ? 'メガの直流で充電' : s.q > 0.5 ? '残留電荷（最大 約5.7kV）' : s.q > 0.002 ? '50V以下（カタログ値）' : 'ほぼ0V'; }
  var ops = {
    init: { closed: true, q: 1, mins: 0, dis: false, gndOn: false, arcG: 0, ir: false, irflow: false, dc: false, spark: 0, fault: false, bulge: 0, guard: false, resOpen: false, surge: false },
    hello: '橙色の名前か、下のボタンを押してください', about: 'はじめは「運転中」。開閉器を開いても端子には電荷が残ります。放電・接地・絶縁抵抗測定の順番や、わざと故障させたときの動きを確かめられます。',
    tries: [
      { t: '開いてすぐ端子に触ると？', ops: ['sw', 'touch'] },
      { t: '5分待って、接地してから', ops: ['sw', 'wait', 'gnd', 'touch'] },
      { t: '開いてすぐ再投入すると？', ops: ['sw', 'sw'] },
      { t: '放電抵抗が切れていたら？', ops: ['resf', 'sw', 'wait', 'touch'] },
      { t: '保安装置が動いたあとのメガは？', ops: ['fault', 'sw', 'wait', 'gnd', 'gnd', 'ir'] },
      { t: 'ふつうのメガ（1か所で3相）', ops: ['sw', 'wait', 'gnd', 'gnd', 'ir'] },
      { t: '小さな絶縁破壊は？', ops: ['spark'] }
    ],
    read: function (s) {
      return [['開閉器', s.closed ? '入' : '開', s.closed ? 'warn' : ''], ['端子の電圧', volt(s), s.closed || s.q > 0.05 || s.dc ? 'on' : 'good'], ['充電電流', s.closed && !s.guard && !s.gndOn ? '流れている（進み電流・交流）' : 'なし'], ['放電抵抗', s.resOpen ? '断線' : '正常', s.resOpen ? 'on' : ''], ['保安装置', s.guard ? '可断片が切れた' : '通電', s.guard ? 'on' : ''], ['ケース', s.bulge > 0.3 ? 'ふくらみ' : '正常', s.bulge > 0.3 ? 'on' : ''], ['接地器具', s.gndOn ? '付いている' : 'なし'], ['開放からの時間', s.closed ? '―' : s.mins + '分']];
    },
    list: [
      { id: 'sw', g: '開閉と放電', t: function (L) { return L.closed ? '開閉器を開く' : '開閉器を入れる'; }, tag: '開閉器', part: 'feed', at: [1.45, 5.5, -0.85], do: function (L) {
        if (L.closed) {
          var cut = !L.guard;
          return { s: 'warn', t: '開いた。でも端子には電荷が残っている', x: cut ? 'コンデンサの電流は電圧より90°進んでいる。電流がゼロで切れた瞬間、電圧はほぼ波高値なので、素子には' + PEAK + 'ほどの電荷が残る。内蔵の放電抵抗が逃がし、開放5分後に50V以下になる（カタログ p.2〜3）。' : '保安装置が切れていて、電流はもう流れていなかった。素子に残った電荷は放電抵抗が逃がす。', hz: '開いた直後は、端子にも電線にも触れない。5分待ち、検電・接地してから。', seq: [{ t: '開閉器を開く', p: 'feed', st: { closed: false, surge: false, mins: 0, q: 1 }, d: 0.4 }, { t: '電流ゼロで切れ、素子に電荷が残る', p: 'elem' }, { t: '放電抵抗に電流が流れ始める', p: 'res', st: { dis: !L.resOpen } }] };
        }
        if (L.gndOn) return { s: 'ng', t: '投入しない：接地器具が付いている', x: 'このまま入れると、端子を接地した所へ電源をつなぐことになり、三相の地絡短絡になる。上位の保護が動作して、ほかの設備まで停電する。先に接地器具を外す。', seq: [{ t: '開閉器を入れようとする', p: 'feed' }, { t: '接地器具が付いたまま。ここで止める', p: 'gclamp', s: 'ng' }] };
        if (L.ir) return { s: 'ng', t: '投入しない：絶縁抵抗計がつながっている', x: '測定のリードを外してから。', seq: [{ t: 'メガのリードがつながったまま', p: 'meg', s: 'ng' }] };
        var res = L.q > 0.05 || L.dc;
        var q = Seq(L); q.add({ t: '開閉器を入れる', p: 'feed', st: { closed: true, dis: false, q: 1, dc: false }, d: 0.4 });
        if (L.guard) { q.add({ t: '保安装置が切れていて、電流は流れない', p: 'guard', s: 'warn' }); return { s: 'warn', t: '入れたが、電流は流れない', x: '可断片が切れて中性点側の道がない。端子には電圧がかかっている。ふくらんだコンデンサは交換する。', seq: q.list }; }
        if (res) { q.add({ t: '残った電荷に電源の電圧が重なる', p: 'elem', s: 'ng', st: { surge: true }, d: 0.3 }); q.add({ t: '大きな突入電流と過電圧が出る', p: 'term', s: 'ng', w: 1.6 }); q.add({ t: 'しばらくして落ち着く', p: 'elem', st: { surge: false } }); return { s: 'ng', t: '電荷が残ったまま再投入した', x: '開放から再投入まで、放電抵抗付きは5分以上あける（放電コイル付きは5秒以上）。残留電荷が放電しきらないうちに入れると、コンデンサと母線に過電圧が出る（カタログ p.24）。この形式の放電抵抗は、開放5分後に50V以下。', hz: '自動力率調整で頻繁に開閉する設備は、再投入の間隔の設定を確かめる。', seq: q.list }; }
        q.add({ t: '充電電流（進み電流）が流れる', p: 'elem' });
        return { t: '入れた', x: '開放から5分以上たって、電荷はほぼ抜けていた。進み電流が流れて、遅れ電流の多い負荷の力率を良くする。電流の向きは半周期ごとに入れかわる。', seq: q.list };
      } },
      { id: 'wait', g: '開閉と放電', t: '5分待つ', part: 'res', show: function (L) { return !L.closed; }, do: function (L) {
        var m = L.mins + 5;
        if (L.gndOn) return { t: '接地しているので、電荷はもうない', x: '', seq: [{ t: '5分たつ', p: 'gclamp', st: { mins: m } }] };
        if (L.resOpen && (L.q > 0.05 || L.dc)) return { s: 'ng', t: '5分たっても電荷が残っている', x: '放電抵抗が断線していると、電荷の逃げ道がない。絶縁がよいほど長く残る。見た目ではわからないので、検電器で確かめ、接地器具で放電する。', hz: '時間がたったから大丈夫、とは決めない。', seq: [{ t: '5分たつ', p: 'res', st: { mins: m, dis: false }, d: 0.4 }, { t: '放電抵抗が切れていて、電荷が逃げない', p: 'res', s: 'ng' }] };
        if (L.q < 0.01 && !L.dc) return { t: 'もう放電している', x: '', seq: [{ t: '5分たつ', p: 'res', st: { mins: m } }] };
        return { t: '50V以下まで下がった', x: '各相の素子の電荷が、並列の放電抵抗を回って減った。カタログでは開放5分後に50V以下（p.2〜3）。', hz: '50V以下でも0ではない。触る前に検電し、接地して残りを抜く。', seq: [{ t: '放電抵抗に電流が流れ続ける', p: 'res', st: { dis: true }, d: 0.3, w: 1.6 }, { t: '5分たって、端子は50V以下', p: 'term', st: { q: 0.008, dc: false, dis: false, mins: m } }] };
      } },
      { id: 'gnd', g: '開閉と放電', t: function (L) { return L.gndOn ? '接地器具を外す' : '接地器具を付ける'; }, tag: '接地器具', part: 'gclamp', at: [1.9, 2.4, 0.4], on: function (L) { return L.gndOn; }, do: function (L) {
        if (L.gndOn) return { t: '接地器具を外した', x: '端子側を先に外し、接地側をあとで外す。', seq: [{ t: '端子側を外し、次に接地側を外す', p: 'gclamp', st: { gndOn: false } }] };
        if (L.closed) return { s: 'ng', t: '付けない：運転中', x: '充電中の端子を接地すると地絡短絡になる。開閉器を開いて、検電してから。', seq: [{ t: '開閉器が入ったまま。ここで止める', p: 'feed', s: 'ng' }] };
        if (L.q > 0.05 || L.dc) return { s: 'warn', t: '残った電荷が一気に流れた', x: (L.dc ? '絶縁抵抗計の直流で充電されていた電荷が' : '放電しきる前に当てたので、残った電荷が') + '接地線を通って一気に流れ、火花が出た。接地器具は、先に接地側をつないでから端子に当てるので、人の体は通らない。', hz: '火花で驚いて手を離さない。絶縁の柄を持って当てる。', seq: [{ t: '接地側を接地端子へつなぐ', p: 'gnd', d: 0.3 }, { t: '端子に当てると、火花が出る', p: 'gclamp', s: 'warn', st: { gndOn: true, arcG: 1, dis: false }, d: 0.2, w: 1.2 }, { t: '電荷が抜けて0Vになる', p: 'term', st: { arcG: 0, q: 0, dc: false } }] };
        return { t: '残りの電荷を抜いた', x: '接地しているあいだは、端子は0V。ここで初めて手を触れてよい。', seq: [{ t: '先に接地側を接地端子へつなぐ', p: 'gnd', d: 0.3 }, { t: '端子側を3相に当てる', p: 'gclamp', st: { gndOn: true, q: 0, dc: false, dis: false } }] };
      } },
      { id: 'touch', g: '開閉と放電', t: '端子にさわる', part: 'term', at: [-1.4, TY + 0.1, 0.2], tag: '端子にさわる', do: function (L) {
        var reach = { t: '端子に手を伸ばす', p: 'term', d: 0.3 };
        if (L.closed) return { s: 'ng', t: 'さわらない：運転中', x: '絶縁キャップの中の端子には、線間約7.02kVがかかっている。', seq: [reach, { t: '充電中。ここで止める', p: 'term', s: 'ng' }] };
        if (L.gndOn) return { t: 'さわってよい', x: '接地器具で3相とも接地されている。端子の締付け（20〜30N・m）や発熱の跡を確かめられる。', seq: [reach, { t: '接地されているので0V', p: 'gclamp' }] };
        if (L.q > 0.05 || L.dc) return { s: 'ng', t: '残った電荷で感電するところだった', x: L.dc ? '絶縁抵抗計の直流で素子が充電されていた。測ったあとは接地して放電する。' : L.resOpen && L.mins > 0 ? L.mins + '分たっても、放電抵抗が断線していて電荷が逃げていなかった。時間では判断せず、検電して接地する。' : '開閉器を開いても、素子には' + PEAK + 'ほどの電荷が残る。放電抵抗が働いていても、50V以下になるまで5分かかる。', hz: '開いたあとは、待つ・検電する・接地する、の順。', seq: [reach, { t: '端子に電荷が残っている。止める', p: 'elem', s: 'ng' }] };
        if (L.q < 0.002) return { s: 'warn', t: '接地器具を外したまま触っている', x: 'いまは電荷はほぼない。でも作業中に誤って電圧が来ても守れるよう、作業のあいだは接地器具を付けておく。', seq: [reach, { t: '接地器具が付いていない', p: 'gclamp', s: 'warn' }] };
        return { s: 'warn', t: '50V以下。でも0ではない', x: '放電抵抗で50V以下に下がっているが、接地していない。接地器具を付けてから触る。', seq: [reach, { t: '50V以下だが、接地していない', p: 'term', s: 'warn' }] };
      } },
      { id: 'ir', g: '点検', t: '絶縁抵抗を測る（L を U だけ）', tag: 'メガ', part: 'meg', at: [-3.2, 1.0, 1.6], do: function (L) {
        if (L.closed) return { s: 'ng', t: '測らない：運転中', x: '停電・検電・放電してから。', seq: [{ t: '開閉器が入っている', p: 'feed', s: 'ng' }] };
        if (L.q > 0.05) return { s: 'warn', t: '先に放電する', x: '電荷が残っていると、測定値が狂い、測る人も危ない。5分待って接地器具で放電する。', seq: [{ t: '電荷が残っている', p: 'term', s: 'warn' }] };
        if (L.gndOn) return { s: 'warn', t: '0MΩ と出る', x: '接地器具で端子が接地されているので、L と E がつながっている。接地器具を外してから測る（測ったら、また接地して放電する）。', seq: [{ t: '接地器具が付いたまま測る', p: 'gclamp', s: 'warn', st: { ir: true }, d: 0.2 }, { t: '端子が接地されていて0MΩ', p: 'meg', s: 'warn', st: { ir: false } }] };
        var q = Seq(L);
        q.add({ t: 'L を U 端子、E を接地端子へ', p: 'meg', st: { ir: true }, d: 0.4 });
        q.add({ t: '直流をかける。U の放電抵抗 → 中性点へ', p: 'res', st: { irflow: true }, d: 0.3, w: 1.6 });
        if (L.guard) q.add({ t: '可断片が切れていて、V・W に届かない', p: 'guard', s: 'warn', w: 1.8 });
        else q.add({ t: 'V・W の放電抵抗を通り、3端子が同電位', p: 'neutral', w: 1.8 });
        q.add({ t: '素子を充電する電流が減り、指示が上がる', p: 'meg' });
        q.add({ t: '素子は直流で充電されたまま', p: 'elem', s: 'warn', st: { irflow: false, ir: false, dc: true, q: 0.2 } });
        if (L.guard) return { s: 'warn', t: 'U だけでは、V・W は測れていない', x: '「L を1か所に当てれば3相ぶん」は、保安装置が動作していない場合の話。保安装置は外側2相の中性点側に入っているので、可断片が切れると U → 中性点 → V・W の道がなくなる。V・W にもそれぞれ L を当てる。ふくらんで保安装置が動いたコンデンサは、測る前に交換を決める。', hz: '測ったあとは接地して放電してから、リードと手を離す。', seq: q.list };
        return { t: '1か所で3相ぶんまとめて測れた', x: '素子は直流を通さないが、放電抵抗は通す。U の放電抵抗 → 中性点 → V・W の放電抵抗と通って、V・W 端子も U と同じ電位になる（保安装置が動作していない場合）。赤い粒は、絶縁物を通ってケース → E へ戻るわずかな漏れ電流。', hz: '測ったあとの素子には直流の電荷が残る。接地器具で放電してから触る。', seq: q.list };
      } },
      { id: 'swap', g: '点検', t: '新しいコンデンサに交換する', part: 'can', show: function (L) { return L.guard || L.resOpen || L.bulge > 0.3; }, do: function (L) {
        if (L.closed || !L.gndOn) return { s: 'warn', t: '先に開放・放電・接地', x: '交換の作業は、開閉器を開き、5分待ち、接地器具を付けてから。', seq: [{ t: L.closed ? '開閉器が入っている' : '接地器具が付いていない', p: L.closed ? 'feed' : 'gclamp', s: 'warn' }] };
        return { t: '交換した', x: '保安装置・放電抵抗は中にあり、取り替えられない。コンデンサごと交換する。', seq: [{ t: 'コンデンサを交換する', p: 'can', st: { guard: false, resOpen: false, bulge: 0, fault: false, spark: 0 }, d: 0.6 }] };
      } },
      { id: 'spark', g: 'わざと故障させる', bad: true, t: '素子で小さな絶縁破壊', part: 'elem', do: function (L) {
        if (!L.closed || L.guard) return { s: 'warn', t: '電圧がかかっていないので起きない', x: '運転中に起きる現象。先に開閉器を入れる。', seq: [] };
        return { t: '自己回復した', x: '金属蒸着フィルムの素子は、小さな絶縁破壊なら、まわりの蒸着膜が蒸発して離れ、絶縁が戻る（カタログ p.22）。運転は続く。はく電極の素子は自己回復しない（同）。', seq: [{ t: '素子の中で小さな絶縁破壊', p: 'elem', s: 'warn', st: { spark: 1 }, d: 0.2, w: 1.0 }, { t: 'まわりの蒸着膜が蒸発して絶縁が戻る', p: 'elem', st: { spark: 0 } }] };
      } },
      { id: 'fault', g: 'わざと故障させる', bad: true, t: '素子で大きな故障', part: 'guard', do: function (L) {
        if (L.guard) return { s: 'warn', t: 'もう保安装置が切れている', x: '交換する。', seq: [] };
        if (!L.closed) return { s: 'warn', t: '運転中に起きる故障', x: '先に開閉器を入れる。', seq: [] };
        return { s: 'ng', t: '保安装置が電流路を切った', x: '自己回復しきれない故障で油が分解してガスが出て、内圧でケースがふくらんだ。前後の壁が離れる力で可断片がちぎれ、電流路が切れた（カタログ p.22）。開閉器は入ったままで、端子には電圧がかかっている。カタログは限流ヒューズによる保護も求めている（p.22）。', hz: 'ふくらんだコンデンサは使わない。開放・放電・接地して交換する。点検では、ケースのふくらみが急に大きくなっていないかを見る（p.24）。', seq: [{ t: '素子が絶縁破壊し、自己回復しきれない', p: 'elem', s: 'ng', st: { fault: true }, d: 0.2 }, { t: '油が分解してガスが出て、内圧が上がる', p: 'oil', s: 'ng' }, { t: 'ケースが前後にふくらむ', p: 'can', s: 'ng', st: { bulge: 1 }, d: 1.2 }, { t: '前後の壁が離れ、可断片がちぎれる', p: 'guard', s: 'ng', st: { guard: true }, d: 0.4 }, { t: '中性点側の道が切れ、電流が止まる', p: 'neutral' }] };
      } },
      { id: 'resf', g: 'わざと故障させる', bad: true, t: function (L) { return L.resOpen ? '放電抵抗を直す' : '放電抵抗を断線させる'; }, on: function (L) { return L.resOpen; }, part: 'res', do: function (L) {
        if (L.resOpen) return { t: '放電抵抗を直した（模型）', x: '実機の放電抵抗は中にあって直せない。コンデンサごと交換する。', seq: [{ t: '放電抵抗がつながる', p: 'res', st: { resOpen: false } }] };
        return { s: 'warn', t: '見た目ではまったくわからない', x: '運転中は何も変わらない。開いたあと、電荷がいつまでも残るようになる。', seq: [{ t: '放電抵抗が断線する', p: 'res', s: 'warn', st: { resOpen: true, dis: false } }] };
      } }
    ]
  };
  var base = { closed: true, q: 1, mins: 0, dis: false, gndOn: false, arcG: 0, ir: false, irflow: false, dc: false, spark: 0, fault: false, bulge: 0, guard: false, resOpen: false, surge: false };
  var scenarios = [
    { name: '開いたあとの放電', steps: [
      { t: '運転中', x: '交流なので、半周期ごとに充電と放電をくり返し、進み電流が流れる。', s: 'ok', st: { closed: true, q: 1 } },
      { t: '開閉器で電源から切り離す', x: '電流がゼロで切れた瞬間、電圧はほぼ波高値。素子には' + PEAK + 'ほどの電荷が残り、端子に電圧が残る（うすいオレンジ）。', s: 'warn', st: { closed: false, q: 1 }, hz: '切ってすぐは端子に電圧が残っている。触れない。' },
      { t: '放電抵抗が電荷を逃がす', x: '各相の素子と並列に入った放電抵抗を回って、電荷がゆっくり減る。カタログでは開放5分後に50V以下。', s: 'warn', st: { dis: true } },
      { t: '5分たって50V以下', x: 'それでも0ではない。作業の前は検電し、接地器具で残りの電荷を抜く。', s: 'ok', st: { dis: false, q: 0.008 }, hz: '放電抵抗付きは、再投入まで5分以上あける（カタログ p.24）。' },
      { t: '接地器具を付ける', x: '接地側を先に接地端子へ、それから端子側を3相に当てる。これで端子は0V。', s: 'ok', st: { gndOn: true, q: 0 } }
    ] },
    { name: '絶縁抵抗（1端子で3相）', steps: [
      { t: '測定の準備', x: '停電・検電・放電し、端子につながる電線（直列リアクトル側）を外してコンデンサだけにする。接地器具は測定のあいだだけ外す。', s: 'ok', st: { closed: false, q: 0, gndOn: false } },
      { t: 'L を U 端子1か所、E を接地端子へ', x: '絶縁抵抗計の L を U 端子だけに当て、E をケースの接地端子につなぐ。', s: 'ok', st: { ir: true } },
      { t: 'V・W 端子も同じ電位になる', x: '素子は直流を通さないが、放電抵抗は通す。U の放電抵抗 → 中性点 → V・W の放電抵抗と通って、V・W 端子も U と同じ電位になる。保安装置が動作していない場合は、U 1か所で3相ぶんを測れる。赤い粒はケース → E へ戻るわずかな漏れ電流。', s: 'ok', st: { irflow: true } },
      { t: '保安装置が動作していると', x: '保安装置は外側2相（U・W）の中性点側に入っている。可断片が切れていると、U からの道が中性点で切れ、V・W は測れていない。ふくらみがあれば、各端子に当てて測り、交換を決める。', s: 'warn', st: { guard: true, bulge: 1 } },
      { t: '測ったあとは放電してから外す', x: '素子は直流で充電されている。リードを外す前に接地して放電する。', s: 'warn', st: { irflow: false, ir: false, dc: true, q: 0.2, guard: false, bulge: 0 }, hz: '放電せずに触れると感電のおそれ。' }
    ] },
    { name: '内部で故障したとき', steps: [
      { t: '小さな絶縁破壊：自己回復', x: 'まわりの蒸着膜が蒸発して離れ、絶縁が戻る（金属蒸着フィルムの自己回復）。', s: 'warn', st: { closed: true, q: 1, spark: 1 } },
      { t: '大きな故障：ケースがふくらむ', x: '自己回復しきれない故障では、ガスが出てケースの内圧が上がり、容器胴がふくらむ。', s: 'ng', st: { spark: 0, fault: true, bulge: 1 } },
      { t: '保安装置が電流路を切る', x: '前後の壁が離れる力で可断片がちぎれて電流路が切れる。開閉器は入ったままなので、端子には電圧がかかっている。', s: 'ng', st: { guard: true }, hz: 'この形式（PET-FK4N・31.9kvarまで）は保安装置内蔵。53.2kvar以上の PET-FK4 形は内圧式保護用接点付きで、接点は警報ではなく遮断器の引外し回路につなぐ（カタログ p.22）。' }
    ] }
  ];
  function stateList(st) { return [['開閉器', st.closed ? '入' : '開', false], ['端子の電圧', volt(st), !st.closed && (st.q > 0.05 || st.dc)], ['ケース', st.bulge > 0.3 ? 'ふくらみ' : '正常', st.bulge > 0.3], ['保安装置', st.guard ? '切断' : '通電', !!st.guard], ['絶縁抵抗計', st.ir ? 'U 端子に接続' : 'なし', false]]; }
  function svgUpdate(svg, st) {
    var q = function (id) { return svg.querySelector('#' + id); }, show = function (id, on) { var e = q(id); if (e) e.style.display = on ? '' : 'none'; };
    show('sc-guard', st.guard); show('sc-dis', st.dis); show('sc-ir', st.ir); show('sc-irflow', st.ir && st.irflow && !st.guard); show('sc-irflowU', st.ir && st.irflow && st.guard); show('sc-gc', st.gndOn);
    var t = q('sc-msg'); if (t) t.textContent = st.ir && st.irflow ? (st.guard ? '保安装置が切れていて V・W に届かない' : 'U・V・W が同じ電位（保安装置が動作していない場合）') : st.closed ? '' : st.gndOn ? '接地ずみ 0V' : st.q > 0.05 || st.dc ? '電荷が残っている' : '';
  }
  var M = {
    title: '高圧進相コンデンサ', parts: parts,
    partOrder: ['can', 'foot', 'label', 'bush', 'capi', 'term', 'gnd', 'oil', 'elem', 'lead', 'res', 'neutral', 'guard', 'splate', 'feed', 'gclamp', 'meg'],
    initial: base, build: build, tint: tint, labels: labels, explode: explode, ops: ops, scenarios: scenarios, stateList: stateList, svg: '#scWire', svgUpdate: svgUpdate,
    view: { yaw: -0.55, pitch: 0.25 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.08 }, side: { label: '右の端面', yaw: -1.57, pitch: 0.1 }, top: { label: '上', yaw: -0.2, pitch: 1.25 }, cut: { label: '断面（保安装置）', yaw: -0.3, pitch: 0.35, zoom: 1.8, target: [-0.7, 0.9, 0], mode: 'int', cut: true } },
    modeView: { op: { yaw: -0.5, pitch: 0.22 }, exp: { yaw: -0.7, pitch: 0.3 } },
    banner: { ext: ['参考：日新電機 PET-FK4N（OF式・6%用・保安装置内蔵）', '外形・端子・ラベルの位置はカタログの外形図（図1）に合わせた'], int: ['結線は Y：素子と放電抵抗が並列、外側2相に保安装置（カタログの結線図）', '!素子の数・並び・放電抵抗の位置・線の通り道は模式'], op: ['!電流の向き・大きさ、放電の時間は模式（交流の向きは入れかわる）'], wire: [] }
  };
  if (typeof window !== 'undefined') { window.HV_MODELS = window.HV_MODELS || {}; window.HV_MODELS.sc = M; }
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})();
