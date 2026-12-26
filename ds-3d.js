/* 断路器（参考：三菱電機 DV形・形番1（DV-1）単極・F–F接続・フック棒操作、カタログ K-K06-5-C1036-L 2013年5月）
   資料で確かめたこと：単極単投・フック棒操作、7.2kV 200・400A、支持金具とエポキシ碍子をV字形に配置、
   単極品はラッチ付きで自然開路しない、F–F 200・400A標準品は開極ストッパー付き（開極角度約90°、80°以上開く）、
   無負荷変圧器の励磁電流・無負荷電路の充電電流は実用上1A以下なら開閉できる、それより大きい電流は負荷開閉器を使う。
   外形はカタログ p.3 図3-5 の寸法に合わせた（全高275・台座の高さ135・台座から端子板まで81・ブレード中心まで120・
   ブレード175×30・開極時の奥行296・ベース幅60・充電部最大幅44・端子幅20・取付穴ピッチ40・碍子のひだ5枚）。
   接触部・ラッチ・ばねの細かな形は図から読み取れず模式。 1 = 100mm、y=0 が下側端子の下端、z=0 が台座の裏面 */
(function () {
  'use strict';
  var CU = 0xc9874a, SILV = 0xc9cacc, EPX = 0x8a6e4e, STEEL = 0x9aa0a4;
  var HB = [0, 0.72, 1.2], FC = [0, 2.3, 1.2], BL = FC[1] - HB[1], TZ = 0.83;
  var DEG = Math.PI / 180;
  var parts = {
    base: { name: '取付金具（台座）', role: '盤のアングルに取り付ける金具。2本のエポキシ碍子をV字形に支える。接地する。', links: ['ins'], ev: 'doc', note: '支持金具とエポキシ碍子のV字形配置はカタログ p.1。取付はアングル 50×50×6 が適当（p.3 図3-5の注記）。台座は幅60×高さ135、取付穴は2-φ11・ピッチ40（図3-5）。' },
    ins: { name: 'エポキシ碍子', role: '充電部（接触子・ブレード）を取付金具から絶縁して支える。V字形に開いて置き、小形・軽量にしている。', trouble: '割れや汚れがあると、充電部から取付金具へ放電するおそれ。点検で見る所。', links: ['base', 'fixed', 'hinge'], ev: 'doc', note: 'V字形配置はカタログ p.1。ひだ5枚・傾きは外形図（図3-5）に合わせた。太さは図からの読み取り。' },
    fixed: { name: '固定接触子・上側端子', role: '閉じたブレードの先端をはさんで電流を流すところ。前面（F）に電線をつなぐ端子がある。', trouble: '表面が荒れたり、接触圧が落ちたりすると、接触抵抗が増えて発熱する。', links: ['blade', 'ins', 'spring'], ev: 'simp', note: 'F–F接続（前面接続）はカタログの形式。端子板は幅20・端子穴φ11、台座から81mm（図3-5）。接触子の形は模式。' },
    blade: { name: 'ブレード（可動刃）', role: '下の支点を中心に前へ倒れて開く刃。開くと、目で見える切れ目（断路）ができる。', touch: '引くと約90°倒れて、目で見える切れ目ができる。', trouble: '電流が流れたまま開くと、消弧のしくみがないのでアークが残る。', links: ['fixed', 'hinge', 'latch', 'eye'], ev: 'simp', note: '長さ175・奥行30、充電部の最大幅44（図3-5）。平行2枚の刃として描いた点は模式。' },
    hinge: { name: '支点・下側端子', role: 'ブレードが回る支点。開いても閉じても下側端子とつながっている。', links: ['blade', 'ins', 'stopper'], ev: 'simp', note: '下側が支点で、開くとブレードが前へ水平に倒れ、台座から296mmまで出る（図3-5の開極位置）。支点の形は模式。' },
    latch: { name: 'ラッチ（掛け金）', role: '閉じたブレードを固定接触子に掛けておく金具。振動や電磁力で自然に開かないようにする。開くときはフック棒で外す。', touch: 'フック棒で外してから、ブレードを引く。', trouble: '掛かっていないと、短絡電流の電磁力や振動で開くおそれがある。', links: ['blade', 'eye'], ev: 'doc', note: '単極品はラッチ付き（カタログ p.3）。形は模式。' },
    eye: { name: 'フック穴', role: 'フック棒（断路器操作棒）を掛ける穴。ここを引いてラッチを外し、ブレードを開く。', touch: 'フック棒を掛けて引く。', links: ['blade', 'latch'], ev: 'doc', note: 'フック棒操作はカタログ p.2 表1。形は模式。' },
    stopper: { name: '開極ストッパー', role: '開いたブレードが行き過ぎないように止める。開極角度は約90°で、80°以上開くよう指示がある。', trouble: '開きが足りないと、切れ目の絶縁距離が足りなくなる。', links: ['hinge', 'blade'], ev: 'doc', note: 'F–F 200・400A標準品（カタログ p.3 注3）。位置・形は模式。' },
    spring: { name: '接触ばね（模式）', role: '接触子がブレードをはさむ力をつくる。接触圧が落ちると発熱の原因になる。', trouble: '弱ると接触圧が落ちて発熱する。', links: ['fixed'], ev: 'unk', note: 'DV-1の接触構造はカタログに記述がない（圧縮ばねの説明は600〜1200A器）。一般的な形として模式で描いた。' },
    bus: { name: '母線（電源側）', role: '上位から電気が来ている導体。断路器を開いても、ここは充電されたまま。', links: ['fixed'], ev: 'simp', note: '場面の説明用。上を電源側として描いた。' },
    vcb: { name: '下流のVCB', role: '負荷電流も短絡電流も切れる遮断器。断路器を開く前に、必ずこちらを先に「切」にする。', links: ['hinge', 'load'], ev: 'simp', note: '場面の説明用。' },
    load: { name: '負荷', role: '電気が届くと明かりがつく。', links: ['vcb'], ev: 'simp', note: '場面の説明用。' },
    probe: { name: '検電器', role: '電気が来ているかを確かめる道具。光れば充電中。', links: ['fixed', 'hinge'], ev: 'simp', note: '場面の説明用。実際は、使う前と後に検電器が正しく働くことも確かめる。' },
    hook: { name: 'フック棒（操作棒）', role: '離れた位置から断路器を操作する絶縁棒。', links: ['eye'], ev: 'simp', note: '場面の説明用。' }
  };
  function bladePt(h, a, dx) { return [dx, HB[1] + h * Math.cos(a), HB[2] + h * Math.sin(a)]; }
  function P(part, mat, x) { var o = { part: part, mat: mat }; for (var k in x || {}) o[k] = x[k]; return o; }
  function build(G, st, mode) {
    var a = (st.open || 0) * 90 * DEG, i;
    G.fix('body', function (g) {
      /* 取付金具（台座 60×135、取付穴 2-φ11 ピッチ40）と、碍子を受ける折り曲げ金具 */
      g.plate({ b: [0, 1.375, 0.6, 1.35, 0.05] }, [{ c: [0.2, 1.375], r: 0.055 }, { c: [-0.2, 1.375], r: 0.055 }], 0.06, 0, 0, 0.03, STEEL, P('base', 'steel'));
      [[1.79, 0.62], [0.96, -0.62]].forEach(function (q) { g.at(0, q[0], 0.12, function () { g.cyl(0.2, 0.06, 0, 0, 0, STEEL, 'y', P('base', 'steel')); g.bolt(0.07, 0.1, 0, q[1] > 0 ? -0.02 : 0.02, -0.02, q[1] > 0 ? '-y' : 'y', P('base', 'silver')); }, { rx: Math.PI / 2 - q[1] }); });
      g.cyl(0.05, 0.4, 0, 1.375, -0.12, 0xb8bcc0, 'z', P('base', 'silver')); g.cyl(0.09, 0.08, 0, 1.375, -0.12, 0xb8bcc0, 'z', P('base', 'silver'), { seg: 6 });
      g.decal(0.4, 0.26, 0, 1.62, 0.062, { id: 'dsnp', px: 160, bg: '#d9dcdd', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.24 + 'px ' + F; x.fillText('断 路 器', w / 2, h * 0.26); x.font = '600 ' + h * 0.17 + 'px ' + F; x.fillText('7.2kV', w / 2, h * 0.56); x.fillText('（学習用の模型）', w / 2, h * 0.8, w * 0.9); } }, P('base'));
      /* V字形のエポキシ碍子（ひだ5枚） */
      [[[0, 1.8, 0.14], [0, 2.3, TZ - 0.03]], [[0, 0.95, 0.14], [0, 0.45, TZ - 0.03]]].forEach(function (q, k) { g.along(q[0], q[1], function (g2, L) { g2.ins(0.16, 0.28, L, 5, 0, L / 2, 0, EPX, P('ins', 'epoxy', { solid: true, up: k ? -1 : 1 }), { tip: 0.035 }); g2.cyl(0.13, 0.06, 0, L + 0.01, 0, SILV, 'y', P('ins', 'silver', { up: k ? -1 : 1 })); }); });
      /* 固定接触子・上側端子（端子板は台座から81、幅20、上端が全高275） */
      var F = P('fixed', 'cu', { cond: 'src' });
      g.plate({ b: [0, 2.44, 0.24, 0.62, 0.03] }, [{ c: [0, 2.62], r: 0.055 }], 0.045, 0, 0, TZ, CU, F); g.bolt(0.075, 0.12, 0, 2.3, TZ + 0.02, 'z', P('fixed', 'silver'));
      g.plate([[TZ - 0.02, 2.14], [FC[2] + 0.12, 2.14], [FC[2] + 0.12, 2.19], [TZ + 0.03, 2.19]].map(function (q) { return [-q[0], q[1]]; }), [], 0.3, 0, 0, 0, CU, F, { axis: 'x' });
      [0.155, -0.155].forEach(function (x) { g.plate([[-1.36, 2.16], [-1.04, 2.16], [-1.0, 2.44], [-1.06, 2.5], [-1.3, 2.5], [-1.4, 2.42]], [], 0.05, x, 0, 0, CU, F, { axis: 'x' }); g.plate([[-1.31, 2.4], [-1.09, 2.4], [-1.09, 2.5], [-1.31, 2.5]], [], 0.03, x + (x > 0 ? -0.035 : 0.035), 0, 0, SILV, P('fixed', 'silver', { cond: 'src' }), { axis: 'x' }); });
      g.cyl(0.035, 0.6, 0, FC[1], FC[2], SILV, 'x', P('spring', 'silver', { layer: 'int' }));
      /* 支点・下側端子（端子板の下端が y=0） */
      var H = P('hinge', 'cu', { cond: 'load' });
      g.plate({ b: [0, 0.31, 0.24, 0.62, 0.03] }, [{ c: [0, 0.13], r: 0.055 }], 0.045, 0, 0, TZ, CU, H); g.bolt(0.075, 0.12, 0, 0.44, TZ + 0.02, 'z', P('hinge', 'silver'));
      g.plate([[TZ - 0.02, 0.58], [HB[2] + 0.14, 0.58], [HB[2] + 0.14, 0.63], [TZ + 0.03, 0.63]].map(function (q) { return [-q[0], q[1]]; }), [], 0.3, 0, 0, 0, CU, H, { axis: 'x' });
      [0.17, -0.17].forEach(function (x) { g.plate([[-1.36, 0.6], [-1.04, 0.6], [-1.04, 0.8], [-1.2, 0.9], [-1.36, 0.8]], [], 0.05, x, 0, 0, CU, H, { axis: 'x' }); });
      g.cyl(0.05, 0.5, 0, HB[1], HB[2], SILV, 'x', P('hinge', 'silver')); g.bolt(0.08, 0.09, 0.22, HB[1], HB[2], 'x', P('hinge', 'silver')); g.bolt(0.08, 0.09, -0.22, HB[1], HB[2], '-x', P('hinge', 'silver'));
      g.box(0.26, 0.1, 0.05, 0, HB[1] - 0.14, HB[2] + 0.2, 0x55595e, P('stopper', 'steel')); g.box(0.26, 0.05, 0.16, 0, HB[1] - 0.17, HB[2] + 0.14, 0x55595e, P('stopper', 'steel'));
    });
    /* 接触ばね（模式） */
    [0.24, -0.24].forEach(function (x) { G.spring([x - 0.05, FC[1], FC[2]], [x + 0.05, FC[1], FC[2]], 0.06, 4.5, 0.012, 0x4f7fa8, P('spring', 'steel', { layer: 'int' })); });
    /* ブレード（平行2枚・奥行30・長さ175）、ラッチ、フック穴 */
    var la = st.latch === false ? 1 : 0;
    G.at(0, HB[1], HB[2], function () {
      G.fix('blade', function (g) {
        [-0.085, 0.085].forEach(function (x) { g.plate({ b: [0, BL / 2 + 0.02, 0.3, 1.86, 0.12] }, [{ c: [0, 0], r: 0.055 }], 0.045, x, 0, 0, CU, P('blade', 'cu', { cond: 'mid' }), { axis: 'x' }); });
        [0.45, 1.05].forEach(function (y) { g.cyl(0.035, 0.24, 0, y, 0, SILV, 'x', P('blade', 'silver')); g.cyl(0.06, 0.12, 0, y, 0, SILV, 'x', P('blade', 'silver')); });
        var q = [], k; for (k = 0; k < 22; k++) q.push([0, BL + 0.02 + 0.1 * Math.cos(k / 22 * 6.2832), 0.27 + 0.1 * Math.sin(k / 22 * 6.2832)]); g.tube(q, 0.026, 0xd9a227, P('eye', 'zinc'), { smooth: false, closed: true, sides: 10 }); g.box(0.09, 0.12, 0.12, 0, BL + 0.02, 0.13, 0xd9a227, P('eye', 'zinc'));
      });
      G.at(0, BL - 0.28, 0.12, function () { G.plate([[-0.03, -0.12], [0.05, -0.1], [0.06, 0.2], [0.0, 0.42], [-0.09, 0.44], [-0.09, 0.38], [-0.03, 0.34], [-0.02, 0.16]].map(function (q) { return [-q[0], q[1]]; }), [{ c: [0, 0], r: 0.025 }], 0.06, 0, 0, 0, 0xe0a52e, P('latch', 'zinc'), { axis: 'x' }); G.cyl(0.03, 0.26, 0, 0, 0, SILV, 'x', P('latch', 'silver')); }, { rx: la * 0.34 });
    }, { rx: a });
    var ec = bladePt(BL + 0.02, a, 0), eh = [0, ec[1] - 0.27 * Math.sin(a), ec[2] + 0.27 * Math.cos(a)];
    /* フック棒 */
    if (mode === 'op' && st.hook) { G.rod([0.04, eh[1] - 0.02, eh[2] + 0.06], [0.04, eh[1] - 1.9, eh[2] + 1.7], 0.05, 0xe9b43a, P('hook', 'plastic')); G.tube([[0.04, eh[1] - 0.12, eh[2] + 0.15], [0.03, eh[1] + 0.04, eh[2] + 0.1], [0, eh[1] + 0.1, eh[2]], [-0.02, eh[1] + 0.02, eh[2] - 0.06]], 0.025, SILV, P('hook', 'silver'), { sides: 8 }); }
    /* アーク */
    if (st.arc > 0.02) {
      var tip = bladePt(BL - 0.02, a, 0); [0, 1].forEach(function (w) { var wig = []; for (i = 0; i <= 8; i++) { var t = i / 8; wig.push([Math.sin(i * 2.1 + w * 2) * 0.06, FC[1] + (tip[1] - FC[1]) * t + Math.sin(t * 3.14) * 0.16 * (w + 0.4), FC[2] + 0.05 + (tip[2] - FC[2] - 0.05) * t + Math.cos(i * 1.7 + w) * 0.05]); } G.tube(wig, 0.018 + 0.03 * st.arc, 0xb38cff, { part: 'blade', nopick: true }, { n: 3, sides: 6 }); });
    }
    if (mode === 'op' && st.scene) scene(G, st);
    /* 電流（往路：上側端子 → ブレード → 下側端子。帰路は負荷と電源を通るので、この機器の外） */
    if (mode !== 'ext' && st.cur && (st.open < 0.05 || st.arc > 0.02)) {
      var up = st.scene ? [[0, 3.6, TZ + 0.06], [0, 2.7, TZ + 0.06]] : [[0, 2.7, TZ + 0.06]], dn = st.scene ? [[0, 0.05, TZ + 0.06], [0, -0.75, TZ + 0.06], [0, -1.75, TZ + 0.06]] : [[0, 0.05, TZ + 0.06]];
      G.flow(up.concat([[0, FC[1] - 0.1, TZ + 0.06], [0, FC[1] - 0.1, FC[2]], bladePt(BL - 0.05, a, 0.12), bladePt(0.05, a, 0.12), [0, HB[1] - 0.12, HB[2]], [0, HB[1] - 0.12, TZ + 0.06]], dn), { col: st.arc > 0.02 || st.fault ? 'bad' : 'cur', speed: st.fault ? 1.4 : 0.45, m: { part: 'blade' } });
    }
  }
  /* 場面：母線・下流のVCB・負荷 */
  function scene(G, st) {
    var hot = { part: 'bus', mat: 'cu', cond: 'src' };
    G.box(1.9, 0.14, 0.14, 0, 3.55, TZ, CU, hot, 0.02); G.rod([0, 3.5, TZ + 0.03], [0, 2.62, TZ + 0.03], 0.035, CU, hot);
    G.rod([0, 0.13, TZ + 0.03], [0, -0.6, TZ + 0.03], 0.035, CU, { part: 'vcb', mat: 'cu', cond: 'load' });
    G.tagbox(1.05, 0.62, 0.5, 0, -0.85, TZ, ['VCB', st.vcb ? '入' : '切'], 'vcb', st.vcb ? 0xd9685a : 0x7fb491);
    G.rod([0, -1.1, TZ + 0.03], [0, -1.6, TZ + 0.03], 0.035, CU, { part: 'load', mat: 'cu', cond: 'load2' });
    G.lathe([[0, -0.2], [0.16, -0.2], [0.18, -0.1], [0.3, 0.08], [0.32, 0.25], [0.22, 0.44], [0, 0.5]].map(function (q) { return [q[0], -q[1]]; }).reverse(), 0, -1.85, TZ, st.cur && !st.fault ? 0xffd76a : 0x87939c, { part: 'load', mat: st.cur && !st.fault ? 'glow' : 'plastic', emit: st.cur && !st.fault ? 2.4 : 0 });
    if (st.probe) { var y = st.probe === 'up' ? 2.62 : 0.13, on = st.probe === 'up' ? st.live : st.live && st.open < 0.05; G.rod([0.1, y, TZ + 0.12], [1.3, y - 0.5, TZ + 1.5], 0.05, 0xe9b43a, P('probe', 'plastic')); G.cyl(0.09, 0.3, 0.32, y - 0.09, TZ + 0.37, on ? 0xff4a3a : 0x3a3f44, 'y', { part: 'probe', mat: on ? 'glow' : 'plastic', emit: on ? 2.4 : 0 }); }
  }
  function tint(m, st, mode) {
    if (mode === 'ext' || !st.live || !m.cond) return null;
    var c = [240, 153, 123];
    if (m.cond === 'src') return { c: c, k: 0.6 };
    if (st.weak && st.cur && m.part === 'fixed') return { c: [226, 75, 74], k: 0.4 };
    if (m.cond === 'load2') return st.open < 0.05 && st.vcb ? { c: c, k: 0.6 } : null;
    if (st.open < 0.05 && (m.cond === 'mid' || m.cond === 'load')) return { c: c, k: 0.6 };
    return null;
  }
  var labels = [
    { part: 'fixed', t: '固定接触子・上側端子', p: [0, 2.8, TZ] },
    { part: 'hinge', t: '支点・下側端子', p: [0, -0.08, TZ] },
    { part: 'blade', t: 'ブレード', p: [0.25, 1.45, 1.3] },
    { part: 'ins', t: 'エポキシ碍子（V字形）', p: [0, 2.05, 0.4] },
    { part: 'base', t: '取付金具', p: [0, 1.375, -0.2], layer: 'ext-only' },
    { part: 'latch', t: 'ラッチ', p: [-0.3, FC[1] - 0.3, FC[2] + 0.2] },
    { part: 'eye', t: 'フック穴', p: [0.3, FC[1] + 0.05, FC[2] + 0.25] },
    { part: 'stopper', t: '開極ストッパー', p: [0, HB[1] + 0.1, HB[2] + 0.5], layer: 'int' },
    { part: 'spring', t: '接触ばね（模式）', p: [0.4, FC[1] - 0.25, FC[2]], layer: 'int' },
    { t: '見える切れ目', p: [0, FC[1] - 0.25, FC[2] + 0.6], hot: false, when: function (s) { return s.open > 0.9; } },
    { t: 'アーク', p: [0, FC[1] - 0.1, FC[2] + 0.45], hot: true, when: function (s) { return s.arc > 0.3; } }
  ];
  var base = { open: 0, latch: true, cur: false, live: false, arc: 0, hook: false };
  var scenarios = [
    { name: '無負荷で開く（正しい使い方）', steps: [
      { t: '閉：電流が流れている', x: '電流の往路：上側端子 → 固定接触子 → ブレード → 支点 → 下側端子。帰路は負荷と電源を通るので、この機器の外。断路器は、この電流を切るための機器ではない。', s: 'ok', st: { open: 0, latch: true, cur: true, live: true, arc: 0, hook: false } },
      { t: '先に遮断器（VCBなど）で電流を切る', x: '電流はゼロになった。電源側はまだ充電されている（オレンジ）。', s: 'ok', st: { cur: false } },
      { t: 'フック棒をフック穴に掛けて、ラッチを外す', x: 'ラッチは、閉じたブレードが振動や電磁力で開かないように止めている。', s: 'ok', st: { hook: true, latch: false } },
      { t: 'ブレードを開く（約90°、80°以上）', x: '開極ストッパーで止まるまで開く。目で見える切れ目ができる。', s: 'ok', st: { open: 1 } },
      { t: '開：見える切れ目ができた', x: '下側は電源から切り離された。上側（電源側）は充電部のまま。', s: 'ok', st: { hook: false }, hz: '開いても電源側は充電部。作業前は、検電して接地する。' }
    ] },
    { name: '電流が流れたまま開くと', steps: [
      { t: '閉：負荷電流が流れている', x: '遮断器で先に切らずに、断路器を開こうとしている。', s: 'warn', st: { open: 0, latch: true, cur: true, live: true, arc: 0, hook: true } },
      { t: 'ブレードが離れるとアークが出る', x: '断路器には消弧のしくみがないので、電流が流れているとアークが出て、刃と接触子のあいだに残る。', s: 'ng', st: { latch: false, open: 0.35, arc: 1 }, hz: 'カタログは、励磁電流・充電電流で実用上1A以下なら開閉できるとし、それより大きい電流は負荷開閉器を使うよう示している。負荷電流を断路器で切らない。' }
    ] }
  ];
  /* ---------- いじる ---------- */
  function on(L) { return L.open < 0.05; }
  function flow(L) { return on(L) && L.vcb && L.live; }
  var ops = {
    init: { scene: true, open: 0, latch: true, vcb: true, live: true, cur: true, arc: 0, hook: false, probe: '', weak: false, noLatch: false, fault: false },
    hello: '先に切るのは、VCB？ 断路器？', about: 'いまは負荷電流が流れている。順番をまちがえると、どうなるかも試せます。',
    tries: [{ t: '正しい順番で開く', ops: ['vcb', 'pull', 'low', 'up'] }, { t: '電流が流れたまま開くと？', ops: ['pull'] }, { t: 'ラッチを掛け忘れて短絡したら？', ops: ['nolatch', 'short'] }, { t: '負荷がつながったまま閉じると？', ops: ['vcb', 'pull', 'vcb', 'push'] }],
    read: function (s) { return [['ブレード', s.open > 0.9 ? '開（約90°）' : s.open > 0.05 ? '途中' : '閉', s.open > 0.9 ? 'good' : ''], ['ラッチ', s.latch ? '掛かり' : '外れ', s.noLatch ? 'on' : ''], ['VCB', s.vcb ? '入' : '切'], ['電流', s.fault ? '短絡電流' : s.arc > 0.02 ? 'アークで流れ続ける' : s.cur ? '負荷電流' : 'なし', s.fault || s.arc > 0.02 ? 'on' : ''], ['上側端子', s.live ? '充電' : '無電圧', s.live ? 'warn' : ''], ['下側端子', s.live && (s.open < 0.05 || s.arc > 0.02) ? '充電' : '切り離し', s.live && (s.open < 0.05 || s.arc > 0.02) ? 'warn' : 'good'], ['接触部', s.weak && s.cur ? '発熱' : '正常', s.weak && s.cur ? 'on' : '']]; },
    list: [
      { id: 'vcb', g: '順番に操作する', t: function (L) { return L.vcb ? 'VCB を切る' : 'VCB を入れる'; }, tag: 'VCB 入／切', part: 'vcb', at: [0, -0.85, 1.1], do: function (L) {
        var to = !L.vcb, arc = L.arc > 0.02;
        if (to) return { t: on(L) ? '負荷に電気が届いた' : '電流は流れない', x: on(L) ? '断路器が閉じているので、VCB を入れると負荷電流が流れる。' : '断路器が開いているので、VCB を入れても下流は無電圧のまま。', seq: [{ t: 'VCB が「入」になる', p: 'vcb', st: { vcb: true, cur: on(L) && L.live } }] };
        return { s: arc ? 'warn' : 'ok', t: arc ? 'VCB がアークを止めた' : '電流がゼロになった', x: arc ? '電流が切れたので、断路器のアークも消えた。接触子とブレードは傷んでいるおそれがあり、点検が必要。' : 'これで断路器を開ける。電流を切るのは VCB、切れ目を見せるのが断路器、と役目が分かれている。', seq: [{ t: 'VCB が「切」になり、電流が止まる', p: 'vcb', st: { vcb: false, cur: false, arc: 0, fault: false } }] };
      } },
      { id: 'pull', g: '順番に操作する', t: 'フック棒で開く', tag: 'フック棒で開く', part: 'eye', at: [0, FC[1] + 0.05, FC[2] + 0.3], show: function (L) { return L.open < 0.5; }, do: function (L) {
        var hot = flow(L), a = { t: 'フック穴に掛けて引く。ラッチが外れる', p: 'latch', st: { hook: true, latch: false } };
        if (hot) return { s: 'ng', t: 'アークが出て、切れない', x: '断路器には消弧のしくみがない。電流が流れたままだと、ブレードと接触子の間にアークが残り、隣の相や金具へ延びると短絡・地絡になるおそれ。', hz: 'カタログで開閉してよいのは、励磁電流・充電電流で実用上1A以下。負荷電流は遮断器か負荷開閉器で切る。いまは「VCB を切る」で止める。', seq: [a, { t: 'ブレードが離れた瞬間に、アークが出る', p: 'blade', s: 'ng', st: { open: 0.35, arc: 0.7 }, d: 0.7 }, { t: '開いていっても、アークは消えずに延びる', p: 'blade', s: 'ng', st: { open: 1, arc: 1 }, d: 1.2, w: 2 }, { st: { hook: false }, w: 0.2 }] };
        return { t: '目で見える切れ目ができた', x: '開極角度は約90°。80°以上開いていることを目で確かめる。下側は電源から切り離された。', hz: L.live ? '上側（電源側）の端子と接触子は、充電されたまま。作業の前に検電して接地する。' : '', seq: [a, { t: 'ブレードが手前へ倒れ、接触子から離れる', p: 'blade', st: { open: 1 }, d: 1 }, { t: '開極ストッパーで止まる', p: 'stopper', st: { hook: false } }] };
      } },
      { id: 'push', g: '順番に操作する', t: 'フック棒で閉じる', tag: 'フック棒で閉じる', part: 'eye', at: [0, HB[1] + 0.05, HB[2] + 1.9], show: function (L) { return L.open > 0.5; }, do: function (L) {
        var hot = L.vcb && L.live && L.arc < 0.02, s = [{ t: 'フック穴に掛けて、ブレードを押し上げる', p: 'eye', st: { hook: true, probe: '' } }];
        if (hot) s.push({ t: '接触子に近づいた所で、アークが飛ぶ', p: 'blade', s: 'ng', st: { open: 0.12, arc: 0.8, cur: true }, d: 0.9 }); s.push({ t: '接触子がブレードをはさむ', p: 'fixed', st: { open: 0, arc: 0, cur: L.vcb && L.live }, d: hot ? 0.3 : 1 });
        s.push(L.noLatch ? { t: 'ラッチが掛からないまま、手を離した', p: 'latch', s: 'warn', st: { latch: false, hook: false } } : { t: 'ラッチが掛かる', p: 'latch', st: { latch: true, hook: false } });
        return { s: hot ? 'ng' : L.noLatch ? 'warn' : 'ok', t: hot ? '負荷電流を、断路器で入れてしまった' : L.noLatch ? '閉じたが、ラッチが掛かっていない' : '閉じた。ラッチも掛かった', x: hot ? '下流の VCB が「入」のままだったので、断路器で電流を入れることになった。接触子が荒れるおそれ。閉じるときも、先に VCB を「切」にする。' : L.noLatch ? '見た目は閉じている。引っぱって、ラッチの掛かりを確かめる。' : '次に VCB を入れると、負荷に電気が届く。閉じるときは断路器が先、VCB があと。', seq: s };
      } },
      { id: 'low', g: '検電する', t: '下側端子を検電', part: 'hinge', do: function (L) { var v = L.live && (on(L) || L.arc > 0.02); return { s: v ? 'warn' : 'ok', t: v ? '下側は充電されている' : '下側は無電圧', x: v ? '断路器が閉じているので、電源とつながっている。' : '切り離されている。ただし下流から逆に電気が来る設備（発電機など）では、下流側も確かめる。', seq: [{ t: '検電器を下側の端子に当てる', p: 'probe', st: { probe: 'low' }, w: 1.6 }, { st: { probe: '' }, w: 0 }] }; } },
      { id: 'up', g: '検電する', t: '上側端子を検電', part: 'fixed', do: function (L) { return { s: L.live ? 'warn' : 'ok', t: L.live ? '上側は充電されている' : '上側も無電圧', x: L.live ? '断路器を開いても、電源側は切れない。断路器そのものを点検するには、もっと上位で停電させる。' : '上位で停電しているので、断路器も点検できる。検電のあと、接地してから作業する。', seq: [{ t: '検電器を上側の端子に当てる', p: 'probe', st: { probe: 'up' }, w: 1.6 }, { st: { probe: '' }, w: 0 }] }; } },
      { id: 'live', g: '検電する', t: function (L) { return L.live ? '上位で停電させる' : '上位から送電する'; }, part: 'bus', do: function (L) { var to = !L.live; return { s: 'ok', t: to ? '母線に電気がもどった' : '母線が停電した', x: to ? '' : '電流が止まるので、アークが出ていても消える。', seq: [{ t: to ? '上位から電気が来る' : '上位の遮断器が開く', p: 'bus', st: { live: to, cur: to && on(L) && L.vcb, arc: 0, fault: false } }] }; } },
      { id: 'short', g: 'わざと故障させる', bad: true, t: '下流で短絡させる', do: function (L) {
        if (!flow(L)) return { t: '電流は流れない', x: '電源とつながっていないので、短絡しても電流は流れない。', seq: [] };
        var s = [{ t: '断路器を、短絡電流が通り抜ける', p: 'blade', s: 'ng', st: { fault: true, cur: true }, w: 1.4 }];
        if (!L.latch) return { s: 'ng', t: '電磁力でブレードが開き、アークが出た', x: '大きな電流が流れると、ブレードを外へ押し開く電磁力が働く。ラッチが掛かっていれば止められるが、外れていたので開いてしまった。', hz: 'カタログにも、単極品は自然に開かないようにラッチ付きとある。閉じたら、掛かりを確かめる。「VCB を切る」で止める。', seq: s.concat([{ t: 'ラッチが掛かっていないので、ブレードが押し開かれる', p: 'latch', s: 'ng', st: { open: 0.4, arc: 1 }, d: 0.5, w: 2 }]) };
        return { s: 'warn', t: 'ラッチが止め、VCB が切った', x: '断路器は短絡電流を切れないが、VCB が切るまでのあいだは、開かずに耐える必要がある。それを支えるのがラッチと接触ばね。', hz: '大きな電流が通ったあとは、接触子の荒れとラッチの掛かりを点検する。', seq: s.concat([{ t: 'ラッチがブレードを押さえている', p: 'latch', w: 1.4 }, { t: '継電器が動き、VCB が短絡電流を切る', p: 'vcb', st: { vcb: false, cur: false, fault: false } }]) };
      } },
      { id: 'nolatch', g: 'わざと故障させる', bad: true, t: function (L) { return L.noLatch ? 'ラッチを掛け直す' : 'ラッチを掛け忘れる'; }, on: function (L) { return L.noLatch; }, part: 'latch', do: function (L) { return L.noLatch ? { t: 'ラッチが掛かった', x: '', seq: [{ t: 'ラッチを掛ける', p: 'latch', st: { noLatch: false, latch: on(L) } }] } : { s: 'warn', t: '見た目は、ほとんど変わらない', x: 'このまま「下流で短絡させる」と、違いが出る。', seq: [{ t: 'ラッチが掛かっていない', p: 'latch', s: 'warn', st: { noLatch: true, latch: false } }] }; } },
      { id: 'weak', g: 'わざと故障させる', bad: true, t: function (L) { return L.weak ? '接触ばねを直す' : '接触ばねを弱らせる'; }, on: function (L) { return L.weak; }, part: 'spring', do: function (L) { return L.weak ? { t: '接触圧がもどった', x: '', seq: [{ t: 'ばねを直す', p: 'spring', st: { weak: false } }] } : { s: 'ng', t: '接触部が発熱する', x: '接触圧が落ちると接触抵抗が増え、流れる電流の2乗に比例して熱が出る。熱でばねがさらに弱り、変色や溶けにつながる。', hz: '停電しなくても、放射温度計やサーモカメラ、サーモラベルの色で気づける。', seq: [{ t: '接触子がブレードをはさむ力が落ちる', p: 'spring', s: 'warn', st: { weak: true } }, { t: '接触部の温度が上がる', p: 'fixed', s: 'ng' }] }; } }
    ]
  };
  function explode(part, m) { var u = m.up || 0; return { base: [0, 0, -0.9], ins: [0, u * 0.35, -0.2], fixed: [0, 0.95, 0.25], spring: [0, 1.5, 0.6], hinge: [0, -0.9, 0.25], blade: [0, 0, 1.3], latch: [0, 0.2, 2.2], eye: [0, 0.75, 1.9], stopper: [0, -0.5, 1.1] }[part] || [0, 0, 0]; }
  function stateList(st) { return [['ブレード', st.open > 0.9 ? '開' : (st.open > 0.05 ? '開く途中' : '閉'), false], ['ラッチ', st.latch === false ? '外れ' : '掛かり', false], ['電流', st.cur ? (st.arc > 0.02 ? 'アークで流れ続ける' : '流れている') : 'なし', st.arc > 0.02], ['下側端子', st.live && st.open < 0.05 ? '充電' : '電源から切り離し', false]]; }
  function svgUpdate(svg, st) {
    var sw = svg.querySelector('#ds-sw'); if (sw) sw.setAttribute('d', st.open > 0.05 ? 'M140 220 L196 160' : 'M140 220 L140 100');
    var arc = svg.querySelector('#ds-arc'); if (arc) arc.style.display = st.arc > 0.02 ? '' : 'none';
    var fl = svg.querySelector('#ds-flow'); if (fl) fl.style.display = st.cur ? '' : 'none';
  }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.ds = {
    title: '断路器 DS', parts: parts, partOrder: ['fixed', 'blade', 'hinge', 'latch', 'eye', 'spring', 'stopper', 'ins', 'base', 'hook', 'bus', 'vcb', 'load', 'probe'], ops: ops, explode: explode,
    initial: base, build: build, tint: tint, labels: labels, scenarios: scenarios, stateList: stateList, svg: '#dsWire', svgUpdate: svgUpdate,
    view: { yaw: -0.9, pitch: 0.15 }, modeView: { op: { yaw: -1.0, pitch: 0.12 }, exp: { yaw: -1.0, pitch: 0.15 } },
    views: { front: { label: '正面', yaw: 0, pitch: 0.05 }, side: { label: '横', yaw: -1.57, pitch: 0.05 }, top: { label: '上', yaw: -0.3, pitch: 1.2 } },
    banner: { ext: ['参考：三菱電機 DV-1（単極・F–F）', '外形はカタログの外形図（図3-5）の寸法に合わせた', '!接触部・ラッチの細かな形は模式'], int: ['!接触ばねは一般的な形の模式（DV-1の資料に記述なし）'], op: ['!動きは模式・時間は表していない'], wire: [] }
  };
})();
