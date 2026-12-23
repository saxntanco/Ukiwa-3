/* 高圧変流器 CT（参考：三菱電機 CD-25ENB 75/5A・モールド形・屋内）
   資料で確かめたこと
   ・銘板（うきわメモ利用者の実機写真）：形式 CD-25ENB、変流比 75/5A、確度階級 1.0・1PS10、定格負担 25VA、
     最高電圧 6.9kV、耐電圧 22kV（商用周波）/60kV（雷インパルス）、周波数 50・60Hz
   ・外形（三菱計器用変成器カタログ y0550w2203.pdf p.38 図1、定格一次電流5〜200A）：一次端子の両端まで280・本体210、
     取付板から上端まで192（一次端子の中心は取付板から122）、奥行176、取付板175×80（取付寸法140×50、M8）、
     一次端子の穴 2-φ14、二次端子M6、質量8.6kg。カタログの図は取付板を下にした向き。
     写真の実機は一次端子が上下・二次端子が横なので、取付板を横（右）に立てた向きで描いた
   ・取扱い（同カタログ y0550u1809.pdf p.5〜6）：通電中は二次を開路しない、二次側と取付足（外箱）を接地する、端子記号と極性に注意
   確かめられないこと：一次が巻線形か貫通形か・巻数、鉄心の形、二次巻線の配置、上下どちらが K か、二次開放時の電圧の値。これらは模式。
   1 = 100mm。x＝二次端子側(−)〜取付板(+)、y＝一次端子の並ぶ向き（上が K 側）、z＝手前。電流の大きさ・時間は表さない */
(function () {
  'use strict';
  var BLK = 0x2a2c30, ST = 0x9aa0a4, SV = 0xc9cacc, CU = 0xc9874a, DK = 0x55595e, GRN = 0x3b8a2b, BLU = 0x3f8fe0, CORE = 0x7d8085;
  var CX = 0.15, PX = 1.22, KS = 0.17, SZ = 0.32, SX = -0.86, CC = [0.1, 0, 0], RC = 0.42;
  var parts = {
    primK: { name: '一次端子 K', role: '主回路の導体をつなぐ一次側の端子。電流が K から入って L から出るとき、二次電流は k から外へ出る（減極性）。', touch: '通電中は高圧の充電部。さわれるのは停電・検電・接地のあと。', links: ['prim', 'primL', 'line'], ev: 'simp', note: '平らな端子板と穴（2-φ14）は外形図（w2203 p.38）と実機写真による。上下どちらが K かは写真から読み取れず未確認。銘板・端子表示で確かめる。' },
    primL: { name: '一次端子 L', role: '一次側のもう一方の端子。写真では端子板に「75A」と書かれている。', links: ['prim', 'primK', 'line'], ev: 'simp', note: '実機写真による。K・L の上下の割り当ては未確認。' },
    sec: { name: '二次端子 k・l（M6）', role: '計器や継電器へつなぐ二次側の端子（定格 5A）。一次電流が流れているあいだは、ここから先を開放してはいけない。', touch: '二次は低圧だが、開放すると高い電圧が出る。ねじの緩みも開放と同じ。', trouble: '緩むと接触不良で発熱し、外れると二次開放になる。', links: ['secw', 'cover', 'ctt'], ev: 'doc', note: '二次端子 M6 は外形図（w2203 p.38）。二次開路の禁止はカタログ（u1809 p.5）。記号の位置は模式。' },
    cover: { name: '端子カバー（検定の封印）', role: '二次端子を覆うカバー。取引用の検定品は封印され、勝手に外せない。', links: ['sec'], ev: 'simp', note: '写真では丸い灰色のカバーに「検」の印。形は簡略化。' },
    body: { name: 'モールド本体', role: '一次導体・二次巻線・鉄心を樹脂で固めて、一次（高圧）と二次・大地のあいだを絶縁している部分。', trouble: 'ひび・汚れ・湿気があると、表面を電流が走って絶縁が落ちる。点検で外観と絶縁抵抗を見る。', links: ['core', 'prim', 'secw', 'base'], ev: 'doc', note: '黒いモールドは実機写真。本体210・奥行176mm・取付板から上端まで192mm は外形図（w2203 p.38 図1）。丸い胴と細い首の形は簡略化。' },
    plate: { name: '銘板', role: '形式 CD-25ENB、変流比 75/5A、確度階級 1.0・1PS10、定格負担 25VA、最高電圧 6.9kV、耐電圧 22kV（商用周波）/60kV（雷インパルス）、周波数 50・60Hz が書かれている。', touch: '6.9kV は使える回路の最高電圧。22kV・60kV は工場で確かめた絶縁の強さで、現場でかける電圧ではない。', links: ['body'], ev: 'doc', note: '利用者の実機写真の銘板から読み取り。位置は模式。' },
    base: { name: '取付板（取付足）', role: '盤に取付ける金具。接地する。', links: ['body', 'earth'], ev: 'doc', note: '取付足（外箱）の接地はカタログ（u1809 p.5〜6）。175×80mm・取付寸法140×50mm（M8）は外形図（w2203 p.38 図1）。' },
    prim: { name: '一次巻線（模式）', role: '主回路の電流が流れる太い導体。鉄心の輪を何回か通る。75/5A なら、二次の巻数は一次の 15 倍。', links: ['primK', 'primL', 'core'], ev: 'unk', note: '巻線形か貫通形か、何回通るかは資料がなく未確認。図は原理を示す模式。' },
    core: { name: '鉄心（模式）', role: '一次と二次の巻線をつなぐ磁束の通り道。ふだんは一次と二次の起磁力が打ち消し合い、磁束は小さい。', trouble: '二次を開放すると打ち消す相手がいなくなり、磁束が大きくなって飽和・過熱する。', links: ['prim', 'secw'], ev: 'unk', note: '輪の形・材質・断面は未確認。図は模式。' },
    secw: { name: '二次巻線（模式）', role: '細い線を多く巻いた巻線。一次の起磁力を打ち消す向きに二次電流が流れる。', links: ['core', 'sec'], ev: 'unk', note: '巻数・配置は未確認。図は模式。' },
    line: { name: '主回路の導体', role: '電源側から K へ、L から負荷側へつながる高圧の導体。CT はここに直列に入るだけで、一次電流の大きさは負荷で決まる。', links: ['primK', 'primL'], ev: 'simp', note: '場面の説明用。' },
    ctt: { name: '試験端子（CTT・短絡片）', role: '盤の二次配線の途中にある端子。短絡片（ショートバー）を入れると、CT 側の k・l をその場で短絡できる。', touch: '計器を外す・取り替えるときは、先にここで短絡してから外す。', trouble: '短絡片を入れたまま忘れると、計器も継電器も 0 を示し、事故でも動かない。', links: ['sec', 'burden', 'sgnd'], ev: 'simp', note: 'CT の製品の部品ではなく、盤側の一般的な例。形・端子の並びは機種で異なる。' },
    burden: { name: '計器・継電器（負担）', role: '二次につながる電流計・過電流継電器（51）などの合計。CD-25ENB の定格負担は 25VA。', touch: '電流計は向きを見ないが、電力計・電力量計・方向性の継電器は k・l の向きで結果が変わる。', links: ['ctt'], ev: 'simp', note: '機器の外にあるので、箱で表した。定格負担 25VA は銘板。' },
    sgnd: { name: '二次の接地線', role: '二次回路の1点を接地する線。一次と二次の絶縁が破れたとき、二次に高圧が出るのを防ぐ。', trouble: '外れていると、絶縁が破れたときに計器や配線に高圧がかかり、さわった人が感電するおそれ。', links: ['ctt', 'earth'], ev: 'doc', note: '二次側の接地はカタログ（u1809 p.5〜6）。どの点で接地するか（k 側か l 側か）は設備の図面で確かめる。図では l 側。' },
    earth: { name: '接地端子・接地線', role: '取付板と二次を、盤の接地につなぐ。', links: ['base', 'sgnd'], ev: 'simp', note: '形は模式。' },
    tester: { name: '耐圧試験器', role: '試験のときだけつなぐ。HV 端子を一次（K–L 短絡）へ、E 端子を接地へ。', links: ['klsh', 'earth'], ev: 'simp', note: '一般的な試験の結線として描いた。試験電圧・時間は設備と手順による。' },
    klsh: { name: 'K–L 短絡線', role: '一次の両端をつないで同じ電位にし、一次と大地のあいだの絶縁だけに電圧をかける。', links: ['primK', 'primL', 'tester'], ev: 'simp', note: '一般的な試験の結線として描いた。' }
  };
  /* ---------- 状態から決まること ---------- */
  function D(V) {
    var ip = !!(V.power && V.load && !V.test), loop = !V.open && (V.ctt || V.meter);
    return { ip: ip, is: ip && loop, im: ip && loop && V.meter && !V.ctt, flux: ip ? (loop ? 0.15 : 1) : 0, vhigh: ip && !loop };
  }
  function P(part, x) { var o = { part: part }; for (var k in x || {}) o[k] = x[k]; return o; }
  function ringPts(c, r, y, n) { var o = []; for (var k = 0; k < n; k++) { var a = k / n * Math.PI * 2; o.push([c[0] + r * Math.cos(a), y, c[2] + r * Math.sin(a)]); } return o; }
  /* 一次の道すじ（模式）：K → 鉄心の輪を3回通る → L */
  var PRIM = (function () {
    var p = [[0, 0.98, 0], [0.02, 0.62, 0]], A = [0.35, 0, -0.35];
    A.forEach(function (a, i) {
      var c = Math.cos(a), s = Math.sin(a), ii = [CC[0] + 0.12 * c, CC[2] + 0.12 * s], oo = [CC[0] + 0.7 * c, CC[2] + 0.7 * s];
      p.push([ii[0], 0.3, ii[1]], [ii[0], -0.3, ii[1]]);
      if (i < A.length - 1) p.push([oo[0], -0.34, oo[1]], [oo[0], 0.34, oo[1]]);
    });
    p.push([0.02, -0.62, 0], [0, -0.98, 0]);
    return p;
  })();
  /* 二次巻線：鉄心の輪に沿って巻く（リード側 θ=π の近くは空ける） */
  var SECW = (function () {
    var o = [], n = 640, t0 = Math.PI + 0.4, span = Math.PI * 2 - 0.8, turns = 44, a = 0.155;
    for (var i = 0; i <= n; i++) { var th = t0 + span * i / n, ph = th * turns, rr = RC + a * Math.cos(ph); o.push([CC[0] + rr * Math.cos(th), a * Math.sin(ph), CC[2] + rr * Math.sin(th)]); }
    return o;
  })();
  var KST = [SX, KS, SZ], LST = [SX, -KS, SZ];
  var CTK = [-1.78, 0.2, SZ], CTL = [-1.78, -0.2, SZ], MK = [-2.02, 0.2, SZ], ML = [-2.02, -0.2, SZ], AM = [-2.95, 0.3, 0.56], RY = [-2.95, -0.3, 0.56], EY = -1.62;

  function build(G, st, mode) {
    var op = mode === 'op';
    /* 取付板と取付穴 */
    G.plate({ b: [0, 0, 0.8, 1.75, 0.05] }, [{ c: [0.25, 0.7], r: 0.05 }, { c: [-0.25, 0.7], r: 0.05 }, { c: [0.25, -0.7], r: 0.05 }, { c: [-0.25, -0.7], r: 0.05 }], 0.06, PX, 0, 0, ST, P('base', { mat: 'steel' }), { axis: 'x' });
    [[0.7, 0.25], [0.7, -0.25], [-0.7, 0.25], [-0.7, -0.25]].forEach(function (h) { G.bolt(0.05, 0.08, PX - 0.03, h[0], h[1], '-x', P('base')); });
    /* 本体：取付板へつながる首、丸い胴、一次の口 */
    var BM = P('body', { mat: 'epoxy', shell: true, shellAlpha: 0.13, solid: true });
    G.box(0.66, 1.6, 0.8, 0.86, 0, 0, BLK, BM, 0.06);
    G.lathe([[0, -0.72], [0.74, -0.72], [0.83, -0.67], [0.85, -0.58], [0.85, 0.58], [0.83, 0.67], [0.74, 0.72], [0, 0.72]], CX, 0, 0, BLK, BM, { seg: 48 });
    [1, -1].forEach(function (s) { G.lathe([[0, -0.13], [0.24, -0.13], [0.24, 0.06], [0.2, 0.1], [0.19, 0.13], [0, 0.13]].map(function (q) { return [q[0], q[1] * s]; })[s > 0 ? 'slice' : 'reverse'](), 0, s * 0.85, 0, BLK, BM, { seg: 32 }); });
    /* 一次端子：平らな板と穴（2-φ14） */
    G.plate({ b: [0, 0, 0.36, 0.42, 0.05] }, [{ c: [0, 0.07], r: 0.07 }], 0.1, 0, 1.19, 0, SV, P('primK', { mat: 'silver', cond: 'p' }), { axis: 'x' });
    G.plate({ b: [0, 0, 0.36, 0.42, 0.05] }, [{ c: [0, -0.07], r: 0.07 }], 0.1, 0, -1.19, 0, SV, P('primL', { mat: 'silver', cond: 'p' }), { axis: 'x' });
    G.decal(0.22, 0.12, -0.051, -1.13, 0, { t: '75A', fg: '#2a2c30', px: 60, fs: 0.8 }, P('primL', { modes: ['ext', 'exp'] }), { ry: -Math.PI / 2 });
    /* 二次端子台・端子（M6）・記号 */
    G.box(0.24, 0.62, 0.44, -0.66, 0, SZ, BLK, P('body', { mat: 'epoxy', shell: true, shellAlpha: 0.13, solid: true }), 0.04);
    [[KST, 'k'], [LST, 'l']].forEach(function (q) {
      var c = q[0], M = P('sec', { mat: 'silver', cond: 's' });
      G.cyl(0.07, 0.03, -0.795, c[1], c[2], SV, 'x', M); G.cyl(0.03, 0.16, c[0] + 0.03, c[1], c[2], SV, 'x', M); G.cyl(0.055, 0.04, -0.83, c[1], c[2], SV, 'x', M, { seg: 6 });
      G.decal(0.1, 0.1, -0.785, c[1], c[2] + 0.16, { t: q[1], fg: '#f2f2f2', px: 50, fs: 0.95 }, P('sec', { modes: ['ext', 'exp', 'int'] }), { ry: -Math.PI / 2 });
    });
    G.cyl(0.27, 0.08, -0.84, 0, SZ, 0x8a8f94, 'x', P('cover', { layer: 'ext-only', mat: 'plastic' }));
    G.decal(0.2, 0.2, -0.885, 0, SZ, { id: 'ken', px: 90, draw: function (x, w, h) { x.strokeStyle = '#b8302a'; x.lineWidth = h * 0.08; x.beginPath(); x.arc(w / 2, h / 2, h * 0.4, 0, 7); x.stroke(); x.fillStyle = '#b8302a'; x.font = '900 ' + h * 0.5 + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('検', w / 2, h * 0.54); } }, P('cover', { layer: 'ext-only' }), { ry: -Math.PI / 2 });
    /* 銘板と極性の表示 */
    G.box(0.5, 0.62, 0.05, CX, 0.02, 0.825, 0xe9e9e4, P('plate', { modes: ['ext', 'exp'], mat: 'silver' }), 0.01);
    G.decal(0.46, 0.58, CX, 0.02, 0.852, { id: 'ctnp', px: 240, bg: '#ecece6', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.09 + 'px ' + F; x.fillText('変 流 器', w / 2, h * 0.08); x.fillRect(w * 0.06, h * 0.15, w * 0.88, 2); x.textAlign = 'left'; x.font = '700 ' + h * 0.068 + 'px ' + F; ['形式 CD-25ENB', '変流比 75/5 A', '確度階級 1.0・1PS10', '定格負担 25 VA', '最高電圧 6.9 kV', '耐電圧 22 kV / 60 kV', '周波数 50・60 Hz'].forEach(function (t, i) { x.fillText(t, w * 0.07, h * (0.24 + i * 0.105)); }); } }, P('plate', { modes: ['ext', 'exp'] }));
    G.decal(0.3, 0.14, CX, 0.52, 0.857, { t: 'K ▲ ●', fg: '#f2f2f2', px: 60, fs: 0.8 }, P('primK', { modes: ['ext', 'exp'] }));
    G.decal(0.3, 0.14, CX, -0.48, 0.857, { t: 'L ▼', fg: '#f2f2f2', px: 60, fs: 0.8 }, P('primL', { modes: ['ext', 'exp'] }));

    /* ---------- 中（模式） ---------- */
    G.tube(ringPts(CC, RC, 0, 44), 0.1, CORE, P('core', { layer: 'int', mat: 'core', lam: 'y' }), { smooth: false, closed: true, sides: 4 });
    G.tube(SECW, 0.012, BLU, P('secw', { layer: 'int', mat: 'coil', cond: 's' }), { smooth: false, sides: 5 });
    var s0 = SECW[0], s1 = SECW[SECW.length - 1];
    G.wire([s0, [-0.42, 0.1, 0.1], [-0.66, KS, SZ], [-0.78, KS, SZ]], BLU, 2.2, P('secw', { layer: 'int', cond: 's' }));
    G.wire([s1, [-0.42, -0.1, -0.05], [-0.66, -KS, SZ], [-0.78, -KS, SZ]], BLU, 2.2, P('secw', { layer: 'int', cond: 's' }));
    G.tube(PRIM, 0.045, CU, P('prim', { layer: 'int', mat: 'cu', cond: 'p' }), { n: 6, sides: 10 });
    var fl = st.flux || 0;
    if (fl > 0.01 && mode !== 'ext') G.flux(ringPts(CC, RC, 0.205, 24), { speed: 0.3 + fl * 0.7, w: 1.2 + fl * 3.4, m: P('core', { layer: 'int' }) });
    if (st.ip && mode !== 'ext') G.flow([[0, 1.6, 0]].concat(PRIM, [[0, -1.6, 0]]), { speed: 0.55, m: P('prim', { layer: 'int' }) });
    if (!op) return;
    scene(G, st);
  }

  function scene(G, st) {
    var E = P('earth', { mat: 'cu' });
    /* 接地母線と取付板の接地 */
    G.box(4.1, 0.07, 0.16, -1.0, EY, SZ, 0x6f9a52, E, 0.02);
    [-2.8, -1.9, -0.8, 0.9].forEach(function (x) { G.bolt(0.035, 0.06, x, EY + 0.04, SZ, 'y', E); });
    G.wire([[PX + 0.03, -0.7, 0.25], [PX + 0.1, -1.0, 0.3], [0.9, EY + 0.03, SZ]], GRN, 2.6, P('earth'));
    if (st.test) { testScene(G, st); return; }
    /* 主回路の導体 */
    G.tube([[0, 1.22, 0], [0, 1.6, 0], [0, 2.3, 0]], 0.07, 0x2c2c2a, P('line', { mat: 'rubber', cond: 'p' }), { smooth: false, sides: 12 });
    G.tube([[0, -1.22, 0], [0, -1.6, 0], [0, -2.3, 0]], 0.07, 0x2c2c2a, P('line', { mat: 'rubber', cond: 'p' }), { smooth: false, sides: 12 });
    [1.19, -1.19].forEach(function (y) { G.bolt(0.06, 0.1, 0.06, y + (y > 0 ? 0.07 : -0.07), 0, 'x', P(y > 0 ? 'primK' : 'primL')); });
    /* 試験端子（CTT）と短絡片 */
    G.box(0.42, 0.7, 0.16, -1.9, 0, SZ - 0.06, 0x23282d, P('ctt', { mat: 'plastic' }), 0.03);
    [CTK, CTL, MK, ML].forEach(function (c) { G.bolt(0.04, 0.06, c[0], c[1], c[2] + 0.02, 'z', P('ctt', { cond: 's' })); });
    G.decal(0.38, 0.1, -1.9, 0.29, SZ + 0.025, { t: 'CT側　計器側', fg: '#e8edf2', px: 50, fs: 0.75 }, P('ctt'));
    if (st.ctt) G.box(0.07, 0.48, 0.035, CTK[0], 0, SZ + 0.1, 0xd9a227, P('ctt', { mat: 'zinc' }), 0.01);
    else G.at(-1.72, 0.0, SZ + 0.34, function () { G.box(0.07, 0.48, 0.035, 0, 0, 0, 0xd9a227, P('ctt', { mat: 'zinc' }), 0.01); }, { rz: 0.5 });
    /* 二次配線：k・l → CTT */
    var kend = st.open ? [-1.02, 0.27, SZ + 0.1] : KST;
    G.wire([kend, [-1.3, 0.24, SZ], [CTK[0], CTK[1], SZ + 0.05]], 0xd8492c, 2.6, P('sec', { cond: 's' }));
    G.wire([LST, [-1.3, -0.24, SZ], [CTL[0], CTL[1], SZ + 0.05]], 0x33383d, 2.6, P('sec', { cond: 's' }));
    if (st.open) G.cyl(0.035, 0.09, kend[0] + 0.04, kend[1], kend[2], SV, 'x', P('sec', { cond: 's' }));
    /* 計器盤：電流計・継電器 */
    G.box(0.5, 1.3, 0.12, -2.95, 0, 0.44, 0xdfe6ea, P('burden', { mat: 'paint' }), 0.03);
    var amp = st.im ? '4.0 A' : '0 A';
    if (st.meter) {
      G.cyl(0.2, 0.08, AM[0], AM[1], AM[2], 0x2a2e33, 'z', P('burden', { mat: 'plastic' }));
      G.decal(0.32, 0.26, AM[0], AM[1], AM[2] + 0.045, { id: 'am' + amp + (st.rev ? 'r' : ''), px: 120, bg: '#f4f4ef', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.36 + 'px ' + F; x.fillText(amp, w / 2, h * 0.42); x.font = '600 ' + h * 0.17 + 'px ' + F; x.fillText('A（二次）', w / 2, h * 0.82); } }, P('burden'));
      G.box(0.34, 0.3, 0.1, RY[0], RY[1], RY[2], 0x2a2e33, P('burden', { mat: 'plastic' }), 0.02);
      G.decal(0.28, 0.12, RY[0], RY[1] + 0.05, RY[2] + 0.051, { t: '51 / W', fg: '#fff', px: 50, fs: 0.85 }, P('burden'));
      G.cyl(0.03, 0.02, RY[0] + 0.1, RY[1] - 0.08, RY[2] + 0.055, st.im && st.rev ? 0xff4a3a : 0x5a2f2f, 'z', P('burden', { mat: 'glow', emit: st.im && st.rev ? 2 : 0.5 }));
    }
    /* CTT → 計器（逆接続なら k・l が入れかわる） */
    var top = st.rev ? ML : MK, bot = st.rev ? MK : ML, aIn = st.meter ? [AM[0] + 0.2, AM[1], 0.5] : [-2.55, 0.28, 0.5], rOut = st.meter ? [RY[0] + 0.17, RY[1], 0.5] : [-2.55, -0.28, 0.5];
    G.wire([[top[0], top[1], SZ + 0.05], [-2.3, st.rev ? -0.05 : 0.2, SZ + 0.1], [-2.5, 0.3, 0.45], aIn], 0xd8492c, 2.2, P('burden', { cond: 's' }));
    if (st.meter) G.wire([[AM[0], AM[1] - 0.2, 0.5], [AM[0], RY[1] + 0.15, 0.5]], 0xd8492c, 2.2, P('burden', { cond: 's' }));
    G.wire([[bot[0], bot[1], SZ + 0.05], [-2.3, st.rev ? 0.05 : -0.2, SZ + 0.14], [-2.5, -0.3, 0.45], rOut], 0x33383d, 2.2, P('burden', { cond: 's' }));
    /* 二次の接地線（l 側） */
    var gp = [ML[0], ML[1], SZ + 0.05];
    if (st.gnd) G.wire([gp, [-2.1, -0.7, SZ], [-2.1, EY + 0.03, SZ]], GRN, 2.4, P('sgnd'));
    else G.wire([[-2.1, -1.0, SZ + 0.2], [-2.1, EY + 0.03, SZ]], GRN, 2.4, P('sgnd'));
    /* 電流 */
    if (st.ip) G.flow([[0, 2.3, 0], [0, 1.6, 0], [0, 1.0, 0]], { speed: 0.55, m: P('line') }), G.flow([[0, -1.0, 0], [0, -1.6, 0], [0, -2.3, 0]], { speed: 0.55, m: P('line') });
    if (st.is) {
      var out = [KST, [-1.3, 0.24, SZ], CTK], back = [CTL, [-1.3, -0.24, SZ], LST, [-0.66, -KS, SZ], [-0.42, -0.1, -0.05]];
      var A1 = [AM[0], AM[1] - 0.2, 0.5], A2 = [AM[0], RY[1] + 0.15, 0.5];
      var mid = st.ctt ? [[CTK[0], 0, SZ + 0.1]] : !st.rev ? [MK, [-2.3, 0.2, SZ + 0.1], [-2.5, 0.3, 0.45], aIn, A1, A2, rOut, [-2.5, -0.3, 0.45], [-2.3, -0.2, SZ + 0.14], ML] : [MK, [-2.3, 0.05, SZ + 0.14], [-2.5, -0.3, 0.45], rOut, A2, A1, aIn, [-2.5, 0.3, 0.45], [-2.3, -0.05, SZ + 0.1], ML];
      G.flow(out.concat(mid, back), { speed: 0.5, m: P(st.ctt ? 'ctt' : 'burden') });
    }
    /* 二次開放：開いたところに火花 */
    if (st.vhigh) {
      var a = st.open ? [KST[0] - 0.08, KST[1], KST[2]] : [-2.6, 0.29, 0.5], b = st.open ? kend : [-2.72, 0.3, 0.52];
      [0, 1].forEach(function (i) { G.tube([a, [(a[0] + b[0]) / 2 + 0.03 * (i ? 1 : -1), (a[1] + b[1]) / 2 + 0.04, (a[2] + b[2]) / 2], b], 0.012 + 0.01 * i, 0xb38cff, P('sec', { mat: 'arc', nopick: true }), { n: 3, sides: 5 }); });
    }
  }
  function testScene(G, st) {
    /* 耐圧試験：K–L 短絡、k–l 短絡接地、試験器 */
    G.box(0.7, 0.45, 0.5, -0.9, 2.05, 1.25, 0xfdeee8, P('tester', { mat: 'paint' }), 0.05);
    G.decal(0.62, 0.2, -0.9, 2.1, 1.505, { lines: ['耐圧試験器', 'HV　　E'], fg: '#712b13', px: 80, fs: 0.7 }, P('tester'));
    G.cyl(0.05, 0.03, -0.5, 2.05, 1.25, st.apply ? 0xff4a3a : 0x6a3a30, 'x', P('tester', { mat: 'glow', emit: st.apply ? 2.2 : 0.4 }));
    G.wire([[-0.55, 2.0, 1.25], [-0.2, 1.75, 0.9], [0.06, 1.36, 0.1], [0.06, 1.3, 0]], 0xd85a30, 3.4, P('tester', { cond: 'p' }));
    G.wire([[0.06, 1.28, 0], [0.12, 1.3, 0.5], [0.12, 1.1, 1.1], [0.12, -1.1, 1.1], [0.12, -1.3, 0.5], [0.06, -1.28, 0]], 0xd85a30, 3.2, P('klsh', { cond: 'p' }));
    G.wire([[-1.2, 1.9, 1.25], [-1.6, 1.0, 1.0], [-1.6, EY + 0.03, SZ]], GRN, 2.6, P('tester'));
    if (st.kl) {
      G.box(0.04, 0.42, 0.05, SX - 0.04, 0, SZ, 0x3b8a2b, P('sec', { mat: 'cu' }), 0.01);
      G.wire([[SX - 0.05, -KS, SZ], [-1.1, -0.8, SZ], [-1.1, EY + 0.03, SZ]], GRN, 2.4, P('sec'));
    }
    if (st.apply) G.flow([[-0.55, 2.0, 1.25], [-0.2, 1.75, 0.9], [0.06, 1.36, 0.1]], { speed: 0.12, n: 4, ac: true, m: P('tester') });
  }
  function tint(m, st, mode) {
    if (mode === 'ext' || !m.cond) return null;
    if (m.cond === 'p' && ((st.power && !st.test) || (st.test && st.apply))) return { c: [240, 153, 123], k: 0.62 };
    if (m.cond === 's' && st.vhigh) return { c: [226, 75, 74], k: 0.6 };
    if (m.cond === 's' && st.test && st.apply && !st.kl) return { c: [242, 178, 51], k: 0.6 };
    return null;
  }
  function explode(part, m) {
    return { body: [0, 0, -2.0], plate: [0, 0, -2.0], cover: [-1.1, 0, 0], sec: [-0.7, 0, 0], primK: [0, 0.75, 0], primL: [0, -0.75, 0], base: [1.0, 0, 0], core: [0, 0, 1.1], secw: [0, 0, 1.1], prim: [0, 0, 0] }[part] || [0, 0, 0];
  }
  var labels = [
    { part: 'primK', t: '一次端子 K', p: [0.2, 1.3, 0] }, { part: 'primL', t: '一次端子 L（75A）', p: [0.2, -1.3, 0] },
    { part: 'sec', t: '二次端子 k・l', p: [-0.9, 0.3, 0.32] }, { part: 'cover', t: '端子カバー（検）', p: [-0.9, -0.2, 0.32], layer: 'ext-only' },
    { part: 'plate', t: '銘板', p: [0.15, 0, 0.86], layer: 'ext-only' }, { part: 'base', t: '取付板', p: [1.25, 0.6, 0.3] }, { part: 'body', t: 'モールド本体', p: [0.6, -0.6, 0.6] },
    { part: 'core', t: '鉄心（模式）', p: [0.5, 0, 0.1], layer: 'int' }, { part: 'prim', t: '一次巻線（模式）', p: [0.7, 0.3, 0], layer: 'int' }, { part: 'secw', t: '二次巻線（模式）', p: [-0.3, 0, -0.3], layer: 'int' },
    { part: 'ctt', t: '試験端子 CTT', p: [-1.9, 0, 0.3] }, { part: 'burden', t: '計器・継電器', p: [-2.95, 0, 0.5] },
    { t: '二次が開いている', p: [-1.0, 0.45, 0.4], hot: true, layer: 'int', when: function (s) { return s.vhigh && s.open; } },
    { t: '計器を外した所が開いている', p: [-2.65, 0.5, 0.5], hot: true, layer: 'int', when: function (s) { return s.vhigh && !s.open; } },
    { t: '磁束が大きい（飽和）', p: [0.5, 0.25, 0.4], hot: true, layer: 'int', when: function (s) { return s.flux > 0.6; } },
    { t: 'k・l が逆', p: [-2.3, 0.0, 0.6], hot: true, layer: 'int', when: function (s) { return s.rev && !s.test; } },
    { t: '二次の接地が外れている', p: [-2.1, -1.1, 0.5], hot: true, layer: 'int', when: function (s) { return !s.gnd && !s.test; } },
    { t: 'K–L 短絡', p: [0.12, 0, 1.15], hot: false, always: true, layer: 'int', when: function (s) { return s.test; } },
    { t: 'k–l 短絡・接地', p: [-1.0, -0.6, 0.4], always: true, layer: 'int', when: function (s) { return s.test && s.kl; } },
    { t: 'k–l が浮いている', p: [-1.0, -0.4, 0.4], hot: true, layer: 'int', when: function (s) { return s.test && !s.kl; } }
  ];

  /* ================= いじる ================= */
  function done(L, list) { var V = Object.assign({}, L); list.forEach(function (e) { Object.assign(V, e.st || {}); }); var d = D(V), last = list[list.length - 1]; last.st = Object.assign({}, last.st || {}, d); return list; }
  function openSteps(where) { return [{ t: where + '。二次電流が流れなくなる', p: 'sec', s: 'ng' }, { t: '一次電流は負荷で決まるので、流れ続ける', p: 'prim', s: 'ng' }, { t: '打ち消す相手がなく、鉄心の磁束が大きくなる', p: 'core', s: 'ng', st: { flux: 1 }, d: 0.8 }, { t: '二次端子に、先のとがった高い電圧が出る', p: 'sec', s: 'ng', st: { vhigh: true } }]; }
  var OPEN_X = '一次電流は負荷で決まるので、二次を開けても止まらない。二次電流が打ち消していた起磁力が、全部鉄心を励磁する。鉄心は飽和し、磁束が向きを変えるたびに二次巻線に高い電圧が出る。二次の絶縁破壊・焼損、鉄心の過熱、さわった人の感電のおそれ。電圧の値は CT と一次電流で変わるので、ここでは出さない。';
  var OPEN_HZ = '一次電流が流れているあいだは、CT の二次を開放しない（三菱電機カタログ p.5）。計器を外すときは、先に試験端子で短絡する。';
  function meterState(V) { var d = D(V); return d.im ? '4.0A（一次換算 60A）' : d.is ? '0A（短絡片に流れる）' : '0A'; }
  var ops = {
    init: Object.assign({ power: true, load: true, meter: true, ctt: false, open: false, rev: false, gnd: true, test: false, kl: false, apply: false }, D({ power: true, load: true, meter: true })),
    hello: '橙色の名前か、下のボタンを押してください',
    about: 'はじめは「送電中・負荷あり（例：一次 60A）・計器つき」。75/5A なので二次は 4A。わざと二次を開放したり、k・l を逆にしたりできます。',
    tries: [
      { t: '計器を、正しい順で外す', ops: ['ctt', 'meter'] },
      { t: '短絡せずに計器を外すと？', ops: ['meter'] },
      { t: '二次の端子が緩んで外れたら？', ops: ['openf'] },
      { t: 'k・l を逆につなぐと？', ops: ['revf'] },
      { t: '短絡片を戻し忘れると？', ops: ['ctt', 'meter', 'meter'] },
      { t: '耐圧試験の結線', ops: ['power', 'test', 'apply'] },
      { t: 'k–l を浮かせて耐圧試験すると？', ops: ['power', 'test', 'klf', 'apply'] }
    ],
    read: function (s) {
      var d = D(s);
      return [['一次電流', s.test ? (s.apply ? '充電電流だけ' : 'なし') : d.ip ? '60A（例）' : 'なし', d.ip ? 'warn' : ''], ['二次電流', d.is ? (s.ctt ? '4A（短絡片へ）' : '4A') : 'なし'], ['鉄心の磁束', d.flux > 0.6 ? '大（飽和）' : d.flux > 0 ? '小' : 'なし', d.flux > 0.6 ? 'on' : ''], ['二次端子', d.vhigh ? '高い電圧' : s.test && s.apply && !s.kl ? '誘導で電圧' : 'ふつう', d.vhigh || (s.test && s.apply && !s.kl) ? 'on' : 'good'], ['電流計', s.meter ? meterState(s) : '外した', s.meter && s.ctt && d.ip ? 'warn' : ''], ['極性', s.rev ? 'k・l 逆' : '正しい', s.rev ? 'on' : ''], ['二次の接地', s.gnd ? 'あり' : 'なし', s.gnd ? '' : 'on'], ['主回路', s.test ? (s.apply ? '試験電圧' : '試験の結線') : s.power ? '送電中' : '停電', s.test && s.apply ? 'on' : '']];
    },
    list: [
      { id: 'power', g: '主回路', t: function (L) { return L.power ? '停電させる' : '送電する'; }, tag: '主回路', part: 'line', at: [0, 2.15, 0], show: function (L) { return !L.test; }, do: function (L) {
        if (L.power) return { t: '停電した', x: '一次電流が止まると、二次電流も磁束もなくなる。二次の結線を変えるなら、停電中がいちばん安全。', seq: done(L, [{ t: '上位の遮断器を開く。主回路が停電する', p: 'line', st: { power: false } }]) };
        var d = D(Object.assign({}, L, { power: true })), q = [{ t: '主回路に電圧がかかる（K・L が充電）', p: 'line', st: { power: true } }];
        if (d.ip) q = q.concat(d.is ? [{ t: '負荷電流が K から入り L へ流れる', p: 'primK' }, { t: '二次電流が k から出て、計器を通り l へ戻る', p: 'sec' }] : [{ t: '負荷電流が K から入り L へ流れる', p: 'primK' }].concat(openSteps('二次が開いている')));
        return { s: d.vhigh ? 'ng' : 'ok', t: d.vhigh ? '二次が開いたまま送電した' : '送電した', x: d.vhigh ? OPEN_X : L.load ? '負荷があるので一次電流が流れる。' : '負荷がないので、電圧はかかっても一次電流は流れない。', hz: d.vhigh ? OPEN_HZ : '', seq: done(L, q) };
      } },
      { id: 'load', g: '主回路', t: function (L) { return L.load ? '負荷を切る' : '負荷を入れる'; }, tag: '負荷', part: 'primL', at: [0, -2.15, 0], show: function (L) { return !L.test; }, do: function (L) {
        if (L.load) return { t: '負荷を切った', x: '一次電流が 0 になると、二次電流も 0。この状態なら、二次が開いても高い電圧は出ない。', seq: done(L, [{ t: '負荷が切れて、一次電流が止まる', p: 'primL', st: { load: false } }]) };
        if (!L.power) return { s: 'warn', t: '停電中なので、電流は流れない', x: '負荷はつながったが、主回路に電圧がないので一次電流は 0。', seq: done(L, [{ t: '負荷をつなぐ（停電中）', p: 'primL', st: { load: true } }]) };
        var d = D(Object.assign({}, L, { load: true })), q = [{ t: '一次電流（例 60A）が K から入り L へ流れる', p: 'primK', st: { load: true } }];
        if (d.is) q.push({ t: '二次電流 4A が k から出て、l へ戻る', p: 'sec' }, { t: '一次と二次の起磁力が打ち消し合い、磁束は小さい', p: 'core', st: { flux: 0.15 } });
        else q = q.concat(openSteps('二次が開いている'));
        return { s: d.vhigh ? 'ng' : 'ok', t: d.vhigh ? '二次が開いたまま電流を流した' : '一次 60A → 二次 4A', x: d.vhigh ? OPEN_X : '75/5A なので二次は一次の 1/15。二次の巻数が一次の 15 倍で、一次の起磁力を二次の起磁力が打ち消している。' + (L.ctt ? 'いまは短絡片に流れているので、電流計は 0。' : ''), hz: d.vhigh ? OPEN_HZ : '', seq: done(L, q) };
      } },
      { id: 'ctt', g: '二次側でさわる', t: function (L) { return L.ctt ? '試験端子の短絡片を外す' : '試験端子（CTT）を短絡する'; }, tag: '短絡片', part: 'ctt', at: [-1.78, 0, 0.55], show: function (L) { return !L.test; }, do: function (L) {
        var d0 = D(L);
        if (!L.ctt) return { t: L.open ? '短絡片を入れた（でも CT の端子で開いている）' : '試験端子で短絡した', s: L.open ? 'warn' : 'ok', x: L.open ? '開いているのは CT の端子と試験端子のあいだなので、短絡しても二次電流は流れない。先に停電して、端子を締め直す。' : '二次電流は短絡片を通って CT にもどる。これで計器を外しても、二次は開かない。' + (d0.ip ? '電流計は 0 を示す。' : ''), seq: done(L, [{ t: '短絡片を差し込み、CT 側の k・l をつなぐ', p: 'ctt', st: { ctt: true }, d: 0.5 }].concat(d0.ip && !L.open ? [{ t: '二次電流は短絡片へ流れ、計器には流れない', p: 'ctt' }] : [])) };
        var d = D(Object.assign({}, L, { ctt: false }));
        if (d.vhigh && !d0.vhigh) return { s: 'ng', t: '計器がないのに短絡片を外した', x: OPEN_X, hz: OPEN_HZ, seq: done(L, [{ t: '短絡片を抜く', p: 'ctt', st: { ctt: false }, d: 0.5 }].concat(openSteps('二次が開く'))) };
        return { t: '短絡片を外した', x: L.meter ? '二次電流は計器を通る。電流計が値を示すようになった。' : '一次電流が流れていないので、何も起きない。送電する前に計器をつなぐ。', seq: done(L, [{ t: '短絡片を抜く', p: 'ctt', st: { ctt: false }, d: 0.5 }].concat(d.im ? [{ t: '二次電流が計器を通り、電流計が 4A を示す', p: 'burden' }] : [])) };
      } },
      { id: 'meter', g: '二次側でさわる', t: function (L) { return L.meter ? '計器を外す' : '計器をつなぐ'; }, tag: '計器', part: 'burden', at: [-2.95, 0.3, 0.75], show: function (L) { return !L.test; }, do: function (L) {
        if (!L.meter) { var d1 = D(Object.assign({}, L, { meter: true })); return { s: L.ctt && d1.ip ? 'warn' : 'ok', t: '計器をつないだ', x: L.ctt ? (d1.ip ? '短絡片が入ったままなので、電流計は 0 のまま。継電器（51）も電流を受けないので、事故でも動かない。忘れずに短絡片を外す。' : '短絡片が入ったまま。送電する前に外す。') : d1.vhigh ? '' : '二次回路が閉じた。', seq: done(L, [{ t: '計器・継電器の線をつなぐ', p: 'burden', st: { meter: true }, d: 0.5 }].concat(d1.im ? [{ t: '電流計が 4A を示す', p: 'burden' }] : [])) }; }
        var d = D(Object.assign({}, L, { meter: false })), d0 = D(L);
        if (d.vhigh && !d0.vhigh) return { s: 'ng', t: '通電中に、短絡せずに計器を外した', x: OPEN_X, hz: OPEN_HZ, seq: done(L, [{ t: '計器の線を外す', p: 'burden', st: { meter: false }, d: 0.5 }].concat(openSteps('二次が開く'))) };
        return { t: '計器を外した', x: L.ctt ? '二次電流は短絡片を通っているので、二次は開いていない。計器を取り替えたら、つないでから短絡片を外す。' : '一次電流が流れていないので、何も起きない。', seq: done(L, [{ t: '計器の線を外す', p: 'burden', st: { meter: false }, d: 0.5 }]) };
      } },
      { id: 'test', g: '停電して試す', t: function (L) { return L.test ? '試験の結線を外してもどす' : '耐圧試験の結線にする'; }, tag: '耐圧試験', part: 'tester', do: function (L) {
        if (!L.test && L.power) return { s: 'warn', t: '先に停電させる', x: '主回路が充電されたままでは、K–L の短絡も試験器の接続もできない。停電・検電・接地をしてから結線する。', seq: [{ t: 'まだ送電中。結線できない', p: 'line', s: 'warn' }] };
        if (L.test) return { t: '試験の結線を外した', x: '試験電圧を切り、十分に放電・接地してから、短絡線と試験器を外す。一次の導体と二次配線をもとどおりにつなぐ。', seq: done(L, [{ t: '試験電圧を切り、接地棒で放電する', p: 'tester', st: { apply: false } }, { t: '短絡線・試験器を外し、配線をもとにもどす', p: 'klsh', st: { test: false, kl: false } }]) };
        return { t: '耐圧試験の結線にした', x: '一次の導体と二次配線を外して CT 単体にした場合の結線。一次は K–L を短絡して試験器の HV へ。二次は k–l を短絡して接地。取付板も接地し、試験器の E も同じ接地へ。', seq: done(L, [{ t: '停電・検電を確かめ、一次の導体と二次配線を外す', p: 'line', st: { test: true, load: false } }, { t: 'K–L を短絡し、試験器の HV をつなぐ', p: 'klsh' }, { t: 'k–l を短絡して接地する', p: 'sec', st: { kl: true } }, { t: '取付板と試験器の E を接地する', p: 'earth' }]) };
      } },
      { id: 'apply', g: '停電して試す', t: function (L) { return L.apply ? '試験電圧を切る' : '試験電圧をかける'; }, tag: '試験電圧', part: 'tester', at: [-0.9, 2.35, 1.25], show: function (L) { return L.test; }, do: function (L) {
        if (L.apply) return { t: '試験電圧を切った', x: '絶縁にたまった電荷が残っているので、接地棒で放電してから端子にさわる。', seq: [{ t: '試験電圧を切る', p: 'tester', st: { apply: false } }, { t: '接地棒で放電する', p: 'klsh' }] };
        if (!L.kl) return { s: 'ng', t: 'k–l が浮いたまま試験電圧をかけた', x: '二次は一次と静電容量でつながっているので、浮いていると二次にも電圧が出る。二次巻線の絶縁や、つながった配線・計器を傷めるおそれ。さわると感電のおそれ。', hz: 'すぐに試験電圧を切り、放電してから k–l を短絡・接地し直す。', seq: [{ t: '一次と大地のあいだに試験電圧がかかる', p: 'tester', st: { apply: true } }, { t: '二次が浮いているので、誘導で二次にも電圧が出る', p: 'sec', s: 'ng' }] };
        return { t: '一次と大地のあいだに試験電圧がかかった', x: '流れるのは絶縁の充電電流だけで、鉄心に磁束はできない。二次は接地されているので電圧は出ない。銘板の耐電圧 22kV（商用周波）・60kV（雷インパルス）は工場で確かめた絶縁の強さ。現場の試験電圧は別で、高圧の機械器具は最大使用電圧の 1.5 倍（6.6kV 系で 10,350V）を 10 分間が目安。', hz: '試験電圧・時間・結線は、試験の目的と社内手順・作業責任者の指示に従う。試験中は充電部に近づかない。終わったら放電する。', seq: [{ t: '一次（K–L）と大地のあいだに試験電圧がかかる', p: 'tester', st: { apply: true }, d: 0.6 }, { t: '流れるのは充電電流だけ。磁束はできない', p: 'core' }] };
      } },
      { id: 'klf', g: '停電して試す', bad: true, t: function (L) { return L.kl ? 'k–l の短絡・接地を外す' : 'k–l を短絡して接地する'; }, on: function (L) { return !L.kl; }, part: 'sec', show: function (L) { return L.test; }, do: function (L) {
        if (L.kl) return { s: L.apply ? 'ng' : 'warn', t: 'k–l が浮いた', x: L.apply ? '試験電圧がかかったままなので、二次に誘導で電圧が出る。' : 'このまま試験電圧をかけると、二次に誘導で電圧が出る。', seq: [{ t: 'k–l の短絡線と接地線を外す', p: 'sec', s: 'warn', st: { kl: false } }] };
        if (L.apply) return { s: 'warn', t: '試験電圧を切ってからつなぐ', x: '充電中の二次端子にさわることになる。いったん試験電圧を切り、放電してから。', seq: [{ t: '試験電圧がかかったまま。さわらない', p: 'sec', s: 'warn' }] };
        return { t: 'k–l を短絡して接地した', x: 'これで二次は大地と同じ電位になる。', seq: [{ t: 'k–l を短絡して接地する', p: 'sec', st: { kl: true } }] };
      } },
      { id: 'openf', g: 'わざと故障させる', bad: true, t: function (L) { return L.open ? '二次の端子を締め直す' : '二次の端子 k を緩めて外す'; }, on: function (L) { return L.open; }, part: 'sec', show: function (L) { return !L.test; }, do: function (L) {
        if (L.open) { var d1 = D(Object.assign({}, L, { open: false })); if (D(L).vhigh) return { s: 'warn', t: '先に一次電流を止める', x: '高い電圧が出ている端子にさわることになる。停電させるか負荷を切ってから締め直す。', seq: [{ t: '高い電圧が出ている。さわらない', p: 'sec', s: 'ng' }] }; return { t: '端子を締め直した', x: '二次回路が閉じた。', seq: done(L, [{ t: '端子 k に線をもどして締める', p: 'sec', st: { open: false } }].concat(d1.is ? [{ t: '二次電流が流れ、磁束が小さくもどる', p: 'core' }] : [])) }; }
        var d = D(Object.assign({}, L, { open: true }));
        if (!d.vhigh) return { s: 'warn', t: '二次が開いた（いまは電流がない）', x: '一次電流が流れていないので、まだ何も起きない。この状態で送電・負荷を入れると、二次開放になる。CT の端子と試験端子のあいだで開いているので、短絡片を入れても防げない。', seq: done(L, [{ t: '端子 k の線が外れる', p: 'sec', s: 'warn', st: { open: true } }]) };
        return { s: 'ng', t: '通電中に二次が開いた', x: OPEN_X + ' 端子の緩み・断線でも同じことが起きる。', hz: OPEN_HZ, seq: done(L, [{ t: '端子 k の線が外れる', p: 'sec', st: { open: true }, d: 0.5 }].concat(openSteps('二次が開く'))) };
      } },
      { id: 'revf', g: 'わざと故障させる', bad: true, t: function (L) { return L.rev ? 'k・l を正しくつなぎ直す' : 'k・l を逆につなぐ（極性）'; }, on: function (L) { return L.rev; }, part: 'burden', show: function (L) { return !L.test; }, do: function (L) {
        if (L.rev) return { t: '極性を正しくもどした', x: 'K と k、L と l の印を合わせてつなぐ。', seq: done(L, [{ t: '計器側の k・l を入れかえる', p: 'burden', st: { rev: false } }]) };
        return { s: 'warn', t: '電流計は同じ値、向きを見る機器は逆に働く', x: '電流計は大きさだけを見るので 4A のまま。電力計・電力量計（VT の電圧と組み合わせる）は逆向き（マイナス）になり、方向性の継電器（67 など）は向きを逆に判定する。複数の CT の和や差をとる回路では、電流が打ち消し合ったり2倍になったりする。', hz: '結線を変えたあとは、負荷をかけて電力の向き（位相）を確かめる。', seq: done(L, [{ t: '計器側で k と l を入れかえてつなぐ', p: 'burden', s: 'warn', st: { rev: true } }].concat(D(L).im ? [{ t: '電流計は 4A。電力計は逆向きを示す', p: 'burden', s: 'warn' }] : [])) };
      } },
      { id: 'gndf', g: 'わざと故障させる', bad: true, t: function (L) { return L.gnd ? '二次の接地線を外す' : '二次の接地線をもどす'; }, on: function (L) { return !L.gnd; }, part: 'sgnd', show: function (L) { return !L.test; }, do: function (L) {
        if (!L.gnd) return { t: '二次を接地した', x: '二次回路の1点が大地と同じ電位になった。', seq: [{ t: '接地線をもどす', p: 'sgnd', st: { gnd: true } }] };
        return { s: 'warn', t: 'ふだんは何も変わらない', x: '計器の値は同じ。でも一次と二次のあいだの絶縁が破れたとき、二次の配線・計器に高圧がかかり、盤の前でさわった人が感電するおそれがある。だから二次は1点で接地する。', seq: [{ t: '二次の接地線が外れる', p: 'sgnd', s: 'warn', st: { gnd: false } }] };
      } }
    ]
  };

  /* ================= 順番に見る ================= */
  var B0 = { power: true, load: true, meter: true, ctt: false, open: false, rev: false, gnd: true, test: false, kl: false, apply: false };
  var scenarios = [
    { name: 'ふだんの使い方', steps: [
      { t: '一次に負荷電流が流れる', x: '主回路の電流が K から入り、一次巻線を通って L へ出る。一次電流の大きさは負荷で決まり、CT では変えられない。', s: 'ok', st: Object.assign({}, B0, { meter: true }) },
      { t: '二次電流が、一次の起磁力を打ち消すように流れる', x: '二次電流は k から外へ出て、計器・継電器を通り、l から戻る（減極性）。起磁力がほぼ打ち消し合うので、鉄心の磁束は小さい（青い破線は細い）。', s: 'ok', st: {} },
      { t: '75/5A なら、二次は一次の 1/15', x: '例：一次 60A のとき二次は 4A。二次の巻数は一次の 15 倍。定格負担 25VA までの計器・配線なら、確度階級 1.0 の誤差の範囲で働く。', s: 'ok', st: {} }
    ] },
    { name: '二次を開放すると', steps: [
      { t: 'ふだん：二次は計器で閉じている', x: '一次電流と二次電流の起磁力が打ち消し合い、磁束は小さい。', s: 'ok', st: Object.assign({}, B0) },
      { t: '通電中に二次を開放（計器を外す・端子が外れる）', x: '二次電流は流れなくなる。でも一次電流は負荷で決まるので流れ続ける。打ち消す相手がいなくなり、一次の起磁力がそのまま鉄心を励磁する。磁束が大きくなり、鉄心は飽和する。', s: 'ng', st: { open: true } },
      { t: '二次端子に高い電圧が出る', x: '飽和した鉄心の磁束が向きを変えるたびに、二次巻線に先のとがった高い電圧が出る。二次の絶縁破壊・焼損や、触れた人の感電のおそれ。電圧の値は CT と一次電流で変わるので、ここでは出さない。', s: 'ng', st: {}, hz: OPEN_HZ }
    ] },
    { name: '計器を安全に外す', steps: [
      { t: '通電中・計器つき', x: '二次電流 4A が計器を通っている。', s: 'ok', st: Object.assign({}, B0) },
      { t: '試験端子（CTT）で、CT 側の k・l を短絡する', x: '二次電流は短絡片を通って CT にもどる。電流計は 0 になる。', s: 'ok', st: { ctt: true } },
      { t: '計器を外す', x: '二次は短絡片で閉じたままなので、高い電圧は出ない。', s: 'ok', st: { meter: false } },
      { t: '計器をつないでから、短絡片を外す', x: '順番を逆にすると二次開放になる。短絡片を戻し忘れると、計器も継電器も 0 のままで、事故でも動かない。', s: 'warn', st: { meter: true, ctt: false } }
    ] },
    { name: '耐圧試験の結線', steps: [
      { t: '停電し、一次の導体と二次配線を外す', x: '停電・検電・接地をしてから作業する。CT 単体で試験する場合の結線を示す。', s: 'ok', st: Object.assign({}, B0, { power: false, load: false, test: true, kl: false }) },
      { t: 'K–L を短絡し、k–l を短絡して接地する', x: '一次の両端を同じ電位にして、一次と大地（外箱・取付板・二次）のあいだの絶縁を試す。二次を浮かせると、静電誘導で二次にも電圧が出る。取付板と試験器の E も同じ接地へ。', s: 'ok', st: { kl: true } },
      { t: '試験電圧をかける', x: '流れるのは絶縁の充電電流だけで、鉄心に磁束はできない。銘板の耐電圧 22kV・60kV は工場の試験値。現場の試験電圧は、高圧の機械器具で最大使用電圧の 1.5 倍（6.6kV 系で 10,350V）を 10 分間が目安。', s: 'ok', st: { apply: true }, hz: '試験電圧・時間・結線は、設備の条件と作業責任者の指示に従う。試験後は十分に放電する。' }
    ] }
  ];
  /* 各段階の状態を、前の段階から積み上げて決めておく */
  scenarios.forEach(function (sc) { var cur = {}; sc.steps.forEach(function (s) { Object.assign(cur, s.st); s.st = Object.assign({}, cur, D(cur)); }); });
  function stateList(st) { var d = D(st); return [['一次電流', d.ip ? '流れている' : 'なし', false], ['二次', st.test ? (st.kl ? '短絡・接地' : '浮いている') : st.open ? '開放' : st.ctt ? '短絡片で閉' : st.meter ? '計器で閉' : '開放', d.vhigh], ['磁束', d.flux > 0.6 ? '大（飽和）' : d.flux > 0 ? '小' : 'なし', d.flux > 0.6], ['一次 K–L', st.test ? (st.apply ? '短絡・試験電圧' : '短絡') : '主回路', false]]; }
  function svgUpdate(svg, st) {
    var q = function (id) { return svg.querySelector('#' + id); }, d = D(st), sh = function (id, on) { var e = q(id); if (e) e.style.display = on ? '' : 'none'; };
    sh('ct-normal', !st.test); sh('ct-test', !!st.test); sh('ct-short', !!st.ctt); sh('ct-open', !!st.open); sh('ct-meter', !!st.meter); sh('ct-nometer', !st.meter); sh('ct-rev', !!st.rev); sh('ct-fwd', !st.rev); sh('ct-gnd', !!st.gnd); sh('ct-nognd', !st.gnd);
    sh('ct-pflow', d.ip); sh('ct-sflow', d.im); sh('ct-cflow', d.is && st.ctt); sh('ct-hv', d.vhigh); sh('ct-kl', !!st.kl); sh('ct-klno', !st.kl); sh('ct-apply', !!st.apply);
    var t = q('ct-am'); if (t) t.textContent = d.im ? '4A' : '0A';
  }
  var M = {
    title: '高圧変流器 CT', parts: parts,
    partOrder: ['primK', 'primL', 'sec', 'cover', 'body', 'plate', 'base', 'prim', 'core', 'secw', 'line', 'ctt', 'burden', 'sgnd', 'earth', 'tester', 'klsh'],
    initial: scenarios[0].steps[0].st, build: build, tint: tint, labels: labels, explode: explode, ops: ops, scenarios: scenarios, stateList: stateList, svg: '#ctWire', svgUpdate: svgUpdate,
    view: { yaw: -0.62, pitch: 0.18 },
    views: { front: { label: '正面（銘板）', yaw: 0, pitch: 0.05 }, sec: { label: '二次端子側', yaw: -1.3, pitch: 0.12 }, base: { label: '取付板側', yaw: 1.75, pitch: 0.12 }, cut: { label: '鉄心の断面', yaw: -0.25, pitch: 0.2, zoom: 1.5, target: [0.1, 0, 0], mode: 'int', cut: true } },
    modeView: { op: { yaw: -0.35, pitch: 0.16 }, exp: { yaw: -0.75, pitch: 0.2 } },
    banner: { ext: ['参考：三菱電機 CD-25ENB（実機写真）', '寸法は外形図（w2203 p.38 図1）。取付板を横に立てた向き'], int: ['!鉄心・巻線・一次の巻数は模式（資料に構造図なし）'], op: ['!鉄心・巻線は模式', '!電流・電圧の大きさと時間は表さない（60A は例）', '試験端子・計器は盤側の例'], wire: [] }
  };
  if (typeof window !== 'undefined') { window.HV_MODELS = window.HV_MODELS || {}; window.HV_MODELS.ct = M; }
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})();
