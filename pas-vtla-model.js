/* VT・LA内蔵GR付PAS（参考：戸上電機 KLT-PA-D2N11LT ほか）
   資料で確かめたこと：VT・LAは開閉器の負荷側に内蔵、VT 6600/105V 25VA・22/60kV、LA 8.4kV 2500A ZnOギャップレス、
   Z2は開閉器内で外箱に接続、Vc端子は接地しない、制御線11心、P2は接地相側、LA内蔵形はA種接地が必須、
   一相ごとの耐電圧試験はVTが焼損するので行わない、LA内蔵形はAC12kV以上・DC17kV以上をかけない。
   取扱説明書（KLT-PA形 過電流ロック形高圧気中負荷開閉器）p.18「方向性 VT・LA内蔵形 接続図」で確かめたこと：
   電源側から ZCT → 主接点 → OCR（過電流ロックリレー、外側2相）→ ZPD（3相）→ VT → LA → 負荷側 の順。
   VT の一次は3本のうち外側の2本のあいだ、二次の片側（P2）は開閉器内で E へ。LA は各相と E のあいだに1つずつ。
   内部構造図は公開されておらず、部品の形と置き場所は模式。 */
(function () {
  'use strict';
  var PH = { U: -0.35, V: 0, W: 0.35 }, PHS = ['U', 'V', 'W'], YC = 0.6;
  var STEEL = 0x8c939a, CU = 0xc9874a;
  var parts = {
    tank: { name: '外箱（ケース）', role: '開閉器の部品を収める鋼板の箱。A種接地する。開閉器の中で Z2 端子が外箱につながっている。', touch: 'A種接地がつながっているので、LA の電流を大地へ逃がせる。', trouble: '接地が外れると、雷から守れない。', links: ['gnd', 'ctrl'], ev: 'doc', note: '接地・Z2 は戸上電機の製品ページ・取扱説明書 p.22付近。箱の形・寸法比は外形図と未照合。' },
    bsrc: { name: '電源側ブッシング・リード', role: '引込線（配電線側）とつながるところ。試験の前に、引込線とつながっていないことを確かめる。PAS を「入」にすると、ここまで充電される。', touch: '「切」にしても、こちら側は充電されたまま。', trouble: '切ったあと無電圧だと思って触れると感電する。', links: ['contact'], ev: 'doc', note: '「ブッシング」「電源側表示」は取扱説明書の各部の名称。本数・向きは未照合。' },
    bload: { name: '負荷側ブッシング・リード', role: '構内側（立上りケーブル）とつながるところ。VT・LA はこの負荷側に内蔵されている。', touch: '「切」にすると、こちら側は電源から離れる。', trouble: '切っても、ケーブルに残った電荷や、発電機などからの逆の電気に注意。検電・放電・接地をする。', links: ['vt', 'la', 'zct', 'clip'], ev: 'doc', note: '負荷側に VT・LA 内蔵は製品ページ。形・向きは未照合。' },
    contact: { name: '主接点（模式）', role: '3相を同時に開閉する接点。消弧媒体は気中。', touch: '負荷電流は切れるが、短絡電流は切れない。', trouble: '短絡電流を切ろうとすると、アークが消えずにこわれる。', links: ['bsrc', 'zct', 'mech'], ev: 'unk', note: '消弧媒体（気中）は取扱説明書の表示。接点の形・位置は資料がなく模式。' },
    zct: { name: 'ZCT（主接点より電源側）', role: '3相の導体をまとめて通し、地絡のときの零相電流を検出して SOG 制御装置へ送る（Z1・Z2）。', touch: '地絡すると、3相の合計が0でなくなり、出力が出る。', trouble: '信号線が切れると地絡を検出できない。', links: ['contact', 'ctrl'], ev: 'doc', note: '主接点より電源側にあることは、取扱説明書 p.18 の接続図（電源側 → ZCT → 主接点の順）。箱の中での置き場所と形は模式。' },
    ocr: { name: 'OCR（過電流ロックリレー）', role: '外側の2相の電流を見張り、短絡のような大きな電流が流れているあいだは、開閉器が開かないように SOG 制御装置へ知らせる。', touch: '大電流を検出すると「ロック」をかける。負荷開閉器は短絡電流を切れないので、開いてはいけない。', trouble: 'ロックが効かないと、短絡電流を切ろうとして開閉器がこわれるおそれ。', links: ['contact', 'ctrl'], ev: 'doc', note: '外側2相・主接点と ZPD のあいだにあることは、取扱説明書 p.18 の接続図。形と置き場所は模式。' },
    zpd: { name: 'ZPD（零相電圧検出）', role: '3相それぞれにつながり、地絡のときの零相電圧を取り出す（Y1 など）。零相電流と向きを比べて、構内の地絡か、よその地絡かを見分ける。', touch: '地絡すると零相電圧が出る。', trouble: '信号が来ないと、方向性の判定ができない。', links: ['zct', 'ctrl', 'bload'], ev: 'doc', note: '3相・OCR と VT のあいだにあることは、取扱説明書 p.18 の接続図。形と置き場所は模式。' },
    vt: { name: '内蔵 VT（U–W 間）', role: '負荷側の U 相と W 相のあいだにつながる、SOG 制御装置の電源用の変圧器（6600/105V・25VA）。U か W を柱の上でつかみ忘れると焼損のおそれ。V はつながっていない。', touch: '「入」のときだけ電圧がかかる。「切」にすると SOG 制御装置の電源もなくなる。', trouble: '焼損すると SOG が働かず、構内の事故が外へ波及する。', links: ['bload', 'ctrl'], ev: 'doc', note: '負荷側・定格は戸上電機の製品ページ。取扱説明書 p.18 の接続図でも、VT の一次は3本並んだ線の外側2本のあいだにつながり、二次の片側（P2）は開閉器の中で E につながる。利用者が分解した PAS の写真（一次 2 本が 3 本並びの両端につながる）とも合う。VT の形と置き場所は模式。' },
    la: { name: '内蔵 LA（模式）', role: '雷の過電圧を大地へ逃がす避雷器（8.4kV・2500A・ZnO ギャップレス）。耐圧試験では切り離せないので、交流 10,350V でかけられる範囲で試験する。', touch: 'ふだんは電流をほとんど流さず、雷の過電圧のときだけ大地へ流す。', trouble: '劣化して漏れ電流が増えると、地絡になる。', links: ['bload', 'gnd'], ev: 'doc', note: '定格は製品ページ。各相と大地（E）のあいだに1つずつ、主接点より負荷側につながることは、取扱説明書 p.18 の接続図。形と置き場所は模式。' },
    mech: { name: '操作ハンドル・入切表示', role: '操作ひもでハンドルを引いて入・切する。入切は表示で確かめる。トリップコイルで引外されると「切」になる。', touch: 'ひもを引くとハンドルが回り、3相いっしょに入・切する。', trouble: 'さびて固くなると、手でも電気でも動きにくくなる。', links: ['contact', 'tc'], ev: 'doc', note: '「操作ハンドル」「入切表示」は取扱説明書の各部の名称。位置・形は未照合。' },
    tc: { name: 'トリップコイル（模式）', role: 'SOG 制御装置の指令で励磁され、開閉器を引き外す。', touch: '電流が流れると、掛け金を外して「切」にする。', trouble: '断線すると、SOG が指令を出しても開かない。', links: ['mech', 'ctrl'], ev: 'unk', note: '取扱説明書の接続図に TC の記号がある。位置・形は模式。' },
    ctrl: { name: '制御線（SOG 制御装置へ）', role: '方向性は 11 心（Z1・Z2・Y1 の3心シールド）。P1・P2 は VT の二次（P2 は接地相側）。Vc は緑色だが接地箇所ではなく、接地すると VT が焼損する。', trouble: '被覆が傷んで水が入ると、誤動作や不動作の原因になる。', links: ['vt', 'zct', 'tc'], ev: 'doc', note: '製品ページ・取扱説明書。耐電圧試験のときの処置は、その機種の取扱説明書に従う。' },
    gnd: { name: '接地', role: '外箱の A 種接地。LA 内蔵形は接地しないと雷から守れない。試験では試験器の E 端子・ケーブルの遮へい層も同じ接地へ。', trouble: '外れると、LA が動いても電流の逃げ道がない。', links: ['tank', 'la'], ev: 'doc', note: '取扱説明書 p.22付近。' },
    sog: { name: 'SOG 制御装置（柱の下のほう）', role: '地絡なら、すぐに開閉器を引き外す（GR 動作）。短絡なら、いったんロックして、変電所の遮断器が切れて電圧がなくなってから引き外す（SO 動作）。', touch: '動作すると、GR・SO のどちらかを表示する。', trouble: '電源がないと、どちらも働かない。', links: ['ctrl', 'vt', 'tc'], ev: 'doc', note: 'Storage Over current Ground の略。電源を内蔵 VT からもらうことは製品ページ。GR・SO の表示が出ること、短絡点投入では SO 動作をしないこと、動作後は「切」側へ引いてリセットすることは取扱説明書（p.1・p.4・p.23）。箱の形・表示の配置は模式。' },
    rope: { name: '操作ひも', role: '地上から引いて、開閉器を入・切する。', touch: '「切」（緑）を引くと3相いっしょに開く。SOG が動作したあとのリセットも「切」。', trouble: '紫外線で弱って切れるので、早めに替える（取扱説明書 p.1）。', links: ['mech'], ev: 'doc', note: '「切」が緑、「入」が赤（取扱説明書 p.11 の付属品）。ひもの配置は模式。' },
    pole: { name: '引込柱・腕金', role: 'PAS をつる柱。電力会社の配電線と、構内の設備の境目になることが多い。', links: ['tank', 'sog'], ev: 'simp', note: '場面の説明用。' },
    sub: { name: '配電用変電所の遮断器', role: '配電線の根元の遮断器。短絡や地絡が続くと切れ、少したって自動でもう一度入る（再閉路）。', links: ['near'], ev: 'simp', note: '場面の説明用。再閉路までの時間は約1分が例。' },
    near: { name: '近所の家・工場', role: '同じ配電線から電気をもらっている、ほかの設備。', trouble: '構内の事故が切り離せないと、ここまで停電する（波及事故）。', links: ['sub'], ev: 'simp', note: '場面の説明用。' },
    cubi: { name: '構内の設備（キュービクル）', role: 'PAS の負荷側にある自分の設備。', links: ['cable'], ev: 'simp', note: '場面の説明用。' },
    clip: { name: '短絡クリップ（4口）', role: '柱の上で PAS の負荷側 U・V・W とケーブル1心をつかむ。キュービクル側でも3心を三線短絡する。こうして9つの点を同じ電位にする。', links: ['bload', 'cable', 'tester'], ev: 'simp', note: 'このサイトの日誌で整理した現場の形。実際の結線は作業責任者の指示に従う。' },
    cable: { name: '立上りケーブル', role: '3心それぞれ、芯線と遮へい層（接地）のあいだの絶縁体が試される。充電電流の大部分はここの静電容量へ流れる。', touch: '絶縁が弱ると、ここで地絡することが多い。', trouble: '水トリーなどで絶縁破壊すると地絡になる。', links: ['clip', 'tester'], ev: 'simp', note: '一般的な CV ケーブルの説明。長さ・形は簡略化。' },
    tester: { name: '耐圧試験器', role: 'キュービクル側の三線短絡に試験電圧をかける。E 端子は接地。', links: ['clip', 'gnd'], ev: 'simp', note: '試験電圧は 6,600V 系で交流 10,350V。' }
  };
  var SRCEND = {}, LUGP = {}, TOPLUG = {}, BOTLUG = {}, CORE = {};
  var CX = 2.55, TOPY = -0.75, BOTY = -2.05, CZ = { U: -0.25, V: 0, W: 0.25 };
  var PC = [2.3, -0.45, 0.72], CC = [2.95, -2.45, 0.45], TS = [1.75, -2.55, 1.05], GP = [0.95, -2.67, 1.0];
  PHS.forEach(function (ph) {
    var z = PH[ph];
    SRCEND[ph] = [-2.3, 1.0, z * 1.2]; LUGP[ph] = [1.95, -0.29, z];
    TOPLUG[ph] = [CX, TOPY + 0.1, CZ[ph]]; BOTLUG[ph] = [CX, BOTY - 0.1, CZ[ph]];
    CORE[ph] = [[CX, TOPY - 0.23, CZ[ph]], [CX, -1.1, CZ[ph] * 0.6], [CX, -1.25, CZ[ph] * 0.15], [CX, -1.55, CZ[ph] * 0.15], [CX, -1.72, CZ[ph] * 0.6], [CX, BOTY + 0.23, CZ[ph]]];
  });
  var VTPH = ['U', 'W'];   /* 取扱説明書 p.18 の接続図（外側の2本のあいだ）と実機写真による */

  function Q(part, mat, x) { var o = { part: part, mat: mat }; for (var k in x || {}) o[k] = x[k]; return o; }
  /* ---------- 運転中の場面（自由にいじる） ---------- */
  var SOG = [0.35, -2.25, -0.62], SUB = [-4.1, 1.55, 0], CUB = [2.2, -3.55, 0], NB = [-4.1, -1.2, 0];
  function scene(G, st, k, ha) {
    var live = st.pw, on = k > 0.5, ld = live && on, c = function (s) { return s ? 'hot' : 'cold'; };
    G.fix('pscene', function (g) {
      g.lathe([[0, -4.3], [0.24, -4.3], [0.19, 2.6], [0, 2.6]], 0.1, 0, -1.15, 0xaeb3b2, Q('pole', 'ceramic'), { seg: 32 }); [-0.9, 0.9].forEach(function (x) { g.rod([x, 1.2, 0], [x, 1.62, -0.05], 0.03, 0x8c939a, Q('pole', 'zinc')); }); g.box(2.4, 0.1, 0.1, 0, 1.66, -0.05, 0x8c939a, Q('pole', 'zinc'), 0.01); g.box(0.1, 0.1, 1.1, 0.1, 1.66, -0.55, 0x8c939a, Q('pole', 'zinc'), 0.01); g.rod([0.1, 1.62, -0.1], [0.1, 0.9, -0.95], 0.035, 0x8c939a, Q('pole', 'zinc'));
      g.box(7.6, 0.05, 2.7, -0.8, -4.32, -0.2, 0x8a6a4a, Q('pole', 'paper', { nolabel: true }), 0.02);
      g.box(0.8, 1.0, 0.4, SOG[0], SOG[1], SOG[2], 0xc9cfd0, Q('sog', 'paint'), 0.04); g.decal(0.7, 0.16, SOG[0], SOG[1] + 0.38, SOG[2] + 0.203, { t: 'SOG制御装置', fg: '#1a2a3a', px: 90, fs: 0.9 }, Q('sog'));
      g.tube([[0.8, -0.1, -0.42], [0.8, -0.6, -0.5], [0.5, -1.2, -0.6], [SOG[0], SOG[1] + 0.5, SOG[2]]], 0.045, 0x24282c, Q('ctrl', 'rubber'), { sides: 12 });
      g.tube([[2.2, -1.5, 0], [2.2, -2.4, 0], [2.2, -3.2, 0]], 0.11, 0x24282c, Q('cable', 'rubber'), { sides: 16 }); g.lathe([[0.05, 0.14], [0.17, 0.06], [0.17, -0.1], [0.11, -0.16], [0, -0.16]], 2.2, -1.36, 0, 0x55595e, Q('cable', 'epoxy'), { seg: 24, ds: true });
    });
    if (!st.nogn) G.tube([[1.2, 0.12, 0.66], [1.15, -0.8, 0.5], [0.95, -2.6, -0.3], [0.95, -4.2, -0.4]], 0.03, 0x3b8a2b, Q('gnd', 'cable'), { sides: 8 }); else G.tube([[1.2, 0.12, 0.66], [1.2, -0.3, 0.7], [1.3, -0.5, 0.8]], 0.03, 0x3b8a2b, Q('gnd', 'cable'), { sides: 8 });
    G.box(0.3, 0.05, 0.3, 0.95, -4.27, -0.4, 0x3b8a2b, Q('gnd', 'cable'));
    /* 操作ひも */
    [-1, 1].forEach(function (s) { var a = 0.4 - ha, hx = -0.95 + s * 0.33 * Math.cos(a), hy = 0.3 + s * 0.33 * Math.sin(a); G.tube([[hx, hy, 0.72], [hx, -0.8, 0.72], [-0.95 + s * 0.3, -2.3 + s * 0.12 * Math.sin(a), 0.6]], 0.016, 0xe8e4d6, Q('rope', 'cable'), { sides: 6 }); G.tagbox(0.36, 0.24, 0.12, -0.95 + s * 0.3, -2.45 + s * 0.12 * Math.sin(a), 0.6, [s > 0 ? '切' : '入'], 'rope', s > 0 ? 0x9fd3b0 : 0xe8a498); });
    /* 電源側の線・負荷側の線 */
    PHS.forEach(function (ph) { var z = PH[ph], tc = [2.2 + (ph === 'V' ? 0 : ph === 'U' ? -0.12 : 0.12), -0.95, z * 0.7];
      G.fix('pline' + ph, function (g) { g.tube([SRCEND[ph], [-2.9, 1.35, z * 1.4], [SUB[0] + 0.5, SUB[1] + 0.05, z * 1.6]], 0.035, CU, Q('bsrc', 'cu', { cond: ph, side: 'src' }), { sides: 8 }); g.tube([[1.95, -0.29, z], [2.0, -0.45, z * 0.95], [tc[0], -0.75, z * 0.8]], 0.035, CU, Q('bload', 'cu', { cond: ph, side: 'load' }), { sides: 8 }); g.tube([[tc[0], -0.72, z * 0.8], [tc[0], -1.0, z * 0.6], [2.2 + (tc[0] - 2.2) * 0.4, -1.25, z * 0.2]], 0.055, 0x7a3f2c, Q('cable', 'epoxy', { cond: ph, side: 'load' }), { sides: 10 }); });
    });
    G.tagbox(1.05, 0.8, 0.9, SUB[0] - 0.1, SUB[1], SUB[2], ['変電所', st.sub ? '遮断器 入' : '遮断器 切'], 'sub', st.sub ? 0xe8b0a0 : 0xa8cdb4); G.tagbox(1.25, 0.7, 0.7, CUB[0], CUB[1], CUB[2], ['構内の設備', ld && !st.sc ? '受電中' : '停電'], 'cubi', ld && !st.sc ? 0xf0d9a8 : 0xb8c0c4); G.tagbox(1.05, 0.7, 0.7, NB[0], NB[1], NB[2], ['近所の家・工場', live ? '受電中' : '停電'], 'near', live ? 0xf0d9a8 : 0xb8c0c4);
    G.tube([[NB[0], NB[1] + 0.35, 0], [NB[0], 0.2, 0], [-3.6, 1.0, 0], [-3.4, 1.5, 0]], 0.03, CU, Q('near', 'cu', { cond: 'U', side: 'src', nolabel: true }), { sides: 8 });
    /* SOG の表示 */
    var pwr = ld && !st.nop, bz = SOG[2] + 0.204; G.cyl(0.035, 0.02, SOG[0] - 0.22, SOG[1] + 0.16, bz, pwr ? 0x59d27a : 0x4a5a50, 'z', Q('sog', pwr ? 'glow' : 'plastic', { emit: 1.5 })); G.decal(0.34, 0.1, SOG[0] + 0.05, SOG[1] + 0.16, bz, { t: pwr ? '電源 あり' : '電源 なし', fg: '#1a2a3a', px: 80, fs: 0.9 }, Q('sog'));
    G.box(0.62, 0.34, 0.01, SOG[0], SOG[1] - 0.16, bz, st.tgt ? 0xfff0dc : 0xeef2f2, Q('sog', 'plastic'), 0.004); G.decal(0.58, 0.3, SOG[0], SOG[1] - 0.16, bz + 0.008, { t: st.tgt === 'GR' ? 'GR 動作' : st.tgt === 'SO' ? 'SO 動作' : st.lock ? 'ロック中' : '表示なし', fg: st.tgt ? '#b3271a' : st.lock ? '#9a5a00' : '#6a7a80', px: 90, fs: 0.42 }, Q('sog'));
    /* 事故点 */
    var fp = [2.35, -2.3, 0.05]; if (st.gf && ld) G.tube([fp, [2.7, -2.8, 0.2], [2.55, -3.3, 0.35], [2.9, -3.9, 0.4], [2.8, -4.28, 0.4]], 0.035, 0xb38cff, Q('cable', 'arc', { nopick: true }), { n: 4, sides: 6 }); else if (st.gf) G.cyl(0.13, 0.12, 2.24, -2.3, 0, 0x5a2a20, 'y', Q('cable', 'paper', { nopick: true }));
    if (st.sc && ld) [['U', 'V'], ['V', 'W']].forEach(function (q) { var z0 = PH[q[0]] * 0.8, z1 = PH[q[1]] * 0.8, x0 = 2.2 + (q[0] === 'U' ? -0.12 : 0), x1 = 2.2 + (q[1] === 'W' ? 0.12 : 0); G.tube([[x0, -0.72, z0], [x0 + 0.12, -0.66, z0 * 0.6 + z1 * 0.4], [x1 - 0.04, -0.6, z0 * 0.4 + z1 * 0.6], [x1, -0.72, z1]], 0.04, 0xb38cff, Q('cable', 'arc', { nopick: true }), { n: 4, sides: 6 }); });
    /* 電流 */
    PHS.forEach(function (ph) { var z = PH[ph], tx = 2.2 + (ph === 'V' ? 0 : ph === 'U' ? -0.12 : 0.12), a = [[SUB[0] + 0.5, SUB[1] + 0.05, z * 1.6], [-2.9, 1.35, z * 1.4], SRCEND[ph], [-1.79, YC, z], [0.4, YC, z], [1.79, YC, z], [1.95, 0.2, z], [1.95, -0.29, z], [tx, -0.75, z * 0.8]], b = a.concat([[2.2, -1.35, 0], [2.2, -3.2, 0]]);
      if (ld && st.sc) G.flow(a, { col: 'bad', speed: 1.4 }); else if (ld && !st.gf) G.flow(b, { speed: 0.4 }); else if (ld && st.gf) G.flow(ph === 'V' ? a.concat([[2.2, -1.35, 0], fp, [2.55, -3.3, 0.35], [2.8, -4.28, 0.4]]) : b, { col: ph === 'V' ? 'bad' : 'cur', speed: ph === 'V' ? 0.8 : 0.4 });
      if (st.surge) G.flow([[SUB[0] + 0.5, SUB[1] + 0.05, z * 1.6], [-2.9, 1.35, z * 1.4], SRCEND[ph], [-1.79, YC, z], [1.2, YC, z], [1.2, 0.46, z], [1.2, 0.18, z]], { col: 'bad', speed: 2.4, n: 14 }); });
    if (live) G.flow([[-3.4, 1.5, 0], [-3.6, 1.0, 0], [NB[0], 0.2, 0], [NB[0], NB[1] + 0.35, 0]], { speed: 0.4 });
    if (st.surge) { if (!st.nogn) G.flow([[1.2, 0.17, 0], [1.2, 0.17, 0.44], [1.2, 0.12, 0.66], [1.15, -0.8, 0.5], [0.95, -2.6, -0.3], [0.95, -4.2, -0.4]], { col: 'bad', speed: 2.4, n: 14 }); else PHS.forEach(function (ph) { G.tube([[-0.2, YC, PH[ph]], [-0.1, 0.4, PH[ph] + 0.04], [-0.22, 0.25, PH[ph] - 0.03], [-0.12, 0.04, PH[ph]]], 0.03, 0xb38cff, Q('contact', 'arc', { nopick: true, layer: 'int' }), { n: 4, sides: 6 }); }); G.tube([[SUB[0] + 1.6, 3.3, -0.3], [SUB[0] + 1.9, 2.7, -0.2], [SUB[0] + 1.6, 2.2, -0.3], [SUB[0] + 1.85, 1.35, -0.45]], 0.05, 0xd9c0ff, Q('bsrc', 'arc', { nopick: true }), { n: 4, sides: 6 }); }
    if (st.sig) G.flow([[0.8, -0.1, -0.42], [0.8, -0.6, -0.5], [0.5, -1.2, -0.6], [SOG[0], SOG[1] + 0.5, SOG[2]]], { speed: 0.8, m: { part: 'ctrl' } }); if (st.tcCur) G.flow([[SOG[0], SOG[1] + 0.5, SOG[2]], [0.5, -1.2, -0.6], [0.8, -0.6, -0.5], [0.8, 0.0, -0.42], [-0.2, 0.2, -0.1], [-0.72, 0.28, 0.34]], { col: 'bad', speed: 0.9, m: { part: 'tc', layer: 'int' } });
  }
  function build(G, st, mode) {
    var S = { layer: 'int' };
    var k = st.k == null ? (st.on ? 1 : 0) : st.k, on = k > 0.5, sf = mode === 'ext' ? null : S;
    G.fix('pas', function (g) {
      var T = Q('tank', 'paint', { shell: true, shellAlpha: 0.1, solid: true });
      /* 箱・ふた・つり金具 */
      g.can(2.8, 1.0, 1.2, 0.03, 0, 0.5, 0, STEEL, T, 0.08); g.box(2.96, 0.05, 1.36, 0, 1.0, 0, 0x7b8289, T, 0.03); g.box(2.7, 0.05, 1.1, 0, 1.045, 0, 0x7b8289, T, 0.03); [-1.3, -0.65, 0, 0.65, 1.3].forEach(function (x) { [-0.655, 0.655].forEach(function (z) { g.bolt(0.028, 0.04, x, 1.025, z, 'y', Q('tank', 'silver')); }); });
      [-0.9, 0.9].forEach(function (x) { g.plate([[-0.16, 0], [0.16, 0], [0.1, 0.24], [-0.1, 0.24]], [{ c: [0, 0.15], r: 0.045 }], 0.04, x, 1.06, 0, 0x6b7075, Q('tank', 'zinc'), { axis: 'x' }); g.box(0.24, 0.03, 0.42, x, 1.075, 0, 0x6b7075, Q('tank', 'zinc'), 0.01); });
      [-1.05, 0, 1.05].forEach(function (x) { g.box(0.05, 0.8, 0.03, x, 0.46, -0.61, 0x7b8289, Q('tank', 'paint', { layer: 'ext-only' }), 0.01); });
      g.box(0.62, 0.36, 0.012, 0.3, 0.6, 0.606, 0xc9cacc, Q('tank', 'silver', { layer: 'ext-only' }), 0.006);
      g.decal(0.59, 0.33, 0.3, 0.6, 0.6135, { id: 'pasnp', px: 330, bg: '#e6e8e6', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.17 + 'px ' + F; x.fillText('高圧気中負荷開閉器', w / 2, h * 0.16, w * 0.94); x.font = '600 ' + h * 0.14 + 'px ' + F; ['VT・LA内蔵　方向性', '過電流ロック形', '（学習用の模型）'].forEach(function (t, i) { x.fillText(t, w / 2, h * (0.42 + i * 0.2), w * 0.92); }); } }, { part: 'tank', layer: 'ext-only' });
      [['電源側', -1.0, 0.85], ['負荷側', 1.0, 0.85]].forEach(function (q) { g.decal(0.42, 0.14, q[1], q[2], 0.6135, { t: q[0], fg: '#ffffff', px: 90, fs: 0.95 }, Q('tank', null, { layer: 'ext-only' })); });
      g.box(0.16, 0.16, 0.02, 1.2, 0.14, 0.61, 0xc9cacc, Q('gnd', 'silver')); g.bolt(0.04, 0.1, 1.2, 0.14, 0.62, 'z', Q('gnd', 'silver'));
      /* ブッシングとリード */
      PHS.forEach(function (ph) { var z = PH[ph]; [[-1, 'bsrc', 'src'], [1, 'bload', 'load']].forEach(function (sd) { var s = sd[0], c = { cond: ph, side: sd[2] };
        g.lathe([[0, 0], [0.14, 0], [0.14, 0.04], [0.11, 0.07], [0, 0.07]].map(function (p) { return [p[0], s * p[1]]; }), s * 1.4, YC, z, 0x55626a, Q(sd[1], 'epoxy'), { axis: 'x', seg: 28, ds: true });
        g.ins(0.075, 0.125, 0.34, 4, s * 1.62, YC, z, 0x6b5148, Q(sd[1], 'epoxy', { ds: true }), { axis: 'x', r2: 0.1, tip: 0.012 }); });
        g.tube([[-1.76, YC, z], [-1.95, YC + 0.02, z], [-2.12, 0.78, z * 1.08], SRCEND[ph]], 0.042, 0x24282c, Q('bsrc', 'rubber', { cond: ph, side: 'src' }), { sides: 12 });
        g.tube([[1.76, YC, z], [1.9, 0.52, z], [1.95, 0.2, z], [1.95, -0.17, z]], 0.042, 0x24282c, Q('bload', 'rubber', { cond: ph, side: 'load' }), { sides: 12 });
        g.plate({ b: [1.95, -0.23, 0.07, 0.14, 0.02] }, [{ c: [1.95, -0.255], r: 0.018 }], 0.025, 0, 0, z, 0xc9cacc, Q('bload', 'silver', { cond: ph, side: 'load' })); });
      /* 制御線の引出口 */
      g.lathe([[0, 0], [0.09, 0], [0.09, -0.06], [0.06, -0.12], [0, -0.12]], 0.8, 0.0, -0.42, 0x2a2e33, Q('ctrl', 'plastic'), { seg: 24, ds: true });
      if (!st.scene) g.tube([[0.8, -0.08, -0.42], [0.78, -0.4, -0.55], [0.5, -0.9, -0.85], [0.0, -1.3, -1.05]], 0.045, 0x24282c, Q('ctrl', 'rubber'), { sides: 12 });
      /* 操作機構の軸受と表示窓 */
      g.lathe([[0, 0], [0.13, 0], [0.13, 0.05], [0.07, 0.07], [0, 0.07]], -0.95, 0.35, 0.6, 0x5f6266, Q('mech', 'zinc'), { axis: 'z', seg: 28 });
      /* ---- 内部（模式）：部品の形・位置は実機と異なる ---- */
      PHS.forEach(function (ph) { var z = PH[ph], C1 = Q('contact', 'cu', { layer: 'int', cond: ph, side: 'src' }), C2 = Q('contact', 'cu', { layer: 'int', cond: ph, side: 'load' });
        g.box(0.98, 0.05, 0.06, -0.89, YC, z, CU, C1, 0.006); g.box(1.2, 0.05, 0.06, 0.8, YC, z, CU, C2, 0.006);
        [-0.045, 0.045].forEach(function (d) { g.box(0.2, 0.13, 0.014, 0.22, YC + 0.02, z + d, CU, C2, 0.004); g.box(0.16, 0.12, 0.014, -0.42, YC + 0.01, z + d, CU, C1, 0.004); }); g.cyl(0.03, 0.13, -0.42, YC + 0.02, z, 0xb8bcc0, 'z', Q('contact', 'silver', { layer: 'int' }));
        /* 消弧室（模式） */
        [-0.075, 0.075].forEach(function (d) { g.box(0.36, 0.34, 0.012, 0.2, YC + 0.17, z + d, 0xe8dcc0, Q('contact', 'ceramic', { layer: 'int', alpha: 0.4, nolabel: true }), 0.004); }); for (var i = 0; i < 6; i++) g.box(0.01, 0.24, 0.13, 0.06 + i * 0.05, YC + 0.21, z, 0x8d949a, Q('contact', 'zinc', { layer: 'int', nolabel: true })); });
      /* ZCT（主接点より電源側。取扱説明書 p.18 の接続図） */
      g.plate({ b: [0, 0, 1.08, 0.46, 0.2] }, [{ b: [0, 0, 0.88, 0.26, 0.12] }], 0.16, -1.08, YC, 0, 0x2f3b46, Q('zct', 'epoxy', S), { axis: 'x' }); g.box(0.12, 0.05, 0.16, -1.08, YC + 0.25, 0.2, 0xd8b04a, Q('zct', 'cu', S), 0.01);
      /* OCR（過電流ロックリレー、外側2相）と ZPD（3相） */
      ['U', 'W'].forEach(function (ph) { var z = PH[ph]; g.plate({ b: [0, 0, 0.2, 0.22, 0.05] }, [{ b: [0, 0, 0.085, 0.075, 0.02] }], 0.09, 0.44, YC, z, 0x5b4a8a, Q('ocr', 'epoxy', S), { axis: 'x' }); });
      PHS.forEach(function (ph) { var z = PH[ph]; g.lathe([[0, -0.12], [0.05, -0.12], [0.055, -0.1], [0.055, 0.1], [0.05, 0.12], [0, 0.12]], 0.62, 0.38, z, 0xd9c48a, Q('zpd', 'ceramic', S), { seg: 24 }); g.cyl(0.012, 0.1, 0.62, 0.54, z, CU, 'y', Q('zpd', 'cu', { layer: 'int', cond: ph, side: 'load' })); });
      g.box(0.05, 0.03, 0.8, 0.62, 0.24, 0, 0x8d949a, Q('zpd', 'zinc', S), 0.006);
      /* VT（U–W 間） */
      g.box(0.3, 0.26, 0.34, 0.88, 0.2, 0, 0x7a3f2c, Q('vt', 'epoxy', S), 0.03); g.box(0.1, 0.34, 0.24, 0.88, 0.2, 0, 0x7d8085, Q('vt', 'core', S), 0.004); [-0.1, 0.1].forEach(function (z) { g.cyl(0.03, 0.06, 0.8, 0.36, z, 0x7a3f2c, 'y', Q('vt', 'epoxy', S)); });
      [['U', -0.1], ['W', 0.1]].forEach(function (q) { g.tube([[0.79, YC - 0.02, PH[q[0]]], [0.79, 0.47, PH[q[0]]], [0.8, 0.39, q[1]]], 0.012, 0xd85a30, Q('vt', 'cable', { layer: 'int', cond: q[0], side: 'load' }), { sides: 8 }); });
      g.tube([[0.95, 0.1, -0.17], [0.9, 0.06, -0.3], [0.8, 0.02, -0.42]], 0.014, 0x378add, Q('ctrl', 'cable', S), { sides: 8 }); g.tube([[-1.08, YC + 0.28, 0.2], [-0.6, 0.9, -0.3], [0.5, 0.85, -0.5], [0.76, 0.2, -0.46], [0.8, 0.02, -0.42]], 0.014, 0x378add, Q('ctrl', 'cable', S), { sides: 8 });
      /* LA（各相と大地） */
      PHS.forEach(function (ph) { var z = PH[ph]; g.ins(0.045, 0.085, 0.26, 4, 1.2, 0.33, z, 0x5f7683, Q('la', 'epoxy', S), { tip: 0.01 }); g.cyl(0.05, 0.02, 1.2, 0.47, z, 0xc9cacc, 'y', Q('la', 'silver', S)); g.cyl(0.014, 0.14, 1.2, 0.54, z, CU, 'y', Q('la', 'cu', { layer: 'int', cond: ph, side: 'load' })); });
      g.box(0.08, 0.03, 0.92, 1.2, 0.17, 0, 0x3b8a2b, Q('gnd', 'cable', S), 0.006); g.tube([[1.2, 0.17, 0.44], [1.2, 0.15, 0.52], [1.2, 0.14, 0.6]], 0.02, 0x3b8a2b, Q('gnd', 'cable', S), { sides: 8 });
      /* TC（模式） */
      g.lathe([[0.03, -0.09], [0.075, -0.09], [0.075, 0.09], [0.03, 0.09], [0.03, -0.09]], -0.72, 0.28, 0.34, 0xc9874a, Q('tc', 'coil', S), { axis: 'x', seg: 28 }); [-0.1, 0.1].forEach(function (d) { g.box(0.016, 0.2, 0.2, -0.72 + d, 0.28, 0.34, 0x5f6266, Q('tc', 'zinc', S), 0.004); });
    });
    G.cyl(0.026, 0.3, -0.72 - 0.05 * (st.tcCur ? 1 : 0), 0.28, 0.34, 0xc9cacc, 'x', Q('tc', 'silver', S));
    /* 可動接点（主軸で3相いっしょに動く） */
    PHS.forEach(function (ph) { var z = PH[ph], a = (1 - k) * 0.95; G.at(-0.42, YC + 0.02, z, function () { G.fix('pblade', function (g) { g.box(0.72, 0.07, 0.03, 0.33, 0, 0, CU, Q('contact', 'cu', S), 0.01); g.box(0.12, 0.04, 0.034, 0.64, 0.02, 0, 0x6d5a50, Q('contact', 'steel', { layer: 'int', nolabel: true }), 0.008); }); }, { rz: a });
      if (st.parc > 0.02) { var n = 6, w = [], q; for (q = 0; q <= n; q++) { var t = q / n; w.push([0.2 + (-0.42 + 0.68 * Math.cos(a) - 0.2) * t + (q % 2 ? 0.02 : -0.02), YC + 0.04 + (0.68 * Math.sin(a)) * t + 0.08 * Math.sin(t * 3.14), z]); } G.wire(w, 0xb38cff, 2 + 3 * st.parc, Q('contact', 'arc', { layer: 'int', nopick: true }), false); } });
    /* 操作ハンドル・入切表示 */
    var ha = 0.8 * (1 - k); G.at(-0.95, 0.35, 0.7, function () { G.fix('phand', function (g) { g.box(0.74, 0.075, 0.03, 0, 0, 0, 0x3a3f44, Q('mech', 'steel'), 0.012); g.cyl(0.05, 0.08, 0, 0, 0, 0xb8bcc0, 'z', Q('mech', 'silver')); [-0.33, 0.33].forEach(function (x) { g.lathe([[0.03, -0.012], [0.05, -0.012], [0.05, 0.012], [0.03, 0.012], [0.03, -0.012]], x, -0.05, 0, 0xb8bcc0, Q('mech', 'silver'), { axis: 'z', seg: 20 }); }); }); }, { rz: 0.4 - ha });
    G.box(0.24, 0.16, 0.03, -0.5, 0.56, 0.612, on ? 0xc0392b : 0x2f8a4e, Q('mech', 'paint'), 0.01); G.decal(0.2, 0.13, -0.5, 0.56, 0.629, { t: on ? '入' : '切', fg: '#fff', px: 90, fs: 1 }, Q('mech'));
    if (mode === 'op' && st.scene) return scene(G, st, k, ha);
    /* ---- 試験の場面（外観では出さない） ---- */
    if (mode !== 'op') return;
    PHS.forEach(function (ph) {
      var z = CZ[ph];
      G.cyl(0.045, 0.22, CX, TOPY - 0.12, z, 0x3a3a38, 'y', { part: 'cable' }, { seg: 10 });
      G.cyl(0.07, 0.05, CX, TOPY - 0.03, z, 0x55595e, 'y', { part: 'cable' }, { seg: 10 });
      G.box(0.05, 0.1, 0.035, CX, TOPY + 0.06, z, 0xb8b8b4, { part: 'cable', cond: 'cable' });
      G.cyl(0.045, 0.22, CX, BOTY + 0.12, z, 0x3a3a38, 'y', { part: 'cable' }, { seg: 10 });
      G.cyl(0.07, 0.05, CX, BOTY + 0.03, z, 0x55595e, 'y', { part: 'cable' }, { seg: 10 });
      G.box(0.05, 0.1, 0.035, CX, BOTY - 0.06, z, 0xb8b8b4, { part: 'cable', cond: 'cable' });
      G.wire(CORE[ph], 0x2c2c2a, 3, { part: 'cable', cond: 'cable' });
    });
    G.cyl(0.13, 0.5, CX, -1.4, 0, 0x24282c, 'y', Q('cable', 'rubber')); [-1.13, -1.67].forEach(function (y) { G.cyl(0.15, 0.06, CX, y, 0, 0x55595e, 'y', Q('cable', 'epoxy')); });
    /* 柱の上の4口クリップ */
    G.box(0.1, 0.12, 0.1, PC[0], PC[1], PC[2], 0x8c2f1a, { part: 'clip', cond: 'clip' });
    PHS.forEach(function (ph) {
      if (st.miss === ph) return;
      var L = LUGP[ph];
      G.wire([PC, [(PC[0] + L[0]) / 2, (PC[1] + L[1]) / 2 - 0.1, (PC[2] + L[2]) / 2], [L[0], L[1] - 0.05, L[2]]], 0x8c2f1a, 3.6, { part: 'clip', cond: 'clip' });
      G.box(0.09, 0.07, 0.08, L[0], L[1] - 0.02, L[2], 0xd9a227, { part: 'clip' });
    });
    G.wire([PC, [2.5, -0.5, 0.25], [TOPLUG.U[0], TOPLUG.U[1] + 0.06, TOPLUG.U[2]]], 0x8c2f1a, 3.6, { part: 'clip', cond: 'clip' });
    G.box(0.09, 0.07, 0.08, TOPLUG.U[0], TOPLUG.U[1] + 0.03, TOPLUG.U[2], 0xd9a227, { part: 'clip' });
    /* キュービクル側の三線短絡と試験器・接地 */
    G.box(0.1, 0.12, 0.1, CC[0], CC[1], CC[2], 0x8c2f1a, { part: 'clip', cond: 'clip' });
    PHS.forEach(function (ph) { var L = BOTLUG[ph]; G.wire([CC, [(CC[0] + L[0]) / 2, CC[1] - 0.05, (CC[2] + L[2]) / 2], [L[0], L[1] - 0.04, L[2]]], 0x8c2f1a, 3.6, { part: 'clip', cond: 'clip' }); G.box(0.09, 0.07, 0.08, L[0], L[1] - 0.03, L[2], 0xd9a227, { part: 'clip' }); });
    G.tagbox(0.46, 0.28, 0.32, TS[0], TS[1], TS[2], ['試験器', st.volt ? (st.dc ? 'DC 20.7kV' : '10,350V') : '0V'], 'tester', 0xe0a030);
    G.wire([[TS[0] + 0.21, TS[1] + 0.05, TS[2] - 0.05], [2.45, -2.45, 0.85], CC], 0xd85a30, 4, { part: 'tester', cond: 'clip' });
    G.box(0.5, 0.05, 0.32, GP[0], GP[1], GP[2], 0x3b8a2b, Q('gnd', 'cable'), 0.01);
    G.wire([[1.2, 0.12, 0.7], [1.1, -1.0, 0.9], [GP[0] + 0.05, GP[1] + 0.02, GP[2]]], 0x3b6d11, 3, { part: 'gnd' });
    G.wire([[TS[0] - 0.2, TS[1] - 0.1, TS[2]], [1.45, -2.67, 1.0], [GP[0] + 0.2, GP[1] + 0.02, GP[2]]], 0x3b6d11, 3, { part: 'gnd' });
    G.wire([[CX, BOTY + 0.2, CZ.W], [2.05, -2.25, 0.85], [GP[0] + 0.15, GP[1] + 0.02, GP[2] - 0.1]], 0x3b6d11, 2.5, { part: 'gnd' });
    /* 電流：往路（試験器 → 三線短絡 → 各心・クリップ → PAS）と帰路（遮へい層・外箱 → 接地 → 試験器E） */
    if (!st.volt) return;
    var feed = [[TS[0] + 0.21, TS[1] + 0.05, TS[2] - 0.05], [2.45, -2.45, 0.85], CC];
    PHS.forEach(function (ph) {
      var pts = feed.concat([[BOTLUG[ph][0], BOTLUG[ph][1] - 0.04, BOTLUG[ph][2]]], CORE[ph].slice().reverse(), [TOPLUG[ph]]);
      if (ph === 'U') pts = pts.concat([[2.5, -0.5, 0.25], PC]);
      G.flow(pts, { speed: 0.6, m: { part: 'cable' } });
    });
    PHS.forEach(function (ph) {
      if (st.miss === ph) return;
      var L = LUGP[ph], z = PH[ph], r = [PC, [(PC[0] + L[0]) / 2, (PC[1] + L[1]) / 2 - 0.1, (PC[2] + L[2]) / 2], [L[0], L[1] - 0.05, L[2]], [1.95, -0.17, z], [1.92, 0.3, z], [1.79, YC, z], [0.4, YC, z]];
      if (st.on) r = r.concat([[-0.4, YC, z], [-1.79, YC, z], [-2.05, 0.75, z], SRCEND[ph]]);
      G.flow(r, { speed: 0.6, m: { part: 'clip' } });
    });
    if (st.miss && VTPH.indexOf(st.miss) >= 0) {
      var other = VTPH[0] === st.miss ? VTPH[1] : VTPH[0];
      var vt = [[0.79, YC, PH[other]], [0.79, 0.47, PH[other]], [0.8, 0.39, other === 'U' ? -0.1 : 0.1], [0.88, 0.22, 0], [0.79, 0.36, st.miss === 'U' ? -0.1 : 0.1], [0.79, 0.45, PH[st.miss]], [0.79, YC, PH[st.miss]], [1.79, YC, PH[st.miss]], [1.92, 0.3, PH[st.miss]], [1.95, -0.17, PH[st.miss]]];
      G.flow(vt, { col: 'bad', speed: 0.7, m: { part: 'vt', layer: 'int' } });
    }
    if (st.dc) PHS.forEach(function (ph) { var z = PH[ph]; G.flow([[1.2, YC, z], [1.2, 0.46, z], [1.2, 0.18, z], [1.2, 0.17, 0.4], [1.2, 0.14, 0.62]], { col: 'bad', speed: 0.5, m: { part: 'la', layer: 'int' } }); });
    G.flow([[GP[0] + 0.15, GP[1] + 0.02, GP[2] - 0.1], [GP[0] + 0.2, GP[1] + 0.02, GP[2]], [1.45, -2.67, 1.0], [TS[0] - 0.2, TS[1] - 0.1, TS[2]]], { speed: 0.6, m: { part: 'gnd' } });
    G.flow([[CX, BOTY + 0.2, CZ.W], [2.05, -2.25, 0.85], [GP[0] + 0.15, GP[1] + 0.02, GP[2] - 0.1]], { speed: 0.6, m: { part: 'gnd' } });
  }
  function tint(m, st, mode) {
    var red = [240, 153, 123];
    if (mode === 'op' && st.scene) return m.cond && PHS.indexOf(m.cond) >= 0 && st.pw && (m.side === 'src' || (st.k == null ? st.on : st.k > 0.5)) ? { c: red, k: 0.55 } : null;
    if (mode === 'ext' || !st.volt || !m.cond) return null;
    if (m.cond === 'cable' || m.cond === 'clip') return { c: red, k: 0.65 };
    if (PHS.indexOf(m.cond) >= 0) {
      if (m.side === 'src') return st.on && st.miss !== m.cond ? { c: red, k: 0.65 } : null;
      if (st.miss === m.cond) return VTPH.indexOf(m.cond) >= 0 ? { c: [239, 159, 39], k: 0.6 } : null;
      return { c: red, k: 0.65 };
    }
    return null;
  }
  var labels = [
    { part: 'bsrc', t: '電源側', p: [-2.3, 1.2, 0] },
    { part: 'bload', t: '負荷側', p: [1.85, 0.95, 0] },
    { part: 'mech', t: '操作ハンドル・入切表示', p: [-0.95, 0.1, 0.7] },
    { part: 'tank', t: '外箱', p: [0.2, 1.15, 0.5], layer: 'ext-only' },
    { part: 'gnd', t: '接地端子', p: [1.15, -0.05, 0.7], layer: 'ext-only' },
    { part: 'ctrl', t: '制御線', p: [0.5, -0.9, -0.85] },
    { part: 'vt', t: 'VT（U–W間）', p: [0.88, 0.2, 0.17], layer: 'int' },
    { part: 'la', t: 'LA', p: [1.2, 0.33, 0.35], layer: 'int' },
    { part: 'zct', t: 'ZCT（電源側）', p: [-1.08, YC + 0.2, 0.3], layer: 'int' },
    { part: 'contact', t: '主接点', p: [-0.1, YC + 0.1, 0.35], layer: 'int' },
    { part: 'clip', t: '柱の上 4口クリップ', p: [2.3, -0.75, 0.9], layer: 'int', when: function (s, m) { return m === 'op' && !s.scene; } },
    { part: 'cable', t: '立上りケーブル', p: [2.95, -1.4, 0], layer: 'int', when: function (s, m) { return m === 'op' && !s.scene; } },
    { part: 'clip', t: '三線短絡', p: [3.2, -2.62, 0.45], layer: 'int', when: function (s, m) { return m === 'op' && !s.scene; } },
    { part: 'tester', t: '耐圧試験器', p: [TS[0], TS[1] - 0.3, TS[2]], layer: 'int', when: function (s, m) { return m === 'op' && !s.scene; } },
    { t: '帰路：遮へい層・外箱→接地→試験器E', p: [1.2, -2.95, 1.0], layer: 'int', when: function (s) { return s.volt; } },
    { t: 'U：VTの巻線を通って充電', p: [1.25, -0.6, -0.6], hot: true, layer: 'int', when: function (s) { return s.miss === 'U'; } },
    { t: 'V：試験されない', p: [1.25, -0.6, 0.62], hot: true, layer: 'int', when: function (s) { return s.miss === 'V'; } },
    { t: 'LA に直流 → 動作のおそれ', p: [1.25, -0.2, -0.6], hot: true, layer: 'int', when: function (s) { return s.dc; } },
    { t: '電源側まで充電', p: [-2.3, 0.6, 0.6], hot: true, layer: 'int', when: function (s) { return s.on && s.volt; } }
  ];
  var base = { on: false, volt: false, miss: '', dc: false };
  var scenarios = [
    { name: '3相一括（PAS切）', steps: [
      { t: '結線：柱の上とキュービクル側でクリップ', x: '柱の上の4口クリップで PAS の負荷側 U・V・W とケーブル1心、キュービクル側の4口クリップで3心を三線短絡して試験器へ。PAS 3点・ケーブル上端3点・下端3点の9つの点が1つにつながる。', s: 'ok', st: { on: false, volt: false } },
      { t: '交流 10,350V をかける', x: '9つの点が同じ電位になる。VT の両端（2相）も同じ電位なので、VT の巻線に電流は流れない。黄色い粒は充電電流の往路（試験器 → 各心・PAS 負荷側）と帰路（遮へい層・外箱 → 接地 → 試験器 E）。LA には 10,350V がかかるが、AC12kV 未満の範囲。', s: 'ok', st: { volt: true }, hz: '制御線・SOG 制御装置の処置は、その機種の取扱説明書に従う。Vc 端子は接地しない（VT 焼損）。' }
    ] },
    { name: '3相一括（PAS入）', steps: [
      { t: 'PAS を「入」にして試験電圧をかける', x: '主接点を通って、電源側ブッシングと電源側リードまで充電される。その先に電線がつながっていれば、そこまで充電され、充電電流も増える。', s: 'warn', st: { on: true, volt: true }, hz: '引込線（配電線側）から確実に切り離されていることが前提。戸上電機の資料で入・切の指定は確認できていない（日本高圧電気の取扱説明書は、ケーブルを含む試験で「切」を指定）。' }
    ] },
    { name: 'VTの相をつかみ忘れ', steps: [
      { t: '柱の上で、VT につながる相（図では U。W でも同じ）をつかみ忘れる', x: 'つかみ忘れた U には、VT の巻線という細い道しか残らない。U の対地静電容量を充電する電流（赤い粒）が、全部 VT の巻線を通る。巻線の両端に電位差ができ、VT に電圧と電流がかかる。', s: 'ng', st: { on: false, volt: true, miss: 'U' }, hz: '戸上電機は、一相ごとの耐電圧試験は VT が焼損するので行わないよう示している。PAS の U・V・W は柱の上で必ず全部つかむ。' }
    ] },
    { name: 'VTのない相をつかみ忘れ', steps: [
      { t: '柱の上で、VT につながらない V 相をつかみ忘れる', x: 'V は VT とつながっていないので、VT を通る電流の通り道がない。V は試験されないだけで、VT は守られる。ただし試験範囲が欠ける。', s: 'warn', st: { on: false, volt: true, miss: 'V' }, hz: 'どの2相に VT がつながるかは機種で異なる。機種を問わず、どの相も必ずつかむ。' }
    ] },
    { name: '直流で試験', steps: [
      { t: '直流 20,700V をかける', x: 'LA の動作開始電圧（AC17kV 以上・波高値）を超えるおそれがあり、ZnO 素子に電流が流れて LA を傷める。', s: 'ng', st: { on: false, volt: true, dc: true }, hz: 'LA 内蔵形は、戸上電機の資料で AC12kV 以上・DC17kV 以上をかけないよう示されている。' }
    ] }
  ];
  /* ---------- いじる ---------- */
  function isOn(L) { return L.k > 0.5; }
  function sogOk(L) { return !L.nop; }
  var STILL = { lock: false, sig: false, tcCur: false, surge: false, parc: 0 };
  function gr(L) {   /* 構内地絡 */
    if (!sogOk(L)) return { s: 'ng', t: '波及事故：近所まで停電した', x: 'SOG 制御装置に電源がなく、PAS が開かない。代わりに変電所の遮断器が切れ、同じ配電線の家や工場がすべて停電した。1分ほどあとに再閉路しても、事故が残っているのでまた切れる。', hz: '波及事故は、電気関係報告規則にもとづく事故報告の対象になる場合がある。', seq: [{ t: 'V相がケーブルの途中で地絡する', p: 'cable', s: 'ng', st: { gf: true } }, { t: 'SOG の電源がなく、引き外せない', p: 'sog', s: 'ng', w: 1.6 }, { t: '変電所の遮断器が切れ、近所も停電する', p: 'sub', s: 'ng', st: { sub: false, pw: false } }, { t: '再閉路しても、事故が残っている', p: 'sub', s: 'warn', st: { sub: true, pw: true } }, { t: 'もう一度切れて、停電が続く', p: 'near', s: 'ng', st: { sub: false, pw: false } }] };
    return { s: 'warn', t: 'PAS だけが開き、近所は停電しなかった', x: 'ZCT の零相電流と ZPD の零相電圧の向きから「構内の地絡」と判断し、設定した時間（0.2秒など）のあとに引き外した。地絡の電流は小さいので、負荷開閉器でも切れる。', hz: '開いたあとは VT に電圧がないので、SOG の電源もなくなる。投入する前に、原因を直し、「切」のひもを引いてリセットする。', seq: [{ t: 'V相がケーブルの途中で地絡する', p: 'cable', s: 'warn', st: { gf: true } }, { t: 'ZCT と ZPD が、零相の電流と電圧を検出する', p: 'zct', st: { sig: true } }, { t: '向きが「構内」と合い、SOG が動作を決める', p: 'sog', st: { sig: false, tgt: 'GR', trp: true } }, { t: 'トリップコイルに電流が流れる', p: 'tc', st: { tcCur: true } }, { t: '主接点が開き、事故点が切り離される', p: 'contact', st: { k: 0, parc: 1 }, d: 0.3 }, { t: 'アークが消える。電源側は充電されたまま', p: 'bsrc', st: { parc: 0, tcCur: false } }] };
  }
  function so(L) {   /* 構内短絡 */
    var a = [{ t: '3相のあいだで短絡する', p: 'cable', s: 'ng', st: { sc: true } }];
    if (!sogOk(L)) return { s: 'ng', t: '再閉路でまた短絡し、停電が続く', x: 'SOG に電源がないので、電圧がなくなっても PAS は開かない。変電所が再閉路すると、また短絡電流が流れて切れる。', hz: '変電所の側で事故区間を切り離すまで、近所の停電が続く。', seq: a.concat([{ t: '変電所の遮断器が短絡電流を切る。近所も停電', p: 'sub', s: 'ng', st: { sub: false, pw: false } }, { t: 'SOG が働かず、PAS は「入」のまま', p: 'sog', s: 'ng' }, { t: '再閉路すると、また短絡電流が流れる', p: 'sub', s: 'ng', st: { sub: true, pw: true } }, { t: 'もう一度切れて、停電が続く', p: 'near', s: 'ng', st: { sub: false, pw: false } }]) };
    return { s: 'warn', t: '近所の停電は、短い時間で済んだ', x: '負荷開閉器は短絡電流を切れない。だから、わざと待つ。変電所の遮断器が短絡電流を切り、電圧がなくなったのを確かめてから、ためておいた電気で PAS を開く。そのあと変電所が再閉路すると、事故点はもう切り離されている。', hz: 'SO の S は Storage（ためる）。停電したあとに引き外すための電気を、制御装置の中にためている。', seq: a.concat([{ t: 'OCR が大電流を検出し、開かないようにロックする', p: 'ocr', s: 'warn', st: { lock: true }, w: 1.6 }, { t: '変電所の遮断器が短絡電流を切る。近所も停電', p: 'sub', s: 'warn', st: { sub: false, pw: false } }, { t: '電圧も電流もなくなった。SOG がためた電気で引き外す', p: 'sog', st: { lock: false, tgt: 'SO', trp: true, tcCur: true } }, { t: '電流のない状態で、主接点が開く', p: 'contact', st: { k: 0, tcCur: false }, d: 0.3 }, { t: '変電所が再閉路し、近所の停電が直る', p: 'near', st: { sub: true, pw: true } }]) };
  }
  function onto(L) {   /* 短絡が残ったまま投入（短絡点投入） */
    return { s: 'ng', t: '入れた瞬間に短絡。近所の停電が続く', x: '短絡が残ったまま入れると、変電所の遮断器が切れる。しかも、このときは SO 動作が働かない。投入する前の SOG 制御装置には電源が来ていないからで、取扱説明書にも「短絡点投入では過電流蓄勢トリップを行わない」とある。PAS は「入」のまま残り、再閉路しても、また切れる。', hz: '操作している人も、アークや噴出で危ない。必ず事故点を直してから投入する。', seq: [{ t: 'ハンドルが回り、3相の接点が閉じる', p: 'mech', st: { k: 1, tgt: '' }, d: 0.3 }, { t: '変電所の遮断器が短絡電流を切る。近所も停電', p: 'sub', s: 'ng', st: { sub: false, pw: false } }, { t: '投入前に電源がなかったので、SO 動作は働かない', p: 'sog', s: 'ng', w: 1.8 }, { t: '再閉路すると、また短絡電流が流れる', p: 'sub', s: 'ng', st: { sub: true, pw: true } }, { t: 'もう一度切れて、停電が続く', p: 'near', s: 'ng', st: { sub: false, pw: false } }] };
  }
  var ops = {
    init: { scene: true, on: true, k: 1, pw: true, sub: true, volt: false, miss: '', dc: false, gf: false, sc: false, tgt: '', nop: false, nogn: false, trp: false, lock: false, sig: false, tcCur: false, surge: false, parc: 0 },
    hello: '構内で事故を起こしてみてください', about: '地絡と短絡では、PAS の動き方がまったく違います。SOG（方向性の地絡継電器＋過電流ロック）が、何を見て、いつ開くかを追いかけます。',
    tries: [{ t: '構内で地絡したら？', ops: ['gf'] }, { t: '構内で短絡したら？', ops: ['sc'] }, { t: 'よその構内で地絡したら？', ops: ['away'] }, { t: 'SOG の電源が来ていなかったら？', ops: ['nop', 'gf'] }, { t: '短絡を直さずに投入したら？', ops: ['sc', 'off', 'on'] }, { t: '接地が外れたまま雷が来たら？', ops: ['nogn', 'surge'] }],
    read: function (s) { return [['PAS', isOn(s) ? '入' : '切', isOn(s) ? 'on' : 'good'], ['変電所の遮断器', s.sub ? '入' : '切', s.sub ? '' : 'warn'], ['構内', isOn(s) && s.pw ? (s.sc ? '短絡中' : s.gf ? '地絡中' : '受電中') : '停電', isOn(s) && s.pw && (s.sc || s.gf) ? 'on' : ''], ['近所', s.pw ? '受電中' : '停電', s.pw ? 'good' : 'on'], ['SOG', s.tgt ? s.tgt + ' 動作' : s.lock ? 'ロック中' : isOn(s) && s.pw && !s.nop ? '監視中' : '電源なし', s.tgt || s.lock ? 'warn' : isOn(s) && s.pw && !s.nop ? 'good' : 'warn'], ['事故点', s.gf ? '地絡あり' : s.sc ? '短絡あり' : 'なし', s.gf || s.sc ? 'on' : '']]; },
    list: [
      { id: 'on', g: '操作ひもを引く', t: '「入」のひもを引く', tag: '入', part: 'rope', at: [-1.25, -2.45, 0.6], show: function (L) { return !isOn(L); }, do: function (L) {
        if (L.trp) return { s: 'warn', t: '入らない。先にリセットする', x: 'SOG の動作で開いたあとは、「切」のひもを一度引いてリセットしないと、投入できない（取扱説明書）。', seq: [{ t: '「入」のひもを引いても、掛け金がかからない', p: 'mech', s: 'warn' }] };
        if (!L.pw) return { t: '入れたが、電気が来ていない', x: '変電所の遮断器が切れている。', seq: [{ t: 'ハンドルが回り、3相の接点が閉じる', p: 'mech', st: { k: 1 }, d: 0.3 }] };
        var q = [{ t: 'ハンドルが回り、3相の接点が閉じる', p: 'mech', st: { k: 1, tgt: '' }, d: 0.3 }];
        if (L.gf) { var g = gr(L); g.t = L.nop ? g.t : 'すぐにまた開いた'; g.x = L.nop ? g.x : '事故が残っているので、入れた直後に SOG が動作した。'; g.seq = q.concat(g.seq); return g; }
        if (L.sc) return onto(L);
        return { t: '受電した', x: 'VT に電圧がかかり、SOG 制御装置も働き始める。', seq: q.concat([{ t: 'VT から SOG へ電源が来る', p: 'vt' }]) };
      } },
      { id: 'off', g: '操作ひもを引く', t: function (L) { return isOn(L) ? '「切」のひもを引く' : '「切」のひもを引いてリセット'; }, tag: '切', part: 'rope', at: [-0.65, -2.45, 0.6], show: function (L) { return isOn(L) || L.trp; }, do: function (L) { if (!isOn(L)) return { t: 'リセットした。「入」にできる状態', x: '動作の表示も消えるので、消す前に GR か SO かを記録しておく。原因の見当をつける手がかりになる。', s: L.gf || L.sc ? 'warn' : 'ok', hz: L.gf || L.sc ? '事故点は、まだ直っていない。' : '', seq: [{ t: 'ハンドルを「切」側へ引き、掛け金をもどす', p: 'mech', st: { trp: false, tgt: '' } }] }; return { t: '「切」にした。電源側は充電されたまま', x: '負荷電流くらいなら、気中のアークを伸ばして切れる。切れるのは負荷側だけで、電源側ブッシングには電気が来ている。', hz: '点検では、切ったあとに必ず検電・放電・接地をする。', seq: [{ t: 'ハンドルが回り、3相の接点が開く', p: 'mech', st: { k: 0, parc: L.pw ? 1 : 0 }, d: 0.35 }, { t: 'アークが伸びて消える', p: 'contact', st: { parc: 0 } }, { t: 'VT に電圧がなくなり、SOG の電源もなくなる', p: 'vt' }] }; } },
      { id: 'gf', g: '事故を起こす', t: '構内で地絡させる', tag: '構内で地絡', part: 'cable', at: [2.3, -2.3, 0.1], show: function (L) { return !L.gf && !L.sc; }, do: function (L) { return isOn(L) && L.pw ? gr(L) : { t: '「切」なので、まだ何も起きない', x: '投入した瞬間に地絡になる。', seq: [{ t: 'ケーブルの絶縁がこわれている', p: 'cable', s: 'warn', st: { gf: true } }] }; } },
      { id: 'sc', g: '事故を起こす', t: '構内で短絡させる', tag: '構内で短絡', part: 'cable', at: [2.2, -0.75, 0.2], show: function (L) { return !L.gf && !L.sc; }, do: function (L) { return isOn(L) && L.pw ? so(L) : { t: '「切」なので、まだ何も起きない', x: '投入した瞬間に短絡になる。', seq: [{ t: '線のあいだに金属が触れている', p: 'cable', s: 'warn', st: { sc: true } }] }; } },
      { id: 'away', g: '事故を起こす', t: 'よその構内で地絡させる', part: 'near', do: function (L) { if (!L.pw) return { t: 'いまは停電中', x: '', seq: [] }; if (!isOn(L)) return { t: 'こちらの PAS は「切」なので関係ない', x: '', seq: [] }; return { t: '動作しなかった（正しい）', x: '構内のケーブルの対地静電容量から、わずかな零相電流が外へ流れ出す。電流の向きが構内の地絡と逆なので、方向性の SOG は「よその事故」と見分けて動かない。', hz: '方向性のない SOG では、構内のケーブルが長いと、この電流で誤って動くことがある（もらい動作）。', seq: [{ t: 'よその構内で地絡が起きる', p: 'near', s: 'warn' }, { t: 'こちらの ZCT にも、逆向きの小さな零相電流が流れる', p: 'zct', st: { sig: true } }, { t: '向きが「外」なので、SOG は動作しない', p: 'sog', st: { sig: false } }] }; } },
      { id: 'surge', g: '事故を起こす', t: '配電線に雷を落とす', tag: '雷', part: 'la', at: [SUB[0] + 1.75, 1.6, -0.3], do: function (L) {
        if (L.nogn) return { s: 'ng', t: '箱の中でせん絡し、PAS がこわれるおそれ', x: 'LA が働いても、電流を逃がす大地がない。箱の電位がはね上がり、絶縁の弱いところでせん絡する。', hz: 'LA 内蔵形は、A種接地が必須（取扱説明書）。', seq: [{ t: '雷の過電圧が、電線を伝わって来る', p: 'bsrc', s: 'warn', st: { surge: true } }, { t: '接地がなく、電流の逃げ道がない', p: 'gnd', s: 'ng' }, { t: '箱の中でせん絡する', p: 'contact', s: 'ng', w: 1.6 }, { t: '雷が過ぎた。絶縁の確認が必要', p: 'tank', s: 'warn', st: { surge: false } }] };
        if (!isOn(L)) return { s: 'warn', t: '「切」のとき、電源側は守られない', x: '内蔵の LA は主接点より負荷側にある。「切」にしていると、電源側ブッシングへ来た雷は LA まで届かない。', seq: [{ t: '雷の過電圧が、電線を伝わって来る', p: 'bsrc', s: 'warn', st: { surge: false } }, { t: '主接点が開いているので、LA まで届かない', p: 'la', s: 'warn' }] };
        return { t: 'LA が大地へ逃がした', x: '過電圧のときだけ ZnO 素子が電流を通し、過ぎると元どおり絶縁にもどる。停電もしない。', seq: [{ t: '雷の過電圧が、電線を伝わって来る', p: 'bsrc', s: 'warn', st: { surge: true } }, { t: 'LA が動き、接地線を通って大地へ流れる', p: 'la', w: 1.6 }, { t: '過電圧が過ぎ、LA はもとの絶縁にもどる', p: 'la', st: { surge: false } }] };
      } },
      { id: 'fix', g: '直す', t: '事故点を直す', part: 'cable', show: function (L) { return L.gf || L.sc; }, do: function (L) { if (isOn(L) && L.pw) return { s: 'ng', t: '充電中は直せない', x: '', seq: [] }; if (isOn(L)) return { t: '先に PAS を「切」にする', s: 'warn', x: '変電所が再閉路すると、電気が来る。', seq: [] }; return { t: L.sub ? (L.trp ? '直した。次は「切」のひもでリセット' : '直した。もう一度「入」にできる') : '直した。変電所も送電を再開した', x: '絶縁抵抗を測り、健全を確かめてから投入する。', seq: [{ t: '検電・放電・接地をして、事故点を直す', p: 'cable', st: Object.assign({ gf: false, sc: false }, STILL) }].concat(L.sub ? [] : [{ t: '変電所の遮断器が入り、近所の停電が直る', p: 'sub', st: { sub: true, pw: true } }]) }; } },
      { id: 'nop', g: 'わざと故障させる', bad: true, t: function (L) { return L.nop ? 'SOG の電源をつなぐ' : 'SOG の電源（P1・P2）を外す'; }, on: function (L) { return L.nop; }, tag: 'SOGの電源', at: [SOG[0], SOG[1] + 0.1, SOG[2] + 0.22], part: 'sog', do: function (L) { return L.nop ? { t: 'SOG の電源がもどった', x: '', seq: [{ t: 'P1・P2 をつなぐ', p: 'sog', st: { nop: false } }] } : { s: 'warn', t: 'ふだんの受電には影響しない', x: 'だから気づきにくい。月次点検で、SOG の電源表示と自己診断の結果を見る。', seq: [{ t: 'P1・P2 が外れ、電源の表示が消える', p: 'sog', s: 'warn', st: { nop: true } }] }; } },
      { id: 'nogn', g: 'わざと故障させる', bad: true, t: function (L) { return L.nogn ? 'A種接地をつなぐ' : 'A種接地を外す'; }, on: function (L) { return L.nogn; }, part: 'gnd', do: function (L) { return L.nogn ? { t: '接地がつながった', x: '', seq: [{ t: 'A種接地をつなぐ', p: 'gnd', st: { nogn: false } }] } : { s: 'warn', t: '雷が来るまで、気づかない', x: 'この状態で「配電線に雷を落とす」を試すと、違いがわかる。', seq: [{ t: '接地線が外れる', p: 'gnd', s: 'warn', st: { nogn: true } }] }; } }
    ]
  };
  function explode(part, m, c) { var y = c ? c[1] : 0; return { tank: [0, y > 0.95 ? 1.5 : 0, y > 0.95 ? 0 : -2.0], bsrc: [-1.0, 0, 0], bload: [1.0, 0, 0], gnd: c && c[2] > 0.5 ? [0, 0, -1.6] : [0.0, -1.0, 0], contact: [0, 0.35, 0], zct: [0, 0.9, 0], ocr: [0, 0.9, 0], zpd: [0, -0.6, 0], vt: [0, -1.05, 0.2], la: [0.15, -0.7, 0], tc: [-0.2, -0.7, 0.4], mech: [-0.3, 0, 1.1], ctrl: [0, -0.6, -0.6] }[part] || [0, 0, 0]; }

  function stateList(st) {
    if (st.scene) return [['PAS', st.k > 0.5 ? '入' : '切', false], ['変電所の遮断器', st.sub ? '入' : '切', !st.sub], ['SOG', st.tgt ? st.tgt + ' 動作' : st.lock ? 'ロック中' : '—', !!st.tgt], ['接地', st.nogn ? '外れ' : '接続', !!st.nogn]];
    return [['PAS', st.on ? '入' : '切', !!st.on], ['試験電圧', st.volt ? (st.dc ? '直流' : '交流 10,350V') : 'なし', !!st.dc], ['つかみ忘れ', st.miss || 'なし', !!st.miss], ['VT の巻線', st.miss && VTPH.indexOf(st.miss) >= 0 ? '電流が流れる' : '電流なし', !!(st.miss && VTPH.indexOf(st.miss) >= 0)]];
  }
  function svgUpdate(svg, st) {
    var q = function (id) { return svg.querySelector('#' + id); };
    ['U', 'V', 'W'].forEach(function (ph) { var e = q('ps-clip-' + ph); if (e) e.style.display = st.miss === ph ? 'none' : ''; });
    var Y = { U: 60, V: 100, W: 140 }; ['U', 'V', 'W'].forEach(function (ph) { var sw = q('ps-sw-' + ph); if (sw) sw.setAttribute('d', (st.k == null ? st.on : st.k > 0.5) ? 'M110 ' + Y[ph] + ' H150' : 'M110 ' + Y[ph] + ' L146 ' + (Y[ph] - 18)); });
    var on = q('ps-on'); if (on) on.style.display = st.on && st.volt ? '' : 'none';
    var dc = q('ps-dc'); if (dc) dc.style.display = st.dc ? '' : 'none';
    var vb = q('ps-vtbad'); if (vb) vb.style.display = st.miss === 'U' || st.miss === 'W' ? '' : 'none';
  }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.pas = {
    title: 'VT・LA内蔵PAS', parts: parts,
    partOrder: ['bsrc', 'bload', 'mech', 'tank', 'gnd', 'ctrl', 'contact', 'zct', 'vt', 'la', 'tc', 'clip', 'cable', 'tester', 'ocr', 'zpd', 'sog', 'rope', 'pole', 'sub', 'near', 'cubi'],
    ops: ops, explode: explode,
    initial: base, build: build, tint: tint, labels: labels, scenarios: scenarios, stateList: stateList, svg: '#pasWire', svgUpdate: svgUpdate,
    view: { yaw: -0.35, pitch: 0.3 },
    modeView: { op: { yaw: -0.3, pitch: 0.12 }, exp: { yaw: -0.5, pitch: 0.24 } },
    views: { front: { label: '正面', yaw: 0, pitch: 0.12 }, back: { label: '後ろ', yaw: 2.8, pitch: 0.15 }, pas: { label: 'PASを拡大', yaw: -0.45, pitch: 0.2, zoom: 1.0, target: [0, 0.5, 0], mode: 'op' }, pole: { label: '柱の上のクリップ', yaw: -0.42, pitch: 0.22, zoom: 2.0, target: [2.2, -0.4, 0.25] }, cub: { label: 'キュービクル側', yaw: -0.3, pitch: 0.45, zoom: 2.0, target: [2.45, -2.35, 0.55] } },
    banner: { ext: ['参考：戸上電機 KLT-PA-D2N11LT', '!外形の寸法比・端子の向きは外形図と未照合'], int: ['!内部は模式：部品の形・位置は実機と異なる', '並び順は取扱説明書の接続図どおり：電源側 → ZCT → 主接点 → VT・LA → 負荷側'], op: ['!内部は模式・VTはU–W間', '!動く速さ・表示の配置は模式'], wire: [] }
  };
})();
