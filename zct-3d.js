/* 零相変流器 ZCT（参考：オムロン 形OTG-N68 エポキシモールド高圧用貫通形・屋内用）
   資料で確かめたこと（CSM_Ground-fault_Protectors_DS_J_3_2、2024年4月版と推定）：定格一次電流400A、定格零相一次電流200mA、
   定格電圧6,600V、貫通孔 内径φ68（セパレータ付き・取り外し可）、使用可能電線外形φ26、M5端子ねじ、取付は2-φ8.5穴または2-M8ねじ穴、
   質量約1kg、一次導体は高圧シールドつきケーブルなど。外形図の数値 158・182・76.5・134・60 などがあるが、どの寸法かは図で未照合。
   中の鉄心・巻線の形、端子の数と記号の割り当ては資料に記述がない（模式）。 1 = 約50mm */
(function () {
  'use strict';
  var CY = 1.53, RI = 0.68, RO = 1.15, D = 0.6, EP = 0x3c4146;
  var parts = {
    body: { name: 'モールド本体（エポキシ）', role: '中の鉄心と巻線をエポキシ樹脂で固めて絶縁している。', links: ['core', 'hole', 'term'], ev: 'doc', note: 'エポキシモールド高圧用貫通形（カタログ p.2）。外形の丸み・寸法比は模式。' },
    hole: { name: '貫通孔（内径φ68）', role: '3相のケーブルをまとめて通す穴。3本の電流の合計を見る。', touch: '3相の電線を、3本ともそろえて通す。', trouble: '1本でも外に出すと、ふだんの電流だけで「地絡」と誤って動く。', links: ['body', 'sep', 'cable'], ev: 'doc', note: '内径φ68、使用可能電線外形φ26（カタログ p.3）。' },
    sep: { name: 'セパレータ', role: '孔の中でケーブルどうしを分けて位置を決める仕切り。取り外せる。', touch: '電線の位置を真ん中にそろえる。', trouble: '電線がかたよると、合計が0でも少し出力が出ることがある（残留電流）。', links: ['hole', 'cable'], ev: 'simp', note: 'セパレータ付き・取り外し可はカタログ p.3。Y字の形は模式。' },
    foot: { name: '取付脚', role: '盤に取り付ける脚。2か所の穴（φ8.5）またはM8ねじ穴で固定する。', links: ['body'], ev: 'doc', note: '取付方法はカタログ p.3。脚の形は模式。' },
    term: { name: '二次端子（M5ねじ）', role: '地絡継電器（K2GRなど）へつなぐ端子。', trouble: '線が外れると、地絡しても継電器に何も届かない。', links: ['wind', 'relay'], ev: 'simp', note: 'M5端子ねじはカタログ p.3。端子の数・位置・記号（k・l など）の割り当ては資料で確認できず模式。' },
    core: { name: '鉄心（環状・模式）', role: '孔をぐるりと囲む輪の形の鉄心。3本の電流がつくる磁束の合計が、ここを回る。', touch: '3本の電流がつくる磁束の合計だけが回る。', links: ['wind', 'body'], ev: 'unk', note: '中の構造はカタログに記述がない。環状鉄心は貫通形の一般的な形として模式で描いた。' },
    wind: { name: '二次巻線（模式）', role: '鉄心に巻いた細い線。鉄心に磁束が回ると、ここに電圧・電流が出る。', links: ['core', 'term'], ev: 'unk', note: '巻数・配置は資料になく模式。' },
    cable: { name: '一次導体（3相のケーブル）', role: '3相の電線をそろって孔に通す。製品の部品ではなく、設備側の例。', links: ['hole'], ev: 'simp', note: '一次導体は高圧シールドつきケーブルなど（カタログ p.2 注記）。場面の説明用。' },
    src: { name: '電源側・負荷側', role: 'ZCT より電源に近い側と、設備につながる側。', links: ['cable'], ev: 'simp', note: '場面の説明用。' },
    earth: { name: '大地', role: '地絡した電流が通る道。ZCT の孔の外を回って電源側へもどる。', links: ['cable'], ev: 'simp', note: '場面の説明用。非接地の高圧系では、おもに対地静電容量を通ってもどる。' },
    relay: { name: '地絡継電器（例）', role: '二次の出力を受けて、地絡かどうかを判定する。', touch: '整定値を超えると動作して、遮断器や開閉器を引外す。', trouble: '整定が低すぎると、外の事故でも動く（もらい動作）。', links: ['term'], ev: 'simp', note: '適合機種の例 K2GR など（カタログ p.2）。場面の説明用。' }
  };
  function Q(part, mat, x) { var o = { part: part, mat: mat }; for (var k in x || {}) o[k] = x[k]; return o; }
  function build(G, st, mode) {
    G.fix('body', function (g) {
      var B = Q('body', 'epoxy', { shell: true, shellAlpha: 0.16, solid: true });
      g.lathe([[RI + 0.03, -D], [RO - 0.06, -D], [RO, -D + 0.06], [RO, D - 0.06], [RO - 0.06, D], [RI + 0.03, D], [RI, D - 0.03], [RI, -D + 0.03], [RI + 0.03, -D]], 0, CY, 0, EP, B, { axis: 'z', seg: 64 });
      g.lathe([[RI + 0.004, D + 0.001], [RI + 0.05, D + 0.001], [RI + 0.05, D + 0.012], [RI + 0.004, D + 0.012]], 0, CY, 0, 0xc9cacc, Q('hole', 'silver'), { axis: 'z', seg: 64 });
      g.plate([[-0.85, 0.1], [0.85, 0.1], [0.72, 0.62], [-0.72, 0.62]], [], 1.05, 0, 0, 0, EP, B, { bv: 0.05 });
      g.plate({ b: [0, 0, 3.64, 1.1, 0.12] }, [{ b: [-1.58, 0, 0.2, 0.2, 0.1] }, { b: [1.58, 0, 0.2, 0.2, 0.1] }], 0.12, 0, 0.06, 0, 0x6f757a, Q('foot', 'zinc'), { axis: 'y' }); [-1.58, 1.58].forEach(function (x) { g.lathe([[0.1, 0], [0.2, 0], [0.2, 0.05], [0.1, 0.05]], x, 0.12, 0, 0xc9cacc, Q('foot', 'silver')); g.bolt(0.13, 0.18, x, 0.17, 0, 'y', Q('foot', 'silver')); });
      /* 端子台（位置は模式） */
      g.box(1.0, 0.34, 0.56, 0.95, CY + 0.95, 0.15, 0x2a2e33, Q('term', 'plastic'), 0.04); [0.8, 0.98, 1.16].forEach(function (x) { g.box(0.02, 0.14, 0.5, x - 0.03, CY + 1.17, 0.15, 0x2a2e33, Q('term', 'plastic')); });
      ['k', 'l', 'kt', 'lt'].forEach(function (t, i) { var x = 0.68 + i * 0.18; g.cyl(0.075, 0.05, x, CY + 1.135, 0.15, 0xc9cacc, 'y', Q('term', 'silver')); g.box(0.1, 0.02, 0.016, x, CY + 1.163, 0.15, 0x55595e, Q('term', 'steel')); });
      g.decal(0.95, 0.4, -0.0, 0.36, 0.531, { id: 'zcnp', px: 200, bg: '#e6e8e6', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.28 + 'px ' + F; x.fillText('零相変流器 ZCT', w / 2, h * 0.28, w * 0.92); x.font = '600 ' + h * 0.2 + 'px ' + F; x.fillText('200mA　φ68', w / 2, h * 0.58); x.fillText('（学習用の模型）', w / 2, h * 0.82, w * 0.9); } }, Q('body', null, { layer: 'ext-only' }));
      g.decal(0.3, 0.26, -0.78, CY + 0.5, D + 0.003, { t: 'K', fg: '#fff', px: 80, fs: 0.8 }, Q('body', null, { layer: 'ext-only' }));
      /* セパレータ（取り外し可・Y字は模式） */
      [30, 150, 270].forEach(function (d) { var a = d * Math.PI / 180; g.at(RI * 0.485 * Math.cos(a), CY + RI * 0.485 * Math.sin(a), 0, function () { g.box(RI * 0.94, 0.05, 2 * D, 0, 0, 0, 0xd9d3c6, Q('sep', 'plastic'), 0.012); }, { rz: a }); }); g.cyl(0.07, 2 * D, 0, CY, 0, 0xd9d3c6, 'z', Q('sep', 'plastic'));
    });
    /* 中：環状鉄心と二次巻線（模式） */
    var RC = (RI + RO) / 2, wp = [], turns = 44, MM = 620;
    G.fix('core', function (g) { g.lathe([[RC - 0.13, -0.17], [RC + 0.13, -0.17], [RC + 0.13, 0.17], [RC - 0.13, 0.17], [RC - 0.13, -0.17]], 0, CY, 0, 0x7d8085, Q('core', 'core', { layer: 'int', lam: 'y', solid: true }), { axis: 'z', seg: 64 }); });
    for (var i = 0; i <= MM; i++) { var th = i / MM * Math.PI * 2 * 0.9 + 0.75, ph = th * turns, c = Math.cos(ph), q = Math.sin(ph), rr = RC + 0.165 * Math.sign(c) * Math.pow(Math.abs(c), 0.5); wp.push([rr * Math.cos(th), CY + rr * Math.sin(th), 0.205 * Math.sign(q) * Math.pow(Math.abs(q), 0.5)]); }
    G.fix('wind', function (g) { g.wire(wp, 0x378add, 2.6, { part: 'wind', layer: 'int' }, false); });
    G.wire([wp[wp.length - 1], [0.9, CY + 0.7, 0.1], [0.86, CY + 1.0, 0.15]], 0x378add, 1.6, { part: 'wind', layer: 'int' });
    G.wire([wp[0], [0.86, CY + 0.9, 0.1], [1.04, CY + 1.0, 0.15]], 0x378add, 1.6, { part: 'wind', layer: 'int' });
    if (mode !== 'op') return;
    if (mode === 'op' && st.scene) return scene(G, st, RC);
    /* 一次導体（3相）：孔を前後に貫く */
    PHS.forEach(function (ph) { cable(G, ph, -2.1, 2.1); });
    relay(G, st);
    /* 電流：往路は前（+z）へ、帰路は後ろ（−z）へ。平常時は孔の中で往復がそろう */
    if (st.cur) {
      G.flow([[CP.U[0], CP.U[1], -2.1], [CP.U[0], CP.U[1], 2.1]], { speed: 0.6, m: { part: 'cable' } });
      G.flow([[CP.V[0], CP.V[1], 2.1], [CP.V[0], CP.V[1], -2.1]], { speed: 0.3, m: { part: 'cable' } });
      if (!st.fault) G.flow([[CP.W[0], CP.W[1], 2.1], [CP.W[0], CP.W[1], -2.1]], { speed: 0.3, m: { part: 'cable' } });
      else {
        G.flow([[CP.W[0], CP.W[1], 2.1], [CP.W[0], CP.W[1], 1.0]], { speed: 0.3, m: { part: 'cable' } });
        var gp = [[0.31, CY - 0.18, 2.1], [0.31, -0.6, 2.1], [2.0, -0.6, 0], [0.31, -0.6, -2.1], [0.31, CY - 0.18, -2.1]];
        G.flow(gp, { col: 'bad', speed: 0.5, m: { part: 'cable' } }); G.wire(gp, 0xb83a2b, 2, { part: 'cable', nopick: true }, true); out(G, RC, 1);
      }
    }
  }
  var PHS = ['U', 'V', 'W'], CP = { U: [0, CY + 0.37], V: [-0.32, CY - 0.185], W: [0.32, CY - 0.185] }, COL = { U: 0xc0392b, V: 0xe9e9e4, W: 0x2f6fd0 };
  function cable(G, ph, z0, z1, x) { var c = x || CP[ph], L = z1 - z0; G.cyl(0.26, L, c[0], c[1], (z0 + z1) / 2, 0x2f3438, 'z', Q('cable', 'rubber', { ph: ph })); [z0 - 0.06, z1 + 0.06].forEach(function (z) { G.cyl(0.19, 0.16, c[0], c[1], z, 0xe9dfc8, 'z', Q('cable', 'plastic', { ph: ph })); G.cyl(0.12, 0.3, c[0], c[1], z, 0xc9874a, 'z', Q('cable', 'cu', { ph: ph })); }); [z0 + 0.3, z1 - 0.3].forEach(function (z) { G.cyl(0.266, 0.12, c[0], c[1], z, COL[ph], 'z', Q('cable', 'plastic', { ph: ph })); }); }
  function relay(G, st) {
    G.box(0.95, 0.85, 0.42, 2.6, CY + 1.35, 0.15, 0xe8edf2, Q('relay', 'plastic'), 0.05); G.decal(0.8, 0.24, 2.6, CY + 1.58, 0.364, { t: '地絡継電器', fg: '#1a2a3a', px: 80, fs: 0.75 }, Q('relay'));
    var on = st.trip || (st.fault && !st.scene); G.cyl(0.11, 0.04, 2.42, CY + 1.22, 0.37, on ? 0xff4a3a : 0x6a3a36, 'z', Q('relay', on ? 'glow' : 'plastic', { emit: on ? 2.2 : 0 })); G.decal(0.32, 0.16, 2.74, CY + 1.22, 0.364, { t: on ? '動作' : '待機', fg: on ? '#b3271a' : '#4b6475', px: 70, fs: 0.8 }, Q('relay'));
    G.wire([[0.68, CY + 1.17, 0.15], [1.6, CY + 1.6, 0.15], [2.14, CY + 1.45, 0.15]], 0x378add, 2.4, { part: 'term' }); G.wire([[0.86, CY + 1.17, 0.15], [1.7, CY + 1.35, 0.15], [2.14, CY + 1.27, 0.15]], 0x378add, 2.4, { part: 'term' });
  }
  function out(G, RC, k) { var f = []; for (var j = 0; j < 16; j++) { var a = j / 16 * Math.PI * 2; f.push([RC * Math.cos(a), CY + RC * Math.sin(a), 0.26]); } G.flux(f, { speed: 0.6, w: 1.6 + 1.8 * k, m: { part: 'core', layer: 'int' } }); G.flow([[0.86, CY + 1.17, 0.15], [1.7, CY + 1.35, 0.15], [2.14, CY + 1.27, 0.15]], { speed: 0.5, m: { part: 'term' } }); G.flow([[2.14, CY + 1.45, 0.15], [1.6, CY + 1.6, 0.15], [0.68, CY + 1.17, 0.15]], { speed: 0.5, m: { part: 'term' } }); }
  /* 場面：後ろ＝電源側、前＝負荷側 */
  function scene(G, st, RC) {
    PHS.forEach(function (ph) { if (ph === 'W' && st.one) { G.tube([[CP.W[0], CP.W[1], -2.1], [CP.W[0] + 0.1, CP.W[1], -1.5], [1.6, CY - 0.2, -0.9], [1.6, CY - 0.2, 0.9], [CP.W[0] + 0.1, CP.W[1], 1.5], [CP.W[0], CP.W[1], 2.1]], 0.24, 0x2f3438, Q('cable', 'rubber', { ph: ph }), { sides: 16 }); } else cable(G, ph, -2.1, 2.1); });
    G.tagbox(1.7, 0.42, 0.3, -0.1, CY + 0.2, -2.75, ['電源側'], 'src', 0xb9c8cf); G.decal(1.4, 0.36, -0.1, CY + 0.2, -2.905, { t: '電源側', fg: '#1a2a3a', px: 90, fs: 0.8 }, Q('src'), { ry: Math.PI });
    G.tagbox(1.7, 0.42, 0.3, -0.1, CY + 0.2, 2.75, ['負荷側'], 'src', 0xb9c8cf);
    relay(G, st);
    var U = [[CP.U[0], CP.U[1], -2.4], [CP.U[0], CP.U[1], 2.4]], Vv = [[CP.V[0], CP.V[1], 2.4], [CP.V[0], CP.V[1], -2.4]], Ww = st.one ? [[CP.W[0], CP.W[1], 2.4], [CP.W[0] + 0.1, CP.W[1], 1.5], [1.6, CY - 0.2, 0.9], [1.6, CY - 0.2, -0.9], [CP.W[0] + 0.1, CP.W[1], -1.5], [CP.W[0], CP.W[1], -2.4]] : [[CP.W[0], CP.W[1], 2.4], [CP.W[0], CP.W[1], -2.4]];
    if (st.cur) { G.flow(U, { speed: 0.6 }); G.flow(Vv, { speed: 0.3 }); G.flow(Ww, { speed: 0.3 }); }
    if (st.gf === 'load') { var gp = [[CP.W[0], CP.W[1], -2.4], [CP.W[0], CP.W[1], 2.2], [0.6, 0.6, 2.35], [0.7, -0.35, 2.2], [2.1, -0.4, 0], [0.7, -0.35, -2.3], [0.4, 0.4, -2.75]]; G.flow(gp, { col: 'bad', speed: 0.7 }); G.tube([[CP.W[0], CP.W[1] - 0.24, 2.1], [0.5, 0.9, 2.2], [0.42, 0.4, 2.25], [0.7, -0.3, 2.2]], 0.05, 0xb38cff, { part: 'cable', nopick: true }, { n: 4, sides: 6 }); }
    if (st.gf === 'src') { G.flow([[CP.W[0], CP.W[1], -2.4], [0.6, 0.7, -2.4], [0.7, -0.35, -2.3], [0.5, -0.35, -2.9]], { col: 'bad', speed: 0.7 }); G.tube([[CP.W[0], CP.W[1] - 0.24, -2.1], [0.5, 0.9, -2.2], [0.42, 0.4, -2.25], [0.7, -0.3, -2.2]], 0.05, 0xb38cff, { part: 'cable', nopick: true }, { n: 4, sides: 6 }); }
    if (st.gf === 'src') G.flow([[1.9, -0.35, 2.6], [CP.W[0], CP.W[1], 2.2], [CP.W[0], CP.W[1], -2.2]], { col: 'bad', n: 5, speed: 0.4 });
    G.box(4.6, 0.05, 6.2, 0.3, -0.42, 0, 0x8a6a4a, Q('earth', 'paper', { nolabel: false }), 0.02);
    if (st.f > 0.02) out(G, RC, st.f);
  }
  function inOp(s, m) { return m === 'op'; }
  var labels = [
    { part: 'hole', t: '貫通孔 φ68', p: [0, CY + 0.8, 0.7], layer: 'ext-only' },
    { part: 'sep', t: 'セパレータ', p: [-0.5, CY + 0.2, 0.75], layer: 'ext-only' },
    { part: 'body', t: 'モールド本体', p: [-1.3, CY - 0.6, 0.6] },
    { part: 'foot', t: '取付脚', p: [-1.6, -0.15, 0.6] },
    { part: 'term', t: '二次端子 M5', p: [0.95, CY + 1.4, 0.4] },
    { part: 'core', t: '環状鉄心（模式）', p: [-1.0, CY + 0.6, 0.3], layer: 'int' },
    { part: 'wind', t: '二次巻線（模式）', p: [0.95, CY - 0.75, 0.4], layer: 'int' },
    { part: 'cable', t: 'U', p: [0, CY + 0.36, 2.35], layer: 'int' }, { t: 'V', p: [-0.31, CY - 0.18, 2.35], layer: 'int', when: inOp }, { t: 'W', p: [0.31, CY - 0.18, 2.35], layer: 'int', when: inOp },
    { part: 'relay', t: '地絡継電器（例）', p: [2.6, CY + 1.85, 0.15], layer: 'int' },
    { t: '孔の外を通る帰り道（地絡電流）', p: [2.0, -0.85, 0], hot: true, layer: 'int', when: function (s) { return s.fault; } },
    { t: '合計が0にならない → 磁束が回る', p: [-1.2, CY + 1.2, 0.3], hot: true, layer: 'int', when: function (s) { return s.fault; } }
  ];
  var base = { cur: false, fault: false };
  var scenarios = [
    { name: 'ふだん（地絡なし）', steps: [
      { t: '3本の電流が孔を通る', x: 'ある瞬間を切り取ると、前へ流れる電流と後ろへ戻る電流がちょうど同じ量（3本の合計が0）。それぞれがつくる磁束が打ち消し合い、鉄心に磁束は回らない。二次には何も出ない。', s: 'ok', st: { cur: true, fault: false } }
    ] },
    { name: '地絡が起きたとき', steps: [
      { t: '負荷側の W 相で地絡', x: 'W 相の電流の一部が、孔の中を戻らずに、大地・ケーブルの遮へい・対地静電容量など孔の外の道を通って戻る（赤い粒）。孔の中の合計が0でなくなる（零相電流）。', s: 'ng', st: { fault: true } },
      { t: '鉄心に磁束が回り、二次に出力が出る', x: '合計の分だけ磁束が鉄心を回り（青い破線）、二次巻線に電流が流れて地絡継電器へ届く。継電器が整定値と比べて判定する。', s: 'warn', st: {}, hz: '定格零相一次電流200mAは、継電器の動作の目安とは別の値。電流値・位相・継電器の動作は、この図では計算していない。' }
    ] }
  ];
  /* ---------- いじる ---------- */
  function calc(L, x) { var V = Object.assign({}, L, x), k = V.gf === 'load' ? 1 : V.gf === 'src' ? 0.3 : V.one && V.cur ? 0.9 : 0; return Object.assign({}, x, { f: k, trip: !V.wire && (V.gf === 'load' || (V.one && V.cur) || (V.gf === 'src' && V.low)) }); }
  var ops = {
    init: { scene: true, cur: true, fault: false, gf: '', one: false, wire: false, low: false, f: 0, trip: false },
    hello: '地絡させてみてください', about: 'ZCT は「3本の合計」だけを見る変流器。地絡の場所や、電線の通し方で、出力がどう変わるかを試せます。',
    tries: [{ t: '負荷側で地絡したら？', ops: ['load'] }, { t: '電源側（よその設備）で地絡したら？', ops: ['src'] }, { t: '電線を1本、孔の外に出したら？', ops: ['one'] }, { t: '整定が低すぎたら？', ops: ['low', 'src'] }],
    read: function (s) { return [['負荷電流', s.cur ? '流れている' : 'なし'], ['孔の中の合計', s.f > 0.5 ? '0ではない' : s.f > 0.02 ? '少しだけ' : '0', s.f > 0.5 ? 'on' : s.f > 0.02 ? 'warn' : 'good'], ['二次の出力', s.wire ? '線が外れている' : s.f > 0.5 ? 'あり' : s.f > 0.02 ? 'わずか' : 'なし', s.wire ? 'on' : ''], ['継電器', s.trip ? '動作' : '待機', s.trip ? 'on' : 'good'], ['整定', s.low ? '低すぎ' : '適正', s.low ? 'warn' : '']]; },
    list: [
      { id: 'load', g: '地絡させる', t: function (L) { return L.gf === 'load' ? '負荷側の地絡を直す' : '負荷側で地絡させる'; }, tag: '負荷側で地絡', on: function (L) { return L.gf === 'load'; }, part: 'cable', at: [CP.W[0], CP.W[1], 2.1], do: function (L) {
        if (L.gf === 'load') return { t: '地絡を直した', x: '孔の中の合計が0にもどった。', seq: [{ t: '地絡した所を直す', p: 'cable', st: calc(L, { gf: '' }) }] };
        var q = [{ t: 'W相の電流の一部が、大地へ流れ出る', p: 'cable', s: 'warn', st: Object.assign(calc(L, { gf: 'load' }), { trip: false }) }, { t: '大地を通ってもどる分は、孔の外を回る', p: 'earth' }, { t: '孔の中の合計が0でなくなり、鉄心に磁束が回る', p: 'core' }, L.wire ? { t: '二次の線が外れているので、継電器に届かない', p: 'term', s: 'ng', w: 1.6 } : { t: '二次巻線に電流が流れ、継電器が動作する', p: 'relay', s: 'warn', st: { trip: true } }];
        return { s: L.wire ? 'ng' : 'warn', t: L.wire ? '地絡しているのに、何も起きない' : '継電器が動作した', x: L.wire ? '事故が続き、上位（電力会社側）の継電器が動いて、まわりまで停電するおそれ。' : '3本の電流の合計（零相電流）だけが出力になる。負荷電流がどんなに大きくても、合計が0なら出力は0。', seq: q };
      } },
      { id: 'src', g: '地絡させる', t: function (L) { return L.gf === 'src' ? '電源側の地絡を直す' : '電源側（よそ）で地絡させる'; }, tag: '電源側で地絡', on: function (L) { return L.gf === 'src'; }, part: 'cable', at: [CP.W[0], CP.W[1], -2.1], do: function (L) {
        if (L.gf === 'src') return { t: '地絡を直した', x: '', seq: [{ t: '地絡した所を直す', p: 'cable', st: calc(L, { gf: '' }) }] };
        return { s: L.low ? 'ng' : 'ok', t: L.low ? 'もらい動作：よその事故で停電した' : 'わずかな出力だけで、動作しなかった', x: L.low ? '構内のケーブルの対地静電容量を通って、わずかな電流が逆向きに孔を通る。整定が低すぎて、それで動いてしまった。' : '地絡点は ZCT より電源側なので、大きな電流は孔を通らない。ただし構内のケーブルの対地静電容量の分だけ、逆向きの小さな電流が通る。', hz: '構内のケーブルが長いと、この電流が大きくなる。向きを見分ける方向性（DGR）の継電器を使う理由。', seq: [{ t: '電源側の W相が地絡する', p: 'cable', s: 'warn', st: Object.assign(calc(L, { gf: 'src' }), { trip: false }) }, { t: '構内のケーブルの静電容量から、小さな電流が逆向きに流れ出す', p: 'cable' }, L.low && !L.wire ? { t: '整定が低すぎて、継電器が動作する', p: 'relay', s: 'ng', st: { trip: true } } : { t: '整定値より小さいので、動作しない', p: 'relay' }] };
      } },
      { id: 'cur', g: '運転する', t: function (L) { return L.cur ? '負荷電流を止める' : '負荷電流を流す'; }, part: 'cable', do: function (L) { return { t: L.cur ? '負荷電流が止まった' : '負荷電流が流れた', x: L.one ? (L.cur ? '出力も消えた。' : '1本が孔の外なので、流れたとたんに出力が出る。') : '負荷電流を変えても、ZCT の出力は0のまま。', s: L.one && !L.cur ? 'ng' : 'ok', seq: [{ t: L.cur ? '負荷を切る' : '負荷を入れる', p: 'cable', st: calc(L, { cur: !L.cur }) }] }; } },
      { id: 'one', g: 'わざとまちがえる', bad: true, t: function (L) { return L.one ? '3本とも孔に通す' : 'W相だけ孔の外に出す'; }, on: function (L) { return L.one; }, tag: '電線の通し方', at: [0, CY, 0.7], part: 'hole', do: function (L) { return L.one ? { t: '合計が0にもどった', x: '', seq: [{ t: '3本そろえて孔に通す', p: 'hole', st: calc(L, { one: false }) }] } : { s: L.cur ? 'ng' : 'warn', t: L.cur ? '地絡していないのに動作した' : 'いまは電流がないので、出力もない', x: L.cur ? '孔を通るのが U と V だけになり、合計が0にならない。ZCT から見ると、W相の負荷電流がそのまま零相電流に見える。' : '負荷電流を流すと、違いが出る。', hz: 'ケーブルを引き直したあとは、3本ともそろって同じ向きに通っているかを確かめる。', seq: [{ t: 'W相の電線を、孔の外に通す', p: 'cable', s: 'warn', st: Object.assign(calc(L, { one: true }), { trip: false }) }].concat(L.cur ? [{ t: '孔の中の合計が0でなくなる', p: 'core', s: 'ng' }, { t: '継電器が誤って動作する', p: 'relay', s: 'ng', st: { trip: !L.wire } }] : []) }; } },
      { id: 'wire', g: 'わざとまちがえる', bad: true, t: function (L) { return L.wire ? '二次の線をつなぐ' : '二次の線を外す'; }, on: function (L) { return L.wire; }, part: 'term', do: function (L) { return L.wire ? { t: '二次の線がつながった', x: '', seq: [{ t: '端子台に線をつなぐ', p: 'term', st: calc(L, { wire: false }) }] } : { s: 'warn', t: 'ふだんは、まったく気づかない', x: '出力が0なのは正常なときと同じ。だから、継電器の試験では ZCT の試験端子（kt・lt）に電流を流して、ZCT から継電器までまとめて確かめる。', seq: [{ t: 'ZCT の二次の線が外れる', p: 'term', s: 'warn', st: calc(L, { wire: true }) }] }; } },
      { id: 'low', g: 'わざとまちがえる', bad: true, t: function (L) { return L.low ? '整定を適正にもどす' : '継電器の整定を下げすぎる'; }, on: function (L) { return L.low; }, part: 'relay', do: function (L) { return L.low ? { t: '整定をもどした', x: '', seq: [{ t: '整定値を直す', p: 'relay', st: calc(L, { low: false }) }] } : { s: 'warn', t: '感度は上がるが、もらい動作しやすくなる', x: 'この状態で「電源側（よそ）で地絡させる」を試すと、違いがわかる。', seq: [{ t: '整定値を下げすぎる', p: 'relay', s: 'warn', st: calc(L, { low: true }) }] }; } }
    ]
  };
  function explode(part, m, c) { return { body: [0, 0, -2.2], hole: [0, 0, 2.4], sep: [0, 0, 1.6], foot: [0, -0.9, 0], term: [0.7, 0.9, 0], core: [0, 0, 0], wind: [0, 0, 0.0], cable: false, relay: false }[part]; }

  function stateList(st) { return [['孔の中の電流の合計', st.fault ? '0ではない（零相電流）' : '0', !!st.fault], ['鉄心の磁束', st.fault ? '回る' : 'なし', !!st.fault], ['二次出力', st.fault ? 'あり' : 'なし', !!st.fault]]; }
  function svgUpdate(svg, st) {
    var g = svg.querySelector('#zc-fault'); if (g) g.style.display = st.fault ? '' : 'none';
    var o = svg.querySelector('#zc-out'); if (o) o.textContent = st.fault ? '二次出力：あり' : '二次出力：なし';
  }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.zct = {
    title: '零相変流器 ZCT', parts: parts, partOrder: ['body', 'hole', 'sep', 'foot', 'term', 'core', 'wind', 'cable', 'relay', 'src', 'earth'],
    initial: base, build: build, ops: ops, explode: explode, labels: labels, scenarios: scenarios, stateList: stateList, svg: '#zctWire', svgUpdate: svgUpdate,
    view: { yaw: -0.55, pitch: 0.25 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.05 }, side: { label: '横', yaw: -1.57, pitch: 0.1 } },
    modeView: { op: { yaw: -0.85, pitch: 0.24 }, int: { yaw: -0.6, pitch: 0.2 }, exp: { yaw: -0.9, pitch: 0.2 } },
    banner: { ext: ['参考：オムロン OTG-N68', '!外形の丸み・寸法比は外形図と未照合'], int: ['!中は模式：鉄心と巻線の形は資料に記述がない'], op: ['!電流の大きさ・位相は表していない'], wire: [] }
  };
})();
