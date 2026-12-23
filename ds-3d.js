/* 断路器（参考：三菱電機 DV形・形番1（DV-1）単極・F–F接続・フック棒操作、カタログ K-K06-5-C1036-L 2013年5月）
   資料で確かめたこと
   ・単極単投・フック棒操作、7.2kV 200・400A（p.2 表1・表2）。支持金具とエポキシ碍子をV字形に配置（p.1）。
   ・単極品はラッチ付きで自然開路しない（p.3）。F–F 200・400A標準品は開極ストッパー付き、開極角度約90°、80°以上開く（p.3 注3）。
   ・無負荷変圧器の励磁電流・無負荷電路の充電電流は、実用上1A以下なら開閉できる。それより大きい電流は負荷開閉器を使う（p.2 表1 注1）。
   ・外形（p.3 図3-5）：全高275mm・台座の高さ135mm・幅60mm、台座から端子板まで81mm・ブレード中心まで120mm、
     ブレード175×30mm、開極時の奥行296mm、充電部の最大幅44mm、端子幅20mm・端子穴φ11mm、取付穴2-φ11mm・ピッチ40mm、碍子のひだ5枚。
     取付アングルは50×50×6が適当（図3-5の注記）。取付けの離隔：壁から130mm以上、相間145mm以上、前方400mm以上、上下100mm以上（p.6 図3-13・表8）。
   接触部・ラッチ・接触ばね・碍子の埋込金具の形は資料になく模式。「いじる」の3台の並び・VCB・変圧器は場面の模式。
   1 = 100mm。x＝左右、y＝下側端子の下端からの高さ、z＝台座の裏面から手前。時間と電流の大きさは表さない */
(function () {
  'use strict';
  var PH = ['U', 'V', 'W'], X = { U: -2.2, V: 0, W: 2.2 };
  var HY = 0.72, HZ = 1.2, FCY = 2.3, FCZ = 1.2, TZ = 0.83, Q = Math.PI / 2;
  var CU = 0xc9874a, SV = 0xc9cacc, ST = 0x8c939a, DK = 0x55595e, EPX = 0x8a6e4e, ZN = 0xd9a227, GRY = 0xa6aba6, BLK = 0x2c2c2a, GN = 0x3b8a2b;
  var parts = {
    termu: { name: '上側端子（電源側）', role: '電源側の導体（ケーブルや母線）をボルトで締め付ける端子板。前面（F）に向いている。', touch: '断路器を開いても、ここは電源につながったまま充電されている。', trouble: '締付けがゆるむと接触抵抗が増えて発熱する。点検では変色や、合いマークのずれを見る。', links: ['fixed', 'ins'], ev: 'doc', note: '端子板は幅20mm・端子穴φ11mm、上端が全高275mm（カタログ p.3 図3-5）。F–F（前面接続）は形式から。上下どちらを電源側にするかは盤の設計で決まる。開いたブレードが充電されないよう、固定接触子の側を電源側にするのが一般的で、この模型もそうした。' },
    fixed: { name: '固定接触子', role: 'ブレードの2枚の刃にはさまれて電流を流すところ。上側端子とつながっている。', touch: '閉じると、2枚の刃が両側からはさむ。', trouble: '接触圧が落ちたり汚れたりすると、ここが発熱して変色する。サーモグラフィで温度を見る点検箇所。', links: ['termu', 'blade', 'spring', 'latch'], ev: 'simp', note: 'ブレードの中心は台座の裏から120mm（図3-5）。接触子の形は外形図から読み取れず模式。' },
    spring: { name: '接触ばね（模式）', role: '2枚の刃を固定接触子へ押し付ける力をつくるばね。', trouble: 'ばねがへたると接触圧が落ち、固定接触子が発熱する。', links: ['blade', 'fixed'], ev: 'unk', note: 'DV-1 の接触構造はカタログに記述がない（圧縮ばねの説明は600〜1200A器）。一般的な形として、刃をしめる軸に描いた。' },
    blade: { name: 'ブレード（可動刃）', role: '下の支点を中心に、前へ倒れて開く2枚の刃。開くと、目で見える切れ目（断路）ができる。', touch: 'フック棒で引くと前へ倒れ、開極ストッパーで止まる（約90°）。押し上げると閉じる。', trouble: '電流が流れたまま開くと、刃の先と固定接触子のあいだにアークが出る。断路器には消弧のしくみがない。', links: ['fixed', 'hinge', 'latch', 'eye', 'stopper'], ev: 'simp', note: '長さ175mm・幅30mm、充電部の最大幅44mm（図3-5）。2枚の刃で描いた点は模式。' },
    latch: { name: 'ラッチ（掛け金）', role: '閉じたブレードを固定側の受けに掛けておく金具。振動や短絡電流の電磁力で、自然に開かないようにする。', touch: 'フック穴を引くと、まずラッチが受けから外れ、そのままブレードが開く。閉じると自動で掛かる（この模型での動き）。', trouble: '掛かりが浅いと、振動や電磁力で開くおそれ。', links: ['eye', 'blade', 'fixed'], ev: 'doc', note: '単極品はラッチ付きで自然開路しない（カタログ p.3）。形と外れ方は模式。外し方は機種で違うので取扱説明書で確かめる。' },
    eye: { name: 'フック穴', role: 'フック棒（断路器操作棒）の先を掛ける輪。', touch: '掛けて引くとラッチが外れてブレードが開き、押し上げると閉じる。', links: ['latch', 'blade', 'hook'], ev: 'doc', note: 'フック棒操作はカタログ p.2 表1。位置・形は模式。' },
    hinge: { name: '支点（ヒンジ）', role: 'ブレードが回る軸。開いても閉じても、ブレードは支点を通して下側端子とつながっている。', touch: '開いたブレードは、支点の側（負荷側）と同じ電位になる。', trouble: '支点の接触が悪いと、ここも発熱する。', links: ['blade', 'terml', 'stopper'], ev: 'simp', note: '下側が支点で、開くとブレードが前へ倒れ、台座の裏から296mmまで出る（図3-5の開極位置）。支点の形は模式。' },
    terml: { name: '下側端子（負荷側）', role: '負荷側（VCB・変圧器の側）の導体をつなぐ端子板。', touch: 'ブレードを開くと電源から切り離される。ただし VCB が入っていてほかの相が閉じていると、変圧器の巻線を通して電圧が回り込む。作業の前に必ず検電する。', links: ['hinge', 'ins', 'mid'], ev: 'doc', note: '端子板は幅20mm・端子穴φ11mm、端子板の下端が y=0（図3-5）。' },
    stopper: { name: '開極ストッパー', role: '開いたブレードが行き過ぎないように止める。', touch: '開極角度は約90°。80°以上開くよう指示がある。', trouble: '途中で止めると、開いた距離が足りず、断路としての絶縁が保証されない。', links: ['blade', 'hinge'], ev: 'doc', note: 'F–F 200・400A標準品（カタログ p.3 注3）。位置・形は模式。' },
    ins: { name: 'エポキシ碍子', role: '充電部（端子・接触子・ブレード）を取付金具から絶縁して支える。2本をV字形に開いて置き、小形・軽量にしている。', trouble: 'ほこり・湿気で表面に電流が走る（トラッキング）。割れ・汚れを点検し、清掃する。ブレードを無理にこじると碍子に力がかかる。', links: ['base', 'termu', 'terml', 'insert'], ev: 'doc', note: 'V字形配置はカタログ p.1。ひだ5枚・傾きは外形図（図3-5）に合わせた。太さは図からの読み取り。' },
    insert: { name: '碍子の埋込金具（模式）', role: 'エポキシ碍子の両端に埋め込まれた金具。端子板や台座をボルトで固定する。', links: ['ins'], ev: 'unk', note: 'エポキシ碍子の一般的な作り。DV-1 での形・長さは未確認。「内部」で透かして見る。' },
    base: { name: '取付金具（台座）', role: '盤のアングルに取り付ける金具。2本の碍子を支える。接地する。', links: ['ins', 'frame'], ev: 'doc', note: '台座は幅60mm×高さ135mm、取付穴2-φ11mm・ピッチ40mm（図3-5）。' },
    frame: { name: '取付アングル', role: '盤の中で、断路器を3台（3相）並べて取り付ける鋼材。接地されている。', links: ['base'], ev: 'simp', note: 'アングル50×50×6はカタログの注記（図3-5）。3台の間隔（この模型では220mm）は模式。取付けの離隔は、壁から130mm以上・相間145mm以上・前方400mm以上・上下100mm以上（カタログ p.6 図3-13・表8）。' },
    hook: { name: 'フック棒（断路器操作棒）', role: '離れた位置から、断路器を1相ずつ開閉する絶縁棒。', touch: '先のフックをフック穴に掛けて、引いて開く・押し上げて閉じる。', trouble: '絶縁棒の汚れ・きずは、使う前に確かめる。', links: ['eye'], ev: 'simp', note: '場面の説明用。長さ・形は模式。操作では絶縁用保護具を着用し、社内手順と作業責任者の指示に従う。' },
    src: { name: '電源側の導体', role: '受電点（PAS・ケーブル）から来た電源側の導体。断路器を開いても充電されたまま。', links: ['termu'], ev: 'simp', note: '場面の説明用。' },
    mid: { name: 'DSとVCBのあいだの導体', role: '断路器の下側端子から遮断器（VCB）へ行く導体。', touch: 'DS を開いても、VCB が入っていてほかの相が閉じていれば電圧が残る。', links: ['terml', 'vcb'], ev: 'simp', note: '場面の説明用。' },
    vcb: { name: '遮断器（VCB・下流）', role: '負荷電流や短絡電流を切る機器。断路器を開く前に、これで電流を切る。', touch: '「入」で負荷電流が流れ、「切」で電流がゼロになる。', links: ['mid', 'load'], ev: 'simp', note: '場面の説明用。DS と VCB の並び（電源側 → DS → VCB → 変圧器）は一般的な受電設備の例。' },
    load: { name: '変圧器（負荷）', role: 'VCB の先の設備。明かりがつくと負荷電流が流れている。二次側の負荷を切り離すと、一次側には励磁電流だけが流れる。', links: ['vcb'], ev: 'simp', note: '場面の説明用。励磁電流の大きさは変圧器の容量で違い、ここでは表さない。' },
    det: { name: '検電器', role: '高圧の充電の有無を確かめる器具。', touch: '充電部に当てると、光と音で「電圧あり」を知らせる。使う前に、動作することを確かめる（模型では省略）。', links: ['terml', 'gnd'], ev: 'simp', note: '場面の説明用。形は模式。' },
    gnd: { name: '接地金具（短絡接地器具）', role: '停電した電路の3相をまとめて接地につなぎ、誤送電や誘導の電圧から作業者を守る。', touch: '検電して電圧がないことを確かめてから、接地側を先につなぎ、次に電路側へ付ける。外すときは逆の順。', trouble: '充電中に付けると、地絡・短絡になる。付けたまま閉じたり送電したりしても同じ。', links: ['terml', 'det'], ev: 'simp', note: '場面の説明用。形は模式。' }
  };
  function P(part, mat, x) { var o = { part: part }; if (mat) o.mat = mat; for (var k in x || {}) o[k] = x[k]; return o; }
  function kv() { var o = {}; for (var i = 0; i < arguments.length; i += 2) o[arguments[i]] = arguments[i + 1]; return o; }
  /* ブレードの座標（支点まわりに a だけ前へ倒す）→ 世界の [y, z] */
  function tf(a, ly, lz) { return [HY + ly * Math.cos(a) - lz * Math.sin(a), HZ + ly * Math.sin(a) + lz * Math.cos(a)]; }
  function eyeW(st, ph) { var a = (st['o' + ph] || 0) * Q, e = tf(a, 1.18, 0.3); return [X[ph], e[0], e[1]]; }

  /* ---------- 電気のふるまい ---------- */
  function cond(L, p) { return L['o' + p] < 0.5 || !!L['r' + p]; }
  function nCond(L) { return PH.filter(function (p) { return cond(L, p); }).length; }
  function flowing(L, p) { return !!(L.bus && L.vcb && nCond(L) >= 2 && cond(L, p)); }
  function anyFlow(L) { return PH.some(function (p) { return flowing(L, p); }); }
  /* 下側（負荷側）に電圧があるか：閉じていれば電源から、開いていても VCB が入っていれば変圧器の巻線を通して回り込む */
  function liveL(L, p) { return !!(L.bus && !L.gnd && nCond(L) > 0 && (cond(L, p) || L.vcb)); }
  function kind(L) { return L.load ? '負荷電流' : '励磁電流'; }
  function nextShut(L) { return PH.filter(function (p) { return L['o' + p] < 0.5; })[0]; }
  function nextOpen(L) { return PH.filter(function (p) { return L['o' + p] >= 0.5; })[0]; }

  /* ================= 形 ================= */
  function build(G, st, mode) {
    var op = mode === 'op';
    if (op) scene(G, st);
    (op ? PH : ['V']).forEach(function (ph) { G.at(op ? X[ph] : 0, 0, 0, function () { pole(G, st, ph, op); }); });
  }
  function pole(G, st, ph, op) {
    var a = (st['o' + ph] || 0) * Q, k = st['k' + ph] === undefined ? 1 : st['k' + ph], H = function (p, m, x) { return P(p, m, Object.assign({ ph: ph }, x)); };
    G.fix('pole' + ph, function (g) {
      /* 取付金具：60×135、取付穴 2-φ11・ピッチ40、裏に M10 */
      g.plate({ b: [0, 1.375, 0.6, 1.35, 0.03] }, [{ c: [0.2, 1.375], r: 0.055 }, { c: [-0.2, 1.375], r: 0.055 }], 0.1, 0, 0, 0.05, ST, H('base', 'steel'));
      [-0.2, 0.2].forEach(function (x) { g.bolt(0.05, 0.07, x, 1.375, 0.1, 'z', H('base', 'silver')); });
      g.cyl(0.05, 0.36, 0, 1.375, -0.12, DK, 'z', H('base', 'steel')); g.cyl(0.09, 0.07, 0, 1.375, -0.2, 0x6f7479, 'z', H('base', 'steel'), { seg: 6 });
      /* V字形のエポキシ碍子（ひだ5枚）と埋込金具 */
      [[1.74, 2.26], [1.01, 0.49]].forEach(function (q) {
        var dy = q[1] - q[0], dz = 0.69, L = Math.hypot(dy, dz), th = Math.atan2(dz, dy);
        g.at(0, (q[0] + q[1]) / 2, 0.1 + dz / 2, function () {
          g.ins(0.15, 0.25, L - 0.12, 5, 0, 0, 0, EPX, H('ins', 'epoxy', { shell: true, shellAlpha: 0.4, solid: true }), { span: 0.86 });
          [-1, 1].forEach(function (s) { g.cyl(0.075, 0.24, 0, s * (L / 2 - 0.12), 0, ST, 'y', H('insert', 'steel', { layer: 'int' })); g.cyl(0.03, 0.26, 0, s * (L / 2 - 0.12), 0, DK, 'y', H('insert', 'steel', { layer: 'int' })); });
        }, { rx: th });
      });
      /* 上側端子・固定接触子・ラッチの受け */
      g.plate({ b: [0, 2.44, 0.2, 0.62, 0.02] }, [{ c: [0, 2.6], r: 0.055 }], 0.04, 0, 0, TZ, CU, H('termu', 'cu', { cond: 'u' }));
      g.box(0.1, 0.22, 0.3, 0, 2.3, 0.98, CU, H('fixed', 'cu', { cond: 'u' }));
      g.box(0.1, 0.3, 0.26, 0, FCY, FCZ, CU, H('fixed', 'cu', { cond: 'u' }), 0.02);
      [-1, 1].forEach(function (s) { g.box(0.006, 0.26, 0.22, s * 0.052, FCY, FCZ, SV, H('fixed', 'silver', { cond: 'u' }), 0.002); });
      g.box(0.12, 0.04, 0.34, 0, 2.47, 1.3, DK, H('latch', 'steel')); g.box(0.12, 0.1, 0.04, 0, 2.44, 1.45, DK, H('latch', 'steel'));
      /* 下側端子・支点・開極ストッパー */
      g.plate({ b: [0, 0.31, 0.2, 0.62, 0.02] }, [{ c: [0, 0.15], r: 0.055 }], 0.04, 0, 0, TZ, CU, H('terml', 'cu', { cond: 'l' }));
      g.box(0.1, 0.2, 0.38, 0, 0.6, 1.02, CU, H('hinge', 'cu', { cond: 'l' }));
      g.box(0.1, 0.24, 0.24, 0, HY, HZ, CU, H('hinge', 'cu', { cond: 'l' }), 0.03);
      g.cyl(0.032, 0.4, 0, HY, HZ, SV, 'x', H('hinge', 'silver')); g.bolt(0.04, 0.05, 0.2, HY, HZ, 'x', H('hinge', 'silver')); g.bolt(0.04, 0.05, -0.2, HY, HZ, '-x', H('hinge', 'silver'));
      g.box(0.08, 0.06, 0.3, 0, 0.55, 1.36, DK, H('stopper', 'steel')); g.box(0.26, 0.08, 0.16, 0, 0.55, 1.55, DK, H('stopper', 'steel'), 0.02);
    });
    /* ブレード（2枚）・接触ばね・ラッチ・フック穴：支点まわりに倒れる */
    G.at(0, HY, HZ, function () {
      [-0.08, 0.08].forEach(function (x) { G.box(0.05, 1.75, 0.25, x, 0.775, 0, CU, H('blade', 'cu', { cond: 'b' }), 0.012); });
      G.cyl(0.028, 0.24, 0, 0.75, 0, SV, 'x', H('blade', 'silver')); G.box(0.21, 0.05, 0.1, 0, 1.3, 0.16, CU, H('blade', 'cu', { cond: 'b' }));
      G.cyl(0.02, 0.5, 0, 1.36, 0, SV, 'x', H('spring', 'silver'));
      [-1, 1].forEach(function (s) { G.helix([s * 0.16, 1.36, 0], 'x', 0.04, 0.09, 5, 0x6f8fae, 1.8, H('spring', 'steel')); G.bolt(0.028, 0.04, s * 0.22, 1.36, 0, s > 0 ? 'x' : '-x', H('spring', 'silver')); });
      G.at(0, 1.3, 0.2, function () {
        G.cyl(0.026, 0.12, 0, 0, 0, SV, 'x', H('latch', 'silver'));
        G.box(0.05, 0.42, 0.04, 0, 0.19, 0, ZN, H('latch', 'zinc')); G.box(0.05, 0.04, 0.09, 0, 0.38, -0.03, ZN, H('latch', 'zinc'));
        G.box(0.04, 0.1, 0.05, 0, -0.06, 0.03, ZN, H('eye', 'zinc'));
        var ring = []; for (var i = 0; i < 20; i++) { var t = i / 20 * Math.PI * 2; ring.push([0, -0.12 + 0.085 * Math.cos(t), 0.1 + 0.085 * Math.sin(t)]); }
        G.tube(ring, 0.022, 0xb07a3a, H('eye', 'cu'), { smooth: false, closed: true, sides: 8 });
      }, { rx: -(1 - k) * 0.5 });
    }, { rx: a });
    /* アーク：固定接触子と刃の先のあいだ */
    var ar = st['a' + ph] || 0;
    if (ar > 0.02) {
      var tp = tf(a, 1.6, 0);
      [-0.04, 0.05].forEach(function (s, j) { var w = []; for (var i = 0; i <= 8; i++) { var t = i / 8; w.push([s + Math.sin(i * 2.3 + j) * 0.05 * ar, 2.17 + (tp[0] - 2.17) * t, 1.3 + (tp[1] - 1.3) * t + Math.cos(i * 1.7 + j) * 0.06 * ar]); } G.tube(w, 0.018 + 0.03 * ar, 0xb38cff, P('blade', 'arc', { nopick: true, ph: ph }), { n: 4, sides: 6 }); });
    }
    if (!op) return;
    /* フック棒 */
    if (st.hook === ph) { var e = tf(a, 1.18, 0.3); G.rod([0, e[0] + 0.02, e[1] - 0.02], [0, e[0] - 0.1, e[1] + 0.06], 0.025, SV, P('hook', 'silver')); G.rod([0, e[0] - 0.1, e[1] + 0.06], [0.04, e[0] - 2.4, e[1] + 1.8], 0.04, 0xd8b04a, P('hook', 'paint')); G.rod([0.04, e[0] - 2.0, e[1] + 1.5], [0.04, e[0] - 2.4, e[1] + 1.8], 0.055, BLK, P('hook', 'rubber')); }
    /* 電流（往路：上の導体 → 上側端子 → 固定接触子 → ブレード → 支点 → 下側端子 → VCB へ） */
    if (flowing(st, ph)) {
      var b1 = tf(a, 1.45, 0.14), b0 = tf(a, 0.15, 0.14);
      G.flow([[0, 3.6, TZ + 0.1], [0, 2.6, TZ + 0.05], [0, 2.3, 1.05], [0, FCY, FCZ + 0.14], [0, b1[0], b1[1]], [0, b0[0], b0[1]], [0, 0.6, 1.05], [0, 0.15, TZ + 0.05], [0, -0.8, TZ + 0.1]], { col: st['r' + ph] || ar > 0.3 ? 'bad' : 'cur', speed: st.load ? 0.5 : 0.2, n: st.load ? undefined : 4, m: P('blade') });
    }
    /* 検電器 */
    if (st.det === ph) { var lv = liveL(st, ph); G.cyl(0.07, 0.24, 0, -0.06, TZ + 0.14, 0xe8e2cf, 'z', P('det', 'plastic')); G.cyl(0.075, 0.06, 0, -0.06, TZ + 0.3, lv ? 0xff4a3a : 0x6f7a84, 'z', lv ? P('det', 'glow', { emit: 2.4 }) : P('det', 'plastic')); G.rod([0, -0.06, TZ + 0.3], [0, -1.7, TZ + 1.9], 0.04, 0xd8b04a, P('det', 'paint')); }
  }

  /* 盤の中：取付アングル・電源側・VCB・変圧器・接地金具 */
  function scene(G, st) {
    G.fix('frame', function (g) { g.box(6.8, 0.5, 0.06, 0, 1.375, -0.03, ST, P('frame', 'steel')); g.box(6.8, 0.06, 0.5, 0, 1.6, -0.28, ST, P('frame', 'steel')); });
    PH.forEach(function (ph) {
      var x = X[ph];
      G.fix('bus' + ph, function (g) {
        var u = P('src', 'cu', { cond: 'u', ph: ph }), l = P('mid', 'cu', { cond: 'l', ph: ph });
        g.box(0.16, 1.25, 0.04, x, 3.2, TZ + 0.045, CU, u); g.box(0.16, 0.04, 1.3, x, 3.81, TZ - 0.6, CU, u); g.bolt(0.05, 0.08, x, 2.6, TZ + 0.065, 'z', P('src', 'silver'));
        g.box(0.16, 1.05, 0.04, x, -0.34, TZ + 0.045, CU, l); g.bolt(0.05, 0.08, x, 0.15, TZ + 0.065, 'z', P('mid', 'silver'));
        g.cyl(0.14, 0.2, x, -0.95, TZ, 0x8a6e4e, 'y', P('vcb', 'epoxy')); g.cyl(0.14, 0.2, x, -1.95, TZ, 0x8a6e4e, 'y', P('vcb', 'epoxy'));
        g.tube([[x, -2.05, TZ], [x, -2.25, TZ], [x * 0.6, -2.45, TZ - 0.1], [x * 0.6, -2.6, 0.6]], 0.06, 0x33383d, P('load', 'rubber', { cond: 't', ph: ph }), { sides: 10 });
      });
    });
    G.fix('box', function (g) {
      g.box(6.0, 0.9, 1.1, 0, -1.45, 0.65, GRY, P('vcb', 'paint'), 0.05); g.decal(1.6, 0.3, -1.8, -1.35, 1.205, { t: 'VCB（遮断器）', fg: '#1a2a3a', px: 90, fs: 0.8 }, P('vcb'));
      g.box(4.4, 1.0, 1.2, 0, -3.15, 0.6, 0x5f7f8c, P('load', 'paint'), 0.04); for (var i = 0; i < 13; i++) g.box(0.06, 0.8, 0.18, -1.98 + i * 0.33, -3.15, -0.08, 0x5f7f8c, P('load', 'paint'));
      [-1.32, 0, 1.32].forEach(function (x) { g.ins(0.09, 0.15, 0.34, 3, x, -2.48, 0.6, 0xe9e9e4, P('load', 'ceramic')); });
      g.decal(1.5, 0.28, -1.0, -3.15, 1.205, { t: '変圧器（負荷）', fg: '#f2f5f7', px: 90, fs: 0.8 }, P('load'));
      g.cyl(0.3, 0.1, 1.85, -2.6, 0.6, DK, 'y', P('load', 'steel'));
    });
    var on = !!st.vcb, lit = anyFlow(st) && st.load;
    G.box(0.5, 0.3, 0.03, 1.6, -1.45, 1.215, on ? 0xc0392b : 0x2f8a4e, P('vcb', 'plastic')); G.decal(0.34, 0.22, 1.6, -1.45, 1.232, { t: on ? '入' : '切', fg: '#fff', px: 80, fs: 0.86 }, P('vcb'));
    G.lathe([[0, 0], [0.24, 0], [0.27, 0.1], [0.27, 0.3], [0.2, 0.46], [0, 0.52]], 1.85, -2.55, 0.6, lit ? 0xffd76a : 0x6f7a84, lit ? P('load', 'glow', { emit: 2.6 }) : P('load', 'plastic'));
    if (st.vcb && st.bus && nCond(st) > 0) PH.forEach(function (ph) { if (flowing(st, ph)) G.flow([[X[ph], -0.8, TZ + 0.1], [X[ph], -2.05, TZ + 0.1], [X[ph] * 0.6, -2.45, TZ - 0.05], [X[ph] * 0.6, -2.6, 0.62]], { col: st['r' + ph] ? 'bad' : 'cur', speed: st.load ? 0.5 : 0.2, n: st.load ? 5 : 2, m: P('vcb') }); });
    if (st.gnd) {
      G.fix('gnd', function (g) {
        PH.forEach(function (ph) { var x = X[ph]; g.box(0.26, 0.14, 0.12, x, -0.1, TZ + 0.12, ZN, P('gnd', 'zinc')); g.bolt(0.04, 0.07, x, -0.1, TZ + 0.18, 'z', P('gnd', 'silver')); g.tube([[x, -0.12, TZ + 0.18], [x, -0.35, 1.5], [x * 0.5 + 1.6, -0.5, 1.75], [3.25, -0.55, 1.7]], 0.035, GN, P('gnd', 'cable'), { sides: 8 }); });
        g.tube([[3.25, -0.55, 1.7], [3.3, -0.7, 0.9], [3.3, -0.75, 0.1]], 0.04, GN, P('gnd', 'cable'), { sides: 8 }); g.box(0.36, 0.24, 0.2, 3.3, -0.75, 0.0, GN, P('gnd', 'plastic'));
      });
    }
    if (st.boom) [-0.06, 0.08].forEach(function (s, j) { var w = []; for (var i = 0; i <= 10; i++) w.push([-2.6 + i * 0.52, -0.05 + Math.sin(i * 2.1 + j) * 0.16, TZ + 0.25 + s + Math.cos(i * 1.3) * 0.1]); G.tube(w, 0.05, 0xb38cff, P('gnd', 'arc', { nopick: true }), { n: 3, sides: 6 }); });
  }

  function tint(m, st, mode) {
    if (mode !== 'op' || !m.cond) return null;
    var V = { c: [240, 153, 123], k: 0.62 }, ph = m.ph;
    if (m.part === 'fixed' && ph === 'V' && (st.heat || 0) > 0.05) return { c: [226, 75, 74], k: Math.round(Math.min(1, st.heat) * 8) / 10 };
    if (m.cond === 'u') return st.bus ? V : null;
    if (m.cond === 'b' || m.cond === 'l') return liveL(st, ph) ? V : null;
    if (m.cond === 't') return st.bus && st.vcb && !st.gnd && nCond(st) > 0 ? V : null;
    return null;
  }
  function explode(part, m, c) {
    var E = { blade: [0, 0, 1.4], latch: [0, 0.55, 2.3], eye: [0, 0.35, 2.9], spring: [0.75, 0.45, 1.5], fixed: [0, 0.9, 0.9], termu: [0, 1.25, 0.3], hinge: [0, -0.6, 0.9], terml: [0, -1.15, 0.3], stopper: [0, -0.95, 1.7], base: [0, 0, -1.4] };
    if (part === 'ins' || part === 'insert') return c[1] > 1.375 ? [0, 0.45, -0.55] : [0, -0.45, -0.55];
    if (part === 'latch' && c[1] > 2.43 && c[2] < 1.5 && m.mat === 'steel') return [0, 1.15, 0.9];
    return E[part] || [0, 0, 0];
  }
  var labels = [
    { part: 'termu', t: '上側端子（電源側）', p: [0, 2.75, TZ] }, { part: 'fixed', t: '固定接触子', p: [0, FCY, FCZ] }, { part: 'blade', t: 'ブレード', p: [0, 1.3, FCZ] }, { part: 'hinge', t: '支点', p: [0, HY, HZ] },
    { part: 'terml', t: '下側端子（負荷側）', p: [0, 0, TZ] }, { part: 'ins', t: 'エポキシ碍子（V字形）', p: [0, 2.0, 0.45] }, { part: 'base', t: '取付金具', p: [0, 1.375, 0] }, { part: 'latch', t: 'ラッチ', p: [0, 2.3, 1.4] },
    { part: 'eye', t: 'フック穴', p: [0, 1.9, 1.5] }, { part: 'stopper', t: '開極ストッパー', p: [0, 0.55, 1.55] }, { part: 'spring', t: '接触ばね（模式）', p: [0.16, 2.08, 1.2] }, { part: 'insert', t: '埋込金具（模式）', p: [0, 2.2, 0.7], layer: 'int' },
    { t: '見える切れ目', p: [0, 2.2, 1.6], when: function (s, b) { return b !== 'op' && s.oV > 0.9; } },
    { t: 'V相の接触部が発熱', p: [0, FCY, FCZ + 0.2], hot: true, when: function (s) { return s.heat > 0.4; } },
    { t: '地絡・短絡', p: [0, 0, TZ + 0.3], hot: true, when: function (s) { return s.boom; } }
  ];
  PH.forEach(function (ph) {
    labels.push({ t: ph + '相：アーク', p: [X[ph], 2.1, 1.8], hot: true, when: function (s, b) { return b === 'op' && (s['a' + ph] > 0.3 || s['r' + ph]); } });
    labels.push({ t: ph + '相：開いても電圧あり', p: [X[ph], -0.5, 1.2], hot: true, when: function (s, b) { return b === 'op' && s['o' + ph] > 0.5 && liveL(s, ph); } });
  });

  /* ================= いじる ================= */
  function Seq(L) { var s = [], V = Object.assign({}, L); return { L: V, list: s, add: function (e) { if (Array.isArray(e)) e.forEach(this.add, this); else { if (e.st) Object.assign(V, e.st); s.push(e); } return this; } }; }
  var dead = function (L) { return PH.every(function (p) { return !liveL(L, p); }); };
  function accident(q, how) {
    q.add({ t: how, p: 'gnd', s: 'ng', st: { boom: true }, d: 0.2, w: 1.6 });
    q.add({ t: '上位の保護が動作して、受電点から停電する', p: 'src', s: 'ng', st: { bus: false, boom: false, aU: 0, aV: 0, aW: 0, rU: false, rV: false, rW: false } });
  }
  function openPole(L, ph, full) {
    var q = Seq(L), pre = flowing(L, ph), n = nCond(L), ex = !L.load, ang = full ? 1 : 0.5;
    q.add({ t: ph + '相のフック穴にフック棒を掛ける', p: 'eye', st: { hook: ph }, d: 0.4 });
    q.add({ t: '引いてラッチを外す', p: 'latch', st: kv('k' + ph, 0), d: 0.35 });
    if (pre && !ex) {
      q.add({ t: 'ブレードが離れた瞬間、アークが出る', p: 'blade', s: 'ng', st: kv('o' + ph, 0.35, 'a' + ph, 1), d: 0.6, w: 1.6 });
      if (full) { q.add({ t: '開ききると、伸びたアークが切れる', p: 'blade', s: 'warn', st: kv('o' + ph, 1, 'a' + ph, 0), d: 1 }); q.add(n - 1 >= 2 ? { t: '残りの2相には、まだ電流が流れている', p: 'load', s: 'ng' } : { t: '電流が止まった', p: 'load' }); }
      else q.add({ t: '途中で止めた。すき間が小さく、アークが続く', p: 'blade', s: 'ng', st: kv('o' + ph, 0.5, 'r' + ph, true) });
    } else if (pre) {
      q.add({ t: '励磁電流の小さなアークが出て、消える', p: 'blade', s: 'warn', st: kv('o' + ph, ang, 'a' + ph, 0.35), d: 1.1 }); q.add({ st: kv('a' + ph, 0), w: 0.3 });
    } else q.add({ t: full ? 'ブレードを開く。ストッパーで止まる（約90°）' : '約45°で止める', p: full ? 'stopper' : 'blade', st: kv('o' + ph, ang), d: 1.1 });
    q.add({ t: 'フック棒を外す', p: 'hook', st: { hook: '' }, d: 0.2, w: 0.4 });
    var V = q.L, r;
    if (pre && !ex) r = full ? { s: 'ng', t: ph + '相を負荷電流のまま開いた', x: '断路器には消弧のしくみがない。アークが伸びて、刃と接触子を焼く。消えないと相間や接地金属へつながって短絡・地絡になり、近くの人がアークでやけどするおそれ。' + (nCond(V) >= 2 ? 'しかも残りの2相には電流が流れ続けていて、変圧器は欠相になる。' : ''), hz: '先に VCB で電流を切る。開く前に、VCB の「切」表示と、電流計がゼロであることを確かめる。' }
      : { s: 'ng', t: 'アークが消えない', x: '開いた距離が小さいので、アークが続き、電流が流れ続けている。', hz: 'VCB で切るか、上位で停電させる。近づかない。' };
    else if (pre) r = { s: 'warn', t: '励磁電流を開いた', x: 'カタログでは、無負荷変圧器の励磁電流・無負荷電路の充電電流は、実用上 1A 以下なら断路器で開閉できるとしている。それより大きい電流は負荷開閉器を使う。励磁電流は変圧器の容量で違い、この模型では大きさを表さない。' };
    else if (!full) r = { s: 'warn', t: '開ききっていない', x: 'カタログは、開極ストッパーで止まる約90°で、80°以上開くよう指示している。途中で止めると、開いた距離が足りず、断路としての絶縁が保証されない。' };
    else if (PH.every(function (p) { return V['o' + p] > 0.5; })) r = { s: 'ok', t: '3相とも開いた', x: '見える切れ目ができた。上側端子（電源側）は充電されたまま。', hz: '負荷側も検電して、電圧がないことを確かめてから接地する。' };
    else if (liveL(V, ph)) r = { s: 'warn', t: ph + '相を開いた。でも負荷側に電圧がある', x: 'VCB が入っていて、ほかの相が閉じているので、変圧器の巻線を通して電圧が回り込んでいる（橙色）。開いた相でも充電部のまま。' };
    else r = { s: 'ok', t: ph + '相を開いた', x: 'ほかの相も1相ずつ開く。' };
    r.seq = q.list; return r;
  }
  function closePole(L, ph) {
    var q = Seq(L);
    q.add({ t: ph + '相のフック穴にフック棒を掛ける', p: 'eye', st: { hook: ph }, d: 0.4 });
    if (L.gnd && L.bus) {
      q.add({ t: '押し上げて閉じる', p: 'blade', st: kv('o' + ph, 0, 'k' + ph, 1, 'a' + ph, 1, 'r' + ph, false), d: 0.8 });
      accident(q, '接地金具を通して、電源が接地につながる'); q.add({ st: kv('a' + ph, 0, 'hook', ''), w: 0.3 });
      return { s: 'ng', t: '接地したまま閉じた', x: '接地金具が付いたままなので、電源が直接、接地につながった（地絡）。2相目まで閉じれば相間短絡にもなる。アークで機器が焼け、近くの人がやけどするおそれ。上位の保護で受電点から停電し、まわりの需要家まで止めることがある（波及事故）。', hz: '閉じる前・送電の前に、接地金具を外したことを全員で確かめる。', seq: q.list };
    }
    var L2 = Object.assign({}, L); L2['o' + ph] = 0; var pre = flowing(L2, ph);
    q.add({ t: '押し上げて閉じる', p: 'blade', st: kv('o' + ph, 0, 'r' + ph, false, 'a' + ph, 0), d: 0.9 });
    if (pre) q.add([{ t: L.load ? '入る瞬間にアークが出る（負荷電流の投入）' : '入る瞬間に小さなアーク（励磁電流）', p: 'fixed', s: L.load ? 'ng' : 'warn', st: kv('a' + ph, L.load ? 0.9 : 0.35), d: 0.25 }, { st: kv('a' + ph, 0), w: 0.3 }]);
    q.add({ t: 'ラッチが受けに掛かる', p: 'latch', st: kv('k' + ph, 1), d: 0.3 });
    q.add({ t: 'フック棒を外す', p: 'hook', st: { hook: '' }, d: 0.2, w: 0.4 });
    var all = PH.every(function (p) { return q.L['o' + p] < 0.5; }), r;
    if (pre && L.load) r = { s: 'ng', t: '負荷電流を断路器で入れた', x: 'VCB が入ったまま閉じると、断路器で負荷電流を入れることになる。アークで接触子が荒れる。順番は「DS を閉じる → VCB を入れる」。' };
    else if (pre) r = { s: 'warn', t: '励磁電流を入れた', x: '実用上 1A 以下なら開閉できる（カタログ）。変圧器を入れた瞬間の突入電流は、それより大きいことがある。ふつうは DS を閉じてから VCB で入れる。' };
    else r = { s: 'ok', t: ph + '相を閉じた', x: 'ラッチが掛かり、振動や電磁力で開かない。' + (all ? '3相とも閉じた。' + (L.vcb ? '' : '次に VCB を入れると、負荷に電気が届く。') : '') };
    r.seq = q.list; return r;
  }
  var ops = {
    init: { scene: true, oU: 0, oV: 0, oW: 0, kU: 1, kV: 1, kW: 1, aU: 0, aV: 0, aW: 0, rU: false, rV: false, rW: false, vcb: true, load: true, bus: true, gnd: false, det: '', hook: '', weak: false, heat: 0, hotMsg: false, boom: false },
    hello: '橙色の名前か、下のボタンを押してください', about: 'はじめは「DS 3相とも閉・VCB 入・負荷電流が流れている」。断路器は1相ずつ、フック棒で開閉します。',
    tries: [
      { t: 'VCBで切ってから開く', ops: ['vcb', 'open', 'open', 'open'] },
      { t: '負荷電流が流れたまま開くと？', ops: ['open'] },
      { t: '1相だけ開いてVCBを入れると？', ops: ['vcb', 'open', 'vcb', 'test'] },
      { t: '変圧器が無負荷なら？', ops: ['load', 'open'] },
      { t: '開いて、検電して、接地する', ops: ['vcb', 'open', 'open', 'open', 'test', 'gnd'] },
      { t: '検電せずに接地すると？', ops: ['gnd'] },
      { t: '接地を外し忘れて閉じると？', ops: ['vcb', 'open', 'open', 'open', 'gnd', 'close'] },
      { t: '接触圧が落ちていたら？', ops: ['contf'] }
    ],
    read: function (s) {
      var f = anyFlow(s), stay = PH.some(function (p) { return s['r' + p]; }), lv = PH.filter(function (p) { return liveL(s, p); });
      var r = [['ブレード', PH.map(function (p) { return p + (s['o' + p] > 0.9 ? '開' : s['o' + p] > 0.05 ? '途中' : '閉'); }).join(' '), PH.some(function (p) { return s['o' + p] > 0.05 && s['o' + p] < 0.9; }) ? 'warn' : ''],
        ['VCB', s.vcb ? '入' : '切', s.vcb ? 'warn' : 'good'],
        ['主回路の電流', f ? (stay ? 'アークで流れ続ける' : kind(s) + (nCond(s) < 3 ? '（欠相）' : '')) : 'なし', stay || (f && nCond(s) < 3) ? 'on' : f ? 'warn' : 'good'],
        ['負荷側の電圧', lv.length ? lv.join('・') + ' あり' : 'なし', lv.length ? 'warn' : 'good'], ['電源側', s.bus ? '充電' : '停電', s.bus ? 'warn' : ''], ['接地金具', s.gnd ? '付いている' : 'なし']];
      if (s.weak || s.heat > 0.02) r.push(['V相の接触部', '発熱 ' + '▮▮▮▮▮'.slice(0, 1 + Math.floor(Math.min(1, s.heat) * 4.99)) + '▯▯▯▯▯'.slice(0, 4 - Math.floor(Math.min(1, s.heat) * 4.99)), s.heat > 0.5 ? 'on' : 'warn']);
      return r;
    },
    list: [
      { id: 'open', g: 'フック棒で（1相ずつ）', t: function (L) { return (nextShut(L) || '') + '相を開く'; }, tag: 'フック棒で開く', part: 'eye', show: function (L) { return !!nextShut(L); }, at: function (s) { return eyeW(s, nextShut(s) || 'U'); }, do: function (L) { return openPole(L, nextShut(L), true); } },
      { id: 'close', g: 'フック棒で（1相ずつ）', t: function (L) { return (nextOpen(L) || '') + '相を閉じる'; }, tag: 'フック棒で閉じる', part: 'blade', show: function (L) { return !!nextOpen(L); }, at: function (s) { return eyeW(s, nextOpen(s) || 'U'); }, do: function (L) { return closePole(L, nextOpen(L)); } },
      { id: 'vcb', g: 'まわりの機器', t: function (L) { return L.vcb ? 'VCB を切る' : 'VCB を入れる'; }, tag: 'VCB 入・切', part: 'vcb', at: [1.6, -1.45, 1.3], do: function (L) {
        var q = Seq(L);
        if (L.vcb) {
          var f = anyFlow(L); q.add({ t: 'VCB を切る', p: 'vcb', st: { vcb: false }, d: 0.3 }); if (f) q.add({ t: 'VCB が真空の中で電流を切る', p: 'vcb', st: { aU: 0, aV: 0, aW: 0, rU: false, rV: false, rW: false } });
          return { t: 'VCB を切った', x: f ? '断路器にはもう電流が流れていない。これで DS を1相ずつ開ける。' : 'もともと電流は流れていなかった。', seq: q.list };
        }
        q.add({ t: 'VCB を入れる', p: 'vcb', st: { vcb: true }, d: 0.3 }); var n = nCond(q.L), op = PH.filter(function (p) { return !cond(L, p); });
        if (L.bus && n >= 2) q.add({ t: 'DS と VCB を通って' + kind(L) + 'が流れる', p: 'load' });
        if (!L.bus) return { s: 'warn', t: 'VCB を入れた', x: '上位が停電しているので、電流は流れない。', seq: q.list };
        if (n === 0) return { t: 'VCB を入れた', x: '断路器が3相とも開いているので、電流は流れない。', seq: q.list };
        if (n < 3) return { s: 'warn', t: '欠相のまま送った', x: op.join('・') + '相の断路器が開いている。' + (n >= 2 ? '変圧器は2相だけで電気を受け、三相の電動機は過熱のおそれ。' : '1相だけでは電流は流れないが、変圧器の巻線を通して3相とも電圧がかかる。') + '開いた相の負荷側にも電圧が回り込む。', seq: q.list };
        return { t: 'VCB を入れた', x: '負荷に電気が届いた。DS で電流を入れずに、VCB で入れるのが正しい順番。', seq: q.list };
      } },
      { id: 'load', g: 'まわりの機器', t: function (L) { return L.load ? '変圧器の負荷を切り離す' : '変圧器の負荷をつなぐ'; }, part: 'load', do: function (L) {
        return L.load ? { t: '変圧器は無負荷になった', x: '一次側には励磁電流だけが流れる（VCB が入っていれば）。励磁電流は負荷電流よりずっと小さいが、大きさは変圧器の容量で違う。', seq: [{ t: '変圧器の二次側の負荷を切り離す', p: 'load', st: { load: false } }] } : { t: '負荷をつないだ', x: 'VCB と DS が入っていれば、負荷電流が流れる。', seq: [{ t: '変圧器の二次側に負荷をつなぐ', p: 'load', st: { load: true } }] };
      } },
      { id: 'test', g: '停電の確認', t: '負荷側を検電する', tag: '検電', part: 'det', at: [3.0, -0.1, 1.2], do: function (L) {
        var q = Seq(L), lv = PH.filter(function (p) { return liveL(L, p); });
        PH.forEach(function (p) { q.add({ t: p + '相の負荷側に当てる：' + (liveL(L, p) ? '電圧あり' : '電圧なし'), p: 'det', s: liveL(L, p) ? 'warn' : undefined, st: { det: p }, d: 0.3, w: 1.1 }); });
        q.add({ st: { det: '' }, w: 0.2 });
        return lv.length ? { s: 'warn', t: lv.join('・') + '相の負荷側に電圧がある', x: PH.some(function (p) { return L['o' + p] > 0.5 && liveL(L, p); }) ? 'DS を開いた相でも、VCB が入っていてほかの相が閉じていると、変圧器の巻線を通して電圧が回り込む。' : '断路器が閉じているので、負荷側も充電されている。', hz: '電圧があるあいだは接地しない。', seq: q.list }
          : { s: 'ok', t: '負荷側の3相とも電圧なし', x: '上側端子（電源側）は' + (L.bus ? '充電されたまま。' : '上位が停電している。') + (L.gnd ? '' : '次に接地金具を付ける。'), seq: q.list };
      } },
      { id: 'gnd', g: '停電の確認', t: function (L) { return L.gnd ? '接地金具を外す' : '接地金具を付ける'; }, tag: '接地', part: 'gnd', at: [3.3, -0.65, 0.3], do: function (L) {
        var q = Seq(L);
        if (L.gnd) { q.add({ t: '電路側を先に外し、最後に接地側を外す', p: 'gnd', st: { gnd: false, boom: false } }); return { t: '接地金具を外した', x: '送電の前に、全員が離れて、接地金具がすべて外れたことを確かめる。', seq: q.list }; }
        if (!dead(L)) { var lv = PH.filter(function (p) { return liveL(L, p); }); q.add({ t: '接地線を接地端子につなぐ', p: 'gnd', st: { gnd: true }, d: 0.2 }); accident(q, lv.join('・') + '相が充電中。地絡・短絡になる'); return { s: 'ng', t: '充電中に接地した', x: '検電せずに接地金具を当てたので、充電された導体が接地につながった。アークで金具や導体が焼け、持っている人がやけどするおそれ。上位の保護で停電する。', hz: '必ず検電して、電圧がないことを確かめてから接地する。', seq: q.list }; }
        q.add({ t: '先に、接地線を接地端子につなぐ', p: 'gnd', st: { gnd: true }, d: 0.2 }); q.add({ t: '次に、3相の負荷側へ金具を付ける', p: 'gnd' });
        return { t: '接地した', x: '誤って送電されたり、誘導で電圧が出たりしても、作業者を守る。外すときは、電路側を先に外す。', seq: q.list };
      } },
      { id: 'half', g: 'わざと故障させる', bad: true, t: function (L) { return (nextShut(L) || '') + '相を途中で止める'; }, part: 'stopper', show: function (L) { return !!nextShut(L); }, do: function (L) { return openPole(L, nextShut(L), false); } },
      { id: 'bus', g: 'わざと故障させる', bad: true, t: function (L) { return L.bus ? '上位で停電させる' : '受電点から送電する'; }, on: function (L) { return !L.bus; }, part: 'src', do: function (L) {
        var q = Seq(L);
        if (L.bus) { q.add({ t: '上位（受電点）で停電する', p: 'src', s: 'warn', st: { bus: false, aU: 0, aV: 0, aW: 0, rU: false, rV: false, rW: false } }); return { s: 'warn', t: '上位で停電した', x: '断路器の上側も停電した。止まっていなかったアークも、ここで消える。', seq: q.list }; }
        q.add({ t: '受電点から送電する', p: 'src', st: { bus: true }, d: 0.3 });
        if (L.gnd && nCond(L) > 0) { accident(q, '接地金具を通して地絡・短絡する'); return { s: 'ng', t: '接地を外し忘れて送電した', x: '閉じた断路器の先に接地金具が付いたままなので、送電と同時に地絡・短絡になった。', hz: '送電の前に、接地金具をすべて外したことを確かめる。', seq: q.list }; }
        return { t: '送電した', x: L.vcb && nCond(L) >= 2 ? '負荷に電気が届いた。' : '電源側が充電された。', seq: q.list };
      } },
      { id: 'contf', g: 'わざと故障させる', bad: true, t: function (L) { return L.weak ? 'V相の接触子を手入れする' : 'V相の接触圧を落とす'; }, on: function (L) { return L.weak; }, part: 'spring', do: function (L) {
        if (L.weak) return { t: '接触子を手入れした', x: '接触面の清掃・ばねや接触子の交換で、接触圧がもどった。', seq: [{ t: 'V相の接触子を手入れする', p: 'fixed', st: { weak: false, heat: 0, hotMsg: false } }] };
        return { s: 'warn', t: '見た目は正常と同じ', x: '接触圧が落ちても、外からはわからない。負荷電流が流れると、接触抵抗のぶん発熱していく。' + (flowing(L, 'V') && L.load ? 'いま V相には負荷電流が流れているので、少し待つと色が変わる。' : 'V相に負荷電流が流れると、発熱が始まる。'), seq: [{ t: 'V相の接触ばねがへたる', p: 'spring', s: 'warn', st: { weak: true } }] };
      } }
    ],
    tick: function (L, V, dt, busy) {
      var hot = V.weak && flowing(V, 'V') && V.load;
      if (hot) { V.heat = L.heat = Math.min(1, (V.heat || 0) + dt / 12); if (V.heat >= 1 && !V.hotMsg && !busy) return { s: 'warn', t: 'V相の接触部が過熱した', x: '接触抵抗 R に電流 I が流れると、I²R の熱が出る。色が変わり、さらに進むと溶着や焼損につながる。温度の上がり方は電流と接触の状態で違い、ここでは表さない。', hz: '停電して、接触面の清掃・増し締め・接触子の交換をする（取扱説明書に従う）。点検ではサーモグラフィで温度を見る。', seq: [{ t: 'V相の固定接触子が変色する', p: 'fixed', s: 'warn', st: { hotMsg: true } }] }; return true; }
      if ((V.heat || 0) > 0) { V.heat = L.heat = Math.max(0, V.heat - dt / 8); return true; }
      return false;
    }
  };

  /* ================= 順番に見る ================= */
  var base = ops.init;
  var scenarios = [
    { name: '停電作業の前に開く（正しい順番）', steps: [
      { t: '入：負荷電流が流れている', x: '電源 → 断路器 → VCB → 変圧器 と負荷電流が流れている。黄色い粒は、電源側から負荷側への向き（往路）だけを描いている。帰り道はほかの相と電源を通る。', s: 'ok', st: Object.assign({}, base) },
      { t: 'VCB で電流を切る', x: '電流を切るのは遮断器の役目。断路器は、電流がない状態で開く。VCB の「切」表示と、電流計がゼロであることを確かめる。', s: 'ok', st: { vcb: false } },
      { t: 'U相：フック棒でラッチを外して開く', x: 'フック穴を引くと、ラッチが受けから外れ、ブレードが前へ倒れる。開極ストッパーで止まるまで開く（約90°、80°以上）。', s: 'ok', st: { hook: 'U', kU: 0, oU: 1 } },
      { t: 'V相・W相も1相ずつ開く', x: '3相とも開くと、目で見える切れ目ができる。上側端子（電源側）は充電されたまま。', s: 'ok', st: { hook: 'W', kV: 0, oV: 1, kW: 0, oW: 1 } },
      { t: '負荷側を検電する', x: '負荷側の3相とも電圧がないことを、検電器で確かめる。', s: 'ok', st: { hook: '', det: 'V' } },
      { t: '接地する', x: '接地線を先に接地端子へつなぎ、次に3相の負荷側へ金具を付ける。', s: 'ok', st: { det: '', gnd: true }, hz: '作業が終わったら、送電の前に接地金具を外す。電源側（上側）は充電部のまま。' }
    ] },
    { name: '負荷電流が流れたまま開くと（故障例）', steps: [
      { t: 'VCB が入ったまま', x: '成立条件：VCB が「入」で、負荷電流が流れている。VCB の「切」を確かめずに、断路器へフック棒を掛けた。', s: 'warn', st: Object.assign({}, base, { hook: 'U' }) },
      { t: 'U相のブレードが離れた瞬間、アーク', x: '断路器には消弧のしくみがない。接点が離れても、電流はアークになって流れ続ける。', s: 'ng', st: { kU: 0, oU: 0.35, aU: 1 }, hz: 'アークが伸びて隣の相や接地金属に届くと、短絡・地絡に発展し、アークでやけどするおそれ。' },
      { t: '開ききってアークが切れても、残り2相に電流', x: '3線式なので、U相が開いても V・W相のあいだに電流が流れる（欠相）。三相の電動機は過熱のおそれ。U相の負荷側にも、変圧器の巻線を通して電圧が回り込む。', s: 'ng', st: { oU: 1, aU: 0 } },
      { t: '正しくは：先に VCB で切る', x: '電流を切るのは VCB。断路器は、電流がゼロになってから開く。', s: 'warn', st: { vcb: false, hook: '' } }
    ] },
    { name: '送電の順番（閉じる）', steps: [
      { t: '停電作業が終わった状態', x: '3相とも開いていて、負荷側に接地金具が付いている。VCB は「切」。', s: 'ok', st: Object.assign({}, base, { vcb: false, oU: 1, oV: 1, oW: 1, kU: 0, kV: 0, kW: 0, gnd: true }) },
      { t: '接地金具を外す', x: '電路側を先に外し、最後に接地側。全員が離れたことを確かめる。', s: 'ok', st: { gnd: false }, hz: '付けたまま閉じたり送電したりすると、地絡・短絡の事故になる。' },
      { t: 'DS を1相ずつ閉じる', x: 'ラッチが掛かるまで押し上げる。VCB は「切」なので、電流は流れない。', s: 'ok', st: { oU: 0, oV: 0, oW: 0, kU: 1, kV: 1, kW: 1 } },
      { t: 'VCB を入れる', x: '負荷に電気が届く。断路器で負荷電流を入れず、VCB で入れる。', s: 'ok', st: { vcb: true } }
    ] }
  ];
  function stateList(st) {
    return [['ブレード', PH.map(function (p) { return p + (st['o' + p] > 0.9 ? '開' : st['o' + p] > 0.05 ? '途中' : '閉'); }).join(' '), false], ['VCB', st.vcb ? '入' : '切', false],
      ['電流', anyFlow(st) ? (PH.some(function (p) { return st['a' + p] > 0.3; }) ? 'アークで流れている' : kind(st) + (nCond(st) < 3 ? '（欠相）' : '')) : 'なし', anyFlow(st) && nCond(st) < 3],
      ['負荷側の電圧', PH.filter(function (p) { return liveL(st, p); }).join('・') || 'なし', false], ['接地金具', st.gnd ? '付いている' : 'なし', false]];
  }
  function svgUpdate(svg, st) {
    var q = function (id) { return svg.querySelector('#' + id); };
    PH.forEach(function (p, i) {
      var x = 170 + i * 100, o = st['o' + p] > 0.5, e;
      if ((e = q('ds-sw-' + p))) e.setAttribute('d', o ? 'M' + x + ' 160 L' + (x + 38) + ' 118' : 'M' + x + ' 160 V90');
      if ((e = q('ds-vc-' + p))) e.setAttribute('d', st.vcb ? 'M' + x + ' 250 V210' : 'M' + x + ' 250 l28 -30');
      if ((e = q('ds-f-' + p))) e.style.display = flowing(st, p) ? '' : 'none';
      if ((e = q('ds-a-' + p))) e.style.display = st['a' + p] > 0.02 || st['r' + p] ? '' : 'none';
      if ((e = q('ds-v-' + p))) e.style.display = liveL(st, p) ? '' : 'none';
    });
    var g = q('ds-gnd'); if (g) g.style.display = st.gnd ? '' : 'none';
    var b = q('ds-bus'); if (b) b.textContent = st.bus ? '電源側（充電）' : '電源側（停電）';
  }
  var M = {
    title: '断路器 DS', parts: parts,
    partOrder: ['termu', 'fixed', 'spring', 'blade', 'latch', 'eye', 'hinge', 'terml', 'stopper', 'ins', 'insert', 'base', 'frame', 'hook', 'src', 'mid', 'vcb', 'load', 'det', 'gnd'],
    initial: base, build: build, tint: tint, labels: labels, explode: explode, ops: ops, scenarios: scenarios, stateList: stateList, svg: '#dsWire', svgUpdate: svgUpdate,
    view: { yaw: -0.9, pitch: 0.15 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.05 }, side: { label: '横', yaw: -1.57, pitch: 0.05 }, top: { label: '上', yaw: -0.3, pitch: 1.2 }, contact: { label: '接触部・ラッチ', yaw: -0.85, pitch: 0.3, zoom: 2.6, target: [0, 2.25, 1.3] }, ins: { label: '碍子の中', yaw: -1.57, pitch: 0.05, zoom: 1.6, target: [0, 1.4, 0.45], mode: 'int' } },
    modeView: { op: { yaw: -0.5, pitch: 0.12 }, exp: { yaw: -1.0, pitch: 0.2 } },
    banner: { ext: ['参考：三菱電機 DV-1（単極・F–F・フック棒操作）', '外形は外形図（図3-5）の寸法に合わせた'], int: ['!接触子・ラッチ・接触ばね・埋込金具の形は模式（資料に構造図なし）'], op: ['!3台の並び・VCB・変圧器は場面の模式', '!時間・電流の大きさは表さない'], wire: [] }
  };
  if (typeof window !== 'undefined') { window.HV_MODELS = window.HV_MODELS || {}; window.HV_MODELS.ds = M; }
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})();
