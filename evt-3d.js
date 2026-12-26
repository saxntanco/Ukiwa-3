/* 接地形計器用変圧器 EVT（参考：東光高岳 モールド形EVT GC-1 6600/√3・110/√3・190/3V）
   資料で確かめたこと：
   ・東光高岳 製品ページ（モールド形接地形計器用変圧器）：GC-1 の定格電圧 一次 6600/√3V・二次 110/√3V・三次 110/3 または 190/3V、
     耐電圧 13.2/60kV、階級 1P/3G、定格負担 50〜200VA、中性点接地構造で使用時は必ず接地。ヒューズ付きもある（6.6kV 1A 44kA）。
   ・三菱電機 計器用変成器カタログ：「EVTの一次接地側端子は使用時に必ず接地してください」、3G は地絡継電器用。
   ・利昌工業 Products News 241：EVT は Y－開放Δ結線、三次の開放Δに制限抵抗を接続して鉄共振などの異常現象を防ぐ。
   資料で確かめられなかったこと：外形・寸法・質量、端子の記号と位置、鉄心と巻線の配置（すべて模式）。
   この模型は「単相EVTを3台で1組」として描いた。三相一体形もある。 */
(function () {
  'use strict';
  var MOLD = 0x3f4a52, MOLD2 = 0x55626b, CAP = 0xc9cacc, BASE = 0x9aa2a8, CU = 0xc9874a, SEC = 0x1d9e75, TER = 0xd85a30, GND = 0x3b6d11;
  var PH = ['U', 'V', 'W'], X = { U: -1.35, V: 0, W: 1.35 };
  var TB = 0.55, TZ = 0.47; /* 低圧端子台の高さと前面位置 */
  var TX = { e: -0.3, s1: -0.15, s2: 0, t1: 0.15, t2: 0.3 }; /* 端子の並び（模式） */
  var HVY = { U: 2.55, V: 2.75, W: 2.95 };

  var parts = {
    body: { name: 'モールド本体', role: '鉄心と巻線を樹脂で固めた本体。1台で1相ぶん。3台で1組にして、高圧の各相と大地の間につなぐ。', links: ['bush', 'core', 'term'], ev: 'simp', note: 'モールド形であることは製品ページによる。形・寸法は資料で確かめられず模式。三相一体形もある。' },
    bush: { name: '一次端子（高圧側）', role: '高圧の1相につなぐ端子。もう一方の一次の端は、本体の中で一次接地側端子へつながる。', links: ['prim', 'hv'], ev: 'simp', note: '一次 6600/√3 V（製品ページ）。がいしの形・ヒューズの有無は機種で異なり、ここでは模式。' },
    term: { name: '低圧端子台', role: '一次接地側（E）、二次（2本）、三次（2本）の端子が並ぶ。', links: ['gnd', 'sec', 'ter'], ev: 'unk', note: '端子の数・並び・記号は資料で確認できず模式。実機は銘板・端子表示で確かめる。' },
    foot: { name: '取付台', role: '盤に固定する台。外箱・取付台は接地する。', links: ['body'], ev: 'simp', note: '形は模式。' },
    core: { name: '鉄心（模式）', role: '一次・二次・三次の巻線が同じ鉄心に巻かれていて、磁束でつながる。', links: ['prim', 'sec', 'ter'], ev: 'unk', note: '鉄心の形・寸法は資料になく模式。' },
    prim: { name: '一次巻線（Y結線・中性点接地）', role: '高圧の1相と大地の間につながる巻線。3台で Y 結線になり、中性点を接地する。ふだんは約3,810V（6600/√3）がかかる。', links: ['bush', 'gnd', 'core'], ev: 'doc', note: '一次 6600/√3 V は製品ページ。一次接地側端子を必ず接地することは三菱カタログ。巻線の配置は模式。' },
    sec: { name: '二次巻線（Y結線・110/√3V）', role: '3台の二次を Y 結線にして、線間 110V を電圧計や UVR・OVR へ送る。ふつうの VT と同じ役目。', trouble: '短絡すると大きな電流が流れて焼ける（VT と同じ）。', links: ['core', 'meter'], ev: 'doc', note: '二次 110/√3 V は製品ページ。結線の描き方は模式。' },
    ter: { name: '三次巻線（オープンデルタ・190/3V）', role: '3台の三次を直列につなぎ、両端を開いたまま取り出す。ふだんは合計0V、地絡すると零相電圧（完全地絡で約190V）が出る。', touch: 'ふだんは3台ぶんを足すと0V。地絡で約190Vまで上がる。', trouble: '途中の線が切れると、地絡しても電圧が出ない。', links: ['core', 'clr', 'relay'], ev: 'doc', note: '三次 190/3 V は製品ページ。Y－開放Δ結線は利昌 PN241。' },
    gnd: { name: '一次接地側端子と接地', role: '3台の一次接地側を結んで大地へ。これで一次が Y 結線・中性点接地になる。', touch: 'つないでおくのがふつう。3台の一次を Y 結線にして、中性点を大地につなぐ。', trouble: '外れると、地絡しても三次に正しい電圧が出ず、地絡を見つけられない。', links: ['prim'], ev: 'doc', note: '「EVTの一次接地側端子は使用時に必ず接地」（三菱カタログ）。' },
    hv: { name: '高圧母線（U・V・W）', role: '主回路の3相。EVT の一次端子がそれぞれの相につながる。', links: ['bush'], ev: 'simp', note: '場面の説明用。' },
    clr: { name: '制限抵抗（CLR）', role: '三次の開いた両端の間につなぐ抵抗。鉄共振などの異常を防ぐ。', trouble: '断線すると、鉄共振などで三次や一次に異常な電圧が出るおそれがある。', links: ['ter', 'relay'], ev: 'doc', note: '開放Δに制限抵抗を接続して鉄共振などを防ぐ（利昌 PN241）。抵抗値・形は機種によるので模式。' },
    relay: { name: 'OVGR・DGR（例）', role: '三次の零相電圧（V₀）を受けて地絡を判定する。', touch: '三次の電圧が整定値を超えると、動作する。', links: ['ter', 'clr'], ev: 'simp', note: '3G は地絡継電器用（三菱カタログ）。場面の説明用。' },
    meter: { name: '電圧計・UVR・OVR（例）', role: '二次の線間 110V を受ける。', links: ['sec'], ev: 'simp', note: '場面の説明用。' },
    test: { name: '試験器', role: '保護継電器試験器。零相電圧の代わりの電圧を出す。', links: ['ter', 'relay'], ev: 'simp', note: '場面の説明用。実際の結線は継電器と試験器の取扱説明書による。' }
  };

  function Q(part, mat, x) { var o = { part: part, mat: mat }; for (var k in x || {}) o[k] = x[k]; return o; }
  function unit(G, ph) {
    var x = X[ph], cy = 0.62;
    G.fix('unit' + ph, function (g) {
      var B = Q('body', 'epoxy', { shell: true, shellAlpha: 0.12, solid: true });
      g.plate({ b: [x, 0, 1.06, 0.98, 0.04] }, [{ c: [x - 0.44, 0.4], r: 0.035 }, { c: [x + 0.44, 0.4], r: 0.035 }, { c: [x - 0.44, -0.4], r: 0.035 }, { c: [x + 0.44, -0.4], r: 0.035 }], 0.07, 0, 0.04, 0, BASE, Q('foot', 'zinc'), { axis: 'y' });
      g.box(0.92, 1.0, 0.8, x, 0.58, 0, MOLD, B, 0.09); g.lathe([[0, 0], [0.34, 0], [0.3, 0.06], [0.22, 0.13], [0, 0.13]], x, 1.07, 0, MOLD2, B, { seg: 44 });
      /* 一次端子（がいし形・模式） */
      g.ins(0.11, 0.21, 0.46, 4, x, 1.42, 0, MOLD2, Q('bush', 'epoxy', { cond: 'p' + ph, solid: true }), { r2: 0.17, tip: 0.018 }); g.cyl(0.09, 0.03, x, 1.66, 0, CAP, 'y', Q('bush', 'silver', { cond: 'p' + ph })); g.cyl(0.035, 0.18, x, 1.72, 0, CU, 'y', Q('bush', 'cu', { cond: 'p' + ph })); g.cyl(0.065, 0.035, x, 1.72, 0, CAP, 'y', Q('bush', 'silver', { cond: 'p' + ph }), { seg: 6 });
      /* 低圧端子台（前面・模式） */
      g.box(0.8, 0.24, 0.09, x, TB, 0.43, 0x2a2e33, Q('term', 'plastic'), 0.02);
      Object.keys(TX).forEach(function (k, i) { var c = k === 'e' ? 'e' : k.charAt(0) === 's' ? 's' : 't', pt = k === 'e' ? 'gnd' : c === 's' ? 'sec' : 'ter', X1 = x + TX[k]; g.cyl(0.045, 0.014, X1, TB, 0.482, 0xc9874a, 'z', Q(pt, 'cu', { cond: c + ph })); g.cyl(0.016, 0.075, X1, TB, TZ + 0.03, CAP, 'z', Q(pt, 'silver', { cond: c + ph })); g.cyl(0.032, 0.02, X1, TB, TZ + 0.03, CAP, 'z', Q(pt, 'silver', { cond: c + ph }), { seg: 6 }); g.decal(0.12, 0.055, X1, TB + 0.085, 0.4765, { t: k === 'e' ? '接地' : c === 's' ? '二次' : '三次', fg: k === 'e' ? '#a9e08a' : c === 's' ? '#8fe0c4' : '#ffb79a', px: 60, fs: 0.95 }, Q('term')); });
      g.box(0.4, 0.24, 0.01, x, 0.86, 0.402, 0xc9cacc, Q('body', 'silver', { layer: 'ext-only' }), 0.003); g.decal(0.38, 0.22, x, 0.86, 0.4085, { id: 'evnp' + ph, px: 220, bg: '#e6e8e6', draw: function (c, w, h, F) { c.fillStyle = '#1b2733'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 ' + h * 0.19 + 'px ' + F; c.fillText('EVT　' + ph + '相', w / 2, h * 0.17); c.font = '600 ' + h * 0.13 + 'px ' + F; ['6600/√3 V', '110/√3 V・190/3 V', '（学習用の模型）'].forEach(function (t, i) { c.fillText(t, w / 2, h * (0.42 + i * 0.2), w * 0.92); }); } }, { part: 'body', layer: 'ext-only' });
      /* ---- 内部（模式）：日の字鉄心に、内から 二次・三次・一次 ---- */
      var K = Q('core', 'core', { layer: 'int' }), kc = 0x7d8085; [0.36, -0.36].forEach(function (d) { g.box(0.68, 0.08, 0.26, x, cy + d, 0, kc, K, 0.004); }); [-0.3, 0, 0.3].forEach(function (d) { g.box(d ? 0.08 : 0.11, 0.65, 0.26, x + d, cy, 0, kc, K, 0.004); });
      function wound(r0, r1, h, n, col, m) { var pr = [[r0, -h / 2]], i; for (i = 0; i < n; i++) { var y = -h / 2 + h * i / n, s = h / n; pr.push([r1 - s * 0.16, y + s * 0.02], [r1, y + s * 0.3], [r1, y + s * 0.7], [r1 - s * 0.16, y + s * 0.98]); } pr.push([r0, h / 2], [r0, -h / 2]); g.lathe(pr, x, cy, 0, col, m, { seg: 40 }); }
      wound(0.078, 0.105, 0.5, 9, SEC, Q('sec', 'cable', { layer: 'int', cond: 's' + ph })); wound(0.112, 0.142, 0.52, 9, TER, Q('ter', 'cable', { layer: 'int', cond: 't' + ph, shell: true, shellAlpha: 0.7, solid: true })); wound(0.155, 0.21, 0.56, 26, 0xb06a38, Q('prim', 'coil', { layer: 'int', cond: 'p' + ph, shell: true, shellAlpha: 0.5, solid: true }));
      var W = function (p, c, w, m) { g.wire(p, c, w, m); };
      W([[x - 0.06, cy + 0.28, -0.12], [x - 0.04, 1.1, -0.05], [x, 1.33, 0]], CU, 2.5, Q('prim', null, { layer: 'int', cond: 'p' + ph })); W([[x + 0.08, cy - 0.28, 0.12], [x - 0.2, 0.42, 0.3], [x + TX.e, TB, 0.43]], CU, 2.2, Q('prim', null, { layer: 'int', cond: 'e' + ph }));
      W([[x - 0.04, cy - 0.26, 0.09], [x - 0.1, 0.42, 0.32], [x + TX.s1, TB, 0.43]], 0x0f6e56, 2, Q('sec', null, { layer: 'int', cond: 's' + ph })); W([[x + 0.02, cy - 0.26, 0.09], [x + 0.01, 0.42, 0.34], [x + TX.s2, TB, 0.43]], 0x0f6e56, 2, Q('sec', null, { layer: 'int', cond: 's' + ph }));
      W([[x + 0.1, cy - 0.27, 0.1], [x + 0.13, 0.42, 0.34], [x + TX.t1, TB, 0.43]], 0x993c1d, 2, Q('ter', null, { layer: 'int', cond: 't' + ph })); W([[x + 0.14, cy - 0.27, 0.1], [x + 0.26, 0.42, 0.34], [x + TX.t2, TB, 0.43]], 0x993c1d, 2, Q('ter', null, { layer: 'int', cond: 't' + ph }));
    });
  }

  function T(ph, k) { return [X[ph] + TX[k], TB, TZ + 0.04]; }

  function build(G, st, mode) {
    PH.forEach(function (ph) { unit(G, ph); });
    if (mode !== 'op') return;
    /* 高圧母線と一次端子へのつなぎ */
    PH.forEach(function (ph) {
      G.rod([-2.4, HVY[ph], -0.25], [2.4, HVY[ph], -0.25], 0.04, CU, Q('hv', 'cu', { cond: 'p' + ph, layer: 'int' })); G.decal(0.2, 0.16, -2.55, HVY[ph], -0.2, { t: ph, fg: '#b3271a', px: 80, fs: 1 }, Q('hv', null, { layer: 'int' })); if (st.gph === ph) G.tube([[2.2, HVY[ph], -0.2], [2.35, HVY[ph] - 0.6, -0.1], [2.2, 1.6, -0.2], [2.4, 0.9, -0.15], [2.25, 0.05, -0.2]], 0.03, 0xb38cff, Q('hv', 'arc', { nopick: true }), { n: 4, sides: 6 });
      G.wire([[X[ph], 1.78, 0], [X[ph], HVY[ph] - 0.2, -0.15], [X[ph], HVY[ph], -0.25]], CU, 3, { part: 'bush', cond: 'p' + ph, layer: 'int' });
    });
    /* 一次接地側：3台を結んで接地 */
    var e = PH.map(function (ph) { return T(ph, 'e'); });
    var GX = -2.15;
    G.wire([e[2], [e[2][0], 0.3, 0.7], [GX, 0.3, 0.7]], GND, 3, { part: 'gnd', layer: 'int' }, false);
    G.wire([e[1], [e[1][0], 0.3, 0.7]], GND, 3, { part: 'gnd', layer: 'int' }, false);
    G.wire([e[0], [e[0][0], 0.3, 0.7]], GND, 3, { part: 'gnd', layer: 'int' }, false);
    if (st.nog) { G.wire([[GX, 0.3, 0.7], [GX, 0.2, 0.7]], GND, 3, { part: 'gnd', layer: 'int' }, false); G.wire([[GX, 0.06, 0.7], [GX, -0.05, 0.7]], GND, 3, { part: 'gnd', layer: 'int' }, false); } else G.wire([[GX, 0.3, 0.7], [GX, -0.05, 0.7]], GND, 3, { part: 'gnd', layer: 'int' }, false);
    [0.3, 0.2, 0.1].forEach(function (w, i) { G.box(w, 0.025, 0.05, GX, -0.06 - i * 0.055, 0.7, GND, { part: 'gnd', layer: 'int', mat: 'plastic' }); });
    if (st.nog) G.cyl(0.075, 0.02, GX, 0.14, 0.71, 0xe24b3a, 'z', Q('gnd', 'glow', { emit: 1.6 }));
    /* 二次：Y結線（s2 を結んで中性点 o）、s1 を計器へ */
    var s2 = PH.map(function (ph) { return T(ph, 's2'); });
    G.wire([s2[0], [s2[0][0], 0.76, 0.75], [s2[2][0], 0.76, 0.75], s2[2]], 0x0f6e56, 2.5, { part: 'sec', layer: 'int' }, false);
    G.wire([s2[1], [s2[1][0], 0.76, 0.75]], 0x0f6e56, 2.5, { part: 'sec', layer: 'int' }, false);
    var MT = [-2.55, 1.0, 0.9];
    G.tagbox(0.62, 0.46, 0.3, MT[0], MT[1], MT[2], st.scene ? ['二次 線間', st.vp ? '110V' : '0V'] : ['計器', 'UVR'], 'meter', 0xe8edf2);
    PH.forEach(function (ph, i) {
      var p = T(ph, 's1');
      G.wire([p, [p[0], 0.9 + i * 0.06, 0.9], [MT[0] + 0.25, 0.9 + i * 0.06, 0.9]], 0x0f6e56, 2, { part: 'sec', layer: 'int', cond: 's' + ph }, false);
    });
    /* 三次：直列（オープンデルタ）。U.t2→V.t1、V.t2→W.t1。両端 U.t1・W.t2 を CLR と継電器へ */
    var a = T('U', 't1'), b = T('W', 't2');
    G.wire([T('U', 't2'), [T('U', 't2')[0], 0.32, 0.95], [T('V', 't1')[0], 0.32, 0.95], T('V', 't1')], TER, 3, { part: 'ter', layer: 'int' }, false);
    G.wire([T('V', 't2'), [T('V', 't2')[0], 0.32, 0.95], [T('W', 't1')[0], 0.32, 0.95], T('W', 't1')], TER, 3, { part: 'ter', layer: 'int' }, false);
    var RY = [2.75, 1.05, 1.15], CL = [2.75, 0.45, 1.15];
    var aEnd = [a[0], 0.2, 1.25], bEnd = [b[0], 0.2, 1.25];
    G.wire([a, aEnd, [2.35, 0.2, 1.25]], TER, 3, { part: 'ter', layer: 'int' }, false);
    if (!st.iso) G.wire([b, [b[0], 0.12, 1.1], [2.35, 0.12, 1.1]], TER, 3, { part: 'ter', layer: 'int' }, false);
    else G.wire([b, [b[0], 0.12, 1.1], [b[0] + 0.25, 0.12, 1.1]], TER, 3, { part: 'ter', layer: 'int' }, false);
    if (!st.noclr) { G.lathe([[0, -0.25], [0.08, -0.25], [0.1, -0.22], [0.1, 0.22], [0.08, 0.25], [0, 0.25]], CL[0], CL[1], CL[2], 0x9a7a52, Q('clr', 'ceramic', { layer: 'int' }), { axis: 'x', seg: 28 }); for (var q = 0; q < 9; q++) G.cyl(0.107, 0.016, CL[0] - 0.18 + q * 0.045, CL[1], CL[2], 0xb8bcc0, 'x', Q('clr', 'silver', { layer: 'int' })); }
    G.tagbox(0.7, 0.46, 0.3, RY[0], RY[1], RY[2], st.scene ? ['OVGR・DGR', st.trip ? '動作' : Math.round(st.vo || 0) + 'V'] : ['OVGR', 'DGR'], 'relay', st.trip ? 0xe8806f : 0xe8edf2);
    G.wire([[2.35, 0.2, 1.25], [2.5, 0.45, 1.2], [CL[0] - 0.25, CL[1], CL[2]]], TER, 2.5, { part: 'clr', layer: 'int' });
    G.wire([[2.35, 0.12, 1.1], [3.05, 0.2, 1.1], [CL[0] + 0.25, CL[1], CL[2]]], TER, 2.5, { part: 'clr', layer: 'int' });
    G.wire([[2.5, 0.45, 1.2], [2.55, 0.85, 1.15], [RY[0] - 0.3, RY[1] - 0.1, RY[2]]], TER, 2.5, { part: 'relay', layer: 'int' });
    G.wire([[3.05, 0.2, 1.1], [3.1, 0.85, 1.15], [RY[0] + 0.3, RY[1] - 0.1, RY[2]]], TER, 2.5, { part: 'relay', layer: 'int' });
    /* 試験器 */
    var TS = [3.0, 1.75, 1.0];
    if (st.test) {
      G.tagbox(0.66, 0.4, 0.34, TS[0], TS[1], TS[2], ['試験器', '190V'], 'test', 0xe0a030);
      if (!st.iso) {
        G.wire([[TS[0] - 0.31, TS[1] - 0.1, TS[2]], [1.9, 1.4, 1.2], [1.2, 0.7, 1.3], aEnd], 0xb83a2b, 3, { part: 'test', layer: 'int' });
        G.wire([[TS[0] - 0.2, TS[1] - 0.18, TS[2]], [2.2, 1.0, 1.3], [1.9, 0.3, 1.2], [b[0], 0.12, 1.1]], 0xb83a2b, 3, { part: 'test', layer: 'int' });
      } else {
        G.wire([[TS[0] - 0.2, TS[1] - 0.18, TS[2]], [2.45, 1.2, 1.25], [2.5, 0.45, 1.2]], 0xb83a2b, 3, { part: 'test', layer: 'int' });
        G.wire([[TS[0] + 0.2, TS[1] - 0.18, TS[2]], [3.2, 1.0, 1.15], [3.05, 0.2, 1.1]], 0xb83a2b, 3, { part: 'test', layer: 'int' });
      }
    }
    /* 磁束（各台）：大きさを線の太さで */
    var cy = 0.62;
    PH.forEach(function (ph) {
      var f = st.flux ? st.flux[ph] : 0, x = X[ph];
      if (f > 0.01) [-1, 1].forEach(function (s) {
        G.flux([[x, cy + 0.36, 0.15], [x + 0.3 * s, cy + 0.36, 0.15], [x + 0.3 * s, cy - 0.36, 0.15], [x, cy - 0.36, 0.15]], { speed: 0.4, w: 1 + 1.8 * f, m: { part: 'core', layer: 'int' } });
      });
    });
    /* 三次の電流：零相電圧が出ると CLR と継電器へ */
    if (st.v0 && !st.iso) {
      G.flow([a, aEnd, [2.35, 0.2, 1.25], [2.5, 0.45, 1.2], [CL[0] - 0.25, CL[1], CL[2]], [CL[0] + 0.25, CL[1], CL[2]], [3.05, 0.2, 1.1], [2.35, 0.12, 1.1], [b[0], 0.12, 1.1], b], { col: st.test ? 'bad' : 'cur', speed: 0.5, m: { part: 'clr', layer: 'int' } });
    }
    if (st.iso && st.test) {
      G.flow([[TS[0] - 0.2, TS[1] - 0.18, TS[2]], [2.45, 1.2, 1.25], [2.5, 0.45, 1.2], [CL[0] - 0.25, CL[1], CL[2]], [CL[0] + 0.25, CL[1], CL[2]], [3.05, 0.2, 1.1], [3.2, 1.0, 1.15], [TS[0] + 0.2, TS[1] - 0.18, TS[2]]], { speed: 0.45, m: { part: 'relay', layer: 'int' } });
    }
  }

  function tint(m, st, mode) {
    if (mode === 'ext' || !m.cond) return null;
    var red = [240, 153, 123], c = m.cond, k = c.charAt(0), ph = c.charAt(1);
    if (k === 'p' && st.vp && st.vp[ph]) return { c: red, k: st.vp[ph] > 1.5 ? 0.85 : 0.5 };
    if (k === 's' && st.vp && st.vp[ph] && !st.test) return { c: red, k: st.vp[ph] > 1.5 ? 0.6 : 0.35 };
    if (k === 't' && st.vp && st.vp[ph]) return { c: red, k: st.vp[ph] > 1.5 ? 0.6 : 0.35 };
    return null;
  }

  var labels = [
    { part: 'bush', t: '一次端子', p: [X.U, 1.95, 0], layer: 'ext-only' },
    { part: 'body', t: 'モールド本体（1台で1相）', p: [X.V, 1.35, 0.45], layer: 'ext-only' },
    { part: 'term', t: 'E・二次・三次の端子（模式）', p: [X.W, 0.3, 0.6], layer: 'ext-only' },
    { t: 'U', p: [X.U, 1.95, 0], layer: 'int' }, { t: 'V', p: [X.V, 1.95, 0], layer: 'int' }, { t: 'W', p: [X.W, 1.95, 0], layer: 'int' },
    { part: 'hv', t: '高圧母線 U・V・W', p: [-2.0, 3.15, -0.25], layer: 'int' },
    { part: 'prim', t: '一次（外側）', p: [X.U - 0.55, 0.95, 0.2], layer: 'int' },
    { part: 'ter', t: '三次（中）', p: [X.V - 0.5, 0.7, 0.25], layer: 'int' },
    { part: 'sec', t: '二次（内側）', p: [X.W + 0.55, 0.95, 0.2], layer: 'int' },
    { part: 'gnd', t: '一次の中性点を接地', p: [-2.15, -0.35, 0.7], layer: 'int' },
    { part: 'meter', t: '二次 → 計器・UVR', p: [-2.55, 1.4, 0.9], layer: 'int' },
    { part: 'clr', t: '制限抵抗 CLR', p: [2.75, 0.2, 1.3], layer: 'int' },
    { part: 'relay', t: '三次 → OVGR・DGR', p: [2.75, 1.45, 1.15], layer: 'int', when: function (s) { return !s.test; } },
    { t: '三次の開いた所：0 V', p: [0, 0.0, 1.3], layer: 'int', when: function (s, m) { return m === 'op' && !s.v0 && !s.test; } },
    { t: '三次の開いた所：約190 V', p: [0, 0.0, 1.3], hot: true, layer: 'int', when: function (s, m) { return m === 'op' && s.v0 && !s.test; } },
    { t: 'U相が完全地絡', p: [X.U, 2.25, 0.2], hot: true, layer: 'int', when: function (s) { return s.fault; } },
    { part: 'test', t: '試験器 190 V', p: [3.0, 2.1, 1.0], layer: 'int', when: function (s) { return s.test; } },
    { t: '高圧の3相に対地 約3,810 V', p: [0, 3.35, -0.25], hot: true, layer: 'int', when: function (s) { return s.test && !s.iso; } },
    { t: 'ここで切り離す', p: [X.W + 0.6, -0.1, 1.1], hot: true, layer: 'int', when: function (s) { return s.iso; } }
  ];

  var base = { vp: null, flux: null, v0: false, fault: false, test: false, iso: false };
  var N = { U: 1, V: 1, W: 1 }, F = { U: 0, V: 1.73, W: 1.73 };
  var scenarios = [
    { name: 'ふだん（地絡なし）', steps: [
      { t: '3台の一次に、それぞれ約3,810 V', x: '一次は高圧の各相と大地の間（Y結線・中性点接地）。1台あたり 6600/√3 ≒ 3,810 V がかかり、3台とも同じ大きさの磁束が回る（交流なので向きは入れかわる）。', s: 'ok', st: { vp: N, flux: N } },
      { t: '二次は線間110 V、三次の合計は0 V', x: '二次（Y結線）は線間 110 V を計器・UVR へ。三次は1台 63.3 V（190/3 V）ずつだが、120°ずつずれているので、直列にした両端では足し合わせて 0 V。OVGR・DGR には何も入らない。', s: 'ok', st: {} }
    ] },
    { name: '地絡が起きたとき', steps: [
      { t: 'U相が完全地絡', x: 'U相は大地と同じ電位になり、U の EVT の一次は 0 V。V・W 相は対地の電圧が √3 倍の約 6,600 V に上がる。V・W の台の磁束が大きくなり、U の台は磁束が消える。', s: 'ng', st: { vp: F, flux: F, fault: true } },
      { t: '三次の開いた所に約190 V', x: '三次の三角形が閉じなくなり、開いた所に零相電圧（3V₀）が出る。完全地絡で約 190 V。制限抵抗（CLR）と OVGR・DGR に電圧がかかり、継電器が整定値と比べて判定する。', s: 'warn', st: { v0: true }, hz: '二次の線間電圧は 110 V のまま。地絡は三次にだけはっきり表れる。電圧の大きさは完全地絡の理論値で、途中の地絡では 0〜190 V の間。' }
    ] },
    { name: '試験：三次から入れると', steps: [
      { t: 'EVT をつないだまま、三次の両端に 190 V', x: '開いた端子に入れた 190 V は、3台の三次に 63.3 V ずつ「同じ向き」にかかる。これは完全地絡と同じ状態。変圧器は逆向きにも働くので、巻数比で一次へ上がる。', s: 'ng', st: { test: true, vp: N, flux: N, v0: true }, hz: '一次 6600/√3 V・三次 190/3 V の例で、高圧の3相すべてに対地 約3,810 V（入れた電圧のざっと20倍）。停電中の高圧側が充電される。高圧側が短絡接地されていれば、逆に試験器から大電流が流れる。' },
      { t: '正しくは、EVT を切り離して継電器側へ入れる', x: '三次と継電器・CLR の間を切り離し、継電器側に試験電圧を入れる。EVT には電圧がかからず、高圧側へ上がることもない。', s: 'ok', st: { iso: true, vp: null, flux: null, v0: false }, hz: '切り離す箇所・入れる端子・換算は、継電器と EVT の取扱説明書、展開接続図、社内手順で確かめる。コンデンサ形 ZPD の T-E から入れる場合は、分圧なので昇圧しない（日記の記事を参照）。' }
    ] }
  ];
  /* ---------- いじる ---------- */
  function vals(L, x) {
    var V = Object.assign({}, L, x), vp = null, fl = null, vo = 0, one = { U: 1, V: 1, W: 1 };
    if (V.pw) { if (V.gph && !V.nog) { vp = { U: 1.73, V: 1.73, W: 1.73 }; vp[V.gph] = 0; vo = 190; } else vp = one; fl = Object.assign({}, vp); }
    if (V.gph && V.pw && V.nog) { vp = { U: 1.73, V: 1.73, W: 1.73 }; vp[V.gph] = 0; fl = { U: 1, V: 1, W: 1 }; vo = 0; }
    if (V.test && !V.iso) { vp = one; fl = Object.assign({}, one); vo = 190; } if (V.iso) { vo = V.test ? 190 : 0; if (!V.pw) { vp = null; fl = null; } }
    return Object.assign({}, x, { vp: vp, flux: fl, vo: vo, v0: vo > 5, trip: vo > 30 && !V.test, fault: V.gph === 'U' });
  }
  var ops = {
    init: { scene: true, pw: true, gph: '', nog: false, noclr: false, test: false, iso: false, vp: { U: 1, V: 1, W: 1 }, flux: { U: 1, V: 1, W: 1 }, vo: 0, v0: false, trip: false, fault: false },
    hello: 'どれかの相を地絡させてください', about: '三次の「開いた三角形」が、地絡をどう見つけるか。試験で電圧を入れるときの危ない例も試せます。',
    tries: [{ t: 'U相が地絡したら？', ops: ['gU'] }, { t: '一次の接地が外れていたら？', ops: ['nog', 'gV'] }, { t: '停電中に、つないだまま190Vを入れたら？', ops: ['pw', 'test'] }, { t: '正しい試験のしかた', ops: ['pw', 'iso', 'test'] }],
    read: function (s) { var t = s.test && !s.iso, f = function (p) { return !s.vp ? '0' : s.vp[p] === 0 ? '0' : s.vp[p] > 1.5 ? '約6,600' : '約3,810'; }; return [['対地電圧 U／V／W', f('U') + ' / ' + f('V') + ' / ' + f('W') + ' V' + (t && !s.pw ? '（逆加圧）' : ''), t && !s.pw || s.gph ? 'on' : s.vp ? 'warn' : ''], ['二次 線間', s.vp && s.pw ? '110V' : s.vp ? '出ている' : '0V'], ['三次の開いた所', s.iso ? '切り離し' : s.vo > 5 ? '約190V' : '0V', s.vo > 5 && !s.iso ? 'on' : ''], ['OVGR・DGR', s.trip ? '動作' : s.test ? '190V を受けている' : '待機', s.trip ? 'on' : 'good'], ['一次の接地', s.nog ? '外れ' : '接続', s.nog ? 'on' : 'good']]; },
    list: ['U', 'V', 'W'].map(function (p) {
      return { id: 'g' + p, g: '地絡させる', t: function (L) { return L.gph === p ? p + '相の地絡を直す' : p + '相を地絡させる'; }, on: function (L) { return L.gph === p; }, tag: p + '相 地絡', part: 'hv', at: [2.2 - (p === 'V' ? 0.3 : p === 'W' ? 0.6 : 0), HVY[p], -0.25], do: function (L) {
        if (L.gph === p) return { t: '地絡を直した', x: '三次の合計が0Vにもどった。', seq: [{ t: '地絡した所を直す', p: 'hv', st: vals(L, { gph: '' }) }] };
        if (!L.pw) return { t: 'いまは停電中', x: '電圧をかけてから試す。', seq: [] };
        var o = ['U', 'V', 'W'].filter(function (q) { return q !== p; }).join('・'), v = vals(L, { gph: p });
        if (L.nog) return { s: 'ng', t: '地絡しているのに、三次は0Vのまま', x: '一次の中性点が大地につながっていないので、EVT には「大地から見た電圧」がわからない。線間の電圧だけを見ている状態になり、地絡を検出できない。', hz: 'カタログにも、EVT の一次接地側端子は必ず接地するようにとある。', seq: [{ t: p + '相が大地とつながる', p: 'hv', s: 'warn', st: Object.assign({}, v, { trip: false }) }, { t: '中性点が浮いているので、3台の一次にかかる電圧は変わらない', p: 'prim', w: 1.8 }, { t: '三次の合計は0V。継電器は気づかない', p: 'relay', s: 'ng' }] };
        return { s: 'warn', t: '三次に約190Vが出て、継電器が動作した', x: p + '相は大地と同じ電位（0V）になり、残りの ' + o + ' 相の対地電圧は √3 倍の約6,600Vに上がる。三次の2台ぶんの電圧（' + '110V が 60° ずれて2つ）を足すと 190V。', hz: '線間電圧は変わらないので、二次の電圧計は110Vのまま。電圧計だけでは地絡に気づけない。', seq: [{ t: p + '相が大地とつながり、対地電圧が0になる', p: 'hv', s: 'warn', st: Object.assign({}, v, { vo: 0, v0: false, trip: false }) }, { t: o + ' 相の対地電圧が √3 倍に上がり、磁束が大きくなる', p: 'core', w: 1.8 }, { t: '三次を足しても0にならない。開いた所に約190V', p: 'ter', s: 'warn', st: { vo: v.vo, v0: true }, d: 0.6 }, { t: 'OVGR・DGR が動作する', p: 'relay', st: { trip: true } }] };
      } };
    }).concat([
      { id: 'pw', g: '運転・試験', t: function (L) { return L.pw ? '主回路を停電させる' : '主回路に電圧をかける'; }, part: 'hv', do: function (L) { if (!L.pw && L.test && !L.iso) return { s: 'ng', t: '試験器がつながったまま', x: '先に試験器を外す。', seq: [{ t: '試験器がつながっている', p: 'test', s: 'ng' }] }; return { t: L.pw ? '停電した' : '電圧がかかった', x: L.pw ? '' : '各相の対地電圧は 6600 ÷ √3 ＝ 約3,810V。', seq: [{ t: L.pw ? '主回路の電源が切れる' : '3相に電圧がかかる', p: 'hv', st: vals(L, { pw: !L.pw }) }] }; } },
      { id: 'iso', g: '運転・試験', t: function (L) { return L.iso ? '三次の線をつなぐ' : '三次の線を切り離す'; }, tag: '三次の線', at: [X.W + 0.35, 0.12, 1.1], part: 'ter', do: function (L) { if (L.iso && L.test) return { s: 'warn', t: '先に試験器を外す', x: '試験電圧をかけたままつなぐと、EVT の三次に190Vが入る。', seq: [] }; return { s: L.iso ? 'ok' : L.pw ? 'warn' : 'ok', t: L.iso ? '三次の線をつないだ' : 'EVT と継電器を切り離した', x: L.iso ? '試験のあとのつなぎ忘れは、地絡を検出できない状態になる。' : L.pw ? '運転中に切り離すと、地絡しても継電器に電圧が届かない。' : 'これで継電器の側だけに試験電圧を入れられる。', seq: [{ t: L.iso ? '三次の線をつなぐ' : '三次と継電器の間を切り離す', p: 'ter', st: vals(L, { iso: !L.iso }) }] }; } },
      { id: 'test', g: '運転・試験', t: function (L) { return L.test ? '試験器を外す' : '試験器で190Vを入れる'; }, tag: '試験器', at: [3.0, 1.75, 1.2], part: 'test', do: function (L) {
        if (L.test) return { t: '試験器を外した', x: L.iso ? '三次の線を、忘れずにもどす。' : '', seq: [{ t: '試験器を外す', p: 'test', st: vals(L, { test: false }) }] };
        if (L.pw && !L.iso) return { s: 'ng', t: '運転中は入れられない', x: 'EVT は運転中。試験器の電圧を入れると、地絡と同じ状態を高圧側につくることになる。', seq: [] };
        if (L.iso) return { t: '継電器だけに190Vが入った', x: 'EVT には電圧がかからない。零相電圧の代わりの電圧で、継電器の動作を確かめられる。', hz: '切り離す箇所・入れる端子・換算は、継電器と EVT の取扱説明書で確かめる。', seq: [{ t: '試験器の190Vが、継電器と CLR にだけかかる', p: 'relay', st: vals(L, { test: true }) }] };
        return { s: 'ng', t: '停電中の高圧3相に、約3,810Vが出た', x: '開いた端子の190Vは、3台の三次に63.3Vずつ同じ向きにかかる。巻数比で一次に上がり、U・V・W が3相とも大地から約3,810Vになる。', hz: '停電作業中の人が感電する。先に「三次の線を切り離す」。', seq: [{ t: '試験器で、開いた三次に190Vを入れる', p: 'test', s: 'warn', st: Object.assign({}, vals(L, { test: true }), { vp: null, flux: null }) }, { t: '3台の鉄心に、同じ向きの磁束が回る', p: 'core', s: 'warn', st: { flux: { U: 1, V: 1, W: 1 } } }, { t: '一次に約3,810Vが生まれ、高圧の3相が充電される', p: 'hv', s: 'ng', st: { vp: { U: 1, V: 1, W: 1 } }, w: 1.8 }] };
      } },
      { id: 'nog', g: 'わざと故障させる', bad: true, t: function (L) { return L.nog ? '一次の接地をつなぐ' : '一次の接地を外す'; }, on: function (L) { return L.nog; }, tag: '一次の接地', at: [-2.15, 0.12, 0.72], part: 'gnd', do: function (L) { return L.nog ? { t: '接地がもどった', x: '', seq: [{ t: '中性点の接地をつなぐ', p: 'gnd', st: vals(L, { nog: false }) }] } : { s: 'warn', t: 'ふだんの表示は変わらない', x: '二次の110Vも、三次の0Vも、いつもどおり。地絡したときに初めて、検出できないことがわかる。', seq: [{ t: '一次の中性点の接地が外れる', p: 'gnd', s: 'warn', st: vals(L, { nog: true }) }] }; } },
      { id: 'noclr', g: 'わざと故障させる', bad: true, t: function (L) { return L.noclr ? '制限抵抗（CLR）を付ける' : '制限抵抗（CLR）を外す'; }, on: function (L) { return L.noclr; }, part: 'clr', do: function (L) { return L.noclr ? { t: 'CLR を付けた', x: '', seq: [{ t: '制限抵抗をつなぐ', p: 'clr', st: { noclr: false } }] } : { s: 'warn', t: '異常な電圧が出やすくなる', x: 'CLR は、鉄心のインダクタンスと対地静電容量が共振する「鉄共振」などを抑えている。外れると、停復電や地絡が回復したときなどに、異常な電圧や振動が続くおそれがある。', hz: 'この模型では、共振の波形までは計算していない。', seq: [{ t: '制限抵抗が外れる', p: 'clr', s: 'warn', st: { noclr: true } }] }; } }
    ])
  };
  function explode(part, m, c) { var x = c ? c[0] : 0, u = Math.abs(x) < 0.7; if (!u) return false; return { bush: [0, 1.2, 0], body: [0, 0, -1.7], foot: [0, -0.7, 0], term: [0, 0, 1.4], gnd: [0, 0, 1.7], core: [0, 0, 0], prim: [0, 0, 2.4], ter: [0, 0, 1.7], sec: [0, 0, 1.0] }[part] || [0, 0, 0]; }

  function stateList(st) {
    var f = st.fault, t = st.test && !st.iso;
    return [
      ['U・V・W 対地（高圧）', t ? '3相とも 約3,810 V（逆加圧）' : f ? '0 / 約6,600 / 約6,600 V' : st.vp ? '3相とも 約3,810 V' : '−', !!(f || t)],
      ['二次 線間', st.test ? '−' : st.vp ? '110 V' : '−', false],
      ['三次の開いた所', st.iso ? '切り離し' : t ? '190 V（試験器）' : st.v0 ? '約190 V' : st.vp ? '0 V' : '−', !!st.v0]
    ];
  }
  function svgUpdate(svg, st) {
    var o = svg.querySelector('#ev-out'); if (o) o.textContent = st.iso ? '三次：切り離し' : st.test ? '三次：試験器 190 V' : st.v0 ? '三次の出力：約190 V' : '三次の出力：0 V';
    var g = svg.querySelector('#ev-fault'); if (g) g.style.display = st.fault ? '' : 'none';
    var w = svg.querySelector('#ev-back'); if (w) w.style.display = st.test && !st.iso ? '' : 'none';
  }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.evt = {
    title: '接地形計器用変圧器 EVT', parts: parts,
    partOrder: ['bush', 'body', 'term', 'foot', 'core', 'prim', 'sec', 'ter', 'gnd', 'hv', 'meter', 'clr', 'relay', 'test'],
    ops: ops, explode: explode,
    initial: base, build: build, tint: tint, labels: labels, scenarios: scenarios, stateList: stateList, svg: '#evtWire', svgUpdate: svgUpdate,
    view: { yaw: -0.5, pitch: 0.28 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.08 }, side: { label: '横', yaw: -1.5, pitch: 0.1 }, top: { label: '上', yaw: 0, pitch: 1.3 } },
    modeView: { op: { yaw: -0.35, pitch: 0.24 }, exp: { yaw: -0.7, pitch: 0.2 } },
    banner: { ext: ['参考：東光高岳 GC-1（定格のみ）', '!外形・端子の並びは模式（資料で未確認）'], int: ['!鉄心・巻線・端子の配置は模式'], op: ['!電圧は完全地絡・三次190/3Vの例の理論値'], wire: [] }
  };
})();
