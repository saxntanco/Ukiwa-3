/* 計器用変圧器 VT（参考：三菱電機 PD-100HF 6600/110V・ヒューズ付・モールド形）
   資料で確かめたこと
   ・外観：うきわメモの利用者が撮った実機写真（一方向）。銘板の値 6600/110V、1.0・1P、100VA、耐電圧 22/60kV、制限負荷 200VA
   ・外形の比：三菱計器用変成器カタログ p.63 図2（PD-50HF・PD-100HF形）：幅155・奥行195・高さ173、一次端子 U–V の間隔90、
     取付寸法 90×140（4-M8）、取付脚の長さ160、鉄心部の奥行 約105（図からの読み取り。灰色の本体として描いた）、質量8.5kg
   ・ヒューズ：PL-G 7.2/3.6kV T1A 40kA（仕様）、φ15×110（ヒューズカタログ p.7）。一次側ヒューズは VT 自体を守るためではなく、
     VT が絶縁破壊したとき主回路の短絡事故に広がる前に VT 回路を切り離すため（カタログ p.12）。
     二次の短絡は禁止（p.5）、外箱・取付足は接地（p.5〜6）
   資料で確かめられなかったこと：鉄心の形、巻線の重ね方、リードの通り道、ヒューズの手前・奥のどちらが電源側か、
     ヒューズの抜き差しのしかた、二次端子の形。すべて模式
   1 = 100mm。x＝左右、y＝床からの高さ、z＝手前。電流の大きさ・時間は表さない */
(function () {
  'use strict';
  var BRN = 0x8a4b2e, BRN2 = 0x7a4027, GRY = 0x6b7075, CU = 0xc9874a, SV = 0xc9cacc, ST = 0x8c939a, DK = 0x55595e, FUSE = 0xe9e9e4, BLU = 0x378add, GN = 0x3b6d11, BLK = 0x2c2c2a;
  var FX = { U: -0.45, V: 0.45 }, FY = 1.56, ZC = 0.68, ZB = -0.68, BY = 3.0, BZ = 1.05;
  var SF = [0.95, 0.24, 1.42], MT = [1.8, 0.62, 1.3], TS = [-1.75, 0.5, 1.15], EZ = 1.95, TT = [1.55, 1.25, 0.15];
  var parts = {
    termU: { name: '一次接続端子 U（手前のキャップ）', role: '主回路の U 相をつなぐ金具。ここからヒューズを通って一次巻線へ電圧が入る。', touch: '受電中は 6,600V 系の充電部。耐圧試験では、ここに試験器の HV をつなぎ、V と短絡する。', links: ['fuseU', 'line', 'shortw'], ev: 'unk', note: '位置は実機写真と外形図（U–V の間隔90mm）による。手前のキャップ側が電源側（表）かどうかは未確認。ヒューズを抜いてテスターで確かめる（「いじる」と下の説明）。' },
    termV: { name: '一次接続端子 V（手前のキャップ）', role: '主回路の V 相をつなぐ金具。VT は U–V の線間電圧を受ける。', touch: '耐圧試験で U と短絡し忘れ、ここが大地に触れると、巻線の両端に試験電圧がかかる。', links: ['fuseV', 'line', 'clip'], ev: 'unk', note: 'U と同じく、表裏は未確認。' },
    fuseU: { name: '一次ヒューズ（U）', role: 'VT が絶縁破壊したとき、主回路の短絡事故に広がる前に VT 回路を切り離す限流ヒューズ。VT そのものを守るためではない。', touch: '停電・検電してから抜き差しする（この模型では上に持ち上げて描いた）。', trouble: '切れると巻線に電圧が届かず、二次が 0V になる。替えるだけで再送電せず、まず VT の絶縁を確かめる。', links: ['termU', 'holder', 'prim'], ev: 'doc', note: 'PL-G 7.2/3.6kV T1A 40kA（仕様）。φ15×110（ヒューズカタログ p.7）。役割はカタログ p.12。抜き方と表示の有無は模式。' },
    fuseV: { name: '一次ヒューズ（V）', role: 'U 側と同じ。一次巻線のもう一方の端につながる。', links: ['termV', 'holder', 'prim'], ev: 'doc', note: 'U 側と同じ資料。' },
    holder: { name: 'ヒューズホルダ（奥の金具）', role: 'ヒューズの奥側の端を受ける金具。ここから樹脂の中のリードで一次巻線へつながる。', touch: 'ヒューズを抜いて、U 側と V 側の奥の金具どうしを測ると、一次巻線の抵抗が出る。', links: ['fuseU', 'fuseV', 'lead'], ev: 'unk', note: '形は写真と外形図からの簡略化。奥が VT 側（裏）という並びは模式で、実機は抜いて測って確かめる。' },
    top: { name: '一次側のモールド（茶色）', role: '一次の高圧部分を樹脂で固めた部分。2本のヒューズを載せ、両側の壁で大地との距離をとる。', links: ['wall', 'fuseU', 'fuseV', 'body'], ev: 'doc', note: '形は利用者の実機写真。寸法比は外形図：幅155・奥行195・高さ173mm（カタログ p.63 図2）。壁の厚みは模式。' },
    wall: { name: '中央の仕切り', role: 'U と V のヒューズのあいだを仕切る樹脂の壁。U–V 間（線間 6,600V）の沿面距離をとる。', links: ['top', 'fuseU', 'fuseV'], ev: 'doc', note: '仕切りがあることは実機写真。高さ・厚みは模式。' },
    body: { name: '本体（灰色）', role: '鉄心と巻線を樹脂で固めた本体。', links: ['top', 'core', 'plate', 'sec'], ev: 'doc', note: '形は実機写真。奥行は外形図の読み取り（約105mm）。中は見えないので、内部は模式。' },
    plate: { name: '銘板', role: '6600/110V、1.0級・1P、100VA、耐電圧 22/60kV、制限負荷 200VA などが書いてある。', touch: '定格負担 100VA を超えて計器をつなぐと、誤差が階級の範囲を外れるおそれがある。', links: ['body'], ev: 'doc', note: '値は利用者の実機写真による。模型の文字は学習用。' },
    sec: { name: '二次端子 u・v', role: '電圧計・継電器へ 110V を送る端子。', touch: '二次は開放しても問題ない（CT と逆）。短絡は禁止。耐圧試験のときだけ u–v を短絡して接地する。', trouble: '短絡すると、VT の短絡インピーダンスだけで決まる大きな電流が流れ、巻線を傷める。', links: ['secw', 'sfuse', 'gndw'], ev: 'doc', note: '二次短絡の禁止はカタログ p.5。端子の位置は写真による。形は模式。' },
    feet: { name: '取付脚', role: '盤に取り付ける金具。外箱・取付脚は接地する。', links: ['body', 'gnd'], ev: 'doc', note: '長さ160mm、取付寸法 90×140mm（4-M8）は外形図。接地はカタログ p.5〜6。形は簡略化。' },
    core: { name: '鉄心', role: '一次と二次の巻線を通る磁束の通り道。薄い鋼板を重ねてある。', touch: '一次の電圧に比例した磁束が通る。電圧が定格を大きく超えると飽和して、励磁電流が急に増える。', links: ['prim', 'secw'], ev: 'unk', note: '形・寸法は資料になく、原理を示す模式（外鉄形として描いた）。' },
    prim: { name: '一次巻線', role: '細い線を何千回も巻いた巻線。6,600V がかかる。巻数は二次の60倍（6,600÷110）。', touch: 'ふだん流れるのは励磁電流と、二次の負担に応じた小さな電流だけ。定格でも一次は約15mA（100VA÷6,600V）。', trouble: '絶縁が壊れると、主回路から大きな事故電流が流れ、一次ヒューズが切る。', links: ['lead', 'core', 'secw'], ev: 'unk', note: '巻数比は定格からの計算。配置・重ね方は未確認の模式（外側に描いた）。' },
    secw: { name: '二次巻線', role: '太い線を少なく巻いた巻線。110V が出る。', links: ['core', 'sec', 'prim'], ev: 'unk', note: '配置は未確認の模式（内側に描いた）。' },
    lead: { name: '一次リード', role: '奥のヒューズホルダと一次巻線をつなぐ線。樹脂の中を通る。', links: ['holder', 'prim'], ev: 'unk', note: '通り道は資料になく模式。' },
    line: { name: '主回路（U・V 相）', role: 'VT の一次がつながる高圧の回路。VT は U–V 間の電圧を受ける。', links: ['termU', 'termV'], ev: 'simp', note: '場面の説明用。実際は母線から断路器・ヒューズを経てつなぐことが多い。' },
    sfuse: { name: '二次側の保護（ヒューズ）', role: '二次の配線が短絡したとき、二次電流を切って VT を守る。盤側に付ける。', trouble: '外したまま二次が短絡すると、電流を止めるものがない。', links: ['sec', 'meter', 'sshort'], ev: 'simp', note: '二次の短絡が禁止であること（カタログ p.5）から、一般的な保護として描いた。ヒューズか配線用遮断器かは盤による。' },
    meter: { name: '計器・継電器（電圧計・27 など）', role: '二次の 110V を受けて、電圧を表示したり、電圧低下（27）を判定したりする。', touch: 'つなぐ台数が増えるほど負担（VA）が増え、二次電流も増える。', links: ['sfuse', 'sec'], ev: 'simp', note: '場面の説明用。' },
    sshort: { name: '二次の配線の短絡', role: '配線の傷・つなぎまちがい・工具の接触などで、二次の2本が触れること。', links: ['sfuse', 'sec'], ev: 'simp', note: '故障の例として描いた。' },
    test: { name: '耐圧試験器', role: '試験電圧（6,600V 系は 10,350V）を出す。HV を一次へ、E を接地へつなぐ。', touch: '電圧はゆっくり上げ、10分間保つ。試験後は電圧を下げて、接地棒で放電する。', links: ['shortw', 'gndw', 'gnd'], ev: 'simp', note: '一般的な結線を描いた。試験条件は取扱説明書・社内手順・作業責任者の指示に従う。' },
    shortw: { name: 'U–V の短絡線', role: '一次の U と V を短絡して、巻線の両端を同じ電位にする線。', touch: 'これがあれば、巻線に電圧はかからず、絶縁だけに試験電圧がかかる。', links: ['termU', 'termV', 'test'], ev: 'simp', note: '一般的な結線。' },
    gndw: { name: '二次の短絡・接地線', role: '二次 u–v を短絡して接地する線。一次と二次・大地の間に試験電圧を確実にかける。', links: ['sec', 'gnd'], ev: 'simp', note: '一般的な結線。' },
    clip: { name: 'V を大地に触れさせているもの（例）', role: 'ワニ口や仮配線が外箱や架台に触れる、V 相に短絡接地器具を付けたまま、など。', trouble: 'U–V を短絡していないと、巻線の両端に試験電圧がかかる。', links: ['termV', 'gnd'], ev: 'simp', note: '故障の例として描いた。' },
    tester: { name: 'テスター', role: 'ヒューズを抜いた状態で、金具どうしの導通・抵抗を測る。', links: ['holder', 'termU'], ev: 'simp', note: '場面の説明用。巻線抵抗の値（数百Ω〜数kΩ）は目安。' },
    gnd: { name: '接地', role: '外箱・取付脚、試験器の E、二次の接地線をまとめる接地。', links: ['feet', 'gndw', 'test'], ev: 'simp', note: '場面の説明用に1本の接地母線で表した。' }
  };
  function P(part, mat, x) { var o = { part: part }; if (mat) o.mat = mat; for (var k in x || {}) o[k] = x[k]; return o; }
  function lerp(a, b, k) { return a + (b - a) * k; }

  /* ---------- 状態から読み取る値 ---------- */
  function D(s) {
    var pin = (s.po || 0) < 0.5, fu = pin && !s.blown, svc = !!s.live && !s.lead, tst = !!s.lead && !!s.tv && !s.live, o = { pin: pin, fu: fu, svc: svc, tst: tst, c: 'off', wv: 0, flux: 0, sv: 0, mv: 0 };
    if (svc && fu && !s.brk) { o.c = 'svc'; o.wv = 1; o.flux = s.sic ? 0.5 : 1; o.sv = s.sic ? 0 : 110; o.mv = s.sfb ? 0 : o.sv; }
    else if (svc && s.fic) { o.c = 'fic'; o.wv = 1; }
    else if (svc) o.c = 'dead';
    if (tst) {
      if (s.uv && s.vg) o.c = 'tsc';
      else if (!pin) o.c = 'cap';
      else if (s.uv) o.c = 'uv';
      else if (s.vg) { o.c = s.s2 ? 'vgS' : 'vgO'; o.wv = 1.568; o.flux = s.s2 ? 0.45 : 1.6; o.sv = s.s2 ? 0 : 172.5; }
      else { o.c = 'float'; o.wv = 0.05; o.flux = 0.06; }
    }
    return o;
  }
  /* その導体に電圧がかかっているか（0〜1） */
  function volt(k, s, d) {
    var HV = d.svc || d.tst, vOK = d.tst ? (s.uv || d.c === 'float') && !s.vg : d.svc;
    switch (k) {
      case 'lU': case 'lV': return s.live && !s.lead ? 0.65 : 0;
      case 'cU': return HV && d.c !== 'tsc' ? 0.65 : 0;
      case 'cV': return (d.svc || (d.tst && vOK && d.c !== 'tsc')) ? 0.65 : 0;
      case 'fU': return HV && d.pin && d.c !== 'tsc' ? 0.6 : 0;
      case 'fV': return (d.svc || (d.tst && vOK)) && d.pin ? 0.6 : 0;
      case 'hU': return HV && d.fu && d.c !== 'tsc' ? 0.6 : 0;
      case 'hV': return d.pin && (d.svc || (d.tst && vOK)) ? 0.6 : 0;
      case 'pw': return (HV && d.fu && d.c !== 'tsc') || (d.pin && d.svc) ? (d.c === 'vgS' || d.c === 'vgO' ? 0.85 : 0.45) : 0;
      case 'tH': return d.tst && d.c !== 'tsc' ? 0.65 : 0;
      case 'tS': return d.tst && s.uv && !s.vg ? 0.65 : 0;
      case 's': return d.sv > 150 ? 0.6 : d.sv > 0 ? 0.32 : 0;
      case 'sm': return d.mv > 0 && !s.lead ? 0.32 : 0;
    }
    return 0;
  }

  function build(G, st, mode) {
    var op = mode === 'op', d = D(st), I = { layer: 'int' };
    var M = function (p, m, o) { return P(p, m, Object.assign({ layer: 'int' }, o)); };
    /* ---------- 取付脚（長さ160・取付寸法 90×140） ---------- */
    G.fix('feet', function (g) {
      [-0.45, 0.45].forEach(function (x) {
        g.box(0.3, 0.05, 1.6, x, 0.025, 0, 0xb4b9bd, P('feet', 'steel'), 0.01);
        g.box(0.03, 0.12, 1.6, x + (x < 0 ? -0.135 : 0.135), 0.08, 0, 0xb4b9bd, P('feet', 'steel'), 0.008);
        [-0.7, 0.7].forEach(function (z) { g.cyl(0.05, 0.052, x, 0.026, z, 0x2a2c30, 'y', P('feet', 'rubber')); g.bolt(0.05, 0.07, x, 0.05, z, 'y', P('feet', 'silver')); });
      });
      g.bolt(0.045, 0.08, 0.45, 0.08, 0.76, 'y', P('feet', 'silver'), 0x9aa0a4);
      g.decal(0.13, 0.11, 0.45, 0.0505, 0.62, { id: 'vtE', px: 80, draw: function (x, w, h) { x.strokeStyle = '#1f5d14'; x.lineWidth = h * 0.1; x.beginPath(); x.moveTo(w / 2, h * 0.1); x.lineTo(w / 2, h * 0.45); [[0.12, 0.45], [0.26, 0.66], [0.4, 0.87]].forEach(function (q) { x.moveTo(w * q[0], h * q[1]); x.lineTo(w * (1 - q[0]), h * q[1]); }); x.stroke(); } }, P('feet'), { rx: -Math.PI / 2 });
    });
    /* ---------- 本体（灰色）・銘板・二次端子 ---------- */
    G.fix('body', function (g) {
      g.box(1.32, 0.8, 1.05, 0, 0.46, 0, GRY, P('body', 'epoxy', { shell: true, shellAlpha: 0.12, solid: true }), 0.07);
      [0.16, 0.76].forEach(function (y) { g.box(1.36, 0.04, 1.09, 0, y, 0, 0x626970, P('body', 'epoxy', { shell: true, shellAlpha: 0.1, solid: true }), 0.02); });
      g.box(0.46, 0.16, 0.14, 0, 0.2, 0.585, BRN, P('sec', 'epoxy', { shell: true, shellAlpha: 0.2, solid: true }), 0.03);
      g.box(0.04, 0.12, 0.06, 0, 0.21, 0.67, BRN2, P('sec', 'epoxy'), 0.01);
      g.decal(0.72, 0.44, 0, 0.5, 0.5265, { id: 'vtNP', px: 280, bg: '#e4e6e3', draw: function (x, w, h, F) {
        x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.15 + 'px ' + F; x.fillText('計 器 用 変 圧 器', w / 2, h * 0.13); x.fillRect(w * 0.05, h * 0.24, w * 0.9, 2);
        x.textAlign = 'left'; x.font = '600 ' + h * 0.095 + 'px ' + F; ['6600 / 110 V　100 VA', '1.0級・1P　50/60 Hz', '耐電圧 22/60 kV', '制限負荷 200 VA'].forEach(function (t, i) { x.fillText(t, w * 0.07, h * (0.36 + i * 0.15)); });
        x.fillStyle = '#6b7885'; x.font = '500 ' + h * 0.075 + 'px ' + F; x.fillText('（学習用の模型）', w * 0.55, h * 0.92);
      } }, P('plate', null, { modes: ['ext', 'exp'] }));
      g.decal(0.36, 0.07, 0, 0.3, 0.6555, { t: 'u          v', fg: '#f2e6dc', px: 60, fs: 0.85 }, P('sec'));
    });
    [-0.1, 0.1].forEach(function (x) { G.bolt(0.04, 0.1, x, 0.2, 0.655, 'z', P('sec', 'silver', { cond: 's' })); });
    /* ---------- 茶色のモールド ---------- */
    G.fix('top', function (g) {
      var S = { shell: true, shellAlpha: 0.12, solid: true };
      g.box(1.55, 0.14, 1.95, 0, 0.93, 0, BRN, P('top', 'epoxy', S), 0.04);
      [-0.715, 0.715].forEach(function (x) { g.box(0.12, 0.44, 1.95, x, 1.21, 0, BRN, P('top', 'epoxy', S), 0.04); [1.12, 1.25, 1.38].forEach(function (y) { g.box(0.14, 0.03, 1.97, x, y, 0, BRN2, P('top', 'epoxy', S), 0.012); }); });
      g.plate([[-0.06, 1.0], [0.06, 1.0], [0.06, 1.66], [0.03, 1.72], [-0.03, 1.72], [-0.06, 1.66]], [], 1.8, 0, 0, 0, BRN2, P('wall', 'epoxy', S), { axis: 'x' });
      [ZC - 0.06, ZB + 0.06].forEach(function (z) { [-0.45, 0.45].forEach(function (x) { g.plate([[-0.16, 1.0], [0.16, 1.0], [0.16, 1.38], [0.1, 1.45], [-0.1, 1.45], [-0.16, 1.38]], [], 0.18, x, 0, z, BRN, P('top', 'epoxy', S)); }); });
    });
    /* 手前の端子キャップ（表？）と奥のホルダ */
    ['U', 'V'].forEach(function (ph) {
      var x = FX[ph], tp = 'term' + ph;
      G.lathe([[0, -0.05], [0.11, -0.05], [0.125, -0.035], [0.125, 0.035], [0.105, 0.06], [0, 0.06]], x, FY, ZC, 0xb8b8b4, P(tp, 'silver', { cond: 'c' + ph }), { axis: 'z', seg: 32 });
      G.bolt(0.035, 0.11, x, FY, ZC + 0.06, 'z', P(tp, 'silver', { cond: 'c' + ph }));
      G.box(0.16, 0.12, 0.05, x, FY - 0.1, ZC - 0.03, 0x9a9a96, P(tp, 'silver', { cond: 'c' + ph }), 0.01);
      G.box(0.2, 0.26, 0.07, x, FY - 0.05, ZB, 0xa9abad, P('holder', 'silver', { cond: 'h' + ph }), 0.015);
      G.lathe([[0.083, -0.04], [0.098, -0.04], [0.098, 0.04], [0.083, 0.04]], x, FY, ZB + 0.06, 0xa9abad, P('holder', 'silver', { cond: 'h' + ph }), { axis: 'z', seg: 24 });
      /* ヒューズ（φ15×110。抜くと上へ） */
      var lift = (st.po || 0) * 0.62, fp = 'fuse' + ph, bl = ph === 'U' && st.blown;
      G.at(x, FY + lift, -0.01, function () {
        G.cyl(0.072, 0.9, 0, 0, 0, FUSE, 'z', P(fp, 'ceramic', { cond: 'f' + ph }));
        [-0.5, 0.5].forEach(function (z) { G.cyl(0.08, 0.1, 0, 0, z, SV, 'z', P(fp, 'silver', { cond: 'f' + ph })); G.cyl(0.083, 0.012, 0, 0, z * 0.9, 0x9aa1a7, 'z', P(fp, 'silver')); });
        G.decal(0.42, 0.1, 0, 0.0735, 0.05, { t: 'PL-G  T1A', fg: '#203b50', px: 60, fs: 0.8, bg: '#e9e9e4' }, P(fp), { rx: -Math.PI / 2 });
        if (bl) { G.cyl(0.075, 0.16, 0, 0, 0.12, 0x2a2320, 'z', P(fp, 'paper')); G.cyl(0.03, 0.08, 0, 0, 0.6, 0xd8402c, 'z', P(fp, 'plastic')); }
      });
    });
    /* ---------- 内部（模式）：外鉄形の鉄心、内に二次・外に一次 ---------- */
    var hot = st.hot || 0;
    G.fix('core', function (g) {
      g.plate({ b: [0, 0.47, 0.96, 0.66, 0.015] }, [{ b: [-0.24, 0.47, 0.28, 0.46, 0.006] }, { b: [0.24, 0.47, 0.28, 0.46, 0.006] }], 0.5, 0, 0, 0, 0x7d8085, M('core', 'core', { solid: true }));
      [-0.27, 0.27].forEach(function (z) { [[-0.44, 0.75], [0.44, 0.75], [-0.44, 0.19], [0.44, 0.19]].forEach(function (q) { g.bolt(0.022, 0.04, q[0], q[1], z, z > 0 ? 'z' : '-z', M('core', 'silver')); }); });
      g.plate({ b: [0, 0, 0.38, 0.7, 0.06] }, [{ b: [0, 0, 0.35, 0.67, 0.05] }], 0.44, 0, 0.47, 0, 0xd8c9a3, M('secw', 'paper', { ds: true }), { axis: 'y' });
    });
    G.plate({ b: [0, 0, 0.34, 0.66, 0.06] }, [{ b: [0, 0, 0.23, 0.55, 0.03] }], 0.42, 0, 0.47, 0, hot > 0.05 ? (Math.round(55 + 180 * hot) << 16) | (Math.round(138 - 60 * hot) << 8) | Math.round(221 - 160 * hot) : BLU, M('secw', 'plastic', { solid: true, emit: hot > 0.4 ? Math.round(hot * 4) / 5 : 0 }), { axis: 'y' });
    G.fix('prim', function (g) {
      g.plate({ b: [0, 0, 0.7, 0.98, 0.12] }, [{ b: [0, 0, 0.42, 0.74, 0.06] }], 0.4, 0, 0.47, 0, CU, M('prim', 'coil', { shell: true, shellAlpha: 0.32, solid: true, cond: 'pw' }), { axis: 'y' });
      [0.3, 0.38, 0.46, 0.54, 0.62].forEach(function (y) { g.plate({ b: [0, 0, 0.71, 0.99, 0.12] }, [{ b: [0, 0, 0.69, 0.97, 0.11] }], 0.012, 0, y, 0, 0xa86a36, M('prim', 'coil', { nolabel: true }), { axis: 'y' }); });
    });
    ['U', 'V'].forEach(function (ph) {
      var s = ph === 'U' ? -1 : 1;
      G.wire([[s * 0.26, 0.66, -0.44], [s * 0.34, 0.95, -0.56], [s * 0.45, 1.3, -0.66], [s * 0.45, FY - 0.13, ZB]], CU, 2.6, M('lead', 'cu', { cond: 'h' + ph }));
      G.wire([[s * 0.06, 0.27, 0.27], [s * 0.1, 0.22, 0.45], [s * 0.1, 0.2, 0.6]], 0x185fa5, 2.6, M('secw', 'cable', { cond: 's' }));
    });
    if ((st.arc || 0) > 0.05) [0, 1].forEach(function (i) { G.tube([[-0.3, 0.4 + i * 0.12, 0.47], [-0.34, 0.45 + i * 0.1, 0.5], [-0.3, 0.5 + i * 0.1, 0.48], [-0.33, 0.55 + i * 0.08, 0.5]], 0.012 + 0.02 * st.arc, 0xb38cff, M('prim', 'arc', { nopick: true }), { n: 4, sides: 6 }); });
    if (!op) return;
    scene(G, st, d, M);
  }

  /* ---------- いじる：まわりの回路 ---------- */
  function scene(G, st, d, M) {
    var lead = !!st.lead;
    /* 主回路（U・V・W） */
    G.fix('bus', function (g) {
      [['U', -0.45], ['V', 0.45], ['W', 1.35]].forEach(function (q) { g.rod([q[1], BY, -0.8], [q[1], BY, 1.7], 0.05, CU, P('line', 'cu', { cond: q[0] === 'W' ? '' : 'l' + q[0] })); g.ins(0.05, 0.1, 0.32, 3, q[1], BY + 0.2, -0.6, 0xe9e9e4, P('line', 'ceramic')); g.ins(0.05, 0.1, 0.32, 3, q[1], BY + 0.2, 1.5, 0xe9e9e4, P('line', 'ceramic')); });
      g.decal(1.4, 0.24, 0.45, BY + 0.5, 1.5, { t: '主回路 6.6kV　U　V　W', fg: '#203b50', bg: '#f2f5f7', px: 70, fs: 0.7 }, P('line'));
    });
    ['U', 'V'].forEach(function (ph) {
      var x = FX[ph];
      if (!lead) G.tube([[x, BY, BZ], [x, 2.3, BZ], [x, 1.86, 0.95], [x, FY, ZC + 0.18]], 0.045, 0x33383d, P('line', 'rubber', { cond: 'l' + ph }), { sides: 10 });
      else G.tube([[x, BY, BZ], [x, 2.45, BZ + 0.05], [x + 0.08, 2.25, BZ + 0.2]], 0.045, 0x33383d, P('line', 'rubber'), { sides: 10 });
    });
    /* 接地母線と外箱の接地 */
    G.fix('gnd', function (g) {
      g.tube([[0.45, 0.12, 0.76], [0.6, 0.06, 1.2], [0.62, 0.04, EZ]], 0.03, GN, P('gnd', 'cable'), { sides: 8 });
      g.decal(0.6, 0.14, 1.65, 0.12, EZ + 0.065, { t: '接地 E', fg: '#1f5d14', px: 60, fs: 0.8 }, P('gnd'));
    });
    if (lead) G.box(4.0, 0.04, 0.12, -0.1, 0.02, EZ, 0x3b8a2b, P('gnd', 'cu'), 0.01); else G.box(1.7, 0.04, 0.12, 1.05, 0.02, EZ, 0x3b8a2b, P('gnd', 'cu'), 0.01);
    /* 二次の配線・保護・計器 */
    if (!lead) {
      var J1 = [1.32, 0.34, SF[2]], J2 = [1.32, 0.18, SF[2]];
      G.tube([[-0.1, 0.2, 0.72], [-0.1, 0.34, 1.0], [0.4, 0.34, SF[2]], [SF[0] - 0.2, 0.34, SF[2]]], 0.026, 0x8a3a2a, P('sec', 'cable', { cond: 's' }), { sides: 7 });
      G.tube([[0.1, 0.2, 0.72], [0.1, 0.18, 0.95], [0.5, 0.18, SF[2]], [SF[0] - 0.2, 0.18, SF[2]]], 0.026, 0x2c2c2a, P('sec', 'cable', { cond: 's' }), { sides: 7 });
      if (st.sf !== false) {
        G.box(0.4, 0.3, 0.22, SF[0], SF[1] + 0.02, SF[2], 0xe8edf2, P('sfuse', 'plastic'), 0.03);
        G.decal(0.34, 0.12, SF[0], SF[1] + 0.1, SF[2] + 0.111, { t: st.sfb ? '溶断' : '二次ヒューズ', fg: st.sfb ? '#b83a2b' : '#203b50', px: 60, fs: 0.8 }, P('sfuse'));
        [0.34, 0.18].forEach(function (y) { G.cyl(0.04, 0.3, SF[0], y - 0.02, SF[2] + 0.12, st.sfb ? 0x2a2320 : 0xe9e9e4, 'x', P('sfuse', 'ceramic')); });
      } else [0.34, 0.18].forEach(function (y) { G.tube([[SF[0] - 0.2, y, SF[2]], [SF[0] + 0.2, y, SF[2]]], 0.026, 0xd8402c, P('sfuse', 'cable', { cond: 'sm' }), { smooth: false, sides: 7 }); });
      G.tube([[SF[0] + 0.2, 0.34, SF[2]], J1], 0.026, 0x8a3a2a, P('meter', 'cable', { cond: 'sm' }), { smooth: false, sides: 7 });
      G.tube([[SF[0] + 0.2, 0.18, SF[2]], J2], 0.026, 0x2c2c2a, P('meter', 'cable', { cond: 'sm' }), { smooth: false, sides: 7 });
      if (st.load) { G.tube([J1, [1.5, 0.5, SF[2] - 0.05], [MT[0] - 0.2, MT[1] - 0.1, MT[2] + 0.15]], 0.026, 0x8a3a2a, P('meter', 'cable', { cond: 'sm' }), { sides: 7 }); G.tube([J2, [1.6, 0.3, SF[2] - 0.05], [MT[0] + 0.05, MT[1] - 0.25, MT[2] + 0.15]], 0.026, 0x2c2c2a, P('meter', 'cable', { cond: 'sm' }), { sides: 7 }); }
      if (st.ss) G.tube([[J1[0] + 0.02, J1[1] + 0.02, J1[2] + 0.04], [J1[0] + 0.08, 0.26, J1[2] + 0.1], [J2[0] + 0.02, J2[1] - 0.02, J2[2] + 0.04]], 0.03, 0xd8402c, P('sshort', 'cu'), { sides: 8 });
      var mv = d.mv > 0 && st.load;
      G.box(0.62, 0.56, 0.3, MT[0], MT[1] + 0.14, MT[2], 0xdfe6ea, P('meter', 'paint'), 0.05);
      G.decal(0.5, 0.2, MT[0], MT[1] + 0.27, MT[2] + 0.151, { t: mv ? '110 V' : '0 V', fg: mv ? '#9ff2b5' : '#ff8a7a', bg: '#15181b', px: 80, fs: 0.8 }, P('meter'));
      G.decal(0.5, 0.12, MT[0], MT[1] + 0.05, MT[2] + 0.151, { t: '電圧計・27', fg: '#203b50', px: 60, fs: 0.8 }, P('meter'));
    }
    /* 耐圧試験の結線 */
    if (lead) {
      G.box(0.75, 0.62, 0.5, TS[0], TS[1], TS[2], 0xf4e2d9, P('test', 'paint'), 0.05);
      G.decal(0.64, 0.3, TS[0], TS[1] + 0.08, TS[2] + 0.251, { lines: ['耐圧試験器', 'AC 10,350 V'], fg: '#712b13', px: 120, fs: 0.7 }, P('test'));
      G.cyl(0.06, 0.05, TS[0] + 0.24, TS[1] - 0.2, TS[2] + 0.26, st.tv ? 0xff4a3a : 0x7a4a44, 'z', P('test', st.tv ? 'glow' : 'plastic', { emit: st.tv ? 2 : 0 }));
      G.tube([[TS[0] + 0.2, TS[1] + 0.31, TS[2]], [-1.2, 2.0, 1.05], [-0.62, 1.95, 0.95], [-0.45, FY + 0.04, ZC + 0.18]], 0.035, 0xd85a30, P('test', 'cable', { cond: 'tH' }), { sides: 8 });
      G.tube([[TS[0] - 0.2, TS[1] - 0.31, TS[2]], [TS[0] - 0.2, 0.04, EZ]], 0.03, GN, P('test', 'cable'), { smooth: false, sides: 8 });
      if (st.uv) G.tube([[-0.45, FY + 0.02, ZC + 0.17], [-0.3, 1.86, ZC + 0.24], [0.3, 1.86, ZC + 0.24], [0.45, FY + 0.02, ZC + 0.17]], 0.03, 0xd85a30, P('shortw', 'cu', { cond: 'tS' }), { sides: 8 });
      if (st.s2) { G.tube([[-0.1, 0.2, 0.71], [0, 0.13, 0.8], [0.1, 0.2, 0.71]], 0.025, GN, P('gndw', 'cu'), { sides: 8 }); G.tube([[0, 0.13, 0.8], [0.05, 0.05, 1.3], [0.05, 0.04, EZ]], 0.025, GN, P('gndw', 'cable'), { sides: 8 }); }
      if (st.vg) { G.tube([[0.45, FY + 0.02, ZC + 0.17], [0.8, 1.5, 1.0], [0.92, 0.7, 1.15], [0.95, 0.04, EZ]], 0.03, 0xd8402c, P('clip', 'cable'), { sides: 8 }); G.box(0.08, 0.05, 0.14, 0.45, FY + 0.07, ZC + 0.17, 0xd8402c, P('clip', 'plastic'), 0.015); }
    }
    /* テスター（ヒューズを抜いて表裏を確かめる） */
    if (st.probe) {
      var zz = st.probe === 2 ? ZB : ZC, yy = st.probe === 2 ? FY + 0.14 : FY + 0.13;
      G.box(0.36, 0.52, 0.12, TT[0], TT[1], TT[2], 0xf2c230, P('tester', 'plastic'), 0.04);
      G.decal(0.28, 0.14, TT[0], TT[1] + 0.12, TT[2] + 0.061, { t: st.probe === 2 ? 'Ω あり' : 'OL', fg: '#9ff2b5', bg: '#15181b', px: 60, fs: 0.8 }, P('tester'));
      G.tube([[TT[0] - 0.1, TT[1] + 0.26, TT[2]], [0.6, 2.2, zz * 0.6], [-0.45, yy + 0.25, zz], [-0.45, yy, zz]], 0.018, 0xd8402c, P('tester', 'cable'), { sides: 6 });
      G.tube([[TT[0] + 0.1, TT[1] + 0.26, TT[2]], [1.2, 2.0, zz * 0.6], [0.45, yy + 0.25, zz], [0.45, yy, zz]], 0.018, BLK, P('tester', 'cable'), { sides: 6 });
    }
    /* 電流（交流なので往復で描く）と磁束 */
    var pU = primPath(), lineIn = [[-0.45, BY, BZ], [-0.45, 2.3, BZ], [-0.45, 1.86, 0.95], [-0.45, FY, ZC + 0.18]], lineOut = lineIn.map(function (q) { return [-q[0], q[1], q[2]]; }).reverse();
    var tIn = [[TS[0] + 0.2, TS[1] + 0.31, TS[2]], [-1.2, 2.0, 1.05], [-0.62, 1.95, 0.95], [-0.45, FY + 0.04, ZC + 0.18]], vClip = [[0.45, FY + 0.02, ZC + 0.17], [0.8, 1.5, 1.0], [0.92, 0.7, 1.15], [0.95, 0.04, EZ], [TS[0] - 0.2, 0.04, EZ], [TS[0] - 0.2, TS[1] - 0.31, TS[2]]];
    var secLoad = [[-0.1, 0.2, 0.72], [-0.1, 0.34, 1.0], [0.4, 0.34, SF[2]], [1.32, 0.34, SF[2]], [1.5, 0.5, SF[2] - 0.05], [MT[0] - 0.2, MT[1] - 0.1, MT[2] + 0.15], [MT[0] + 0.05, MT[1] - 0.25, MT[2] + 0.15], [1.6, 0.3, SF[2] - 0.05], [1.32, 0.18, SF[2]], [0.5, 0.18, SF[2]], [0.1, 0.18, 0.95], [0.1, 0.2, 0.72]];
    var secShort = [[-0.1, 0.2, 0.72], [-0.1, 0.34, 1.0], [0.4, 0.34, SF[2]], [1.34, 0.34, SF[2] + 0.04], [1.4, 0.26, SF[2] + 0.1], [1.34, 0.18, SF[2] + 0.04], [0.5, 0.18, SF[2]], [0.1, 0.18, 0.95], [0.1, 0.2, 0.72]];
    var secGnd = [[-0.06, 0.27, 0.27], [-0.1, 0.2, 0.6], [-0.1, 0.2, 0.71], [0, 0.13, 0.8], [0.1, 0.2, 0.71], [0.1, 0.2, 0.6], [0.06, 0.27, 0.27]];
    var bad = d.c === 'vgS' || d.c === 'vgO' || d.c === 'fic';
    if (d.c === 'svc' || d.c === 'fic') G.flow(lineIn.concat(pU, lineOut), { ac: true, col: st.fic || st.sic ? 'bad' : 'cur', n: 26, m: M('prim') });
    if (d.c === 'vgS' || d.c === 'vgO') G.flow(tIn.concat(pU, vClip), { ac: true, col: 'bad', n: 30, m: M('prim') });
    if (d.c === 'tsc' && st.tsc) G.flow(tIn.slice(0, 4).concat([[-0.3, 1.86, ZC + 0.24], [0.3, 1.86, ZC + 0.24]], vClip), { ac: true, col: 'bad', n: 26, m: M('clip') });
    if (d.c === 'svc' && st.sic) G.flow(secShort, { ac: true, col: 'bad', n: 18, m: M('sshort') });
    else if (d.c === 'svc' && st.load && d.mv > 0) G.flow(secLoad, { ac: true, n: 18, m: M('meter') });
    if (d.c === 'vgS') G.flow(secGnd, { ac: true, col: 'bad', n: 10, m: M('gndw') });
    if (d.flux > 0.02) [-1, 1].forEach(function (s) { G.flux([[0, 0.3, 0.27], [0, 0.66, 0.27], [s * 0.43, 0.745, 0.27], [s * 0.43, 0.195, 0.27]], { speed: 0.4, w: 0.6 + 1.6 * Math.min(1.6, d.flux), m: M('core') }); });
    void bad;
  }
  function primPath() {
    return [[-0.45, FY, ZC], [-0.45, FY, 0], [-0.45, FY, ZB + 0.04], [-0.45, FY - 0.13, ZB], [-0.45, 1.3, -0.66], [-0.34, 0.95, -0.56], [-0.26, 0.66, -0.44], [-0.36, 0.55, 0], [-0.3, 0.45, 0.5], [0.3, 0.45, 0.5], [0.36, 0.55, 0], [0.26, 0.66, -0.44], [0.34, 0.95, -0.56], [0.45, 1.3, -0.66], [0.45, FY - 0.13, ZB], [0.45, FY, ZB + 0.04], [0.45, FY, 0], [0.45, FY, ZC + 0.17]];
  }
  function tint(m, st, mode) {
    if (mode !== 'op' || !m.cond) return null;
    var k = volt(m.cond, st, D(st));
    return k ? { c: [240, 153, 123], k: k } : null;
  }
  function explode(part, m) {
    var E = { top: [0, 1.15, 0], wall: [0, 1.5, 0], fuseU: [-0.45, 2.15, 0], fuseV: [0.45, 2.15, 0], termU: [-0.5, 1.6, 1.0], termV: [0.5, 1.6, 1.0], holder: [0, 1.6, -1.0], body: [0, 0, -1.9], plate: [0, 0.1, 2.6], sec: [0, -0.15, 2.2], feet: [0, -0.7, 0], core: [0, 0, 0], secw: [0, 0, 0.8], prim: [0, 0, 1.55], lead: [0, 0.6, -0.5] };
    return E[part] || [0, 0, 0];
  }
  var labels = [
    { part: 'termU', t: '一次端子 U', p: [FX.U, FY + 0.2, ZC + 0.1] }, { part: 'termV', t: '一次端子 V', p: [FX.V, FY + 0.2, ZC + 0.1] },
    { part: 'fuseU', t: '一次ヒューズ', p: [FX.U, FY + 0.12, -0.1] }, { part: 'wall', t: '中央の仕切り', p: [0, 1.7, 0.2] },
    { part: 'top', t: '一次側モールド', p: [-0.75, 1.3, 0.4] }, { part: 'plate', t: '銘板', p: [0, 0.6, 0.53] }, { part: 'sec', t: '二次端子 u・v', p: [0, 0.2, 0.7] }, { part: 'feet', t: '取付脚', p: [-0.45, 0.04, 0.8] },
    { part: 'holder', t: 'ヒューズホルダ（奥）', p: [FX.U, FY, ZB], layer: 'int' }, { part: 'core', t: '鉄心', p: [0.43, 0.6, 0.25], layer: 'int' }, { part: 'prim', t: '一次巻線', p: [-0.35, 0.5, 0.45], layer: 'int' }, { part: 'secw', t: '二次巻線', p: [0.15, 0.47, 0.3], layer: 'int' }, { part: 'lead', t: '一次リード', p: [-0.36, 1.0, -0.56], layer: 'int' },
    { t: 'U のヒューズが溶断', p: [FX.U, FY + 0.3, 0.3], hot: true, modes: ['op'], when: function (s) { return s.blown; } },
    { t: '鉄心が飽和（過励磁）', p: [-0.43, 0.75, 0.3], hot: true, layer: 'int', modes: ['op'], when: function (s) { return D(s).c === 'vgO'; } },
    { t: '二次に約172V（開放）', p: [0.1, 0.2, 0.72], hot: true, layer: 'int', modes: ['op'], when: function (s) { return D(s).c === 'vgO'; } },
    { t: '短絡電流（短絡試験と同じ）', p: [0.3, 0.45, 0.5], hot: true, layer: 'int', modes: ['op'], when: function (s) { return D(s).c === 'vgS'; } },
    { t: 'V が大地に触れている', p: [0.92, 0.7, 1.15], hot: true, layer: 'int', modes: ['op'], when: function (s) { return s.lead && s.vg; } },
    { t: 'U–V 同電位：巻線は 0V', p: [0, 1.86, ZC + 0.24], layer: 'int', always: true, modes: ['op'], when: function (s) { return D(s).c === 'uv'; } },
    { t: 'V は浮いている（巻線にわずか）', p: [0.45, FY + 0.15, ZC + 0.2], layer: 'int', always: true, modes: ['op'], when: function (s) { return D(s).c === 'float'; } },
    { t: '二次の短絡電流', p: [1.4, 0.26, SF[2] + 0.1], hot: true, layer: 'int', modes: ['op'], when: function (s) { return s.sic; } },
    { t: '巻線が熱くなっていく', p: [0.17, 0.4, 0.4], hot: true, layer: 'int', modes: ['op'], when: function (s) { return (s.hot || 0) > 0.3; } },
    { t: '試験器の出力が大地へ短絡', p: [0.92, 0.7, 1.15], hot: true, layer: 'int', modes: ['op'], when: function (s) { return s.tsc; } },
    { t: '巻線の層間で絶縁破壊', p: [-0.32, 0.5, 0.5], hot: true, layer: 'int', modes: ['op'], when: function (s) { return s.arc > 0.1; } }
  ];

  /* ================= いじる ================= */
  function Seq(L) { var s = [], V = Object.assign({}, L); return { L: V, list: s, add: function (e) { if (Array.isArray(e)) e.forEach(this.add, this); else { if (e.st) Object.assign(V, e.st); s.push(e); } return this; } }; }
  function on(V) { return V.live && !V.lead && (V.po || 0) < 0.5 && !V.blown && !V.brk; }
  function blow(q) {
    q.add({ t: '壊れた所で一次が短絡し、主回路から事故電流が流れる', p: 'prim', s: 'ng', st: { arc: 1, fic: true }, d: 0.3 });
    q.add({ t: '限流ヒューズが溶断し、事故電流を短い時間で切る', p: 'fuseU', s: 'warn', st: { blown: true, fic: false, arc: 0 } });
    q.add({ t: 'VT 回路が主回路から切り離され、二次は 0V', p: 'sec', s: 'warn' });
    return 'brk';
  }
  function secShort(q) {
    var V = q.L;
    if (V.sf !== false && V.sfb) { q.add({ t: '二次側ヒューズが切れているので、電流は流れない', p: 'sfuse' }); return 'sfb'; }
    if (V.sf !== false) { q.add({ t: '二次に大きな短絡電流が流れる', p: 'sshort', s: 'ng', st: { sic: true }, d: 0.2 }); q.add({ t: '二次側ヒューズが溶断して、電流が止まる', p: 'sfuse', s: 'warn', st: { sic: false, sfb: true } }); q.add({ t: '計器・継電器の電圧が 0V になる', p: 'meter', s: 'warn' }); return 'sfb2'; }
    q.add({ t: '二次に大きな短絡電流が流れ続ける', p: 'sshort', s: 'ng', st: { sic: true } });
    q.add({ t: '一次の電流も増える。T1A が先に切れるとは限らない', p: 'fuseU', s: 'ng' });
    return 'burn';
  }
  function energize(q) {
    var V = q.L;
    if ((V.po || 0) > 0.5) { q.add({ t: 'ヒューズを抜いてあるので、巻線には届かない', p: 'fuseU', s: 'warn' }); return 'pulled'; }
    if (V.blown) { q.add({ t: 'U のヒューズが切れていて、巻線に電圧が届かない', p: 'fuseU', s: 'warn' }); return 'blown'; }
    if (V.brk) return blow(q);
    q.add({ t: 'ヒューズを通って一次巻線へ。小さな励磁電流が流れる', p: 'prim' });
    q.add({ t: '鉄心に磁束ができ、二次 u–v に 110V が出る', p: 'sec' });
    if (V.ss) return secShort(q);
    if (V.sfb) { q.add({ t: '二次側ヒューズが切れたままで、計器には届かない', p: 'sfuse', s: 'warn' }); return 'sfb'; }
    if (V.load) q.add({ t: '二次電流が計器・継電器へ流れる', p: 'meter' });
    return 'ok';
  }
  var OUT = {
    pulled: { s: 'warn', t: 'ヒューズを抜いたまま', x: '手前の端子までは充電されているが、VT は動かない。二次は 0V。' },
    blown: { s: 'warn', t: '二次に電圧が出ない', x: 'U のヒューズが切れたまま。切れた原因（VT の故障など）を調べてから替える。' },
    brk: { s: 'warn', t: 'ヒューズが VT 回路を切り離した', x: 'このヒューズは VT を守るためではなく、VT の絶縁破壊が主回路の短絡事故に広がる前に切り離すためのもの（カタログ p.12）。PL-G の遮断電流は 40kA。どちらのヒューズが先に切れるかは決まらず、ここでは U 側の例。', hz: 'ヒューズを替えるだけで再送電しない。停電して VT の絶縁抵抗を測り、原因を調べる。' },
    sfb2: { s: 'warn', t: '二次側ヒューズが切れて、VT は守られた', x: 'ただし計器・継電器は電圧を失う。不足電圧継電器（27）を引外しに使っていると、停電と同じに見えて動作するおそれがある。', hz: '短絡の原因を直してからヒューズを替える。' },
    sfb: { s: 'warn', t: '計器に電圧が来ない', x: '二次側ヒューズが切れたまま。「二次側ヒューズを替える」で 110V がもどる。' },
    burn: { s: 'ng', t: 'VT の二次が短絡したまま', x: '電流は VT の短絡インピーダンスだけで決まり、定格（二次 約0.91A）を大きく超えうる。一次ヒューズ（T1A）は一次の電流しか見ていないので、先に切れるとは限らない。何倍の電流・何秒で焼けるかは機種の特性がないので出さない。', hz: '二次の短絡は禁止（カタログ p.5）。二次側には保護（ヒューズ・配線用遮断器）を入れる。' }
  };
  function outcome(k, q, ok) { var o = k === 'ok' ? ok : OUT[k]; return Object.assign({}, o, { seq: q.list }); }
  function noTv(L, what) { return { s: 'warn', t: '電圧をかけたまま' + what + 'ない', x: '先に「電圧を下げて放電する」。試験電圧がかかったまま結線にふれると感電する。', seq: [{ t: '試験電圧 10,350V がかかっている', p: 'test', s: 'warn' }] }; }
  function testRun(L) {
    var q = Seq(L), V = q.L;
    q.add({ t: '電圧をゆっくり上げる', p: 'test', st: { tv: true }, d: 0.6 });
    if (V.uv && V.vg) {
      q.add({ t: 'HV が U–V 短絡線と V のワニ口を通って大地へ', p: 'clip', s: 'ng', st: { tsc: true }, d: 0.2 });
      q.add({ t: '試験器の過電流保護が動いて、出力が止まる', p: 'test', s: 'warn', st: { tsc: false, tv: false } });
      return { s: 'ng', t: '試験器の出力が大地へ短絡した', x: 'U–V を短絡したうえに V が大地に触れているので、HV がそのまま大地へつながる。VT には電圧がかからず、試験にならない。', hz: 'V を大地から離してから、もう一度。', seq: q.list };
    }
    if ((V.po || 0) > 0.5) { q.add({ t: 'ヒューズを抜いてあるので、電圧は手前の端子まで', p: 'termU', s: 'warn' }); return { s: 'warn', t: 'VT 本体は試験範囲から外れている', x: '試験電圧は手前の端子とモールドの表面にしかかからない。キュービクルごと試験するとき、ヒューズを抜いて VT を外す段取りがこれにあたる。', seq: q.list }; }
    var s2 = V.s2 ? '' : '二次 u–v も接地されておらず、浮いた二次に電位が出る。';
    if (V.uv) {
      q.add({ t: 'U と V が同じ電位。一次巻線の両端の電圧は 0V', p: 'prim' });
      q.add({ t: '鉄心に磁束はできず、巻線に電流も流れない', p: 'core' });
      q.add({ t: '試験電圧は、一次と大地のあいだの絶縁にかかる', p: 'body' });
      if (!V.s2) { q.add({ t: '二次が接地されていないので、二次が浮いた電位になる', p: 'sec', s: 'warn' }); return { s: 'warn', t: '二次 u–v が接地されていない', x: '二次巻線は一次との静電容量で電位が決まり、一次–二次間・二次–大地間に、決めた試験電圧が正しくかからない。浮いた二次端子は充電されているおそれがある。', hz: 'いったん電圧を下げて放電し、二次 u–v を短絡して接地してから。', seq: q.list }; }
      q.add({ t: '10,350V で10分間。充電電流が急に増えないか見る', p: 'test' });
      return { s: 'ok', t: '正しい結線で試験できた', x: '流れるのは絶縁物を通る小さな充電電流（静電容量による）だけ。試験が終わったら電圧を下げ、接地棒で十分に放電する。', seq: q.list };
    }
    if (V.vg && V.s2) {
      q.add({ t: '一次巻線の両端に、試験電圧がそのままかかる', p: 'prim', s: 'ng' });
      q.add({ t: '二次が短絡されているので、短絡試験と同じ状態', p: 'secw', s: 'ng' });
      q.add({ t: '電圧はほとんど漏れインピーダンスにかかり、磁束は小さい', p: 'core', s: 'warn' });
      q.add({ t: '一次と二次に、大きな短絡電流が流れる', p: 'prim', s: 'ng' });
      return { s: 'ng', t: '大きな短絡電流が流れる', x: '10,350V は定格 6,600V の約1.57倍。二次を短絡しているので鉄心は強くは励磁されず、そのかわり電流が VT の短絡インピーダンスだけで決まり、定格（一次 約15mA・二次 約0.91A）の何倍にもなりうる。何倍・何秒で焼けるかは機種の特性がないので出さない。', hz: '試験器の過電流トリップや巻線の焼損のおそれ。一次の電流がヒューズ（T1A）の定格を超えるとは限らず、ヒューズが先に切れて守るとも言えない。', seq: q.list };
    }
    if (V.vg) {
      q.add({ t: '一次巻線の両端に、試験電圧がそのままかかる', p: 'prim', s: 'ng' });
      q.add({ t: '二次は開放なので VT として変圧し、二次に約172V', p: 'sec', s: 'ng' });
      q.add({ t: '定格の約1.57倍の電圧で鉄心が飽和する', p: 'core', s: 'ng' });
      q.add({ t: '励磁電流が急に増える', p: 'prim', s: 'ng' });
      return { s: 'ng', t: '過励磁：鉄心が飽和して、励磁電流が増える', x: '二次開放のままだと、磁束は電圧に比例して定格の約1.57倍になろうとし、鉄心が飽和する。励磁電流がどこまで増えるかは鉄心の特性による。二次端子には約172V（10,350÷60）が出ていて、接地もされていない。', hz: '二次を短絡していても開放していても、U–V の短絡を忘れると VT は壊れるおそれがある。電圧をかける前に、短絡線と接地線を目で確かめる。', seq: q.list };
    }
    q.add({ t: 'V はどこにもつながらない。巻線と V 端の静電容量が直列', p: 'termV', s: 'warn' });
    q.add({ t: '静電容量のほうがずっと大きなインピーダンス。巻線にはわずか', p: 'prim', s: 'warn' });
    return { s: 'warn', t: '通ることもあるが、確実ではない', x: '巻線にかかる電圧は小さく、V も U とほぼ同じ電位になる（数値は計算していない）。' + s2, hz: 'V に電線などがつながると静電容量が増え、巻線の電圧が大きくなることがある（共振することもある）。浮いているかどうかは現場で保証できない。', seq: q.list };
  }
  var ops = {
    init: { live: true, load: false, ss: false, sf: true, sfb: false, sic: false, po: 0, blown: false, brk: false, fic: false, arc: 0, lead: false, uv: false, vg: false, s2: false, tv: false, tsc: false, probe: 0, hot: 0 },
    hello: '橙色の名前か、下のボタンを押してください', about: 'はじめは「受電中・計器なし」。停電させると、耐圧試験の結線やヒューズの点検ができます。わざと故障させることもできます。',
    tries: [
      { t: '計器・継電器をつなぐ', ops: ['load'] },
      { t: '二次側で短絡したら？', ops: ['load', 'ss'] },
      { t: '二次の保護がないまま短絡したら？', ops: ['sfo', 'ss'] },
      { t: 'VTの巻線が壊れたら？', ops: ['brk'] },
      { t: '耐圧：正しい結線', ops: ['live', 'lead', 'uv', 's2', 'tv'] },
      { t: '耐圧：U–V短絡を忘れ、Vが大地に（二次短絡）', ops: ['live', 'lead', 's2', 'vg', 'tv'] },
      { t: '同じく、二次開放のまま', ops: ['live', 'lead', 'vg', 'tv'] },
      { t: '耐圧：Vが浮いたまま', ops: ['live', 'lead', 's2', 'tv'] },
      { t: 'ヒューズの表と裏を確かめる', ops: ['live', 'pull', 'probe'] }
    ],
    read: function (s) {
      var d = D(s), W = { svc: '約6,600V', fic: '事故電流', dead: '0V', off: '0V', tsc: '0V', cap: '0V（ヒューズを抜いた）', uv: '0V（U–V 同電位）', vgS: '約10,350V（1.57倍）', vgO: '約10,350V（1.57倍）', float: 'わずか' }[d.c];
      var F = d.c === 'vgO' ? '飽和（過励磁）' : d.c === 'vgS' ? '小さい（二次短絡）' : d.c === 'svc' ? (s.sic ? '小さくなる' : 'ふだん') : d.c === 'float' ? 'ごくわずか' : 'なし';
      var I = s.fic ? '事故電流（大）' : s.tsc ? '試験器→大地へ短絡' : d.c === 'vgS' ? '短絡電流（大）' : d.c === 'vgO' ? '励磁電流が増える' : s.sic ? '二次の短絡電流（大）' : d.c === 'svc' ? (s.load && d.mv > 0 ? '負担に応じた電流' : '励磁電流だけ') : d.c === 'uv' ? '充電電流だけ' : 'なし';
      return [['主回路', s.lead ? '切り離し（試験中）' : s.live ? '受電中' : '停電', s.live ? 'warn' : ''], ['一次巻線の電圧', W, d.c === 'vgS' || d.c === 'vgO' ? 'on' : ''], ['鉄心の磁束', F, d.c === 'vgO' ? 'on' : ''], ['二次 u–v', d.c === 'vgO' ? '約172V（開放）' : s.lead && s.s2 ? '短絡・接地' : d.sv > 0 ? '110V' : '0V', d.c === 'vgO' ? 'on' : ''], ['電流', I, s.fic || s.tsc || s.sic || d.c === 'vgS' || d.c === 'vgO' ? 'on' : ''], ['一次ヒューズ', (s.po || 0) > 0.5 ? '抜いた' : s.blown ? 'U 溶断' : '入', s.blown ? 'on' : ''], ['二次側ヒューズ', s.sf === false ? 'なし' : s.sfb ? '溶断' : '入', s.sf === false || s.sfb ? 'on' : ''], ['計器', s.lead ? '外した' : s.load ? (d.mv > 0 ? '110V を表示' : '0V') : 'つないでいない', s.load && !s.lead && !(d.mv > 0) && s.live ? 'on' : '']];
    },
    list: [
      { id: 'live', g: '受電中に', t: function (L) { return L.live ? '主回路を停電させる' : '主回路から受電する'; }, tag: '主回路', part: 'line', at: [0.45, BY, 1.4], do: function (L) {
        if (L.live) return { t: '停電した', x: '一次巻線の電圧も、二次の 110V もなくなる。耐圧試験やヒューズの点検は、検電して接地してから。', seq: [{ t: '上位の開閉器を開き、U・V 相の電圧がなくなる', p: 'line', st: { live: false, sic: false, fic: false } }] };
        if (L.lead) return { s: 'warn', t: '試験の結線をつないだままでは受電しない', x: '先に「試験の結線を外す」。つないだまま受電すると、U–V 短絡線なら主回路の短絡、接地線なら地絡になる。', seq: [{ t: '試験器・短絡線・接地線がつながっている', p: 'test', s: 'warn' }] };
        var q = Seq(L); q.add({ t: '上位の開閉器を閉じ、U・V 相に 6,600V がかかる', p: 'line', st: { live: true, probe: 0 }, d: 0.4 });
        return outcome(energize(q), q, { s: 'ok', t: '受電した', x: L.load ? '二次の 110V が計器・継電器に届いている。' : '二次は開放のまま 110V が出ている。VT の二次は開放してもよい（CT と逆）。' });
      } },
      { id: 'load', g: '受電中に', t: function (L) { return L.load ? '計器・継電器を外す' : '計器・継電器をつなぐ'; }, tag: '計器', part: 'meter', at: [MT[0], MT[1] + 0.45, MT[2]], show: function (L) { return !L.lead; }, do: function (L) {
        if (L.load) return { t: '計器・継電器を外した', x: '二次は開放。VT の二次は開放しても問題ない（CT と逆）。', seq: [{ t: '二次の配線を計器・継電器から外す', p: 'meter', st: { load: false } }] };
        var q = Seq(L); q.add({ t: '二次の配線を計器・継電器につなぐ', p: 'meter', st: { load: true } });
        if (on(L) && !L.ss && !L.sfb) q.add({ t: '二次電流が、負担に応じて流れる', p: 'meter' });
        return { t: '計器・継電器をつないだ', x: on(L) && !L.sfb ? '二次電流は、つないだ計器・継電器の負担（VA）の合計で決まる。定格負担 100VA なら約0.91A（100VA÷110V）。一次の電流も巻数比の分だけ増えるが、定格でも約15mA。' : 'いまは二次に電圧がない。', seq: q.list };
      } },
      { id: 'sfx', g: '受電中に', t: '二次側ヒューズを替える', part: 'sfuse', show: function (L) { return L.sfb && L.sf !== false && !L.lead; }, do: function (L) {
        var q = Seq(L); q.add({ t: '切れた二次側ヒューズを、新しいものに替える', p: 'sfuse', st: { sfb: false } });
        if (on(L) && L.ss) { secShort(q); return { s: 'ng', t: 'またすぐに切れた', x: '短絡が残ったまま替えたので、同じことが起きた。先に短絡した所を探して直す。', seq: q.list }; }
        if (on(L) && L.load) q.add({ t: '計器・継電器に 110V がもどる', p: 'meter' });
        return { t: '二次側ヒューズを替えた', x: on(L) ? '二次の 110V が計器にもどった。' : 'いまは二次に電圧がない。', seq: q.list };
      } },
      { id: 'pull', g: '停電して点検', t: function (L) { return (L.po || 0) > 0.5 ? '一次ヒューズを差す' : '一次ヒューズを抜く'; }, tag: '一次ヒューズ', part: 'fuseV', at: [FX.V, FY + 0.2, 0], do: function (L) {
        if (L.live) return { s: 'ng', t: '受電中はヒューズにさわらない', x: '高圧の充電部。停電・検電・接地してから扱う。', seq: [{ t: '端子とヒューズに 6,600V 系の電圧がかかっている', p: 'fuseV', s: 'ng' }] };
        if (L.lead && L.tv) return noTv(L, 'ヒューズを抜か');
        if ((L.po || 0) > 0.5) return { t: 'ヒューズを差した', x: '一次巻線が、手前の端子とつながった。', seq: [{ t: 'ヒューズを2本とも、ホルダに差しもどす', p: 'fuseV', st: { po: 0, probe: 0 }, d: 0.8 }] };
        return { t: 'ヒューズを抜いた', x: '手前の金具と、VT の巻線が切り離された。「テスターで表と裏を確かめる」ができる。', seq: [{ t: '検電して、ヒューズを2本とも抜く', p: 'fuseV', st: { po: 1 }, d: 0.8 }] };
      } },
      { id: 'probe', g: '停電して点検', t: 'テスターで表と裏を確かめる', part: 'tester', show: function (L) { return (L.po || 0) > 0.5 && !L.live && !L.tv; }, do: function (L) {
        return { t: '奥の金具が VT 側（裏）とわかった', x: 'ヒューズは巻線の外側にあるので、抜くと表（電源側）の金具だけが孤立する。この模型では手前を表として描いたが、実機の向きは確かめていない。ヒューズの銘板シールの向きでは決まらない。', seq: [{ t: 'U 側と V 側の、手前の金具どうしを測る', p: 'tester', st: { probe: 1 } }, { t: '導通なし（OL）。どこにもつながっていない', p: 'termU' }, { t: 'U 側と V 側の、奥の金具どうしを測る', p: 'tester', st: { probe: 2 } }, { t: '一次巻線の抵抗が出る（数百Ω〜数kΩ）', p: 'holder' }, { t: 'テスターを外す', p: 'tester', st: { probe: 0 } }] };
      } },
      { id: 'pfx', g: '停電して点検', t: '一次ヒューズを替える', part: 'fuseU', show: function (L) { return L.blown; }, do: function (L) {
        if (L.live) return { s: 'ng', t: '受電中は替えない', x: '停電・検電・接地してから。', seq: [{ t: '端子に 6,600V 系の電圧がかかっている', p: 'termU', s: 'ng' }] };
        var q = Seq(L); q.add({ t: '切れたヒューズを、同じ定格（T1A）のものに替える', p: 'fuseU', st: { blown: false } });
        if (L.brk) return { s: 'warn', t: '替えたが、VT の中は壊れたまま', x: 'このまま受電すると、またすぐに切れる。先に絶縁抵抗計（1,000V）で一次–大地間・一次–二次間を測る。', seq: q.list };
        return { t: 'ヒューズを替えた', x: '受電すると、二次に 110V が出る。', seq: q.list };
      } },
      { id: 'vtx', g: '停電して点検', t: 'VT を交換する', part: 'body', show: function (L) { return L.brk; }, do: function (L) {
        if (L.live) return { s: 'ng', t: '受電中は交換しない', x: '停電・検電・接地してから。', seq: [{ t: '端子に 6,600V 系の電圧がかかっている', p: 'termU', s: 'ng' }] };
        return { t: 'VT を交換した', x: '絶縁が壊れた VT は直せないので交換する。ヒューズも新しくした。', seq: [{ t: '新しい VT に取り替え、ヒューズも替える', p: 'body', st: { brk: false, blown: false, hot: 0 } }] };
      } },
      { id: 'lead', g: '耐圧試験の結線', t: function (L) { return L.lead ? '試験の結線を外す' : '試験器をつなぐ（U に HV）'; }, tag: '耐圧試験', part: 'test', at: [FX.U - 0.05, FY + 0.12, ZC + 0.2], do: function (L) {
        if (L.live) return { s: 'warn', t: '受電中は試験の結線をしない', x: '先に「主回路を停電させる」。検電して接地してから結線する。', seq: [{ t: '主回路が受電中', p: 'line', s: 'warn' }] };
        if (L.lead) { if (L.tv) return noTv(L, '結線を外さ'); return { t: '試験の結線を外した', x: '短絡線・接地線・ワニ口をすべて外した。受電の前に、外し忘れがないか目で確かめる。', seq: [{ t: '試験器・短絡線・接地線を外す', p: 'test', st: { lead: false, uv: false, s2: false, vg: false, tv: false } }] }; }
        return { t: '試験器をつないだ', x: 'まだ U だけにつながっている。次に U–V を短絡し、二次 u–v を短絡して接地する。電圧をかける前に、短絡線と接地線を目で確かめる。', seq: [{ t: '主回路から切り離し、計器の配線も外す', p: 'line', st: { load: false, probe: 0, ss: false, sic: false } }, { t: 'HV のリードを U へ、E のリードを接地へ', p: 'test', st: { lead: true } }] };
      } },
      { id: 'uv', g: '耐圧試験の結線', t: function (L) { return L.uv ? 'U–V の短絡線を外す' : 'U–V を短絡する'; }, part: 'shortw', on: function (L) { return L.uv; }, show: function (L) { return L.lead; }, do: function (L) {
        if (L.tv) return noTv(L, '結線を変え');
        return L.uv ? { s: 'warn', t: 'U–V の短絡を外した', x: 'このまま電圧をかけると、V が浮いているか大地に触れているかで結果が変わる。', seq: [{ t: 'U–V の短絡線を外す', p: 'shortw', st: { uv: false } }] } : { t: 'U–V を短絡した', x: '一次巻線の両端が同じ電位になる。', seq: [{ t: 'U と V の端子を短絡線でつなぐ', p: 'shortw', st: { uv: true } }] };
      } },
      { id: 's2', g: '耐圧試験の結線', t: function (L) { return L.s2 ? '二次の短絡・接地を外す' : '二次 u–v を短絡して接地する'; }, part: 'gndw', on: function (L) { return L.s2; }, show: function (L) { return L.lead; }, do: function (L) {
        if (L.tv) return noTv(L, '結線を変え');
        return L.s2 ? { s: 'warn', t: '二次は開放・接地なしになった', x: '二次巻線が大地から浮く。', seq: [{ t: '二次 u–v の短絡・接地線を外す', p: 'gndw', st: { s2: false } }] } : { t: '二次 u–v を短絡して接地した', x: '一次と二次・大地の間に、試験電圧が確実にかかる。外箱も接地してある。', seq: [{ t: '二次 u–v を短絡し、接地へつなぐ', p: 'gndw', st: { s2: true } }] };
      } },
      { id: 'tv', g: '耐圧試験の結線', t: function (L) { return L.tv ? '電圧を下げて放電する' : '10,350V をかける'; }, tag: '試験電圧', part: 'test', show: function (L) { return L.lead; }, do: function (L) {
        if (L.tv) return { t: '試験を終えた', x: '結線を外す前に、必ず放電する。試験後にもう一度、絶縁抵抗を測る。', seq: [{ t: '電圧を下げて、試験器の出力を切る', p: 'test', st: { tv: false } }, { t: '接地棒で十分に放電する', p: 'gnd' }] };
        return testRun(L);
      } },
      { id: 'ss', g: 'わざと故障させる', bad: true, t: function (L) { return L.ss ? '二次の短絡を直す' : '二次側で短絡させる'; }, on: function (L) { return L.ss; }, part: 'sshort', show: function (L) { return !L.lead; }, do: function (L) {
        if (L.ss) return { s: L.sfb ? 'warn' : 'ok', t: L.sfb ? '短絡は直った。二次側ヒューズは切れたまま' : '短絡を直した', x: L.sfb ? '「二次側ヒューズを替える」で、計器に電圧がもどる。' : '', seq: [{ t: '短絡した配線を直す', p: 'sshort', st: { ss: false, sic: false } }] };
        var q = Seq(L); q.add({ t: '二次の配線が短絡する', p: 'sshort', s: 'warn', st: { ss: true } });
        if (!on(L)) return { s: 'warn', t: '二次側で短絡させた', x: 'いまは二次に電圧がない。受電するとどうなるか試せる。', seq: q.list };
        return outcome(secShort(q), q);
      } },
      { id: 'sfo', g: 'わざと故障させる', bad: true, t: function (L) { return L.sf !== false ? '二次側の保護を外す' : '二次側の保護をもどす'; }, on: function (L) { return L.sf === false; }, part: 'sfuse', show: function (L) { return !L.lead; }, do: function (L) {
        var q = Seq(L);
        if (L.sf !== false) { q.add({ t: '二次側のヒューズを外し、直につなぐ', p: 'sfuse', s: 'warn', st: { sf: false, sfb: false } }); if (on(L) && L.ss) return outcome(secShort(q), q); return { s: 'warn', t: '二次側の保護がない', x: '見た目はふだんと同じ。二次が短絡すると、電流を止めるものがない。', seq: q.list }; }
        q.add({ t: '二次側ヒューズをもどす', p: 'sfuse', st: { sf: true, sfb: false, sic: false } });
        if (on(L) && L.ss) return outcome(secShort(q), q);
        return { t: '二次側の保護をもどした', x: '', seq: q.list };
      } },
      { id: 'brk', g: 'わざと故障させる', bad: true, t: '一次巻線を絶縁破壊させる', part: 'prim', show: function (L) { return !L.brk; }, do: function (L) {
        var q = Seq(L);
        if (!on(L)) { q.add({ t: '一次巻線の絶縁が壊れた状態にする', p: 'prim', s: 'warn', st: { brk: true } }); return { s: 'warn', t: '巻線の絶縁が壊れた状態にした', x: 'いまは一次に電圧がかかっていない。受電すると、すぐにヒューズが切れる。', seq: q.list }; }
        q.add({ t: '一次巻線の層間で絶縁が壊れる', p: 'prim', s: 'ng', st: { brk: true }, d: 0.2 });
        return outcome(blow(q), q);
      } },
      { id: 'vg', g: 'わざと故障させる', bad: true, t: function (L) { return L.vg ? 'V を大地から離す' : 'V の端子を大地に触れさせる'; }, on: function (L) { return L.vg; }, part: 'clip', show: function (L) { return L.lead; }, do: function (L) {
        if (L.tv) return noTv(L, '結線を変え');
        return L.vg ? { t: 'V を大地から離した', x: '', seq: [{ t: 'ワニ口・仮配線を外す', p: 'clip', st: { vg: false } }] } : { s: 'warn', t: 'V が大地に触れている', x: 'ワニ口や仮配線が外箱に触れた、V 相に短絡接地器具を付けたまま、などの例。' + (L.uv ? 'いまは U–V も短絡しているので、電圧をかけると試験器の出力が大地へ短絡する。' : 'U–V を短絡していないので、電圧をかけると巻線の両端に試験電圧がかかる。'), seq: [{ t: 'V の端子が、ワニ口で大地につながる', p: 'clip', s: 'warn', st: { vg: true } }] };
      } }
    ],
    tick: function (L, V, dt) {
      var heat = V.sic && V.live && !V.lead && V.sf === false && !V.sfb;
      if (heat && (V.hot || 0) < 1) { V.hot = L.hot = Math.min(1, (V.hot || 0) + dt / 9); return true; }
      if (!heat && (V.hot || 0) > 0) { V.hot = L.hot = Math.max(0, V.hot - dt / 6); return true; }
      return false;
    }
  };

  /* ================= 順番に見る ================= */
  var base = JSON.parse(JSON.stringify(ops.init));
  var scenarios = [
    { name: 'ふだんの使い方', steps: [
      { t: '一次の U–V 間に 6,600V', x: '主回路の U 相と V 相のあいだの電圧が、ヒューズを通って一次巻線にかかる。流れるのは鉄心を励磁する小さな電流だけ（交流なので、粒は行ったり来たりで描いた）。', s: 'ok', st: { live: true, load: false } },
      { t: '二次に 110V が出る', x: '磁束が二次巻線を通り抜けて、巻数比（60:1）で 110V が出る。二次を開放していても問題はない（CT と逆）。', s: 'ok', st: {} },
      { t: '計器・継電器をつなぐと、二次電流が流れる', x: '二次電流は負担（VA）で決まる。定格負担 100VA なら約0.91A。一次電流もそれに応じて増えるが、定格でも約15mA（100VA÷6,600V）。', s: 'ok', st: { load: true } }
    ] },
    { name: '耐圧：U–V短絡（正しい）', steps: [
      { t: '試験器をつなぎ、U–V 短絡・二次短絡接地', x: '主回路から切り離し、HV を U へ、E を接地へ。U–V を短絡し、二次 u–v を短絡して接地。外箱・取付脚も接地。', s: 'ok', st: { live: false, load: false, lead: true, uv: true, s2: true, vg: false, tv: false } },
      { t: '10,350V をかける', x: '一次巻線の両端が同じ電位なので、巻線に電圧はかからず、磁束もできない。試験電圧は一次と大地（外箱・鉄心・二次）のあいだの絶縁だけにかかる。流れるのは小さな充電電流。', s: 'ok', st: { tv: true }, hz: '試験後は電圧を下げ、接地棒で十分に放電する。' }
    ] },
    { name: '耐圧：Uだけ・V浮き', steps: [
      { t: 'U だけに試験電圧、V はどこにもつながらない', x: '等価回路：試験器 → 一次巻線 → V 端の対地静電容量 → 大地。二次は短絡しているので、一次から見た巻線は小さなインピーダンス（漏れインピーダンス）。静電容量のインピーダンスのほうがずっと大きいので、電圧のほとんどは静電容量にかかり、巻線にはわずか。', s: 'warn', st: { live: false, load: false, lead: true, uv: false, s2: true, vg: false, tv: true }, hz: '仮定：V 端の先に何もつながっていない。V に電線や機器がつながると静電容量が増え、巻線にかかる電圧が大きくなることがある。浮いているかどうかは現場で保証できない。' }
    ] },
    { name: '耐圧：V接地・二次短絡', steps: [
      { t: 'U–V の短絡を忘れ、V が大地に触れている', x: 'ワニ口や仮配線が外箱に触れた、V 相に短絡接地器具を付けたまま、などの例。二次 u–v は短絡・接地してある。', s: 'warn', st: { live: false, load: false, lead: true, uv: false, s2: true, vg: true, tv: false } },
      { t: '電圧をかけると、短絡試験と同じ状態', x: '一次巻線の両端に試験電圧（定格の約1.57倍）がそのままかかる。二次が短絡されているので、電圧はほとんど巻線の漏れインピーダンスにかかり、鉄心の磁束はむしろ小さい。そのかわり、一次・二次に大きな短絡電流が流れる。', s: 'ng', st: { tv: true }, hz: '電流は短絡インピーダンスで決まり、定格の何倍にもなりうる（数値は機種の特性がないので出さない）。試験器の過電流トリップ・巻線の焼損のおそれ。T1A のヒューズが先に切れるとも限らない。' }
    ] },
    { name: '耐圧：V接地・二次開放', steps: [
      { t: 'V が大地に触れ、二次も開放のまま', x: 'U–V の短絡も、二次 u–v の短絡・接地も忘れた例。', s: 'warn', st: { live: false, load: false, lead: true, uv: false, s2: false, vg: true, tv: false } },
      { t: '電圧をかけると、過励磁で鉄心が飽和', x: '二次が開放なので VT として変圧する。磁束は電圧に比例して定格の約1.57倍になろうとし、鉄心が飽和して励磁電流が急に増える。二次端子には約172V（10,350÷60）が出る。', s: 'ng', st: { tv: true }, hz: '励磁電流がどこまで増えるかは鉄心の特性による。二次端子は接地されておらず、触れると危険。' }
    ] },
    { name: '一次ヒューズが切れるまで', steps: [
      { t: '受電中', x: '一次巻線に 6,600V。ヒューズは小さな励磁電流しか流していない。', s: 'ok', st: { live: true, load: true } },
      { t: '一次巻線の絶縁が壊れる', x: '層間の絶縁が壊れて一次が短絡すると、主回路から大きな事故電流がヒューズを通って流れる。', s: 'ng', st: { brk: true, arc: 1, fic: true } },
      { t: '限流ヒューズが溶断', x: 'ヒューズが事故電流を短い時間で切り、VT 回路を主回路から切り離す。主回路の短絡事故に広がらずに済む。二次は 0V になり、計器は電圧を失う。', s: 'warn', st: { blown: true, arc: 0, fic: false }, hz: 'ヒューズを替えるだけで再送電しない。VT の絶縁抵抗を測って原因を調べる。' }
    ] }
  ];
  function stateList(st) {
    var r = ops.read(st);
    return r.slice(0, 5).map(function (x) { return [x[0], x[1], x[2] === 'on']; });
  }
  function svgUpdate(svg, st) {
    var q = function (id) { return svg.querySelector('#' + id); }, d = D(st), sh = function (id, v) { var e = q(id); if (e) e.style.display = v ? '' : 'none'; }, tx = function (id, t) { var e = q(id); if (e) e.textContent = t; };
    sh('vt-normal', !st.lead); sh('vt-test', !!st.lead);
    sh('vt-pfb', st.blown); sh('vt-sfb', st.sfb && st.sf !== false); sh('vt-nosf', st.sf === false); sh('vt-ss', st.ss); sh('vt-ld', st.load);
    sh('vt-pflow', d.c === 'svc' || d.c === 'fic'); var pf = q('vt-pflow'); if (pf) pf.setAttribute('stroke', st.fic || st.sic ? '#e24b4a' : '#f2b233');
    sh('vt-sflow', d.c === 'svc' && (st.sic || (st.load && d.mv > 0))); var sf = q('vt-sflow'); if (sf) { sf.setAttribute('stroke', st.sic ? '#e24b4a' : '#f2b233'); sf.setAttribute('d', st.sic ? 'M250 104 H320 V152 H250' : 'M250 104 H372 V152 H250'); }
    tx('vt-nv', d.c === 'svc' ? (st.sic ? '二次が短絡：大きな電流' : '一次 6,600V → 二次 110V') : st.blown ? 'ヒューズ溶断：二次 0V' : st.live ? '巻線に電圧が届かない' : '停電中');
    tx('vt-mv', d.mv > 0 && st.load ? '110 V' : '0 V');
    sh('vt-uv', st.uv); sh('vt-vg', st.vg); sh('vt-vf', !st.uv && !st.vg); sh('vt-s2', st.s2);
    sh('vt-tflow', st.tv && (d.c === 'vgS' || d.c === 'vgO' || st.tsc)); sh('vt-t2flow', st.tv && d.c === 'vgS');
    tx('vt-wv', !st.tv ? '電圧をかけていない' : { uv: '巻線の電圧 0V', float: '巻線にわずか', vgS: '巻線に約10,350V・短絡電流', vgO: '巻線に約10,350V・過励磁', tsc: '試験器の出力が大地へ短絡', cap: 'ヒューズを抜いた：端子まで' }[d.c] || '');
    var w = q('vt-wv'); if (w) w.setAttribute('fill', d.c === 'vgS' || d.c === 'vgO' || d.c === 'tsc' ? '#b83a2b' : d.c === 'uv' ? '#1d5b33' : '#6b4510');
    tx('vt-sv', d.c === 'vgO' ? '二次 約172V' : st.s2 ? '短絡・接地' : '開放');
  }
  var M = {
    title: '計器用変圧器 VT', parts: parts,
    partOrder: ['termU', 'termV', 'fuseU', 'fuseV', 'holder', 'top', 'wall', 'body', 'plate', 'sec', 'feet', 'core', 'prim', 'secw', 'lead', 'line', 'sfuse', 'meter', 'sshort', 'test', 'shortw', 'gndw', 'clip', 'tester', 'gnd'],
    initial: base, build: build, tint: tint, labels: labels, explode: explode, ops: ops, scenarios: scenarios, stateList: stateList, svg: '#vtWire', svgUpdate: svgUpdate,
    view: { yaw: -0.62, pitch: 0.3 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.08 }, side: { label: '横', yaw: -1.57, pitch: 0.06 }, top: { label: '上', yaw: 0, pitch: 1.25 }, fuse: { label: 'ヒューズまわり', yaw: -0.5, pitch: 0.5, zoom: 2.0, target: [0, 1.5, 0] }, cut: { label: '中の断面', yaw: -0.3, pitch: 0.2, zoom: 1.3, target: [0, 0.75, 0], mode: 'int', cut: true } },
    modeView: { op: { yaw: -0.5, pitch: 0.26 }, exp: { yaw: -0.8, pitch: 0.3 } },
    banner: { ext: ['参考：三菱電機 PD-100HF（実機写真）', '寸法比はカタログの外形図（図2）に合わせた'], int: ['!鉄心・巻線・リードは模式（実機の形ではない）'], op: ['!鉄心・巻線は模式・電流の大きさと時間は表さない'], wire: [] }
  };
  if (typeof window !== 'undefined') { window.HV_MODELS = window.HV_MODELS || {}; window.HV_MODELS.vt = M; }
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})();
