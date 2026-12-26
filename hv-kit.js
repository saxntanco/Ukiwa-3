/* 360°で見る高圧機器：モデルどうしで共通に使う形（コイル・真空バルブ・電動機など） */
(function () {
  'use strict';
  var CU = 0xc9874a, SV = 0xc4c8cb;
  function Q(part, mat, x) { var o = { part: part, mat: mat }; for (var k in x || {}) o[k] = x[k]; return o; }
  /* 巻線：内径 r0・外径 r1・高さ h・見かけの段数 n */
  function wound(g, r0, r1, h, n, x, y, z, col, m, axis) { var pr = [[r0, -h / 2]], i; for (i = 0; i < n; i++) { var q = -h / 2 + h * i / n, s = h / n; pr.push([r1 - s * 0.22, q + s * 0.02], [r1, q + s * 0.3], [r1, q + s * 0.7], [r1 - s * 0.22, q + s * 0.98]); } pr.push([r0, h / 2], [r0, -h / 2]); g.lathe(pr, x, y, z, col, m, { seg: 40, axis: axis }); }
  function ring(r, x, y, z, axis) { var a = [], i; for (i = 0; i <= 24; i++) { var t = i / 24 * Math.PI * 2, c = r * Math.cos(t), s = r * Math.sin(t); a.push(axis === 'x' ? [x, y + c, z + s] : axis === 'z' ? [x + c, y + s, z] : [x + s, y, z + c]); } return a; }
  /* 真空バルブの動かない部分（容器・ふた・シールド・固定接点） */
  function valve(g, x, y, z, k, M) {
    g.lathe([[0.265 * k, -0.56 * k], [0.32 * k, -0.56 * k], [0.33 * k, -0.54 * k], [0.33 * k, 0.54 * k], [0.32 * k, 0.56 * k], [0.265 * k, 0.56 * k], [0.265 * k, -0.56 * k]], x, y, z, 0xf0ede4, M('ceramic', { shell: true, shellAlpha: 0.2, solid: true }), { seg: 44 });
    [1, -1].forEach(function (s) { g.lathe((s > 0 ? [[0, 0], [0.31, 0], [0.34, 0.02], [0.34, 0.05], [0.28, 0.09], [0, 0.1]] : [[0.09, -0.1], [0.28, -0.09], [0.34, -0.05], [0.34, -0.02], [0.31, 0], [0.09, 0]]).map(function (p) { return [p[0] * k, p[1] * k]; }), x, y + s * 0.56 * k, z, SV, M('silver'), { seg: 44 }); });
    g.lathe([[0.205, -0.27], [0.225, -0.27], [0.235, -0.2], [0.235, 0.2], [0.225, 0.27], [0.205, 0.27], [0.215, 0.2], [0.215, -0.2], [0.205, -0.27]].map(function (p) { return [p[0] * k, p[1] * k]; }), x, y + 0.02 * k, z, 0xb9bec2, M('silver', { layer: 'int', shell: true, shellAlpha: 0.25, solid: true, nolabel: true }), { seg: 36 });
    g.cyl(0.075 * k, 0.62 * k, x, y + 0.38 * k, z, CU, 'y', M('cu', { layer: 'int', cond: 'src' })); g.lathe([[0, 0], [0.14, 0], [0.17, 0.02], [0.17, 0.06], [0.1, 0.09], [0, 0.09]].map(function (p) { return [p[0] * k, p[1] * k]; }), x, y + 0.02 * k, z, CU, M('cu', { layer: 'int', cond: 'src' }), { seg: 32 });
  }
  /* 高圧電動機（絵） */
  function motor(g, x, y, z, k, part, run) {
    g.at(x, y, z, function () {
      var m = Q(part, 'paint'), P = [[0, -0.95], [0.86, -0.95], [0.9, -0.9]], i; g.cyl(0.92, 1.9, 0, 1.05, 0, 0x3f6f9a, 'x', m); for (i = 0; i < 9; i++) g.lathe([[0.9, -0.03], [1.02, -0.03], [1.02, 0.03], [0.9, 0.03], [0.9, -0.03]], -0.8 + i * 0.2, 1.05, 0, 0x3f6f9a, m, { axis: 'x', seg: 44 });
      [-1.05, 1.05].forEach(function (d) { g.lathe([[0.1, -0.12], [0.7, -0.12], [0.95, -0.04], [0.95, 0.1], [0.1, 0.1]], d, 1.05, 0, 0x35608a, m, { axis: 'x', seg: 44 }); }); g.cyl(0.13, 0.8, 1.5, 1.05, 0, 0xb8bcc0, 'x', Q(part, 'silver'));
      g.box(0.6, 0.45, 0.5, 0, 2.05, 0, 0x35608a, m, 0.05); g.box(2.0, 0.12, 1.7, 0, 0.06, 0, 0x35608a, m, 0.03); [-0.6, 0.6].forEach(function (d) { g.box(0.2, 0.4, 1.4, d, 0.25, 0, 0x35608a, m, 0.03); });
    }, { s: k });
  }
  /* 変圧器（場面の説明用の小さな絵）。端子の頭は z=0、x=±dx,0、高さ 3.35k */
  function tr(g, x, y, z, k, part, dx, col) {
    g.at(x, y, z, function () { var m = Q(part, 'paint'), c = col || 0x9aa5ab, i; g.box(3.2, 2.0, 1.7, 0, 1.2, 0, c, m, 0.06); for (i = 0; i < 14; i++) g.box(0.06, 1.6, 0.26, -1.43 + i * 0.22, 1.2, 0.95, c, m, 0.02); g.box(3.4, 0.1, 1.9, 0, 2.25, 0, c, m, 0.03); [-1, 1].forEach(function (d) { g.box(0.3, 0.2, 2.0, d, 0.1, 0, 0x55595e, m, 0.02); }); [-dx, 0, dx].forEach(function (d) { bushing(g, d, 2.3, -0.3, 0.9, 0.2, 4, 0xf0ede4, Q(part, 'ceramic'), Q(part, 'cu', { cond: 'ld' })); bushing(g, d, 2.3, 0.5, 0.4, 0.16, 2, 0x8a4b36, Q(part, 'ceramic'), Q(part, 'cu')); }); }, { s: k });
  }
  /* 磁器がいし形の端子（底が y0） */
  function bushing(g, x, y0, z, h, r, n, col, m, cu) { g.ins(r * 0.55, r, h, n, x, y0 + h / 2, z, col, m, { r2: r * 0.82, tip: h * 0.02 }); if (cu) { g.cyl(r * 0.32, h * 0.14, x, y0 + h * 1.06, z, CU, 'y', cu); g.cyl(r * 0.5, h * 0.05, x, y0 + h * 1.08, z, 0xc9cacc, 'y', cu, { seg: 6 }); } }
  /* 銘板 */
  function plate(id, title, lines) { return { id: id, px: 320, bg: '#e6e8e6', draw: function (c, w, h, F) { c.fillStyle = '#1b2733'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 ' + h * 0.17 + 'px ' + F; c.fillText(title, w / 2, h * 0.16, w * 0.94); c.font = '600 ' + h * 0.13 + 'px ' + F; lines.concat(['（学習用の模型）']).forEach(function (t, i, a) { c.fillText(t, w / 2, h * (0.4 + i * 0.5 / Math.max(1, a.length - 1)), w * 0.92); }); } }; }
  function arc(a, b, n, j, s) { var o = [], i; for (i = 0; i <= n; i++) { var t = i / n, w = i && i < n ? j * (Math.sin((s || 1) * 12.9 + i * 78.2) * 43758.5 % 1) : 0, u = i && i < n ? j * (Math.sin((s || 1) * 39.3 + i * 11.1) * 24634.6 % 1) : 0; o.push([a[0] + (b[0] - a[0]) * t + w, a[1] + (b[1] - a[1]) * t + u * 0.4, a[2] + (b[2] - a[2]) * t + u]); } return o; }
  var K = { Q: Q, wound: wound, ring: ring, valve: valve, motor: motor, tr: tr, bushing: bushing, plate: plate, arc: arc, CU: CU, SV: SV, VOLT: { c: [240, 153, 123], k: 0.55 } };
  window.HVK = K;
})();
