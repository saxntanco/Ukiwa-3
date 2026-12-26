/* PF付き高圧交流負荷開閉器（参考：三菱電機 SCL-EHS2R 屋内用・フック棒操作・ストライカ引外し付）
   資料で確かめたこと：樹脂製アークシュートの消弧、主コンタクトと速切り補助ブレードの2段構成、
   負荷側のストライカ引外し機構、1相溶断で3相開放、補助スイッチ2a2b、絶縁バリヤ、ハンドル約90°操作。
   部品の上下配置は一般形（利用者の実機写真と同じ「上に開閉部・下に固定のヒューズ」）。
   参考型式そのものはヒューズ可動形（ヒューズが下を支点に前へ倒れて開く、相間160mm。カタログ p.27 図6-22）で、このモデルの並びとは違う（ページに明記）。 */
(function () {
  'use strict';
  /* 1 = 約250mm。相間150mm、限流ヒューズ φ60×310 の比に合わせる */
  var PX = { U: -0.6, V: 0, W: 0.6 }, PH = ['U', 'V', 'W'];
  var YT = 2.75, YH = 1.95, ZH = 0.2;           /* 固定接触部の高さ、ヒンジの高さと奥行 */
  var BL = YT - YH;                             /* ブレードの長さ */
  var FT = 1.74, FB = 0.5, ZF = 0.2, FR = 0.12; /* ヒューズの上端・下端・奥行・半径 */
  var ZB = -0.46;                               /* 背面の取付枠 */
  var CU = 0xc9874a, SILV = 0xc9cacc, RES = 0x8a6a4c, INS = 0x9aa0a4, STEEL = 0xb4b9bd;
  function rotX(h, ang, x) { return [x, YH + h * Math.cos(ang), ZH + h * Math.sin(ang)]; }
  var DEG = Math.PI / 180;
  /* ひだ付きの支持がいし（背面から前へ） */
  function Q(part, mat, x) { var o = { part: part, mat: mat }; for (var k in x || {}) o[k] = x[k]; return o; }
  function insul(G, x, y, z0, z1) {
    var L = z1 - z0;
    G.ins(0.06, 0.112, L, 4, x, y, (z0 + z1) / 2, 0x8f9aa1, Q('ins', 'epoxy', { solid: true }), { axis: 'z', tip: 0.012 });
    G.cyl(0.085, 0.045, x, y, z0 + 0.022, 0xb8bcc0, 'z', Q('ins', 'silver')); G.bolt(0.03, 0.05, x, y, z1, 'z', Q('ins', 'silver'));
  }

  var parts = {
    src: { name: '電源側端子', role: '受電側（電源側）の電線をつなぐ端子。開閉器が「切」でも、ここから上は電源につながっていて充電されている。', links: ['fixed', 'arc'], ev: 'simp', note: '上下どちらが電源側かは取付けで決まる。この図では上を電源側にしている。外形図とは未照合。' },
    arc: { name: 'アークシュート（樹脂製）', role: '開くときに出るアークを囲む部品。アークの熱で樹脂から水素・一酸化炭素のガスが出て、アークを冷やし消イオン化して消す。', trouble: '焼けて樹脂が減ると、ガスが足りずに消弧しにくくなる。', links: ['fixed', 'aux'], ev: 'doc', note: '消弧方式はカタログ p.24付近の記述。形・大きさは簡略化。' },
    fixed: { name: '固定接触部', role: 'ブレードが入る受け側。入のときは主ブレードがここで電流を流す。', links: ['src', 'blade', 'aux'], ev: 'simp', note: '主コンタクトと補助ブレードの2段構成はカタログ記載。形は簡略化。' },
    blade: { name: '主ブレード（主コンタクト）', role: 'ふだん電流を流す可動ブレード。「切」では、まず主ブレードが開き、電流は補助ブレードへ移る（転流）。', touch: 'ハンドルを「切」に回すと、先に開く。電流は補助ブレードへ移るので、アークはほとんど出ない。', trouble: '接触圧が落ちると発熱する。', links: ['fixed', 'shaft', 'fuse'], ev: 'simp', note: '2段構成と開く順番はカタログ p.24付近。ブレードの形は簡略化。' },
    aux: { name: '速切り補助ブレード', role: '主ブレードより後に、ひねりばねの力で一気に開く補助のブレード。アークはここで出て、アークシュートの中で消える。', touch: '主ブレードが開いたあと、ばねの力で一気に開く。', trouble: 'ばねが切れたり固着したりすると、アークを素早く引き離せない。', links: ['fixed', 'arc', 'blade'], ev: 'doc', note: 'ひねりばねで加速する速切り補助ブレード（カタログ p.24付近）。形・取付位置は簡略化。' },
    ins: { name: '支持がいし', role: '充電部を背面の取付枠から絶縁して支える。ひだで沿面距離をかせいでいる。', links: ['frame', 'src', 'shaft'], ev: 'simp', note: '背面の枠から前へ突き出たひだ付きのがいしで、上・中・下の3段に描いた。この並びは利用者の写真の実機（富士電機製のPF付LBS）と同じ一般的な形。参考型式の本数・寸法は外形図と未照合。' },
    shaft: { name: '主軸（3相連動）', role: '3相の主ブレードを同じ角度で回す軸。操作機構とつながり、3相を同時に開閉する。', links: ['blade', 'mech', 'trip'], ev: 'simp', note: '3相同時に開閉することは資料どおり。軸の位置は簡略化。' },
    fuse: { name: '限流ヒューズ（ストライカ付）', role: '短絡電流を、ピークに達する前に限流して遮断する。溶断すると下側のストライカが飛び出し、開閉器を引き外す。', touch: '短絡電流が流れると、ピークに達する前に溶けて切る。', trouble: '1本でも切れたら3本とも交換を検討する。古いヒューズは、開閉のくり返しで劣化して切れることもある。', links: ['blade', 'element', 'striker', 'load'], ev: 'doc', note: '三菱 CL形（ストライカ付 LB・LD）。φ50×260・φ60×310・φ77×310 の外形がある（開閉器カタログ）。図は φ60×310 と相間150mmの比に合わせた。' },
    element: { name: 'ヒューズエレメント', role: '電流で溶ける金属の帯。大電流定格はV字の刻みを入れた帯をジグザグに折って、けい砂の中に張り渡している。', links: ['fuse', 'sand'], ev: 'doc', note: 'ヒューズカタログ p.5（CL形の内部構造）。材質の記載はなく未確認。' },
    sand: { name: 'けい砂（消弧材）', role: 'エレメントのまわりを満たす砂。溶けた金属とアークの熱を吸い、アークを細かく分けて消す。', links: ['element', 'fuse'], ev: 'doc', note: 'ヒューズカタログ p.5。中央部のエレメントを端部より深く埋めている。' },
    striker: { name: 'ストライカ', role: 'ヒューズが溶断すると、表示線が溶けて内蔵ばねで突き出る棒。下キャップから出て、負荷側の引外し機構を押す。', touch: 'ヒューズが溶断すると、下へ飛び出す。', links: ['fuse', 'trip'], ev: 'doc', note: '下キャップの動作表示装置を強力にしたもの（ヒューズカタログ p.5〜6）。力・ストロークは未確認。' },
    stick: { name: 'フック棒', role: 'ハンドルに掛けて、離れた位置から回す絶縁棒。', links: ['handle'], ev: 'simp', note: '場面の説明用。' },
    bus: { name: '母線（電源側）', role: '上から電気が来る導体。開閉器が「切」でも充電されたまま。', links: ['src'], ev: 'simp', note: '場面の説明用。' },
    tr: { name: '変圧器・負荷', role: 'ヒューズの先につながる設備。3相そろうと3つの明かりがつく。', links: ['load'], ev: 'simp', note: '場面の説明用。' },
    trip: { name: 'ストライカ引外し機構', role: 'どれか1相のストライカが押すと、3相の開閉器をまとめて引き外す。1相だけ切れて欠相になるのを防ぐ。', touch: 'ストライカに押されると、3相をまとめて「切」にする。', trouble: 'さびや固着で動かないと、1相だけ切れた欠相のままになる。', links: ['striker', 'mech', 'shaft'], ev: 'doc', note: '負荷側に設けられている（カタログ p.22〜24付近）。棒やレバーの形は未確認で簡略化。' },
    load: { name: '負荷側端子', role: '変圧器やコンデンサへの電線をつなぐ端子。ヒューズの下側とつながる。', links: ['fuse'], ev: 'simp', note: '配置は簡略化。' },
    mech: { name: '操作機構', role: 'フック棒でハンドルを約90°回して入・切する。ばねの力で一気に開閉する。ストライカ引外し機構からの引外しも受ける。', links: ['handle', 'shaft', 'trip', 'auxsw'], ev: 'doc', note: '操作方法はカタログ p.32付近。中の構造は未確認で、箱だけで表している。' },
    handle: { name: '操作ハンドル（フック棒操作）', role: 'フック棒を掛けて回すところ。一気にストッパーまで回す。', touch: 'フック棒を掛けて、途中で止めずに一気に回す。', links: ['mech'], ev: 'doc', note: 'ハンドル方向は右・左を選べる（形名末尾 R／L）。この図は右（R）。' },
    auxsw: { name: '補助スイッチ（2a2b）', role: '開閉器の入・切に連動する接点。表示灯や引外し回路などに使う。', trouble: '接点が切り替わらないと、表示灯や警報が実際の入切と食い違う。', links: ['mech'], ev: 'doc', note: '標準2a2b（カタログ p.18付近）。取付位置は未確認。' },
    barrier: { name: '絶縁バリヤ', role: '相と相、相と側面のあいだを仕切る板。ワンタッチで取付けられる。', touch: 'ワンタッチで付け外しできる。点検のあと、付け忘れに注意。', trouble: '付け忘れると、アークや小動物で相間短絡するおそれが増える。', links: ['frame'], ev: 'doc', note: '相間・側面とも同一品（カタログ p.22付近）。形・大きさは簡略化。' },
    frame: { name: '取付枠', role: 'がいしと操作機構を背面で支え、盤に取付ける鋼製の枠。接地する。', links: ['ins', 'barrier', 'mech'], ev: 'simp', note: '形は簡略化。外形図との照合はできていない。' }
  };

  function build(G, st, mode) {
    var ang = (st.main || 0) * 68 * DEG, angA = (st.aux || 0) * 68 * DEG;
    /* 取付枠：背面の横材3本と縦材 */
    G.fix('frame', function (g) {
      [YT, YH, FB - 0.02].forEach(function (y) { g.plate({ b: [0.1, y, 2.3, 0.15, 0.02] }, [{ c: [-0.86, y], r: 0.025 }, { c: [-0.3, y], r: 0.02 }, { c: [0.3, y], r: 0.02 }, { c: [1.06, y], r: 0.025 }], 0.05, 0, 0, ZB - 0.03, STEEL, Q('frame', 'zinc')); });
      [-1.0, 1.2].forEach(function (x) { g.plate({ b: [x, (YT + FB) / 2, 0.12, 2.8, 0.02] }, [{ c: [x, YT + 0.22], r: 0.03 }, { c: [x, FB - 0.24], r: 0.03 }], 0.05, 0, 0, ZB - 0.08, STEEL, Q('frame', 'zinc')); });
      /* 絶縁バリヤ（相間） */
      [-0.3, 0.3].forEach(function (x) { g.plate([[0.42, 0.42], [0.42, 2.8], [0.3, 2.92], [-0.3, 2.92], [-0.3, 0.42]].map(function (q) { return [-q[0], q[1]]; }), [], 0.014, x, 0, 0, 0xd8b38a, { part: 'barrier', mat: 'glass', alpha: 0.42 }, { axis: 'x' }); });
      /* 右の側板 */
      g.plate([[0.32, 0.4], [0.32, 2.62], [0.1, 2.85], [-0.46, 2.85], [-0.46, 0.4]].map(function (q) { return [-q[0], q[1]]; }), [{ c: [-ZH, YH], r: 0.05 }, { b: [0.1, 1.2, 0.3, 0.5, 0.05] }], 0.045, 1.24, 0, 0, 0xa9aeb2, Q('mech', 'zinc'), { axis: 'x' });
    });
    PH.forEach(function (ph) {
      var x = PX[ph], fault = st.fault && ph === 'V', blown = st.blown && ph === 'V';
      /* 支持がいし（上：固定接触部、中：ヒンジとヒューズ上、下：ヒューズ下と負荷側） */
      insul(G, x, YT, ZB, ZH - 0.12);
      insul(G, x, YH, ZB, ZH - 0.12);
      insul(G, x, FB - 0.02, ZB, ZF - FR - 0.02);
      /* 電源側端子 */
      G.plate({ b: [x, YT + 0.26, 0.13, 0.44, 0.02] }, [{ c: [x, YT + 0.4], r: 0.03 }], 0.035, 0, 0, ZH, CU, Q('src', 'cu', { cond: 'src', ph: ph })); G.bolt(0.035, 0.05, x, YT + 0.26, ZH + 0.02, 'z', Q('src', 'silver'));
      /* 固定接触部とアークシュート */
      G.box(0.16, 0.07, 0.1, x, YT + 0.05, ZH, CU, Q('fixed', 'cu', { cond: 'src', ph: ph })); [-0.062, 0.062].forEach(function (d) { G.box(0.02, 0.2, 0.13, x + d, YT - 0.04, ZH, CU, Q('fixed', 'cu', { cond: 'src', ph: ph }), 0.008); }); G.box(0.02, 0.18, 0.05, x + 0.1, YT - 0.03, ZH, 0xb07a3a, Q('fixed', 'cu', { cond: 'src', ph: ph }), 0.006);
      G.at(x + 0.02, YT - 0.04, ZH + 0.04, function () { G.fix('chute', function (g) { var A = Q('arc', 'epoxy', { shell: true, shellAlpha: 0.2, solid: true }); [-0.125, 0.125].forEach(function (d) { g.plate([[-0.16, -0.24], [0.1, -0.24], [0.2, -0.1], [0.2, 0.17], [-0.16, 0.17]].map(function (q) { return [-q[0], q[1]]; }), [], 0.02, d, 0, 0, RES, A, { axis: 'x' }); }); g.box(0.25, 0.02, 0.36, 0, 0.17, 0.02, RES, A, 0.004); for (var i = 0; i < 6; i++) g.box(0.2, 0.012, 0.09, 0, -0.17 + i * 0.055, 0.14, 0x9a7a58, Q('arc', 'epoxy', { layer: 'int' }), 0.003); }); });
      /* 主ブレード（2枚） */
      [-0.04, 0.04].forEach(function (dx) {
        G.at(x + dx, YH, ZH, function () { G.plate({ b: [0, BL / 2 - 0.02, 0.085, BL + 0.05, 0.03] }, [{ c: [0, 0], r: 0.018 }], 0.018, 0, 0, 0, CU, Q('blade', 'cu', { cond: 'mid', ph: ph }), { axis: 'x' }); }, { rx: ang });
      });
      G.at(x, YH, ZH, function () { [0.22, 0.52].forEach(function (y) { G.cyl(0.014, 0.12, 0, y, 0, SILV, 'x', Q('blade', 'silver')); }); }, { rx: ang });
      /* 速切り補助ブレード */
      G.at(x + 0.1, YH, ZH, function () { G.plate({ b: [0, BL / 2 + 0.01, 0.045, BL + 0.06, 0.02] }, [], 0.014, 0, 0, 0, 0xb8743f, Q('aux', 'cu', { cond: 'mid', ph: ph }), { axis: 'x' }); }, { rx: angA });
      G.spring([x + 0.075, YH, ZH], [x + 0.17, YH, ZH], 0.045, 4.5, 0.008, 0x4f7fa8, Q('aux', 'steel'));
      if (st.arc > 0.02) {
        var tip = rotX(BL - 0.02, angA, x + 0.085), fx = [x + 0.06, YT - 0.04, ZH + 0.04], wig = [];
        for (var i = 0; i <= 8; i++) { var t = i / 8; wig.push([fx[0] + (tip[0] - fx[0]) * t + Math.sin(i * 2.3) * 0.015, fx[1] + (tip[1] - fx[1]) * t, fx[2] + (tip[2] - fx[2]) * t + Math.cos(i * 1.7) * 0.015]); }
        G.wire(wig, 0xb38cff, 3 + 3 * st.arc, { part: 'arc', layer: 'int', nopick: true, zb: 0.2 }, false);
      }
      /* ヒンジ部とヒューズ上の取付金具 */
      [-0.085, 0.085].forEach(function (d) { G.plate({ b: [0, YH - 0.02, 0.16, 0.2, 0.05] }, [], 0.02, x + d, 0, ZH, CU, Q('blade', 'cu', { cond: 'mid', ph: ph }), { axis: 'x' }); }); G.cyl(0.03, 0.26, x, YH, ZH, SILV, 'x', Q('blade', 'silver')); G.box(0.19, 0.03, 0.18, x, YH - 0.12, ZH, CU, Q('blade', 'cu', { cond: 'mid', ph: ph }), 0.006);
      var fl = FT - FB, fc = (FT + FB) / 2;
      [[FT - 0.07, 'mid', 1], [FB + 0.07, blown ? 'off' : 'load', -1]].forEach(function (q) {
        G.lathe([[0, -0.065], [FR, -0.065], [FR + 0.012, -0.055], [FR + 0.012, 0.055], [FR, 0.065], [0, 0.065]], x, q[0], ZF, SILV, Q('fuse', 'silver', { cond: q[1], ph: ph }), { seg: 36 });
        G.lathe([[FR + 0.012, -0.022], [FR + 0.034, -0.022], [FR + 0.034, 0.022], [FR + 0.012, 0.022]], x, q[0], ZF, CU, Q('fuse', 'cu', { cond: q[1], ph: ph }), { seg: 36 });
        [-0.018, 0.018].forEach(function (d) { G.box(0.075, 0.044, 0.014, x + FR + 0.06, q[0], ZF + d * 1.4, CU, Q('fuse', 'cu', { cond: q[1], ph: ph }), 0.004); }); G.bolt(0.02, 0.05, x + FR + 0.07, q[0], ZF + 0.03, 'z', Q('fuse', 'silver'));
        G.box(0.06, 0.04, Math.abs(ZF - ZH) + 0.12, x, q[0] + q[2] * 0.08, ZF - 0.02, CU, Q('fuse', 'cu', { cond: q[1], ph: ph }), 0.006);
      });
      G.lathe([[FR - 0.024, -(fl - 0.26) / 2], [FR, -(fl - 0.26) / 2], [FR, (fl - 0.26) / 2], [FR - 0.024, (fl - 0.26) / 2], [FR - 0.024, -(fl - 0.26) / 2]], x, fc, ZF, 0xf2f0ea, Q('fuse', 'ceramic', { shell: true, shellAlpha: 0.16, solid: true }), { seg: 40 });
      G.decal(0.15, 0.34, x, fc + 0.05, ZF + FR + 0.001, { id: 'pf', px: 300, draw: function (c, w, h, F) { c.fillStyle = '#1f4f96'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 ' + w * 0.24 + 'px ' + F; c.fillText('限流', w / 2, h * 0.16); c.fillText('ヒューズ', w / 2, h * 0.3, w * 0.92); c.font = '700 ' + w * 0.2 + 'px ' + F; c.fillText('7.2kV', w / 2, h * 0.52); c.font = '600 ' + w * 0.13 + 'px ' + F; c.fillText('▼動作表示', w / 2, h * 0.86, w * 0.92); } }, { part: 'fuse', layer: 'ext-only' });
      G.cyl(FR + 0.002, 0.03, x, FT - 0.22, ZF, 0x2f6fb5, 'y', { part: 'fuse', layer: 'ext-only', mat: 'ceramic' });
      G.cyl(0.095, fl - 0.28, x, fc, ZF, 0xe9d9a8, 'y', { part: 'sand', layer: 'int', alpha: 0.35 }, { seg: 14 });
      var zig = [], n = 16;
      for (var k = 0; k <= n; k++) { var yy = FT - 0.14 - (fl - 0.28) * k / n; zig.push([x + (k % 2 ? 0.05 : -0.05), yy, ZF]); }
      if (blown) {
        G.wire(zig.slice(0, 6), 0xd9d4c7, 2.4, { part: 'element', layer: 'int', zb: 0.15 }, false);
        G.wire(zig.slice(11), 0xd9d4c7, 2.4, { part: 'element', layer: 'int', zb: 0.15 }, false);
        if (st.farc > 0.02) G.wire(zig.slice(5, 12), 0xb38cff, 2 + 3 * st.farc, { part: 'element', layer: 'int', nopick: true, zb: 0.2 }, false);
      } else G.wire(zig, 0xd9d4c7, 2.4, { part: 'element', layer: 'int', zb: 0.15 }, false);
      /* ストライカ（下キャップから下へ） */
      var sOut = ph === 'V' ? (st.striker || 0) : 0;
      G.rod([x, FB, ZF], [x, FB - 0.03 - 0.12 * sOut, ZF], 0.02, 0xd9a227, { part: 'striker' }, 6);
      /* 負荷側端子（下の取付金具から前下へ） */
      G.box(0.24, 0.06, 0.035, x - 0.08, FB - 0.02, ZF - FR + 0.02, CU, Q('load', 'cu', { cond: blown ? 'off' : 'load', ph: ph }), 0.006); G.plate({ b: [x - 0.16, FB - 0.2, 0.12, 0.4, 0.02] }, [{ c: [x - 0.16, FB - 0.33], r: 0.028 }], 0.03, 0, 0, ZF - FR + 0.02, CU, Q('load', 'cu', { cond: blown ? 'off' : 'load', ph: ph })); G.bolt(0.032, 0.05, x - 0.16, FB - 0.21, ZF - FR + 0.035, 'z', Q('load', 'silver'));
      if (mode !== 'ext' && st.cur && !(st.main > 0.5 && st.aux > 0.5)) {
        var pathTop = [[x, YT + 0.42, ZH + 0.05], [x, YT - 0.02, ZH + 0.06]];
        var via = st.main > 0.5 ? [rotX(BL - 0.02, angA, x + 0.085), rotX(0.18, angA, x + 0.085)] : [rotX(BL - 0.06, ang, x), rotX(0.05, ang, x)];
        var rest = [[x, YH - 0.08, ZF + 0.04], [x, FT, ZF + FR + 0.02], [x, FB, ZF + FR + 0.02], [x, FB - 0.02, ZF - FR + 0.04], [x - 0.16, FB - 0.34, ZF - FR + 0.06]];
        if (!(blown && !st.farc)) G.flow(pathTop.concat(via, rest), { col: fault ? 'bad' : 'cur', speed: fault ? 1.2 : 0.45, m: { part: 'fuse', layer: 'int' } });
      }
    });
    /* 主軸（3相連動） */
    G.cyl(0.035, 1.95, 0.15, YH, ZH, 0x9a9a96, 'x', { part: 'shaft' }, { seg: 10 });
    /* ストライカ引外し機構：横棒とリンク（形は簡略化） */
    var tb = (st.trip || 0) * 0.06;
    G.box(1.75, 0.035, 0.035, 0.15, FB - 0.2 - tb, ZF, 0x7a7a76, { part: 'trip' });
    G.rod([1.02, FB - 0.2 - tb, ZF], [1.08, YH - 0.4, 0.05], 0.018, 0x7a7a76, { part: 'trip' });
    /* 操作機構・ハンドル・表示・補助スイッチ */
    G.fix('mechbox', function (g) {
      g.box(0.3, 0.8, 0.36, 1.06, YH, 0.0, 0x5f6b74, Q('mech', 'paint', { shell: true, shellAlpha: 0.18 })); g.bolt(0.02, 0.03, 0.95, YH + 0.34, 0.18, 'z', Q('mech', 'silver')); g.bolt(0.02, 0.03, 1.17, YH - 0.34, 0.18, 'z', Q('mech', 'silver'));
      g.decal(0.2, 0.09, 1.06, YH - 0.27, 0.1815, { t: '入 ⟲ 切', fg: '#f2f5f7', px: 90, fs: 0.8 }, { part: 'mech', modes: ['ext', 'exp', 'op'] });
      g.box(0.2, 0.2, 0.16, 1.06, YH - 0.64, 0.04, 0x23282d, Q('auxsw', 'plastic')); for (var i = 0; i < 4; i++) { g.box(0.03, 0.05, 0.02, 0.99 + i * 0.046, YH - 0.6, 0.125, 0xd9a227, Q('auxsw', 'cu')); g.box(0.03, 0.05, 0.02, 0.99 + i * 0.046, YH - 0.69, 0.125, 0xd9a227, Q('auxsw', 'cu')); }
    });
    var ha = (st.main || 0) * 90 * DEG, off = st.main > 0.5;
    G.spring([0.98, YH - 0.24, -0.02], [0.98, YH + 0.1 - 0.1 * (st.main || 0), -0.02], 0.05, 7, 0.011, off ? 0x5f7f9c : 0xd9a227, Q('mech', 'steel', { layer: 'int' }));
    G.cyl(0.1, 0.05, 1.06, YH, 0.21, 0x2c2c2a, 'z', Q('handle', 'plastic'));
    G.at(1.06, YH, 0.25, function () { G.box(0.05, 0.22, 0.03, 0, 0.1, 0, 0xd9a227, Q('handle', 'zinc')); var q = [], k; for (k = 0; k < 18; k++) q.push([0.045 * Math.cos(k / 18 * 6.2832), 0.24 + 0.045 * Math.sin(k / 18 * 6.2832), 0]); G.tube(q, 0.012, 0xd9a227, Q('handle', 'zinc'), { smooth: false, closed: true, sides: 8 }); }, { rz: ha });
    G.box(0.17, 0.08, 0.02, 1.06, YH + 0.3, 0.19, off ? 0x2f8a4e : 0xc0392b, Q('handle', 'plastic'), 0.006); G.decal(0.14, 0.065, 1.06, YH + 0.3, 0.2015, { t: off ? '切' : '入', fg: '#fff', px: 80, fs: 0.95 }, { part: 'handle' });
    if (mode === 'op' && st.hook) { var hx = 1.06 - 0.24 * Math.sin(ha), hy = YH + 0.24 * Math.cos(ha); G.rod([hx, hy, 0.3], [hx + 0.35, hy - 0.9, 1.5], 0.022, 0xe9b43a, Q('stick', 'plastic')); G.rod([hx, hy, 0.24], [hx, hy, 0.32], 0.012, SILV, Q('stick', 'silver')); }
    if (mode === 'op' && st.scene) {
      PH.forEach(function (ph) { var x = PX[ph]; G.box(0.05, 0.5, 0.05, x, YT + 0.72, ZH, CU, Q('bus', 'cu', { cond: 'src' }), 0.008); G.rod([x - 0.16, FB - 0.4, ZF - FR + 0.02], [x - 0.16, FB - 0.75, ZF - FR + 0.02], 0.022, CU, Q('tr', 'cu', { cond: st.blown && ph === 'V' ? 'off' : 'load' })); });
      G.box(1.7, 0.06, 0.06, 0, YT + 0.98, ZH, CU, Q('bus', 'cu', { cond: 'src' }), 0.01);
      G.tagbox(1.75, 0.42, 0.42, -0.16, FB - 0.95, ZF - 0.05, ['変圧器・負荷'], 'tr', 0xb9c8cf);
      var lit = !st.main || st.main < 0.5; PH.forEach(function (ph) { var on = st.live && lit && !(st.blown && ph === 'V') && !st.fault; G.lathe([[0, 0], [0.05, 0], [0.055, 0.04], [0.04, 0.09], [0, 0.1]], PX[ph] - 0.16, FB - 1.02, ZF + 0.17, on ? 0xffd76a : 0x6f7a84, { part: 'tr', mat: on ? 'glow' : 'plastic', emit: on ? 2.4 : 0 }, { axis: 'z' }); });
    }
  }

  function tint(m, st, mode) {
    if (mode === 'ext' || !m.cond || !st.live) return null;
    var c = [240, 153, 123];
    if (m.cond === 'src') return { c: c, k: 0.65 }; if (m.cond === 'off') return null;
    var closed = !(st.main > 0.5 && st.aux > 0.5);
    if (m.cond === 'mid') return closed ? { c: c, k: 0.65 } : null;
    if (m.cond === 'load') return closed ? { c: c, k: 0.65 } : null;
    return null;
  }

  var labels = [
    { part: 'src', t: '電源側', p: [-0.6, YT + 0.55, ZH] },
    { part: 'arc', t: 'アークシュート', p: [0.6, YT + 0.26, ZH + 0.18] },
    { part: 'blade', t: '主ブレード', p: [-0.6, (YT + YH) / 2, ZH + 0.1], layer: 'ext' },
    { part: 'aux', t: '速切り補助ブレード', p: [0.66, (YT + YH) / 2 + 0.1, ZH + 0.1], layer: 'int' },
    { part: 'ins', t: '支持がいし', p: [-0.6, YH, -0.25], layer: 'ext-only' },
    { part: 'fuse', t: '限流ヒューズ', p: [-0.6, (FT + FB) / 2, ZF + 0.16] },
    { part: 'element', t: 'エレメント', p: [0.0, (FT + FB) / 2 + 0.15, ZF + 0.16], layer: 'int' },
    { part: 'sand', t: 'けい砂', p: [0.6, (FT + FB) / 2 - 0.15, ZF + 0.16], layer: 'int' },
    { part: 'striker', t: 'ストライカ', p: [0.0, FB - 0.12, ZF + 0.18] },
    { part: 'trip', t: '引外し機構', p: [0.55, FB - 0.3, ZF + 0.1] },
    { part: 'load', t: '負荷側', p: [-0.76, FB - 0.45, ZF] },
    { part: 'handle', t: '操作ハンドル', p: [1.08, YH + 0.42, 0.24] },
    { part: 'auxsw', t: '補助スイッチ', p: [1.08, YH - 0.8, 0.12] },
    { part: 'barrier', t: '絶縁バリヤ', p: [-0.3, 2.85, 0.3], layer: 'ext-only' },
    { part: 'shaft', t: '主軸', p: [-0.95, YH, ZH], layer: 'int' },
    { part: 'frame', t: '取付枠', p: [-1.0, FB - 0.25, ZB], layer: 'ext-only' },
    { t: 'U相', p: [-0.6, FB - 0.7, ZF] }, { t: 'V相', p: [0, FB - 0.7, ZF] }, { t: 'W相', p: [0.6, FB - 0.7, ZF] },
    { t: 'アーク', p: [0.1, YT - 0.15, ZH + 0.5], hot: true, layer: 'int', when: function (s) { return s.arc > 0.3; } },
    { t: 'V相：エレメント溶断', p: [0.1, (FT + FB) / 2 + 0.08, ZF + 0.2], hot: true, layer: 'int', when: function (s) { return s.blown; } }
  ];

  var scenarios = [
    { name: '切操作（負荷電流）', steps: [
      { t: '入：負荷電流が流れている', x: '電流は電源側端子 → 固定接触部 → 主ブレード → ヒューズ → 負荷側端子 と流れる。黄色い粒は往路（電源側から負荷側）だけを描いている。帰り道は負荷とほかの相・電源を通るので、この機器の外。', s: 'ok', st: { main: 0, aux: 0, cur: true, live: true, arc: 0 } },
      { t: 'ハンドルを「切」へ：主ブレードが先に開く', x: '主ブレードが固定接触部から離れても、補助ブレードがまだ閉じているので、電流は補助ブレードへ移る（転流）。主ブレードの接点にはアークがほとんど出ない。', s: 'warn', st: { main: 0.75, aux: 0, cur: true } },
      { t: '補助ブレードがばねで一気に開く', x: '補助ブレードが開き、ここでアークが出る。アークシュートの樹脂から出るガスでアークが冷やされ、消える。', s: 'warn', st: { main: 1, aux: 0.55, arc: 1 }, hz: '負荷電流の開閉の場面。短絡電流は負荷開閉器では切らず、限流ヒューズが切る。' },
      { t: '切：電流は止まり、電源側だけ充電されている', x: 'ブレードは開き、負荷側には電圧がかからない。電源側端子・固定接触部・アークシュートのまわりは充電されたまま。', s: 'ok', st: { main: 1, aux: 1, arc: 0, cur: false }, hz: '「切」でも電源側は充電部。点検は上位で停電・検電・接地してから。' }
    ] },
    { name: 'ヒューズ溶断（短絡）', steps: [
      { t: '入：ふだんの状態', x: '3相とも負荷電流が流れている。', s: 'ok', st: { main: 0, aux: 0, cur: true, live: true, fault: false, blown: false, striker: 0, trip: 0, farc: 0 } },
      { t: 'V相の負荷側で短絡。大きな電流が流れる', x: '赤い粒は短絡電流。V相の限流ヒューズに、ふだんよりはるかに大きい電流が流れる（ここでは1相の例。実際の短絡は2相・3相にまたがることも多い）。', s: 'ng', st: { fault: true } },
      { t: 'エレメントが溶け、けい砂の中でアークが消える（限流遮断）', x: 'エレメントの細い部分から溶け、けい砂の中でアークが出る。アークの抵抗で電流がピークに届く前に抑えられ、短い時間で切れる。', s: 'ng', st: { blown: true, farc: 1, fault: true } },
      { t: '表示線が溶け、ストライカが飛び出す', x: '下キャップの中の表示線が溶けて、内蔵ばねでストライカが突き出る。V相の電流はもう流れていない。', s: 'warn', st: { farc: 0, fault: false, striker: 1 } },
      { t: 'ストライカが引外し機構を押し、3相が同時に開く', x: '1相だけ切れたままだと欠相になる。そこで負荷開閉器を引き外し、U相・W相もまとめて開く。', s: 'warn', st: { trip: 1, main: 1, aux: 1, cur: false } },
      { t: '切：ヒューズの交換が必要', x: '限流ヒューズは一度溶断すると使えない。原因を調べ、取扱説明書に従って交換してから投入する。', s: 'ok', st: {}, hz: '溶断の原因（短絡・過負荷）を取り除かずに投入しない。交換は停電・検電・接地のあと。' }
    ] }
  ];

  /* ---------- いじる ---------- */
  function isOn(L) { return L.main < 0.5; }
  function blow(V, noStr) {
    var q = [{ t: 'V相に短絡電流が流れる', p: 'fuse', s: 'ng', st: { fault: true, cur: true } }, { t: 'エレメントが溶け、けい砂の中でアークが消える（限流遮断）', p: 'element', s: 'ng', st: { blown: true, farc: 1 }, d: 0.3, w: 1.8 }, { t: 'ストライカが下へ飛び出す', p: 'striker', s: 'warn', st: { farc: 0, fault: false, striker: 1 } }];
    if (noStr) q.push({ t: '引外し機構が固着していて動かない', p: 'trip', s: 'ng', w: 1.6 }); else q.push({ t: '引外し機構が押され、3相のブレードが同時に開く', p: 'trip', st: { trip: 1, main: 1, aux: 1, cur: false } });
    return q;
  }
  var ops = {
    init: { scene: true, main: 0, aux: 0, cur: true, live: true, arc: 0, fault: false, blown: false, striker: 0, trip: 0, farc: 0, short: false, stiff: false, noaux: false, hook: false, hang: false },
    hello: 'ハンドルを回すか、短絡させてください', about: '負荷電流は開閉器が、短絡電流はヒューズが切る。その分担を確かめられます。',
    tries: [{ t: '負荷電流を切る', ops: ['off'] }, { t: '短絡すると、だれが切る？', ops: ['short'] }, { t: '引外し機構が固着していたら？', ops: ['stiff', 'short'] }, { t: '補助ブレードのばねが切れていたら？', ops: ['noaux', 'off'] }, { t: '原因を直さずに投入すると？', ops: ['short', 'fuse', 'on'] }],
    read: function (s) { var on = s.main < 0.5; return [['開閉器', on ? '入' : s.main < 0.98 ? '途中' : '切', on ? 'warn' : 'good'], ['電流', s.fault ? '短絡電流' : s.hang ? 'アークで流れ続ける' : s.cur ? (s.blown ? 'U・Wだけ' : '3相とも') : 'なし', s.fault || s.hang || (s.blown && s.cur) ? 'on' : ''], ['V相ヒューズ', s.blown ? '溶断' : '正常', s.blown ? 'on' : ''], ['ストライカ', s.striker > 0.5 ? '突出' : '収納', s.striker > 0.5 ? 'on' : ''], ['電源側端子', s.live ? '充電' : '無電圧', s.live ? 'warn' : ''], ['短絡', s.short ? '残っている' : 'なし', s.short ? 'on' : '']]; },
    list: [
      { id: 'off', g: '開閉器をさわる', t: 'フック棒で「切」', tag: 'ハンドル→切', part: 'handle', at: [1.06, YH + 0.24, 0.3], show: isOn, do: function (L) {
        var q = [{ t: 'フック棒を掛けて、ハンドルを一気に回す', p: 'handle', st: { hook: true } }, { t: '主ブレードが先に開く。電流は補助ブレードへ移る', p: 'blade', st: { main: 0.75 } }], no = L.noaux && L.cur;
        if (!L.cur) q.push({ t: '補助ブレードも開く。電流がないので、アークは出ない', p: 'aux', st: { main: 1, aux: 1, hook: false } });
        else if (no) q.push({ t: '補助ブレードがゆっくりしか開かず、アークが残る', p: 'aux', s: 'ng', st: { main: 1, aux: 0.6, arc: 1, hang: true, hook: false }, d: 1.4, w: 2.2 });
        else q.push({ t: 'ばねの力で補助ブレードが一気に開き、アークが出る', p: 'aux', st: { main: 1, aux: 0.55, arc: 1 }, d: 0.35, w: 1.7 }, { t: 'アークシュートの樹脂から出るガスで、アークが消える', p: 'arc', st: { aux: 1, arc: 0, cur: false, hook: false }, d: 0.5 });
        return no ? { s: 'ng', t: 'アークが消えない', x: '一気に引き離せないと、アークが長く続いて、アークシュートや接触部を焼く。隣の相へ広がるおそれもある。', hz: '「上位で停電させる」で止める。開閉器は交換・点検が必要。', seq: q } : { t: '負荷電流を切った', x: L.cur ? '主ブレードで電流を流し、補助ブレードで切る2段構成。だから、ふだん電流を流す接点が荒れにくい。' : '電流が流れていなかったので、アークは出なかった。', hz: L.live ? '「切」でも、電源側の端子・固定接触部・アークシュートのまわりは充電されたまま。' : '', seq: q };
      } },
      { id: 'on', g: '開閉器をさわる', t: 'フック棒で「入」', tag: 'ハンドル→入', part: 'handle', at: [1.06, YH + 0.24, 0.3], show: function (L) { return !isOn(L); }, do: function (L) {
        if (L.hang) return { s: 'ng', t: 'アークが出ている最中', x: '先に、上位で停電させる。', seq: [] };
        if (L.blown) return { s: 'warn', t: '先にヒューズを交換する', x: 'このまま入れると、V相が来ない欠相になる。三相の電動機は、欠相のまま回すと過熱する。', seq: [{ t: 'V相のヒューズが溶断したまま', p: 'fuse', s: 'warn' }] };
        var q = [{ t: 'フック棒を掛けて、ハンドルを一気に回す', p: 'handle', st: { hook: true } }, { t: '3相のブレードが同時に入る', p: 'blade', st: { main: 0, aux: 0, cur: L.live, hook: false }, d: 0.4 }];
        if (L.short && L.live) return { s: 'ng', t: '短絡が残っていたので、またヒューズが切れた', x: 'ヒューズは切れた回数だけ消費する。交換の前に、必ず原因（短絡した所）を調べて直す。', seq: q.concat(blow(L, L.stiff)) };
        return { t: L.live ? '3相とも電気が届いた' : '入になった', x: L.live ? '下の3つの明かりが、相ごとの電気。' : '母線が停電しているので、電気は来ていない。', seq: q };
      } },
      { id: 'fuse', g: '開閉器をさわる', t: '限流ヒューズを交換', tag: 'ヒューズ交換', part: 'fuse', at: [0, 1.1, 0.35], show: function (L) { return L.blown; }, do: function (L) {
        if (isOn(L)) return { s: 'ng', t: 'まだ「入」。触れない', x: 'V相のヒューズは切れていても、U相・W相には電流が流れている。先に「切」にして、停電・検電・接地をする。', seq: [{ t: 'ヒューズの上下とも充電されている', p: 'fuse', s: 'ng' }] };
        return { s: 'ok', t: '新しいヒューズにした', x: '同じ形式・同じ定格の、ストライカ付きを使う。ストライカなしや向き違いだと、引外し機構が動かない。', hz: L.live ? '模型では省略しているが、実際は上位で停電・検電・接地をしてから交換する。電源側はまだ充電されている。' : '', seq: [{ t: '溶断したヒューズを外し、新しいヒューズを取り付ける', p: 'fuse', st: { blown: false, striker: 0, trip: 0 } }] };
      } },
      { id: 'bus', g: '開閉器をさわる', t: function (L) { return L.live ? '上位で停電させる' : '上位から送電する'; }, tag: '上位の電源', part: 'bus', at: [-0.6, YT + 0.98, ZH], do: function (L) { var to = !L.live; if (to && isOn(L) && L.short) return { s: 'ng', t: '送電した瞬間に、またヒューズが切れた', x: '短絡が残っていた。', seq: [{ t: '母線に電気がもどる', p: 'bus', st: { live: true, cur: true } }].concat(blow(L, L.stiff)) }; return { s: L.hang ? 'warn' : 'ok', t: to ? '母線に電気がもどった' : '母線が停電した', x: to ? '' : 'これで電源側も無電圧。検電して、接地してから作業する。', seq: [{ t: to ? '上位から電気が来る' : '上位の遮断器が開く', p: 'bus', st: { live: to, cur: to && isOn(L), arc: 0, hang: false, aux: isOn(L) ? 0 : 1, fault: false } }] }; } },
      { id: 'short', g: 'わざと故障させる', bad: true, t: function (L) { return L.short ? '短絡を直す' : 'V相を短絡させる'; }, on: function (L) { return L.short; }, do: function (L) {
        if (L.short) return { t: '短絡した所を直した', x: 'ヒューズが切れていれば、交換してから投入する。', seq: [{ t: '原因を取り除く', p: 'tr', st: { short: false } }] };
        if (!(isOn(L) && L.live && !L.blown)) return { s: 'warn', t: '負荷側が短絡した状態にした', x: 'いまは電流が流れていない。このまま投入すると、どうなるか。', seq: [{ t: '負荷側が短絡する', p: 'tr', s: 'warn', st: { short: true } }] };
        var q = blow(L, L.stiff); q[0].st.short = true;
        return L.stiff ? { s: 'ng', t: 'V相だけ切れて、欠相のまま', x: '短絡電流はヒューズが切った。でも引外し機構が動かないので、U相・W相は入ったまま。三相の電動機は欠相のまま回り続けて過熱する。', hz: '「切」にして、ヒューズと引外し機構を直す。', seq: q } : { s: 'warn', t: 'ヒューズが切り、開閉器が3相とも開いた', x: '開閉器（LBS）には、短絡電流を切る力がない。短絡はヒューズ、そのあと3相をそろえて開くのがストライカと引外し機構の役目。', hz: '短絡は残っている。原因を直し、ヒューズを交換してから投入する。', seq: q };
      } },
      { id: 'stiff', g: 'わざと故障させる', bad: true, t: function (L) { return L.stiff ? '引外し機構を直す' : '引外し機構を固着させる'; }, on: function (L) { return L.stiff; }, part: 'trip', do: function (L) { return L.stiff ? { t: '引外し機構が動くようになった', x: '', seq: [{ t: 'さびを落とし、動きを確かめる', p: 'trip', st: { stiff: false } }] } : { s: 'warn', t: 'ふだんは気づけない', x: '「入・切」はいつもどおりできる。ヒューズが切れたときに初めて困る。点検で、ストライカの位置を押して3相が開くかを確かめる（方法は取扱説明書で確認）。', seq: [{ t: '引外し機構がさびて動かなくなる', p: 'trip', s: 'warn', st: { stiff: true } }] }; } },
      { id: 'noaux', g: 'わざと故障させる', bad: true, t: function (L) { return L.noaux ? '補助ブレードのばねを直す' : '補助ブレードのばねを切る'; }, on: function (L) { return L.noaux; }, part: 'aux', do: function (L) { return L.noaux ? { t: 'ばねを直した', x: '', seq: [{ t: '補助ブレードのばねを交換する', p: 'aux', st: { noaux: false } }] } : { s: 'warn', t: '負荷電流を切るときに困る', x: 'このまま「切」にすると、違いが出る。', seq: [{ t: 'ひねりばねが切れる', p: 'aux', s: 'warn', st: { noaux: true } }] }; } }
    ]
  };
  function explode(part, m) {
    var s = m.ph === 'U' ? -0.5 : m.ph === 'W' ? 0.5 : 0;
    return { frame: [0, 0, -0.9], ins: [0, 0, -0.45], barrier: [0, 0, 0], src: [0, 0.75, 0.25], fixed: [0, 0.5, 0.25], arc: [0, 0.35, 1.0], blade: [0, 0.12, 0.5], aux: [0.0, 0.12, 0.95], shaft: [0, 0, 0.2], fuse: [0, -0.35, 0.75], element: [0, -0.35, 1.6], sand: [0, -0.35, 1.2], striker: [0, -0.7, 0.75], trip: [0, -0.7, 0.3], load: [0, -0.85, 0.3], mech: [0.8, 0, 0], handle: [0.8, 0, 0.7], auxsw: [0.8, -0.3, 0.5] }[part] || [0, 0, 0];
  }

  function stateList(st) {
    var closed = !(st.main > 0.5 && st.aux > 0.5);
    return [
      ['主ブレード', st.main > 0.5 ? '開' : '閉', false],
      ['補助ブレード', st.aux > 0.5 ? '開' : '閉', false],
      ['V相ヒューズ', st.blown ? '溶断' : '健全', !!st.blown],
      ['ストライカ', st.striker > 0.5 ? '突出' : '収納', st.striker > 0.5],
      ['負荷側', closed && !st.blown ? '充電' : (closed ? 'U・Wだけ充電' : '無電圧'), false]
    ];
  }

  function svgUpdate(svg, st) {
    var open = st.main > 0.5 && st.aux > 0.5;
    ['U', 'V', 'W'].forEach(function (ph, i) {
      var sw = svg.querySelector('#lb-sw-' + ph), fx = 120 + i * 140;
      if (sw) sw.setAttribute('d', open ? 'M' + fx + ' 110 L' + (fx + 28) + ' 84' : 'M' + fx + ' 110 L' + fx + ' 80');
    });
    var f = svg.querySelector('#lb-fuse-V'); if (f) f.setAttribute('fill', st.blown ? '#fcebe8' : '#fff');
    var x = svg.querySelector('#lb-blowx'); if (x) x.style.display = st.blown ? '' : 'none';
    var s = svg.querySelector('#lb-strk'); if (s) s.style.display = st.striker > 0.5 ? '' : 'none';
  }

  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.lbs = {
    title: 'PF付き高圧交流負荷開閉器', parts: parts,
    partOrder: ['src', 'arc', 'fixed', 'blade', 'aux', 'shaft', 'fuse', 'element', 'sand', 'striker', 'trip', 'load', 'mech', 'handle', 'auxsw', 'barrier', 'ins', 'frame', 'stick', 'bus', 'tr'], ops: ops, explode: explode,
    initial: { main: 0, aux: 0, cur: false, live: false, arc: 0, fault: false, blown: false, striker: 0, trip: 0, farc: 0 },
    build: build, tint: tint, labels: labels, scenarios: scenarios, stateList: stateList, svg: '#lbsWire', svgUpdate: svgUpdate,
    view: { yaw: -0.5, pitch: 0.12 }, modeView: { op: { yaw: -0.55, pitch: 0.12 }, exp: { yaw: -0.8, pitch: 0.12 } },
    views: { front: { label: '正面', yaw: 0, pitch: 0.05 }, side: { label: '横', yaw: -1.5, pitch: 0.05 }, top: { label: '上', yaw: -0.2, pitch: 1.25 }, fuse: { label: 'ヒューズ', yaw: -0.4, pitch: 0.1, zoom: 1.9, target: [0, 1.1, 0.2] } },
    banner: { ext: ['参考：三菱電機 SCL-EHS2R', '!並びは一般形（実機写真と同じ）。参考型式はヒューズごと倒れて開く形で、並びが違う'], int: ['!内部：資料の記述をもとにした簡略図', 'ヒューズとアークシュートを透かしている'], op: ['!動きは模式・時間は実際より遅い'], wire: [] }
  };
})();
