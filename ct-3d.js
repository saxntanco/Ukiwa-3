/* 高圧変流器（参考：三菱電機 CD-25ENB 75/5A・モールド形・屋内）
   外観はうきわメモ利用者の実機写真と三菱電機の仕様。内部（巻線・鉄心）は資料がなく模式。
   外形はカタログ p.38 図1（定格一次電流5〜200A）に合わせた：一次端子の両端まで280・本体210、取付板から上端まで192
   （一次端子の中心は取付板から122）、奥行176、取付板175×80（取付寸法140×50、M8）、一次端子の穴 2-φ14、二次端子M6、質量8.6kg。
   カタログの図は取付板を下にした向き。写真の実機は一次端子が上下・二次端子が横なので、取付板を横（右）に立てた向きで描いた。
   1 = 約177mm（280 = 1.58） */
(function () {
  'use strict';
  var BLACK = 0x2a2c30, STEEL = 0xb8bcc0, CU = 0xc9874a, SILV = 0xc9cacc;
  var parts = {
    body: { name: 'モールド本体', role: '一次導体・二次巻線・鉄心を樹脂で固めて絶縁している部分。', links: ['primK', 'primL', 'sec'], ev: 'doc', note: '黒いモールドは実機写真による。寸法比はカタログの外形図（p.38 図1）に合わせた：本体210・取付板から上端まで192・奥行176mm。細かな曲面は簡略化。' },
    primK: { name: '一次端子 K', role: '主回路の導体をつなぐ一次側の端子。電流が K から入って L から出るとき、二次電流は k から外へ出る（減極性）。', links: ['prim', 'primL'], ev: 'simp', note: '平らな端子板と取付穴は実機写真による。上下どちらがKかは銘板・端子表示で確認する（未確認）。' },
    primL: { name: '一次端子 L', role: '一次側のもう一方の端子。写真では端子板に「75A」と書かれている。', links: ['prim', 'primK'], ev: 'simp', note: '実機写真による。' },
    sec: { name: '二次端子 k・l', role: '計器や継電器へつなぐ二次側の端子（定格 5A）。一次電流が流れているあいだは開放してはいけない。', touch: '一次電流が流れているあいだは、外してはいけない。外すなら、先に k と l を短絡する。', trouble: 'ゆるむと、開放に近い状態になって発熱や火花が出る。', links: ['secw', 'cover', 'burden'], ev: 'doc', note: '二次開路の禁止は三菱電機のカタログ p.5。端子の形は実機写真による。' },
    cover: { name: '端子カバー（検定の封印）', role: '二次端子を覆うカバー。検定品は封印がされる（写真の「検」の印）。', links: ['sec'], ev: 'simp', note: '写真では丸い灰色のカバーに「検」の印。形は簡略化。' },
    base: { name: '取付板', role: '盤に取付ける金具。接地する。', trouble: '接地が外れると、一次側から静電誘導で電圧が出るおそれがある。', links: ['body'], ev: 'doc', note: '取付足・外箱（ない場合は鉄心）を接地する（カタログ p.5〜6）。大きさ175×80mm・取付寸法140×50mm（M8）はカタログ p.38 図1。一次端子と平行な面で、二次端子の反対側にある。' },
    plate: { name: '銘板', role: '形式 CD-25ENB、変流比 75/5A、確度階級 1.0・1PS10、定格負担 25VA、耐電圧 6.9/22/60kV、周波数 50・60Hz などが書かれている。', links: ['body'], ev: 'doc', note: '利用者の実機写真の銘板から読み取り。' },
    prim: { name: '一次巻線（模式）', role: '主回路の電流が流れる巻線。75/5A では一次の巻数は少なく、二次の巻数との比で電流を 1/15 にする。', links: ['primK', 'primL', 'core'], ev: 'unk', note: '一次が巻線になっているか（巻線形）、何回巻きかは資料がなく未確認。図は原理を示す模式。' },
    core: { name: '鉄心（模式）', role: '一次と二次の巻線を通る磁束の通り道。', touch: '二次が閉じていれば磁束は小さい。二次を開くと、磁束が大きくなって飽和する。', links: ['prim', 'secw'], ev: 'unk', note: '形・材質は未確認。図は模式。' },
    secw: { name: '二次巻線（模式）', role: '細い線を多く巻いた巻線。一次の起磁力を打ち消すように二次電流が流れる。', links: ['core', 'sec'], ev: 'unk', note: '巻数・配置は未確認。図は模式。' },
    burden: { name: '負担（計器・継電器）', role: '二次につながる電流計・継電器などの合計。CD-25ENB の定格負担は 25VA。', trouble: '負担（VA）が大きすぎると、CTの誤差が増えて、継電器が正しく動かないことがある。', links: ['sec'], ev: 'simp', note: '機器の外にあるので、図では箱で表している。' },
    shortbar: { name: '短絡片（ショートバー）', role: '二次の k と l をつなぐ金具。計器や継電器を外す前に、これで二次を閉じておく。', links: ['sec', 'burden'], ev: 'simp', note: '場面の説明用。実際は試験用端子（CTT）のプラグや短絡バーを使う。' },
    test: { name: '耐圧試験器', role: '試験のときだけつなぐ。一次の K–L を短絡したところに試験電圧をかける。', links: ['primK', 'primL'], ev: 'simp', note: '試験の結線は日誌・耐圧のページの整理による一般的な形。' }
  };
  var Y0 = 0.0;
  function Q(part, mat, x) { var o = { part: part, mat: mat }; for (var k in x || {}) o[k] = x[k]; return o; }
  function build(G, st, mode) {
    G.fix('body', function (g) {
      var B = Q('body', 'epoxy', { shell: true, shellAlpha: 0.14, solid: true });
      /* 取付板（175×80、取付寸法140×50） */
      g.plate({ b: [0, 0.55, 0.45, 0.99, 0.03] }, [[0.155, 0.14], [0.155, -0.14], [0.945, 0.14], [0.945, -0.14]].map(function (h) { return { b: [h[1], h[0], 0.05, 0.08, 0.025] }; }), 0.03, 0.69, 0, 0, STEEL, Q('base', 'zinc'), { axis: 'x' });
      g.bolt(0.035, 0.05, 0.705, 0.24, 0.16, 'x', Q('base', 'silver'));
      /* 本体：取付板側の細い台、一次端子まわりの胴、鉄心を巻いた丸いふくらみ */
      g.box(0.4, 0.45, 0.45, 0.48, 0.55, 0, BLACK, B, 0.06); g.box(0.55, 1.19, 0.6, 0.03, 0.55, 0, BLACK, B, 0.09);
      g.lathe([[0, -0.25], [0.38, -0.25], [0.44, -0.2], [0.46, -0.12], [0.46, 0.12], [0.44, 0.2], [0.38, 0.25], [0, 0.25]], 0.03, 0.55, 0, BLACK, B, { seg: 56 });
      [[1.14, 1], [-0.04, -1]].forEach(function (q) { g.lathe(q[1] > 0 ? [[0, 0], [0.24, 0], [0.2, 0.06], [0.15, 0.08], [0, 0.08]] : [[0, -0.08], [0.15, -0.08], [0.2, -0.06], [0.24, 0], [0, 0]], 0, q[0], 0, BLACK, B, { seg: 40 }); });
      /* 銘板 */
      g.box(0.36, 0.26, 0.008, 0.05, 0.94, 0.302, SILV, Q('plate', 'silver', { layer: 'ext-only' }), 0.003);
      g.decal(0.34, 0.24, 0.05, 0.94, 0.3075, { id: 'ctnp', px: 330, bg: '#e6e8e6', draw: function (x, w, h, F) { x.fillStyle = '#1b2733'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 ' + h * 0.14 + 'px ' + F; x.fillText('変 流 器', w / 2, h * 0.12); x.textAlign = 'left'; x.font = '600 ' + h * 0.1 + 'px ' + F; ['75/5A　50・60Hz', '1.0　1PS10', '定格負担 25VA', '6.9/22/60kV', '（学習用の模型）'].forEach(function (t, i) { x.fillText(t, w * 0.06, h * (0.31 + i * 0.15), w * 0.9); }); } }, { part: 'plate', layer: 'ext-only' });
      /* 二次端子（取付板と反対の面）と端子カバー */
      g.box(0.16, 0.44, 0.26, -0.31, 0.55, 0.05, BLACK, B, 0.03);
      [0.68, 0.42].forEach(function (y, i) { g.cyl(0.045, 0.02, -0.4, y, 0.08, CU, 'x', Q('sec', 'cu', { cond: 's' })); g.cyl(0.018, 0.12, -0.44, y, 0.08, SILV, 'x', Q('sec', 'silver', { cond: 's' })); g.cyl(0.036, 0.03, -0.43, y, 0.08, SILV, 'x', Q('sec', 'silver', { cond: 's' }), { seg: 6 }); g.decal(0.08, 0.08, -0.392, y, 0.155, { t: i ? 'l' : 'k', fg: '#fff', px: 70, fs: 0.95 }, Q('sec'), { ry: -Math.PI / 2 }); });
      g.lathe([[0, -0.04], [0.1, -0.04], [0.12, -0.02], [0.12, 0.04], [0, 0.04]], -0.43, 0.55, -0.13, 0x9aa0a4, Q('cover', 'plastic', { layer: 'ext-only' }), { axis: 'x' }); g.decal(0.13, 0.13, -0.472, 0.55, -0.13, { t: '検', fg: '#b3271a', px: 80, fs: 0.9 }, { part: 'cover', layer: 'ext-only' }, { ry: -Math.PI / 2 });
    });
    /* 一次端子（上：K・下：L） */
    var pq = st.short ? 'hv' : 'p';
    [[1.24, 'primK', 'K', 1], [-0.14, 'primL', 'L', -1]].forEach(function (q) { G.plate({ b: [0, q[0] - 0.03 * q[3], 0.22, 0.3, 0.03] }, [{ c: [0, q[0]], r: 0.04 }], 0.034, 0, 0, 0, SILV, Q(q[1], 'silver', { cond: pq })); G.decal(0.09, 0.09, -0.06, q[0] - 0.12 * q[3], 0.0185, { t: q[2], fg: '#111', px: 70, fs: 0.95 }, Q(q[1])); });
    /* ---- 内部（模式）---- */
    var I = { layer: 'int' };
    /* 鉄心：四角い輪（積み重ねた鋼板） */
    G.fix('core', function (g) { var K = Q('core', 'core', { layer: 'int' }); g.box(0.52, 0.09, 0.13, 0, 0.78, -0.02, 0x7d8085, K, 0.004); g.box(0.52, 0.09, 0.13, 0, 0.32, -0.02, 0x7d8085, K, 0.004); [-0.215, 0.215].forEach(function (x) { g.box(0.09, 0.4, 0.13, x, 0.55, -0.02, 0x7d8085, K, 0.004); }); });
    /* 一次巻線：太い線で少なく（右脚）*/
    G.helix([0.215, 0.55, -0.02], 'y', 0.125, 0.26, 3, CU, 6, { part: 'prim', layer: 'int', cond: pq });
    G.wire([[0, 1.1, 0], [0.12, 0.98, 0.04], [0.34, 0.8, -0.02], [0.34, 0.68, -0.02]], CU, 6, { part: 'prim', layer: 'int', cond: pq });
    G.wire([[0.34, 0.42, -0.02], [0.34, 0.3, -0.02], [0.12, 0.14, 0.04], [0, 0.0, 0]], CU, 6, { part: 'prim', layer: 'int', cond: pq });
    /* 二次巻線：細い線を多く（左脚） */
    G.fix('secw', function (g) { var pr = [[0.085, -0.17]], i; for (i = 0; i < 22; i++) { var y = -0.165 + i * 0.015; pr.push([0.113, y], [0.119, y + 0.0045], [0.119, y + 0.0105], [0.113, y + 0.0148]); } pr.push([0.085, 0.17], [0.085, -0.17]); g.lathe(pr, -0.215, 0.55, -0.02, 0x3a86d0, Q('secw', 'cable', { layer: 'int', cond: 's' }), { seg: 36 }); [-0.185, 0.185].forEach(function (d) { g.lathe([[0.075, -0.012], [0.13, -0.012], [0.13, 0.012], [0.075, 0.012], [0.075, -0.012]], -0.215, 0.55 + d, -0.02, 0xd9c9a3, Q('secw', 'paper', { layer: 'int' })); }); });
    G.wire([[-0.3, 0.7, 0.03], [-0.36, 0.69, 0.07], [-0.4, 0.68, 0.08]], 0x378add, 2.2, { part: 'secw', layer: 'int' });
    G.wire([[-0.3, 0.4, 0.03], [-0.36, 0.41, 0.07], [-0.4, 0.42, 0.08]], 0x378add, 2.2, { part: 'secw', layer: 'int' });
    /* 外：一次の導体（主回路）・二次の負担・試験器 */
    if (mode !== 'ext' && st.scene) scene(G, st);
    else if (mode !== 'ext') {
      if (!st.test) {
        G.wire([[0, 1.34, 0], [0, 1.7, 0]], 0x2c2c2a, 5, { part: 'primK', cond: 'p' });
        G.wire([[0, -0.24, 0], [0, -0.6, 0]], 0x2c2c2a, 5, { part: 'primL', cond: 'p' });
      }
      var open = st.open;
      G.box(0.2, 0.16, 0.14, -1.0, 0.55, 0.08, 0xeef3f6, { part: 'burden', layer: 'int' });
      G.wire([[-0.46, 0.68, 0.08], [-0.8, 0.68, 0.08], [-0.92, 0.6, 0.08]], 0x378add, 2.6, { part: 'burden', layer: 'int' });
      if (!open) G.wire([[-0.46, 0.42, 0.08], [-0.8, 0.42, 0.08], [-0.92, 0.5, 0.08]], 0x378add, 2.6, { part: 'burden', layer: 'int' });
      else { G.wire([[-0.46, 0.42, 0.08], [-0.72, 0.42, 0.08]], 0x378add, 2.6, { part: 'burden', layer: 'int' }); G.wire([[-0.8, 0.46, 0.08], [-0.92, 0.5, 0.08]], 0x378add, 2.6, { part: 'burden', layer: 'int' }); }
      if (st.test) {
        G.box(0.3, 0.2, 0.22, 0.62, 1.42, 0.1, 0xfdeee8, { part: 'test', layer: 'int' });
        G.wire([[0.47, 1.42, 0.1], [0.25, 1.4, 0.05], [0.05, 1.3, 0.02]], 0xd85a30, 4, { part: 'test', layer: 'int', cond: 'hv' });
        G.wire([[0.05, 1.3, 0.04], [0.3, 1.0, 0.56], [0.3, 0.1, 0.56], [0.05, -0.1, 0.04]], 0xd85a30, 3.5, { part: 'test', layer: 'int', cond: 'hv' });
        G.wire([[-0.92, 0.55, 0.08], [-1.0, 0.2, 0.1], [-0.3, -0.35, 0.3], [0.72, 0.1, 0.25]], 0x3b6d11, 3, { part: 'base', layer: 'int' });
        G.wire([[0.72, 0.3, 0.2], [0.9, 0.7, 0.2], [0.72, 1.32, 0.1]], 0x3b6d11, 3, { part: 'base', layer: 'int' });
      }
      /* 電流と磁束 */
      if (st.ip) G.flow([[0, 1.7, 0], [0, 1.06, 0], [0.12, 0.95, 0], [0.22, 0.7, -0.02], [0.22, 0.55, 0.07], [0.22, 0.4, -0.02], [0.12, 0.18, 0], [0, -0.6, 0]], { speed: 0.5, m: { part: 'prim', layer: 'int' } });
      if (st.is && !open) G.flow([[-0.4, 0.68, 0.08], [-0.8, 0.68, 0.08], [-0.92, 0.6, 0.08], [-0.92, 0.5, 0.08], [-0.8, 0.42, 0.08], [-0.4, 0.42, 0.08], [-0.22, 0.4, -0.02], [-0.22, 0.7, -0.02]], { speed: 0.5, closed: false, m: { part: 'secw', layer: 'int' } });
      if (st.flux > 0.01) {
        var o = 0.03;
        G.flux([[-0.22 - o, 0.78, 0.05], [0.22 + o, 0.78, 0.05], [0.22 + o, 0.32, 0.05], [-0.22 - o, 0.32, 0.05]], { speed: 0.3 + st.flux * 0.6, w: 1.4 + st.flux * 3.6, m: { part: 'core', layer: 'int' } });
      }
    }
  }
  /* 場面：主回路・電流計・継電器・短絡片 */
  function scene(G, st) {
    var I = (st.amp || 0) / 75, bl = 0x33383d, wc = st.vhigh ? 0xe24b3a : 0x3a86d0;
    G.rod([0, 1.26, 0.03], [0, 1.95, 0.03], 0.05, CU, Q('primK', 'cu', { cond: 'p' })); G.rod([0, -0.16, 0.03], [0, -0.85, 0.03], 0.05, CU, Q('primL', 'cu', { cond: 'p' }));
    G.tagbox(0.5, 0.24, 0.2, 0.42, 1.8, 0.03, ['一次 ' + st.amp + 'A'], 'primK', st.amp ? 0xd9685a : 0x7fb491);
    /* 電流計（針が動く） */
    var c = [-1.15, 0.62, 0.08], is = st.opn ? 0 : st.sh ? 0 : st.amp / 15;
    if (st.meter) {
      G.box(0.5, 0.5, 0.16, c[0], c[1], c[2], 0x2a2e33, Q('burden', 'plastic'), 0.03); G.decal(0.42, 0.42, c[0], c[1], c[2] + 0.0815, { id: 'amm', px: 260, bg: '#f7f7f2', draw: function (x, w, h, F) { x.strokeStyle = x.fillStyle = '#1b2733'; x.lineWidth = 2.5; x.textAlign = 'center'; x.textBaseline = 'middle'; x.beginPath(); x.arc(w / 2, h * 0.72, w * 0.42, Math.PI * 1.17, Math.PI * 1.83); x.stroke(); for (var i = 0; i <= 5; i++) { var a = Math.PI * (1.17 + 0.66 * i / 5); x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * w * 0.42, h * 0.72 + Math.sin(a) * w * 0.42); x.lineTo(w / 2 + Math.cos(a) * w * 0.36, h * 0.72 + Math.sin(a) * w * 0.36); x.stroke(); x.font = '700 ' + h * 0.085 + 'px ' + F; x.fillText(i * 15, w / 2 + Math.cos(a) * w * 0.29, h * 0.72 + Math.sin(a) * w * 0.29); } x.font = '800 ' + h * 0.15 + 'px ' + F; x.fillText('A', w / 2, h * 0.86); } }, Q('burden'));
      var a = Math.PI * (0.83 - 0.66 * Math.min(1, (st.ndl || 0) / 5)), p0 = [c[0], c[1] - 0.09, c[2] + 0.09]; G.rod(p0, [p0[0] + Math.cos(a) * 0.17, p0[1] + Math.sin(a) * 0.17, p0[2]], 0.006, 0xc0392b, Q('burden', 'paint'));
    }
    var k = [-0.47, 0.68, 0.08], l = [-0.47, 0.42, 0.08], mk = [c[0] + 0.25, 0.7, 0.08], ml = [c[0] + 0.25, 0.5, 0.08];
    G.tube([k, [-0.7, 0.72, 0.08], mk], 0.02, wc, Q('burden', 'cable', { cond: 's' }), { sides: 8 });
    if (!st.opn) G.tube([l, [-0.7, 0.46, 0.08], ml], 0.02, wc, Q('burden', 'cable', { cond: 's' }), { sides: 8 }); else { G.tube([l, [-0.6, 0.41, 0.08], [-0.68, 0.38, 0.08]], 0.02, wc, Q('burden', 'cable', { cond: 's' }), { sides: 8 }); G.tube([[-0.8, 0.5, 0.08], ml], 0.02, 0x3a86d0, Q('burden', 'cable'), { sides: 8 }); }
    if (st.sh) { G.box(0.03, 0.34, 0.07, -0.485, 0.55, 0.08, 0xd9a227, Q('shortbar', 'cu'), 0.008); }
    if (!st.nog) { G.tube([l, [-0.5, 0.2, 0.2], [-0.3, -0.2, 0.4], [0.3, -0.45, 0.4], [0.66, 0.1, 0.3]], 0.018, 0x3b8a2b, Q('base', 'cable'), { sides: 8 }); }
    if (st.vhigh) G.tube([[-0.49, 0.67, 0.1], [-0.55, 0.6, 0.16], [-0.47, 0.55, 0.13], [-0.54, 0.48, 0.17], [-0.49, 0.43, 0.1]], 0.014, 0xb38cff, { part: 'sec', nopick: true }, { n: 3, sides: 6 });
    if (st.amp) G.flow([[0, 1.95, 0.03], [0, 1.1, 0], [0.12, 0.98, 0.04], [0.34, 0.8, -0.02], [0.34, 0.55, 0.05], [0.34, 0.3, -0.02], [0.12, 0.14, 0.04], [0, -0.85, 0.03]], { speed: 0.25 + 0.5 * I, m: Q('prim', null, { layer: 'int' }) });
    if (st.amp && !st.opn) G.flow(st.sh ? [[-0.3, 0.7, 0.03], k, [-0.5, 0.55, 0.13], l, [-0.3, 0.4, 0.03]] : [[-0.3, 0.7, 0.03], k, [-0.7, 0.72, 0.08], mk, [mk[0], 0.6, 0.08], ml, [-0.7, 0.46, 0.08], l, [-0.3, 0.4, 0.03]], { speed: 0.25 + 0.5 * I, m: Q('secw', null, { layer: 'int' }) });
    if (st.flux > 0.01) G.flux([[-0.215, 0.79, 0.07], [0.215, 0.79, 0.07], [0.215, 0.31, 0.07], [-0.215, 0.31, 0.07]], { speed: 0.3 + st.flux * 0.6, w: 1.2 + st.flux * 4, m: Q('core', null, { layer: 'int' }) });
  }
  function tint(m, st, mode) {
    if (mode === 'ext' || !m.cond) return null;
    if (m.cond === 'hv' && st.test) return { c: [240, 153, 123], k: 0.7 };
    if (m.cond === 'p' && (st.live || st.amp)) return { c: [240, 153, 123], k: 0.55 };
    if (m.cond === 's' && st.vhigh) return { c: [226, 75, 74], k: 0.55 };
    return null;
  }
  var labels = [
    { part: 'primK', t: '一次 K', p: [0.14, 1.3, 0.05] },
    { part: 'primL', t: '一次 L（75A）', p: [0.18, -0.16, 0.05] },
    { part: 'sec', t: '二次 k・l', p: [-0.52, 0.78, 0.1] },
    { part: 'plate', t: '銘板', p: [0.06, 1.08, 0.33], layer: 'ext-only' },
    { part: 'cover', t: '端子カバー（検）', p: [-0.46, 0.32, -0.12], layer: 'ext-only' },
    { part: 'base', t: '取付板', p: [0.78, 0.25, 0.25] },
    { part: 'core', t: '鉄心（模式）', p: [0, 0.86, 0.12], layer: 'int' },
    { part: 'prim', t: '一次巻線（模式）', p: [0.38, 0.55, 0.1], layer: 'int' },
    { part: 'secw', t: '二次巻線（模式）', p: [-0.22, 0.24, 0.1], layer: 'int' },
    { part: 'burden', t: '計器・継電器（負担）', p: [-1.0, 0.72, 0.1], layer: 'int' },
    { part: 'test', t: '耐圧試験器', p: [0.62, 1.6, 0.1], layer: 'int', when: function (s) { return s.test; } },
    { t: '二次開放', p: [-0.76, 0.32, 0.1], hot: true, layer: 'int', when: function (s) { return s.open; } },
    { t: 'k–l 短絡・接地', p: [-1.0, 0.1, 0.12], layer: 'int', when: function (s) { return s.test; } },
    { t: 'K–L 短絡', p: [0.32, 0.55, 0.62], layer: 'int', when: function (s) { return s.test; } }
  ];
  var scenarios = [
    { name: 'ふだんの使い方', steps: [
      { t: '一次に負荷電流が流れる', x: '主回路の電流（往路）が K から入り、一次巻線を通って L へ出る。一次電流の大きさは負荷で決まり、CT では変えられない。', s: 'ok', st: { live: true, ip: true, is: false, flux: 0, open: false, test: false, short: false, vhigh: false } },
      { t: '二次電流が、一次の起磁力を打ち消すように流れる', x: '二次電流は k から外へ出て、計器・継電器を通り、l から戻る（減極性）。一次と二次の起磁力がほぼ打ち消し合うので、鉄心の磁束は小さい（青い破線は細い）。', s: 'ok', st: { is: true, flux: 0.15 } },
      { t: '75/5A なら二次は 1/15', x: '一次 75A のとき二次は 5A。二次の巻数は一次の 15倍。', s: 'ok', st: {} }
    ] },
    { name: '二次を開放すると', steps: [
      { t: 'ふだん：二次は負担で閉じている', x: '一次電流と二次電流の起磁力が打ち消し合い、磁束は小さい。', s: 'ok', st: { live: true, ip: true, is: true, flux: 0.15, open: false, test: false, short: false, vhigh: false } },
      { t: '通電中に二次を開放（計器を外す・端子が外れる）', x: '二次電流は流れなくなる。でも一次電流は負荷で決まるので流れ続ける。打ち消す相手がいなくなり、一次の起磁力がそのまま鉄心を励磁する。磁束が大きくなり、鉄心は飽和する。', s: 'ng', st: { is: false, open: true, flux: 1 } },
      { t: '二次端子に高い電圧が出る', x: '飽和した鉄心の磁束が向きを変えるたびに、二次巻線に先のとがった高い電圧が出る。二次の絶縁破壊・焼損や、触れた人の感電のおそれ。どのくらいの電圧になるかは CT と一次電流によるので、ここでは数値を出さない。', s: 'ng', st: { vhigh: true }, hz: '一次電流が流れているあいだは、CT の二次を開放しない（三菱電機カタログ p.5）。計器を外すときは、先に二次を短絡する。' }
    ] },
    { name: '耐圧試験の結線', steps: [
      { t: '主回路から切り離し、K–L を短絡する', x: '一次の両端を同じ電位にして、試験電圧をかける。一次と大地（外箱・取付台・二次）のあいだの絶縁を試す。', s: 'ok', st: { live: false, ip: false, is: false, flux: 0, open: false, test: true, short: true, vhigh: false } },
      { t: '二次 k–l は短絡して接地、取付台も接地', x: '二次を浮かせると、静電誘導で高い電圧が出ることがある。試験器の E 端子も同じ接地へ。電流はほとんど流れず（絶縁の充電電流だけ）、鉄心に磁束はできない。', s: 'ok', st: {}, hz: '試験電圧・時間・結線は、試験する設備の条件と作業責任者の指示に従う。試験後は十分に放電する。' }
    ] }
  ];
  /* ---------- いじる ---------- */
  function is2(L) { return L.amp / 15; }
  function settle2(L, x) { var V = Object.assign({}, L, x), o = V.opn && !V.sh; return Object.assign({}, x, { ndl: V.opn || V.sh || !V.meter ? 0 : is2(V), flux: !V.amp ? 0 : o ? 1 : 0.12, vhigh: !!(V.amp && o) }); }
  var DANGER = '一次電流が流れているあいだは、CT の二次を絶対に開放しない。計器を外すときは、先に k–l を短絡する。';
  var ops = {
    init: { scene: true, amp: 75, meter: true, opn: false, sh: false, nog: false, flux: 0.12, ndl: 5, vhigh: false, short: false },
    hello: '一次電流を変えるか、計器を外してください', about: '75/5A なので、二次は一次の 1/15。計器を外す順番をまちがえるとどうなるかも試せます。',
    tries: [{ t: '一次電流を変える', ops: ['amp', 'amp'] }, { t: '正しい順番で計器を外す', ops: ['short', 'open'] }, { t: 'いきなり計器を外したら？', ops: ['open'] }, { t: '停電中に外したら？', set: { amp: 0, ndl: 0, flux: 0 }, ops: ['open', 'amp'] }],
    read: function (s) { return [['一次電流', s.amp + ' A', s.amp ? 'warn' : ''], ['二次電流', s.opn && !s.sh ? '0 A（開放）' : (s.amp / 15).toFixed(2) + ' A', s.opn && !s.sh && s.amp ? 'on' : ''], ['電流計の指示', s.meter ? (Math.round((s.ndl || 0) * 15)) + ' A' : '取り外し中'], ['二次回路', s.sh ? 'k–l 短絡' : s.opn ? '開放' : '計器で閉じている', s.sh ? 'good' : s.opn ? 'on' : 'good'], ['鉄心の磁束', s.flux > 0.6 ? '大（飽和）' : s.flux > 0 ? '小' : 'なし', s.flux > 0.6 ? 'on' : ''], ['二次端子', s.vhigh ? '高い電圧' : '低い電圧', s.vhigh ? 'on' : 'good']]; },
    list: [
      { id: 'amp', g: '電流を変える', t: '一次電流を変える（75→50→25→0A）', tag: '一次電流', part: 'primK', at: [0.42, 1.8, 0.15], do: function (L) { var a = [75, 50, 25, 0], n = a[(a.indexOf(L.amp) + 1) % 4], bad = n && L.opn && !L.sh; return { s: bad ? 'ng' : 'ok', t: bad ? '二次が開いたまま、電流を流した' : '二次は ' + (n / 15).toFixed(2) + 'A になった', x: bad ? '停電中に外したつもりでも、復電したとたんに危ない状態になる。' : n + ' ÷ 15 ＝ ' + (n / 15).toFixed(2) + 'A。電流計には、' + (L.sh ? 'k–l を短絡しているので流れない（指示は0）。' : '目盛りを15倍にして ' + n + 'A と書いてある。'), hz: bad ? DANGER : '', seq: [{ t: '負荷が変わり、一次電流が ' + n + 'A になる', p: 'prim', st: settle2(L, { amp: n }), d: 0.6 }].concat(bad ? [{ t: '二次に高い電圧が出る', p: 'sec', s: 'ng' }] : []) }; } },
      { id: 'short', g: '計器を外す・つなぐ', t: function (L) { return L.sh ? 'k–l の短絡を外す' : 'k–l を短絡する'; }, tag: '短絡片 k–l', part: 'shortbar', at: [-0.49, 0.55, 0.13], do: function (L) {
        if (!L.sh) return { t: '二次を短絡した', x: 'CT は、二次を短絡しても壊れない（VT とは逆）。二次電流は短絡片を回るので、磁束は小さいまま。これで計器を外せる。', seq: [{ t: '短絡片を k と l に渡す', p: 'shortbar', st: settle2(L, { sh: true }) }, { t: L.vhigh ? '二次電流が流れ始め、高い電圧が消える' : '二次電流は短絡片を回り、電流計は0になる', p: 'secw' }] };
        var bad = L.opn && L.amp; return { s: bad ? 'ng' : 'ok', t: bad ? '計器を外したまま、短絡を外してしまった' : '短絡を外した', x: bad ? '二次が開放になり、高い電圧が出た。' : L.opn ? 'いまは一次電流が流れていないので、電圧は出ない。ただし、このまま復電すると危ない。' : '二次電流が計器へもどった。', hz: bad ? DANGER : '', seq: [{ t: '短絡片を外す', p: 'shortbar', s: bad ? 'ng' : '', st: settle2(L, { sh: false }), w: 1.2 }] };
      } },
      { id: 'open', g: '計器を外す・つなぐ', t: function (L) { return L.opn ? '計器をつなぐ' : '計器の線を外す'; }, tag: '計器の線', part: 'burden', at: [-0.75, 0.45, 0.08], do: function (L) {
        if (L.opn) return { t: '計器をつないだ', x: L.sh ? 'このあと短絡片を外すと、計器に電流が流れる。順番は「つなぐ → 短絡を外す」。' : '二次回路が閉じた。', seq: [{ t: '線を計器の端子につなぐ', p: 'burden', st: settle2(L, { opn: false }) }] };
        if (L.sh) return { t: '安全に外せた', x: '二次電流は短絡片を回っているので、計器を外しても二次は開かない。', seq: [{ t: '計器の線を外す', p: 'burden', st: settle2(L, { opn: true }) }] };
        if (!L.amp) return { s: 'warn', t: 'いまは何も起きない', x: '一次電流が流れていないので、電圧は出ない。でも、開いたまま復電すると二次に高い電圧が出る。', seq: [{ t: '計器の線を外す', p: 'burden', s: 'warn', st: settle2(L, { opn: true }) }] };
        return { s: 'ng', t: '二次端子に、高い電圧が出た', x: '一次電流は負荷で決まるので、二次が開いても流れ続ける。打ち消す二次電流がなくなり、一次の起磁力がそのまま鉄心を励磁する。飽和した磁束が向きを変えるたびに、とがった高い電圧が出る。', hz: DANGER + 'いまは「k–l を短絡する」で止める。', seq: [{ t: '計器の線を外す。二次電流が止まる', p: 'burden', s: 'warn', st: { opn: true, ndl: 0 } }, { t: '打ち消す相手がいなくなり、鉄心の磁束が大きくなって飽和する', p: 'core', s: 'ng', st: { flux: 1 }, d: 0.8, w: 2 }, { t: '二次端子に高い電圧が出て、火花が飛ぶ', p: 'sec', s: 'ng', st: { vhigh: true }, w: 1.8 }] };
      } },
      { id: 'nog', g: 'わざと故障させる', bad: true, t: function (L) { return L.nog ? '二次の接地をつなぐ' : '二次の接地を外す'; }, on: function (L) { return L.nog; }, part: 'base', do: function (L) { return L.nog ? { t: '接地がもどった', x: '', seq: [{ t: 'l 側の接地をつなぐ', p: 'base', st: { nog: false } }] } : { s: 'warn', t: '計器の指示は変わらない', x: '電流はいつもどおり測れるので、気づきにくい。でも一次側（高圧）との静電結合で二次回路に電圧が乗ったり、絶縁が破れたときに高圧がそのまま計器へ来たりする。', hz: '二次側は1か所で接地する。高圧の計器用変成器の二次側はD種接地工事。', seq: [{ t: '二次の接地線が外れる', p: 'base', s: 'warn', st: { nog: true } }] }; } }
    ]
  };
  function explode(part, m, c) { var x = c ? c[0] : 0; return { body: [0, 0, -1.5], primK: [0, 0.45, 0], primL: [0, -0.45, 0], plate: [0, 0, 0.9], cover: [-0.7, 0, 0], sec: [-0.45, 0, 0], base: [0.8, 0, 0], prim: [0.45, 0, 0.3], secw: [-0.42, 0, 0.3], core: [0, 0, 0] }[part] || [0, 0, 0]; }

  function stateList(st) {
    return [['一次電流', st.ip ? '流れている' : 'なし', false], ['二次', st.test ? '短絡・接地' : (st.open ? '開放' : '負担で閉'), !!st.open], ['磁束', st.flux > 0.6 ? '大（飽和）' : st.flux > 0 ? '小' : 'なし', st.flux > 0.6], ['一次 K–L', st.short ? '短絡（試験電圧）' : '主回路']];
  }
  function svgUpdate(svg, st) {
    var o = svg.querySelector('#ct-open'); if (o) o.style.display = st.open ? '' : 'none';
    var c = svg.querySelector('#ct-closed'); if (c) c.style.display = st.open ? 'none' : '';
    var t = svg.querySelector('#ct-test'); if (t) t.style.display = st.test ? '' : 'none';
    var n = svg.querySelector('#ct-normal'); if (n) n.style.display = st.test ? 'none' : '';
  }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.ct = {
    title: '高圧変流器', parts: parts,
    partOrder: ['primK', 'primL', 'sec', 'cover', 'body', 'plate', 'base', 'prim', 'core', 'secw', 'burden', 'test', 'shortbar'],
    ops: ops, explode: explode,
    initial: { live: false, ip: false, is: false, flux: 0, open: false, test: false, short: false, vhigh: false },
    build: build, tint: tint, labels: labels, scenarios: scenarios, stateList: stateList, svg: '#ctWire', svgUpdate: svgUpdate,
    view: { yaw: 0.6, pitch: 0.2 }, modeView: { op: { yaw: 0.35, pitch: 0.12 }, exp: { yaw: 0.6, pitch: 0.2 }, int: { yaw: 0.45, pitch: 0.18 } },
    views: { front: { label: '正面', yaw: 0, pitch: 0.05 }, side: { label: '二次端子側', yaw: 1.2, pitch: 0.1 }, top: { label: '上', yaw: 0, pitch: 1.25 } },
    banner: { ext: ['参考：三菱電機 CD-25ENB（実機写真）', '寸法比はカタログの外形図（図1）に合わせた。取付板を横に立てた向き'], int: ['!巻線・鉄心は模式（実機の形・巻数ではない）'], op: ['!巻線・鉄心は模式'], wire: [] }
  };
})();
