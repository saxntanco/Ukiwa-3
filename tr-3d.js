/* 油入変圧器（参考：日立産機システム トップランナー油入変圧器 三相 6.6kV/210V 100kVA SOU-YDCR3、カタログ ST-147U 2018年3月）
   資料で確かめたこと：形式（75〜500kVA は SOU-YDCR3）、一次6,600V・二次210V、一次タップ電圧 F6750-R6600-F6450-F6300-6150、
   300kVA以下は外部操作タップ切換器がオプション（標準は内部で切り換える）、一次・二次端子ボルトと接地端子は標準、
   75kVA以上は排油弁・中身つり耳・高圧端子カバーが標準、100kVA の外形 X710・Y495・Z960mm、総質量445kg、油量91L。
   鉄心の材質と形、巻線の配置、タンクの放熱の形、結線は資料で確かめられていない（模式）。 1 = 約100mm */
(function () {
  'use strict';
  var PX = { U: -1.7, V: 0, W: 1.7 }, PH = ['U', 'V', 'W'];
  var TK = { x: 3.0, z: 1.65, y0: 0.45, y1: 6.6 };
  var CU = 0xc9874a, POR = 0x8d8f8a, STEEL = 0x7f8a90, PAPER = 0xd8c9a3;
  var YC = 3.2;                        /* 巻線の中心の高さ */
  var TAPS = ['F6750', 'R6600', 'F6450', 'F6300', '6150'];
  var parts = {
    tank: { name: 'タンク（波形の放熱面）', role: '鉄心・巻線と絶縁油を収める鋼板の箱。表面の波形のひだで、油の熱を外気へ逃がす。', trouble: '油漏れ・さび・変形・異常な音・においを点検で見る。', links: ['oil', 'base', 'gnd'], ev: 'unk', note: '外形 X710・Y495・Z960mm（100kVA、カタログ p.7）に比を合わせた。波形タンクか放熱器かは資料で確かめられておらず、一般的な波形で描いた。' },
    cover: { name: '上ぶた・中身つり耳', role: 'タンクを閉じるふた。中身（鉄心と巻線）をつり上げる金具が付く。', links: ['tank', 'hvb', 'lvb'], ev: 'doc', note: '中身つり耳は75kVA以上で標準（カタログ p.14）。形・位置は模式。' },
    hvb: { name: '一次端子（高圧ブッシング U・V・W）', role: '6.6kVの電線をつなぐ端子。磁器のひだで、タンク（接地）との沿面距離をかせぐ。', touch: '6.6kV の充電部。停電・検電・接地をしてから近づく。', trouble: 'ひび・汚れで沿面放電する。端子のゆるみは発熱の原因。', links: ['hvw', 'cover'], ev: 'simp', note: '一次端子ボルトは標準（カタログ p.14）。高圧端子カバーは75kVA以上で標準だが、図では外して描いた。並び・高さは模式。' },
    lvb: { name: '二次端子（低圧ブッシング u・v・w）', role: '210Vの負荷側をつなぐ端子。電流が大きいので太い銅帯でつなぐ。', trouble: '大電流が流れるので、ボルトのゆるみがそのまま発熱になる。サーモラベルで見る。', links: ['lvw', 'cover'], ev: 'simp', note: '二次端子ボルトは標準（カタログ p.14）。端子の数・並びは二次端子図（S2）と未照合。' },
    base: { name: '台座（ベース）', role: '変圧器を床に据えて、耐震ボルトで固定する。', links: ['tank'], ev: 'simp', note: '形は模式。' },
    drain: { name: '排油弁', role: '絶縁油を抜いたり、試験用に油を採ったりする弁。', touch: '開けると油が抜ける。試験用の採油にも使う。', trouble: '閉め忘れ・にじみで油が減ると、冷えなくなり絶縁も落ちる。', links: ['oil'], ev: 'doc', note: '75kVA以上で標準（カタログ p.2・p.14）。位置は模式。' },
    gnd: { name: '接地端子', role: 'タンク（外箱）を接地する端子。', trouble: '外れると、絶縁が落ちたときにタンクに電圧が出る。', links: ['tank'], ev: 'doc', note: '標準付属（カタログ p.14）。位置は模式。' },
    plate: { name: '銘板', role: '形式・容量・電圧・タップ・結線・製造年などが書いてある。結線やタップは銘板で確かめる。', links: ['tank'], ev: 'simp', note: '位置は模式。' },
    src: { name: '一次側（6.6kV）の電源', role: '高圧の電線。受電電圧は、時間帯や場所で少し変わる。', links: ['hvb'], ev: 'simp', note: '場面の説明用。' },
    load: { name: '低圧側（負荷・発電機）', role: '210V 側につながる設備。', links: ['lvb'], ev: 'simp', note: '場面の説明用。' },
    oil: { name: '絶縁油', role: '巻線の絶縁を助け、熱をタンクへ運ぶ。', trouble: '古くなると酸化して、絶縁と冷却の力が落ちる。採油して、耐電圧や酸価などを調べる。', links: ['tank', 'hvw', 'core'], ev: 'doc', note: '油量91L（100kVA、カタログ p.7）。油の種類は未確認。' },
    core: { name: '鉄心（3脚・模式）', role: '磁束の通り道。一次巻線がつくる磁束が、二次巻線を貫いて電圧を生む。', links: ['hvw', 'lvw', 'clamp'], ev: 'unk', note: '3脚の内鉄形で描いた。鉄心の材質（けい素鋼板・アモルファス）と形（積鉄心・巻鉄心）は、この形式について資料で確かめられていない。' },
    clamp: { name: '鉄心締付金具', role: '鉄心を上下から締めて、中身を一体にする金具。', links: ['core'], ev: 'unk', note: '一般的な形の模式。' },
    lvw: { name: '二次巻線（低圧・内側）', role: '巻数の少ない太い巻線。鉄心の磁束で210Vが生まれ、負荷へ電流を流す。', links: ['core', 'lvb', 'hvw'], ev: 'unk', note: '低圧を内側に置く一般的な配置で描いた。この形式の配置・材質は未確認。' },
    hvw: { name: '一次巻線（高圧・外側）', role: '巻数の多い細い巻線。途中にタップを出して、巻数を変えられる。', links: ['core', 'hvb', 'tap', 'lvw'], ev: 'unk', note: '高圧を外側に置く一般的な配置で描いた。結線（Δなど）は銘板で確かめる。' },
    tap: { name: 'タップ切換部（内部）', role: '一次巻線の巻数を切り換えて、二次電圧を合わせる。F6750・R6600・F6450・F6300・6150。必ず停電してから切り換える。', touch: '一次の巻数を変えて、二次電圧を少し上げ下げする。必ず停電してから。', trouble: '中途半端な位置だと接触が悪く、過熱や巻線の断線につながる。', links: ['hvw'], ev: 'doc', note: 'タップ電圧はカタログ p.5。300kVA以下は外部操作タップ切換器がオプション（p.14）なので、標準品では内部で切り換えると読んだ。板の形・位置は模式。' }
  };
  function Q(part, mat, x) { var o = { part: part, mat: mat }; for (var k in x || {}) o[k] = x[k]; return o; }
  function bushHV(g, x, z, ph) {
    g.lathe([[0, 0], [0.34, 0], [0.34, 0.07], [0.26, 0.12], [0, 0.12]], x, TK.y1 + 0.12, z, 0x9aa1a7, Q('hvb', 'silver')); [0, 1, 2, 3].forEach(function (k) { g.bolt(0.04, 0.07, x + 0.29 * Math.cos(k * 1.571 + 0.78), TK.y1 + 0.19, z + 0.29 * Math.sin(k * 1.571 + 0.78), 'y', Q('hvb', 'silver')); });
    g.ins(0.17, 0.33, 1.55, 4, x, TK.y1 + 1.0, z, 0xe6e3da, Q('hvb', 'ceramic', { solid: true }), { r2: 0.27, tip: 0.035 });
    g.cyl(0.13, 0.08, x, TK.y1 + 1.82, z, 0x9aa1a7, 'y', Q('hvb', 'silver', { cond: 'hv' })); g.cyl(0.065, 0.5, x, TK.y1 + 2.05, z, CU, 'y', Q('hvb', 'cu', { cond: 'hv' })); [1.98, 2.16].forEach(function (d) { g.cyl(0.13, 0.07, x, TK.y1 + d, z, 0xc9cacc, 'y', Q('hvb', 'silver', { cond: 'hv' }), { seg: 6 }); });
    g.decal(0.3, 0.24, x, TK.y1 + 0.13, z - 0.55, { t: ph, fg: '#12202c', px: 80, fs: 0.95 }, Q('cover'), { rx: -Math.PI / 2, rz: Math.PI });
  }
  function bushLV(g, x, z, ph) {
    g.lathe([[0, 0], [0.34, 0], [0.34, 0.07], [0.26, 0.12], [0, 0.12]], x, TK.y1 + 0.12, z, 0x9aa1a7, Q('lvb', 'silver')); g.ins(0.19, 0.29, 0.62, 2, x, TK.y1 + 0.54, z, 0x8a4b2e, Q('lvb', 'ceramic', { solid: true }), { tip: 0.04 });
    g.cyl(0.1, 0.5, x, TK.y1 + 1.05, z, CU, 'y', Q('lvb', 'cu', { cond: 'lv' })); g.cyl(0.17, 0.08, x, TK.y1 + 0.94, z, 0xc9cacc, 'y', Q('lvb', 'silver', { cond: 'lv' }), { seg: 6 }); g.plate({ b: [x, 0, 0.5, 1.0, 0.06] }, [{ c: [x - 0.12, -0.35], r: 0.07 }, { c: [x + 0.12, -0.35], r: 0.07 }], 0.09, 0, TK.y1 + 1.12, z + 0.3, CU, Q('lvb', 'cu', { cond: 'lv' }), { axis: 'y' }); g.cyl(0.17, 0.1, x, TK.y1 + 1.23, z, 0xc9cacc, 'y', Q('lvb', 'silver', { cond: 'lv' }), { seg: 6 });
    g.decal(0.3, 0.24, x, TK.y1 + 0.13, z + 0.5, { t: ph.toLowerCase(), fg: '#12202c', px: 80, fs: 0.95 }, Q('cover'), { rx: -Math.PI / 2 });
  }
  function build(G, st, mode) {
    var oil = st.oil === undefined ? 1 : st.oil;
    G.fix('body', function (g) {
      [-1.2, 1.2].forEach(function (z) { g.plate([[-3.3, 0], [3.3, 0], [3.3, 0.08], [3.05, 0.44], [-3.05, 0.44], [-3.3, 0.08]], [], 0.34, 0, 0, z, 0x4f565b, Q('base', 'paint')); [-2.85, 2.85].forEach(function (x) { g.bolt(0.1, 0.16, x, 0.42, z, 'y', Q('base', 'silver')); }); });
      var T0 = { shell: true, shellAlpha: 0.1, solid: true };
      g.can(TK.x * 2, TK.y1 - TK.y0, TK.z * 2, 0.06, 0, (TK.y0 + TK.y1) / 2, 0, 0x8b969c, Q('tank', 'paint', T0), 0.1);
      /* 波形のひだ */
      [-1, 1].forEach(function (s) { for (var x = -2.75; x <= 2.76; x += 0.25) g.box(0.07, 5.0, 0.56, x, 3.6, s * (TK.z + 0.27), 0x8b969c, Q('tank', 'paint', { shell: true, shellAlpha: 0.05 }), 0.03); [1.25, 5.95].forEach(function (y) { g.box(5.6, 0.07, 0.07, 0, y, s * (TK.z + 0.56), 0x8b969c, Q('tank', 'paint', { shell: true, shellAlpha: 0.08 })); }); });
      /* 上ぶた・締付ボルト・つり耳 */
      g.box(TK.x * 2 + 0.36, 0.12, TK.z * 2 + 0.36, 0, TK.y1 + 0.06, 0, 0x6f7a80, Q('cover', 'paint'), 0.03); g.box(TK.x * 2 + 0.36, 0.08, TK.z * 2 + 0.36, 0, TK.y1 - 0.05, 0, 0x6f7a80, Q('cover', 'paint'), 0.02);
      for (var i = 0; i < 9; i++) [-1, 1].forEach(function (s) { g.bolt(0.06, 0.1, -2.8 + i * 0.7, TK.y1 + 0.12, s * (TK.z + 0.09), 'y', Q('cover', 'silver')); });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { g.plate({ b: [q[1] * 1.45, TK.y1 - 0.45, 0.55, 0.7, 0.12] }, [{ c: [q[1] * 1.45, TK.y1 - 0.34], r: 0.13 }], 0.12, q[0] * (TK.x + 0.12), 0, 0, 0x6f7a80, Q('cover', 'paint'), { axis: 'x' }); });
      /* 温度計・油面計の位置は資料で未確認なので描かない */
      PH.forEach(function (ph) { bushHV(g, PX[ph], -0.75, ph); bushLV(g, PX[ph] * 0.9, 0.95, ph); });
      /* 銘板・排油弁・接地端子 */
      g.box(0.04, 1.0, 1.35, -TK.x - 0.03, 4.6, 0, 0xc9cacc, Q('plate', 'silver'), 0.01);
      g.decal(1.26, 0.92, -TK.x - 0.053, 4.6, 0, { id: 'trnp', px: 330, bg: '#d9dcdd', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.13 + 'px ' + F; x.fillText('油 入 変 圧 器', w / 2, h * 0.12); x.textAlign = 'left'; x.font = '600 ' + h * 0.085 + 'px ' + F; ['三相 100kVA', '一次 F6750 R6600 F6450 F6300 6150V', '二次 210V', '総質量 445kg　油量 91L', '（学習用の模型）'].forEach(function (t, i) { x.fillText(t, w * 0.05, h * (0.32 + i * 0.145), w * 0.9); }); } }, Q('plate'), { ry: -Math.PI / 2 });
      g.cyl(0.13, 0.4, TK.x + 0.2, 0.95, 0.6, 0x9aa1a7, 'x', Q('drain', 'silver')); g.cyl(0.2, 0.1, TK.x + 0.1, 0.95, 0.6, 0x9aa1a7, 'x', Q('drain', 'silver')); g.box(0.26, 0.26, 0.26, TK.x + 0.42, 0.95, 0.6, 0xb08a3a, Q('drain', 'cu'), 0.05); g.cyl(0.03, 0.25, TK.x + 0.42, 1.18, 0.6, 0xb8b8b4, 'y', Q('drain', 'silver')); g.cyl(0.1, 0.15, TK.x + 0.42, 0.78, 0.6, 0x9aa1a7, 'y', Q('drain', 'silver'));
      var ring = [], k; for (k = 0; k < 20; k++) ring.push([TK.x + 0.42 + 0.17 * Math.cos(k / 20 * 6.2832), 1.3, 0.6 + 0.17 * Math.sin(k / 20 * 6.2832)]); g.tube(ring, 0.03, 0xc0392b, Q('drain', 'paint'), { smooth: false, closed: true, sides: 8 }); g.box(0.32, 0.03, 0.05, TK.x + 0.42, 1.3, 0.6, 0xc0392b, Q('drain', 'paint'));
      g.box(0.05, 0.3, 0.3, TK.x + 0.04, 0.7, -0.9, 0x3b8a2b, Q('gnd', 'plastic')); g.bolt(0.1, 0.18, TK.x + 0.06, 0.7, -0.9, 'x', Q('gnd', 'silver'));
    });
    /* ---------- 中（絶縁油・鉄心・巻線・タップ） ---------- */
    if (oil > 0.03) G.box(TK.x * 2 - 0.14, 5.55 * oil, TK.z * 2 - 0.14, 0, TK.y0 + 0.07 + 5.55 * oil / 2, 0, 0xd9a93a, { part: 'oil', layer: 'int', alpha: 0.16, nopick: true, mat: 'oil' }, 0.02);
    /* 鉄心：3脚と上下のヨーク */
    PH.forEach(function (ph) { G.box(0.9, 3.8, 0.9, PX[ph], YC, 0, 0x5e6266, Q('core', 'core', { layer: 'int' }), 0.02); });
    G.box(4.3, 0.8, 0.9, 0, YC + 2.3, 0, 0x5e6266, Q('core', 'core', { layer: 'int' }), 0.02);
    G.box(4.3, 0.8, 0.9, 0, YC - 2.3, 0, 0x5e6266, Q('core', 'core', { layer: 'int' }), 0.02);
    [-0.55, 0.55].forEach(function (z) {
      G.box(4.7, 0.25, 0.12, 0, YC + 2.3, z, 0x3f4a55, { part: 'clamp', layer: 'int' });
      G.box(4.7, 0.25, 0.12, 0, YC - 2.3, z, 0x3f4a55, { part: 'clamp', layer: 'int' });
    });
    /* 巻線：内側に低圧、外側に高圧 */
    PH.forEach(function (ph) {
      var x = PX[ph];
      G.fix('coil' + ph, function (g) {
        g.lathe([[0.62, -1.6], [0.7, -1.6], [0.7, 1.6], [0.62, 1.6], [0.62, -1.6]], x, YC, 0, CU, Q('lvw', 'cu', { layer: 'int', cond: 'lv', solid: true }), { seg: 48 }); for (var q = 0; q < 8; q++) g.lathe([[0.7, -0.16], [0.735, -0.15], [0.735, 0.15], [0.7, 0.16]], x, YC - 1.4 + q * 0.4, 0, CU, Q('lvw', 'cu', { layer: 'int', cond: 'lv' }), { seg: 48 });
        g.lathe([[0.79, -1.72], [0.83, -1.72], [0.83, 1.72], [0.79, 1.72], [0.79, -1.72]], x, YC, 0, PAPER, Q('lvw', 'paper', { layer: 'int', shell: true, shellAlpha: 0.3, solid: true }), { seg: 48 });
        var pr = [[0.86, -1.7]], n = 26, i; for (i = 0; i < n; i++) { var y = -1.68 + i * 0.13; pr.push([1.04, y], [1.075, y + 0.03], [1.075, y + 0.09], [1.04, y + 0.12]); } pr.push([0.86, 1.72], [0.86, -1.7]); g.lathe(pr, x, YC, 0, 0xa06434, Q('hvw', 'coil', { layer: 'int', cond: 'hv', shell: true, shellAlpha: 0.85, solid: true }), { seg: 52 });
        [-1.8, 1.8].forEach(function (d) { g.lathe([[0.6, -0.05], [1.12, -0.05], [1.12, 0.05], [0.6, 0.05], [0.6, -0.05]], x, YC + d, 0, 0xd9c9a3, Q('hvw', 'paper', { layer: 'int' }), { seg: 44 }); });
      });
      /* 一次の引出線（上の端 → 高圧ブッシング） */
      G.wire([[x, YC + 1.7, -0.85], [x, YC + 2.9, -0.8], [x, TK.y1, -0.75]], 0xd85a30, 2.2, { part: 'hvw', layer: 'int', cond: 'hv' });
      /* タップ引出線（巻線の途中 → タップ板） */
      G.wire([[x + 0.6, YC + 0.3, -0.85], [x + 0.9, YC + 1.6, -1.3], [2.35, 5.85, -1.3]], 0x7a4a24, 1.4, { part: 'tap', layer: 'int' });
      /* 二次の引出線（太い銅帯 → 低圧ブッシング） */
      G.rod([x * 0.9 + 0.1, YC + 1.6, 0.75], [x * 0.9, TK.y1, 0.95], 0.06, CU, { part: 'lvw', layer: 'int', cond: 'lv' }, 4);
    });
    /* Δ結線の渡り線（模式） */
    G.wire([[PX.U + 0.5, YC - 1.7, -0.9], [PX.U + 0.9, YC - 2.0, -1.2], [PX.V - 0.3, YC + 1.75, -1.2], [PX.V, YC + 1.7, -0.85]], 0xd85a30, 1.4, { part: 'hvw', layer: 'int' });
    /* タップ板 */
    var ti = st.ti === undefined ? TAPS.indexOf(st.tap || 'R6600') : st.ti, fr = Math.min(3, Math.floor(ti)), tk = ti - Math.floor(ti);
    G.fix('tapb', function (g) { g.box(1.15, 0.95, 0.08, 2.3, 5.75, -1.32, 0xe9dfc8, Q('tap', 'paper', { layer: 'int' }), 0.02); for (var k = 0; k < 5; k++) { g.cyl(0.06, 0.12, 1.94 + k * 0.18, 5.88, -1.38, 0xc9974a, 'z', Q('tap', 'cu', { layer: 'int' })); g.decal(0.17, 0.1, 1.94 + k * 0.18, 6.05, -1.362, { t: TAPS[k].replace(/[FR]/, ''), fg: '#12202c', px: 60, fs: 0.9 }, Q('tap', null, { layer: 'int' }), { ry: Math.PI }); } });
    G.rod([1.94 + ti * 0.18, 5.88, -1.47], [2.3, 5.45, -1.47], 0.045, st.tapng ? 0xe24b3a : 0xc0392b, Q('tap', 'paint', { layer: 'int' })); G.cyl(0.08, 0.14, 2.3, 5.45, -1.44, 0xc9cacc, 'z', Q('tap', 'silver', { layer: 'int' }));
    if (st.tapng) G.tube([[1.94 + ti * 0.18, 5.88, -1.5], [2.1, 6.0, -1.62], [2.2, 5.8, -1.55], [2.32, 5.95, -1.5]], 0.05, 0xb38cff, { part: 'tap', layer: 'int', nopick: true }, { n: 3, sides: 6 });
    if (mode === 'op' && st.scene) {
      PH.forEach(function (ph) { G.rod([PX[ph], TK.y1 + 2.3, -0.75], [PX[ph], TK.y1 + 3.3, -0.75], 0.055, CU, Q('src', 'cu', { cond: 'hv' })); G.tube([[PX[ph] * 0.9, TK.y1 + 1.12, 1.6], [PX[ph] * 0.9, TK.y1 + 1.0, 2.5], [PX[ph] * 0.9, 2.2, 3.0]], 0.09, 0x33383d, Q('load', 'cable', { cond: st.lsw ? 'lv' : 'x' }), { sides: 8 }); });
      G.tagbox(3.2, 0.7, 0.6, 0, TK.y1 + 3.6, -0.75, ['一次 ' + (st.hv ? st.v1 + 'V' : '停電')], 'src', st.hv ? 0xd9685a : 0x7fb491);
      G.tagbox(3.9, 1.0, 0.8, 0, 1.7, 3.1, [st.back ? '発電機（逆送）' : st.load ? '低圧負荷 入' : '低圧負荷 切'], 'load', st.back ? 0xe0a030 : 0xb9c8cf);
      var lit = st.load && st.hv && st.lsw !== false; G.lathe([[0, 0], [0.2, 0], [0.24, 0.15], [0.18, 0.4], [0, 0.46]], 1.6, 2.2, 3.1, lit ? 0xffd76a : 0x87939c, { part: 'load', mat: lit ? 'glow' : 'plastic', emit: lit ? 2.4 : 0 });
      if (st.leak) { G.tube([[TK.x + 0.42, 0.7, 0.6], [TK.x + 0.45, 0.4, 0.62], [TK.x + 0.43, 0.05, 0.6]], 0.06, 0xd9a93a, { part: 'oil', mat: 'glass' }, { sides: 10 }); }
      if (oil < 0.97) G.lathe([[0, 0], [1.6 * (1 - oil), 0], [1.5 * (1 - oil), 0.03], [0, 0.04]], TK.x + 0.7, 0, 0.7, 0xb8862a, { part: 'oil', mat: 'glass' }, { dyn: true, seg: 40 });
    }
    /* ---------- 動作：磁束と電流 ---------- */
    if (mode === 'ext') return;
    if (st.hv || st.back) {
      var fl = function (xa, xb) { return [[xa, YC - 1.6, 0.48], [xa, YC + 1.6, 0.48], [xa, YC + 2.3, 0.48], [(xa + xb) / 2, YC + 2.3, 0.48], [xb, YC + 2.3, 0.48], [xb, YC + 1.6, 0.48], [xb, YC - 1.6, 0.48], [xb, YC - 2.3, 0.48], [(xa + xb) / 2, YC - 2.3, 0.48], [xa, YC - 2.3, 0.48]]; };
      G.flux(fl(PX.U, PX.V), { speed: 0.5, w: 2.4, m: { part: 'core', layer: 'int' } });
      G.flux(fl(PX.W, PX.V), { speed: 0.5, w: 2.4, m: { part: 'core', layer: 'int' } });
      /* 一次電流（U相の巻線を例に）：U端子 → 巻線 → 渡り線 → V端子 */
      var hv = [[PX.U, TK.y1 + 2.0, -0.75], [PX.U, TK.y1, -0.75], [PX.U, YC + 1.7, -0.95]];
      for (var t = 0; t <= 12; t++) { var a = t / 12 * Math.PI * 6; hv.push([PX.U + 1.12 * Math.sin(a), YC + 1.6 - t * 0.27, 1.12 * Math.cos(a) * -1]); }
      hv = hv.concat([[PX.U + 0.9, YC - 2.0, -1.2], [PX.V - 0.3, YC + 1.75, -1.2], [PX.V, YC + 1.7, -0.85], [PX.V, TK.y1, -0.75], [PX.V, TK.y1 + 2.0, -0.75]]);
      G.flow(hv, { speed: st.load ? 0.6 : 0.2, n: st.load ? undefined : 6, col: st.back ? 'bad' : 'cur', m: { part: 'hvw', layer: 'int' } });
      if (st.load) PH.forEach(function (ph) {
        var x = PX[ph];
        G.flow([[x * 0.9 + 0.1, YC + 1.6, 0.75], [x * 0.9, TK.y1, 0.95], [x * 0.9, TK.y1 + 1.35, 1.05], [x * 0.9, TK.y1 + 1.4, 2.4]], { speed: 0.9, m: { part: 'lvw', layer: 'int' } });
      });
    }
  }
  function tint(m, st, mode) {
    if (mode === 'ext' || !(st.hv || st.back) || !m.cond) return null;
    if (st.scene && st.back && !st.hv && (m.cond === 'hv' || m.cond === 'lv')) return { c: [226, 75, 74], k: 0.6 };
    if (m.cond === 'hv' && m.mat === 'coil') return { c: [240, 153, 123], k: 0.3 };
    if (m.cond === 'hv') return { c: [240, 153, 123], k: 0.55 };
    if (m.cond === 'lv') return { c: [250, 199, 117], k: 0.5 };
    return null;
  }
  var labels = [
    { part: 'hvb', t: '一次端子 U・V・W（6.6kV）', p: [0, TK.y1 + 2.6, -0.75] },
    { part: 'lvb', t: '二次端子 u・v・w（210V）', p: [1.0, TK.y1 + 1.75, 1.2] },
    { part: 'tank', t: 'タンク（波形のひだ）', p: [-1.5, 2.0, TK.z + 0.6], layer: 'ext-only' },
    { part: 'cover', t: '中身つり耳', p: [3.4, TK.y1 + 0.3, 1.5], layer: 'ext-only' },
    { part: 'drain', t: '排油弁', p: [TK.x + 0.7, 0.6, 0.6] },
    { part: 'gnd', t: '接地端子', p: [TK.x + 0.5, 0.35, -1.2], layer: 'ext-only' },
    { part: 'plate', t: '銘板', p: [-TK.x - 0.3, 5.3, 0], layer: 'ext-only' },
    { part: 'core', t: '鉄心（模式）', p: [0, YC + 2.95, 0.5], layer: 'int' },
    { part: 'hvw', t: '一次巻線（外側）', p: [PX.U - 1.3, YC + 0.8, 0.6], layer: 'int' },
    { part: 'lvw', t: '二次巻線（内側）', p: [PX.W + 1.3, YC - 0.8, 0.6], layer: 'int' },
    { part: 'tap', t: 'タップ板', p: [2.35, 6.25, -1.35], layer: 'int' },
    { part: 'oil', t: '絶縁油', p: [-2.4, 1.2, 1.0], layer: 'int' },
    { t: '磁束（3つの脚とヨークを回る）', p: [0, YC - 3.0, 0.5], layer: 'int', when: function (s, m) { return m === 'op' && s.hv; } }
  ];
  var base = { hv: false, load: false, tap: 'R6600' };
  var scenarios = [
    { name: '電圧をかける（無負荷）', steps: [
      { t: '停電している状態', x: '一次にも二次にも電圧はない。', s: 'ok', st: { hv: false, load: false } },
      { t: '一次に 6.6kV をかける', x: '一次巻線に小さな励磁電流が流れ、鉄心に磁束が回る（青い破線）。その磁束が二次巻線を貫いて、二次に210Vが生まれる。負荷がないので二次電流は流れない。', s: 'ok', st: { hv: true } }
    ] },
    { name: '負荷をつなぐ', steps: [
      { t: '無負荷：励磁電流だけ', x: '一次の粒は少ない（励磁電流だけ）。', s: 'ok', st: { hv: true, load: false } },
      { t: '二次に負荷をつなぐ', x: '二次電流（黄色い粒）が流れる。二次電流は鉄心の磁束を打ち消す向きの起磁力をつくるので、それを補うように一次電流が増える。鉄心の磁束の大きさは、ほぼ変わらない。', s: 'ok', st: { load: true }, hz: '電流の往路だけを描いている。帰路はほかの相と負荷・電源を通る。' }
    ] },
    { name: 'タップを切り換える', steps: [
      { t: 'いまのタップは R6600', x: '一次電圧が6,600Vのとき、二次が210Vになる位置。', s: 'ok', st: { hv: false, load: false, tap: 'R6600' } },
      { t: '停電・検電・接地してから、タップを F6450 へ', x: 'タップは一次巻線の巻数を切り換える。F6450 は、一次の電圧が6,450Vのとき二次が210Vになる位置。巻数が減る。', s: 'warn', st: { tap: 'F6450' }, hz: 'タップは必ず停電して切り換える。標準品は内部で切り換えるので、ふたを開ける作業になる。手順はメーカーの取扱説明書に従う。' },
      { t: '電圧をかけると、二次電圧が少し上がる', x: '一次が6,600Vのままなら、二次は 210V×6,600÷6,450 ≒ 215V（巻数比からの計算で、約2.3%上がる）。受電電圧が低くて二次電圧が足りないときに使う。', s: 'ok', st: { hv: true } }
    ] }
  ];
  /* ---------- いじる ---------- */
  function V2(s) { return Math.round(210 * s.v1 / +TAPS[Math.round(s.ti)].replace(/[FR]/, '')); }
  var ops = {
    init: { scene: true, hv: true, load: true, lsw: true, tap: 'R6600', ti: 1, v1: 6600, back: false, oil: 1, leak: false, tapng: false },
    hello: 'タップと受電電圧を変えてください', about: '二次電圧がどう変わるかを、数字で確かめられます。通電中に切り換えたらどうなるかも。',
    tries: [{ t: '電圧が低いとき、タップで直す', ops: ['v1', 'v1', 'hv', 'down', 'hv'] }, { t: '通電したままタップを回したら？', ops: ['down'] }, { t: '停電中に低圧側から電気が来たら？', ops: ['hv', 'back'] }, { t: '油が抜けたら？', ops: ['drain'] }],
    read: function (s) { var v = s.hv ? V2(s) : 0; return [['一次（受電電圧）', s.hv ? s.v1 + 'V' : s.back ? '約6600V（逆に発生）' : 'なし', s.back && !s.hv ? 'on' : s.hv ? 'warn' : ''], ['タップ', TAPS[Math.round(s.ti)]], ['二次電圧', s.back && !s.hv ? '210V（外から）' : s.hv ? v + 'V' : 'なし', s.hv ? (v < 202 || v > 222 ? 'on' : 'good') : s.back ? 'on' : ''], ['負荷', s.load ? 'つながっている' : '切り離し'], ['油', s.oil > 0.97 ? '正常' : s.oil > 0.5 ? '減っている' : '不足', s.oil > 0.97 ? 'good' : 'on']]; },
    tick: function (L, V, dt, busy) { if (V.leak && V.oil > 0.3) { V.oil = L.oil = Math.max(0.3, V.oil - dt / 14); if (V.oil <= 0.3 && !busy) return { s: 'ng', t: '巻線が油から出てしまった', x: '巻線と鉄心の熱を運ぶ油がなくなり、過熱する。空気に触れた高圧の巻線は、絶縁も足りなくなる。', hz: '排油弁のにじみや、床の油のしみを点検で見つける。', seq: [{ t: '油面が下がり、巻線の上半分が出る', p: 'hvw', s: 'ng', st: { leak: false } }] }; return true; } return false; },
    list: [
      { id: 'hv', g: '運転する', t: function (L) { return L.hv ? '停電させる' : '一次に電圧をかける'; }, tag: '一次の電源', part: 'src', at: [0, TK.y1 + 3.6, -0.4], do: function (L) {
        if (!L.hv && L.back) return { s: 'ng', t: '入れてはいけない', x: '低圧側から発電機がつながったまま。電力会社の電源と発電機が、位相も合わせずにつながってしまう。', hz: '先に発電機を切り離す。', seq: [{ t: '低圧側に、別の電源がつながっている', p: 'load', s: 'ng' }] };
        if (!L.hv && L.tapng) return { s: 'ng', t: 'タップの接触部が傷んだまま', x: '先に点検・修理をする。', seq: [{ t: 'タップの接触部が焼けている', p: 'tap', s: 'ng' }] };
        var to = !L.hv, v = V2(L); return { t: to ? '二次に ' + v + 'V が出た' : '停電した', x: to ? '210 × ' + L.v1 + ' ÷ ' + TAPS[Math.round(L.ti)].replace(/[FR]/, '') + ' ＝ 約' + v + 'V。' + (v < 202 ? '101±6V・202±20V の目安から見ても低め。タップを下げると二次電圧が上がる。' : v > 222 ? '高すぎる。タップを上げると二次電圧が下がる。' : '') : 'タップを切り換えるなら、このあと検電・接地をする。', seq: [{ t: to ? '一次巻線に電流が流れ、鉄心に磁束が回る' : '一次の電源が切れる', p: to ? 'core' : 'src', st: { hv: to } }].concat(to ? [{ t: '磁束が二次巻線を通り、電圧が出る', p: 'lvw' }] : []) };
      } },
      { id: 'v1', g: '運転する', t: '受電電圧を変える（6600→6450→6300→6750V）', part: 'src', do: function (L) { var a = [6600, 6450, 6300, 6750], n = a[(a.indexOf(L.v1) + 1) % 4], q = Object.assign({}, L, { v1: n }), v = V2(q); return { s: v < 202 || v > 222 ? 'warn' : 'ok', t: '受電電圧が ' + n + 'V になった', x: L.hv ? '二次は 210 × ' + n + ' ÷ ' + TAPS[Math.round(L.ti)].replace(/[FR]/, '') + ' ＝ 約' + v + 'V。' : '電圧をかけると、二次が変わる。', seq: [{ t: '電力会社から来る電圧が変わる', p: 'src', st: { v1: n } }] }; } },
      { id: 'load', g: '運転する', t: function (L) { return L.load ? '負荷を切る' : '負荷をつなぐ'; }, tag: '低圧負荷', part: 'load', at: [-1.2, 1.7, 3.5], do: function (L) { return { t: L.load ? '無負荷になった' : '負荷電流が流れた', x: L.load ? '一次には、鉄心を励磁する小さな電流だけが流れる。音や熱（鉄損）は、負荷がなくても続く。' : '二次電流が増えた分だけ、一次電流も増えて、鉄心の磁束はほぼ変わらない。負荷電流による熱（銅損）は電流の2乗に比例する。', seq: [{ t: L.load ? '低圧側の開閉器を切る' : '低圧側の開閉器を入れる', p: 'load', st: { load: !L.load } }] }; } },
      { id: 'down', g: 'タップを切り換える', t: 'タップを1つ下げる（二次は上がる）', tag: 'タップ', part: 'tap', at: [2.3, 5.75, -1.4], do: function (L) { return tapTo(L, 1); } },
      { id: 'upt', g: 'タップを切り換える', t: 'タップを1つ上げる（二次は下がる）', part: 'tap', do: function (L) { return tapTo(L, -1); } },
      { id: 'fixt', g: 'タップを切り換える', t: 'タップの接触部を直す', show: function (L) { return L.tapng; }, part: 'tap', do: function (L) { return L.hv ? { s: 'ng', t: '先に停電させる', x: '', seq: [] } : { t: '直った', x: '実機ではメーカーに点検・修理を頼む。', seq: [{ t: '焼けた接触部を直す', p: 'tap', st: { tapng: false } }] }; } },
      { id: 'back', g: 'わざと危ない状態にする', bad: true, t: function (L) { return L.back ? '発電機を切り離す' : '低圧側から発電機をつなぐ'; }, on: function (L) { return L.back; }, part: 'load', do: function (L) {
        if (L.back) return { t: '発電機を切り離した', x: '', seq: [{ t: '低圧側の電源を切り離す', p: 'load', st: { back: false } }] };
        if (L.hv) return { s: 'ng', t: '電源どうしがぶつかる', x: '一次側から電気が来ているのに、低圧側へ別の電源をつなぐと、位相がずれていれば大きな電流が流れる。', hz: '電源の切換開閉器は、両方が同時に入らないようにインタロックをとる。', seq: [{ t: '一次側はまだ充電されている', p: 'src', s: 'ng' }] };
        return { s: 'ng', t: '停電中の高圧側に、約6,600Vが出た', x: '変圧器は逆向きにも働く。低圧側に210Vをかけると、巻数比で一次に約6,600Vが出る。停電したと思って高圧側で作業している人が感電する。', hz: '停電作業では、低圧側からの逆充電（発電機・太陽光・ほかの変圧器の低圧つながり）も切り離し、高圧側で検電・接地をする。', seq: [{ t: '低圧側に、発電機の210Vがかかる', p: 'load', s: 'warn', st: { back: true } }, { t: '鉄心に磁束が回る', p: 'core' }, { t: '一次巻線に、約6,600Vが生まれる', p: 'hvb', s: 'ng', w: 1.8 }] };
      } },
      { id: 'drain', g: 'わざと危ない状態にする', bad: true, t: function (L) { return L.oil < 0.97 || L.leak ? '弁を閉めて油を入れ直す' : '排油弁を開けっぱなしにする'; }, on: function (L) { return L.leak; }, tag: '排油弁', at: [TK.x + 0.5, 1.2, 0.6], part: 'drain', do: function (L) { return L.leak || L.oil < 0.97 ? { t: '油がもとの量にもどった', x: '実機では、水分や気泡を抜いてから使う。', seq: [{ t: '弁を閉め、絶縁油を入れる', p: 'oil', st: { leak: false, oil: 1 }, d: 1.6 }] } : { s: 'warn', t: '油がゆっくり抜けていく', x: '油は、絶縁と冷却の両方を受け持っている。このまま待つと、巻線が出てくる。', seq: [{ t: '排油弁から油が漏れ始める', p: 'drain', s: 'warn', st: { leak: true } }] }; } }
    ]
  };
  function tapTo(L, d) {
    var n = Math.round(L.ti) + d; if (n < 0 || n > 4) return { t: 'これ以上は動かない', x: 'タップは F6750・R6600・F6450・F6300・6150 の5つ。', seq: [] };
    if (L.hv || L.back) return { s: 'ng', t: '通電したまま切り換えた', x: 'タップの接触が離れる瞬間に、一次電流が切れてアークが出る。接触部が焼け、巻線の断線や層間短絡につながる。この切換器は、停電して動かすもの（無電圧タップ切換）。', hz: '必ず停電・検電・接地をしてから切り換える。模型では、停電させて「接触部を直す」。', seq: [{ t: '電流が流れている接触部が離れる', p: 'tap', s: 'ng', st: { tapng: true }, w: 2 }] };
    if (L.tapng) return { s: 'ng', t: '接触部が焼けている', x: '先に直す。', seq: [] };
    var q = Object.assign({}, L, { ti: n }); return { t: TAPS[n] + ' に切り換えた', x: '受電電圧が ' + L.v1 + 'V なら、二次は約' + V2(q) + 'V になる。' + (d > 0 ? '一次の巻数が減るので、二次電圧は上がる。' : '一次の巻数が増えるので、二次電圧は下がる。'), hz: '切り換えたあとは、3相とも同じタップか、確実にはまっているかを確かめる。', seq: [{ t: '停電していることを確かめて、タップを動かす', p: 'tap', st: { ti: n, tap: TAPS[n] }, d: 0.8 }] };
  }
  function explode(part, m, c) { return { tank: [0, 0, 0], cover: [0, 2.0, 0], hvb: [0, 3.4, 0], lvb: [0, 3.0, 1.2], plate: [-1.6, 0, 0], drain: [1.5, 0, 0], gnd: [1.5, 0, -0.4], base: [0, -1.3, 0], oil: false, core: [0, 0, 6.0], clamp: [0, 0, 7.6].map(function (v, i) { return i === 2 && c ? (c[2] > 0 ? 7.4 : 4.6) : v; }), lvw: [0, 0, 6.0], hvw: [0, 0, 9.4], tap: [2.0, 0, 6.0] }[part]; }

  function stateList(st) { return [['一次電圧', st.hv ? '6.6kV' : 'なし', false], ['二次電流', st.hv && st.load ? '流れている' : 'なし', false], ['タップ', st.tap || 'R6600', st.tap !== 'R6600']]; }
  function svgUpdate(svg, st) {
    TAPS.forEach(function (t) { var e = svg.querySelector('#tr-tap-' + t); if (e) e.setAttribute('fill', t === (st.tap || 'R6600') ? '#c0392b' : '#fff'); });
    var f = svg.querySelector('#tr-flux'); if (f) f.style.display = st.hv ? '' : 'none';
    var l = svg.querySelector('#tr-load'); if (l) l.style.display = st.hv && st.load ? '' : 'none';
  }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.tr = {
    title: '油入変圧器', parts: parts, partOrder: ['hvb', 'lvb', 'tank', 'cover', 'plate', 'drain', 'gnd', 'base', 'oil', 'core', 'clamp', 'hvw', 'lvw', 'tap', 'src', 'load'],
    ops: ops, explode: explode,
    initial: base, build: build, tint: tint, labels: labels, scenarios: scenarios, stateList: stateList, svg: '#trWire', svgUpdate: svgUpdate,
    view: { yaw: -0.6, pitch: 0.25 }, modeView: { op: { yaw: -0.65, pitch: 0.18 }, exp: { yaw: -1.0, pitch: 0.2 } },
    views: { front: { label: '正面', yaw: 0, pitch: 0.08 }, side: { label: '横', yaw: -1.57, pitch: 0.08 }, top: { label: '上', yaw: -0.2, pitch: 1.25 }, tap: { label: 'タップ板', yaw: -2.6, pitch: 0.25, zoom: 3.2, target: [2.2, 5.7, -1.3], mode: 'int' } },
    banner: { ext: ['参考：日立 トップランナー油入変圧器 100kVA', '!外形は寸法比だけ合わせた概形'], int: ['!中は模式：鉄心・巻線の形と配置は資料で未確認'], op: ['!電流の大きさは表していない・往路だけ'], wire: [] }
  };
})();
