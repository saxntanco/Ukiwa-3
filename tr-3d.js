/* 油入変圧器（参考：日立産機システム トップランナー油入変圧器 三相 6.6kV/210V 100kVA SOU-YDCR3、カタログ ST-147U 2018年3月）
   資料で確かめたこと（2026年10月27日閲覧のカタログ）
   ・形式（75〜500kVA は SOU-YDCR3）、一次6,600V・二次210V（p.5・p.7）
   ・一次タップ電圧 F6750・R6600・F6450・F6300・6150（p.5）
   ・300kVA以下は外部操作タップ切換器がオプション（p.14）。標準品はふたを開けて内部で切り換えると読んだ
   ・一次・二次端子ボルトと接地端子は標準。75kVA以上は排油弁・中身つり耳・高圧端子カバーが標準（p.2・p.14）
   ・100kVA の外形 X710・Y495・Z960mm、総質量445kg、油量91L（p.7。表の列の読み取りは原本で再確認が望ましい）
   確かめられていないこと（模式）：鉄心の材質と形、巻線の配置、結線（Δ-Δなど）、タンクの放熱の形、
   ブッシングの並び・高さ、二次端子の数、ダイヤル温度計・油面計・放圧装置の有無（この形式の標準品かは未確認）。
   計算：二次電圧＝210V×受電電圧÷タップ電圧（無負荷・巻数比だけ。電圧降下は含まない）。
         二次電流の定格＝100kVA÷(√3×210V)≒274.9A、一次電流＝二次電流×210÷タップ電圧（励磁電流・損失は含まない）。
   1 = 約100mm。x＝左右、y＝高さ、z＝手前。時間と温度の大きさは表さない */
(function () {
  'use strict';
  var PX = [-1.85, 0, 1.85], PH = ['U', 'V', 'W'], ph2 = ['u', 'v', 'w'];
  var TX = 3.0, TZ = 1.65, Y0 = 0.45, Y1 = 6.6, YC = 3.3, ZH = -0.75, ZL = 0.85;
  var CU = 0xc9874a, POR = 0x8d8f8a, STEEL = 0x7f8a90, PAINT = 0x8b969c, CORE = 0x5e6266, DK = 0x55595e, SV = 0xc9cacc, GRN = 0x3b8a2b;
  var TAPS = [{ n: 'F6750', v: 6750 }, { n: 'R6600', v: 6600 }, { n: 'F6450', v: 6450 }, { n: 'F6300', v: 6300 }, { n: '6150', v: 6150 }];
  var LOADS = [0, 50, 100, 120], VINS = [6600, 6450, 6300], I2R = 100000 / (Math.sqrt(3) * 210);
  var TC = [1.9, 6.0, 0.95];                         /* タップ切換器の中心 */
  var parts = {
    tank: { name: 'タンク（波形の放熱面）', role: '鉄心・巻線と絶縁油を収める鋼板の箱。表面の波形のひだで、油の熱を外気へ逃がす。', touch: '運転中は温かい。負荷が大きいほど熱くなる。', trouble: '溶接部やパッキンからにじむと油が減る。床の油じみは点検で見るところ。', links: ['oil', 'base', 'gnd', 'cover'], ev: 'unk', note: '外形 X710・Y495・Z960mm（100kVA、カタログ p.7）に比を合わせた。波形タンクか放熱器かは資料で確かめられておらず、一般的な波形で描いた。' },
    cover: { name: '上ぶた', role: 'タンクを閉じるふた。まわりをボルトとパッキンで締めて、油と湿気を密封する。', touch: '標準品のタップ切換は、停電してこのふたを開けて行う（と読んだ）。', trouble: 'パッキンが劣化すると、雨水や湿気が入って油の絶縁が落ちる。', links: ['tank', 'hvb', 'lvb', 'tap'], ev: 'simp', note: 'ボルトの数・位置は模式。' },
    lug: { name: 'つり金具（タンク）', role: '変圧器全体をつり上げるための金具。据付や更新のときに使う。', links: ['tank'], ev: 'unk', note: 'タンクのつり金具の形・位置は資料で確かめていない。一般的な位置で描いた。' },
    hvcov: { name: '高圧端子カバー', role: '一次端子（6.6kV）を覆う、感電防止のカバー。', touch: '外すと充電部がむき出しになる。外すのは停電・検電・接地してから。', links: ['hvb'], ev: 'doc', note: '75kVA以上で標準（カタログ p.14）。形・大きさは模式で、中が見えるよう半透明に描いた。' },
    hvb: { name: '一次端子（高圧ブッシング U・V・W）', role: '6.6kVの電線をつなぐ端子。磁器のひだで、タンク（接地）との沿面距離をかせぐ。', touch: '通電中は6.6kVがかかっている（橙色）。', trouble: '磁器のひびや汚れは、沿面放電・地絡の原因になる。', links: ['hvw', 'hvcov', 'feed'], ev: 'simp', note: '一次端子ボルトは標準（カタログ p.14）。3本の並び・高さ・ひだの数は外形図（T7）と未照合で模式。' },
    lvb: { name: '二次端子（低圧ブッシング u・v・w）', role: '210Vの負荷側をつなぐ端子。電流が大きいので太い銅帯でつなぐ。', touch: '定格では約275Aが流れる。締付がゆるむと、ここが発熱する。', trouble: 'ボルトのゆるみは接触抵抗を増やし、変色・焼損の原因。点検でサーモや増し締め跡を見る。', links: ['lvw', 'bgnd', 'load'], ev: 'simp', note: '二次端子ボルトは標準（カタログ p.14）。端子の数・並びは二次端子図（S2）と未照合で、3つで描いた。' },
    bgnd: { name: 'B種接地線', role: '二次側の1点を大地につなぐ線。高圧と低圧が混触したとき、低圧側の対地電圧の上昇を抑える。', touch: '絶縁抵抗を測るときは、低圧側と大地の間がこの線でつながっているので、停電を確かめてから外す。測ったら必ずもどす。', trouble: '外れたまま・断線したままだと、混触したときに低圧の機器に高い電圧がかかる。', links: ['lvb', 'gnd'], ev: 'simp', note: '二次がΔ結線（三相3線210V）なら中性点がないので、1つの端子（一般にv相）を接地する。この形式の結線は銘板で確かめる。図ではv相につないだ。線の色・経路は模式。' },
    gnd: { name: '接地端子（外箱）', role: 'タンク（外箱）を接地する端子。B種接地とは別に、外箱の感電を防ぐ接地（高圧の機器はA種）。', links: ['tank', 'bgnd'], ev: 'doc', note: '接地端子は標準付属（カタログ p.14）。位置は模式。' },
    plate: { name: '銘板', role: '形式・容量・電圧・タップ・結線・製造年などが書いてある。結線やタップは銘板で確かめる。', links: ['tank', 'tap'], ev: 'simp', note: '位置と文字は模式。' },
    therm: { name: 'ダイヤル温度計', role: '油の温度を見る計器。負荷が大きいと針が上がる。', touch: '点検では、負荷の大きさと合わせて針の位置を記録する。', trouble: '急に上がったときは、過負荷や冷却不良、内部の異常を疑う。', links: ['oil', 'tank'], ev: 'unk', note: 'この形式で標準品に付くかは資料で確かめていない（付属品として選べる機種が多い）。目盛と針の角度は模式で、温度の数値は表さない。' },
    oilg: { name: '油面計', role: '絶縁油の量を外から見る窓。', touch: '点検で、針や浮きが所定の範囲にあるかを見る。', trouble: '下がっていたら油漏れを疑う。油が減ると巻線が油から出て、絶縁と冷却が落ちる。', links: ['oil'], ev: 'unk', note: 'この形式で標準品に付くかは資料で確かめていない。形・位置は模式。' },
    relief: { name: '放圧装置', role: '内部で故障してガスが出て圧力が上がったとき、ふたを開いて圧力を逃がし、タンクの破裂を防ぐ。', touch: '動作すると表示が飛び出す（この模型の表し方）。', links: ['cover', 'oil'], ev: 'unk', note: 'この形式で標準品に付くかは資料で確かめていない。一般的な付属品として描いた。動作圧力は表さない。' },
    drain: { name: '排油弁', role: '絶縁油を抜いたり、試験用に油を採ったりする弁。', touch: '採油して、絶縁破壊電圧・酸価・油中ガスなどを調べる（試験の種類は設備の基準による）。', links: ['oil'], ev: 'doc', note: '75kVA以上で標準（カタログ p.2・p.14）。位置は模式。' },
    base: { name: '台座（ベース）', role: '変圧器を床に据えて、アンカーボルトで固定する。', trouble: '固定が弱いと、地震で動いて電線が引っ張られる。', links: ['tank'], ev: 'simp', note: '形は模式。' },
    oil: { name: '絶縁油', role: '巻線のすき間を満たして絶縁し、熱をタンクへ運ぶ。', trouble: '水分が入ったり劣化したりすると、絶縁が落ちる。', links: ['tank', 'hvw', 'core', 'oilg'], ev: 'doc', note: '油量91L（100kVA、カタログ p.7）。油の種類は未確認。油面の高さは模式。' },
    core: { name: '鉄心（3脚・模式）', role: '磁束の通り道。一次巻線の交流がつくる磁束が、二次巻線を貫いて電圧を生む。', touch: '磁束の大きさは、かかる電圧（と周波数）で決まる。負荷の大きさではほとんど変わらない。', trouble: '鉄心の締付がゆるむと、うなり音が大きくなる。', links: ['hvw', 'lvw', 'clamp'], ev: 'unk', note: '3脚の内鉄形で描いた。鉄心の材質（けい素鋼板・アモルファス）と形（積鉄心・巻鉄心）は、この形式について資料で確かめられていない。' },
    clamp: { name: '鉄心締付金具', role: '鉄心を上下から締めて、鉄心と巻線（中身）を一体にする金具。', links: ['core', 'clug'], ev: 'unk', note: '一般的な形の模式。' },
    clug: { name: '中身つり耳', role: '鉄心と巻線（中身）を、タンクからつり上げるための金具。', touch: '内部点検や修理では、ふたを開けてここに掛けてつり上げる。', links: ['clamp', 'core'], ev: 'doc', note: '75kVA以上で標準（カタログ p.14）。形・位置は模式。' },
    lvw: { name: '二次巻線（低圧・内側）', role: '巻数の少ない太い巻線。鉄心の磁束で210Vが生まれ、負荷へ電流を流す。', links: ['core', 'lvb', 'hvw'], ev: 'unk', note: '低圧を内側に置く一般的な配置で描いた。この形式の配置・材質は未確認。' },
    hvw: { name: '一次巻線（高圧・外側）', role: '巻数の多い巻線。途中にタップを出して、使う巻数を変えられる。', trouble: '層間短絡すると、短絡した部分に大きな電流が流れて油が分解し、ガスが出る。', links: ['core', 'hvb', 'tap', 'lvw'], ev: 'unk', note: '高圧を外側に置く一般的な配置で描いた。らせんは実際の巻数ではない。結線（Δなど）は銘板で確かめる。' },
    tap: { name: 'タップ切換器（内部・無電圧）', role: '一次巻線の使う巻数を切り換えて、二次電圧を合わせる。F6750・R6600・F6450・F6300・6150。', touch: '必ず停電してから切り換える。受電電圧が低いときは、受電電圧に近いタップ（例：F6450）にすると二次電圧が上がる。', trouble: '通電中に回すと、接点が離れる瞬間にアークが出て、巻線を短絡させるおそれ。接点の接触不良は発熱の原因。', links: ['hvw', 'cover', 'plate'], ev: 'simp', note: 'タップ電圧はカタログ p.5。300kVA以下は外部操作タップ切換器がオプション（p.14）なので、標準品は内部で切り換えると読んだ。円板の形・位置は模式。' },
    feed: { name: '高圧の電線（受電側）', role: '受電の遮断器（VCB・LBSなど）から来る6.6kVの電線。', links: ['hvb', 'src'], ev: 'simp', note: '場面の説明用。' },
    src: { name: '上位の遮断器（受電）', role: 'この変圧器へ6.6kVを送る・止める。変圧器の内部故障や地絡では、保護継電器やPFで切れる。', links: ['feed'], ev: 'simp', note: '場面の説明用に1つの箱で表した。' },
    load: { name: '低圧の負荷（分電盤）', role: '210Vで動く設備。負荷の大きさで二次電流が決まる。', links: ['lvb'], ev: 'simp', note: '場面の説明用。' },
    meg: { name: '絶縁抵抗計（メガ）', role: '停電した変圧器の、高圧側と大地・低圧側と大地・高低圧間の絶縁抵抗を測る。', links: ['hvb', 'lvb', 'bgnd'], ev: 'simp', note: '場面の説明用。測る電圧（例：高圧側1,000V）と判定は、社内基準と試験の手順による。' }
  };
  function P(part, mat, x) { var o = { part: part }; if (mat) o.mat = mat; for (var k in x || {}) o[k] = x[k]; return o; }
  function lvl(st) { var v = st.load || 0, b = 0; LOADS.forEach(function (q, i) { if (Math.abs(q - v) < Math.abs(LOADS[b] - v)) b = i; }); return b; }
  function ring(G, ri, ro, h, x, y, z, col, m) { G.lathe([[ri, -h / 2], [ro, -h / 2], [ro, h / 2], [ri, h / 2], [ri, -h / 2]], x, y, z, col, m, { seg: 40 }); }

  function build(G, st, mode) {
    var op = mode === 'op', hv = !!st.hv, ti = Math.round(st.tap === undefined ? 1 : st.tap), ld = st.load || 0, oil = st.oil === undefined ? 1 : st.oil;
    /* ---------- 外側（動かない部分） ---------- */
    G.fix('base', function (g) {
      [-1.1, 1.1].forEach(function (z) { g.box(6.6, 0.4, 0.5, 0, 0.22, z, 0x4f565b, P('base', 'paint')); [-3.0, 3.0].forEach(function (x) { g.bolt(0.07, 0.12, x, 0.42, z, 'y', P('base', 'silver')); }); });
    });
    G.fix('tank', function (g) {
      var S = P('tank', 'paint', { shell: true, shellAlpha: 0.12, solid: true });
      g.box(TX * 2, Y1 - Y0, TZ * 2, 0, (Y0 + Y1) / 2, 0, STEEL, S);
      for (var x = -2.7; x <= 2.71; x += 0.3) {
        g.box(0.05, 5.0, 0.5, x, 3.55, -TZ - 0.25, PAINT, P('tank', 'paint', { shell: true, shellAlpha: 0.08 }));
        if (Math.abs(x) > 0.95) g.box(0.05, 5.0, 0.5, x, 3.55, TZ + 0.25, PAINT, P('tank', 'paint', { shell: true, shellAlpha: 0.08 }));
      }
      g.box(TX * 2 + 0.1, 0.12, TZ * 2 + 0.1, 0, Y0 + 0.06, 0, 0x6f7a80, P('tank', 'paint'));
      /* つり金具 */
      [-1, 1].forEach(function (s) { [-0.9, 0.9].forEach(function (z) { g.plate([[-0.22, 0], [0.22, 0], [0.16, 0.42], [-0.16, 0.42]], [{ c: [0, 0.24], r: 0.08 }], 0.08, s * (TX + 0.04), Y1 - 0.55, z, 0x6f7a80, P('lug', 'paint'), { axis: 'x' }); }); });
      /* 銘板 */
      g.box(1.5, 1.1, 0.03, 0, 4.85, TZ + 0.015, SV, P('plate', 'silver', { modes: ['ext', 'exp'] }));
      g.decal(1.42, 1.02, 0, 4.85, TZ + 0.033, { id: 'trnp', px: 300, bg: '#dde0e1', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.12 + 'px ' + F; x.fillText('油 入 変 圧 器', w / 2, h * 0.1); x.fillRect(w * 0.05, h * 0.19, w * 0.9, 2); x.textAlign = 'left'; x.font = '600 ' + h * 0.075 + 'px ' + F; [['相数・容量', '三相 100kVA'], ['一次電圧', '6600V'], ['二次電圧', '210V'], ['タップ', 'F6750 R6600 F6450'], ['', 'F6300 6150'], ['結線・製造年', '（銘板で確認）']].forEach(function (r, i) { x.fillText(r[0], w * 0.05, h * (0.29 + i * 0.12)); x.fillText(r[1], w * 0.42, h * (0.29 + i * 0.12)); }); x.fillStyle = '#6b7885'; x.fillText('学習用の模型', w * 0.05, h * 0.95); } }, P('plate', null, { modes: ['ext', 'exp'] }));
      /* 排油弁 */
      g.cyl(0.11, 0.32, TX + 0.16, 0.95, 0.75, 0x9aa1a7, 'x', P('drain', 'steel')); g.lathe([[0, -0.08], [0.17, -0.08], [0.17, 0.08], [0, 0.08]], TX + 0.36, 0.95, 0.75, 0x9aa1a7, P('drain', 'steel'), { axis: 'x', seg: 6, flat: true });
      g.cyl(0.08, 0.14, TX + 0.52, 0.95, 0.75, 0xc0392b, 'x', P('drain', 'plastic')); g.box(0.06, 0.06, 0.5, TX + 0.36, 1.12, 0.75, 0xc0392b, P('drain', 'plastic'));
      /* 接地端子（外箱） */
      g.box(0.05, 0.36, 0.36, TX + 0.03, 0.8, -1.0, SV, P('gnd', 'silver')); g.bolt(0.07, 0.14, TX + 0.06, 0.8, -1.0, 'x', P('gnd', 'silver'));
      g.decal(0.26, 0.22, TX + 0.06, 1.15, -1.0, { id: 'trE', px: 80, draw: function (x, w, h) { x.strokeStyle = '#1f5d14'; x.lineWidth = h * 0.09; x.beginPath(); x.moveTo(w / 2, h * 0.08); x.lineTo(w / 2, h * 0.45); [[0.1, 0.45], [0.24, 0.66], [0.38, 0.87]].forEach(function (q) { x.moveTo(w * q[0], h * q[1]); x.lineTo(w * (1 - q[0]), h * q[1]); }); x.stroke(); } }, P('gnd'), { ry: Math.PI / 2 });
      g.tube([[TX + 0.12, 0.8, -1.0], [TX + 0.5, 0.6, -1.1], [TX + 0.6, 0.1, -1.3]], 0.04, GRN, P('gnd', 'cable', { noex: true }), { sides: 8 });
      /* 油面計の枠（右の側面の上） */
      g.cyl(0.3, 0.1, TX + 0.05, Y1 - 0.75, 0.3, DK, 'x', P('oilg', 'steel'));
      /* 温度計の枠（正面の中央） */
      g.cyl(0.36, 0.16, 0, 2.7, TZ + 0.08, DK, 'z', P('therm', 'steel', { modes: ['ext', 'exp', 'op'] }));
    });
    G.fix('cover', function (g) {
      g.box(TX * 2 + 0.3, 0.14, TZ * 2 + 0.3, 0, Y1 + 0.07, 0, 0x6f7a80, P('cover', 'paint', { shell: true, shellAlpha: 0.12, solid: true }));
      for (var i = 0; i <= 10; i++) { var x = -3.0 + i * 0.6; [-1, 1].forEach(function (s) { g.bolt(0.05, 0.08, x, Y1 + 0.14, s * (TZ + 0.08), 'y', P('cover', 'silver')); }); }
      [-1, 1].forEach(function (s) { [-0.8, 0, 0.8].forEach(function (z) { g.bolt(0.05, 0.08, s * (TX + 0.08), Y1 + 0.14, z, 'y', P('cover', 'silver')); }); });
      /* 放圧装置の台 */
      g.cyl(0.24, 0.12, 2.35, Y1 + 0.2, 1.1, DK, 'y', P('relief', 'steel'));
    });
    /* 一次ブッシング */
    PX.forEach(function (x, i) {
      G.fix('hvb' + i, function (g) {
        g.cyl(0.26, 0.12, x, Y1 + 0.2, ZH, STEEL, 'y', P('hvb', 'steel')); [0, 1, 2, 3, 4, 5].forEach(function (k) { var a = k / 6 * Math.PI * 2; g.bolt(0.03, 0.05, x + 0.21 * Math.cos(a), Y1 + 0.27, ZH + 0.21 * Math.sin(a), 'y', P('hvb', 'silver')); });
        g.ins(0.13, 0.27, 1.45, 5, x, Y1 + 1.0, ZH, POR, P('hvb', 'ceramic'));
        g.cyl(0.05, 0.42, x, Y1 + 1.9, ZH, 0xb8b8b4, 'y', P('hvb', 'silver', { cond: 'hv' })); g.cyl(0.1, 0.07, x, Y1 + 1.78, ZH, 0xb8b8b4, 'y', P('hvb', 'silver', { cond: 'hv' }), { seg: 6 });
      });
    });
    /* 高圧端子カバー（半透明） */
    G.box(4.7, 1.8, 1.1, 0, Y1 + 1.15, ZH, 0x9aa5ab, P('hvcov', 'paint', { alpha: 0.34, modes: ['ext', 'int', 'exp'] }));
    /* 二次ブッシングと端子 */
    PX.forEach(function (x, i) {
      G.fix('lvb' + i, function (g) {
        g.cyl(0.27, 0.12, x, Y1 + 0.2, ZL, STEEL, 'y', P('lvb', 'steel'));
        g.ins(0.15, 0.27, 0.6, 2, x, Y1 + 0.56, ZL, POR, P('lvb', 'ceramic'));
        g.cyl(0.08, 0.4, x, Y1 + 1.0, ZL, CU, 'y', P('lvb', 'cu', { cond: 'lv' }));
        g.box(0.55, 0.07, 0.32, x, Y1 + 1.2, ZL + 0.12, CU, P('lvb', 'cu', { cond: 'lv' })); g.bolt(0.05, 0.07, x - 0.13, Y1 + 1.24, ZL + 0.18, 'y', P('lvb', 'silver')); g.bolt(0.05, 0.07, x + 0.13, Y1 + 1.24, ZL + 0.18, 'y', P('lvb', 'silver'));
        g.decal(0.24, 0.24, x - 0.42, Y1 + 0.15, ZL + 0.35, { t: ph2[i], fg: '#fff', bg: '#3d4852', px: 60, fs: 0.8 }, P('lvb'), { rx: -Math.PI / 2 });
      });
    });
    /* B種接地線：v相の端子から大地へ */
    var bOn = st.bg !== false, cut = !!st.bcut, bp = [[0.22, Y1 + 1.24, ZL + 0.2], [0.85, Y1 + 0.9, TZ + 0.55], [0.85, 4.0, TZ + 0.62], [0.85, 1.2, TZ + 0.62], [0.9, 0.2, TZ + 0.9], [0.9, 0.05, TZ + 1.25]];
    if (bOn && !cut) G.tube(bp, 0.045, GRN, P('bgnd', 'cable', { cond: 'b', modes: ['ext', 'exp', 'op'] }), { sides: 8 });
    else if (cut) { G.tube(bp.slice(0, 3), 0.045, GRN, P('bgnd', 'cable', { cond: 'b' }), { sides: 8 }); G.tube(bp.slice(3), 0.045, GRN, P('bgnd', 'cable'), { sides: 8 }); G.cyl(0.11, 0.06, 0.85, 3.0, TZ + 0.62, 0xe24b3a, 'z', P('bgnd', 'paint', { noex: true })); }
    else G.tube([[0.85, 1.6, TZ + 0.75], [0.85, 1.0, TZ + 0.62], [0.75, 0.2, TZ + 0.9], [0.9, 0.05, TZ + 1.25]], 0.045, GRN, P('bgnd', 'cable'), { sides: 8 });
    G.box(0.5, 0.05, 0.3, 0.9, 0.03, TZ + 1.25, 0x6d6e6a, P('bgnd', 'steel'));
    /* 温度計の目盛と針（温度は模式） */
    var th = Math.min(1, (ld / 120) * 0.75 + (oil < 0.5 ? 0.25 : 0) + (st.short ? 0.3 : 0)), tk = Math.round(th * 10);
    G.decal(0.6, 0.6, 0, 2.7, TZ + 0.17, { id: 'trth' + tk, px: 160, draw: function (x, w, h, F) { x.fillStyle = '#f4f2ea'; x.beginPath(); x.arc(w / 2, h / 2, w * 0.48, 0, 7); x.fill(); x.lineWidth = w * 0.04; x.strokeStyle = '#2a2f34'; x.stroke(); var a0 = Math.PI * 0.75, a1 = Math.PI * 2.25; x.lineWidth = w * 0.07; x.strokeStyle = '#d4493a'; x.beginPath(); x.arc(w / 2, h / 2, w * 0.36, a0 + (a1 - a0) * 0.78, a1); x.stroke(); x.lineWidth = w * 0.015; x.strokeStyle = '#2a2f34'; for (var k = 0; k <= 10; k++) { var a = a0 + (a1 - a0) * k / 10; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * w * 0.3, h / 2 + Math.sin(a) * w * 0.3); x.lineTo(w / 2 + Math.cos(a) * w * 0.4, h / 2 + Math.sin(a) * w * 0.4); x.stroke(); } var an = a0 + (a1 - a0) * tk / 10; x.lineWidth = w * 0.035; x.strokeStyle = '#111'; x.beginPath(); x.moveTo(w / 2, h / 2); x.lineTo(w / 2 + Math.cos(an) * w * 0.36, h / 2 + Math.sin(an) * w * 0.36); x.stroke(); x.fillStyle = '#111'; x.font = '700 ' + h * 0.11 + 'px ' + F; x.textAlign = 'center'; x.fillText('油温', w / 2, h * 0.75); } }, P('therm', null, { modes: ['ext', 'exp', 'op'] }));
    /* 油面計の針 */
    var lo = oil < 0.5;
    G.decal(0.5, 0.5, TX + 0.11, Y1 - 0.75, 0.3, { id: 'troil' + (lo ? 'L' : 'N'), px: 140, draw: function (x, w, h, F) { x.fillStyle = '#f4f2ea'; x.beginPath(); x.arc(w / 2, h / 2, w * 0.48, 0, 7); x.fill(); x.font = '800 ' + h * 0.15 + 'px ' + F; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1d5b33'; x.fillText('H', w * 0.78, h * 0.3); x.fillStyle = '#b83a2b'; x.fillText('L', w * 0.22, h * 0.3); x.fillStyle = '#1b2733'; x.font = '700 ' + h * 0.11 + 'px ' + F; x.fillText('油面', w / 2, h * 0.78); var an = lo ? Math.PI * 1.2 : Math.PI * 1.68; x.lineWidth = w * 0.04; x.strokeStyle = '#111'; x.beginPath(); x.moveTo(w / 2, h * 0.55); x.lineTo(w / 2 + Math.cos(an) * w * 0.36, h * 0.55 + Math.sin(an) * w * 0.36); x.stroke(); } }, P('oilg'), { ry: Math.PI / 2 });
    /* 放圧装置：動作すると赤い表示が出る */
    var rl = st.relief ? 1 : 0;
    G.cyl(0.18, 0.22, 2.35, Y1 + 0.37 + rl * 0.18, 1.1, 0x7d858c, 'y', P('relief', 'steel')); G.cyl(0.07, 0.12 + rl * 0.3, 2.35, Y1 + 0.52 + rl * 0.33, 1.1, rl ? 0xe24b3a : 0x9aa1a7, 'y', P('relief', rl ? 'paint' : 'steel'));

    /* ---------- 中（絶縁油・鉄心・巻線・タップ） ---------- */
    var oy = lo ? YC + 0.4 : Y1 - 0.35, oh = oy - Y0 - 0.15;
    G.box(TX * 2 - 0.12, oh, TZ * 2 - 0.12, 0, Y0 + 0.15 + oh / 2, 0, 0xd9a93a, P('oil', 'oil', { layer: 'int', alpha: 0.1, nopick: true, noex: true }));
    G.box(TX * 2 - 0.14, 0.02, TZ * 2 - 0.14, 0, oy, 0, 0xd9a93a, P('oil', 'oil', { layer: 'int', alpha: 0.42, noex: true }));
    G.fix('core', function (g) {
      var C = P('core', 'core', { layer: 'int', lam: 'z', solid: true });
      PX.forEach(function (x) { g.box(0.62, 3.4, 0.62, x, YC, 0, CORE, C, 0.01); });
      g.box(4.32, 0.62, 0.62, 0, YC + 2.01, 0, CORE, C, 0.01); g.box(4.32, 0.62, 0.62, 0, YC - 2.01, 0, CORE, C, 0.01);
      [-0.39, 0.39].forEach(function (z) { [YC + 2.01, YC - 2.01].forEach(function (y) { g.box(4.7, 0.42, 0.1, 0, y, z, 0x3f4a55, P('clamp', 'steel', { layer: 'int' })); [-2.0, 0, 2.0].forEach(function (x) { g.bolt(0.05, 0.08, x, y, z + (z > 0 ? 0.05 : -0.05), z > 0 ? 'z' : '-z', P('clamp', 'silver', { layer: 'int' })); }); }); });
      [-2.25, 2.25].forEach(function (x) { g.plate([[-0.2, 0], [0.2, 0], [0.14, 0.5], [-0.14, 0.5]], [{ c: [0, 0.3], r: 0.08 }], 0.1, x, YC + 2.2, 0, 0x3f4a55, P('clug', 'steel', { layer: 'int' })); });
    });
    PX.forEach(function (x, i) {
      G.fix('coil' + i, function (g) {
        ring(g, 0.46, 0.57, 3.0, x, YC, 0, CU, P('lvw', 'cu', { layer: 'int', cond: 'lv', shell: true, shellAlpha: 0.5, solid: true }));
        g.cyl(0.62, 3.1, x, YC, 0, 0xd8c9a3, 'y', P('lvw', 'paper', { layer: 'int', alpha: 0.32, nopick: true }), { open: true });
        ring(g, 0.66, 0.84, 3.2, x, YC, 0, 0x9c6b3c, P('hvw', 'coil', { layer: 'int', cond: 'hv', shell: true, shellAlpha: 0.28, solid: true }));
        g.helix([x, YC, 0], 'y', 0.855, 3.05, 18, 0x7a4a24, 1.3, P('hvw', 'coil', { layer: 'int', shell: true, shellAlpha: 0.4 }));
        /* 一次の引出線（上の端 → 高圧ブッシング） */
        g.wire([[x + 0.3, YC + 1.6, -0.7], [x + 0.2, YC + 2.6, -0.8], [x, Y1 - 0.1, ZH]], 0xd85a30, 2.4, P('hvw', 'cable', { layer: 'int', cond: 'hv' }));
        /* タップ引出線（巻線の途中 → タップ切換器） */
        [0.25, 0.1, -0.05].forEach(function (dy, k) { g.wire([[x + 0.78, YC + dy, 0.35], [x + 0.95, YC + 1.2 + k * 0.1, 0.7], [TC[0] - 0.3 + k * 0.15, TC[1] - 0.2, TC[2]]], 0x7a4a24, 1.3, P('tap', 'cable', { layer: 'int', noex: true })); });
        /* 二次の引出線（太い銅帯 → 低圧ブッシング） */
        g.rod([x - 0.2, YC + 1.5, 0.45], [x - 0.15, YC + 2.6, 0.75], 0.07, CU, P('lvw', 'cu', { layer: 'int', cond: 'lv' }), 4); g.rod([x - 0.15, YC + 2.6, 0.75], [x, Y1 - 0.05, ZL], 0.07, CU, P('lvw', 'cu', { layer: 'int', cond: 'lv' }), 4);
      });
    });
    /* タップ切換器：円板の接点と回る腕 */
    G.fix('tapb', function (g) {
      g.cyl(0.62, 0.08, TC[0], TC[1], TC[2], 0xe9dfc8, 'y', P('tap', 'paper', { layer: 'int' }));
      TAPS.forEach(function (t, k) { var a = Math.PI * (0.75 - k * 0.25); g.cyl(0.06, 0.1, TC[0] + 0.44 * Math.cos(a), TC[1] + 0.06, TC[2] - 0.44 * Math.sin(a), CU, 'y', P('tap', 'cu', { layer: 'int' })); });
      g.cyl(0.05, 0.55, TC[0], TC[1] + 0.3, TC[2], DK, 'y', P('tap', 'steel', { layer: 'int' }));
    });
    var ta = Math.PI * (0.75 - (st.tap === undefined ? 1 : st.tap) * 0.25);
    G.at(TC[0], TC[1] + 0.12, TC[2], function () { G.box(0.48, 0.05, 0.1, 0.22, 0, 0, 0xc0392b, P('tap', 'paint', { layer: 'int' })); G.cyl(0.09, 0.08, 0, 0, 0, 0xc0392b, 'y', P('tap', 'paint', { layer: 'int' })); }, { ry: ta });
    G.decal(1.0, 0.26, TC[0], TC[1] + 0.06, TC[2] + 0.48, { id: 'trtap' + ti, t: 'タップ ' + TAPS[Math.max(0, Math.min(4, ti))].n, fg: '#fff', bg: '#7a2118', px: 70, fs: 0.75 }, P('tap', null, { layer: 'int' }), { rx: -Math.PI / 2 });

    /* ---------- 場面（いじる） ---------- */
    if (!op) return;
    G.fix('scene', function (g) {
      g.box(3.4, 1.2, 1.0, 0, 10.2, -2.4, 0xdfe6ea, P('src', 'paint'), 0.05); g.decal(3.0, 0.5, 0, 10.35, -1.89, { lines: ['受電の遮断器', '（6.6kV）'], fg: '#1a2a3a', px: 120, fs: 0.7 }, P('src'));
      PX.forEach(function (x) { g.tube([[x, Y1 + 2.1, ZH], [x, Y1 + 2.7, ZH - 0.1], [x * 0.5, 9.4, -2.0], [x * 0.5, 9.62, -2.3]], 0.07, 0x2c2c2a, P('feed', 'rubber', { cond: 'hv' }), { sides: 10 }); });
      g.box(4.4, 3.0, 0.9, 0, 2.0, 5.0, 0xe3e7ea, P('load', 'paint'), 0.05); g.decal(3.6, 0.5, 0, 3.0, 5.46, { lines: ['低圧の負荷（分電盤 210V）'], fg: '#1a2a3a', px: 90, fs: 0.8 }, P('load'));
      PX.forEach(function (x) { g.tube([[x + 0.25, Y1 + 1.2, ZL + 0.25], [x + 0.25, Y1 + 1.5, ZL + 1.2], [x * 0.6, 4.3, 4.3], [x * 0.6, 3.5, 4.6]], 0.08, CU, P('load', 'cu', { cond: 'lv' }), { sides: 8 }); });
    });
    if (!(hv && !st.trip)) {
      G.box(0.9, 0.6, 0.7, -3.9, 0.3, 2.4, 0xd9a227, P('meg', 'plastic'), 0.06); G.decal(0.8, 0.3, -3.9, 0.45, 2.76, { lines: ['絶縁抵抗計'], fg: '#1a1a1a', px: 70, fs: 0.8 }, P('meg'));
      G.tube([[-3.6, 0.55, 2.4], [-3.3, 1.4, 2.0], [-2.6, Y1 + 1.0, 0.6], [-1.85, Y1 + 1.25, ZL + 0.1]], 0.025, 0xd8402c, P('meg', 'cable', { noex: true }), { sides: 6 }); G.tube([[-3.9, 0.55, 2.2], [-3.6, 0.3, 1.6], [TX + 0.6, 0.1, -1.3]], 0.025, 0x2c2c2a, P('meg', 'cable', { noex: true }), { sides: 6 });
    }
    var on = hv && !st.trip, lamp = on ? ld / 120 : 0;
    G.lathe([[0, 0], [0.3, 0], [0.33, 0.12], [0.33, 0.34], [0.24, 0.52], [0, 0.58]], 0, 1.3, 5.45, lamp > 0.01 ? 0xffd76a : 0x6f7a84, lamp > 0.01 ? P('load', 'glow', { emit: 0.8 + lamp * 2.2 }) : P('load', 'plastic'), { axis: 'z' });
    G.cyl(0.12, 0.08, 1.2, 10.3, -1.87, on ? 0xd8402c : 0x2f8a4e, 'z', P('src', 'glow', { emit: 1.8 }));
    /* 磁束：電圧で決まり、負荷ではほとんど変わらない */
    if (on) {
      var fl = function (xa, xb) { return [[xa, YC - 1.5, 0.36], [xa, YC + 1.5, 0.36], [xa, YC + 2.01, 0.36], [(xa + xb) / 2, YC + 2.01, 0.36], [xb, YC + 2.01, 0.36], [xb, YC + 1.5, 0.36], [xb, YC - 1.5, 0.36], [xb, YC - 2.01, 0.36], [(xa + xb) / 2, YC - 2.01, 0.36], [xa, YC - 2.01, 0.36]]; };
      G.flux(fl(PX[0], PX[1]), { speed: 0.5, w: 2.4, m: P('core', null, { layer: 'int' }) }); G.flux(fl(PX[2], PX[1]), { speed: 0.5, w: 2.4, m: P('core', null, { layer: 'int' }) });
      var k = ld / 100, n1 = ld > 0 ? Math.round(5 + k * 7) : 3;
      PX.forEach(function (x, i) {
        var path = [[x * 0.5, 9.4, -2.0], [x, Y1 + 2.7, ZH - 0.1], [x, Y1 + 1.9, ZH], [x, Y1 - 0.1, ZH], [x + 0.2, YC + 2.6, -0.8], [x + 0.3, YC + 1.6, -0.7]];
        for (var t = 0; t <= 16; t++) { var a = t / 16 * Math.PI * 6 + 2.2; path.push([x + 0.9 * Math.cos(a), YC + 1.5 - t * 0.19, -0.9 * Math.sin(a)]); }
        G.flow(path, { speed: ld > 0 ? 0.35 + k * 0.4 : 0.12, n: n1, m: P('hvw', null, { layer: 'int' }), ac: true });
        if (ld > 0) G.flow([[x - 0.2, YC + 1.5, 0.45], [x - 0.15, YC + 2.6, 0.75], [x, Y1 - 0.05, ZL], [x, Y1 + 1.1, ZL], [x + 0.25, Y1 + 1.5, ZL + 1.2], [x * 0.6, 4.3, 4.3], [x * 0.6, 3.5, 4.6]], { speed: 0.4 + k * 0.6, n: Math.round(4 + k * 8), m: P('lvw', null, { layer: 'int' }), col: ld > 100 ? 'bad' : '', ac: true });
      });
      /* 混触：高圧から低圧へ、B種接地線を通って大地へ */
      if (st.mix) {
        G.tube([[PX[0] + 0.5, YC + 1.0, -0.3], [PX[0] + 0.1, YC + 1.2, 0.1], [PX[0] - 0.4, YC + 1.0, 0.3]], 0.03, 0xb38cff, P('hvw', 'arc', { layer: 'int', nopick: true }), { n: 4, sides: 6 });
        if (bOn && !cut) G.flow([[PX[0] - 0.2, YC + 1.5, 0.45], [PX[0] - 0.15, YC + 2.6, 0.75], [PX[0], Y1 - 0.05, ZL], [PX[0], Y1 + 1.2, ZL + 0.12], [0.22, Y1 + 1.24, ZL + 0.2]].concat(bp.slice(1)), { col: 'bad', speed: 1.1, m: P('bgnd') });
      }
    }
  }
  var V = { c: [240, 153, 123], k: 0.62 };
  function tint(m, st, mode) {
    if (mode !== 'op' || !m.cond) return null;
    var on = st.hv && !st.trip;
    if (!on) return null;
    if (m.cond === 'hv') return V;
    if (m.cond === 'lv') return st.mix && (st.bg === false || st.bcut) ? { c: [226, 75, 74], k: 0.62 } : { c: [240, 153, 123], k: 0.42 };
    if (m.cond === 'b' && st.mix) return { c: [226, 75, 74], k: 0.5 };
    return null;
  }
  function explode(part, m) {
    var E = { cover: [0, 3.2, 0], relief: [0, 3.2, 0], hvb: [0, 4.6, 0], hvcov: [0, 6.6, 0], lvb: [0, 4.2, 0.6], tank: [0, 0, -4.8], lug: [0, 0, -4.8], plate: [0, 0, -4.8], gnd: [1.4, 0, -4.8], drain: [1.6, 0, -4.8], oilg: [1.6, 0, -4.8], therm: [0, 0, 2.0], bgnd: [0, 0, 1.6], base: [0, -1.2, 0], oil: false, clamp: [0, 0, 0], clug: [0, 1.2, 0], lvw: [0, 0, 1.8], hvw: [0, 0, 3.6], tap: [1.8, 2.2, 2.4], core: [0, 0, 0] };
    var o = E[part]; return o === false ? false : o || [0, 0, 0];
  }
  var labels = [
    { part: 'hvb', t: '一次端子 U・V・W（6.6kV）', p: [0, Y1 + 1.6, ZH] }, { part: 'lvb', t: '二次端子 u・v・w（210V）', p: [1.85, Y1 + 1.2, ZL] },
    { part: 'bgnd', t: 'B種接地線（v相）', p: [0.85, 3.0, TZ + 0.62] }, { part: 'therm', t: 'ダイヤル温度計', p: [0, 2.7, TZ + 0.2] }, { part: 'oilg', t: '油面計', p: [TX + 0.1, Y1 - 0.75, 0.3] }, { part: 'tap', t: 'タップ切換器', p: TC, layer: 'int' },
    { part: 'core', t: '鉄心（模式）', p: [0, YC + 2.01, 0.3], layer: 'int' }, { part: 'hvw', t: '一次巻線（外側）', p: [-1.85, YC, 0.84], layer: 'int' }, { part: 'lvw', t: '二次巻線（内側）', p: [1.85, YC - 1.2, 0.57], layer: 'int' }, { part: 'oil', t: '絶縁油（油面）', p: [-2.4, Y1 - 0.35, 1.2], layer: 'int' },
    { t: '油面が下がって巻線の上が油から出た', p: [-1.85, YC + 1.6, 0.6], hot: true, layer: 'int', when: function (s) { return s.oil < 0.5; } },
    { t: 'B種接地線が切れている', p: [0.85, 3.0, TZ + 0.65], hot: true, when: function (s) { return s.bcut; } },
    { t: '低圧側に高い電圧', p: [1.85, Y1 + 1.3, ZL + 0.2], hot: true, when: function (s) { return s.mix && s.hv && !s.trip && (s.bg === false || s.bcut); } },
    { t: '混触', p: [-1.85, YC + 1.2, 0.2], hot: true, layer: 'int', when: function (s) { return s.mix; } },
    { t: '放圧装置が動作', p: [2.35, Y1 + 1.0, 1.1], hot: true, when: function (s) { return s.relief; } },
    { t: '過負荷', p: [0, 3.6, 4.6], hot: true, when: function (s, m) { return m === 'op' && s.load > 100 && s.hv && !s.trip; } }
  ];

  /* ================= いじる ================= */
  function v2(L) { return 210 * L.vin / TAPS[L.tap].v; }
  function i2(L) { return I2R * L.load / 100; }
  function i1(L) { return i2(L) * 210 / TAPS[L.tap].v; }
  function f1(x, d) { return x.toFixed(d === undefined ? 1 : d); }
  function live(L) { return L.hv && !L.trip; }
  var ops = {
    init: { hv: true, vin: 6600, tap: 1, load: 0, bg: true, bcut: false, oil: 1, mix: false, short: false, relief: false, trip: '', meg: '' },
    hello: '橙色の名前か、下のボタンを押してください',
    about: 'はじめは「受電中・タップ R6600・無負荷」。負荷を増やす、タップを切り換える、絶縁抵抗を測る、わざと故障させる、ができます。電流と電圧は100kVAの定格からの計算です。',
    tries: [
      { t: '負荷を増やすと一次電流は？', ops: ['up', 'up'] },
      { t: '受電電圧が低いときのタップ', ops: ['vin', 'hv', 'tapU', 'hv'] },
      { t: '通電中にタップを回すと？', ops: ['tapU'] },
      { t: 'B種をつないだまま絶縁抵抗を測ると？', ops: ['hv', 'meg'] },
      { t: 'B種接地線が切れていて混触したら？', ops: ['bcut', 'mix'] },
      { t: '混触（B種あり）', ops: ['mix'] },
      { t: '油が漏れたら？', ops: ['leak', 'look'] },
      { t: '巻線の層間短絡', ops: ['up', 'short'] }
    ],
    read: function (s) {
      var L = { vin: s.vin, tap: Math.max(0, Math.min(4, Math.round(s.tap))), load: LOADS[lvl(s)] }, on = live(s);
      return [
        ['受電', on ? '6.6kV系 ' + s.vin + 'V' : s.trip ? '停電（' + s.trip + '）' : '停電', on ? 'warn' : s.trip ? 'on' : ''],
        ['タップ', TAPS[L.tap].n],
        ['二次電圧', on ? '約' + f1(v2(L), 0) + 'V' : '0V', on && Math.abs(v2(L) - 210) > 8 ? 'on' : on ? 'good' : ''],
        ['負荷', on ? L.load + '%' : '—', on && L.load > 100 ? 'on' : ''],
        ['一次電流', on ? (L.load ? '約' + f1(i1(L), 2) + 'A' : '励磁電流だけ') : '0A'],
        ['二次電流', on ? '約' + f1(i2(L), 0) + 'A' : '0A', on && L.load > 100 ? 'on' : ''],
        ['油面', s.oil < 0.5 ? '低い' : '正常', s.oil < 0.5 ? 'on' : ''],
        ['B種接地', s.bcut ? '断線' : s.bg === false ? '外してある' : '接続', s.bcut || s.bg === false ? 'on' : '']
      ].concat(on && s.mix ? [['低圧の対地電圧', s.bcut || s.bg === false ? '高圧に近い（危険）' : 'B種接地で抑える', 'on']] : []);
    },
    list: [
      { id: 'hv', g: '受電と負荷', t: function (L) { return live(L) ? '受電を止める（停電）' : '受電する（6.6kVを入れる）'; }, tag: '受電・停電', part: 'src', at: [0, 10.2, -1.85], do: function (L) {
        if (live(L)) return { t: '停電した', x: '一次・二次とも電圧がなくなった。タップの切り換えや絶縁抵抗の測定は、このあと検電・接地してから行う。', hz: 'ほかから電気が回り込まないこと（発電機・逆送）を確かめ、検電して、高圧側を接地してから触る。', seq: [{ t: '上位の遮断器を開く', p: 'src', st: { hv: false, meg: '' }, d: 0.4 }, { t: '一次巻線の電流が止まり、鉄心の磁束も消える', p: 'core' }] };
        if (L.short) return { s: 'ng', t: '入れた瞬間に、また切れた', x: '巻線の層間短絡が残っている。内部故障のある変圧器は、原因を調べて修理・交換するまで送電しない。', seq: [{ t: '上位の遮断器を入れる', p: 'src', st: { hv: true, trip: '' }, d: 0.3 }, { t: '短絡した巻線に大きな電流が流れる', p: 'hvw', s: 'ng' }, { t: '保護継電器・PFが動作して切れる', p: 'src', s: 'ng', st: { trip: '内部故障' } }] };
        var q = [{ t: '上位の遮断器を入れる', p: 'src', st: { hv: true, trip: '', meg: '' }, d: 0.4 }, { t: '励磁電流が流れて、鉄心に磁束が回る', p: 'core' }, { t: '二次に約' + f1(v2(L), 0) + 'V が出る', p: 'lvb' }], hz = '', s = 'ok', x = '一次に' + L.vin + 'V、タップ ' + TAPS[L.tap].n + ' で、二次は 210V×' + L.vin + '÷' + TAPS[L.tap].v + ' ≒ ' + f1(v2(L), 0) + 'V（無負荷・巻数比からの計算）。' + (L.load ? '負荷' + L.load + '%なので、二次電流 約' + f1(i2(L), 0) + 'A・一次電流 約' + f1(i1(L), 2) + 'A。' : '無負荷なので、一次には小さな励磁電流だけが流れる（値はこの資料では未確認）。');
        if (L.bg === false) { s = 'ng'; x = 'B種接地線を外したまま送電した。このまま高低圧が混触すると、低圧側に高い電圧がかかる。'; hz = '絶縁抵抗を測ったあとは、送電の前に B種接地線をもどす。'; }
        if (L.mix) return mixRun(L, q);
        return { s: s, t: '受電した', x: x, hz: hz, seq: q };
      } },
      { id: 'vin', g: '受電と負荷', t: function (L) { return '受電電圧を変える（いま' + L.vin + 'V）'; }, do: function (L) {
        var k = (VINS.indexOf(L.vin) + 1) % VINS.length, n = VINS[k], N = Object.assign({}, L, { vin: n }), v = v2(N);
        return { s: live(L) && Math.abs(v - 210) > 8 ? 'warn' : 'ok', t: '受電電圧を ' + n + 'V にした', x: '電力会社側の電圧の例。いまのタップ ' + TAPS[L.tap].n + ' のままだと、二次は 210V×' + n + '÷' + TAPS[L.tap].v + ' ≒ ' + f1(v, 0) + 'V（無負荷・巻数比からの計算）。' + (n < 6600 && L.tap < 2 ? '下がった分を戻すには、停電してタップを受電電圧に近い位置へ切り換える。' : ''), seq: [{ t: '受電電圧が ' + n + 'V になる', p: 'feed', st: { vin: n } }, { t: '二次電圧は約' + f1(v, 0) + 'V', p: 'lvb' }] };
      } },
      { id: 'up', g: '受電と負荷', t: '負荷を増やす', tag: '負荷を増やす', part: 'load', at: [-1.4, 2.4, 5.45], show: function (L) { return L.load < 120; }, do: function (L) {
        var n = LOADS[Math.min(3, LOADS.indexOf(L.load) + 1)], N = Object.assign({}, L, { load: n });
        if (!live(L)) return { t: '負荷を ' + n + '% にした（停電中）', x: '停電しているので、まだ電流は流れない。受電すると流れる。', seq: [{ t: '分電盤の負荷をつなぐ', p: 'load', st: { load: n } }] };
        return { s: n > 100 ? 'ng' : 'ok', t: n > 100 ? '過負荷（定格の120%）' : '負荷 ' + n + '%', x: '二次電流 ' + f1(i2(N), 0) + 'A に合わせて、一次電流が ' + f1(i1(N), 2) + 'A に増えた（一次電流＝二次電流×210÷' + TAPS[L.tap].v + '。励磁電流は除く）。鉄心の磁束は電圧で決まるので、ほとんど変わらない。' + (n > 100 ? '巻線と油の温度が上がり続け、絶縁の劣化が早まる。' : ''), hz: n > 100 ? '過負荷が続く時間と温度の限度はメーカーの資料による。ここでは表さない。' : '', seq: [{ t: '負荷がつながり、二次電流が ' + f1(i2(N), 0) + 'A 流れる', p: 'lvw', st: { load: n }, d: 0.6 }, { t: '二次の起磁力を打ち消すよう、一次電流が増える', p: 'hvw' }, { t: '磁束はほぼそのまま。温度計の針が上がる', p: 'therm', s: n > 100 ? 'ng' : '' }] };
      } },
      { id: 'dn', g: '受電と負荷', t: '負荷を減らす', show: function (L) { return L.load > 0; }, do: function (L) {
        var n = LOADS[Math.max(0, LOADS.indexOf(L.load) - 1)], N = Object.assign({}, L, { load: n });
        return { t: '負荷 ' + n + '%', x: live(L) ? (n ? '一次電流は約' + f1(i1(N), 2) + 'A、二次電流は約' + f1(i2(N), 0) + 'A。' : '無負荷。一次には励磁電流だけが流れる。') : '停電中。', seq: [{ t: '負荷を減らす', p: 'load', st: { load: n }, d: 0.6 }] };
      } },
      { id: 'tapU', g: 'タップ（停電して）', t: function (L) { return L.tap < 4 ? 'タップを ' + TAPS[L.tap + 1].n + ' へ（二次を上げる）' : 'タップ（いま最下段 6150）'; }, tag: 'タップを回す', part: 'tap', at: [TC[0], TC[1] + 0.4, TC[2]], do: function (L) { return tapOp(L, 1); } },
      { id: 'tapD', g: 'タップ（停電して）', t: function (L) { return L.tap > 0 ? 'タップを ' + TAPS[L.tap - 1].n + ' へ（二次を下げる）' : 'タップ（いま最上段 F6750）'; }, do: function (L) { return tapOp(L, -1); } },
      { id: 'meg', g: '点検', t: '絶縁抵抗を測る', tag: '絶縁抵抗を測る', part: 'meg', at: [-3.9, 0.8, 2.4], do: function (L) {
        if (live(L)) return { s: 'ng', t: '測らない：通電中', x: '絶縁抵抗は停電して測る。受電を止め、検電・接地してから。', seq: [{ t: '6.6kVがかかっている', p: 'hvb', s: 'ng' }] };
        var hvR = L.oil < 0.5 || L.short ? '低い（要調査）' : '高い（良）', lvR = L.bg && !L.bcut ? '0MΩ付近' : hvR, hl = L.mix ? '0MΩ付近（混触）' : hvR, bad = L.bg && !L.bcut;
        return { s: bad || L.mix || L.oil < 0.5 || L.short ? 'warn' : 'ok', t: bad ? '低圧側と大地の間が 0MΩ付近' : '3か所を測った', x: '高圧側と大地：' + hvR + '。低圧側と大地：' + lvR + '。高低圧間：' + hl + '。' + (bad ? '絶縁が悪いのではなく、B種接地線で低圧のv相が大地につながっているから。停電を確かめて B種接地線を外してから測る。' : L.bg === false ? '測り終わったら、B種接地線を必ずもどす。' : ''), hz: '測ったあとの巻線には電荷が残る。接地して放電してから外す。判定値と測る電圧は社内基準による。', seq: [{ t: '高圧側（U・V・Wを一括）と大地を測る', p: 'hvb', st: { meg: 'ok' } }, { t: '低圧側（u・v・wを一括）と大地を測る', p: 'lvb', s: bad ? 'warn' : '' }, { t: '高圧側と低圧側の間を測る', p: 'meg' }] };
      } },
      { id: 'bg', g: '点検', t: function (L) { return L.bg === false ? 'B種接地線をもどす' : 'B種接地線を外す（測定のため）'; }, tag: 'B種接地線', part: 'bgnd', at: [0.85, 2.2, TZ + 0.65], show: function (L) { return !L.bcut; }, do: function (L) {
        if (L.bg !== false) { if (live(L)) return { s: 'ng', t: '外さない：通電中', x: '通電中に外すと、その間に混触が起きたとき低圧側を守れない。停電を確かめてから外す。', seq: [{ t: '受電中なので外さない', p: 'bgnd', s: 'ng' }] }; return { s: 'warn', t: 'B種接地線を外した', x: 'これで低圧側と大地の絶縁抵抗を測れる。測り終えたら、送電する前に必ずもどす。', seq: [{ t: 'v相の端子から B種接地線を外す', p: 'bgnd', st: { bg: false } }] }; }
        return { t: 'B種接地線をもどした', x: '締め付けを確かめる。', seq: [{ t: 'B種接地線を v相の端子へつなぐ', p: 'bgnd', st: { bg: true } }] };
      } },
      { id: 'look', g: '点検', t: '油面計・温度計を見る', tag: '油面計を見る', part: 'oilg', at: [TX + 0.15, Y1 - 0.4, 0.3], do: function (L) {
        var t = !live(L) || L.load === 0 ? '低い' : L.load <= 50 ? '少し上がっている' : L.load <= 100 ? '上がっている' : '高い（過負荷）';
        return { s: L.oil < 0.5 || (live(L) && L.load > 100) ? 'warn' : 'ok', t: '油面：' + (L.oil < 0.5 ? '低い' : '正常') + '・油温：' + t, x: (L.oil < 0.5 ? '油が漏れて油面が下がっている。タンク・弁・パッキンのにじみを探す。巻線が油から出ると、絶縁と冷却が落ちる。' : '油面は所定の範囲。') + '温度は負荷の大きさといっしょに記録する（数値はこの模型では表さない）。', seq: [{ t: '油面計の針を見る', p: 'oilg', s: L.oil < 0.5 ? 'warn' : '' }, { t: '温度計の針を見る', p: 'therm' }] };
      } },
      { id: 'leak', g: 'わざと故障させる', bad: true, t: function (L) { return L.oil < 0.5 ? '油漏れを直して補油する' : '油を漏らす（油面低下）'; }, on: function (L) { return L.oil < 0.5; }, part: 'drain', do: function (L) {
        if (L.oil < 0.5) return { t: '補油した', x: '漏れた箇所を直してから、同じ種類の油を補う（手順はメーカーの資料による）。', seq: [{ t: '漏れを直して補油する', p: 'oil', st: { oil: 1 }, d: 1.2 }] };
        return { s: 'warn', t: '油面が下がった', x: '巻線の上のほうが油から出た。外から見えるのは油面計と、床の油じみ。そのまま使うと絶縁と冷却が落ち、内部の放電や過熱につながる。', seq: [{ t: 'パッキンから油がにじみ出る', p: 'tank', s: 'warn', st: { oil: 0 }, d: 1.5 }, { t: '油面計の針が L 側へ', p: 'oilg', s: 'warn' }] };
      } },
      { id: 'bcut', g: 'わざと故障させる', bad: true, t: function (L) { return L.bcut ? 'B種接地線を直す' : 'B種接地線を断線させる'; }, on: function (L) { return L.bcut; }, do: function (L) {
        if (L.bcut) return { t: 'B種接地線を直した', x: '', seq: [{ t: '断線した線を交換する', p: 'bgnd', st: { bcut: false, bg: true } }] };
        return { s: 'warn', t: '見た目では気づきにくい', x: 'ふだんは何も起きない。混触したときに初めて、低圧側の電圧を抑えられないことがわかる。点検では接地抵抗を測る。', seq: [{ t: 'B種接地線が途中で切れる', p: 'bgnd', s: 'warn', st: { bcut: true } }] };
      } },
      { id: 'mix', g: 'わざと故障させる', bad: true, t: function (L) { return L.mix ? '混触を直す' : '高圧と低圧を混触させる'; }, on: function (L) { return L.mix; }, do: function (L) {
        if (L.mix) return { t: '混触を直した', x: '巻線の絶縁が壊れた混触は、変圧器の修理・交換になる。', seq: [{ t: '変圧器を修理・交換する', p: 'hvw', st: { mix: false, trip: '', meg: '' } }] };
        var q = [{ t: '一次巻線と二次巻線の間の絶縁が壊れる', p: 'hvw', s: 'ng', st: { mix: true } }];
        if (!live(L)) return { s: 'warn', t: '混触した状態にした', x: 'いまは停電中。受電するとどうなるかを試せる。絶縁抵抗を測ると、高低圧間が 0 付近になる。', seq: q };
        return mixRun(L, q);
      } },
      { id: 'short', g: 'わざと故障させる', bad: true, t: function (L) { return L.short ? '変圧器を交換する' : '一次巻線を層間短絡させる'; }, on: function (L) { return L.short; }, do: function (L) {
        if (L.short) return { t: '変圧器を交換した', x: '受電すれば、また使える。', seq: [{ t: '変圧器を交換する', p: 'tank', st: { short: false, relief: false, trip: '', oil: 1, mix: false } }] };
        var q = [{ t: '一次巻線の隣り合う層の間で絶縁が壊れる', p: 'hvw', s: 'ng', st: { short: true } }];
        if (!live(L)) return { s: 'warn', t: '層間短絡した状態にした', x: '停電中なので、まだ何も起きない。受電すると、すぐ保護が動く。', seq: q };
        q.push({ t: '短絡した部分に大きな電流。油が分解してガスが出る', p: 'oil', s: 'ng' }, { t: 'タンクの中の圧力が上がり、放圧装置が動作', p: 'relief', s: 'ng', st: { relief: true } }, { t: '一次電流が増え、保護継電器・PFが動作', p: 'src', s: 'ng', st: { trip: '内部故障' } });
        return { s: 'ng', t: '内部故障で受電が切れた', x: '外から見えるのは、放圧装置の表示・温度計・異音や異臭、上位の遮断器の動作。どこまで保護が働くか（放圧装置・継電器の有無）は設備による。', hz: '内部故障のあとは送電しない。絶縁抵抗や油中ガスを調べ、メーカーと修理・交換を決める。', seq: q };
      } }
    ]
  };
  function tapOp(L, d) {
    var n = L.tap + d;
    if (n < 0 || n > 4) return { t: 'これ以上は回らない', x: 'タップは F6750・R6600・F6450・F6300・6150 の5段（カタログ p.5）。', seq: [] };
    if (live(L)) return { s: 'ng', t: '回さない：通電中', x: 'このタップ切換器は無電圧で切り換える方式。通電中に回すと、接点が離れる瞬間にアークが出て、巻線の一部を短絡させるおそれ。停電・検電・接地してから、ふたを開けて切り換える。', seq: [{ t: '6.6kVがかかっている。タップに手を出さない', p: 'tap', s: 'ng' }] };
    var N = Object.assign({}, L, { tap: n }), v = v2(N);
    return { t: 'タップを ' + TAPS[n].n + ' にした', x: '一次の使う巻数が' + (d > 0 ? '減った' : '増えた') + '。受電すると、二次は 210V×' + L.vin + '÷' + TAPS[n].v + ' ≒ ' + f1(v, 0) + 'V（無負荷・巻数比からの計算、電圧降下は含まない）。3相とも同じ位置にする（この形式の切換器が3相一括かは未確認）。', hz: '切り換えたら、接点の位置を確かめ、銘板・記録にタップ位置を残す。', seq: [{ t: '停電を確かめ、ふたを開ける', p: 'cover' }, { t: 'タップを ' + TAPS[n].n + ' へ回す', p: 'tap', st: { tap: n }, d: 0.8 }, { t: '受電すると二次は約' + f1(v, 0) + 'V', p: 'lvb' }] };
  }
  function mixRun(L, q) {
    var b = L.bg !== false && !L.bcut;
    if (b) {
      q.push({ t: '高圧が二次巻線へ。B種接地線を通って大地へ電流が流れる', p: 'bgnd', s: 'ng', st: { mix: true, hv: true } }, { t: '高圧側から見ると地絡。地絡継電器が動作して切る', p: 'src', s: 'ng', st: { trip: '地絡' } });
      return { s: 'ng', t: '混触：B種接地で抑えて、受電が切れた', x: 'B種接地抵抗は、混触したときの低圧側の対地電圧が原則150V以下（すぐ遮断できれば300V・600V）になる値にする。ここで地絡継電器が動くかは、地絡電流の大きさと整定による。', hz: '受電を止めた原因を調べずに再送電しない。', seq: q };
    }
    q.push({ t: '低圧側が高圧に近い電位になる。大地へ流れる道がない', p: 'lvb', s: 'ng', st: { mix: true, hv: true } }, { t: '地絡電流が小さく、継電器が動かないことがある', p: 'src', s: 'ng' });
    return { s: 'ng', t: '混触：低圧側に高い電圧がかかったまま', x: 'B種接地線が' + (L.bcut ? '切れている' : '外してある') + 'ので、低圧の配線・機器に高圧に近い対地電圧がかかる。210V用の機器の絶縁が壊れ、触れた人が感電するおそれ。', hz: 'B種接地線の点検（接地抵抗の測定）と、測定後にもどすことが大事。', seq: q };
  }

  /* ================= 順番に見る ================= */
  var base = { hv: false, load: 0, tap: 1, vin: 6600, bg: true, oil: 1 };
  var scenarios = [
    { name: '負荷をつなぐ', steps: [
      { t: '停電している', x: '一次にも二次にも電圧はない。', s: 'ok', st: { hv: false, load: 0 } },
      { t: '受電する（無負荷）', x: '一次巻線に小さな励磁電流が流れ、鉄心に磁束が回る（青い破線）。磁束が二次巻線を貫いて210Vが生まれる。負荷がないので二次電流は流れない。', s: 'ok', st: { hv: true } },
      { t: '負荷100%：二次 約275A', x: '二次電流 100kVA÷(√3×210V)≒274.9A。二次の起磁力を打ち消すよう一次電流が流れ、274.9×210÷6600≒8.75A。鉄心の磁束の大きさは、ほぼ変わらない。', s: 'ok', st: { load: 100 }, hz: '励磁電流と損失は含まない計算。粒の速さは電流の大きさを正確には表さない。' }
    ] },
    { name: 'タップを切り換える', steps: [
      { t: '受電電圧が 6,450V に下がっている', x: 'タップ R6600 のままだと、二次は 210V×6450÷6600 ≒ 205V。', s: 'warn', st: { hv: true, load: 0, vin: 6450, tap: 1 } },
      { t: '停電・検電・接地してから F6450 へ', x: 'タップは一次の使う巻数を切り換える。F6450 は、一次が6,450Vのとき二次が210Vになる位置。', s: 'warn', st: { hv: false, tap: 2 }, hz: '無電圧タップなので、必ず停電して切り換える。標準品は内部で切り換えるので、ふたを開ける作業になる。手順はメーカーの取扱説明書に従う。' },
      { t: '受電すると、二次は 210V にもどる', x: '210V×6450÷6450＝210V。受電電圧が 6,600V にもどると 210×6600÷6450 ≒ 215V（約2.3%高い）。', s: 'ok', st: { hv: true } }
    ] },
    { name: '絶縁抵抗を測る', steps: [
      { t: '停電・検電・接地', x: '受電を止め、高圧側を検電して接地する。', s: 'ok', st: { hv: false, bg: true } },
      { t: 'B種接地線を外す', x: 'つないだままだと、低圧側と大地の間はB種接地線でつながっていて 0MΩ付近になる。', s: 'warn', st: { bg: false } },
      { t: '高圧側・低圧側・高低圧間を測る', x: '測ったあとは接地して放電する。判定値と測る電圧は社内基準による。', s: 'ok', st: {} },
      { t: 'B種接地線をもどしてから受電', x: '外したまま送電すると、混触したときに低圧側を守れない。', s: 'ok', st: { bg: true, hv: true } }
    ] }
  ];
  function stateList(st) { var L = { vin: st.vin || 6600, tap: Math.round(st.tap === undefined ? 1 : st.tap), load: st.load || 0 }, on = st.hv; return [['受電', on ? L.vin + 'V' : '停電', false], ['タップ', TAPS[L.tap].n, L.tap !== 1], ['二次電圧', on ? '約' + f1(v2(L), 0) + 'V' : '0V', false], ['一次電流', on ? (L.load ? '約' + f1(i1(L), 2) + 'A' : '励磁電流だけ') : '0A', false], ['二次電流', on ? '約' + f1(i2(L), 0) + 'A' : '0A', false], ['B種接地', st.bg === false ? '外してある' : '接続', st.bg === false]]; }
  function svgUpdate(svg, st) {
    var q = function (id) { return svg.querySelector('#' + id); }, ti = Math.round(st.tap === undefined ? 1 : st.tap), on = st.hv && !st.trip, L = { vin: st.vin || 6600, tap: ti, load: LOADS[lvl(st)] };
    TAPS.forEach(function (t, k) { var e = q('tr-tap-' + t.n); if (e) e.setAttribute('fill', k === ti ? '#c0392b' : '#fff'); });
    var arm = q('tr-arm'); if (arm) arm.setAttribute('y2', String(94 + ti * 18));
    var f = q('tr-flux'); if (f) f.style.display = on ? '' : 'none';
    var ld = q('tr-load'); if (ld) ld.style.display = on && L.load ? '' : 'none';
    var t = q('tr-v2'); if (t) t.textContent = on ? '約' + f1(v2(L), 0) + 'V' : '0V';
    var a = q('tr-i'); if (a) a.textContent = on ? (L.load ? '一次 約' + f1(i1(L), 2) + 'A ／ 二次 約' + f1(i2(L), 0) + 'A（負荷' + L.load + '%）' : '無負荷：一次は励磁電流だけ') : '停電';
    var v1 = q('tr-v1'); if (v1) v1.textContent = on ? '一次 ' + L.vin + 'V' : '一次 停電';
    var b = q('tr-bx'); if (b) b.style.display = st.bg === false || st.bcut ? '' : 'none';
    var mx = q('tr-mix'); if (mx) mx.style.display = st.mix ? '' : 'none';
  }
  var M = {
    title: '油入変圧器', parts: parts,
    partOrder: ['hvcov', 'hvb', 'lvb', 'bgnd', 'gnd', 'tank', 'cover', 'lug', 'plate', 'therm', 'oilg', 'relief', 'drain', 'base', 'oil', 'core', 'clamp', 'clug', 'hvw', 'lvw', 'tap', 'feed', 'src', 'load', 'meg'],
    initial: base, build: build, tint: tint, labels: labels, explode: explode, ops: ops, scenarios: scenarios, stateList: stateList, svg: '#trWire', svgUpdate: svgUpdate,
    view: { yaw: -0.6, pitch: 0.25 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.08 }, side: { label: '横', yaw: -1.57, pitch: 0.08 }, top: { label: '上', yaw: -0.2, pitch: 1.2 }, tap: { label: 'タップ切換器', yaw: 0.6, pitch: 0.75, zoom: 2.6, target: TC, mode: 'int' }, cut: { label: '巻線の断面', yaw: 0, pitch: 0.15, zoom: 1.6, target: [0, YC, 0], mode: 'int', cut: true } },
    modeView: { op: { yaw: -0.55, pitch: 0.22 }, exp: { yaw: -0.75, pitch: 0.25 } },
    banner: { ext: ['参考：日立 トップランナー油入変圧器 100kVA', '!外形は寸法比だけ合わせた概形・温度計・油面計・放圧装置の有無は未確認'], int: ['!中は模式：鉄心・巻線の形と配置、結線は資料で未確認'], op: ['!電流・電圧は100kVA定格からの計算（励磁電流・損失・電圧降下を除く）', '!粒の数と速さ・温度は大きさを表さない'], wire: [] }
  };
  if (typeof window !== 'undefined') { window.HV_MODELS = window.HV_MODELS || {}; window.HV_MODELS.tr = M; }
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})();
