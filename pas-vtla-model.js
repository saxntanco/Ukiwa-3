/* VT・LA内蔵GR付PAS（参考：戸上電機 KLT-PA-D2N11LT ほか）
   資料で確かめたこと：VT・LAは開閉器の負荷側に内蔵、VT 6600/105V 25VA・22/60kV、LA 8.4kV 2500A ZnOギャップレス
   （動作開始電圧17kV以上（波高値）・制限電圧36kV以下）、Z2は開閉器内で外箱に接続、Vc端子は接地しない（VT焼損）、
   制御線11心、P2は接地相側、LA内蔵形はA種接地が必須、一相ごとの耐電圧試験はVTが焼損するので行わない、
   LA内蔵形はAC12kV以上・DC17kV以上をかけない、制御線をつないだまま P1・P2 に別電源をかけない（主回路側に高電圧が出る）。
   取扱説明書（KLT-PA形 過電流ロック形高圧気中負荷開閉器）p.18「方向性 VT・LA内蔵形 接続図」で確かめたこと：
   電源側から ZCT → 主接点 → OCR（過電流ロックリレー、外側2相）→ ZPD（3相）→ VT → LA → 負荷側 の順。
   VT の一次は3本のうち外側の2本のあいだ、二次の片側（P2）は開閉器内で E へ。LA は各相と E のあいだに1つずつ。
   内部構造図・外形の寸法比は確かめておらず、部品の形と置き場所・箱の比率は模式。
   SOG の動き（地絡は ZCT・ZPD で構内と判定して開く／短絡は過電流ロックで開かず、配電線が停電して無電圧になってから開く）は
   過電流ロック形の一般的な動作として描いた。無電圧で開くための電気をどこにためるかは機種で確かめる。時間と電流の大きさは表さない */
(function () {
  'use strict';
  var PH = { U: -0.35, V: 0, W: 0.35 }, PHS = ['U', 'V', 'W'], YC = 0.6, VTPH = ['U', 'W'];
  var ST = 0x8c939a, CU = 0xc9874a, SV = 0xc9cacc, DK = 0x55595e, BLK = 0x2c2c2a, POR = 0x7e8b92, GRN = 0x3b6d11, ZN = 0xd9a227;
  var parts = {
    tank: { name: '外箱（ケース）', role: '開閉器の部品を収める鋼板の箱。A種接地する。開閉器の中で Z2 端子が外箱につながっている。', trouble: '雨水が入ると絶縁が落ち、地絡の原因になる。', links: ['gnd', 'ctrl'], ev: 'doc', note: '接地・Z2 は戸上電機の製品ページ・取扱説明書 p.22付近。箱の形・寸法比は外形図と未照合で模式。' },
    bsrc: { name: '電源側ブッシング・リード', role: '引込線（配電線側）とつながるところ。PAS を「入」にすると、試験電圧もここまで届く。', touch: '耐圧試験の前に、引込線とつながっていないことを確かめる。', links: ['contact', 'line', 'zct'], ev: 'doc', note: '「ブッシング」「電源側表示」は取扱説明書の各部の名称。本数・向きは未照合。' },
    bload: { name: '負荷側ブッシング・リード', role: '構内側（立上りケーブル）とつながるところ。VT・LA はこの負荷側に内蔵されている。', links: ['vt', 'la', 'cable', 'clip'], ev: 'doc', note: '負荷側に VT・LA 内蔵は製品ページ。形・向きは未照合。' },
    handle: { name: '操作ハンドル・操作ひも', role: '地上から操作ひもを引いてハンドルを動かし、入・切する。', touch: '「切」へ引くと主接点が開く。負荷電流なら切れる（負荷開閉器）。短絡電流は切れない。', links: ['contact', 'indicator', 'tc'], ev: 'doc', note: '「操作ハンドル」は取扱説明書の各部の名称。位置・形・ひもの本数は未照合で模式。' },
    indicator: { name: '入切表示', role: '主接点の入・切を地上から確かめる表示。トリップコイルで引外されると「切」になる。', links: ['handle', 'contact'], ev: 'doc', note: '「入切表示」は取扱説明書の各部の名称。位置・色は模式。' },
    contact: { name: '主接点（3相）', role: '3相を同時に開閉する接点。消弧媒体は気中。負荷電流は切れるが、短絡電流は切れない。', trouble: '短絡電流を切ろうとすると、アークで接点や消弧室が損傷するおそれ。', links: ['bsrc', 'zct', 'ocr', 'handle', 'arcch'], ev: 'unk', note: '消弧媒体（気中）は取扱説明書の表示。接点の形・位置は資料がなく模式。' },
    arcch: { name: '消弧室', role: '開くときに出るアークを冷やして消す部屋。', links: ['contact'], ev: 'unk', note: '形・位置は資料がなく模式。' },
    zct: { name: 'ZCT（主接点より電源側）', role: '3相の導体をまとめて通し、地絡のときの零相電流を検出して SOG 制御装置へ送る（Z1・Z2）。', links: ['contact', 'sog', 'zpd'], ev: 'doc', note: '主接点より電源側にあることは、取扱説明書 p.18 の接続図（電源側 → ZCT → 主接点の順）。箱の中での置き場所と形は模式。' },
    ocr: { name: 'OCR（過電流ロックリレー・外側2相）', role: '短絡などの過電流を検出し、SOG 制御装置に「いまは開くな」と知らせる（過電流ロック）。', links: ['contact', 'sog'], ev: 'doc', note: '主接点の負荷側・外側2相にあることは取扱説明書 p.18 の接続図。形は模式。' },
    zpd: { name: 'ZPD（零相電圧検出・3相）', role: '地絡のときの零相電圧を検出する。零相電流の向きと比べて、構内の地絡か構外かを分ける（方向性）。', links: ['zct', 'sog'], ev: 'doc', note: '主接点の負荷側にあることは取扱説明書 p.18 の接続図。形は模式。' },
    vt: { name: '内蔵 VT（U–W 間）', role: '負荷側の U 相と W 相のあいだにつながる、SOG 制御装置の電源用の変圧器（6600/105V・25VA）。U か W を柱の上でつかみ忘れると焼損のおそれ。V はつながっていない。', trouble: '焼損すると SOG 制御装置の電源がなくなり、構内で地絡しても PAS が開かない。', links: ['bload', 'sog', 'vc'], ev: 'doc', note: '負荷側・定格は戸上電機の製品ページ。取扱説明書 p.18 の接続図でも、VT の一次は3本並んだ線の外側2本のあいだにつながり、二次の片側（P2）は開閉器の中で E につながる。利用者が分解した PAS の写真（一次 2 本が 3 本並びの両端につながる）とも合う。VT の形と置き場所は模式。' },
    la: { name: '内蔵 LA（各相と大地）', role: '雷の過電圧を大地へ逃がす避雷器（8.4kV・2500A・ZnO ギャップレス）。耐圧試験では切り離せないので、交流 10,350V でかけられる範囲で試験する。', trouble: '直流 20,700V をかけると、動作開始電圧（17kV以上・波高値）を超えるおそれがあり、ZnO 素子に電流が流れて傷む。', links: ['bload', 'gnd'], ev: 'doc', note: '定格は製品ページ。各相と大地（E）のあいだに1つずつ、主接点より負荷側につながることは、取扱説明書 p.18 の接続図。形と置き場所は模式。' },
    tc: { name: 'トリップコイル', role: 'SOG 制御装置の指令で電流が流れ、機構の留め金を外して PAS を開く。', links: ['handle', 'sog'], ev: 'unk', note: '取扱説明書の接続図に TC の記号がある。位置・形・留め金は模式。' },
    sog: { name: 'SOG 制御装置', role: 'ZCT・ZPD・OCR の信号を見て、地絡なら PAS を開き、短絡なら引外しをロックして、配電線が停電してから開く。電源は内蔵 VT（P1・P2）から取る。', trouble: '電源（VT）がないと、地絡しても PAS を開けない。電力会社の遮断器が配電線ごと止める波及事故になる。', links: ['ctrl', 'vt', 'vc', 'tc'], ev: 'simp', note: '電源を内蔵 VT から取ることは製品ページ。置き場所（柱の上・キュービクル）は設備で異なり、ここでは柱に付けた形で描いた。無電圧で開くための電気をためる方式は機種の取扱説明書で確かめる。' },
    vc: { name: 'Vc 端子', role: 'SOG 制御装置の端子のひとつ。緑色だが接地の箇所ではない。', touch: '接地線につなぐと VT が焼損する（戸上電機の資料）。', links: ['sog', 'vt'], ev: 'doc', note: '「Vc 端子は接地しない（VT 焼損）」は製品ページ・取扱説明書。端子の色・位置は模式。焼損に至るしくみは資料で確かめていない。' },
    ctrl: { name: '制御線（SOG 制御装置へ）', role: '方向性は 11 心（Z1・Z2・Y1 の3心シールド）。P1・P2 は VT の二次（P2 は接地相側）。', trouble: 'つないだまま P1・P2 に別の電源（AC100/110V）をかけると、VT を通して主回路側に高電圧が出る。', links: ['vt', 'zct', 'tc', 'sog'], ev: 'doc', note: '製品ページ・取扱説明書。耐電圧試験のときの処置は、その機種の取扱説明書に従う。' },
    gnd: { name: '接地', role: '外箱・LA の A 種接地。LA 内蔵形は接地しないと雷から守れない。試験では試験器の E 端子・ケーブルの遮へい層も同じ接地へ。', links: ['tank', 'la'], ev: 'doc', note: '取扱説明書 p.22付近。' },
    pole: { name: '電柱・取付金具', role: 'PAS を取り付ける柱。電力会社との責任分界点になることが多い。', links: ['tank', 'line'], ev: 'simp', note: '場面の説明用。形は模式。' },
    line: { name: '配電線・引込線', role: '電力会社の変電所から来る高圧の線。PAS の電源側につながる。', links: ['bsrc', 'feeder', 'nb'], ev: 'simp', note: '場面の説明用。' },
    feeder: { name: '変電所の遮断器（電力会社）', role: '配電線全体を守る遮断器。構内の事故を PAS が切り離せないと、これが開いて近所まで停電する（波及事故）。開いたあと、自動で再送電（再閉路）することがある。', links: ['line', 'nb'], ev: 'simp', note: '場面の説明用。再閉路の時間・回数は表さない。' },
    nb: { name: '近所の需要家', role: '同じ配電線から電気をもらっている家や工場。', links: ['line', 'feeder'], ev: 'simp', note: '場面の説明用。' },
    cable: { name: '立上りケーブル', role: 'PAS の負荷側からキュービクルへ下りるケーブル。耐圧試験では3心それぞれ、芯線と遮へい層（接地）のあいだの絶縁体が試される。充電電流の大部分はここの静電容量へ流れる。', links: ['bload', 'clip', 'cub'], ev: 'simp', note: '一般的な CV ケーブルの説明。長さ・形は簡略化。' },
    cub: { name: 'キュービクル（構内）', role: '受電設備。中の電灯は構内に電気が来ているかの目印。', links: ['cable'], ev: 'simp', note: '場面の説明用。中の機器は省略した。' },
    clip: { name: '短絡クリップ（4口）', role: '柱の上で PAS の負荷側 U・V・W とケーブル1心をつかむ。キュービクル側でも3心を三線短絡する。こうして9つの点を同じ電位にする。', links: ['bload', 'cable', 'tester'], ev: 'simp', note: 'このサイトの日誌で整理した現場の形。実際の結線は作業責任者の指示に従う。' },
    tester: { name: '耐圧試験器', role: 'キュービクル側の三線短絡に試験電圧をかける。E 端子は接地。', links: ['clip', 'gnd'], ev: 'simp', note: '試験電圧は 6,600V 系で交流 10,350V。' }
  };
  var CX = 2.55, TOPY = -0.75, BOTY = -2.05, CZ = { U: -0.25, V: 0, W: 0.25 };
  var PC = [2.3, -0.45, 0.72], CC = [2.95, -2.45, 0.45], TS = [1.75, -2.55, 1.05], GP = [0.95, -2.67, 1.0], SG = [0.62, -1.5, -0.85], LY = 2.2, LX = -2.3;
  var SRCEND = {}, LINEEND = {}, LUGP = {}, TOPLUG = {}, BOTLUG = {}, CORE = {};
  PHS.forEach(function (ph) {
    var z = PH[ph];
    SRCEND[ph] = [LX, LY - 0.3, z * 1.2]; LINEEND[ph] = [LX, LY, z * 1.2]; LUGP[ph] = [1.95, -0.29, z];
    TOPLUG[ph] = [CX, TOPY + 0.1, CZ[ph]]; BOTLUG[ph] = [CX, BOTY - 0.1, CZ[ph]];
    CORE[ph] = [[CX, TOPY - 0.23, CZ[ph]], [CX, -1.1, CZ[ph] * 0.6], [CX, -1.25, CZ[ph] * 0.15], [CX, -1.55, CZ[ph] * 0.15], [CX, -1.72, CZ[ph] * 0.6], [CX, BOTY + 0.23, CZ[ph]]];
  });
  function P(part, mat, x) { var o = { part: part }; if (mat) o.mat = mat; for (var k in x || {}) o[k] = x[k]; return o; }
  function srcLead(ph) { var z = PH[ph]; return [[-1.82, YC, z], [-2.05, 0.8, z * 1.1], [LX, 1.4, z * 1.2], SRCEND[ph]]; }
  function ldLead(ph) { var z = PH[ph]; return [[1.82, YC, z], [1.92, 0.3, z], [1.95, -0.17, z]]; }

  function build(G, st, mode) {
    var on = st.on > 0.5, a = 0.9 * (1 - (st.on || 0));
    /* ---- 外箱 ---- */
    G.fix('tank', function (g) {
      g.box(2.8, 1.0, 1.2, 0, 0.5, 0, ST, P('tank', 'paint', { shell: true, shellAlpha: 0.12 }), 0.06);
      g.box(2.92, 0.07, 1.32, 0, 1.04, 0, 0x7b8289, P('tank', 'paint', { shell: true, shellAlpha: 0.1 }), 0.03);
      [-0.9, 0.9].forEach(function (x) { g.cyl(0.05, 0.16, x, 1.14, 0, 0x6b7075, 'y', P('tank', 'steel')); g.cyl(0.1, 0.03, x, 1.23, 0, 0x6b7075, 'y', P('tank', 'steel')); });
      g.box(0.6, 0.3, 0.02, 0.3, 0.55, 0.61, 0xdedede, P('tank', 'silver'), 0.01);
      g.decal(0.56, 0.26, 0.3, 0.55, 0.622, { id: 'pasnp', px: 160, bg: '#e6e8e8', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.2 + 'px ' + F; x.fillText('高圧気中負荷開閉器', w / 2, h * 0.2); x.font = '600 ' + h * 0.14 + 'px ' + F; x.fillText('VT・LA内蔵 GR付', w / 2, h * 0.46); x.fillStyle = '#6b7885'; x.fillText('（学習用の模型）', w / 2, h * 0.74); } }, P('tank'));
      g.decal(0.5, 0.12, -1.0, 0.85, 0.605, { t: '← 電源側', fg: '#eef2f5', px: 50, fs: 0.8 }, P('bsrc')); g.decal(0.5, 0.12, 1.0, 0.85, 0.605, { t: '負荷側 →', fg: '#eef2f5', px: 50, fs: 0.8 }, P('bload'));
      /* 接地端子 */
      g.cyl(0.045, 0.08, 1.15, 0.1, 0.64, SV, 'z', P('gnd', 'silver')); g.box(0.14, 0.12, 0.02, 1.15, 0.1, 0.605, 0x3b8a2b, P('gnd', 'plastic'));
      /* ブッシング */
      PHS.forEach(function (ph) {
        var z = PH[ph];
        [[-1, 'bsrc'], [1, 'bload']].forEach(function (sd) {
          var s = sd[0];
          g.ins(0.065, 0.125, 0.4, 3, s * 1.6, YC, z, POR, P(sd[1], 'ceramic'), { axis: 'x' });
          g.cyl(0.03, 0.08, s * 1.82, YC, z, SV, 'x', P(sd[1], 'silver', { side: s < 0 ? 'src' : 'ld', ph: ph }));
        });
      });
      /* 電柱と金具 */
      g.cyl(0.17, 5.8, 0, -0.5, -1.05, 0xb9b6ad, 'y', P('pole', 'ceramic', { modes: ['ext', 'op'] }), { r2: 0.13 });
      [0.15, 0.85].forEach(function (y) { g.box(0.5, 0.08, 0.5, 0, y, -0.8, DK, P('pole', 'steel')); });
      g.box(3.6, 0.1, 0.1, -1.0, LY - 0.22, -1.05, DK, P('pole', 'steel'));
      PHS.forEach(function (ph) { g.ins(0.04, 0.09, 0.2, 2, LX, LY - 0.1, PH[ph] * 1.2, 0xe9e9e4, P('line', 'ceramic')); });
      /* SOG 制御装置 */
      g.box(0.55, 0.75, 0.3, SG[0], SG[1], SG[2], 0xdfe6ea, P('sog', 'paint'), 0.04); g.box(0.3, 0.05, 0.3, SG[0], SG[1] + 0.4, SG[2], DK, P('sog', 'steel'));
      g.decal(0.48, 0.2, SG[0], SG[1] + 0.2, SG[2] + 0.152, { lines: ['SOG', '制御装置'], fg: '#1a2a3a', px: 80, fs: 0.8 }, P('sog'));
      g.decal(0.16, 0.08, SG[0] + 0.12, SG[1] - 0.14, SG[2] + 0.152, { t: 'Vc', fg: '#1a2a3a', px: 40, fs: 0.8 }, P('vc'));
      g.tube([[0.8, 0.02, -0.55], [0.8, -0.3, -0.7], [0.66, -0.8, -0.85], [SG[0], SG[1] + 0.42, SG[2]]], 0.035, BLK, P('ctrl', 'cable'), { sides: 8 });
    });
    /* SOG の表示灯と Vc 端子 */
    var sw = sogWhy(st), ok = !sw && mode === 'op';
    G.cyl(0.04, 0.03, SG[0] - 0.14, SG[1] + 0.32, SG[2] + 0.16, ok ? 0x39d36a : 0x5a2f2f, 'z', P('sog', 'glow', { emit: ok ? 2.2 : 0.5 }));
    G.cyl(0.035, 0.05, SG[0] + 0.12, SG[1] - 0.24, SG[2] + 0.17, 0x3b8a2b, 'z', P('vc', 'silver'));
    if (st.vcGnd) G.tube([[SG[0] + 0.12, SG[1] - 0.24, SG[2] + 0.2], [SG[0] + 0.3, SG[1] - 0.6, SG[2] + 0.3], [GP[0], GP[1] + 0.03, GP[2] - 0.1]], 0.02, GRN, P('vc', 'cable'), { sides: 6 });
    if (st.ctrlOff) G.box(0.12, 0.1, 0.1, SG[0], SG[1] + 0.5, SG[2] + 0.1, 0xe24b3a, P('ctrl', 'paint'));
    /* リード線 */
    PHS.forEach(function (ph) {
      G.tube(srcLead(ph), 0.035, BLK, P('bsrc', 'cable', { side: 'src', ph: ph }), { sides: 8 });
      G.tube(ldLead(ph), 0.035, BLK, P('bload', 'cable', { side: 'ld', ph: ph }), { sides: 8 });
      G.box(0.06, 0.1, 0.04, 1.95, -0.23, PH[ph], SV, P('bload', 'silver', { side: 'ld', ph: ph }));
    });
    /* 操作ハンドル・ひも・入切表示 */
    var hz = 0.66, ha = on ? -0.15 : 0.75, tip = [-0.95 + 0.38 * Math.cos(ha), 0.32 - 0.38 * Math.sin(ha), hz];
    G.box(0.32, 0.22, 0.06, -0.95, 0.32, 0.625, 0x5f6266, P('handle', 'steel'));
    G.rod([-0.95, 0.32, hz], tip, 0.03, BLK, P('handle', 'steel'));
    G.lathe([[0.045, -0.015], [0.065, -0.015], [0.065, 0.015], [0.045, 0.015], [0.045, -0.015]], tip[0], tip[1] - 0.07, hz, ZN, P('handle', 'paint'), { axis: 'z', seg: 20 });
    G.tube([[tip[0], tip[1] - 0.13, hz], [tip[0] + 0.05, -1.4, hz + 0.25], [tip[0] + 0.05, -3.0, hz + 0.3]], 0.012, 0xe8e0c8, P('handle', 'rubber', { noex: true }), { sides: 6 });
    G.box(0.2, 0.12, 0.02, -0.55, 0.52, 0.612, on ? 0xc0392b : 0x2f8a4e, P('indicator', 'plastic')); G.decal(0.14, 0.09, -0.55, 0.52, 0.624, { t: on ? '入' : '切', fg: '#fff', px: 50, fs: 0.85 }, P('indicator'));
    /* ---- 内部（模式） ---- */
    PHS.forEach(function (ph) {
      var z = PH[ph], H = function (p, m, o) { return P(p, m, Object.assign({ layer: 'int', ph: ph }, o)); };
      G.box(0.85, 0.04, 0.05, -1.0, YC, z, CU, H('bsrc', 'cu', { side: 'src' }));
      G.box(0.06, 0.12, 0.08, -0.57, YC + 0.04, z, SV, H('contact', 'silver', { side: 'src' }));
      G.box(0.24, 0.22, 0.14, -0.55, YC + 0.12, z, 0x3a3f44, H('arcch', 'plastic', { alpha: 0.55 }));
      G.at(-0.15, YC, z, function () { G.box(0.42, 0.035, 0.04, -0.21, 0, 0, CU, H('contact', 'cu', { side: 'ld' })); }, { rz: -a });
      G.box(1.45, 0.04, 0.05, 0.6, YC, z, CU, H('bload', 'cu', { side: 'ld' }));
      /* OCR（外側2相） */
      if (ph !== 'V') G.lathe([[0.05, -0.04], [0.1, -0.04], [0.1, 0.04], [0.05, 0.04], [0.05, -0.04]], 0.2, YC, z, 0x3f4a55, H('ocr', 'plastic'), { axis: 'x', seg: 20 });
      /* ZPD */
      G.cyl(0.03, 0.18, 0.5, YC - 0.12, z, 0xe8e4da, 'y', H('zpd', 'ceramic')); G.rod([0.5, YC - 0.21, z], [0.5, 0.28, z * 0.4], 0.012, BLK, H('zpd', 'cable'));
      /* LA */
      G.ins(0.045, 0.07, 0.28, 3, 1.25, 0.32, z, 0x6d7f8c, H('la', 'ceramic'));
      G.rod([1.25, YC, z], [1.25, 0.46, z], 0.012, CU, H('la', 'cu', { side: 'ld' })); G.rod([1.25, 0.18, z], [1.25, 0.08, z], 0.012, GRN, H('la', 'cable'));
    });
    G.cyl(0.03, 1.0, -0.15, YC, 0, 0xe6d5a8, 'z', P('contact', 'epoxy', { layer: 'int' }));
    G.fix('pasint', function (g) {
      var M = function (p, m, o) { return P(p, m, Object.assign({ layer: 'int' }, o)); };
      [[YC + 0.16, 0.06, 0.96, 0, 0], [YC - 0.16, 0.06, 0.96, 0, 0], [YC, 0.38, 0.06, -0.48, 1], [YC, 0.38, 0.06, 0.48, 1]].forEach(function (q) { g.box(0.1, q[1], q[2], -1.25, q[0], q[3], 0x3f4a55, M('zct', 'plastic')); });
      g.box(0.24, 0.1, 0.5, 0.5, 0.24, 0, 0x3f4a55, M('zpd', 'plastic'));
      g.box(0.32, 0.24, 0.3, 0.85, 0.24, 0, 0x8a4b2e, M('vt', 'epoxy'));
      g.box(0.06, 0.03, 0.86, 1.25, 0.07, 0, GRN, M('gnd', 'paint')); g.rod([1.25, 0.07, 0.43], [1.15, 0.07, 0.58], 0.015, GRN, M('gnd', 'cable'));
      g.tube([[0.95, 0.12, -0.12], [0.88, 0.07, -0.4], [0.8, 0.04, -0.55]], 0.014, 0x378add, M('ctrl', 'cable'), { sides: 6 });
      g.box(0.14, 0.14, 0.14, -0.8, 0.28, 0.3, 0xb8743f, M('tc', 'coil')); g.cyl(0.025, 0.2, -0.8, 0.44, 0.3, SV, 'y', M('tc', 'silver'));
      g.spring([-0.55, 0.25, 0.3], [-0.2, 0.42, 0.3], 0.04, 6, 0.01, 0x6f8fae, M('handle', 'steel'));
      g.tube([[-0.25, 0.2, -0.2], [-0.6, 0.15, -0.35], [0.4, 0.1, -0.45], [0.75, 0.05, -0.55]], 0.012, 0x378add, M('ctrl', 'cable'), { sides: 6 });
    });
    PHS.forEach(function (ph) { if (VTPH.indexOf(ph) < 0) return; G.tube([[0.79, YC, PH[ph]], [0.79, 0.45, PH[ph]], [0.79, 0.36, ph === 'U' ? -0.1 : 0.1]], 0.014, 0xd85a30, P('vt', 'cable', { layer: 'int', side: 'ld', ph: ph }), { sides: 6 }); });
    if (st.vtDead) G.box(0.33, 0.06, 0.31, 0.85, 0.37, 0, 0x2a2320, P('vt', 'paint', { layer: 'int' }));
    G.box(0.05, 0.05, 0.05, -0.8, 0.38, 0.4, st.tcCur ? 0xffb020 : 0x5a4a3a, P('tc', 'glow', { layer: 'int', emit: st.tcCur ? 2 : 0.4 }));
    if ((st.arc || 0) > 0.05) PHS.forEach(function (ph) { G.tube([[-0.57, YC + 0.06, PH[ph]], [-0.5, YC + 0.18, PH[ph] + 0.03], [-0.42, YC + 0.12, PH[ph] - 0.02], [-0.36, YC + 0.24, PH[ph]]], 0.02, 0xb38cff, P('contact', 'arc', { layer: 'int', nopick: true }), { n: 4, sides: 6 }); });
    if (mode !== 'op') return;
    scene(G, st);
  }
  function sogWhy(s) { return s.vtDead ? 'VT が焼損している' : s.ctrlOff ? '制御線が外れている' : !ldLive(s) ? 'VT に電気が来ていない' : ''; }
  function ldLive(s) { return s.on > 0.5 && s.feeder !== false && s.line !== false && !s.test; }
  function srcLive(s) { return s.feeder !== false && s.line !== false && !s.test; }

  function scene(G, st) {
    var test = !!st.test;
    G.fix('scene', function (g) {
      PHS.forEach(function (ph) { var z = PH[ph] * 1.2; g.tube([[-4.2, LY, z], LINEEND[ph]], 0.025, BLK, P('line', 'cable', { side: 'line', ph: ph }), { smooth: false, sides: 6 }); });
      /* 変電所の遮断器 */
      g.box(0.7, 1.1, 1.3, -4.5, LY, 0, 0xdfe6ea, P('feeder', 'paint'), 0.05); g.decal(1.2, 0.36, -4.5, LY + 0.25, 0.652, { lines: ['変電所の', '遮断器'], fg: '#1a2a3a', px: 100, fs: 0.8 }, P('feeder'));
      /* 近所の家 */
      g.box(1.1, 0.8, 0.9, -3.45, -2.9, 0.4, 0xe7dcc8, P('nb', 'paint'), 0.03); g.plate([[-0.65, 0], [0.65, 0], [0, 0.5]], [], 1.0, -3.45, -2.5, 0.4, 0x9a4b3a, P('nb', 'paint'), {});
      g.tube([[-3.45, LY, PH.W * 1.2], [-3.45, 0.0, 0.5], [-3.45, -2.1, 0.5]], 0.015, BLK, P('nb', 'cable', { side: 'line' }), { sides: 6 });
      g.cyl(0.07, 5.6, -3.45, -0.5, 0.6, 0xb9b6ad, 'y', P('pole', 'ceramic'));
      /* キュービクル */
      g.box(1.4, 1.1, 1.3, 2.6, -2.75, 0.45, 0xc9d1d6, P('cub', 'paint', { shell: true, shellAlpha: 0.14 }), 0.04);
      g.decal(0.9, 0.16, 2.6, -2.35, 1.105, { t: 'キュービクル', fg: '#1a2a3a', px: 60, fs: 0.8 }, P('cub'));
      /* ケーブル */
      PHS.forEach(function (ph) {
        var z = CZ[ph];
        g.cyl(0.045, 0.22, CX, TOPY - 0.12, z, 0x3a3a38, 'y', P('cable', 'rubber')); g.cyl(0.07, 0.05, CX, TOPY - 0.03, z, DK, 'y', P('cable', 'steel'));
        g.box(0.05, 0.1, 0.035, CX, TOPY + 0.06, z, SV, P('cable', 'silver', { side: 'cable', ph: ph }));
        g.cyl(0.045, 0.22, CX, BOTY + 0.12, z, 0x3a3a38, 'y', P('cable', 'rubber')); g.cyl(0.07, 0.05, CX, BOTY + 0.03, z, DK, 'y', P('cable', 'steel'));
        g.box(0.05, 0.1, 0.035, CX, BOTY - 0.06, z, SV, P('cable', 'silver', { side: 'cable', ph: ph }));
        g.tube(CORE[ph], 0.03, BLK, P('cable', 'cable', { side: 'cable', ph: ph }), { sides: 7 });
      });
      g.tube([[CX, -1.2, 0], [CX, -1.4, 0], [CX, -1.6, 0]], 0.08, 0x1f1f1d, P('cable', 'rubber'), { sides: 10 });
      /* 接地 */
      g.box(0.5, 0.04, 0.32, GP[0], GP[1], GP[2], GRN, P('gnd', 'paint'));
      g.tube([[1.15, 0.06, 0.66], [1.1, -1.0, 0.9], [GP[0] + 0.05, GP[1] + 0.02, GP[2]]], 0.018, GRN, P('gnd', 'cable'), { sides: 6 });
      g.tube([[CX, BOTY + 0.2, CZ.W], [2.05, -2.25, 0.85], [GP[0] + 0.15, GP[1] + 0.02, GP[2] - 0.1]], 0.015, GRN, P('gnd', 'cable'), { sides: 6 });
    });
    var nbOn = st.feeder !== false;
    G.box(0.3, 0.22, 0.02, -3.45, -2.85, 0.86, nbOn ? 0xffd76a : 0x4a5560, P('nb', nbOn ? 'glow' : 'plastic', { emit: nbOn ? 2 : 0 }));
    G.cyl(0.07, 0.05, -4.5 + 0.2, LY - 0.35, 0.66, nbOn ? 0xc0392b : 0x2f8a4e, 'z', P('feeder', 'glow', { emit: 2 }));
    G.decal(0.4, 0.12, -4.5 - 0.12, LY - 0.35, 0.652, { t: nbOn ? '入' : '切', fg: '#1a2a3a', px: 40, fs: 0.85 }, P('feeder'));
    var lamp = ldLive(st) && !test;
    G.lathe([[0, 0], [0.12, 0], [0.14, 0.05], [0.14, 0.15], [0.1, 0.23], [0, 0.26]], 3.0, -2.9, 0.95, lamp ? 0xffd76a : 0x6f7a84, lamp ? P('cub', 'glow', { emit: 2.4 }) : P('cub', 'plastic'));
    /* 引込線と電源側リードの接続 */
    PHS.forEach(function (ph) { if (!test) G.rod(SRCEND[ph], LINEEND[ph], 0.03, BLK, P('bsrc', 'cable', { side: 'src', ph: ph })); });
    if (test) G.decal(0.9, 0.13, LX, LY - 0.55, 0.6, { t: '引込線と切り離し', fg: '#7a2118', bg: '#fcebe8', px: 50, fs: 0.8 }, P('line'));
    /* 運転中：負荷側リード → ケーブル上端 */
    if (!test) PHS.forEach(function (ph) { G.tube([[1.95, -0.29, PH[ph]], [2.3, -0.4, (PH[ph] + CZ[ph]) / 2], TOPLUG[ph]], 0.03, BLK, P('bload', 'cable', { side: 'ld', ph: ph }), { sides: 7 }); G.tube([BOTLUG[ph], [CX + 0.15, -2.4, CZ[ph]], [2.9, -2.75, 0.8]], 0.025, BLK, P('cub', 'cable', { side: 'cable', ph: ph }), { sides: 6 }); });
    /* 事故の場所 */
    if (st.faultOn === 'gf') G.tube([[CX + 0.15, -2.4, CZ.U], [CX + 0.05, -2.6, CZ.U + 0.1], [CX + 0.2, -2.8, CZ.U + 0.2], [GP[0] + 0.25, GP[1] + 0.03, GP[2] - 0.1]], 0.02, st.gfi ? 0xb38cff : 0x2a2320, P('cub', st.gfi ? 'arc' : 'rubber', { nopick: true }), { n: 3, sides: 6 });
    if (st.faultOn === 'sc') G.tube([[CX + 0.15, -2.4, CZ.U], [CX + 0.25, -2.5, 0], [CX + 0.15, -2.4, CZ.V]], 0.02, st.sci ? 0xb38cff : 0x2a2320, P('cub', st.sci ? 'arc' : 'rubber', { nopick: true }), { n: 3, sides: 6 });
    /* 電流（運転中） */
    if (!test) {
      PHS.forEach(function (ph) {
        var z = PH[ph], path = [[-4.2, LY, z * 1.2], LINEEND[ph], SRCEND[ph]].concat(srcLead(ph).slice().reverse(), [[-1.4, YC, z], [-0.15, YC, z], [1.4, YC, z]], ldLead(ph), [[1.95, -0.29, z], [2.3, -0.4, (z + CZ[ph]) / 2], TOPLUG[ph]], CORE[ph], [BOTLUG[ph], [CX + 0.15, -2.4, CZ[ph]]]);
        if (st.sci && (ph === 'U' || ph === 'V')) { G.flow(ph === 'V' ? path.slice().reverse() : path, { col: 'bad', speed: 1.6, n: 22, m: P('line') }); return; }
        if (st.gfi && ph === 'U') { G.flow(path.concat([[CX + 0.2, -2.8, CZ.U + 0.2], [GP[0] + 0.25, GP[1] + 0.03, GP[2] - 0.1]]), { col: 'bad', speed: 0.8, n: 22, m: P('line') }); return; }
        if (ldLive(st) && !st.faultOn) G.flow(path.concat([[2.9, -2.75, 0.8]]), { speed: 0.5, ac: true, n: 14, m: P('line') });
      });
      if (st.bf) VTPH.forEach(function (ph) { G.flow([[0.85, 0.24, 0], [0.79, 0.36, ph === 'U' ? -0.1 : 0.1], [0.79, 0.45, PH[ph]], [0.79, YC, PH[ph]], [1.4, YC, PH[ph]]], { col: 'bad', speed: 0.6, m: P('vt', null, { layer: 'int' }) }); });
      return;
    }
    /* ---- 耐圧試験の結線 ---- */
    G.box(0.1, 0.12, 0.1, PC[0], PC[1], PC[2], 0x8c2f1a, P('clip', 'paint', { side: 'clip' }));
    PHS.forEach(function (ph) {
      if (st.miss === ph) return;
      var L = LUGP[ph];
      G.tube([PC, [(PC[0] + L[0]) / 2, (PC[1] + L[1]) / 2 - 0.1, (PC[2] + L[2]) / 2], [L[0], L[1] - 0.05, L[2]]], 0.022, 0x8c2f1a, P('clip', 'cable', { side: 'clip' }), { sides: 6 });
      G.box(0.09, 0.07, 0.08, L[0], L[1] - 0.02, L[2], ZN, P('clip', 'paint'));
    });
    G.tube([PC, [2.5, -0.5, 0.25], [TOPLUG.U[0], TOPLUG.U[1] + 0.06, TOPLUG.U[2]]], 0.022, 0x8c2f1a, P('clip', 'cable', { side: 'clip' }), { sides: 6 });
    G.box(0.09, 0.07, 0.08, TOPLUG.U[0], TOPLUG.U[1] + 0.03, TOPLUG.U[2], ZN, P('clip', 'paint'));
    G.box(0.1, 0.12, 0.1, CC[0], CC[1], CC[2], 0x8c2f1a, P('clip', 'paint', { side: 'clip' }));
    PHS.forEach(function (ph) { var L = BOTLUG[ph]; G.tube([CC, [(CC[0] + L[0]) / 2, CC[1] - 0.05, (CC[2] + L[2]) / 2], [L[0], L[1] - 0.04, L[2]]], 0.022, 0x8c2f1a, P('clip', 'cable', { side: 'clip' }), { sides: 6 }); G.box(0.09, 0.07, 0.08, L[0], L[1] - 0.03, L[2], ZN, P('clip', 'paint')); });
    G.box(0.42, 0.26, 0.3, TS[0], TS[1], TS[2], 0xfdeee8, P('tester', 'paint'), 0.03); G.decal(0.38, 0.1, TS[0], TS[1] + 0.06, TS[2] + 0.152, { t: '耐圧試験器', fg: '#712b13', px: 50, fs: 0.8 }, P('tester'));
    G.box(0.08, 0.04, 0.02, TS[0], TS[1] - 0.06, TS[2] + 0.152, st.volt ? 0xff4a3a : 0x5a2f2f, P('tester', 'glow', { emit: st.volt ? 2 : 0.4 }));
    var feed = [[TS[0] + 0.21, TS[1] + 0.05, TS[2] - 0.05], [2.45, -2.45, 0.85], CC];
    G.tube(feed, 0.025, 0xd85a30, P('tester', 'cable', { side: 'clip' }), { sides: 6 });
    G.tube([[TS[0] - 0.2, TS[1] - 0.1, TS[2]], [1.45, -2.67, 1.0], [GP[0] + 0.2, GP[1] + 0.02, GP[2]]], 0.018, GRN, P('gnd', 'cable'), { sides: 6 });
    if (!st.volt) return;
    PHS.forEach(function (ph) {
      var pts = feed.concat([[BOTLUG[ph][0], BOTLUG[ph][1] - 0.04, BOTLUG[ph][2]]], CORE[ph].slice().reverse(), [TOPLUG[ph]]);
      if (ph === 'U') pts = pts.concat([[2.5, -0.5, 0.25], PC]);
      G.flow(pts, { speed: 0.6, m: P('cable') });
    });
    PHS.forEach(function (ph) {
      if (st.miss === ph) return;
      var L = LUGP[ph], z = PH[ph], r = [PC, [(PC[0] + L[0]) / 2, (PC[1] + L[1]) / 2 - 0.1, (PC[2] + L[2]) / 2], [L[0], L[1] - 0.05, L[2]]].concat(ldLead(ph).slice().reverse(), [[1.4, YC, z], [0.4, YC, z]]);
      if (st.on > 0.5) r = r.concat([[-0.15, YC, z], [-1.4, YC, z]], srcLead(ph));
      G.flow(r, { speed: 0.6, m: P('clip') });
    });
    if (st.miss && VTPH.indexOf(st.miss) >= 0) {
      var o = VTPH[0] === st.miss ? VTPH[1] : VTPH[0], m = st.miss;
      G.flow([[0.79, YC, PH[o]], [0.79, 0.45, PH[o]], [0.79, 0.36, o === 'U' ? -0.1 : 0.1], [0.85, 0.24, 0], [0.79, 0.36, m === 'U' ? -0.1 : 0.1], [0.79, 0.45, PH[m]], [0.79, YC, PH[m]], [1.4, YC, PH[m]]].concat(ldLead(m)), { col: 'bad', speed: 0.7, m: P('vt', null, { layer: 'int' }) });
    }
    if (st.volt === 'dc') PHS.forEach(function (ph) { var z = PH[ph]; G.flow([[1.25, YC, z], [1.25, 0.46, z], [1.25, 0.18, z], [1.25, 0.08, z], [1.25, 0.07, 0.4], [1.15, 0.07, 0.58]], { col: 'bad', speed: 0.5, m: P('la', null, { layer: 'int' }) }); });
    G.flow([[GP[0] + 0.15, GP[1] + 0.02, GP[2] - 0.1], [GP[0] + 0.2, GP[1] + 0.02, GP[2]], [1.45, -2.67, 1.0], [TS[0] - 0.2, TS[1] - 0.1, TS[2]]], { speed: 0.6, m: P('gnd') });
  }
  function tint(m, st, mode) {
    if (mode !== 'op' || !m.side) return null;
    var V = { c: [240, 153, 123], k: 0.62 }, A = { c: [239, 159, 39], k: 0.6 }, sd = m.side, ph = m.ph;
    if (!st.test) {
      if (sd === 'line') return st.feeder !== false ? V : null;
      if (sd === 'src') return srcLive(st) ? V : null;
      if (sd === 'ld' || sd === 'cable') return ldLive(st) || (st.bf && sd === 'ld') ? V : null;
      return null;
    }
    if (sd === 'line') return st.feeder !== false ? V : null;
    if (!st.volt) return null;
    if (sd === 'clip' || sd === 'cable') return V;
    if (sd === 'src') return st.on > 0.5 && st.miss !== ph ? V : null;
    if (sd === 'ld') { if (st.miss === ph) return VTPH.indexOf(ph) >= 0 ? A : null; return V; }
    return null;
  }
  function explode(part, m) {
    var E = { tank: [0, 1.4, 0], bsrc: [-0.5, 0, 0], bload: [0.5, 0, 0], handle: [-0.3, -0.2, 0.9], indicator: [0, 0, 0.9], contact: [0, 0.6, 0.4], arcch: [0, 0.95, 0.4], zct: [-0.3, 0.3, 0.5], ocr: [0, 0.4, 0.6], zpd: [0, -0.3, 0.7], vt: [0, -0.5, 0.9], la: [0.3, -0.4, 0.9], tc: [-0.3, -0.5, 0.9], sog: [0, 0, 0.8], vc: [0.2, -0.2, 1.0], ctrl: [0, -0.3, 0.3], gnd: [0.2, -0.3, 0.6], pole: [0, 0, -1.0] };
    return E[part] || [0, 0, 0];
  }
  var labels = [
    { part: 'bsrc', t: '電源側', p: [-2.1, 1.0, 0] }, { part: 'bload', t: '負荷側', p: [1.9, 0.3, 0] }, { part: 'handle', t: '操作ハンドル', p: [-0.95, 0.32, 0.66] }, { part: 'indicator', t: '入切表示', p: [-0.55, 0.52, 0.62] }, { part: 'gnd', t: '接地端子', p: [1.15, 0.1, 0.64], layer: 'ext-only' }, { part: 'sog', t: 'SOG制御装置', p: SG }, { part: 'vc', t: 'Vc端子', p: [SG[0] + 0.12, SG[1] - 0.24, SG[2] + 0.17] }, { part: 'ctrl', t: '制御線', p: [0.7, -0.6, -0.8] },
    { part: 'vt', t: 'VT（U–W間）', p: [0.85, 0.24, 0], layer: 'int' }, { part: 'la', t: 'LA', p: [1.25, 0.32, 0.35], layer: 'int' }, { part: 'zct', t: 'ZCT（電源側）', p: [-1.25, YC, -0.48], layer: 'int' }, { part: 'contact', t: '主接点', p: [-0.35, YC, 0.35], layer: 'int' }, { part: 'ocr', t: 'OCR', p: [0.2, YC, 0.35], layer: 'int' }, { part: 'zpd', t: 'ZPD', p: [0.5, 0.3, 0], layer: 'int' }, { part: 'tc', t: 'トリップコイル', p: [-0.8, 0.28, 0.3], layer: 'int' },
    { part: 'feeder', t: '変電所の遮断器', p: [-4.5, LY, 0], layer: 'int', when: function (s, m) { return m === 'op'; } }, { part: 'nb', t: '近所', p: [-3.45, -2.9, 0.4], layer: 'int', when: function (s, m) { return m === 'op'; } }, { part: 'cub', t: 'キュービクル', p: [2.6, -2.75, 0.45], layer: 'int', when: function (s, m) { return m === 'op'; } },
    { part: 'clip', t: '柱の上 4口クリップ', p: PC, layer: 'int', when: function (s, m) { return m === 'op' && s.test; } }, { part: 'tester', t: '耐圧試験器', p: TS, layer: 'int', when: function (s, m) { return m === 'op' && s.test; } },
    { t: 'U：VTの巻線を通って充電', p: [1.0, -0.6, -0.6], hot: true, layer: 'int', when: function (s) { return s.test && s.volt && s.miss === 'U'; } },
    { t: 'W：VTの巻線を通って充電', p: [1.0, -0.6, 0.6], hot: true, layer: 'int', when: function (s) { return s.test && s.volt && s.miss === 'W'; } },
    { t: 'V：試験されない', p: [1.0, -0.6, 0.62], hot: true, layer: 'int', when: function (s) { return s.test && s.volt && s.miss === 'V'; } },
    { t: 'LA に直流 → 動作のおそれ', p: [1.25, -0.2, -0.6], hot: true, layer: 'int', when: function (s) { return s.volt === 'dc'; } },
    { t: '電源側まで充電', p: [-2.2, 1.2, 0.6], hot: true, layer: 'int', when: function (s) { return s.test && s.on > 0.5 && s.volt; } },
    { t: 'VT 焼損', p: [0.85, 0.5, 0], hot: true, layer: 'int', when: function (s) { return s.vtDead; } },
    { t: '主回路側に高電圧', p: [1.4, 1.0, 0.3], hot: true, layer: 'int', when: function (s) { return s.bf; } },
    { t: '構内で地絡', p: [CX + 0.1, -2.7, CZ.U], hot: true, layer: 'int', when: function (s) { return s.faultOn === 'gf'; } },
    { t: '構内で短絡', p: [CX + 0.2, -2.5, 0], hot: true, layer: 'int', when: function (s) { return s.faultOn === 'sc'; } },
    { t: '近所も停電', p: [-3.45, -2.2, 0.4], hot: true, layer: 'int', when: function (s) { return s.feeder === false; } }
  ];

  /* ================= いじる ================= */
  function Seq(L) { var s = [], V = Object.assign({}, L); return { L: V, list: s, add: function (e) { if (Array.isArray(e)) e.forEach(this.add, this); else { if (e.st) Object.assign(V, e.st); s.push(e); } return this; } }; }
  function vtBurn(q) { if (q.L.vcGnd && !q.L.vtDead && ldLive(q.L)) { q.add({ t: 'Vc 端子が接地されているので、VT が焼損する', p: 'vt', s: 'ng', st: { vtDead: true } }); q.add({ t: 'SOG 制御装置の電源がなくなる', p: 'sog', s: 'ng' }); } }
  function gfSeq(q) {
    var w = sogWhy(q.L);
    q.add({ t: '構内のケーブルで1線地絡。地絡電流が流れる', p: 'cub', s: 'ng', st: { faultOn: 'gf', gfi: true } });
    q.add({ t: 'ZCT が零相電流、ZPD が零相電圧を検出する', p: 'zct' });
    if (w) {
      q.add({ t: w + 'ので、SOG 制御装置が動かない', p: 'sog', s: 'ng' });
      q.add({ t: '変電所で地絡を検出し、配電線ごと止める', p: 'feeder', s: 'ng', st: { feeder: false, gfi: false } });
      return { s: 'ng', t: '波及事故：近所まで停電した', x: '構内の地絡を PAS で切り離せなかったので、電力会社の遮断器が配電線ごと止めた。同じ配電線の近所も停電する。', hz: '内蔵 VT・制御線・SOG 制御装置を点検する。地絡の場所を直し、電力会社と連絡をとってから復旧する。', seq: q.list };
    }
    q.add({ t: '構内の地絡と判定し、トリップコイルに電流を流す', p: 'sog', st: { tcCur: true } });
    q.add({ t: 'トリップコイルが留め金を外し、PAS が開く', p: 'tc', st: { on: 0, tcCur: false }, d: 0.4 });
    q.add({ t: '地絡電流が止まる。配電線と近所はそのまま', p: 'nb', st: { gfi: false } });
    return { s: 'ok', t: 'PAS が構内の地絡を切り離した', x: '高圧の配電線（非接地）の地絡電流は小さく、PAS で切れる。方向性は、ZPD の零相電圧と ZCT の零相電流の向きから、構内の地絡か構外かを分ける（構外の地絡では開かない）。', hz: '構内は停電した。原因を直すまで投入しない。', seq: q.list };
  }
  function scSeq(q) {
    var V = q.L, w = sogWhy(V);
    q.add({ t: '構内で短絡。大きな短絡電流が流れる', p: 'cub', s: 'ng', st: { faultOn: 'sc', sci: true } });
    q.add({ t: 'OCR が過電流を検出する', p: 'ocr' });
    if (w) {
      q.add({ t: w + 'ので、SOG 制御装置が動かない', p: 'sog', s: 'ng' });
      q.add({ t: '変電所の遮断器が開く', p: 'feeder', s: 'ng', st: { feeder: false, sci: false } });
      q.add({ t: '再送電しても短絡が残っていて、また開く', p: 'feeder', s: 'ng' });
      return { s: 'ng', t: '波及事故：近所まで停電したまま', x: 'SOG 制御装置が動かないので、配電線が停電しているあいだに PAS が開けなかった。短絡が残っているので、再送電しても電力会社の遮断器がまた開く。', hz: 'PAS の操作ひもで「切」にし、電力会社に連絡する。', seq: q.list };
    }
    if (V.lockBad) {
      q.add({ t: 'ロックが働かず、すぐにトリップコイルが動く', p: 'sog', s: 'ng', st: { tcCur: true } });
      q.add({ t: 'PAS が短絡電流を流したまま開こうとする', p: 'contact', s: 'ng', st: { on: 0, arc: 1, tcCur: false }, d: 0.4 });
      q.add({ t: 'PAS は短絡電流を切れない。アークが続く', p: 'arcch', s: 'ng', w: 2 });
      q.add({ t: '変電所の遮断器が開いて、やっと止まる', p: 'feeder', s: 'ng', st: { feeder: false, sci: false, arc: 0 } });
      return { s: 'ng', t: 'PAS が短絡電流を切ろうとした', x: 'PAS（気中負荷開閉器）は負荷電流は切れるが、短絡電流を切る能力はない。アークで接点や消弧室が損傷するおそれがある（大きさは表さない）。結局、電力会社の遮断器が開くまで止まらない。', hz: '過電流ロックの動作は、SOG の試験器で点検のたびに確かめる。', seq: q.list };
    }
    q.add({ t: 'SOG 制御装置が引外しをロックする（PAS は開かない）', p: 'sog', st: { locked: true } });
    q.add({ t: '変電所の遮断器が開き、配電線が停電する', p: 'feeder', s: 'warn', st: { feeder: false, sci: false } });
    q.add({ t: '無電圧になったのを確かめ、トリップコイルを動かす', p: 'tc', st: { tcCur: true } });
    q.add({ t: 'PAS が開く。電流はもう流れていない', p: 'contact', st: { on: 0, tcCur: false, locked: false }, d: 0.4 });
    q.add({ t: '変電所が再送電する。近所はもどる', p: 'nb', st: { feeder: true } });
    return { s: 'warn', t: '近所は短い停電で済んだ', x: 'PAS は短絡電流を切れないので、OCR で過電流を見たら引外しをロックし（過電流ロック）、電力会社の遮断器が開いて無電圧になってから開く。開くための電気は、SOG 制御装置が停電前にためておいたもの（ため方は機種の取扱説明書で確かめる）。', hz: '構内は停電したまま。原因を直してから投入する。', seq: q.list };
  }
  function energize(q) { vtBurn(q); var V = q.L; if (!ldLive(V)) return null; if (V.faultOn === 'gf') return gfSeq(q); if (V.faultOn === 'sc') return scSeq(q); return null; }
  var ops = {
    init: { on: 1, feeder: true, line: true, faultOn: '', gfi: false, sci: false, locked: false, lockBad: false, vcGnd: false, vtDead: false, ctrlOff: false, tcCur: false, arc: 0, test: false, miss: '', volt: '', laHurt: false, bf: false, vtHot: false },
    hello: '橙色の名前か、下のボタンを押してください', about: 'はじめは「入」で、構内に電気が届いている状態。構内で地絡・短絡させると、SOG が何をするかを確かめられます。耐圧試験の結線にすると、クリップのつかみ忘れや直流の試験も試せます。',
    tries: [
      { t: '構内で地絡すると？', ops: ['gf'] },
      { t: '構内で短絡すると？', ops: ['sc'] },
      { t: 'Vc端子を接地してから地絡', ops: ['vcgnd', 'gf'] },
      { t: '過電流ロックが働かないと？', ops: ['lockf', 'sc'] },
      { t: '耐圧試験：VTの相をつかみ忘れ', ops: ['handle', 'test', 'miss', 'ac'] },
      { t: '耐圧試験：直流でかけると？', ops: ['handle', 'test', 'dc'] },
      { t: 'P1・P2に別電源をかけると？', ops: ['p1p2'] }
    ],
    read: function (s) {
      var r = [['PAS', s.on > 0.5 ? '入' : '切', s.on > 0.5 ? 'warn' : 'good'], ['配電線', s.test ? '引込線と切り離し' : s.feeder === false ? '変電所で遮断' : '送電中', s.feeder === false ? 'on' : ''], ['近所', s.feeder === false ? '停電' : '点灯', s.feeder === false ? 'on' : ''], ['SOG 制御装置', sogWhy(s) ? '電源なし' : '電源あり', s.vtDead || s.ctrlOff ? 'on' : ''], ['内蔵 VT', s.vtDead ? '焼損' : s.vtHot ? '電流が流れる' : s.bf ? '逆に昇圧' : '正常', s.vtDead || s.vtHot || s.bf ? 'on' : ''], ['事故', s.faultOn === 'gf' ? '構内で地絡' : s.faultOn === 'sc' ? '構内で短絡' : 'なし', s.faultOn ? 'warn' : '']];
      if (s.test) r.push(['試験電圧', s.volt === 'ac' ? '交流 10,350V' : s.volt === 'dc' ? '直流 20,700V' : 'なし', s.volt === 'dc' ? 'on' : ''], ['つかみ忘れ', s.miss || 'なし', s.miss ? 'on' : '']);
      if (s.laHurt) r.push(['内蔵 LA', '傷んだおそれ', 'on']);
      return r;
    },
    list: [
      { id: 'handle', g: '地上から操作', t: function (L) { return L.on > 0.5 ? '操作ひもで「切」にする' : '操作ひもで「入」にする'; }, tag: '操作ひも', part: 'handle', at: [-0.5, -1.4, 0.95], do: function (L) {
        if (L.test && L.volt) return { s: 'ng', t: '試験電圧をかけたまま操作しない', x: '先に試験電圧を止める。', seq: [] };
        var q = Seq(L);
        if (L.on > 0.5) {
          q.add({ t: '操作ひもを引いて、ハンドルを「切」へ', p: 'handle', d: 0.3 }); q.add({ t: '主接点が3相同時に開く', p: 'contact', st: { on: 0 }, d: 0.5 });
          if (ldLive(L)) q.add({ t: '構内が停電。内蔵 VT も止まる', p: 'cub' });
          return { t: 'PAS を「切」にした', x: ldLive(L) ? '負荷電流は PAS で切れる（負荷開閉器）。SOG 制御装置の電源（内蔵 VT）も止まる。' : '主接点が開いた。', seq: q.list };
        }
        q.add({ t: '操作ひもを引いて、ハンドルを「入」へ', p: 'handle', d: 0.3 }); q.add({ t: '主接点が3相同時に閉じる', p: 'contact', st: { on: 1 }, d: 0.5 });
        if (ldLive(q.L)) q.add({ t: '構内に電気が届き、内蔵 VT から SOG に電源が入る', p: 'vt' });
        var r = energize(q); if (r) { r.hz = (r.hz ? r.hz + ' ' : '') + '事故を残したまま投入しない。'; return r; }
        return { s: q.L.vtDead && L.vcGnd ? 'ng' : 'ok', t: 'PAS を「入」にした', x: q.L.vtDead && L.vcGnd ? '入れた瞬間に VT が焼損した。SOG 制御装置は動かない。' : L.test ? '試験の結線のまま「入」。試験電圧をかけると電源側まで届く。' : ldLive(q.L) ? '構内に電気が届いた。' : '配電線が停電しているので、まだ電気は来ない。', seq: q.list };
      } },
      { id: 'feeder', g: '地上から操作', t: '配電線に再送電する（電力会社）', part: 'feeder', tag: '再送電', at: [-4.5, LY + 0.5, 0.65], show: function (L) { return L.feeder === false; }, do: function (L) {
        var q = Seq(L); q.add({ t: '変電所の遮断器が入り、配電線に電気がもどる', p: 'feeder', st: { feeder: true } });
        var r = energize(q); if (r) return r;
        return { t: '配電線に電気がもどった', x: L.on > 0.5 && !L.test ? '構内にも電気が届いた。' : 'PAS は「切」なので、構内は停電のまま。', seq: q.list };
      } },
      { id: 'gf', g: '構内で事故を起こす', bad: true, t: function (L) { return L.faultOn === 'gf' ? '地絡を直す' : '構内で地絡させる'; }, on: function (L) { return L.faultOn === 'gf'; }, part: 'cub', tag: '地絡', at: [CX + 0.1, -2.65, CZ.U + 0.5], do: function (L) {
        if (L.faultOn === 'gf') return { t: '地絡を直した', x: 'PAS を「入」にすれば送電できる。', seq: [{ t: '地絡した箇所を直す', p: 'cub', st: { faultOn: '', gfi: false } }] };
        if (L.faultOn) return { s: 'warn', t: '先に短絡を直す', x: '事故は1つずつ試す。', seq: [] };
        if (L.test) return { s: 'warn', t: '試験を終えてから', x: '耐圧試験の結線のあいだは、事故の場面は試せない。', seq: [] };
        if (!ldLive(L)) return { s: 'warn', t: '地絡した状態にした', x: 'いまは構内に電気が来ていない。PAS を入れたり再送電したりすると、どうなるか試せる。', seq: [{ t: '構内のケーブルが地絡する', p: 'cub', s: 'warn', st: { faultOn: 'gf' } }] };
        return gfSeq(Seq(L));
      } },
      { id: 'sc', g: '構内で事故を起こす', bad: true, t: function (L) { return L.faultOn === 'sc' ? '短絡を直す' : '構内で短絡させる'; }, on: function (L) { return L.faultOn === 'sc'; }, part: 'ocr', tag: '短絡', at: [CX + 0.35, -2.45, 0.6], do: function (L) {
        if (L.faultOn === 'sc') return { t: '短絡を直した', x: 'PAS を「入」にすれば送電できる。', seq: [{ t: '短絡した箇所を直す', p: 'cub', st: { faultOn: '', sci: false } }] };
        if (L.faultOn) return { s: 'warn', t: '先に地絡を直す', x: '事故は1つずつ試す。', seq: [] };
        if (L.test) return { s: 'warn', t: '試験を終えてから', x: '耐圧試験の結線のあいだは、事故の場面は試せない。', seq: [] };
        if (!ldLive(L)) return { s: 'warn', t: '短絡した状態にした', x: 'いまは構内に電気が来ていない。PAS を入れたり再送電したりすると、どうなるか試せる。', seq: [{ t: '構内で U–V 間が短絡する', p: 'cub', s: 'warn', st: { faultOn: 'sc' } }] };
        return scSeq(Seq(L));
      } },
      { id: 'vcgnd', g: 'わざと故障させる', bad: true, t: function (L) { return L.vcGnd ? 'Vc 端子の接地線を外す' : 'Vc 端子を接地してしまう'; }, on: function (L) { return L.vcGnd; }, part: 'vc', tag: 'Vc端子', at: [SG[0] + 0.12, SG[1] - 0.24, SG[2] + 0.17], do: function (L) {
        if (L.vcGnd) return { t: '接地線を外した', x: L.vtDead ? 'VT は焼損したまま。直すには「内蔵 VT・LA を直す」。' : '', seq: [{ t: 'Vc 端子から接地線を外す', p: 'vc', st: { vcGnd: false } }] };
        var q = Seq(L); q.add({ t: '緑色の Vc 端子を、接地線につないでしまう', p: 'vc', s: 'warn', st: { vcGnd: true } }); vtBurn(q);
        return q.L.vtDead && !L.vtDead ? { s: 'ng', t: 'VT が焼損した', x: '戸上電機の資料は、Vc 端子は緑色だが接地の箇所ではなく、接地すると VT が焼損するとしている（焼損に至るしくみは、このページでは確かめていない）。見た目は何も変わらず、構内に電気も届いたまま。', hz: 'このまま構内で地絡すると、SOG 制御装置が動かず、波及事故になる。', seq: q.list } : { s: 'warn', t: 'Vc 端子を接地した', x: 'いまは VT に電気が来ていない。このまま電気が来ると VT が焼損する。', seq: q.list };
      } },
      { id: 'ctrl', g: 'わざと故障させる', bad: true, t: function (L) { return L.ctrlOff ? '制御線をつなぎ直す' : '制御線を外す'; }, on: function (L) { return L.ctrlOff; }, part: 'ctrl', do: function (L) { return L.ctrlOff ? { t: '制御線をつないだ', x: 'SOG 制御装置が働ける。', seq: [{ t: '制御線をつなぎ直す', p: 'ctrl', st: { ctrlOff: false } }] } : { s: 'warn', t: '制御線が外れた', x: 'SOG 制御装置に VT の電源も ZCT の信号も届かない。PAS は「入」のままで、見た目は変わらない。', seq: [{ t: 'PAS と SOG 制御装置のあいだの制御線が外れる', p: 'ctrl', s: 'warn', st: { ctrlOff: true } }] }; } },
      { id: 'lockf', g: 'わざと故障させる', bad: true, t: function (L) { return L.lockBad ? '過電流ロックを直す' : '過電流ロックが働かないようにする'; }, on: function (L) { return L.lockBad; }, part: 'ocr', do: function (L) { return L.lockBad ? { t: '過電流ロックを直した', x: '', seq: [{ t: 'SOG 制御装置を交換する', p: 'sog', st: { lockBad: false } }] } : { s: 'warn', t: '見た目は正常と同じ', x: '短絡したときに違いが出る。', seq: [{ t: '過電流ロックが働かなくなる', p: 'sog', s: 'warn', st: { lockBad: true } }] }; } },
      { id: 'p1p2', g: 'わざと故障させる', bad: true, t: function (L) { return L.bf ? 'P1・P2 の別電源を外す' : 'P1・P2 に別電源 AC100V をかける'; }, on: function (L) { return L.bf; }, part: 'ctrl', do: function (L) {
        if (L.bf) return { t: '別電源を外した', x: '', seq: [{ t: 'P1・P2 から別電源を外す', p: 'ctrl', st: { bf: false } }] };
        if (L.ctrlOff) return { t: 'VT にはつながっていない', x: '制御線を外しているので、P1・P2 にかけた電源は VT に届かない。SOG 制御装置の試験の方法は、その機種の取扱説明書に従う。', seq: [] };
        if (L.test) return { s: 'warn', t: '試験を終えてから', x: '耐圧試験の結線のあいだは試せない。', seq: [] };
        var q = Seq(L); q.add({ t: '制御線をつないだまま、P1・P2 に AC100V をかける', p: 'ctrl', s: 'ng', st: { bf: true } }); q.add({ t: 'VT が逆向きに働き、主回路側に高電圧が出る', p: 'vt', s: 'ng' });
        if (L.on > 0.5) q.add({ t: '「入」なので、電源側の配電線にも出るおそれ', p: 'bsrc', s: 'ng' });
        return { s: 'ng', t: '主回路側に高電圧が出た', x: '戸上電機は、VT 内蔵形・VT・LA 内蔵形では、制御線をつないだまま P1・P2 に別の電源（AC100/110V）をかけないよう示している。VT を通して主回路側に高電圧が出て、感電や VT 焼損のおそれがある（大きさは表さない）。', hz: '停電作業中でも、P1・P2 に電源をかけると主回路が充電される。', seq: q.list };
      } },
      { id: 'repair', g: 'わざと故障させる', t: '内蔵 VT・LA を直す', part: 'vt', show: function (L) { return L.vtDead || L.laHurt; }, do: function (L) {
        if (L.vcGnd) return { s: 'warn', t: '先に Vc 端子の接地線を外す', x: 'つないだままでは、また焼損する。', seq: [] };
        return { t: '内蔵 VT・LA を直した', x: 'VT・LA は PAS に内蔵なので、現場で取り替えられない。修理か交換かはメーカーに相談する。', seq: [{ t: '内蔵 VT・LA を交換する（模型）', p: 'vt', st: { vtDead: false, laHurt: false, vtHot: false } }] };
      } },
      { id: 'test', g: '耐圧試験', t: function (L) { return L.test ? '試験を終えて、もとにもどす' : '耐圧試験の結線にする'; }, on: function (L) { return L.test; }, part: 'clip', tag: '耐圧試験', at: PC, do: function (L) {
        if (L.test) return { t: '試験を終えた', x: 'クリップを外し、引込線をつなぎ直した。', seq: [{ t: '試験電圧を止め、クリップを外す', p: 'clip', st: { volt: '', vtHot: false, miss: '' } }, { t: '引込線をつなぎ直す', p: 'bsrc', st: { test: false, line: true } }] };
        if (L.faultOn) return { s: 'warn', t: '先に事故を直す', x: '', seq: [] };
        return { t: '耐圧試験の結線にした', x: '竣工検査の形（VCT はまだ付いていない）。柱の上の4口クリップで PAS の負荷側 U・V・W とケーブル1心、キュービクル側の4口クリップで3心を三線短絡して試験器へ。PAS 3点・ケーブル上端3点・下端3点の9つの点が1つにつながる。', hz: '制御線・SOG 制御装置の処置は、その機種の取扱説明書に従う。Vc 端子は接地しない。', seq: [{ t: '電源側が引込線と切り離されているのを確かめる', p: 'bsrc', st: { test: true, line: false } }, { t: '柱の上：U・V・W とケーブル1心をクリップ', p: 'clip' }, { t: 'キュービクル側：3心を三線短絡し、試験器へ', p: 'tester' }] };
      } },
      { id: 'miss', g: '耐圧試験', t: function (L) { return 'つかみ忘れる相を変える（いま：' + (L.miss || 'なし') + '）'; }, show: function (L) { return L.test; }, part: 'clip', do: function (L) {
        if (L.volt) return { s: 'warn', t: '試験電圧を止めてから', x: '', seq: [] };
        var n = { '': 'U', U: 'V', V: 'W', W: '' }[L.miss || ''];
        return { s: n ? 'warn' : 'ok', t: n ? '柱の上で ' + n + ' をつかみ忘れた' : '全部つかんだ', x: n ? (VTPH.indexOf(n) >= 0 ? n + ' は VT につながる相。試験電圧をかけると違いが出る。' : 'V は VT につながらない相。') : '9つの点が全部つながった。', seq: [{ t: n ? n + ' のクリップを外す' : '全部の相をつかむ', p: 'clip', st: { miss: n } }] };
      } },
      { id: 'ac', g: '耐圧試験', t: function (L) { return L.volt === 'ac' ? '試験電圧を止める' : '交流 10,350V をかける'; }, show: function (L) { return L.test && L.volt !== 'dc'; }, part: 'tester', do: function (L) {
        if (L.volt) return { t: '試験電圧を止めた', x: 'ケーブルと PAS に残った電荷は、接地して放電してから触れる。', seq: [{ t: '試験電圧を下げて止める', p: 'tester', st: { volt: '', vtHot: false } }] };
        var q = Seq(L); q.add({ t: '交流 10,350V をかける', p: 'tester', st: { volt: 'ac' } });
        if (L.miss && VTPH.indexOf(L.miss) >= 0) {
          q.add({ t: 'つかみ忘れた ' + L.miss + ' は、VT の巻線を通って充電される', p: 'vt', s: 'ng', st: { vtHot: true } }); q.add({ t: 'VT の両端に電位差。電圧と電流がかかる', p: 'vt', s: 'ng' });
          return { s: 'ng', t: 'VT に電流が流れた（焼損のおそれ）', x: 'つかみ忘れた ' + L.miss + ' には、VT の巻線という細い道しか残らない。' + L.miss + ' の対地静電容量を充電する電流（赤い粒）が、全部 VT の巻線を通る。', hz: '戸上電機は、一相ごとの耐電圧試験は VT が焼損するので行わないよう示している。PAS の U・V・W は柱の上で必ず全部つかむ。', seq: q.list };
        }
        if (L.miss) { q.add({ t: 'V には試験電圧が届かない', p: 'clip', s: 'warn' }); return { s: 'warn', t: 'V が試験されていない', x: 'V は VT とつながっていないので、VT を通る電流の通り道がない。VT は守られるが、試験範囲が欠ける。充電電流が計算値より小さくなる。', hz: 'どの2相に VT がつながるかは機種で異なる。機種を問わず、どの相も必ずつかむ。', seq: q.list }; }
        q.add({ t: '9つの点が同じ電位。VT の巻線に電流は流れない', p: 'vt' }); q.add({ t: 'LA には 10,350V。AC12kV 未満の範囲', p: 'la' });
        if (L.on > 0.5) q.add({ t: '「入」なので、電源側ブッシングまで充電される', p: 'bsrc', s: 'warn' });
        return { s: L.on > 0.5 ? 'warn' : 'ok', t: '3相一括で試験できた', x: '黄色い粒は充電電流の往路（試験器 → 各心・PAS 負荷側）と帰路（遮へい層・外箱 → 接地 → 試験器 E）。' + (L.on > 0.5 ? '「入」なので電源側リードまで充電され、その分だけ充電電流も増える。' : ''), hz: L.on > 0.5 ? '引込線から確実に切り離されていることが前提。戸上電機の資料で入・切の指定は確認できていない（日本高圧電気の取扱説明書は、ケーブルを含む試験で「切」を指定）。' : '', seq: q.list };
      } },
      { id: 'dc', g: '耐圧試験', t: function (L) { return L.volt === 'dc' ? '直流を止める' : '直流 20,700V をかける'; }, show: function (L) { return L.test && L.volt !== 'ac'; }, part: 'la', do: function (L) {
        if (L.volt) return { t: '直流を止めた', x: 'ケーブルに残った電荷は、接地して放電してから触れる。', seq: [{ t: '直流を止めて放電する', p: 'tester', st: { volt: '' } }] };
        return { s: 'ng', t: '内蔵 LA に電流が流れた', x: 'LA の動作開始電圧（17kV以上・波高値）を超えるおそれがあり、ZnO 素子に電流が流れて LA を傷める。', hz: 'LA 内蔵形は、戸上電機の資料で AC12kV 以上・DC17kV 以上をかけないよう示されている。日本高圧電気も、LA 内蔵形では直流耐電圧試験を行わないとしている。', seq: [{ t: '直流 20,700V をかける', p: 'tester', st: { volt: 'dc' } }, { t: 'LA の動作開始電圧 17kV以上（波高値）を超えるおそれ', p: 'la', s: 'ng' }, { t: 'ZnO 素子に電流が流れ、LA を傷める', p: 'la', s: 'ng', st: { laHurt: true } }] };
      } }
    ]
  };

  /* ================= 順番に見る ================= */
  var base = Object.assign({}, ops.init);
  var T0 = { test: true, line: false, faultOn: '', gfi: false, sci: false, feeder: true, vtDead: false, ctrlOff: false, vcGnd: false, bf: false, laHurt: false, vtHot: false };
  var scenarios = [
    { name: 'SOG：構内で地絡', steps: [
      { t: '構内に電気が届いている', x: 'PAS は「入」。内蔵 VT から SOG 制御装置に電源が入っている（緑の表示灯）。', s: 'ok', st: { on: 1, test: false, line: true, feeder: true, faultOn: '', gfi: false, sci: false, tcCur: false, miss: '', volt: '', vtDead: false, ctrlOff: false, vcGnd: false, bf: false } },
      { t: '構内で1線地絡', x: '地絡電流（赤い粒）が流れる。ZCT が零相電流、ZPD が零相電圧を検出し、SOG 制御装置が向きから構内の地絡と判定する。', s: 'ng', st: { faultOn: 'gf', gfi: true } },
      { t: 'トリップコイルで PAS が開く', x: '地絡電流は小さいので PAS で切れる。配電線と近所はそのまま。', s: 'ok', st: { tcCur: false, on: 0, gfi: false } }
    ] },
    { name: 'SOG：構内で短絡', steps: [
      { t: '構内で短絡。OCR が過電流を検出', x: 'PAS は短絡電流を切れないので、SOG 制御装置は引外しをロックする（過電流ロック）。', s: 'ng', st: { on: 1, test: false, line: true, feeder: true, faultOn: 'sc', sci: true, gfi: false, locked: true, tcCur: false, miss: '', volt: '', vtDead: false, ctrlOff: false, vcGnd: false, bf: false } },
      { t: '変電所の遮断器が開く', x: '配電線ごと停電し、短絡電流が止まる。近所も一時停電する。', s: 'warn', st: { feeder: false, sci: false } },
      { t: '無電圧のあいだに PAS が開く', x: 'ためておいた電気でトリップコイルを動かし、電流が流れていないうちに開く。', s: 'ok', st: { on: 0, locked: false } },
      { t: '再送電で近所はもどる', x: '構内を切り離したので、変電所が再送電しても事故は残らない。', s: 'ok', st: { feeder: true } }
    ] },
    { name: '耐圧試験：3相一括（PAS切）', steps: [
      { t: '結線：柱の上とキュービクル側でクリップ', x: '柱の上の4口クリップで PAS の負荷側 U・V・W とケーブル1心、キュービクル側の4口クリップで3心を三線短絡して試験器へ。PAS 3点・ケーブル上端3点・下端3点の9つの点が1つにつながる。', s: 'ok', st: Object.assign({}, T0, { on: 0, volt: '', miss: '' }) },
      { t: '交流 10,350V をかける', x: '9つの点が同じ電位になる。VT の両端（2相）も同じ電位なので、VT の巻線に電流は流れない。黄色い粒は充電電流の往路（試験器 → 各心・PAS 負荷側）と帰路（遮へい層・外箱 → 接地 → 試験器 E）。LA には 10,350V がかかるが、AC12kV 未満の範囲。', s: 'ok', st: { volt: 'ac' }, hz: '制御線・SOG 制御装置の処置は、その機種の取扱説明書に従う。Vc 端子は接地しない（VT 焼損）。' }
    ] },
    { name: '耐圧試験：PAS入', steps: [
      { t: 'PAS を「入」にして試験電圧をかける', x: '主接点を通って、電源側ブッシングと電源側リードまで充電される。その先に電線がつながっていれば、そこまで充電され、充電電流も増える。', s: 'warn', st: Object.assign({}, T0, { on: 1, volt: 'ac', miss: '' }), hz: '引込線（配電線側）から確実に切り離されていることが前提。戸上電機の資料で入・切の指定は確認できていない（日本高圧電気の取扱説明書は、ケーブルを含む試験で「切」を指定）。' }
    ] },
    { name: 'VTの相をつかみ忘れ', steps: [
      { t: '柱の上で、VT につながる相（図では U。W でも同じ）をつかみ忘れる', x: 'つかみ忘れた U には、VT の巻線という細い道しか残らない。U の対地静電容量を充電する電流（赤い粒）が、全部 VT の巻線を通る。巻線の両端に電位差ができ、VT に電圧と電流がかかる。', s: 'ng', st: Object.assign({}, T0, { on: 0, volt: 'ac', miss: 'U', vtHot: true }), hz: '戸上電機は、一相ごとの耐電圧試験は VT が焼損するので行わないよう示している。PAS の U・V・W は柱の上で必ず全部つかむ。' }
    ] },
    { name: 'VTのない相をつかみ忘れ', steps: [
      { t: '柱の上で、VT につながらない V 相をつかみ忘れる', x: 'V は VT とつながっていないので、VT を通る電流の通り道がない。V は試験されないだけで、VT は守られる。ただし試験範囲が欠ける。', s: 'warn', st: Object.assign({}, T0, { on: 0, volt: 'ac', miss: 'V' }), hz: 'どの2相に VT がつながるかは機種で異なる。機種を問わず、どの相も必ずつかむ。' }
    ] },
    { name: '直流で試験', steps: [
      { t: '直流 20,700V をかける', x: 'LA の動作開始電圧（17kV以上・波高値）を超えるおそれがあり、ZnO 素子に電流が流れて LA を傷める。', s: 'ng', st: Object.assign({}, T0, { on: 0, volt: 'dc', miss: '' }), hz: 'LA 内蔵形は、戸上電機の資料で AC12kV 以上・DC17kV 以上をかけないよう示されている。' }
    ] }
  ];
  function stateList(st) {
    if (st.test) return [['PAS', st.on > 0.5 ? '入' : '切', st.on > 0.5], ['試験電圧', st.volt === 'dc' ? '直流 20,700V' : st.volt ? '交流 10,350V' : 'なし', st.volt === 'dc'], ['つかみ忘れ', st.miss || 'なし', !!st.miss], ['VT の巻線', st.miss && VTPH.indexOf(st.miss) >= 0 && st.volt ? '電流が流れる' : '電流なし', !!(st.miss && VTPH.indexOf(st.miss) >= 0 && st.volt)]];
    return [['PAS', st.on > 0.5 ? '入' : '切', false], ['配電線', st.feeder === false ? '停電' : '送電中', st.feeder === false], ['事故', st.faultOn === 'gf' ? '地絡' : st.faultOn === 'sc' ? '短絡' : 'なし', !!(st.gfi || st.sci)], ['引外し', st.locked ? 'ロック中' : '—', false]];
  }
  function svgUpdate(svg, st) {
    var q = function (id) { return svg.querySelector('#' + id); };
    PHS.forEach(function (ph) { var e = q('ps-clip-' + ph); if (e) e.style.display = st.test && st.miss !== ph ? '' : 'none'; });
    var Y = { U: 60, V: 100, W: 140 }; PHS.forEach(function (ph) { var sw = q('ps-sw-' + ph); if (sw) sw.setAttribute('d', st.on > 0.5 ? 'M110 ' + Y[ph] + ' H150' : 'M110 ' + Y[ph] + ' L146 ' + (Y[ph] - 18)); });
    var sh = function (id, on) { var e = q(id); if (e) e.style.display = on ? '' : 'none'; };
    sh('ps-on', st.test && st.on > 0.5 && st.volt); sh('ps-dc', st.volt === 'dc'); sh('ps-vtbad', !!(st.test && st.volt && (st.miss === 'U' || st.miss === 'W')) || st.vtDead); sh('ps-test', !!st.test); sh('ps-line', !st.test);
    var f = q('ps-feeder'); if (f) f.textContent = st.feeder === false ? '配電線：変電所で遮断' : '';
  }
  var MODEL = {
    title: 'VT・LA内蔵PAS', parts: parts,
    partOrder: ['tank', 'bsrc', 'bload', 'handle', 'indicator', 'gnd', 'contact', 'arcch', 'zct', 'ocr', 'zpd', 'vt', 'la', 'tc', 'sog', 'vc', 'ctrl', 'pole', 'line', 'feeder', 'nb', 'cable', 'cub', 'clip', 'tester'],
    initial: base, build: build, tint: tint, labels: labels, explode: explode, ops: ops, scenarios: scenarios, stateList: stateList, svg: '#pasWire', svgUpdate: svgUpdate,
    view: { yaw: -0.35, pitch: 0.25 },
    modeView: { op: { yaw: -0.3, pitch: 0.16, zoom: 1.15, target: [-0.7, -0.45, 0] } },
    views: { front: { label: '正面', yaw: 0, pitch: 0.1 }, pas: { label: 'PASに寄る', yaw: -0.4, pitch: 0.3, zoom: 2.0, target: [0, 0.5, 0], mode: 'int' }, sog: { label: 'SOGとVc端子', yaw: -0.5, pitch: 0.15, zoom: 2.6, target: [0.62, -1.5, -0.85] }, pole: { label: '柱の上のクリップ', yaw: -0.42, pitch: 0.22, zoom: 2.0, target: [2.2, -0.4, 0.25], mode: 'op' }, cub: { label: 'キュービクル側', yaw: -0.3, pitch: 0.45, zoom: 2.0, target: [2.45, -2.35, 0.55], mode: 'op' } },
    banner: { ext: ['参考：戸上電機 KLT-PA-D2N11LT', '!外形の寸法比・端子の向きは外形図と未照合'], int: ['!内部は模式：部品の形・位置は実機と異なる', '並び順は取扱説明書の接続図どおり：電源側 → ZCT → 主接点 → OCR・ZPD・VT・LA → 負荷側'], op: ['!内部と場面は模式・VTはU–W間', '電流の大きさと時間は表さない'], wire: [] }
  };
  if (typeof window !== 'undefined') { window.HV_MODELS = window.HV_MODELS || {}; window.HV_MODELS.pas = MODEL; }
  if (typeof module !== 'undefined' && module.exports) module.exports = MODEL;
})();
