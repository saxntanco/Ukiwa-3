/* 零相変流器 ZCT（参考：オムロン 形OTG-N68 エポキシモールド高圧用貫通形・屋内用）
   資料で確かめたこと（CSM_Ground-fault_Protectors_DS_J_3_2、2024年4月版と推定）：定格一次電流400A、定格零相一次電流200mA、
   定格電圧6,600V、貫通孔 内径φ68（セパレータ付き・取り外し可）、使用可能電線外形φ26、M5端子ねじ、取付は2-φ8.5穴または2-M8ねじ穴、
   質量約1kg、一次導体は高圧シールドつきケーブルなど、適合継電器の例 K2GR。外形図の数値 158・182・76.5・134・60 などがあるが、どの寸法かは図で未照合。
   中の鉄心・巻線の形、端子の数と記号（k・l・kt・lt）の割り当ては資料で確かめられていない（模式）。
   1 = 約50mm。z＝ケーブルの向き（−が電源側・端末、＋が負荷側）。電流の大きさ・位相・時間は表さない */
(function () {
  'use strict';
  var CY = 1.53, RI = 0.68, RO = 1.15, D = 0.6, EP = 0x3c4146, BLU = 0x378add, GRN = 0x3b8a2b, SV = 0xc9cacc, CU = 0xc9874a, ZT = -2.2, ZL = 3.0, ZH = -2.75, EX = 1.95, EYB = 0.08;
  var parts = {
    body: { name: 'モールド本体（エポキシ）', role: '中の鉄心と巻線をエポキシ樹脂で固めて絶縁している。', links: ['core', 'hole', 'term'], ev: 'doc', note: 'エポキシモールド高圧用貫通形（カタログ p.2）。外形の丸み・寸法比は外形図と未照合で模式。' },
    hole: { name: '貫通孔（内径φ68）', role: '3相のケーブルをまとめて通す穴。孔を通る電流の合計（零相電流）だけを見る。', touch: '3本そろえて同じ向きに通す。1本だけ、2本だけでは使えない。', links: ['body', 'sep', 'cable'], ev: 'doc', note: '内径φ68、使用可能電線外形φ26（カタログ p.3）。' },
    sep: { name: 'セパレータ', role: '孔の中でケーブルどうしを分けて位置を決める仕切り。取り外せる。', links: ['hole', 'cable'], ev: 'simp', note: 'セパレータ付き・取り外し可はカタログ p.3。Y字の形は模式。' },
    foot: { name: '取付脚', role: '盤に取り付ける脚。2か所の穴（φ8.5）またはM8ねじ穴で固定する。', links: ['body'], ev: 'doc', note: '取付方法はカタログ p.3。脚の形は模式。' },
    plate: { name: '銘板', role: '形式・定格零相一次電流・定格電圧などが書かれている。合わせる継電器を選ぶ手がかり。', links: ['body'], ev: 'simp', note: '位置と文字は模式。' },
    term: { name: '二次端子 k・l（M5）', role: '地絡継電器へつなぐ出力の端子。孔を通る電流の合計が 0 でないときだけ、ここに出力が出る。', trouble: '緩む・断線すると、地絡が起きても継電器に届かない。', links: ['wind', 'relay'], ev: 'simp', note: 'M5端子ねじはカタログ p.3。端子の数・位置・記号の割り当ては資料で確認できず模式。' },
    tterm: { name: '試験端子 kt・lt', role: '試験器から試験電流を流す端子。鉄心に零相電流と同じ磁束をつくり、一次に電流を流さずに継電器の動作を確かめる。', touch: '試験の前に、継電器が動いたとき遮断器を引外すかどうか（引外し回路の扱い）を手順で決める。', links: ['twind', 'relay'], ev: 'unk', note: 'kt・lt は ZCT と地絡継電器の試験で一般的な端子名として描いた。OTG-N68 での有無・記号・位置は資料で確かめられていない。' },
    core: { name: '鉄心（環状・模式）', role: '孔をぐるりと囲む輪の形の鉄心。孔を通る電流の合計がつくる磁束が、ここを回る。', links: ['wind', 'body'], ev: 'unk', note: '中の構造はカタログに記述がない。環状鉄心は貫通形の一般的な形として模式で描いた。' },
    wind: { name: '二次巻線（模式）', role: '鉄心に巻いた細い線。鉄心に磁束が回ると、ここに電流が出て k・l から継電器へ届く。', links: ['core', 'term'], ev: 'unk', note: '巻数・配置は資料になく模式。' },
    twind: { name: '試験巻線（模式）', role: 'kt・lt につながる、鉄心に巻いた試験用の線。', links: ['core', 'tterm'], ev: 'unk', note: '有無・巻数は資料になく、一般的な構成として模式で描いた。' },
    cable: { name: '高圧ケーブル（3相の心線）', role: 'U・V・W の電流が流れる心線。3本そろって孔を通る。', links: ['hole', 'shield'], ev: 'simp', note: '一次導体は高圧シールドつきケーブルなど（カタログ p.2 注記）。製品の部品ではなく、設備側の例。' },
    shield: { name: '遮へい層（シールド）', role: 'ケーブルの絶縁の外側にある銅テープの層。端末で1点を接地する。心線と遮へい層のあいだに、ケーブルの対地静電容量がある。', trouble: 'ケーブルの中で地絡すると、地絡電流は遮へい層を通って端末の接地点へ向かう。遮へい層は孔を通っているので、その電流は ZCT から見ると逆向きに通る。', links: ['cable', 'sgnd'], ev: 'simp', note: '一般的な高圧ケーブルの構造として描いた。' },
    sgnd: { name: 'シールド接地線', role: '遮へい層を接地する線。ZCT より電源側の端末で接地するときは、この線を ZCT の孔に通してから接地する。', touch: '孔に通すと、遮へい層を逆向きに戻ってきた電流を、もう一度打ち消し返せる。', trouble: '通し方を誤ると、地絡電流が遮へい層と打ち消し合って、ZCT が地絡を見られない（不動作）。逆に、孔に通す必要のない配置で通すと、打ち消しが合わなくなる。', links: ['shield', 'earth', 'hole'], ev: 'simp', note: '接地点が ZCT のどちら側にあるかで正しい処理が変わる。この模型は「ZCT より電源側の端末で接地」の場合。実際の処理は、設備の図面・メーカーの施工説明で確かめる。' },
    head: { name: 'ケーブル端末（電源側）', role: 'ケーブルを電源側の導体につなぐ端末。遮へい層を接地する点がここにある。', links: ['cable', 'shield', 'src'], ev: 'simp', note: '形は模式。' },
    src: { name: '電源側の導体', role: '受電点（区分開閉器・遮断器）から来る導体。この先に電力会社側の配電線がある。', links: ['head'], ev: 'simp', note: '場面の説明用。' },
    earth: { name: '接地母線（大地）', role: 'シールド接地線や機器の接地をまとめる。大地を通った地絡電流は、電源側の配電線の対地静電容量を通って戻る。', links: ['sgnd'], ev: 'simp', note: '場面の説明用。' },
    relay: { name: '地絡継電器（例）', role: 'ZCT の出力を受けて、地絡かどうかを判定し、遮断器を引外す。方向性のもの（DGR）は零相電圧も使い、地絡が構内か構外かを見分ける。', touch: '動作すると表示が出る。原因を取り除いてから復帰させる。', links: ['term', 'tterm'], ev: 'simp', note: '適合機種の例 K2GR など（カタログ p.2）。この模型の継電器は方向性として描いた。場面の説明用。' },
    tester: { name: '継電器試験器', role: 'kt・lt に試験電流を流す。', links: ['tterm'], ev: 'simp', note: '場面の説明用。' }
  };
  /* ---------- 状態から決まること ---------- */
  function Z(V) {
    var zs = !V.live ? 'none' : V.one && V.cur ? 'big' : V.fault === 'load' ? (V.shOk ? 'gf' : 'cancel') : V.fault === 'src' ? (V.shOk ? 'rev' : 'cancel') : 'zero';
    var out = zs === 'big' || zs === 'gf' || zs === 'rev' || !!V.test;
    return { zs: zs, out: out, det: zs === 'big' || zs === 'gf' || !!V.test };
  }
  var ZSN = { none: '0（停電）', big: '負荷電流そのもの（大）', gf: '0 ではない（地絡電流）', rev: '0 ではない（向きが逆）', cancel: '0（打ち消されている）', zero: '0' };
  function P(part, x) { var o = { part: part }; for (var k in x || {}) o[k] = x[k]; return o; }
  function ringFace(G, z, col, m) {
    var n = 28;
    for (var k = 0; k < n; k++) {
      var a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2;
      G.poly([[RI * Math.cos(a0), CY + RI * Math.sin(a0), z], [RO * Math.cos(a0), CY + RO * Math.sin(a0), z], [RO * Math.cos(a1), CY + RO * Math.sin(a1), z], [RI * Math.cos(a1), CY + RI * Math.sin(a1), z]], col, m);
    }
  }
  function cp(st) { return st.one ? { U: [0, CY + 0.36], V: [-1.62, CY - 0.1], W: [1.62, CY - 0.1] } : { U: [0, CY + 0.36], V: [-0.31, CY - 0.18], W: [0.31, CY - 0.18] }; }
  var TM = { k: [0.62, 'k'], l: [0.82, 'l'], kt: [1.04, 'kt'], lt: [1.24, 'lt'] }, TY = CY + 1.13, TZ = 0.15;
  var RLY = [2.7, CY + 1.45, 0.15], TST = [2.7, CY + 2.55, 0.15];
  var PASS = [0.27, CY - 0.48], G0 = [0.95, CY - 0.95, ZT - 0.1];
  var SG_OK = [G0, [0.45, CY - 0.62, -1.3], [PASS[0], PASS[1], -0.75], [PASS[0], PASS[1], 0.75], [0.6, CY - 0.75, 1.35], [EX, 0.5, 1.6], [EX, EYB + 0.05, 1.6]];
  var SG_NG = [G0, [EX, CY - 0.95, ZT - 0.1], [EX, EYB + 0.05, ZT - 0.1]];

  function build(G, st, mode) {
    var bm = P('body', { mat: 'epoxy', shell: true, shellAlpha: 0.16 });
    G.cyl(RO, 2 * D, 0, CY, 0, EP, 'z', bm, { open: true });
    G.cyl(RI, 2 * D, 0, CY, 0, EP, 'z', P('hole', { mat: 'epoxy', shell: true, shellAlpha: 0.12 }), { open: true });
    ringFace(G, D, EP, bm); ringFace(G, -D, EP, bm);
    /* 台座と取付脚 */
    G.box(1.5, 0.6, 1.0, 0, 0.42, 0, EP, P('body', { mat: 'epoxy', shell: true, shellAlpha: 0.16 }));
    G.box(3.64, 0.12, 1.2, 0, 0.06, 0, 0x6f757a, P('foot', { mat: 'steel' }));
    [-1.58, 1.58].forEach(function (x) { G.cyl(0.17, 0.13, x, 0.07, 0, 0x23272b, 'y', P('foot', { mat: 'rubber' })); G.bolt(0.1, 0.12, x, 0.13, 0, 'y', P('foot')); });
    G.decal(1.2, 0.42, 0, 0.44, 0.505, { lines: ['零相変流器', 'OTG-N68　6,600V　200mA'], fg: '#e8edf2', bg: '#2c3238', px: 120, fs: 0.66 }, P('plate', { modes: ['ext', 'exp'] }));
    /* 端子台（位置は模式） */
    G.box(0.9, 0.3, 0.5, 0.93, CY + 0.95, TZ, 0x2a2e33, P('term', { mat: 'plastic' }));
    Object.keys(TM).forEach(function (k) { var x = TM[k][0], t = k.length > 1; G.cyl(0.07, 0.06, x, TY, TZ, SV, 'y', P(t ? 'tterm' : 'term', { mat: 'silver', cond: t ? 't' : 's' })); G.bolt(0.04, 0.06, x, TY + 0.02, TZ, 'y', P(t ? 'tterm' : 'term')); G.decal(0.18, 0.1, x, CY + 0.95, TZ + 0.252, { t: TM[k][1], fg: '#e8edf2', px: 50, fs: 0.85 }, P(t ? 'tterm' : 'term')); });
    /* セパレータ（取り外し可・Y字は模式） */
    [30, 150, 270].forEach(function (d) {
      var a = d * Math.PI / 180, ex = RI * 0.97 * Math.cos(a), ey = RI * 0.97 * Math.sin(a), nx = -Math.sin(a) * 0.025, ny = Math.cos(a) * 0.025;
      [1, -1].forEach(function (sg) { G.poly([[sg * nx, CY + sg * ny, -D], [ex + sg * nx, CY + ey + sg * ny, -D], [ex + sg * nx, CY + ey + sg * ny, D], [sg * nx, CY + sg * ny, D]], 0xd9d3c6, P('sep', { mat: 'plastic', ds: true })); });
    });
    /* 中：環状鉄心と巻線（模式） */
    var RC = (RI + RO) / 2, ring = [], n = 32, k;
    for (k = 0; k < n; k++) { var a = k / n * Math.PI * 2; ring.push([RC * Math.cos(a), CY + RC * Math.sin(a), 0]); }
    G.tube(ring, 0.13, 0x7d8085, P('core', { layer: 'int', mat: 'core', lam: 'z' }), { smooth: false, closed: true, sides: 4 });
    function coil(t0, t1, turns, col, part, w) { var o = [], M = Math.round(turns * 14); for (var i = 0; i <= M; i++) { var th = t0 + (t1 - t0) * i / M, ph = th * turns / (t1 - t0) * Math.PI * 2, rr = RC + 0.18 * Math.cos(ph); o.push([rr * Math.cos(th), CY + rr * Math.sin(th), 0.18 * Math.sin(ph)]); } G.tube(o, w, col, P(part, { layer: 'int', mat: 'coil', cond: part === 'twind' ? 't' : 's' }), { smooth: false, sides: 5 }); return o; }
    var wp = coil(1.75, 1.75 + Math.PI * 1.55, 40, BLU, 'wind', 0.016);
    G.wire([wp[wp.length - 1], [0.75, CY + 0.6, 0.1], [TM.l[0], CY + 0.9, TZ]], BLU, 1.6, P('wind', { layer: 'int' }));
    G.wire([wp[0], [-0.1, CY + 1.0, 0.1], [TM.k[0], CY + 0.9, TZ]], BLU, 1.6, P('wind', { layer: 'int' }));
    var tp = coil(0.25, 0.95, 5, 0xd08a2a, 'twind', 0.02);
    G.wire([tp[0], [1.2, CY + 0.4, 0.15], [TM.lt[0], CY + 0.9, TZ]], 0xd08a2a, 1.6, P('twind', { layer: 'int' }));
    G.wire([tp[tp.length - 1], [0.65, CY + 0.85, 0.15], [TM.kt[0], CY + 0.9, TZ]], 0xd08a2a, 1.6, P('twind', { layer: 'int' }));
    var z = Z(st), ring2 = []; for (k = 0; k < 16; k++) { var b = k / 16 * Math.PI * 2; ring2.push([RC * Math.cos(b), CY + RC * Math.sin(b), 0.28]); }
    if (z.out && mode === 'op') G.flux(ring2, { speed: z.zs === 'big' ? 1.1 : 0.6, w: z.zs === 'big' ? 4.4 : 2.6, rev: z.zs === 'rev', m: P('core', { layer: 'int' }) });
    if (mode !== 'op') return;
    scene(G, st, z);
  }

  function scene(G, st, z) {
    var C = cp(st), live = !!st.live;
    /* ケーブル：心線（黒い外装）、端末で外装をむいて遮へい層（銅テープ）、絶縁体、端子 */
    ['U', 'V', 'W'].forEach(function (ph) {
      var c = C[ph], x = c[0], y = c[1];
      G.cyl(0.26, ZL - ZT - 0.3, x, y, (ZL + ZT + 0.3) / 2, 0x2c2c2a, 'z', P('cable', { mat: 'rubber', ph: ph }));
      G.cyl(0.245, 0.3, x, y, ZT + 0.15, 0xc07b45, 'z', P('shield', { mat: 'cu', ph: ph }));
      G.cyl(0.19, 0.4, x, y, ZT - 0.2, 0xd8d2c0, 'z', P('head', { mat: 'plastic', ph: ph }));
      G.lathe([[0.19, -0.2], [0.3, -0.05], [0.3, 0.05], [0.19, 0.2]], x, y, ZT - 0.15, 0x8a4b2e, P('head', { mat: 'epoxy', ph: ph }), { axis: 'z', seg: 24 });
      G.box(0.22, 0.08, 0.3, x, y, ZH, CU, P('head', { mat: 'cu', cond: 'hv', ph: ph }));
      G.box(0.2, 0.06, 0.06, x, y, ZH - 0.16, CU, P('src', { mat: 'cu', cond: 'hv', ph: ph }));
      G.box(0.18, 2.6 - (y - CY), 0.08, x, (y + CY + 2.6) / 2 + 0.0, ZH - 0.2, CU, P('src', { mat: 'cu', cond: 'hv', ph: ph }));
      G.decal(0.3, 0.2, x, y + 0.42, ZL - 0.1, { t: ph, fg: '#fff', bg: ph === 'U' ? '#b8302a' : ph === 'V' ? '#2c2c2a' : '#2f6fb0', px: 50, fs: 0.8 }, P('cable', { ph: ph }), { rx: -0.4 });
      /* 遮へい層から接地線のまとめへ */
      G.wire([[x + 0.18, y - 0.18, ZT + 0.15], [(x + G0[0]) / 2, (y + G0[1]) / 2, ZT + 0.05], G0], GRN, 1.8, P('shield', { ph: ph }));
    });
    G.cyl(0.08, 0.12, G0[0], G0[1], G0[2], SV, 'z', P('sgnd', { mat: 'silver' }));
    G.wire(st.shOk ? SG_OK : SG_NG, GRN, 2.8, P('sgnd'));
    /* 接地母線 */
    G.box(0.2, 0.08, 4.8, EX, EYB, -0.3, 0x6f9a52, P('earth', { mat: 'cu' }), 0.02);
    G.decal(0.9, 0.18, EX, EYB + 0.15, 2.15, { t: '接地母線 → 大地', fg: '#27500a', bg: '#eaf6ee', px: 60, fs: 0.7 }, P('earth'));
    /* 継電器と二次線 */
    G.box(0.9, 0.7, 0.4, RLY[0], RLY[1], RLY[2], 0xe8edf2, P('relay', { mat: 'paint' }), 0.04);
    G.decal(0.8, 0.22, RLY[0], RLY[1] + 0.15, RLY[2] + 0.202, { t: '地絡継電器 DGR', fg: '#1a2a3a', px: 70, fs: 0.75 }, P('relay'));
    G.cyl(0.07, 0.04, RLY[0] - 0.2, RLY[1] - 0.16, RLY[2] + 0.2, st.ry ? 0xff4a3a : 0x5a2f2f, 'z', P('relay', { mat: 'glow', emit: st.ry ? 2.4 : 0.5 }));
    G.decal(0.4, 0.14, RLY[0] + 0.15, RLY[1] - 0.16, RLY[2] + 0.202, { t: st.ry ? '動作' : '待機', fg: st.ry ? '#b83a2b' : '#4b6475', px: 50, fs: 0.8 }, P('relay'));
    var wk = [[TM.k[0], TY + 0.05, TZ], [1.2, CY + 1.6, TZ], [RLY[0] - 0.45, RLY[1] + 0.1, TZ]], wl = [[TM.l[0], TY + 0.05, TZ], [1.4, CY + 1.45, TZ], [RLY[0] - 0.45, RLY[1] - 0.1, TZ]];
    G.wire(wk, BLU, 2, P('term', { cond: 's' })); G.wire(wl, 0x33383d, 2, P('term', { cond: 's' }));
    if (st.test) {
      G.box(0.9, 0.5, 0.4, TST[0], TST[1], TST[2], 0xfdeee8, P('tester', { mat: 'paint' }), 0.04);
      G.decal(0.8, 0.2, TST[0], TST[1], TST[2] + 0.202, { t: '試験器', fg: '#712b13', px: 60, fs: 0.8 }, P('tester'));
      var wt1 = [[TST[0] - 0.45, TST[1] + 0.1, TZ], [1.6, CY + 2.4, TZ], [TM.kt[0], TY + 0.05, TZ]], wt2 = [[TM.lt[0], TY + 0.05, TZ], [1.8, CY + 2.2, TZ], [TST[0] - 0.45, TST[1] - 0.1, TZ]];
      G.wire(wt1, 0xd08a2a, 2, P('tterm')); G.wire(wt2, 0xd08a2a, 2, P('tterm'));
      G.flow(wt1, { speed: 0.4, m: P('tterm') }); G.flow(wt2, { speed: 0.4, m: P('tterm') });
    }
    /* ラベル用の帯：負荷側 */
    if (!live) return;
    /* 負荷電流：ある瞬間の向き。平常時は孔の中で往復がそろう */
    if (st.cur) {
      var sp = st.unb ? [0.75, 0.55, 0.2] : [0.6, 0.3, 0.3];
      [['U', 1], ['V', -1], ['W', -1]].forEach(function (q, i) { var c = C[q[0]], a = [c[0], c[1] + 0.27, ZH + 0.1], b = [c[0], c[1] + 0.27, ZL]; G.flow(q[1] > 0 ? [a, b] : [b, a], { speed: sp[i], m: P('cable') }); });
    }
    /* 地絡 */
    var W = C.W;
    if (st.fault === 'load') {
      var fz = ZL - 0.4, sh = [[W[0] + 0.3, W[1] - 0.1, fz], [W[0] + 0.3, W[1] - 0.1, ZT + 0.15]];
      G.flow([[W[0], W[1], ZH], [W[0], W[1], fz]], { col: 'bad', speed: 0.5, m: P('cable') });
      G.flow(sh, { col: 'bad', speed: 0.5, m: P('shield') });
      G.flow([[W[0] + 0.18, W[1] - 0.18, ZT + 0.15], G0].concat((st.shOk ? SG_OK : SG_NG).slice(1)), { col: 'bad', speed: 0.5, m: P('sgnd') });
      G.flow([[EX, EYB + 0.05, st.shOk ? 1.6 : ZT - 0.1], [EX, EYB + 0.05, -2.7], [EX, EYB + 0.05, -3.6]], { col: 'bad', speed: 0.5, m: P('earth') });
      spark(G, [W[0], W[1] - 0.26, fz]);
    } else if (st.fault === 'src') {
      var ez = st.shOk ? 1.6 : ZT - 0.1, path = (st.shOk ? SG_OK : SG_NG).slice().reverse();
      G.flow([[W[0], W[1], ZL - 0.2], [W[0], W[1], ZH]], { col: 'bad', speed: 0.45, m: P('cable') });
      G.flow([[EX, EYB + 0.05, -2.6], [EX, EYB + 0.05, ez]], { col: 'bad', speed: 0.45, m: P('earth') });
      G.flow(path.concat([[W[0] + 0.18, W[1] - 0.18, ZT + 0.15]]), { col: 'bad', speed: 0.45, m: P('sgnd') });
      G.flow([[W[0] + 0.3, W[1] - 0.1, ZT + 0.15], [W[0] + 0.3, W[1] - 0.1, ZL - 0.2]], { col: 'bad', speed: 0.45, m: P('shield') });
      spark(G, [W[0], CY + 2.2, ZH - 0.25]);
    }
    if (z.out && !st.test) { G.flow(wk, { speed: 0.5, m: P('term') }); G.flow(wl.slice().reverse(), { speed: 0.5, m: P('term') }); }
  }
  function spark(G, p) { [0, 1].forEach(function (i) { G.tube([[p[0] - 0.05, p[1], p[2]], [p[0] + 0.06 * (i ? 1 : -1), p[1] - 0.15, p[2] + 0.05], [p[0] + 0.02, p[1] - 0.32, p[2] - 0.04], [p[0], p[1] - 0.5, p[2]]], 0.015 + 0.012 * i, 0xb38cff, P('cable', { mat: 'arc', nopick: true }), { n: 3, sides: 5 }); }); }
  function tint(m, st, mode) {
    if (mode !== 'op' || !m.cond) return null;
    if (m.cond === 'hv' && st.live) return { c: [240, 153, 123], k: 0.62 };
    return null;
  }
  function explode(part) {
    return { body: [0, 0, -1.9], hole: [0, 0, -1.9], plate: [0, 0, -1.9], foot: [0, -0.7, -1.9], sep: [0, 0, 2.2], term: [0, 0.9, 0], tterm: [0, 0.9, 0], core: [0, 0, 0], wind: [0, 0, 0], twind: [0, 0, 0] }[part] || [0, 0, 0];
  }
  var labels = [
    { part: 'hole', t: '貫通孔 φ68', p: [0, CY + 0.8, 0.7], layer: 'ext-only' }, { part: 'sep', t: 'セパレータ', p: [-0.5, CY + 0.2, 0.75], layer: 'ext-only' },
    { part: 'body', t: 'モールド本体', p: [-1.3, CY - 0.6, 0.6] }, { part: 'foot', t: '取付脚', p: [-1.6, -0.15, 0.6] },
    { part: 'term', t: '二次端子 k・l（M5）', p: [0.72, CY + 1.4, 0.4] }, { part: 'tterm', t: '試験端子 kt・lt', p: [1.14, CY + 1.4, 0.4] },
    { part: 'core', t: '環状鉄心（模式）', p: [-1.0, CY + 0.6, 0.3], layer: 'int' }, { part: 'wind', t: '二次巻線（模式）', p: [-0.9, CY - 0.6, 0.3], layer: 'int' }, { part: 'twind', t: '試験巻線（模式）', p: [0.9, CY + 0.5, 0.3], layer: 'int' },
    { part: 'relay', t: '地絡継電器', p: [2.7, CY + 1.9, 0.15] }, { part: 'sgnd', t: 'シールド接地線', p: [0.6, CY - 0.9, 1.2] }, { part: 'shield', t: '遮へい層', p: [0.3, CY - 0.4, ZT + 0.15] }, { part: 'head', t: 'ケーブル端末', p: [0, CY + 0.4, ZT - 0.5] }, { part: 'earth', t: '接地母線', p: [EX, EYB, 1.0] },
    { t: '地絡（ケーブルの絶縁破壊）', p: [1.0, CY - 0.6, ZL - 0.4], hot: true, layer: 'int', when: function (s) { return s.fault === 'load' && s.live; } },
    { t: '構外で地絡', p: [0.6, CY + 2.0, ZH - 0.3], hot: true, layer: 'int', when: function (s) { return s.fault === 'src' && s.live; } },
    { t: '大地 → 電源側の対地静電容量へ', p: [EX, EYB, -3.4], hot: true, layer: 'int', when: function (s) { return !!s.fault && s.live; } },
    { t: '接地線が孔を通っていない', p: [EX, CY - 0.5, ZT], hot: true, layer: 'int', when: function (s) { return !s.shOk; } },
    { t: 'V・W が孔の外', p: [-1.62, CY + 0.5, 1.0], hot: true, layer: 'int', when: function (s) { return s.one; } },
    { t: '合計が0でない → 磁束が回る', p: [-1.2, CY + 1.2, 0.3], hot: true, layer: 'int', when: function (s) { return Z(s).out; } },
    { t: '打ち消されて 0', p: [-1.2, CY + 1.2, 0.3], hot: true, layer: 'int', when: function (s) { return Z(s).zs === 'cancel'; } }
  ];

  /* ================= いじる ================= */
  /* 変えたあとの状態を見て、ZCT・継電器・遮断器が順に動く */
  function after(L, list, who) {
    var V = Object.assign({}, L); list.forEach(function (e) { Object.assign(V, e.st || {}); });
    var z = Z(V), q = list.slice();
    if (!V.live) return { z: z, seq: q, trip: false };
    var say = { big: '孔の中の合計が、負荷電流そのものになる', gf: '孔の中の合計が 0 でなくなる（零相電流）', rev: '孔の中の合計が 0 でない。向きは構内の地絡と逆', cancel: '遮へい層の電流と打ち消し合い、合計は 0', zero: '孔の中の合計は 0。磁束は回らない' }[z.zs];
    if (say) q.push({ t: say, p: z.zs === 'cancel' ? 'shield' : 'hole', s: z.zs === 'cancel' || z.zs === 'big' ? 'ng' : z.zs === 'zero' ? undefined : 'warn' });
    if (z.zs === 'rev') q.push({ t: '方向性の継電器は「構外」と判定し、動作しない', p: 'relay' });
    var trip = z.det && !V.test;
    if (trip) q.push({ t: '鉄心に磁束が回り、k・l から継電器へ出力', p: 'term' }, { t: '地絡継電器が動作し、遮断器を引外す', p: 'relay', st: { ry: true }, d: 0.4 }, { t: '構内が停電する', p: 'src', st: { live: false } });
    return { z: z, seq: q, trip: trip };
  }
  var B0 = { live: true, cur: true, unb: false, fault: '', one: false, shOk: true, test: false, ry: false };
  var ops = {
    init: Object.assign({}, B0),
    hello: '橙色の名前か、下のボタンを押してください',
    about: 'はじめは「送電中・3相の負荷電流あり・シールド接地線は孔に通してある」。わざと地絡させたり、ケーブルの通し方・接地線の通し方をまちがえたりできます。',
    tries: [
      { t: '不平衡でも 0？', ops: ['unb'] },
      { t: '構内のケーブルで地絡', ops: ['gf'] },
      { t: '接地線を孔に通さないと？', ops: ['shf', 'gf'] },
      { t: '構外で地絡したら？', ops: ['sf'] },
      { t: 'ケーブルを1本だけ通すと？', ops: ['onef'] },
      { t: 'kt・lt で試験', ops: ['kt'] }
    ],
    read: function (s) {
      var z = Z(s);
      return [['孔の中の合計', ZSN[z.zs], z.zs === 'zero' || z.zs === 'none' ? 'good' : 'on'], ['ZCT の出力', z.out ? 'あり' : 'なし', z.out ? 'warn' : ''], ['継電器', s.ry ? '動作' : '待機', s.ry ? 'on' : ''], ['構内', s.live ? '送電中' : '停電', s.live ? '' : 'warn'], ['負荷', s.cur ? (s.unb ? '不平衡' : '平衡') : 'なし'], ['シールド接地線', s.shOk ? '孔に通す' : '孔の外', s.shOk ? '' : 'on'], ['ケーブル', s.one ? 'U だけ孔の中' : '3本とも孔の中', s.one ? 'on' : '']];
    },
    list: [
      { id: 'cur', g: '負荷', t: function (L) { return L.cur ? '負荷を切る' : '負荷を入れる'; }, tag: '負荷電流', part: 'cable', at: [0, CY + 0.36, 2.2], do: function (L) {
        var a = after(L, [{ t: L.cur ? '負荷が切れて、負荷電流が止まる' : '3相の負荷電流が流れる', p: 'cable', st: { cur: !L.cur } }]);
        return { s: a.trip ? 'ng' : 'ok', t: a.trip ? '負荷電流で継電器が動作した' : L.cur ? '負荷を切った' : '負荷を入れた', x: a.trip ? 'U だけが孔を通っているので、ZCT は負荷電流を零相電流と見なした。地絡ではないのに停電する（不要動作）。' : L.live ? 'ある瞬間を切り取ると、前へ流れる電流と後ろへ戻る電流が同じ量。孔の中の合計は 0。' : '構内が停電しているので、電流は流れない。', seq: a.seq };
      } },
      { id: 'unb', g: '負荷', t: function (L) { return L.unb ? '負荷を平衡にもどす' : '負荷を不平衡にする'; }, on: function (L) { return L.unb; }, part: 'cable', do: function (L) {
        var a = after(L, [{ t: L.unb ? '3相の電流がそろう' : 'U・V・W の電流の大きさがばらつく', p: 'cable', st: { unb: !L.unb } }]);
        return { s: a.trip ? 'ng' : 'ok', t: a.trip ? '継電器が動作した' : L.unb ? '平衡にもどした' : '不平衡でも、合計は 0', x: a.trip ? '1本だけ通しているので、負荷電流がそのまま見えている。' : '3線式で、電流がすべて孔の中のケーブルを往復していれば、大きさがばらついても合計は 0。ZCT が見るのは「孔の外へ逃げた電流」だけ。', seq: a.seq };
      } },
      { id: 'kt', g: '試験端子', t: 'kt・lt に試験電流を流す', tag: 'kt・lt 試験', part: 'tterm', at: [1.14, CY + 1.3, 0.15], do: function (L) {
        var a = after(L, [{ t: '試験器を kt・lt につなぎ、試験電流を流す', p: 'tester', st: { test: true }, d: 0.4 }, { t: '試験巻線の電流で、鉄心に磁束が回る', p: 'twind' }, { t: 'k・l から継電器へ出力が出る', p: 'term' }, { t: '地絡継電器が動作する（表示）', p: 'relay', st: { ry: true } }, { t: '試験電流を止めて、試験器を外す', p: 'tester', st: { test: false } }]);
        return { t: '一次に電流を流さずに、継電器の動作を確かめた', x: '試験巻線は一次の零相電流と同じ働きを鉄心にする。この模型では、試験のあいだ引外し回路を切り離していることにして、遮断器は開かない。', hz: '試験電流の値と継電器の整定・動作時間は、試験器・継電器の取扱説明書と社内手順に従う。引外し回路の扱いを決めてから行う。OTG-N68 の試験端子の有無・記号は資料で未確認。', seq: a.seq };
      } },
      { id: 'rst', g: '試験端子', t: '原因を確かめて、継電器を復帰・再送電', show: function (L) { return L.ry || !L.live; }, part: 'relay', do: function (L) {
        var a = after(L, [{ t: '継電器を復帰させる', p: 'relay', st: { ry: false } }, { t: '遮断器を入れて、再送電する', p: 'src', st: { live: true } }]);
        return { s: a.trip ? 'ng' : 'ok', t: a.trip ? '原因が残っていたので、また動作した' : '再送電した', x: a.trip ? '地絡やケーブルの通し方の誤りを直してから復帰させる。' : '', seq: a.seq };
      } },
      { id: 'gf', g: 'わざと故障させる', bad: true, t: function (L) { return L.fault === 'load' ? '構内の地絡を直す' : '構内のケーブルで地絡させる'; }, on: function (L) { return L.fault === 'load'; }, part: 'shield', do: function (L) {
        if (L.fault === 'load') return { t: '地絡を直した', x: '', seq: after(L, [{ t: '絶縁が壊れたケーブルを直す', p: 'cable', st: { fault: '' } }]).seq };
        var a = after(L, [{ t: '負荷側のケーブルで、W 相の絶縁が壊れる', p: 'cable', s: 'warn', st: { fault: 'load' } }].concat(L.live ? [{ t: '地絡電流が心線から遮へい層へ流れこむ', p: 'shield', s: 'warn' }, { t: '遮へい層を戻り、端末の接地点から接地線へ', p: 'sgnd', s: 'warn' }] : []));
        if (!L.live) return { s: 'warn', t: '停電中なので、電流は流れない', x: '再送電すると、地絡電流が流れる。', seq: a.seq };
        if (a.z.zs === 'cancel') return { s: 'ng', t: '地絡しているのに、ZCT は 0 を見ている', x: '地絡電流は心線で孔を前へ通り、遮へい層で孔を後ろへ戻る。接地線を孔に通していないので、往きと帰りが打ち消し合う。継電器は動かず、地絡が続く。ケーブルや機器の損傷が広がり、電力会社側の保護が動けば波及事故になるおそれ。', hz: '遮へい層の接地点が ZCT より電源側にあるときは、接地線を ZCT に通してから接地する。正しい処理は、接地点と ZCT の位置関係で変わる。', seq: a.seq };
        if (a.z.zs === 'big') return { s: 'ng', t: '負荷電流で、もう動作している', x: 'ケーブルの通し方が誤っているので、地絡がなくても動作する状態。', seq: a.seq };
        return { s: 'warn', t: '地絡を見つけて、遮断器が開いた', x: '心線で前へ、遮へい層で後ろへ、接地線で前へ。孔を通った合計は、地絡電流1回分になる。地絡電流は大地を通り、電源側の配電線の対地静電容量を通って戻るので、孔の外の道になる。', seq: a.seq };
      } },
      { id: 'sf', g: 'わざと故障させる', bad: true, t: function (L) { return L.fault === 'src' ? '構外の地絡がなくなる' : '構外（電源側）で地絡させる'; }, on: function (L) { return L.fault === 'src'; }, part: 'src', do: function (L) {
        if (L.fault === 'src') return { t: '構外の地絡がなくなった', x: '', seq: after(L, [{ t: '電源側の地絡がなくなる', p: 'src', st: { fault: '' } }]).seq };
        var a = after(L, [{ t: '受電点より電源側で、W 相が地絡する', p: 'src', s: 'warn', st: { fault: 'src' } }].concat(L.live ? [{ t: '構内ケーブルの充電電流が、構外の地絡点へ流れる', p: 'shield', s: 'warn' }] : []));
        if (!L.live) return { s: 'warn', t: '停電中なので、電流は流れない', x: '', seq: a.seq };
        return { s: a.z.zs === 'big' ? 'ng' : 'warn', t: a.z.zs === 'rev' ? 'ZCT は出力するが、方向性の継電器は動かない' : a.trip ? '継電器が動作した' : 'ZCT は 0 を見ている', x: a.z.zs === 'rev' ? '構内のケーブルの対地静電容量の電流が、構内から構外へ ZCT を通る。零相電圧を基準にすると、構内の地絡とは向き（位相）が逆。方向性の継電器（DGR）は零相電圧と比べて「構外」と判定する。方向性でない継電器だと、構内のケーブルが長いときに動いてしまう（もらい事故）。矢印は交流のある瞬間の向き。' : a.z.zs === 'cancel' ? '接地線を孔に通していないので、遮へい層の電流と打ち消し合っている。' : 'ケーブルの通し方が誤っている。', seq: a.seq };
      } },
      { id: 'onef', g: 'わざと故障させる', bad: true, t: function (L) { return L.one ? '3本そろえて通し直す' : 'U だけ孔に通す（V・W は外）'; }, on: function (L) { return L.one; }, part: 'hole', do: function (L) {
        var a = after(L, [{ t: L.one ? 'V・W も孔に通し、3本そろえる' : 'V・W を孔の外へ出し、U だけ通す', p: 'hole', s: L.one ? undefined : 'warn', st: { one: !L.one } }]);
        if (L.one) return { t: '3本そろえて通した', x: '', seq: a.seq };
        return { s: a.trip ? 'ng' : 'warn', t: a.trip ? '地絡ではないのに、負荷電流で動作した' : 'いまは負荷電流がないので、まだ何も起きない', x: a.trip ? '孔の中は U の電流だけなので、合計は負荷電流そのもの。ZCT は定格零相一次電流 200mA を基準にした機器なので、負荷電流（定格一次電流 400A までの範囲）はけた違いに大きい。継電器はすぐ動作する（不要動作）。' : '負荷を入れると、負荷電流がそのまま見える。', seq: a.seq };
      } },
      { id: 'shf', g: 'わざと故障させる', bad: true, t: function (L) { return L.shOk ? 'シールド接地線を孔に通さない' : 'シールド接地線を孔に通し直す'; }, on: function (L) { return !L.shOk; }, part: 'sgnd', do: function (L) {
        var a = after(L, [{ t: L.shOk ? '接地線を、孔を通さずに接地母線へ' : '接地線を、孔に通してから接地母線へ', p: 'sgnd', s: L.shOk ? 'warn' : undefined, st: { shOk: !L.shOk } }]);
        if (!L.shOk) return { s: a.trip ? 'ng' : 'ok', t: a.trip ? '地絡が残っていたので、動作した' : '接地線を孔に通した', x: '遮へい層の電流を、接地線でもう一度打ち消し返せる。', seq: a.seq };
        return { s: a.z.zs === 'cancel' ? 'ng' : 'warn', t: a.z.zs === 'cancel' ? '地絡が見えなくなった' : 'ふだんは何も変わらない', x: '地絡がないときは、遮へい層にはほとんど電流が流れないので違いが出ない。ケーブルの中で地絡すると、地絡電流が遮へい層を戻る分と打ち消し合い、ZCT は地絡を見られなくなる。', seq: a.seq };
      } }
    ]
  };

  /* ================= 順番に見る ================= */
  var scenarios = [
    { name: 'ふだん（地絡なし）', steps: [
      { t: '3本の電流が孔を通る', x: 'ある瞬間を切り取ると、前へ流れる電流と後ろへ戻る電流がちょうど同じ量（3本の合計が0）。それぞれがつくる磁束が打ち消し合い、鉄心に磁束は回らない。二次には何も出ない。', s: 'ok', st: Object.assign({}, B0) },
      { t: '負荷が不平衡でも、合計は 0', x: '3線式で、電流がすべて孔の中を往復していれば、大きさがばらついても合計は 0。ZCT が見るのは、孔の外へ逃げた電流だけ。', s: 'ok', st: { unb: true } }
    ] },
    { name: '構内で地絡', steps: [
      { t: '負荷側のケーブルで W 相が地絡', x: 'W 相の電流の一部が心線から遮へい層へ流れこみ、遮へい層を戻って端末の接地点へ。そこから大地を通り、電源側の配電線の対地静電容量を通って戻る（赤い粒）。', s: 'ng', st: Object.assign({}, B0, { fault: 'load' }) },
      { t: '接地線を孔に通しているので、合計は地絡電流1回分', x: '心線で前へ、遮へい層で後ろへ、接地線で前へ。孔の中の合計が 0 でなくなり（零相電流）、鉄心に磁束が回る。二次巻線に電流が流れて地絡継電器へ届く。', s: 'warn', st: {} },
      { t: '継電器が動作し、遮断器が開く', x: '継電器が整定値と比べて判定し、遮断器を引外す。構内は停電する。', s: 'warn', st: { ry: true, live: false }, hz: '定格零相一次電流200mAは ZCT の定格で、継電器の整定値とは別。電流値・位相・動作時間は、この図では計算していない。' }
    ] },
    { name: 'シールド接地線の処理', steps: [
      { t: '接地線を孔に通さないと', x: 'ZCT より電源側の端末で遮へい層を接地しているのに、接地線を孔に通さずに接地した場合。', s: 'warn', st: Object.assign({}, B0, { shOk: false }) },
      { t: 'ケーブルの中で地絡すると、打ち消し合って 0', x: '地絡電流は心線で孔を前へ通り、遮へい層で孔を後ろへ戻る。往きと帰りが打ち消し合い、ZCT は地絡を見られない（不動作）。', s: 'ng', st: { fault: 'load' }, hz: '正しい処理は、遮へい層の接地点が ZCT のどちら側にあるかで変わる。設備の図面とメーカーの施工説明で確かめる。' }
    ] },
    { name: 'ケーブルを1本だけ通すと', steps: [
      { t: 'U だけ孔に通し、V・W は外', x: '孔の中の電流の合計は、U の負荷電流そのもの。', s: 'ng', st: Object.assign({}, B0, { one: true }) },
      { t: '地絡ではないのに動作する', x: 'ZCT は 200mA を基準にした機器なので、負荷電流はけた違いに大きい。継電器はすぐ動作する（不要動作）。3本そろえて通す。', s: 'ng', st: { ry: true, live: false } }
    ] }
  ];
  function stateList(st) { var z = Z(st); return [['孔の中の電流の合計', ZSN[z.zs], z.zs !== 'zero' && z.zs !== 'none'], ['鉄心の磁束', z.out ? '回る' : 'なし', z.out], ['継電器', st.ry ? '動作' : '待機', !!st.ry], ['シールド接地線', st.shOk ? '孔に通す' : '孔の外', !st.shOk]]; }
  function svgUpdate(svg, st) {
    var q = function (id) { return svg.querySelector('#' + id); }, z = Z(st), sh = function (id, on) { var e = q(id); if (e) e.style.display = on ? '' : 'none'; };
    sh('zc-fault', st.fault === 'load' && st.live); sh('zc-src', st.fault === 'src' && st.live); sh('zc-shok', !!st.shOk); sh('zc-shng', !st.shOk); sh('zc-three', !st.one); sh('zc-one', !!st.one); sh('zc-test', !!st.test);
    var o = q('zc-out'); if (o) o.textContent = '孔の中の合計：' + ZSN[z.zs] + '　二次出力：' + (z.out ? 'あり' : 'なし');
    var r = q('zc-ry'); if (r) r.textContent = st.ry ? '動作' : '待機';
  }
  var M = {
    title: '零相変流器 ZCT', parts: parts,
    partOrder: ['body', 'hole', 'sep', 'foot', 'plate', 'term', 'tterm', 'core', 'wind', 'twind', 'cable', 'shield', 'sgnd', 'head', 'src', 'earth', 'relay', 'tester'],
    initial: Object.assign({}, B0), build: build, tint: tint, labels: labels, explode: explode, ops: ops, scenarios: scenarios, stateList: stateList, svg: '#zctWire', svgUpdate: svgUpdate,
    view: { yaw: -0.55, pitch: 0.25 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.05 }, side: { label: '横', yaw: -1.57, pitch: 0.1 }, term: { label: '端子', yaw: -0.3, pitch: 0.7, zoom: 2.2, target: [0.93, CY + 1.0, 0.15] }, cut: { label: '鉄心の断面', yaw: 0, pitch: 0.1, zoom: 1.3, target: [0, CY, 0], mode: 'int', cut: true } },
    modeView: { op: { yaw: -0.95, pitch: 0.32 } },
    banner: { ext: ['参考：オムロン OTG-N68', '!外形の丸み・寸法比は外形図と未照合'], int: ['!中は模式：鉄心と巻線の形は資料に記述がない'], op: ['!電流の大きさ・位相・時間は表していない（矢印はある瞬間の向き）', 'ケーブル・継電器・接地は設備側の例'], wire: [] }
  };
  if (typeof window !== 'undefined') { window.HV_MODELS = window.HV_MODELS || {}; window.HV_MODELS.zct = M; }
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})();
