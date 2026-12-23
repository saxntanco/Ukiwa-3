/* 避雷器（参考：音羽電機 GL-B6G-T 6.6kV配電用避雷器・一般用・電線直付タイプ）
   資料で確かめたこと
   ・音羽電機「高圧用避雷器」製品一覧・選定表（2026年10月27日、12月23日に再確認）：GL-B6G-T・GL-B6G は 公称電圧6.6kV・定格電圧8.4kV・
     公称放電電流2.5kA・直列ギャップ付・磁器がいし形・一般用（汚損区分0.06mg/cm²）。選定表の規格欄は「JEC-2374」。
     製品説明「高性能素子を使用した非直線抵抗性により続流が流れない」。規格の正式名称と、直列ギャップ付の製品への適用のしかたは、
     規格本文を見ていないので確かめていない
   ・音羽電機 総合カタログ 2024-2025 p.136 の外形寸法図（GL-B6G-T 電線直付タイプ）：全高250・碍管φ72、上に黒い安全キャップ（中に線路側端子）、
     碍管のひだ7枚、下寄りに支持バンド、いちばん下に接地側端子、取付可能電線 φ2.6mm〜22mm²、質量約1.5kg。
     LAコネクタ接続タイプの GL-B6G は全高245（2026年11月12日に画像で読み取り）。このモデルは GL-B6G-T に合わせた
   ・同カタログ p.135「6kV系統用の配電用避雷器の代表的な構造例（直列ギャップ付）」：上にギャップ、下に酸化亜鉛（ZnO）素子。代表図で、
     GL-B6G-T そのものの断面図ではない
   ギャップの電極の形・数、素子の枚数、押えばねなど中の細部は模式。切り離し装置（アレスタ断路器）が付くかは、確かめた資料に記述がなく描いていない。
   1 = 100mm。時間と電流の大きさは表さない */
(function () {
  'use strict';
  var POR = 0x8d8f8a, CAP = 0x2a2c30, CU = 0xc9874a, SV = 0xc9cacc;
  var Y0 = 0.25, Y1 = 1.65, YT = 2.5, YL = 3.3, XD = -1.5, XE = 3.4;
  var parts = {
    cap: { name: '安全キャップ', role: '線路側端子の充電部を覆う、黒い絶縁のキャップ。電線はキャップの中で線路側端子に締め付ける。', links: ['line', 'housing', 'wire'], ev: 'doc', note: '名前と形はカタログ p.136 の外形寸法図・写真。' },
    line: { name: '線路側端子（上）', role: '高圧の電線をつなぐ端子。ふだんは系統の対地電圧（6.6kV÷√3≒3.8kV）がかかっている。', touch: '停電・検電・接地してから触る。', links: ['cap', 'gap', 'wire'], ev: 'doc', note: '安全キャップの中。GL-B6G-T は電線直付タイプで取付可能電線はφ2.6mm〜22mm²（カタログ p.136）。対地電圧は 6.6kV÷√3 の計算。' },
    wire: { name: '高圧の電線（線路側）', role: '避雷器を守りたい機器の近くの高圧の線につなぐ。雷サージはこの線を伝わってくる。', links: ['line', 'ds', 'eqp'], ev: 'simp', note: '場面の説明用。' },
    housing: { name: '碍管（磁器がいし）', role: '中の部品を雨・汚れから守り、線路側と接地側を絶縁する。ひだで沿面距離をかせぐ。', trouble: 'ひび・欠けがあると、湿気が入って中が劣化したり、表面を電流が走ったりする。', links: ['cap', 'band', 'gap', 'elem'], ev: 'doc', note: '碍管φ72・全高250mm（GL-B6G-T）、ひだ7枚（カタログ p.136 外形寸法図）。汚損区分は一般用0.06mg/cm²（選定表）。太さの細部は図からの読み取り。' },
    band: { name: '支持バンド', role: '本体を腕金や架台に取り付ける金具。接地側端子とは別のもの。', links: ['housing', 'earth'], ev: 'doc', note: '名前と位置（碍管の下寄り）はカタログ p.136 の外形寸法図。金具の細かな形は簡略化。' },
    earth: { name: '接地側端子（下）', role: '接地線をつなぐ端子。雷のサージ電流はここから接地極へ流れる。', trouble: '接地線が外れていると、サージを逃がせず、守りたい機器に高い電圧がかかる。', links: ['elem', 'gnd'], ev: 'doc', note: 'いちばん下。取付可能電線はφ2.6mm〜22mm²（カタログ p.136）。' },
    gap: { name: '直列ギャップ', role: 'ふだんは空間で絶縁していて電流を通さない。サージで電圧が上がると放電して、特性要素に電流を流す。電流が止まると絶縁にもどる。', links: ['line', 'elem'], ev: 'doc', note: '直列ギャップ付は選定表。碍管の中の上側にある並びは、カタログ p.135「代表的な構造例（直列ギャップ付）」。電極の形・数は図から読み取れず模式。' },
    elem: { name: '特性要素（酸化亜鉛 ZnO 素子）', role: '電圧が高いと抵抗が小さく、低いと大きくなる素子（非直線抵抗）。サージを流したあと、系統の電圧では電流をほとんど流さず、続流を止める。', trouble: '劣化すると、系統の電圧でも電流が流れ、サージのあとに続流が止まらなくなるおそれ。', links: ['gap', 'earth'], ev: 'doc', note: '「ZnO素子の非直線抵抗性により無続流」はカタログ p.136、選定表の製品説明。ギャップの下にある並びは p.135 の構造例。素子の枚数・寸法は模式。劣化のしかたは一般的な説明。' },
    gnd: { name: '接地線・接地極', role: 'サージ電流を大地へ逃がす道。接地抵抗が小さいほど、避雷器の接地側の電位が上がりにくい。', trouble: '外れ・断線・腐食があると、避雷器は働かない。', links: ['earth'], ev: 'simp', note: '場面の説明用。接地工事の種類と接地抵抗の値は、電気設備の技術基準の解釈（第37条：避雷器の接地）で確かめる。' },
    ds: { name: '断路器（避雷器を切り離す）', role: '耐圧試験や点検のとき、避雷器を高圧の線から切り離す。', touch: 'ふだん避雷器に流れる電流はほぼ0なので、断路器で切り離せる。', links: ['wire', 'line'], ev: 'simp', note: '場面の説明用。専用の断路器を置くか、線を外して切り離すかは設備による。' },
    eqp: { name: '守る機器（変圧器など）', role: '避雷器が電圧を抑えることで、雷サージから絶縁を守られる機器。', trouble: '避雷器が働かないと、サージで絶縁が破壊される。', links: ['wire'], ev: 'simp', note: '場面の説明用。' },
    tester: { name: '耐圧試験器', role: '受電設備の竣工時などに、高圧の回路へ試験電圧（6.6kV系統なら交流10,350V）を10分間かける。', links: ['ds', 'wire'], ev: 'simp', note: '場面の説明用。試験電圧 10,350V は最大使用電圧6.9kV×1.5。手順は社内基準・作業責任者の指示に従う。' },
    meg: { name: '絶縁抵抗計（メガ）', role: '直流の電圧をかけて、線路側端子と接地側端子のあいだの絶縁抵抗を測る。', links: ['line', 'earth'], ev: 'simp', note: '場面の説明用。測定電圧・判定値は社内基準に従う。' }
  };
  function P(part, mat, x) { var o = { part: part }; if (mat) o.mat = mat; for (var k in x || {}) o[k] = x[k]; return o; }

  function build(G, st, mode) {
    var op = mode === 'op';
    G.fix('body', function (g) {
      g.cyl(0.24, Y1 - Y0, 0, (Y0 + Y1) / 2, 0, POR, 'y', P('housing', 'ceramic', { shell: true, shellAlpha: 0.16, solid: true }), { seg: 28 });
      for (var i = 0; i < 7; i++) g.lathe([[0.22, -0.03], [0.36, -0.012], [0.365, 0.0], [0.33, 0.02], [0.22, 0.035]], 0, 0.82 + i * 0.125, 0, POR, P('housing', 'ceramic', { shell: true, shellAlpha: 0.12 }), { seg: 32 });
      g.cyl(0.33, 0.14, 0, Y0 + 0.07, 0, POR, 'y', P('housing', 'ceramic', { shell: true, shellAlpha: 0.12, solid: true }), { seg: 30 });
      g.lathe([[0, 0], [0.28, 0], [0.3, 0.04], [0.26, 0.2], [0.2, 0.26], [0.2, 0.75], [0.17, 0.82], [0, 0.85]], 0, Y1 - 0.02, 0, CAP, P('cap', 'rubber', { shell: true, shellAlpha: 0.2 }), { seg: 30 });
      g.box(0.16, 0.16, 0.2, -0.2, Y1 + 0.55, 0, CAP, P('cap', 'rubber', { shell: true, shellAlpha: 0.2 }));
      g.cyl(0.07, 0.5, 0, Y1 + 0.32, 0, SV, 'y', P('line', 'silver', { cond: 'line', layer: 'int' }));
      g.cyl(0.11, 0.06, 0, Y1 + 0.55, 0, SV, 'y', P('line', 'silver', { cond: 'line', layer: 'int' }), { seg: 6 });
      g.cyl(0.07, 0.25, 0, Y0 - 0.125, 0, SV, 'y', P('earth', 'silver', { cond: 'earth' }));
      g.cyl(0.12, 0.05, 0, Y0 - 0.17, 0, SV, 'y', P('earth', 'silver', { cond: 'earth' }), { seg: 6 });
      g.cyl(0.29, 0.14, 0, 0.56, 0, 0x8d9296, 'y', P('band', 'steel'), { seg: 26 });
      g.box(0.16, 0.14, 0.6, 0, 0.56, -0.55, 0x8d9296, P('band', 'steel')); g.bolt(0.04, 0.08, 0.1, 0.56, -0.32, 'x', P('band', 'silver'));
      /* 中：上にギャップ、下に ZnO 素子（代表的な構造例の並び） */
      g.rod([0, Y1 + 0.05, 0], [0, Y1 - 0.24, 0], 0.03, CU, P('gap', 'cu', { layer: 'int', cond: 'line' }), 6);
      g.cyl(0.15, 0.04, 0, Y1 - 0.26, 0, SV, 'y', P('gap', 'silver', { layer: 'int', cond: 'line' }));
      g.cyl(0.15, 0.04, 0, Y1 - 0.36, 0, SV, 'y', P('gap', 'silver', { layer: 'int', cond: 'g' }));
      g.rod([0, Y1 - 0.38, 0], [0, 0.97, 0], 0.03, CU, P('gap', 'cu', { layer: 'int', cond: 'g' }), 6);
      for (var e = 0; e < 3; e++) g.cyl(0.14, 0.15, 0, 0.88 - e * 0.17, 0, 0xd9a227, 'y', P('elem', 'zinc', { layer: 'int', cond: 'z' }));
      g.rod([0, 0.45, 0], [0, Y0 + 0.02, 0], 0.03, CU, P('elem', 'cu', { layer: 'int', cond: 'earth' }), 6);
    });
    if (st.deg || st.broken) for (var e = 0; e < 3; e++) G.cyl(0.143, 0.152, 0, 0.88 - e * 0.17, 0, st.broken ? 0x2a2320 : 0x8a5a2a, 'y', P('elem', 'plastic', { layer: 'int' }));
    if (st.broken) { G.tube([[0.25, 0.7, 0.1], [0.24, 1.0, 0.12], [0.26, 1.3, 0.05]], 0.012, 0x1a1a1a, P('housing', 'rubber', { nopick: true })); }
    if (st.spark > 0.02) G.tube([[0.05, Y1 - 0.27, 0.02], [-0.04, Y1 - 0.3, 0.05], [0.06, Y1 - 0.33, -0.02], [-0.02, Y1 - 0.355, 0.03]], 0.02 + 0.04 * st.spark, 0xb38cff, P('gap', 'arc', { layer: 'int', nopick: true }), { n: 4, sides: 6 });
    if (op) scene(G, st);
  }
  var LINE = [[-4.6, YL, 0], [XD - 0.5, YL, 0]], TOLA = [[XD + 0.5, YL, 0], [-0.6, YL, 0], [-0.25, YT - 0.1, 0], [-0.2, Y1 + 0.55, 0], [0, Y1 + 0.55, 0]], TOEQ = [[XD - 0.5, YL + 0.02, 0], [XD - 0.3, YL + 0.7, -0.1], [XE, YL + 0.7, -0.1], [XE, 2.4, -0.1]], GW = [[0, Y0 - 0.2, 0], [0.3, Y0 - 0.45, 0.1], [0.6, -0.9, 0.2], [0.6, -1.7, 0.2]];
  function surgePath() { return LINE.concat([[XD, YL, 0]], TOLA, [[0, Y1 + 0.3, 0], [0, Y1 - 0.3, 0], [0, 0.9, 0], [0, Y0, 0]], GW); }
  function scene(G, st) {
    G.fix('scene', function (g) {
      g.tube(LINE, 0.05, 0x2c2c2a, P('wire', 'rubber', { cond: 'line' }), { smooth: false, sides: 10 });
      g.tube(TOEQ, 0.05, 0x2c2c2a, P('wire', 'rubber', { cond: 'line' }), { smooth: false, sides: 10 });
      g.box(0.9, 0.12, 0.3, XD, YL - 0.35, 0, 0x7f8a90, P('ds', 'steel'));
      [-0.4, 0.4].forEach(function (d) { g.ins(0.06, 0.12, 0.3, 2, XD + d, YL - 0.15, 0, 0xe9e9e4, P('ds', 'ceramic')); g.box(0.12, 0.08, 0.12, XD + d, YL, 0, SV, P('ds', 'silver', { cond: d < 0 ? 'line' : 'la' })); });
      g.box(0.3, 2.0, 0.2, 0, 0.56, -1.0, 0x6f5a3c, P('band', 'paint'));
      g.box(1.6, 1.6, 1.4, XE, 1.0, -0.4, 0x5f7f8c, P('eqp', 'paint'), 0.05);
      for (var i = 0; i < 6; i++) g.box(0.06, 1.2, 0.2, XE - 0.75 + i * 0.3, 1.0, 0.36, 0x5f7f8c, P('eqp', 'paint'));
      g.ins(0.07, 0.14, 0.55, 3, XE, 2.1, -0.1, 0xe9e9e4, P('eqp', 'ceramic'));
      g.decal(1.2, 0.3, XE, 1.0, 0.304, { t: '守る機器（変圧器）', fg: '#fff', px: 70, fs: 0.7 }, P('eqp'));
      g.cyl(0.05, 1.0, 0.6, -2.2, 0.2, 0x8a6e4e, 'y', P('gnd', 'cu'));
      g.box(3.0, 0.03, 1.6, 0.6, -1.7, 0.2, 0x6b5a45, P('gnd', 'paint', { alpha: 0.35, nopick: true }));
      g.decal(1.0, 0.24, 1.4, -1.55, 0.2, { t: '接地極', fg: '#1a2a3a', px: 60, fs: 0.7, bg: '#eef2f4' }, P('gnd'));
      g.box(0.6, 0.06, 0.4, XE + 0.8, -1.7, -0.4, 0x3b6d11, P('eqp', 'cable', { alpha: 0.6 }));
    });
    /* 断路器の刃 */
    var oa = st.dsOpen ? 1.0 : 0;
    G.at(XD - 0.4, YL + 0.02, 0, function () { G.box(0.86, 0.05, 0.08, 0.43, 0, 0, SV, P('ds', 'silver', { cond: 'line' })); }, { rz: oa });
    G.tube(TOLA, 0.045, 0x2c2c2a, P('wire', 'rubber', { cond: 'la' }), { smooth: false, sides: 10 });
    if (st.gndOk !== false) G.tube(GW, 0.035, 0x3b6d11, P('gnd', 'cable', { cond: 'gw' }), { smooth: false, sides: 8 }); else { G.tube([[0, Y0 - 0.2, 0], [0.3, Y0 - 0.45, 0.1], [0.42, Y0 - 0.7, 0.14]], 0.04, 0x3b6d11, P('gnd', 'cable'), { sides: 8 }); G.box(0.3, 0.3, 0.3, 0.6, -0.95, 0.2, 0xe24b3a, P('gnd', 'glow', { emit: 0.8, alpha: 0.5, nopick: true })); }
    if (st.surge > 0.02) { var zz = []; for (var k = 0; k <= 10; k++) zz.push([-4.5 + k * 0.25, YL + 0.25 + (k % 2 ? 0.25 : -0.05) * st.surge, 0]); G.tube(zz, 0.04, 0xe24b3a, P('wire', 'glow', { emit: 1.6, nopick: true })); }
    if (st.flowS) { var pa = surgePath(); if (!st.gndOk) pa = pa.slice(0, pa.length - 3); G.flow(pa, { col: 'bad', speed: 1.6, m: P('elem', null, { layer: 'int' }) }); }
    if (st.follow) G.flow(surgePath(), { col: 'bad', ac: true, m: P('elem', null, { layer: 'int' }) });
    if (st.toEq) G.flow(LINE.concat(TOEQ), { col: 'bad', speed: 1.6, m: P('eqp') });
    if (st.eqpDmg) G.tube([[XE - 0.1, 2.35, -0.05], [XE + 0.2, 2.1, 0.0], [XE - 0.15, 1.9, 0.05], [XE + 0.25, 1.8, -0.02]], 0.04, 0xb38cff, P('eqp', 'arc', { nopick: true }), { n: 4, sides: 6 });
    if (st.test) { G.box(1.0, 0.7, 0.6, -3.6, 0.4, 1.2, 0xf2e6c9, P('tester', 'plastic'), 0.05); G.decal(0.86, 0.24, -3.6, 0.5, 1.502, { t: '耐圧試験器', fg: '#1a2a3a', px: 60, fs: 0.8 }, P('tester')); G.tube([[-3.4, 0.75, 1.1], [-3.4, YL - 0.3, 0.6], [-3.6, YL, 0.05]], 0.03, 0xd85a30, P('tester', 'cable'), { sides: 8 }); }
    if (st.ir) { G.box(0.8, 0.55, 0.45, -1.4, 0.3, 1.2, 0xf2e6c9, P('meg', 'plastic'), 0.05); G.decal(0.6, 0.2, -1.4, 0.4, 1.427, { t: 'メガ', fg: '#1a2a3a', px: 60, fs: 0.8 }, P('meg')); G.tube([[-1.2, 0.55, 1.1], [-0.8, 2.6, 0.6], [-0.15, Y1 + 0.6, 0.05]], 0.025, 0xd85a30, P('meg', 'cable'), { sides: 8 }); G.tube([[-1.6, 0.05, 1.2], [-0.2, -0.05, 0.6], [0, Y0 - 0.2, 0.05]], 0.025, 0x3b6d11, P('meg', 'cable'), { sides: 8 }); }
  }
  function tint(m, st, mode) {
    if (mode !== 'op' || !m.cond) return null;
    var V = [240, 153, 123], R = [226, 75, 74], laOn = !st.dsOpen;
    if (st.test && (m.cond === 'line' || (m.cond === 'la' && laOn))) return { c: V, k: 0.6 };
    if (st.surge > 0.5) { if (m.cond === 'line' || (laOn && (m.cond === 'la' || (st.spark > 0.5 && (m.cond === 'g' || m.cond === 'z'))))) return { c: R, k: 0.65 }; if (!st.gndOk && st.spark > 0.5 && (m.cond === 'earth')) return { c: R, k: 0.6 }; }
    if (st.follow && (m.cond === 'g' || m.cond === 'z')) return { c: R, k: 0.5 };
    if (!st.live) return null;
    if (m.cond === 'line' || (m.cond === 'la' && laOn)) return { c: V, k: 0.5 };
    return null;
  }
  function explode(part) {
    var E = { cap: [0, 1.0, 0], line: [0, 0.6, 0], gap: [0.9, 0.35, 0], elem: [0.9, -0.1, 0], housing: [0, 0, 0], band: [0, 0, -0.7], earth: [0, -0.5, 0] };
    return E[part] || [0, 0, 0];
  }
  var labels = [
    { part: 'cap', t: '安全キャップ（中に線路側端子）', p: [0.25, YT - 0.3, 0] }, { part: 'housing', t: '碍管（磁器・ひだ7枚）', p: [0.36, 1.2, 0], layer: 'ext-only' }, { part: 'band', t: '支持バンド', p: [0, 0.56, -0.6] }, { part: 'earth', t: '接地側端子', p: [0, Y0 - 0.15, 0] },
    { part: 'line', t: '線路側端子', p: [0, Y1 + 0.4, 0], layer: 'int' }, { part: 'gap', t: '直列ギャップ', p: [0.15, Y1 - 0.3, 0], layer: 'int' }, { part: 'elem', t: '特性要素（ZnO素子）', p: [0.14, 0.72, 0], layer: 'int' },
    { part: 'ds', t: '断路器', p: [XD, YL - 0.3, 0], modes: ['op'] }, { part: 'eqp', t: '守る機器', p: [XE, 1.6, -0.4], modes: ['op'] }, { part: 'gnd', t: '接地線・接地極', p: [0.6, -1.2, 0.2], modes: ['op'] }, { part: 'wire', t: '高圧の線', p: [-3.5, YL, 0], modes: ['op'] },
    { part: 'tester', t: '耐圧試験器', p: [-3.6, 0.4, 1.2], modes: ['op'], when: function (s) { return s.test; } }, { part: 'meg', t: '絶縁抵抗計', p: [-1.4, 0.3, 1.2], modes: ['op'], when: function (s) { return s.ir; } },
    { t: '雷サージ', p: [-3.6, YL + 0.6, 0], hot: true, modes: ['op'], when: function (s) { return s.surge > 0.5; } },
    { t: '接地線が外れている', p: [0.6, -0.95, 0.2], hot: true, modes: ['op'], when: function (s) { return s.gndOk === false; } },
    { t: '続流が止まらない', p: [0.1, 0.9, 0], hot: true, modes: ['op'], when: function (s) { return s.follow; } },
    { t: '絶縁破壊', p: [XE, 2.3, -0.1], hot: true, modes: ['op'], when: function (s) { return s.eqpDmg; } },
    { t: '劣化した素子', p: [0.14, 0.6, 0], hot: true, layer: 'int', when: function (s) { return s.deg && !s.broken; } }
  ];

  /* ================= いじる ================= */
  var ops = {
    init: { live: true, gndOk: true, deg: false, broken: false, dsOpen: false, eqpDmg: false, follow: false, spark: 0, surge: 0, flowS: false, toEq: false, test: false, ir: false },
    hello: '橙色の名前か、下のボタンを押してください', about: 'はじめは「受電中・断路器は入・接地線はつながっている」。雷サージを入れる、接地線を外す、素子を劣化させる、耐圧試験の前に切り離す、などを確かめられます。',
    tries: [
      { t: '雷サージが来ると？', ops: ['surge'] },
      { t: '接地線が外れていたら？', ops: ['gndf', 'surge'] },
      { t: '素子が劣化していたら？', ops: ['deg', 'surge'] },
      { t: '避雷器をつないだまま耐圧試験', ops: ['pwr', 'test'] },
      { t: '切り離してから耐圧試験', ops: ['pwr', 'ds', 'test'] },
      { t: 'メガで劣化は見える？', ops: ['deg', 'pwr', 'ds', 'meg'] }
    ],
    read: function (s) {
      return [['受電', s.live ? '受電中（対地 約3.8kV）' : '停電', s.live ? 'warn' : ''], ['断路器', s.dsOpen ? '開（避雷器を切り離し）' : '入', s.dsOpen ? 'warn' : ''], ['接地線', s.gndOk ? 'つながっている' : '外れている', s.gndOk ? 'good' : 'on'], ['特性要素', s.broken ? '破損' : s.deg ? '劣化' : '正常', s.deg || s.broken ? 'on' : ''], ['避雷器の電流', s.follow ? '続流が流れ続ける' : s.flowS ? 'サージ電流' : 'ほぼ0', s.follow || s.flowS ? 'on' : ''], ['守る機器', s.eqpDmg ? '絶縁破壊' : '正常', s.eqpDmg ? 'on' : 'good']];
    },
    list: [
      { id: 'surge', g: '雷', t: '雷サージを入れる', tag: '雷サージ', part: 'wire', at: [-3.6, YL + 0.25, 0], do: function (L) {
        var come = { t: '雷サージが線を伝わってくる', p: 'wire', s: 'warn', st: { surge: 1 }, d: 0.3 }, end = { st: { surge: 0, spark: 0, flowS: false, toEq: false }, w: 0.2 };
        if (L.eqpDmg) return { s: 'warn', t: '守る機器がもう壊れている', x: '先に交換・修理する。', seq: [] };
        if (L.dsOpen || L.broken) return { s: 'ng', t: '避雷器がなく、機器を守れない', x: (L.dsOpen ? '断路器で避雷器を切り離したまま' : '避雷器が破損して回路から外れていて') + '、サージがそのまま変圧器へ届き、絶縁を破壊した。', hz: '点検・試験が終わったら、断路器を入れて避雷器をもどす。', seq: [come, { t: 'サージがそのまま変圧器へ進む', p: 'eqp', s: 'ng', st: { toEq: true }, d: 0.3 }, { t: '変圧器の絶縁が破壊される', p: 'eqp', s: 'ng', st: { eqpDmg: true, live: false }, w: 1.6 }, end] };
        if (!L.gndOk) return { s: 'ng', t: '接地線が外れていて、守れなかった', x: 'ギャップは放電しても、接地側端子から大地への道がない。避雷器の接地側も高い電圧になり、端子間の電圧を抑えられない。サージは変圧器へ進み、絶縁を破壊した。', hz: '接地線の外れ・断線・腐食は、目で見て、接地抵抗を測って確かめる。避雷器の性能は接地とセットで決まる。', seq: [come, { t: 'ギャップが放電する', p: 'gap', st: { spark: 1, flowS: true }, d: 0.2 }, { t: '接地線が外れていて、大地へ逃げない', p: 'gnd', s: 'ng', w: 1.6 }, { t: 'サージが変圧器へ進む', p: 'eqp', s: 'ng', st: { toEq: true }, d: 0.3 }, { t: '変圧器の絶縁が破壊される', p: 'eqp', s: 'ng', st: { eqpDmg: true, live: false }, w: 1.6 }, end] };
        var seq = [come, { t: '直列ギャップが放電する', p: 'gap', st: { spark: 1 }, d: 0.2 }, { t: '素子の抵抗が下がり、サージが大地へ', p: 'elem', s: 'warn', st: { flowS: true }, w: 1.8 }, { t: '端子間の電圧が低く抑えられる（制限電圧）', p: 'eqp' }];
        if (L.deg) return { s: 'ng', t: '続流が止まらず、避雷器が壊れた', x: '劣化した素子は、系統の電圧でも抵抗が下がったまま。サージが過ぎても、系統の電圧で電流（続流）が流れ続け、ギャップも消えない。素子が過熱して碍管が割れ、地絡になって上位の保護が動作し、停電した。（劣化のしかたと壊れ方は一般的な筋書きで、この形式の資料ではない）', hz: '劣化は外から見えにくい。製造年・落雷の記録・外観（ひび・変色）で更新を考える。', seq: seq.concat([{ t: 'サージは過ぎた。でも電流が止まらない', p: 'elem', s: 'ng', st: { surge: 0, flowS: false, follow: true }, w: 1.8 }, { t: '素子が過熱し、碍管が割れる', p: 'housing', s: 'ng', st: { broken: true }, d: 0.4 }, { t: '地絡で上位の保護が動作し、停電', p: 'wire', s: 'ng', st: { follow: false, spark: 0, live: false } }]) };
        return { t: '雷サージを大地へ逃がし、続流を止めた', x: 'ギャップが放電し、電圧が高いあいだだけ素子の抵抗が下がってサージ電流（赤い粒）が線路側端子 → ギャップ → 素子 → 接地側端子 → 接地極へ流れた。系統の電圧にもどると素子の抵抗が大きくなって電流がほぼ0になり、ギャップの放電も消える（「非直線抵抗性により続流が流れない」選定表）。守る機器にかかる電圧は低く抑えられた。', seq: seq.concat([{ t: 'サージが過ぎ、素子の抵抗が大きくなる', p: 'elem', st: { surge: 0, flowS: false }, d: 0.3 }, { t: 'ギャップの放電が消え、続流は流れない', p: 'gap', st: { spark: 0 } }]) };
      } },
      { id: 'pwr', g: '点検', t: function (L) { return L.live ? '停電させる' : '受電する'; }, tag: '受電', part: 'wire', show: function (L) { return !L.eqpDmg || !L.live; }, do: function (L) {
        if (L.live) return { t: '停電した', x: '検電し、必要な所を接地してから作業する。', seq: [{ t: '上位の開閉器を開く', p: 'wire', st: { live: false, follow: false } }] };
        if (L.test || L.ir) return { s: 'warn', t: '試験器をつないだまま受電しない', x: '試験器・メガを外してから。', seq: [{ t: '試験器がつながっている', p: L.test ? 'tester' : 'meg', s: 'warn' }] };
        if (L.eqpDmg) return { s: 'ng', t: '受電しない：機器が壊れている', x: '先に修理・交換する。', seq: [{ t: '変圧器の絶縁が破壊されている', p: 'eqp', s: 'ng' }] };
        return { t: '受電した', x: L.dsOpen ? '断路器が開いたままなので、避雷器はつながっていない。雷が来たら守れない。' : '避雷器の線路側端子に、対地 約3.8kV（6.6kV÷√3）がかかる。電流はほぼ流れない。', hz: L.dsOpen ? '断路器を入れ忘れない。' : '', seq: [{ t: '上位の開閉器を入れる', p: 'wire', st: { live: true } }] };
      } },
      { id: 'ds', g: '点検', t: function (L) { return L.dsOpen ? '断路器を入れる（避雷器をもどす）' : '断路器を開く（避雷器を切り離す）'; }, tag: '断路器', part: 'ds', at: [XD, YL + 0.3, 0.1], on: function (L) { return L.dsOpen; }, do: function (L) {
        if (L.test || L.ir) return { s: 'warn', t: '試験器を外してから', x: '', seq: [{ t: '試験器がつながっている', p: L.test ? 'tester' : 'meg', s: 'warn' }] };
        if (L.dsOpen) return { t: '避雷器をもどした', x: '雷サージから機器を守れる状態にもどった。', seq: [{ t: '断路器を入れる', p: 'ds', st: { dsOpen: false } }] };
        return { s: 'warn', t: '避雷器を切り離した', x: L.live ? '避雷器にはふだん電流がほぼ流れないので、断路器で切り離せる。ただし、このあいだに雷が来ると守れない。' : '耐圧試験や絶縁抵抗の測定の準備ができた。', seq: [{ t: '断路器を開く', p: 'ds', st: { dsOpen: true } }] };
      } },
      { id: 'test', g: '点検', t: function (L) { return L.test ? '耐圧試験を終える' : '耐圧試験の電圧をかける（10,350V）'; }, tag: '耐圧試験', part: 'tester', at: [-3.6, 1.0, 1.3], on: function (L) { return L.test; }, do: function (L) {
        if (L.test) return { t: '耐圧試験を終えた', x: '試験器を外し、残った電荷を放電する。断路器を入れて避雷器をもどすのを忘れない。', seq: [{ t: '試験器を外す', p: 'tester', st: { test: false } }] };
        if (L.live) return { s: 'warn', t: '先に停電する', x: '耐圧試験は停電してから。', seq: [{ t: '受電中', p: 'wire', s: 'warn' }] };
        if (!L.dsOpen) return { s: 'ng', t: '避雷器がつながったまま：試験しない', x: '試験電圧10,350V（交流・10分間）は、避雷器の定格電圧8.4kVを超える。避雷器がつながっていると、放電したり、劣化させたりするおそれがあり、試験も成り立たない。先に断路器を開くか線を外して、避雷器を切り離す。', seq: [{ t: '試験器をつなぐ', p: 'tester', st: { test: true }, d: 0.2 }, { t: '試験電圧が避雷器にもかかる（8.4kV超）', p: 'line', s: 'ng', w: 1.6 }, { t: 'ここで止めて、試験器を外す', p: 'tester', st: { test: false } }] };
        return { t: '避雷器を切り離して、試験電圧をかけた', x: '避雷器には試験電圧がかからない。変圧器などの絶縁だけを試せる。試験電圧10,350V は最大使用電圧6.9kV×1.5。', hz: '試験のあとは放電・接地し、断路器を入れて避雷器をもどす。', seq: [{ t: '試験器をつなぐ', p: 'tester', st: { test: true }, d: 0.2 }, { t: '避雷器は切り離されている', p: 'ds' }] };
      } },
      { id: 'meg', g: '点検', t: '避雷器の絶縁抵抗を測る', tag: 'メガ', part: 'meg', at: [-1.4, 0.7, 1.3], do: function (L) {
        if (L.live) return { s: 'warn', t: '先に停電する', x: '', seq: [{ t: '受電中', p: 'wire', s: 'warn' }] };
        if (!L.dsOpen) return { s: 'warn', t: '先に避雷器を切り離す', x: '回路とつながったままだと、変圧器などもいっしょに測ってしまう。', seq: [{ t: '断路器が入っている', p: 'ds', s: 'warn' }] };
        var q = [{ t: 'L を線路側、E を接地側端子へ', p: 'meg', st: { ir: true }, d: 0.3 }, { t: '直流をかける', p: 'gap', w: 1.2 }];
        if (L.broken) return { s: 'ng', t: '低い値が出た', x: '碍管が割れて、湿気が入ったり表面が汚れたりしている。交換する。', seq: q.concat([{ t: '割れた碍管を通って漏れ電流が流れる', p: 'housing', s: 'ng', st: { ir: false } }]) };
        return { s: L.deg ? 'warn' : 'ok', t: L.deg ? '素子は劣化しているのに、高い値が出た' : '高い値が出た', x: '直列ギャップ付の避雷器は、メガの直流ではギャップが放電しない。測っているのは主に碍管とギャップの絶縁で、特性要素の劣化はこの測定ではほとんど見えない（原理からの説明）。' + (L.deg ? '劣化は、製造年・落雷の記録・外観で判断して更新する。' : ''), seq: q.concat([{ t: 'ギャップで止まり、電流はほぼ流れない', p: 'gap', st: { ir: false } }]) };
      } },
      { id: 'swap', g: '点検', t: '壊れた物を交換する', part: 'housing', show: function (L) { return L.deg || L.broken || L.eqpDmg; }, do: function (L) {
        if (L.live) return { s: 'warn', t: '先に停電する', x: '', seq: [{ t: '受電中', p: 'wire', s: 'warn' }] };
        return { t: '交換した', x: '避雷器（と壊れた機器）を新しくした。接地線もいっしょに確かめる。', seq: [{ t: '交換する', p: L.eqpDmg ? 'eqp' : 'housing', st: { deg: false, broken: false, eqpDmg: false, follow: false }, d: 0.6 }] };
      } },
      { id: 'gndf', g: 'わざと故障させる', bad: true, t: function (L) { return L.gndOk ? '接地線を外す' : '接地線をつなぐ'; }, on: function (L) { return !L.gndOk; }, part: 'gnd', tag: '接地線', at: [0.6, -0.6, 0.3], do: function (L) {
        if (!L.gndOk) return { t: '接地線をつないだ', x: '', seq: [{ t: '接地線を接地側端子につなぐ', p: 'gnd', st: { gndOk: true } }] };
        return { s: 'warn', t: 'ふだんは何も変わらない', x: '避雷器にはふだん電流が流れないので、外れていても気づきにくい。雷サージが来たときに違いが出る。', seq: [{ t: '接地線が外れる（腐食・断線など）', p: 'gnd', s: 'warn', st: { gndOk: false } }] };
      } },
      { id: 'deg', g: 'わざと故障させる', bad: true, t: function (L) { return L.deg ? '素子を新品にもどす' : '特性要素を劣化させる'; }, on: function (L) { return L.deg; }, part: 'elem', show: function (L) { return !L.broken; }, do: function (L) {
        if (L.deg) return { t: '素子を新品にもどした（模型）', x: '実機は分解できない。避雷器ごと交換する。', seq: [{ t: '素子が新品になる', p: 'elem', st: { deg: false } }] };
        return { s: 'warn', t: '見た目では、まったくわからない', x: '何度も雷を受けたり、湿気が入ったりして素子が劣化した、とする。ふだんは直列ギャップが絶縁しているので、電流は流れない。', seq: [{ t: '特性要素が劣化する', p: 'elem', s: 'warn', st: { deg: true } }] };
      } }
    ]
  };
  var base = { live: true, gndOk: true, deg: false, broken: false, dsOpen: false, eqpDmg: false, follow: false, spark: 0, surge: 0, flowS: false, toEq: false, test: false, ir: false };
  var scenarios = [
    { name: 'ふだん（系統の電圧だけ）', steps: [
      { t: 'ふだん：電流は流れない', x: '線路側端子には系統の対地電圧（約3.8kV）がかかっている（オレンジ）。直列ギャップが空間で絶縁していて、避雷器を通る電流はほぼない。', s: 'ok', st: { live: true } }
    ] },
    { name: '雷サージが来たとき', steps: [
      { t: '雷サージが線路を伝わってくる', x: '線路側端子の電圧が、ふだんよりはるかに高くなる（赤）。まだギャップは放電していない。', s: 'warn', st: { surge: 1 } },
      { t: 'ギャップが放電し、特性要素に電流が流れる', x: '電圧が高いと特性要素の抵抗が小さくなり、サージ電流（赤い粒）が線路側端子 → ギャップ → 特性要素 → 接地側端子 → 接地極へ流れる。端子間の電圧は低く抑えられる（制限電圧）。', s: 'ng', st: { spark: 1, flowS: true }, hz: '接地線が外れていたり、接地抵抗が大きかったりすると、サージを逃がせない。' },
      { t: 'サージが過ぎると、続流が止まる', x: '系統の電圧にもどると、特性要素の抵抗が大きくなり、電流はほとんど流れない。ギャップの放電も消えて、ふだんの状態にもどる。サージ電流の帰り道は、大地から系統の対地静電容量などを通る（図の外）。', s: 'ok', st: { surge: 0, spark: 0, flowS: false } }
    ] }
  ];
  function stateList(st) { return [['線路の電圧', st.surge > 0.5 ? 'サージ（高い）' : (st.live ? 'ふだんの対地電圧' : 'なし'), st.surge > 0.5], ['直列ギャップ', st.spark > 0.5 ? '放電' : '絶縁', st.spark > 0.5], ['大地へ流れる電流', st.flowS ? 'サージ電流' : 'ほぼ0', !!st.flowS]]; }
  function svgUpdate(svg, st) {
    var q = function (id) { return svg.querySelector('#' + id); }, show = function (id, on) { var e = q(id); if (e) e.style.display = on ? '' : 'none'; };
    show('la-spark', st.spark > 0.5); show('la-flow', st.flowS || st.follow); show('la-surge', st.surge > 0.5); show('la-gx', st.gndOk === false);
    var d = q('la-ds'); if (d) d.setAttribute('d', st.dsOpen ? 'M160 52 l18 -14' : 'M160 52 V72');
    var f = q('la-flow'); if (f) f.setAttribute('stroke-dasharray', st.follow ? '8 6' : '');
    var t = q('la-msg'); if (t) t.textContent = st.follow ? '続流が止まらない（劣化）' : st.gndOk === false ? '接地線が外れている' : st.dsOpen ? '避雷器を切り離し中' : 'ふだん：ギャップが絶縁して電流なし';
  }
  var M = {
    title: '避雷器 LA', parts: parts,
    partOrder: ['cap', 'line', 'housing', 'band', 'earth', 'gap', 'elem', 'wire', 'gnd', 'ds', 'eqp', 'tester', 'meg'],
    initial: base, build: build, tint: tint, labels: labels, explode: explode, ops: ops, scenarios: scenarios, stateList: stateList, svg: '#laWire', svgUpdate: svgUpdate,
    view: { yaw: -0.5, pitch: 0.2 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.05 }, top: { label: '上', yaw: 0, pitch: 1.3 }, cut: { label: '断面', yaw: -0.2, pitch: 0.1, zoom: 1.2, target: [0, 1.2, 0], mode: 'int', cut: true } },
    modeView: { op: { yaw: -0.35, pitch: 0.18, zoom: 1.15, target: [-0.3, 1.0, 0] }, exp: { yaw: -0.5, pitch: 0.2 } },
    banner: { ext: ['参考：音羽電機 GL-B6G-T（直列ギャップ付・電線直付タイプ）', '外形はカタログの外形寸法図（全高250・φ72）に合わせた'], int: ['上にギャップ・下にZnO素子の並びは、カタログの代表的な構造例のとおり', '!電極の形・素子の枚数は模式'], op: ['!時間と電流の大きさは表していない・断路器と変圧器は場面の説明用'], wire: [] }
  };
  if (typeof window !== 'undefined') { window.HV_MODELS = window.HV_MODELS || {}; window.HV_MODELS.la = M; }
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})();
