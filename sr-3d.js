/* 直列リアクトル（参考：日新電機 HM-LN3 油入・6%、カタログ「電力用コンデンサ 関連機器」Cat.No.237 R5 2023年10月）
   資料で確かめたこと：油入自冷式・油の取り替えのいらない空気密封式（p.11）、温度センサ全機種付属・高調波過負荷による二次事故の拡大を防ぐ（p.11）、
   制御線はファストン端子（p.11）、リアクタンスはコンデンサのリアクタンスを100%とした%で表示（p.11）、
   6.6kV 31.9kvar（設備容量30kvar用）の外形 A530・B340・C750・D520・E470・F200mm、油量35L（p.11〜12）、
   6%用コンデンサの定格電圧7.02kV（p.3）。
   外形は p.11 図9 に合わせた：A530（幅）・B340（奥行）・C750（ブッシング上端までの全高）・D520（タンク上面の高さ）・
   E470×F200（取付穴 4-φ12 のピッチ）、ブッシングは6本（奥の列 W・V・U、手前の列 Z・Y・X、左右150ピッチ・前後150）、ブッシング高さ180、
   吊り耳は上部の左右、銘板・温度センサは右の側面、接地端子は右下。結線は U–X・V–Y・W–Z の3コイル（p.11 結線図）。
   鉄心のギャップとコイルの形は資料に記述がなく模式。 1 = 100mm */
(function () {
  'use strict';
  var W = 5.3, D = 3.4, H = 5.0, Y0 = 0.2;
  var PX = { U: 1.5, V: 0, W: -1.5 }, PH = ['U', 'V', 'W'], YC = Y0 + 2.45, BZ = 0.75;
  var STEEL = 0x8c939a, POR = 0x8d8f8a, CU = 0xc9874a;
  var parts = {
    tank: { name: 'タンク', role: '鉄心・コイルと絶縁油を収める。空気密封式で、油の取り替えがいらない。', trouble: '油漏れ・さび・ふくらみを点検で見る。', links: ['oil', 'base'], ev: 'doc', note: '空気密封式（カタログ p.11）。外形は図9のとおり：幅A530・奥行B340・タンク上面の高さD520・ブッシング上端までの全高C750（カタログ p.11）。' },
    bush: { name: '端子（電源側・コンデンサ側）', role: '電源側からの電線と、コンデンサへの電線をつなぐ。各相のコイルの両端が出ている。', trouble: '電源側とコンデンサ側を取り違えないよう、端子の記号を確かめる。', links: ['coil'], ev: 'doc', note: '6本。奥の列が W・V・U、手前の列が Z・Y・X。左右150mmピッチ、前後150mm、高さ180mm、絶縁キャップ付き。結線は U–X・V–Y・W–Z（カタログ p.11 図9・結線図）。電源側とコンデンサ側のどちらの列につなぐかは、設備の結線図で確かめる。' },
    temp: { name: '温度センサ（ファストン端子）', role: 'コイルの温度が上がると動く接点。高調波で過負荷になったとき、遮断器を引き外したり警報を出したりして、二次事故の拡大を防ぐ。', touch: 'コイルが熱くなると接点が動き、警報を出したり開閉器を切ったりする。', trouble: '制御線が外れていると、過熱しても何も起きない。', links: ['coil'], ev: 'doc', note: '全機種付属・ファストン端子・制御線0.75〜2.27mm²（カタログ p.11）。位置は図9のとおり右の側面、銘板の下。箱の形は模式。' },
    base: { name: '台座・吊り金具', role: '据え付けと吊り上げの金具。', links: ['tank'], ev: 'doc', note: '取付穴は 4-φ12、ピッチ E470×F200。吊り耳は上部の左右（カタログ p.11 図9）。金具の細かな形は模式。' },
    gnd: { name: '接地端子', role: 'タンクを接地する。', links: ['tank'], ev: 'doc', note: '右の側面の下（カタログ p.11 図9）。' },
    oil: { name: '絶縁油', role: 'コイルを絶縁し、熱をタンクへ運ぶ。', links: ['tank', 'coil'], ev: 'doc', note: '油入自冷式・油量35L（31.9kvar、カタログ p.11〜12）。' },
    line: { name: '電源側の電線と開閉器', role: '電源から来る電線。温度センサが動くと、この開閉器を切る。', links: ['bush'], ev: 'simp', note: '場面の説明用。' },
    sc: { name: '進相コンデンサ', role: 'リアクトルの先につながるコンデンサ。', links: ['bush'], ev: 'simp', note: '場面の説明用。' },
    core: { name: '鉄心（ギャップ付き・模式）', role: '磁束の通り道。脚の途中にすき間（ギャップ）を入れて、電流が増えても飽和しにくく、インダクタンスがほぼ一定になるようにする。', links: ['coil', 'gap'], ev: 'unk', note: 'ギャップ付き鉄心はリアクトルの一般的な形。この形式の鉄心の形・ギャップの数は資料に記述がなく模式。' },
    gap: { name: 'ギャップ（すき間・模式）', role: '鉄心の途中の絶縁物のすき間。磁気抵抗を大きくして、インダクタンスを安定させる。', trouble: 'すき間がないと、電流が増えたときに鉄心が飽和して、リアクトルの役目が落ちる。', links: ['core'], ev: 'unk', note: '数・位置は模式。' },
    coil: { name: 'コイル（各相）', role: '電源とコンデンサのあいだに直列に入る。第5高調波などに対して、コンデンサ回路を誘導性にする。', touch: '電流の変化をじゃまして、高調波を通しにくくする。', trouble: '高調波が多いと過熱する。うなり音の変化も手がかり。', links: ['core', 'bush', 'temp'], ev: 'unk', note: '巻き方・材質は資料に記述がなく模式。' }
  };
  function Q(part, mat, x) { var o = { part: part, mat: mat }; for (var k in x || {}) o[k] = x[k]; return o; }
  function build(G, st, mode) {
    G.fix('tank', function (g) {
      g.can(W, H, D, 0.05, 0, Y0 + H / 2, 0, STEEL, Q('tank', 'paint', { shell: true, shellAlpha: 0.14, solid: true }), 0.12);
      g.box(W + 0.22, 0.09, D + 0.22, 0, Y0 + H + 0.05, 0, 0x7a8288, Q('tank', 'paint'), 0.03); for (var i = 0; i < 7; i++) [-1, 1].forEach(function (s) { g.bolt(0.05, 0.08, -2.4 + i * 0.8, Y0 + H + 0.09, s * (D / 2 + 0.05), 'y', Q('tank', 'silver')); });
      [-1, 1].forEach(function (s) {
        g.plate([[-W / 2 - 0.1, 0], [W / 2 + 0.1, 0], [W / 2 + 0.1, 0.06], [W / 2 - 0.05, 0.22], [-W / 2 + 0.05, 0.22], [-W / 2 - 0.1, 0.06]], [], 0.4, 0, 0, s * 1.0, 0x4f565b, Q('base', 'paint')); [-2.35, 2.35].forEach(function (x) { g.bolt(0.08, 0.12, x, 0.2, s * 1.0, 'y', Q('base', 'silver')); });
        g.plate({ b: [0, Y0 + H - 0.28, 0.5, 0.42, 0.08] }, [{ c: [0, Y0 + H - 0.24], r: 0.11 }], 0.1, s * (W / 2 + 0.05), 0, 0, 0x6f777c, Q('base', 'paint'), { axis: 'x' });
      });
      g.box(0.05, 0.2, 0.2, W / 2 + 0.03, Y0 + 0.35, 1.0, 0x3b8a2b, Q('gnd', 'plastic')); g.bolt(0.07, 0.13, W / 2 + 0.05, Y0 + 0.35, 1.0, 'x', Q('gnd', 'silver'));
      g.decal(1.3, 0.9, -1.2, Y0 + H * 0.62, D / 2 + 0.006, { id: 'srnp', px: 300, bg: '#e2e5e6', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.17 + 'px ' + F; x.fillText('直列リアクトル', w / 2, h * 0.17); x.font = '600 ' + h * 0.12 + 'px ' + F; ['油入自冷式・6%', '温度センサ付き', '（学習用の模型）'].forEach(function (t, i) { x.fillText(t, w / 2, h * (0.42 + i * 0.2)); }); } }, Q('tank', null, { modes: ['ext', 'exp', 'op'] }));
    });
    /* 銘板と温度センサ（右の側面。図9） */
    G.box(0.04, 0.6, 0.9, W / 2 + 0.02, Y0 + H - 1.2, 0, 0xd9dde0, { part: 'tank' });
    G.box(0.14, 0.7, 0.7, W / 2 + 0.07, Y0 + H - 2.1, 0, 0x3f4a55, { part: 'temp' });
    [-0.2, 0, 0.2].forEach(function (z) { G.box(0.05, 0.18, 0.1, W / 2 + 0.16, Y0 + H - 2.15, z, 0xc9cacc, { part: 'temp' }); });
    G.box(0.04, 0.12, 0.2, W / 2 + 0.16, Y0 + H - 1.88, 0, st.temp ? 0xc0392b : 0x2f8a4e, { part: 'temp' });
    /* 端子：電源側（後ろ）とコンデンサ側（前） */
    PH.forEach(function (ph) {
      [-BZ, BZ].forEach(function (z) {
        var x = PX[ph], T0 = Y0 + H; G.cyl(0.26, 0.07, x, T0 + 0.12, z, 0x9aa1a7, 'y', Q('bush', 'silver')); G.ins(0.15, 0.31, 1.62, 4, x, T0 + 0.95, z, 0xe6e3da, Q('bush', 'ceramic'), { r2: 0.25, tip: 0.03 });
        G.lathe([[0.15, -0.26], [0.21, -0.26], [0.21, 0.14], [0.17, 0.22], [0.09, 0.26], [0, 0.26]], x, T0 + 2.02, z, 0x2c2c2a, Q('bush', 'plastic', { cond: 'v' }));
        G.decal(0.2, 0.17, x, T0 + 2.0, z + 0.214, { t: { U: ['Z', 'W'], V: ['Y', 'V'], W: ['X', 'U'] }[{ W: 'W', V: 'V', U: 'U' }[ph]] ? (z > 0 ? { U: 'X', V: 'Y', W: 'Z' }[ph] : ph) : '', fg: '#fff', px: 70, fs: 0.9 }, Q('bush'));
      });
    });
    /* ---- 中（模式） ---- */
    G.box(W - 0.2, H - 0.3, D - 0.2, 0, Y0 + H / 2, 0, 0xd9a93a, { part: 'oil', layer: 'int', alpha: 0.12, nopick: true });
    PH.forEach(function (ph) {
      var x = PX[ph];
      /* 脚（ギャップで区切った鉄心ブロック） */
      for (var b = 0; b < 4; b++) G.box(0.8, 0.5, 0.8, x, YC - 0.99 + b * 0.66, 0, 0x5e6266, Q('core', 'core', { layer: 'int' }), 0.02);
      for (var g = 0; g < 3; g++) G.box(0.82, 0.15, 0.82, x, YC - 0.66 + g * 0.66, 0, 0xe9dfc8, Q('gap', 'paper', { layer: 'int' }), 0.01);
      /* コイル：電線を重ねて巻いた形 */
      G.fix('coil' + ph, function (g2) { var pr = [[0.6, -1.15]], n = 15; for (var i = 0; i < n; i++) { var y = -1.12 + i * 0.16; pr.push([0.68, y], [0.72, y + 0.04], [0.72, y + 0.11], [0.68, y + 0.15]); } pr.push([0.6, 1.3 - 0.01], [0.6, -1.15]); g2.lathe(pr, x, YC - 0.05, 0, 0xb06a38, Q('coil', 'coil', { layer: 'int', cond: 'v', shell: true, shellAlpha: 0.75, solid: true }), { seg: 44 }); [-1.24, 1.24].forEach(function (d) { g2.lathe([[0.6, -0.03], [0.78, -0.03], [0.78, 0.03], [0.6, 0.03], [0.6, -0.03]], x, YC + d, 0, 0xd9c9a3, Q('coil', 'paper', { layer: 'int' })); }); });
      G.wire([[x, YC + 1.2, -0.68], [x, Y0 + H, -BZ]], 0xd85a30, 2, { part: 'coil', layer: 'int', cond: 'v' });
      G.wire([[x, YC - 1.2, 0.68], [x + 0.3, YC, 0.82], [x, Y0 + H, BZ]], 0xd85a30, 2, { part: 'coil', layer: 'int', cond: 'v' });
    });
    [1.6, -1.6].forEach(function (d) { G.box(3.8, 0.6, 0.8, 0, YC + d, 0, 0x5e6266, Q('core', 'core', { layer: 'int' }), 0.02); [-0.46, 0.46].forEach(function (z) { G.box(4.0, 0.2, 0.08, 0, YC + d, z, 0x3f4a55, Q('core', 'steel', { layer: 'int' })); }); });
    G.wire([[PX.U + 0.68, YC + 0.5, 0], [W / 2, Y0 + H - 2.1, 0]], 0x3f4a55, 1.5, { part: 'temp', layer: 'int' });
    if (mode === 'op' && st.scene) {
      var T1 = Y0 + H + 2.3; PH.forEach(function (ph) { var x = PX[ph], dead = st.on ? 'v' : 'off'; G.tube([[x, T1, -BZ], [x, T1 + 0.9, -BZ], [x, T1 + 1.4, -BZ - 0.4]], 0.06, 0xc9874a, Q('line', 'cu', { cond: dead }), { sides: 8 }); G.tube([[x, T1, BZ], [x, T1 + 0.5, BZ + 0.2], [x, T1 + 0.1, BZ + 1.5], [x, 2.4, BZ + 2.6]], 0.06, 0xc9874a, Q('sc', 'cu', { cond: dead }), { sides: 8 }); });
      G.box(4.3, 1.7, 1.2, 0, 0.9, BZ + 2.7, st.schot ? 0xc97a62 : 0xb9c8cf, Q('sc', 'paint'), 0.08); G.decal(2.6, 0.7, 0, 1.0, BZ + 3.305, { t: '進相コンデンサ', fg: '#1a2a3a', px: 130, fs: 0.7 }, Q('sc'));
      G.tagbox(1.9, 0.6, 0.5, 0, T1 + 1.7, -BZ - 0.6, ['開閉器 ' + (st.on ? '入' : '切')], 'line', st.on ? 0xd9685a : 0x7fb491);
      if ((st.heat || 0) > 0.6) for (var q = 0; q < 6; q++) { var u = ((st.tm || 0) * 0.3 + q / 6) % 1; G.cyl(0.14 + u * 0.4, 0.3 + u * 0.5, -0.6 + q * 0.25, Y0 + H + 0.3 + u * 2.2, 0.2 * Math.sin(q * 2), 0x9aa0a6, 'y', { part: 'coil', alpha: (1 - u) * 0.3, mat: 'paper', nopick: true, nolabel: true, nofit: true }); }
      if (!st.nowire) G.tube([[W / 2 + 0.16, Y0 + H - 2.4, 0], [W / 2 + 0.6, Y0 + H - 2.9, 0.1], [W / 2 + 0.8, 1.2, 0.2], [W / 2 + 0.9, 0.1, 0.2]], 0.045, 0x3f8fe0, Q('temp', 'cable'), { sides: 8 }); else G.tube([[W / 2 + 0.55, Y0 + H - 2.7, 0.1], [W / 2 + 0.8, 1.2, 0.2], [W / 2 + 0.9, 0.1, 0.2]], 0.045, 0x3f8fe0, Q('temp', 'cable'), { sides: 8 });
    }
    if (mode === 'ext' || !st.on) return;
    /* 電流（往路：電源側端子 → コイル → コンデンサ側端子） */
    PH.forEach(function (ph) {
      var x = PX[ph], pts = [[x, Y0 + H + 2.3, -BZ], [x, Y0 + H, -BZ], [x, YC + 1.2, -0.7]];
      for (var t = 0; t <= 10; t++) { var a = t / 10 * Math.PI * 5; pts.push([x + 0.72 * Math.sin(a), YC + 1.1 - t * 0.22, -0.72 * Math.cos(a)]); }
      pts = pts.concat([[x + 0.3, YC, 0.82], [x, Y0 + H, BZ], [x, Y0 + H + 2.3, BZ]]);
      G.flow(pts, { col: st.harm ? 'bad' : 'cur', speed: st.harm ? 0.9 : 0.5, m: { part: 'coil', layer: 'int' } });
    });
    G.flux([[PX.U, YC - 1.6, 0.45], [PX.U, YC + 1.6, 0.45], [PX.V, YC + 1.6, 0.45], [PX.V, YC - 1.6, 0.45]], { speed: 0.5, w: 2.2, m: { part: 'core', layer: 'int' } });
    G.flux([[PX.W, YC - 1.6, 0.45], [PX.W, YC + 1.6, 0.45], [PX.V, YC + 1.6, 0.45], [PX.V, YC - 1.6, 0.45]], { speed: 0.5, w: 2.2, m: { part: 'core', layer: 'int' } });
  }
  function tint(m, st, mode) {
    if (mode === 'ext') return null;
    if (m.cond === 'v' && st.on && m.mat !== 'coil') return { c: [240, 153, 123], k: 0.5 };
    if (m.part === 'coil' && m.mat === 'coil' && (st.heat || 0) > 0.05) return { c: [226, 75, 74], k: Math.round(Math.min(1, st.heat) * 6) / 6 * 0.8 };
    if (m.part === 'coil' && st.hot) return { c: [226, 75, 74], k: 0.45 };
    return null;
  }
  var labels = [
    { part: 'bush', t: '電源側の端子（U・V・W）', p: [-1.5, Y0 + H + 2.6, -BZ] },
    { t: 'コンデンサ側の端子（X・Y・Z）', p: [1.5, Y0 + H + 2.6, BZ] },
    { part: 'temp', t: '温度センサ', p: [W / 2 + 0.4, Y0 + H - 2.6, 0] },
    { part: 'tank', t: 'タンク（空気密封）', p: [1.2, Y0 + 1.2, D / 2 + 0.3], layer: 'ext-only' },
    { part: 'core', t: '鉄心（模式）', p: [0, YC + 2.1, 0.4], layer: 'int' },
    { part: 'gap', t: 'ギャップ（模式）', p: [PX.W + 1.3, YC + 0.0, 0.4], layer: 'int' },
    { part: 'coil', t: 'コイル', p: [PX.U - 1.3, YC - 0.6, 0.4], layer: 'int' },
    { part: 'oil', t: '絶縁油', p: [-2.2, Y0 + 0.6, 1.0], layer: 'int' },
    { t: '高調波で電流が増える', p: [0, Y0 + H + 3.1, 0], hot: true, layer: 'int', when: function (s) { return s.harm; } }
  ];
  var base = { on: false, harm: false, hot: false, temp: false };
  var scenarios = [
    { name: 'ふだん', steps: [
      { t: 'コンデンサと直列に電流が流れる', x: '電流の往路：電源側の端子 → コイル → コンデンサ側の端子 → コンデンサ。鉄心には磁束が回る（青い破線）。ギャップがあるので、電流が増えてもインダクタンスがほぼ一定に保たれる。', s: 'ok', st: { on: true, harm: false, hot: false, temp: false } }
    ] },
    { name: 'なぜ6%なのか', steps: [
      { t: '6%は、コンデンサのリアクタンスに対する割合', x: '基本波（50/60Hz）で、リアクトルのリアクタンスがコンデンサのリアクタンスの6%。', s: 'ok', st: { on: true } },
      { t: '第5高調波では、リアクトルの方が大きくなる', x: 'リアクトルのリアクタンスは周波数に比例して 6%×5＝30%、コンデンサは反比例して 100%÷5＝20%。30% > 20% なので、第5高調波に対してコンデンサ回路は誘導性になり、高調波を拡大しにくい。共振は 1÷√0.06 ≒ 4.1倍の周波数で、第5高調波より下にくる。', s: 'ok', st: {} },
      { t: 'そのかわり、コンデンサの電圧が上がる', x: 'リアクトルの分だけ、コンデンサにかかる電圧は 1÷(1−0.06) ≒ 1.064倍。6.6kV×1.064 ≒ 7.02kV。だから6%用のコンデンサは定格電圧7.02kV（カタログ p.3）。', s: 'warn', st: {}, hz: '6%用と13%用、旧JIS品と現JIS品を混ぜて使わない（カタログ p.26）。リアクトルとコンデンサは組み合わせで選ぶ。' }
    ] },
    { name: '高調波が多いとき', steps: [
      { t: '高調波で電流が増える', x: 'まわりの負荷（インバータなど）から高調波が多く入ると、リアクトルに流れる電流が増え（赤い粒）、コイルが熱くなる。', s: 'ng', st: { on: true, harm: true, hot: true } },
      { t: '温度センサが動く', x: '温度センサの接点が動いて、遮断器を引き外したり警報を出したりして、焼損などの二次事故を防ぐ。', s: 'warn', st: { temp: true, on: false, harm: false }, hz: '温度センサの制御線（ファストン端子）がつながっていないと保護できない。' }
    ] }
  ];
  /* ---------- いじる ---------- */
  var ops = {
    init: { scene: true, on: true, harm: false, hot: false, temp: false, heat: 0, tm: 0, nowire: false, schot: false, burnt: false },
    hello: '高調波を増やしてみてください', about: '高調波でコイルが熱くなり、温度センサがどう守るか。センサの線が外れていたときも試せます。',
    tries: [{ t: '高調波が増えたら？', ops: ['harm'] }, { t: '温度センサの線が外れていたら？', ops: ['wire', 'harm'] }],
    read: function (s) { return [['開閉器', s.on ? '入' : '切', s.on ? 'warn' : ''], ['電流', !s.on ? 'なし' : s.harm ? '高調波で増加' : 'ふだん', s.on && s.harm ? 'on' : ''], ['コイルの温度', '▮▮▮▮▮▮'.slice(0, 1 + Math.floor(Math.min(1, s.heat) * 4.99)) + '▯▯▯▯▯'.slice(0, 5 - Math.floor(Math.min(1, s.heat) * 4.99) - 1), s.heat > 0.55 ? 'on' : ''], ['温度センサ', s.nowire ? '線が外れている' : s.temp ? '動作' : '復帰', s.nowire || s.temp ? 'on' : ''], ['リアクトル', s.burnt ? '焼損' : '正常', s.burnt ? 'on' : 'good']]; },
    tick: function (L, V, dt, busy) {
      var hot = V.on && V.harm && !V.burnt, h = V.heat || 0, n = hot ? Math.min(1, h + dt / 9) : Math.max(0, h - dt / 12), ch = Math.abs(n - h) > 1e-5; V.heat = L.heat = n; V.tm = (V.tm || 0) + dt;
      if (hot && n > 0.62 && !V.nowire && !V.temp && !busy) return { s: 'warn', t: '温度センサが動き、開閉器が切れた', x: 'コイルが危ない温度になる前に止まった。温度センサの接点は、遮断器や開閉器の引外し回路か、警報につないで使う。', hz: '冷めても、高調波の原因（インバータ機器など）を調べてから入れ直す。', seq: [{ t: 'コイルの熱で、温度センサの接点が動く', p: 'temp', s: 'warn', st: { temp: true } }, { t: '開閉器が切れ、電流が止まる', p: 'line', st: { on: false } }] };
      if (hot && n >= 1 && V.nowire && !busy) return { s: 'ng', t: 'コイルが焼損した', x: '温度センサは動いたのに、線が外れているので、どこにも伝わらなかった。', hz: '点検では、ファストン端子の差し込みと、接点を動かしたときに警報・引外しまで届くかを確かめる。', seq: [{ t: 'だれにも知らせが届かないまま、絶縁が焼ける', p: 'coil', s: 'ng', st: { burnt: true, on: false }, w: 1.8 }] };
      return ch || hot || h > 0.6;
    },
    list: [
      { id: 'on', g: '運転する', t: function (L) { return L.on ? '開閉器を切る' : '開閉器を入れる'; }, tag: '開閉器', part: 'line', at: [0, Y0 + H + 4.0, -BZ - 0.3], do: function (L) { if (!L.on && L.burnt) return { s: 'ng', t: '焼損したまま。入れられない', x: '先に交換する。', seq: [{ t: 'コイルの絶縁が焼けている', p: 'coil', s: 'ng' }] }; return { t: L.on ? '電流が止まった' : '電流が流れ始めた', x: L.on ? 'つながっているコンデンサには電荷が残っている。触る前に5分以上待って、検電・接地。' : '電源 → コイル → コンデンサと、直列に流れる。', seq: [{ t: L.on ? '開閉器が切れる' : '開閉器が入る', p: 'line', st: { on: !L.on, temp: L.on ? L.temp : false } }] }; } },
      { id: 'harm', g: '運転する', t: function (L) { return L.harm ? '高調波を減らす' : '高調波を増やす'; }, tag: '高調波', on: function (L) { return L.harm; }, part: 'coil', at: [PX.U, YC, 0.8], do: function (L) { return L.harm ? { t: '高調波が減った', x: 'コイルはゆっくり冷めていく。', seq: [{ t: '高調波を出す機器を止める', p: 'line', st: { harm: false } }] } : { s: 'warn', t: 'コイルが熱くなっていく', x: 'まわりのインバータや整流器から高調波が入ると、リアクトルとコンデンサに余分な電流が流れる。このまま待つと、どうなるか。', seq: [{ t: '第5高調波などが入り、電流が増える', p: 'coil', s: 'warn', st: { harm: true } }] }; } },
      { id: 'fix', g: '運転する', t: 'リアクトルを交換する', show: function (L) { return L.burnt; }, part: 'tank', do: function () { return { t: '新しいリアクトルにした', x: '6%用と13%用、旧JIS品と現JIS品を混ぜて使わない。', seq: [{ t: 'リアクトルを交換する', p: 'tank', st: { burnt: false, heat: 0, temp: false, harm: false } }] }; } },
      { id: 'wire', g: 'わざと故障させる', bad: true, t: function (L) { return L.nowire ? '温度センサの線をつなぐ' : '温度センサの線を外す'; }, on: function (L) { return L.nowire; }, tag: '温度センサ', at: [W / 2 + 0.16, Y0 + H - 2.1, 0], part: 'temp', do: function (L) { return L.nowire ? { t: '線がつながった', x: '', seq: [{ t: 'ファストン端子を差し込む', p: 'temp', st: { nowire: false } }] } : { s: 'warn', t: '運転には、何の変化もない', x: 'だから外れていても気づきにくい。この状態で高調波を増やすと、違いが出る。', seq: [{ t: 'ファストン端子が抜ける', p: 'temp', s: 'warn', st: { nowire: true } }] }; } }
    ]
  };
  function explode(part, m, c) { return { tank: [0, 0, m.mat === 'silver' || (c && c[1] > Y0 + H - 0.1) ? 0 : -4.2].map(function (v, i) { return i === 1 && (m.mat === 'silver' || (c && c[1] > Y0 + H - 0.1)) ? 1.6 : v; }), bush: [0, 3.0, 0], temp: [2.0, 0, 0], base: [0, -1.4, 0], gnd: [1.4, -0.6, 0], oil: false, core: [0, 0, 0], gap: [0, 0, 1.6], coil: [0, 0, 3.4] }[part]; }

  function stateList(st) { return [['電流', st.on ? (st.harm ? '高調波で増加' : 'ふだん') : 'なし', !!st.harm], ['コイルの温度', st.hot ? '上昇' : 'ふだん', !!st.hot], ['温度センサ', st.temp ? '動作' : '復帰', !!st.temp]]; }
  function svgUpdate(svg, st) {
    var h = svg.querySelector('#sr-harm'); if (h) h.style.display = st.harm ? '' : 'none';
    var t = svg.querySelector('#sr-temp'); if (t) t.setAttribute('fill', st.temp ? '#c0392b' : '#fff');
  }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.sr = {
    title: '直列リアクトル', parts: parts, partOrder: ['bush', 'tank', 'temp', 'base', 'gnd', 'oil', 'core', 'gap', 'coil', 'line', 'sc'],
    ops: ops, explode: explode,
    initial: base, build: build, tint: tint, labels: labels, scenarios: scenarios, stateList: stateList, svg: '#srWire', svgUpdate: svgUpdate,
    view: { yaw: -0.55, pitch: 0.25 }, modeView: { op: { yaw: -0.6, pitch: 0.2 }, exp: { yaw: -0.8, pitch: 0.2 } },
    views: { front: { label: '正面', yaw: 0, pitch: 0.08 }, side: { label: '横', yaw: -1.57, pitch: 0.08 }, top: { label: '上', yaw: -0.2, pitch: 1.25 } },
    banner: { ext: ['参考：日新電機 HM-LN3（油入・6%）', '外形と端子6本の位置はカタログの外形図（図9）に合わせた'], int: ['!中は模式：鉄心のギャップ・コイルの形は資料に記述なし'], op: ['!電流の大きさは表していない・往路だけ'], wire: [] }
  };
})();
