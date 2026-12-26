/* 高圧進相コンデンサ（参考：日新電機 PET-FK4N OF式・6%リアクトル用、カタログ「電力用コンデンサ 関連機器」Cat.No.237 R5 2023年10月）
   資料で確かめたこと：完全密閉構造で絶縁油を収納したOF式（p.2）、6%用の定格電圧7.02kV（p.3）、
   放電抵抗内蔵で開放5分後に50V以下（p.3）、保安装置はケース変形力で電流路を切断（p.23）、
   内圧式保護用接点はケース内圧上昇で動作し遮断器の引外し回路へ接続（p.23）、素子は金属蒸着フィルムで自己回復（p.7・p.23）、
   p.23の内部構造図の部品名（絶縁紙チューブ付リード線、支持板、可断片、内部素子）、放電抵抗付きは再投入まで5分以上（p.24）。
   外形は p.3 図1 に合わせた：ケース幅415・奥行110・高さ155、ブッシング3本（140ピッチ・ケース上面から195）、全高350、
   取付足を含む幅470、取付孔 440×80（6-12×16長孔）、接地端子M6は正面右下。
   結線は p.3 図1 の結線図のとおり Y（スター）：各相の素子と放電抵抗を並列にして端子と中性点のあいだに入れ、
   外側2相の中性点側に保安装置（F）が1つずつ入る。保安装置の可断片は、素子の上で前後の壁の支持金具に渡した支持板に付く（p.22 断面図）。
   PET-FK4N（31.9kvarまで）は保安装置内蔵。内圧式保護用接点が付くのは PET-FK4（53.2kvar以上）で、このモデルには描いていない。
   素子の数・並び、放電抵抗の位置は資料になく模式。 1 = 100mm */
(function () {
  'use strict';
  var W = 4.15, D = 1.1, H = 1.55, Y0 = 0.06, BH = 1.95, TOP = Y0 + H;
  var STEEL = 0x8c939a, POR = 0x8d8f8a;
  var BX = [-1.4, 0, 1.4], YE = Y0 + 0.62, YN = Y0 + 1.22, ZR = 0.38;
  var parts = {
    can: { name: '容器胴（ケース）', role: '素子と絶縁油を完全に密閉している鋼板のケース。内部で故障するとガスで内圧が上がり、ふくらむ。', trouble: 'ふくらんでいたら、中で故障してガスが出たしるし。使い続けない。油漏れ・さびも見る。', links: ['oil', 'guard'], ev: 'doc', note: '完全密閉のOF式（カタログ p.2）。外形は図1のとおり：幅415・奥行110・高さ155、取付足を含む幅470、取付孔440×80、全高350（カタログ p.3）。' },
    bush: { name: '端子（ブッシング）', role: '直列リアクトルからの電線をつなぐ主回路端子。上に絶縁キャップをかぶせる。', touch: '切り離した直後は、電圧が残っている。触る前に放電・検電・接地。', trouble: 'ひび・汚れで、表面を伝って放電する。', links: ['lead', 'can'], ev: 'doc', note: '3本・140mmピッチ・ケース上面から195mm、端子はM12、適合電線14〜38mm²（カタログ p.3 図1）。ひだの形は図からの読み取り。' },
    gnd: { name: '接地端子（M6）', role: 'ケースを接地する端子。', links: ['can'], ev: 'doc', note: '正面の右下、M6ボルト、接地線5.5mm²以上（カタログ p.3 図1）。' },
    oil: { name: '絶縁油', role: '素子のすき間を満たして絶縁する。', links: ['can', 'elem'], ev: 'doc', note: 'OF式（カタログ p.2）。油量は4〜5L（p.3）。油の種類は未確認。' },
    elem: { name: '内部素子（金属蒸着フィルム）', role: 'フィルムに金属を蒸着した電極を巻いた素子。小さな絶縁破壊なら、まわりの蒸着膜が蒸発して絶縁が戻る（自己回復）。', trouble: '大きな絶縁破壊では自己回復しきれず、ガスでケースがふくらむ。', links: ['plate', 'lead', 'res', 'neutral'], ev: 'doc', note: '金属蒸着フィルム・自己回復（カタログ p.7・p.22）。各相の素子が端子と中性点のあいだに入る Y 結線（p.3 結線図）。素子の数・並びは資料になく模式。' },
    plate: { name: '支持板（絶縁物）', role: '可断片を載せて、前後の壁の支持金具に渡してある板。素子の仕切りも同じ色で描いた。', links: ['guard', 'elem'], ev: 'simp', note: '部品名と、可断片を支える位置はカタログ p.22 の断面図。素子の仕切りは模式。' },
    lead: { name: '絶縁紙チューブ付リード線', role: '端子と素子をつなぐリード線。絶縁紙のチューブで覆っている。', links: ['bush', 'elem'], ev: 'simp', note: '部品名はカタログ p.22 の図。経路は模式。' },
    neutral: { name: '中性点側の線', role: '3相の素子と放電抵抗の、端子と反対側をまとめる線。外側の2相は保安装置を通って中央の相につながる。', links: ['elem', 'res', 'guard'], ev: 'doc', note: 'Y 結線で、外側2相の中性点側に保安装置（F）が入る（カタログ p.3 図1の結線図）。線の通り道は模式。' },
    guard: { name: '保安装置（可断片）', role: '内部故障でケースがふくらむと、前後の壁が離れる力で可断片がちぎれ、電流路を切って事故の拡大を防ぐ。', touch: 'ケースがふくらむ力で、可断片がちぎれて電流を切る。一度切れると元にもどらない。', links: ['neutral', 'plate', 'can'], ev: 'doc', note: '方式と、素子の上で支持金具・支持板に付く構造はカタログ p.22 の断面図。2つを外側2相の中性点側に入れるのは p.3 の結線図。細かな形は模式。' },
    res: { name: '放電抵抗（内蔵）', role: '電源から切り離したあと、たまった電荷を逃がす抵抗。開放5分後に50V以下。各相の素子と並列に入っていて、中性点でつながるので、直流で見ると3つの端子がつながっている。だから絶縁抵抗はU端子1か所に当てるだけで3相ぶん測れる。', touch: '電源から切ると、自動で電荷を逃がし始める。5分後に50V以下。', trouble: '断線すると、いつまでも電圧が残る。だから放電抵抗を当てにせず、必ず検電・接地する。', links: ['elem', 'bush', 'neutral'], ev: 'doc', note: '内蔵・5分後50V以下はカタログ p.3。各相の素子と並列（端子と中性点のあいだ）は p.3 図1の結線図。位置・形は模式。' },
    sw: { name: '開閉器（VCS・LBSなど）と母線', role: 'コンデンサを電源につないだり切り離したりする開閉器。', links: ['bush'], ev: 'simp', note: '場面の説明用。直列リアクトルは省いて描いた。' },
    stick: { name: '接地線（放電用）', role: '3つの端子をケースの接地へつなぎ、残っている電荷を抜く。作業中もつないだままにする。', links: ['bush', 'gnd'], ev: 'simp', note: '場面の説明用。手順は社内の作業手順に従う。' },
    meg: { name: '絶縁抵抗計（メガ）', role: '直流の電圧をかけて、端子とケース（接地）のあいだに流れるわずかな漏れ電流から絶縁抵抗を出す。L を U 端子、E を接地端子へ。', links: ['bush', 'gnd'], ev: 'simp', note: '場面の説明用。測定電圧・判定値は社内基準に従う。' }
  };
  function Q(part, mat, x) { var o = { part: part, mat: mat }; for (var k in x || {}) o[k] = x[k]; return o; }
  function build(G, st, mode) {
    var bulge = st.bulge || 0;
    /* 容器胴（板厚つきの箱。ふくらみは前後の面の張り出しで表す） */
    G.can(W, H, D + (st.bk || 0), 0.045, 0, Y0 + H / 2, 0, STEEL, Q('can', 'paint', { shell: true, shellAlpha: 0.15, solid: true }), 0.09);
    if (bulge > 0.02) [-1, 1].forEach(function (s) { G.at(0, Y0 + H / 2, s * D / 2, function () { G.lathe([[0.72, 0], [0.6, 0.05 * bulge], [0.35, 0.14 * bulge], [0, 0.19 * bulge]], 0, 0, 0, STEEL, Q('can', 'paint', { shell: true, shellAlpha: 0.2, ds: true }), { dyn: true, seg: 40 }); }, { rx: s * Math.PI / 2 }); });
    G.fix('can', function (g) {
      g.box(W + 0.05, 0.05, D + 0.05, 0, TOP + 0.01, 0, 0x7a8288, Q('can', 'paint'), 0.02);
      [-1, 1].forEach(function (sx) {
        g.plate({ b: [sx * (W / 2 + 0.09), 0, 0.36, D, 0.04] }, [{ b: [sx * 2.2, 0.4, 0.16, 0.12, 0.05] }, { b: [sx * 2.2, -0.4, 0.16, 0.12, 0.05] }], 0.05, 0, 0.03, 0, 0x7a8288, Q('can', 'paint'), { axis: 'y' }); g.box(0.05, 0.4, D * 0.8, sx * (W / 2 + 0.01), 0.24, 0, 0x7a8288, Q('can', 'paint'));
        g.plate({ b: [0, TOP - 0.22, 0.34, 0.3, 0.05] }, [{ c: [0, TOP - 0.18], r: 0.08 }], 0.05, sx * (W / 2 + 0.03), 0, 0, 0x7a8288, Q('can', 'paint'), { axis: 'x' });
      });
      /* 銘板・注意と接地端子 M6 */
      g.decal(1.0, 0.66, -1.2, Y0 + 0.8, D / 2 + 0.006, { id: 'scnp', px: 280, bg: '#e2e5e6', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.17 + 'px ' + F; x.fillText('進相コンデンサ', w / 2, h * 0.15); x.textAlign = 'left'; x.font = '600 ' + h * 0.105 + 'px ' + F; ['定格電圧 7.02kV（6%用）', '放電抵抗 内蔵', '開放5分後 50V以下', '（学習用の模型）'].forEach(function (t, i) { x.fillText(t, w * 0.06, h * (0.37 + i * 0.17), w * 0.9); }); } }, Q('can', null, { modes: ['ext', 'exp', 'op'] }));
      g.decal(0.95, 0.5, 0.25, Y0 + 0.8, D / 2 + 0.006, { id: 'scw', px: 220, bg: '#f2c230', draw: function (x, w, h, F) { x.fillStyle = '#1a1a1a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 ' + h * 0.24 + 'px ' + F; x.fillText('注意', w / 2, h * 0.22); x.font = '800 ' + h * 0.19 + 'px ' + F; x.fillText('残留電荷に', w / 2, h * 0.52, w * 0.9); x.fillText('触れるな', w / 2, h * 0.78, w * 0.9); } }, Q('can', null, { modes: ['ext', 'exp', 'op'] }));
      g.box(0.18, 0.16, 0.05, 1.15, Y0 + 0.3, D / 2 + 0.02, 0x3b8a2b, Q('gnd', 'plastic')); g.bolt(0.055, 0.1, 1.15, Y0 + 0.3, D / 2 + 0.04, 'z', Q('gnd', 'silver'));
      /* 端子（ブッシング3本・140ピッチ・高さ195。上は絶縁キャップ） */
      BX.forEach(function (x) {
        g.cyl(0.25, 0.06, x, TOP + 0.05, 0, 0x9aa1a7, 'y', Q('bush', 'silver')); g.ins(0.15, 0.33, BH - 0.5, 3, x, TOP + (BH - 0.5) / 2 + 0.05, 0, 0xe9e9e4, Q('bush', 'ceramic', { shell: true, shellAlpha: 0.4 }), { r2: 0.27, tip: 0.035 });
        g.cyl(0.05, 0.5, x, TOP + BH - 0.5, 0, 0xc9874a, 'y', Q('bush', 'cu', { cond: 'v', layer: 'int' })); g.lathe([[0.15, -0.24], [0.21, -0.24], [0.21, 0.12], [0.17, 0.2], [0.09, 0.24], [0, 0.24]], x, TOP + BH - 0.24, 0, 0x2c2c2a, Q('bush', 'plastic', { cond: 'v', shell: true, shellAlpha: 0.5 }));
      });
    });
    /* ---- 中（模式） ---- */
    G.box(W - 0.1, H - 0.1, D - 0.1, 0, Y0 + H / 2, 0, 0xd9a93a, { part: 'oil', layer: 'int', alpha: 0.12, nopick: true });
    /* 素子：フィルムを巻いて平たくつぶした形（相ごとに7枚・模式）と、仕切りの支持板 */
    BX.forEach(function (x, c) {
      for (var k = 0; k < 7; k++) {
        var hot = st.fault && c === 1 && k === 3, X = x - 0.48 + k * 0.16;
        G.box(0.135, 0.95, D - 0.45, X, YE, -0.08, hot ? 0x7a2a1c : (k % 2 ? 0xc4b48a : 0xd6c79e), Q('elem', 'paper', { layer: 'int', solid: true, el: k }), 0.06); G.box(0.11, 0.03, D - 0.5, X, YE + 0.48, -0.08, 0xc9cacc, Q('elem', 'silver', { layer: 'int', el: k })); G.box(0.11, 0.03, D - 0.5, X, YE - 0.48, -0.08, 0xc9cacc, Q('elem', 'silver', { layer: 'int', el: k }));
      }
      G.box(1.1, 0.03, 0.1, x, YE + 0.51, -0.08, 0xc9874a, Q('elem', 'cu', { layer: 'int', cond: 'v' })); G.box(1.1, 0.03, 0.1, x, YE - 0.51, -0.08, 0xc9874a, Q('elem', 'cu', { layer: 'int', cond: 'n' }));
    });
    [-0.7, 0.7].forEach(function (x) { G.box(0.05, 1.0, D - 0.3, x, YE, 0, 0xd9c9a3, { part: 'plate', layer: 'int' }); });
    /* リード線：端子 → 素子の上 */
    BX.forEach(function (x) { G.wire([[x, TOP + 0.05, 0], [x, YN + 0.12, 0], [x, YE + 0.5, -0.08]], 0x8a6e4e, 2.2, { part: 'lead', layer: 'int', cond: 'v' }); });
    /* 放電抵抗：各相の素子と並列（端子側 → 中性点側）。手前に立てて描いた */
    BX.forEach(function (x) {
      G.wire([[x, YN + 0.12, 0], [x + 0.3, YN + 0.05, ZR]], 0x2f6fa8, 1.6, { part: 'res', layer: 'int' });
      G.lathe([[0, -0.3], [0.05, -0.3], [0.065, -0.26], [0.055, -0.2], [0.05, 0], [0.055, 0.2], [0.065, 0.26], [0.05, 0.3], [0, 0.3]], x + 0.3, YE + 0.05, ZR, 0x3f7fc0, Q('res', 'ceramic', { layer: 'int', cond: 'res' }), { seg: 20 }); [-0.12, 0, 0.12].forEach(function (d, i) { G.cyl(0.054, 0.03, x + 0.3, YE + 0.05 + d, ZR, [0xb8452e, 0x2c2c2a, 0xd9a227][i], 'y', Q('res', 'plastic', { layer: 'int' })); });
      G.wire([[x + 0.3, YN + 0.05, ZR], [x + 0.3, Y0 + 0.14, ZR], [x, Y0 + 0.14, ZR]], 0x2f6fa8, 1.6, { part: 'res', layer: 'int' });
      /* 素子の下 → 中性点側の線 */
      G.wire([[x, YE - 0.5, -0.08], [x, Y0 + 0.14, ZR]], 0x6b7f4a, 2, { part: 'neutral', layer: 'int', cond: 'n' });
    });
    /* 中性点：外側2相は保安装置（可断片）を通って中央へ。可断片は素子の上、前後の壁の支持金具に渡した支持板の上 */
    var cut = st.guard ? 0.16 : 0;
    [-1, 1].forEach(function (sx) {
      var xo = sx * 1.4, xg = sx * 0.7;
      G.wire([[xo, Y0 + 0.14, ZR], [xg, Y0 + 0.14, ZR + 0.08], [xg, YN + 0.02, ZR + 0.08], [xg, YN + 0.02, 0.2 + cut]], 0x6b7f4a, 2, { part: 'neutral', layer: 'int', cond: 'n' });
      G.wire([[xg, YN + 0.02, -0.2 - cut], [xg, YN + 0.02, -ZR - 0.06], [xg * 0.3, YN + 0.02, -ZR - 0.06], [0, Y0 + 0.14, ZR]], 0x6b7f4a, 2, { part: 'neutral', layer: 'int', cond: 'n' });
      /* 支持金具（前後の壁）と支持板、可断片 */
      [-1, 1].forEach(function (sz) { G.box(0.3, 0.06, 0.12, xg, YN - 0.03, sz * (D / 2 - 0.08 + bulge * 0.17), 0x6f777c, { part: 'guard', layer: 'int' }); });
      G.box(0.26, 0.03, D - 0.3, xg, YN - 0.05, 0, 0xd9c9a3, { part: 'plate', layer: 'int' });
      G.box(0.16, 0.05, 0.2, xg, YN + 0.02, 0.1 + cut, 0xd9a227, { part: 'guard', layer: 'int' });
      G.box(0.16, 0.05, 0.2, xg, YN + 0.02, -0.1 - cut, 0xd9a227, { part: 'guard', layer: 'int' });
    });
    if (st.spark) G.wire([[-0.2, YE - 0.1, D / 2 - 0.2], [0.02, YE + 0.08, D / 2 - 0.2], [0.2, YE - 0.12, D / 2 - 0.2]], 0xb38cff, 4, { part: 'elem', layer: 'int', nopick: true, zb: 0.4 });
    if (mode === 'op' && st.scene) {
      BX.forEach(function (x) { G.rod([x, TOP + BH - 0.05, 0], [x, TOP + BH + 0.55, 0], 0.045, 0xc9874a, Q('sw', 'cu', { cond: 'v' })); G.rod([x, TOP + BH + 1.0, 0], [x, TOP + BH + 1.6, 0], 0.045, 0xc9874a, Q('sw', 'cu', { cond: 'bus' })); G.at(x, TOP + BH + 0.55, 0, function () { G.box(0.09, 0.5, 0.09, 0, 0.24, 0, 0xc9874a, Q('sw', 'cu', { cond: st.sw > 0.5 ? 'v' : 'off' })); }, { rz: -(1 - (st.sw || 0)) * 0.8 }); G.cyl(0.08, 0.14, x, TOP + BH + 1.02, 0, 0xc9cacc, 'y', Q('sw', 'silver', { cond: 'bus' })); });
      G.box(3.3, 0.12, 0.12, 0, TOP + BH + 1.62, 0, 0xc9874a, Q('sw', 'cu', { cond: 'bus' })); G.tagbox(0.95, 0.42, 0.24, 2.25, TOP + BH + 0.75, 0, ['開閉器', st.sw > 0.5 ? '入' : '切'], 'sw', st.sw > 0.5 ? 0xd9685a : 0x7fb491);
      if (st.stick) { BX.forEach(function (x) { G.tube([[x, TOP + BH - 0.02, 0.05], [x + 0.1, TOP + BH - 0.3, 0.75], [0.2, TOP + 0.6, 1.25]], 0.04, 0x3b8a2b, Q('stick', 'cable'), { sides: 8 }); G.cyl(0.07, 0.16, x, TOP + BH + 0.02, 0.02, 0xd9a227, 'y', Q('stick', 'cu')); }); G.tube([[0.2, TOP + 0.6, 1.25], [0.7, TOP - 0.3, 1.2], [1.15, Y0 + 0.4, 0.75], [1.15, Y0 + 0.3, D / 2 + 0.12]], 0.045, 0x3b8a2b, Q('stick', 'cable'), { sides: 8 }); }
      if (st.zap) BX.forEach(function (x) { G.tube([[x, TOP + BH + 0.02, 0.02], [x + 0.08, TOP + BH + 0.1, 0.1], [x - 0.05, TOP + BH + 0.2, 0.06], [x + 0.03, TOP + BH + 0.32, 0]], 0.03, 0xb38cff, Q('bush', 'arc', { nopick: true }), { n: 3, sides: 6 }); });
    }
    if (mode === 'ext') return;
    /* 絶縁抵抗計（メガ）：L を U 端子だけに、E を接地端子に */
    if (st.ir) {
      var MG = [-3.3, TOP + 0.9, 0.9];
      G.box(1.0, 0.7, 0.6, MG[0], MG[1], MG[2], 0xf2e6c9, { part: 'meg' });
      G.wire([[MG[0] + 0.5, MG[1] + 0.2, MG[2]], [-2.2, TOP + BH + 0.5, 0.3], [BX[0], TOP + BH + 0.1, 0]], 0xd85a30, 3, { part: 'meg' });
      G.wire([[MG[0] - 0.2, MG[1] - 0.35, MG[2]], [-3.3, -0.15, 1.1], [1.15, -0.15, 1.1], [1.15, Y0 + 0.3, D / 2 + 0.14]], 0x3b6d11, 3, { part: 'meg' });
      if (st.irflow) {
        /* U端子 → 放電抵抗 → 中性点 → V・W の放電抵抗 → V・W 端子（直流で3端子が同じ電位になる） */
        G.flow([[MG[0] + 0.5, MG[1] + 0.2, MG[2]], [-2.2, TOP + BH + 0.5, 0.3], [BX[0], TOP + BH + 0.1, 0], [BX[0], YN + 0.12, 0], [BX[0] + 0.3, YN + 0.05, ZR], [BX[0] + 0.3, Y0 + 0.14, ZR], [BX[0], Y0 + 0.14, ZR], [-0.7, Y0 + 0.14, ZR + 0.08], [-0.7, YN + 0.02, ZR + 0.08], [-0.7, YN + 0.02, -ZR - 0.06], [0, Y0 + 0.14, ZR]], { speed: 0.35, n: 9, m: { part: 'res', layer: 'int' } });
        G.flow([[0, Y0 + 0.14, ZR], [0.3, Y0 + 0.14, ZR], [0.3, YN + 0.05, ZR], [0, YN + 0.12, 0], [0, TOP + BH, 0]], { speed: 0.35, n: 4, m: { part: 'res', layer: 'int' } });
        G.flow([[0, Y0 + 0.14, ZR], [0.2, YN + 0.02, -ZR - 0.06], [0.7, YN + 0.02, -ZR - 0.06], [0.7, YN + 0.02, ZR + 0.08], [0.7, Y0 + 0.14, ZR + 0.08], [1.4, Y0 + 0.14, ZR], [1.7, Y0 + 0.14, ZR], [1.7, YN + 0.05, ZR], [1.4, YN + 0.12, 0], [1.4, TOP + BH, 0]], { speed: 0.35, n: 6, m: { part: 'res', layer: 'int' } });
        G.flow([[0, YE, 0.2], [0, YE, D / 2], [1.15, Y0 + 0.3, D / 2], [1.15, Y0 + 0.3, D / 2 + 0.14], [1.15, -0.15, 1.1], [-3.3, -0.15, 1.1], [MG[0] - 0.2, MG[1] - 0.35, MG[2]]], { speed: 0.2, n: 5, col: 'bad', m: { part: 'can' } });
      }
    }
    /* 充電電流（往路：端子から素子へ。交流なので向きは半周期ごとに入れかわる） */
    if (st.on && !st.guard) BX.forEach(function (x) { G.flow((st.scene ? [[x, TOP + BH + 1.5, 0]] : []).concat([[x, TOP + BH + 0.3, 0], [x, TOP + 0.05, 0], [x, YN + 0.12, 0], [x, YE + 0.5, -0.08], [x, YE - 0.5, -0.08], [x, Y0 + 0.14, ZR]]), { speed: 0.5, ac: !st.rush, col: st.rush ? 'bad' : 'cur', m: { part: 'elem', layer: 'int' } }); });
    /* 放電：各相の素子の電荷が、並列の放電抵抗を回って減る */
    if (st.dis) BX.forEach(function (x) { G.flow([[x, YE + 0.5, -0.08], [x, YN + 0.12, 0], [x + 0.3, YN + 0.05, ZR], [x + 0.3, Y0 + 0.14, ZR], [x, Y0 + 0.14, ZR], [x, YE - 0.5, -0.08]], { speed: 0.25, n: 4, m: { part: 'res', layer: 'int' } }); });
  }
  function tint(m, st, mode) {
    if (mode === 'ext') return null;
    if (st.ir && (m.cond === 'v' || m.cond === 'res' || m.cond === 'n')) return { c: [240, 153, 123], k: 0.55 };
    if (m.cond === 'bus') return { c: [240, 153, 123], k: 0.6 };
    if (m.cond === 'v' && (st.on || st.charge || st.sw > 0.5)) return { c: [240, 153, 123], k: st.on || st.sw > 0.5 ? 0.6 : 0.35 };
    if (m.part === 'elem' && st.charge && !st.on) return { c: [240, 153, 123], k: 0.25 };
    return null;
  }
  var labels = [
    { part: 'bush', t: '端子（3本）', p: [0, TOP + BH + 0.35, 0] },
    { part: 'can', t: '容器胴（完全密閉）', p: [-1.0, Y0 + 0.2, D / 2 + 0.3], layer: 'ext-only' },
    { part: 'gnd', t: '接地端子', p: [1.6, Y0 + 0.1, D / 2 + 0.3], layer: 'ext-only' },
    { part: 'elem', t: '内部素子（模式）', p: [-1.4, YE - 0.3, D / 2 + 0.2], layer: 'int' },
    { part: 'guard', t: '保安装置（可断片）', p: [-0.7, YN + 0.4, 0.3], layer: 'int' },
    { part: 'res', t: '放電抵抗（素子と並列）', p: [1.9, YE + 0.2, ZR + 0.3], layer: 'int' },
    { part: 'neutral', t: '中性点', p: [0.2, Y0 - 0.15, ZR + 0.3], layer: 'int' },
    { part: 'meg', t: '絶縁抵抗計（L は U だけ）', p: [-3.3, TOP + 1.6, 0.9], when: function (s) { return s.ir; } },
    { t: 'V・W も同じ電位', p: [2.3, TOP + BH + 0.2, 0], hot: true, when: function (s) { return s.irflow; } },
    { part: 'plate', t: '支持板', p: [0.7, YE, 0], layer: 'int' }, { part: 'lead', t: 'リード線', p: [1.4, YN + 0.2, 0], layer: 'int' },
    { t: '自己回復', p: [0, YE + 0.2, D / 2 + 0.3], hot: true, layer: 'int', when: function (s) { return s.spark && !s.fault; } },
    { t: 'ケースがふくらむ', p: [0, Y0 + 0.3, D / 2 + 0.6], hot: true, layer: 'int', when: function (s) { return s.bulge > 0.3; } }
  ];
  var base = { on: false, charge: false, dis: false, spark: false, fault: false, bulge: 0, guard: false, press: false, ir: false, irflow: false };
  var scenarios = [
    { name: 'ふだん（充電電流）', steps: [
      { t: '電源につながっている', x: '交流なので、半周期ごとに充電と放電をくり返し、進み電流が流れる。端子 → リード線 → 素子 → 中性点 の向きに描いているが、向きは半周期ごとに入れかわる。', s: 'ok', st: { on: true, charge: true, dis: false } }
    ] },
    { name: '切り離したあと（放電抵抗）', steps: [
      { t: '開閉器で電源から切り離す', x: '素子には電荷が残り、端子に電圧が残っている（うすいオレンジ）。', s: 'warn', st: { on: false, charge: true, dis: false }, hz: '切ってすぐは端子に電圧が残っている。触れない。' },
      { t: '放電抵抗が電荷を逃がす', x: '各相の素子と並列に入った放電抵抗を回って、電荷がゆっくり減る。カタログでは開放5分後に50V以下。', s: 'warn', st: { dis: true } },
      { t: '5分たって放電が進んだ', x: '端子電圧は50V以下まで下がる。それでも作業の前は検電し、接地して残りの電荷を抜く。', s: 'ok', st: { charge: false, dis: false }, hz: '放電抵抗付きは、再投入まで5分以上あける（カタログ p.24）。電荷が残ったまま投入すると過大な突入電流になる。' }
    ] },
    { name: '絶縁抵抗測定（1端子で3相）', steps: [
      { t: '測定の準備', x: '停電して検電し、端子を接地して残っている電荷を抜く。端子につながる電線（直列リアクトル側）を外して、コンデンサだけにする。', s: 'ok', st: { on: false, charge: false, dis: false, ir: false, irflow: false, spark: false, fault: false, bulge: 0, guard: false, press: false } },
      { t: 'L を U 端子1か所、E を接地端子へ', x: '絶縁抵抗計の L を U 端子だけに当て、E をケースの接地端子につなぐ。', s: 'ok', st: { ir: true } },
      { t: '直流をかけると、V・W 端子も同じ電位になる', x: '素子は直流を通さないが、放電抵抗は直流を通す。U の放電抵抗 → 中性点 → V・W の放電抵抗と通って、V・W 端子も U と同じ電位になる（3つともオレンジ）。だから U 1か所で、3相ぶんの端子・リード・素子とケースのあいだの絶縁を、まとめて測っている。赤い粒は、絶縁物を通ってケース → E へ戻るわずかな漏れ電流。', s: 'ok', st: { irflow: true } },
      { t: '指示が落ち着くまで待つ', x: 'はじめは素子を直流で充電する電流が流れるので、指示が低く出て、だんだん上がっていく。落ち着いてから読む。', s: 'warn', st: {} },
      { t: '測ったあとは放電してから外す', x: '素子は絶縁抵抗計の直流で充電されている。リードを外す前に、端子を接地して放電する。', s: 'warn', st: { irflow: false, ir: false, charge: true }, hz: '測定後のコンデンサには直流の電荷が残る。放電せずに触れると感電のおそれ。' }
    ] },
    { name: '内部で故障したとき', steps: [
      { t: '小さな絶縁破壊：自己回復', x: '素子の中で小さな絶縁破壊が起きると、まわりの蒸着膜が蒸発して離れ、絶縁が戻る（金属蒸着フィルムの自己回復）。', s: 'warn', st: { on: true, charge: true, spark: true, fault: false } },
      { t: '大きな故障：ガスでケースがふくらむ', x: '自己回復しきれない故障では、ガスが出てケースの内圧が上がり、容器胴がふくらむ。', s: 'ng', st: { spark: false, fault: true, bulge: 1 } },
      { t: '保安装置が電流路を切る', x: 'ケースがふくらむと前後の壁が離れ、その力で可断片がちぎれて電流路が切れる。事故の拡大を防ぐ。', s: 'ng', st: { guard: true, on: false }, hz: 'この形式（PET-FK4N・31.9kvarまで）は保安装置内蔵。53.2kvar以上の PET-FK4 形は内圧式保護用接点付きで、接点は警報ではなく遮断器の引外し回路につなぐ（カタログ p.4・p.22）。ふくらみは点検で確認する。' }
    ] }
  ];
  /* ---------- いじる ---------- */
  function clock(s) { var t = Math.round((1 - Math.min(1, s.q || 0)) * 300); return Math.floor(t / 60) + '分' + ('0' + t % 60).slice(-2) + '秒'; }
  var ops = {
    init: { scene: true, sw: 1, on: true, charge: true, q: 1, dis: false, spark: false, fault: false, bulge: 0, guard: false, press: false, ir: false, irflow: false, stick: false, zap: false, rush: false, nores: false },
    hello: '開閉器を切ってみてください', about: '切っても、電圧はすぐには消えません。5分待つか、待たずに触るかで、どう変わるかを試せます。',
    tries: [{ t: '正しい順番で止める', ops: ['off', 'wait', 'stick'] }, { t: '切ってすぐ触ったら？', ops: ['off', 'touch'] }, { t: '切ってすぐ入れ直したら？', ops: ['off', 'on'] }, { t: '放電抵抗が断線していたら？', ops: ['nores', 'off', 'wait', 'touch'] }, { t: '中で故障したら？', ops: ['fault'] }],
    read: function (s) { var live = s.sw > 0.5, v = live ? '交流 6.6kV系' : s.q > 0.99 ? '直流が残っている' : s.q > 0.02 ? '減っている' : '50V以下'; if (s.stick && !live) v = '接地ずみ'; return [['開閉器', s.sw > 0.5 ? '入' : '切', s.sw > 0.5 ? 'warn' : ''], ['端子の電圧', v, live ? 'warn' : s.stick || s.q < 0.02 ? 'good' : 'on'], ['切ってから', live ? '—' : s.dis || s.q < 1 ? clock(s) + '（早送り）' : '0分00秒'], ['放電抵抗', s.nores ? '断線' : '正常', s.nores ? 'on' : ''], ['ケース', s.bulge > 0.3 ? 'ふくらみ' : '正常', s.bulge > 0.3 ? 'on' : ''], ['保安装置', s.guard ? '動作（使えない）' : '正常', s.guard ? 'on' : '']]; },
    list: [
      { id: 'off', g: '順番に操作する', t: '開閉器を切る', tag: '開閉器 切', part: 'sw', at: [1.4, TOP + BH + 0.8, 0], show: function (L) { return L.sw > 0.5; }, do: function (L) { return { s: 'warn', t: '切っても、端子に電圧が残っている', x: 'コンデンサは電気をためる機器。切れた瞬間の電圧が、直流としてそのまま残る。' + (L.nores ? '放電抵抗が断線しているので、減っていかない。' : '内蔵の放電抵抗が、少しずつ逃がし始める。'), hz: '切ってすぐは触れない。「5分待つ」か、放電してから。', seq: [{ t: '開閉器が開き、電源から切り離される', p: 'sw', st: { sw: 0, on: false, rush: false } }, { t: '素子にたまった電荷は、そのまま残る', p: 'elem', s: 'warn', st: { charge: true, q: 1, dis: !L.nores } }] }; } },
      { id: 'on', g: '順番に操作する', t: '開閉器を入れる', tag: '開閉器 入', part: 'sw', at: [1.4, TOP + BH + 0.8, 0], show: function (L) { return L.sw < 0.5; }, do: function (L) {
        if (L.stick) return { s: 'ng', t: '接地線がついたまま。入れてはいけない', x: 'このまま入れると、3相が接地線を通して短絡し、地絡もする。', hz: '投入の前に、接地線を外したかを必ず確かめる。', seq: [{ t: '3つの端子が接地線でつながっている', p: 'stick', s: 'ng' }] };
        if (L.guard) return { s: 'warn', t: '入れても使えない', x: '保安装置が動いて、中の回路が切れている。交換する。', seq: [{ t: '可断片がちぎれている', p: 'guard', s: 'warn' }] };
        var hot = L.q > 0.05, q = [{ t: '開閉器が閉じる', p: 'sw', st: { sw: 1 } }];
        if (hot) q.push({ t: '残っている電圧と電源の電圧がぶつかり、過大な突入電流が流れる', p: 'elem', s: 'ng', st: { on: true, rush: true, zap: true }, w: 2 }, { st: { rush: false, zap: false, charge: true, dis: false, q: 1 }, w: 0 }); else q.push({ t: '充電電流（進み電流）が流れ始める', p: 'elem', st: { on: true, charge: true, dis: false, q: 1 } });
        return hot ? { s: 'ng', t: '過大な突入電流が流れた', x: '電荷が残ったまま入れると、電源との電圧差が大きくなり、ふだんの投入より大きな突入電流になる。開閉器の接点・素子・ヒューズを傷める。', hz: '放電抵抗付きは、再投入まで5分以上あける（カタログ p.24）。', seq: q } : { t: '正常に投入できた', x: '残留電荷がないので、突入電流は小さくてすむ。', seq: q };
      } },
      { id: 'wait', g: '順番に操作する', t: '5分待つ', tag: '5分待つ', part: 'res', at: [BX[2] + 0.3, YE + 0.05, ZR], show: function (L) { return L.sw < 0.5 && !L.stick; }, do: function (L) { return L.nores ? { s: 'ng', t: '5分待っても、電圧が減らない', x: '放電抵抗が断線しているので、電荷の逃げ道がない。', hz: '「5分待ったから大丈夫」は、放電抵抗が正常なときだけ。必ず検電してから触る。', seq: [{ t: '放電抵抗が切れていて、電流が流れない', p: 'res', s: 'ng', w: 2.4 }] } : { t: '50V以下まで下がった', x: '各相の素子と並列に入った放電抵抗が、電荷を熱に変えて逃がした。', hz: 'それでも作業の前は、検電して、接地線で残りを抜く。', seq: [{ t: '放電抵抗を通って、電荷がゆっくり減る（早送り）', p: 'res', st: { dis: true, q: 0 }, d: 4, w: 4.2 }, { st: { dis: false, charge: false }, w: 0 }] }; } },
      { id: 'touch', g: '順番に操作する', t: '端子に触る', tag: '端子に触る', part: 'bush', at: [BX[0], TOP + BH - 0.2, 0.2], do: function (L) {
        if (L.sw > 0.5) return { s: 'ng', t: '充電中。絶対に触らない', x: '端子には6.6kV系の電圧がかかっている。近づくだけでも危険。', seq: [{ t: '端子は充電されている', p: 'bush', s: 'ng' }] };
        if (L.stick || L.q < 0.02 && L.q >= 0) return L.stick ? { t: '安全に触れる状態', x: '3つの端子が接地されているので、電圧が出ない。', seq: [{ t: '端子は接地されている', p: 'stick' }] } : { s: 'warn', t: 'まだ接地していない', x: '50V以下には下がっているが、残りの電荷がある。検電と接地をしてから触る。', seq: [{ t: '残りの電荷がわずかにある', p: 'bush', s: 'warn' }] };
        return { s: 'ng', t: '感電する', x: '電源は切れていても、コンデンサにたまった電荷が体を通って一気に流れる。', hz: '切る → 5分以上待つ → 検電 → 接地線で放電、の順番を守る。', seq: [{ t: 'たまった電荷が、触れた所から一気に流れる', p: 'bush', s: 'ng', st: { zap: true }, w: 1.6 }, { st: { zap: false }, w: 0 }] };
      } },
      { id: 'stick', g: '順番に操作する', t: function (L) { return L.stick ? '接地線を外す' : '接地線をつなぐ'; }, tag: '接地線', part: 'stick', at: [1.15, Y0 + 0.3, D / 2 + 0.15], do: function (L) {
        if (L.stick) return { t: '接地線を外した', x: '外し忘れがないか、本数を数えて確かめてから投入する。', seq: [{ t: '3相の接地線を外す', p: 'stick', st: { stick: false } }] };
        if (L.sw > 0.5) return { s: 'ng', t: '充電中。つないではいけない', x: '充電中の端子に接地線をつなぐと、短絡・地絡になる。先に開閉器を切って、検電する。', seq: [{ t: '端子は充電されている', p: 'bush', s: 'ng' }] };
        var hot = L.q > 0.05; return { s: hot ? 'warn' : 'ok', t: hot ? '大きな火花が出て、放電した' : '残りの電荷を抜いた', x: hot ? '電荷が多いまま直接つなぐと、火花と大きな電流で接触部が傷む。まず5分以上待つか、放電棒（抵抗入り）で抜いてから接地する。' : 'これで端子に触れて作業できる。作業が終わるまで、つないだままにする。', seq: [{ t: '接地側を先につなぎ、端子側をあとから当てる', p: 'stick', st: { stick: true, zap: hot }, w: hot ? 1.6 : 1.1 }, { t: '3つの端子とケースが、同じ電位になる', p: 'gnd', st: { zap: false, charge: false, dis: false, q: 0 } }] };
      } },
      { id: 'megger', g: '順番に操作する', t: '絶縁抵抗を測る（Uだけ）', part: 'meg', do: function (L) {
        if (L.sw > 0.5 || L.stick || L.q > 0.02) return { s: 'warn', t: 'まだ測れない', x: L.sw > 0.5 ? '運転中は測れない。' : L.stick ? '接地線がついたままだと、0MΩになる。検電・放電のあと、接地線を外して測る。' : '電荷が残っている。放電してから測る。', seq: [{ t: '測れる状態になっていない', p: 'bush', s: 'warn' }] };
        return { t: L.nores ? 'Uだけでは、3相を測れない' : 'Uの1か所で、3相ぶん測れた', s: L.nores ? 'warn' : 'ok', x: L.nores ? '放電抵抗が切れていると、直流でV・Wにつながらない。' : '直流は素子を通らないが、放電抵抗を通ってV・Wも同じ電位になる。だから、U端子1か所で3相ぶんの対地絶縁を測っている。', hz: '測ったあとは、コンデンサが直流で充電されている。リードを外す前に放電する。', seq: [{ t: 'L を U 端子、E を接地端子につなぐ', p: 'meg', st: { ir: true } }, { t: L.nores ? '放電抵抗が切れているので、V・W に電圧が届かない' : '放電抵抗 → 中性点 → 放電抵抗と通って、V・W も同じ電位になる', p: 'res', st: { irflow: !L.nores }, w: 3 }, { t: '測り終えたら、放電してからリードを外す', p: 'stick', st: { ir: false, irflow: false } }] };
      } },
      { id: 'nores', g: 'わざと故障させる', bad: true, t: function (L) { return L.nores ? '放電抵抗を直す' : '放電抵抗を断線させる'; }, on: function (L) { return L.nores; }, part: 'res', do: function (L) { return L.nores ? { t: '放電抵抗が正常にもどった', x: '実機では内蔵なので、コンデンサごと交換する。', seq: [{ t: '放電抵抗をつなぐ', p: 'res', st: { nores: false, dis: !L.on && L.q > 0 && !L.stick } }] } : { s: 'warn', t: '運転中は、まったく気づけない', x: 'ふだんの電流にはほとんど関係ないので、切ったあとに初めて問題になる。', seq: [{ t: '放電抵抗が断線する', p: 'res', s: 'warn', st: { nores: true, dis: false } }] }; } },
      { id: 'fault', g: 'わざと故障させる', bad: true, t: function (L) { return L.guard ? 'コンデンサを交換する' : '中の素子を絶縁破壊させる'; }, on: function (L) { return L.guard; }, part: 'elem', do: function (L) {
        if (L.guard && L.sw > 0.5) return { s: 'ng', t: '先に開閉器を切る', x: '中の回路は切れていても、端子には電圧がかかったまま。', seq: [{ t: '端子は充電されている', p: 'bush', s: 'ng' }] };
        if (L.guard) return { t: '新しいコンデンサにした', x: '', seq: [{ t: 'コンデンサを交換する', p: 'can', st: { guard: false, fault: false, bulge: 0, charge: false, on: false, q: 0, nores: false } }] };
        if (!L.on) return { t: 'いまは切れている', x: '電圧がかかっていないので、進まない。投入してから試す。', seq: [] };
        return { s: 'ng', t: 'ケースがふくらみ、保安装置が切った', x: '小さな破壊なら、まわりの蒸着膜が蒸発して絶縁がもどる（自己回復）。それでは足りない大きな故障では、ガスで内圧が上がり、ケースのふくらみで可断片がちぎれて電流を切る。', hz: '電流は止まっても、端子にはまだ電圧がかかっている。ふくらみを見つけたら、近づかずに上位で停電させる。', seq: [{ t: '小さな絶縁破壊。まわりの膜が蒸発して、絶縁がもどる', p: 'elem', s: 'warn', st: { spark: true }, w: 2 }, { t: '破壊が広がり、自己回復しきれなくなる', p: 'elem', s: 'ng', st: { fault: true } }, { t: 'ガスで内圧が上がり、ケースがふくらむ', p: 'can', s: 'ng', st: { spark: false, bulge: 1 }, d: 1.4, w: 1.8 }, { t: '可断片がちぎれ、電流路が切れる', p: 'guard', st: { guard: true, on: false, charge: false, q: 0 } }] };
      } }
    ]
  };
  function explode(part, m, c) { var x = c ? c[0] : 0; return { bush: [0, 1.5, 0], can: [0, 0, -2.1], gnd: [0, 0, -0.9], oil: false, elem: [0, -0.1, 0.0], lead: [0, 0.75, 0], res: [0, 0, 1.5], neutral: [0, -0.75, 0.8], guard: [0, 1.0, 0.5], plate: [0, 0.75, 0.5] }[part]; }

  function stateList(st) { return [['電源', st.on ? '接続' : '切り離し', false], ['端子の電荷', st.charge ? '残っている' : '放電した', st.charge && !st.on], ['ケース', st.bulge > 0.3 ? 'ふくらみ' : '正常', st.bulge > 0.3], ['保安装置', st.guard ? '電流路を切断' : '通電', !!st.guard], ['絶縁抵抗計', st.ir ? 'U 端子に接続（V・W も同電位）' : 'なし', false]]; }
  function svgUpdate(svg, st) {
    var g = svg.querySelector('#sc-guard'); if (g) g.style.display = st.guard ? '' : 'none';
    var d = svg.querySelector('#sc-dis'); if (d) d.style.display = st.dis ? '' : 'none';
    var m = svg.querySelector('#sc-ir'); if (m) m.style.display = st.ir ? '' : 'none';
    var f = svg.querySelector('#sc-irflow'); if (f) f.style.display = st.irflow ? '' : 'none';
  }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.sc = {
    title: '高圧進相コンデンサ', parts: parts, partOrder: ['bush', 'can', 'gnd', 'oil', 'elem', 'lead', 'res', 'neutral', 'guard', 'plate', 'meg', 'sw', 'stick'],
    ops: ops, explode: explode,
    initial: base, build: build, tint: tint, labels: labels, scenarios: scenarios, stateList: stateList, svg: '#scWire', svgUpdate: svgUpdate,
    view: { yaw: -0.55, pitch: 0.25 },
    modeView: { op: { yaw: -0.5, pitch: 0.2 }, exp: { yaw: -0.7, pitch: 0.25 } },
    views: { front: { label: '正面', yaw: 0, pitch: 0.08 }, side: { label: '横', yaw: -1.57, pitch: 0.08 }, top: { label: '上', yaw: -0.2, pitch: 1.25 } },
    banner: { ext: ['参考：日新電機 PET-FK4N（OF式・6%用）', '外形と端子3本の位置はカタログの外形図（図1）に合わせた'], int: ['結線は Y：素子と放電抵抗が並列、外側2相に保安装置（カタログの結線図）', '!素子の数・並び・放電抵抗の位置は模式'], op: ['!電流の向き・大きさは模式'], wire: [] }
  };
})();
