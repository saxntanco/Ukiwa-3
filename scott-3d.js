/* スコット結線変圧器（三相 → 単相2回路）。非常用発電機の単相負荷用によく使われる、低圧の乾式・保護ケース付きを想定。
   資料で確かめたこと
   ・二次の2回路（M座・T座）には別々の単相負荷をつなぐ。2回路を並列にしてはいけない（焼損）。
     M座とT座の負荷が等しいときだけ三相側が平衡。定格容量P＝A＋B（A＝B）で、1座で使えるのは定格の1/2（ダイヘン FAQ Q13）
   ・M座一次の両端に三相の2線、その中点をT座一次の一端へ。残りの1線はT座一次の全巻数の0.866（√3/2）の点のタップへ。
     二次は位相が90°ちがう2回路。高圧受電設備の非常用発電機で単相負荷の不平衡を避けるために使う（日本電気技術者協会の解説）
   ・保護ケース付きの外形寸法表（三菱電機）：10kVA の行に X465・Y440・Z395mm と、記号を確かめられていない 590mm がある。
     どの値が幅・奥行・高さかは原本の外形図で未確認。模型は 幅465・奥行395・高さ590mm と仮に当てた概形
   計算：両座が同じ力率の負荷として、M座の一次電流 Ia、T座の負荷を「M座に換算した電流」Ib とすると
         R線＝Ib×2/√3、S線＝T線＝√(Ia²＋(Ib/√3)²)。1座が定格のとき Ia＝10A とした例（励磁電流・損失は含まない）。
   鉄心の形（外鉄形で描いた）・巻線の配置・端子台の位置・二次の端子数・二次電圧は資料で確かめていない（模式）。
   1 = 約100mm。x＝左右、y＝高さ、z＝手前 */
(function () {
  'use strict';
  var CW = 2.325, CD = 1.975, CY0 = 0.3, CY1 = 6.2;              /* 保護ケース：幅465・奥行395・高さ590（仮） */
  var SX = { M: 1.15, T: -1.15 }, YC = 3.2, CH = 1.1;           /* 座の中心、一次巻線の半分の高さ */
  var CU = 0xc9874a, PRI = 0x9c6b3c, CORE = 0x5e6266, CASE = 0xb9c2c7, TB = 0x2d3640, SV = 0xc9cacc, GRN = 0x3b8a2b, MID = 0x2f8f6a;
  var TX = { R: -0.6, S: 0, T: 0.6 }, TBY = 5.35, TBZ = 1.5;       /* 一次端子台 */
  var OY = 1.05, OZ = 1.5, YTAP = YC - CH + 2 * CH * Math.sqrt(3) / 2;   /* 二次端子台、T座の0.866タップの高さ */
  var LV = [0, 0.5, 1], R3 = Math.sqrt(3);
  var parts = {
    case: { name: '保護ケース（通気口つき）', role: '中の変圧器を囲う鋼板のケース。乾式なので、側面と下の通気口から空気を通して冷やす。', touch: '通気口をふさぐと、中の温度が上がる。', trouble: 'ほこりがたまると冷えにくくなり、湿気で絶縁が落ちる。', links: ['base', 'plate', 'gnd'], ev: 'simp', note: '三菱電機の保護ケース付き外形寸法表（10kVA）には X465・Y440・Z395mm と、記号を確かめられていない 590mm の値がある。どれが高さかは未確認で、模型は幅465・奥行395・高さ590mm と仮に当てた。通気口の形・位置は模式。' },
    base: { name: '取付脚', role: 'ケースを床や発電機の架台にボルトで固定する。', links: ['case'], ev: 'simp', note: '外形寸法表に取付ボルト（5〜50kVAはM12）の記載あり。脚の形は模式。' },
    plate: { name: '銘板', role: '容量・一次電圧・二次電圧（M座・T座）・結線・製造年が書いてある。1座で使える容量は定格の半分。', links: ['case', 'mout', 'tout'], ev: 'simp', note: '位置と文字は模式。二次電圧は製品ごとに違うので銘板で確かめる。' },
    gnd: { name: '接地端子', role: 'ケースと鉄心を接地する端子。', links: ['case'], ev: 'unk', note: '位置・有無は資料で確かめていない。一般的な位置で描いた。' },
    pterm: { name: '一次端子台（R・S・T）', role: '三相の3線をつなぐ。SとTはM座へ、RはT座へ行く。単相変圧器1台と違い、3線すべてから電流を取る。', touch: 'どの相をT座（R）へつなぐかは銘板・結線図で確かめる。', links: ['mpri', 'tpri', 'gen'], ev: 'unk', note: '端子台の位置・形は模式。' },
    mcore: { name: 'M座の鉄心', role: 'M座（主座）の磁束の通り道。T座とは別の鉄心で、磁気的にはつながっていない。', links: ['mpri', 'msec'], ev: 'unk', note: '小形変圧器でよくある外鉄形で描いた。実機の鉄心の形は未確認。' },
    tcore: { name: 'T座の鉄心', role: 'T座（ティー座）の磁束の通り道。M座の磁束と位相が90°ずれる。', links: ['tpri', 'tsec'], ev: 'unk', note: '外鉄形で描いた模式。位相は動きでは表していない。' },
    mpri: { name: 'M座一次巻線（S-T間）', role: '三相のS線とT線の間につなぐ巻線。真ん中から中点タップを出す。', links: ['pterm', 'mmid', 'mcore', 'msec'], ev: 'doc', note: 'S-T間につなぎ中点を出すのは結線の原理（日本電気技術者協会の解説）。巻線の形・らせんの数は模式。' },
    mmid: { name: '中点タップの線（M座 → T座）', role: 'M座一次の真ん中から T座一次の下の端へつなぐ線。T座の電流はここで M座の上半分と下半分へ半分ずつ分かれ、S線とT線へ戻る。', touch: 'T座の電流の帰り道。ここが外れると T座に電流が流れず、負荷Bが停電する。', links: ['mpri', 'tpri'], ev: 'doc', note: '中点につなぐのは結線の原理。半分ずつに分かれるのは、上下の巻線が同じ鉄心に巻かれ、起磁力が打ち消し合う向きに流れるため。線の引き回しは模式。' },
    tpri: { name: 'T座一次巻線（R-中点間）', role: 'R線と M座の中点の間につなぐ。R線は全巻数の86.6%（√3/2）の点のタップにつなぎ、使う巻数を M座の√3/2倍にする。これで二次電圧が M座と同じ大きさになる。', links: ['pterm', 'mmid', 'tcore', 'tsec', 'ttap'], ev: 'doc', note: 'T座一次の全巻数の0.866の点にタップを出して三相の線をつなぐ（日本電気技術者協会の解説）。らせんの数は実際の巻数ではない。' },
    ttap: { name: 'T座の86.6%タップと使わない部分', role: 'T座一次の、下の端から全巻数の86.6%の点。R線はここにつながる。残りの13.4%（上の端まで）は電流が流れない。', touch: 'M座と T座に同じ形の単相変圧器を使えるようにするための作り。', links: ['tpri'], ev: 'simp', note: 'タップの位置（0.866）は日本電気技術者協会の解説。使わない部分を灰色にしたのは模型の表し方で、実機で T座専用の巻数にしている製品もありうる（未確認）。' },
    msec: { name: 'M座二次巻線', role: 'M座の単相出力をつくる巻線。負荷Aへつなぐ。', links: ['mcore', 'mout'], ev: 'unk', note: '内側に置く一般的な配置で描いた。' },
    tsec: { name: 'T座二次巻線', role: 'T座の単相出力をつくる巻線。M座と同じ大きさで、位相が90°ずれた電圧が出る。負荷Bへつなぐ。', links: ['tcore', 'tout'], ev: 'unk', note: '内側に置く一般的な配置で描いた。' },
    mout: { name: 'M座出力端子（負荷A）', role: 'M座の単相出力。負荷Aをつなぐ。T座の出力と並列にしてはいけない。', trouble: '2回路を並列にすると、位相が90°ちがう電圧どうしがつながり、循環電流で焼損する。', links: ['msec', 'tout', 'loadA'], ev: 'doc', note: '各座に別々の単相負荷をつなぐ・並列禁止はダイヘン FAQ Q13。端子は2つで描いたが、単相3線の製品もある。端子数・電圧は銘板で確かめる。' },
    tout: { name: 'T座出力端子（負荷B）', role: 'T座の単相出力。負荷Bをつなぐ。負荷AとBが同じ大きさのとき、三相側が平衡する。', links: ['tsec', 'mout', 'loadB'], ev: 'doc', note: 'ダイヘン FAQ Q13。端子数は模式。' },
    gen: { name: '非常用発電機（三相）', role: 'スコット変圧器の一次へ三相を送る。単相負荷を1相だけにつなぐと不平衡になり、逆相電流で回転子が過熱しやすい。', links: ['pterm'], ev: 'simp', note: '場面の説明用。不平衡の許容値は発電機ごとに違う。' },
    loadA: { name: '負荷A（M座の単相負荷）', role: '非常照明・コンセントなどの単相負荷の例。', links: ['mout'], ev: 'simp', note: '場面の説明用。' },
    loadB: { name: '負荷B（T座の単相負荷）', role: '負荷Aと同じ大きさにそろえると、三相側が平衡する。', links: ['tout'], ev: 'simp', note: '場面の説明用。' }
  };
  function P(part, mat, x) { var o = { part: part }; if (mat) o.mat = mat; for (var k in x || {}) o[k] = x[k]; return o; }
  function ring(G, ri, ro, h, x, y, z, col, m) { G.lathe([[ri, -h / 2], [ro, -h / 2], [ro, h / 2], [ri, h / 2], [ri, -h / 2]], x, y, z, col, m, { seg: 40 }); }
  function coil(x, r, turns, from, to) { var p = [], n = Math.max(6, Math.round(turns * 8)); for (var t = 0; t <= n; t++) { var a = t / n * Math.PI * 2 * turns + Math.PI / 2; p.push([x + r * Math.cos(a), from + (to - from) * t / n, r * Math.sin(a)]); } return p; }
  function tok(st) { return !!st.v && !st.mid && !st.rl; }
  function cur(st) {
    var a = st.v ? (st.a || 0) : 0, b = tok(st) ? (st.b || 0) : 0, Ia = 10 * a, Ib = 10 * b;
    return { Ia: Ia, Ib: Ib, R: Ib * 2 / R3, S: Math.sqrt(Ia * Ia + Ib * Ib / 3), T: Math.sqrt(Ia * Ia + Ib * Ib / 3) };
  }
  /* 線の道すじ */
  var term = function (p) { return [TX[p], TBY, TBZ + 0.2]; };
  var LR = [[TX.R, TBY - 0.15, TBZ - 0.05], [TX.R - 0.2, 4.9, 1.0], [SX.T + 0.35, YTAP + 0.2, 0.8], [SX.T + 0.3, YTAP, 0.66]];
  var LS = [[TX.S, TBY - 0.15, TBZ - 0.05], [0.25, 4.9, 1.05], [SX.M - 0.3, YC + CH + 0.3, 0.8], [SX.M - 0.3, YC + CH, 0.66]];
  var LT = [[TX.T, TBY - 0.15, TBZ - 0.05], [0.15, 4.6, 1.25], [0.05, 2.2, 1.15], [SX.M - 0.3, YC - CH - 0.25, 0.85], [SX.M - 0.3, YC - CH, 0.66]];
  var LMID = [[SX.M - 0.66, YC, 0.05], [SX.M - 0.95, YC + 0.05, 0.45], [0, YC - 0.4, 0.95], [SX.T + 0.6, YC - CH - 0.2, 0.9], [SX.T + 0.3, YC - CH, 0.66]];
  function secL(k, s) { var x = SX[k]; return [[x + s * 0.2, YC - 1.05, 0.36], [x + s * 0.28, 1.8, 0.95], [x + s * 0.35, OY + 0.15, OZ - 0.05]]; }
  function build(G, st, mode) {
    var op = mode === 'op';
    G.fix('case', function (g) {
      [-1.4, 1.4].forEach(function (z) { g.box(5.1, 0.28, 0.45, 0, 0.14, z, 0x4f565b, P('base', 'paint')); [-2.3, 2.3].forEach(function (x) { g.bolt(0.07, 0.12, x, 0.28, z, 'y', P('base', 'silver')); }); });
      g.box(CW * 2, CY1 - CY0, CD * 2, 0, (CY0 + CY1) / 2, 0, CASE, P('case', 'paint', { shell: true, shellAlpha: 0.12, solid: true }));
      g.box(CW * 2 + 0.16, 0.1, CD * 2 + 0.16, 0, CY1 + 0.05, 0, 0x9aa5ab, P('case', 'paint', { shell: true, shellAlpha: 0.12 }));
      [-1, 1].forEach(function (s) { for (var i = 0; i < 6; i++) g.box(0.05, 0.07, 2.6, s * (CW + 0.025), 0.9 + i * 0.26, 0, 0x55626b, P('case', 'paint', { layer: 'ext-only' })); for (var j = 0; j < 4; j++) g.box(0.05, 0.07, 2.6, s * (CW + 0.025), 4.7 + j * 0.26, 0, 0x55626b, P('case', 'paint', { layer: 'ext-only' })); });
      for (var f = 0; f < 4; f++) g.box(3.2, 0.07, 0.05, 0, 0.7 + f * 0.24, CD + 0.025, 0x55626b, P('case', 'paint', { layer: 'ext-only' }));
      g.box(1.3, 0.9, 0.03, 1.2, 4.9, CD + 0.015, SV, P('plate', 'silver', { modes: ['ext', 'exp'] }));
      g.decal(1.24, 0.84, 1.2, 4.9, CD + 0.032, { id: 'scnp', px: 260, bg: '#dde0e1', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.13 + 'px ' + F; x.fillText('スコット結線変圧器', w / 2, h * 0.12); x.fillRect(w * 0.05, h * 0.23, w * 0.9, 2); x.textAlign = 'left'; x.font = '600 ' + h * 0.09 + 'px ' + F; [['一次', '三相 R・S・T'], ['二次', 'M座・T座（単相2回路）'], ['容量', '1座は定格の1/2まで'], ['二次の並列', '禁止']].forEach(function (r, i) { x.fillText(r[0], w * 0.05, h * (0.35 + i * 0.15)); x.fillText(r[1], w * 0.34, h * (0.35 + i * 0.15)); }); x.fillStyle = '#6b7885'; x.fillText('学習用の模型', w * 0.05, h * 0.94); } }, P('plate', null, { modes: ['ext', 'exp'] }));
      g.box(0.05, 0.3, 0.3, CW + 0.03, 0.6, 1.3, SV, P('gnd', 'silver')); g.bolt(0.06, 0.12, CW + 0.06, 0.6, 1.3, 'x', P('gnd', 'silver'));
      g.tube([[CW + 0.1, 0.6, 1.3], [CW + 0.45, 0.4, 1.4], [CW + 0.55, 0.05, 1.6]], 0.035, GRN, P('gnd', 'cable', { noex: true }), { sides: 8 });
      /* 一次端子台 */
      g.box(2.0, 0.42, 0.3, 0, TBY, TBZ, TB, P('pterm', 'plastic', { layer: 'int' }), 0.03);
      ['R', 'S', 'T'].forEach(function (p) { g.cyl(0.07, 0.2, TX[p], TBY, TBZ + 0.2, 0xb8b8b4, 'z', P('pterm', 'silver', { layer: 'int', cond: p === 'R' ? 'tp' : 'pri' })); g.bolt(0.06, 0.08, TX[p], TBY, TBZ + 0.3, 'z', P('pterm', 'silver', { layer: 'int' })); g.decal(0.22, 0.2, TX[p], TBY + 0.32, TBZ + 0.16, { t: p, fg: '#fff', bg: '#3d4852', px: 60, fs: 0.8 }, P('pterm', null, { layer: 'int' })); });
    });
    ['M', 'T'].forEach(function (k) {
      var x = SX[k], c = k === 'M' ? 'mcore' : 'tcore', pr = k === 'M' ? 'mpri' : 'tpri', se = k === 'M' ? 'msec' : 'tsec', o = k === 'M' ? 'mout' : 'tout';
      G.fix('seat' + k, function (g) {
        var C = P(c, 'core', { layer: 'int', lam: 'z', solid: true });
        g.box(0.5, 2.6, 0.7, x, YC, 0, CORE, C, 0.01); g.box(0.24, 2.6, 0.7, x - 0.85, YC, 0, CORE, C, 0.01); g.box(0.24, 2.6, 0.7, x + 0.85, YC, 0, CORE, C, 0.01);
        g.box(1.94, 0.3, 0.7, x, YC + 1.45, 0, CORE, C, 0.01); g.box(1.94, 0.3, 0.7, x, YC - 1.45, 0, CORE, C, 0.01);
        ring(g, 0.29, 0.4, 2.1, x, YC, 0, CU, P(se, 'cu', { layer: 'int', cond: k === 'M' ? 'sec' : 'tsec', solid: true }));
        if (k === 'M') { ring(g, 0.46, 0.64, 2.3, x, YC, 0, PRI, P(pr, 'coil', { layer: 'int', cond: 'pri', shell: true, shellAlpha: 0.28, solid: true })); g.helix([x, YC, 0], 'y', 0.65, 2.2, 14, 0x7a4a24, 1.2, P(pr, 'coil', { layer: 'int' })); }
        else {
          var hu = YTAP - (YC - CH), hx = CH * 2 - hu;
          ring(g, 0.46, 0.64, hu, x, YC - CH + hu / 2, 0, PRI, P(pr, 'coil', { layer: 'int', cond: 'tp', shell: true, shellAlpha: 0.28, solid: true })); g.helix([x, YC - CH + hu / 2, 0], 'y', 0.65, hu - 0.05, 12, 0x7a4a24, 1.2, P(pr, 'coil', { layer: 'int' }));
          ring(g, 0.46, 0.64, hx, x, YTAP + hx / 2, 0, 0x8d8f8a, P('ttap', 'paint', { layer: 'int', solid: true })); g.helix([x, YTAP + hx / 2, 0], 'y', 0.65, hx - 0.03, 2, 0x5a5a56, 1.2, P('ttap', 'steel', { layer: 'int' }));
          g.cyl(0.06, 0.06, x + 0.3, YTAP, 0.65, 0xe0b040, 'z', P('ttap', 'zinc', { layer: 'int' }));
        }
        [-1, 1].forEach(function (s) { g.tube(secL(k, s), 0.04, CU, P(se, 'cu', { layer: 'int', cond: k === 'M' ? 'sec' : 'tsec' }), { sides: 6 }); });
        g.box(1.15, 0.34, 0.3, x, OY, OZ, TB, P(o, 'plastic', { layer: 'int' }), 0.03);
        [-1, 1].forEach(function (s) { g.cyl(0.07, 0.2, x + s * 0.35, OY, OZ + 0.2, 0xb8b8b4, 'z', P(o, 'silver', { layer: 'int', cond: k === 'M' ? 'sec' : 'tsec' })); g.bolt(0.06, 0.08, x + s * 0.35, OY, OZ + 0.3, 'z', P(o, 'silver', { layer: 'int' })); });
        g.decal(0.9, 0.2, x, OY + 0.3, OZ + 0.16, { t: k === 'M' ? 'M座 → 負荷A' : 'T座 → 負荷B', fg: '#fff', bg: '#3d4852', px: 60, fs: 0.75 }, P(o, null, { layer: 'int' }));
      });
    });
    G.fix('leads', function (g) {
      g.wire(LR, 0xd85a30, 2.4, P('tpri', 'cable', { layer: 'int', cond: 'tp' })); g.wire(LS, 0xd85a30, 2.4, P('mpri', 'cable', { layer: 'int', cond: 'pri' })); g.wire(LT, 0xd85a30, 2.4, P('mpri', 'cable', { layer: 'int', cond: 'pri' }));
      g.cyl(0.07, 0.08, SX.M - 0.64, YC, 0.05, MID, 'x', P('mmid', 'paint', { layer: 'int' }));
    });
    /* 中点タップの線：外れると途中が切れる */
    if (st.mid) { G.wire(LMID.slice(0, 3), MID, 2.4, P('mmid', 'cable', { layer: 'int' })); G.wire([[SX.T + 0.75, YC - 0.75, 0.95], [SX.T + 0.6, YC - CH - 0.2, 0.9], [SX.T + 0.3, YC - CH, 0.66]], MID, 2.4, P('mmid', 'cable', { layer: 'int' })); G.cyl(0.09, 0.05, -0.3, YC - 0.55, 1.0, 0xe24b3a, 'z', P('mmid', 'paint', { layer: 'int', noex: true })); }
    else G.wire(LMID, MID, 2.4, P('mmid', 'cable', { layer: 'int', cond: 'tp' }));
    /* 二次の並列（してはいけない接続） */
    if (st.par) [[-1, 0.55], [1, 0.8]].forEach(function (q) { G.tube([[SX.M + q[0] * 0.35, OY, OZ + 0.3], [q[0] * 0.35, OY - q[1] * 0.5, OZ + 0.7], [SX.T + q[0] * 0.35, OY, OZ + 0.3]], 0.04, 0xe24b4a, P('tout', 'cable', { layer: 'int' }), { sides: 8 }); });
    if (!op) return;
    /* ---------- 場面 ---------- */
    G.fix('scene', function (g) {
      g.box(3.4, 1.3, 1.6, 0, 8.4, 0.4, 0xdfe6ea, P('gen', 'paint'), 0.06); g.decal(3.0, 0.5, 0, 8.5, 1.21, { lines: ['非常用発電機（三相）'], fg: '#1a2a3a', px: 90, fs: 0.8 }, P('gen'));
      ['R', 'S', 'T'].forEach(function (p) { g.tube([[TX[p] * 1.6, 7.75, 1.0], [TX[p] * 1.4, 7.0, 2.3], [TX[p], 5.9, 2.0], term(p)], 0.06, 0x2c2c2a, P('gen', 'rubber', { cond: p === 'R' ? 'tp' : 'pri' }), { sides: 8 }); });
      ['M', 'T'].forEach(function (k) { var x = SX[k], ld = k === 'M' ? 'loadA' : 'loadB'; g.box(1.5, 1.0, 0.8, x * 1.25, 0.5, 3.6, 0xe9e5da, P(ld, 'paint'), 0.05); g.decal(1.3, 0.3, x * 1.25, 0.82, 4.01, { t: k === 'M' ? '負荷A' : '負荷B', fg: '#1a2a3a', px: 70, fs: 0.8 }, P(ld)); [-1, 1].forEach(function (s) { g.tube([[x + s * 0.35, OY, OZ + 0.3], [x + s * 0.35, OY - 0.2, OZ + 1.0], [x * 1.25 + s * 0.3, 0.95, 3.2]], 0.045, 0x2c2c2a, P(ld, 'rubber', { cond: k === 'M' ? 'sec' : 'tsec' }), { sides: 8 }); }); });
    });
    var c = cur(st), aOn = c.Ia > 0, bOn = c.Ib > 0;
    ['M', 'T'].forEach(function (k) { var on = k === 'M' ? aOn : bOn, lv = k === 'M' ? st.a : st.b, x = SX[k] * 1.25; G.lathe([[0, 0], [0.2, 0], [0.22, 0.08], [0.22, 0.22], [0.16, 0.34], [0, 0.38]], x, 0.5, 4.01, on ? 0xffd76a : 0x6f7a84, on ? P(k === 'M' ? 'loadA' : 'loadB', 'glow', { emit: 0.8 + Math.min(1, lv) * 2 }) : P(k === 'M' ? 'loadA' : 'loadB', 'plastic'), { axis: 'z' }); });
    G.cyl(0.12, 0.08, 1.3, 8.4, 1.22, st.v ? 0x39d36a : 0x5a2f2f, 'z', P('gen', 'glow', { emit: st.v ? 2 : 0.5 }));
    if (!st.v) return;
    /* 磁束 */
    ['M', 'T'].forEach(function (k) {
      if (k === 'T' && !tok(st)) return;
      var x = SX[k], m = P(k === 'M' ? 'mcore' : 'tcore', null, { layer: 'int' });
      [-1, 1].forEach(function (s) { var xo = x + s * 0.85; G.flux([[x, YC - 1.1, 0.4], [x, YC + 1.1, 0.4], [x, YC + 1.45, 0.4], [(x + xo) / 2, YC + 1.45, 0.4], [xo, YC + 1.45, 0.4], [xo, YC + 1.1, 0.4], [xo, YC - 1.1, 0.4], [xo, YC - 1.45, 0.4], [(x + xo) / 2, YC - 1.45, 0.4], [x, YC - 1.45, 0.4]], { speed: 0.45, w: 2.2, m: m, rev: k === 'T' }); });
    });
    var gp = function (p) { return [[TX[p] * 1.6, 7.75, 1.0], [TX[p] * 1.4, 7.0, 2.3], [TX[p], 5.9, 2.0], term(p)]; };
    var n = function (I) { return Math.max(3, Math.round(I * 0.5)); };
    if (aOn) {
      G.flow(gp('S').concat(LS, coil(SX.M, 0.7, 5, YC + CH, YC - CH), LT.slice().reverse(), gp('T').slice().reverse()), { n: n(c.Ia) + 4, ac: true, m: P('mpri', null, { layer: 'int' }), col: st.a > 1 ? 'bad' : '' });
      [-1, 1].forEach(function (s) { G.flow(secL('M', s).concat([[SX.M + s * 0.35, OY, OZ + 0.3], [SX.M + s * 0.35, OY - 0.2, OZ + 1.0], [SX.M * 1.25 + s * 0.3, 0.95, 3.2]]), { n: n(c.Ia), ac: true, m: P('msec', null, { layer: 'int' }), col: st.a > 1 ? 'bad' : '' }); });
    }
    if (bOn) {
      G.flow(gp('R').concat(LR, coil(SX.T, 0.7, 4, YTAP, YC - CH), LMID.slice().reverse()), { n: n(c.R) + 4, ac: true, m: P('tpri', null, { layer: 'int' }) });
      G.flow(coil(SX.M, 0.72, 2, YC, YC + CH).concat(LS.slice().reverse(), gp('S').slice().reverse()), { n: n(c.Ib / R3), ac: true, m: P('mmid', null, { layer: 'int' }) });
      G.flow(coil(SX.M, 0.72, 2, YC, YC - CH).concat(LT.slice().reverse(), gp('T').slice().reverse()), { n: n(c.Ib / R3), ac: true, m: P('mmid', null, { layer: 'int' }) });
      [-1, 1].forEach(function (s) { G.flow(secL('T', s).concat([[SX.T + s * 0.35, OY, OZ + 0.3], [SX.T + s * 0.35, OY - 0.2, OZ + 1.0], [SX.T * 1.25 + s * 0.3, 0.95, 3.2]]), { n: n(c.Ib), ac: true, m: P('tsec', null, { layer: 'int' }) }); });
    }
    if (st.par && tok(st)) G.flow(secL('M', -1).concat([[SX.M - 0.35, OY, OZ + 0.3], [-0.35, OY - 0.27, OZ + 0.7], [SX.T - 0.35, OY, OZ + 0.3]], secL('T', -1).slice().reverse(), secL('T', 1), [[SX.T + 0.35, OY, OZ + 0.3], [0.35, OY - 0.4, OZ + 0.7], [SX.M + 0.35, OY, OZ + 0.3]], secL('M', 1).slice().reverse()), { closed: true, col: 'bad', speed: 1.3, n: 26, m: P('tout', null, { layer: 'int' }) });
  }
  var VC = { c: [240, 153, 123], k: 0.55 };
  function tint(m, st, mode) {
    if (mode !== 'op' || !st.v || !m.cond) return null;
    if (m.cond === 'pri') return VC;
    if (m.cond === 'tp') return st.rl ? null : VC;
    if (m.cond === 'sec') return st.par && tok(st) ? { c: [226, 75, 74], k: 0.6 } : { c: [240, 153, 123], k: 0.4 };
    if (m.cond === 'tsec') return !tok(st) ? null : st.par ? { c: [226, 75, 74], k: 0.6 } : { c: [240, 153, 123], k: 0.4 };
    return null;
  }
  function explode(part) {
    var E = { case: [0, 0, -5.2], plate: [0, 0, -5.2], gnd: [0, 0, -5.2], base: [0, -1.0, 0], pterm: [0, 1.8, 1.4], mcore: [1.3, 0, 0], tcore: [-1.3, 0, 0], mpri: [1.3, 0, 2.4], tpri: [-1.3, 0, 2.4], ttap: [-1.3, 0.6, 2.4], msec: [1.3, 0, 1.3], tsec: [-1.3, 0, 1.3], mmid: [0, 0, 3.2], mout: [1.3, -0.9, 1.6], tout: [-1.3, -0.9, 1.6] };
    return E[part] || [0, 0, 0];
  }
  var labels = [
    { part: 'case', t: '保護ケース・通気口', p: [CW, 1.3, 0.5], layer: 'ext-only' }, { part: 'plate', t: '銘板', p: [1.2, 4.9, CD] }, { part: 'gnd', t: '接地端子', p: [CW + 0.05, 0.6, 1.3], layer: 'ext-only' },
    { part: 'pterm', t: '一次端子台 R・S・T（三相）', p: [0, TBY + 0.3, TBZ], layer: 'int' },
    { part: 'mpri', t: 'M座一次（S-T間）', p: [SX.M + 0.6, YC + 0.6, 0.5], layer: 'int' }, { part: 'tpri', t: 'T座一次（R-中点）', p: [SX.T - 0.6, YC - 0.4, 0.5], layer: 'int' },
    { part: 'ttap', t: '86.6%タップ', p: [SX.T + 0.3, YTAP, 0.66], layer: 'int' }, { part: 'mmid', t: '中点タップの線', p: [0, YC - 0.4, 0.95], layer: 'int' },
    { part: 'mout', t: 'M座出力 → 負荷A', p: [SX.M, OY, OZ], layer: 'int' }, { part: 'tout', t: 'T座出力 → 負荷B', p: [SX.T, OY, OZ], layer: 'int' },
    { t: '並列は禁止：循環電流', p: [0, OY - 0.5, OZ + 0.7], layer: 'int', hot: true, when: function (s, m) { return s.par && m !== 'ext'; } },
    { t: '中点の線が外れている', p: [-0.3, YC - 0.55, 1.0], layer: 'int', hot: true, when: function (s) { return s.mid; } },
    { t: 'R線が欠相', p: [TX.R * 1.4, 6.9, 2.3], hot: true, when: function (s, m) { return s.rl && m === 'op'; } },
    { t: '1座に定格の全部：過負荷', p: [SX.M * 1.25, 1.4, 3.6], hot: true, when: function (s, m) { return s.a > 1 && s.v && m === 'op'; } }
  ];

  /* ================= いじる ================= */
  function A(x) { return x < 0.005 ? '0A' : x.toFixed(2) + 'A'; }
  function lvT(x) { return x > 1 ? '定格の全部（1座の2倍）' : x >= 1 ? '1座の定格' : x > 0 ? '1座の半分' : 'なし'; }
  function sum(L) { var c = cur(L); return 'R ' + A(c.R) + '・S ' + A(c.S) + '・T ' + A(c.T); }
  function bal(L) { var c = cur(L), mx = Math.max(c.R, c.S), mn = Math.min(c.R, c.S); return mx < 0.01 ? 'idle' : Math.abs(mx - mn) < 0.01 ? 'bal' : 'unb'; }
  function after(L, N) {
    var c = cur(N), b = bal(N), x = '線電流：' + sum(N) + '（1座が定格のとき M座の一次電流を10Aとした例）。';
    if (b === 'bal') x += '負荷AとBが同じなので、R・S・T がそろった。';
    else if (b === 'unb') x += c.Ib === 0 ? 'T座に電流がないので R線は0A。S-T間に単相変圧器を1台つないだのと同じ不平衡。' : c.Ia === 0 ? 'M座に電流がないので、R線だけが大きい不平衡。' : '負荷AとBが違うので、少し不平衡。';
    return { x: x, s: N.a > 1 ? 'ng' : b === 'unb' ? 'warn' : 'ok' };
  }
  function setLoad(L, k) {
    var key = k === 'M' ? 'a' : 'b', cv = L[key] > 1 ? 1 : L[key], nx = LV[(LV.indexOf(cv) + 1) % 3], N = Object.assign({}, L), st = {}; st[key] = nx; N[key] = nx;
    var r = after(L, N), q = [{ t: (k === 'M' ? '負荷A（M座）' : '負荷B（T座）') + 'を「' + lvT(nx) + '」にする', p: k === 'M' ? 'loadA' : 'loadB', st: st, d: 0.4 }];
    if (!L.v) return { t: (k === 'M' ? '負荷A' : '負荷B') + '：' + lvT(nx) + '（発電機は停止中）', x: '発電機を運転すると電流が流れる。', seq: q };
    if (k === 'T' && !tok(L) && nx > 0) return { s: 'ng', t: '負荷Bに電気が来ない', x: (L.mid ? '中点の線が外れている' : 'R線が欠相している') + 'ので、T座の一次に電流が流れない。T座の二次にも電圧が出ない。', seq: q.concat([{ t: 'T座の一次に電流の通り道がない', p: L.mid ? 'mmid' : 'pterm', s: 'ng' }]) };
    if (nx > 0) q.push(k === 'M' ? { t: 'M座の一次電流が S から T へ流れる', p: 'mpri' } : { t: 'R から T座へ。中点で半分ずつ S と T へ戻る', p: 'mmid' });
    q.push({ t: '線電流 ' + sum(N), p: 'pterm', s: r.s === 'ok' ? '' : r.s });
    return { s: r.s === 'ng' ? 'warn' : r.s, t: (k === 'M' ? '負荷A' : '負荷B') + '：' + lvT(nx), x: r.x, hz: bal(N) === 'unb' ? '発電機は不平衡に弱い（逆相電流で回転子が過熱しやすい）。許容値は発電機の資料で確かめる。' : '', seq: q };
  }
  var ops = {
    init: { v: true, a: 0, b: 0, par: false, mid: false, rl: false },
    hello: '橙色の名前か、下のボタンを押してください',
    about: 'はじめは「発電機運転中・負荷なし」。負荷AとBの大きさを変えて、R・S・Tの電流を見比べます。電流は、1座が定格のとき M座の一次電流＝10A とした例です。',
    tries: [
      { t: '両座に同じ負荷', ops: ['a', 'a', 'b', 'b'] },
      { t: '負荷Aだけ', ops: ['a', 'a'] },
      { t: '負荷Bだけ', ops: ['b', 'b'] },
      { t: '1座に定格の全部をつなぐと？', ops: ['over'] },
      { t: '二次を並列にすると？', ops: ['par'] },
      { t: '中点の線が外れたら？', ops: ['a', 'a', 'b', 'b', 'mid'] },
      { t: 'R線が欠相したら？', ops: ['a', 'a', 'b', 'b', 'rl'] },
      { t: 'クランプメーターで測る', ops: ['a', 'b', 'b', 'meas'] }
    ],
    read: function (s) {
      var c = cur(s), b = bal(s);
      if (s.v && s.par && tok(s)) return [['発電機', '運転'], ['二次', '並列（循環電流）', 'on'], ['結果', '焼損のおそれ', 'on']];
      return [['発電機', s.v ? '運転' : '停止', s.v ? 'warn' : ''], ['負荷A', lvT(s.a > 1 ? 2 : Math.round((s.a || 0) * 2) / 2), s.a > 1 ? 'on' : ''], ['負荷B', tok(s) || !s.b ? lvT(Math.round((s.b || 0) * 2) / 2) : '電気が来ない', !tok(s) && s.v && s.b ? 'on' : ''], ['R線', A(c.R)], ['S線', A(c.S)], ['T線', A(c.T)], ['三相側', b === 'idle' ? '電流なし（励磁分のみ）' : b === 'bal' ? '平衡' : '不平衡', b === 'bal' ? 'good' : b === 'unb' ? 'on' : '']];
    },
    list: [
      { id: 'v', g: '発電機と負荷', t: function (L) { return L.v ? '発電機を止める' : '発電機を運転する'; }, tag: '発電機 運転・停止', part: 'gen', at: [0, 8.4, 1.25], do: function (L) {
        if (L.v) return { t: '発電機を止めた', x: '一次にも二次にも電圧がなくなった。', seq: [{ t: '発電機が止まる', p: 'gen', st: { v: false } }] };
        var N = Object.assign({}, L, { v: true }), r = after(L, N);
        return { s: L.par ? 'ng' : r.s, t: '発電機を運転した', x: L.par ? '二次が並列のまま。M座とT座の電圧の差で循環電流が流れる。' : 'S-T間の電圧が M座に、R-中点間の電圧が T座にかかる。2つの鉄心に磁束が回り（青い破線）、二次に同じ大きさで位相が90°ちがう電圧が出る。' + (N.a || N.b ? r.x : ''), seq: [{ t: '発電機が三相の電圧を出す', p: 'gen', st: { v: true } }, { t: 'M座と T座の鉄心に磁束が回る', p: 'mcore' }] };
      } },
      { id: 'a', g: '発電機と負荷', t: function (L) { return '負荷A（M座）を増やす（いま' + lvT(L.a) + '）'; }, tag: '負荷A', part: 'loadA', at: [SX.M * 1.25, 1.05, 3.6], do: function (L) { return setLoad(L, 'M'); } },
      { id: 'b', g: '発電機と負荷', t: function (L) { return '負荷B（T座）を増やす（いま' + lvT(L.b) + '）'; }, tag: '負荷B', part: 'loadB', at: [SX.T * 1.25, 1.05, 3.6], do: function (L) { return setLoad(L, 'T'); } },
      { id: 'meas', g: '点検', t: 'クランプメーターで R・S・T を測る', tag: 'R・S・Tを測る', part: 'pterm', at: [0, 5.95, 2.0], do: function (L) {
        if (!L.v) return { t: '電流なし', x: '発電機が止まっている。', seq: [] };
        if (L.par && tok(L)) return { s: 'ng', t: '測る前に並列を外す', x: '循環電流が流れている。すぐに発電機を止める。', seq: [{ t: '二次の並列をやめる', p: 'tout', s: 'ng' }] };
        var c = cur(L), b = bal(L);
        return { s: b === 'unb' ? 'warn' : 'ok', t: 'R ' + A(c.R) + '・S ' + A(c.S) + '・T ' + A(c.T), x: (b === 'bal' ? 'そろっている。負荷AとBが同じ。' : b === 'idle' ? '負荷がないので、ほぼ0（励磁電流だけ）。' : 'そろっていない。負荷AとBの大きさをそろえると平衡に近づく。') + '計算：R＝Ib×2/√3、S＝T＝√(Ia²＋(Ib/√3)²)（Ia＝' + A(c.Ia) + '、Ib＝' + A(c.Ib) + '）。', hz: '活線の近くで測るので、絶縁手袋など社内手順の保護具を使う。', seq: [{ t: 'R線を測る：' + A(c.R), p: 'pterm' }, { t: 'S線を測る：' + A(c.S), p: 'mpri' }, { t: 'T線を測る：' + A(c.T), p: 'mpri' }] };
      } },
      { id: 'over', g: 'わざと故障させる', bad: true, t: function (L) { return L.a > 1 ? '負荷Aを1座の定格にもどす' : '負荷Aに定格の全部をつなぐ'; }, on: function (L) { return L.a > 1; }, do: function (L) {
        if (L.a > 1) return { t: '負荷Aを1座の定格にもどした', x: '', seq: [{ t: '負荷Aを減らす', p: 'loadA', st: { a: 1 } }] };
        var N = Object.assign({}, L, { a: 2 });
        return { s: 'ng', t: 'M座が過負荷（1座の2倍）', x: '容量P＝A＋B で、1座で使えるのは定格の1/2まで（ダイヘン FAQ Q13）。定格の全部を1座にかけると、その座の巻線は2倍の電流で過熱する。線電流：' + sum(N) + '。', hz: '単相負荷を1回路にまとめたいときは、スコットではなく単相の変圧器を選ぶか、負荷を2回路に分ける。', seq: [{ t: '負荷Aに定格の全部をつなぐ', p: 'loadA', s: 'ng', st: { a: 2 } }, { t: 'M座の巻線に1座の定格の2倍の電流', p: 'msec', s: 'ng' }] };
      } },
      { id: 'par', g: 'わざと故障させる', bad: true, t: function (L) { return L.par ? '二次の並列をやめる' : '二次の2回路を並列にする'; }, on: function (L) { return L.par; }, do: function (L) {
        if (L.par) return { t: '並列をやめた', x: '二次は別々の回路にもどった。', seq: [{ t: '並列の線を外す', p: 'tout', st: { par: false } }] };
        var q = [{ t: 'M座と T座の出力端子をつなぐ', p: 'tout', s: 'ng', st: { par: true } }];
        if (!tok(L)) return { s: 'warn', t: '並列にした（いまは T座に電圧がない）', x: L.v ? 'T座が止まっているので、M座の電圧が T座の二次にかかる。並列は禁止。' : '発電機を運転すると、循環電流が流れる。', seq: q };
        q.push({ t: '大きさは同じでも位相が90°ちがう電圧どうし', p: 'tsec', s: 'ng' }, { t: '差の電圧（√2倍）で大きな循環電流が流れる', p: 'msec', s: 'ng' });
        return { s: 'ng', t: '循環電流で焼損のおそれ', x: '2つの出力は同じ大きさでも位相が90°ちがうので、つなぐと差の電圧（出力電圧の√2倍）で2つの二次巻線の間に大きな電流が流れる。保護が動かなければ焼損する。並列はメーカーも禁止している（ダイヘン FAQ Q13）。', hz: '容量を増やしたいときは、大きい変圧器を選ぶ。', seq: q };
      } },
      { id: 'mid', g: 'わざと故障させる', bad: true, t: function (L) { return L.mid ? '中点の線をつなぎ直す' : '中点タップの線を外す'; }, on: function (L) { return L.mid; }, part: 'mmid', do: function (L) {
        if (L.mid) { var N0 = Object.assign({}, L, { mid: false }); return { t: '中点の線をつないだ', x: L.v ? '線電流：' + sum(N0) + '。' : '', seq: [{ t: '中点タップの線を締め直す', p: 'mmid', st: { mid: false } }] }; }
        var N = Object.assign({}, L, { mid: true });
        return { s: 'ng', t: 'T座が止まった（負荷Bが停電）', x: 'T座の一次は R と中点の間。帰り道の中点の線が切れると、T座に電流が流れず、二次にも電圧が出ない。M座は S-T間なので動き続ける。線電流：' + sum(N) + '。', hz: '端子のゆるみ・断線は、締付の点検で見つける。', seq: [{ t: '中点タップの線が外れる', p: 'mmid', s: 'ng', st: { mid: true } }, { t: 'T座の一次に電流が流れない', p: 'tpri', s: 'ng' }, { t: '負荷Bが停電。R線は0A', p: 'loadB', s: 'ng' }] };
      } },
      { id: 'rl', g: 'わざと故障させる', bad: true, t: function (L) { return L.rl ? 'R線を復旧する' : 'R線を欠相させる'; }, on: function (L) { return L.rl; }, do: function (L) {
        if (L.rl) return { t: 'R線を復旧した', x: '', seq: [{ t: 'R線のヒューズを交換する', p: 'pterm', st: { rl: false } }] };
        var N = Object.assign({}, L, { rl: true });
        return { s: 'ng', t: 'T座が止まった（負荷Bが停電）', x: 'R線は T座だけにつながる。R線が切れると T座の一次に電圧がかからず、負荷Bが停電する。M座（S-T間）は動き続ける。線電流：' + sum(N) + '。', seq: [{ t: 'R線のヒューズが切れる', p: 'gen', s: 'ng', st: { rl: true } }, { t: 'T座の一次に電圧がかからない', p: 'tpri', s: 'ng' }, { t: '負荷Bが停電', p: 'loadB', s: 'ng' }] };
      } }
    ]
  };

  /* ================= 順番に見る ================= */
  var base = { v: false, a: 0, b: 0, par: false, mid: false, rl: false };
  var scenarios = [
    { name: '両座に同じ負荷', steps: [
      { t: '発電機を運転（無負荷）', x: 'S-T間の電圧が M座に、R-中点間の電圧が T座にかかる。二次に同じ大きさで位相が90°ちがう電圧が2つ出る。', s: 'ok', st: { v: true, a: 0, b: 0, par: false, mid: false, rl: false }, hz: '磁束の動きは位相（90°のずれ）を表していない。' },
      { t: '負荷AとBを同じ大きさでつなぐ', x: 'M座の電流は S → T へ。T座の電流は R から入り、中点で M座の上半分と下半分に半分ずつ分かれて S と T へ戻る。', s: 'ok', st: { a: 1, b: 1 }, hz: '交流なので向きは入れ替わる。粒の数は電流の大きさをおおまかに表すだけ。' },
      { t: 'R・S・T がそろう（三相平衡）', x: 'M座の一次電流10A、T座は巻数が√3/2なので 10×2/√3 ≒ 11.55A。S線とT線は「M座10A」と「T座の半分5.77A（90°ずれ）」の合成で √(10²＋5.77²) ≒ 11.55A。', s: 'ok', st: {} }
    ] },
    { name: '片側だけ負荷', steps: [
      { t: '負荷Aだけ', x: 'M座だけに電流が流れる。R線は0A、S線とT線は10Aずつ。単相変圧器1台を S-T間につないだのと同じ不平衡。', s: 'warn', st: { v: true, a: 1, b: 0 }, hz: '発電機の逆相電流・回転子の過熱、電圧の不平衡につながる。' },
      { t: '負荷Bだけ', x: 'T座だけに電流が流れる。R線は11.55A、S線とT線は半分の5.77Aずつ。これも不平衡。', s: 'warn', st: { a: 0, b: 1 } }
    ] },
    { name: '二次を並列にすると', steps: [
      { t: 'M座と T座の出力を並列につなぐ（禁止）', x: '大きさは同じでも位相が90°ちがうので、差の電圧（√2倍）で2つの二次巻線の間に大きな循環電流が流れ、焼損する。', s: 'ng', st: { v: true, a: 0, b: 0, par: true }, hz: 'メーカーも並列の禁止を明記している（ダイヘン FAQ Q13）。' }
    ] }
  ];
  function stateList(st) {
    if (st.v && st.par) return [['一次', '三相 あり', false], ['二次', '並列（循環電流）', true], ['結果', '焼損のおそれ', true]];
    if (!st.v) return [['発電機', '停止', false]];
    var c = cur(st), b = bal(st);
    return [['R線', A(c.R), false], ['S線', A(c.S), false], ['T線', A(c.T), false], ['三相側', b === 'idle' ? '電流なし（励磁分のみ）' : b === 'bal' ? '平衡' : '不平衡', b === 'unb']];
  }
  function svgUpdate(svg, st) {
    var c = cur(st), show = st.v && !(st.par && tok(st));
    var put = function (id, v) { var e = svg.querySelector(id); if (e) e.textContent = show ? A(v) : ''; };
    put('#sc3-iR', c.R); put('#sc3-iS', c.S); put('#sc3-iT', c.T);
    var vis = function (id, on) { var e = svg.querySelector(id); if (e) e.style.display = on ? '' : 'none'; };
    vis('#sc3-loadA', st.v && st.a > 0); vis('#sc3-loadB', st.v && st.b > 0); vis('#sc3-par', st.par); vis('#sc3-mid', st.mid); vis('#sc3-rl', st.rl);
    var b = svg.querySelector('#sc3-bal'); if (b) { var k = bal(st); b.textContent = !st.v ? '発電機 停止' : st.par && tok(st) ? '並列：循環電流' : k === 'bal' ? '三相側：平衡' : k === 'unb' ? '三相側：不平衡' : '負荷なし'; b.setAttribute('fill', st.par || k === 'unb' ? '#b83a2b' : '#1d5b33'); }
  }
  var M = {
    title: 'スコット結線変圧器', parts: parts,
    partOrder: ['pterm', 'mpri', 'mmid', 'tpri', 'ttap', 'mcore', 'tcore', 'msec', 'tsec', 'mout', 'tout', 'case', 'plate', 'gnd', 'base', 'gen', 'loadA', 'loadB'],
    initial: base, build: build, tint: tint, labels: labels, explode: explode, ops: ops, scenarios: scenarios, stateList: stateList, svg: '#scWire', svgUpdate: svgUpdate,
    view: { yaw: -0.55, pitch: 0.25 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.08 }, side: { label: '横', yaw: -1.57, pitch: 0.08 }, top: { label: '上', yaw: -0.2, pitch: 1.2 }, mid: { label: '中点タップ', yaw: -0.3, pitch: 0.2, zoom: 1.9, target: [0, YC, 0.6], mode: 'int' }, cut: { label: '巻線の断面', yaw: 0, pitch: 0.12, zoom: 1.4, target: [0, YC, 0], mode: 'int', cut: true } },
    modeView: { op: { yaw: -0.45, pitch: 0.22 }, exp: { yaw: -0.7, pitch: 0.25 } },
    banner: { ext: ['想定：非常用発電機の単相負荷用 低圧スコット変圧器（保護ケース付き）', '!外形は寸法表の数値を仮に当てた概形（高さの列は未確認）'], int: ['!中は模式：鉄心の形・巻線の配置は資料で未確認'], op: ['!電流は1座定格でM座一次10Aとした例（励磁電流・損失を除く）', '!位相（90°のずれ）と電流の大きさは動きでは表していない'], wire: [] }
  };
  if (typeof window !== 'undefined') { window.HV_MODELS = window.HV_MODELS || {}; window.HV_MODELS.scott = M; }
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})();
