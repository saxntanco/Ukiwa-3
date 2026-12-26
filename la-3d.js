/* 避雷器（参考：音羽電機 GL-B6G 直列ギャップ付・磁器がいし形・一般用）
   資料で確かめたこと（音羽電機 高圧用避雷器 選定表）：直列ギャップ付 磁器がいし形 一般用、公称電圧6.6kV・定格電圧8.4kV、
   公称放電電流2.5kA、規格JEC-2374、「高性能素子を使用した非直線抵抗性により続流が流れない」。
   外形は音羽電機 総合カタログ 2024-2025 p.136 の外形寸法図（GL-B6G-T 電線直付タイプ）に合わせた：全高250・碍管φ72、
   上に黒い安全キャップ（中に線路側端子）、碍管のひだ7枚、下寄りに支持バンド、いちばん下に接地側端子、質量約1.5kg。
   中の並びは同カタログ p.135「6kV系統用の配電用避雷器の代表的な構造例（直列ギャップ付）」のとおり：上にギャップ、下に酸化亜鉛（ZnO）素子。
   ギャップの電極の形・数、素子の枚数は図から読み取れず模式。 1 = 100mm */
(function () {
  'use strict';
  var POR = 0x8d8f8a, CAP = 0xb4b8bb, CU = 0xc9874a;
  var Y0 = 0.25, Y1 = 1.65, YT = 2.5;   /* 碍管の下端・上端、安全キャップの上端（全高250） */
  var parts = {
    line: { name: '線路側端子（上）', role: '高圧の電線（または LA コネクタ）につなぐ端子。ふだんは系統の対地電圧がかかっている。', links: ['cap', 'gap'], ev: 'doc', note: '安全キャップの中にある。GL-B6G-T は電線直付タイプで取付可能電線はφ2.6mm〜22mm²、GL-B6G は LAコネクタ接続タイプ（カタログ p.136）。' },
    cap: { name: '安全キャップ', role: '線路側端子の充電部を覆う、黒い絶縁のキャップ。', touch: '外すと充電部が出る。停電してから触る。', links: ['line', 'housing'], ev: 'doc', note: '名前と形はカタログ p.136 の外形寸法図・写真。黒い絶縁のキャップで、線路側端子を覆う。' },
    housing: { name: '碍管（磁器がいし）', role: '中の部品を雨・汚れから守り、線路側と接地側を絶縁する。ひだで沿面距離をかせぐ。', trouble: '割れやひびから水が入ると、中が湿って絶縁が落ちる。表面の汚れも沿面放電の原因になる。', links: ['cap', 'band'], ev: 'doc', note: '碍管φ72・全高250mm（GL-B6G-T。LAコネクタ接続タイプの GL-B6G は245mm）、ひだ7枚（カタログ p.136 外形寸法図）。太さの細部は図からの読み取り。' },
    band: { name: '支持バンド', role: '本体を盤や腕金に取り付ける金具。接地側端子とは別のもの。', links: ['housing'], ev: 'doc', note: '名前と位置（碍管の下寄り）はカタログ p.136 の外形寸法図。金具の細かな形は簡略化。取付金具は別の付属品（X-5）。' },
    earth: { name: '接地側端子（下）', role: '接地線をつなぐ端子。雷のサージ電流はここから接地極へ流れる。接地線が外れていると働かない。', trouble: '接地線が外れていると、雷が来ても大地へ逃がせない。', links: ['elem', 'gnd'], ev: 'doc', note: 'いちばん下。取付可能電線はφ2.6mm〜22mm²（カタログ p.136）。' },
    gap: { name: '直列ギャップ', role: 'ふだんは空間で絶縁していて電流を通さない。サージで電圧が上がると放電して、特性要素に電流を流す。', touch: 'ふだんは切り離し、サージのときだけ放電してつながる。', trouble: 'ギャップが放電したままもどらないと、系統の電流が流れ続ける（続流）。', links: ['line', 'elem'], ev: 'doc', note: '直列ギャップ付は選定表の記載。碍管の中の上側にある並びは、カタログ p.135「代表的な構造例（直列ギャップ付）」。電極の形・数は図から読み取れず模式。' },
    elem: { name: '特性要素（酸化亜鉛 ZnO 素子）', role: '電圧が高いと抵抗が小さく、低いと大きくなる素子（非直線抵抗）。サージを流したあと、系統の電圧では電流をほとんど流さず、続流を止める。', touch: '電圧が高いときだけ、電流をよく通す。', trouble: '劣化や大きすぎる雷で壊れると、ふだんの電圧でも電流が流れ続ける。', links: ['gap', 'earth'], ev: 'doc', note: '「ZnO素子の非直線抵抗性により無続流」はカタログ p.136。ギャップの下にある並びは p.135 の構造例。素子の枚数・寸法は模式。' },
    equip: { name: '守られる機器（変圧器など）', role: '避雷器が電圧を抑えることで守られる設備。', links: ['line'], ev: 'simp', note: '場面の説明用。' },
    surge: { name: '線路と雷サージ', role: '雷でできた高い電圧の波。線路を伝わって入ってくる。', links: ['line'], ev: 'simp', note: '場面の説明用。大きさと速さは表していない。' },
    gnd: { name: '接地線・接地極', role: 'サージ電流を大地へ逃がす道。', trouble: '断線や接地抵抗の上昇があると、守られる機器にかかる電圧が高くなる。', links: ['earth'], ev: 'simp', note: '場面の説明用。' }
  };
  function Q(part, mat, x) { var o = { part: part, mat: mat }; for (var k in x || {}) o[k] = x[k]; return o; }
  function build(G, st, mode) {
    G.fix('body', function (g) {
      /* 碍管（φ72・ひだ7枚・中は空洞）。下に一段太い胴 */
      g.ins(0.235, 0.36, Y1 - Y0 - 0.16, 7, 0, (Y0 + Y1) / 2 + 0.08, 0, POR, Q('housing', 'ceramic', { shell: true, shellAlpha: 0.18, solid: true }), { bore: 0.17, tip: 0.03, span: 0.74, seg: 56 });
      g.lathe([[0.17, -0.08], [0.3, -0.08], [0.335, -0.05], [0.335, 0.04], [0.29, 0.08], [0.17, 0.08], [0.17, -0.08]], 0, Y0 + 0.08, 0, POR, Q('housing', 'ceramic', { shell: true, shellAlpha: 0.14, solid: true }), { seg: 56 });
      /* 安全キャップ（黒・絶縁） */
      g.lathe([[0.27, 0], [0.31, 0], [0.31, 0.06], [0.225, 0.24], [0.205, 0.3], [0.2, YT - Y1 - 0.05], [0.16, YT - Y1], [0.07, YT - Y1], [0.07, YT - Y1 - 0.05], [0.15, YT - Y1 - 0.06], [0.165, 0.28], [0.27, 0]], 0, Y1, 0, 0x2a2c30, Q('cap', 'epoxy', { shell: true, shellAlpha: 0.2, solid: true }), { seg: 48 });
      /* 線路側端子（キャップの中） */
      var L = { cond: 'line', layer: 'int' };
      g.cyl(0.16, 0.06, 0, Y1 + 0.03, 0, 0xb8b8b4, 'y', Q('line', 'silver', L)); g.cyl(0.06, 0.5, 0, Y1 + 0.3, 0, 0xc9874a, 'y', Q('line', 'cu', L)); g.cyl(0.11, 0.07, 0, Y1 + 0.42, 0, 0xb8b8b4, 'y', Q('line', 'silver', L), { seg: 6 }); g.cyl(0.13, 0.03, 0, Y1 + 0.35, 0, 0xb8b8b4, 'y', Q('line', 'silver', L));
      /* 接地側端子 */
      g.cyl(0.2, 0.05, 0, Y0 - 0.02, 0, 0xb8b8b4, 'y', Q('earth', 'silver', { cond: 'earth' })); g.cyl(0.065, 0.26, 0, Y0 - 0.15, 0, 0xb8b8b4, 'y', Q('earth', 'silver', { cond: 'earth' })); g.cyl(0.12, 0.05, 0, Y0 - 0.12, 0, 0xb8b8b4, 'y', Q('earth', 'silver', { cond: 'earth' }), { seg: 6 }); g.cyl(0.12, 0.05, 0, Y0 - 0.22, 0, 0xb8b8b4, 'y', Q('earth', 'silver', { cond: 'earth' }), { seg: 6 });
      /* 支持バンド */
      g.lathe([[0.24, -0.07], [0.29, -0.07], [0.29, 0.07], [0.24, 0.07], [0.24, -0.07]], 0, 0.56, 0, 0x8d9296, Q('band', 'zinc'), { seg: 48 });
      [-0.05, 0.05].forEach(function (x) { g.plate({ b: [0.42, 0.56, 0.36, 0.14, 0.02] }, [{ c: [0.52, 0.56], r: 0.035 }], 0.03, x, 0, 0, 0x8d9296, Q('band', 'zinc'), { axis: 'x' }); [0.34].forEach(function (z) { g.box(0.03, 0.14, 0.16, x * 0.7, 0.56, z, 0x8d9296, Q('band', 'zinc'), 0.006); }); }); g.cyl(0.026, 0.24, 0, 0.56, 0.37, 0xb8bcc0, 'x', Q('band', 'silver')); g.bolt(0.05, 0.06, 0.08, 0.56, 0.37, 'x', Q('band', 'silver')); g.bolt(0.05, 0.06, -0.08, 0.56, 0.37, '-x', Q('band', 'silver'));
      /* 中：上にギャップ、下に酸化亜鉛（ZnO）素子（代表的な構造例の並び） */
      var I = { layer: 'int' };
      g.cyl(0.03, 0.26, 0, Y1 - 0.1, 0, CU, 'y', Q('gap', 'cu', { layer: 'int', cond: 'line' }));
      [[Y1 - 0.25, -1], [Y1 - 0.4, 1]].forEach(function (q, k) { g.lathe(q[1] < 0 ? [[0, -0.05], [0.06, -0.05], [0.13, -0.015], [0.15, 0.01], [0.14, 0.03], [0, 0.03]] : [[0, -0.03], [0.14, -0.03], [0.15, -0.01], [0.13, 0.015], [0.06, 0.05], [0, 0.05]], 0, q[0], 0, 0xb8743f, Q('gap', 'cu', k ? I : { layer: 'int', cond: 'line' })); });
      g.lathe([[0.145, -0.16], [0.165, -0.16], [0.165, 0.16], [0.145, 0.16], [0.145, -0.16]], 0, Y1 - 0.325, 0, 0xe9e9e4, Q('gap', 'ceramic', { layer: 'int', shell: true, shellAlpha: 0.12, solid: true }));
      for (var e = 0; e < 3; e++) { g.cyl(0.142, 0.13, 0, 0.9 - e * 0.155, 0, 0x4d5358, 'y', Q('elem', 'ceramic', { layer: 'int', el: 1 })); g.cyl(0.13, 0.02, 0, 0.9 - e * 0.155 + 0.077, 0, 0xb8b8b4, 'y', Q('elem', 'silver', I)); }
      g.spring([0, 0.99, 0], [0, Y1 - 0.43, 0], 0.08, 4.5, 0.014, 0x8d9296, Q('elem', 'steel', I));
      g.cyl(0.13, 0.03, 0, 0.5, 0, 0xb8b8b4, 'y', Q('elem', 'silver', I)); g.cyl(0.04, 0.24, 0, 0.36, 0, 0xb8b8b4, 'y', Q('elem', 'silver', I));
    });
    if (st.bad && mode !== 'ext') G.cyl(0.146, 0.1, 0, 0.745, 0, 0x2a1a14, 'y', Q('elem', 'paper', { layer: 'int' }));
    /* 放電の光（ギャップ） */
    if (st.spark > 0.02) [0, 1].forEach(function (k) { var w = []; for (var j = 0; j <= 5; j++) w.push([Math.sin(j * 2 + k * 2.4) * 0.07, Y1 - 0.29 - j * 0.013, Math.cos(j * 1.6 + k) * 0.07]); G.tube(w, 0.012 + 0.02 * st.spark, 0xb38cff, { part: 'gap', layer: 'int', nopick: true }, { n: 3, sides: 6 }); });
    /* 線路と接地（場面） */
    if (mode === 'op') {
      G.tube([[0, YT - 0.1, 0], [0, YT + 0.22, 0], [-0.5, YT + 0.42, 0], [-1.3, YT + 0.42, 0], [-2.2, YT + 0.42, 0]], 0.05, 0x33383d, Q('line', 'cable', { cond: 'line', noex: true }), { sides: 10 });
      if (!st.nognd) G.tube([[0, Y0 - 0.26, 0], [0.12, Y0 - 0.5, 0], [0.75, -0.75, 0], [0.9, -1.4, 0]], 0.045, 0x3b8a2b, Q('gnd', 'cable', { noex: true }), { sides: 10 }); else { G.tube([[0, Y0 - 0.26, 0], [0.05, Y0 - 0.42, 0]], 0.045, 0x3b8a2b, Q('gnd', 'cable', { noex: true })); G.tube([[0.5, -0.45, 0.1], [0.75, -0.75, 0], [0.9, -1.4, 0]], 0.045, 0x3b8a2b, Q('gnd', 'cable', { noex: true }), { sides: 10 }); }
      G.box(0.7, 0.05, 0.7, 0.9, -1.45, 0, 0x8a6a4a, Q('gnd', 'paper', { noex: true })); G.cyl(0.03, 0.5, 0.9, -1.6, 0, CU, 'y', Q('gnd', 'cu', { noex: true }));
    }
    if (mode === 'op' && st.scene) {
      G.tagbox(1.05, 0.95, 0.7, -2.2, 0.2, 0, st.hurt ? ['変圧器', '絶縁破壊'] : ['変圧器', 'など'], 'equip', st.hurt ? 0xd9685a : 0xb9c8cf); G.ins(0.1, 0.18, 0.42, 3, -2.2, 0.88, 0, 0xe9e9e4, Q('equip', 'ceramic'));
      G.tube([[-1.9, YT + 0.42, 0], [-2.2, YT + 0.3, 0], [-2.2, 1.6, 0], [-2.2, 1.05, 0]], 0.045, 0x33383d, Q('equip', 'cable', { cond: 'line' }), { sides: 8 });
      if (st.hurt > 0.3) G.tube([[-1.75, 0.9, 0.36], [-1.95, 0.6, 0.42], [-1.7, 0.35, 0.4], [-1.85, 0.0, 0.42], [-1.7, -0.27, 0.36]], 0.03, 0xb38cff, { part: 'equip', nopick: true }, { n: 3, sides: 6 });
      if (st.wave > 0.01 && st.wave < 0.99) { var X = -3.2 + 3.2 * st.wave; G.at(X, YT + 0.42, 0, function () { G.cyl(0.13 + 0.05 * Math.sin(st.wave * 60), 0.5, 0, 0, 0, 0xff5a3a, 'x', { part: 'surge', mat: 'glow', emit: 2.6 }); }); }
      G.tube([[-3.3, YT + 0.42, 0], [-2.1, YT + 0.42, 0]], 0.05, 0x33383d, Q('surge', 'cable', { cond: 'line' }), { smooth: false });
    }
    var dn = [[0, 0.95, 0], [0, Y0, 0], [0, Y0 - 0.25, 0], [0.12, Y0 - 0.5, 0], [0.75, -0.75, 0], [0.9, -1.4, 0]];
    if (mode === 'op' && st.surge > 0.02 && st.spark > 0.02) G.flow([[-2.2, YT + 0.42, 0], [-1.2, YT + 0.42, 0], [0, YT + 0.22, 0], [0, Y1 + 0.5, 0], [0, Y1 - 0.3, 0]].concat(dn), { col: 'bad', speed: 1.6, m: { part: 'elem', layer: 'int' } });
    else if (mode === 'op' && st.follow) G.flow([[-2.2, YT + 0.42, 0], [-1.2, YT + 0.42, 0], [0, YT + 0.22, 0], [0, Y1 + 0.5, 0], [0, Y1 - 0.3, 0]].concat(dn), { col: 'bad', speed: 0.6, m: { part: 'elem', layer: 'int' } });
  }
  function tint(m, st, mode) {
    if (mode === 'ext' || !m.cond) return null;
    if (m.cond === 'line' && st.live && st.surge > 0.02 && st.spark > 0.5) return { c: [240, 153, 123], k: 0.75 };
    if (m.cond === 'line' && st.live) return st.surge > 0.02 ? { c: [226, 75, 74], k: 0.65 } : { c: [240, 153, 123], k: 0.55 };
    return null;
  }
  var labels = [
    { part: 'cap', t: '安全キャップ（中に線路側端子）', p: [0.3, YT - 0.2, 0.2] },
    { part: 'housing', t: '碍管（磁器）', p: [0.5, 1.2, 0.2], layer: 'ext-only' },
    { part: 'band', t: '支持バンド', p: [0.3, 0.56, -0.8] },
    { part: 'earth', t: '接地側端子', p: [0.35, Y0 - 0.2, 0.2] },
    { part: 'gap', t: '直列ギャップ', p: [0.55, Y1 - 0.3, 0.2], layer: 'int' },
    { part: 'elem', t: '特性要素（ZnO素子）', p: [0.6, 0.7, 0.2], layer: 'int' },
    { part: 'gnd', t: '接地極へ', p: [1.3, -1.45, 0], layer: 'int' },
    { t: '雷サージ', p: [-1.5, YT + 0.15, 0], hot: true, layer: 'int', when: function (s) { return s.surge > 0.5; } },
    { t: '帰路：大地 → 系統の対地静電容量などを通って戻る（図の外）', p: [-0.6, -1.75, 0], layer: 'int', when: function (s) { return s.spark > 0.5; } }
  ];
  var base = { live: true, surge: 0, spark: 0 };
  var scenarios = [
    { name: 'ふだん（系統の電圧だけ）', steps: [
      { t: 'ふだん：電流は流れない', x: '線路側端子には系統の対地電圧がかかっている（オレンジ）。直列ギャップが空間で絶縁していて、避雷器を通る電流はない。', s: 'ok', st: { live: true, surge: 0, spark: 0 } }
    ] },
    { name: '雷サージが来たとき', steps: [
      { t: '雷サージが線路を伝わってくる', x: '線路側端子の電圧が、ふだんよりはるかに高くなる（赤）。まだギャップは放電していない。', s: 'warn', st: { live: true, surge: 1, spark: 0 } },
      { t: '直列ギャップが放電し、特性要素に電流が流れる', x: '電圧が高いと特性要素の抵抗が小さくなり、サージ電流（赤い粒）が線路側端子 → ギャップ → 特性要素 → 接地側端子 → 接地極へ流れる。端子間の電圧は低く抑えられる（制限電圧）。', s: 'ng', st: { spark: 1 }, hz: '接地線が外れていたり、接地抵抗が大きかったりすると、サージを逃がせない。' },
      { t: 'サージが過ぎると、続流が止まる', x: '系統の電圧に戻ると、特性要素の抵抗が大きくなり、電流はほとんど流れない。ギャップの放電も消えて、ふだんの状態に戻る。', s: 'ok', st: { surge: 0, spark: 0 } }
    ] }
  ];
  /* ---------- いじる ---------- */
  var ops = {
    init: { scene: true, live: true, surge: 0, spark: 0, wave: 0, nognd: false, bad: false, hurt: 0, follow: false, n: 0 },
    hello: '雷サージを入れてください', about: '避雷器があると、機器にかかる電圧がどう変わるか。接地線を外したときも試せます。',
    tries: [{ t: '雷サージが来た', ops: ['surge'] }, { t: '接地線が外れていたら？', ops: ['gnd', 'surge'] }, { t: '素子がこわれていたら？', ops: ['bad', 'surge'] }],
    read: function (s) { return [['線路の電圧', s.surge > 0.5 ? (s.spark > 0.5 ? '制限電圧に抑えられた' : 'サージ（高い）') : s.live ? 'ふだんの対地電圧' : '停電', s.surge > 0.5 && s.spark < 0.5 ? 'on' : ''], ['直列ギャップ', s.spark > 0.5 || s.follow ? '放電' : '絶縁', s.follow ? 'on' : ''], ['大地へ流れる電流', s.spark > 0.5 ? 'サージ電流' : s.follow ? '続流' : 'なし', s.spark > 0.5 ? 'warn' : s.follow ? 'on' : ''], ['接地線', s.nognd ? '外れ' : '接続', s.nognd ? 'on' : 'good'], ['ZnO素子', s.bad ? '劣化' : '正常', s.bad ? 'on' : ''], ['機器', s.hurt > 0.5 ? '絶縁破壊' : '無事', s.hurt > 0.5 ? 'on' : 'good']]; },
    list: [
      { id: 'surge', g: '雷を入れる', t: '雷サージを入れる', tag: '⚡ 雷サージ', part: 'surge', at: [-2.8, YT + 0.42, 0], do: function (L) {
        if (!L.live) return { t: 'いまは停電中', x: '停電していても雷サージは来る。模型では、送電してから試す。', seq: [] };
        if (L.follow || L.hurt) return { s: 'warn', t: '先に、こわれた所を直す', x: '', seq: [] };
        var a = [{ t: '雷サージが線路を伝わってくる', p: 'surge', s: 'warn', st: { wave: 1 }, d: 1.5, w: 1.5 }, { t: '線路の電圧が、ふだんよりはるかに高くなる', p: 'line', s: 'ng', st: { surge: 1, wave: 0 }, d: 0.1 }];
        if (L.nognd) return { s: 'ng', t: '機器が絶縁破壊した', x: 'ギャップが放電しようとしても、接地線が外れているので電流の行き先がない。電圧が下がらず、守るはずの機器の絶縁が破れた。', hz: '点検では、避雷器の接地線の断線・端子のゆるみと、接地抵抗を確かめる。', seq: a.concat([{ t: '接地線がないので、電流を大地へ流せない', p: 'gnd', s: 'ng', w: 1.4 }, { t: '高い電圧がそのまま機器にかかり、絶縁が破れる', p: 'equip', s: 'ng', st: { hurt: 1 }, d: 0.2, w: 1.6 }, { st: { surge: 0 }, w: 0 }]) };
        a.push({ t: '直列ギャップが放電し、素子にサージ電流が流れる', p: 'gap', st: { spark: 1 }, d: 0.15, w: 1.6 }, { t: '電圧が高いと素子の抵抗が下がり、端子の電圧は低く抑えられる', p: 'elem', w: 2 });
        if (L.bad) return { s: 'ng', t: 'サージのあとも、電流が止まらない（続流）', x: '素子がこわれていて、系統の電圧にもどっても抵抗が上がらない。地絡したのと同じ状態が続き、保護継電器が動くか、避雷器が破損する。', hz: '「避雷器を交換する」か「停電させる」。', seq: a.concat([{ t: 'サージは過ぎたのに、素子の抵抗がもどらない', p: 'elem', s: 'ng', st: { surge: 0, spark: 0, follow: true } }]) };
        return { t: '機器を守れた', x: 'サージ電流は、線路側端子 → ギャップ → 素子 → 接地側端子 → 接地極へ流れた。機器にかかる電圧は制限電圧まで抑えられる。サージが過ぎると素子の抵抗が上がり、電流は止まる。', seq: a.concat([{ t: 'サージが過ぎる。素子の抵抗が上がり、電流が止まる', p: 'elem', st: { surge: 0, spark: 0, n: L.n + 1 } }]) };
      } },
      { id: 'live', g: '雷を入れる', t: function (L) { return L.live ? '停電させる' : '送電する'; }, part: 'line', do: function (L) { return { t: L.live ? '停電した' : '送電した', x: L.live ? '続流も止まる。避雷器の点検・交換は、停電・検電・接地のあと。' : (L.bad && L.follow ? '' : 'ふだんは、直列ギャップが絶縁しているので、避雷器に電流は流れない。'), seq: [{ t: L.live ? '電源が切れる' : '系統の対地電圧がかかる', p: 'line', st: { live: !L.live, follow: false } }] }; } },
      { id: 'fix', g: '雷を入れる', t: 'こわれた機器を直す', show: function (L) { return L.hurt; }, part: 'equip', do: function () { return { t: '機器を交換した', x: '原因（接地線など）も直しておかないと、次の雷でまたこわれる。', seq: [{ t: '機器を交換する', p: 'equip', st: { hurt: 0 } }] }; } },
      { id: 'gnd', g: 'わざと故障させる', bad: true, t: function (L) { return L.nognd ? '接地線をつなぐ' : '接地線を外す'; }, on: function (L) { return L.nognd; }, tag: '接地線', at: [0.45, -0.4, 0], part: 'gnd', do: function (L) { return L.nognd ? { t: '接地線がつながった', x: 'LA の接地は、雷を逃がすための大事な道。', seq: [{ t: '接地線をつなぐ', p: 'gnd', st: { nognd: false } }] } : { s: 'warn', t: 'ふだんは、何も変わらない', x: '外れていても停電もせず、警報も出ない。雷が来たときに初めて困る。', seq: [{ t: '接地側端子から接地線が外れる', p: 'gnd', s: 'warn', st: { nognd: true, follow: false } }] }; } },
      { id: 'bad', g: 'わざと故障させる', bad: true, t: function (L) { return L.bad ? '避雷器を交換する' : 'ZnO素子を劣化させる'; }, on: function (L) { return L.bad; }, part: 'elem', do: function (L) { return L.bad ? { t: '避雷器を交換した', x: '分解して直すものではないので、本体ごと交換する。', seq: [{ t: '新しい避雷器にする', p: 'housing', st: { bad: false, follow: false } }] } : { s: 'warn', t: '外からは見えない', x: 'ふだんはギャップが絶縁しているので、すぐには気づけない。絶縁抵抗測定や外観（ひび・放電のあと）で確かめる。', seq: [{ t: '大きな雷や湿気で、素子が傷む', p: 'elem', s: 'warn', st: { bad: true } }] }; } }
    ]
  };
  function explode(part, m, c) { return { cap: [0, 1.9, 0], line: [0, 1.15, 0], gap: [0, 0.55, 0.0], housing: [0, 0, -1.3], elem: [0, -0.1, 0], band: [0, -0.1, 1.1], earth: [0, -0.75, 0] }[part] || [0, 0, 0]; }

  function stateList(st) { return [['線路の電圧', st.surge > 0.5 ? 'サージ（高い）' : (st.live ? 'ふだんの対地電圧' : 'なし'), st.surge > 0.5], ['直列ギャップ', st.spark > 0.5 ? '放電' : '絶縁', st.spark > 0.5], ['大地へ流れる電流', st.spark > 0.5 ? 'サージ電流' : 'なし', st.spark > 0.5]]; }
  function svgUpdate(svg, st) {
    var a = svg.querySelector('#la-spark'); if (a) a.style.display = st.spark > 0.5 ? '' : 'none';
    var f = svg.querySelector('#la-flow'); if (f) f.style.display = st.spark > 0.5 ? '' : 'none';
    var s = svg.querySelector('#la-surge'); if (s) s.style.display = st.surge > 0.5 ? '' : 'none';
  }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.la = {
    title: '避雷器 LA', parts: parts, partOrder: ['cap', 'line', 'housing', 'band', 'earth', 'gap', 'elem', 'gnd', 'equip', 'surge'],
    ops: ops, explode: explode, initial: base, build: build, tint: tint, labels: labels, scenarios: scenarios, stateList: stateList, svg: '#laWire', svgUpdate: svgUpdate,
    view: { yaw: -0.5, pitch: 0.2 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.05, zoom: 0.78, target: [0, 1.15, 0] }, top: { label: '上', yaw: 0, pitch: 1.3, zoom: 0.78, target: [0, 1.15, 0] } },
    modeView: { op: { yaw: -0.25, pitch: 0.12 }, exp: { yaw: -0.7, pitch: 0.12 }, int: { yaw: -0.4, pitch: 0.12, zoom: 0.88 } },
    banner: { ext: ['参考：音羽電機 GL-B6G（直列ギャップ付）', '外形はカタログの外形寸法図（全高250・φ72）に合わせた'], int: ['上にギャップ・下にZnO素子の並びは、カタログの構造例のとおり', '!電極の形・素子の枚数は模式'], op: ['!中は模式・時間と電流の大きさは表していない'], wire: [] }
  };
})();
