/* スコット結線変圧器（三相 → 単相2回路）。非常用発電機の単相負荷用によく使われる低圧の乾式変圧器を想定。
   資料で確かめたこと：二次の2回路（M座・T座）には別々の単相負荷をつなぐ、二次の2回路を並列にしてはいけない（焼損）、
   M座とT座の負荷が等しいときだけ三相側が平衡、1座で使える容量は定格の1/2（ダイヘン FAQ Q13）。
   保護ケース付きの外形（例：10kVA X465・Y440・590・Z395mm、三菱電機 低圧配電用スコット結線変圧器 保護ケース）。
   T座の一次巻数がM座の√3/2、T座はM座一次の中点につなぐ（結線の原理。日本電気技術者協会の解説ほか）。
   鉄心の形（外鉄形で描いた）・巻線の配置・端子台の位置・二次の端子数は資料で確かめていない（模式）。 1 = 約100mm */
(function () {
  'use strict';
  var CS = { x: 2.4, z: 2.0, y0: 0.35, y1: 6.1 };   /* 保護ケース */
  var SX = { M: 1.2, T: -1.2 };                       /* M座・T座の中心 */
  var YC = 3.1, CH = 1.15;                            /* 巻線の中心の高さ、巻線の半分の高さ */
  var CU = 0xc9874a, PRI = 0x9c6b3c, STEEL = 0x7f8a90, CORE = 0x5e6266, CASE = 0xb9c2c7, TB = 0x2d3640;
  var TX = { R: 0.7, S: 0, T: -0.7 }, TBY = 5.5, TBZ = -1.6;   /* 一次端子台 */
  var OY = 1.05, OZ = -1.6;                                      /* 二次端子台 */
  var parts = {
    case: { name: '保護ケース（通気口つき）', role: '中の変圧器を囲う鋼板のケース。乾式なので、側面・下部の通気口から空気を通して冷やす。', trouble: '通気口をふさぐと、乾式なので熱がこもる。ほこりもためない。', links: ['base', 'plate', 'gnd'], ev: 'doc', note: '保護ケース付きの外形（10kVA：X465・Y440・590・Z395mm、三菱電機の外形寸法表）に比を合わせた。寸法表のどの列が高さかは原本の外形図で再確認が望ましい。通気口の形・位置は模式。' },
    base: { name: '取付脚', role: 'ケースを床や発電機の架台にボルトで固定する。', links: ['case'], ev: 'simp', note: '外形寸法表に取付ボルト（5〜50kVAはM12）の記載あり。脚の形は模式。' },
    plate: { name: '銘板', role: '容量・一次電圧・二次電圧（M座・T座）・結線・製造年が書いてある。1座で使える容量は定格の半分。', links: ['case', 'mout', 'tout'], ev: 'simp', note: '位置は模式。' },
    gnd: { name: '接地端子', role: 'ケースと鉄心を接地する端子。', links: ['case'], ev: 'unk', note: '位置・有無は資料で確かめていない。一般的な位置で描いた。' },
    pterm: { name: '一次端子台（R・S・T）', role: '三相の3線をつなぐ。Sと Tは M座、Rは T座へ行く。単相変圧器1台と違い、3線すべてから電流を取る。', links: ['mpri', 'tpri'], ev: 'unk', note: '端子台の位置・形は模式。どの相をT座へつなぐかは銘板・結線図で確かめる。' },
    mcore: { name: 'M座の鉄心', role: 'M座（主座）の磁束の通り道。T座とは別の鉄心で、磁気的にはつながっていない。', links: ['mpri', 'msec'], ev: 'unk', note: '外形の小形変圧器でよくある外鉄形で描いた。実機の鉄心の形は未確認。' },
    tcore: { name: 'T座の鉄心', role: 'T座（ティー座）の磁束の通り道。M座の磁束より位相が90°ずれる。', links: ['tpri', 'tsec'], ev: 'unk', note: '外鉄形で描いた模式。位相は動きでは表していない。' },
    mpri: { name: 'M座一次巻線（S-T間）', role: '三相のS線とT線の間につなぐ巻線。真ん中から中点タップを出す。', touch: 'S線とT線の間につながる。', links: ['pterm', 'mmid', 'mcore', 'msec'], ev: 'doc', note: 'S-T間につなぎ中点を出すのは結線の原理（日本電気技術者協会の解説）。巻線の形は模式。' },
    mmid: { name: '中点タップ（M座 → T座）', role: 'M座一次の真ん中から T座一次へつなぐ線。T座の電流はここでM座の上半分と下半分へ半分ずつ分かれ、S線とT線へ戻る。', touch: 'T座の電流が、ここで左右へ半分ずつ分かれる。半分ずつなので、M座の鉄心には磁束をつくらない。', trouble: '中点からずれた所につなぐと、M座とT座が影響し合って電圧がくずれる。', links: ['mpri', 'tpri'], ev: 'doc', note: '中点につなぐのは結線の原理。半分ずつに分かれるのは、上下の巻線が同じ鉄心に巻かれ、起磁力が打ち消し合う向きに流れるため。線の引き回しは模式。' },
    tpri: { name: 'T座一次巻線（R-中点間・巻数√3/2）', role: 'R線とM座の中点の間につなぐ。巻数をM座の√3/2（約0.866）倍にして、二次電圧をM座と同じ大きさにそろえる。', touch: 'R線と、M座の中点の間につながる。巻数はM座の約0.866倍。', links: ['pterm', 'mmid', 'tcore', 'tsec'], ev: 'doc', note: '実機では、T座一次の全巻数の0.866（√3/2）の点にタップを出して三相の線をつなぐ（日本電気技術者協会の解説）。図ではタップを省き、使う巻数だけの巻線として描いた。らせんは16回と14回にして差を見せた（実際の巻数ではない）。' },
    msec: { name: 'M座二次巻線', role: 'M座の単相出力をつくる巻線。負荷Aへつなぐ。', links: ['mcore', 'mout'], ev: 'unk', note: '低圧を内側に置く一般的な配置で描いた。' },
    tsec: { name: 'T座二次巻線', role: 'T座の単相出力をつくる巻線。M座と同じ大きさで、位相が90°ずれた電圧が出る。負荷Bへつなぐ。', links: ['tcore', 'tout'], ev: 'unk', note: '内側に置く一般的な配置で描いた。' },
    bars: { name: '三相側の電流（R・S・T）', role: '一次の3本の電流を、棒の高さで表したもの。3本がそろえば平衡。', links: ['pterm'], ev: 'simp', note: '機器の部品ではなく、比べるための表示。M座の一次電流を基準にした理論値（励磁電流は除く）。' },
    mout: { name: 'M座出力端子（負荷A）', role: 'M座の単相出力。負荷Aをつなぐ。T座の出力と並列にしてはいけない。', touch: 'T座とは別の単相回路として使う。', trouble: 'T座の出力と並列につなぐと、循環電流で焼損する。', links: ['msec', 'tout'], ev: 'doc', note: '各座に別々の単相負荷をつなぐ・並列禁止はダイヘン FAQ Q13。端子は2つで描いたが、単相3線（例：210/105V）の製品もある。端子数・電圧は銘板で確かめる。' },
    tout: { name: 'T座出力端子（負荷B）', role: 'T座の単相出力。負荷Bをつなぐ。負荷AとBが同じ大きさのとき、三相側が平衡する。', touch: 'M座と同じ大きさの負荷をつなぐと、三相側がそろう。', links: ['tsec', 'mout'], ev: 'doc', note: 'ダイヘン FAQ Q13。端子数は模式。' }
  };
  /* 巻線の表面を回る電流の通り道（上 → 下） */
  function coil(x, r, turns, from, to) {
    var p = [], n = turns * 3;
    for (var t = 0; t <= n; t++) { var a = t / n * Math.PI * 2 * turns; p.push([x + r * Math.sin(a), from + (to - from) * t / n, -r * Math.cos(a)]); }
    return p;
  }
  function Q(part, mat, x) { var o = { part: part, mat: mat }; for (var k in x || {}) o[k] = x[k]; return o; }
  function seat(G, k, turns) {
    var x = SX[k], c = k === 'M' ? 'mcore' : 'tcore', pr = k === 'M' ? 'mpri' : 'tpri', se = k === 'M' ? 'msec' : 'tsec', o = k === 'M' ? 'mout' : 'tout';
    G.fix('seat' + k, function (g) {
      var K = Q(c, 'core', { layer: 'int' }), I = { layer: 'int' };
      /* 外鉄形の鉄心：中央脚・両側の脚・上下のヨークと締付金具 */
      g.box(0.55, 2.6, 0.7, x, YC, 0, CORE, K, 0.01); [-0.9, 0.9].forEach(function (d) { g.box(0.26, 2.6, 0.7, x + d, YC, 0, CORE, K, 0.01); }); [1.46, -1.46].forEach(function (d) { g.box(2.06, 0.32, 0.7, x, YC + d, 0, CORE, K, 0.01); [-0.4, 0.4].forEach(function (z) { g.box(2.2, 0.16, 0.07, x, YC + d, z, 0x3f4a55, Q(c, 'steel', I)); }); [-0.9, 0.9].forEach(function (q) { g.bolt(0.05, 0.08, x + q, YC + d, -0.43, '-z', Q(c, 'silver', I)); }); });
      /* 巻線：内側に二次、外側に一次 */
      var a = [[0.36, -1.05]], b = [[0.52, -1.15]], i, y, n = 9, m = turns + 6; for (i = 0; i < n; i++) { y = -1.05 + 2.1 * i / n; a.push([0.44, y + 0.01], [0.47, y + 0.06], [0.47, y + 0.17], [0.44, y + 0.22]); } a.push([0.36, 1.05], [0.36, -1.05]); for (i = 0; i < m; i++) { var h = 2.3 / m; y = -1.15 + h * i; b.push([0.62, y + h * 0.04], [0.655, y + h * 0.3], [0.655, y + h * 0.7], [0.62, y + h * 0.96]); } b.push([0.52, 1.15], [0.52, -1.15]);
      g.lathe(a, x, YC, 0, CU, Q(se, 'cu', { layer: 'int', cond: 'sec' }), { seg: 44 }); g.lathe(b, x, YC, 0, 0xa06434, Q(pr, 'coil', { layer: 'int', cond: 'pri', shell: true, shellAlpha: 0.85, solid: true }), { seg: 48 }); [-1.2, 1.2].forEach(function (d) { g.lathe([[0.34, -0.03], [0.7, -0.03], [0.7, 0.03], [0.34, 0.03], [0.34, -0.03]], x, YC + d, 0, 0xd9c9a3, Q(pr, 'paper', I), { seg: 40 }); });
      /* 二次の引出線 → 出力端子 */
      [-1, 1].forEach(function (s) { g.tube([[x + s * 0.25, YC - 1.05, -0.38], [x + s * 0.3, YC - 1.4, -0.9], [x + s * 0.35, OY + 0.3, OZ + 0.12], [x + s * 0.35, OY + 0.1, OZ + 0.1]], 0.06, CU, Q(se, 'cu', { layer: 'int', cond: 'sec' }), { sides: 10 }); });
      /* 二次端子台 */
      g.box(1.25, 0.38, 0.3, x, OY, OZ, TB, Q(o, 'plastic', I), 0.04); g.box(0.03, 0.34, 0.16, x, OY, OZ - 0.2, TB, Q(o, 'plastic', I)); [-0.35, 0.35].forEach(function (d) { g.cyl(0.13, 0.03, x + d, OY + 0.02, OZ - 0.17, CU, 'z', Q(o, 'cu', { layer: 'int', cond: 'sec' })); g.cyl(0.05, 0.22, x + d, OY + 0.02, OZ - 0.22, 0xb8b8b4, 'z', Q(o, 'silver', { layer: 'int', cond: 'sec' })); g.cyl(0.1, 0.06, x + d, OY + 0.02, OZ - 0.22, 0xb8b8b4, 'z', Q(o, 'silver', { layer: 'int', cond: 'sec' }), { seg: 6 }); });
      g.decal(0.7, 0.24, x, YC + 1.46, -0.4365, { t: k + '座', fg: '#ffd9a0', px: 90, fs: 0.9 }, Q(c, null, I), { ry: Math.PI });
    });
  }
  function build(G, st, mode) {
    G.fix('case', function (g) {
      [-1.5, 1.5].forEach(function (z) { g.plate([[-2.7, 0], [2.7, 0], [2.7, 0.07], [2.5, 0.34], [-2.5, 0.34], [-2.7, 0.07]], [], 0.4, 0, 0.0, z, 0x4f565b, Q('base', 'paint')); [-2.55, 2.55].forEach(function (x) { g.bolt(0.08, 0.12, x, 0.26, z, 'y', Q('base', 'silver')); }); });
      var S = Q('case', 'paint', { shell: true, shellAlpha: 0.1, solid: true });
      g.can(CS.x * 2, CS.y1 - CS.y0, CS.z * 2, 0.05, 0, (CS.y0 + CS.y1) / 2, 0, CASE, S, 0.07); g.box(CS.x * 2 + 0.22, 0.12, CS.z * 2 + 0.22, 0, CS.y1 + 0.06, 0, 0x9aa5ab, Q('case', 'paint', { shell: true, shellAlpha: 0.1, solid: true }), 0.04);
      var V = Q('case', 'paint', { layer: 'ext-only' });
      [-1, 1].forEach(function (s) { [[1.0, 6], [4.6, 4]].forEach(function (q) { for (var i = 0; i < q[1]; i++) g.at(s * (CS.x + 0.02), q[0] + i * 0.28, 0, function () { g.box(0.12, 0.03, 2.4, 0, 0, 0, 0x8b979d, V, 0.01); g.box(0.02, 0.13, 2.34, -s * 0.03, -0.07, 0, 0x2a3238, V, 0.004); }, { rz: -s * 0.5 }); }); });
      for (var f0 = 0; f0 < 4; f0++) g.at(0, 0.85 + f0 * 0.26, -CS.z - 0.02, function () { g.box(3.0, 0.03, 0.12, 0, 0, 0, 0x8b979d, V, 0.01); g.box(2.94, 0.13, 0.02, 0, -0.07, 0.03, 0x2a3238, V, 0.004); }, { rx: -0.5 });
      [[-2.1, 5.8], [2.1, 5.8], [-2.1, 0.7], [2.1, 0.7]].forEach(function (q) { g.bolt(0.06, 0.08, q[0], q[1], -CS.z, '-z', Q('case', 'silver', { layer: 'ext-only' })); });
      g.box(1.4, 1.0, 0.03, -1.2, 4.8, -CS.z - 0.02, 0xc9cacc, Q('plate', 'silver', { layer: 'ext-only' }), 0.01);
      g.decal(1.32, 0.92, -1.2, 4.8, -CS.z - 0.0365, { id: 'scotnp', px: 330, bg: '#d9dcdd', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.14 + 'px ' + F; x.fillText('スコット結線変圧器', w / 2, h * 0.14, w * 0.92); x.font = '600 ' + h * 0.1 + 'px ' + F; ['三相 → 単相2回路', 'M座（主座）・T座', '1座の容量は定格の1/2', '（学習用の模型）'].forEach(function (t, i) { x.fillText(t, w / 2, h * (0.38 + i * 0.16), w * 0.92); }); } }, { part: 'plate', layer: 'ext-only' }, { ry: Math.PI });
      g.box(0.05, 0.26, 0.26, CS.x + 0.03, 0.6, 1.2, 0x3b8a2b, Q('gnd', 'plastic')); g.bolt(0.08, 0.14, CS.x + 0.05, 0.6, 1.2, 'x', Q('gnd', 'silver'));
    });
    /* ---------- 中 ---------- */
    seat(G, 'M', 16); seat(G, 'T', 14);
    /* 一次端子台 R・S・T */
    G.fix('pterm', function (g) { var I = { layer: 'int' }; g.box(2.3, 0.48, 0.3, 0, TBY, TBZ, TB, Q('pterm', 'plastic', I), 0.04); ['R', 'S', 'T'].forEach(function (p) { g.cyl(0.14, 0.03, TX[p], TBY + 0.02, TBZ - 0.17, CU, 'z', Q('pterm', 'cu', { layer: 'int', cond: 'pri' })); g.cyl(0.055, 0.24, TX[p], TBY + 0.02, TBZ - 0.23, 0xb8b8b4, 'z', Q('pterm', 'silver', { layer: 'int', cond: 'pri' })); g.cyl(0.11, 0.06, TX[p], TBY + 0.02, TBZ - 0.22, 0xb8b8b4, 'z', Q('pterm', 'silver', { layer: 'int', cond: 'pri' }), { seg: 6 }); g.decal(0.3, 0.2, TX[p], TBY + 0.32, TBZ - 0.01, { t: p, fg: '#c0392b', px: 80, fs: 1 }, Q('pterm', null, I), { ry: Math.PI }); }); });
    /* 一次の引出線 */
    var M = SX.M, T = SX.T;
    G.wire([[TX.R, TBY - 0.2, TBZ + 0.1], [-0.4, 5.0, -1.2], [T + 0.3, YC + CH + 0.25, -0.7], [T + 0.3, YC + CH, -0.62]], 0xd85a30, 2.2, { part: 'tpri', layer: 'int', cond: 'pri' });
    G.wire([[TX.S, TBY - 0.2, TBZ + 0.1], [0.4, 5.0, -1.2], [M - 0.3, YC + CH + 0.25, -0.7], [M - 0.3, YC + CH, -0.62]], 0xd85a30, 2.2, { part: 'mpri', layer: 'int', cond: 'pri' });
    G.wire([[TX.T, TBY - 0.2, TBZ + 0.1], [-0.15, 4.4, -1.35], [0.05, 2.0, -1.2], [M - 0.3, YC - CH - 0.2, -0.75], [M - 0.3, YC - CH, -0.62]], 0xd85a30, 2.2, { part: 'mpri', layer: 'int', cond: 'pri' });
    /* 中点タップ：M座一次の真ん中 → T座一次の下の端 */
    G.wire([[M - 0.1, YC, -0.68], [M - 0.6, YC + 0.1, -1.05], [0, YC - 0.35, -1.1], [T + 0.6, YC - CH - 0.1, -0.95], [T + 0.3, YC - CH, -0.62]], 0x2f8f6a, 2.2, { part: 'mmid', layer: 'int', cond: 'pri' });
    G.cyl(0.07, 0.08, M - 0.1, YC, -0.68, 0x2f8f6a, 'z', { part: 'mmid', layer: 'int' }, { seg: 10 });
    /* 二次の並列（してはいけない接続） */
    if (st.par && mode !== 'ext') {
      G.wire([[M - 0.35, OY + 0.05, OZ - 0.32], [0, OY - 0.35, OZ - 0.6], [T + 0.35, OY + 0.05, OZ - 0.32]], 0xe24b4a, 2.6, { part: 'tout', layer: 'int' });
      G.wire([[M - 0.35, OY + 0.05, OZ - 0.32], [0, OY - 0.6, OZ - 0.75], [T + 0.35, OY + 0.05, OZ - 0.32]], 0xe24b4a, 2.6, { part: 'tout', layer: 'int' });
    }
    /* 負荷（動作のときだけ） */
    if (mode === 'op' && st.scene) { var IL = lines(st) || { R: 0, S: 0, T: 0 }; ['R', 'S', 'T'].forEach(function (p) { var h = 0.12 + IL[p] / 11.55 * 1.5, x = TX[p] * 1.7; G.cyl(0.24, h, x, 6.75 + h / 2, -1.7, st.par ? 0xe24b3a : 0x2f8fd0, 'y', Q('bars', 'glow', { emit: 1.1 })); G.decal(0.75, 0.26, x, 6.5, -2.02, { t: p + ' ' + (st.par ? '—' : IL[p].toFixed(1)) + 'A', fg: '#1a2a3a', bg: '#f7fafc', px: 80, fs: 0.8 }, Q('bars'), { ry: Math.PI }); }); G.box(3.6, 0.06, 0.9, 0, 6.72, -1.7, 0x9aa5ab, Q('bars', 'paint')); }
    if (mode === 'op' || mode === 'int') {
      if (st.m) G.tagbox(1.05, 0.62, 0.5, M, OY - 0.1, OZ - 1.3, st.scene ? ['負荷A', (st.la || 10) + 'A'] : ['負荷A'], 'mout', 0xf0d9a8, { ry: Math.PI });
      if (st.t) G.tagbox(1.05, 0.62, 0.5, T, OY - 0.1, OZ - 1.3, st.scene ? ['負荷B', (st.lb || 10) + 'A'] : ['負荷B'], 'tout', 0xf0d9a8, { ry: Math.PI });
    }
    /* ---------- 動作：磁束と電流 ---------- */
    if (mode === 'ext' || !st.v) return;
    ['M', 'T'].forEach(function (k) {
      var x = SX[k], c = k === 'M' ? 'mcore' : 'tcore';
      [-1, 1].forEach(function (s) {
        var xo = x + s * 0.9;
        G.flux([[x, YC - 1.1, 0.42], [x, YC + 1.1, 0.42], [x, YC + 1.46, 0.42], [(x + xo) / 2, YC + 1.46, 0.42], [xo, YC + 1.46, 0.42], [xo, YC + 1.1, 0.42], [xo, YC - 1.1, 0.42], [xo, YC - 1.46, 0.42], [(x + xo) / 2, YC - 1.46, 0.42], [x, YC - 1.46, 0.42]], { speed: 0.45, w: 2.2, m: { part: c, layer: 'int' } });
      });
    });
    var term = function (p) { return [TX[p], TBY + 0.05, TBZ - 0.35]; };
    /* T座の負荷：R → T座一次 → 中点 → M座一次の上半分（S）と下半分（T）へ半分ずつ */
    if (st.t) {
      var pr = [term('R'), [TX.R, TBY - 0.2, TBZ + 0.1], [-0.4, 5.0, -1.2], [T + 0.3, YC + CH + 0.25, -0.7]].concat(coil(T, 0.7, 4, YC + CH, YC - CH));
      pr = pr.concat([[T + 0.6, YC - CH - 0.1, -0.95], [0, YC - 0.35, -1.1], [M - 0.6, YC + 0.1, -1.05], [M - 0.1, YC, -0.7]]);
      G.flow(pr, { speed: 0.6, m: { part: 'tpri', layer: 'int' } });
      G.flow(coil(M, 0.72, 2, YC, YC + CH).concat([[M - 0.3, YC + CH + 0.25, -0.7], [0.4, 5.0, -1.2], [TX.S, TBY - 0.2, TBZ + 0.1], term('S')]), { speed: 0.35, n: 6, m: { part: 'mmid', layer: 'int' } });
      G.flow(coil(M, 0.72, 2, YC, YC - CH).concat([[M - 0.3, YC - CH - 0.2, -0.75], [0.05, 2.0, -1.2], [-0.15, 4.4, -1.35], [TX.T, TBY - 0.2, TBZ + 0.1], term('T')]), { speed: 0.35, n: 6, m: { part: 'mmid', layer: 'int' } });
      G.flow([[T - 0.25, YC - 1.05, -0.35], [T + 0.35, OY + 0.15, OZ + 0.1], [T + 0.35, OY + 0.05, OZ - 0.35], [T + 0.3, OY, OZ - 1.05]], { speed: 0.8, m: { part: 'tsec', layer: 'int' } });
    }
    /* M座の負荷：S → M座一次（全体） → T */
    if (st.m) {
      var pm = [term('S'), [TX.S, TBY - 0.2, TBZ + 0.1], [0.4, 5.0, -1.2], [M - 0.3, YC + CH + 0.25, -0.7]].concat(coil(M, 0.76, 6, YC + CH, YC - CH));
      pm = pm.concat([[M - 0.3, YC - CH - 0.2, -0.75], [0.05, 2.0, -1.2], [-0.15, 4.4, -1.35], [TX.T, TBY - 0.2, TBZ + 0.1], term('T')]);
      G.flow(pm, { speed: 0.6, m: { part: 'mpri', layer: 'int' } });
      G.flow([[M - 0.25, YC - 1.05, -0.35], [M - 0.35, OY + 0.15, OZ + 0.1], [M - 0.35, OY + 0.05, OZ - 0.35], [M - 0.3, OY, OZ - 1.05]], { speed: 0.8, m: { part: 'msec', layer: 'int' } });
    }
    /* 並列にしたとき：2つの二次巻線の間を回る循環電流（赤） */
    if (st.par) {
      G.flow([[M - 0.35, OY + 0.05, OZ - 0.32], [0, OY - 0.35, OZ - 0.6], [T + 0.35, OY + 0.05, OZ - 0.32], [T + 0.35, OY + 0.15, OZ + 0.1], [T - 0.25, YC - 1.05, -0.35], [T + 0.25, YC - 1.05, -0.35], [T + 0.35, OY + 0.15, OZ + 0.1], [T + 0.35, OY + 0.05, OZ - 0.32], [0, OY - 0.6, OZ - 0.75], [M - 0.35, OY + 0.05, OZ - 0.32], [M - 0.35, OY + 0.15, OZ + 0.1], [M + 0.25, YC - 1.05, -0.35], [M - 0.25, YC - 1.05, -0.35], [M - 0.35, OY + 0.15, OZ + 0.1]], { speed: 1.2, col: 'bad', closed: true, m: { part: 'tout', layer: 'int' } });
    }
  }
  function tint(m, st, mode) {
    if (mode === 'ext' || !st.v || !m.cond) return null;
    if (m.cond === 'pri') return { c: [240, 153, 123], k: 0.5 };
    if (m.cond === 'sec') return st.par ? { c: [226, 75, 74], k: 0.55 } : { c: [250, 199, 117], k: 0.5 };
    return null;
  }
  var labels = [
    { part: 'case', t: '保護ケース', p: [1.6, CS.y1 + 0.5, -CS.z], layer: 'ext-only' },
    { part: 'case', t: '通気口', p: [CS.x + 0.5, 1.6, 0.6], layer: 'ext-only' },
    { part: 'plate', t: '銘板', p: [-1.3, 5.55, -CS.z - 0.1], layer: 'ext-only' },
    { part: 'gnd', t: '接地端子', p: [CS.x + 0.5, 0.35, 1.5], layer: 'ext-only' },
    { part: 'pterm', t: '一次端子台 R・S・T（三相）', p: [0, TBY + 0.6, TBZ - 0.3], layer: 'int' },
    { part: 'mpri', t: 'M座（S-T間）', p: [SX.M + 0.6, YC + 1.95, -0.6], layer: 'int' },
    { part: 'tpri', t: 'T座（R-中点・巻数√3/2）', p: [SX.T - 0.5, YC + 1.95, -0.6], layer: 'int' },
    { part: 'mmid', t: '中点タップ', p: [0, YC - 0.75, -1.3], layer: 'int' },
    { part: 'mout', t: 'M座出力 → 負荷A', p: [SX.M, OY - 0.6, OZ - 0.4], layer: 'int' },
    { part: 'tout', t: 'T座出力 → 負荷B', p: [SX.T, OY - 0.6, OZ - 0.4], layer: 'int' },
    { t: '並列は禁止：循環電流で焼損', p: [0, OY - 1.1, OZ - 0.9], layer: 'int', hot: true, when: function (s, m) { return s.par && m !== 'ext'; } },
    { t: 'M座とT座の磁束は位相が90°ずれる', p: [0, YC + 2.15, 0.5], layer: 'int', when: function (s, m) { return m === 'op' && s.v && !s.par; } }
  ];
  var base = { v: false, m: false, t: false, par: false };
  var scenarios = [
    { name: '電圧をかける（無負荷）', steps: [
      { t: '停電している状態', x: '一次にも二次にも電圧はない。', s: 'ok', st: { v: false, m: false, t: false, par: false } },
      { t: '三相をかける', x: 'S-T間の電圧が M座に、R-中点間の電圧が T座にかかる。2つの鉄心に磁束が回り（青い破線）、二次に同じ大きさの単相電圧が2つ出る。2つの電圧は位相が90°ずれている。', s: 'ok', st: { v: true }, hz: '磁束の動きは位相（90°のずれ）を表していない。' }
    ] },
    { name: '両座に同じ負荷', steps: [
      { t: '負荷Aと負荷Bを同じ大きさでつなぐ', x: 'M座の電流は S → T へ流れる。T座の電流は R から入り、中点でM座の上半分と下半分に半分ずつ分かれて S と T へ戻る。', s: 'ok', st: { v: true, m: true, t: true, par: false }, hz: '電流は往路の向きだけを描いている。交流なので実際は向きが入れ替わる。' },
      { t: '3線の電流がそろう（三相平衡）', x: 'M座の一次電流を10Aとすると、T座は巻数が√3/2なので 10×2/√3 ≒ 11.55A。S線とT線は「M座10A」と「T座の半分5.77A（90°ずれ）」の合成で √(10²＋5.77²) ≒ 11.55A。R・S・Tがそろって 11.55A になる。', s: 'ok', st: {} }
    ] },
    { name: '片側だけ負荷', steps: [
      { t: '負荷Aだけをつなぐ', x: 'M座だけに電流が流れる。R線には流れず、S線とT線だけに10Aずつ。単相変圧器1台をS-T間につないだのと同じで、三相側は不平衡になる。', s: 'warn', st: { v: true, m: true, t: false, par: false }, hz: '発電機の逆相電流・回転子の過熱、電圧の不平衡につながる。1座で使えるのは定格の半分まで。' },
      { t: '負荷Bだけをつなぐ', x: 'T座だけに電流が流れる。R線は11.55A、S線とT線は半分の5.77Aずつ。これも不平衡。負荷AとBを同じにそろえることが前提。', s: 'warn', st: { m: false, t: true } }
    ] },
    { name: '二次を並列にすると', steps: [
      { t: 'M座とT座の出力を並列につなぐ（してはいけない）', x: '2つの出力は大きさは同じでも位相が90°ずれている。並列にすると、その差の電圧（1.41倍）で2つの二次巻線の間に大きな循環電流が流れ、変圧器が焼損する。', s: 'ng', st: { v: true, m: false, t: false, par: true }, hz: 'メーカーも並列の禁止を明記している（ダイヘン FAQ Q13）。容量を増やしたいときは、より大きい変圧器を選ぶ。' }
    ] }
  ];
  function lines(st) {
    if (!st.v) return null;
    var a = st.m ? st.la || 10 : 0, b = st.t ? st.lb || 10 : 0;
    var r = b * 2 / Math.sqrt(3), s = Math.sqrt(a * a + Math.pow(b / Math.sqrt(3), 2));
    return { R: r, S: s, T: s };
  }
  function f1(x) { return x < 0.005 ? '0A' : x.toFixed(2) + 'A'; }
  /* ---------- いじる ---------- */
  function bal(L) { var q = lines(L); return q && Math.abs(q.R - q.S) < 0.01; }
  function result(L) {
    var q = lines(L); if (!L.v) return { t: '停電中', x: '' }; if (!L.m && !L.t) return { t: '無負荷', x: '一次には、鉄心を励磁する小さな電流だけが流れる。' };
    return bal(L) ? { t: '3本ともそろった（平衡）', x: 'R・S・T とも ' + q.R.toFixed(2) + 'A。負荷Aと負荷Bが同じ大きさなら、単相の負荷なのに三相側は平衡する。' } : { s: 'warn', t: '3本がそろわない（不平衡）', x: 'R線 ' + q.R.toFixed(2) + 'A、S線・T線 ' + q.S.toFixed(2) + 'A。R線には T座の負荷だけが、S線・T線には M座の負荷と T座の半分が流れるので、AとBの差がそのまま不平衡になる。', hz: '発電機では、不平衡の電流（逆相電流）が回転子を過熱させる。負荷Aと負荷Bを、なるべく同じにそろえる。' };
  }
  function step(L, st, seq) { var V = Object.assign({}, L, st), r = result(V); return Object.assign({ seq: seq }, r); }
  var ops = {
    init: { scene: true, v: true, m: true, t: true, la: 10, lb: 10, par: false },
    hello: '負荷Aと負荷Bの大きさを変えてください', about: '上の3本の棒が、三相側（R・S・T）の電流です。どんな組み合わせなら、そろうでしょう。',
    tries: [{ t: '負荷Aだけにしたら？', ops: ['b'] }, { t: '負荷Bを半分にしたら？', ops: ['lb'] }, { t: '2つの出力を並列にしたら？', ops: ['par'] }],
    read: function (s) { if (s.par && s.v) return [['二次', '並列（循環電流）', 'on'], ['結果', '焼損のおそれ', 'on']]; var q = lines(s) || { R: 0, S: 0, T: 0 }; return [['R線', q.R.toFixed(2) + ' A'], ['S線', q.S.toFixed(2) + ' A'], ['T線', q.T.toFixed(2) + ' A'], ['三相側', !s.v || (!s.m && !s.t) ? '電流なし' : bal(s) ? '平衡' : '不平衡', !s.v || (!s.m && !s.t) ? '' : bal(s) ? 'good' : 'on'], ['負荷A（M座）', s.m ? s.la + ' A' : '切'], ['負荷B（T座）', s.t ? s.lb + ' A' : '切']]; },
    list: [
      { id: 'a', g: '負荷を変える', t: function (L) { return L.m ? '負荷A（M座）を切る' : '負荷A（M座）を入れる'; }, tag: '負荷A 入／切', part: 'mout', at: [SX.M, OY - 0.1, OZ - 1.55], do: function (L) { return step(L, { m: !L.m }, [{ t: L.m ? '負荷Aを切る' : '負荷Aを入れる', p: 'mout', st: { m: !L.m } }, { t: 'M座の電流は S線 → T線 を流れる', p: 'mpri' }]); } },
      { id: 'b', g: '負荷を変える', t: function (L) { return L.t ? '負荷B（T座）を切る' : '負荷B（T座）を入れる'; }, tag: '負荷B 入／切', part: 'tout', at: [SX.T, OY - 0.1, OZ - 1.55], do: function (L) { return step(L, { t: !L.t }, [{ t: L.t ? '負荷Bを切る' : '負荷Bを入れる', p: 'tout', st: { t: !L.t } }, { t: 'T座の電流は R線から入り、中点で S線とT線へ半分ずつ分かれる', p: 'mmid' }]); } },
      { id: 'la', g: '負荷を変える', t: '負荷Aの大きさを変える（10→5→15A）', part: 'mout', do: function (L) { var a = [10, 5, 15], n = a[(a.indexOf(L.la) + 1) % 3]; return step(L, { la: n, m: true }, [{ t: '負荷Aを ' + n + 'A 相当にする', p: 'mout', st: { la: n, m: true } }, { t: 'S線・T線の電流が変わる', p: 'bars' }]); } },
      { id: 'lb', g: '負荷を変える', t: '負荷Bの大きさを変える（10→5→15A）', part: 'tout', do: function (L) { var a = [10, 5, 15], n = a[(a.indexOf(L.lb) + 1) % 3]; return step(L, { lb: n, t: true }, [{ t: '負荷Bを ' + n + 'A 相当にする', p: 'tout', st: { lb: n, t: true } }, { t: 'R線の電流がいちばん大きく変わる', p: 'bars' }]); } },
      { id: 'v', g: '負荷を変える', t: function (L) { return L.v ? '三相の電源を切る' : '三相の電源を入れる'; }, tag: '三相電源', part: 'pterm', at: [0, TBY, TBZ - 0.3], do: function (L) { if (!L.v && L.par) return { s: 'ng', t: '並列のまま、入れてはいけない', x: '先に、並列の線を外す。', seq: [] }; return step(L, { v: !L.v }, [{ t: L.v ? '電源を切る' : '三相をかける。2つの鉄心に磁束が回る', p: L.v ? 'pterm' : 'mcore', st: { v: !L.v } }]); } },
      { id: 'par', g: 'わざとまちがえる', bad: true, t: function (L) { return L.par ? '並列の線を外す' : '2つの出力を並列につなぐ'; }, on: function (L) { return L.par; }, part: 'tout', do: function (L) { return L.par ? step(L, { par: false }, [{ t: '並列の線を外す', p: 'tout', st: { par: false } }]) : L.v ? { s: 'ng', t: '大きな循環電流が流れ、焼損する', x: 'M座とT座の電圧は、大きさは同じでも位相が90°ずれている。その差は √2 ＝ 約1.41倍で、小さな巻線の抵抗だけに、その電圧がかかる。', hz: '容量が足りないからといって、並列にはできない。回路を2つに分けて使う。', seq: [{ t: 'M座とT座の出力端子を、線でつなぐ', p: 'mout', s: 'warn', st: { par: true, m: false, t: false } }, { t: '2つの二次巻線の間を、大きな電流が回る', p: 'tsec', s: 'ng', w: 2 }] } : { s: 'warn', t: '電源を入れると、循環電流が流れる', x: 'このままでは入れられない。', seq: [{ t: '2つの出力を線でつなぐ', p: 'mout', s: 'warn', st: { par: true, m: false, t: false } }] }; } }
    ]
  };
  function explode(part, m, c) { var x = c ? c[0] : 0, top = c && c[1] > CS.y1; return { case: top ? [0, 2.2, 0] : [0, 0, 5.0], plate: [0, 0, -4.2], gnd: [1.4, 0, 0], base: [0, -1.2, 0], pterm: [0, 1.5, -1.0], mcore: [0.7, 0, 0], tcore: [-0.7, 0, 0], mpri: [0.7, 0, -3.4], tpri: [-0.7, 0, -3.4], msec: [0.7, 0, -1.8], tsec: [-0.7, 0, -1.8], mout: [0.7, -0.6, -1.6], tout: [-0.7, -0.6, -1.6], mmid: [0, 0, -2.6], bars: false }[part]; }

  function stateList(st) {
    if (st.v && st.par) return [['一次電圧', '三相 あり', false], ['二次', '並列（循環電流）', true], ['結果', '焼損のおそれ', true]];
    var L = lines(st);
    if (!L) return [['一次電圧', 'なし', false], ['負荷', 'なし', false]];
    var bal = Math.abs(L.R - L.S) < 0.01;
    var idle = L.R + L.S < 0.01;
    return [['R線', f1(L.R), false], ['S線', f1(L.S), false], ['T線', f1(L.T), false], ['三相側', idle ? '電流なし（励磁分のみ）' : bal ? '平衡' : '不平衡', !idle && !bal]];
  }
  function svgUpdate(svg, st) {
    var L = lines(st) || { R: 0, S: 0, T: 0 };
    var put = function (id, v) { var e = svg.querySelector(id); if (e) e.textContent = st.v && !st.par ? f1(v) : ''; };
    put('#sc3-iR', L.R); put('#sc3-iS', L.S); put('#sc3-iT', L.T);
    var show = function (id, on) { var e = svg.querySelector(id); if (e) e.style.display = on ? '' : 'none'; };
    show('#sc3-loadA', st.v && st.m); show('#sc3-loadB', st.v && st.t); show('#sc3-par', st.par);
  }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.scott = {
    title: 'スコット結線変圧器', parts: parts, partOrder: ['pterm', 'mpri', 'mmid', 'tpri', 'mcore', 'tcore', 'msec', 'tsec', 'mout', 'tout', 'case', 'plate', 'gnd', 'base', 'bars'],
    ops: ops, explode: explode,
    initial: base, build: build, tint: tint, labels: labels, scenarios: scenarios, stateList: stateList, svg: '#scWire', svgUpdate: svgUpdate,
    view: { yaw: Math.PI - 0.55, pitch: 0.25 }, modeView: { op: { yaw: Math.PI - 0.45, pitch: 0.16 }, exp: { yaw: Math.PI - 0.8, pitch: 0.2 } },
    views: { front: { label: '正面', yaw: Math.PI, pitch: 0.08 }, side: { label: '横', yaw: 1.57, pitch: 0.08 }, top: { label: '上', yaw: Math.PI - 0.2, pitch: 1.25 }, mid: { label: '中点タップ', yaw: Math.PI - 0.35, pitch: 0.2, zoom: 2.2, target: [0, 3.0, -0.9], mode: 'int' } },
    banner: { ext: ['想定：非常用発電機の単相負荷用 低圧スコット変圧器（保護ケース付き）', '!外形は寸法比だけ合わせた概形'], int: ['!中は模式：鉄心の形・巻線の配置は資料で未確認'], op: ['!電流の大きさは表していない・往路だけ', '!位相（90°のずれ）は動きでは表していない'], wire: [] }
  };
})();
