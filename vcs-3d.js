/* 高圧真空電磁接触器 VCS（参考：三菱電機 VZ-Eシリーズ コンビネーションユニット 200A・ラッチ式（L）、
   カタログ G-199-1-C8651-E（HAI 2303、2023年3月改訂）、国内製品ページ）
   資料で確かめたこと（2026年10月27日・11月12日に確認した記録。2026年12月23日は原文を再取得できなかった）
   ・定格使用電圧 3.3/6.6kV、定格使用電流 200/400A。形名の 2/4 は 200/400A、E は常時励磁（電気保持）・L はラッチ式（永久磁石で保持）
   ・ラッチ式は永久磁石で電磁的に保持（注油不要）。投入コイルで可動鉄心が固定鉄心に吸引され、LS1 が投入コイルの電流を切る（p.22〜23）
   ・引外しは、引外しコイルの磁束が永久磁石の磁束を打ち消し、引外しばねで開く（p.23）
   ・常時励磁式は制御電源が切れると開く。旧版の記録では「16ms」とあるが、「何ms以上の停電で開くか」の条件の書き方は原文で再確認できていない
   ・補助スイッチ 2a2b、LS0（位置）・LS1（投入コイル遮断）・LS2（電力ヒューズ溶断）。動作回数計・電力ヒューズ溶断検出装置は標準付属
   ・機械的耐久25万回、電気的耐久 電動機・変圧器25万回・コンデンサ10万回、開閉頻度600回/時、15年以内または耐久回数で更新
     （ラッチ式・常時励磁式のどちらの値か、共通の値かは確かめられていない）
   ・使用負荷種別（AC3・AC4）と開閉耐久の区分は JEM では別の項目。旧版の「AC4級（開閉耐久AC3級）」は原文で再確認できていないので断定しない
   外形はカタログ p.5 Figure 3.2（引出形コンビネーションユニット 標準形）に合わせた：幅437・全高543・フェースプレートから
   主回路接触子の先端まで525、相間120、上部接触子は床から422（260+162）・下部接触子は260、車輪φ60mm（前後337）、台車の長さ417。
   電力ヒューズは上に前後方向へ寝かせて載り（上はバリア）、溶断検出装置はヒューズの前の端。前面は動作回数計・入切表示・
   取手・二次プラグ・手動引外しレバー（ラッチ式）。
   電磁石・ばね・リンク・真空バルブ・主軸の形と位置は資料で確かめられていない（模式）。1 = 100mm。時間と電流の大きさは表さない */
(function () {
  'use strict';
  var PX = { U: -1.2, V: 0, W: 1.2 }, PHS = ['U', 'V', 'W'];
  var VZ = -0.45, VY = 2.7, FP = 1.4, FY = 4.74, ZF = 0.66, ZR = -2.42, ZJ = -3.85, JU = 4.22, JL = 2.6, MZ = 0.7, SHY = 1.6, SHZ = 0.2;
  var CU = 0xc9874a, SV = 0xc9cacc, ST = 0x8c939a, DK = 0x55595e, BLK = 0x2c2c2a, GRY = 0xa6aba6, FACE = 0x6b7075, BRN = 0x7d4631, CER = 0xe9e9e4, ZN = 0xd9a227, WT = 0x3f8fe0, WC = 0x5f9e3c;
  var parts = {
    face: { name: 'フェースプレート（前面の板）', role: '操作する人と、中の電磁石・主回路を仕切る板。入切表示・動作回数計・二次プラグ・手動引外しレバーが並ぶ。', links: ['indicator', 'counter', 'plug', 'trip'], ev: 'doc', note: '幅437mm。前面の部品の並びはカタログ p.5 Figure 3.2。色と細かな形は模式。' },
    indicator: { name: '入切表示', role: '主接点の「入・切」を前から見る窓。可動鉄心・主軸の動きと連動する。', touch: '自分では動かせない。押しボタンや手動引外しレバーで主接点が動くと切り替わる。', trouble: '表示が「入」でも、3相すべてに電気が届いているとは限らない。ヒューズが1相溶断していれば欠相。', links: ['shaft', 'fuse'], ev: 'doc', note: '位置はカタログ p.5 Figure 3.2。色と文字は模式。' },
    counter: { name: '動作回数計', role: '開閉した回数を数える。機械的耐久・電気的耐久の回数と比べて、更新の時期を決める目安にする。', touch: '投入するたびに1つ進む（この模型での数え方）。', links: ['shaft'], ev: 'doc', note: '標準付属（国内製品ページ）、位置は Figure 3.2。数字の進み方は模式。耐久回数（機械的25万回など）はカタログの値で、方式ごとの違いは確かめていない。' },
    plate: { name: '定格銘板', role: '形名・定格電圧・定格電流・製造年などが書いてある。形名の最後の文字で、ラッチ式（L）か常時励磁式（E）かがわかる。', links: ['face'], ev: 'doc', note: '前面にあることは Figure 3.2、形名の読み方はカタログ p.28〜29。文字の並びは模式。' },
    grip: { name: '取手（左右）', role: 'ユニットを盤から出し入れするときに持つところ。', links: ['face', 'truck'], ev: 'doc', note: '前面の左右（Figure 3.2）。形は模式。' },
    plug: { name: '二次プラグ（制御回路）', role: '制御電源と押しボタン・LS2 などの外部回路を、ユニットの中の投入コイル・引外しコイル・補助スイッチにつなぐ。', touch: '抜くと、電気での入・切が全部できなくなる。ラッチ式なら「入」のまま残る。', trouble: '接触不良だと、LS2 が動いても引外せず、欠相のまま運転が続くおそれ。', links: ['cc', 'tc', 'aux', 'cmd'], ev: 'doc', note: '前面の右下（Figure 3.2）。形は模式。端子番号は展開接続図で確かめる。' },
    trip: { name: '手動引外しレバー（ラッチ式）', role: 'ラッチ式で、制御電源がないときに手で「切」にするレバー。', touch: '押すと保持が外れ、引外しばねで開く。常時励磁式は制御電源が切れれば開くので、この模型では付けていない。', links: ['arm', 'spring', 'pm'], ev: 'doc', note: '前面の下。カタログ p.5 Figure 3.2「Manual trip lever (for latched type)」。中でどう保持を外すかは資料になく模式。' },
    truck: { name: '台車・車輪', role: 'ユニットを載せて、盤の中で出し入れする台。', touch: '引き出すと、後ろの主回路接触子が盤側の導体から抜ける。', links: ['cradle', 'ls0'], ev: 'doc', note: '車輪φ60mm、前後の車輪の間隔337mm、台車の長さ417mm（Figure 3.2）。台の形は模式。' },
    ls0: { name: 'LS0（位置の検出）', role: 'ユニットが盤の中のどの位置にあるかを検出するスイッチ。', touch: '出し入れすると切り替わる（この模型では表示だけ）。', links: ['truck', 'cradle'], ev: 'simp', note: 'LS0 が位置のスイッチであることはカタログ p.14〜16。置き場所・形・接点の使われ方は模式。' },
    term: { name: '上部接触子（主回路・電源側）', role: '盤の上側の導体につながる接触子。台車を押し込むと、盤側の導体をつかむ。ここから電力ヒューズへ電気が入る。', touch: 'ユニットを引き出すと、盤側の導体から抜ける。', trouble: '接触圧が落ちたり汚れたりすると、接触抵抗が増えて発熱する。', links: ['fholder', 'bus'], ev: 'doc', note: '床から422mm、先端はフェースプレートから525mm、相間120mm（Figure 3.2）。上を電源側として描いた。どちらが電源側かは設備の結線図で確かめる。指の形は模式。' },
    terml: { name: '下部接触子（主回路・負荷側）', role: '盤の下側の導体（負荷へ行く側）につながる接触子。', touch: 'ユニットを引き出すと、盤側の導体から抜ける。', links: ['flex', 'bus'], ev: 'doc', note: '床から260mm（上部との間隔162mm、Figure 3.2）。指の形は模式。' },
    fuse: { name: '電力ヒューズ（PF・各相）', role: '短絡電流を切る。接触器は負荷電流の開閉、短絡はヒューズ、と役割を分ける。', touch: '溶断すると、前の端からストライカが飛び出す（この模型の描き方）。', trouble: '1相だけ溶断すると、残りの2相で負荷に電気が届き続ける（欠相）。電動機は過熱するおそれ。', links: ['fholder', 'ls2', 'barrier'], ev: 'doc', note: 'コンビネーションユニットは電力ヒューズと組み合わせる（選定表はカタログ p.18〜19）。上に前後方向へ寝かせて載る（Figure 3.2）。ヒューズは本体に付属しない。太さは図からの読み取り。ストライカの形は模式。' },
    fholder: { name: 'ヒューズホルダ（クリップ）', role: 'ヒューズの両端をはさんで、主回路につなぐ金具。後ろが上部接触子から、前が真空バルブへ。', trouble: 'はさむ力が弱いと発熱し、ヒューズが熱で劣化する。', links: ['fuse', 'term', 'bar'], ev: 'simp', note: 'ヒューズの両端で主回路につながることは Figure 3.2 から。金具の形は模式。' },
    barrier: { name: 'バリア', role: '電力ヒューズの上と前を覆う絶縁の仕切り。', links: ['fuse', 'face'], ev: 'doc', note: '名前と位置は Figure 3.2。形は簡略化し、透かして描いた。' },
    ls2: { name: '電力ヒューズ溶断検出装置（LS2）', role: 'ヒューズが溶断すると動いて接触器を引き外し、欠相運転を防ぐ。', touch: 'ストライカが横棒を押すと、LS2 の接点が切り替わる（この模型の描き方）。', trouble: '配線が外れていたり制御電源がなかったりすると、溶断しても開かず、欠相運転が続く。', links: ['fuse', 'tc', 'plug'], ev: 'doc', note: 'LS2・電力ヒューズ溶断検出装置はカタログ p.14〜16 と国内製品ページ。位置はヒューズの前の端（Figure 3.2）。横棒とストライカの形・押し方は模式。' },
    bar: { name: '主回路の導体（ヒューズ → 真空バルブ）', role: 'ヒューズの前の端から、真空バルブの固定側へ電気を運ぶ導体。', links: ['fholder', 'vi'], ev: 'unk', note: '形・通り道は資料になく模式。' },
    vi: { name: '真空バルブ（各相）', role: '真空の中で主接点を開閉する。電動機・変圧器・コンデンサの負荷電流を、ひんぱんに開閉するのが得意。', trouble: '真空が失われると電流を切れなくなるおそれ。外から見てもわからないので、点検で確かめる。', links: ['fixc', 'movc', 'rod'], ev: 'doc', note: '真空バルブで開閉する（カタログ p.6）。大きさ・位置は外形図から読み取れず模式。' },
    fixc: { name: '固定接点', role: '真空バルブの中の、動かない側の接点。', links: ['movc', 'bar'], ev: 'simp', note: '真空バルブの一般的な構造。形は模式。' },
    movc: { name: '可動接点', role: '主軸と絶縁操作ロッドの動きで上下し、固定接点に当たる・離れるを切り替える。', touch: '離れた瞬間に出るアークは、真空の中で広がり、電流がゼロになるところで消える。', links: ['fixc', 'rod', 'flex'], ev: 'simp', note: '一般的な構造。ストロークは大きめに描いた。' },
    flex: { name: '可とう導体', role: '動く可動接点と、動かない下部接触子をつなぐ曲がる導体。', links: ['movc', 'terml'], ev: 'unk', note: '一般的な構成として描いた。VZ-E での形は未確認。' },
    frame: { name: '絶縁支持板（後ろ）', role: '後ろの主回路接触子を支え、相間と大地のあいだを絶縁する板。', trouble: 'ほこりと湿気がつくと、表面を電流が走る（トラッキング）。点検で清掃する。', links: ['term', 'terml'], ev: 'unk', note: '形は外形図から読み取れず模式。' },
    rod: { name: '絶縁操作ロッド（各相）', role: '主軸の動きを、各相の可動接点へ伝える棒。高圧の接点と、接地された電磁石のあいだを絶縁する。', links: ['shaft', 'movc'], ev: 'unk', note: '形・位置は模式。' },
    shaft: { name: '主軸', role: '可動鉄心の動きを、3相の絶縁操作ロッドと補助スイッチ・入切表示・動作回数計へまとめて伝える軸。', touch: '可動鉄心が吸い付くと「入」側へ回り、引外しばねで「切」側へもどる。', links: ['arm', 'rod', 'aux', 'counter'], ev: 'unk', note: '一般的な構成として描いた。VZ-E での形・位置は未確認。' },
    mech: { name: '操作機構の箱（電磁石）', role: '投入コイル・引外しコイル・鉄心・永久磁石・引外しばねを収めた部分。', links: ['cc', 'tc', 'arm', 'pm'], ev: 'simp', note: '構成はカタログ p.22〜23 の動作説明から。箱の形・位置は模式。' },
    fixcore: { name: '固定鉄心・ヨーク', role: '投入コイルの磁束の通り道。可動鉄心を吸い付ける。', links: ['arm', 'cc', 'pm'], ev: 'doc', note: '「可動鉄心が固定鉄心に吸引される」（カタログ p.23）。形は模式。' },
    arm: { name: '可動鉄心', role: '投入コイルで吸引されて下がり、主軸を回して主接点を閉じる。', touch: '吸い付いたあとは、ラッチ式なら永久磁石、常時励磁式ならコイルの電流で、その位置に保たれる。', links: ['fixcore', 'shaft', 'spring', 'ls1'], ev: 'doc', note: 'カタログ p.23。形・動く向きは模式。' },
    cc: { name: '投入コイル', role: '「入」の指令で電流が流れ、可動鉄心を吸引する。吸引が終わると LS1 が電流を切る。', touch: '電流が流れるのは、投入が終わるまでの短いあいだだけ（ラッチ式）。', trouble: 'LS1 が開かないと電流が流れ続け、焼損するおそれ。焼損すると電気で投入できない。', links: ['fixcore', 'ls1', 'plug'], ev: 'doc', note: 'カタログ p.22〜23。形は模式。常時励磁式で、保持の電流をどのコイル・回路で流すかは展開接続図で確かめる（この模型では同じコイルで描いた）。' },
    pm: { name: '永久磁石（ラッチ式）', role: '投入した状態を磁石の力で保持する。制御電源が切れても「入」のまま。注油がいらない。', touch: '引外しコイルの磁束で打ち消されると、保持の力がなくなる。', links: ['fixcore', 'arm', 'tc'], ev: 'doc', note: 'ラッチ式（L）の電磁保持（カタログ p.1・p.23、国内製品ページ）。形・位置は模式。' },
    tc: { name: '引外しコイル（ラッチ式）', role: '「切」の指令や LS2 で電流が流れ、永久磁石の磁束を打ち消す。保持が外れて、引外しばねで開く。', links: ['pm', 'spring', 'ls2'], ev: 'doc', note: 'カタログ p.23。形・位置は模式。' },
    spring: { name: '引外しばね', role: '保持が外れると、可動鉄心を押しもどし、主接点を開く向きに主軸を回す。', touch: '「入」のあいだは押し縮められたまま。だから保持さえ外れれば開く。', links: ['arm', 'tc'], ev: 'doc', note: 'カタログ p.23。形・位置は模式。' },
    ls1: { name: 'LS1（投入コイルの電流を切る）', role: '投入が終わったら、投入コイルの電流を切るスイッチ。', trouble: '開かないと投入コイルに電流が流れ続ける。', links: ['cc', 'arm'], ev: 'doc', note: '役目はカタログ p.14〜15・p.22〜23。位置・形は模式。' },
    aux: { name: '補助スイッチ（2a2b）', role: '主軸といっしょに切り替わる接点。表示灯やインタロックなど外部の回路に使う。', links: ['shaft', 'plug'], ev: 'doc', note: '補助スイッチ 2a2b（カタログ p.16）。箱の位置・形は模式。' },
    cradle: { name: '盤側の枠（クレードル）', role: '盤に据え付けた枠。ユニットを載せて、接続位置と断路位置を決める。', links: ['truck', 'bus'], ev: 'simp', note: '場面の説明用。形は模式。' },
    bus: { name: '盤側の導体（母線・負荷側）', role: '上が電源側の母線、下が電動機へ行く導体。ユニットの接触子がつかむ。', links: ['term', 'terml', 'load'], ev: 'simp', note: '上を電源側として描いた。形は模式。' },
    load: { name: '電動機（負荷）', role: 'VCS の先につながっている設備。電気が3相そろって届くと回る。', trouble: '1相が欠けると（欠相）、回り続けても大きな電流で過熱するおそれ。止まっていれば、起動できない。', links: ['bus'], ev: 'simp', note: '場面の説明用。保護継電器の動きはここでは表さない。' },
    cmd: { name: '押しボタン（入・切）', role: '外部の操作スイッチ。「入」で投入コイル、「切」で引外しコイル（ラッチ式）に電流を流す。', links: ['plug', 'cc', 'tc'], ev: 'simp', note: '場面の説明用に1つの箱で表した。実際の回路は展開接続図で確かめる。' },
    dc: { name: '制御電源', role: '投入コイル・引外しコイルを動かす電源。この模型では、同じ母線から取っている場合として描いた（母線が停電すると制御電源も切れる）。', trouble: 'ラッチ式で失われると、電気では切れない。常時励磁式で失われると、主接点が開く。', links: ['plug'], ev: 'simp', note: '電圧・交流直流の別は機種・設備で異なり、ここでは表さない。' }
  };
  function lerp(a, b, k) { return a + (b - a) * k; }
  function P(part, mat, x) { var o = { part: part }; if (mat) o.mat = mat; for (var k in x || {}) o[k] = x[k]; return o; }
  function lev(r, a, s) { return [SHY + s * r * Math.sin(a), SHZ + s * r * Math.cos(a)]; }
  function tulip(g, x, y, part, cond, ph) {
    var M = P(part, 'silver', { cond: cond, ph: ph });
    g.lathe([[0, -0.2], [0.15, -0.2], [0.17, -0.17], [0.17, 0.17], [0.15, 0.2], [0, 0.2]], x, y, ZJ + 0.6, SV, M, { axis: 'z', seg: 24 });
    for (var i = 0; i < 8; i++) g.at(x, y, ZJ, function () { g.box(0.08, 0.045, 0.58, 0, 0.2, 0.3, SV, M, 0.014); }, { rz: i / 8 * Math.PI * 2 });
    [0.15, 0.48].forEach(function (z) { var p = [], k; for (k = 0; k < 24; k++) p.push([x + 0.25 * Math.cos(k / 24 * 6.2832), y + 0.25 * Math.sin(k / 24 * 6.2832), ZJ + z]); g.tube(p, 0.024, 0x7c8186, P(part, 'steel'), { smooth: false, closed: true, sides: 8 }); });
  }

  function build(G, st, mode) {
    var op = mode === 'op', dz = op ? (st.pos || 0) * 1.3 : 0;
    if (op && st.scene) scene(G, st);
    if (op) outside(G, st, dz);
    G.at(0, 0, dz, function () { body(G, st, mode); });
  }

  function body(G, st, mode) {
    var c = st.closed || 0, gap = 0.24 * (1 - c), mv = 0.12 * (1 - c), a = 0.25 - 0.5 * c, I = { layer: 'int' };
    var M = function (p, m, o) { return P(p, m, Object.assign({ layer: 'int' }, o)); };
    /* ---------- 台車 ---------- */
    G.fix('truck', function (g) {
      [-2.0, 2.0].forEach(function (x) {
        g.plate([[-2.77, 0.3], [1.4, 0.3], [1.4, 0.8], [-2.77, 0.8]], [{ c: [-2.37, 0.3], r: 0.08 }, { c: [1.0, 0.3], r: 0.08 }], 0.06, x, 0, 0, GRY, P('truck', 'paint'), { axis: 'x' });
        [1.0, -2.37].forEach(function (z) {
          var s = x > 0 ? 1 : -1;
          g.lathe([[0, -0.06], [0.1, -0.06], [0.12, -0.04], [0.2, -0.04], [0.22, -0.06], [0.29, -0.06], [0.3, -0.04], [0.3, 0.04], [0.29, 0.06], [0.22, 0.06], [0.2, 0.04], [0.12, 0.04], [0.1, 0.06], [0, 0.06]], x + s * 0.12, 0.3, z, 0x3a3f44, P('truck', 'plastic'), { axis: 'x', seg: 32 });
          g.cyl(0.055, 0.3, x + s * 0.06, 0.3, z, SV, 'x', P('truck', 'silver'));
        });
      });
      g.box(4.0, 0.06, 4.1, 0, 0.8, -0.68, GRY, P('truck', 'paint'));
      /* 後ろの絶縁支持板と、前の箱を支える柱 */
      g.plate({ b: [0, 3.45, 3.9, 2.7, 0.06] }, [{ c: [-1.2, JU], r: 0.17 }, { c: [0, JU], r: 0.17 }, { c: [1.2, JU], r: 0.17 }, { c: [-1.2, JL], r: 0.17 }, { c: [0, JL], r: 0.17 }, { c: [1.2, JL], r: 0.17 }], 0.08, 0, 0, -2.75, BRN, P('frame', 'epoxy', { shell: true, shellAlpha: 0.12, solid: true }));
      [-1.95, 1.95].forEach(function (x) { g.box(0.08, 3.2, 0.08, x, 2.4, -2.68, ST, P('truck', 'steel')); g.box(0.08, 0.08, 4.0, x, 3.98, -0.68, ST, P('truck', 'steel')); g.box(0.08, 3.2, 0.08, x, 2.4, 1.3, ST, P('truck', 'steel')); });
      /* ヒューズの台 */
      g.box(3.9, 0.08, 3.4, 0, 3.98, -0.85, BRN, P('frame', 'epoxy', { shell: true, shellAlpha: 0.1 }));
      /* LS0 */
      g.box(0.22, 0.3, 0.36, -1.82, 0.98, -2.3, 0x23282d, P('ls0', 'plastic'), 0.02); g.rod([-1.82, 0.85, -2.45], [-1.82, 0.62, -2.68], 0.025, SV, P('ls0', 'silver')); g.cyl(0.05, 0.06, -1.82, 0.6, -2.7, BLK, 'x', P('ls0', 'plastic'));
    });
    /* ---------- 前面 ---------- */
    G.fix('face', function (g) {
      g.plate({ b: [0, 2.05, 4.37, 3.2, 0.06] }, [{ b: [0, 3.2, 3.4, 0.5, 0.04] }], 0.05, 0, 0, FP, FACE, P('face', 'paint', { shell: true, shellAlpha: 0.12 }));
      [-1.87, 1.87].forEach(function (x) { g.tube([[x, 1.55, FP], [x, 1.55, FP + 0.26], [x, 1.68, FP + 0.36], [x, 2.62, FP + 0.36], [x, 2.75, FP + 0.26], [x, 2.75, FP]], 0.055, BLK, P('grip', 'plastic'), { n: 5, sides: 12 }); [1.55, 2.75].forEach(function (y) { g.cyl(0.11, 0.04, x, y, FP + 0.02, SV, 'z', P('grip', 'silver')); }); });
      g.box(1.0, 0.62, 0.02, 0.6, 2.75, FP + 0.035, SV, P('plate', 'silver'), 0.006);
      g.decal(0.96, 0.58, 0.6, 2.75, FP + 0.047, { id: 'vcsnp', px: 240, bg: '#d9dcdd', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.16 + 'px ' + F; x.fillText('真空電磁接触器', w / 2, h * 0.14); x.fillRect(w * 0.04, h * 0.26, w * 0.92, 2); x.textAlign = 'left'; x.font = '600 ' + h * 0.1 + 'px ' + F; ['形 名', '定格電圧', '定格電流', '製造年・番号'].forEach(function (t, i) { x.fillText(t, w * 0.05, h * (0.38 + i * 0.16)); x.fillRect(w * 0.4, h * (0.44 + i * 0.16), w * 0.55, 1.5); }); x.fillStyle = '#6b7885'; x.fillText('（学習用の模型）', w * 0.42, h * 0.38); } }, P('plate'));
      var L = function (t, x, y, w) { g.decal(w || 0.6, 0.13, x, y, FP + 0.04, { t: t, fg: '#eef2f5', px: 60, fs: 0.78 }, P('face')); };
      L('入切表示', 0.9, 1.84); L('動作回数', -1.07, 1.3); L('手動引外し', -0.37, 1.04, 0.7); L('二次プラグ', 1.34, 1.52, 0.66);
      [[0.9, 1.56, 0.36, 0.22], [-1.07, 1.0, 0.5, 0.2]].forEach(function (q, i) { g.plate({ b: [q[0], q[1], q[2] + 0.08, q[3] + 0.08, 0.04] }, [{ b: [q[0], q[1], q[2], q[3], 0.03] }], 0.04, 0, 0, FP + 0.03, SV, P(['indicator', 'counter'][i], 'silver')); });
      /* 二次プラグの受け口 */
      g.plate({ b: [1.34, 1.04, 0.36, 0.78, 0.04] }, [{ b: [1.34, 1.04, 0.24, 0.62, 0.03] }], 0.08, 0, 0, FP + 0.04, DK, P('plug', 'steel'));
      [[-2.0, 3.5], [2.0, 3.5], [-2.0, 0.62], [2.0, 0.62]].forEach(function (q) { g.bolt(0.05, 0.08, q[0], q[1], FP, 'z', P('face', 'silver')); });
    });
    var on = c > 0.5;
    G.box(0.4, 0.26, 0.03, 0.9, 1.56, FP - 0.03, on ? 0xc0392b : 0x2f8a4e, P('indicator', 'plastic')); G.decal(0.3, 0.18, 0.9, 1.56, FP - 0.01, { t: on ? '入' : '切', fg: '#fff', px: 80, fs: 0.86 }, P('indicator'));
    var nn = ('00000' + (st.n === undefined ? 3120 : Math.round(st.n))).slice(-5);
    G.box(0.54, 0.24, 0.03, -1.07, 1.0, FP - 0.03, 0x15181b, P('counter', 'plastic')); G.decal(0.46, 0.16, -1.07, 1.0, FP - 0.01, { t: nn.split('').join(' '), fg: '#fff', px: 80, fs: 0.95, bg: '#15181b' }, P('counter'));
    G.decal(0.5, 0.13, 0.6, 2.32, FP + 0.04, { t: st.typ === 'E' ? '常時励磁式 E' : 'ラッチ式 L', fg: '#14202c', bg: '#f2c230', px: 60, fs: 0.75 }, P('plate'));
    /* 手動引外しレバー（ラッチ式だけ） */
    if (st.typ !== 'E') G.at(-0.37, 0.8, FP + 0.04, function () { G.cyl(0.05, 0.08, -0.25, 0, 0, SV, 'z', P('trip', 'silver')); G.box(0.56, 0.08, 0.08, 0, 0, 0.04, ZN, P('trip', 'paint'), 0.02); G.box(0.12, 0.14, 0.12, 0.26, 0, 0.08, BLK, P('trip', 'plastic'), 0.03); }, { rz: -(st.lever || 0) * 0.35 });
    /* 二次プラグ */
    var pg = st.plug === undefined ? 1 : st.plug, pz = FP + (1 - pg) * 0.7, py = 1.04 - (1 - pg) * 0.4;
    G.at(1.34, py, pz, function () { G.box(0.23, 0.6, 0.36, 0, 0, 0.2, 0x23282d, P('plug', 'plastic'), 0.04); G.cyl(0.08, 0.2, 0, 0.12, 0.45, DK, 'z', P('plug', 'rubber')); });
    for (var i = 0; i < 10; i++) G.cyl(0.016, 0.08, 1.29 + (i % 2) * 0.1, 0.8 + Math.floor(i / 2) * 0.11, FP + 0.02, ZN, 'z', P('plug', 'cu'));
    if (mode !== 'op') G.tube([[1.34, py + 0.12, pz + 0.55], [1.4, py, pz + 0.85], [1.7, py - 0.4, pz + 0.85], [1.8, py - 0.75, pz + 0.6]], 0.07, 0x3a3f44, P('plug', 'rubber', { noex: true }), { sides: 10 });
    /* ---------- バリア ---------- */
    G.fix('barrier', function (g) { g.box(4.32, 0.05, 3.6, 0, 5.4, -0.85, 0xcfd8de, P('barrier', 'plastic', { alpha: 0.32 })); g.box(4.32, 1.7, 0.04, 0, 4.55, FP - 0.02, 0xcfd8de, P('barrier', 'plastic', { alpha: 0.2 })); g.decal(1.4, 0.2, 0, 5.1, FP + 0.005, { t: '高圧注意', fg: '#1a1a1a', bg: '#f2c230', px: 60, fs: 0.8 }, P('barrier')); });

    /* ---------- 主回路（3相） ---------- */
    PHS.forEach(function (ph) {
      var x = PX[ph], H = function (p, m, o) { return P(p, m, Object.assign({ ph: ph }, o)); }, bl = st.blown === ph;
      G.at(x, 0, 0, function () {
        G.fix('pole' + ph, function (g) {
          /* 上部接触子 → 後ろのヒューズホルダ */
          g.box(0.12, FY - JU + 0.05, 0.1, 0, (FY + JU) / 2 - 0.1, ZR - 0.06, CU, H('term', 'cu', { cond: 'u' }));
          g.box(0.14, 0.1, ZR - ZJ - 0.5, 0, JU, (ZR + ZJ) / 2 + 0.2, CU, H('term', 'cu', { cond: 'u' }));
          g.ins(0.2, 0.28, 0.36, 2, 0, JU, -2.75, BRN, H('frame', 'epoxy'), { axis: 'z' });
          tulip(g, 0, JU, 'term', 'u', ph);
          /* ヒューズホルダ（後ろ・前）と碍子 */
          [ZR, ZF].forEach(function (z, i) {
            g.box(0.5, 0.12, 0.2, 0, FY - 0.32, z + (i ? -0.08 : 0.08), SV, H('fholder', 'silver', { cond: i ? 'f' : 'u' }), 0.02);
            [-1, 1].forEach(function (s) { g.box(0.05, 0.4, 0.16, s * 0.3, FY - 0.1, z + (i ? -0.08 : 0.08), SV, H('fholder', 'silver', { cond: i ? 'f' : 'u' }), 0.01); });
            g.ins(0.07, 0.13, 0.32, 3, 0, 4.17, z + (i ? -0.08 : 0.08), CER, H('fholder', 'ceramic'));
          });
          /* 前のホルダ → 真空バルブの上 */
          g.box(0.1, 0.62, 0.1, 0, 4.1, ZF - 0.08, CU, H('bar', 'cu', { cond: 'f' }));
          g.rod([0, 3.8, ZF - 0.08], [0, 3.55, VZ + 0.05], 0.05, CU, H('bar', 'cu', { cond: 'f' }), 4);
          g.cyl(0.05, 0.25, 0, 3.43, VZ, CU, 'y', H('bar', 'cu', { cond: 'f' }));
          /* 真空バルブ */
          g.lathe([[0.27, -0.55], [0.32, -0.55], [0.335, -0.53], [0.335, 0.53], [0.32, 0.55], [0.27, 0.55], [0.27, -0.55]], 0, VY, VZ, 0xf0ede4, H('vi', 'ceramic', { shell: true, shellAlpha: 0.22, solid: true }), { seg: 40 });
          [1, -1].forEach(function (s) { g.lathe(s > 0 ? [[0, 0], [0.3, 0], [0.34, 0.02], [0.34, 0.05], [0.3, 0.09], [0.15, 0.1], [0, 0.1]] : [[0.1, -0.1], [0.15, -0.1], [0.3, -0.09], [0.34, -0.05], [0.34, -0.02], [0.3, 0], [0.1, 0]], 0, VY + s * 0.55, VZ, SV, H('vi', 'silver'), { seg: 40 }); });
          g.lathe([[0.2, -0.28], [0.22, -0.28], [0.23, -0.2], [0.23, 0.2], [0.22, 0.28], [0.2, 0.28], [0.21, 0.2], [0.21, -0.2], [0.2, -0.28]], 0, VY + 0.03, VZ, 0xb9bec2, H('vi', 'silver', { layer: 'int', shell: true, shellAlpha: 0.3, solid: true }), { seg: 32 });
          g.cyl(0.08, 0.55, 0, VY + 0.33, VZ, CU, 'y', H('fixc', 'cu', { layer: 'int', cond: 'f' })); g.cyl(0.17, 0.06, 0, VY + 0.07, VZ, 0xc98a55, 'y', H('fixc', 'cu', { layer: 'int', cond: 'f' }));
          /* 下部接触子 */
          g.box(0.14, 0.1, -1.0 - ZJ - 0.5, 0, JL, (-1.0 + ZJ) / 2 + 0.25, CU, H('terml', 'cu', { cond: 'l' }));
          g.ins(0.2, 0.28, 0.36, 2, 0, JL, -2.75, BRN, H('frame', 'epoxy'), { axis: 'z' });
          tulip(g, 0, JL, 'terml', 'l', ph);
        });
        /* 電力ヒューズ（寝かせて） */
        G.lathe([[0, -1.48], [0.27, -1.48], [0.3, -1.45], [0.3, 1.45], [0.27, 1.48], [0, 1.48]], 0, FY, (ZF + ZR) / 2, CER, H('fuse', 'ceramic', { shell: true, shellAlpha: 0.25, solid: true }), { axis: 'z', seg: 32 });
        [ZR + 0.06, ZF - 0.06].forEach(function (z, i) { G.cyl(0.31, 0.14, 0, FY, z, SV, 'z', H('fuse', 'silver', { cond: i ? (bl ? '' : 'f') : 'u' })); });
        G.cyl(0.05, ZF - ZR - 0.4, 0, FY, (ZF + ZR) / 2, bl ? 0x3a2a24 : 0xd9c070, 'z', H('fuse', 'silver', { layer: 'int' }));
        if (bl) G.cyl(0.08, 0.2, 0, FY, (ZF + ZR) / 2 - 0.2, 0xb83a2b, 'z', H('fuse', 'paint', { layer: 'int' }));
        G.cyl(0.04, 0.2 + 0.2 * (bl ? st.striker || 0 : 0), 0, FY, ZF + 0.08 + 0.1 * (bl ? st.striker || 0 : 0), bl ? 0xe24b3a : ZN, 'z', H('ls2', 'paint'));
        /* 可動接点・ベローズ */
        G.at(0, -mv, 0, function () { G.cyl(0.17, 0.06, 0, VY - 0.01, VZ, 0xc98a55, 'y', H('movc', 'cu', { layer: 'int', cond: 'l' })); G.cyl(0.075, 0.95, 0, VY - 0.5, VZ, CU, 'y', H('movc', 'cu', { cond: 'l' })); G.box(0.24, 0.14, 0.24, 0, 1.98, VZ, SV, H('movc', 'silver', { cond: 'l' })); });
        var bt = VY - 0.2 - mv, bb = VY - 0.53, pr = [], k; for (k = 0; k <= 14; k++) pr.push([k % 2 ? 0.14 : 0.1, lerp(bb, bt, k / 14)]); pr.push([0.075, bt]);
        G.lathe(pr, 0, 0, VZ, 0xc4c8cb, H('vi', 'silver', { layer: 'int', ds: true }), { dyn: true, seg: 24 });
        /* 可とう導体 */
        [-0.08, 0, 0.08].forEach(function (q) { G.tube([[q, 1.98 - mv, VZ - 0.1], [q, 2.02 - mv * 0.5, -0.78], [q, 2.4, -0.96], [q, JL, -1.02]], 0.028, 0xc07b45, H('flex', 'cu', { cond: 'l' }), { n: 6, sides: 6 }); });
        /* 絶縁操作ロッドと後ろの腕 */
        var rt = lev(0.42, a, -1);
        G.rod([0, rt[0], rt[1]], [0, 1.92 - mv, VZ], 0.07, 0xe6d5a8, H('rod', 'epoxy', { layer: 'int' }));
        G.rod([0.06, SHY, SHZ], [0.06, rt[0], rt[1]], 0.05, DK, H('shaft', 'steel', { layer: 'int' }), 4); G.rod([-0.06, SHY, SHZ], [-0.06, rt[0], rt[1]], 0.05, DK, H('shaft', 'steel', { layer: 'int' }), 4);
      });
    });
    /* LS2 の横棒とスイッチ（ヒューズの前の端） */
    var sk = st.striker || 0;
    G.box(2.9, 0.06, 0.06, -0.1, FY, ZF + 0.36 + 0.1 * sk, 0x7a7a76, P('ls2', 'steel'));
    G.fix('ls2', function (g) { g.box(0.3, 0.36, 0.34, -1.82, FY, ZF + 0.42, 0x23282d, P('ls2', 'plastic'), 0.03); g.decal(0.26, 0.12, -1.82, FY + 0.04, ZF + 0.6, { t: 'LS2', fg: '#fff', px: 50, fs: 0.8 }, P('ls2')); [-1.6, 1.6].forEach(function (x) { g.box(0.06, 0.3, 0.1, x, FY - 0.15, ZF + 0.36, ST, P('ls2', 'steel')); }); });
    G.box(0.05, 0.05, 0.05, -1.82, FY + 0.22, ZF + 0.5, st.lsTrip ? 0xff4a3a : 0x5a2f2f, P('ls2', 'glow', { emit: st.lsTrip ? 2 : 0.5 }));

    /* ---------- 操作機構（模式） ---------- */
    G.fix('mechbox', function (g) {
      g.box(2.5, 1.65, 1.3, 0, 1.0, MZ, FACE, P('mech', 'paint', { shell: true, shellAlpha: 0.14 }));
      g.cyl(0.1, 3.4, 0, SHY, SHZ, 0x7d858c, 'x', M('shaft', 'steel'));
      [-1.6, 1.6].forEach(function (x) { g.lathe([[0.1, -0.06], [0.18, -0.06], [0.18, 0.06], [0.1, 0.06]], x, SHY, SHZ, SV, M('shaft', 'silver'), { axis: 'x' }); });
      /* ヨーク・固定鉄心 */
      g.box(1.9, 0.12, 0.72, 0, 0.32, MZ, 0x5e6266, M('fixcore', 'core'));
      [-0.64, 0.64].forEach(function (x) { g.box(0.16, 0.62, 0.66, x, 0.69, MZ, 0x5e6266, M('fixcore', 'core')); });
      g.cyl(0.16, 0.62, 0, 0.69, MZ, 0x5e6266, 'y', M('fixcore', 'core'));
      /* 引外しばねの台 */
      [-0.86, 0.86].forEach(function (x) { g.cyl(0.13, 0.04, x, 0.4, MZ, SV, 'y', M('spring', 'silver')); });
      /* LS1・補助スイッチ */
      g.box(0.24, 0.34, 0.3, -1.12, 1.38, MZ + 0.2, 0x23282d, M('ls1', 'plastic'), 0.02); g.decal(0.22, 0.12, -1.12, 1.45, MZ + 0.36, { t: 'LS1', fg: '#fff', px: 50, fs: 0.8 }, M('ls1'));
      g.box(0.55, 0.42, 0.36, 1.0, 1.25, MZ + 0.32, 0x23282d, M('aux', 'plastic'), 0.03); g.decal(0.5, 0.13, 1.0, 1.3, MZ + 0.505, { t: '2a2b', fg: '#fff', px: 50, fs: 0.8 }, M('aux'));
      for (var j = 0; j < 4; j++) g.cyl(0.025, 0.06, 0.82 + j * 0.12, 1.05, MZ + 0.51, ZN, 'z', M('aux', 'cu'));
    });
    /* 投入コイル（中央の鉄心のまわり）・引外しコイル（右の脚） */
    var ccOn = st.ccCur || st.hold, hot = st.heat || 0;
    var ccCol = st.ccDead ? 0x2a2320 : hot > 0.05 ? ((Math.round(184 + 60 * hot) << 16) | (Math.round(116 * (1 - hot * 0.55)) << 8) | Math.round(63 * (1 - hot * 0.6))) : 0xb8743f;
    var cp = [[0.19, -0.24]], q; for (q = 0; q < 8; q++) cp.push([0.37, -0.22 + q * 0.06], [0.39, -0.2 + q * 0.06], [0.37, -0.18 + q * 0.06]); cp.push([0.19, 0.24]);
    G.lathe(cp, 0, 0.66, MZ, ccCol, M('cc', 'coil', { cond: 'cccoil', emit: hot > 0.3 && !st.ccDead ? Math.round(hot * 5) / 6 : 0 }), { seg: 36 });
    G.lathe([[0.1, -0.15], [0.19, -0.15], [0.2, -0.12], [0.2, 0.12], [0.19, 0.15], [0.1, 0.15]], 0.64, 0.62, MZ, 0xb8743f, M('tc', 'coil', { cond: 'tccoil' }), { seg: 24, flat: false });
    if (st.typ === 'E') G.decal(0.5, 0.12, 0, 0.62, MZ + 0.42, { t: '保持もこのコイル', fg: '#14202c', bg: '#f2c230', px: 50, fs: 0.75 }, M('cc'));
    /* 永久磁石（ラッチ式） */
    if (st.typ !== 'E') [-0.64, 0.64].forEach(function (x) { G.box(0.18, 0.12, 0.66, x, 1.06, MZ, 0x2f6fb5, M('pm', 'paint')); G.decal(0.12, 0.1, x, 1.06, MZ + 0.335, { t: x < 0 ? 'N' : 'S', fg: '#fff', px: 40, fs: 0.8 }, M('pm')); });
    else [-0.64, 0.64].forEach(function (x) { G.box(0.18, 0.12, 0.66, x, 1.06, MZ, 0x5e6266, M('fixcore', 'core')); });
    /* 可動鉄心と引外しばね */
    G.box(1.9, 0.1, 0.72, 0, 1.17 + gap, MZ, 0x4a4f55, M('arm', 'core'));
    [-0.86, 0.86].forEach(function (x) { G.spring([x, 0.42, MZ], [x, 1.12 + gap, MZ], 0.09, 7, 0.022, c > 0.5 ? 0xd9a227 : 0x5f7f9c, M('spring', 'steel')); });
    var ft = lev(0.5, a, 1);
    G.rod([0, 1.22 + gap, MZ], [0, ft[0], ft[1]], 0.04, SV, M('arm', 'silver')); G.rod([0, SHY, SHZ], [0, ft[0], ft[1]], 0.06, DK, M('shaft', 'steel'), 4);
    G.box(0.08, 0.04, 0.04, -1.0, 1.24 + gap * 0.3, MZ + 0.2, SV, M('ls1', 'silver'));
    G.box(0.05, 0.05, 0.05, -1.12, 1.6, MZ + 0.2, (st.closed > 0.9 && !st.ls1Bad) ? 0x5a2f2f : 0x39d36a, M('ls1', 'glow', { emit: (st.closed > 0.9 && !st.ls1Bad) ? 0.5 : 2 }));
    var at = lev(0.36, a, 1); G.rod([1.0, SHY, SHZ], [1.0, at[0], at[1]], 0.04, DK, M('shaft', 'steel'), 4); G.rod([1.0, at[0], at[1]], [1.0, 1.45, MZ + 0.14], 0.025, SV, M('aux', 'silver'));
    /* 内部の電線（二次プラグから） */
    if (mode !== 'ext') {
      G.tube([[1.3, 0.9, FP - 0.05], [1.0, 0.8, 1.2], [0.4, 0.7, 1.15], [0.25, 0.66, MZ + 0.4]], 0.022, WC, M('cc', 'cable', { nolabel: true, noex: true }), { sides: 6 });
      G.tube([[1.38, 0.86, FP - 0.05], [1.1, 0.6, 1.2], [0.8, 0.6, 1.0], [0.75, 0.62, MZ + 0.2]], 0.022, WT, M('tc', 'cable', { nolabel: true, noex: true }), { sides: 6 });
    }
    /* 煙（投入コイルが焼けるとき） */
    if (hot > 0.35 && !st.cool) for (var s = 0; s < 5; s++) { var u = ((st.tm || 0) * 0.35 + s / 5) % 1; G.cyl(0.06 + u * 0.2, (0.06 + u * 0.2) * 1.5, Math.sin(s * 2.1 + u * 4) * 0.12, 1.0 + u * 1.6, MZ + 0.2 + Math.cos(s * 1.7 + u * 3) * 0.12, 0x9aa0a6, 'y', { part: 'cc', layer: 'int', alpha: (1 - u) * 0.3 * Math.min(1, hot), mat: 'paper', nopick: true, nolabel: true, nofit: true }); }
    if (mode !== 'op') return;
    /* 電流・磁束（いじる） */
    if (st.ccCur && ctl(st)) G.flow([[0.25, 0.66, MZ + 0.45], [-0.39, 0.6, MZ + 0.05], [0, 0.72, MZ - 0.4], [0.39, 0.6, MZ + 0.05], [0.25, 0.7, MZ + 0.45]], { col: st.stuck ? 'bad' : 'cur', speed: 0.5, m: M('cc') });
    if (st.hold && ctl(st)) G.flow([[0.25, 0.66, MZ + 0.45], [-0.39, 0.6, MZ + 0.05], [0, 0.72, MZ - 0.4], [0.39, 0.6, MZ + 0.05], [0.25, 0.7, MZ + 0.45]], { speed: 0.35, m: M('cc') });
    if (st.tcCur && ctl(st)) G.flow([[0.75, 0.62, MZ + 0.35], [0.84, 0.55, MZ], [0.64, 0.7, MZ - 0.25], [0.44, 0.6, MZ + 0.1], [0.7, 0.65, MZ + 0.3]], { speed: 0.5, m: M('tc') });
    if (c > 0.9 && (st.pmHold || st.hold)) G.flux([[-0.64, 1.1, MZ + 0.36], [0, 1.18, MZ + 0.36], [0.64, 1.1, MZ + 0.36], [0.64, 0.6, MZ + 0.36], [0.5, 0.32, MZ + 0.36], [0, 0.32, MZ + 0.36], [-0.5, 0.32, MZ + 0.36], [-0.64, 0.6, MZ + 0.36]], { speed: 0.4, w: 2.2, rev: st.typ === 'E', m: M(st.pmHold ? 'pm' : 'cc') });
  }
  function ctl(s) { return s.power !== false && !(s.plug < 0.5) && s.bus !== false; }
  function live(s) { return s.bus !== false && (s.pos || 0) < 0.06; }
  function fed(s, ph) { return live(s) && s.closed > 0.93 && s.blown !== ph; }

  /* 盤側：枠・導体・電動機 */
  function scene(G, st) {
    G.fix('cradle', function (g) {
      [-2.3, 2.3].forEach(function (x) { g.box(0.3, 0.06, 7.4, x, 0.03, -0.9, 0x7f8a90, P('cradle', 'paint')); g.box(0.06, 0.4, 7.4, x + (x > 0 ? 0.12 : -0.12), 0.2, -0.9, 0x7f8a90, P('cradle', 'paint')); });
      g.plate({ b: [0, 2.95, 5.0, 5.9, 0.06] }, [], 0.1, 0, 0, -4.7, 0xc9b48c, P('cradle', 'epoxy', { shell: true, shellAlpha: 0.12 }));
    });
    PHS.forEach(function (ph) {
      var x = PX[ph];
      G.fix('bus' + ph, function (g) {
        [[JU, 'bu'], [JL, 'bl']].forEach(function (q) { g.cyl(0.14, 1.0, x, q[0], ZJ - 0.15, SV, 'z', P('bus', 'silver', { cond: q[1], ph: ph })); g.ins(0.25, 0.36, 0.5, 3, x, q[0], -4.5, BRN, P('cradle', 'epoxy'), { axis: 'z' }); g.box(0.28, 0.28, 0.12, x, q[0], -4.82, CU, P('bus', 'cu', { cond: q[1], ph: ph })); });
        g.box(0.28, 1.5, 0.09, x, JU + 0.7, -4.92, CU, P('bus', 'cu', { cond: 'bu', ph: ph }));
        g.box(0.28, 1.6, 0.09, x, JL - 0.75, -4.92, CU, P('bus', 'cu', { cond: 'bl', ph: ph })); g.box(0.28, 0.09, 0.9, x, JL - 1.5, -5.33, CU, P('bus', 'cu', { cond: 'bl', ph: ph }));
      });
    });
    G.fix('motor', function (g) {
      g.cyl(1.05, 2.6, 0, 1.45, -6.9, 0x4d7f9a, 'x', P('load', 'paint'));
      for (var i = 0; i < 16; i++) { var an = i / 16 * Math.PI * 2; g.box(2.2, 0.06, 0.16, -0.1, 1.45 + 1.08 * Math.sin(an), -6.9 + 1.08 * Math.cos(an), 0x4d7f9a, P('load', 'paint')); }
      g.box(2.8, 0.25, 1.6, 0, 0.22, -6.9, 0x3d6176, P('load', 'paint')); g.box(0.9, 0.5, 0.7, 0, 2.6, -6.4, 0x3d6176, P('load', 'paint'));
      g.cyl(0.12, 0.6, 1.6, 1.45, -6.9, SV, 'x', P('load', 'silver'));
      PHS.forEach(function (ph) { g.tube([[PX[ph], JL - 1.5, -5.75], [PX[ph] * 0.25, 2.2, -6.0], [PX[ph] * 0.22, 2.75, -6.4]], 0.06, 0x33383d, P('load', 'rubber', { cond: 'bl', ph: ph }), { sides: 10 }); });
    });
    /* 電動機の羽根（回る） */
    G.at(1.95, 1.45, -6.9, function () { G.box(0.06, 0.9, 0.14, 0, 0, 0, ZN, P('load', 'paint'), 0.02); G.box(0.06, 0.14, 0.9, 0, 0, 0, ZN, P('load', 'paint'), 0.02); G.cyl(0.1, 0.1, 0, 0, 0, SV, 'x', P('load', 'silver')); }, { rx: st.mr || 0 });
    if (st.short && !st.blown) G.tube([[0, 2.78, -6.4], [0.15, 2.95, -6.35], [0.3, 2.78, -6.4]], 0.05, 0xb38cff, P('load', st.fault ? 'arc' : 'rubber', { nopick: !st.fault }), { sides: 8 });
    else if (st.short) G.tube([[0, 2.78, -6.4], [0.15, 2.92, -6.35], [0.3, 2.78, -6.4]], 0.04, 0x2a2320, P('load', 'rubber'), { sides: 8 });
    /* 電流 */
    if (st.pos > 0.06) return;
    PHS.forEach(function (ph) {
      var x = PX[ph], path = [[x, 5.7, -4.92], [x, JU, -4.92], [x, JU, ZJ], [x, JU, ZR - 0.06], [x, FY - 0.3, ZR - 0.06], [x, FY, ZR + 0.1], [x, FY, ZF - 0.1], [x, 4.1, ZF - 0.08], [x, 3.55, VZ + 0.05], [x, VY + 0.5, VZ], [x, VY - 0.6, VZ], [x, 1.98, VZ], [x, 2.4, -0.96], [x, JL, -1.0], [x, JL, ZJ], [x, JL, -4.92], [x, JL - 1.5, -5.4], [x * 0.25, 2.2, -6.0], [x * 0.22, 2.75, -6.4]];
      if (st.fault && (ph === 'V' || ph === 'W')) { if (ph === 'W') path = path.slice().reverse(); G.flow(path, { col: 'bad', speed: 1.6, m: P('bus') }); return; }
      if (st.run && fed(st, ph)) G.flow(path, { speed: 0.6, ac: true, m: P('bus') });
    });
  }
  /* 外の制御電源と押しボタン */
  function outside(G, st, dz) {
    var D = [3.3, 3.5, 1.25], C = [3.3, 2.35, 1.25];
    G.fix('out', function (g) {
      g.box(1.3, 0.8, 0.5, D[0], D[1], D[2], 0xdfe6ea, P('dc', 'paint'), 0.05); g.decal(1.15, 0.5, D[0], D[1] - 0.06, D[2] + 0.255, { lines: ['制御電源'], fg: '#1a2a3a', px: 100, fs: 0.62 }, P('dc'));
      g.box(1.3, 0.8, 0.5, C[0], C[1], C[2], 0xdfe6ea, P('cmd', 'paint'), 0.05); g.decal(0.4, 0.16, C[0] - 0.3, C[1] + 0.26, C[2] + 0.255, { t: '入', fg: '#1a2a3a', px: 60, fs: 0.9 }, P('cmd')); g.decal(0.4, 0.16, C[0] + 0.3, C[1] + 0.26, C[2] + 0.255, { t: '切', fg: '#1a2a3a', px: 60, fs: 0.9 }, P('cmd'));
    });
    var pw = st.power !== false && st.bus !== false;
    G.cyl(0.07, 0.05, D[0] + 0.45, D[1] + 0.25, D[2] + 0.26, pw ? 0x39d36a : 0x5a2f2f, 'z', P('dc', 'glow', { emit: pw ? 2.2 : 0.6 }));
    G.box(0.24, 0.14, 0.08, D[0] - 0.4, D[1] + 0.22, D[2] + 0.27, st.power !== false ? 0x2c2c2a : 0xd8402c, P('dc', 'plastic'));
    G.cyl(0.13, 0.1, C[0] - 0.3, C[1] - 0.06, C[2] + 0.29 - (st.bOn ? 0.04 : 0), st.bOn ? 0x39d36a : 0x2f8a4e, 'z', P('cmd', st.bOn ? 'glow' : 'plastic', { emit: st.bOn ? 1.8 : 0 }));
    G.cyl(0.13, 0.1, C[0] + 0.3, C[1] - 0.06, C[2] + 0.29 - (st.bOff ? 0.04 : 0), st.bOff ? 0xff4a3a : 0xb83a2b, 'z', P('cmd', st.bOff ? 'glow' : 'plastic', { emit: st.bOff ? 1.8 : 0 }));
    var pg = st.plug === undefined ? 1 : st.plug, py = 1.04 - (1 - pg) * 0.4, pz = FP + dz + (1 - pg) * 0.7 + 0.55, e = [1.34, py + 0.12, pz];
    var w1 = [[D[0] - 0.65, D[1] - 0.2, D[2]], [2.4, 2.9, 1.5], [2.3, 1.6, pz + 0.2], [1.6, py + 0.1, pz + 0.25], e], w2 = [[C[0] - 0.65, C[1] - 0.2, C[2]], [2.45, 1.9, 1.5], [2.0, py - 0.2, pz + 0.3], [e[0] + 0.05, e[1] - 0.1, e[2]]];
    G.tube(w1, 0.045, 0xd8492c, P('dc', 'cable', { cond: 'P' }), { sides: 8 }); G.tube(w2, 0.045, 0x33383d, P('cmd', 'cable'), { sides: 8 });
    if (pw && pg > 0.5 && (st.ccCur || st.tcCur || st.hold)) { var col = st.stuck ? 'bad' : 'cur'; G.flow(w1, { col: col, speed: 0.6 }); G.flow(w2.slice().reverse(), { col: col, speed: 0.6 }); }
  }

  function tint(m, st, mode) {
    if (mode !== 'op') return null;
    var V = { c: [240, 153, 123], k: 0.62 }, k = m.cond, ph = m.ph, bus = st.bus !== false, inn = (st.pos || 0) < 0.06;
    if (k === 'bu' && bus) return V; if ((k === 'u') && bus && inn) return V; if (k === 'f' && bus && inn && st.blown !== ph) return V;
    if ((k === 'l' || k === 'bl') && ph && fed(st, ph)) return V;
    if (k === 'P' && ctl(st)) return { c: [240, 153, 123], k: 0.5 };
    if (k === 'cccoil' && (st.ccCur || st.hold) && ctl(st)) return { c: st.stuck ? [226, 75, 74] : [242, 178, 51], k: 0.6 };
    if (k === 'tccoil' && st.tcCur && ctl(st)) return { c: [242, 178, 51], k: 0.6 };
    return null;
  }
  function explode(part, m) {
    var s = m.ph === 'U' ? -1 : m.ph === 'W' ? 1 : 0;
    var E = { face: [0, 0, 3.0], indicator: [0.2, 0.3, 3.6], counter: [-0.2, -0.1, 3.6], plate: [0.2, 0.3, 3.4], grip: [0, 0, 3.4], plug: [0.4, -0.2, 3.8], trip: [-0.2, -0.3, 3.8], barrier: [0, 3.0, 0], fuse: [s * 0.4, 1.7, 0], fholder: [s * 0.4, 0.8, 0], ls2: [0, 1.4, 1.5], bar: [s * 0.4, 0.4, 0.6], vi: [s * 0.4, 0.2, 0.3], fixc: [s * 0.4, 0.7, 0.3], movc: [s * 0.4, -0.3, 0.3], flex: [s * 0.4, -0.4, -0.3], rod: [s * 0.4, -0.7, 0.2], term: [s * 0.4, 0.4, -1.6], terml: [s * 0.4, -0.2, -1.6], frame: [0, 0, -2.6], truck: [0, -1.3, 0], ls0: [-0.8, -1.0, -0.6], shaft: [0, 0.4, 0.7], mech: [0, -0.3, 2.0], fixcore: [0, -0.6, 2.2], cc: [0, -0.1, 2.6], pm: [0, 0.55, 2.4], tc: [1.0, -0.1, 2.4], arm: [0, 1.0, 2.2], spring: [0, 0.35, 2.6], ls1: [-1.0, 0.5, 2.3], aux: [1.0, 0.6, 2.4] };
    return E[part] || [0, 0, 0];
  }
  var labels = [
    { part: 'fuse', t: '電力ヒューズ（PF）', p: [PX.W, FY, -0.9] }, { part: 'term', t: '上部接触子（電源側）', p: [PX.W, JU, ZJ] }, { part: 'terml', t: '下部接触子（負荷側）', p: [PX.W, JL, ZJ] }, { part: 'plug', t: '二次プラグ', p: [1.34, 1.04, FP + 0.3] }, { part: 'ls2', t: '溶断検出 LS2', p: [-1.82, FY, ZF + 0.42] },
    { part: 'vi', t: '真空バルブ', p: [PX.W, VY, VZ], layer: 'int' }, { part: 'cc', t: '投入コイル', p: [0, 0.66, MZ + 0.4], layer: 'int' }, { part: 'pm', t: '永久磁石', p: [-0.64, 1.06, MZ], layer: 'int', when: function (s) { return s.typ !== 'E'; } }, { part: 'tc', t: '引外しコイル', p: [0.64, 0.62, MZ], layer: 'int' }, { part: 'arm', t: '可動鉄心', p: [0.9, 1.2, MZ], layer: 'int' }, { part: 'spring', t: '引外しばね', p: [-0.86, 0.8, MZ], layer: 'int' }, { part: 'ls1', t: 'LS1', p: [-1.12, 1.38, MZ + 0.2], layer: 'int' }, { part: 'rod', t: '絶縁操作ロッド', p: [PX.W, 1.75, -0.3], layer: 'int' },
    { t: 'V相ヒューズ溶断', p: [0, FY + 0.4, -0.9], hot: true, layer: 'int', when: function (s) { return !!s.blown; } },
    { t: '欠相：2相だけで回っている', p: [0, 2.7, -6.9], hot: true, layer: 'int', when: function (s) { return !!s.blown && s.run && s.closed > 0.5 && live(s); } },
    { t: '投入コイルに電流が流れ続けている', p: [0, 0.5, MZ + 0.5], hot: true, layer: 'int', when: function (s) { return s.stuck && s.ccCur; } },
    { t: 'V–W間の短絡', p: [0.15, 3.1, -6.35], hot: true, layer: 'int', when: function (s) { return s.short; } }
  ];

  /* ================= いじる ================= */
  function Seq(L) { var s = [], V = Object.assign({}, L); return { L: V, list: s, add: function (e) { if (Array.isArray(e)) e.forEach(this.add, this); else { if (e.st) Object.assign(V, e.st); s.push(e); } return this; } }; }
  function why(L) { return L.bus === false ? '母線が停電して制御電源もない' : L.power === false ? '制御電源が切れている' : L.plug < 0.5 ? '二次プラグが抜けている' : ''; }
  function E(L) { return L.typ === 'E'; }
  /* 開く：保持が外れて、引外しばねで開く */
  function opens(q, how) {
    var V = q.L, run = V.run && live(V);
    q.add({ t: '引外しばねが可動鉄心を押しもどす', p: 'spring', st: { closed: 0, pmHold: false, hold: false, lever: 0 }, d: 0.45 });
    q.add({ t: run ? '3相の接点が開き、負荷電流が真空の中で切れる' : '主軸がもどり、3相の接点が開く', p: 'vi', st: { run: false } });
  }
  /* 2相短絡：V相のヒューズが先に溶断し、LS2 で3相を開く */
  function blow(q) {
    var V = q.L;
    q.add({ t: '負荷側の V–W 間で短絡電流が流れる', p: 'load', s: 'ng', st: { fault: true } });
    q.add({ t: '接触器は開かない。短絡電流は電力ヒューズが切る', p: 'vi', s: 'ng' });
    q.add({ t: 'V相のヒューズが先に溶断し、短絡電流が止まる', p: 'fuse', s: 'ng', st: { fault: false, blown: 'V' }, d: 0.3 });
    q.add({ t: 'U・W相はつながったまま。電動機は欠相になる', p: 'load', s: 'warn' });
    q.add({ t: 'ヒューズの前の端からストライカが飛び出す', p: 'ls2', st: { striker: 1 }, d: 0.4 });
    var w = V.ls2Bad ? 'LS2 の配線が外れている' : why(V);
    if (w) { q.add({ t: w + 'ので、開かない', p: V.ls2Bad ? 'ls2' : 'dc', s: 'ng', w: 2 }); return w; }
    q.add({ t: '横棒が押されて LS2 の接点が切り替わる', p: 'ls2', st: { lsTrip: true } });
    if (E(V)) q.add({ t: 'LS2 が保持の電流を切る', p: 'cc', st: { hold: false } });
    else { q.add({ t: 'LS2 の接点で引外しコイルに電流が流れる', p: 'tc', st: { tcCur: true }, d: 0.3 }); q.add({ t: '引外しコイルの磁束が永久磁石の磁束を打ち消す', p: 'pm', st: { pmHold: false } }); }
    opens(q); if (!E(V)) q.add({ t: '開いたあと、引外しコイルの電流も切れる', p: 'tc', st: { tcCur: false } });
    return '';
  }
  function blown(q, w) {
    if (w) return { s: 'ng', t: '欠相のまま、電動機が回り続ける', x: 'V相のヒューズは溶断したが、' + w + 'ので接触器が開かない。U・W相の2相だけで回り続け、電流が増えて過熱するおそれ。止まっていた電動機なら、起動できずに大きな電流が流れる。', hz: '「入切表示」は「入」のまま。欠相は表示ではわからない。電動機の保護継電器の動きは、この模型では表していない。', seq: q.list };
    return { s: 'warn', t: 'ヒューズが溶断し、LS2 で3相とも開いた', x: '2相（または3相）の短絡で、V相のヒューズが先に溶断した場合。短絡電流はヒューズが限流して切り、残った U・W 相は LS2 の働きで接触器が開いて切れる。欠相運転を防ぐのが LS2 の役目。W相のヒューズも溶断することがある。', hz: '溶断したヒューズは3相とも交換を検討し、短絡の原因を直してから投入する（手順はメーカーの取扱説明書に従う）。', seq: q.list };
  }
  function closeSeq(L) {
    var q = Seq(L), V = q.L;
    q.add({ t: '入の押しボタン → LS1 → 投入コイルと電流が流れる', p: 'cc', st: { bOn: true, ccCur: true }, d: 0.3 });
    q.add({ t: '可動鉄心が固定鉄心に吸引される', p: 'arm', st: { closed: 1, n: V.n + 1, dropped: false }, d: 0.45 });
    q.add({ t: '主軸が回り、3相の接点が閉じる', p: 'movc', st: { run: live(V) } });
    q.add({ t: '引外しばねが押し縮められる', p: 'spring' });
    if (V.ls1Bad) q.add({ t: 'LS1 が開かない。投入コイルに電流が流れ続ける', p: 'ls1', s: 'ng', st: { stuck: true, cool: false } });
    else if (E(V)) q.add({ t: '保持の電流に切り替わり、流し続けて「入」を保つ', p: 'cc', st: { ccCur: false, hold: true } });
    else { q.add({ t: 'LS1 が開き、投入コイルの電流が切れる', p: 'ls1', st: { ccCur: false } }); q.add({ t: '永久磁石の磁束で「入」を保持する', p: 'pm', st: { pmHold: true } }); }
    q.add({ t: '押しボタンを離す', p: 'cmd', st: { bOn: false } });
    if (V.short && live(V) && !V.blown) { var w = blow(q); return blown(q, w); }
    return { s: V.ls1Bad ? 'ng' : 'ok', t: V.ls1Bad ? '入ったが、投入コイルの電流が止まらない' : '電気で投入した', x: V.ls1Bad ? '主接点は閉じて、入切表示も「入」。でも LS1 が開かないので、短い時間だけ流す前提の投入コイルに電流が流れ続ける。このまま待つとコイルが熱くなっていく。' : !live(V) ? (V.pos > 0.06 ? '断路位置なので、主回路に電気は流れない。機構と制御回路だけを確かめられる。' : '母線が停電しているので、電動機は回らない。') : E(V) ? '常時励磁式は、コイルに電流を流し続けて「入」を保つ。制御電源が切れると開く。' : 'ラッチ式は、投入のあと永久磁石で保つ。コイルの電流はもう流れていない。', hz: V.ls1Bad ? '制御電源を切って止める。焼損までの時間は機種と電圧で違い、ここでは表さない。' : '', seq: q.list };
  }
  var ops = {
    init: { scene: true, typ: 'L', closed: 0, ccCur: false, tcCur: false, hold: false, pmHold: false, power: true, bus: true, plug: 1, pos: 0, blown: '', striker: 0, lsTrip: false, fault: false, short: false, run: false, ls1Bad: false, ls2Bad: false, stuck: false, heat: 0, ccDead: false, cool: true, tm: 0, n: 3120, mr: 0, lever: 0, bOn: false, bOff: false, dropped: false },
    hello: '橙色の名前か、下のボタンを押してください', about: 'はじめは「ラッチ式・切・接続位置」。入の押しボタンで入ります。方式を常時励磁式に変えたり、わざと故障させたりもできます。制御電源は、同じ母線から取っている場合として描いています。',
    tries: [
      { t: '入れて、切る', ops: ['on', 'off'] },
      { t: 'ラッチ式で停電すると？', ops: ['on', 'bus', 'bus'] },
      { t: '常時励磁式で停電すると？', ops: ['typ', 'on', 'bus', 'bus'] },
      { t: '2相短絡でヒューズが溶断', ops: ['on', 'shortf'] },
      { t: 'LS2が働かないと？', ops: ['on', 'ls2f', 'shortf'] },
      { t: 'LS1が開かないと？', ops: ['ls1f', 'on'] },
      { t: '制御電源がないときに切るには？', ops: ['on', 'power', 'off', 'trip'] }
    ],
    read: function (s) {
      var c = s.closed > 0.5, mot = !live(s) || !c ? '停止' : s.blown ? '欠相（2相だけ）' : s.run ? '運転' : '停止';
      return [['方式', E(s) ? '常時励磁式（E）' : 'ラッチ式（L）'], ['主接点', c ? '入' : '切', c ? 'warn' : 'good'], ['保持', !c ? '—' : s.pmHold ? '永久磁石' : s.hold ? 'コイルの電流' : 'なし'], ['電動機', mot, s.blown && c && live(s) ? 'on' : ''], ['ヒューズ', s.blown ? s.blown + '相 溶断' : '3相健全', s.blown ? 'on' : ''], ['投入コイル', s.ccDead ? '焼損' : s.ccCur ? (s.stuck ? '流れ続ける・発熱 ' + '▮▮▮▮▮'.slice(0, 1 + Math.floor((s.heat || 0) * 4.99)) : '電流あり') : s.hold ? '保持の電流' : '電流なし', s.ccDead || s.stuck ? 'on' : ''], ['制御電源', why(s) ? '切' : '入', why(s) ? 'on' : ''], ['位置', s.pos > 0.5 ? '断路（引出し）' : '接続']];
    },
    list: [
      { id: 'on', g: '外から電気で', t: '入の押しボタン', tag: '入 ▶', part: 'cmd', at: [3.0, 2.29, 1.55], do: function (L) {
        var press = { t: '入の押しボタンを押す', p: 'cmd', st: { bOn: true } }, back = { t: 'ボタンを離す', p: 'cmd', st: { bOn: false } }, w = why(L);
        if (L.closed > 0.5) return { t: 'もう「入」', x: '押しても何も変わらない。', seq: [press, back] };
        if (w) return { s: 'warn', t: '入らない', x: w + 'ので、投入コイルに電流が流れない。', seq: [press, { t: w + '。投入コイルに電流は流れない', p: 'dc', s: 'warn' }, back] };
        if (L.ccDead) return { s: 'ng', t: '入らない', x: '投入コイルが焼損している。コイルの交換（メーカーの点検）が必要。', seq: [press, { t: '投入コイルが断線していて、吸引できない', p: 'cc', s: 'ng' }, back] };
        if (L.blown) return { s: 'warn', t: 'ヒューズを交換してから', x: 'V相のヒューズが溶断したまま。この模型では、交換するまで投入しない（LS2 が動作したままのときの投入回路の扱いは、展開接続図で確かめる）。', seq: [press, { t: 'ヒューズが溶断したまま', p: 'fuse', s: 'warn' }, back] };
        return closeSeq(L);
      } },
      { id: 'off', g: '外から電気で', t: '切の押しボタン', tag: '切 ▶', part: 'cmd', at: [3.6, 2.29, 1.55], do: function (L) {
        var press = { t: '切の押しボタンを押す', p: 'cmd', st: { bOff: true } }, back = { t: 'ボタンを離す', p: 'cmd', st: { bOff: false } }, w = why(L);
        if (L.closed < 0.5) return { t: 'もう「切」', x: '押しても何も変わらない。', seq: [press, back] };
        if (L.stuck && L.ccCur) return { s: 'warn', t: '先に投入コイルの電流を止める', x: 'LS1 が開かず、投入コイルに電流が流れたまま。この状態で引外したときの動きは資料で確かめられていないので、模型では先に制御電源を切る。', seq: [press, back] };
        if (w) return { s: 'ng', t: '電気では切れない', x: w + 'ので、引外しコイルに電流が流れない。ラッチ式は永久磁石で保持しているので、そのまま「入」。前面の手動引外しレバーで切る。', seq: [press, { t: w + '。引外しコイルに電流は流れない', p: 'dc', s: 'ng' }, back] };
        var q = Seq(L);
        q.add(press);
        if (E(L)) q.add({ t: 'ボタンの接点が、保持の電流を切る', p: 'cc', st: { hold: false } });
        else { q.add({ t: '引外しコイルに電流が流れる', p: 'tc', st: { tcCur: true }, d: 0.3 }); q.add({ t: '引外しコイルの磁束が、永久磁石の磁束を打ち消す', p: 'pm', st: { pmHold: false } }); }
        opens(q); q.add({ t: 'ボタンを離す', p: 'cmd', st: { bOff: false, tcCur: false } });
        return { t: '電気で切った', x: E(L) ? '常時励磁式は、保持の電流がなくなれば引外しばねで開く。' : 'ラッチ式は、引外しコイルで永久磁石の磁束を打ち消して開く。引外しコイルに電流が流れたのは、押しているあいだだけ。', seq: q.list };
      } },
      { id: 'trip', g: '前面でさわる', t: '手動引外しレバーを押す', tag: '手動引外し', part: 'trip', at: [-0.37, 0.8, FP + 0.2], do: function (L) {
        if (E(L)) return { t: '常時励磁式にはない', x: '前面の手動引外しレバーはラッチ式用（カタログ Figure 3.2）。常時励磁式は、制御電源が切れれば開く。', seq: [] };
        if (L.closed < 0.5) return { t: 'もう「切」', x: 'レバーを押しても何も変わらない。', seq: [{ t: 'レバーを押す', p: 'trip', st: { lever: 1 }, d: 0.3 }, { t: 'レバーがもどる', p: 'trip', st: { lever: 0 } }] };
        if (L.stuck && L.ccCur) return { s: 'warn', t: '先に投入コイルの電流を止める', x: '投入コイルに電流が流れたままでレバーを押したときの動きは、資料で確かめられていない。模型では先に制御電源を切る。', seq: [] };
        var q = Seq(L); q.add({ t: '手動引外しレバーを押す', p: 'trip', st: { lever: 1 }, d: 0.35 }); q.add({ t: 'レバーが可動鉄心を引き離し、保持が外れる', p: 'arm', st: { pmHold: false } }); opens(q);
        return { t: '手で引外した', x: '制御電源がなくても、レバーで切れる。引外しばねの力は、投入したときにもうたまっている。レバーの中の仕組みは資料になく模式。', seq: q.list };
      } },
      { id: 'typ', g: '前面でさわる', t: function (L) { return E(L) ? '方式：ラッチ式にする' : '方式：常時励磁式にする'; }, part: 'plate', do: function (L) {
        if (L.closed > 0.5) return { s: 'warn', t: '「切」にしてから', x: '入ったままでは方式を比べにくいので、模型では「切」のときだけ変える。実機の方式は形名の最後の文字（E・L）で決まっていて、現場で切り替えるものではない。', seq: [] };
        var e = !E(L); return { t: e ? '常時励磁式（E）として見る' : 'ラッチ式（L）として見る', x: e ? '入ったあと、コイルに電流を流し続けて保持する。制御電源が切れると開く。前面の手動引外しレバーはない。' : '入ったあと、永久磁石で保持する。制御電源が切れても「入」のまま。', seq: [{ t: e ? '常時励磁式：保持はコイルの電流' : 'ラッチ式：保持は永久磁石', p: e ? 'cc' : 'pm', st: { typ: e ? 'E' : 'L' } }] };
      } },
      { id: 'power', g: '外から電気で', t: function (L) { return L.power === false ? '制御電源を入れる' : '制御電源を切る'; }, tag: '制御電源', part: 'dc', at: [2.9, 3.72, 1.55], do: function (L) {
        if (L.power === false) return { t: '制御電源が入った', x: L.closed < 0.5 && E(L) ? '常時励磁式は、電源がもどっても勝手には入らない。入れるには入の押しボタン。' : '押しボタンで入・切できる。', seq: [{ t: '制御電源が入る', p: 'dc', st: { power: true } }] };
        var q = Seq(L); q.add({ t: '制御電源が切れる', p: 'dc', st: { power: false } });
        if (L.stuck && L.ccCur) { q.add({ t: '投入コイルの電流が止まる', p: 'cc', st: { ccCur: false, stuck: false } }); var eo = E(L) && L.closed > 0.5; if (eo) opens(q); return { s: 'warn', t: '投入コイルの電流が止まった', x: '止めたあとは、LS1 が投入のあと本当に開くかを点検する。' + (eo ? '常時励磁式なので、主接点も開いた。' : L.closed > 0.5 ? '主接点は永久磁石で「入」のまま。' : ''), seq: q.list }; }
        if (L.closed > 0.5 && E(L)) { q.add({ t: '保持の電流がなくなる', p: 'cc', st: { hold: false, dropped: true } }); opens(q); return { s: 'warn', t: '常時励磁式なので開いた', x: '制御電源が切れると、保持の電流がなくなって開く。旧版の記録ではカタログに「16ms」とあるが、「何ms以上の停電で開くか」という条件は、原文で再確認できていない。手元の機種は取扱説明書で確かめる。', seq: q.list }; }
        return { s: L.closed > 0.5 ? 'warn' : 'ok', t: L.closed > 0.5 ? 'ラッチ式なので「入」のまま' : '制御電源が切れた', x: L.closed > 0.5 ? '永久磁石で保持しているので開かない。ただし、電気では切れない。切るなら前面の手動引外しレバー。' : '電気での入・切ができない。', hz: L.closed > 0.5 ? 'このまま短絡すると、ヒューズが溶断しても LS2 で引外せず、欠相運転になる。' : '', seq: q.list };
      } },
      { id: 'bus', g: '外から電気で', t: function (L) { return L.bus === false ? '母線に電気をもどす' : '上位で停電させる'; }, on: function (L) { return L.bus === false; }, part: 'bus', do: function (L) {
        var q = Seq(L);
        if (L.bus !== false) {
          q.add({ t: '母線が停電。制御電源も切れる', p: 'bus', s: 'warn', st: { bus: false, run: false, ccCur: false, stuck: false } });
          if (L.closed > 0.5 && E(L)) { q.add({ t: '保持の電流がなくなる', p: 'cc', st: { hold: false, dropped: true } }); opens(q); return { s: 'warn', t: '常時励磁式は、停電で開いた', x: '電動機は止まり、接触器も「切」。電気がもどっても、入の押しボタンを押すまで勝手には動かない。', seq: q.list }; }
          return { s: 'warn', t: L.closed > 0.5 ? 'ラッチ式は「入」のまま' : '母線が停電した', x: L.closed > 0.5 ? '電動機は止まったが、接触器は永久磁石で「入」のまま。電気がもどると、すぐに電動機へ電気が届く。' : '「切」なので、電気がもどっても何も動かない。', seq: q.list };
        }
        q.add({ t: '母線に電気がもどる。制御電源も入る', p: 'bus', st: { bus: true } });
        if (L.closed > 0.5 && L.pos < 0.5) {
          if (L.short && !L.blown) { q.add({ st: { run: true } }); var w = blow(q); return blown(q, w); }
          q.add({ t: '「入」のままだったので、電動機がすぐ回り出す', p: 'load', s: 'warn', st: { run: true } });
          return { s: 'warn', t: '停電のあと、電動機が勝手に回り出した', x: 'ラッチ式は停電しても「入」のまま。電気がもどった瞬間に、電動機が再始動する。停電後の自動再始動を避けたい電動機には、常時励磁式（停電で開く）が使われる。', hz: '停電のあいだに機械へ手を入れていると危険。停電したら「切」にしておく手順か、常時励磁式かを確かめる。', seq: q.list };
        }
        if (L.dropped && L.closed < 0.5) { q.add({ t: '常時励磁式は「切」のまま。電動機は回らない', p: 'load' }); return { t: '勝手に再始動しなかった', x: '常時励磁式は停電で開いたので、電気がもどっても電動機は回らない。入れ直すには、安全を確かめてから入の押しボタンを押す。', seq: q.list }; }
        return { t: '母線に電気がもどった', x: L.closed < 0.5 ? '「切」なので電動機は回らない。' : '断路位置なので、主回路に電気は流れない。', seq: q.list };
      } },
      { id: 'plug', g: '前面でさわる', t: function (L) { return L.plug > 0.5 ? '二次プラグを抜く' : '二次プラグを差す'; }, tag: '二次プラグ', part: 'plug', at: [1.34, 1.2, FP + 0.45], do: function (L) {
        if (L.plug > 0.5) { var q = Seq(L); q.add({ t: '二次プラグを抜く', p: 'plug', st: { plug: 0, ccCur: false, stuck: false, tcCur: false }, d: 0.6 }); if (L.closed > 0.5 && E(L)) { q.add({ t: '保持の電流がなくなる', p: 'cc', st: { hold: false } }); opens(q); } return { s: 'warn', t: '電気では、入も切もできなくなった', x: E(L) ? '常時励磁式は、保持の電流が切れて開く。' : L.closed > 0.5 ? 'ラッチ式なので「入」のまま。LS2 も働かないので、ヒューズが溶断すると欠相運転になる。' : '投入コイル・引外しコイル・LS2 の配線が、全部このプラグを通っている。', seq: q.list }; }
        return { t: '二次プラグを差した', x: '端子番号は展開接続図で確かめる。', seq: [{ t: '二次プラグを差す', p: 'plug', st: { plug: 1 }, d: 0.6 }] };
      } },
      { id: 'draw', g: '前面でさわる', t: function (L) { return L.pos > 0.5 ? 'ユニットを押し込む（接続）' : 'ユニットを引き出す（断路）'; }, tag: '引出し', part: 'grip', at: [-1.87, 2.15, FP + 0.4], do: function (L) {
        var out = L.pos < 0.5;
        if (L.closed > 0.5) return { s: 'warn', t: '「切」にしてから', x: 'この模型では、入切表示で「切」を確かめてからでないと出し入れしない。VZ-E で「入」のまま動かせないようにするインタロックの有無と動きは、資料で確かめられていない。取扱説明書の手順に従う。', seq: [] };
        return { t: out ? '断路位置まで引き出した' : '接続位置まで押し込んだ', x: out ? '主回路の接触子は上も下も盤側の導体から抜けた。二次プラグはつながっているので、主回路に電気を流さずに入・切の試験ができる。' : '接触子が盤側の導体をつかんだ。', hz: out ? '盤側の上の導体は充電されたまま（橙色）。奥へ手を入れない。' : '', seq: [{ t: out ? 'ユニットを手前に引き出す' : 'ユニットを奥へ押し込む', p: 'truck', st: { pos: out ? 1 : 0 }, d: 2 }, { t: out ? '上部・下部の接触子が盤側の導体から抜ける' : '上部・下部の接触子が盤側の導体をつかむ', p: 'term' }, { t: 'LS0 が位置を検出する', p: 'ls0' }] };
      } },
      { id: 'fusex', g: '前面でさわる', t: 'ヒューズを3相とも交換する', part: 'fuse', show: function (L) { return !!L.blown; }, do: function (L) {
        if (L.closed > 0.5) return { s: 'warn', t: '「切」にしてから', x: '欠相のまま「入」になっている。先に「切」にして、ユニットを引き出す。', seq: [] };
        if (L.pos < 0.5) return { s: 'warn', t: '引き出してから交換する', x: '接続位置のまま、ヒューズに手を近づけない。上部接触子とヒューズの電源側は充電されている。', seq: [] };
        return { t: 'ヒューズを交換した', x: '溶断していない U・W 相のヒューズも、短絡電流で劣化しているおそれがあるので、3相とも交換を検討する。' + (L.short ? 'まだ負荷側の短絡が残っている。直さずに入れると、また溶断する。' : ''), seq: [{ t: '溶断したヒューズを取り外す', p: 'fuse', st: { blown: '', striker: 0 } }, { t: 'LS2 がもどる', p: 'ls2', st: { lsTrip: false } }] };
      } },
      { id: 'shortf', g: 'わざと故障させる', bad: true, t: function (L) { return L.short ? '短絡を直す' : '負荷側で V–W 間を短絡させる'; }, on: function (L) { return L.short; }, part: 'load', do: function (L) {
        if (L.short) return { t: '短絡を取り除いた', x: L.blown ? 'ヒューズを交換すれば、もう一度投入できる。' : 'もう一度投入できる。', seq: [{ t: '短絡した箇所を直す', p: 'load', st: { short: false } }] };
        if (!(L.closed > 0.5 && live(L)) || L.blown) return { s: 'warn', t: '負荷側が短絡した状態にした', x: 'いまは電流が流れていない。このまま投入すると、どうなるかを試せる。', seq: [{ t: '電動機の端子で V–W 間が短絡する', p: 'load', s: 'warn', st: { short: true } }] };
        var q = Seq(L); q.add({ st: { short: true }, w: 0 }); return blown(q, blow(q));
      } },
      { id: 'ls2f', g: 'わざと故障させる', bad: true, t: function (L) { return L.ls2Bad ? 'LS2 の配線を直す' : 'LS2 の配線を外す'; }, on: function (L) { return L.ls2Bad; }, part: 'ls2', do: function (L) { return L.ls2Bad ? { t: 'LS2 の配線を直した', x: '', seq: [{ t: 'LS2 の配線をつなぎ直す', p: 'ls2', st: { ls2Bad: false } }] } : { s: 'warn', t: '見た目は正常と同じ', x: 'ヒューズが溶断しない限り、何も起きない。このまま「入」にして短絡させると違いが出る。', seq: [{ t: 'LS2 からの配線が外れる', p: 'ls2', s: 'warn', st: { ls2Bad: true } }] }; } },
      { id: 'ls1f', g: 'わざと故障させる', bad: true, t: function (L) { return L.ls1Bad ? 'LS1 を直す' : 'LS1 が開かないようにする'; }, on: function (L) { return L.ls1Bad; }, part: 'ls1', do: function (L) { return L.ls1Bad ? { t: 'LS1 を直した', x: L.ccDead ? '投入コイルは焼損したまま。コイルも交換する。' : '', seq: [{ t: 'LS1 を交換する', p: 'ls1', st: { ls1Bad: false, ccDead: false, heat: 0, cool: true } }] } : { s: 'warn', t: '見た目は正常と同じ', x: '投入したときに違いが出る。', seq: [{ t: 'LS1 の接点が溶着して開かなくなる', p: 'ls1', s: 'warn', st: { ls1Bad: true } }] }; } }
    ],
    tick: function (L, V, dt, busy) {
      var r = false;
      if (V.run && V.closed > 0.5 && live(V)) { V.mr = (V.mr || 0) + dt * (V.blown ? 2 : 7); r = true; }
      if (V.stuck && V.ccCur && !V.ccDead && ctl(V)) { V.heat = L.heat = Math.min(1, (V.heat || 0) + dt / 11); V.tm = (V.tm || 0) + dt; V.cool = L.cool = false; if (V.heat >= 1 && !busy) return { s: 'ng', t: '投入コイルが焼損した', x: '短い時間だけ流す前提の投入コイルに、電流を流し続けた結果。以後は電気で投入できない。焼損までの時間は機種と電圧で違い、ここでは表していない。', hz: '入切表示は「入」で正常に見える。投入のあと、投入コイルの電流が止まったか（LS1 が開いたか）まで確かめる。', seq: [{ t: '投入コイルの巻線が焼けて断線する', p: 'cc', s: 'ng', st: { ccDead: true, ccCur: false, stuck: false }, w: 1.8 }] }; return true; }
      if ((V.heat || 0) > 0 && !(V.stuck && V.ccCur)) { V.heat = L.heat = Math.max(0, V.heat - dt / 6); V.tm = (V.tm || 0) + dt; if (V.heat < 0.02) V.cool = L.cool = true; return true; }
      return r;
    }
  };

  /* ================= 順番に見る ================= */
  var base = Object.assign({}, ops.init);
  var scenarios = [
    { name: '投入（ラッチ式）', steps: [
      { t: '切：電源側は充電されている', x: '主接点は開いていて、上部接触子とヒューズ・真空バルブの固定側までが充電されている（橙色）。', s: 'ok', st: { typ: 'L', closed: 0, run: false, ccCur: false, tcCur: false, pmHold: false, hold: false, blown: '', striker: 0, fault: false, short: false, lsTrip: false } },
      { t: '「入」の指令：投入コイルに電流が流れる', x: '入の押しボタン → LS1 → 投入コイル。固定鉄心と可動鉄心のあいだに磁束ができる。', s: 'ok', st: { ccCur: true, bOn: true } },
      { t: '可動鉄心が吸引され、主接点が閉じる', x: '可動鉄心が固定鉄心に吸い付き、主軸と絶縁操作ロッドが3相の可動接点を押し上げる。引外しばねは押し縮められる。', s: 'ok', st: { closed: 1, run: true } },
      { t: 'LS1 が投入コイルの電流を切り、永久磁石が保持する', x: '投入が終わると LS1 が投入コイルの電流を切る。そのあとは永久磁石の磁束（青い破線）で「入」を保つ。制御電源が切れても「入」のまま。', s: 'ok', st: { ccCur: false, pmHold: true, bOn: false } }
    ] },
    { name: '引外し（ラッチ式）', steps: [
      { t: '入：永久磁石で保持中', x: '負荷電流が流れ、電動機が回っている。', s: 'ok', st: { typ: 'L', closed: 1, run: true, ccCur: false, tcCur: false, pmHold: true, hold: false, blown: '', striker: 0, fault: false, short: false, lsTrip: false } },
      { t: '「切」の指令：引外しコイルに電流が流れる', x: '引外しコイルの磁束が、永久磁石の磁束を打ち消す。保持する力がなくなる。', s: 'warn', st: { tcCur: true, pmHold: false, bOff: true } },
      { t: '引外しばねで開く', x: '引外しばねが可動鉄心を押しもどし、3相の主接点が開く。真空バルブの中で負荷電流が切れる。', s: 'ok', st: { closed: 0, run: false, tcCur: false, bOff: false } }
    ] },
    { name: '常時励磁式との違い', steps: [
      { t: '常時励磁式（E）は、コイルの電流で「入」を保つ', x: '入ったあとも、コイルに電流を流し続けて保持する（保持の回路の細部は展開接続図で確かめる）。ラッチ式（L）は永久磁石で保つ。', s: 'ok', st: { typ: 'E', closed: 1, run: true, hold: true, pmHold: false, ccCur: false, tcCur: false, blown: '', striker: 0, fault: false, short: false, lsTrip: false, bus: true } },
      { t: '停電すると、常時励磁式は開く', x: '母線が停電して制御電源も切れると、保持の電流がなくなり、引外しばねで開く。ラッチ式なら開かない。何ms以上の停電で開くかの条件は、手元の機種の取扱説明書で確かめる（旧版の記録ではカタログに16msとある）。', s: 'warn', st: { bus: false, hold: false, closed: 0, run: false } },
      { t: '電気がもどっても、勝手に再始動しない', x: '常時励磁式は「切」のままなので、入の押しボタンを押すまで電動機は回らない。ラッチ式は「入」のままなので、電気がもどった瞬間に再始動する。停電後の自動再始動を避けたい電動機には常時励磁式、停電しても入れておきたい回路にはラッチ式、と使い分ける。', s: 'ok', st: { bus: true } }
    ] },
    { name: 'ヒューズ溶断（2相短絡）', steps: [
      { t: '負荷側の V–W 間で短絡', x: '短絡電流（赤い粒）が V 相と W 相を流れる。接触器は負荷電流の開閉用で、短絡電流は電力ヒューズが切る。', s: 'ng', st: { typ: 'L', closed: 1, run: true, pmHold: true, hold: false, short: true, fault: true, blown: '', striker: 0, ccCur: false, tcCur: false, lsTrip: false, bus: true } },
      { t: '2相（または3相）の短絡で、V相のヒューズが先に溶断した', x: 'V相のヒューズが限流して短絡電流を切る。U相・W相はまだつながっていて、電動機は2相だけで回り続ける（欠相）。W相のヒューズも溶断することがある。', s: 'ng', st: { blown: 'V', fault: false, striker: 1 } },
      { t: '溶断検出（LS2）で接触器が3相とも開く', x: 'ストライカが溶断検出の横棒を押して LS2 が動き、引外しコイルに電流が流れて3相とも開く。欠相運転を防ぐ。制御電源がないと、ここで開けない。', s: 'warn', st: { lsTrip: true, tcCur: true, pmHold: false, closed: 0, run: false }, hz: '溶断したヒューズは3相とも交換を検討し、原因を調べてから投入する（手順はメーカーの取扱説明書に従う）。' }
    ] }
  ];
  function stateList(st) { return [['方式', st.typ === 'E' ? '常時励磁式' : 'ラッチ式', false], ['主接点', st.closed > 0.5 ? '入' : '切', false], ['投入コイル', st.ccCur ? '電流あり' : st.hold ? '保持の電流' : 'なし', false], ['引外しコイル', st.tcCur ? '電流あり' : 'なし', false], ['保持', st.closed > 0.5 ? (st.pmHold ? '永久磁石' : st.hold ? 'コイルの電流' : 'なし') : '—', false], ['V相ヒューズ', st.blown ? '溶断' : '健全', !!st.blown], ['制御電源', st.bus === false || st.power === false ? '切' : '入', st.bus === false]]; }
  function svgUpdate(svg, st) {
    var q = function (id) { return svg.querySelector('#' + id); }, c = st.closed > 0.5, pw = ctl(st);
    PHS.forEach(function (ph, i) { var x = 70 + i * 60, s = q('vs-sw-' + ph); if (s) s.setAttribute('d', c ? 'M' + x + ' 104 V136' : 'M' + x + ' 136 L' + (x - 16) + ' 108'); var b = q('vs-blow-' + ph); if (b) b.style.display = st.blown === ph ? '' : 'none'; });
    var on = q('vs-pbon'); if (on) on.setAttribute('d', st.bOn ? 'M60 236 H92' : 'M60 236 l28 -14'); var of = q('vs-pboff'); if (of) of.setAttribute('d', st.bOff ? 'M60 300 H92' : 'M60 300 l28 -14');
    var l1 = q('vs-ls1'); if (l1) l1.setAttribute('d', !c || st.ls1Bad ? 'M130 236 H162' : 'M130 236 l28 -14');
    var l2 = q('vs-ls2'); if (l2) l2.setAttribute('d', st.lsTrip && !st.ls2Bad ? 'M130 330 H162' : 'M130 330 l28 -14');
    var fc = q('vs-cflow'); if (fc) { fc.style.display = (st.ccCur || st.hold) && pw ? '' : 'none'; fc.setAttribute('stroke', st.stuck ? '#e24b4a' : '#f2b233'); }
    var ft = q('vs-tflow'); if (ft) ft.style.display = st.tcCur && pw ? '' : 'none';
    var ty = q('vs-typ'); if (ty) ty.textContent = st.typ === 'E' ? '常時励磁式：入ったあともコイルに電流を流して保つ（下の引外し回路はラッチ式のもの）' : 'ラッチ式：入ったあとは永久磁石で保つ';
    var p = q('vs-pwr'); if (p) p.textContent = pw ? '' : '制御電源なし';
  }
  var MODEL = {
    title: '真空電磁接触器 VCS', parts: parts,
    partOrder: ['face', 'indicator', 'counter', 'plate', 'grip', 'plug', 'trip', 'truck', 'ls0', 'barrier', 'fuse', 'fholder', 'ls2', 'term', 'terml', 'frame', 'bar', 'vi', 'fixc', 'movc', 'flex', 'rod', 'shaft', 'mech', 'fixcore', 'arm', 'cc', 'pm', 'tc', 'spring', 'ls1', 'aux', 'cradle', 'bus', 'load', 'cmd', 'dc'],
    initial: base, build: build, tint: tint, labels: labels, explode: explode, ops: ops, scenarios: scenarios, stateList: stateList, svg: '#vcsWire', svgUpdate: svgUpdate,
    view: { yaw: -0.7, pitch: 0.25 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.06 }, side: { label: '横', yaw: -1.57, pitch: 0.06 }, back: { label: '後ろ', yaw: 2.6, pitch: 0.2 }, mag: { label: '電磁石', yaw: -0.45, pitch: 0.2, zoom: 2.6, target: [0, 0.95, 0.7], mode: 'int' }, fuse: { label: 'ヒューズとLS2', yaw: -0.55, pitch: 0.45, zoom: 1.9, target: [0, 4.6, -0.6], mode: 'int' }, vi: { label: '真空バルブの断面', yaw: -1.45, pitch: 0.1, zoom: 3.2, target: [1.2, 2.7, -0.45], mode: 'int', cut: true } },
    modeView: { op: { yaw: -0.85, pitch: 0.22 }, exp: { yaw: -0.9, pitch: 0.24 } },
    banner: { ext: ['参考：三菱電機 VZ-E コンビネーション 200A', '外形とヒューズ・接触子の位置は外形図（Figure 3.2）に合わせた'], int: ['!電磁石・ばね・主軸・真空バルブの中は模式（動く順番はカタログの説明どおり）'], op: ['!形と時間は模式・制御電源は同じ母線から取る場合', '電流の大きさは表さない'], wire: [] }
  };
  if (typeof window !== 'undefined') { window.HV_MODELS = window.HV_MODELS || {}; window.HV_MODELS.vcs = MODEL; }
  if (typeof module !== 'undefined' && module.exports) module.exports = MODEL;
})();
