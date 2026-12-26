/* 零相電圧検出装置 ZPD（参考：オムロン VOC-1MS2 ＝ コンデンサ VOC-1M ×3 ＋ 変換器 K3P-M）
   資料で確かめたこと：コンデンサ 250pF を各相に1個、合計3個。高圧端子と取付端子のあいだ AC22kV 1分、低圧端子 AC2kV、DC1000Vメガで1000MΩ以上、約550g。6600V系専用・屋内用。
   変換器 K3P-M：完全地絡のとき AC7.6V、50/60Hz は短絡板で切り替え、一次と二次は絶縁、約600g。コンデンサはランク（A〜K）を合わせて使う。付属のシールドケーブル1m。
   各相 → コンデンサ → N でまとめる → K3P-M → Y1・Y2 → 地絡方向継電器 K2DG（オムロン K2DG の接続図）。
   がいしの寸法・変換器の形・並びは模式。電圧の計算は、抵抗分を省いた簡単な足し算。 1 = 50mm */
(function () {
  'use strict';
  var K = window.HVK, Q = K.Q, CU = K.CU, SV = K.SV, PH = ['U', 'V', 'W'], PX = { U: -3.4, V: 0, W: 3.4 }, EY = 0xe9e4d6, CX = 0, CY = -3.6, CZ = 1.2, ANG = { U: 0, V: -2 * Math.PI / 3, W: 2 * Math.PI / 3 }, PC = { U: 0xd8432e, V: 0x8a9aa6, W: 0x2f7fd0 };
  var parts = {
    cap: { name: '検出コンデンサ（各相に1個）', role: 'がいしの形をしたコンデンサ。6600V の母線から、ごくわずかな電流だけを取り出す。', touch: '3個の電流は、ふだんは足すと 0 になる。', trouble: '1個だけ外れたり値がずれたりすると、地絡していないのに電圧が出る。', links: ['hv', 'elem', 'lv'], ev: 'doc', note: '250pF・6600V系専用・約550g（VOC-1M）。形は模式。' },
    hv: { name: '高圧端子', role: '高圧母線につなぐ端子。', touch: '充電中は 3.8kV。', trouble: 'ゆるむと、その相だけ検出できなくなる。', links: ['cap', 'bus'], ev: 'doc', note: '高圧端子と取付端子のあいだは AC22kV 1分。' },
    elem: { name: 'コンデンサ素子', role: '6600V のほとんどを受け持つ部分。', trouble: '絶縁がこわれると、低圧側へ高い電圧が出るおそれ。', links: ['cap', 'lv'], ev: 'unk', note: '中の構造は公開資料になく、模式。' },
    lv: { name: '低圧端子', role: 'コンデンサを通ってきた、わずかな電流の出口。', links: ['elem', 'nw'], ev: 'doc', note: '低圧端子の耐電圧は AC2kV。位置は模式。' },
    nw: { name: 'N線（3相をまとめる線）', role: '3つのコンデンサの出口を1点に集める線。ここで3相の足し算をしている。', touch: 'バランスしているあいだ、合計は 0。', trouble: '外れたり、接地に触れたりすると、出力が出なくなる。', links: ['lv', 'conv'], ev: 'doc', note: 'U・V・W の各相から N へまとめることは K2DG の接続図。' },
    fr: { name: '取付板・接地', role: 'コンデンサを支え、取付端子を接地する板。', links: ['cap', 'e'], ev: 'simp', note: '形は模式。' },
    conv: { name: '変換器 K3P-M', role: '集めた電流を、継電器で使える小さな電圧に変える箱。', touch: '完全地絡で AC7.6V が出る。', links: ['nw', 'tx', 'term'], ev: 'doc', note: 'AC7.6V・約600g・一次と二次は絶縁（K3P-M）。形は模式。' },
    tx: { name: '内部の変圧器', role: '高圧側とつながった一次と、継電器側の二次を切り離す。', links: ['conv', 'term'], ev: 'doc', note: '一次・二次が絶縁されていることは資料。形・位置は模式。' },
    hz: { name: '50/60Hz 切替えの短絡板', role: '使う地域の周波数に合わせて、差し替える板。', trouble: '間違えると、出力の大きさがずれる。', links: ['conv'], ev: 'doc', note: '短絡板で切り替えることは資料。位置は模式。' },
    term: { name: '出力端子 Y1・Y2', role: '継電器へ零相電圧を送る端子。', touch: 'Y1 と Y2 を入れ替えると、電圧の向きが逆になる。', trouble: '逆につなぐと、構内と構外の判断が反対になる。', links: ['conv', 'sh'], ev: 'doc', note: 'Y1・Y2 は K2DG の接続図。位置は模式。' },
    sh: { name: 'シールドケーブル', role: 'まわりの雑音を受けないように、小さな信号を包んで送る線。', links: ['nw', 'conv'], ev: 'doc', note: '長さ1m が付属（資料）。通す場所は模式。' },
    e: { name: '接地端子 E', role: '足し算の基準になる大地。', trouble: '外れると、正しい電圧が出ない。', links: ['conv', 'fr'], ev: 'doc', note: '接続図の E。位置は模式。' },
    rank: { name: 'ランク表示', role: 'コンデンサの値のばらつきを分けた記号。3個とも同じランクを使う。', touch: '1個だけ替えるときも、同じランクにそろえる。', links: ['cap'], ev: 'doc', note: 'ランク A〜K を合わせること（資料）。表示の位置は模式。' },
    bus: { name: '高圧母線', role: 'U・V・W の6600V。', links: ['hv'], ev: 'simp', note: '場面の説明用。' },
    dgr: { name: '地絡方向継電器（DGR）', role: '零相電圧（ZPD）と零相電流（ZCT）の両方を見て、構内の地絡だけで動く。', links: ['term', 'zct'], ev: 'doc', note: '組み合わせる K2DG。画面は模式。' },
    zct: { name: 'ZCT', role: '零相電流を送る相手。向きで構内か構外かがわかる。', links: ['dgr'], ev: 'simp', note: '場面の説明用。' }
  };
  /* 相の対地電圧（1=3.81kV）。U相が割合 k で地絡したとして、零相電圧 = −k·E */
  function volts(L) { var k = L.k || 0, f = L.fp || 'U', e = [-k * Math.cos(ANG[f]), -k * Math.sin(ANG[f])], r = {}; PH.forEach(function (p) { r[p] = [Math.cos(ANG[p]) + e[0], Math.sin(ANG[p]) + e[1]]; }); return r; }
  function out(L) { if (L.pw === false) return 0; var v = volts(L), x = 0, y = 0; PH.forEach(function (p) { var g = L.offp === p ? 0 : L.rk && p === 'W' ? 1.08 : 1; x += v[p][0] * g; y += v[p][1] * g; }); return Math.sqrt(x * x + y * y) / 3 * 7.6; }
  function mag(L, p) { var v = volts(L)[p]; return Math.sqrt(v[0] * v[0] + v[1] * v[1]) * 3.81; }
  function build(G, st, mode) {
    var I = { layer: 'int' }, op = mode === 'op';
    G.fix('zp', function (g) {
      g.box(10.4, 0.22, 2.4, 0, -0.11, 0, 0x8c939a, Q('fr', 'zinc'), 0.03); g.box(10.4, 0.9, 0.16, 0, -0.56, -1.12, 0x8c939a, Q('fr', 'zinc'), 0.02); [-4.7, 4.7].forEach(function (x) { g.bolt(0.16, 0.16, x, 0, 0.7, 'y', Q('fr', 'silver')); g.bolt(0.16, 0.16, x, 0, -0.7, 'y', Q('fr', 'silver')); });
      PH.forEach(function (ph) { var x = PX[ph], M = function (p, m, o) { return Q(p, m, Object.assign({ ph: ph }, o)); };
        g.lathe([[0, 0], [1.05, 0], [1.05, 0.22], [0.78, 0.36], [0.72, 0.7], [1.0, 0.82], [1.02, 0.94], [0.72, 1.05], [0.68, 1.35], [0.94, 1.47], [0.96, 1.58], [0.66, 1.7], [0.62, 2.0], [0.86, 2.12], [0.88, 2.22], [0.6, 2.34], [0.55, 2.7], [0.42, 2.8], [0, 2.8]], x, 0, 0, EY, M('cap', 'epoxy', { shell: true, shellAlpha: 0.16, solid: true }), { seg: 48 });
        for (var i = 0; i < 7; i++) { g.cyl(0.36, 0.13, x, 0.75 + i * 0.24, 0, i % 2 ? 0xc9b88a : 0xd8c9a0, 'y', M('elem', 'paper', I), { seg: 32 }); g.cyl(0.37, 0.04, x, 0.85 + i * 0.24, 0, 0xb9bec2, 'y', M('elem', 'silver', I), { seg: 32 }); } g.cyl(0.08, 0.4, x, 2.5, 0, CU, 'y', M('elem', 'cu', I)); g.tube([[x, 0.7, 0], [x, 0.4, 0.2], [x, 0.32, 1.0]], 0.05, CU, M('elem', 'cu', I), { sides: 8 });
        g.cyl(0.3, 0.24, x, 2.9, 0, SV, 'y', M('hv', 'silver', { cond: 'p' })); g.cyl(0.12, 0.7, x, 3.2, 0, SV, 'y', M('hv', 'silver', { cond: 'p' })); g.bolt(0.24, 0.16, x, 3.3, 0, 'y', M('hv', 'silver', { cond: 'p' }));
        g.cyl(0.16, 0.24, x, 0.32, 1.12, 0x2c3034, 'z', M('lv', 'plastic')); g.bolt(0.11, 0.12, x, 0.32, 1.24, 'z', M('lv', 'silver')); g.decal(0.5, 0.36, x + 0.02, 0.62, 0.86, { t: ph, fg: '#b3271a', px: 90, fs: 0.95 }, M('cap', null, { layer: 'ext-only' }));
        g.box(1.1, 0.06, 0.9, x, 3.62, 0, CU, M('hv', 'cu', { cond: 'p', modes: ['none'] }), 0.01); });
      var N = [[PX.U, 0.32, 1.42], [PX.U, -1.4, 1.5], [-0.35, -1.7, 1.5]]; g.tube(N, 0.07, 0x378add, Q('nw', 'cable'), { sides: 10 }); g.tube([[PX.W, 0.32, 1.42], [PX.W, -1.4, 1.5], [0.35, -1.7, 1.5], [-0.35, -1.7, 1.5]], 0.07, 0x378add, Q('nw', 'cable'), { sides: 10 }); g.tube([[0, 0.32, 1.42], [0, -1.7, 1.5]], 0.07, 0x378add, Q('nw', 'cable'), { sides: 10 }); g.cyl(0.14, 0.16, 0, -1.7, 1.5, SV, 'z', Q('nw', 'silver'));
      g.tube([[0, -1.75, 1.5], [0, -2.0, 1.52], [-0.7, -2.1, 1.7], [-0.7, CY + 1.15, 1.7]], 0.13, 0x2c3034, Q('sh', 'rubber'), { smooth: true, sides: 12 }); g.tube([[-0.7, -2.05, 1.7], [-0.7, -2.25, 1.7]], 0.15, SV, Q('sh', 'silver'), { sides: 12 });
      /* 変換器 */
      g.box(3.6, 2.4, 1.5, CX, CY, CZ, 0x2f3b46, Q('conv', 'plastic', { shell: true, shellAlpha: 0.12, solid: true }), 0.12); g.box(3.6, 0.5, 0.3, CX, CY + 0.95, CZ + 0.72, 0x1f262c, Q('conv', 'plastic', { nolabel: true }), 0.04); g.box(3.6, 0.5, 0.3, CX, CY - 0.95, CZ + 0.72, 0x1f262c, Q('conv', 'plastic', { nolabel: true }), 0.04);
      g.decal(2.6, 0.5, CX, CY + 0.3, CZ + 0.752, { t: '零相電圧変換器 K3P-M', fg: '#e8eef2', px: 100, fs: 0.62 }, Q('conv', null, { layer: 'ext-only' })); g.decal(2.6, 0.36, CX, CY - 0.1, CZ + 0.752, { t: '完全地絡時 AC7.6V', fg: '#b9c8d2', px: 100, fs: 0.75 }, Q('conv', null, { layer: 'ext-only' }));
      [[-0.7, 0.95, 'N', 'nw'], [0.7, 0.95, 'E', 'e'], [-1.1, -0.95, 'Y1', 'term'], [-0.3, -0.95, 'Y2', 'term']].forEach(function (t) { g.bolt(0.15, 0.12, CX + t[0], CY + t[1], CZ + 0.87, 'z', Q(t[3], 'silver')); g.decal(0.36, 0.26, CX + t[0] + 0.36, CY + t[1], CZ + 0.876, { t: t[2], fg: '#ffd27a', px: 90, fs: 0.95 }, Q(t[3])); });
      g.box(0.9, 0.24, 0.06, CX + 1.05, CY - 0.95, CZ + 0.92, SV, Q('hz', 'silver'), 0.03); [0.75, 1.35].forEach(function (d) { g.bolt(0.1, 0.1, CX + d, CY - 0.95, CZ + 0.95, 'z', Q('hz', 'silver')); }); g.decal(1.0, 0.24, CX + 1.05, CY - 0.62, CZ + 0.752, { t: '50／60Hz', fg: '#ffd27a', px: 80, fs: 0.9 }, Q('hz'));
      [[1.5, 0.3, 0, 0.62], [1.5, 0.3, 0, -0.62], [0.3, 1.0, -0.6, 0], [0.3, 1.0, 0.6, 0], [0.34, 1.0, 0, 0]].forEach(function (b) { g.box(b[0], b[1], 0.5, CX + b[2], CY + b[3] * 0.9, CZ - 0.2, 0x7d8085, Q('tx', 'core', I), 0.01); }); K.wound(g, 0.24, 0.42, 0.66, 9, CX, CY, CZ - 0.2, 0xc9874a, Q('tx', 'coil', I), 'y');
      g.tube([[CX + 0.7, CY + 1.0, CZ + 0.95], [1.4, CY + 1.4, CZ + 0.9], [4.4, -1.6, 0.9], [4.5, -0.2, 0.8]], 0.07, 0x3b8a2b, Q('e', 'cable'), { smooth: true, sides: 10 });
      PH.forEach(function (ph) { g.cyl(0.26, 0.03, PX[ph] + 0.6, 0.02, 0.6, 0xf4c21d, 'y', Q('rank', 'plastic', { ph: ph })); });
    });
    PH.forEach(function (ph) { G.decal(0.36, 0.36, PX[ph] + 0.6, 0.045, 0.6, { t: st.rk && ph === 'W' ? 'F' : 'C', fg: '#1a2a3a', px: 80, fs: 0.95 }, Q('rank', null, { ph: ph }), { rx: -Math.PI / 2 }); G.decal(1.1, 0.3, PX[ph] - 0.75, 0.18, 1.08, { t: 'ランク' + (st.rk && ph === 'W' ? 'F' : 'C'), fg: '#1a2a3a', bg: '#f4c21d', px: 80, fs: 0.8 }, Q('rank', null, { ph: ph })); });
    if (!op) return;
    G.fix('zscn', function (g) { PH.forEach(function (ph) { g.box(0.24, 0.7, 5.0, PX[ph], 5.1, 0, CU, Q('bus', 'cu', { cond: 'p', ph: ph }), 0.03); }); g.lathe([[1.0, -0.34], [1.45, -0.34], [1.45, 0.34], [1.0, 0.34], [1.0, -0.34]], 6.2, -1.0, 0.8, 0x2f3b46, Q('zct', 'epoxy'), { seg: 40 }); [[0.35, 0.3], [-0.35, 0.3], [0, -0.35]].forEach(function (d) { g.tube([[6.2 + d[0], 1.0, 0.8 + d[1]], [6.2 + d[0], -3.0, 0.8 + d[1]]], 0.28, 0x24282c, Q('zct', 'rubber'), { sides: 14 }); }); g.tube([[6.2, -1.3, 2.2], [6.2, -3.4, 2.8], [5.2, -5.6, 2.4]], 0.08, 0x24282c, Q('zct', 'rubber', { nolabel: true }), { smooth: true, sides: 8 }); });
    PH.forEach(function (ph) { var x = PX[ph]; if (st.offp === ph) { G.tube([[x, 4.8, 0], [x + 0.2, 4.5, 0.3], [x + 0.9, 4.0, 0.8]], 0.09, CU, Q('hv', 'cu', { cond: 'p', ph: ph })); } else G.rod([x, 4.8, 0], [x, 3.4, 0], 0.09, CU, Q('hv', 'cu', { cond: 'p', ph: ph }));
      /* 対地電圧を、光の柱の高さで見せる */
      var h = st.pw === false ? 0 : mag(st, ph) * 0.36; if (h > 0.03) G.cyl(0.42, h, x, 5.6 + h / 2, -1.6, PC[ph], 'y', Q('bus', 'plastic', { alpha: 0.55, nolabel: true, nopick: true })); G.decal(2.2, 0.62, x, 5.9 + h + 0.25, -1.55, { t: ph + ' ' + (st.pw === false ? '0' : mag(st, ph).toFixed(1)) + 'kV', fg: '#1a2a3a', bg: '#f7fafc', px: 90, fs: 0.8 }, Q('bus', null, { nolabel: true })); });
    var v = out(st), y1 = CY - 2.9; G.box(6.4, 2.3, 1.2, 1.4, y1, 1.2, 0xdfe5e8, Q('dgr', 'plastic'), 0.12); G.decal(2.4, 0.36, -0.2, y1 + 0.78, 1.806, { t: '地絡方向継電器', fg: '#1a2a3a', px: 100, fs: 0.8 }, Q('dgr')); G.decal(2.6, 1.1, -0.2, y1 - 0.1, 1.806, { lines: ['V0入力', v.toFixed(1) + ' V'], bg: '#2b332c', fg: v > 0.379 ? '#ffb347' : '#a8d8a0', px: 100 }, Q('dgr'));
    [['V0', v >= 0.379], ['I0', !!st.i0], ['動作', !!st.trp]].forEach(function (q, i) { G.cyl(0.12, 0.06, 1.9 + i * 0.95, y1 + 0.25, 1.82, q[1] ? (i === 2 ? 0xff4a3a : 0xffa53a) : 0x5a6468, 'z', Q('dgr', q[1] ? 'glow' : 'plastic', { emit: 1.5 })); G.decal(0.8, 0.3, 1.9 + i * 0.95, y1 - 0.2, 1.806, { t: q[0], fg: '#1a2a3a', px: 90, fs: 0.85 }, Q('dgr')); });
    var a = st.pol ? 0.8 : 0; G.tube([[CX - 1.1, CY - 1.05, CZ + 0.95], [CX - 1.1 + a * 0.5, CY - 1.4, CZ + 1.05], [CX - 1.1 + a, y1 + 1.0, 1.7]], 0.06, 0xd85a30, Q('term', 'cable'), { smooth: true, sides: 8 }); G.tube([[CX - 0.3, CY - 1.05, CZ + 0.95], [CX - 0.3 - a * 0.5, CY - 1.35, CZ + 0.85], [CX - 0.3 - a, y1 + 1.0, 1.6]], 0.06, 0xf4f4f0, Q('term', 'cable'), { smooth: true, sides: 8 });
    G.tagbox(3.2, 1.4, 1.4, -6.6, -2.0, 0.6, ['構内の遮断器', st.pw === false ? '切' : '入'], 'dgr', st.pw === false ? 0xa8cdb4 : 0xe8b0a0);
    if (st.pw !== false && v > 0.1) { PH.forEach(function (ph) { if (st.offp !== ph) G.flow([[PX[ph], 4.6, 0], [PX[ph], 0.7, 0], [PX[ph], 0.32, 1.42], [PX[ph], -1.4, 1.5], [0, -1.7, 1.5]], { speed: 0.3, n: 5 }); }); G.flow([[0, -1.75, 1.5], [0, -2.0, 1.52], [-0.7, -2.1, 1.7], [-0.7, CY + 1, 1.7], [0, CY, CZ], [-1.1, CY - 1.05, CZ + 0.95], [-1.1 + a, y1 + 1.0, 1.7]], { col: 'bad', speed: 0.3 + v / 12 }); }
    if (st.i0) G.flow(st.i0 > 0 ? [[6.2, 0.9, 0.8], [6.2, -3, 0.8]] : [[6.2, -3, 0.8], [6.2, 0.9, 0.8]], { col: 'bad', speed: 0.6 }); if (st.k > 0 && st.fp && st.pw !== false) G.tube(K.arc([PX[st.fp], 5.1, -2.4], [PX[st.fp] - 0.2, 2.6, -2.8], 6, 0.2), 0.05, 0xb38cff, Q('bus', 'arc', { nopick: true }), { sides: 6 });
  }
  function tint(m, st, mode) { if (mode !== 'op' || m.cond !== 'p' || st.pw === false) return null; var v = mag(st, m.ph) / 6.6; return m.part === 'hv' && st.offp === m.ph && m.mat !== 'cu' ? null : v < 0.05 ? null : { c: [240, 153, 123], k: 0.25 + 0.5 * v }; }
  function V1(x) { return x.toFixed(1) + 'V'; }
  function fault(L, k, ph, inn) {
    var d = Object.assign({}, L, { k: k, fp: ph }), v = out(d), pct = Math.round(k * 100), dir = L.pol ? !inn : inn, trip = v >= 0.379 && dir, a = [{ t: ph + '相が' + (inn ? '構内' : '構外') + 'で地絡する（' + pct + '%）', p: 'bus', s: 'warn', st: { k: k, fp: ph, i0: inn ? 1 : -1, trp: false } }, { t: k === 1 ? ph + '相は 0kV、ほかの相は 6.6kV に上がる' : ph + '相が下がり、ほかの相が上がる', p: 'bus', w: 1.6 }, { t: '3相の合計が 0 でなくなり、' + V1(v) + ' が出る', p: 'conv', w: 1.6 }];
    if (trip) a.push({ t: 'V0 と I0 の向きから「構内」と判断', p: 'dgr', s: inn ? '' : 'ng', st: { trp: true } }, { t: '遮断器を引き外す', p: 'dgr', st: { pw: false, i0: 0 } }); else a.push({ t: v < 0.379 ? 'V0 が整定値に届かない' : 'V0 は出たが、向きは「構外」', p: 'dgr', s: inn ? 'ng' : '' });
    return { s: trip === inn ? (inn ? 'warn' : 'ok') : 'ng', t: trip ? (inn ? '構内の地絡として動作した' : 'よその事故なのに、動作してしまった') : (inn ? '構内の地絡なのに、動かない' : '動作しなかった（正しい）'), x: (trip === inn ? '' : '極性（Y1・Y2）が逆なので、向きの判断が反対になっている。') + 'V0 は、構内で地絡しても構外で地絡しても、同じように出る。区別するのは、ZCT から来る零相電流の向き。', hz: trip === inn ? '' : '継電器試験では、V0 と I0 の位相を変えて、動く範囲（動作位相）を必ず確かめる。', seq: a };
  }
  var ops = {
    init: { k: 0, fp: 'U', offp: '', pol: false, rk: false, i0: 0, trp: false, pw: true },
    hello: 'まず「U相を軽く地絡させる」を試してください', about: '3本の光の柱が、各相の対地電圧です。ふだんは3本とも 3.8kV で、足すと 0。地絡でバランスがくずれた分だけ、出力が出ます。',
    tries: [{ t: '完全に地絡したら何V？', ops: ['full'] }, { t: '軽い地絡（5%）では？', ops: ['lite'] }, { t: 'よその構内の地絡では？', ops: ['away'] }, { t: '1相のコンデンサが外れたら？', ops: ['off'] }, { t: 'Y1とY2を逆につないだら？', ops: ['pol', 'full'] }, { t: 'ランクを混ぜたら？', ops: ['rk'] }],
    read: function (s) { var v = out(s); return PH.map(function (p) { return [p + '相', (s.pw === false ? 0 : mag(s, p)).toFixed(1) + 'kV', s.pw !== false && s.k > 0 && s.fp === p ? 'warn' : '']; }).concat([['ZPDの出力', V1(v) + '（' + Math.round(v / 7.6 * 100) + '%）', v >= 0.379 ? 'on' : ''], ['零相電流', s.i0 > 0 ? '構内の向き' : s.i0 < 0 ? '構外の向き' : 'なし', ''], ['継電器', s.trp ? '動作' : '待機', s.trp ? 'on' : 'good']]); },
    list: [
      { id: 'lite', g: '地絡させる', t: 'U相を、構内で軽く地絡させる（5%）', part: 'bus', show: function (L) { return !L.k && L.pw; }, do: function (L) { return fault(L, 0.05, 'U', true); } },
      { id: 'mid', g: '地絡させる', t: 'V相を、構内で地絡させる（30%）', part: 'bus', show: function (L) { return !L.k && L.pw; }, do: function (L) { return fault(L, 0.3, 'V', true); } },
      { id: 'full', g: '地絡させる', t: 'U相を、構内で完全に地絡させる', tag: '完全地絡', part: 'bus', at: [PX.U, 5.1, 0], show: function (L) { return !L.k && L.pw; }, do: function (L) { var r = fault(L, 1, 'U', true); r.x = '3相とも 3.8kV だったものが、0・6.6・6.6kV になり、合計がいちばん大きくなる。この変換器では、これを 7.6V（100%）とする。' + (L.pol ? '' : '') + r.x; return r; } },
      { id: 'away', g: '地絡させる', t: 'よその構内で地絡させる（30%）', part: 'zct', show: function (L) { return !L.k && L.pw; }, do: function (L) { return fault(L, 0.3, 'U', false); } },
      { id: 'clr', g: '直す', t: '地絡を直して、送電する', part: 'bus', show: function (L) { return L.k > 0 || !L.pw || L.trp; }, do: function () { return { t: '3相がそろい、出力は 0 にもどった', x: '継電器の表示は、記録してから復帰させる。', seq: [{ t: '地絡点を直して、送電する', p: 'bus', st: { k: 0, i0: 0, trp: false, pw: true } }] }; } },
      { id: 'off', g: 'わざとおかしくする', bad: true, t: function (L) { return L.offp ? 'U相の線をつなぎ直す' : 'U相の線が外れる'; }, on: function (L) { return !!L.offp; }, tag: '線', part: 'hv', at: [PX.U, 4.0, 0.2], do: function (L) { var n = L.offp ? '' : 'U', v = out(Object.assign({}, L, { offp: n })); return n ? { s: 'ng', t: '地絡していないのに、' + V1(v) + ' が出続ける', x: '2相だけを足すと、外れた1相の分が残る。完全地絡の3分の1（約33%）にあたる。V0 が出たままだと、あとは零相電流しだいで継電器が動いてしまう。', hz: '継電器の V0 表示がつきっぱなしのときは、ZPD の配線のゆるみや断線を疑う。', seq: [{ t: 'U相の高圧端子の線が外れる', p: 'hv', s: 'warn', st: { offp: 'U' } }, { t: '残り2相の合計は、0 にならない', p: 'nw', w: 1.6 }, { t: 'V0 の表示がつきっぱなしになる', p: 'dgr', s: 'ng' }] } : { t: 'つなぎ直した', x: '', seq: [{ t: '停電して、線をつなぐ', p: 'hv', st: { offp: '' } }] }; } },
      { id: 'pol', g: 'わざとおかしくする', bad: true, t: function (L) { return L.pol ? 'Y1とY2を、正しくつなぐ' : 'Y1とY2を、逆につなぐ'; }, on: function (L) { return L.pol; }, part: 'term', do: function (L) { return { s: L.pol ? 'ok' : 'warn', t: L.pol ? '正しい向きにもどった' : '何も起きない。だから気づきにくい', x: L.pol ? '' : '電圧の大きさは同じで、向きだけが 180° 反対になる。地絡したときに初めて、逆の動きをする。', hz: L.pol ? '' : '「構内で地絡させる」と「よその構内で地絡させる」を試すと、ちがいがわかる。', seq: [{ t: 'Y1 と Y2 の線を入れ替える', p: 'term', s: L.pol ? '' : 'warn', st: { pol: !L.pol } }] }; } },
      { id: 'rk', g: 'わざとおかしくする', bad: true, t: function (L) { return L.rk ? '同じランクにそろえる' : 'ちがうランクのコンデンサを混ぜる'; }, on: function (L) { return L.rk; }, part: 'rank', do: function (L) { var v = out(Object.assign({}, L, { rk: !L.rk })); return { s: L.rk ? 'ok' : 'warn', t: L.rk ? 'そろえた。出力は ' + V1(v) : '地絡していないのに、' + V1(v) + ' が残る', x: L.rk ? '' : '1個だけ値が大きいと、3相の合計が 0 にならない（残留電圧）。小さな地絡と見分けにくくなる。8%のちがいで計算した例。', hz: L.rk ? '' : '1個だけ交換するときも、同じランクの品を選ぶ。', seq: [{ t: L.rk ? '3個とも同じランクにする' : 'W相だけ、ランクの違う品に替える', p: 'rank', st: { rk: !L.rk } }] }; } }
    ]
  };
  function explode(p, m, c) { return { cap: [0, 1.4, 0], hv: [0, 3.4, 0], elem: [0, 1.4, -3], lv: [0, 0.4, 2.2], nw: [0, 0, 3.4], fr: [0, -0.6, -1.6], conv: [0, -1.4, 0], tx: [0, -1.4, -3], hz: [1.6, -1.8, 2.2], term: [-0.8, -2.0, 1.8], sh: [-1.6, -0.6, 2.6], e: [2.0, 0, 1.4], rank: [1.0, 0.2, 2.4], bus: false, dgr: false, zct: false }[p]; }
  var labels = [{ t: 'ここで地絡', p: [PX.U, 3.8, -2.6], hot: true, when: function (s) { return s.k > 0 && s.fp === 'U' && s.pw !== false; } }];
  function svgUpdate(svg, st) { var e = svg.querySelector('#zp-v'); if (e) e.textContent = out(st).toFixed(1) + 'V'; var o = svg.querySelector('#zp-off'); if (o) o.style.display = st.offp ? '' : 'none'; }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.zpd = { title: 'ZPD（零相電圧検出装置）', parts: parts, partOrder: ['cap', 'hv', 'elem', 'lv', 'rank', 'nw', 'fr', 'sh', 'conv', 'tx', 'hz', 'term', 'e', 'bus', 'dgr', 'zct'], initial: { k: 0, fp: 'U', offp: '' }, ops: ops, explode: explode, build: build, tint: tint, labels: labels, scenarios: [], svg: '#zpdWire', svgUpdate: svgUpdate,
    view: { yaw: -0.4, pitch: 0.2 }, modeView: { op: { yaw: -0.28, pitch: 0.12 }, exp: { yaw: -0.6, pitch: 0.18 } }, views: { front: { label: '正面', yaw: 0, pitch: 0.08 }, c: { label: '変換器', yaw: -0.2, pitch: 0.06, zoom: 2.2, target: [0, CY, 1.6] }, cap: { label: 'コンデンサの中', yaw: -0.3, pitch: 0.1, zoom: 1.8, target: [0, 1.5, 0], mode: 'int' } },
    banner: { ext: ['参考：オムロン VOC-1MS2（VOC-1M ×3 ＋ K3P-M）', '!形・寸法・並びは模式'], int: ['!コンデンサと変換器の中は模式'], op: ['光の柱＝各相の対地電圧', '!抵抗分を省いた計算'], wire: [] } };
})();
