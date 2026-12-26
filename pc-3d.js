/* 高圧カットアウト PC（箱形）
   資料で確かめたこと：高圧配電路や変圧器の一次側の開閉器。変圧器は300kVA、進相コンデンサは50kvarまでの保護に使える。箱形は磁器のケースに収めたもの。
   限流ヒューズと非限流形（テンションヒューズ・速動形）があり、限流ヒューズと組み合わせると短絡にも対応できる（パナソニック TERASU辞書）。
   PC-6形 30A：定格電圧7.2kV、定格開閉容量 負荷電流30A・コンデンサ電流15A、テンションヒューズ1〜30A、限流ヒューズ7〜15A、素通し線、約5kg（エナジーサポート・販売店の仕様）。
   ふた（蓋体碍子）を開くとヒューズ筒がいっしょに出てくる、筒の上部電極とふた側の金具、ヒューズ筒の抜き差し（実用新案 JP2510353Y2 の説明）。
   寸法・接触子の形・溶断表示の形は模式。 1 = 100mm */
(function () {
  'use strict';
  var K = window.HVK, Q = K.Q, CU = K.CU, PX = { U: -2.4, V: 0, W: 2.4 }, PH = ['U', 'V', 'W'], CE = 0xe6e0d3, HY = 0.2, HZ = 0.75, TZ = -0.46, TY = -4.6;
  var parts = {
    body: { name: '本体（磁器の箱）', role: '充電部を中に収める磁器の箱。1相に1台ずつ、3台で1組になる。', trouble: 'ひびや汚れがあると、表面を電流が流れて地絡のおそれ。', links: ['up', 'low', 'lid'], ev: 'doc', note: '箱形は磁器のケースに収めたもの。寸法は模式。' },
    lid: { name: 'ふた（磁器）', role: '前へ倒れて開くふた。裏にヒューズ筒が付いていて、開くといっしょに出てくる。これで回路が切れる。', touch: 'フック棒で引くと、前へ倒れて開く。開いたすき間が、目で見える切れ目になる。', trouble: '開けすぎると、筒の抜き差しがしにくくなる形のものがある。', links: ['tube', 'ring', 'body'], ev: 'doc', note: 'ふたを開くとヒューズ筒が出てくる構造は、実用新案の説明。形は模式。' },
    ring: { name: '操作環（フック穴）', role: 'フック棒を掛けて、離れた所からふたを開け閉めする。', links: ['lid', 'hook'], ev: 'simp', note: '形は模式。' },
    up: { name: '上部接触子（電源側）', role: 'ヒューズ筒の上の電極をはさむ金具。電源側の電線がつながる。', touch: 'ふたを開けても、ここは充電されたまま。', trouble: 'はさむ力が弱ると、発熱して黒く焼ける。', links: ['tube', 'wu'], ev: 'doc', note: '上部電極と、はさむ金具があることは実用新案の説明。形は模式。' },
    low: { name: '下部接触子（負荷側）', role: 'ヒューズ筒の下の電極とつながる金具。変圧器への電線がつながる。', links: ['tube', 'wl'], ev: 'simp', note: '形は模式。' },
    tube: { name: 'ヒューズ筒', role: 'ヒューズを通す絶縁の筒。上下に電極が付き、ふたの裏に取り付ける。', touch: 'ふたを開けたときに、筒ごと抜いてヒューズを替える。', trouble: '筒の中が焼けて汚れると、次に切れなくなるおそれ。', links: ['elem', 'up', 'low', 'lid'], ev: 'doc', note: 'ふたから抜き取って交換することは実用新案の説明。' },
    elem: { name: 'ヒューズ（エレメント）', role: '大きすぎる電流で溶けて切れる。種類を選んで入れ替えられる。', touch: '細い金属が溶けて、回路が切れる。', trouble: '1本だけ切れても、ほかの2相は入ったまま。3相の負荷は欠相になる。', links: ['tube', 'ind'], ev: 'doc', note: 'テンションヒューズ（非限流形）・限流ヒューズ・素通し線がある。中の形は模式。' },
    ind: { name: '溶断表示', role: 'ヒューズが切れると、筒の下から飛び出して知らせる。', touch: 'ふたを開けなくても、下からのぞくと切れたことがわかる。', links: ['elem'], ev: 'simp', note: '一般的な形の模式。表示の出方は形式で違う。' },
    wu: { name: '電源側の電線', role: '高圧母線からの電線。', links: ['up'], ev: 'simp', note: '電線の入る向きは形式で違う（上下方向・左右方向）。' },
    wl: { name: '負荷側の電線', role: '変圧器やコンデンサへ行く電線。', links: ['low', 'tr'], ev: 'simp', note: '同上。' },
    fit: { name: '取付金具', role: 'キュービクルの枠や、柱の腕金に固定する金具。', links: ['body'], ev: 'simp', note: '腕金用・アングル用・パイプ用などがある。形は模式。' },
    hook: { name: 'フック棒（操作棒）', role: '離れた所から、1相ずつ開け閉めする絶縁の棒。', links: ['ring'], ev: 'simp', note: '場面の説明用。' },
    tr: { name: '変圧器', role: 'PC で開閉・保護する相手。300kVA以下。', links: ['wl'], ev: 'doc', note: '300kVA・コンデンサ50kvarまでは TERASU辞書。絵は場面の説明用。' }
  };
  function shut(st, ph) { return (st['o' + ph] || 0) < 0.06; }
  function live(st, ph) { return shut(st, ph) && !(st.bl && ph === 'V'); }
  function build(G, st, mode) {
    var I = { layer: 'int' };
    PH.forEach(function (ph) {
      var x = PX[ph], M = function (p, m, o) { return Q(p, m, Object.assign({ ph: ph }, o)); }, o = st['o' + ph] || 0, bl = st.bl && ph === 'V', ty = st.type || 'tf';
      G.fix('b' + ph, function (g) {
        var B = M('body', 'ceramic', { shell: true, shellAlpha: 0.14, solid: true }); g.box(1.5, 3.1, 0.2, x, 1.6, -0.78, CE, B, 0.08); [-0.65, 0.65].forEach(function (d) { g.box(0.2, 3.1, 1.5, x + d, 1.6, -0.05, CE, B, 0.08); }); g.box(1.5, 0.22, 1.5, x, 3.08, -0.05, CE, B, 0.09); g.box(1.1, 0.16, 0.5, x, 0.12, -0.55, CE, B, 0.05);
        g.lathe([[0.16, 0], [0.3, 0], [0.26, 0.28], [0.16, 0.34]], x, 3.18, -0.4, CE, B, { seg: 32 }); g.box(1.3, 0.28, 0.07, x, 2.1, -0.93, 0x8c939a, M('fit', 'zinc'), 0.02); g.box(0.5, 0.9, 0.07, x, 1.9, -0.98, 0x8c939a, M('fit', 'zinc'), 0.02); [-0.45, 0.45].forEach(function (d) { g.bolt(0.06, 0.1, x + d, 2.1, -0.97, '-z', M('fit', 'silver')); });
        /* 上部接触子：板ばねではさむ */
        g.box(0.12, 0.1, 0.62, x, 2.6, -0.38, CU, M('up', 'cu', { cond: 'src', layer: 'int' }), 0.01); [-0.1, 0.1].forEach(function (d) { g.plate([[-0.32, 0], [0.12, 0], [0.2, 0.06], [0.12, 0.3], [-0.32, 0.3]], [], 0.025, x + d, 2.4, TZ + HZ - 0.02, CU, M('up', 'cu', { cond: 'src', layer: 'int' }), { axis: 'x' }); }); g.bolt(0.05, 0.08, x, 2.66, -0.5, 'y', M('up', 'silver', I));
        g.box(0.12, 0.1, 0.85, x, 0.42, -0.25, CU, M('low', 'cu', { cond: 'ld', layer: 'int' }), 0.01); [-0.12, 0.12].forEach(function (d) { g.plate([[-0.28, -0.06], [0.12, -0.06], [0.12, 0.2], [-0.12, 0.26], [-0.28, 0.1]], [], 0.03, x + d, 0.42, 0.28, CU, M('low', 'cu', { cond: 'ld', layer: 'int' }), { axis: 'x' }); });
        g.tube([[x, 2.66, -0.55], [x, 2.95, -0.5], [x, 3.4, -0.4], [x, 4.1, -0.4]], 0.07, 0x7a3f2c, M('wu', 'rubber', { cond: 'src' }), { sides: 12 }); g.tube([[x, 0.42, -0.6], [x, 0.1, -0.62], [x, -0.4, -0.55], [x, -0.9, -0.55]], 0.07, 0x7a3f2c, M('wl', 'rubber', { cond: 'ld' }), { sides: 12 });
        if (ph === 'V') g.decal(0.9, 0.3, x, 2.55, 0.0, { t: '', fg: '#fff' }, M('body', null, { layer: 'none', modes: ['none'] }));
      });
      /* ふたとヒューズ筒（いっしょに倒れる） */
      G.at(x, HY, HZ, function () {
        G.fix('lid' + ph, function (g) {
          var P = M('lid', 'ceramic', { shell: true, shellAlpha: 0.14, solid: true }); g.box(1.5, 2.9, 0.2, 0, 1.45, 0.02, CE, P, 0.09); g.box(1.1, 2.3, 0.1, 0, 1.5, 0.13, CE, P, 0.05);
          g.decal(0.86, 0.5, 0, 1.95, 0.184, K.plate('pcnp', '高圧カットアウト', ['7.2kV　30A']), { part: 'lid', layer: 'ext-only' }); g.decal(0.3, 0.3, 0, 1.3, 0.184, { t: ph, fg: '#b3271a', px: 90, fs: 1 }, M('lid', null, { layer: 'ext-only' }));
          g.box(0.16, 0.24, 0.16, 0, 2.55, 0.2, 0xb8bcc0, M('ring', 'silver'), 0.03); g.lathe([[0.1, -0.035], [0.17, -0.035], [0.17, 0.035], [0.1, 0.035], [0.1, -0.035]], 0, 2.55, 0.42, 0xb8bcc0, M('ring', 'silver'), { axis: 'x', seg: 32 });
          [0.35, 2.05].forEach(function (y) { g.box(0.24, 0.14, 0.34, 0, y + 0.02, -0.22, 0x8c939a, M('lid', 'zinc', { nolabel: true }), 0.02); });
          g.cyl(0.05, 1.3, 0, 0.0, 0, 0x8c939a, 'x', M('lid', 'silver', { nolabel: true }));
        });
        G.fix('tube' + ph + ty, function (g) {
          g.lathe([[0.1, -0.75], [0.15, -0.75], [0.15, 0.75], [0.1, 0.75], [0.1, -0.75]], 0, 1.25, TZ, ty === 'cl' ? 0xf2f0ea : 0xb98a4e, M('tube', ty === 'cl' ? 'ceramic' : 'epoxy', { shell: true, shellAlpha: 0.2, solid: true }), { seg: 36 });
          [[2.18, 'src'], [0.36, 'ld']].forEach(function (q) { g.lathe([[0, -0.19], [0.165, -0.19], [0.18, -0.17], [0.18, 0.17], [0.165, 0.19], [0, 0.19]], 0, q[0], TZ, 0xc9874a, M('tube', 'cu', { cond: q[1] === 'src' ? 'tu' : 'tl' }), { seg: 36 }); });
          if (ty === 'cl') g.cyl(0.095, 1.45, 0, 1.25, TZ, 0xe9d9a8, 'y', M('elem', 'plastic', { layer: 'int', alpha: 0.25, nolabel: true }));
        });
        var i, a = [], y0 = 0.52, y1 = 2.02; if (ty === 'nk') G.rod([0, y0, TZ], [0, y1, TZ], 0.035, CU, M('elem', 'cu', { layer: 'int', cond: 'tl' }));
        else if (ty === 'cl') { for (i = 0; i <= 60; i++) a.push([0.055 * Math.cos(i * 0.8), y0 + (y1 - y0) * i / 60, TZ + 0.055 * Math.sin(i * 0.8)]); if (bl) { G.wire(a.slice(0, 20), 0xd9d4c7, 2.6, M('elem', null, I)); G.wire(a.slice(40), 0xd9d4c7, 2.6, M('elem', null, I)); } else G.wire(a, 0xd9d4c7, 2.6, M('elem', null, I)); }
        else { var br = bl ? 0.5 : 0; G.rod([0, y1, TZ], [0, bl ? 1.75 : 1.35, TZ], 0.018, 0xd9d4c7, M('elem', 'silver', I)); if (!bl) G.rod([0, 1.35, TZ], [0, 1.2, TZ], 0.011, 0xe8c070, M('elem', 'cu', I)); G.rod([0, 1.2 - br * 0.5, TZ], [0, y0 - 0.1, TZ], 0.022, 0xc9874a, M('elem', 'cu', I)); G.spring([0, 0.55, TZ], [0, bl ? 0.8 : 1.12, TZ], 0.06, bl ? 7 : 9, 0.012, 0x4f86c0, M('elem', 'steel', I)); }
        var d = bl && ty !== 'nk' ? 1 : 0; G.rod([0, 0.18, TZ], [0, 0.12 - 0.3 * d, TZ], 0.05, 0xe24b3a, M('ind', d ? 'glow' : 'plastic', { emit: 1.2 }));
        if (st.earc > 0.02 && bl) G.wire(K.arc([0, 1.8, TZ], [0, 0.95, TZ], 7, 0.05), 0xb38cff, 3 + 3 * st.earc, M('elem', 'arc', { layer: 'int', nopick: true }));
      }, { rx: o * 1.75 });
      if (st['a' + ph] > 0.02) { var t = o * 1.75, py = HY + 2.18 * Math.cos(t) - TZ * -0 * 0 - (TZ) * Math.sin(t), pz = HZ + 2.18 * Math.sin(t) + TZ * Math.cos(t); G.tube(K.arc([x, 2.5, 0.28], [x, py, pz], 6, 0.09, x + 3), 0.03, 0xb38cff, M('up', 'arc', { nopick: true }), { sides: 6 }); }
    });
    if (mode !== 'op') return;
    G.fix('sc', function (g) {
      g.box(6.6, 0.12, 0.12, 0, 4.15, -0.4, CU, Q('wu', 'cu', { cond: 'src' }), 0.02); g.box(7.2, 0.16, 0.16, 0, 2.1, -1.1, 0x8c939a, Q('fit', 'zinc'), 0.02); K.tr(g, 0, TY, -0.2, 1.15, 'tr', 1.1); PH.forEach(function (ph) { var x = PX[ph], b = ph === 'U' ? -1.265 : ph === 'W' ? 1.265 : 0; g.tube([[x, -0.9, -0.55], [x * 0.8, -1.15, -0.55], [b, -0.85 - 0.25, -0.55], [b, TY + 3.75, -0.55]], 0.07, 0x7a3f2c, Q('wl', 'rubber', { cond: 'ld', ph: ph }), { sides: 12 }); });
    });
    G.decal(1.9, 0.44, 0, TY + 1.5, 1.32, { t: st.load === 2 ? '過負荷 45A' : st.load ? '負荷 15A' : '無負荷', fg: '#1a2a3a', bg: '#f7fafc', px: 90, fs: 0.8 }, Q('tr'));
    if (st.hk) { var ph = st.hk, t = (st['o' + ph] || 0) * 1.75, ry = HY + 2.55 * Math.cos(t) - 0.42 * Math.sin(t), rz = HZ + 2.55 * Math.sin(t) + 0.42 * Math.cos(t); G.rod([PX[ph], ry, rz], [PX[ph] + 0.5, ry - 2.6, rz + 2.6], 0.05, 0xe9b43a, Q('hook', 'plastic')); G.rod([PX[ph], ry + 0.1, rz - 0.05], [PX[ph], ry - 0.05, rz + 0.08], 0.035, 0xb8bcc0, Q('hook', 'silver')); }
    PH.forEach(function (ph) { var x = PX[ph], b = ph === 'U' ? -1.265 : ph === 'W' ? 1.265 : 0; if (st.pw && (live(st, ph) || st['a' + ph] > 0.02) && (st.load || st.sc)) G.flow([[x, 4.1, -0.4], [x, 2.6, -0.4], [x, 2.38, 0.28], [x, 0.56, 0.28], [x, 0.42, -0.5], [x, -0.9, -0.55], [x * 0.8, -1.15, -0.55], [b, -1.1, -0.55], [b, TY + 3.75, -0.55]], { col: (st.sc && ph !== 'W') || st.load === 2 ? 'bad' : 'cur', speed: st.sc && ph !== 'W' ? 1.4 : st.load === 2 ? 0.8 : 0.4 }); });
    if (st.sc) G.tube(K.arc([-1.265, TY + 3.8, -0.5], [0, TY + 3.8, -0.5], 6, 0.12), 0.05, 0xb38cff, Q('tr', 'arc', { nopick: true }), { sides: 6 }); if (st.blow > 0.05) G.tube(K.arc([0, 0.1, 0.3], [0.1, -0.9, 0.6], 5, 0.16, 5), 0.07, 0xffb347, Q('tube', 'arc', { nopick: true }), { sides: 6 });
  }
  function tint(m, st, mode) { if (mode !== 'op' || !st.pw || !m.cond) return null; if (m.cond === 'src') return K.VOLT; if (!m.ph) return PH.some(function (p) { return live(st, p); }) ? K.VOLT : null; var c = shut(st, m.ph), b = st.bl && m.ph === 'V'; return (m.cond === 'tu' && c) || ((m.cond === 'tl' || m.cond === 'ld') && c && !b) ? K.VOLT : null; }
  function cnt(L) { return PH.filter(function (p) { return live(L, p); }).length; }
  function phOp(ph) {
    return { id: 'o' + ph, g: 'フック棒で操作する', t: function (L) { return shut(L, ph) ? ph + '相を開く' : ph + '相を閉じる'; }, tag: ph + '相', part: 'ring', at: [PX[ph], HY + 2.55, HZ + 0.5], do: function (L) {
      var k = 'o' + ph, a = 'a' + ph, open = shut(L, ph), st = {}, n = cnt(L), cur = L.pw && L.load && live(L, ph);
      if (open) {
        st[k] = 1; var s2 = {}; s2[a] = 0; s2.hk = ''; if (cur) st[a] = 1; var n2 = n - (live(L, ph) ? 1 : 0);
        if (L.load === 2 && cur) return { s: 'ng', t: 'アークが長引いて、とても危険', x: '30A用の PC で切れる負荷電流は 30A まで。それより大きいと、開いてもアークが続き、箱の中を焼く。', hz: '先に低圧側の負荷を切ってから、PC を開く。', seq: [{ t: 'フック棒で、ふたを引く', p: 'hook', st: { hk: ph } }, { t: 'ふたが倒れ、筒が接触子から離れる', p: 'lid', st: st, d: 0.6 }, { t: 'アークが伸びて、なかなか消えない', p: 'up', s: 'ng', w: 1.8 }, { t: 'やっと消えたが、接触子が焼けた', p: 'up', s: 'ng', st: s2 }] };
        return { s: n2 > 0 && L.load ? 'warn' : 'ok', t: n2 > 0 ? ph + '相だけ開いた。ほかの相は入ったまま' : '3相とも開いた', x: n2 > 0 ? 'PC は1相ずつ別々の箱なので、3相をいっしょには切れない。途中は、三相がそろわない「欠相」になる。' : '変圧器の側は切り離された。ただし、上部接触子（電源側）には電気が来ている。', hz: n2 > 0 && L.load ? '実際は、先に低圧側の負荷を切ってから、手早く3相を開く。' : '', seq: [{ t: 'フック棒で、ふたを引く', p: 'hook', st: { hk: ph } }, { t: 'ふたが倒れ、ヒューズ筒ごと離れる', p: 'lid', st: st, d: 0.6 }, { t: cur ? '小さなアークが消える' : '目で見える切れ目ができる', p: 'up', st: s2 }] };
      }
      st[k] = 0; st.hk = ph; var d = Object.assign({}, L, st), end = { hk: '' }, r = [{ t: 'フック棒で、ふたを勢いよく押し上げる', p: 'hook', st: { hk: ph } }, { t: 'ヒューズ筒の電極が、上下の接触子に入る', p: 'up', st: st, d: 0.35 }];
      if (L.sc && ph !== 'W' && cnt(d) > 1 && live(d, 'U') && live(d, 'V')) return { s: 'ng', t: '短絡が残っていた', x: '先に、短絡した所を直す。', seq: r.concat([{ t: '短絡電流が流れて、ヒューズが切れる', p: 'elem', s: 'ng', st: { bl: true, hk: '' } }]) };
      return { t: ph + '相が入った', x: L.bl && ph === 'V' ? 'ふたは閉じたが、ヒューズが切れているので電気は通らない。' : cnt(d) === 3 ? '3相がそろった。' : 'まだ3相がそろっていない。', s: L.bl && ph === 'V' ? 'warn' : 'ok', seq: r.concat([{ t: 'フック棒を外す', p: 'ring', st: end }]) };
    } };
  }
  var TN = { tf: 'テンションヒューズ', cl: '限流ヒューズ', nk: '素通し（銅線）' };
  var ops = {
    init: { oU: 0, oV: 0, oW: 0, aU: 0, aV: 0, aW: 0, bl: false, type: 'tf', load: 1, sc: false, pw: true, hk: '', earc: 0, blow: 0 },
    hello: 'どれかの相を、フック棒で開いてください', about: 'PC は「ふたを開ければ切れる」単純な機器。1相ずつ別々なこと、入れるヒューズで守れる範囲が変わることを試せます。',
    tries: [{ t: '正しい順番で止める', ops: ['load', 'load', 'oU', 'oV', 'oW'] }, { t: 'ヒューズが1本だけ切れたら？', ops: ['over'] }, { t: '短絡したら（テンションヒューズ）', ops: ['sc'] }, { t: '短絡したら（限流ヒューズ）', set: { type: 'cl' }, ops: ['sc'] }, { t: '素通しのまま短絡したら？', set: { type: 'nk' }, ops: ['sc'] }, { t: '過負荷のまま開いたら？', set: { load: 2 }, ops: ['oU'] }],
    read: function (s) { var n = cnt(s); return PH.map(function (p) { return [p + '相', !shut(s, p) ? '開' : s.bl && p === 'V' ? '溶断' : '閉', !shut(s, p) ? 'good' : s.bl && p === 'V' ? 'on' : 'on']; }).concat([['中に入れた物', TN[s.type], s.type === 'nk' ? 'on' : ''], ['負荷', s.load === 2 ? '過負荷 45A' : s.load ? '15A' : 'なし', s.load === 2 ? 'warn' : ''], ['変圧器', !s.pw ? '停電（上位が切れた）' : n === 3 ? '三相そろっている' : n ? '欠相' : '停電', n && n < 3 && s.pw ? 'on' : n === 3 && s.pw ? 'good' : '']]); },
    list: [phOp('U'), phOp('V'), phOp('W'),
      { id: 'load', g: '条件を変える', t: function (L) { return L.load === 0 ? '低圧側の負荷を入れる（15A）' : L.load === 1 ? '負荷を増やしすぎる（45A）' : '低圧側の負荷を切る'; }, part: 'tr', do: function (L) { var n = (L.load + 1) % 3; return { s: n === 2 ? 'warn' : 'ok', t: n === 2 ? '定格を超えた' : n ? '負荷がつながった' : '負荷がなくなった', x: n === 2 ? 'しばらく続くと、ヒューズが温まって切れる。「過負荷を続ける」を試すと見られる。' : n ? '' : 'PC を開く前に、低圧側の負荷を切っておくのが基本。', seq: [{ t: n === 2 ? '電流が大きくなる' : n ? '低圧側の負荷を入れる' : '低圧側のブレーカーを切る', p: 'tr', st: { load: n } }] }; } },
      { id: 'type', g: '条件を変える', t: function (L) { return '中身を ' + TN[{ tf: 'cl', cl: 'nk', nk: 'tf' }[L.type]] + ' に替える'; }, part: 'elem', do: function (L) { if (PH.some(function (p) { return shut(L, p); })) return { s: 'warn', t: '先に3相とも開く', x: '筒を抜くのは、ふたを開いて、充電部から離れてから。', seq: [] }; var n = { tf: 'cl', cl: 'nk', nk: 'tf' }[L.type]; return { s: n === 'nk' ? 'warn' : 'ok', t: TN[n] + ' にした', x: { tf: '細い金属をばねで引っぱっていて、溶けるとすぐに離れる。過負荷に向くが、大きな短絡電流は苦手（非限流形）。', cl: '砂の中で溶けて、短絡電流がピークに届く前に抑えて切る。', nk: 'ただの銅線。開け閉めだけに使い、保護は別の機器にまかせる。' }[n], seq: [{ t: '筒を抜いて、中身を入れ替える', p: 'tube', st: { type: n, bl: false } }] }; } },
      { id: 'over', g: '事故を起こす', t: '過負荷を続ける', part: 'elem', show: function (L) { return !L.bl && !L.sc && L.pw; }, do: function (L) {
        if (cnt(L) < 3) return { t: '3相とも閉じてから試す', x: '', seq: [] }; if (L.type === 'nk') return { s: 'ng', t: '切れない。変圧器が過熱していく', x: '素通しの銅線は溶けない。', seq: [{ t: '大きな電流が流れ続ける', p: 'tr', s: 'ng', st: { load: 2 } }] };
        return { s: 'ng', t: 'V相だけ切れて、欠相になった', x: '3本のうち、先に限界になった1本だけが切れる。残りの2相は入ったままなので、三相の電動機はうなって過熱する。', hz: 'LBS（ストライカ付き）は、1本切れると3相とも開く。PC にはそのしくみがない。下からのぞいて、溶断表示を見る。', seq: [{ t: '定格を超える電流が続く', p: 'tr', s: 'warn', st: { load: 2 } }, { t: 'V相のヒューズが、熱で溶ける', p: 'elem', s: 'warn', st: { bl: true, earc: 1 }, d: 0.3 }, { t: 'アークが消え、筒の下から表示が飛び出す', p: 'ind', st: { earc: 0 } }, { t: 'U・W相は入ったまま', p: 'tr', s: 'ng' }] };
      } },
      { id: 'sc', g: '事故を起こす', t: '変圧器の一次側で短絡させる', tag: '短絡', part: 'tr', at: [-0.6, TY + 3.8, -0.4], show: function (L) { return !L.sc && L.pw; }, do: function (L) {
        if (!live(L, 'U') || !live(L, 'V')) return { t: 'U相とV相が入っていないので、何も起きない', x: '3相とも閉じてから試す。', seq: [] };
        var a = [{ t: 'U・V相のあいだで短絡する', p: 'tr', s: 'ng', st: { sc: true } }];
        if (L.type === 'nk') return { s: 'ng', t: '止められず、上位まで停電した', x: '素通しには保護の働きがない。上位の遮断器や LBS が切れて、キュービクル全体が停電する。', hz: 'PC に素通し線を入れてよいのは、ほかの機器で保護できているときだけ。', seq: a.concat([{ t: '短絡電流が流れ続ける', p: 'elem', s: 'ng', w: 1.6 }, { t: '上位の保護が働いて、全体が停電する', p: 'wu', s: 'ng', st: { pw: false } }]) };
        if (L.type === 'cl') return { s: 'warn', t: '限流ヒューズが、すばやく切った', x: '短絡電流がピークに届く前に抑える。筒の外へは、ほとんど何も出ない。', hz: '短絡のあとは、切れていない相のヒューズも傷んでいることがある。3本とも替える。', seq: a.concat([{ t: '砂の中でエレメントが溶け、電流を抑える', p: 'elem', s: 'warn', st: { bl: true, earc: 1 }, d: 0.15 }, { t: '短絡電流が切れる', p: 'elem', st: { earc: 0, sc: true } }, { t: '溶断表示が出る', p: 'ind' }]) };
        return { s: 'ng', t: '切れたが、筒から炎とガスが噴き出した', x: 'テンションヒューズは、ピークを抑える力がない（非限流形）。短絡電流が大きい場所では、切りきれずに箱がこわれるおそれがある。', hz: '短絡電流の大きさを計算して、限流ヒューズを使うか、上位の限流ヒューズ・LBS と組み合わせる。', seq: a.concat([{ t: 'ヒューズが溶けて、強いアークが出る', p: 'elem', s: 'ng', st: { bl: true, earc: 1, blow: 1 }, d: 0.2, w: 1.8 }, { t: 'ガスを噴き出しながら、やっと切れる', p: 'tube', s: 'ng', st: { earc: 0, blow: 0 } }]) };
      } },
      { id: 'fix', g: '直す', t: 'ヒューズを替えて、短絡を直す', part: 'tube', show: function (L) { return L.bl || L.sc || !L.pw; }, do: function (L) { return PH.some(function (p) { return shut(L, p); }) && L.pw ? { s: 'ng', t: '先に3相とも開く', x: '切れた相だけを開けて作業すると、となりの相に触れるおそれがある。', seq: [] } : { t: '直した', x: '1本だけ切れていても、3本とも同じ種類・同じ定格の新品に替える。', seq: [{ t: '短絡を直し、3本とも新しいヒューズにする', p: 'tube', st: { bl: false, sc: false, pw: true, load: Math.min(L.load, 1) } }] }; } }
    ]
  };
  function explode(p, m, c) { return { lid: [0, 0, 2.4], ring: [0, 0, 3.2], tube: [0, 0, 1.2], elem: [0, 0, 0.2], ind: [0, -0.9, 1.2], up: [0, 0.9, -0.2], low: [0, -0.9, -0.2], body: [0, 0, -1.6], fit: [0, 0, -2.6], wu: [0, 1.5, 0], wl: [0, -1.5, 0], hook: false, tr: false }[p]; }
  var labels = [{ t: 'V相 溶断', p: [0, 1.5, 0.3], hot: true, layer: 'int', when: function (s) { return s.bl; } }];
  function svgUpdate(svg, st) { PH.forEach(function (p, i) { var e = svg.querySelector('#pc-' + p); if (e) e.setAttribute('d', shut(st, p) ? 'M' + (70 + i * 90) + ' 60 V120' : 'M' + (70 + i * 90) + ' 120 L' + (105 + i * 90) + ' 74'); }); var b = svg.querySelector('#pc-bl'); if (b) b.style.display = st.bl ? '' : 'none'; }
  window.HV_MODELS = window.HV_MODELS || {};
  window.HV_MODELS.pc = { title: '高圧カットアウト PC', parts: parts, partOrder: ['body', 'lid', 'ring', 'tube', 'elem', 'ind', 'up', 'low', 'wu', 'wl', 'fit', 'hook', 'tr'], initial: { oU: 0, oV: 0, oW: 0, type: 'tf', bl: false }, ops: ops, explode: explode, build: build, tint: tint, labels: labels, scenarios: [], svg: '#pcWire', svgUpdate: svgUpdate,
    view: { yaw: -0.6, pitch: 0.18 }, modeView: { op: { yaw: -0.6, pitch: 0.1 }, exp: { yaw: -0.95, pitch: 0.16 } }, views: { front: { label: '正面', yaw: 0, pitch: 0.06 }, side: { label: '横', yaw: -1.5, pitch: 0.06 }, low: { label: '下からのぞく', yaw: -0.4, pitch: -0.55 } },
    banner: { ext: ['箱形・7.2kV 30A の例（1相に1台、3台で1組）', '!寸法・接触子・溶断表示の形は模式'], int: ['!筒とヒューズの中は模式'], op: ['!電流の値は例・動きは模式'], wire: [] } };
})();
