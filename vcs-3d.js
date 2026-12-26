/* 高圧真空電磁接触器 VCS（参考：三菱電機 VZ-Eシリーズ コンビネーションユニット 200A・ラッチ式（L）、
   カタログ G-199-1-C8651-E（HAI 2303、2023年3月改訂）、国内製品ページ）
   資料で確かめたこと：定格使用電圧 3.3/6.6kV、200/400A、AC4級（開閉耐久はAC3級）、形名の2/4は200/400A、Eは常時励磁（電気保持）・Lはラッチ式（永久磁石で保持）、
   ラッチ式は永久磁石で電磁的に保持（注油不要）、投入コイルで可動鉄心が固定鉄心に吸引されLS1が投入コイル電流を切る、
   引外しは引外しコイルの磁束が永久磁石の磁束を打ち消し引外しばねで開く、常時励磁式は制御電源が16ms切れても開く、
   補助スイッチ2a2b、LS0（位置）・LS1（投入コイル遮断）・LS2（電力ヒューズ溶断）、動作回数計・電力ヒューズ溶断検出装置は標準付属、
   機械的耐久25万回、電気的耐久 電動機・変圧器25万回・コンデンサ10万回、開閉頻度600回/時、15年以内または耐久回数で更新。
   外形はカタログ p.5 Figure 3.2（引出形コンビネーションユニット 標準形）に合わせた：幅437・全高543・フェースプレートから
   主回路接触子の先端まで525、相間120、上部接触子は床から422（260+162）・下部接触子は260、車輪φ60（前後337）、台車の長さ417。
   電力ヒューズは上に前後方向へ寝かせて載り（上はバリア）、溶断検出装置はヒューズの前の端。前面は動作回数計・入切表示・
   取手・二次プラグ・手動引外しレバー（ラッチ式）。
   電磁石・ばね・リンク・真空バルブの形と位置は資料で確かめられていない（模式）。 1 = 100mm */
(function () {
  'use strict';
  var PX = { U: -1.2, V: 0, W: 1.2 }, PH = ['U', 'V', 'W'];
  var VZ = -0.45, VY = 2.7, FP = 1.4, FY = 4.74, ZF = 0.66, ZR = -2.42, ZJ = -3.85, JU = 4.22, JL = 2.6;
  var STEEL = 0x8c939a, INS = 0x5a6670, CU = 0xc9874a;
  var MC = [0, 0.95, 0.7];  /* 電磁石の中心 */
  var parts = {
    frame: { name: '台車・フェースプレート', role: '真空バルブ・電磁石・ヒューズを載せた引出形の台車と、前面の板。車輪でクレードル（盤側の枠）へ出し入れする。', touch: '車輪で引き出せる。引き出す前に必ず「切」にする。', links: ['vi', 'mech', 'barrier'], ev: 'doc', note: '幅437・全高543mm、車輪φ60（前後337mm）、台車の長さ417mm、前面に取手・定格銘板（カタログ p.5 Figure 3.2）。後ろの絶縁支持の形は模式。' },
    barrier: { name: 'バリア', role: '電力ヒューズの上と前を覆う絶縁の仕切り。', links: ['fuse', 'frame'], ev: 'doc', note: '名前と位置はカタログ p.5 Figure 3.2。形は簡略化。' },
    trip: { name: '手動引外しレバー（ラッチ式）', role: 'ラッチ式で、制御電源がないときに手で「切」にするレバー。', touch: '制御電源がないときも、手で「切」にできる。', links: ['frame', 'tc'], ev: 'doc', note: '前面の下。カタログ p.5 Figure 3.2「Manual trip lever (for latched type)」。形は模式。' },
    vi: { name: '真空バルブ（各相）', role: '真空の中で主接点を開閉する。負荷電流（電動機・変圧器・コンデンサ）をひんぱんに開閉するのが得意。', touch: '「入」では接点が閉じ、「切」では真空の中で開く。', trouble: '真空が失われると、電流を切れなくなるおそれがある。', links: ['rod', 'term', 'fuse'], ev: 'doc', note: '真空バルブで電流を切る（カタログ p.6）。大きさ・位置は模式。' },
    term: { name: '主回路接触子（上部・下部）', role: '後ろへ出ている接触子。台車を押し込むと盤側の導体につながる。上部→ヒューズ→真空バルブ→下部の順に電流が通る。上を電源側、下を負荷側として描いた。', touch: '台車を引き出すと、盤側の導体から離れる。', trouble: 'かみ合いが悪いと接触抵抗が増えて発熱する。', links: ['fuse', 'vi'], ev: 'doc', note: '上部は床から422mm、下部は260mm（間隔162mm）、先端はフェースプレートから525mm（カタログ p.5 Figure 3.2）。どちらが電源側かは設備の結線図で確かめる。' },
    fuse: { name: '電力ヒューズ（PF）', role: '短絡電流を切る。接触器は負荷電流の開閉、短絡はヒューズ、と役割を分ける。', touch: '短絡電流が流れると、先に溶けて切る。負荷電流の入・切では溶けない。', trouble: '1相だけ切れたまま運転すると、三相の電動機は欠相になって過熱する。', links: ['vi', 'ls2', 'term'], ev: 'doc', note: 'コンビネーションユニットは電力ヒューズと組み合わせる（カタログ p.18〜19 に選定表）。上に前後方向へ寝かせて載り、相間120mm。ヒューズは本体に付属しない（カタログ p.5 Figure 3.2）。太さは図からの読み取り。' },
    ls2: { name: '電力ヒューズ溶断検出（LS2）', role: 'ヒューズが溶断すると動いて、接触器を引き外し、欠相運転を防ぐ。', touch: 'ヒューズが溶断すると、ストライカに押されて動く。', trouble: '動かないと、欠相のまま運転が続く。', links: ['fuse', 'tc'], ev: 'doc', note: 'LS2・電力ヒューズ溶断検出装置（カタログ p.14〜16、国内製品ページ）。位置はヒューズの前の端、フェースプレートのすぐ後ろ（カタログ p.5 Figure 3.2）。形は模式。' },
    rod: { name: '絶縁操作ロッド・主軸', role: '電磁石の可動鉄心の動きを、3相の可動接点に伝える。', links: ['arm', 'vi'], ev: 'unk', note: '形・位置は模式。' },
    mech: { name: '操作機構（電磁石の箱）', role: '投入コイル・引外しコイル・鉄心・永久磁石・引外しばねを収めた部分。', links: ['cc', 'tc', 'arm', 'pm'], ev: 'simp', note: '構成はカタログ p.22〜23 の動作説明から。箱の形・位置は模式。' },
    fixcore: { name: '固定鉄心・ヨーク', role: '投入コイルの磁束の通り道。可動鉄心を吸い付ける。', links: ['arm', 'cc', 'pm'], ev: 'doc', note: '「可動鉄心が固定鉄心に吸引される」（カタログ p.23）。形は模式。' },
    arm: { name: '可動鉄心', role: '投入コイルで吸引されて動き、主軸を回して接点を閉じる。', touch: '吸引されると下がり、主軸を回して3相の接点を閉じる。', links: ['fixcore', 'rod', 'spring'], ev: 'doc', note: 'カタログ p.23。形・動く向きは模式。' },
    cc: { name: '投入コイル', role: '「入」の指令で励磁され、可動鉄心を吸引する。吸引が終わるとLS1が電流を切る。', touch: '「入」の指令で電流が流れるのは、投入する短いあいだだけ。', trouble: '電流が切れないと、過熱して焼損するおそれ。', links: ['fixcore', 'ls1'], ev: 'doc', note: 'カタログ p.22〜23。形は模式。' },
    pm: { name: '永久磁石（ラッチ式）', role: '投入した状態を磁石の力で保持する。制御電源が切れても「入」のまま。注油がいらない。', touch: '電気がなくても「入」を保つ。引外しコイルの磁束で打ち消すと、手を離す。', links: ['fixcore', 'arm', 'tc'], ev: 'doc', note: 'ラッチ式（L）の電磁保持（カタログ p.1・p.23、国内製品ページ）。形・位置は模式。' },
    tc: { name: '引外しコイル', role: '「切」の指令で励磁され、永久磁石の磁束を打ち消す。保持が外れて、引外しばねで開く。', touch: '「切」の指令で電流が流れ、永久磁石の力を打ち消す。', trouble: '断線すると、電気では切れない。手動引外しレバーで切る。', links: ['pm', 'spring'], ev: 'doc', note: 'カタログ p.23。形・位置は模式。' },
    spring: { name: '引外しばね', role: '保持が外れると、接点を開く向きに主軸を戻す。', touch: '「入」のあいだ押し縮められていて、保持が外れた瞬間に開く。', links: ['arm', 'tc'], ev: 'doc', note: 'カタログ p.23。形・位置は模式。' },
    ls1: { name: 'LS1（投入コイル遮断）', role: '投入が終わったら投入コイルの電流を切るスイッチ。', touch: '投入が終わる位置で、投入コイルの電流を切る。', trouble: '開かないと、投入コイルに電流が流れ続ける。', links: ['cc'], ev: 'doc', note: 'カタログ p.14〜15・p.22〜23。形・位置は模式。' },
    aux: { name: '補助スイッチ（2a2b）・動作回数計・入切表示', role: '入・切に連動する接点、開閉回数の計数、前面の表示。', touch: '入・切に合わせて接点が切り替わり、回数計が進む。', trouble: '回数計は更新の目安になる。機械的な耐久は25万回（カタログ）。', links: ['mech'], ev: 'doc', note: '補助スイッチ2a2b（カタログ p.16）、動作回数計は標準付属（国内製品ページ）。前面の入切表示・動作回数計・二次プラグの位置はカタログ p.5 Figure 3.2。補助スイッチの箱（中）は模式。' }
  };
  function Q(part, mat, x) { var o = { part: part, mat: mat }; for (var k in x || {}) o[k] = x[k]; return o; }
  var VB = 1.73, SHY = 1.25, SHZ = -0.05;   /* 可動側の下端・主軸 */
  function build(G, st, mode) {
    var c = st.closed || 0, gap = 0.22 * (1 - c), mv = 0.12 * (1 - c), I = { layer: 'int' }, mz = MC[2];
    G.fix('body', function (g) {
      /* 台車と車輪（φ60、前後337、長さ417） */
      [-1.95, 1.95].forEach(function (x) { g.box(0.12, 0.3, 4.17, x, 0.5, FP - 2.085, STEEL, Q('frame', 'zinc'), 0.02); }); [FP - 0.2, FP - 2.0, FP - 3.9].forEach(function (z) { g.box(3.8, 0.12, 0.3, 0, 0.42, z, STEEL, Q('frame', 'zinc'), 0.02); }); g.box(3.8, 0.04, 2.2, 0, 0.18, 0.2, 0x7d8389, Q('frame', 'zinc'), 0.01);
      [[-2.13, FP - 0.4], [2.13, FP - 0.4], [-2.13, FP - 3.77], [2.13, FP - 3.77]].forEach(function (w) { g.lathe([[0.06, -0.07], [0.26, -0.07], [0.3, -0.05], [0.3, 0.05], [0.26, 0.07], [0.06, 0.07]], w[0], 0.3, w[1], 0x2c2f32, Q('frame', 'rubber'), { axis: 'x', seg: 32 }); g.cyl(0.09, 0.2, w[0], 0.3, w[1], 0xb8bcc0, 'x', Q('frame', 'silver')); });
      /* フェースプレート（幅437）と、バリア（全高543） */
      g.plate({ b: [0, 2.05, 4.37, 3.2, 0.06] }, [{ b: [-1.07, 1.0, 0.4, 0.2, 0.02] }, { b: [0.9, 1.56, 0.34, 0.24, 0.02] }], 0.05, 0, 0, FP, 0xd5d9d6, Q('frame', 'paint', { shell: true, shellAlpha: 0.08, solid: true }));
      [[-2.05, 0.6], [2.05, 0.6], [-2.05, 3.5], [2.05, 3.5]].forEach(function (q) { g.bolt(0.05, 0.05, q[0], q[1], FP + 0.025, 'z', Q('frame', 'silver')); });
      g.box(4.32, 1.75, 0.04, 0, 4.55, FP, 0xe6d9b0, Q('barrier', 'plastic', { alpha: 0.28, shell: true, shellAlpha: 0.08 }), 0.01); g.box(4.32, 0.05, 3.6, 0, 5.4, FP - 1.8, 0xe6d9b0, Q('barrier', 'plastic', { alpha: 0.42, shell: true, shellAlpha: 0.08 }), 0.01); [-0.6, 0.6].forEach(function (x) { g.box(0.035, 1.35, 3.3, x, 4.7, FP - 1.85, 0xe6d9b0, Q('barrier', 'plastic', { alpha: 0.3, shell: true, shellAlpha: 0.05, nolabel: true }), 0.01); });
      [-1.87, 1.87].forEach(function (x) { g.tube([[x, 1.56, FP], [x, 1.56, FP + 0.2], [x, 1.62, FP + 0.24], [x, 2.68, FP + 0.24], [x, 2.74, FP + 0.2], [x, 2.74, FP]], 0.04, 0xb8bcc0, Q('frame', 'silver'), { sides: 12 }); });
      g.box(0.95, 0.52, 0.02, 0.93, 3.3, FP + 0.03, 0xc9cacc, Q('frame', 'silver', { layer: 'ext-only' }), 0.006);
      g.decal(0.9, 0.47, 0.93, 3.3, FP + 0.0415, { id: 'vcsnp', px: 330, bg: '#e6e8e6', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.19 + 'px ' + F; x.fillText('真空電磁接触器', w / 2, h * 0.17, w * 0.94); x.font = '600 ' + h * 0.14 + 'px ' + F; ['6.6kV　200A', '電力ヒューズ付・ラッチ式', '（学習用の模型）'].forEach(function (t, i) { x.fillText(t, w / 2, h * (0.42 + i * 0.2), w * 0.92); }); } }, { part: 'frame', layer: 'ext-only' });
      /* 二次プラグ */
      g.box(0.26, 0.78, 0.12, 1.34, 1.04, FP + 0.08, 0x2a2e33, Q('aux', 'plastic', { nolabel: true }), 0.03); for (var p = 0; p < 6; p++) [-0.05, 0.05].forEach(function (d) { g.cyl(0.02, 0.05, 1.34 + d, 0.79 + p * 0.1, FP + 0.15, 0xd8b04a, 'z', Q('aux', 'cu', { nolabel: true })); });
      /* 回数計の窓 */
      g.decal(0.36, 0.16, -1.07, 1.0, FP + 0.004, { id: 'vcscnt', px: 260, bg: '#14181c', draw: function (x, w, h, F) { x.fillStyle = '#f3f3ee'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 ' + h * 0.7 + 'px ' + F; x.fillText('012480', w / 2, h * 0.54, w * 0.9); } }, Q('aux'));
      /* 後ろの絶縁支持（形は模式） */
      g.plate({ b: [0, 3.4, 3.9, 2.5, 0.08] }, [], 0.1, 0, 0, -2.75, 0x8a4b36, Q('frame', 'epoxy', { shell: true, shellAlpha: 0.12, solid: true })); [-1.8, -0.6, 0.6, 1.8].forEach(function (x) { g.box(0.07, 2.4, 0.5, x, 3.4, -2.48, 0x8a4b36, Q('frame', 'epoxy', { shell: true, shellAlpha: 0.12, solid: true }), 0.02); });
      /* 操作機構の箱（前・下） */
      g.can(2.5, 1.5, 1.24, 0.04, MC[0], MC[1] + 0.02, mz - 0.02, 0x6b7075, Q('mech', 'zinc', { shell: true, shellAlpha: 0.12, solid: true }), 0.03);
      /* 補助スイッチの箱 */
      g.box(0.42, 0.36, 0.3, 0.98, MC[1] - 0.42, mz + 0.35, 0x2a2e33, Q('aux', 'plastic', I), 0.03); [0, 1, 2, 3].forEach(function (i) { g.box(0.06, 0.05, 0.05, 0.84 + i * 0.095, MC[1] - 0.22, mz + 0.4, 0xd8b04a, Q('aux', 'cu', I)); });
      /* 電磁石（模式）：ヨーク・中央の固定鉄心 */
      var K = Q('fixcore', 'core', I); g.box(1.4, 0.14, 0.8, 0, 0.32, mz, 0x7d8085, K, 0.005); [-0.63, 0.63].forEach(function (x) { g.box(0.14, 0.4, 0.8, x, 0.58, mz, 0x7d8085, K, 0.005); g.box(0.14, 0.08, 0.8, x, 1.06, mz, 0x7d8085, K, 0.005); g.box(0.14, 0.12, 0.8, x, 0.84, mz, 0x3a6fb5, Q('pm', 'paint', I), 0.005); g.box(0.14, 0.12, 0.8, x, 0.96, mz, 0xc0483a, Q('pm', 'paint', I), 0.005); }); g.cyl(0.18, 0.73, 0, 0.735, mz, 0x7d8085, 'y', K);
      [-0.95, 0.95].forEach(function (x) { g.box(0.34, 0.06, 0.4, x, 0.55, mz, STEEL, Q('mech', 'zinc', I), 0.01); g.box(0.06, 0.36, 0.4, x > 0 ? 1.1 : -1.1, 0.39, mz, STEEL, Q('mech', 'zinc', I), 0.01); });
      /* 主軸の軸受 */
      g.cyl(0.06, 3.3, 0, SHY, SHZ, 0x9aa1a7, 'x', Q('rod', 'silver')); [-1.7, 1.7].forEach(function (x) { g.box(0.08, 0.95, 0.3, x, 0.98, SHZ, STEEL, Q('frame', 'zinc'), 0.01); g.lathe([[0.06, -0.06], [0.14, -0.06], [0.14, 0.06], [0.06, 0.06]], x, SHY, SHZ, 0xb8bcc0, Q('rod', 'silver'), { axis: 'x', seg: 28 }); });
      PH.forEach(function (ph) {
        var x = PX[ph], M = function (p, m, o) { return Q(p, m, Object.assign({ ph: ph }, o)); };
        /* 真空バルブ：容器・ふた・シールド・固定接点 */
        g.lathe([[0.265, -0.56], [0.32, -0.56], [0.33, -0.54], [0.33, 0.54], [0.32, 0.56], [0.265, 0.56], [0.265, -0.56]], x, VY, VZ, 0xf0ede4, M('vi', 'ceramic', { shell: true, shellAlpha: 0.2, solid: true }), { seg: 44 });
        [1, -1].forEach(function (s) { g.lathe(s > 0 ? [[0, 0], [0.31, 0], [0.34, 0.02], [0.34, 0.05], [0.28, 0.09], [0, 0.1]] : [[0.09, -0.1], [0.28, -0.09], [0.34, -0.05], [0.34, -0.02], [0.31, 0], [0.09, 0]], x, VY + s * 0.56, VZ, 0xc4c8cb, M('vi', 'silver'), { seg: 44 }); });
        g.lathe([[0.205, -0.27], [0.225, -0.27], [0.235, -0.2], [0.235, 0.2], [0.225, 0.27], [0.205, 0.27], [0.215, 0.2], [0.215, -0.2], [0.205, -0.27]], x, VY + 0.02, VZ, 0xb9bec2, M('vi', 'silver', { layer: 'int', shell: true, shellAlpha: 0.25, solid: true, nolabel: true }), { seg: 36 });
        g.cyl(0.075, 0.62, x, VY + 0.38, VZ, CU, 'y', M('vi', 'cu', { layer: 'int', cond: 'mid' })); g.lathe([[0, 0], [0.14, 0], [0.17, 0.02], [0.17, 0.06], [0.1, 0.09], [0, 0.09]], x, VY + 0.02, VZ, CU, M('vi', 'cu', { layer: 'int', cond: 'mid' }), { seg: 32 });
        g.box(0.3, 0.08, 0.34, x, VY + 0.72, VZ + 0.03, CU, M('fuse', 'cu', { cond: 'fz' }), 0.01); g.bolt(0.06, 0.08, x, VY + 0.76, VZ, 'y', M('vi', 'silver'));
        /* 上部接触子（電源側として描いた。床から422）と、後ろのクリップ */
        g.box(0.12, FY - JU + 0.05, 0.08, x, (FY + JU) / 2, ZR - 0.05, CU, M('term', 'cu', { cond: 'src' }), 0.01); g.box(0.14, 0.09, ZR - ZJ - 0.2, x, JU, (ZR + ZJ) / 2 + 0.1, CU, M('term', 'cu', { cond: 'src' }), 0.01); jaw(g, x, JU, M('term', 'silver', { cond: 'src' }));
        /* 前のクリップ → 真空バルブの上 */
        g.box(0.14, FY - VY - 0.92, 0.06, x, (FY + VY + 0.36) / 2 + 0.02, ZF - 0.1, CU, M('fuse', 'cu', { cond: 'fz' }), 0.01); g.box(0.14, 0.06, ZF - VZ + 0.0, x, VY + 0.76, (ZF + VZ) / 2 - 0.05, CU, M('fuse', 'cu', { cond: 'fz' }), 0.01);
        /* 下部接触子（負荷側として描いた。床から260） */
        g.box(0.14, 0.09, -1.35 - ZJ - 0.2, x, JL, (-1.35 + ZJ) / 2 + 0.1, CU, M('term', 'cu', { cond: 'ld' }), 0.01); jaw(g, x, JL, M('term', 'silver', { cond: 'ld' }));
        [[ZR + 0.08, 'src'], [ZF - 0.08, 'fz']].forEach(function (q) { g.lathe([[0, -0.1], [0.3, -0.1], [0.325, -0.08], [0.325, 0.08], [0.3, 0.1], [0, 0.1]], x, FY, q[0], 0xc9cacc, M('fuse', 'silver', { cond: q[1] }), { axis: 'z', seg: 44 }); g.lathe([[0.325, -0.045], [0.355, -0.045], [0.355, 0.045], [0.325, 0.045]], x, FY, q[0], CU, M('fuse', 'cu', { cond: q[1] }), { axis: 'z', seg: 44 }); g.box(0.2, 0.12, 0.09, x, FY - 0.36, q[0], CU, M('fuse', 'cu', { cond: q[1] }), 0.01); });
      });
    });
    PH.forEach(function (ph) {
      var x = PX[ph], blown = st.blown && ph === 'V', M = function (p, m, o) { return Q(p, m, Object.assign({ ph: ph }, o)); }, FL = ZF - ZR - 0.32, FC = (ZF + ZR) / 2, i, zig = [];
      /* 電力ヒューズ（上・前後方向に寝かせる） */
      G.lathe([[0.245, -FL / 2], [0.3, -FL / 2], [0.3, FL / 2], [0.245, FL / 2], [0.245, -FL / 2]], x, FY, FC, 0xf2f0ea, M('fuse', 'ceramic', { shell: true, shellAlpha: 0.16, solid: true }), { axis: 'z', seg: 44 });
      G.cyl(0.24, FL - 0.02, x, FY, FC, 0xe9d9a8, 'z', M('fuse', 'plastic', { layer: 'int', alpha: 0.22, nolabel: true }));
      for (i = 0; i <= 90; i++) zig.push([x + 0.13 * Math.cos(i * 0.62), FY + 0.13 * Math.sin(i * 0.62), FC - FL / 2 + FL * i / 90]);
      if (blown) { G.wire(zig.slice(0, 32), 0xd9d4c7, 2.6, M('fuse', null, { layer: 'int' }), false); G.wire(zig.slice(58), 0xd9d4c7, 2.6, M('fuse', null, { layer: 'int' }), false); if (st.farc > 0.02) G.wire(zig.slice(31, 60), 0xb38cff, 2 + 4 * st.farc, M('fuse', 'arc', { layer: 'int', nopick: true }), false); else G.cyl(0.16, 0.7, x, FY, FC, 0x6a4a30, 'z', M('fuse', 'paper', { layer: 'int', alpha: 0.5, nolabel: true })); } else G.wire(zig, 0xd9d4c7, 2.6, M('fuse', null, { layer: 'int' }), false);
      /* ストライカ（前の端から出る） */
      var so = blown ? st.striker || 0 : 0; G.rod([x, FY, ZF], [x, FY, ZF + 0.12 + 0.15 * so], 0.035, 0xd9a227, M('ls2', 'cu'));
      /* 可動接点・ベローズ・可とう導体 */
      var lq = 'ld';
      G.at(0, -mv, 0, function () { G.fix('vmov' + ph, function (g) { g.lathe([[0, -0.09], [0.1, -0.09], [0.17, -0.06], [0.17, -0.02], [0.14, 0], [0, 0]], x, VY + 0.018, VZ, CU, M('vi', 'cu', { layer: 'int', cond: lq }), { seg: 32 }); g.cyl(0.07, 0.9, x, VY - 0.52, VZ, CU, 'y', M('vi', 'cu', { cond: lq })); g.box(0.24, 0.12, 0.24, x, VB + 0.06, VZ, 0xc9cacc, M('vi', 'silver', { cond: lq }), 0.01); }); });
      var pr = [], bt = VY - 0.14 - mv, bb = VY - 0.52, k; for (k = 0; k <= 16; k++) pr.push([k % 2 ? 0.14 : 0.095, bb + (bt - bb) * k / 16]); pr.push([0.075, bt]); G.lathe(pr, x, 0, VZ, 0xc4c8cb, M('vi', 'silver', { layer: 'int', ds: true, nolabel: true }), { dyn: true, seg: 26 });
      [-0.06, 0, 0.06].forEach(function (q) { G.tube([[x + q, VB + 0.06 - mv, VZ - 0.1], [x + q, VB - 0.05 - mv * 0.5, -0.85], [x + q, 2.0, -1.25], [x + q, JL - 0.02, -1.38]], 0.028, 0xc07b45, M('term', 'cu', { cond: lq, nolabel: true }), { n: 8, sides: 6 }); });
      /* 絶縁操作ロッドとレバー */
      G.rod([x, VB - mv, VZ], [x, SHY - 0.055 + 0.12 * c, VZ], 0.08, 0xe6d5a8, M('rod', 'epoxy')); G.rod([x, SHY, SHZ], [x, SHY - 0.055 + 0.12 * c, VZ - 0.04], 0.05, 0x8c939a, M('rod', 'zinc'), 4);
      if (st.farcv > 0.02) { var a = [], n = 6; for (i = 0; i <= n; i++) a.push([x + (i % 2 ? 0.04 : -0.03), VY + 0.02 - mv * i / n, VZ]); G.wire(a, 0xb38cff, 3 + 3 * st.farcv, M('vi', 'arc', { layer: 'int', nopick: true }), false); }
    });
    /* 主軸 → 可動鉄心のレバーと、可動鉄心 */
    G.rod([0, SHY, SHZ], [0, 1.36 - 0.22 * c, mz], 0.055, 0x8c939a, Q('rod', 'zinc', I), 4);
    G.at(0, gap, 0, function () { G.fix('arm', function (g) { g.box(2.1, 0.12, 0.74, 0, 1.16, mz, 0x9aa1a7, Q('arm', 'core', I), 0.01); g.cyl(0.06, 0.3, 0, 1.25, mz, 0xb8bcc0, 'x', Q('arm', 'silver', I)); }); });
    /* コイル（中央の鉄心に、下が投入・上が引外し）・引外しばね・LS1 */
    var burn = st.burnt; G.fix('coil' + (burn ? 'x' : ''), function (g) { wound(g, 0.2, 0.42, 0.36, 9, 0, 0.6, mz, burn ? 0x2b2420 : 0xb8743f, Q('cc', 'coil', I)); wound(g, 0.2, 0.36, 0.2, 5, 0, 0.93, mz, 0x9a5f8a, Q('tc', 'coil', I)); [0.41, 0.79, 0.82, 1.04].forEach(function (y, i) { g.lathe([[0.18, -0.012], [i < 2 ? 0.45 : 0.4, -0.012], [i < 2 ? 0.45 : 0.4, 0.012], [0.18, 0.012]], 0, y, mz, 0xe9e4d6, Q(i < 2 ? 'cc' : 'tc', 'plastic', I), { seg: 32 }); }); });
    if (st.ccCur) G.lathe([[0.425, -0.15], [0.44, -0.15], [0.44, 0.15], [0.425, 0.15]], 0, 0.6, mz, 0xffa030, Q('cc', 'glow', { layer: 'int', emit: 0.9, alpha: 0.5 }), { seg: 32 }); if (st.tcCur) G.lathe([[0.365, -0.08], [0.38, -0.08], [0.38, 0.08], [0.365, 0.08]], 0, 0.93, mz, 0xffa030, Q('tc', 'glow', { layer: 'int', emit: 0.9, alpha: 0.5 }), { seg: 32 });
    [-0.93, 0.93].forEach(function (x) { G.spring([x, 0.58, mz], [x, 1.1 + gap, mz], 0.13, 6, 0.024, 0x4f86c0, Q('spring', 'steel', I)); });
    G.box(0.2, 0.2, 0.16, -0.72, 1.42, mz + 0.5, 0x2a2e33, Q('ls1', 'plastic', I), 0.02); G.rod([-0.72, 1.32, mz + 0.5], [-0.72, 1.24 + gap * 0.4, mz + 0.36], 0.02, 0xd8b04a, Q('ls1', 'cu', I)); G.cyl(0.035, 0.03, -0.72, 1.45, mz + 0.59, c > 0.9 && !st.ls1bad ? 0x59d27a : 0xffb347, 'z', Q('ls1', 'glow', { layer: 'int', emit: 1.4 }));
    /* LS2 の横棒（ヒューズの前の端。ストライカで押される） */
    var sb = 0.1 * (st.striker || 0) * (st.ls2bad ? 0 : 1); G.box(2.95, 0.07, 0.05, 0, FY, ZF + 0.26 + sb, 0x9aa1a7, Q('ls2', 'zinc')); [-1.42, 1.42].forEach(function (x) { G.box(0.05, 0.4, 0.05, x, FY - 0.2, ZF + 0.26 + sb * 0.5, 0x9aa1a7, Q('ls2', 'zinc')); }); G.box(0.2, 0.26, 0.2, 1.62, FY - 0.3, ZF + 0.2, 0x2a2e33, Q('ls2', 'plastic'), 0.02); G.cyl(0.035, 0.03, 1.62, FY - 0.24, ZF + 0.31, st.striker > 0.5 && !st.ls2bad ? 0xff4a3a : 0x59d27a, 'z', Q('ls2', 'glow', { emit: 1.4 }));
    /* 入切表示・手動引外しレバー */
    G.box(0.32, 0.22, 0.02, 0.9, 1.56, FP - 0.02, c > 0.5 ? 0xc0392b : 0x2f8a4e, Q('aux', 'paint')); G.decal(0.3, 0.2, 0.9, 1.56, FP - 0.008, { t: c > 0.5 ? '入' : '切', fg: '#fff', px: 90, fs: 0.9 }, Q('aux'));
    if (!st.E) G.at(-0.37, 0.8, FP + 0.02, function () { G.fix('tlev', function (g) { g.box(0.6, 0.09, 0.05, 0.1, 0, 0.08, 0xd9a227, Q('trip', 'paint'), 0.02); g.cyl(0.07, 0.1, -0.15, 0, 0.05, 0xb8bcc0, 'z', Q('trip', 'silver')); g.cyl(0.07, 0.12, 0.38, 0, 0.12, 0x2c2c2a, 'z', Q('trip', 'plastic')); }); }, { rz: -(st.lev || 0) * 0.6 });
    if (mode === 'ext') return;
    /* 主回路の電流（往路：上の端子 → ヒューズ → 真空バルブ → 下の端子） */
    if (st.load && c > 0.9) PH.forEach(function (ph) {
      var x = PX[ph]; if (st.blown && ph === 'V' && !(st.farc > 0.02)) return;
      G.flow([[x, JU, ZJ], [x, JU, ZR - 0.05], [x, FY, ZR], [x, FY, ZF - 0.08], [x, VY + 0.76, ZF - 0.1], [x, VY + 0.76, VZ], [x, VB + 0.06, VZ], [x, 1.8, -0.85], [x, JL, -1.38], [x, JL, ZJ]], { col: st.fault && ph === 'V' ? 'bad' : 'cur', speed: st.fault && ph === 'V' ? 1.2 : 0.45, m: { part: 'vi' } });
    });
    /* 操作コイルの電流（制御回路） */
    if (st.ccCur) G.flow(ring(0.46, 0.6, mz), { speed: 0.5, col: st.burnt ? 'bad' : 'cur', m: { part: 'cc', layer: 'int' } });
    if (st.tcCur) G.flow(ring(0.4, 0.93, mz), { speed: 0.5, m: { part: 'tc', layer: 'int' } });
    if (c > 0.9 && (st.pmHold || st.ccCur)) [-1, 1].forEach(function (s) { G.flux([[0, 1.12, mz + 0.42], [s * 0.63, 1.12, mz + 0.42], [s * 0.63, 0.32, mz + 0.42], [0, 0.32, mz + 0.42], [0, 1.12, mz + 0.42]], { speed: 0.4, w: 2.2, m: { part: 'pm', layer: 'int' } }); });
  }
  function ring(r, y, z) { var a = [], i; for (i = 0; i <= 20; i++) a.push([r * Math.sin(i / 20 * 6.283), y, z + r * Math.cos(i / 20 * 6.283)]); return a; }
  function wound(g, r0, r1, h, n, x, y, z, col, m) { var pr = [[r0, -h / 2]], i; for (i = 0; i < n; i++) { var q = -h / 2 + h * i / n, s = h / n; pr.push([r1 - s * 0.25, q + s * 0.02], [r1, q + s * 0.3], [r1, q + s * 0.7], [r1 - s * 0.25, q + s * 0.98]); } pr.push([r0, h / 2], [r0, -h / 2]); g.lathe(pr, x, y, z, col, m, { seg: 36 }); }
  /* 主回路接触子（つかむ形は模式） */
  function jaw(g, x, y, m) { for (var i = 0; i < 10; i++) { var a = i / 10 * 6.283; g.at(x + 0.13 * Math.cos(a), y + 0.13 * Math.sin(a), ZJ + 0.24, function () { g.box(0.045, 0.06, 0.48, 0, 0, 0, 0xc9a07a, m, 0.012); }, { rz: a }); } g.lathe([[0.155, -0.02], [0.175, -0.02], [0.175, 0.02], [0.155, 0.02]], x, y, ZJ + 0.3, 0x9aa1a7, m, { axis: 'z', seg: 32 }); g.cyl(0.1, 0.16, x, y, ZJ + 0.42, CU, 'z', m); }
  function tint(m, st, mode) {
    if (mode === 'ext' || !st.live || !m.cond) return null;
    var c = st.closed > 0.5, b = st.blown && m.ph === 'V' && !(st.farc > 0.02), on = m.cond === 'src' || ((m.cond === 'fz' || m.cond === 'mid') && !b) || (m.cond === 'ld' && c && !b);
    if (on) return { c: [240, 153, 123], k: 0.55 };
    return null;
  }
  var labels = [
    { part: 'vi', t: '真空バルブ', p: [PX.U - 0.6, VY, VZ] },
    { part: 'fuse', t: '電力ヒューズ（PF）', p: [PX.W + 0.8, FY + 0.3, -0.9] },
    { part: 'term', t: '上部接触子（電源側）', p: [0, JU, ZJ + 0.1] },
    { t: '下部接触子（負荷側）', p: [0, JL, ZJ + 0.1] },
    { part: 'trip', t: '手動引外しレバー', p: [-0.37, 0.55, FP + 0.3], layer: 'ext-only' },
    { part: 'aux', t: '入切表示', p: [0.9, 1.85, FP + 0.2], layer: 'ext-only' },
    { part: 'aux', t: '動作回数計', p: [-1.07, 1.3, FP + 0.2], layer: 'ext-only' },
    { part: 'rod', t: '絶縁操作ロッド', p: [PX.U - 0.5, 1.6, -0.35], layer: 'int' },
    { part: 'cc', t: '投入コイル', p: [0, 0.6, MC[2] + 0.42], layer: 'int' },
    { part: 'pm', t: '永久磁石', p: [-0.63, 0.9, MC[2] + 0.4], layer: 'int' },
    { part: 'arm', t: '可動鉄心', p: [0.3, 1.35 + 0.22, MC[2] + 0.6], layer: 'int' },
    { part: 'tc', t: '引外しコイル', p: [0, 0.93, MC[2] + 0.36], layer: 'int' },
    { part: 'spring', t: '引外しばね', p: [-0.93, 0.85, MC[2]], layer: 'int' },
    { part: 'ls2', t: 'ヒューズ溶断検出 LS2', p: [-1.2, FY + 0.35, ZF + 0.4], layer: 'int' },
    { t: 'V相ヒューズ溶断', p: [0, FY + 0.25, -0.9], hot: true, layer: 'int', when: function (s) { return s.blown; } }
  ];
  var base = { closed: 0, live: true, load: false, ccCur: false, tcCur: false, pmHold: false, blown: false, striker: 0, fault: false };
  var scenarios = [
    { name: '投入（ラッチ式）', steps: [
      { t: '切：電源側は充電されている', x: '主接点は開いていて、電源側の端子とヒューズだけ充電されている（オレンジ）。', s: 'ok', st: { closed: 0, load: false, ccCur: false, tcCur: false, pmHold: false, blown: false, striker: 0, fault: false } },
      { t: '「入」の指令：投入コイルが励磁される', x: '投入コイルに電流が流れ、固定鉄心と可動鉄心のあいだに磁束ができる。', s: 'ok', st: { ccCur: true } },
      { t: '可動鉄心が吸引され、主接点が閉じる', x: '可動鉄心が固定鉄心に吸い付き、主軸と絶縁操作ロッドが3相の可動接点を押し上げる。引外しばねは押し縮められる。', s: 'ok', st: { closed: 1 } },
      { t: 'LS1 が投入コイルの電流を切り、永久磁石が保持する', x: '投入が終わると LS1 が投入コイルの電流を切る。そのあとは永久磁石の磁束（青い破線）で「入」を保持する。制御電源が切れても「入」のまま。', s: 'ok', st: { ccCur: false, pmHold: true, load: true } }
    ] },
    { name: '引外し（ラッチ式）', steps: [
      { t: '入：永久磁石で保持中', x: '負荷電流が流れている。', s: 'ok', st: { closed: 1, load: true, ccCur: false, tcCur: false, pmHold: true, blown: false, striker: 0, fault: false } },
      { t: '「切」の指令：引外しコイルが励磁される', x: '引外しコイルの磁束が、永久磁石の磁束を打ち消す。保持する力がなくなる。', s: 'warn', st: { tcCur: true, pmHold: false } },
      { t: '引外しばねで開く', x: '引外しばねが可動鉄心を押し戻し、3相の主接点が開く。真空バルブの中で負荷電流が切れる。', s: 'ok', st: { closed: 0, load: false, tcCur: false } }
    ] },
    { name: '常時励磁式との違い', steps: [
      { t: '常時励磁式（E）は、コイルの電流で「入」を保つ', x: '常時励磁式は、保持コイルに電流を流し続けて「入」を保つ。このモデルはラッチ式（L）なので、保持は永久磁石。', s: 'ok', st: { closed: 1, load: true, pmHold: true, ccCur: false, tcCur: false } },
      { t: '制御電源が切れると', x: '常時励磁式は、制御電源が16msほど切れただけでも開く（カタログ p.22）。ラッチ式は永久磁石で保持しているので開かない。停電後の自動再始動を避けたい電動機などは常時励磁式、電源が切れても入れておきたい回路はラッチ式、と使い分ける。', s: 'warn', st: {} }
    ] },
    { name: 'ヒューズ溶断（短絡）', steps: [
      { t: 'V相の負荷側で短絡', x: '短絡電流（赤い粒）が流れる。接触器は負荷電流の開閉用で、短絡電流は電力ヒューズが切る。', s: 'ng', st: { closed: 1, load: true, pmHold: true, fault: true, blown: false, striker: 0, ccCur: false, tcCur: false } },
      { t: '電力ヒューズが溶断する', x: 'V相のヒューズが限流遮断する。U相・W相はまだ流れている（欠相）。', s: 'ng', st: { blown: true, fault: false, striker: 1 } },
      { t: '溶断検出（LS2）で接触器が引き外される', x: 'ストライカが溶断検出の横棒を押して LS2 が動き、引外しコイルが励磁されて3相とも開く。欠相運転を防ぐ。', s: 'warn', st: { tcCur: true, pmHold: false, closed: 0, load: false }, hz: '溶断したヒューズは3相とも交換を検討し、原因を調べてから投入する（手順はメーカーの取扱説明書に従う）。' }
    ] }
  ];
  /* ---------- いじる ---------- */
  function isOn(L) { return L.closed > 0.5; }
  function openSeq(L, first) { return first.concat([{ t: '引外しばねで主接点が開き、真空の中で電流が切れる', p: 'spring', st: { closed: 0, tcCur: false, ccCur: false, pmHold: false, lev: 0 }, d: 0.35 }, { t: 'アークは電流がゼロになる点で消える', p: 'vi', st: { load: false } }]); }
  var ops = {
    init: { closed: 0, live: true, load: false, ccCur: false, tcCur: false, pmHold: false, blown: false, striker: 0, fault: false, farc: 0, E: false, pwr: true, lev: 0, ls1bad: false, ls2bad: false, burnt: false },
    hello: '「入」の指令を出してください', about: 'コイルに流れる電流と、保持のしかたに注目。ラッチ式と常時励磁式を切り替えて、停電させてみると違いがわかります。',
    tries: [{ t: 'ラッチ式で制御電源が切れたら？', ops: ['on', 'pwr'] }, { t: '常時励磁式で制御電源が切れたら？', ops: ['type', 'on', 'pwr'] }, { t: '短絡したら、だれが切る？', ops: ['on', 'short'] }, { t: '溶断検出が動かなかったら？', ops: ['ls2f', 'on', 'short'] }, { t: '投入コイルの電流が切れなかったら？', ops: ['ls1f', 'on'] }],
    read: function (s) { return [['主接点', isOn(s) ? '入' : '切', isOn(s) ? 'on' : 'good'], ['保持', !isOn(s) ? '—' : s.E ? 'コイルの電流' : '永久磁石'], ['投入コイル', s.burnt ? '焼損' : s.ccCur ? '電流あり' : '電流なし', s.burnt ? 'on' : s.ccCur ? 'warn' : ''], ['制御電源', s.pwr ? 'あり' : 'なし', s.pwr ? 'good' : 'warn'], ['V相ヒューズ', s.blown ? '溶断' : '健全', s.blown ? 'on' : 'good'], ['負荷', !isOn(s) ? '停止' : s.blown ? '欠相で運転' : '運転中', isOn(s) && s.blown ? 'on' : '']]; },
    list: [
      { id: 'on', g: '操作する', t: '「入」の指令を出す', tag: '投入コイル', part: 'cc', at: [0, 0.6, MC[2] + 0.45], show: function (L) { return !isOn(L); }, do: function (L) {
        if (!L.pwr) return { s: 'warn', t: '何も起きない', x: '制御電源がないので、投入コイルに電流が流れない。遮断器のような手動の投入レバーは、このカタログの外形図には描かれていない。', seq: [{ t: '指令を出しても、コイルに電流が流れない', p: 'cc', s: 'warn' }] };
        if (L.burnt) return { s: 'ng', t: '投入コイルが焼損していて入らない', x: '原因（LS1）を直し、コイルを交換する。', seq: [{ t: 'コイルに電流が流れない', p: 'cc', s: 'ng' }] };
        if (L.blown) return { s: 'warn', t: '先にヒューズを交換する', x: '溶断したまま入れると、V相が来ない欠相になる。', seq: [{ t: 'V相のヒューズが溶断したまま', p: 'fuse', s: 'warn' }] };
        var q = [{ t: '投入コイルに電流が流れ、磁束ができる', p: 'cc', st: { ccCur: true } }, { t: '可動鉄心が吸引され、主軸を回して3相の接点を閉じる', p: 'arm', st: { closed: 1, load: true }, d: 0.4 }];
        if (L.E) return { t: '「入」になった。コイルの電流で保持中', x: '常時励磁式は、「入」のあいだずっと保持用の電流を流し続ける。電流が切れると開く。', seq: q.concat([{ t: '保持用の電流を流し続ける', p: 'cc' }]) };
        if (L.ls1bad) return { s: 'ng', t: '投入コイルが焼損した', x: '接点は閉じて負荷も動くので、外からは正常に見える。しかし投入コイルに電流が流れ続け、過熱した。', hz: '投入用のコイルは、短い時間だけ大きな電流を流すつくりが一般的。「入」のあとのコイルのうなり・においに注意する。', seq: q.concat([{ t: 'LS1 が開かず、投入コイルに電流が流れ続ける', p: 'ls1', s: 'ng', w: 1.8 }, { t: '投入コイルが過熱して焼損する', p: 'cc', s: 'ng', st: { burnt: true, ccCur: false, pmHold: true } }]) };
        return { t: '「入」になった。永久磁石が保持中', x: '投入が終わると、コイルの電流はもういらない。注油も電気もいらない保持のしかた。', seq: q.concat([{ t: 'LS1 が投入コイルの電流を切る', p: 'ls1', st: { ccCur: false } }, { t: '永久磁石の磁束（青い破線）が「入」を保つ', p: 'pm', st: { pmHold: true } }]) };
      } },
      { id: 'off', g: '操作する', t: '「切」の指令を出す', tag: '引外しコイル', part: 'tc', at: [0, 0.93, MC[2] + 0.4], show: isOn, do: function (L) {
        if (L.E) return { t: '「切」になった', x: '保持用の電流を切るだけで開く。', seq: openSeq(L, [{ t: '保持用の電流を切る', p: 'cc', st: { ccCur: false } }]) };
        if (!L.pwr) return { s: 'warn', t: '電気では切れない', x: '制御電源がないので、引外しコイルに電流が流れない。下の「手動引外しレバーを引く」で切る。', seq: [{ t: '指令を出しても、引外しコイルに電流が流れない', p: 'tc', s: 'warn' }] };
        return { t: '「切」になった', x: '引外しコイルの磁束が、永久磁石の磁束を打ち消す。引き離すのではなく「手を離させる」しくみ。', seq: openSeq(L, [{ t: '引外しコイルに電流が流れる', p: 'tc', st: { tcCur: true } }, { t: '永久磁石の磁束が打ち消され、保持が外れる', p: 'pm', st: { pmHold: false } }]) };
      } },
      { id: 'hand', g: '操作する', t: '手動引外しレバーを引く', tag: '手動引外し', part: 'trip', at: [-0.1, 0.8, FP + 0.15], show: function (L) { return !L.E; }, do: function (L) { return isOn(L) ? { t: '手で「切」にした', x: '制御電源がなくても切れる。レバーが保持を外す中の仕組みは資料で確認できていないため、動きは模式。', seq: openSeq(L, [{ t: 'レバーを回す', p: 'trip', st: { lev: 1 } }]) } : { t: 'もう「切」になっている', x: '', seq: [{ t: 'レバーを回しても変わらない', p: 'trip', st: { lev: 1 }, w: 0.6 }, { t: 'レバーがもどる', p: 'trip', st: { lev: 0 } }] }; } },
      { id: 'pwr', g: '条件を変える', t: function (L) { return L.pwr ? '制御電源を切る' : '制御電源をもどす'; }, part: 'aux', do: function (L) {
        if (!L.pwr) return { t: '制御電源がもどった', x: L.E && !isOn(L) ? '「切」のまま。もう一度「入」の指令を出すまで動かない。停電が復旧したとき、機械が急に動き出さない。' : '', seq: [{ t: '制御電源がもどる', p: 'aux', st: { pwr: true } }] };
        if (isOn(L) && L.E) return { s: 'warn', t: '停電と同時に開いた', x: '保持用の電流がなくなり、ばねで開いた。カタログでは、16ms ほど制御電源が切れただけでも開くとある。', hz: '電動機など、停電のあとに勝手に動き出しては困る負荷に向く。', seq: openSeq(L, [{ t: '制御電源がなくなり、保持用の電流が切れる', p: 'cc', s: 'warn', st: { pwr: false, ccCur: false } }]) };
        return { t: isOn(L) ? '「入」のまま変わらない' : '「切」のまま', x: isOn(L) ? '永久磁石が保持しているので、電気がなくても開かない。変圧器など、停電のたびに切れては困る負荷に向く。その代わり、電気では切れなくなる。' : 'この状態で「入」の指令を出しても動かない。', seq: [{ t: '制御電源がなくなる', p: 'aux', s: 'warn', st: { pwr: false } }].concat(isOn(L) ? [{ t: '永久磁石は、そのまま保持を続ける', p: 'pm' }] : []) };
      } },
      { id: 'type', g: '条件を変える', t: function (L) { return L.E ? 'ラッチ式（L）に替える' : '常時励磁式（E）に替える'; }, part: 'pm', do: function (L) { if (isOn(L)) return { s: 'warn', t: '先に「切」にする', x: '本物は、機械そのものが別になる。', seq: [] }; return { t: L.E ? 'ラッチ式にした' : '常時励磁式にした', x: L.E ? '永久磁石で保持する方式。形名の末尾は L。' : 'コイルに電流を流し続けて保持する方式。形名の末尾は E。手動引外しレバーはない。', hz: 'この模型では同じ形のまま、動きだけを切り替えている。', seq: [{ t: L.E ? '保持のしかたを、永久磁石にする' : '保持のしかたを、コイルの電流にする', p: L.E ? 'pm' : 'cc', st: { E: !L.E } }] }; } },
      { id: 'short', g: '事故を起こす', t: 'V相の負荷側で短絡させる', tag: '短絡', part: 'fuse', at: [0, JL, ZJ + 0.1], show: function (L) { return !L.blown; }, do: function (L) {
        if (!isOn(L)) return { t: '「切」なので電流は流れない', x: '「入」にしてから試す。', seq: [] };
        var a = [{ t: 'V相に短絡電流が流れる', p: 'vi', s: 'ng', st: { fault: true } }, { t: '電力ヒューズが溶け、限流して切る', p: 'fuse', s: 'warn', st: { blown: true, farc: 1 }, d: 0.2, w: 1.5 }, { t: 'ストライカが前へ飛び出す', p: 'ls2', st: { farc: 0, fault: false, striker: 1 } }];
        if (L.ls2bad) return { s: 'ng', t: '欠相のまま運転が続く', x: 'ヒューズは短絡を切ったが、接触器が開かない。U相とW相だけが残り、三相の電動機は過熱する。', hz: '「切」にして止める。', seq: a.concat([{ t: 'LS2 が動かず、接触器は「入」のまま', p: 'ls2', s: 'ng' }]) };
        if (!L.pwr) return { s: 'ng', t: '引外しコイルが動かず、欠相が続く', x: '溶断は検出しても、制御電源がないので引き外せない。手動引外しレバーで切る。', seq: a.concat([{ t: 'LS2 は動いたが、引外しコイルに電流が流れない', p: 'tc', s: 'ng' }]) };
        return { s: 'warn', t: 'ヒューズが切り、接触器が3相とも開いた', x: '接触器は負荷電流をひんぱんに入・切するのが役目で、短絡電流はヒューズが受け持つ。', hz: 'ヒューズを替えて原因を直すまで、投入しない。', seq: a.concat(openSeq(L, [L.E ? { t: 'LS2 が動き、保持用の電流を切る', p: 'ls2', st: { ccCur: false } } : { t: 'LS2 が動き、引外しコイルに電流が流れる', p: 'ls2', st: { tcCur: true, pmHold: false } }])) };
      } },
      { id: 'fuse', g: '事故を起こす', t: '電力ヒューズを交換する', tag: 'ヒューズ交換', part: 'fuse', at: [0, FY + 0.3, -0.9], show: function (L) { return L.blown; }, do: function (L) { return isOn(L) ? { s: 'ng', t: 'まだ「入」。触れない', x: 'V相が切れていても、U相とW相には電流が流れている。先に「切」にする。', seq: [{ t: 'ヒューズは充電されている', p: 'fuse', s: 'ng' }] } : { t: '新しいヒューズにした', x: '1本だけでなく、3相とも交換を検討する。残りの2本も短絡電流で傷んでいることがある。', hz: '模型では省略しているが、実際は台車を引き出し、検電してから作業する。', seq: [{ t: '溶断したヒューズを替え、LS2 をもどす', p: 'fuse', st: { blown: false, striker: 0 } }] }; } },
      { id: 'ls1f', g: 'わざと故障させる', bad: true, t: function (L) { return L.ls1bad ? 'LS1 とコイルを直す' : 'LS1 が開かないようにする'; }, on: function (L) { return L.ls1bad; }, part: 'ls1', do: function (L) { return L.ls1bad ? { t: 'LS1 とコイルを直した', x: '', seq: [{ t: 'LS1 を直し、投入コイルを交換する', p: 'ls1', st: { ls1bad: false, burnt: false } }] } : { s: 'warn', t: 'LS1 の接点が溶着した', x: '次の投入で違いが出る。', seq: [{ t: 'LS1 の接点が、閉じたままになる', p: 'ls1', s: 'warn', st: { ls1bad: true } }] }; } },
      { id: 'ls2f', g: 'わざと故障させる', bad: true, t: function (L) { return L.ls2bad ? '溶断検出（LS2）を直す' : '溶断検出（LS2）を動かなくする'; }, on: function (L) { return L.ls2bad; }, part: 'ls2', do: function (L) { return L.ls2bad ? { t: '溶断検出を直した', x: '', seq: [{ t: 'LS2 を直す', p: 'ls2', st: { ls2bad: false } }] } : { s: 'warn', t: 'ふだんの入・切では気づかない', x: 'ヒューズが溶断したときに初めて困る。', seq: [{ t: 'LS2 が固着する', p: 'ls2', s: 'warn', st: { ls2bad: true } }] }; } }
    ]
  };
  function explode(part, m, c) { var y = c ? c[1] : 0, z = c ? c[2] : 0; return { barrier: z > 1.2 ? [0, 0, 3.4] : [0, 2.4, 0], fuse: [0, 1.3, 0], ls2: [0, 1.3, 1.5], frame: z > 1.2 ? [0, 0, 2.6] : z < -2.2 && y > 2 ? [0, 0, -2.6] : [0, -0.8, 0], aux: z > 1.2 ? [0, 0, 3.4] : [1.6, 0, 1.3], trip: [0, -0.2, 3.6], vi: [0, 0.4, 0], term: [0, y > 3.4 ? 0.8 : 0, -1.3], rod: [0, 0, 0], mech: [0, -0.2, 0.9], fixcore: [0, -0.1, 1.5], pm: [c && c[0] < 0 ? -0.6 : 0.6, 0.35, 1.5], cc: [0, 0.9, 1.5], tc: [0, 1.15, 1.5], arm: [0, 1.6, 1.5], spring: [c && c[0] < 0 ? -0.5 : 0.5, 0.8, 1.5], ls1: [-1.2, 0.8, 1.5] }[part] || [0, 0, 0]; }

  function stateList(st) { return [['主接点', st.closed > 0.5 ? '入' : '切', false], ['投入コイル', st.ccCur ? '励磁' : '無励磁', false], ['引外しコイル', st.tcCur ? '励磁' : '無励磁', false], ['保持', st.closed > 0.5 ? (st.pmHold ? '永久磁石' : '保持なし') : '—', false], ['V相ヒューズ', st.blown ? '溶断' : '健全', !!st.blown]]; }
  function svgUpdate(svg, st) {
    var s = svg.querySelector('#vs-sw'); if (s) s.setAttribute('d', st.closed > 0.5 ? 'M210 60 V100' : 'M210 100 L190 64');
    var b = svg.querySelector('#vs-blow'); if (b) b.style.display = st.blown ? '' : 'none';
    var cc = svg.querySelector('#vs-cc'); if (cc) cc.setAttribute('fill', st.ccCur ? '#f2b233' : '#fff');
    var tc = svg.querySelector('#vs-tc'); if (tc) tc.setAttribute('fill', st.tcCur ? '#f2b233' : '#fff');
  }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.vcs = {
    title: '高圧真空電磁接触器 VCS', parts: parts, partOrder: ['term', 'fuse', 'barrier', 'vi', 'rod', 'mech', 'aux', 'trip', 'frame', 'fixcore', 'arm', 'cc', 'pm', 'tc', 'spring', 'ls1', 'ls2'],
    ops: ops, explode: explode,
    initial: base, build: build, tint: tint, labels: labels, scenarios: scenarios, stateList: stateList, svg: '#vcsWire', svgUpdate: svgUpdate,
    view: { yaw: -0.75, pitch: 0.25 }, modeView: { op: { yaw: -0.5, pitch: 0.16 }, exp: { yaw: -0.85, pitch: 0.18 } },
    views: { front: { label: '正面', yaw: 0, pitch: 0.08 }, side: { label: '横', yaw: -1.57, pitch: 0.08 }, back: { label: '後ろ', yaw: 2.5, pitch: 0.2 }, mag: { label: '電磁石', yaw: -0.4, pitch: 0.2, zoom: 2.6, target: [0, 0.9, 0.7], mode: 'int' } },
    banner: { ext: ['参考：三菱電機 VZ-E コンビネーション 200A・ラッチ式', '外形とヒューズ・接触子の位置はカタログの外形図（Figure 3.2）に合わせた'], int: ['!電磁石・ばね・リンク・真空バルブの形と位置は模式（動作の順番は資料どおり）'], op: ['!動きは模式・時間は表していない'], wire: [] }
  };
})();
