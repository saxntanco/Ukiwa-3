/* 計器用変圧器（参考：三菱電機 PD-100HF 6600/110V・ヒューズ付・モールド形）
   外観は利用者の実機写真と仕様（ヒューズ PL-G 7.2/3.6kV T1A 40kA・φ15×110）。
   外形の比はカタログ p.63 図2（PD-50HF・PD-100HF形）に合わせた：幅155・奥行195・高さ173、一次端子 U–V の間隔90、
   取付寸法 90×140（4-M8）、取付脚の長さ160、鉄心の奥行は約105（図からの読み取り）、質量8.5kg。 1 = 約107mm（幅155 = 1.45）
   内部（鉄心・巻線・リード）は資料がなく模式。ヒューズの手前・奥のどちらが電源側かは未確認。 */
(function () {
  'use strict';
  var BROWN = 0x8a4b2e, GREY = 0x6b7075, CU = 0xc9874a, SILV = 0xc9cacc, FUSE = 0xe2e2de;
  var FX = { U: -0.42, V: 0.42 }, FY = 1.45, FZ = 0.08, ZT = 0.62, ZR = -0.45, ZS = 0.56;
  var parts = {
    top: { name: '一次側のモールド（茶色）', role: '一次の高圧部分を樹脂で固めた部分。2本のヒューズを、中央の仕切りで分けて載せている。', links: ['fuseU', 'fuseV', 'body'], ev: 'doc', note: '形は利用者の実機写真による。寸法比は外形図に合わせた：幅155・奥行195・高さ173mm、U–V の間隔90mm（カタログ p.63 図2）。' },
    body: { name: '本体（灰色）・銘板', role: '鉄心と巻線を固めた本体。銘板に 6600/110V、1.0・1P、100VA、耐電圧 22/60kV、制限負荷 200VA などが書かれている。', links: ['top', 'sec', 'feet'], ev: 'doc', note: '銘板の値は利用者の実機写真による。' },
    fuseU: { name: '一次ヒューズ（U）', role: 'VT が絶縁破壊したとき、主回路の短絡事故に広がる前に VT 回路を切り離すためのヒューズ。VT そのものを守るためではない。', touch: '抜くと一次回路が切れ、二次の電圧が出なくなる。必ず停電してから。', trouble: '切れると、電圧計が下がり、不足電圧継電器（UVR）が動くことがある。', links: ['termU', 'prim'], ev: 'doc', note: 'PL-G 7.2/3.6kV T1A 40kA（仕様）。φ15×110（ヒューズカタログ p.7）。ヒューズの役割はカタログ p.12。' },
    fuseV: { name: '一次ヒューズ（V）', role: 'U 側と同じ。一次巻線のもう一方の端につながる。', touch: 'U 側と同じ。', links: ['termV', 'prim'], ev: 'doc', note: 'U 側と同じ資料。' },
    termU: { name: '一次接続端子 U（手前のキャップ）', role: '主回路の U 相をつなぐところ。耐圧試験では U と V を短絡してから試験電圧をかける。', links: ['fuseU'], ev: 'unk', note: '手前のキャップ側が電源側（表）かどうかは未確認。ヒューズを抜いてテスターで確かめる（下の説明）。' },
    termV: { name: '一次接続端子 V（手前のキャップ）', role: '主回路の V 相をつなぐところ。', links: ['fuseV'], ev: 'unk', note: 'U と同じく未確認。' },
    sec: { name: '二次端子 u・v', role: '電圧計・継電器へつなぐ 110V の端子。二次を短絡すると大きな電流が流れて巻線を傷めるので、短絡しない（耐圧試験のときは別）。', touch: '短絡させてはいけない（CT とは逆）。開放はしてもよい。', trouble: '短絡すると大きな電流が流れて、巻線が焼ける。一次ヒューズが先に切れるとは限らない。', links: ['secw', 'body'], ev: 'doc', note: '二次短絡の禁止はカタログ p.5。端子の位置は実機写真による。' },
    feet: { name: '取付脚', role: '盤に取付ける金具。外箱・取付足は接地する。', trouble: '接地が外れると、絶縁が落ちたときに外箱に電圧が出る。', links: ['body'], ev: 'doc', note: '接地はカタログ p.5〜6。形は写真による簡略化。' },
    core: { name: '鉄心（模式）', role: '一次と二次の巻線を通る磁束の通り道。', links: ['prim', 'secw'], ev: 'unk', note: '形・寸法は資料がなく未確認。原理を示す模式。' },
    prim: { name: '一次巻線（模式）', role: '細い線を多く巻いた巻線。6600V がかかる。巻数は二次の 60 倍（6600÷110）。', trouble: '絶縁が破れると、主回路の短絡になる。一次ヒューズが、その部分だけを切り離す。', links: ['fuseU', 'fuseV', 'core'], ev: 'unk', note: '巻数比は定格から計算。配置・重ね方は未確認の模式。' },
    secw: { name: '二次巻線（模式）', role: '太い線を少なく巻いた巻線。110V が出る。', links: ['core', 'sec'], ev: 'unk', note: '配置は未確認の模式。' },
    bus: { name: '高圧の主回路（U・V）', role: 'VT の一次につながる高圧の2相。', links: ['termU', 'termV'], ev: 'simp', note: '場面の説明用。' },
    meter: { name: '電圧計・継電器（UVR など）', role: '二次の110Vを受けて、高圧の電圧を表示・判定する。', links: ['sec'], ev: 'simp', note: '場面の説明用。目盛りは60倍したkV表示。' },
    test: { name: '耐圧試験器・試験の結線', role: '試験のときだけつなぐ。U–V を短絡したところに試験電圧（6,600V 系は 10,350V）をかける。E 端子は接地。', links: ['termU', 'termV'], ev: 'simp', note: '一般的な結線を描いた。試験条件は作業責任者の指示に従う。' }
  };
  function Q(part, mat, x) { var o = { part: part, mat: mat }; for (var k in x || {}) o[k] = x[k]; return o; }
  function build(G, st, mode) {
    G.fix('body', function (g) {
      /* 取付脚（長さ160、取付寸法 90×140） */
      [-0.45, 0.45].forEach(function (x) { g.plate({ b: [x, 0, 0.3, 1.5, 0.05] }, [{ b: [x, 0.65, 0.09, 0.13, 0.045] }, { b: [x, -0.65, 0.09, 0.13, 0.045] }], 0.05, 0, 0.03, 0, 0xb8bcc0, Q('feet', 'zinc'), { axis: 'y' }); });
      /* 本体（灰色：鉄心のまわり）と銘板 */
      g.box(1.3, 0.76, 1.0, 0, 0.45, 0, GREY, Q('body', 'paint', { shell: true, shellAlpha: 0.12, solid: true }), 0.05);
      g.box(0.64, 0.36, 0.012, 0, 0.5, 0.503, SILV, Q('body', 'silver', { layer: 'ext-only' }), 0.004);
      g.decal(0.61, 0.33, 0, 0.5, 0.5105, { id: 'vtnp', px: 330, bg: '#e6e8e6', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.15 + 'px ' + F; x.fillText('計 器 用 変 圧 器', w / 2, h * 0.13); x.textAlign = 'left'; x.font = '600 ' + h * 0.11 + 'px ' + F; ['6600/110V　100VA', '1.0・1P　制限負荷 200VA', '耐電圧 22/60kV', '（学習用の模型）'].forEach(function (t, i) { x.fillText(t, w * 0.06, h * (0.35 + i * 0.165), w * 0.9); }); } }, { part: 'body', layer: 'ext-only' });
      /* 二次端子（下の前） */
      g.box(0.4, 0.13, 0.16, 0, 0.1, 0.55, BROWN, Q('body', 'epoxy', { shell: true, shellAlpha: 0.12, solid: true }), 0.02);
      [-0.1, 0.1].forEach(function (x, i) { g.cyl(0.045, 0.02, x, 0.1, 0.635, 0xc9874a, 'z', Q('sec', 'cu', { cond: 's' })); g.cyl(0.018, 0.1, x, 0.1, 0.67, SILV, 'z', Q('sec', 'silver', { cond: 's' })); g.cyl(0.035, 0.025, x, 0.1, 0.665, SILV, 'z', Q('sec', 'silver', { cond: 's' }), { seg: 6 }); g.decal(0.07, 0.06, x, 0.19, 0.505, { t: i ? 'v' : 'u', fg: '#fff', px: 70, fs: 1 }, Q('sec')); });
      /* 茶色のモールド：底・左右の壁・中央の仕切り */
      var B = Q('top', 'epoxy', { shell: true, shellAlpha: 0.13, solid: true });
      g.box(1.45, 0.17, 1.82, 0, 0.9, 0, BROWN, B, 0.05); [-0.67, 0.67].forEach(function (x) { g.plate([[-0.91, 0.9], [0.91, 0.9], [0.91, 1.38], [0.84, 1.45], [-0.84, 1.45], [-0.91, 1.38]], [], 0.1, x, 0, 0, BROWN, B, { axis: 'x' }); }); g.plate([[-0.91, 0.9], [0.91, 0.9], [0.91, 1.55], [0.84, 1.63], [-0.84, 1.63], [-0.91, 1.55]], [], 0.09, 0, 0, 0, 0x7a4027, B, { axis: 'x' });
      [-0.42, 0.42].forEach(function (x) { g.ins(0.13, 0.19, 0.38, 3, x, 1.16, ZT - 0.02, BROWN, B, { tip: 0.02 }); g.ins(0.13, 0.19, 0.38, 3, x, 1.16, ZR, BROWN, B, { tip: 0.02 }); });
    });
    /* ヒューズ（前後方向に寝かせて載る。φ15×110） */
    ['U', 'V'].forEach(function (ph) {
      var x = FX[ph], cond = ph, fp = ph === 'U' ? 'fuseU' : 'fuseV', tp = ph === 'U' ? 'termU' : 'termV', out = ph === 'U' ? (st.fout || 0) : 0, bl = ph === 'U' && st.fblown;
      G.at(0, out * 0.75, out * 0.35, function () {
        G.lathe([[0.05, -0.42], [0.07, -0.42], [0.07, 0.42], [0.05, 0.42], [0.05, -0.42]], x, FY, FZ, bl ? 0x9c8a72 : FUSE, Q(fp, 'ceramic', { shell: true, shellAlpha: 0.5, solid: true, cond: out > 0.1 ? 'x' : cond }), { axis: 'z', seg: 28 }); [-0.46, 0.46].forEach(function (d) { G.lathe([[0, -0.06], [0.07, -0.06], [0.078, -0.05], [0.078, 0.05], [0.07, 0.06], [0, 0.06]], x, FY, FZ + d, SILV, Q(fp, 'silver', { cond: out > 0.1 ? 'x' : cond }), { axis: 'z', seg: 28 }); });
        if (bl) { G.rod([x, FY, FZ - 0.4], [x, FY, FZ - 0.1], 0.008, 0xc9cacc, Q(fp, 'silver', { layer: 'int' })); G.rod([x, FY, FZ + 0.16], [x, FY, FZ + 0.4], 0.008, 0xc9cacc, Q(fp, 'silver', { layer: 'int' })); } else G.rod([x, FY, FZ - 0.4], [x, FY, FZ + 0.4], 0.008, 0xc9cacc, Q(fp, 'silver', { layer: 'int', cond: cond }));
      });
      G.fix('clip' + ph, function (g) {
        [[ZT - 0.02, tp], [ZR, fp]].forEach(function (q) { g.box(0.2, 0.03, 0.12, x, FY - 0.1, q[0], 0xc9874a, Q(q[1], 'cu', { cond: cond }), 0.006); [-0.085, 0.085].forEach(function (d) { g.plate([[-0.05, -0.1], [0.05, -0.1], [0.05, 0.05], [0.03, 0.09], [-0.03, 0.09], [-0.05, 0.05]], [], 0.014, x + d, FY, q[0], 0xc9874a, Q(q[1], 'cu', { cond: cond }), { axis: 'x' }); }); });
        g.lathe([[0, -0.05], [0.1, -0.05], [0.105, -0.03], [0.1, 0.03], [0, 0.04]], x, FY - 0.02, ZT + 0.13, 0xb8b8b4, Q(tp, 'silver', { cond: cond }), { axis: 'z' }); g.cyl(0.03, 0.1, x, FY - 0.02, ZT + 0.2, 0xb8b8b4, 'z', Q(tp, 'silver', { cond: cond })); g.cyl(0.055, 0.03, x, FY - 0.02, ZT + 0.19, 0xb8b8b4, 'z', Q(tp, 'silver', { cond: cond }), { seg: 6 });
        g.decal(0.14, 0.13, x + (x > 0 ? 0.29 : -0.29) * 0.99, 1.2, 0.917, { t: ph, fg: '#fff', px: 80, fs: 0.95 }, Q('top', null, { modes: ['ext', 'exp', 'op'] }));
      });
    });
    /* ---- 内部（模式） ---- */
    var K = 0x7d8085;
    G.box(0.8, 0.07, 0.3, 0, 0.72, 0, K, { part: 'core', layer: 'int', mat: 'core' }, 0.004);
    G.box(0.8, 0.07, 0.3, 0, 0.16, 0, K, { part: 'core', layer: 'int', mat: 'core' }, 0.004);
    G.box(0.08, 0.49, 0.3, -0.36, 0.44, 0, K, { part: 'core', layer: 'int', mat: 'core' }, 0.004);
    G.box(0.08, 0.49, 0.3, 0.36, 0.44, 0, K, { part: 'core', layer: 'int', mat: 'core' }, 0.004);
    G.box(0.12, 0.49, 0.3, 0, 0.44, 0, K, { part: 'core', layer: 'int', mat: 'core' }, 0.004);
    G.fix('coils', function (g) {
      var a = [[0.085, -0.2]], b = [[0.17, -0.2]], i, y; for (i = 0; i < 9; i++) { y = -0.195 + i * 0.043; a.push([0.135, y], [0.146, y + 0.012], [0.146, y + 0.03], [0.135, y + 0.042]); } a.push([0.085, 0.2], [0.085, -0.2]); for (i = 0; i < 30; i++) { y = -0.198 + i * 0.0132; b.push([0.243, y], [0.249, y + 0.004], [0.249, y + 0.009], [0.243, y + 0.013]); } b.push([0.17, 0.2], [0.17, -0.2]);
      g.lathe(a, 0, 0.44, 0, 0x3a86d0, Q('secw', 'cable', { layer: 'int', cond: 's' }), { seg: 40 }); g.lathe(b, 0, 0.44, 0, 0xb06a38, Q('prim', 'coil', { layer: 'int', cond: 'prim', shell: true, shellAlpha: 0.6, solid: true }), { seg: 44 });
      [-0.215, 0.215].forEach(function (d) { g.lathe([[0.08, -0.01], [0.262, -0.01], [0.262, 0.01], [0.08, 0.01], [0.08, -0.01]], 0, 0.44 + d, 0, 0xd9c9a3, Q('prim', 'paper', { layer: 'int' })); });
    });
    G.wire([[-0.14, 0.64, -0.12], [-0.3, 1.0, -0.35], [FX.U, FY - 0.08, ZR]], CU, 2.5, { part: 'prim', layer: 'int', cond: 'U' });
    G.wire([[0.14, 0.64, -0.12], [0.3, 1.0, -0.35], [FX.V, FY - 0.08, ZR]], CU, 2.5, { part: 'prim', layer: 'int', cond: 'V' });
    G.wire([[-0.06, 0.26, 0.1], [-0.09, 0.1, 0.4], [-0.09, 0.05, ZS - 0.04]], 0x185fa5, 2.5, { part: 'secw', layer: 'int' });
    G.wire([[0.06, 0.26, 0.1], [0.09, 0.1, 0.4], [0.09, 0.05, ZS - 0.04]], 0x185fa5, 2.5, { part: 'secw', layer: 'int' });
    /* 試験の結線（耐圧の場面だけ） */
    if (mode !== 'ext' && st.test) {
      var T = [1.05, 1.95, 0.7], ZE = 0.95;
      G.box(0.36, 0.22, 0.26, T[0], T[1], T[2], 0xfdeee8, { part: 'test', layer: 'int' });
      G.wire([[T[0] - 0.18, T[1], T[2]], [0.2, 1.98, 0.9], [FX.U, 1.7, 0.85], [FX.U, FY, ZT + 0.08]], 0xd85a30, 4, { part: 'test', layer: 'int', cond: 'U' });
      if (st.short) G.wire([[FX.U, FY, ZT + 0.09], [-0.22, 1.82, ZT + 0.2], [0.22, 1.82, ZT + 0.2], [FX.V, FY, ZT + 0.09]], 0xd85a30, 3.5, { part: 'test', layer: 'int', cond: 'U' });
      if (st.vgnd) G.wire([[FX.V, FY, ZT + 0.09], [0.8, 1.1, ZE - 0.05], [0.9, 0.1, ZE], [0.95, -0.03, ZE]], 0x3b6d11, 3.5, { part: 'test', layer: 'int' });
      G.wire([[-0.09, 0.05, ZS + 0.03], [0, -0.02, ZS + 0.12], [0.09, 0.05, ZS + 0.03]], 0x3b6d11, 3, { part: 'sec', layer: 'int' });
      G.wire([[0, -0.02, ZS + 0.12], [0.5, -0.03, ZE], [0.95, -0.03, ZE]], 0x3b6d11, 3, { part: 'feet', layer: 'int' });
      G.wire([[0.45, 0.05, 0.75], [0.8, -0.03, ZE - 0.05], [0.95, -0.03, ZE]], 0x3b6d11, 2.5, { part: 'feet', layer: 'int' });
      G.wire([[T[0], T[1] - 0.11, T[2]], [T[0] + 0.05, 0.4, ZE], [0.98, -0.03, ZE]], 0x3b6d11, 2.5, { part: 'test', layer: 'int' });
      G.box(0.26, 0.03, 0.18, 0.98, -0.04, ZE, 0x3b6d11, { part: 'feet', layer: 'int' });
    }
    if (mode === 'op' && st.scene) return scene(G, st);
    /* 電流と磁束 */
    if (mode !== 'ext') {
      if (st.iex) {
        var path = [[FX.U, FY, ZT + 0.08], [FX.U, FY, ZR], [-0.3, 1.0, -0.35], [-0.14, 0.64, -0.12], [-0.2, 0.52, 0.12], [0.2, 0.4, 0.12], [0.14, 0.64, -0.12], [0.3, 1.0, -0.35], [FX.V, FY, ZR], [FX.V, FY, ZT + 0.08]];
        if (st.vgnd) path = path.concat([[0.8, 1.1, 0.9], [0.9, 0.1, 0.95], [0.95, -0.03, 0.95]]);
        G.flow(path, { col: st.bad ? 'bad' : 'cur', speed: st.bad ? 0.9 : 0.25, n: st.bad ? 22 : 10, m: { part: 'prim', layer: 'int' } });
      }
      if (st.isec) G.flow([[-0.09, 0.05, ZS + 0.03], [-0.09, 0.1, 0.4], [-0.06, 0.26, 0.1], [0, 0.34, 0.13], [0.06, 0.26, 0.1], [0.09, 0.1, 0.4], [0.09, 0.05, ZS + 0.03], [0, -0.02, ZS + 0.12], [-0.09, 0.05, ZS + 0.03]], { col: st.bad ? 'bad' : 'cur', speed: st.bad ? 1.0 : 0.3, m: { part: 'secw', layer: 'int' } });
      if (st.flux > 0.01) {
        [-1, 1].forEach(function (s) {
          G.flux([[0, 0.76, 0.17], [0.36 * s, 0.76, 0.17], [0.36 * s, 0.12, 0.17], [0, 0.12, 0.17]], { speed: 0.4, w: 1.2 + 2.6 * st.flux, m: { part: 'core', layer: 'int' } });
        });
      }
    }
  }
  /* 場面：高圧母線・電圧計・二次の開閉器 */
  function scene(G, st) {
    ['U', 'V'].forEach(function (ph) { var x = FX[ph]; G.tube([[x, FY - 0.02, ZT + 0.24], [x, FY + 0.05, ZT + 0.55], [x, 2.1, ZT + 0.6], [x, 2.55, ZT + 0.5]], 0.035, 0xc9874a, Q('bus', 'cu', { cond: 'B' + ph }), { sides: 8 }); });
    G.tagbox(1.4, 0.32, 0.24, 0, 2.68, ZT + 0.48, [st.pw ? '高圧 6,600V' : '高圧 停電'], 'bus', st.pw ? 0xd9685a : 0x7fb491);
    var c = [1.35, 0.5, 1.0]; G.box(0.62, 0.62, 0.16, c[0], c[1], c[2], 0x2a2e33, Q('meter', 'plastic'), 0.03);
    G.decal(0.52, 0.52, c[0], c[1], c[2] + 0.0815, { id: 'vmm', px: 260, bg: '#f7f7f2', draw: function (x, w, h, F) { x.strokeStyle = x.fillStyle = '#1b2733'; x.lineWidth = 2.5; x.textAlign = 'center'; x.textBaseline = 'middle'; x.beginPath(); x.arc(w / 2, h * 0.72, w * 0.42, Math.PI * 1.17, Math.PI * 1.83); x.stroke(); for (var i = 0; i <= 4; i++) { var a = Math.PI * (1.17 + 0.66 * i / 4); x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * w * 0.42, h * 0.72 + Math.sin(a) * w * 0.42); x.lineTo(w / 2 + Math.cos(a) * w * 0.36, h * 0.72 + Math.sin(a) * w * 0.36); x.stroke(); x.font = '700 ' + h * 0.08 + 'px ' + F; x.fillText(['0', '2', '4', '6', '8'][i], w / 2 + Math.cos(a) * w * 0.29, h * 0.72 + Math.sin(a) * w * 0.29); } x.font = '800 ' + h * 0.13 + 'px ' + F; x.fillText('kV', w / 2, h * 0.87); } }, Q('meter'));
    var a = Math.PI * (0.83 - 0.66 * Math.min(1, (st.ndl || 0) / 8)), p0 = [c[0], c[1] - 0.11, c[2] + 0.09]; G.rod(p0, [p0[0] + Math.cos(a) * 0.21, p0[1] + Math.sin(a) * 0.21, p0[2]], 0.007, 0xc0392b, Q('meter', 'paint'));
    var S1 = [-0.1, 0.1, 0.73], S2 = [0.1, 0.1, 0.73];
    G.tube([S2, [0.35, 0.1, 1.0], [0.8, 0.35, 1.05], [c[0] - 0.31, 0.45, c[2]]], 0.018, 0x3a86d0, Q('meter', 'cable', { cond: 's' }), { sides: 8 }); G.tube([S1, [0.2, -0.0, 1.15], [0.8, 0.1, 1.2], [c[0] - 0.31, 0.28, c[2]]], 0.018, 0x3a86d0, Q('meter', 'cable', { cond: 's' }), { sides: 8 });
    if (!st.nog) G.tube([S1, [-0.25, 0.02, 0.95], [-0.45, 0.05, 0.75]], 0.016, 0x3b8a2b, Q('feet', 'cable'), { sides: 8 });
    if (st.ss) G.tube([[-0.1, 0.1, 0.72], [-0.05, 0.02, 0.8], [0.05, 0.02, 0.8], [0.1, 0.1, 0.72]], 0.026, 0xd8492c, Q('sec', 'cable'), { sides: 8 });
    if (st.gen) { G.tagbox(0.6, 0.4, 0.3, 0.9, 0.1, 1.75, ['試験器 110V'], 'test', 0xe0a030); G.tube([[0.75, 0.25, 1.7], [0.5, 0.2, 1.3], S2], 0.018, 0xd8492c, Q('test', 'cable'), { sides: 8 }); G.tube([[0.65, 0.1, 1.7], [0.3, 0.0, 1.35], S1], 0.018, 0xd8492c, Q('test', 'cable'), { sides: 8 }); }
    if (st.heat > 0.3) for (var q = 0; q < 6; q++) { var u = ((st.tm || 0) * 0.35 + q / 6) % 1; G.cyl(0.06 + u * 0.15, 0.1 + u * 0.2, -0.3 + q * 0.12, 0.95 + u * 0.9, 0.3 * Math.sin(q * 2), 0x9aa0a6, 'y', { part: 'secw', alpha: (1 - u) * 0.32, mat: 'paper', nopick: true, nolabel: true, nofit: true }); }
    if (st.inn) G.tube([[-0.2, 0.62, 0.2], [-0.05, 0.5, 0.26], [-0.18, 0.4, 0.24], [0.02, 0.28, 0.27]], 0.02, 0xb38cff, { part: 'prim', nopick: true }, { n: 3, sides: 6 });
    var ok = st.pw && st.fout < 0.1 && !st.fblown, up = [[FX.U, 2.5, ZT + 0.5], [FX.U, FY, ZT + 0.2], [FX.U, FY, ZR], [-0.3, 1.0, -0.35], [-0.14, 0.64, -0.12], [-0.27, 0.52, 0.1], [0.27, 0.4, 0.1], [0.14, 0.64, -0.12], [0.3, 1.0, -0.35], [FX.V, FY, ZR], [FX.V, FY, ZT + 0.2], [FX.V, 2.5, ZT + 0.5]];
    if (ok || (st.gen && st.fout < 0.1 && !st.fblown)) G.flow(ok ? up : up.slice().reverse(), { ac: ok && !st.ss && !st.inn, col: st.ss || st.inn || !ok ? 'bad' : 'cur', speed: st.ss || st.inn ? 1.1 : 0.3, n: st.ss || st.inn ? 30 : 12, m: Q('prim', null, { layer: 'int' }) });
    if (st.ss && ok) G.flow([[-0.06, 0.3, 0.1], [-0.1, 0.1, 0.72], [0, 0.02, 0.8], [0.1, 0.1, 0.72], [0.06, 0.3, 0.1]], { col: 'bad', speed: 1.2, m: Q('secw', null, { layer: 'int' }) });
    if (st.flux > 0.01) [-1, 1].forEach(function (s) { G.flux([[0, 0.76, 0.17], [0.36 * s, 0.76, 0.17], [0.36 * s, 0.12, 0.17], [0, 0.12, 0.17]], { speed: 0.4, w: 1.2 + 2.6 * st.flux, m: { part: 'core', layer: 'int' } }); });
  }
  function tint(m, st, mode) {
    if (mode === 'ext' || !m.cond) return null;
    var red = [240, 153, 123];
    if (st.scene) { var fo = st.fout > 0.1 || st.fblown, hv = st.pw, bk = st.gen && !st.pw && !fo; if (m.cond === 'BU') return hv ? { c: red, k: 0.65 } : bk ? { c: [226, 75, 74], k: 0.6 } : null; if (m.cond === 'BV' || m.cond === 'V') return hv ? { c: red, k: 0.65 } : bk ? { c: [226, 75, 74], k: 0.6 } : null; if (m.cond === 'U') return hv && (m.part === 'termU' || !fo) ? { c: red, k: 0.65 } : bk ? { c: [226, 75, 74], k: 0.6 } : null; if (m.cond === 'prim') return st.heat > 0.05 ? { c: [226, 75, 74], k: Math.round(st.heat * 6) / 6 * 0.8 } : hv ? { c: red, k: 0.3 } : null; if (m.cond === 's') return st.heat > 0.05 ? { c: [226, 75, 74], k: Math.round(st.heat * 6) / 6 * 0.8 } : st.ndl > 0.5 || st.gen ? { c: red, k: 0.4 } : null; return null; }
    if (m.cond === 'U' && st.vU) return { c: red, k: 0.65 };
    if (m.cond === 'V' && st.vV) return { c: red, k: st.vV === 2 ? 0.3 : 0.65 };
    if (m.cond === 'prim' && (st.vU || st.vV)) return { c: red, k: 0.4 };
    if (m.cond === 's' && st.vs) return { c: red, k: 0.4 };
    return null;
  }
  var labels = [
    { part: 'termU', t: 'U', p: [FX.U, FY + 0.18, ZT + 0.08] },
    { part: 'termV', t: 'V', p: [FX.V, FY + 0.18, ZT + 0.08] },
    { part: 'fuseU', t: '一次ヒューズ', p: [FX.U, FY + 0.14, -0.15] },
    { part: 'top', t: '一次側モールド', p: [-0.72, 1.5, 0.2], layer: 'ext-only' },
    { part: 'body', t: '銘板', p: [0, 0.72, 0.54], layer: 'ext-only' },
    { part: 'sec', t: '二次 u・v', p: [0, -0.05, ZS + 0.08] },
    { part: 'feet', t: '取付脚', p: [0.55, 0.0, 0.8], layer: 'ext-only' },
    { part: 'core', t: '鉄心（模式）', p: [0.36, 0.8, 0.2], layer: 'int' },
    { part: 'prim', t: '一次巻線（模式）', p: [-0.32, 0.4, 0.2], layer: 'int' },
    { part: 'secw', t: '二次巻線（模式）', p: [0, 0.18, 0.25], layer: 'int' },
    { part: 'test', t: '耐圧試験器', p: [1.05, 2.12, 0.7], layer: 'int', when: function (s) { return s.test; } },
    { t: 'U–V 短絡', p: [0, 1.92, ZT + 0.2], layer: 'int', when: function (s) { return s.short; } },
    { t: 'V が大地に接触', p: [0.95, 0.6, 0.95], hot: true, layer: 'int', when: function (s) { return s.vgnd; } },
    { t: 'V は浮いている', p: [0.75, 1.7, ZT], layer: 'int', when: function (s) { return s.test && !s.short && !s.vgnd; } }
  ];
  var base = { test: false, short: false, vgnd: false, vU: false, vV: false, vs: false, iex: false, isec: false, flux: 0, bad: false };
  var scenarios = [
    { name: 'ふだんの使い方', steps: [
      { t: '一次の U–V 間に 6,600V', x: '主回路の U 相と V 相のあいだの電圧が、ヒューズを通って一次巻線にかかる。流れるのは鉄心を励磁する小さな電流だけ（交流なので向きは1秒に何十回も入れかわる。粒は半周期分の向き）。', s: 'ok', st: { vU: true, vV: true, iex: true, flux: 0.5 } },
      { t: '二次に 110V が出る', x: '磁束が二次巻線を通り抜けて、巻数比（60:1）で 110V が出る。計器・継電器へ小さな電流が流れる。', s: 'ok', st: { vs: true } }
    ] },
    { name: '耐圧：U–V短絡（正しい）', steps: [
      { t: 'U–V を短絡して試験電圧をかける', x: '一次巻線の両端が同じ電位になるので、巻線に電圧はかからず、磁束もできない。一次と大地（外箱・鉄心・二次）のあいだの絶縁だけに試験電圧がかかる。', s: 'ok', st: { test: true, short: true, vU: true, vV: true }, hz: '二次 u–v は短絡して接地、外箱・取付脚も接地。試験後は十分に放電する。' }
    ] },
    { name: '耐圧：Uだけ・V浮き', steps: [
      { t: 'U だけに試験電圧、V はどこにもつながらない', x: '等価回路：試験器 → 一次巻線 → V 端の対地静電容量 → 大地。二次は短絡しているので、一次から見た巻線は小さなインピーダンス（漏れインピーダンス）。V 端の対地静電容量のインピーダンスのほうがずっと大きいので、電圧のほとんどは静電容量にかかり、巻線にかかるのはわずか。V も U とほぼ同じ電位になる。', s: 'warn', st: { test: true, short: false, vU: true, vV: 2 }, hz: '仮定：V 端の先に何もつながっていない。V に電線や機器がつながると静電容量が増え、巻線にかかる電圧が大きくなることがある。浮いているかどうかは現場で保証できない。' }
    ] },
    { name: '耐圧：Uだけ・V接地', steps: [
      { t: 'V 端が大地とつながっている', x: '一次巻線の両端に、試験電圧がそのままかかる（10,350V は定格 6,600V の約 1.6 倍）。VT として動いてしまい、鉄心は強く励磁される。', s: 'ng', st: { test: true, short: false, vgnd: true, vU: true, vV: false, flux: 1 } },
      { t: '二次は短絡しているので、大きな電流が流れる', x: '二次を短絡したまま一次を励磁する状態。電流の大きさは、その VT の短絡インピーダンスで決まり、定格を大きく超えうる。どれだけの電流・何秒で焼損するかは、機種の特性がないので出さない。T1A のヒューズが先に切れるとも限らない。', s: 'ng', st: { iex: true, isec: true, bad: true }, hz: '焼損・試験器の過電流トリップのおそれ。U–V の短絡を目で確かめてから電圧をかける。' }
    ] }
  ];
  /* ---------- いじる ---------- */
  function good(L) { return L.pw && L.fout < 0.5 && !L.fblown; }
  var ops = {
    init: { scene: true, pw: true, ndl: 6.6, flux: 0.5, fout: 0, fblown: false, ss: false, gen: false, inn: false, heat: 0, tm: 0, burnt: false, nog: false, vU: false, vV: false, vs: false, test: false, short: false, vgnd: false, iex: false, isec: false, bad: false },
    hello: '二次を短絡するか、ヒューズを抜いてください', about: 'VT は、二次を短絡してはいけない機器。CT とは反対です。停電中に二次へ電圧を入れると起きることも試せます。',
    tries: [{ t: '二次を短絡したら？', ops: ['ss'] }, { t: '一次ヒューズが1本抜けたら？', ops: ['fuse'] }, { t: '停電中に、二次へ110Vを入れたら？', ops: ['pw', 'gen'] }, { t: '安全に試験電圧を入れるには？', ops: ['pw', 'fuse', 'gen'] }, { t: 'VTの中で絶縁が破れたら？', ops: ['inn'] }],
    read: function (s) { var g = s.pw && s.fout < 0.5 && !s.fblown; return [['一次', s.pw ? '6,600V' : s.gen && s.fout < 0.5 && !s.fblown ? '約6,600V（逆に発生）' : '0V', s.pw ? 'warn' : s.gen && s.fout < 0.5 && !s.fblown ? 'on' : ''], ['二次', s.burnt ? '0V' : s.ss ? '短絡中' : s.gen ? '110V（試験器）' : g ? '110V' : '0V', s.ss ? 'on' : ''], ['電圧計', (s.ndl || 0).toFixed(1) + ' kV'], ['一次ヒューズ（U）', s.fblown ? '溶断' : s.fout > 0.5 ? '抜いた' : '正常', s.fblown ? 'on' : ''], ['巻線', s.burnt ? '焼損' : s.heat > 0.05 ? '過熱 ' + '▮▮▮▮▮'.slice(0, 1 + Math.floor(s.heat * 4.99)) : '正常', s.burnt || s.heat > 0.05 ? 'on' : 'good']]; },
    tick: function (L, V, dt, busy) {
      var hot = V.ss && good(V) && !V.burnt, h = V.heat || 0, n = hot ? Math.min(1, h + dt / 7) : Math.max(0, h - dt / 8); V.tm = (V.tm || 0) + dt; V.heat = L.heat = n;
      if (hot && n >= 1 && !busy) return { s: 'ng', t: 'VT が焼損した', x: '二次を短絡すると、二次側の抵抗がほとんどなくなり、定格をはるかに超える電流が流れ続ける。どれだけの時間で焼けるかは、機種の短絡インピーダンスによるので、ここでは表していない。', hz: '一次ヒューズは VT の短絡事故を主回路から切り離すためのもので、二次の短絡から VT を守るとは限らない。', seq: [{ t: '巻線の絶縁が焼ける', p: 'secw', s: 'ng', st: { burnt: true, ndl: 0, flux: 0, fblown: true }, w: 1.8 }] };
      return hot || h > 0;
    },
    list: [
      { id: 'pw', g: '運転する', t: function (L) { return L.pw ? '主回路を停電させる' : '主回路に電圧をかける'; }, tag: '主回路', part: 'bus', at: [0, 2.68, ZT + 0.62], do: function (L) { var to = !L.pw; if (to && L.gen) return { s: 'ng', t: '入れてはいけない', x: '二次に試験器がつながったまま。電源どうしがぶつかる。', seq: [{ t: '試験器がつながっている', p: 'test', s: 'ng' }] }; var g = to && L.fout < 0.5 && !L.fblown && !L.burnt; return { t: to ? (g ? '二次に110Vが出た' : '二次には電圧が出ない') : '停電した', s: to && !g ? 'warn' : 'ok', x: to ? (g ? '6,600 ÷ 60 ＝ 110V。電圧計は60倍した目盛りで 6.6kV を指す。' : '一次ヒューズがつながっていないので、巻線に電圧がかからない。') : '停電中に試験をするときは、このあと一次ヒューズを抜いておく。', seq: [{ t: to ? '一次に6,600Vがかかる' : '主回路の電源が切れる', p: 'bus', st: { pw: to, ndl: g ? 6.6 : 0, flux: g ? 0.5 : 0 }, d: 0.6 }] }; } },
      { id: 'fuse', g: '運転する', t: function (L) { return L.fblown ? 'ヒューズを交換する' : L.fout > 0.5 ? 'ヒューズを差す' : 'U のヒューズを抜く'; }, tag: '一次ヒューズ', part: 'fuseU', at: [FX.U, FY + 0.05, 0.1], do: function (L) {
        if (L.pw && L.fout < 0.5 && !L.fblown) return { s: 'ng', t: '充電中のヒューズを抜いた', x: '模型では抜けたが、実際は6.6kVの充電部に手や工具が近づくことになる。', hz: '必ず停電・検電・接地のあとで抜く。二次の電圧が消えたので、不足電圧継電器（UVR）が動き、停電と判断して遮断器を切ることがある。', seq: [{ t: 'U のヒューズが抜け、一次回路が切れる', p: 'fuseU', s: 'ng', st: { fout: 1, ndl: 0, flux: 0 }, d: 0.7 }, { t: '二次の電圧がなくなり、電圧計が0になる', p: 'meter', s: 'warn' }] };
        if (L.fblown) return L.burnt || L.inn ? { s: 'warn', t: 'VT ごと交換した', x: '中が傷んだ VT は、ヒューズだけ替えてもまた切れる。', seq: [{ t: 'VT とヒューズを交換する', p: 'body', st: { fblown: false, burnt: false, inn: false, heat: 0, ss: false, ndl: L.pw ? 6.6 : 0, flux: L.pw ? 0.5 : 0 } }] } : { t: 'ヒューズを交換した', x: '', seq: [{ t: '新しいヒューズにする', p: 'fuseU', st: { fblown: false, ndl: L.pw ? 6.6 : 0, flux: L.pw ? 0.5 : 0 } }] };
        if (L.fout > 0.5) return { t: 'ヒューズを差した', x: L.pw ? '二次に110Vがもどった。' : '差し込みがゆるいと、接触不良で電圧が不安定になる。', seq: [{ t: 'ヒューズを差し込む', p: 'fuseU', st: { fout: 0, ndl: L.pw ? 6.6 : 0, flux: L.pw || L.gen ? 0.5 : 0 }, d: 0.7 }] };
        return { t: '一次側を切り離した', x: '停電中に抜いておけば、二次に試験電圧を入れても、高圧側には出ていかない。', seq: [{ t: 'U のヒューズを抜く', p: 'fuseU', st: { fout: 1 }, d: 0.7 }] };
      } },
      { id: 'gen', g: '試験をする', t: function (L) { return L.gen ? '試験器を外す' : '二次に試験器で110Vを入れる'; }, tag: '試験器 110V', part: 'test', at: [0.9, 0.1, 1.95], do: function (L) {
        if (L.gen) return { t: '試験器を外した', x: '', seq: [{ t: '試験器を外す', p: 'test', st: { gen: false, ndl: 0, flux: 0 } }] };
        if (L.pw) return { s: 'ng', t: '運転中は入れられない', x: '二次にはもう110Vが出ている。試験器の電源とぶつかる。', seq: [{ t: '二次は充電中', p: 'sec', s: 'ng' }] };
        if (L.ss) return { s: 'warn', t: '二次が短絡している', x: '試験器の出力が短絡になる。先に短絡を外す。', seq: [] };
        var iso = L.fout > 0.5 || L.fblown; return iso ? { t: '安全に試験できる', x: '一次ヒューズを抜いてあるので、高圧の主回路には電圧が出ない。ただし VT の一次端子には約6,600Vが出ているので、近づかない。もっと確実なのは、二次側で VT を切り離し、継電器の側だけに入れる方法。', seq: [{ t: '試験器で二次に110Vを入れる', p: 'test', st: { gen: true, ndl: 6.6, flux: 0.5 }, d: 0.6 }, { t: 'ヒューズがないので、主回路へは出ていかない', p: 'fuseU' }] } : { s: 'ng', t: '停電中の高圧側に、約6,600Vが出た', x: 'VT は逆向きにも働く。二次に110Vを入れると、60倍の約6,600Vが一次に出て、主回路の U・V につながる所すべてが充電される。', hz: '停電作業中の人が感電する。二次に電圧を入れる前に、VT の二次側を切り離すか、一次ヒューズを抜く。', seq: [{ t: '試験器で二次に110Vを入れる', p: 'test', s: 'warn', st: { gen: true, ndl: 6.6, flux: 0.5 }, d: 0.6 }, { t: '巻数比60倍で、一次に約6,600Vが生まれる', p: 'prim', s: 'ng' }, { t: 'ヒューズを通って、主回路まで充電される', p: 'bus', s: 'ng', w: 1.8 }] };
      } },
      { id: 'ss', g: 'わざと故障させる', bad: true, t: function (L) { return L.ss ? '二次の短絡を外す' : '二次を短絡する'; }, on: function (L) { return L.ss; }, part: 'sec', do: function (L) {
        if (L.ss) return { t: '短絡を外した', x: L.burnt ? 'VT は焼損している。交換が必要。' : '電流が止まり、巻線が冷めていく。', seq: [{ t: 'u–v の短絡を外す', p: 'sec', st: { ss: false, ndl: good(L) && !L.burnt ? 6.6 : 0, flux: good(L) && !L.burnt ? 0.5 : 0 } }] };
        if (L.gen) return { s: 'ng', t: '試験器の出力を短絡した', x: '先に試験器を外す。', seq: [] };
        return good(L) && !L.burnt ? { s: 'ng', t: '大きな電流が流れ、巻線が熱くなっていく', x: 'VT は電圧をつくる機器なので、二次を短絡すると電流を止めるものがない。CT は二次を短絡してよく、開放がだめ。VT はその反対。', hz: '「二次の短絡を外す」か、停電させる。このまま待つと焼損する。', seq: [{ t: 'u と v が、線でつながってしまう', p: 'sec', s: 'ng', st: { ss: true, ndl: 0, flux: 0.35 } }, { t: '二次に大きな電流が流れ、一次の電流も増える', p: 'secw', s: 'ng' }] } : { s: 'warn', t: 'いまは電流が流れない', x: '二次に電圧が出ていない。このまま復電すると、とたんに短絡電流が流れる。', seq: [{ t: 'u と v を短絡する', p: 'sec', s: 'warn', st: { ss: true } }] };
      } },
      { id: 'inn', g: 'わざと故障させる', bad: true, t: 'VTの中で絶縁破壊させる', part: 'prim', do: function (L) { return good(L) && !L.burnt ? { s: 'warn', t: 'ヒューズが、VT だけを切り離した', x: 'U–V 間が VT の中で短絡すると、主回路の短絡事故になる。一次ヒューズ（遮断電流の大きいもの）が、そこだけを素早く切り離すので、主回路の遮断器は動かずにすむ。', hz: 'ヒューズだけ替えても、また切れる。VT の絶縁を調べて交換する。電圧が出なくなるので、UVR が動くことがある。', seq: [{ t: 'モールドの中で、一次巻線の絶縁が破れる', p: 'prim', s: 'ng', st: { inn: true }, w: 1.4 }, { t: '一次ヒューズに短絡電流が流れ、溶断する', p: 'fuseU', s: 'warn', st: { fblown: true, inn: false, ndl: 0, flux: 0, burnt: true } }, { t: '主回路は止まらずに、VT だけが切り離された', p: 'bus' }] } : { t: 'いまは電圧がかかっていない', x: '電圧をかけてから試す。', seq: [] }; } }
    ]
  };
  function explode(part, m, c) { var x = c ? c[0] : 0, top = m.mat === 'silver' || !c ? 0 : 0; return { top: [0, 0.75, 0], fuseU: [0, 1.9, 0], fuseV: [0, 1.9, 0], termU: [0, 1.4, 0.7], termV: [0, 1.4, 0.7], body: [0, 0, -1.9], sec: [0, 0, 1.0], feet: [0, -0.7, 0], core: [0, 0, 0], prim: [0, 0, 1.5], secw: [0, 0, 0.75] }[part] || [0, 0, 0]; }

  function stateList(st) {
    return [['U–V', st.short ? '短絡' : (st.test ? '短絡なし' : '主回路'), st.test && !st.short], ['V 端', st.vgnd ? '大地に接触' : (st.test && !st.short ? '浮き' : '−'), !!st.vgnd], ['巻線の電圧', st.vgnd ? '試験電圧ほぼ全部' : (st.test ? (st.short ? '0' : 'わずか') : '6,600V'), !!st.vgnd], ['磁束', st.flux > 0.8 ? '大' : st.flux > 0 ? 'ふだん' : 'なし', st.flux > 0.8]];
  }
  function svgUpdate(svg, st) {
    ['vt-short', 'vt-vgnd', 'vt-float', 'vt-normal'].forEach(function (id) { var e = svg.querySelector('#' + id); if (e) e.style.display = 'none'; });
    var on = st.test ? (st.short ? 'vt-short' : st.vgnd ? 'vt-vgnd' : 'vt-float') : 'vt-normal';
    var e = svg.querySelector('#' + on); if (e) e.style.display = '';
  }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.vt = {
    title: '計器用変圧器', parts: parts,
    partOrder: ['termU', 'termV', 'fuseU', 'fuseV', 'top', 'body', 'sec', 'feet', 'core', 'prim', 'secw', 'test', 'bus', 'meter'],
    ops: ops, explode: explode,
    initial: base, build: build, tint: tint, labels: labels, scenarios: scenarios, stateList: stateList, svg: '#vtWire', svgUpdate: svgUpdate,
    view: { yaw: -0.6, pitch: 0.3 }, modeView: { op: { yaw: -0.45, pitch: 0.22 }, exp: { yaw: -0.8, pitch: 0.25 } },
    views: { front: { label: '正面', yaw: 0, pitch: 0.1 }, side: { label: '横', yaw: -1.5, pitch: 0.1 }, top: { label: '上', yaw: 0, pitch: 1.3 } },
    banner: { ext: ['参考：三菱電機 PD-100HF（実機写真）', '寸法比はカタログの外形図（図2）に合わせた'], int: ['!鉄心・巻線・リードは模式（実機の形ではない）'], op: ['!鉄心・巻線は模式'], wire: [] }
  };
})();
