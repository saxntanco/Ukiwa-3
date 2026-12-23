/* 接地形計器用変圧器 EVT（参考：東光高岳 モールド形EVT GC-1 6600/√3・110/√3・190/3V）
   資料で確かめたこと（2026年11月4日閲覧の記録による）
   ・東光高岳 製品ページ（モールド形接地形計器用変圧器）：GC-1 の定格電圧 一次 6600/√3V・二次 110/√3V・三次 110/3 または 190/3V、
     耐電圧 13.2/60kV、階級 1P/3G、定格負担 50〜200VA、中性点接地構造で使用時は必ず接地。ヒューズ付きもある（6.6kV 1A 44kA）。
     「13.2」「60」がそれぞれ何の試験（商用周波・誘導・雷インパルス）の値かは、記録に残っておらず未確認（2026年12月23日の再確認は取得できず）。
   ・三菱電機 計器用変成器カタログ：「EVTの一次接地側端子は使用時に必ず接地してください」、3G は地絡継電器用、三相用の記載。
   ・利昌工業 Products News 241：EVT は Y－開放Δ結線、三次の開放Δに制限抵抗を接続して鉄共振などの異常現象を防ぐ。
   資料で確かめられなかったこと：外形・寸法・質量、端子の記号と位置、鉄心と巻線の配置、試験端子の位置（すべて模式）。
   この模型は「単相EVTを3台で1組」として描いた。三相一体形もある。
   電圧は完全地絡・定格比からの理論値。1 = 約100mm（外形は未確認なので大きさの目安）。電流の大きさ・時間は表さない */
(function () {
  'use strict';
  var MOLD = 0x3f4a52, MOLD2 = 0x55626b, SV = 0xc9cacc, BASE = 0x9aa2a8, CU = 0xc9874a, SEC = 0x1d9e75, TER = 0xd85a30, GN = 0x3b6d11, BLK = 0x2c2c2a;
  var PH = ['U', 'V', 'W'], X = { U: -1.4, V: 0, W: 1.4 }, HVY = { U: 2.45, V: 2.65, W: 2.85 }, HZ = -0.3;
  var TB = 0.3, TZ = 0.43, TX = { e: -0.3, s1: -0.15, s2: 0, t1: 0.15, t2: 0.3 }, CY = 0.6;
  var TL = [2.33, 1.15], CL = [2.95, 0.16, 1.15], RY = [2.95, 0.82, 1.15], TS = [2.55, 1.62, 1.2], MT = [-2.65, 0.85, 0.95], GX = -2.05;
  var E0 = 3810, R3 = Math.sqrt(3);
  var parts = {
    body: { name: 'モールド本体', role: '鉄心と巻線を樹脂で固めた本体。1台で1相ぶん。3台で1組にして、高圧の各相と大地のあいだにつなぐ。', links: ['bush', 'core', 'term', 'plate'], ev: 'simp', note: 'モールド形であることは製品ページ。形・寸法は資料で確かめられず模式。三相一体形もある。' },
    bush: { name: '一次端子（高圧側）', role: '高圧の1相につなぐ端子。一次巻線のもう一方の端は、本体の中で一次接地側端子（E）へつながる。', touch: '受電中は高圧の充電部。三次から電圧を入れると、停電中でもここが充電される。', links: ['prim', 'hv'], ev: 'simp', note: '一次 6600/√3 V（製品ページ）。がいしの形・ヒューズの有無は機種で異なり、模式。ヒューズ付きの定格（6.6kV 1A 44kA）は製品ページ。' },
    plate: { name: '銘板', role: '定格電圧（一次・二次・三次）、階級 1P/3G、定格負担、耐電圧などが書いてある。', links: ['body'], ev: 'simp', note: '定格の値は製品ページ。銘板の配置と文字は模式（学習用）。耐電圧 13.2/60kV が何の試験の値かは未確認。' },
    term: { name: '低圧端子台', role: '一次接地側（E）、二次（2本）、三次（2本）の端子が並ぶ。', touch: '試験や点検でさわるのはここ。どれが E・二次・三次かは銘板と端子表示で確かめる。', links: ['gnd', 'sec', 'ter'], ev: 'unk', note: '端子の数・並び・記号は資料で確認できず模式。' },
    foot: { name: '取付台', role: '盤に固定する台。外箱・取付台は接地する。', links: ['body', 'gnd'], ev: 'simp', note: '形は模式。' },
    core: { name: '鉄心', role: '一次・二次・三次の巻線が同じ鉄心に巻かれていて、磁束でつながる。', touch: '地絡すると、地絡した相の台は磁束が消え、残りの2台は約√3倍に増える。', links: ['prim', 'sec', 'ter'], ev: 'unk', note: '形・寸法は資料になく模式。' },
    prim: { name: '一次巻線（Y結線・中性点接地）', role: '高圧の1相と大地のあいだにつながる巻線。3台で Y 結線になり、中性点（E）を接地する。ふだんは約3,810V（6600/√3）がかかる。', links: ['bush', 'gnd', 'core'], ev: 'doc', note: '一次 6600/√3 V は製品ページ。一次接地側端子を必ず接地することは三菱カタログ。巻線の配置（外側に描いた）は模式。' },
    sec: { name: '二次巻線（Y結線・110/√3V）', role: '3台の二次を Y 結線にして、線間 110V を電圧計や UVR・OVR へ送る。ふつうの VT と同じ役目。', touch: '地絡しても線間は 110V のまま。地絡は二次ではわかりにくい。', links: ['core', 'meter'], ev: 'doc', note: '二次 110/√3 V は製品ページ。配置（内側に描いた）と結線の描き方は模式。' },
    ter: { name: '三次巻線（オープンデルタ・190/3V）', role: '3台の三次を直列につなぎ、両端を開いたまま取り出す。ふだんは合計 0V、地絡すると零相電圧（完全地絡で約190V）が出る。', touch: 'ここから電圧を入れると、巻数比で高圧側へ上がる。', links: ['core', 'tlink', 'clr', 'relay'], ev: 'doc', note: '三次 190/3 V は製品ページ。Y－開放Δ結線は利昌 PN241。配置（中に描いた）は模式。' },
    gnd: { name: '一次接地側端子（E）と接地', role: '3台の一次接地側を結んで大地へ。これで一次が Y 結線・中性点接地になる。', trouble: '外れると、地絡しても三次に零相電圧が出ない。E 端子が高い電圧になる。', links: ['prim', 'foot'], ev: 'doc', note: '「EVTの一次接地側端子は使用時に必ず接地」（三菱カタログ）。配線の形は模式。' },
    hv: { name: '高圧母線（U・V・W）', role: '主回路の3相。EVT の一次端子がそれぞれの相につながる。', links: ['bush', 'flt', 'sgd'], ev: 'simp', note: '場面の説明用。' },
    flt: { name: '地絡した所（例）', role: 'がいしの破損や樹木の接触などで、高圧の1相が大地とつながった所。', links: ['hv'], ev: 'simp', note: '場面の説明用。抵抗地絡の電圧は例。' },
    sgd: { name: '短絡接地器具', role: '停電作業のとき、高圧の3相を短絡して接地する器具。', touch: '付けたまま三次から電圧を入れると、EVT が短絡された形になり、試験器から大きな電流が流れる。', links: ['hv'], ev: 'simp', note: '場面の説明用。' },
    meter: { name: '電圧計・UVR・OVR（例）', role: '二次の線間 110V を受ける。', links: ['sec'], ev: 'simp', note: '場面の説明用。' },
    tlink: { name: '試験端子（切り離す所）', role: '三次と継電器のあいだを切り離して、継電器側に試験電圧を入れるための端子。', trouble: '試験のあと開いたままにすると、地絡しても OVGR に零相電圧が入らない。', links: ['ter', 'clr', 'relay', 'test'], ev: 'simp', note: '位置と形は盤によって異なり、模式。ここでは CLR と継電器の手前に描いた。' },
    clr: { name: '制限抵抗（CLR）', role: '三次の開いた両端のあいだにつなぐ抵抗。鉄共振などの異常を防ぐ。', touch: '地絡すると零相電圧がかかり、電流が流れる。', links: ['ter', 'relay', 'tlink'], ev: 'doc', note: '開放Δに制限抵抗を接続して鉄共振などを防ぐ（利昌 PN241）。抵抗値・形・つなぐ位置は機種と盤によるので模式。' },
    relay: { name: 'OVGR・DGR（例）', role: '三次の零相電圧（V₀）を受けて地絡を判定する。DGR はこれに ZCT の零相電流を組み合わせる。', links: ['ter', 'clr', 'tlink'], ev: 'simp', note: '3G は地絡継電器用（三菱カタログ）。整定値は設備による。場面の説明用。' },
    test: { name: '試験器', role: '保護継電器試験器。零相電圧の代わりの電圧（ここでは 190V）を出す。', links: ['tlink', 'relay'], ev: 'simp', note: '場面の説明用。実際の結線は継電器と試験器の取扱説明書による。' }
  };
  function P(part, mat, x) { var o = { part: part }; if (mat) o.mat = mat; for (var k in x || {}) o[k] = x[k]; return o; }

  /* ---------- 状態から読み取る値（E0 = 3,810V を 1 とする） ---------- */
  function D(s) {
    var k = s.fk || 0, live = !!s.live, bf = s.test === 1 && !live, iso = s.test === 2 && !live, eg = s.eg !== false, r = Math.sqrt(1 + k + k * k), z = { U: 0, V: 0, W: 0 }, one = { U: 1, V: 1, W: 1 };
    var o = { k: k, live: live, bf: bf, iso: iso, eg: eg, g: z, w: z, v0: 0, eT: 0, open: iso || !!s.topen, c: 'off' };
    if (live) { o.g = { U: 1 - k, V: r, W: r }; o.w = eg ? o.g : one; o.v0 = eg ? 190 * k : 0; o.eT = eg ? 0 : k * E0; o.c = k <= 0 ? 'norm' : !eg ? 'noE' : k >= 1 ? 'full' : 'res'; }
    else if (bf) { o.g = s.sgnd ? z : one; o.w = o.g; o.v0 = s.sgnd ? 0 : 190; o.c = s.sgnd ? 'bfsc' : 'bf'; }
    else if (iso) o.c = 'iso';
    o.rin = iso ? 190 : o.open ? 0 : o.v0;
    o.clrI = s.clr !== false && o.rin > 0;
    return o;
  }
  function phTxt(d) { return { off: '0 V', norm: '3相とも 約3,810 V', full: '0 / 約6,600 / 約6,600 V', res: 'U 下がる・V/W 上がる', noE: d.k >= 1 ? '0 / 約6,600 / 約6,600 V' : 'U 下がる・V/W 上がる', bf: '3相とも 約3,810 V（同じ向き）', bfsc: '0 V（短絡接地）', iso: '0 V' }[d.c]; }
  function v0Txt(d) { return d.iso ? '切り離し（継電器側に 190 V）' : d.c === 'bf' ? '190 V（試験器）' : d.c === 'bfsc' ? 'ほぼ 0 V（短絡）' : d.v0 >= 189 ? '約190 V' : d.v0 > 0 ? '約' + Math.round(d.v0) + ' V（例）' : '0 V'; }
  function vk(g) { return g > 1.5 ? 0.85 : g > 0.05 ? 0.5 : 0; }
  function tint(m, st, mode) {
    if (mode !== 'op' || !m.cond) return null;
    var d = D(st), c = m.cond, ph = c.slice(1), k = 0;
    if (c.charAt(0) === 'b') k = vk(d.g[ph]); else if (c.charAt(0) === 'p') k = vk(d.w[ph]);
    else if ((c.charAt(0) === 's' || c.charAt(0) === 't') && d.w[ph] !== undefined) k = d.w[ph] > 0.05 ? 0.3 : 0;
    else if (c === 'e') k = d.eT > 0 ? 0.8 : 0; else if (c === 'td') k = d.v0 > 0 || d.c === 'bf' ? 0.5 : 0; else if (c === 'tr') k = d.rin > 0 ? 0.45 : 0;
    return k ? { c: [240, 153, 123], k: k } : null;
  }
  function T(ph, k) { return [X[ph] + TX[k], TB, TZ + 0.04]; }

  function unit(G, ph) {
    var x = X[ph], S = { shell: true, shellAlpha: 0.12, solid: true }, M = function (p, m, o) { return P(p, m, Object.assign({ layer: 'int' }, o)); };
    G.fix('unit' + ph, function (g) {
      g.box(1.0, 0.06, 0.9, x, 0.03, 0, BASE, P('foot', 'steel'), 0.01);
      [-0.4, 0.4].forEach(function (q) { g.bolt(0.035, 0.06, x + q, 0.06, 0.36, 'y', P('foot', 'silver')); g.bolt(0.035, 0.06, x + q, 0.06, -0.36, 'y', P('foot', 'silver')); });
      g.box(0.9, 0.92, 0.78, x, 0.52, 0, MOLD, P('body', 'epoxy', S), 0.08);
      [0.2, 0.84].forEach(function (y) { g.box(0.94, 0.035, 0.82, x, y, 0, 0x37424a, P('body', 'epoxy', S), 0.015); });
      g.lathe([[0, 0], [0.34, 0], [0.33, 0.05], [0.22, 0.13], [0.12, 0.17], [0, 0.17]], x, 0.97, 0, MOLD2, P('body', 'epoxy', S), { seg: 36 });
      g.ins(0.085, 0.165, 0.44, 4, x, 1.36, 0, MOLD2, P('bush', 'epoxy', { cond: 'b' + ph }), { seg: 32 });
      g.cyl(0.07, 0.1, x, 1.62, 0, SV, 'y', P('bush', 'silver', { cond: 'b' + ph })); g.bolt(0.03, 0.08, x, 1.67, 0, 'y', P('bush', 'silver', { cond: 'b' + ph }));
      /* 低圧端子台（模式） */
      g.box(0.78, 0.22, 0.08, x, TB, 0.41, 0x2a2e33, P('term', 'plastic'), 0.02);
      [-0.225, -0.075, 0.075, 0.225].forEach(function (q) { g.box(0.015, 0.2, 0.06, x + q, TB, 0.45, 0x2a2e33, P('term', 'plastic'), 0.004); });
      g.decal(0.78, 0.07, x, TB + 0.16, 0.392, { t: 'E    二次    三次', fg: '#dfe6ea', px: 50, fs: 0.8 }, P('term'));
      g.decal(0.5, 0.3, x, 0.66, 0.392, { id: 'evtNP', px: 200, bg: '#e4e6e3', draw: function (c, w, h, F) { c.fillStyle = '#1b2733'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 ' + h * 0.13 + 'px ' + F; c.fillText('接地形計器用変圧器', w / 2, h * 0.14); c.fillRect(w * 0.05, h * 0.26, w * 0.9, 2); c.font = '600 ' + h * 0.11 + 'px ' + F; c.textAlign = 'left'; ['一次 6600/√3 V', '二次 110/√3 V', '三次 190/3 V　1P/3G'].forEach(function (t, i) { c.fillText(t, w * 0.07, h * (0.4 + i * 0.17)); }); c.fillStyle = '#6b7885'; c.font = '500 ' + h * 0.08 + 'px ' + F; c.fillText('（学習用の模型）', w * 0.5, h * 0.9); } }, P('plate', null, { modes: ['ext', 'exp'] }));
      g.decal(0.24, 0.1, x - 0.28, 0.95, 0.392, { t: ph + ' 相', fg: '#dfe6ea', px: 50, fs: 0.85 }, P('body'));
      /* 内部（模式）：日の字の鉄心に、内から二次・三次・一次 */
      g.plate({ b: [0, CY, 0.66, 0.72, 0.01] }, [{ b: [-0.17, CY, 0.2, 0.52, 0.005] }, { b: [0.17, CY, 0.2, 0.52, 0.005] }], 0.26, x, 0, 0, 0x7d8085, M('core', 'core', { solid: true }));
      g.plate({ b: [0, 0, 0.2, 0.34, 0.03] }, [{ b: [0, 0, 0.15, 0.29, 0.015] }], 0.44, x, CY, 0, SEC, M('sec', 'plastic', { solid: true, cond: 's' + ph }), { axis: 'y' });
      g.plate({ b: [0, 0, 0.255, 0.4, 0.04] }, [{ b: [0, 0, 0.215, 0.36, 0.025] }], 0.46, x, CY, 0, TER, M('ter', 'plastic', { solid: true, cond: 't' + ph }), { axis: 'y' });
      g.plate({ b: [0, 0, 0.33, 0.5, 0.06] }, [{ b: [0, 0, 0.275, 0.44, 0.04] }], 0.48, x, CY, 0, CU, M('prim', 'coil', { shell: true, shellAlpha: 0.32, solid: true, cond: 'p' + ph }), { axis: 'y' });
      g.tube([[x - 0.05, CY + 0.24, -0.08], [x - 0.03, 1.0, -0.04], [x, 1.32, 0]], 0.018, CU, M('prim', 'cu', { cond: 'b' + ph }), { sides: 6 });
      g.tube([[x + 0.12, CY - 0.24, 0.1], [x - 0.2, 0.36, 0.3], [x + TX.e, TB, 0.4]], 0.016, CU, M('prim', 'cu', { cond: 'e' }), { sides: 6 });
      [['s1', 0.0, SEC, 'sec'], ['s2', 0.03, SEC, 'sec'], ['t1', 0.08, 0x993c1d, 'ter'], ['t2', 0.11, 0x993c1d, 'ter']].forEach(function (q) { g.tube([[x + q[1] - 0.04, CY - 0.23, 0.08], [x + (TX[q[0]] + q[1]) / 2, 0.38, 0.3], [x + TX[q[0]], TB, 0.4]], 0.014, q[2], M(q[3], 'cable', { cond: (q[3] === 'sec' ? 's' : 't') + ph }), { sides: 6 }); });
    });
    Object.keys(TX).forEach(function (k) { var c = k === 'e' ? 'e' : (k.charAt(0) === 's' ? 's' : 't') + ph; G.bolt(0.03, 0.07, x + TX[k], TB, 0.45, 'z', P('term', 'silver', { cond: c })); });
  }

  function build(G, st, mode) {
    PH.forEach(function (ph) { unit(G, ph); });
    if (mode !== 'op') return;
    var d = D(st), I = function (p, m, o) { return P(p, m, Object.assign({ layer: 'int' }, o)); };
    /* 高圧母線と一次端子へのつなぎ */
    G.fix('bus', function (g) {
      PH.forEach(function (ph) { g.rod([-2.6, HVY[ph], HZ], [2.6, HVY[ph], HZ], 0.04, CU, P('hv', 'cu', { cond: 'b' + ph })); g.tube([[X[ph], 1.69, 0], [X[ph], HVY[ph] - 0.25, -0.12], [X[ph], HVY[ph], HZ]], 0.03, 0x33383d, P('bush', 'rubber', { cond: 'b' + ph }), { sides: 8 }); g.decal(0.2, 0.16, -2.75, HVY[ph], HZ, { t: ph, fg: '#203b50', px: 50, fs: 0.9, bg: '#f2f5f7' }, P('hv')); });
      [-2.5, 2.5].forEach(function (x) { g.ins(0.05, 0.1, 0.5, 3, x, 2.95, HZ, 0xe9e9e4, P('hv', 'ceramic')); });
    });
    /* 地絡した所 */
    if (d.k > 0) {
      var fx = -2.25, top = [fx, HVY.U, HZ], gnd = [fx - 0.25, 0.02, HZ];
      if (d.k >= 1) G.tube([top, [fx - 0.1, 1.9, HZ + 0.05], [fx + 0.05, 1.3, HZ - 0.05], [fx - 0.15, 0.7, HZ], gnd], 0.035, 0x2c2c2a, P('flt', 'rubber'), { sides: 8 });
      else { G.tube([[fx - 0.5, 0.02, HZ + 0.2], [fx - 0.45, 1.2, HZ + 0.1], [fx - 0.3, 2.1, HZ], [fx - 0.02, HVY.U + 0.05, HZ]], 0.06, 0x6b4a2b, P('flt', 'paper'), { sides: 8 }); G.tube([[fx - 0.3, 2.1, HZ], [fx - 0.55, 2.4, HZ + 0.15]], 0.03, 0x6b4a2b, P('flt', 'paper'), { sides: 6 }); }
      if (d.live) G.tube([[fx, HVY.U - 0.02, HZ], [fx - 0.06, HVY.U - 0.12, HZ + 0.04], [fx + 0.03, HVY.U - 0.22, HZ - 0.03], [fx - 0.02, HVY.U - 0.32, HZ]], 0.02 + 0.03 * d.k, 0xb38cff, P('flt', 'arc', { nopick: true }), { n: 4, sides: 6 });
      G.box(0.4, 0.04, 0.4, fx - 0.25, 0.02, HZ, GN, P('flt', 'cu'));
    }
    /* 短絡接地器具 */
    if (st.sgnd) { PH.forEach(function (ph) { G.rod([1.95, HVY[ph], HZ], [1.95, HVY[ph] - 0.18, HZ + 0.1], 0.03, 0xf2c230, P('sgd', 'plastic')); }); G.tube([[1.95, HVY.W - 0.18, HZ + 0.1], [1.95, HVY.U - 0.18, HZ + 0.1], [2.1, 1.5, HZ + 0.2], [2.2, 0.02, HZ + 0.3]], 0.025, GN, P('sgd', 'cable'), { sides: 8 }); }
    /* 一次接地側（E）：3台を結んで接地 */
    PH.forEach(function (ph) { var e = T(ph, 'e'); G.tube([e, [e[0], 0.15, 0.62], [e[0] - 0.05, 0.12, 0.75]], 0.024, GN, P('gnd', 'cable', { cond: 'e' }), { sides: 7 }); });
    G.tube([[X.W + TX.e - 0.05, 0.12, 0.75], [GX, 0.12, 0.75]], 0.024, GN, P('gnd', 'cable', { cond: 'e' }), { smooth: false, sides: 7 });
    if (st.eg !== false) G.tube([[GX, 0.12, 0.75], [GX - 0.15, 0.03, 0.75]], 0.024, GN, P('gnd', 'cable'), { smooth: false, sides: 7 });
    else G.tube([[GX, 0.12, 0.75], [GX - 0.06, 0.15, 0.9]], 0.024, GN, P('gnd', 'cable', { cond: 'e' }), { smooth: false, sides: 7 });
    G.fix('earth', function (g) { [0.3, 0.2, 0.1].forEach(function (w, i) { g.box(w, 0.02, 0.03, GX - 0.15, 0.02 - i * 0.0, 0.75 + i * 0.05, GN, P('gnd', 'cu')); }); });
    /* 二次：Y結線（s2 を結んで o）、s1 を計器へ */
    var s2 = PH.map(function (ph) { return T(ph, 's2'); });
    G.tube([s2[0], [s2[0][0], 0.42, 0.7], [s2[2][0], 0.42, 0.7], s2[2]], 0.02, 0x0f6e56, P('sec', 'cable'), { smooth: false, sides: 6 });
    G.tube([s2[1], [s2[1][0], 0.42, 0.7]], 0.02, 0x0f6e56, P('sec', 'cable'), { smooth: false, sides: 6 });
    PH.forEach(function (ph, i) { var p = T(ph, 's1'); G.tube([p, [p[0], 0.5 + i * 0.07, 0.85], [MT[0] + 0.3, 0.5 + i * 0.07, 0.85]], 0.02, 0x0f6e56, P('sec', 'cable', { cond: 's' + ph }), { smooth: false, sides: 6 }); });
    G.box(0.6, 0.62, 0.32, MT[0], MT[1], MT[2], 0xdfe6ea, P('meter', 'paint'), 0.05);
    var lv = d.live ? '110 V' : '0 V';
    G.decal(0.5, 0.2, MT[0], MT[1] + 0.12, MT[2] + 0.161, { t: '線間 ' + lv, fg: d.live ? '#9ff2b5' : '#ff8a7a', bg: '#15181b', px: 70, fs: 0.75 }, P('meter'));
    G.decal(0.5, 0.12, MT[0], MT[1] - 0.12, MT[2] + 0.161, { t: '電圧計・UVR', fg: '#203b50', px: 60, fs: 0.8 }, P('meter'));
    /* 三次：直列（オープンデルタ）。U.t2→V.t1、V.t2→W.t1。両端 U.t1・W.t2 を試験端子・CLR・継電器へ */
    [['U', 'V'], ['V', 'W']].forEach(function (q) { var a = T(q[0], 't2'), b = T(q[1], 't1'); G.tube([a, [a[0], 0.2, 0.95], [b[0], 0.2, 0.95], b], 0.022, TER, P('ter', 'cable'), { smooth: false, sides: 6 }); });
    var A = T('U', 't1'), B = T('W', 't2'), ya = 0.08, yb = 0.24, xL = TL[0] - 0.14, xR = TL[0] + 0.14, zz = TL[1];
    G.tube([A, [A[0], ya, 0.62], [A[0], ya, zz], [xL, ya, zz]], 0.022, TER, P('ter', 'cable', { cond: 'td' }), { smooth: false, sides: 6 });
    G.tube([B, [B[0], yb, 0.62], [B[0], yb, zz], [xL, yb, zz]], 0.022, TER, P('ter', 'cable', { cond: 'td' }), { smooth: false, sides: 6 });
    G.box(0.36, 0.34, 0.2, TL[0], 0.16, zz - 0.06, 0x2a2e33, P('tlink', 'plastic'), 0.02);
    [ya, yb].forEach(function (y) {
      if (d.open) G.at(xL, y + 0.03, zz + 0.06, function () { G.box(0.28, 0.04, 0.05, 0.14, 0, 0, SV, P('tlink', 'silver')); }, { rz: 0.9 });
      else G.box(0.3, 0.04, 0.05, TL[0], y + 0.03, zz + 0.06, SV, P('tlink', 'silver', { cond: 'td' }));
      G.bolt(0.025, 0.05, xL, y, zz + 0.05, 'z', P('tlink', 'silver')); G.bolt(0.025, 0.05, xR, y, zz + 0.05, 'z', P('tlink', 'silver'));
      G.tube([[xR, y, zz], [CL[0] - 0.35, y, zz], [CL[0] - 0.35, CL[1], CL[2]]], 0.022, TER, P('relay', 'cable', { cond: 'tr' }), { smooth: false, sides: 6 });
    });
    if (st.clr !== false) { G.box(0.5, 0.22, 0.22, CL[0], CL[1], CL[2], 0xf3e3c4, P('clr', 'ceramic'), 0.04); for (var i = 0; i < 6; i++) G.box(0.025, 0.24, 0.24, CL[0] - 0.18 + i * 0.072, CL[1], CL[2], 0xc9874a, P('clr', 'cu'), 0.005); G.decal(0.4, 0.1, CL[0], CL[1] + 0.03, CL[2] + 0.121, { t: 'CLR', fg: '#712b13', px: 50, fs: 0.8 }, P('clr')); G.rod([CL[0] - 0.35, CL[1], CL[2]], [CL[0] - 0.25, CL[1], CL[2]], 0.02, TER, P('clr', 'cable', { cond: 'tr' })); }
    G.tube([[CL[0] - 0.35, CL[1] + 0.08, CL[2]], [CL[0] - 0.35, RY[1] - 0.1, RY[2]], [RY[0] - 0.32, RY[1] - 0.1, RY[2]]], 0.02, TER, P('relay', 'cable', { cond: 'tr' }), { smooth: false, sides: 6 });
    G.box(0.62, 0.48, 0.3, RY[0], RY[1], RY[2], 0xdfe6ea, P('relay', 'paint'), 0.05);
    G.decal(0.5, 0.13, RY[0], RY[1] + 0.12, RY[2] + 0.151, { t: 'OVGR', fg: '#203b50', px: 60, fs: 0.85 }, P('relay'));
    var act = d.rin > 0; G.cyl(0.06, 0.05, RY[0], RY[1] - 0.08, RY[2] + 0.16, act ? 0xff4a3a : 0x7a4a44, 'z', P('relay', act ? 'glow' : 'plastic', { emit: act ? 2 : 0 }));
    /* 試験器 */
    if (st.test) {
      var xs = st.test === 2 ? xR + 0.06 : xL - 0.06;
      G.box(0.7, 0.42, 0.36, TS[0], TS[1], TS[2], 0xf4e2d9, P('test', 'paint'), 0.05);
      G.decal(0.6, 0.2, TS[0], TS[1] + 0.04, TS[2] + 0.181, { lines: ['試験器', '190 V'], fg: '#712b13', px: 90, fs: 0.7 }, P('test'));
      [ya, yb].forEach(function (y, i) { G.tube([[TS[0] - 0.2 + i * 0.4, TS[1] - 0.21, TS[2]], [xs + (i ? 0.05 : -0.05), 0.9, zz + 0.3], [xs, y + 0.05, zz + 0.12]], 0.02, i ? BLK : 0xd8402c, P('test', 'cable', { cond: st.test === 2 ? 'tr' : 'td' }), { sides: 6 }); });
    }
    /* 磁束（各台）：太さで大きさ */
    PH.forEach(function (ph) { var f = d.w[ph], x = X[ph]; if (f > 0.02) [-1, 1].forEach(function (s) { G.flux([[x, CY - 0.2, 0.15], [x, CY + 0.2, 0.15], [x + 0.3 * s, CY + 0.33, 0.15], [x + 0.3 * s, CY - 0.33, 0.15]], { speed: 0.4, w: 0.6 + 1.3 * f, m: I('core') }); }); });
    /* 電流 */
    if (d.live && d.k > 0) G.flow([[-2.25, HVY.U, HZ], [-2.35, 1.9, HZ], [-2.3, 1.0, HZ], [-2.5, 0.02, HZ]], { ac: true, col: 'bad', n: 12, m: P('flt') });
    var loopL = [A, [A[0], ya, 0.62], [A[0], ya, zz], [xL, ya, zz], [xR, ya, zz], [CL[0] - 0.35, ya, zz], [CL[0] - 0.25, CL[1], CL[2]], [CL[0] + 0.25, CL[1], CL[2]], [CL[0] - 0.35, yb, zz], [xR, yb, zz], [xL, yb, zz], [B[0], yb, zz], [B[0], yb, 0.62], B];
    if (d.clrI && !d.iso && !d.bf) G.flow(loopL, { ac: true, n: 18, m: P('clr') });
    if (d.bf) G.flow([[TS[0] - 0.2, TS[1] - 0.21, TS[2]], [xL - 0.11, 0.9, zz + 0.3], [xL - 0.06, ya + 0.05, zz + 0.12], [A[0], ya, zz], [A[0], ya, 0.62], A].concat([[X.U + TX.t2, TB, TZ + 0.04], [X.U + TX.t2, 0.2, 0.95], [X.V + TX.t1, 0.2, 0.95], [X.V + TX.t2, 0.2, 0.95], [X.W + TX.t1, 0.2, 0.95], B, [B[0], yb, 0.62], [B[0], yb, zz], [xL - 0.06, yb + 0.05, zz + 0.12], [xL - 0.01, 0.9, zz + 0.3], [TS[0] + 0.2, TS[1] - 0.21, TS[2]]]), { ac: true, col: d.c === 'bfsc' ? 'bad' : 'cur', n: 30, m: P('test') });
    if (d.iso) G.flow([[TS[0] - 0.2, TS[1] - 0.21, TS[2]], [xR + 0.01, 0.9, zz + 0.3], [xR + 0.06, ya + 0.05, zz + 0.12], [CL[0] - 0.35, ya, zz], [CL[0] - 0.25, CL[1], CL[2]], [CL[0] + 0.25, CL[1], CL[2]], [CL[0] - 0.35, yb, zz], [xR + 0.06, yb + 0.05, zz + 0.12], [xR + 0.11, 0.9, zz + 0.3], [TS[0] + 0.2, TS[1] - 0.21, TS[2]]], { ac: true, n: 16, m: P('test') });
  }

  function explode(part, m) {
    var c = m.cond || '', ph = m.ph || (/[UVW]$/.test(c) ? c.slice(-1) : ''), s = 0;
    var E = { bush: [0, 0.9, 0], plate: [0, 0.1, 1.2], term: [0, -0.15, 1.3], foot: [0, -0.6, 0], body: [0, 0, -1.4], core: [0, 0, 0], sec: [0, 0, 0.55], ter: [0, 0, 1.0], prim: [0, 0, 1.5], gnd: [0, -0.15, 1.5] };
    void ph; void s;
    return E[part] || [0, 0, 0];
  }
  var labels = [
    { part: 'bush', t: '一次端子', p: [X.U, 1.7, 0] }, { part: 'body', t: 'モールド本体（1台で1相）', p: [X.V, 1.0, 0.4] }, { part: 'plate', t: '銘板', p: [X.W, 0.66, 0.4] }, { part: 'term', t: 'E・二次・三次の端子', p: [X.W, TB, 0.45] }, { part: 'foot', t: '取付台', p: [X.U, 0.05, 0.45] },
    { part: 'core', t: '鉄心', p: [X.U + 0.3, CY + 0.3, 0.13], layer: 'int' }, { part: 'prim', t: '一次（外側）', p: [X.U - 0.15, CY, 0.25], layer: 'int' }, { part: 'ter', t: '三次（中）', p: [X.V - 0.12, CY - 0.15, 0.2], layer: 'int' }, { part: 'sec', t: '二次（内側）', p: [X.W + 0.1, CY, 0.17], layer: 'int' },
    { part: 'hv', t: '高圧母線', p: [0, HVY.W, HZ], layer: 'int' }, { part: 'gnd', t: 'E を接地', p: [GX, 0.12, 0.75], layer: 'int' }, { part: 'meter', t: '二次 → 計器・UVR', p: MT, layer: 'int' }, { part: 'tlink', t: '試験端子', p: [TL[0], 0.16, TL[1]], layer: 'int' }, { part: 'clr', t: '制限抵抗 CLR', p: CL, layer: 'int' }, { part: 'relay', t: 'OVGR', p: RY, layer: 'int' },
    { t: '三次の開いた所：0 V', p: [0.2, 0.08, TL[1]], layer: 'int', always: true, modes: ['op'], when: function (s) { var d = D(s); return (d.c === 'norm' || d.c === 'noE') && !d.open; } },
    { t: '三次の開いた所：約190 V', p: [0.2, 0.08, TL[1]], hot: true, layer: 'int', modes: ['op'], when: function (s) { return D(s).c === 'full'; } },
    { t: '三次の開いた所：約76 V（例）', p: [0.2, 0.08, TL[1]], hot: true, layer: 'int', modes: ['op'], when: function (s) { return D(s).c === 'res'; } },
    { t: 'U相が地絡', p: [-2.3, 1.6, HZ], hot: true, layer: 'int', modes: ['op'], when: function (s) { return s.live && (s.fk || 0) > 0; } },
    { t: 'V・W 相は対地 約6,600 V', p: [1.6, HVY.W + 0.12, HZ], hot: true, layer: 'int', modes: ['op'], when: function (s) { var d = D(s); return d.live && d.k >= 1; } },
    { t: '高圧の3相に対地 約3,810 V', p: [0.6, HVY.W + 0.12, HZ], hot: true, layer: 'int', modes: ['op'], when: function (s) { return D(s).c === 'bf'; } },
    { t: '試験器から大きな電流', p: [TS[0], TS[1] + 0.25, TS[2]], hot: true, layer: 'int', modes: ['op'], when: function (s) { return D(s).c === 'bfsc'; } },
    { t: 'E の接地が外れている', p: [GX - 0.06, 0.15, 0.9], hot: true, layer: 'int', modes: ['op'], when: function (s) { return s.eg === false; } },
    { t: 'E 端子が高い電圧に', p: [X.U + TX.e, TB, 0.5], hot: true, layer: 'int', modes: ['op'], when: function (s) { return D(s).eT > 0; } },
    { t: '試験端子が開いている', p: [TL[0], 0.36, TL[1]], hot: true, layer: 'int', modes: ['op'], when: function (s) { return !!s.topen && !(s.test === 2); } },
    { t: 'ここで切り離した', p: [TL[0], 0.36, TL[1]], layer: 'int', always: true, modes: ['op'], when: function (s) { return D(s).iso; } },
    { t: '制限抵抗がない', p: CL, hot: true, layer: 'int', modes: ['op'], when: function (s) { return s.clr === false; } }
  ];

  /* ================= いじる ================= */
  function Seq(L) { var s = [], V = Object.assign({}, L); return { L: V, list: s, add: function (e) { if (Array.isArray(e)) e.forEach(this.add, this); else { if (e.st) Object.assign(V, e.st); s.push(e); } return this; } }; }
  function faultSteps(q) {
    var V = q.L, full = (V.fk || 0) >= 1;
    if (V.eg === false) {
      q.add({ t: '一次の中性点が浮いていて、3台とも約3,810V のまま', p: 'prim', s: 'warn' });
      q.add({ t: '三次に零相電圧が出ない。OVGR に入らない', p: 'ter', s: 'ng' });
      q.add({ t: full ? 'E 端子の対地電圧が約3,810V に上がる' : 'E 端子の対地電圧が上がる', p: 'gnd', s: 'ng' });
      return 'noE';
    }
    q.add({ t: full ? 'U の台の一次は 0V、V・W の台は約6,600V' : 'U の台の電圧が下がり、V・W の台は上がる', p: 'prim', s: 'warn' });
    q.add({ t: full ? '三次の開いた所に約190V（零相電圧）' : '三次の開いた所に零相電圧（例 約76V）', p: 'ter', s: 'warn' });
    if (V.topen) { q.add({ t: '試験端子が開いたままで、継電器側に届かない', p: 'tlink', s: 'ng' }); return 'open'; }
    q.add(V.clr !== false ? { t: '制限抵抗（CLR）に電流が流れる', p: 'clr' } : { t: '制限抵抗がないので、開いた所はほぼ無負荷', p: 'clr', s: 'warn' });
    q.add({ t: 'OVGR に零相電圧が入り、整定値と比べて判定する', p: 'relay', s: 'warn' });
    q.add({ t: '二次の線間は 110V のまま', p: 'meter' });
    return full ? 'full' : 'res';
  }
  function fOut(k, q) {
    var V = q.L, nc = V.clr === false ? '制限抵抗がないので、鉄共振などの異常のおそれもある（利昌 PN241）。' : '';
    var o = {
      full: { s: 'warn', t: 'U相の完全地絡', x: '三次の開いた所に零相電圧（完全地絡で約190V）が出て、OVGR が整定値と比べて判定する。二次の線間は 110V のままなので、電圧計や UVR では地絡がわからない。', hz: '地絡のあいだ、V・W 相の対地電圧はふだんの√3倍（約6,600V）。' + nc },
      res: { s: 'warn', t: 'U相の抵抗地絡（例）', x: '零相電圧は、地絡抵抗と系統の対地静電容量で決まり、0〜190V のあいだ。ここでは完全地絡の4割（約76V）の例。対地電圧の値も条件で変わるので出さない。', hz: nc },
      noE: { s: 'ng', t: '地絡を検出できない', x: 'EVT の一次の中性点が大地から浮いているので、3台の一次は相電圧のまま。三次の開いた所は 0V で、OVGR は動かない。E 端子は系統の中性点と同じ電位になり、地絡のあいだは大地に対して高い電圧（完全地絡で約3,810V）になる。', hz: '一次接地側端子は、使用時に必ず接地する（三菱カタログ）。E 端子や低圧側の配線にふれない。' },
      open: { s: 'ng', t: '地絡なのに OVGR が動かない', x: '三次には零相電圧が出ているが、試験のあと試験端子を開いたままにしていたので、継電器側に届かない。CLR もつながっていない。', hz: '試験のあとは、試験端子のもどしを指さしで確かめる。' }
    }[k];
    return Object.assign({}, o, { seq: q.list });
  }
  function needOff(L, what) { return { s: 'warn', t: '受電中は' + what + 'しない', x: '先に「高圧母線を停電させる」。', seq: [{ t: '高圧母線が充電されている', p: 'hv', s: 'warn' }] }; }
  var ops = {
    init: { live: true, fk: 0, clr: true, eg: true, test: 0, sgnd: false, topen: false },
    hello: '橙色の名前か、下のボタンを押してください', about: 'はじめは「受電中・地絡なし」。地絡させたり、三次から電圧を入れたり、わざと接地や制限抵抗を外したりできます。',
    tries: [
      { t: '完全地絡すると？', ops: ['fault'] },
      { t: '抵抗地絡すると？', ops: ['rfault'] },
      { t: '地絡中の二次の電圧は？', ops: ['fault', 'msec'] },
      { t: '三次から190Vを入れると？', ops: ['live', 'back'] },
      { t: '短絡接地したまま三次から入れると？', ops: ['live', 'sgnd', 'back'] },
      { t: '正しい試験のしかた', ops: ['live', 'iso'] },
      { t: 'Eの接地が外れていたら？', ops: ['egf', 'fault'] },
      { t: '試験端子をもどし忘れたら？', ops: ['tlf', 'fault'] },
      { t: '制限抵抗を外すと？', ops: ['clrf', 'fault'] }
    ],
    read: function (s) {
      var d = D(s);
      return [['高圧母線', s.live ? '受電中' : '停電', s.live ? 'warn' : ''], ['地絡', d.k >= 1 ? 'U相 完全地絡' : d.k > 0 ? 'U相 抵抗地絡（例）' : 'なし', d.k > 0 ? 'on' : ''], ['対地 U/V/W', phTxt(d), d.c === 'full' || d.c === 'bf' || d.c === 'noE' && d.k > 0 ? 'on' : ''], ['二次 線間', d.live ? '110 V' : d.c === 'bf' ? 'ほぼ 0 V（3相同じ向き）' : '0 V'], ['三次の開いた所', v0Txt(d), d.v0 > 0 ? 'on' : ''], ['OVGR', d.rin > 0 ? '零相電圧が入る' : '入力なし', d.rin > 0 ? 'warn' : ''], ['制限抵抗', s.clr === false ? '外した' : 'あり', s.clr === false ? 'on' : ''], ['E の接地', s.eg === false ? (d.eT > 0 ? '外れ・E に高い電圧' : '外れている') : 'あり', s.eg === false ? 'on' : ''], ['試験端子', d.open ? '開' : '閉', s.topen && s.test !== 2 ? 'on' : '']];
    },
    list: [
      { id: 'live', g: '系統で起きる', t: function (L) { return L.live ? '高圧母線を停電させる' : '高圧母線を充電する'; }, tag: '高圧母線', part: 'hv', at: [0.8, HVY.W, HZ], do: function (L) {
        if (L.live) return { t: '停電した', x: '3台の EVT の電圧がなくなる。継電器の試験や作業は、検電してから。', seq: [{ t: '上位の開閉器を開き、高圧母線が停電する', p: 'hv', st: { live: false } }] };
        if (L.test) return { s: 'warn', t: '試験の結線をつないだままでは充電しない', x: '先に試験器を外して、試験端子をもどす。', seq: [{ t: '試験器がつながっている', p: 'test', s: 'warn' }] };
        if (L.sgnd) return { s: 'ng', t: '短絡接地器具を付けたままでは充電しない', x: '充電すると三相短絡・地絡になる。外してから。', seq: [{ t: '高圧の3相が短絡接地されている', p: 'sgd', s: 'ng' }] };
        var q = Seq(L); q.add({ t: '高圧母線を充電する', p: 'hv', st: { live: true }, d: 0.4 }); q.add({ t: '3台の一次に、それぞれ約3,810V（6600/√3）', p: 'prim' });
        if ((L.fk || 0) > 0) return fOut(faultSteps(q), q);
        q.add({ t: '三次は1台 63.3V ずつ。合計は 0V', p: 'ter' }); q.add({ t: '二次は線間 110V', p: 'meter' });
        return { t: '受電した', x: '三次の3台は 120°ずつずれているので、直列にした両端では打ち消しあって 0V。OVGR には何も入らない。', seq: q.list };
      } },
      { id: 'fault', g: '系統で起きる', bad: true, t: function (L) { return (L.fk || 0) > 0 ? '地絡を取り除く' : 'U相を完全地絡させる'; }, on: function (L) { return (L.fk || 0) > 0; }, part: 'flt', do: function (L) {
        if ((L.fk || 0) > 0) return { t: '地絡がなくなった', x: '3相の対地電圧はそろい、三次の開いた所は 0V にもどる。OVGR も復帰する。', seq: [{ t: '地絡した所を取り除く', p: 'flt', st: { fk: 0 } }] };
        var q = Seq(L); q.add({ t: 'U相が大地とつながる（完全地絡）', p: 'flt', s: 'ng', st: { fk: 1 }, d: 0.6 });
        if (!L.live) return { s: 'warn', t: '地絡した状態にした', x: 'いまは停電中。充電するとどうなるか試せる。', seq: q.list };
        return fOut(faultSteps(q), q);
      } },
      { id: 'rfault', g: '系統で起きる', bad: true, t: 'U相を抵抗地絡させる（例）', part: 'flt', show: function (L) { return !((L.fk || 0) > 0); }, do: function (L) {
        var q = Seq(L); q.add({ t: '木の枝などを通して、U相が大地とつながる', p: 'flt', s: 'warn', st: { fk: 0.4 }, d: 0.6 });
        if (!L.live) return { s: 'warn', t: '抵抗地絡した状態にした', x: 'いまは停電中。充電するとどうなるか試せる。', seq: q.list };
        return fOut(faultSteps(q), q);
      } },
      { id: 'msec', g: '測る', t: '二次の電圧を測る', tag: '二次を測る', part: 'meter', at: [MT[0], MT[1] + 0.4, MT[2]], do: function (L) {
        var d = D(L), sq = [{ t: '二次の線間と、各相と o のあいだを測る', p: 'meter' }];
        var o = { off: ['二次は 0V', '停電中。'], iso: ['二次は 0V', 'EVT には電圧がかかっていない。'], bfsc: ['二次もほぼ 0V', '高圧側が短絡接地されていて、EVT の電圧がつぶれている。'],
          norm: ['線間 110V、各相と o のあいだは約63.5V', 'ふつうの VT と同じ。'], noE: ['線間 110V、各相と o のあいだは約63.5V', 'E が浮いていると、地絡していても3台の一次は相電圧のまま。二次でも地絡はわからない。'],
          full: ['線間は 110V のまま', '各相と o のあいだは U が 0V、V・W が約110V に変わる。それでも線間（u–v・v–w・w–u）はどれも 110V のまま。だから電圧計や UVR では地絡がわからない。地絡は三次にだけはっきり表れる。'],
          res: ['線間は 110V のまま', '各相と o のあいだの電圧は不揃いになるが、線間は 110V のまま。'],
          bf: ['線間はほぼ 0V、各相と o のあいだは約63.5V', '三次から入れた電圧は3台に同じ向きにかかるので、二次の3相も同じ向き。線間は打ち消しあう。高圧側は3相とも対地 約3,810V。'] }[d.c];
        return { s: d.c === 'bf' ? 'ng' : 'ok', t: o[0], x: o[1], seq: sq };
      } },
      { id: 'mter', g: '測る', t: '三次の開いた所を測る', part: 'ter', do: function (L) {
        var d = D(L), t = d.iso ? 'EVT 側は 0V（切り離し中）' : d.c === 'bf' ? '190V（試験器の電圧）' : d.c === 'bfsc' ? 'ほぼ 0V（試験器の電圧がつぶれる）' : '三次の開いた所は ' + v0Txt(d).replace('（例）', '') + (d.c === 'res' ? '（例）' : '');
        var x = { norm: '3台の三次は 63.3V ずつだが、120°ずつずれているので打ち消しあう。', full: '完全地絡で約190V（190/3V × 3）。', res: '地絡抵抗と対地静電容量しだいで 0〜190V。ここでは例。', noE: 'E が浮いているので、地絡していても出ない。', off: '停電中。' }[d.c] || '';
        return { s: d.c === 'noE' && d.k > 0 ? 'ng' : 'ok', t: t, x: x, seq: [{ t: '三次の両端（試験端子の EVT 側）を測る', p: 'ter' }] };
      } },
      { id: 'sgnd', g: '停電して作業', t: function (L) { return L.sgnd ? '短絡接地器具を外す' : '高圧側に短絡接地器具を付ける'; }, on: function (L) { return !!L.sgnd; }, part: 'sgd', do: function (L) {
        if (L.live) return { s: 'ng', t: '充電中に付けない', x: '停電させて、検電してから付ける。', seq: [{ t: '高圧母線が充電されている', p: 'hv', s: 'ng' }] };
        if (L.test === 1) return { s: 'warn', t: '試験器から電圧が出ている', x: '先に三次の試験器を外す。', seq: [{ t: '三次から 190V が入っている', p: 'test', s: 'warn' }] };
        return L.sgnd ? { t: '短絡接地器具を外した', x: '充電の前に、外し忘れがないか確かめる。', seq: [{ t: '短絡接地器具を外す', p: 'sgd', st: { sgnd: false } }] } : { t: '短絡接地器具を付けた', x: '高圧の3相が短絡・接地された。この状態で三次から電圧を入れるとどうなるかも試せる。', seq: [{ t: '検電して、3相に短絡接地器具を付ける', p: 'sgd', st: { sgnd: true } }] };
      } },
      { id: 'iso', g: '継電器の試験', t: function (L) { return L.test === 2 ? '試験を終えて元にもどす' : 'EVTを切り離して継電器側に入れる'; }, tag: '試験端子', part: 'tlink', at: [TL[0], 0.45, TL[1]], do: function (L) {
        if (L.test === 2) return { t: '元にもどした', x: '試験端子をもどし忘れると、地絡しても OVGR に零相電圧が入らない。', seq: [{ t: '試験器を外し、試験端子をもどす', p: 'tlink', st: { test: 0, topen: false } }] };
        if (L.live) return needOff(L, '試験');
        if (L.test === 1) return { s: 'warn', t: '三次に試験器がつながっている', x: '先に「三次の試験器を外す」。', seq: [{ t: 'EVT 側に試験器がつながっている', p: 'test', s: 'warn' }] };
        return { t: '正しい試験のしかた', x: 'EVT の三次は開いたまま。高圧側は 0V のまま。', hz: '切り離す箇所・入れる端子・換算は、継電器と EVT の取扱説明書、展開接続図、社内手順で確かめる。この模型は CLR を継電器側に描いたので、試験器から CLR にも電流が流れる。コンデンサ形 ZPD の T-E から入れる場合は分圧なので昇圧しない（日記を参照）。', seq: [{ t: '試験端子で、三次と継電器のあいだを切り離す', p: 'tlink', st: { test: 2 } }, { t: '継電器側に、試験器から 190V を入れる', p: 'test' }, { t: 'EVT には電圧がかからず、高圧側へも上がらない', p: 'prim' }, { t: 'OVGR が整定値で動作するかを確かめる', p: 'relay' }] };
      } },
      { id: 'back', g: 'わざと危ないことをする', bad: true, t: function (L) { return L.test === 1 ? '三次の試験器を外す' : '三次から190Vを入れる（EVTつないだまま）'; }, on: function (L) { return L.test === 1; }, part: 'test', do: function (L) {
        if (L.test === 1) return { t: '試験器を外した', x: '高圧側の電圧もなくなった。', seq: [{ t: '試験器を外す', p: 'test', st: { test: 0 } }] };
        if (L.live) return needOff(L, '試験');
        if (L.test === 2) return { s: 'warn', t: 'いまは正しい試験中', x: '先に「試験を終えて元にもどす」。', seq: [{ t: '継電器側に試験器がつながっている', p: 'test', s: 'warn' }] };
        var q = Seq(L); q.add({ t: '三次の両端（EVT 側）に試験器をつなぎ、190V', p: 'test', s: 'warn', st: { test: 1 }, d: 0.4 });
        q.add({ t: '3台の三次に 63.3V ずつ、同じ向きにかかる', p: 'ter', s: 'warn' });
        q.add({ t: '変圧器は逆向きにも働き、巻数比で一次へ上がる', p: 'prim', s: 'ng' });
        if (L.sgnd) {
          q.add({ t: '高圧側が短絡接地されていて、一次はほぼ 0V', p: 'sgd', s: 'ng' });
          q.add({ t: '三次から見ると短絡。試験器から大きな電流', p: 'test', s: 'ng' });
          return { s: 'ng', t: '試験器から大きな電流が流れる', x: '高圧側の短絡接地器具を通して、EVT が短絡された形になる。電流の大きさは EVT の短絡インピーダンスで決まるので出さない。', hz: '試験器の過電流保護が動くか、EVT・試験リードを傷めるおそれ。試験は EVT を切り離して継電器側へ入れる。', seq: q.list };
        }
        q.add({ t: '高圧の3相すべてが、対地 約3,810V になる', p: 'hv', s: 'ng' });
        return { s: 'ng', t: '停電中の高圧側が充電された', x: '完全地絡時と同じ大きさの零相電圧になり、3相すべてが対地約3,810V（同じ向き）。入れた 190V のざっと20倍（3,810÷190）。一次 6600/√3V・三次 190/3V の定格比からの理論値。' + (L.eg === false ? 'E の接地が外れていても、高圧側が安全になるわけではない。' : ''), hz: '停電しているはずの高圧側で作業している人が、感電するおそれ。試験は EVT を切り離して継電器側へ入れる。', seq: q.list };
      } },
      { id: 'clrf', g: 'わざと故障させる', bad: true, t: function (L) { return L.clr !== false ? '制限抵抗を外す' : '制限抵抗をもどす'; }, on: function (L) { return L.clr === false; }, part: 'clr', do: function (L) {
        if (L.clr === false) return { t: '制限抵抗をもどした', x: '', seq: [{ t: '制限抵抗をつなぐ', p: 'clr', st: { clr: true } }] };
        return { s: 'warn', t: '制限抵抗を外した', x: '三次の開いた所がほぼ無負荷になる。系統の切替や地絡の発生・消滅などをきっかけに、鉄共振などの異常（大きな電圧や電流の振動）が起きるおそれがある（利昌 PN241）。この模型では、その起こり方は再現しない。', seq: [{ t: '三次の開いた所から、制限抵抗を外す', p: 'clr', s: 'warn', st: { clr: false } }] };
      } },
      { id: 'egf', g: 'わざと故障させる', bad: true, t: function (L) { return L.eg !== false ? '一次接地側 E の接地を外す' : 'E の接地をもどす'; }, on: function (L) { return L.eg === false; }, part: 'gnd', do: function (L) {
        var q = Seq(L), f = L.live && (L.fk || 0) > 0;
        if (L.eg === false) { q.add({ t: 'E の接地線をもどす', p: 'gnd', st: { eg: true } }); if (f) return fOut(faultSteps(q), q); return { t: 'E の接地をもどした', x: '一次が Y 結線・中性点接地にもどった。', seq: q.list }; }
        q.add({ t: '3台の E を結んだ線が、大地から外れる', p: 'gnd', s: 'warn', st: { eg: false } });
        if (f) { q.add({ t: '中性点が大地から浮く', p: 'gnd', s: 'ng' }); return fOut(faultSteps(q), q); }
        return { s: 'warn', t: '見た目はふだんと同じ', x: '地絡していないあいだは、3台とも相電圧で、三次も 0V。違いは地絡したときに出る。', seq: q.list };
      } },
      { id: 'tlf', g: 'わざと故障させる', bad: true, t: function (L) { return L.topen ? '試験端子をもどす' : '試験端子を開いたままにする'; }, on: function (L) { return !!L.topen; }, part: 'tlink', show: function (L) { return L.test !== 2; }, do: function (L) {
        var q = Seq(L);
        if (L.topen) { q.add({ t: '試験端子をもどす', p: 'tlink', st: { topen: false } }); if (L.live && (L.fk || 0) > 0) return fOut(faultSteps(q), q); return { t: '試験端子をもどした', x: '', seq: q.list }; }
        q.add({ t: '試験のあと、試験端子を開いたまま忘れる', p: 'tlink', s: 'warn', st: { topen: true } });
        if (L.live && (L.fk || 0) > 0 && L.eg !== false) { q.add({ t: '零相電圧が、継電器側に届かなくなる', p: 'relay', s: 'ng' }); return { s: 'ng', t: '地絡なのに OVGR が動かない', x: '三次には零相電圧が出ているが、継電器側に届かない。CLR もつながっていない。', seq: q.list }; }
        return { s: 'warn', t: '見た目では気づきにくい', x: 'ふだんは三次が 0V なので、何も変わらない。地絡したときに違いが出る。', seq: q.list };
      } }
    ]
  };

  /* ================= 順番に見る ================= */
  var base = JSON.parse(JSON.stringify(ops.init));
  var scenarios = [
    { name: 'ふだん（地絡なし）', steps: [
      { t: '3台の一次に、それぞれ約3,810 V', x: '一次は高圧の各相と大地のあいだ（Y結線・中性点接地）。1台あたり 6600/√3 ≒ 3,810 V がかかり、3台とも同じ大きさの磁束が回る（交流なので向きは入れかわる）。', s: 'ok', st: { live: true, fk: 0 } },
      { t: '二次は線間110 V、三次の合計は0 V', x: '二次（Y結線）は線間 110 V を計器・UVR へ。三次は1台 63.3 V（190/3 V）ずつだが、120°ずつずれているので、直列にした両端では足し合わせて 0 V。OVGR には何も入らない。', s: 'ok', st: {} }
    ] },
    { name: '完全地絡', steps: [
      { t: 'U相が完全地絡', x: 'U相は大地と同じ電位になり、U の EVT の一次は 0 V。V・W 相は対地の電圧が √3 倍の約 6,600 V に上がる。V・W の台の磁束が大きくなり、U の台は磁束が消える。', s: 'ng', st: { live: true, fk: 1 } },
      { t: '三次の開いた所に約190 V', x: '三次の三角形が閉じなくなり、開いた所に零相電圧（3V₀）が出る。完全地絡で約 190 V。制限抵抗（CLR）と OVGR・DGR に電圧がかかり、継電器が整定値と比べて判定する。', s: 'warn', st: {} },
      { t: '二次の線間は 110 V のまま', x: '各相と o のあいだは U が 0 V、V・W が約 110 V に変わるが、線間はどれも 110 V。電圧計や UVR では地絡がわからない。', s: 'ok', st: {}, hz: '電圧は完全地絡の理論値。途中の地絡（抵抗地絡）では 0〜190 V のあいだ。' }
    ] },
    { name: '抵抗地絡（例）', steps: [
      { t: '木の枝などを通して U相が地絡', x: '零相電圧は、地絡抵抗と系統の対地静電容量で決まる。ここでは完全地絡の4割（三次で約76 V）の例。U相の対地電圧は下がり、V・W 相は上がるが、値は条件で変わるので出さない。', s: 'warn', st: { live: true, fk: 0.4 } }
    ] },
    { name: '試験：三次から入れると', steps: [
      { t: '停電させて、継電器の試験をする', x: '高圧母線は停電。ここから三次側で OVGR の試験をする。', s: 'ok', st: { live: false, fk: 0, test: 0 } },
      { t: 'EVT をつないだまま、三次の両端に 190 V', x: '開いた端子に入れた 190 V は、3台の三次に 63.3 V ずつ「同じ向き」にかかる。変圧器は逆向きにも働くので、巻数比で一次へ上がる。完全地絡時と同じ大きさの零相電圧になり、3相すべてが対地約3,810 V（同じ向き）。', s: 'ng', st: { test: 1 }, hz: '入れた電圧のざっと20倍。停電中の高圧側が充電される。高圧側が短絡接地されていれば、逆に試験器から大電流が流れる。' },
      { t: '正しくは、EVT を切り離して継電器側へ入れる', x: '試験端子で三次と継電器・CLR のあいだを切り離し、継電器側に試験電圧を入れる。EVT には電圧がかからず、高圧側へ上がることもない。', s: 'ok', st: { test: 2 }, hz: '切り離す箇所・入れる端子・換算は、継電器と EVT の取扱説明書、展開接続図、社内手順で確かめる。コンデンサ形 ZPD の T-E から入れる場合は、分圧なので昇圧しない（日記の記事を参照）。' }
    ] },
    { name: 'Eの接地が外れていると', steps: [
      { t: 'E の接地線が外れている', x: '3台の一次の中性点が大地から浮いている。地絡していないあいだは、見た目も電圧もふだんと同じ。', s: 'warn', st: { live: true, fk: 0, eg: false } },
      { t: 'U相が完全地絡しても、三次は 0 V', x: '一次は相電圧のままなので、三次の開いた所に零相電圧が出ず、OVGR は動かない。E 端子は系統の中性点と同じ電位になり、大地に対して約3,810 V。', s: 'ng', st: { fk: 1 }, hz: '一次接地側端子は、使用時に必ず接地する（三菱カタログ）。' }
    ] }
  ];
  function stateList(st) { return ops.read(st).slice(0, 6).map(function (r) { return [r[0], r[1], r[2] === 'on']; }); }
  function svgUpdate(svg, st) {
    var q = function (id) { return svg.querySelector('#' + id); }, d = D(st), sh = function (id, v) { var e = q(id); if (e) e.style.display = v ? '' : 'none'; }, tx = function (id, t) { var e = q(id); if (e) e.textContent = t; };
    tx('ev-out', '三次の開いた所：' + v0Txt(d)); tx('ev-ph', '対地 U/V/W：' + phTxt(d)); tx('ev-sec', '二次 線間：' + (d.live ? '110 V（地絡しても変わらない）' : d.bf ? 'ほぼ 0 V' : '0 V'));
    PH.forEach(function (ph) { var w = d.w[ph]; tx('ev-p' + ph, w > 1.5 ? '約6,600' : w > 0.95 ? '約3,810' : w > 0.05 ? '変化' : '0'); });
    sh('ev-fault', d.k > 0); sh('ev-back', d.c === 'bf'); sh('ev-noE', st.eg === false); sh('ev-noclr', st.clr === false); sh('ev-open', d.open); sh('ev-sgd', !!st.sgnd);
    tx('ev-tst', st.test === 1 ? '試験器 190 V を EVT 側へ（危険）' : st.test === 2 ? '試験器 190 V を継電器側へ（正しい）' : '');
    var t = q('ev-tst'); if (t) t.setAttribute('fill', st.test === 1 ? '#b83a2b' : '#1d5b33');
    var o = q('ev-out'); if (o) o.setAttribute('fill', d.v0 > 0 || d.bf ? '#b83a2b' : '#203b50');
  }
  var M = {
    title: '接地形計器用変圧器 EVT', parts: parts,
    partOrder: ['bush', 'body', 'plate', 'term', 'foot', 'core', 'prim', 'sec', 'ter', 'gnd', 'hv', 'flt', 'sgd', 'meter', 'tlink', 'clr', 'relay', 'test'],
    initial: base, build: build, tint: tint, labels: labels, explode: explode, ops: ops, scenarios: scenarios, stateList: stateList, svg: '#evtWire', svgUpdate: svgUpdate,
    view: { yaw: -0.5, pitch: 0.28 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.08 }, side: { label: '横', yaw: -1.5, pitch: 0.1 }, top: { label: '上', yaw: 0, pitch: 1.25 }, term: { label: '端子台', yaw: -0.2, pitch: 0.2, zoom: 2.4, target: [X.W, 0.35, 0.4] }, cut: { label: '1台の断面', yaw: -0.25, pitch: 0.15, zoom: 2.2, target: [X.V, 0.65, 0], mode: 'int', cut: true } },
    modeView: { op: { yaw: -0.3, pitch: 0.3 }, exp: { yaw: -0.7, pitch: 0.3 } },
    banner: { ext: ['参考：東光高岳 GC-1（定格のみ）', '!外形・端子の並びは模式（資料で未確認）'], int: ['!鉄心・巻線・端子の配置は模式'], op: ['!電圧は完全地絡・定格比の理論値・まわりの回路は模式'], wire: [] }
  };
  if (typeof window !== 'undefined') { window.HV_MODELS = window.HV_MODELS || {}; window.HV_MODELS.evt = M; }
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})();
