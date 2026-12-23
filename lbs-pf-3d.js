/* PF付き高圧交流負荷開閉器（参考：三菱電機 SCL-EHS2R 屋内用・限流ヒューズ付・フック棒操作・ストライカ引外し付・ハンドル右）
   資料で確かめたこと（開閉器カタログ K-K06-4-C6794-P、限流ヒューズカタログ K-K06-6-C1034-U）
   ・樹脂製アークシュートの消弧（アークの熱で樹脂から水素・一酸化炭素のガスが出て、アークを冷やし消イオン化する）p.24付近
   ・主コンタクトとひねりばねで加速する速切り補助ブレードの2段構成。主が先に開いて転流 p.24付近
   ・負荷側のストライカ引外し機構、1相溶断で3相開放 p.22〜24付近。補助スイッチ標準2a2b p.18付近。絶縁バリヤ（相間・側面同一品）p.22付近。
     フック棒操作・ハンドル約90° p.32付近
   ・限流ヒューズ CL形：帯状エレメントをジグザグに配設、けい砂、下キャップの動作表示を強力にしたストライカ（ヒューズカタログ p.5〜6）。
     外形 φ50×260・φ60×310・φ77×310（開閉器カタログ）
   ・参考型式そのものはヒューズ可動形（ヒューズが下を支点に前へ倒れて開く。相間160mm、全幅569mm、取付寸法390×335mm、高さ371mm、
     奥行279mm、開いたときの奥行約340mm。p.6、p.27 図6-22）。このモデルは一般形（利用者の実機写真と同じ「上に開閉部・下に固定のヒューズ」）で描いていて、並びが違う。
   ・PF付LBSは短絡投入電流の定格をもつ（JIS C 4605）。切るのは負荷電流まで、短絡電流は限流ヒューズが切る。
   操作機構・引外し機構の中、補助スイッチの位置、ストライカの力・ストロークは資料に構造図がなく模式。
   1 = 約250mm（相間150mm、限流ヒューズ φ60×310 の比）。時間と電流の大きさは表さない */
(function () {
  'use strict';
  var PH = ['U', 'V', 'W'], PX = { U: -0.6, V: 0, W: 0.6 };
  var YT = 2.75, YH = 1.95, ZH = 0.2, BL = YT - YH, FT = 1.74, FB = 0.5, ZF = 0.2, FR = 0.12, ZB = -0.46, DEG = Math.PI / 180;
  var CU = 0xc9874a, SV = 0xc9cacc, RES = 0x7a4027, INS = 0xb7bcbf, ST = 0xb4b9bd, DK = 0x55595e, ZN = 0xd9a227, BLK = 0x2c2c2a;
  var parts = {
    src: { name: '電源側端子', role: '受電側（電源側）の電線をつなぐ端子。開閉器が「切」でも、ここから上は電源につながっていて充電されている。', touch: '「切」にしても、この端子・固定接触部・アークシュートのまわりは充電部のまま。', links: ['fixed', 'srcc'], ev: 'simp', note: '上下どちらが電源側かは取付けで決まる。この図では上を電源側にしている。外形図とは未照合。' },
    fixed: { name: '固定接触部', role: '主ブレードがはさむ受け側の接点と、補助ブレード用の接点。', touch: '入のときは主ブレードがここで電流を流す。', trouble: '接触面が荒れると発熱する。', links: ['src', 'blade', 'aux', 'arc'], ev: 'simp', note: '主コンタクトと補助ブレードの2段構成はカタログ記載。形は簡略化。' },
    arc: { name: 'アークシュート（樹脂製）', role: '補助ブレードが開くときに出るアークを囲む部品。アークの熱で樹脂から水素・一酸化炭素のガスが出て、アークを冷やし消イオン化して消す。', trouble: '開閉をくり返すと内側が消耗する。点検で焼け・割れを見る。', links: ['aux', 'fixed'], ev: 'doc', note: '消弧方式はカタログ p.24付近の記述。形・大きさは簡略化。' },
    blade: { name: '主ブレード（主コンタクト）', role: 'ふだん電流を流す可動ブレード。「切」では、まず主ブレードが開き、電流は補助ブレードへ移る（転流）。', touch: 'ハンドルを回すと、3相そろって前へ倒れて開く。', links: ['fixed', 'hinge', 'aux', 'shaft'], ev: 'simp', note: '2段構成と開く順番はカタログ p.24付近。ブレードの形・開く角度は簡略化。' },
    aux: { name: '速切り補助ブレード', role: '主ブレードより後に、ひねりばねの力で一気に開く補助のブレード。アークはここで出て、アークシュートの中で消える。', touch: '主ブレードが開くまでは閉じたまま、最後にばねではじかれるように開く。', links: ['blade', 'arc', 'fixed'], ev: 'doc', note: 'ひねりばねで加速する速切り補助ブレード（カタログ p.24付近）。形・取付位置は簡略化。' },
    hinge: { name: 'ヒンジ（ブレードの支点）', role: 'ブレードが回る支点。ここから下はヒューズへつながる。', links: ['blade', 'holder', 'shaft'], ev: 'simp', note: '位置・形は簡略化。' },
    shaft: { name: '主軸（3相連動）', role: '3相のブレードを同じ角度で回す軸。操作機構とつながり、3相を同時に開閉する。', touch: 'どの相のストライカが押しても、この軸がまとめて「切」へ回る。', links: ['blade', 'mech', 'trip'], ev: 'unk', note: '3相同時に開閉することは資料どおり。軸の位置・材質（ここでは絶縁物の軸）は未確認で模式。' },
    holder: { name: 'ヒューズ受け', role: '限流ヒューズの上下のキャップをはさんで支え、電流を流す金具。', touch: 'ヒューズを交換するときに外す・はめるところ。', trouble: 'はさむ力が弱いと、キャップとの接触部が発熱する。', links: ['fuse', 'hinge', 'load'], ev: 'simp', note: 'この並び（固定ヒューズ）は一般形。参考型式はヒューズ可動形で形が違う。' },
    fuse: { name: '限流ヒューズ（ストライカ付）', role: '短絡電流を、ピークに達する前に限流して遮断する。溶断すると下側のストライカが飛び出し、開閉器を引き外す。', touch: '一度溶断すると使えない。交換は開閉器を「切」にして、停電・検電・接地してから。', trouble: '溶断しなかった相も、短絡電流が流れていれば劣化のおそれがある。', links: ['element', 'sand', 'striker', 'holder'], ev: 'doc', note: '三菱 CL形（ストライカ付 LB・LD）。φ50×260・φ60×310・φ77×310 の外形がある（開閉器カタログ）。図は φ60×310 と相間150mmの比に合わせた。' },
    element: { name: 'ヒューズエレメント', role: '電流で溶ける金属の帯。大電流定格は、V字の刻みを入れた帯をジグザグに折って、けい砂の中に張り渡している。', touch: '短絡電流で細い部分から一気に溶け、アークの抵抗で電流を抑える（限流）。', links: ['fuse', 'sand'], ev: 'doc', note: 'ヒューズカタログ p.5（CL形の内部構造）。材質の記載はなく未確認。「内部」で透かして見る。' },
    sand: { name: 'けい砂（消弧材）', role: 'エレメントのまわりを満たす砂。溶けた金属とアークの熱を吸い、アークを細かく分けて消す。', links: ['element', 'fuse'], ev: 'doc', note: 'ヒューズカタログ p.5。中央部のエレメントを端部より深く埋めている。' },
    striker: { name: 'ストライカ', role: 'ヒューズが溶断すると、表示線が溶けて内蔵ばねで突き出る棒。下キャップから出て、負荷側の引外し機構を押す。', touch: '突き出ていれば、そのヒューズは溶断している。目で確かめられる。', links: ['fuse', 'trip'], ev: 'doc', note: '下キャップの動作表示装置を強力にしたもの（ヒューズカタログ p.5〜6）。力・ストローク・突出の向きは未確認で、下向きに描いた。' },
    trip: { name: 'ストライカ引外し機構', role: 'どれか1相のストライカが押すと、3相の開閉器をまとめて引き外す。1相だけ切れて欠相になるのを防ぐ。', trouble: 'さびや汚れで固着すると、ヒューズが1相溶断しても開閉器が開かず、欠相運転になる。', links: ['striker', 'mech', 'shaft'], ev: 'doc', note: '負荷側に設けられている（カタログ p.22〜24付近）。棒やレバーの形は未確認で簡略化。' },
    load: { name: '負荷側端子', role: '変圧器やコンデンサへの電線をつなぐ端子。ヒューズの下側とつながる。', touch: '1相のヒューズが切れても、ほかの相が閉じていると、変圧器の巻線を通して電圧が回り込む。', links: ['holder', 'tr'], ev: 'simp', note: '配置は簡略化。' },
    mech: { name: '操作機構', role: 'フック棒でハンドルを約90°回して入・切する。ストライカ引外し機構からの引外しも受ける。前面の表示で入・切がわかる。', links: ['handle', 'shaft', 'trip', 'auxsw', 'mspring'], ev: 'doc', note: '操作方法はカタログ p.32付近。中の構造は未確認で、箱で表した。入・切の表示の形と色（入＝赤・切＝緑）は模式。' },
    mspring: { name: '操作ばね（模式）', role: 'ハンドルを回すと力がたまり、ある角度を越えると一気にブレードを動かすばね。人の操作の速さによらず、同じ速さで開閉させる。', links: ['mech'], ev: 'unk', note: '一般的な負荷開閉器の構成として描いた。参考型式での形・位置は未確認。「内部」で透かして見る。' },
    handle: { name: '操作ハンドル（フック棒操作）', role: 'フック棒を掛けて回すところ。ストッパーまで一気に回す。', touch: '入へ回すと3相が閉じ、切へ回すと3相が開く。', links: ['mech', 'hook'], ev: 'doc', note: 'ハンドル方向は右・左を選べる（形名末尾 R／L）。この図は右（R）。輪の形は模式。' },
    auxsw: { name: '補助スイッチ（2a2b）', role: '開閉器の入・切に連動する接点。表示灯や警報の回路などに使う。', links: ['mech'], ev: 'doc', note: '標準2a2b（カタログ p.18付近）。取付位置は未確認。' },
    barrier: { name: '絶縁バリヤ', role: '相と相、相と側面のあいだを仕切る板。アークや異物で相間がつながるのを防ぐ。', links: ['frame'], ev: 'doc', note: '相間・側面とも同一品で、ワンタッチで取付けられる（カタログ p.22付近）。形・大きさは簡略化。' },
    ins: { name: '支持がいし', role: '充電部を背面の取付枠から絶縁して支える。ひだで沿面距離をかせいでいる。', trouble: 'ほこり・湿気で表面に電流が走る（トラッキング）。点検で清掃する。', links: ['frame', 'src', 'hinge', 'holder'], ev: 'simp', note: '背面の枠から前へ突き出たひだ付きのがいしで、上・中・下の3段に描いた。この並びは利用者の写真の実機（富士電機製のPF付LBS）と同じ一般的な形。参考型式の本数・寸法は外形図と未照合。' },
    frame: { name: '取付枠', role: 'がいしと操作機構を背面で支え、盤に取付ける鋼製の枠。接地する。', links: ['ins', 'barrier', 'mech'], ev: 'simp', note: '形は簡略化。外形図との照合はできていない。' },
    hook: { name: 'フック棒（操作棒）', role: '離れた位置からハンドルを回す絶縁棒。', links: ['handle'], ev: 'simp', note: '場面の説明用。操作では絶縁用保護具を着用し、社内手順に従う。' },
    srcc: { name: '電源側のケーブル', role: '受電点から来た電源側のケーブル。開閉器を「切」にしても充電されたまま。', links: ['src'], ev: 'simp', note: '場面の説明用。' },
    tr: { name: '変圧器（負荷）', role: 'PF付LBSの先の設備。明かりがつくと負荷電流が流れている。', touch: '「わざと故障させる」で、この手前の U-V 相を短絡させられる。', links: ['load'], ev: 'simp', note: '場面の説明用。' }
  };
  function P(part, mat, x) { var o = { part: part }; if (mat) o.mat = mat; for (var k in x || {}) o[k] = x[k]; return o; }
  function kv() { var o = {}; for (var i = 0; i < arguments.length; i += 2) o[arguments[i]] = arguments[i + 1]; return o; }
  function tf(a, ly, lz) { return [YH + ly * Math.cos(a) - lz * Math.sin(a), ZH + ly * Math.sin(a) + lz * Math.cos(a)]; }

  /* ---------- 電気のふるまい ---------- */
  function closed(L) { return L.mo < 0.5; }
  function healthy(L) { return PH.filter(function (p) { return !L['b' + p]; }); }
  function flowing(L, p) { return !!(L.bus && closed(L) && !L['b' + p] && healthy(L).length >= 2); }
  function anyFlow(L) { return PH.some(function (p) { return flowing(L, p); }); }
  function liveM(L) { return !!(L.bus && closed(L)); }
  function liveL(L, p) { return !!(L.bus && closed(L) && healthy(L).length > 0); }
  function striked(L) { return PH.filter(function (p) { return L['s' + p] > 0.5; }); }
  function handleTip(st) { var h = -(st.mo || 0) * Math.PI / 2; return [1.06 - 0.24 * Math.sin(h), YH + 0.24 * Math.cos(h), 0.3]; }

  /* ================= 形 ================= */
  function build(G, st, mode) {
    var op = mode === 'op', angM = (st.mo || 0) * 68 * DEG, angA = (st.ao || 0) * 68 * DEG;
    G.fix('frame', function (g) {
      [YT, YH, 0.48].forEach(function (y) { g.box(2.4, 0.1, 0.06, 0.1, y, ZB - 0.03, ST, P('frame', 'steel')); });
      [-0.98, 1.2].forEach(function (x) { g.box(0.08, 2.6, 0.06, x, 1.62, ZB - 0.03, ST, P('frame', 'steel')); });
      [-0.3, 0.3].forEach(function (x) { g.box(0.02, 2.6, 0.62, x, 1.62, -0.1, 0xb8c4cc, P('barrier', 'plastic', { alpha: 0.38 })); });
      g.box(0.05, 2.5, 0.62, 1.24, 1.62, -0.15, 0xa9aeb2, P('mech', 'steel'));
      g.box(0.3, 0.8, 0.42, 1.06, YH, 0.0, 0x5f6266, P('mech', 'paint', { shell: true, shellAlpha: 0.22, solid: true }));
      g.cyl(0.09, 0.05, 1.06, YH, 0.235, BLK, 'z', P('handle', 'plastic'));
      g.box(0.22, 0.18, 0.14, 1.06, YH - 0.62, 0.04, 0x3f4a55, P('auxsw', 'plastic'), 0.02); for (var i = 0; i < 4; i++) g.bolt(0.016, 0.03, 0.99 + i * 0.045, YH - 0.62, 0.11, 'z', P('auxsw', 'silver'));
      g.helix([1.06, YH - 0.05, 0.0], 'y', 0.06, 0.45, 9, 0x6f8fae, 2, P('mspring', 'steel', { layer: 'int' }));
      g.cyl(0.03, 1.9, 0.2, YH, ZH, RES, 'x', P('shaft', 'epoxy'));
    });
    PH.forEach(function (ph) {
      var x = PX[ph], H = function (p, m, o) { return P(p, m, Object.assign({ ph: ph }, o)); };
      G.at(x, 0, 0, function () {
        G.fix('ph' + ph, function (g) {
          [[YT, 0.08], [YH, 0.08], [0.48, 0.06]].forEach(function (q) { var L = q[1] - ZB; g.ins(0.055, 0.095, L, 4, 0, q[0], (q[1] + ZB) / 2, INS, H('ins', 'epoxy'), { axis: 'z' }); g.cyl(0.07, 0.04, 0, q[0], q[1] - 0.02, SV, 'z', H('ins', 'silver')); });
          g.plate({ b: [0, YT + 0.3, 0.12, 0.36, 0.01] }, [{ c: [0, YT + 0.4], r: 0.03 }], 0.04, 0, 0, ZH, CU, H('src', 'cu', { cond: 'u' }));
          g.box(0.14, 0.1, 0.18, 0, YT - 0.02, ZH, CU, H('fixed', 'cu', { cond: 'u' })); g.box(0.06, 0.14, 0.12, 0, YT - 0.1, ZH, CU, H('fixed', 'cu', { cond: 'u' }));
          g.box(0.03, 0.08, 0.06, 0.085, YT - 0.06, ZH, CU, H('fixed', 'cu', { cond: 'u', layer: 'int' }));
          g.box(0.13, 0.34, 0.3, 0.085, YT - 0.06, ZH + 0.04, RES, H('arc', 'epoxy', { shell: true, shellAlpha: 0.25, solid: true }), 0.02);
          g.box(0.14, 0.12, 0.16, 0, YH, ZH, CU, H('hinge', 'cu', { cond: 'm' })); g.box(0.06, 0.24, 0.03, 0, 1.82, 0.065, CU, H('hinge', 'cu', { cond: 'm' }));
          [[FT - 0.07, 'm'], [FB + 0.07, 'l']].forEach(function (q) { g.box(0.18, 0.14, 0.03, 0, q[0], 0.065, CU, H('holder', 'cu', { cond: q[1] })); [-1, 1].forEach(function (s) { g.box(0.025, 0.13, 0.17, s * (FR + 0.02), q[0], ZF - 0.03, CU, H('holder', 'cu', { cond: q[1] })); }); });
          g.box(0.08, 0.1, 0.04, 0, 0.5, 0.065, CU, H('holder', 'cu', { cond: 'l' }));
          var cap = [[0, -0.065], [FR + 0.01, -0.065], [FR + 0.013, -0.055], [FR + 0.013, 0.055], [FR + 0.01, 0.065], [0, 0.065]];
          g.lathe(cap, 0, FT - 0.065, ZF, SV, H('fuse', 'silver', { cond: 'm' }), { seg: 28 }); g.lathe(cap, 0, FB + 0.065, ZF, SV, H('fuse', 'silver', { cond: 'l' }), { seg: 28 });
          g.cyl(FR, FT - FB - 0.26, 0, (FT + FB) / 2, ZF, 0xf2f0ea, 'y', H('fuse', 'ceramic', { shell: true, shellAlpha: 0.16, solid: true }));
          g.cyl(FR + 0.003, 0.03, 0, FT - 0.22, ZF, 0x2f6fb5, 'y', H('fuse', 'plastic', { layer: 'ext-only' }));
          g.cyl(0.095, FT - FB - 0.28, 0, (FT + FB) / 2, ZF, 0xe9d9a8, 'y', H('sand', 'paper', { layer: 'int', alpha: 0.32 }));
          g.box(0.2, 0.05, 0.04, -0.08, 0.44, 0.065, CU, H('load', 'cu', { cond: 'l' })); g.plate({ b: [-0.16, 0.28, 0.1, 0.3, 0.01] }, [{ c: [-0.16, 0.2], r: 0.03 }], 0.04, 0, 0, 0.065, CU, H('load', 'cu', { cond: 'l' }));
        });
        /* 主ブレード（2枚）・補助ブレード */
        G.at(0, YH, ZH, function () { [-0.045, 0.045].forEach(function (dx) { G.box(0.02, BL, 0.06, dx, BL / 2, 0, CU, H('blade', 'cu', { cond: 'm' }), 0.006); }); G.cyl(0.015, 0.11, 0, BL - 0.18, 0, SV, 'x', H('blade', 'silver')); }, { rx: angM });
        G.at(0.085, YH, ZH, function () { G.box(0.015, BL - 0.04, 0.04, 0, (BL - 0.04) / 2, 0, 0xb07a3a, H('aux', 'cu', { cond: 'm' }), 0.004); G.helix([0, 0.04, 0], 'x', 0.03, 0.06, 4, 0x6b7075, 1.6, H('aux', 'steel')); }, { rx: angA });
        /* アーク（アークシュートの中） */
        if (st.arc > 0.02 && st.bus && !st['b' + ph]) { var tp = tf(angA, BL - 0.05, 0), w = []; for (var i = 0; i <= 8; i++) { var t = i / 8; w.push([0.085 + Math.sin(i * 2.3) * 0.02, YT - 0.1 + (tp[0] - YT + 0.1) * t, ZH + 0.02 + (tp[1] - ZH - 0.02) * t + Math.cos(i * 1.7) * 0.02]); } G.tube(w, 0.012 + 0.02 * st.arc, 0xb38cff, H('arc', 'arc', { nopick: true }), { n: 4, sides: 6 }); }
        /* エレメント（ジグザグ）・溶断・ヒューズの中のアーク */
        var zig = [], n = 16, fl = FT - FB - 0.28, bl = !!st['b' + ph], fa = st.fa > 0.02 && (st.fp || '').indexOf(ph) >= 0;
        for (var k = 0; k <= n; k++) zig.push([k % 2 ? 0.05 : -0.05, FT - 0.14 - fl * k / n, ZF]);
        var EM = H('element', 'silver', { layer: 'int' });
        if (bl && !fa) { G.tube(zig.slice(0, 7), 0.008, 0xd9d4c7, EM, { smooth: false, sides: 6 }); G.tube(zig.slice(10), 0.008, 0xd9d4c7, EM, { smooth: false, sides: 6 }); }
        else G.tube(zig, 0.008, 0xd9d4c7, EM, { smooth: false, sides: 6 });
        if (fa) G.tube(zig.slice(5, 12), 0.012 + 0.02 * st.fa, 0xb38cff, H('element', 'arc', { layer: 'int', nopick: true }), { smooth: false, sides: 6 });
        /* ストライカ（下キャップから下へ） */
        var so = st['s' + ph] || 0; G.rod([0, FB, ZF], [0, FB - 0.03 - 0.13 * so, ZF], 0.018, ZN, H('striker', 'zinc'));
        if (so > 0.5) G.cyl(0.03, 0.02, 0, FB - 0.03 - 0.13 * so, ZF, 0xd8402c, 'y', H('striker', 'plastic'));
        /* 電流（往路：電源側 → 固定接触部 → ブレード → ヒンジ → ヒューズ → 負荷側） */
        if (op && flowing(st, ph)) {
          var via = st.mo > 0.5 ? [[0.085, tf(angA, BL - 0.05, 0)[0], tf(angA, BL - 0.05, 0)[1] + 0.03], [0.085, YH + 0.05, ZH + 0.03]] : [[0, tf(angM, BL - 0.06, 0)[0], tf(angM, BL - 0.06, 0)[1] + 0.05], [0, YH + 0.05, ZH + 0.05]];
          var bad = st.fault && (ph === 'U' || ph === 'V');
          G.flow([[0, YT + 0.45, ZH + 0.05], [0, YT - 0.02, ZH + 0.1]].concat(via, [[0, YH, ZH + 0.1], [0, 1.82, 0.1], [0, FT, ZF + FR + 0.03], [0, FB, ZF + FR + 0.03], [-0.08, 0.44, 0.1], [-0.16, 0.2, 0.1], [-0.16, -0.3, 0.16]]), { col: bad ? 'bad' : 'cur', speed: bad ? 1.4 : 0.45, m: H('fuse') });
        }
      });
    });
    /* 操作ハンドル・表示・引外し機構 */
    var hz = -(st.mo || 0) * Math.PI / 2, on = (st.mo || 0) < 0.5;
    G.at(1.06, YH, 0.27, function () { G.box(0.04, 0.22, 0.03, 0, 0.11, 0, ZN, P('handle', 'zinc')); var r = []; for (var i = 0; i < 18; i++) { var t = i / 18 * Math.PI * 2; r.push([0, 0.25 + 0.04 * Math.cos(t), 0.03 + 0.04 * Math.sin(t)]); } G.tube(r, 0.012, ZN, P('handle', 'zinc'), { smooth: false, closed: true, sides: 6 }); }, { rz: hz });
    G.box(0.16, 0.08, 0.02, 1.06, YH + 0.3, 0.215, on ? 0xc0392b : 0x2f8a4e, P('mech', 'plastic')); G.decal(0.12, 0.07, 1.06, YH + 0.3, 0.227, { t: on ? '入' : '切', fg: '#fff', px: 60, fs: 0.85 }, P('mech'));
    var tb = (st.trip || 0) * 0.06;
    G.box(1.75, 0.035, 0.035, 0.15, FB - 0.2 - tb, ZF, 0x7a7a76, P('trip', 'steel')); G.rod([1.02, FB - 0.2 - tb, ZF], [1.06, YH - 0.4, 0.05], 0.018, 0x7a7a76, P('trip', 'steel'));
    PH.forEach(function (ph) { G.box(0.06, 0.03, 0.06, PX[ph], FB - 0.17 - tb, ZF, 0x7a7a76, P('trip', 'steel')); });
    if (st.stuck) G.box(0.1, 0.1, 0.1, 1.04, FB - 0.08, 0.12, 0xa04a2a, P('trip', 'paint'));
    if (!op) return;
    scene(G, st);
    if (st.hook) { var e = handleTip(st); G.rod([e[0], e[1], e[2] + 0.03], [e[0] + 0.3, e[1] - 2.0, e[2] + 1.6], 0.025, 0xd8b04a, P('hook', 'paint')); G.rod([e[0] + 0.25, e[1] - 1.6, e[2] + 1.28], [e[0] + 0.3, e[1] - 2.0, e[2] + 1.6], 0.035, BLK, P('hook', 'rubber')); }
  }
  function scene(G, st) {
    PH.forEach(function (ph) {
      var x = PX[ph];
      G.fix('cab' + ph, function (g) {
        g.tube([[x, YT + 0.4, ZH + 0.05], [x, YT + 0.75, ZH + 0.12], [x, 3.6, 0.1], [x, 3.85, -0.4]], 0.045, 0x33383d, P('srcc', 'rubber', { cond: 'u', ph: ph }), { sides: 10 });
        g.tube([[x - 0.16, 0.2, 0.1], [x - 0.16, -0.15, 0.2], [x * 0.95, -0.5, 0.25], [x * 0.95, -0.75, 0.25]], 0.045, 0x33383d, P('tr', 'rubber', { cond: 'l', ph: ph }), { sides: 10 });
        g.ins(0.05, 0.08, 0.2, 2, x * 0.95, -0.82, 0.25, 0xe9e9e4, P('tr', 'ceramic'));
      });
    });
    G.fix('tr', function (g) { g.box(2.3, 0.85, 0.9, 0.0, -1.35, 0.05, 0x5f7f8c, P('tr', 'paint'), 0.03); for (var i = 0; i < 9; i++) g.box(0.04, 0.65, 0.14, -0.96 + i * 0.24, -1.35, -0.45, 0x5f7f8c, P('tr', 'paint')); g.decal(1.0, 0.18, -0.4, -1.4, 0.505, { t: '変圧器（負荷）', fg: '#f2f5f7', px: 70, fs: 0.8 }, P('tr')); g.cyl(0.16, 0.06, 0.85, -0.9, 0.05, DK, 'y', P('tr', 'steel')); });
    var lit = anyFlow(st) && !st.fault;
    G.lathe([[0, 0], [0.13, 0], [0.15, 0.05], [0.15, 0.16], [0.11, 0.25], [0, 0.28]], 0.85, -0.87, 0.05, lit ? 0xffd76a : 0x6f7a84, lit ? P('tr', 'glow', { emit: 2.6 }) : P('tr', 'plastic'));
    if (st.short) G.tube([[-0.57, -0.7, 0.25], [-0.3, -0.6, 0.32], [0, -0.7, 0.25]], 0.025, 0x1f1f1d, P('tr', 'rubber'), { sides: 6 });
    if (st.fault) [0, 0.03].forEach(function (s) { G.tube([[-0.57, -0.68 + s, 0.27], [-0.42, -0.5 + s, 0.33], [-0.25, -0.62, 0.3 - s], [-0.1, -0.5, 0.33], [0, -0.68, 0.27]], 0.02, 0xb38cff, P('tr', 'arc', { nopick: true }), { n: 4, sides: 6 }); });
  }
  function tint(m, st, mode) {
    if (mode !== 'op' || !m.cond) return null;
    var V = { c: [240, 153, 123], k: 0.62 };
    if (m.cond === 'u') return st.bus ? V : null;
    if (m.cond === 'm') return liveM(st) ? V : null;
    if (m.cond === 'l') return liveL(st, m.ph) ? V : null;
    return null;
  }
  function explode(part, m) {
    var s = m.ph === 'U' ? -1 : m.ph === 'W' ? 1 : 0, sx = s * 0.35;
    var E = { src: [0, 1.2, 0.2], fixed: [0, 0.75, 0.35], arc: [0, 1.05, 0.65], blade: [0, 0.3, 0.8], aux: [0, 0.4, 1.2], hinge: [0, 0.1, 0.5], holder: [0, -0.4, 0.45], fuse: [0, -0.8, 0.95], sand: [0, -0.8, 1.35], element: [0, -0.8, 1.75], striker: [0, -1.4, 0.95], load: [0, -1.5, 0.3], ins: [0, 0, -0.5], frame: [0, 0, -1.1], shaft: [0, 0.15, -0.3], mech: [0.9, 0, 0], mspring: [0.9, 0, 0.6], handle: [1.2, 0, 0.6], auxsw: [0.9, -0.5, 0.2], trip: [0, -1.9, 0.6] };
    if (part === 'barrier') return [m.ph ? 0 : 0, 0, 0.35];
    var o = E[part] || [0, 0, 0]; return [o[0] + (m.ph ? sx : 0), o[1], o[2]];
  }
  var labels = [
    { part: 'src', t: '電源側端子', p: [-0.6, YT + 0.45, ZH] }, { part: 'arc', t: 'アークシュート', p: [0.685, YT, ZH + 0.2] }, { part: 'fixed', t: '固定接触部', p: [0, YT, ZH] },
    { part: 'blade', t: '主ブレード', p: [-0.6, 2.35, ZH] }, { part: 'aux', t: '速切り補助ブレード', p: [0.685, 2.3, ZH] }, { part: 'hinge', t: 'ヒンジ', p: [-0.6, YH, ZH] }, { part: 'shaft', t: '主軸', p: [-0.75, YH, ZH] },
    { part: 'holder', t: 'ヒューズ受け', p: [0.6, FT - 0.07, ZF] }, { part: 'fuse', t: '限流ヒューズ', p: [-0.6, 1.12, ZF + 0.12] }, { part: 'element', t: 'エレメント', p: [0, 1.25, ZF], layer: 'int' }, { part: 'sand', t: 'けい砂', p: [0.6, 0.95, ZF], layer: 'int' },
    { part: 'striker', t: 'ストライカ', p: [0, FB - 0.05, ZF] }, { part: 'trip', t: '引外し機構', p: [0.5, FB - 0.2, ZF] }, { part: 'load', t: '負荷側端子', p: [-0.76, 0.2, 0.06] },
    { part: 'handle', t: '操作ハンドル', p: [1.06, YH + 0.25, 0.27] }, { part: 'mech', t: '操作機構', p: [1.06, YH + 0.3, 0.2] }, { part: 'mspring', t: '操作ばね（模式）', p: [1.06, YH, 0], layer: 'int' }, { part: 'auxsw', t: '補助スイッチ 2a2b', p: [1.06, YH - 0.62, 0.1] },
    { part: 'barrier', t: '絶縁バリヤ', p: [-0.3, 2.9, 0.2] }, { part: 'ins', t: '支持がいし', p: [-0.6, YH, -0.25] }, { part: 'frame', t: '取付枠', p: [-0.98, 0.48, ZB] },
    { t: 'アーク（アークシュートの中）', p: [0.3, YT + 0.1, 0.6], hot: true, when: function (s, b) { return b === 'op' && s.arc > 0.3; } },
    { t: '限流（エレメントが溶けている）', p: [0, 1.1, 0.5], hot: true, when: function (s, b) { return b === 'op' && s.fa > 0.3; } },
    { t: 'U-V 短絡', p: [-0.3, -0.55, 0.4], hot: true, when: function (s, b) { return b === 'op' && s.short; } },
    { t: '欠相運転', p: [0.85, -0.8, 0.2], hot: true, when: function (s, b) { return b === 'op' && s.stuck && closed(s) && s.bus && healthy(s).length < 3; } }
  ];
  PH.forEach(function (ph) {
    labels.push({ t: ph + '相 溶断', p: [PX[ph], 1.0, 0.45], hot: true, when: function (s, b) { return b === 'op' && s['b' + ph]; } });
    labels.push({ t: ph + '相 劣化のおそれ', p: [PX[ph], 1.3, 0.45], hot: true, when: function (s, b) { return b === 'op' && s['d' + ph] && !s['b' + ph]; } });
  });

  /* ================= いじる ================= */
  function Seq(L) { var s = [], V = Object.assign({}, L); return { L: V, list: s, add: function (e) { if (Array.isArray(e)) e.forEach(this.add, this); else { if (e.st) Object.assign(V, e.st); s.push(e); } return this; } }; }
  /* U-V 短絡：V相が先に溶断し、ストライカで3相を引き外す */
  function shortSeq(q) {
    var V = q.L, ok = !V.stuck;
    q.add({ t: 'U-V 相間で短絡。U・V相に短絡電流が流れる', p: 'tr', s: 'ng', st: { short: true, fault: true }, d: 0.2, w: 1.6 });
    q.add({ t: 'エレメントが溶け、けい砂の中で電流を抑える（限流）', p: 'element', s: 'ng', st: { fa: 1, fp: 'UV' }, d: 0.35, w: 1.8 });
    q.add({ t: 'V相のヒューズが先に溶断。短絡電流が止まる', p: 'fuse', s: 'warn', st: { bV: true, fa: 0, fp: '', fault: false, dU: true }, d: 0.3 });
    q.add({ t: 'U相は溶断しなかったが、劣化のおそれがある', p: 'fuse', s: 'warn' });
    q.add({ t: 'V相の表示線が溶け、ストライカが飛び出す', p: 'striker', st: { sV: 1 }, d: 0.3 });
    if (ok) {
      q.add({ t: 'ストライカが引外し機構を押す', p: 'trip', st: { trip: 1 }, d: 0.25 });
      q.add({ t: '3相がまとめて開く。残った負荷電流は開閉器が切る', p: 'blade', st: { mo: 1, ao: 0.55, arc: 1 }, d: 0.45 });
      q.add({ t: 'アークシュートのガスで、アークが消える', p: 'arc', st: { ao: 1, arc: 0 }, d: 0.4 });
      return { s: 'warn', t: '限流ヒューズが短絡電流を切り、3相が開いた', x: '短絡電流は、ピークに届く前にヒューズが限流して切った（電流の大きさ・時間は表していない）。V相が切れると U-V の短絡の回路がなくなるので、U相のヒューズは溶断せずに残った。V相のストライカが引外し機構を押し、U・W相に残った負荷電流は開閉器が切った。1相だけ切れたままの欠相運転を防ぐしくみ。', hz: '溶断の原因を取り除いてから、ヒューズを交換して入れる。溶断しなかった相も劣化のおそれがあるため、3相とも交換を検討（取扱説明書に従う）。', seq: q.list };
    }
    q.add({ t: '引外し機構が固着していて、開閉器が開かない', p: 'trip', s: 'ng' });
    q.add({ t: 'U・W相だけで変圧器に電気が届く（欠相）', p: 'tr', s: 'ng' });
    return { s: 'ng', t: '1相溶断のまま、欠相運転になった', x: '引外し機構が動かないので、開閉器は「入」のまま。U・W相の2相だけで変圧器に電気が届いている。三相の電動機は過熱・焼損のおそれ。外から見ると、V相のストライカが出ているだけ。V相の負荷側にも、変圧器の巻線を通して電圧が回り込む。', hz: 'ストライカが出ていないかを目で確かめる。引外し機構は、点検で動作を確かめる。', seq: q.list };
  }
  function replace(L, all) {
    var q = Seq(L), rep = PH.filter(function (p) { return all || L['b' + p]; }), st = { trip: 0 }, left = PH.filter(function (p) { return !all && L['d' + p] && !L['b' + p]; });
    if (closed(L)) return { s: 'ng', t: '「入」のままでは交換しない', x: 'ヒューズには負荷電流が流れ、上も下も充電されている。先に「切」にする。', seq: [{ t: '「入」のまま、ヒューズに手をかけようとする', p: 'fuse', s: 'ng' }] };
    if (L.bus) q.add({ t: '開閉器の上側（電源側）は充電されたまま', p: 'src', s: 'warn' });
    rep.forEach(function (p) { st['b' + p] = false; st['s' + p] = 0; st['d' + p] = false; });
    q.add({ t: (all ? '3相とも' : rep.join('・') + '相の') + 'ヒューズを新品に替える', p: 'fuse', st: st, d: 0.5 });
    if (striked(L).length) q.add({ t: 'ストライカの出ていない新品で、引外し機構がもどる', p: 'trip' });
    if (left.length) q.add({ t: left.join('・') + '相は、溶断しなかったヒューズのまま', p: 'fuse', s: 'warn' });
    var hz = L.bus ? '開閉器を切っても、上側は充電部。上位で停電させ、検電・接地してから交換するのが基本（社内手順に従う）。' : '';
    if (all) return { s: L.bus ? 'warn' : 'ok', t: '3相とも交換した', x: '溶断しなかった相も劣化のおそれがあるので、3相とも替えた。定格（電圧・電流）と形式が同じものを使う。' + (L.short ? 'ただし短絡が残っている。このまま入れると、また溶断する。' : ''), hz: hz, seq: q.list };
    return { s: 'warn', t: '溶断した相だけ交換した', x: '短絡電流は溶断しなかった相にも流れていて、エレメントが傷んでいるおそれがある。のちに小さな過電流で溶断したり、遮断の性能が落ちていたりする原因になる。' + (L.short ? 'しかも短絡が残っている。' : ''), hz: '溶断しなかった相も劣化のおそれがあるため、3相とも交換を検討（取扱説明書に従う）。' + (L.bus ? '交換は上位で停電・検電・接地してから。' : ''), seq: q.list };
  }
  var ops = {
    init: { mo: 0, ao: 0, arc: 0, bus: true, short: false, fault: false, bU: false, bV: false, bW: false, sU: 0, sV: 0, sW: 0, dU: false, dV: false, dW: false, fa: 0, fp: '', trip: 0, stuck: false, hook: false },
    hello: '橙色の名前か、下のボタンを押してください', about: 'はじめは「入・負荷電流が流れている」。ハンドルはフック棒で回します。わざと短絡させると、限流ヒューズとストライカの動きが見られます。',
    tries: [
      { t: '切って、入れる', ops: ['off', 'on'] },
      { t: 'U-V 相で短絡すると？', ops: ['shortf'] },
      { t: '溶断した相だけ交換すると？', ops: ['shortf', 'shortf', 'fuse1'] },
      { t: '短絡を残したまま投入すると？', ops: ['shortf', 'fuse3', 'on'] },
      { t: '引外し機構が固着していたら？', ops: ['stuckf', 'shortf'] },
      { t: 'ヒューズが切れたまま入れると？', ops: ['shortf', 'shortf', 'on'] },
      { t: '「入」のまま交換しようとすると？', ops: ['fuse3'] }
    ],
    read: function (s) {
      var f = anyFlow(s), hl = healthy(s);
      return [['開閉器', closed(s) ? '入' : '切', closed(s) ? 'warn' : 'good'], ['主・補助ブレード', (s.mo < 0.5 ? '閉' : '開') + '・' + (s.ao < 0.5 ? '閉' : '開')],
        ['主回路の電流', s.fault ? '短絡電流（限流中）' : f ? (hl.length < 3 ? '負荷電流（欠相）' : '負荷電流') : 'なし', s.fault || (f && hl.length < 3) ? 'on' : f ? 'warn' : 'good'],
        ['ヒューズ', PH.map(function (p) { return p + (s['b' + p] ? '溶断' : s['d' + p] ? '劣化?' : '良'); }).join(' '), hl.length < 3 ? 'on' : PH.some(function (p) { return s['d' + p]; }) ? 'warn' : ''],
        ['ストライカ', striked(s).length ? striked(s).join('・') + '相 突出' : '収納', striked(s).length ? 'warn' : ''], ['引外し機構', s.stuck ? '固着' : '正常', s.stuck ? 'on' : ''],
        ['電源側', s.bus ? '充電' : '停電', s.bus ? 'warn' : ''], ['短絡', s.short ? 'あり（U-V）' : 'なし', s.short ? 'on' : '']];
    },
    list: [
      { id: 'on', g: 'フック棒で操作', t: '入れる（ハンドルを入へ）', tag: 'ハンドル 入', part: 'handle', at: handleTip, show: function (L) { return !closed(L); }, do: function (L) {
        var q = Seq(L);
        q.add({ t: 'フック棒をハンドルに掛け、入へ回す', p: 'handle', st: { hook: true }, d: 0.3 });
        if (striked(L).length && !L.stuck) { q.add({ t: 'ストライカに押された引外し機構で、外れてしまう', p: 'trip', s: 'warn' }); q.add({ st: { hook: false }, w: 0.2 }); return { s: 'warn', t: '入らない', x: striked(L).join('・') + '相のストライカが突き出たままで、引外し機構が働いている（この模型での扱い。投入できない条件は取扱説明書で確かめる）。溶断したヒューズを交換してから入れる。', seq: q.list }; }
        q.add({ t: 'ばねの力で、3相が一気に閉じる', p: 'blade', st: { mo: 0, ao: 0 }, d: 0.35 });
        if (L.bus && L.short && !L.bU && !L.bV) { q.add({ st: { hook: false }, w: 0 }); var r = shortSeq(q); r.t = '短絡投入：' + r.t; r.x = 'PF付LBSは短絡投入電流の定格をもつ（JIS C 4605）ので、短絡しているところへ入れても投入はできる。電流を切るのは限流ヒューズ。' + r.x; return r; }
        if (L.bus && healthy(L).length >= 2) q.add({ t: '負荷に電気が届く', p: 'tr' });
        q.add({ t: 'フック棒を外す', p: 'hook', st: { hook: false }, d: 0.2, w: 0.3 });
        if (!L.bus) return { s: 'warn', t: '入れた', x: '上位が停電しているので、電流は流れない。', seq: q.list };
        if (healthy(L).length < 3) return { s: 'ng', t: '欠相のまま入れた', x: '溶断したヒューズが残っているので、' + healthy(L).join('・') + '相だけで電気が届く。三相の電動機は過熱のおそれ。', hz: 'ヒューズを交換してから入れる。', seq: q.list };
        return { t: '入れた', x: 'ハンドルをストッパーまで回すと、ばねの力で一気に入る。PF付LBSは短絡投入電流の定格をもつ（JIS C 4605）。', seq: q.list };
      } },
      { id: 'off', g: 'フック棒で操作', t: '切る（ハンドルを切へ）', tag: 'ハンドル 切', part: 'handle', at: handleTip, show: function (L) { return closed(L); }, do: function (L) {
        var q = Seq(L), f = anyFlow(L);
        q.add({ t: 'フック棒をハンドルに掛け、切へ回す', p: 'handle', st: { hook: true }, d: 0.3 });
        q.add({ t: f ? '主ブレードが先に開く。電流は補助ブレードへ（転流）' : '主ブレードが先に開く', p: 'blade', st: { mo: 1 }, d: 0.55, w: f ? 1.6 : 0.9 });
        q.add({ t: '補助ブレードが、ばねで一気に開く', p: 'aux', st: { ao: 0.55, arc: f ? 1 : 0 }, d: 0.2, w: f ? 1.2 : 0.6 });
        q.add(f ? { t: 'アークシュートのガスで、アークが消える', p: 'arc', st: { ao: 1, arc: 0 }, d: 0.35 } : { st: { ao: 1 }, d: 0.3 });
        q.add({ t: 'フック棒を外す', p: 'hook', st: { hook: false }, d: 0.2, w: 0.3 });
        return { t: '切った', x: (f ? '負荷電流は、補助ブレードとアークシュートで切った。' : '電流は流れていなかった。') + '切るのは負荷電流まで（短絡電流は限流ヒューズが切る）。', hz: '「切」でも電源側端子・固定接触部は充電されたまま。点検は上位で停電・検電・接地してから。', seq: q.list };
      } },
      { id: 'fuse3', g: 'ヒューズを交換する', t: '3相とも交換する', part: 'fuse', at: [0, 1.3, 0.35], do: function (L) { return replace(L, true); } },
      { id: 'fuse1', g: 'ヒューズを交換する', t: '溶断した相だけ交換する', part: 'holder', show: function (L) { return healthy(L).length < 3; }, do: function (L) { return replace(L, false); } },
      { id: 'shortf', g: 'わざと故障させる', bad: true, t: function (L) { return L.short ? '短絡を取り除く' : '負荷側で U-V 相を短絡させる'; }, on: function (L) { return L.short; }, part: 'tr', at: [-0.3, -0.62, 0.35], do: function (L) {
        if (L.short) return { t: '短絡を取り除いた', x: '原因を取り除いた。溶断したヒューズは、交換しないと使えない。', seq: [{ t: '短絡した箇所を直す', p: 'tr', st: { short: false, fault: false } }] };
        var q = Seq(L);
        if (L.bus && closed(L) && !L.bU && !L.bV) return shortSeq(q);
        q.add({ t: '負荷側の U-V 相が短絡する', p: 'tr', s: 'warn', st: { short: true } });
        return { s: 'warn', t: '短絡した状態にした', x: !L.bus || !closed(L) ? 'いまは電気が来ていないので、電流は流れない。このまま入れるとどうなるかを試せる。' : 'U・V相のどちらかのヒューズがもう切れているので、短絡電流の回路ができない。', seq: q.list };
      } },
      { id: 'stuckf', g: 'わざと故障させる', bad: true, t: function (L) { return L.stuck ? '引外し機構を手入れする' : '引外し機構を固着させる'; }, on: function (L) { return L.stuck; }, part: 'trip', do: function (L) {
        if (L.stuck) return { t: '引外し機構が動くようになった', x: 'ストライカに押されると、3相をまとめて引き外す。', seq: [{ t: '引外し機構を清掃・注油する', p: 'trip', st: { stuck: false } }] };
        return { s: 'warn', t: '見た目では、ほとんどわからない', x: 'ふだんの入・切はハンドルで操作するので、違いは出ない。ヒューズが1相だけ溶断したときに初めて問題になる。', seq: [{ t: 'さびと汚れで、引外し機構が固着する', p: 'trip', s: 'warn', st: { stuck: true } }] };
      } },
      { id: 'bus', g: 'わざと故障させる', bad: true, t: function (L) { return L.bus ? '上位で停電させる' : '上位から送電する'; }, on: function (L) { return !L.bus; }, part: 'srcc', do: function (L) {
        if (L.bus) return { s: 'warn', t: '上位で停電した', x: '開閉器の上側も停電した。ヒューズの交換は、この状態で検電・接地してから行う。', seq: [{ t: '上位の遮断器・開閉器が開く', p: 'srcc', s: 'warn', st: { bus: false, fault: false, arc: 0, fa: 0 } }] };
        var q = Seq(L); q.add({ t: '上位から送電する', p: 'srcc', st: { bus: true }, d: 0.3 });
        if (closed(L) && L.short && !L.bU && !L.bV) return shortSeq(q);
        return { t: '送電した', x: closed(L) ? (healthy(L).length < 3 ? '溶断したヒューズが残っているので欠相のまま。' : '負荷に電気が届いた。') : '開閉器の上側が充電された。', seq: q.list };
      } }
    ]
  };

  /* ================= 順番に見る ================= */
  var base = ops.init;
  var scenarios = [
    { name: '切る（負荷電流）', steps: [
      { t: '入：負荷電流が流れている', x: '電流は 電源側端子 → 固定接触部 → 主ブレード → ヒューズ → 負荷側端子 と流れる。黄色い粒は往路（電源側から負荷側）だけを描いている。帰り道は負荷とほかの相・電源を通るので、この機器の外。', s: 'ok', st: Object.assign({}, base) },
      { t: 'ハンドルを「切」へ：主ブレードが先に開く', x: '主ブレードが固定接触部から離れても、補助ブレードがまだ閉じているので、電流は補助ブレードへ移る（転流）。主ブレードの接点にはアークがほとんど出ない。', s: 'warn', st: { mo: 1, hook: true } },
      { t: '補助ブレードがばねで一気に開く', x: '補助ブレードが開き、ここでアークが出る。アークシュートの樹脂から出るガスでアークが冷やされ、消える。', s: 'warn', st: { ao: 0.55, arc: 1 }, hz: '負荷電流の開閉の場面。短絡電流は負荷開閉器では切らず、限流ヒューズが切る。' },
      { t: '切：電流は止まり、電源側だけ充電されている', x: 'ブレードは開き、負荷側には電圧がかからない。電源側端子・固定接触部・アークシュートのまわりは充電されたまま。', s: 'ok', st: { ao: 1, arc: 0, hook: false }, hz: '「切」でも電源側は充電部。点検は上位で停電・検電・接地してから。' }
    ] },
    { name: 'ヒューズ溶断（2相短絡）', steps: [
      { t: '入：ふだんの状態', x: '3相とも負荷電流が流れている。', s: 'ok', st: Object.assign({}, base) },
      { t: 'U-V 相間で短絡。大きな電流が流れる', x: '赤い粒は短絡電流。短絡は必ず2相以上にまたがって起きる。ここでは U-V の2相短絡で、U相とV相の限流ヒューズに、ふだんよりはるかに大きい電流が流れる（大きさは表していない）。', s: 'ng', st: { short: true, fault: true } },
      { t: 'エレメントが溶け、けい砂の中でアークが消える（限流遮断）', x: 'エレメントの細い部分から溶け、けい砂の中でアークが出る。アークの抵抗で電流がピークに届く前に抑えられ、短い時間で切れる。', s: 'ng', st: { fa: 1, fp: 'UV' } },
      { t: 'V相のヒューズが先に溶断し、短絡電流が止まる', x: '2相以上の短絡で、そのうち1相のヒューズが先に溶断した例。V相が切れると U-V の短絡の回路がなくなり、U相のヒューズは溶断せずに残る。', s: 'warn', st: { bV: true, fa: 0, fp: '', fault: false, dU: true } },
      { t: '表示線が溶け、ストライカが飛び出す', x: '下キャップの中の表示線が溶けて、内蔵ばねでストライカが突き出る。', s: 'warn', st: { sV: 1 } },
      { t: 'ストライカが引外し機構を押し、3相が同時に開く', x: '1相だけ切れたままだと欠相になる。そこで負荷開閉器を引き外し、U相・W相もまとめて開く。U・W相に残った負荷電流は、開閉器が切る。', s: 'warn', st: { trip: 1, mo: 1, ao: 1 } },
      { t: '切：ヒューズの交換が必要', x: '限流ヒューズは一度溶断すると使えない。原因を調べ、取扱説明書に従って交換してから投入する。溶断しなかった相も劣化のおそれがあるため、3相とも交換を検討（取扱説明書に従う）。', s: 'ok', st: {}, hz: '溶断の原因（短絡・過負荷）を取り除かずに投入しない。交換は停電・検電・接地のあと。' }
    ] },
    { name: '引外し機構の固着（故障例）', steps: [
      { t: '入：引外し機構が固着している', x: '成立条件の例：さび・汚れ・変形で引外し機構が動かない。ふだんの入・切はハンドルでするので、気づきにくい。', s: 'warn', st: Object.assign({}, base, { stuck: true }) },
      { t: 'U-V 短絡で、V相のヒューズが溶断', x: '限流ヒューズは正常に働いて、短絡電流は切れた。V相のストライカも突き出る。', s: 'warn', st: { short: true, bV: true, dU: true, sV: 1 } },
      { t: '開閉器が開かず、欠相運転', x: '引外し機構が動かないので「入」のまま。U・W相の2相だけで変圧器に電気が届く。三相の電動機は過熱・焼損のおそれ。', s: 'ng', st: {}, hz: 'ストライカが出ていないかを目で確かめる。引外し機構は点検で動作を確かめる。' }
    ] }
  ];
  function stateList(st) {
    return [['開閉器', closed(st) ? '入' : '切', false], ['主・補助ブレード', (st.mo < 0.5 ? '閉' : '開') + '・' + (st.ao < 0.5 ? '閉' : '開'), false],
      ['ヒューズ', PH.map(function (p) { return p + (st['b' + p] ? '溶断' : st['d' + p] ? '劣化?' : '良'); }).join(' '), healthy(st).length < 3], ['ストライカ', striked(st).length ? striked(st).join('・') + '相 突出' : '収納', striked(st).length > 0],
      ['負荷側', closed(st) && st.bus ? (healthy(st).length < 3 ? '欠相（' + healthy(st).join('・') + 'だけ）' : '充電') : '無電圧', closed(st) && healthy(st).length < 3]];
  }
  function svgUpdate(svg, st) {
    var q = function (id) { return svg.querySelector('#' + id); }, open = !closed(st);
    PH.forEach(function (ph, i) {
      var fx = 120 + i * 140, e;
      if ((e = q('lb-sw-' + ph))) e.setAttribute('d', open ? 'M' + fx + ' 110 L' + (fx + 28) + ' 84' : 'M' + fx + ' 110 L' + fx + ' 80');
      if ((e = q('lb-fuse-' + ph))) e.setAttribute('fill', st['b' + ph] ? '#fcebe8' : st['d' + ph] ? '#fdf4e3' : '#fff');
      if ((e = q('lb-x-' + ph))) e.style.display = st['b' + ph] ? '' : 'none';
      if ((e = q('lb-s-' + ph))) e.style.display = st['s' + ph] > 0.5 ? '' : 'none';
      if ((e = q('lb-f-' + ph))) { var on = flowing(st, ph); e.style.display = on ? '' : 'none'; e.setAttribute('stroke', st.fault && ph !== 'W' ? '#e24b4a' : '#f2b233'); }
    });
    var s = q('lb-short'); if (s) s.style.display = st.short ? '' : 'none';
    var k = q('lb-stuck'); if (k) k.style.display = st.stuck ? '' : 'none';
  }
  var M = {
    title: 'PF付き高圧交流負荷開閉器', parts: parts,
    partOrder: ['src', 'fixed', 'arc', 'blade', 'aux', 'hinge', 'shaft', 'holder', 'fuse', 'element', 'sand', 'striker', 'trip', 'load', 'mech', 'mspring', 'handle', 'auxsw', 'barrier', 'ins', 'frame', 'hook', 'srcc', 'tr'],
    initial: base, build: build, tint: tint, labels: labels, explode: explode, ops: ops, scenarios: scenarios, stateList: stateList, svg: '#lbsWire', svgUpdate: svgUpdate,
    view: { yaw: -0.5, pitch: 0.12 },
    views: { front: { label: '正面', yaw: 0, pitch: 0.05 }, side: { label: '横', yaw: -1.5, pitch: 0.05 }, top: { label: '上', yaw: -0.2, pitch: 1.25 }, chute: { label: '2段のブレード', yaw: -0.9, pitch: 0.25, zoom: 2.6, target: [0.04, 2.45, 0.25] }, fuse: { label: 'ヒューズの中', yaw: -0.4, pitch: 0.1, zoom: 1.9, target: [0, 1.1, 0.2], mode: 'int' } },
    modeView: { op: { yaw: -0.45, pitch: 0.12 }, exp: { yaw: -0.8, pitch: 0.2 } },
    banner: { ext: ['参考：三菱電機 SCL-EHS2R', '!並びは一般形（実機写真と同じ）。参考型式はヒューズごと倒れて開く形で、並びが違う'], int: ['!内部：資料の記述をもとにした簡略図', 'ヒューズとアークシュート・操作機構を透かしている'], op: ['!動きは模式・時間は実際より遅い', '!電流の大きさは表さない'], wire: [] }
  };
  if (typeof window !== 'undefined') { window.HV_MODELS = window.HV_MODELS || {}; window.HV_MODELS.lbs = M; }
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})();
