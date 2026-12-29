/* 電力需給用計器用変成器 VCT（MOF） 6kV・50A級の屋外用モールド形の例
   資料で確かめたこと：VT と CT の総称で、別名 MOF。計器とセットで使い、電力会社のもの（パナソニック TERASU辞書）。
   箱の形・寸法・碍子と二次端子箱の位置・UK/VK/WK と UL/VL/WL・灰色の塗装・吊り下げと据付け：中国電機製造 6号計器用変圧変流器カタログの外形図（一般用 DSZ-6E）を参考に簡略化。
   似た形：東光高岳 MC-12Z。中の組み方（VT2台・CT2台の三相3線）と、リード線の長さは模式。
   電力の計算：W1=V·I·cos(30°+φ)、W2=V·I·cos(30°−φ)（二電力計法）、合成変成比 (6600/110)×(50/5)=600。 1 = 100mm。電源側（K）が手前（+z） */
(function () {
  'use strict';
  var K = window.HVK, Q = K.Q, CU = K.CU, SV = K.SV, PH = ['U', 'V', 'W'], PX = { U: -1.1, V: 0, W: 1.1 }, KZ = 3.3, LZ = -3.3, LY = 2.05, CY = 3.5, MX = 6.2, RED = 0x7a3f2c, GY = 0x63686b, GD = 0x4c5154, WH = 0xf1f1ec;
  var CB = [[2.5, 2.2, 0], [2.5, 1.2, 0.05], [2.8, 0.36, 0.8], [3.8, 0.12, 1.7], [5.2, 0.12, 1.9], [MX, 0.12, 1.4], [MX, 0.7, 0.9]];
  /* 箱を横から見た形 [奥行き, 高さ]：上は末広がり、肩で細くなって足へ */
  var SIDE = [[-1.10, 0.1], [1.10, 0.1], [1.10, 2.38], [2.22, 2.72], [1.67, 4.85], [-1.67, 4.85], [-2.22, 2.72], [-1.10, 2.38]];
  var parts = {
    tank: { name: '本体（外箱）', role: 'VT と CT を納める、灰色に塗った箱。上は末広がりで、肩の下が細い。樹脂で固めた VT と CT は、この中にある。', touch: '一次側は 6600V。箱が灰色でも、碍子とリード線の先は充電部。', trouble: 'さび・ひび・碍子の汚れがあると、地絡のおそれ。見つけたら電力会社へ連絡する。', links: ['kt', 'lt', 'ct', 'vt'], ev: 'doc', note: '形と主な寸法（幅570・奥行445・高さ505mm）は、中国電機製造の6kV品の外形図を参考に簡略化。メーカーや電流で形は変わる。' },
    kt: { name: '電源側のリード線（UK・VK・WK）', role: '肩の下の白い碍子から、下向きに出る黒い線。引込ケーブルの側につなぐ。Kが電源側のしるし。', touch: 'PAS を切らないかぎり、充電されたまま。', links: ['ct', 'pas'], ev: 'doc', note: '碍子の位置・向き・記号は外形図。リード線の長さと曲げ方は模式。' },
    lt: { name: '負荷側のリード線（UL・VL・WL）', role: '反対側の碍子から出る線。断路器・遮断器の側につなぐ。Lが負荷側のしるし。', touch: '電源側と負荷側を逆につなぐと、電力の向きが逆に測られる。', links: ['ct', 'ds'], ev: 'doc', note: '同上。' },
    ct: { name: 'CT（2台・U相とW相）', role: '大きな一次電流を、5A までの電流に変える。この例は 50/5A。茶色いのは、固めているエポキシ樹脂。', touch: '一次電流 30A なら、二次は 3A。', trouble: '電流が流れたまま二次側を開くと、高い電圧が出て危険。', links: ['kt', 'lt', 'tb'], ev: 'simp', note: 'エポキシ樹脂で固めることと、CT2台の結線はカタログ。箱の中の位置と形は模式。変流比は例。' },
    vt: { name: 'VT（2台・V結線）', role: '6600V を 110V に変える。2台で三相分を測る。', trouble: '1台が故障すると、計量が正しくなくなる。', links: ['kt', 'tb'], ev: 'simp', note: 'エポキシ樹脂で固めることと、VT2台の V結線はカタログ。箱の中の位置と形は模式。' },
    vb: { name: 'V相の導体', role: '真ん中の相は、CT を通らずにそのまま抜ける。2台の VT の共通の線にもなる。', links: ['vt', 'kt', 'lt'], ev: 'simp', note: '一般的な組み方の模式。' },
    tb: { name: '二次端子箱', role: '箱の横にある。VT と CT の二次側を取り出す端子が7つ並び、ふたは封印されている。', touch: 'お客様は開けない。', links: ['seal', 'cbl', 'ct', 'vt'], ev: 'doc', note: '位置と端子記号（1S・P1・P3・3S・3L・P2・1L）は、中国電機製造のカタログ。中の形は模式。' },
    seal: { name: '封印', role: '勝手に開けられていないことを示すしるし。', touch: '切れているのを見つけたら、そのままにして電力会社へ連絡する。', links: ['tb'], ev: 'simp', note: '一般的な形の模式。' },
    cbl: { name: '二次ケーブル', role: 'VT の 110V と CT の 5A を、電力量計まで送る。', links: ['tb', 'wh'], ev: 'simp', note: '一般的な形の模式。' },
    wh: { name: '電力量計（取引用）', role: 'VCT から来た電圧と電流をかけ合わせ、変成比をかけて電力量を数える。電気料金のもとになる。', touch: '画面の数字は、二次側の電力に 600 をかけた値。', links: ['cbl', 'tb'], ev: 'doc', note: 'VCT とセットで使うことは TERASU辞書。形・表示は模式。' },
    np: { name: '銘板', role: '変圧比・変流比・合成変成比などが書いてある。下の小さい札は、つなげる計器の大きさ（負担）。', links: ['tank'], ev: 'doc', note: '主銘板と負担銘板の位置は外形図。文字の並びは模式。' },
    gnd: { name: '接地端子', role: '箱と二次側の片方を接地する。', links: ['tank'], ev: 'doc', note: '位置は外形図。接地線の引き方は模式。' },
    fr: { name: '取付金具（吊り・据付け）', role: '上の金具で吊り下げるか、下の足をボルトで留めて据え付ける。', links: ['tank'], ev: 'doc', note: 'どちらでも取り付けられること、足の穴4つ（400×280mm）は外形図。金具の形は簡略化。' },
    pas: { name: 'PAS と引込ケーブル', role: 'VCT より電源側にある、ただ一つの開閉器。', links: ['kt'], ev: 'simp', note: '場面の説明用。並びは一般的な受電設備の例。' },
    ds: { name: '断路器（DS）', role: 'VCT の負荷側にある。開いても、VCT には電気が来ている。', links: ['lt', 'vcb'], ev: 'simp', note: '場面の説明用。' },
    vcb: { name: '遮断器と構内の負荷', role: '電気を使う側。', links: ['ds'], ev: 'simp', note: '場面の説明用。' }
  };
  function amp(L) { return L.pas === 0 || !L.ds ? 0 : L.i; }
  function calc(L) { var v = L.pas === 0 ? 0 : 110, a = amp(L) / 10, f = Math.acos(L.pf), r = Math.PI / 6; return { v: v, a: a, w1: L.vtf ? 0 : v * a * Math.cos(r + f), w2: L.cto ? 0 : v * a * Math.cos(r - f), real: v * a * Math.sqrt(3) * L.pf }; }
  function kw(L) { var c = calc(L); return (c.w1 + c.w2) * 0.6; }
  function build(G, st, mode) {
    var I = { layer: 'int' }, op = mode === 'op';
    G.fix('vct', function (g) {
      var paint = function (o) { return Q('tank', 'paint', o); }, SH = { shell: true, shellAlpha: 0.1, solid: true };
      /* 取付：下の足と、上の吊り金具 */
      [-2.0, 2.0].forEach(function (x) { g.box(0.34, 0.08, 3.0, x, 0.06, 0, GD, Q('fr', 'paint'), 0.01); [-1.4, 1.4].forEach(function (z) { g.bolt(0.07, 0.09, x, 0.1, z, 'y', Q('fr', 'silver')); }); });
      [-1, 1].forEach(function (d) { var T = { ex: 'top' }; g.box(0.5, 0.06, 2.3, d * 2.4, 5.08, 0, 0xb4b9bd, Q('fr', 'zinc', T), 0.01); g.box(0.06, 0.36, 2.1, d * 2.2, 5.26, 0, 0xb4b9bd, Q('fr', 'zinc', T), 0.01); g.box(0.3, 0.1, 2.5, d * 2.42, 5.86, 0, 0xb4b9bd, Q('fr', 'zinc', T), 0.01);
        [-1, 1].forEach(function (z) { g.cyl(0.055, 1.1, d * 2.42, 5.6, z, SV, 'y', Q('fr', 'silver', T)); [5.12, 5.92].forEach(function (y) { g.bolt(0.1, 0.1, d * 2.42, y, z, 'y', Q('fr', 'silver', T)); }); }); });
      /* 箱：横から見た形を、幅 430mm に押し出す */
      g.plate(SIDE, [], 4.3, 0, 0, 0, GY, paint(SH), { axis: 'x', bv: 0.05 });
      g.box(5.2, 0.12, 3.5, 0, 4.9, 0, GY, paint(SH), 0.04); g.box(3.5, 0.06, 2.3, 0, 4.98, 0, GY, paint({ layer: 'ext-only' }), 0.02); [-2.42, 2.42].forEach(function (x) { [-1.35, 1.35].forEach(function (z) { g.bolt(0.1, 0.12, x, 4.96, z, 'y', paint({ noex: true })); }); });
      g.decal(0.8, 0.5, 0.9, 5.016, 0.3, { t: '50A', fg: '#f4f6f6', px: 110, fs: 0.95 }, paint({ layer: 'ext-only' }), { rx: -Math.PI / 2 });
      /* 電源側（手前）と負荷側（奥）は同じ形。奥は半回転して並べる */
      [['kt', 'K', '電源', 0], ['lt', 'L', '負荷', Math.PI]].forEach(function (q) {
        g.at(0, 0, 0, function () {
          var sg = q[3] ? -1 : 1, E = { layer: 'ext-only' };
          g.at(0, 3.78, 1.946, function () { g.decal(1.1, 0.5, 0, 0.62, 0.015, { t: q[2], fg: '#f4f6f6', px: 120, fs: 0.95 }, paint(E)); PH.forEach(function (ph) { g.decal(0.62, 0.34, sg * PX[ph], -0.34, 0.015, { t: ph + q[1], fg: '#f4f6f6', px: 110, fs: 0.95 }, paint(E)); }); }, { rx: -0.2527 });
          g.decal(0.95, 0.5, 0.55, 0.62, 1.108, { t: '50A', fg: '#f4f6f6', px: 110, fs: 0.95 }, paint(E));
          [-1.95, 1.95].forEach(function (x) { g.tube([[x, 4.5, 1.74], [x, 4.74, 1.98], [x, 4.72, 2.2], [x, 4.5, 2.26]], 0.05, GY, paint(E), { smooth: true, sides: 8 }); });
          PH.forEach(function (ph) {
            var x = sg * PX[ph], M = function (m, o) { return Q(q[0], m, Object.assign({ ph: ph }, o)); };
            g.along([x, 2.58, 1.715], [x, 1.624, 2.01], function () { g.cyl(0.46, 0.1, 0, 0.02, 0, GD, 'y', M('paint')); g.ins(0.21, 0.42, 0.92, 4, 0, 0.5, 0, WH, M('ceramic'), { r2: 0.31, tip: 0.03 }); g.cyl(0.15, 0.16, 0, 1.0, 0, 0x24282c, 'y', M('rubber')); });
            g.tube([[x, 1.62, 2.01], [x, 1.32, 2.12], [x, 0.98, 2.44], [x, 1.06, 2.9], [x, 1.46, 3.18], [x, 1.76, 3.27]], 0.1, 0x24282c, M('rubber', { cond: 'p' }), { smooth: true, sides: 12 });
            g.along([x, 1.74, 3.265], [x, 2.2, 3.36], function () { g.cyl(0.085, 0.24, 0, 0.1, 0, SV, 'y', M('silver', { cond: 'p' })); g.box(0.24, 0.3, 0.05, 0, 0.34, 0, SV, M('silver', { cond: 'p' }), 0.02); g.bolt(0.055, 0.06, 0, 0.37, 0.025, 'z', M('silver', { cond: 'p' })); });
          });
        }, { ry: q[3] });
      });
      /* 中：CT 2台（上）と V相の導体 */
      PH.forEach(function (ph) { var x = PX[ph], half = [[1.62, 2.01], [2.58, 1.715], [3.2, 1.5], [CY, 1.2]]; g.tube(half.map(function (h) { return [x, h[0], h[1]]; }).concat(half.slice().reverse().map(function (h) { return [x, h[0], -h[1]]; })), 0.1, CU, Q(ph === 'V' ? 'vb' : 'ct', 'cu', { cond: 'p', ph: ph, layer: 'int' }), { smooth: false, sides: 12 }); });
      ['U', 'W'].forEach(function (ph) { var x = PX[ph]; g.lathe([[0.26, -0.34], [0.56, -0.34], [0.56, 0.34], [0.26, 0.34], [0.26, -0.34]], x, CY, 0, 0x7d8085, Q('ct', 'core', I), { axis: 'z', seg: 40 }); for (var i = 0; i < 16; i++) { var a = i / 16 * 6.2832; g.at(x, CY, 0, function () { g.box(0.38, 0.05, 0.78, 0.41, 0, 0, 0xc9874a, Q('ct', 'coil', I), 0.02); }, { rz: a }); }
        g.lathe([[0.17, -0.52], [0.76, -0.52], [0.76, 0.52], [0.17, 0.52], [0.17, -0.52]], x, CY, 0, 0x8a4b2e, Q('ct', 'epoxy', { layer: 'int', shell: true, shellAlpha: 0.2, solid: true, nolabel: true }), { axis: 'z', seg: 40 }); });
      /* 中：VT 2台（下の細いところ） */
      [-1.03, 1.03].forEach(function (x, k) { var y = 1.2, ph = k ? 'W' : 'U', px = PX[ph], s = k ? 1 : -1; [[1.6, 0.22, 0, 0.5], [1.6, 0.22, 0, -0.5], [0.22, 1.2, -0.69, 0], [0.22, 1.2, 0.69, 0], [0.24, 1.0, 0, 0]].forEach(function (b) { g.box(b[0], b[1], 0.42, x + b[2], y + b[3], 0, 0x7d8085, Q('vt', 'core', I), 0.01); }); K.wound(g, 0.18, 0.28, 0.72, 8, x, y, 0, 0xd08a4c, Q('vt', 'coil', I), 'y'); K.wound(g, 0.31, 0.5, 0.68, 14, x, y, 0, 0xa8552e, Q('vt', 'coil', I), 'y');
        g.box(1.86, 1.5, 1.24, x, y, 0, 0x8a4b2e, Q('vt', 'epoxy', { layer: 'int', shell: true, shellAlpha: 0.2, solid: true, nolabel: true }), 0.1);
        g.tube([[px, 2.75, 1.66], [px + s * 0.2, 2.35, 1.0], [x + s * 0.35, 2.0, 0.7], [x + s * 0.3, 1.5, 0.45]], 0.04, 0xd85a30, Q('vt', 'cable', Object.assign({ cond: 'p', ph: ph }, I)), { smooth: true, sides: 8 }); g.tube([[0, 2.75, 1.66], [s * 0.06, 2.35, 1.0], [x - s * 0.45, 2.0, 0.7], [x - s * 0.3, 1.5, 0.45]], 0.04, 0xd85a30, Q('vt', 'cable', Object.assign({ cond: 'p', ph: 'V' }, I)), { smooth: true, sides: 8 });
        g.tube([[x, 1.5, -0.45], [x + 0.2, 2.15, -0.75], [1.75, 2.7, -0.7 + k * 0.12], [2.36, 3.1, -0.3 + k * 0.2]], 0.03, 0x378add, Q('vt', 'cable', I), { smooth: true, sides: 6 }); g.tube([[px, CY + 0.7, -0.3], [px + 0.3, 4.5, -0.3 + k * 0.12], [1.9, 4.4, 0.1 + k * 0.14], [2.36, 3.7, 0.2 + k * 0.2]], 0.03, 0x3b8a2b, Q('ct', 'cable', I), { smooth: true, sides: 6 }); });
      /* 二次端子箱：横（右）の面。端子は手前から 1S・P1・P3・3S・3L・P2・1L */
      g.box(0.72, 1.95, 1.5, 2.5, 3.35, 0, GY, Q('tb', 'paint', { shell: true, shellAlpha: 0.16, solid: true }), 0.05); g.box(0.07, 2.08, 1.64, 2.88, 3.35, 0, GY, Q('tb', 'paint', { layer: 'ext-only' }), 0.03); [-0.7, 0.7].forEach(function (z) { [2.46, 4.24].forEach(function (y) { g.bolt(0.07, 0.12, 2.915, y, z, 'x', Q('tb', 'silver', { layer: 'ext-only' })); }); });
      g.decal(1.25, 0.62, 2.922, 3.5, 0, { lines: ['二次端子箱', '封印'], fg: '#f4f6f6', px: 110, fs: 0.8 }, Q('tb', null, { layer: 'ext-only' }), { ry: Math.PI / 2 });
      for (var t = 0; t < 7; t++) { g.box(0.2, 0.36, 0.17, 2.5, 3.4, 0.6 - t * 0.2, 0x1f2326, Q('tb', 'plastic', I), 0.02); g.bolt(0.05, 0.08, 2.6, 3.4, 0.6 - t * 0.2, 'x', Q('tb', 'silver', I)); g.decal(0.19, 0.15, 2.61, 3.68, 0.6 - t * 0.2, { t: ['1S', 'P1', 'P3', '3S', '3L', 'P2', '1L'][t], fg: '#1a2a3a', bg: '#eef2f2', px: 90, fs: 0.8 }, Q('tb', null, I), { ry: Math.PI / 2 }); }
      g.cyl(0.17, 0.3, 2.5, 2.28, 0, 0x3a4046, 'y', Q('cbl', 'plastic'));
      g.tube([[2.99, 2.46, 0.7], [3.05, 2.3, 0.76], [3.03, 2.16, 0.74]], 0.018, SV, Q('seal', 'silver'), { sides: 6 }); g.cyl(0.13, 0.07, 3.04, 2.08, 0.73, 0xb9bcc0, 'x', Q('seal', 'zinc'), { seg: 24 }); g.bolt(0.075, 0.1, 2.93, 2.46, 0.7, 'x', Q('seal', 'silver'));
      /* 銘板と接地端子：横の面の下 */
      g.box(0.02, 1.46, 0.74, 2.16, 1.24, -0.68, SV, Q('np', 'silver'), 0.005); g.decal(0.68, 0.82, 2.172, 1.52, -0.68, K.plate('vctnp', '計器用変成器', ['6600/110V', '50/5A', '合成変成比 600']), Q('np'), { ry: Math.PI / 2 }); g.decal(0.68, 0.5, 2.172, 0.8, -0.68, { id: 'vctbd', px: 260, bg: '#e6e8e6', draw: function (c, w, h, F) { c.fillStyle = '#1b2733'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 ' + h * 0.2 + 'px ' + F; ['負担の札（例）', 'VT 2×25VA', 'CT 2×15VA'].forEach(function (t, i) { c.fillText(t, w / 2, h * (0.22 + i * 0.28), w * 0.92); }); } }, Q('np'), { ry: Math.PI / 2 });
      g.bolt(0.1, 0.14, 2.15, 0.36, -0.1, 'x', Q('gnd', 'silver')); g.tube([[2.26, 0.36, -0.1], [2.55, 0.26, -0.2], [2.9, 0.07, -0.7], [3.1, 0.06, -1.6]], 0.055, 0x3b8a2b, Q('gnd', 'cable'), { smooth: true, sides: 8 });
      /* 電力量計 */
      g.tube(CB, 0.12, 0x24282c, Q('cbl', 'rubber'), { smooth: true, sides: 12 }); g.box(3.0, 5.2, 0.16, MX, 3.0, 0.1, 0xc9d0ce, Q('wh', 'paint', { nolabel: true }), 0.03); g.box(1.9, 2.7, 0.9, MX, 3.5, 0.62, 0xe6e9ea, Q('wh', 'plastic'), 0.16); g.box(1.6, 0.9, 0.1, MX, 1.6, 0.6, 0x2a3036, Q('wh', 'plastic', { nolabel: true }), 0.04); g.box(1.7, 0.7, 0.8, MX, 1.6, 0.5, 0xd4d9da, Q('wh', 'plastic', { nolabel: true }), 0.08); g.decal(1.5, 0.26, MX, 4.5, 1.076, { t: '電力量計', fg: '#1a2a3a', px: 100, fs: 0.9 }, Q('wh')); g.tube([[MX - 0.5, 1.2, 0.92], [MX - 0.55, 1.05, 0.96]], 0.02, SV, Q('seal', 'silver')); g.cyl(0.1, 0.06, MX - 0.55, 1.0, 0.96, 0xb9bcc0, 'z', Q('seal', 'zinc'), { seg: 20 });
    });
    var L = Object.assign({ i: 30, pf: 0.9, ds: 1, pas: 1 }, st), p = kw(L), on = L.pas !== 0; G.box(1.5, 0.9, 0.05, MX, 3.85, 1.07, 0x2b332c, Q('wh', 'plastic', { nolabel: true }), 0.03); G.decal(1.4, 0.8, MX, 3.85, 1.1, { lines: on ? [Math.round(p) + ' kW', '×600'] : ['　', '　'], bg: '#c9d6c0', fg: '#18241a', px: 110 }, Q('wh')); G.cyl(0.05, 0.04, MX + 0.6, 2.75, 1.08, on && p > 1 ? 0xff5a4a : 0x5a3a36, 'z', Q('wh', on && p > 1 ? 'glow' : 'plastic', { emit: 1.4 }));
    if (!op) return;
    if (st.cto) G.tube(K.arc([2.72, 3.36, 0.02], [2.74, 3.44, -0.4], 5, 0.09), 0.03, 0xb38cff, Q('tb', 'arc', { nopick: true }), { sides: 6 });
    if (st.vtf) G.box(0.95, 0.95, 0.9, -1.03, 1.2, 0, 0x2a1a14, Q('vt', 'paper', { alpha: 0.75, nopick: true }), 0.1);
    /* K（手前）は PAS から、L（奥）は断路器へ */
    function kp(ph, i) { var x = PX[ph], h = 6.9 + i * 0.32; return [[-5.5, h, KZ], [x, h, KZ], [x, LY, KZ]]; }
    function lp(ph, i) { var x = PX[ph], h = 6.5 + i * 0.32, q = -4.0 - i * 0.4; return [[x, LY, LZ], [x, h, LZ], [q, h, LZ], [q, 2.3 + i * 0.3, LZ], [-5.3, 2.3 + i * 0.3, LZ]]; }
    G.tagbox(3.4, 1.5, 1.6, -7.2, 7.2, KZ, ['PAS', on ? '入' : '切'], 'pas', on ? 0xe8b0a0 : 0xa8cdb4); G.tagbox(3.4, 1.5, 1.6, -7.0, 2.6, LZ, ['断路器', L.ds ? '閉' : '開'], 'ds', L.ds ? 0xe8b0a0 : 0xa8cdb4); G.tagbox(3.8, 1.7, 1.8, -7.0, -1.2, LZ, ['構内の負荷', amp(L) ? amp(L) + 'A 力率' + L.pf : '電流なし'], 'vcb', amp(L) ? 0xf0d9a8 : 0xb8c0c4);
    G.fix('vscn', function (g) { PH.forEach(function (ph, i) { g.tube(kp(ph, i), 0.07, RED, Q('pas', 'rubber', { cond: 'p', ph: ph }), { smooth: false, sides: 10 }); g.tube(lp(ph, i), 0.07, RED, Q('lt', 'rubber', { cond: 'p', ph: ph, nolabel: true }), { smooth: false, sides: 10 }); g.tube([[-7.6 + i * 0.6, 1.85, LZ], [-7.6 + i * 0.6, -0.35, LZ]], 0.07, RED, Q('vcb', 'rubber', { cond: 'd', ph: ph, nolabel: true }), { sides: 10 }); }); });
    if (on && amp(L)) { PH.forEach(function (ph, i) { var x = PX[ph], lead = [[1.06, 2.9], [0.98, 2.44], [1.62, 2.01], [2.58, 1.715], [CY, 1.2]]; G.flow(kp(ph, i).concat(lead.map(function (q) { return [x, q[0], q[1]]; }), lead.slice().reverse().map(function (q) { return [x, q[0], -q[1]]; }), lp(ph, i)), { speed: 0.25 + L.i / 80, n: 15 }); }); G.flow(CB, { speed: 0.5, n: 5 }); }
  }
  function tint(m, st, mode) { if (mode !== 'op' || !m.cond) return null; if (st.pas === 0) return null; return m.cond === 'p' || (m.cond === 'd' && st.ds) ? K.VOLT : null; }
  function F(x) { return Math.round(x).toLocaleString('en-US'); }
  function sum(L) { var c = calc(L); return 'W₁=110V×' + c.a.toFixed(1) + 'A×cos(30°+φ)=' + F(c.w1) + 'W、W₂=110V×' + c.a.toFixed(1) + 'A×cos(30°−φ)=' + F(c.w2) + 'W。足して' + F(c.w1 + c.w2) + 'W、600倍して約' + F((c.w1 + c.w2) * 0.6) + 'kW。'; }
  var ops = {
    init: { pas: 1, ds: 1, i: 30, pf: 0.9, vtf: false, cto: false, sealx: false },
    hello: '負荷や力率を変えて、電力量計の数字を見てください', about: 'VT と CT が「小さな電圧・電流」に変え、電力量計が 600倍して数えます。断路器を開いても、VCT は充電されたままなことも確かめられます。',
    tries: [{ t: '負荷が半分になったら？', ops: ['i'] }, { t: '力率が悪くなったら？', ops: ['pf'] }, { t: '断路器を開けば、VCTは安全？', ops: ['ds', 'touch'] }, { t: '本当に停電させるには？', ops: ['ds', 'pas', 'touch'] }, { t: 'VTが1台こわれたら？', ops: ['vtf'] }, { t: '封印が切れていたら？', ops: ['seal'] }],
    read: function (s) { var c = calc(s); return [['一次', s.pas ? '6600V ' + amp(s) + 'A' : '停電', s.pas ? 'on' : 'good'], ['二次', F(c.v) + 'V ' + c.a.toFixed(1) + 'A', ''], ['W₁', F(c.w1) + 'W', s.vtf ? 'on' : ''], ['W₂', F(c.w2) + 'W', s.cto ? 'on' : ''], ['計器の表示', F(kw(s)) + 'kW', s.vtf || s.cto ? 'warn' : ''], ['本当の電力', F(c.real * 0.6) + 'kW', '']]; },
    list: [
      { id: 'i', g: '使い方を変える', t: function (L) { return '負荷を ' + ({ 30: 15, 15: 45, 45: 30 }[L.i]) + 'A にする'; }, tag: '負荷', part: 'vcb', at: [-7, -1.2, LZ + 0.9], do: function (L) { var n = { 30: 15, 15: 45, 45: 30 }[L.i], d = Object.assign({}, L, { i: n }); return { t: amp(d) ? '計器は ' + F(kw(d)) + 'kW になった' : '電流が流れていないので、表示は変わらない', x: amp(d) ? sum(d) : '', seq: [{ t: '構内の負荷が変わる', p: 'vcb', st: { i: n } }, { t: 'CT の二次電流は ' + (amp(d) / 10).toFixed(1) + 'A', p: 'ct' }, { t: '電力量計が、かけ算して数える', p: 'wh' }] }; } },
      { id: 'pf', g: '使い方を変える', t: function (L) { return '力率を ' + ({ 0.9: 0.5, 0.5: 1, 1: 0.9 }[L.pf]) + ' にする'; }, part: 'wh', do: function (L) { var n = { 0.9: 0.5, 0.5: 1, 1: 0.9 }[L.pf], d = Object.assign({}, L, { pf: n }); return { s: n === 0.5 ? 'warn' : 'ok', t: n === 0.5 ? '同じ電流でも、電力は小さくなった' : n === 1 ? 'W₁ と W₂ が等しくなった' : '力率 0.9 にもどした', x: (n === 0.5 ? '力率0.5（φ=60°）では W₁ がちょうど 0。これより悪いと W₁ はマイナスになり、計器は引き算する。' : '') + (amp(d) ? sum(d) : ''), hz: n === 0.5 ? '電流は変わらないので、電線や変圧器の負担は同じ。だから、力率の改善（コンデンサ）が大事。' : '', seq: [{ t: '電圧と電流のずれ φ が変わる', p: 'vcb', st: { pf: n } }, { t: '2つの電力の配分が変わる', p: 'wh' }] }; } },
      { id: 'ds', g: '停電の操作', t: function (L) { return L.ds ? '断路器を開く' : '断路器を閉じる'; }, part: 'ds', do: function (L) { return { s: L.ds ? 'warn' : 'ok', t: L.ds ? '負荷は止まったが、VCT は充電されたまま' : '断路器を閉じた', x: L.ds ? 'VCT は、断路器より電源側にある。構内の遮断器や断路器をすべて開いても、VCT と引込ケーブルには 6600V が来ている。' : '', hz: '実際は、先に遮断器を開いて電流を止めてから、断路器を操作する。', seq: [{ t: '遮断器で電流を止めてから、断路器を操作する', p: 'ds', st: { ds: L.ds ? 0 : 1 } }].concat(L.ds ? [{ t: 'リード線は、電源側も負荷側も充電中', p: 'lt', s: 'warn' }] : []) }; } },
      { id: 'pas', g: '停電の操作', t: function (L) { return L.pas ? 'PAS を開く' : 'PAS を閉じる'; }, part: 'pas', do: function (L) { return { t: L.pas ? 'VCT の電圧がなくなった' : '受電した', x: L.pas ? 'VCT を停電できるのは、それより電源側の PAS（地中線なら UAS・UGS）だけ。' : '', hz: L.pas ? '停電したら、検電・放電・短絡接地をしてから近づく。' : '', seq: [{ t: 'PAS を操作する', p: 'pas', st: { pas: L.pas ? 0 : 1 } }] }; } },
      { id: 'touch', g: '停電の操作', t: 'VCT のリード線に近づいてみたら？', tag: 'リード線', part: 'kt', at: [1.1, LY, KZ], do: function (L) { return L.pas ? { s: 'ng', t: '感電する。6600V が来ている', x: '断路器' + (L.ds ? 'も PAS も閉じている。' : 'が開いていても、VCT は電源側。いちばん誤解しやすい場所。'), hz: '年次点検では、「どこを開いたら、どこまで死ぬか」を単線図で確かめてから、検電する。', seq: [{ t: 'リード線の先に近づく', p: 'kt', s: 'ng' }] } : { s: 'warn', t: '電圧はない。それでも、触る前に検電・放電・接地', x: 'VCT は電力会社のもの。清掃の範囲も、事前に打ち合わせておく。', seq: [{ t: '検電して、電圧がないことを確かめる', p: 'kt' }] }; } },
      { id: 'seal', g: '点検する', t: '封印を見る', part: 'seal', do: function () { return { s: 'warn', t: '切れていたら、触らずに電力会社へ連絡', x: '封印は、計量に手が加えられていないしるし。お客様や点検員が、かってに開けたり直したりしてはいけない。', seq: [{ t: '封印の線と、しるしを目で見る', p: 'seal' }] }; } },
      { id: 'vtf', g: '故障させる', bad: true, t: function (L) { return L.vtf ? 'VT を直す' : 'VT（U–V側）が1台こわれる'; }, on: function (L) { return L.vtf; }, part: 'vt', do: function (L) { if (L.vtf) return { t: '計量がもとにもどった', x: '', seq: [{ t: '電力会社が VCT を取り替える', p: 'vt', st: { vtf: false } }] }; var d = Object.assign({}, L, { vtf: true }), c = calc(d); return { s: 'ng', t: '電気は使えるのに、計量だけがおかしくなる', x: 'W₁ が 0 になり、表示は ' + F(kw(d)) + 'kW。本当は ' + F(c.real * 0.6) + 'kW 使っている。構内の設備には何も起きないので、気づきにくい。', hz: '使い方が同じなのに料金が大きく変わったときは、電力会社に相談する。', seq: [{ t: 'U–V 側の VT の出力が 0 になる', p: 'vt', s: 'ng', st: { vtf: true } }, { t: '片方の電力だけを数えてしまう', p: 'wh', s: 'warn' }] }; } },
      { id: 'cto', g: '故障させる', bad: true, t: function (L) { return L.cto ? 'CT の二次側をつなぎ直す' : 'CT（W相）の二次側が外れる'; }, on: function (L) { return L.cto; }, part: 'tb', do: function (L) { if (L.cto) return { t: 'もとにもどった', x: '', seq: [{ t: '停電して、電力会社がつなぎ直す', p: 'tb', st: { cto: false } }] }; return { s: 'ng', t: amp(L) ? '外れた端子に高い電圧が出て、火花が散る' : '電流がないので、まだ何も起きない', x: 'CT は、一次電流をすべて使って鉄心を磁化しようとする。二次側が開くと、端子に危険な高電圧が出て、鉄心も過熱する。', hz: 'CT の二次側は「開かない」。計器を外すときは、先に短絡する。', seq: [{ t: 'W相 CT の二次側の線が外れる', p: 'tb', s: 'ng', st: { cto: true } }, { t: amp(L) ? '鉄心が飽和し、高い電圧が出る' : '一次電流が 0 なので、電圧は出ない', p: 'ct', s: amp(L) ? 'ng' : '' }] }; } }
    ]
  };
  function explode(p, m) { if (p === 'fr') return [0, m.ex === 'top' ? 7.4 : -1.6, 0]; return { tank: [0, 5.2, 0], kt: [0, -0.4, 2.2], lt: [0, -0.4, -2.2], ct: [0, 0.7, 0], vb: [0, 1.7, 0], vt: [0, -0.8, 0], tb: [1.7, 0.6, 0], seal: [2.6, 0.2, 0.7], np: [1.3, -1.2, -1.2], cbl: [2.6, -1.4, 1.0], wh: [3.6, 0, 0], gnd: [1.2, -1.8, 0.6], pas: false, ds: false, vcb: false }[p]; }
  var labels = [{ t: '6600V 充電中', p: [1.1, LY + 0.2, KZ], hot: true, when: function (s) { return s.pas === 1 && s.ds === 0; } }];
  function svgUpdate(svg, st) { var e = svg.querySelector('#vc-kw'); if (e && st.i) e.textContent = Math.round(kw(st)) + 'kW'; Array.prototype.forEach.call(svg.querySelectorAll('.vc-ds'), function (d, i) { var x = 50 + i * 70; d.setAttribute('d', st.ds === 0 ? 'M' + x + ' 196 L' + (x - 18) + ' 168' : 'M' + x + ' 196 V166'); }); }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.vct = { title: 'VCT（MOF）と電力量計', parts: parts, partOrder: ['tank', 'kt', 'lt', 'ct', 'vb', 'vt', 'tb', 'seal', 'np', 'gnd', 'fr', 'cbl', 'wh', 'pas', 'ds', 'vcb'], initial: { i: 30, pf: 0.9, pas: 1, ds: 1 }, ops: ops, explode: explode, build: build, tint: tint, labels: labels, scenarios: [], svg: '#vctWire', svgUpdate: svgUpdate,
    view: { yaw: -0.45, pitch: 0.26 }, modeView: { op: { yaw: -0.3, pitch: 0.22 }, exp: { yaw: -0.7, pitch: 0.22 } }, views: { front: { label: '正面', yaw: 0, pitch: 0.1 }, in: { label: 'VTとCT', yaw: -0.5, pitch: 0.3, zoom: 1.8, target: [0, 2.5, 0], mode: 'int' }, tb: { label: '二次端子箱', yaw: -0.82, pitch: 0.16, zoom: 2.3, target: [2.5, 2.5, 0] }, m: { label: '電力量計', yaw: -0.15, pitch: 0.06, zoom: 2.4, target: [MX, 3.1, 0.6] } },
    banner: { ext: ['屋外用モールド形・50A級の例', '!寸法は外形図が参考・線の長さは模式'], int: ['茶色＝樹脂で固めた VT2台・CT2台', '!中の位置と形は模式'], op: ['!6600/110V・50/5A の例で計算'], wire: [] } };
})();
