/* 引出形VCB（参考：三菱電機 VF-8D 引出形・電動ばね操作、カタログ K-K06-5-C7085-R）
   資料で確かめたこと
   ・外形と前面の並び（p.19 図4.24）：幅480・全高378・フロントプレートから接触子先端まで411、上部接触子は床から340・下部接触子は178、
     車輪φ60（前の車輪は前面から40、前後190、外幅438）、相間130。開閉表示器・ばね蓄勢表示器・手動蓄勢ハンドル挿入口・入切レバー・
     動作回数計・取手・制御回路プラグ・挿入/引出ハンドル挿入口・インターロックレバー・インターロックピン・接地端子
   ・操作（p.34〜35）：手動蓄勢は時計方向に約10回転、入切レバーは押し下げて「入」・押し上げて「切」
   ・制御回路（p.34〜35 図5.4）：LS1＝ばね蓄勢の検出、LS2＝電動機の起動/停止、52X＝ポンピング防止、52Y＝電動機用の補助リレー。
     投入ばねの蓄勢は「引外したあと」に始まる。引外しコイルの記号は STC（このページでは TC と書く）
   ・定格開極時間0.035秒、定格遮断時間3サイクル、電動機の蓄勢時間 約6秒、補助スイッチは電動ばね操作で5a5b
   「入」のまま引き出せないインタロックは、東芝 V4C/V6C・V4D/V6D カタログ CKSL-0102 の記述で確かめた。
   操作機構の中（主軸・カム・キャッチ・補助スイッチの位置と形）は、公開カタログに構造図がなく模式。
   1 = 100mm。x＝左右、y＝床からの高さ、z＝手前。時間と電流の大きさは表さない */
(function () {
  'use strict';
  var PX = { U: -1.3, V: 0, W: 1.3 }, PHS = ['U', 'V', 'W'], FP = 2.25, FA = 2.3, YU = 3.4, YL = 1.78, ZT = -1.86, ZV = 0.13, VY = 2.65;
  var CU = 0xc9874a, SV = 0xc9cacc, ST = 0x8c939a, DK = 0x55595e, BLK = 0x2c2c2a, GRY = 0xa6aba6, FACE = 0x3e464d, BRN = 0x7d4631, ZN = 0xd9a227, WT = 0x3f8fe0, WC = 0x5f9e3c, WM = 0xb07ad0;
  var SHY = 1.05, SHZ = 0.95, CAY = 2.05, CAZ = 1.42, PIT = Math.PI;
  var parts = {
    front: { name: 'フロントプレート（前面の板）', role: '操作する人と、中のばね・主回路を仕切る板。表示器、レバー、ハンドルの挿入口がまとまっている。', links: ['indicator', 'lever', 'charge'], ev: 'doc', note: '幅480・上端が床から378mm、部品の並びはカタログ p.19 図4.24。色と細かな形は模式。' },
    indicator: { name: '開閉表示器', role: '主接点の「入・切」を前から見る窓。主軸の動きと連動する。', touch: '自分では動かせない。レバーや継電器で主接点が動くと、赤「入」・緑「切」が入れ替わる。', trouble: '表示が「切」でも、52a が開いたことまではわからない。TC に電流が流れ続けていないかは別に確かめる。', links: ['shaft', 'aux'], ev: 'doc', note: '名前と位置は図4.24。色は模式。' },
    sprind: { name: 'ばね蓄勢表示器', role: '投入ばねが蓄勢されているか（次に「入」にできるか）を見る窓。', touch: '電動機か手動ハンドルで蓄勢すると「蓄勢」に変わる。「放勢」のままでは入らない。', links: ['cspring', 'motor', 'charge'], ev: 'doc', note: '名前と位置は図4.24。表示の文字と色は模式。' },
    lever: { name: '入切レバー', role: '電気を使わず、手で投入・引外しをするレバー。', touch: '押し下げると「入」、押し上げると「切」。「入」は投入ばねが蓄勢されているときだけできる。「切」は操作電源がなくてもできる。', links: ['ccatch', 'latch'], ev: 'doc', note: '操作の向きはカタログ p.35、位置は図4.24。形は模式。' },
    charge: { name: '手動蓄勢ハンドル挿入口', role: '操作電源がないときに、ハンドルを差して投入ばねを手で蓄勢する穴。', touch: '時計方向に約10回まわすと、投入ばねが蓄勢される。', links: ['cspring', 'sprind'], ev: 'doc', note: '約10回転はカタログ p.35、位置は図4.24。' },
    counter: { name: '動作回数計', role: '開閉した回数を数える。点検や更新の時期を決める目安になる。', touch: '投入するたびに1つ進む（この模型での数え方）。', links: ['shaft'], ev: 'doc', note: '名前と位置は図4.24。数字の進み方は模式。' },
    plate: { name: '銘板', role: '形式・定格電圧・定格電流・定格遮断電流・製造年などが書いてある。取扱説明書や部品を探すときの手がかり。', links: ['front'], ev: 'simp', note: '位置と文字は模式。' },
    grip: { name: '取手（左右）', role: '台車を出し入れするときに持つところ。', links: ['front', 'wheel'], ev: 'doc', note: '左右2か所（図4.24）。形は模式。' },
    plug: { name: '制御回路プラグ', role: '操作電源と67などの外部回路を、VCB の中の TC・CC・電動機・補助スイッチにつなぐ。', touch: '抜くと、電気での投入・引外し・蓄勢が全部できなくなる。手のレバーは使える。', trouble: '接触不良だと、67 が動いても引外せない。', links: ['aux', 'tc', 'cc', 'motor'], ev: 'doc', note: '前面の右側（図4.24、制御プラグ方式A）。形は模式。端子番号は展開接続図で確かめる。' },
    drawh: { name: '挿入／引出ハンドル挿入口', role: 'ハンドルを差して、VCB を「接続位置」と「試験・断路位置」のあいだで動かす穴。', touch: '「切」のときに回すと、主回路の接触子が抜けて断路位置へ出てくる。「入」のときは動かない。', links: ['ilock', 'cradle', 'terminal'], ev: 'doc', note: '名前と位置は図4.24。動かす距離は模式。' },
    ilock: { name: 'インターロックレバー・ピン', role: '「入」のまま主回路の接触子を抜き差しできないように止める仕掛け。', touch: '「切」なら解除できる。「入」のときはロックされていて、引き出せない。', trouble: 'もし「入」のまま抜けると、断路器で負荷電流を切るのと同じで、接触子にアークが出る。', links: ['drawh', 'shaft', 'cradle'], ev: 'simp', note: '名前は図4.24。「入」ではロックされることは東芝 V4D/V6D カタログ（CKSL-0102）で確かめた。VF-8D での形と動きは模式。' },
    gnd: { name: '接地端子', role: '台車と外箱を、盤の接地につなぐ端子。', links: ['wheel', 'cradle'], ev: 'doc', note: '名前と位置は図4.24。' },
    wheel: { name: '台車・車輪', role: '盤の中で VCB を出し入れする台。', links: ['cradle', 'gnd'], ev: 'doc', note: '車輪φ60、前の車輪は前面から40mm、前後190mm、外幅438mm（図4.24）。台の形は模式。' },
    terminal: { name: '上部接触子（主回路端子）', role: '盤の上側の導体（母線側）につながる。指のように並んだ接触子が、盤側の導体を外からばねでつかむ。', touch: 'VCB を引き出すと、盤側の導体から抜ける。', trouble: '接触圧が落ちたり汚れたりすると、接触抵抗が増えて発熱する。', links: ['fixc', 'bus'], ev: 'doc', note: '床から340mm、先端はフロントプレートから411mm、相間130mm（図4.24・4.25）。指の形と本数は模式。' },
    terml: { name: '下部接触子（主回路端子）', role: '盤の下側の導体（負荷側）につながる。', touch: 'VCB を引き出すと、盤側の導体から抜ける。', links: ['flex', 'bus'], ev: 'doc', note: '床から178mm、上部接触子との間隔162mm（図4.24）。指の形と本数は模式。' },
    pole: { name: '絶縁フレーム（各相）', role: '真空バルブと接触子を、相ごとに支えて絶縁する樹脂の枠。', trouble: 'ほこりと湿気がつくと、表面を電流が走る（トラッキング）。点検で清掃する。', links: ['vi', 'terminal', 'terml'], ev: 'simp', note: '高さはフロントプレートとほぼ同じ（図4.24の側面図）。形と色は模式。' },
    vi: { name: '真空バルブ（絶縁容器）', role: '中を高真空に保つ、セラミックなどの筒。この中で主接点を開閉する。', trouble: '真空が失われると電流を切れなくなるおそれがある。外から見てもわからないので、真空チェッカや耐電圧で確かめる。', links: ['fixc', 'movc', 'shield', 'bellows'], ev: 'doc', note: '名前はカタログ。位置と大きさは図4.24の側面図の破線から読み取り。中の形とストロークは模式で、動きは大きめに描いた。' },
    fixc: { name: '固定接点（固定電極）', role: '真空バルブの中の、動かない側の接点。', links: ['movc', 'terminal'], ev: 'simp', note: '真空バルブの一般的な構造（部品名は明電舎カタログ GB48-3208 の構造図にもある）。形は模式。' },
    movc: { name: '可動接点（可動電極）', role: '主軸の動きで上下し、固定接点に当たる・離れるを切り替える接点。', touch: '動く距離はほんの数mm〜十数mm。離れた瞬間に出るアークは、真空の中で広がって、電流がゼロになるところで消える。', links: ['fixc', 'bellows', 'rod', 'flex'], ev: 'simp', note: '一般的な構造。溝の形とストロークは模式。' },
    shield: { name: 'アークシールド', role: 'アークで飛び散った接点の金属の蒸気を受け止め、絶縁容器の内側が汚れて絶縁が落ちるのを防ぐ金属の筒。', links: ['vi', 'movc'], ev: 'simp', note: '一般的な構造。形は模式。' },
    bellows: { name: 'ベローズ', role: '蛇腹の金属の管。真空を保ったまま、可動接点を動かせるようにする。', trouble: '疲労で穴が開くと真空が失われる。動作回数に限りがある理由のひとつ。', links: ['movc', 'vi'], ev: 'simp', note: '一般的な構造。山の数は模式。' },
    flex: { name: '可とう導体', role: '動く可動接点と、動かない下部接触子をつなぐ、曲がる導体。', links: ['movc', 'terml'], ev: 'unk', note: '一般的な構成として描いた。VF-8D での形は未確認。' },
    rod: { name: '絶縁操作ロッド', role: '主軸の動きを各相の可動接点へ伝える棒。高圧の接点と、接地された機構のあいだを絶縁する。', links: ['shaft', 'movc', 'wipe'], ev: 'unk', note: 'ばね操作 VCB の一般的な構成。VF-8D での形は未確認。' },
    wipe: { name: '接圧ばね（ワイプばね）', role: '接点が閉じたあと、さらに押し付けて接触圧をつくるばね。', links: ['rod', 'movc'], ev: 'unk', note: '一般的な構成。VF-8D での形・位置は未確認。カタログには、接点の消耗はわずかでワイプの測定は不要とある（p.42〜43）。' },
    shaft: { name: '主軸', role: '3相の可動接点と補助スイッチを、まとめて動かす1本の軸。', touch: '投入ばねで「入」側へ、開路ばねで「切」側へ回る。', trouble: '途中で引っかかると、主接点の開き方も 52a の切り替わりも中途半端になる。', links: ['rod', 'link', 'ospring', 'latch', 'cam'], ev: 'unk', note: '一般的な構成。形・位置は模式。' },
    cam: { name: '投入カムとカム軸', role: '投入ばねの力で半回転し、主軸を「入」側へ押す。もう半回転すると、ばねが蓄勢された位置へもどる。', links: ['cspring', 'shaft', 'ccatch', 'motor'], ev: 'unk', note: '一般的なばね操作の構成。形・位置は模式。' },
    cspring: { name: '投入ばね', role: '投入するための力をためておくばね。', touch: '蓄勢すると伸びて力がたまる。投入キャッチが外れると一気に縮んで、カムを回す。', trouble: '蓄勢されたまま機構に手を入れると、急に動いてけがをする。点検は放勢してから。', links: ['motor', 'cam', 'ccatch'], ev: 'simp', note: 'ばね操作であることは形式から。形・位置は模式。' },
    motor: { name: 'ばね蓄勢電動機と減速歯車', role: '投入ばねを電気で蓄勢する。', touch: 'この形式では、引外しのあとに LS2 が閉じて自動で回り、約6秒で蓄勢する。', links: ['cspring', 'ls', 'board'], ev: 'doc', note: '動く順番と約6秒はカタログ p.34〜35・p.38。形・位置は模式。' },
    ccatch: { name: '投入キャッチ（投入ラッチ）', role: '蓄勢した投入ばねを止めておく留め金。', touch: '入切レバーを下げるか、CC に電流が流れると外れる。', links: ['cc', 'cam', 'lever'], ev: 'simp', note: 'CC で投入ラッチが外れることはカタログ p.34〜35。形・位置は模式。' },
    cc: { name: '投入コイル（CC）', role: '投入キャッチを外す電磁石。', touch: '投入の指令で電流が流れる。入になると 52b が開いて電流が切れる。', links: ['ccatch', 'aux', 'ls'], ev: 'doc', note: '記号と動きはカタログ p.34〜35。形・位置は模式。' },
    latch: { name: '引外しキャッチ（引外しラッチ）', role: '「入」の状態を保つ留め金。開路ばねの力を、ここ1か所で止めている。', touch: 'レバーを上げるか、TC に電流が流れると外れて、開路ばねで一気に「切」になる。', trouble: '油が固まるなどして外れにくくなると、開くのが遅れる。', links: ['tc', 'shaft', 'ospring', 'lever'], ev: 'simp', note: 'STC で引外しラッチが外れることはカタログ p.34〜35。形・位置は模式。' },
    tc: { name: '引外しコイル（TC・電圧引外しコイル STC）', role: '引外しキャッチを外す電磁石。67 などの継電器の接点が閉じると電流が流れる。', touch: '電流が流れるのは、52a が開くまでのごく短いあいだだけ。', trouble: '52a が開かないと電流が流れ続けて焼損するおそれ。焼損すると、電気では引外せなくなる。', links: ['latch', 'aux', 'plug', 'cmd'], ev: 'doc', note: 'カタログの記号は STC（DC専用。AC操作ではコンデンサ引外し電源装置 CTD で直流にする）。形・位置は模式。' },
    ospring: { name: '開路ばね', role: '「切」にするための力をためるばね。投入するときに、いっしょに引き伸ばされる。', touch: '「入」のあいだは力がたまったまま。だから停電していても、キャッチさえ外せば開く。', links: ['shaft', 'latch'], ev: 'unk', note: '一般的なばね操作の構成。形・位置は模式。' },
    aux: { name: '補助スイッチ（52a・52b）', role: '主軸といっしょに回る小さな接点の集まり。52a は「入」で閉じて TC の回路に、52b は「切」で閉じて CC の回路に入る。', touch: '「切」になった直後に 52a が開いて、TC の電流を切る。', trouble: '溶着したり回らなかったりすると、TC に電流が流れ続ける。', links: ['link', 'tc', 'cc', 'plug'], ev: 'simp', note: '接点数（電動ばね 5a5b）と 52a・52b の役目はカタログ。位置・形は模式。' },
    link: { name: '補助スイッチを回すリンク', role: '主軸の動きを補助スイッチへ伝える細い棒。', trouble: '外れると、主接点は動くのに 52a・52b がそのまま残る。TC が焼ける原因のひとつ。', links: ['shaft', 'aux'], ev: 'unk', note: '形・位置は資料になく模式。' },
    ls: { name: 'リミットスイッチ（LS1・LS2）', role: 'ばねの蓄勢を見張る。LS1 は蓄勢が終わると閉じて投入の回路を通す。LS2 は蓄勢が必要なときに閉じて電動機を回す。', links: ['cam', 'motor', 'cc'], ev: 'doc', note: '役目はカタログ p.34〜35。位置・形は模式。' },
    board: { name: '補助リレー（52X・52Y）', role: '52X はポンピング防止。52Y は電動機を動かすためのリレー。', touch: '投入スイッチを押したままでも、52X が投入の回路を切っているので、引外したあとに勝手に入り直さない。', links: ['cc', 'motor'], ev: 'doc', note: '役目はカタログ p.34〜35。位置・形は模式。' },
    cradle: { name: '固定枠（引出し装置）', role: '盤に据え付けた枠。VCB を載せて、接続位置と試験・断路位置を決める。', links: ['wheel', 'ilock', 'bus'], ev: 'simp', note: '「接続位置」「試験及び断路位置」の名前は図4.25。形は模式。' },
    bus: { name: '盤側の導体（母線・負荷側）', role: '上が電源側の母線、下が負荷へ行く導体。VCB の接触子がつかむ。', links: ['terminal', 'terml', 'load'], ev: 'simp', note: '上を電源側として描いた。形は模式。' },
    load: { name: '負荷（変圧器など）', role: 'VCB の先につながっている設備。電気が届くと明かりがつく。', links: ['bus'], ev: 'simp', note: '場面の説明用。' },
    cmd: { name: '外部の指令（67・投入スイッチ）', role: '引外しは 67 などの継電器の出力接点、投入は投入スイッチ CS1。VCB の外にある。', touch: '接点が閉じると、制御回路プラグを通って TC または CC に電流が流れる。', links: ['plug'], ev: 'simp', note: '場面の説明用に1つの箱で表した。' },
    dc: { name: '操作電源（直流 P・N）', role: 'TC・CC・電動機を動かす電源。', trouble: '失われると、継電器が動いても引外せない。', links: ['plug'], ev: 'simp', note: '電圧は機種・設備で異なり、ここでは表さない。' }
  };
  function lerp(a, b, k) { return a + (b - a) * k; }
  function P(part, mat, x) { var o = { part: part }; if (mat) o.mat = mat; for (var k in x || {}) o[k] = x[k]; return o; }
  function gear(n, r, h) { var o = [], k, a; for (k = 0; k < n; k++) { [[0, r - h], [0.28, r - h], [0.42, r], [0.72, r], [0.86, r - h]].forEach(function (q) { a = (k + q[0]) / n * Math.PI * 2; o.push([Math.cos(a) * q[1], Math.sin(a) * q[1]]); }); } return o; }
  var G1 = gear(12, 0.17, 0.045), G2 = gear(30, 0.4, 0.045), G3 = gear(38, 0.5, 0.045);
  function arm(y0, z0, r, a) { return [y0 + r * Math.sin(a), z0 + r * Math.cos(a)]; }

  /* 接触子：盤側導体を外からつかむ指の束。先端は z=ZT、手前へ伸びる */
  function tulip(G, x, y, m) {
    var i, n = 10, M = P(m, 'cu', { cond: m === 'terminal' ? 'u' : 'l' });
    G.lathe([[0, -0.2], [0.15, -0.2], [0.17, -0.17], [0.17, 0.17], [0.15, 0.2], [0, 0.2]], x, y, ZT + 0.62, SV, P(m, 'silver', { cond: M.cond }), { axis: 'z', seg: 28 });
    for (i = 0; i < n; i++) (function (a) {
      G.at(x, y, ZT, function () { G.at(0, 0, 0, function () { G.box(0.085, 0.045, 0.6, 0, 0.215, 0.32, SV, P(m, 'silver', { cond: M.cond }), 0.015); G.box(0.085, 0.06, 0.09, 0, 0.195, 0.07, SV, P(m, 'silver', { cond: M.cond }), 0.02); }, { rz: a }); });
    })(i / n * Math.PI * 2);
    [0.16, 0.5].forEach(function (z) { var p = [], k; for (k = 0; k < 28; k++) p.push([x + 0.262 * Math.cos(k / 28 * 6.2832), y + 0.262 * Math.sin(k / 28 * 6.2832), ZT + z]); G.tube(p, 0.026, 0x7c8186, P(m, 'steel'), { smooth: false, closed: true, sides: 8 }); });
  }

  function build(G, st, mode) {
    var c = st.closed, ax = st.aux, op = mode === 'op', dz = op ? (st.pos || 0) * 0.95 : 0, rot = st.rot || 0;
    var cs = (1 + Math.cos(rot * PIT)) / 2, phi = lerp(-0.15, 0.13, c), mv = 0.2 * (1 - c);
    if (op && st.scene) scene(G, st);
    if (op) outside(G, st, dz);
    G.at(0, 0, dz, function () { body(G, st, mode, c, ax, cs, rot, phi, mv); });
  }

  function body(G, st, mode, c, ax, cs, rot, phi, mv) {
    /* ---------- 台車 ---------- */
    G.fix('truck', function (g) {
      [-1.98, 1.98].forEach(function (x) {
        g.plate([[-2.05, 0.3], [0.62, 0.3], [0.62, 0.86], [0.2, 0.86], [-0.1, 0.72], [-2.05, 0.72]], [{ c: [-1.85, 0.42], r: 0.07 }, { c: [0.05, 0.42], r: 0.07 }], 0.06, x, 0, 0, GRY, P('wheel', 'paint'), { axis: 'x' });
        [[1.85], [-0.05]].forEach(function (w) {
          var s = x > 0 ? 1 : -1;
          g.lathe([[0, -0.06], [0.1, -0.06], [0.12, -0.05], [0.12, -0.035], [0.2, -0.035], [0.22, -0.06], [0.29, -0.06], [0.3, -0.045], [0.3, 0.045], [0.29, 0.06], [0.22, 0.06], [0.2, 0.035], [0.12, 0.035], [0.12, 0.05], [0.1, 0.06], [0, 0.06]], x + s * 0.13, 0.3, w[0], 0x3a3f44, P('wheel', 'plastic'), { axis: 'x', seg: 36 });
          g.cyl(0.06, 0.34, x + s * 0.08, 0.3, w[0], SV, 'x', P('wheel', 'silver'));
        });
      });
      g.box(3.9, 0.06, 2.5, 0, 0.69, 0.9, GRY, P('wheel', 'paint')); g.box(3.9, 0.3, 0.06, 0, 0.55, -0.34, GRY, P('wheel', 'paint'));
      g.box(3.9, 0.06, 0.5, 0, 0.72, -0.55, GRY, P('wheel', 'paint'));
    });
    /* ---------- 前面 ---------- */
    G.fix('front', function (g) {
      g.plate({ b: [0, 2.235, 4.8, 3.08, 0.08] }, [{ b: [0, 2.4, 3.3, 2.5, 0.05] }], 0.05, 0, 0, FP - 0.025, GRY, P('front', 'paint', { shell: true, shellAlpha: 0.1 }));
      g.box(0.05, 3.0, 0.5, -2.36, 2.235, FP - 0.28, GRY, P('front', 'paint', { shell: true, shellAlpha: 0.06 })); g.box(0.05, 3.0, 0.5, 2.36, 2.235, FP - 0.28, GRY, P('front', 'paint', { shell: true, shellAlpha: 0.06 })); g.box(4.7, 0.05, 0.5, 0, 3.75, FP - 0.28, GRY, P('front', 'paint', { shell: true, shellAlpha: 0.06 }));
      g.plate({ b: [0, 2.38, 3.6, 2.78, 0.07] }, [{ b: [-0.45, 3.3, 0.5, 0.3, 0.03] }, { b: [-0.45, 2.89, 0.5, 0.26, 0.03] }, { b: [-0.45, 1.94, 0.62, 0.24, 0.03] }, { c: [-0.86, 2.47], r: 0.1 }, { b: [-0.3, 2.41, 0.16, 0.5, 0.05] }], 0.05, 0, 0, FA - 0.025, FACE, P('front', 'paint', { shell: true, shellAlpha: 0.1 }));
      [[-1.65, 3.62], [1.65, 3.62], [-1.65, 1.14], [1.65, 1.14]].forEach(function (q) { g.cyl(0.055, 0.03, q[0], q[1], FA + 0.01, SV, 'z', P('front', 'silver')); g.box(0.075, 0.014, 0.01, q[0], q[1], FA + 0.027, DK, P('front', 'steel')); });
      [[-2.25, 3.62], [2.25, 3.62], [-2.25, 0.85], [2.25, 0.85]].forEach(function (q) { g.bolt(0.06, 0.09, q[0], q[1], FP, 'z', P('front', 'silver')); });
      /* 取手 */
      [-2.03, 2.03].forEach(function (x) { g.tube([[x, 2.24, FP], [x, 2.24, FP + 0.3], [x, 2.36, FP + 0.42], [x, 3.4, FP + 0.42], [x, 3.52, FP + 0.3], [x, 3.52, FP]], 0.065, BLK, P('grip', 'plastic'), { n: 5, sides: 14 }); [2.24, 3.52].forEach(function (y) { g.cyl(0.13, 0.04, x, y, FP + 0.02, SV, 'z', P('grip', 'silver')); }); });
      /* 銘板と注意 */
      g.box(1.2, 0.86, 0.02, 0.95, 3.05, FA + 0.008, SV, P('plate', 'silver', { modes: ['ext', 'exp'] }), 0.006);
      g.decal(1.14, 0.8, 0.95, 3.05, FA + 0.0195, { id: 'np', px: 300, bg: '#d9dcdd', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.15 + 'px ' + F; x.fillText('真 空 遮 断 器', w / 2, h * 0.13); x.fillRect(w * 0.04, h * 0.24, w * 0.92, 2); x.textAlign = 'left'; x.font = '600 ' + h * 0.085 + 'px ' + F; ['形 式', '定格電圧', '定格電流', '定格遮断電流', '製造年・番号'].forEach(function (t, i) { x.fillText(t, w * 0.05, h * (0.33 + i * 0.135)); x.fillRect(w * 0.42, h * (0.385 + i * 0.135), w * 0.53, 1.5); }); x.fillStyle = '#6b7885'; x.fillText('（学習用の模型）', w * 0.44, h * 0.33); } }, P('plate', null, { modes: ['ext', 'exp'] }));
      g.decal(1.2, 0.34, 0.95, 1.36, FA + 0.004, { id: 'warn', px: 130, bg: '#f2c230', draw: function (x, w, h, F) { x.fillStyle = '#1a1a1a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 ' + h * 0.34 + 'px ' + F; x.fillText('ばね放勢を確認してから点検', w / 2, h * 0.52, w * 0.94); } }, P('front', null, { modes: ['ext', 'exp'] }));
      var L = function (t, x, y, w, h) { g.decal(w || 0.62, h || 0.13, x, y, FA + 0.004, { t: t, fg: '#eef2f5', px: 60, fs: 0.78 }, P('front', null, { modes: ['ext', 'exp', 'op'] })); };
      L('開閉表示', -0.45, 3.53); L('ばね', -0.45, 3.09, 0.4); L('動作回数', -0.45, 1.74); L('手動蓄勢 ↻', -1.12, 2.72, 0.7); L('入 ▼', 0.0, 2.24, 0.34, 0.15); L('切 ▲', 0.0, 2.58, 0.34, 0.15);
      /* 表示窓の枠とガラス */
      [[-0.45, 3.3, 0.5, 0.3], [-0.45, 2.89, 0.5, 0.26], [-0.45, 1.94, 0.62, 0.24]].forEach(function (q, i) { g.plate({ b: [q[0], q[1], q[2] + 0.09, q[3] + 0.09, 0.05] }, [{ b: [q[0], q[1], q[2], q[3], 0.03] }], 0.04, 0, 0, FA + 0.015, SV, P(['indicator', 'sprind', 'counter'][i], 'silver')); });
      /* 手動蓄勢ハンドル挿入口 */
      g.lathe([[0.1, -0.1], [0.17, -0.1], [0.17, 0.02], [0.15, 0.05], [0.11, 0.05], [0.1, 0.03], [0.1, -0.1]], -0.86, 2.47, FA, SV, P('charge', 'silver'), { axis: 'z' });
      /* 下：引出しハンドル穴・接地端子・ピン */
      g.plate({ b: [0, 0.86, 0.46, 0.3, 0.04] }, [{ c: [0, 0.86], r: 0.095 }], 0.05, 0, 0, FP + 0.025, DK, P('drawh', 'steel'));
      g.lathe([[0.075, -0.3], [0.095, -0.3], [0.095, 0.03], [0.075, 0.03]], 0, 0.86, FP, SV, P('drawh', 'silver'), { axis: 'z' }); g.cyl(0.045, 0.3, 0, 0.86, FP - 0.18, DK, 'z', P('drawh', 'steel'), { seg: 6 });
      g.box(0.26, 0.2, 0.03, -0.62, 0.84, FP + 0.012, 0x3b8a2b, P('gnd', 'plastic')); g.bolt(0.075, 0.13, -0.62, 0.84, FP + 0.025, 'z', P('gnd', 'silver'));
      g.decal(0.14, 0.12, -0.83, 0.84, FP + 0.004, { id: 'E', px: 80, draw: function (x, w, h) { x.strokeStyle = '#1f5d14'; x.lineWidth = h * 0.09; x.beginPath(); x.moveTo(w / 2, h * 0.08); x.lineTo(w / 2, h * 0.45); [[0.1, 0.45], [0.24, 0.66], [0.38, 0.87]].forEach(function (q) { x.moveTo(w * q[0], h * q[1]); x.lineTo(w * (1 - q[0]), h * q[1]); }); x.stroke(); } }, P('gnd'));
    });
    /* 表示器 */
    var on = c > 0.5;
    G.box(0.62, 0.42, 0.03, -0.45, 3.3, FA - 0.06, on ? 0xc0392b : 0x2f8a4e, P('indicator', 'plastic')); G.decal(0.42, 0.24, -0.45, 3.3, FA - 0.04, { t: on ? '入' : '切', fg: '#fff', px: 90, fs: 0.86 }, P('indicator'));
    G.box(0.62, 0.38, 0.03, -0.45, 2.89, FA - 0.06, cs > 0.9 ? 0xf2c230 : 0xf1f1ea, P('sprind', 'plastic')); G.decal(0.46, 0.2, -0.45, 2.89, FA - 0.04, { t: cs > 0.9 ? '蓄勢' : '放勢', fg: '#1d1d1d', px: 80, fs: 0.8 }, P('sprind'));
    var nn = ('00000' + (st.n === undefined ? 128 : Math.round(st.n))).slice(-5);
    G.box(0.72, 0.34, 0.03, -0.45, 1.94, FA - 0.06, 0x15181b, P('counter', 'plastic')); G.decal(0.56, 0.19, -0.45, 1.94, FA - 0.04, { t: nn.split('').join(' '), fg: '#fff', px: 90, fs: 0.95, bg: '#15181b' }, P('counter'));
    /* 入切レバー：0＝中立、+1＝押し下げ（入）、−1＝押し上げ（切） */
    var lv = st.lev || 0;
    G.at(-0.3, 2.41, FA - 0.12, function () { G.cyl(0.07, 0.24, 0, 0, 0, DK, 'x', P('lever', 'steel')); G.box(0.11, 0.09, 0.42, 0, 0, 0.2, DK, P('lever', 'steel'), 0.02); G.box(0.24, 0.15, 0.17, 0, 0, 0.44, 0xd8402c, P('lever', 'plastic'), 0.06); }, { rx: lv * 0.55 });
    /* 手動蓄勢ハンドル（使うときだけ差す） */
    if (st.crankOn) G.at(-0.86, 2.47, FA, function () { G.cyl(0.075, 0.55, 0, 0, 0.2, SV, 'z', P('charge', 'silver')); G.box(0.13, 0.95, 0.07, 0, 0.4, 0.47, SV, P('charge', 'silver')); G.cyl(0.075, 0.5, 0, 0.78, 0.74, BLK, 'z', P('charge', 'plastic')); }, { rz: -(st.crank || 0) * Math.PI * 2 });
    /* インターロックレバー・ピン */
    var il = st.ilock || 0;
    G.at(0.72, 0.86, FP + 0.05, function () { G.cyl(0.08, 0.1, 0, 0, 0, SV, 'z', P('ilock', 'silver')); G.box(0.5, 0.12, 0.05, 0.2, 0, 0.05, 0xe08a1e, P('ilock', 'paint')); G.cyl(0.07, 0.14, 0.42, 0, 0.1, BLK, 'z', P('ilock', 'plastic')); }, { rz: il * 0.8 });
    G.cyl(0.075, 0.55, 0.72, 0.5 + il * 0.24, 1.55, SV, 'y', P('ilock', 'silver'));
    /* 引出しハンドル（使うときだけ差す） */
    if (st.drawOn) G.at(0, 0.86, FP, function () { G.cyl(0.07, 0.9, 0, 0, 0.35, SV, 'z', P('drawh', 'silver')); G.box(0.12, 0.75, 0.07, 0, -0.3, 0.8, SV, P('drawh', 'silver')); G.cyl(0.075, 0.45, 0, -0.6, 1.02, BLK, 'z', P('drawh', 'plastic')); }, { rz: -(st.draw || 0) * Math.PI * 2 });
    /* 制御回路プラグ */
    var pg = st.plug === undefined ? 1 : st.plug, pz = FP + (1 - pg) * 0.75, py = 1.82 - (1 - pg) * 0.55;
    G.fix('rec', function (g) { g.plate({ b: [2.05, 1.82, 0.46, 0.84, 0.05] }, [{ b: [2.05, 1.82, 0.3, 0.66, 0.03] }], 0.1, 0, 0, FP + 0.03, DK, P('plug', 'steel')); g.box(0.3, 0.66, 0.05, 2.05, 1.82, FP - 0.05, 0x1c2024, P('plug', 'plastic')); for (var i = 0; i < 14; i++) g.cyl(0.018, 0.1, 1.98 + (i % 2) * 0.14, 1.56 + Math.floor(i / 2) * 0.087, FP + 0.02, ZN, 'z', P('plug', 'cu')); });
    G.at(2.05, py, pz, function () { G.box(0.29, 0.64, 0.42, 0, 0, 0.26, 0x23282d, P('plug', 'plastic'), 0.05); G.box(0.36, 0.1, 0.12, 0, 0.36, 0.2, SV, P('plug', 'silver')); G.box(0.36, 0.1, 0.12, 0, -0.36, 0.2, SV, P('plug', 'silver')); G.cyl(0.1, 0.2, 0, 0.12, 0.54, DK, 'z', P('plug', 'rubber')); });
    if (mode !== 'op') G.tube([[2.05, py + 0.12, pz + 0.6], [2.1, py + 0.02, pz + 0.95], [2.35, py - 0.5, pz + 0.95], [2.45, py - 1.15, pz + 0.7]], 0.085, 0x3a3f44, P('plug', 'rubber', { noex: true }), { sides: 12 });

    /* ---------- 主回路（3相） ---------- */
    PHS.forEach(function (ph) {
      var x = PX[ph], H = function (p, m, o) { return P(p, m, Object.assign({ ph: ph }, o)); };
      G.at(x, 0, 0, function () {
        G.fix('pole' + ph, function (g) {
          var S = { shell: true, shellAlpha: 0.09, solid: true };
          [-0.56, 0.56].forEach(function (q) { g.plate([[-0.62, 1.25], [0.62, 1.25], [0.62, 3.74], [-0.42, 3.74], [-0.62, 3.6]], [], 0.075, q, 0, 0, BRN, H('pole', 'epoxy', S), { axis: 'x' }); });
          g.box(1.05, 2.49, 0.08, 0, 2.495, 0.58, BRN, H('pole', 'epoxy', S)); g.box(1.05, 0.08, 1.2, 0, 3.7, 0.02, BRN, H('pole', 'epoxy', S));
          [1.5, 2.1, 2.65, 3.1].forEach(function (y) { [-0.61, 0.61].forEach(function (q) { g.box(0.05, 0.05, 1.12, q, y, 0, BRN, H('pole', 'epoxy', S)); }); });
          g.box(1.05, 0.42, 0.08, 0, 2.6, -0.56, BRN, H('pole', 'epoxy', S)); g.box(1.05, 0.25, 0.08, 0, 1.38, -0.56, BRN, H('pole', 'epoxy', S));
          /* 真空バルブの容器：厚みのあるセラミックの筒 */
          g.lathe([[0.3, -0.55], [0.36, -0.55], [0.375, -0.53], [0.375, 0.53], [0.36, 0.55], [0.3, 0.55], [0.3, -0.55]], 0, VY, ZV, 0xf0ede4, H('vi', 'ceramic', { shell: true, shellAlpha: 0.2, solid: true }), { seg: 48 });
          [1, -1].forEach(function (s) { g.lathe(s > 0 ? [[0, 0], [0.34, 0], [0.38, 0.02], [0.38, 0.06], [0.33, 0.1], [0.17, 0.12], [0, 0.12]] : [[0.115, -0.12], [0.17, -0.12], [0.33, -0.1], [0.38, -0.06], [0.38, -0.02], [0.34, 0], [0.115, 0]], 0, VY + s * 0.55, ZV, SV, H('vi', 'silver'), { seg: 48 }); });
          /* アークシールド */
          g.lathe([[0.235, -0.3], [0.255, -0.3], [0.265, -0.22], [0.265, 0.22], [0.255, 0.3], [0.235, 0.3], [0.245, 0.22], [0.245, -0.22], [0.235, -0.3]], 0, VY + 0.03, ZV, 0xb9bec2, H('shield', 'silver', { layer: 'int', shell: true, shellAlpha: 0.3, solid: true }), { seg: 40 });
          /* 固定接点 */
          g.cyl(0.1, 0.62, 0, VY + 0.37, ZV, CU, 'y', H('fixc', 'cu', { layer: 'int', cond: 'u' })); contact(g, 0, VY + 0.05, ZV, 1, H('fixc', 'cu', { layer: 'int', cond: 'u' }));
          /* 上部導体と接触子 */
          g.box(0.42, 0.2, 0.5, 0, YU, ZV, CU, H('terminal', 'cu', { cond: 'u' })); g.box(0.34, 0.16, 1.1, 0, YU, -0.55, CU, H('terminal', 'cu', { cond: 'u' })); g.cyl(0.13, 0.35, 0, YU, -1.15, CU, 'z', H('terminal', 'cu', { cond: 'u' })); g.bolt(0.08, 0.13, 0, YU + 0.1, ZV, 'y', H('terminal', 'silver'));
          tulip(g, 0, YU, 'terminal');
          /* 下部導体と接触子 */
          g.box(0.42, 0.16, 0.3, 0, YL, -0.42, CU, H('terml', 'cu', { cond: 'l' })); g.box(0.34, 0.16, 0.55, 0, YL, -0.78, CU, H('terml', 'cu', { cond: 'l' })); g.cyl(0.13, 0.35, 0, YL, -1.15, CU, 'z', H('terml', 'cu', { cond: 'l' }));
          tulip(g, 0, YL, 'terml');
        });
        /* 可動接点・ベローズ */
        G.at(0, -mv, 0, function () { G.fix('mov' + ph, function (g) { var M = H('movc', 'cu', { layer: 'int', cond: 'm' }); contact(g, 0, VY + 0.0, ZV, -1, M); g.cyl(0.095, 0.92, 0, VY - 0.55, ZV, CU, 'y', M); g.box(0.32, 0.18, 0.3, 0, 1.76, ZV, SV, H('movc', 'silver', { layer: 'int', cond: 'm' })); g.bolt(0.05, 0.08, 0.16, 1.76, ZV, 'x', H('movc', 'silver', { layer: 'int' })); }); });
        var bt = VY - 0.2 - mv * 0.96, bb = VY - 0.55, pr = [], k, nb = 9; for (k = 0; k <= nb * 2; k++) pr.push([k % 2 ? 0.175 : 0.125, lerp(bb, bt, k / (nb * 2))]); pr.push([0.1, bt]);
        G.lathe(pr, 0, 0, ZV, 0xc4c8cb, H('bellows', 'silver', { layer: 'int', ds: true }), { dyn: true, seg: 28 });
        /* 可とう導体 */
        [-0.11, -0.055, 0, 0.055, 0.11].forEach(function (q) { [0, 0.045].forEach(function (u) { G.tube([[q, 1.74 - mv + u, ZV - 0.12], [q, 1.7 - mv * 0.6 - u, -0.1], [q, 1.9 - u - mv * 0.2, -0.2], [q, 1.8 + u, -0.33]], 0.03, 0xc07b45, H('flex', 'cu', { layer: 'int', cond: 'l' }), { n: 6, sides: 6 }); }); });
        /* 絶縁操作ロッドと接圧ばね */
        var ce = arm(SHY, SHZ, 0.78, Math.PI - phi), top = 1.66 - mv, wip = 0.05 * c;
        G.rod([0, top, ZV], [0, top - 0.12, ZV], 0.05, SV, H('rod', 'silver', { layer: 'int' }));
        G.spring([0, top - 0.24 + wip * 0.4, ZV + 0.005], [0, top - 0.04, ZV], 0.12, 4, 0.02, 0x6f8fae, H('wipe', 'steel', { layer: 'int' }));
        G.rod([0, top - 0.22, ZV + 0.01], [0, ce[0] + 0.05, ce[1]], 0.085, 0xe6d5a8, H('rod', 'epoxy', { layer: 'int' }));
        /* 主軸の腕 */
        G.rod([0.07, SHY, SHZ], [0.07, ce[0], ce[1]], 0.055, DK, H('shaft', 'steel', { layer: 'int' }), 4); G.rod([-0.07, SHY, SHZ], [-0.07, ce[0], ce[1]], 0.055, DK, H('shaft', 'steel', { layer: 'int' }), 4);
        G.cyl(0.04, 0.26, 0, ce[0], ce[1], SV, 'x', H('shaft', 'silver', { layer: 'int' }));
      });
    });

    /* ---------- 操作機構（模式） ---------- */
    var I = { layer: 'int' }, M = function (p, m, o) { return P(p, m, Object.assign({ layer: 'int' }, o)); };
    G.fix('mech', function (g) {
      g.cyl(0.11, 3.95, 0, SHY, SHZ, 0x7d858c, 'x', M('shaft', 'steel')); [-1.85, -0.72, 0.72, 1.85].forEach(function (x) { g.lathe([[0.11, -0.07], [0.2, -0.07], [0.2, 0.07], [0.11, 0.07]], x, SHY, SHZ, SV, M('shaft', 'silver'), { axis: 'x' }); });
      /* 機構の側板 */
      [-0.72, 0.72].forEach(function (x) { g.plate([[-1.98, 0.76], [-0.78, 0.76], [-0.78, 2.2], [-1.1, 3.05], [-1.98, 3.05]], [{ c: [-CAZ, CAY], r: 0.13 }, { c: [-SHZ, SHY], r: 0.13 }, { b: [-1.6, 2.65, 0.35, 0.3, 0.05] }, { b: [-1.55, 1.05, 0.4, 0.25, 0.05] }], 0.05, x, 0, 0, 0xa7afb5, M('front', 'zinc', { shell: true, shellAlpha: 0.12, nolabel: true }), { axis: 'x' }); });
      g.cyl(0.095, 2.55, -0.42, CAY, CAZ, 0x7d858c, 'x', M('cam', 'steel'));
      /* 電動機 */
      g.cyl(0.27, 0.72, -1.25, 0.98, 1.72, 0x3d5a78, 'x', M('motor', 'paint')); g.cyl(0.28, 0.05, -1.58, 0.98, 1.72, SV, 'x', M('motor', 'silver')); g.cyl(0.28, 0.05, -0.92, 0.98, 1.72, SV, 'x', M('motor', 'silver')); g.box(0.3, 0.1, 0.2, -1.25, 1.27, 1.72, BLK, M('motor', 'plastic')); g.box(0.6, 0.06, 0.5, -1.25, 0.74, 1.72, DK, M('motor', 'steel'));
      /* 補助スイッチの台と端子 */
      g.box(0.07, 0.6, 0.62, 1.22, 2.7, 1.42, BLK, M('aux', 'plastic')); g.box(0.07, 0.6, 0.62, 2.02, 2.7, 1.42, BLK, M('aux', 'plastic')); g.box(0.8, 0.05, 0.08, 1.62, 2.98, 1.16, SV, M('aux', 'silver')); g.box(0.8, 0.05, 0.08, 1.62, 2.42, 1.68, SV, M('aux', 'silver'));
      [1.33, 1.47, 1.61, 1.75, 1.89].forEach(function (x, i) { [-1, 1].forEach(function (s) { g.box(0.05, 0.12, 0.1, x, 2.7, 1.42 + s * 0.25, ZN, M('aux', 'cu')); g.cyl(0.025, 0.05, x, 2.7, 1.42 + s * 0.32, SV, 'z', M('aux', 'silver')); }); g.box(0.012, 0.44, 0.5, x + 0.07, 2.7, 1.42, 0xe8edf2, M('aux', 'plastic', { alpha: 0.35 })); });
      /* 基板とリレー */
      g.box(0.06, 0.62, 0.72, 1.98, 1.3, 1.45, 0x2f7a55, M('board', 'plastic'), 0.01); [[1.45, 1.25], [1.12, 1.65]].forEach(function (q, i) { g.box(0.28, 0.3, 0.28, 1.8, q[0], q[1], 0xdfe7ec, M('board', 'plastic'), 0.03); g.decal(0.24, 0.12, 1.655, q[0], q[1], { t: i ? '52Y' : '52X', fg: '#14202c', px: 60, fs: 0.8 }, M('board'), { ry: -Math.PI / 2 }); });
      g.box(0.08, 0.1, 0.5, 1.92, 1.58, 1.45, 0x2b7fb0, M('board', 'plastic'));
      /* 固定ばね掛け */
      g.cyl(0.05, 0.3, 1.0, 2.55, 1.35, SV, 'x', M('ospring', 'silver')); g.cyl(0.05, 0.3, -1.68, 0.82, CAZ, SV, 'x', M('cspring', 'silver'));
    });
    /* 投入ばね：カム軸の端の円板のピンで伸び縮みする */
    var th = Math.PI / 2 - rot * PIT, pin = [-1.68, CAY + 0.46 * Math.sin(th), CAZ + 0.46 * Math.cos(th)];
    G.at(-1.52, CAY, CAZ, function () { G.cyl(0.56, 0.08, 0, 0, 0, 0x8c939a, 'x', M('cam', 'steel')); G.cyl(0.06, 0.26, -0.14, 0.46, 0, SV, 'x', M('cam', 'silver')); }, { rx: rot * PIT });
    G.spring([-1.68, 0.86, CAZ], [pin[0], pin[1] - 0.06, pin[2]], 0.2, 9, 0.042, cs > 0.9 ? 0xd9a227 : 0x5f7f9c, M('cspring', 'steel'));
    /* 歯車：電動機 → 中間 → カム軸 */
    var gr = rot * PIT;
    G.plate(G1, [], 0.12, -0.82, 0.98, 1.72, SV, M('motor', 'steel'), { axis: 'x' });
    G.at(-0.82, 1.42, 1.86, function () { G.plate(G2, [{ c: [0, 0], r: 0.05 }], 0.07, 0, 0, 0, 0xc2a55a, M('motor', 'zinc'), { axis: 'x' }); }, { rx: -gr * 3.2 });
    G.at(-0.9, CAY, CAZ, function () { G.plate(G3, [{ c: [0.28, 0], r: 0.07 }, { c: [-0.28, 0], r: 0.07 }, { c: [0, 0.28], r: 0.07 }, { c: [0, -0.28], r: 0.07 }], 0.08, 0, 0, 0, 0xb9a06a, M('motor', 'zinc'), { axis: 'x' }); }, { rx: gr });
    G.at(-0.82, 0.98, 1.72, function () { G.box(0.13, 0.05, 0.28, 0, 0, 0, SV, M('motor', 'silver')); }, { rx: gr * 14 });
    /* 投入カム（中央）とローラ */
    G.at(0, CAY, CAZ, function () { var o = [], k; for (k = 0; k < 40; k++) { var a = k / 40 * Math.PI * 2, r = 0.2 + 0.2 * Math.pow((1 + Math.cos(a)) / 2, 1.6); o.push([Math.cos(a) * r, Math.sin(a) * r]); } G.plate(o, [{ c: [0, 0], r: 0.09 }], 0.16, 0, 0, 0, 0xb8bdc1, M('cam', 'steel'), { axis: 'x' }); G.cyl(0.055, 0.34, 0.02, 0.3, 0, ZN, 'x', M('cam', 'zinc')); }, { rx: rot * PIT + 2.2 });
    var ra = arm(SHY, SHZ, 0.62, 1.2 - (phi + 0.15) * 1.4);
    G.rod([0, SHY, SHZ], [0, ra[0], ra[1]], 0.07, DK, M('shaft', 'steel'), 4); G.cyl(0.11, 0.14, 0, ra[0], ra[1], SV, 'x', M('shaft', 'silver'));
    /* 投入キャッチと CC */
    var cl = st.clp || 0;
    G.at(0.34, 2.5, 1.5, function () { G.plate([[-0.3, 0.05], [-0.36, -0.12], [-0.27, -0.2], [-0.2, -0.05], [0.1, -0.07], [0.34, -0.02], [0.34, 0.06], [0.05, 0.08]], [{ c: [0, 0], r: 0.035 }], 0.1, 0, 0, 0, 0xc9b26a, M('ccatch', 'zinc'), { axis: 'x' }); G.cyl(0.045, 0.24, 0, 0, 0, SV, 'x', M('ccatch', 'silver')); }, { rx: cl * 0.42 });
    coil(G, 0.34, 2.95, 1.84, 'cc', cl, st.ccCur, 0, M);
    /* 引外しキャッチと TC */
    var pl = st.pl || 0, lat = st.latch ? 0 : 0.5, aa = 0.62 - (phi + 0.15) * 1.7, tip = arm(SHY, SHZ, 0.52, aa);
    G.rod([0.4, SHY, SHZ], [0.4, tip[0], tip[1]], 0.065, DK, M('latch', 'steel'), 4); G.cyl(0.07, 0.16, 0.4, tip[0], tip[1], SV, 'x', M('latch', 'silver'));
    G.at(0.4, 1.62, 1.62, function () { G.plate([[0.06, 0.07], [-0.3, 0.02], [-0.42, -0.3], [-0.3, -0.42], [-0.2, -0.34], [-0.27, -0.22], [-0.18, -0.09], [0.06, -0.07], [0.32, -0.03], [0.32, 0.05]].map(function (q) { return [-q[0], q[1]]; }), [{ c: [0, 0], r: 0.035 }], 0.11, 0, 0, 0, 0xd8952c, M('latch', 'zinc'), { axis: 'x' }); G.cyl(0.045, 0.26, 0, 0, 0, SV, 'x', M('latch', 'silver')); }, { rx: Math.PI + 0 - lat * 0.7 });
    coil(G, 0.4, 1.12, 1.9, 'tc', pl, st.tcCur, st.heat || 0, M, st.tcDead);
    /* 開路ばね（右）：腕が下がると伸びる */
    var oa = arm(SHY, SHZ, 0.5, 0.25 - (phi + 0.15) * 1.9);
    G.rod([1.0, SHY, SHZ], [1.0, oa[0], oa[1]], 0.06, DK, M('shaft', 'steel'), 4);
    G.spring([1.0, oa[0] + 0.03, oa[1]], [1.0, 2.52, 1.35], 0.13, 11, 0.026, c > 0.5 ? 0xd9a227 : 0x5f7f9c, M('ospring', 'steel'));
    /* 補助スイッチの軸・接点・リンク */
    var ps = lerp(0, Math.PI / 2, ax), le = [2.7 + 0.3 * Math.sin(0.4 - ps * 0.6), 1.42 + 0.3 * Math.cos(0.4 - ps * 0.6)], se = arm(SHY, SHZ, 0.46, 0.35 - (phi + 0.15) * 1.6);
    G.cyl(0.05, 0.95, 1.6, 2.7, 1.42, SV, 'x', M('aux', 'silver'));
    [1.33, 1.47, 1.61, 1.75, 1.89].forEach(function (x, i) { var a = i % 2 === 0; G.at(x, 2.7, 1.42, function () { G.cyl(0.12, 0.05, 0, 0, 0, a ? 0xb8452e : 0x2f6fb0, 'x', M('aux', 'plastic')); G.box(0.055, 0.06, 0.4, 0, 0, 0, ZN, M('aux', 'cu', { cond: a ? 'ca' : 'cb' })); }, { rx: a ? Math.PI / 2 - ps : ps }); });
    G.rod([1.14, 2.7, 1.42], [1.14, le[0], le[1]], 0.045, DK, M('aux', 'steel'), 4); G.rod([1.14, SHY, SHZ], [1.14, se[0], se[1]], 0.05, DK, M('shaft', 'steel'), 4);
    if (st.broken) { G.rod([1.14, se[0], se[1]], [1.17, se[0] + 0.62, se[1] + 0.3], 0.03, 0xe24b3a, M('link', 'paint')); G.cyl(0.035, 0.12, 1.14, le[0], le[1], 0xe24b3a, 'x', M('link', 'paint')); }
    else { G.rod([1.14, se[0], se[1]], [1.14, le[0], le[1]], 0.032, 0xd5dade, M('link', 'silver')); [se, le].forEach(function (q) { G.cyl(0.045, 0.12, 1.14, q[0], q[1], SV, 'x', M('link', 'silver')); }); }
    /* リミットスイッチ（カム軸の円板を見る） */
    [[1.12, 'LS1', cs > 0.95], [1.62, 'LS2', cs < 0.95 && c < 0.5]].forEach(function (q) { G.box(0.16, 0.26, 0.3, -1.52, 2.86, q[0], 0x23282d, M('ls', 'plastic'), 0.02); G.box(0.05, 0.03, 0.34, -1.52, 2.7 - (q[2] ? 0 : 0.03), q[0], SV, M('ls', 'silver')); G.decal(0.24, 0.13, -1.61, 2.88, q[0], { t: q[1], fg: '#fff', px: 60, fs: 0.8 }, M('ls'), { ry: -Math.PI / 2 }); G.box(0.05, 0.05, 0.05, -1.52, 3.02, q[0], q[2] ? 0x39d36a : 0x5a2f2f, M('ls', 'glow', { emit: q[2] ? 2 : 0.5 })); });
    /* 内部の電線 */
    G.fix('wires', function (g) {
      wT.forEach(function (w) { g.tube(w, 0.024, WT, M('tc', 'cable', { nolabel: true, noex: true, cond: 'trip' }), { sides: 6 }); }); wC.forEach(function (w) { g.tube(w, 0.024, WC, M('cc', 'cable', { nolabel: true, noex: true, cond: 'close' }), { sides: 6 }); }); g.tube(wM, 0.024, WM, M('motor', 'cable', { nolabel: true, noex: true, cond: 'mot' }), { sides: 6 });
    });
    /* けむり（TC が焼けるとき） */
    if ((st.heat || 0) > 0.35 && !st.cool) for (var s = 0; s < 6; s++) { var u = ((st.tm || 0) * 0.35 + s / 6) % 1; G.cyl(0.07 + u * 0.22, (0.07 + u * 0.22) * 1.6, 0.4 + Math.sin(s * 2.1 + u * 4) * 0.12, 1.4 + u * 1.9, 1.95 + Math.cos(s * 1.7 + u * 3) * 0.12, 0x9aa0a6, 'y', { part: 'tc', layer: 'int', alpha: (1 - u) * 0.3 * Math.min(1, st.heat), mat: 'paper', nopick: true, nolabel: true, nofit: true }); }
    /* アーク */
    if ((st.arc || 0) > 0.03) PHS.forEach(function (ph) { [-0.08, 0.06].forEach(function (q, i) { G.tube([[PX[ph] + q, VY + 0.04, ZV + q * 0.6], [PX[ph] + q * 1.5, VY - mv * 0.35, ZV + 0.05], [PX[ph] + q * 0.6, VY - mv * 0.7, ZV - 0.04], [PX[ph] + q * 1.2, VY - mv, ZV]], 0.02 + 0.05 * st.arc, 0xb38cff, M('movc', 'arc', { nopick: true }), { n: 5, sides: 6 }); }); });
    if (mode === 'op' && st.tcCur && st.power !== false) wT.forEach(function (w, i) { G.flow(w, { col: st.stuck ? 'bad' : 'cur', speed: 0.5, m: M('tc') }); });
    if (mode === 'op' && st.ccCur && st.power !== false) wC.forEach(function (w) { G.flow(w, { speed: 0.5, m: M('cc') }); });
    if (mode === 'op' && st.motOn) G.flow(wM, { speed: 0.5, m: M('motor') });
  }
  var wT = [[[2.05, 1.95, 2.18], [1.95, 2.35, 2.0], [1.61, 2.6, 1.85], [1.61, 2.7, 1.76]], [[1.61, 2.72, 1.08], [1.3, 2.4, 0.98], [0.75, 1.9, 1.95], [0.5, 1.4, 1.95]], [[0.55, 1.0, 1.95], [1.1, 0.9, 2.0], [1.75, 1.2, 2.05], [2.05, 1.65, 2.18]]];
  var wC = [[[2.05, 1.9, 2.18], [1.9, 2.3, 2.08], [1.75, 2.6, 1.88], [1.75, 2.7, 1.76]], [[1.75, 2.72, 1.08], [1.4, 3.2, 1.2], [0.7, 3.35, 1.7], [0.42, 3.2, 1.84]], [[0.3, 2.7, 1.98], [0.7, 2.3, 2.08], [1.5, 1.9, 2.1], [2.05, 1.74, 2.18]]];
  var wM = [[2.05, 1.6, 2.18], [1.6, 0.95, 2.1], [0.4, 0.8, 2.1], [-0.6, 0.85, 2.08], [-1.25, 1.3, 1.95], [-1.25, 1.3, 1.78]];
  function contact(g, x, y, z, s, m) {
    g.at(x, y, z, function () { var k, h = []; for (k = 0; k < 3; k++) { var a = k / 3 * Math.PI * 2 + 0.4, q = [], w = 0.012; [[0.07, 0], [0.12, 0.35], [0.185, 0.85]].forEach(function (p) { q.push([p[0] * Math.cos(a + p[1]) - w * Math.sin(a), p[0] * Math.sin(a + p[1]) + w * Math.cos(a)]); }); q.slice().reverse().forEach(function (p) { q.push([p[0] + 2 * w * Math.sin(a), p[1] - 2 * w * Math.cos(a)]); }); h.push(q); } g.plate({ c: [0, 0], r: 0.205 }, h, 0.07, 0, 0, 0, 0xc98a55, m, { axis: 'y', bv: 0.012 }); g.cyl(0.15, 0.03, 0, s * 0.045, 0, 0xc98a55, 'y', m); });
  }
  function coil(G, x, y, z, part, k, cur, heat, M, dead) {
    var up = part === 'tc' ? 1 : -1, col = dead ? 0x2a2320 : heat > 0.05 ? ((Math.round(184 + 60 * heat) << 16) | (Math.round(116 * (1 - heat * 0.55)) << 8) | Math.round(63 * (1 - heat * 0.6))) : 0xb8743f;
    G.at(x, y, z, function () {
      G.plate([[-0.2, -0.27], [0.2, -0.27], [0.2, 0.27], [0.15, 0.27], [0.15, -0.21], [-0.15, -0.21], [-0.15, 0.27], [-0.2, 0.27]], [], 0.34, 0, 0, 0, 0x7d858c, M(part, 'steel')); G.box(0.4, 0.05, 0.34, 0, 0.25, 0, 0x7d858c, M(part, 'steel'));
      var pr = [[0.07, -0.18]], i; for (i = 0; i < 9; i++) pr.push([0.135, -0.18 + i * 0.04], [0.148, -0.165 + i * 0.04], [0.135, -0.15 + i * 0.04]); pr.push([0.07, 0.18]);
      G.lathe(pr, 0, 0.01, 0, col, M(part, 'coil', { hot: cur, cond: part + 'coil', emit: heat > 0.3 && !dead ? Math.round(heat * 5) / 6 : 0 }));
      G.cyl(0.05, 0.3, 0, up * (0.33 + k * 0.1), 0, SV, 'y', M(part, 'silver')); G.box(0.12, 0.06, 0.12, 0, -up * 0.3, 0, 0xe8e2cf, M(part, 'plastic'));
    });
  }

  /* 盤側：固定枠・導体・負荷 */
  function scene(G, st) {
    G.fix('cradle', function (g) {
      [-2.35, 2.35].forEach(function (x) { g.plate([[2.9, 0], [-4.1, 0], [-4.1, 0.14], [-3.2, 0.14], [-3.2, 0.5], [2.9, 0.5]].map(function (q) { return [q[0], q[1]]; }), [], 0.06, x + (x > 0 ? 0.12 : -0.12), 0, 0, 0x7f8a90, P('cradle', 'paint'), { axis: 'x' }); g.box(0.3, 0.04, 6.9, x - (x > 0 ? 0.02 : -0.02), 0.0, 0.6, 0x7f8a90, P('cradle', 'paint')); });
      g.plate({ b: [0, 2.35, 5.0, 4.5, 0.06] }, [], 0.1, 0, 0, -2.85, 0xc9b48c, P('cradle', 'epoxy', { shell: true, shellAlpha: 0.12 }));
    });
    PHS.forEach(function (ph) {
      var x = PX[ph];
      G.fix('bus' + ph, function (g) {
        [[YU, 'bu'], [YL, 'bl']].forEach(function (q) { var m = P('bus', 'cu', { cond: q[1], ph: ph }); g.cyl(0.148, 1.3, x, q[0], -2.15, SV, 'z', P('bus', 'silver', { cond: q[1], ph: ph })); g.ins(0.27, 0.4, 0.62, 3, x, q[0], -2.72, BRN, P('cradle', 'epoxy'), { axis: 'z' }); g.box(0.3, 0.3, 0.12, x, q[0], -3.08, CU, m); g.bolt(0.08, 0.12, x, q[0], -3.14, '-z', P('bus', 'silver')); });
        g.box(0.3, 1.75, 0.09, x, YU + 0.72, -3.2, CU, P('bus', 'cu', { cond: 'bu', ph: ph })); g.box(0.3, 1.2, 0.09, x, YL - 0.45, -3.2, CU, P('bus', 'cu', { cond: 'bl', ph: ph })); g.box(0.3, 0.09, 0.75, x, YL - 1.05, -3.55, CU, P('bus', 'cu', { cond: 'bl', ph: ph }));
      });
    });
    G.fix('load', function (g) { g.box(3.9, 1.15, 1.1, 0, 0.58, -4.35, 0x5f7f8c, P('load', 'paint')); for (var i = 0; i < 13; i++) g.box(0.06, 0.9, 0.2, -1.8 + i * 0.3, 0.58, -4.98, 0x5f7f8c, P('load', 'paint')); [-1.3, 0, 1.3].forEach(function (x) { g.ins(0.1, 0.17, 0.4, 3, x, 1.32, -4.2, 0xe9e9e4, P('load', 'ceramic')); }); g.cyl(0.3, 0.1, 2.05, 1.2, -4.35, DK, 'y', P('load', 'steel')); });
    G.fix('load2', function (g) { [-1.3, 0, 1.3].forEach(function (x) { g.tube([[x, YL - 1.05, -3.85], [x, 0.95, -4.05], [x, 1.5, -4.2]], 0.06, 0x33383d, P('load', 'rubber', { cond: 'bl' }), { sides: 10 }); }); });
    var lit = st.load && !st.fault;
    G.lathe([[0, 0], [0.24, 0], [0.27, 0.1], [0.27, 0.3], [0.2, 0.46], [0, 0.52]], 2.05, 1.25, -4.35, lit ? 0xffd76a : 0x6f7a84, lit ? P('load', 'glow', { emit: 2.6 }) : P('load', 'plastic'));
    if (st.fault) PHS.slice(0, 2).forEach(function (ph, i) { if (i) return; G.tube([[-1.3, 1.45, -4.05], [-0.9, 1.75, -3.9], [-0.55, 1.35, -4.0], [-0.2, 1.7, -3.95], [0, 1.45, -4.05]], 0.05, 0xb38cff, P('load', 'arc', { nopick: true }), { n: 4, sides: 6 }); });
    if (st.short && !st.fault) G.tube([[-1.3, 1.5, -4.1], [-0.65, 1.62, -4.0], [0, 1.5, -4.1]], 0.05, 0x2a2320, P('load', 'rubber'), { sides: 8 });
    if (st.load || st.fault) PHS.forEach(function (ph, i) { if (st.fault && i === 2) return; var x = PX[ph]; G.flow([[x, 5.0, -3.2], [x, YU, -3.15], [x, YU, -2.0], [x, YU, ZV], [x, VY + 0.3, ZV], [x, 1.8, ZV], [x, YL, -0.4], [x, YL, -2.0], [x, YL, -3.15], [x, 0.75, -3.25], [x, 0.75, -3.8], [x, 1.45, -4.15]], { col: st.fault ? 'bad' : 'cur', speed: st.fault ? 1.7 : 0.8, m: P('bus') }); });
  }
  /* 外の操作電源と指令 */
  function outside(G, st, dz) {
    var D = [-1.55, 4.75, 1.7], C = [1.55, 4.75, 1.7];
    G.fix('out', function (g) {
      g.box(1.35, 0.85, 0.55, D[0], D[1], D[2], 0xdfe6ea, P('dc', 'paint'), 0.05); g.decal(1.2, 0.62, D[0], D[1] + 0.02, D[2] + 0.276, { lines: ['操作電源', 'P ・ N'], fg: '#1a2a3a', px: 130, fs: 0.66 }, P('dc'));
      g.box(1.75, 0.85, 0.55, C[0], C[1], C[2], 0xdfe6ea, P('cmd', 'paint'), 0.05); g.decal(0.6, 0.18, C[0] - 0.42, C[1] + 0.28, C[2] + 0.276, { t: '67', fg: '#1a2a3a', px: 80, fs: 0.95 }, P('cmd')); g.decal(0.7, 0.18, C[0] + 0.42, C[1] + 0.28, C[2] + 0.276, { t: '投入 CS1', fg: '#1a2a3a', px: 80, fs: 0.8 }, P('cmd'));
    });
    var pw = st.power !== false;
    G.cyl(0.07, 0.05, D[0] + 0.52, D[1] + 0.3, D[2] + 0.28, pw ? 0x39d36a : 0x5a2f2f, 'z', P('dc', 'glow', { emit: pw ? 2.2 : 0.6 }));
    G.cyl(0.15, 0.1, C[0] - 0.42, C[1] - 0.05, C[2] + 0.29 - (st.cmd ? 0.04 : 0), st.cmd ? 0xff4a3a : 0x8a5148, 'z', P('cmd', st.cmd ? 'glow' : 'plastic', { emit: st.cmd ? 1.8 : 0 }));
    G.cyl(0.15, 0.1, C[0] + 0.42, C[1] - 0.05, C[2] + 0.29 - (st.csw ? 0.04 : 0), st.csw ? 0x39d36a : 0x4d7a5c, 'z', P('cmd', st.csw ? 'glow' : 'plastic', { emit: st.csw ? 1.8 : 0 }));
    var pg = st.plug === undefined ? 1 : st.plug, py = 1.82 - (1 - pg) * 0.55, pz = FP + dz + (1 - pg) * 0.75 + 0.62, e = [2.05, py + 0.12, pz];
    var a = [[D[0] + 0.67, D[1] + 0.15, D[2]], [0, D[1] + 0.2, D[2]], [C[0] - 0.87, C[1] + 0.15, C[2]]], b = [[C[0] + 0.87, C[1] - 0.1, C[2]], [2.95, 4.2, 2.2], [2.85, 2.7, pz + 0.15], [2.4, py + 0.2, pz + 0.28], e], n = [[e[0], e[1] - 0.1, e[2]], [2.5, py - 0.35, pz + 0.3], [3.15, 2.2, pz + 0.05], [3.2, 4.4, 2.0], [2.6, 5.5, 1.6], [0, 5.5, 1.6], [D[0], 5.45, 1.65], [D[0], D[1] + 0.42, D[2]]];
    G.tube(a, 0.045, 0xd8492c, P('dc', 'cable', { cond: 'P' }), { smooth: false, sides: 8 }); G.tube(b, 0.045, 0xd8492c, P('cmd', 'cable', { cond: st.cmd || st.csw ? 'P' : 'x' }), { sides: 8 }); G.tube(n, 0.045, 0x33383d, P('dc', 'cable'), { sides: 8 });
    if (pw && (st.tcCur || st.ccCur)) { var col = st.stuck ? 'bad' : 'cur'; G.flow(a, { col: col, speed: 0.6 }); G.flow(b, { col: col, speed: 0.6 }); G.flow(n, { col: col, speed: 0.6 }); }
  }

  function tint(m, st, mode) {
    if (mode !== 'op') return null;
    var V = { c: [240, 153, 123], k: 0.62 }, k = m.cond;
    if (st.scene && k) {
      var bus = st.bus !== false, inn = (st.pos || 0) < 0.06, c = st.closed > 0.93 || st.arc > 0.4;
      if (k === 'bu' && bus) return V; if (k === 'u' && bus && inn) return V; if ((k === 'm' || k === 'l') && bus && inn && c) return V; if (k === 'bl' && bus && inn && c) return V;
    }
    if (m.cond === 'P' && st.power !== false) return { c: [240, 153, 123], k: 0.5 };
    if (m.cond === 'tccoil' && st.tcCur) return { c: st.stuck ? [226, 75, 74] : [242, 178, 51], k: 0.6 };
    if (m.cond === 'cccoil' && st.ccCur) return { c: [242, 178, 51], k: 0.6 };
    if (m.cond === 'ca' && st.tcCur) return { c: [242, 178, 51], k: 0.6 }; if (m.cond === 'cb' && st.ccCur) return { c: [242, 178, 51], k: 0.6 };
    return null;
  }
  function explode(part, m, c) {
    var V = m.ph === 'V', s = m.ph === 'U' ? -1 : m.ph === 'W' ? 1 : 0;
    if (V) { var E = { fixc: [0, 3.6, 0], vi: [0, 2.7, 0], shield: [0, 1.75, 0], bellows: [0, 1.5, 0], movc: [0, 0.8, 0], flex: [0, 0.35, -1.0], wipe: [0, 0.1, 0], rod: [0, -0.2, 0], terminal: [0, 0.9, -1.6], terml: [0, -0.1, -1.6], pole: [0, 0, -3.0], shaft: [0, -0.9, 1.0] }; return E[part] || [0, 0, 0]; }
    if (m.ph) return [s * 1.5, 0, part === 'shaft' ? 1.0 : 0].map(function (q, i) { return i === 1 && part === 'shaft' ? -0.9 : i === 0 && part === 'shaft' ? 0 : q; });
    return { front: [0, 0, m.nolabel ? 1.7 : 3.3], indicator: [0, 0.3, 4.2], sprind: [0, 0.1, 4.2], counter: [0, -0.2, 4.2], lever: [0.3, 0, 4.4], charge: [-0.4, 0, 4.2], plate: [0.4, 0.2, 3.9], grip: [0, 0, 3.9], plug: [0.5, 0, 4.2], drawh: [0, -0.1, 4.0], gnd: [-0.3, -0.1, 4.0], ilock: [0.3, -0.1, 4.0], wheel: [0, -1.5, 0], shaft: [0, -0.9, 1.0], cam: [0, 0.3, 1.7], cspring: [-1.2, 0, 1.4], motor: [-1.2, -0.5, 2.0], ccatch: [0, 1.2, 1.7], cc: [0, 1.7, 1.9], latch: [0.2, 0, 1.9], tc: [0.4, -0.5, 2.2], ospring: [0.8, 0.1, 1.4], aux: [1.4, 0.6, 1.5], link: [0.9, 0.1, 1.6], ls: [-1.1, 1.0, 1.4], board: [1.5, -0.4, 1.7] }[part] || [0, 0, 0];
  }

  var labels = [
    { part: 'terminal', t: '上部接触子', p: [1.3, YU, ZT] }, { part: 'terml', t: '下部接触子', p: [1.3, YL, ZT] }, { part: 'plug', t: '制御回路プラグ', p: [2.05, 1.82, FP + 0.4] },
    { part: 'vi', t: '真空バルブ', p: [1.3, VY, ZV], layer: 'int' }, { part: 'fixc', t: '固定接点', p: [1.3, 3, ZV], layer: 'int' }, { part: 'movc', t: '可動接点', p: [1.3, 2.4, ZV], layer: 'int' }, { part: 'shield', t: 'アークシールド', p: [1.3, 2.7, ZV], layer: 'int' }, { part: 'bellows', t: 'ベローズ', p: [1.3, 2.3, ZV], layer: 'int' },
    { part: 'aux', t: '補助スイッチ 52a・52b', p: [1.6, 2.7, 1.4], layer: 'int' }, { part: 'tc', t: '引外しコイル TC', p: [0.4, 1.1, 1.9], layer: 'int' }, { part: 'cc', t: '投入コイル CC', p: [0.34, 2.95, 1.84], layer: 'int' }, { part: 'latch', t: '引外しキャッチ', p: [0.4, 1.62, 1.6], layer: 'int' }, { part: 'motor', t: '蓄勢電動機', p: [-1.25, 1, 1.7], layer: 'int' }, { part: 'link', t: 'リンク', p: [1.14, 2, 1.2], layer: 'int' }, { part: 'board', t: '補助リレー 52X・52Y', p: [1.8, 1.3, 1.45], layer: 'int' }, { part: 'ls', t: 'LS1・LS2', p: [-1.52, 2.86, 1.4], layer: 'int' },
    { t: 'リンクが外れている', p: [1.14, 1.8, 1.35], hot: true, layer: 'int', when: function (s) { return s.broken; } },
    { t: 'TCに電流が流れ続けている', p: [0.4, 1.12, 1.95], hot: true, layer: 'int', when: function (s) { return s.stuck && s.tcCur; } },
    { t: 'アークが消えない', p: [1.3, VY - 0.1, ZV], hot: true, layer: 'int', when: function (s) { return s.arcStay; } },
    { t: '短絡', p: [-0.65, 1.6, -4.0], hot: true, layer: 'int', when: function (s) { return s.short; } }
  ];

  /* ================= いじる ================= */
  function charge(L) {
    if (L.rot % 2 === 0) return [];
    if (L.power !== false && L.plug > 0.5) return [{ t: 'LS2 が閉じ、電動機が投入ばねを蓄勢する（実機は約6秒）', p: 'motor', st: { motOn: true, rot: L.rot + 1 }, d: 2.4 }, { t: '蓄勢完了。LS1 が閉じて、次の投入ができる', p: 'sprind', st: { motOn: false } }];
    return [{ t: '電動機に電気が来ないので、投入ばねは放勢のまま', p: 'motor', s: 'warn', w: 1.4 }];
  }
  /* seq の st を L に先に反映しながら組み立てる */
  function Seq(L) { var s = [], V = Object.assign({}, L); return { L: V, list: s, add: function (e) { if (Array.isArray(e)) e.forEach(this.add, this); else { if (e.st) Object.assign(V, e.st); s.push(e); } return this; } }; }
  function live(V) { return V.bus !== false && V.pos < 0.5; }
  function doClose(q, how) {
    var V = q.L;
    if (how === 'cc') q.add({ t: 'CS1 → LS1 → 52Xの接点 → 52b → CC と電流が流れる', p: 'cc', st: { csw: true, ccCur: true, clp: 1 }, d: 0.3 });
    else q.add({ t: 'レバーを押し下げると、投入キャッチが外れる', p: 'ccatch', st: { lev: 1, clp: 1 }, d: 0.35 });
    q.add({ t: '投入ばねが一気に縮み、カムが半回転する', p: 'cspring', st: { rot: V.rot + 1, closed: 1, latch: true, lev: 0 }, d: 0.7 });
    q.add({ t: '主軸が回り、3相の可動接点が同時に上がって閉じる', p: 'movc', st: { clp: 0, n: V.n + 1, load: live(V) && !V.short, fault: live(V) && V.short, arcStay: false, arc: 0 } });
    q.add({ t: '開路ばねも引き伸ばされ、引外しキャッチが掛かる', p: 'latch' });
    if (V.broken) q.add({ t: 'リンクが外れているので、補助スイッチは回らない', p: 'link', s: 'ng' });
    else q.add({ t: '補助スイッチが回り、52b が開・52a が閉' + (how === 'cc' ? '。CC の電流が切れる' : ''), p: 'aux', st: { aux: 1, ccCur: false } });
    if (how === 'cc') q.add({ t: V.hold ? '投入スイッチは押されたまま。52X が動いて投入の回路を切る' : '投入スイッチを離す', p: V.hold ? 'board' : 'cmd', st: V.hold ? {} : { csw: false, ccCur: false } });
  }
  function doTrip(q, how) {
    var V = q.L, cur = (V.load || V.fault) && live(V), flt = V.fault;
    if (how === 'tc') {
      q.add({ t: '67の接点 → 52a → TC と電流が流れる', p: 'tc', st: { cmd: true, tcCur: true }, d: 0.2 });
      q.add({ t: 'TC のプランジャが、引外しキャッチを外す', p: 'latch', st: { pl: 1, latch: false }, d: 0.3 });
    } else q.add({ t: 'レバーを押し上げると、引外しキャッチが外れる', p: 'latch', st: { lev: -1, latch: false }, d: 0.35 });
    q.add({ t: '開路ばねの力で主軸がもどり、可動接点が下がる', p: 'ospring', st: { closed: 0, lev: 0, arc: cur ? 1 : 0 }, d: 0.4 });
    if (cur && V.vac < 0.5) q.add({ t: '真空がないので、アークが消えずに電流が流れ続ける', p: 'vi', s: 'ng', st: { arcStay: true }, w: 2 });
    else if (cur) q.add({ t: '接点の間のアークは真空中に広がり、電流がゼロになった瞬間に消える', p: 'movc', st: { arc: 0, load: false, fault: false }, d: 0.7 });
    else q.add({ st: { load: false, fault: false }, w: 0 });
    if (V.broken) { q.add({ t: '主接点は開いたのに、補助スイッチは回らない', p: 'link', s: 'ng' }); if (how === 'tc') q.add({ t: '52a が閉じたまま。TC に電流が流れ続ける', p: 'tc', s: 'ng', st: { stuck: true } }); }
    else { q.add({ t: '補助スイッチが回り、52a が開' + (how === 'tc' ? '。TC の電流が切れる' : '') + '・52b が閉', p: 'aux', st: { aux: 0, tcCur: false } }); if (how === 'tc') q.add({ t: '67 が復帰する。電流はもうないので接点は傷まない', p: 'cmd', st: { cmd: false, pl: 0 } }); }
    q.add(charge(V));
    return cur ? (flt ? 'fault' : 'load') : '';
  }
  function noPower(L) { return L.power === false ? '操作電源が切れている' : L.plug < 0.5 ? '制御回路プラグが抜けている' : ''; }
  /* 短絡しているとき：保護継電器が引外す */
  function protect(q) {
    var V = q.L, why = noPower(V) || (V.tcDead ? 'TC が焼損している' : V.aux < 0.5 ? '52a が開いたまま' : '');
    q.add({ t: '短絡電流が流れる。過電流継電器（51）が動作', p: 'bus', s: 'ng', st: { fault: true, load: false } });
    if (why) { q.add({ t: why + 'ので、TC に電流が流れない', p: 'tc', s: 'ng', w: 2 }); return why; }
    doTrip(q, 'tc'); return '';
  }
  var ops = {
    init: { scene: true, closed: 0, aux: 0, rot: 0, pl: 0, clp: 0, lev: 0, latch: false, cmd: false, csw: false, power: true, plug: 1, pos: 0, bus: true, vac: 1, tcCur: false, ccCur: false, broken: false, stuck: false, motOn: false, n: 128, heat: 0, tcDead: false, cool: true, tm: 0, arc: 0, arcStay: false, load: false, fault: false, short: false, x52: true, hold: false, ilock: 0, draw: 0, drawOn: false, crank: 0, crankOn: false },
    hello: '橙色の名前か、下のボタンを押してください', about: 'はじめは「切・蓄勢ずみ・接続位置」。レバーを下げると入ります。わざと故障させてから動かすこともできます。',
    tries: [
      { t: '入れて、67で切る', ops: ['on', 'trip67'] },
      { t: '入のまま引き出そうとすると？', ops: ['on', 'draw'] },
      { t: '52aのリンクが外れると？', ops: ['on', 'linkf', 'trip67'] },
      { t: '操作電源がない時に短絡したら？', ops: ['on', 'power', 'shortf'] },
      { t: '短絡しているのに投入したら？', ops: ['shortf', 'cs1'] },
      { t: '投入スイッチを押したままだと？', ops: ['shortf', 'hold'] },
      { t: '真空が抜けていたら？', ops: ['on', 'vacf', 'trip67'] }
    ],
    read: function (s) {
      var c = s.closed > 0.5, r = Math.round(s.rot), cs = Math.abs(s.rot - r) < 0.02 && r % 2 === 0, w = s.fault ? '短絡電流' : s.arcStay ? 'アークで流れ続ける' : s.load ? '負荷電流' : 'なし';
      return [['主接点', c ? '入' : '切', c ? 'warn' : 'good'], ['主回路の電流', w, s.fault || s.arcStay ? 'on' : ''], ['投入ばね', cs ? '蓄勢' : s.motOn || s.crankOn ? '蓄勢中' : '放勢', cs ? 'good' : ''], ['52a', s.aux > 0.5 ? '閉' : '開', s.broken && (s.aux > 0.5) !== c ? 'on' : ''], ['52b', s.aux > 0.5 ? '開' : '閉'], ['TC', s.tcDead ? '焼損' : s.tcCur ? (s.stuck ? '流れ続ける・発熱 ' + '▮▮▮▮▮'.slice(0, 1 + Math.floor(s.heat * 4.99)) + '▯▯▯▯▯'.slice(0, 4 - Math.floor(s.heat * 4.99)) : '電流あり') : '電流なし', s.tcDead || s.stuck ? 'on' : s.tcCur ? 'warn' : ''], ['位置', s.pos > 0.5 ? '試験・断路' : '接続'], ['操作電源', s.power === false ? '切' : s.plug < 0.5 ? 'プラグ抜け' : '入', s.power === false || s.plug < 0.5 ? 'on' : '']];
    },
    list: [
      { id: 'on', g: '前面でさわる', t: 'レバーを下げる（入）', tag: 'レバー▼入', part: 'lever', at: [-0.3, 2.3, FA + 0.3], show: function (L) { return L.closed < 0.5; }, do: function (L) {
        if (L.rot % 2) return { s: 'warn', t: '入らない', x: '投入ばねが放勢したままなので、レバーを下げても投入キャッチの先に力がない。ハンドルを約10回まわすか、操作電源を入れて蓄勢する。', seq: [{ t: 'レバーを押し下げる', p: 'lever', st: { lev: 1 }, d: 0.3 }, { t: '投入ばねに力がたまっていないので、何も動かない', p: 'cspring', s: 'warn', st: { lev: 0 } }] };
        var q = Seq(L); doClose(q, 'lever'); return after(q, L, '手で投入した');
      } },
      { id: 'off', g: '前面でさわる', t: 'レバーを上げる（切）', tag: 'レバー▲切', part: 'lever', at: [-0.3, 2.5, FA + 0.3], show: function (L) { return L.closed > 0.5; }, do: function (L) {
        var q = Seq(L), k = doTrip(q, 'lever'); return tripped(q, L, k, '手で引外した', '操作電源がなくても、レバーで切れる。開路ばねの力は、投入したときにもうたまっているから。');
      } },
      { id: 'crank', g: '前面でさわる', t: '蓄勢ハンドルを回す', tag: '蓄勢ハンドル↻', part: 'charge', at: [-0.86, 2.47, FA + 0.1], do: function (L) {
        if (L.rot % 2 === 0) return { t: 'もう蓄勢されている', x: 'ばね蓄勢表示器が「蓄勢」なら、回す必要はない。' };
        if (L.closed > 0.5) return { s: 'warn', t: 'いまは「入」', x: 'この形式の電動蓄勢は、引外したあとに始まる（カタログ p.34〜35）。模型でも、先に「切」にしてから蓄勢する。' };
        return { t: '手で蓄勢できた', x: '停電していても、これで投入の準備ができる。実機では時計方向に約10回転（カタログ p.35）。', seq: [{ t: 'ハンドルを差して、時計方向に約10回まわす', p: 'charge', st: { crankOn: true, crank: L.crank + 10, rot: L.rot + 1 }, d: 3 }, { t: 'カムが半回転し、投入ばねが引き伸ばされる。投入キャッチが掛かる', p: 'cspring' }, { t: '表示が「蓄勢」に変わる。ハンドルを抜く', p: 'sprind', st: { crankOn: false } }] };
      } },
      { id: 'draw', g: '前面でさわる', t: function (L) { return L.pos > 0.5 ? 'ハンドルを回す（挿入）' : 'ハンドルを回す（引出し）'; }, tag: '引出しハンドル', part: 'drawh', at: [0, 0.86, FP + 0.1], do: function (L) {
        var out = L.pos < 0.5;
        if (L.closed > 0.5) return { s: 'ng', t: '「入」のままでは' + (out ? '引き出せない' : '挿入できない'), x: 'インターロックが止めている。もし動いてしまうと、接触子が' + (out ? '抜ける' : '当たる') + '瞬間に主回路の電流を' + (out ? '切る' : '入れる') + 'ことになり、断路器で負荷電流を開閉するのと同じアークが出る。先に「切」にする。', seq: [{ t: 'ハンドルを差して回そうとする', p: 'drawh', st: { drawOn: true, draw: L.draw + 0.12 }, d: 0.3 }, { t: 'インターロックレバーが上がらず、ハンドルが回らない', p: 'ilock', s: 'ng', st: { ilock: 0.12, draw: L.draw }, d: 0.2 }, { st: { ilock: 0, drawOn: false }, p: 'ilock', d: 0.2, w: 0.5 }] };
        return { t: out ? '試験・断路位置まで引き出した' : '接続位置まで挿入した', x: out ? '主回路は上も下も切り離された。制御回路プラグはつながっているので、この位置なら主回路に電気を流さずに入・切の試験ができる。' : '接触子が盤側の導体をつかんだ。レバーか投入スイッチで「入」にすると、負荷に電気が届く。', hz: out ? '盤側の上の導体は、充電されたまま（橙色）。奥には手を入れない。' : '', seq: [{ t: '「切」なので、インターロックレバーが上がる', p: 'ilock', st: { ilock: 1, drawOn: true } }, { t: out ? 'ハンドルを回すと、台車が手前へ出てくる' : 'ハンドルを回すと、台車が奥へ入る', p: 'wheel', st: { pos: out ? 1 : 0, draw: L.draw + (out ? 6 : -6) }, d: 2.2 }, { t: out ? '上部・下部の接触子が、盤側の導体から抜けた' : '上部・下部の接触子が、盤側の導体をつかんだ', p: 'terminal' }, { t: 'インターロックレバーをもどして、位置を固定する', p: 'ilock', st: { ilock: 0, drawOn: false } }] };
      } },
      { id: 'plug', g: '前面でさわる', t: function (L) { return L.plug > 0.5 ? '制御プラグを抜く' : '制御プラグを差す'; }, tag: '制御プラグ', part: 'plug', at: [2.05, 1.95, FP + 0.45], do: function (L) {
        var o = L.plug > 0.5;
        if (o) return { s: 'warn', t: '電気では、入も切もできなくなった', x: 'TC・CC・電動機・補助スイッチの配線が、全部このプラグを通っている。残るのは手のレバーだけ。', hz: L.closed > 0.5 && live(L) ? '「入」のままなので、いま事故が起きると、継電器が動いても引外せない。' : '', seq: [{ t: 'プラグを抜く', p: 'plug', st: { plug: 0, tcCur: false, stuck: false, cmd: false }, d: 0.6 }] };
        var q = Seq(L); q.add({ t: 'プラグを差す', p: 'plug', st: { plug: 1 }, d: 0.6 }); if (L.closed < 0.5) q.add(charge(q.L)); return { t: '電気で動かせるようになった', x: '端子番号は展開接続図で確かめる。', seq: q.list };
      } },
      { id: 'cs1', g: '外から電気で', t: '投入スイッチ CS1 を押す', tag: 'CS1 投入', part: 'cmd', at: [1.97, 4.7, 2.0], do: function (L) { return elecClose(L, false); } },
      { id: 'trip67', g: '外から電気で', t: '67 を動作させる（引外し）', tag: '67 動作', part: 'cmd', at: [1.13, 4.7, 2.0], do: function (L) {
        var np = noPower(L), press = { t: '67 の接点が閉じる', p: 'cmd', st: { cmd: true } }, back = { t: '67 が復帰', p: 'cmd', st: { cmd: false } };
        if (np || L.tcDead) return { s: L.closed > 0.5 ? 'ng' : 'warn', t: '引外せない', x: (np || 'TC が焼損している') + 'ので、67 が動いても TC に電流が流れない。' + (L.closed > 0.5 ? 'レバーで切るか、上位で停電させるしかない。' : ''), hz: np && L.closed > 0.5 ? '操作電源が交流のときは、停電しても引外せるように、コンデンサ引外し電源装置（CTD）を使う方法がある。' : '', seq: [press, { t: (np || 'TC が焼損している') + '。TC に電流は流れない', p: np ? 'dc' : 'tc', s: 'ng' }, back] };
        if (L.aux < 0.5) return L.closed > 0.5 ? { s: 'ng', t: '「入」なのに引外せない', x: 'リンクが外れて補助スイッチが「切」の位置のまま残っているので、52a が開いている。TC の回路がここで切れている。', seq: [press, { t: '52a が開いたまま。TC に電流が流れない', p: 'aux', s: 'ng' }, back] } : { t: '何も起きない', x: 'もう「切」なので、52a が開いている。TC に電流は流れない。これが正常。', seq: [press, { t: '52a が開いているので、TC に電流は流れない', p: 'aux' }, back] };
        if (L.closed < 0.5) return { s: 'ng', t: 'TC に電流が流れ続けている', x: '主接点はもう「切」。それでも 52a が閉じたままなので、67 が閉じるたびに TC に電流が流れる。', hz: '67 を復帰させるか、操作電源を切って止める。', seq: [press, { t: '52a が閉じたまま。TC に電流が流れ続ける', p: 'tc', s: 'ng', st: { tcCur: true, stuck: true, cool: false } }] };
        var q = Seq(L), k = doTrip(q, 'tc'); if (q.L.stuck) q.list[q.list.length - 1].st = Object.assign({ cool: false }, q.list[q.list.length - 1].st);
        return tripped(q, L, k, '67 で引外した', 'TC に電流が流れたのは、52a が開くまでの一瞬だけ。実機の開極時間は 0.035 秒（カタログ p.36〜37 の定格）で、ここではゆっくり見せている。');
      } },
      { id: 'rst67', g: '外から電気で', t: '67 を復帰させる', show: function (L) { return L.cmd; }, do: function (L) { return L.tcDead ? { t: '67 が復帰した', x: 'TC はもう断線しているので、電流は流れていない。', seq: [{ t: '67 の接点が開く', p: 'cmd', st: { cmd: false, pl: 0 } }] } : { s: 'warn', t: 'TC の電流が止まった', x: 'ただし、流れている直流を 67 の小さな接点で切ることになり、接点が傷むおそれがある。本来は 52a が切る役。', seq: [{ t: '67 の接点が開く', p: 'cmd', st: { cmd: false, tcCur: false, stuck: false, pl: 0 } }] }; } },
      { id: 'hold', g: '外から電気で', t: 'CS1 を押したままにする', part: 'board', do: function (L) { return elecClose(L, true); } },
      { id: 'power', g: '外から電気で', t: function (L) { return L.power === false ? '操作電源を入れる' : '操作電源を切る'; }, tag: '操作電源', part: 'dc', at: [-1.03, 5.05, 1.98], do: function (L) {
        if (L.power !== false) return { s: 'warn', t: '操作電源が切れた', x: '電気での投入・引外し・蓄勢ができない。「入」のままなら、事故が起きても継電器では引外せない状態。', seq: [{ t: '操作電源が切れる', p: 'dc', st: { power: false, tcCur: false, stuck: false, ccCur: false, motOn: false } }] };
        var q = Seq(L); q.add({ t: '操作電源が入る', p: 'dc', st: { power: true } }); if (L.cmd && L.aux > 0.5 && L.closed < 0.5 && !L.tcDead) q.add({ t: '67 が閉じたままなので、また TC に電流が流れる', p: 'tc', s: 'ng', st: { tcCur: true, stuck: true } }); else if (L.closed < 0.5) q.add(charge(q.L)); return { t: '操作電源が入った', x: L.rot % 2 && L.closed < 0.5 ? '放勢していた投入ばねを、電動機が自動で蓄勢した。' : 'TC・CC・電動機が使える。', seq: q.list };
      } },
      { id: 'shortf', g: 'わざと故障させる', bad: true, t: function (L) { return L.short ? '短絡を直す' : '負荷側で短絡させる'; }, on: function (L) { return L.short; }, do: function (L) {
        if (L.short) return { t: '短絡を取り除いた', x: 'もう一度投入できる。', seq: [{ t: '短絡した箇所を直す', p: 'load', st: { short: false, fault: false, load: L.closed > 0.5 && live(L) } }] };
        if (!(L.closed > 0.5 && live(L))) return { s: 'warn', t: '負荷側が短絡した状態にした', x: 'いまは電流が流れていない。このまま投入するとどうなるかを試せる。', seq: [{ t: '負荷側の U・V 相が短絡する', p: 'load', s: 'warn', st: { short: true } }] };
        var q = Seq(L); q.add({ st: { short: true }, w: 0 }); var why = protect(q); return why ? stuckFault(q, why) : { t: '保護継電器と VCB が短絡電流を切った', x: '定格遮断時間は 3 サイクル（カタログ p.36〜37）。短絡は残っているので、直さずに投入するともう一度流れる。', seq: q.list };
      } },
      { id: 'linkf', g: 'わざと故障させる', bad: true, t: function (L) { return L.broken ? '補助スイッチのリンクを直す' : '補助スイッチのリンクを外す'; }, on: function (L) { return L.broken; }, part: 'link', do: function (L) { return L.broken ? { t: 'リンクを直した', x: '補助スイッチが、主接点と同じ位置にもどった。', seq: [{ t: 'リンクをつなぎ直す', p: 'link', st: { broken: false, aux: L.closed, tcCur: false, stuck: false } }] } : { s: 'warn', t: '見た目は正常と同じ', x: '前面の表示では、リンクが外れていることはわからない。いま 52a は「' + (L.aux > 0.5 ? '閉' : '開') + '」のまま動かなくなった。この状態で' + (L.closed > 0.5 ? '67 を動作させる' : '投入してから 67 を動作させる') + 'と、違いが出る。', seq: [{ t: '主軸と補助スイッチをつなぐリンクが外れる', p: 'link', s: 'warn', st: { broken: true } }] }; } },
      { id: 'vacf', g: 'わざと故障させる', bad: true, t: function (L) { return L.vac < 0.5 ? '真空バルブを交換する' : '真空を失わせる（3相）'; }, on: function (L) { return L.vac < 0.5; }, part: 'vi', do: function (L) { return L.vac < 0.5 ? { t: '真空が正常にもどった', x: '真空バルブは分解して直せないので、交換になる。', seq: [{ t: '真空バルブを交換する', p: 'vi', st: { vac: 1, arcStay: false, arc: 0, load: L.closed > 0.5 && live(L) && !L.short } }] } : { s: 'warn', t: '見た目では、まったくわからない', x: '「入」で電流を流しているあいだは、何も起きない。切ろうとしたときに初めて問題になる。だから点検で、真空チェッカや耐電圧で確かめる。', seq: [{ t: 'ベローズの亀裂などで、真空が失われる', p: 'bellows', s: 'warn', st: { vac: 0 } }] }; } },
      { id: 'x52f', g: 'わざと故障させる', bad: true, t: function (L) { return L.x52 ? '52X（ポンピング防止）を外す' : '52X をもどす'; }, on: function (L) { return !L.x52; }, do: function (L) { return L.x52 ? { s: 'warn', t: '52X を外した', x: '短絡を残したまま「CS1 を押したままにする」と、違いがわかる。', seq: [{ t: 'ポンピング防止リレーを外す', p: 'board', s: 'warn', st: { x52: false } }] } : { t: '52X をもどした', x: '', seq: [{ t: 'ポンピング防止リレーをもどす', p: 'board', st: { x52: true } }] }; } },
      { id: 'bus', g: 'わざと故障させる', bad: true, t: function (L) { return L.bus === false ? '母線に電気をもどす' : '上位で停電させる'; }, on: function (L) { return L.bus === false; }, do: function (L) {
        if (L.bus !== false) return { s: 'warn', t: '母線が停電した', x: (L.arcStay || L.fault ? '上位の遮断器が切って、やっと電流が止まった。VCB 1台の問題が、上位につながるほかの設備まで停電させてしまう。' : 'VCB の「入・切」は変わらない。電気がもどれば、「入」ならそのまま送電される。'), seq: [{ t: '上位の遮断器が開く', p: 'bus', s: 'warn', st: { bus: false, load: false, fault: false, arc: 0, arcStay: false } }] };
        var q = Seq(L); q.add({ t: '母線に電気がもどる', p: 'bus', st: { bus: true } }); if (L.closed > 0.5 && L.pos < 0.5) { if (L.short) { var why = protect(q); return why ? stuckFault(q, why) : { s: 'warn', t: '短絡が残っていたので、また引外した', x: '電気をもどす前に、短絡を直しておく。', seq: q.list }; } q.add({ t: '「入」のままだったので、負荷に電気が届く', p: 'load', st: { load: true } }); } return { t: '母線に電気がもどった', x: '', seq: q.list };
      } }
    ],
    tick: function (L, V, dt, busy) {
      if (V.stuck && V.tcCur && !V.tcDead && V.power !== false) { V.heat = L.heat = Math.min(1, (V.heat || 0) + dt / 11); V.tm = (V.tm || 0) + dt; V.cool = L.cool = false; if (V.heat >= 1 && !busy) return { s: 'ng', t: 'TC が焼損した', x: '短い時間だけ流す前提のコイルに、電流を流し続けた結果。以後は 67 が動いても、電気では引外せない。焼損までの時間は機種と電圧で違い、ここでは表していない。', hz: '表示は「切」になっているので、においや煙がなければ気づきにくい。「切」になったあと、TC の電流が止まったかまで確かめる。', seq: [{ t: 'TC の巻線が焼けて断線する', p: 'tc', s: 'ng', st: { tcDead: true, tcCur: false, stuck: false, pl: 0 }, w: 1.8 }] }; return true; }
      if ((V.heat || 0) > 0 && !(V.stuck && V.tcCur)) { V.heat = L.heat = Math.max(0, V.heat - dt / 6); V.tm = (V.tm || 0) + dt; if (V.heat < 0.02) V.cool = L.cool = true; return true; }
      return false;
    }
  };
  function stuckFault(q, why) { return { s: 'ng', t: '引外せない。短絡電流が流れ続ける', x: why + 'ので、継電器が動いても VCB は開かない。上位（電力会社側）の遮断器が切るまで止まらず、まわりの需要家まで停電させる波及事故になる。', hz: '「上位で停電させる」か、レバーで切る。だから操作電源・制御回路・TC の点検が大事になる。', seq: q.list }; }
  function after(q, L, title) {
    var V = q.L;
    if (V.fault) { var why = protect(q); return why ? stuckFault(q, why) : { s: 'warn', t: '投入した直後に、引外された', x: '短絡が残っていたので、入った瞬間に短絡電流が流れ、保護継電器が引外した。', hz: '原因を直さずに、もう一度投入しない。', seq: q.list }; }
    return { s: V.broken ? 'warn' : 'ok', t: title, x: V.broken ? '主接点は入ったが、補助スイッチは「切」の位置のまま。52a が開いているので、67 が動いても引外せない。' : V.pos > 0.5 ? '試験・断路位置なので、主回路に電気は流れない。機構と制御回路だけを確かめられる。' : V.bus === false ? '母線が停電しているので、負荷に電気は届いていない。' : '負荷に電気が届いた。投入ばねは放勢し、この形式では次に引外したあとで蓄勢する。', seq: q.list };
  }
  function tripped(q, L, k, title, x) {
    var V = q.L;
    if (V.arcStay) return { s: 'ng', t: '「切」にしたのに、電流が切れない', x: '真空がないので、アークが消えない。前面の表示は「切」になっている。この模型では3相とも真空が失われた場合を見せている（1相だけなら、残りの2相が切れば負荷電流の帰り道がなくなる）。', hz: '真空バルブが壊れる前に、上位で停電させるしかない。', seq: q.list };
    if (V.stuck) return { s: 'ng', t: '「切」になったのに、TC の電流が止まらない', x: '主接点は開き、表示も「切」。でもリンクが外れているので 52a が閉じたまま。このまま待つと TC が熱くなっていく。', hz: '「67 を復帰させる」か「操作電源を切る」で止める。', seq: q.list };
    return { s: V.broken ? 'warn' : 'ok', t: title, x: V.broken ? '主接点は開いたが、補助スイッチは「入」の位置のまま。52b が開いているので、電気では投入できない。' : x, seq: q.list };
  }
  function elecClose(L, hold) {
    var press = { t: '投入スイッチ CS1 を押す', p: 'cmd', st: { csw: true } }, back = { t: 'CS1 を離す', p: 'cmd', st: { csw: false } }, np = noPower(L);
    if (np) return { s: 'warn', t: '入らない', x: np + 'ので、CC に電流が流れない。ばねが蓄勢されていれば、レバーなら入る。', seq: [press, { t: np + '。CC に電流は流れない', p: 'cc', s: 'warn' }, back] };
    if (L.closed > 0.5) return { t: '何も起きない', x: 'もう「入」なので 52b が開いている。CC に電流は流れない。', seq: [press, { t: '52b が開いているので、CC に電流は流れない', p: 'aux' }, back] };
    if (L.aux > 0.5) return { s: 'ng', t: '電気では入らない', x: 'リンクが外れて補助スイッチが「入」の位置のまま。52b が開いているので、CC に電流が流れない。', seq: [press, { t: '52b が開いたまま。CC に電流が流れない', p: 'aux', s: 'ng' }, back] };
    if (L.rot % 2) return { s: 'warn', t: '入らない', x: '投入ばねが放勢しているので LS1 が開いている。', seq: [press, { t: 'LS1 が開いているので、CC に電流は流れない', p: 'ls', s: 'warn' }, back] };
    var q = Seq(L); q.L.hold = hold; doClose(q, 'cc');
    if (!hold) return after(q, L, '電気で投入した');
    if (!q.L.fault) { q.add({ t: 'CS1 を離す。52X がもどる', p: 'cmd', st: { csw: false, ccCur: false } }); return { t: '1回だけ入った', x: '押したままでも、52b と 52X が CC の回路を切っているので、CC に電流は流れ続けない。短絡を残したまま試すと、52X の役目がはっきりする。', seq: q.list }; }
    var why = protect(q); if (why) { q.add(back); return stuckFault(q, why); }
    if (L.x52) { q.add({ t: 'CS1 はまだ押されている。でも 52X が投入の回路を切っている', p: 'board', w: 2 }); q.add({ t: 'だから、入り直さない。CS1 を離すと 52X がもどる', p: 'cmd', st: { csw: false } }); return { t: '1回で止まった（ポンピング防止）', x: '引外し指令と投入指令が重なっても、遮断器は「切」のまま。もう一度入れるには、いったん投入スイッチを離して 52X をもどす。', seq: q.list }; }
    for (var i = 0; i < 2; i++) { q.add({ t: 'CS1 が押されたままなので、また CC に電流が流れる', p: 'cc', s: 'ng' }); q.L.hold = true; doClose(q, 'cc'); protect(q); }
    q.add({ t: 'CS1 を離す', p: 'cmd', st: { csw: false, ccCur: false } });
    return { s: 'ng', t: 'ポンピング：入・切をくり返した', x: '52X がないと、投入スイッチを押しているあいだ、入っては引外すのをくり返す。そのたびに短絡電流が流れ、真空バルブと機構を傷める。', seq: q.list };
  }

  /* ================= 順番に見る ================= */
  var base = { closed: 1, aux: 1, rot: 1, pl: 0, clp: 0, latch: true, cmd: false, csw: false, power: true, tcCur: false, ccCur: false, broken: false, stuck: false, motOn: false };
  var scenarios = [
    { name: '引外し（正常）', steps: [
      { t: '「入」の状態', x: '主接点は閉じ、引外しキャッチが開路ばねの力を止めている。主軸と一緒に動く補助スイッチは、52a が閉・52b が開。', s: 'ok', st: { closed: 1, aux: 1, rot: 1, latch: true, cmd: false, tcCur: false, broken: false, stuck: false, power: true } },
      { t: '67 の出力接点が閉じる', x: '電流の往路：操作電源 P → 67 の接点 → 制御回路プラグ → 52a → TC。帰路：TC → 制御回路プラグ → N。52a が閉じているから流れる。', s: 'ok', st: { cmd: true, tcCur: true } },
      { t: 'TC のプランジャがキャッチを外す', x: '開路ばねの力で主軸が「切」側へ回り、絶縁操作ロッドが3相の可動接点を引き下げる。真空バルブの中で主接点が開く。', s: 'ok', st: { pl: 1, latch: false, closed: 0 } },
      { t: '主軸と一緒に補助スイッチが回り、52a が開く', x: '52a が開いて、TC の電流が切れる。52b は閉じる。TC に電流が流れたのは、ここまでのごく短いあいだだけ。', s: 'ok', st: { aux: 0, tcCur: false } },
      { t: '67 の接点が開き、電動機が投入ばねを蓄勢する', x: '67 が復帰して接点が開く。電流はもう流れていないので、接点に負担はほとんどない。この形式では、引外したあとに LS2 が閉じて、電動機が次の投入に備えて投入ばねを蓄勢する。', s: 'ok', st: { cmd: false, pl: 0, rot: 2 } }
    ] },
    { name: '52aが開かない（故障例）', steps: [
      { t: '「入」の状態（リンクが外れている）', x: '成立条件の例：補助スイッチを回すリンクの外れ・ピン抜け、補助スイッチ接点の溶着、配線が 52a を通っていない。このどれかがあると、この先の結果になる。見た目の「入」は正常と同じ。', s: 'warn', st: { closed: 1, aux: 1, rot: 1, latch: true, cmd: false, tcCur: false, broken: true, stuck: false, power: true } },
      { t: '67 の出力接点が閉じる', x: '正常と同じく、P → 67 → 52a → TC → N に電流が流れる。', s: 'ok', st: { cmd: true, tcCur: true } },
      { t: '主接点は開く。でも 52a は閉じたまま', x: '主軸は回って主接点は開き、開閉表示器も「切」になる。補助スイッチには回転が伝わらないので、52a は閉じたまま。TC と 67 の出力接点に電流が流れ続ける（赤い粒）。', s: 'ng', st: { pl: 1, latch: false, closed: 0, stuck: true }, hz: 'TC は短い時間だけ電流を流す前提のコイルなので、流れ続けると焼損のおそれ。67 の接点も、直流を切るときのアークで傷むおそれ。焼損までの時間は機種・電圧で異なり、ここでは表さない。' },
      { t: '操作電源を切って電流を止める', x: '表示が「切」なのに TC の電流が止まらないときは、操作電源を切る（設備の手順に従う）。そのうえで、制御回路プラグの 52a の端子間の導通を、入・切させながら確かめる。', s: 'warn', st: { power: false, tcCur: false, cmd: false }, hz: '操作機構を点検するときは、取扱説明書の手順でばねを放勢してから。' }
    ] },
    { name: '投入', steps: [
      { t: '「切」の状態・投入ばね蓄勢ずみ', x: '52a は開・52b は閉。投入ばねは蓄勢されていて、LS1 が閉じている。', s: 'ok', st: { closed: 0, aux: 0, rot: 0, latch: false, cmd: false, csw: false, tcCur: false, ccCur: false, broken: false, stuck: false, power: true, pl: 0 } },
      { t: '投入の指令', x: '往路：P → 投入スイッチ CS1 → 制御回路プラグ → LS1 → 52X の接点 → 52b → CC。帰路：CC → 制御回路プラグ → N。接点の並び順は、その機種の展開接続図で確かめる。', s: 'ok', st: { csw: true, ccCur: true } },
      { t: '投入ばねが主軸を「入」へ回す', x: 'CC が投入キャッチを外し、投入ばねの力でカムが半回転して、主接点が閉じる。同時に開路ばねが引き伸ばされ、引外しキャッチがかかる。', s: 'ok', st: { rot: 1, closed: 1, latch: true, clp: 1 } },
      { t: '補助スイッチが切り替わる', x: '52b が開いて CC の電流が切れ、52a が閉じて次の引外しに備える。同時に 52X が動いて、投入スイッチが押されたままでも入り直さないようにする。', s: 'ok', st: { aux: 1, ccCur: false, csw: false, clp: 0 } },
      { t: '投入ばねは放勢したまま', x: 'この形式の電動蓄勢は、次に引外したあとで始まる（カタログ p.34〜35）。投入した直後に蓄勢する機種もあるので、手元の機種はばね蓄勢表示器と取扱説明書で確かめる。', s: 'ok', st: {} }
    ] }
  ];
  function stateList(st) {
    return [['主接点', st.closed > 0.5 ? '入' : '切', false], ['52a', st.aux > 0.5 ? '閉' : '開', !!st.stuck], ['52b', st.aux > 0.5 ? '開' : '閉', false], ['投入ばね', st.rot % 2 ? '放勢' : '蓄勢', false], ['TC の電流', st.tcCur ? (st.stuck ? '流れ続ける' : '流れている') : 'なし', !!st.stuck], ['CC の電流', st.ccCur ? '流れている' : 'なし', false], ['操作電源', st.power ? '入' : '切', !st.power]];
  }
  function svgUpdate(svg, st) {
    var q = function (id) { return svg.querySelector('#' + id); }, a = st.aux > 0.5, pw = st.power !== false && !(st.plug < 0.5), cs = Math.round(st.rot || 0) % 2 === 0;
    function sw(id, x, y, on) { var e = q(id); if (e) e.setAttribute('d', on ? 'M' + x + ' ' + y + ' H' + (x + 36) : 'M' + x + ' ' + y + ' l32 -16'); }
    sw('vc-cmd', 92, 60, st.cmd); sw('vc-52a', 232, 60, a); sw('vc-cs', 92, 176, st.csw); sw('vc-ls1', 172, 176, cs); sw('vc-52x', 252, 176, !(st.closed > 0.5 && st.csw)); sw('vc-52b', 332, 176, !a); sw('vc-ls2', 232, 292, !cs && st.closed < 0.5);
    var ft = q('vc-tflow'); if (ft) { ft.style.display = st.tcCur && pw ? '' : 'none'; ft.setAttribute('stroke', st.stuck ? '#e24b4a' : '#f2b233'); }
    var fc = q('vc-cflow'); if (fc) fc.style.display = st.ccCur && pw ? '' : 'none'; var fm = q('vc-mflow'); if (fm) fm.style.display = st.motOn && pw ? '' : 'none';
    var stk = q('vc-stuck'); if (stk) stk.style.display = st.stuck ? '' : 'none'; var de = q('vc-dead'); if (de) de.style.display = st.tcDead ? '' : 'none';
    var p = q('vc-pwr'); if (p) p.textContent = st.power === false ? '操作電源 切' : st.plug < 0.5 ? '制御回路プラグ 抜け' : '';
  }
  var M = {
    title: '引出形VCB', parts: parts,
    partOrder: ['front', 'indicator', 'sprind', 'lever', 'charge', 'counter', 'plate', 'grip', 'plug', 'drawh', 'ilock', 'gnd', 'wheel', 'terminal', 'terml', 'pole', 'vi', 'fixc', 'movc', 'shield', 'bellows', 'flex', 'rod', 'wipe', 'shaft', 'cam', 'cspring', 'motor', 'ccatch', 'cc', 'latch', 'tc', 'ospring', 'aux', 'link', 'ls', 'board', 'cradle', 'bus', 'load', 'cmd', 'dc'],
    initial: base, build: build, tint: tint, labels: labels, explode: explode, ops: ops, scenarios: scenarios, stateList: stateList, svg: '#vcbWire', svgUpdate: svgUpdate,
    view: { yaw: -0.62, pitch: 0.28 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.06 }, back: { label: '背面', yaw: Math.PI - 0.5, pitch: 0.2 }, side: { label: '横', yaw: -1.57, pitch: 0.05 }, mech: { label: '操作機構', yaw: -0.5, pitch: 0.25, zoom: 1.9, target: [0.3, 1.9, 1.4], mode: 'int' }, vi: { label: '真空バルブの断面', yaw: -1.2, pitch: 0.12, zoom: 3.4, target: [1.3, 2.6, 0.13], mode: 'int', cut: true } },
    modeView: { op: { yaw: -0.72, pitch: 0.24 }, exp: { yaw: -0.95, pitch: 0.22 } },
    banner: { ext: ['参考：三菱電機 VF-8D 引出形・電動ばね操作', '外形と前面の並びは外形図（図4.24）に合わせた'], int: ['!機構の中・真空バルブの中は模式（公開カタログに構造図なし）'], op: ['!動く順番はカタログの制御回路の説明どおり・形と時間は模式'], wire: [] }
  };
  if (typeof window !== 'undefined') { window.HV_MODELS = window.HV_MODELS || {}; window.HV_MODELS.vcb = M; }
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})();
