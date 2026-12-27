/* うきわメモ 360°で見る高圧機器：描画と操作の共通エンジン（three.js r128 を使用）
   約束ごと
   ・電圧がかかっている導体＝橙色に光る／電流＝黄色い粒と矢じり（向きつき）／磁束＝青い破線／異常＝赤
   ・実機の配置を確かめられていない所は、画面上の帯に「模式」と出す（各モデルの banner）
   ・model.build(G, 状態, 'ext'|'int'|'op') が形を1回ぶん並べ、前回との差だけを描画へ反映する */
(function () {
  'use strict';
  var T = window.THREE;
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function len(a) { return Math.hypot(a[0], a[1], a[2]); }
  function norm(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  function r4(v) { return Math.round(v * 1e4) / 1e4; }
  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var k in attrs) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); } if (html !== undefined) e.innerHTML = html; return e; }

  /* ================= 形（頂点の並び） ================= */
  function Raw() { this.p = []; this.n = []; this.i = []; this.u = null; }
  Raw.prototype.v = function (p, n) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); return this.p.length / 3 - 1; };
  function toBG(raw) {
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(raw.p), 3));
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array(raw.n), 3));
    if (raw.u) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(raw.u), 2));
    g.setIndex(raw.p.length / 3 > 65535 ? new T.BufferAttribute(new Uint32Array(raw.i), 1) : new T.BufferAttribute(new Uint16Array(raw.i), 1));
    g.computeBoundingBox(); g.computeBoundingSphere(); g.raw = raw;
    return g;
  }
  /* 回転体：prof = [[半径, 高さ], …] 下から外側を通って上へ。折れ目が38°より急なら角を立てる */
  function lathe(prof, seg, flat, a0, a1) {
    var R = new Raw(), m = prof.length, sn = [], j, k; seg = seg || 32; a0 = a0 || 0; a1 = a1 === undefined ? Math.PI * 2 : a1;
    for (j = 0; j < m - 1; j++) { var dr = prof[j + 1][0] - prof[j][0], dy = prof[j + 1][1] - prof[j][1], l = Math.hypot(dr, dy) || 1; sn.push([dy / l, -dr / l]); }
    function vn(j, side) {
      var s = sn[j], o = side < 0 ? sn[j - 1] : sn[j + 1];
      if (!o || s[0] * o[0] + s[1] * o[1] < 0.79) return s;
      var x = s[0] + o[0], y = s[1] + o[1], l = Math.hypot(x, y) || 1; return [x / l, y / l];
    }
    for (j = 0; j < m - 1; j++) {
      var na = vn(j, -1), nb = vn(j, 1), A = prof[j], B = prof[j + 1];
      if (A[0] < 1e-6 && B[0] < 1e-6) continue;
      if (flat) {
        for (k = 0; k < seg; k++) {
          var t0 = a0 + (a1 - a0) * k / seg, t1 = a0 + (a1 - a0) * (k + 1) / seg, tm = (t0 + t1) / 2, c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1), n1 = [sn[j][0] * Math.cos(tm), sn[j][1], sn[j][0] * Math.sin(tm)];
          var q = [R.v([A[0] * c0, A[1], A[0] * s0], n1), R.v([A[0] * c1, A[1], A[0] * s1], n1), R.v([B[0] * c0, B[1], B[0] * s0], n1), R.v([B[0] * c1, B[1], B[0] * s1], n1)];
          R.i.push(q[0], q[2], q[1], q[1], q[2], q[3]);
        }
        continue;
      }
      var base = R.p.length / 3;
      for (k = 0; k <= seg; k++) {
        var t = a0 + (a1 - a0) * k / seg, c = Math.cos(t), s = Math.sin(t);
        R.v([A[0] * c, A[1], A[0] * s], [na[0] * c, na[1], na[0] * s]); R.v([B[0] * c, B[1], B[0] * s], [nb[0] * c, nb[1], nb[0] * s]);
      }
      for (k = 0; k < seg; k++) { var e = base + k * 2; if (A[0] > 1e-6) R.i.push(e, e + 1, e + 2); if (B[0] > 1e-6) R.i.push(e + 2, e + 1, e + 3); }
    }
    return R;
  }
  function cylProf(r, r2, L, open) {
    var h = L / 2, b = Math.min(r * 0.14, r2 * 0.14, L * 0.42), q = b * 0.3;
    if (open) return [[r, -h], [r2, h]];
    return [[0, -h], [r - b, -h], [r - q, -h + q], [r, -h + b], [r2, h - b], [r2 - q, h - q], [r2 - b, h], [0, h]];
  }
  /* 角の丸い箱 */
  function rbox(w, h, d, r, sg) {
    var R = new Raw(), n = sg * 2 + 1, half = 0.5 / n, b = [w / 2 - r, h / 2 - r, d / 2 - r];
    [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]].forEach(function (f) {
      var base = R.p.length / 3, i, j;
      for (j = 0; j <= n; j++) for (i = 0; i <= n; i++) {
        var p = [0, 0, 0]; p[f[0]] = i / n - 0.5; p[f[1]] = j / n - 0.5; p[f[2]] = f[3] * 0.5;
        var q = p.map(function (v) { return v - Math.sign(v) * half; }), nn = norm(q);
        R.v([b[0] * Math.sign(p[0]) + nn[0] * r, b[1] * Math.sign(p[1]) + nn[1] * r, b[2] * Math.sign(p[2]) + nn[2] * r], nn);
      }
      for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
        var a = base + j * (n + 1) + i, c = a + 1, e = a + n + 1, g = e + 1;
        if (f[3] > 0) R.i.push(a, c, e, c, g, e); else R.i.push(a, e, c, c, e, g);
      }
    });
    return R;
  }
  /* 線に沿った管。rf を渡すと太さを変えられる */
  function tube(pts, r, sides, closed, rf) {
    var R = new Raw(), n = pts.length, i, k, N = null; sides = sides || 8;
    if (n < 2) return R;
    function tan(i) { var a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)]; return norm(sub(b, a)); }
    var rings = closed ? n + 1 : n;
    for (i = 0; i < rings; i++) {
      var p = pts[i % n], t = tan(i % n);
      if (!N) N = norm(cross(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
      N = norm(sub(N, mul(t, dot(N, t))));
      var Bn = cross(t, N), rr = rf ? rf(i / (rings - 1)) * r : r;
      for (k = 0; k <= sides; k++) { var a = k / sides * Math.PI * 2, d = add(mul(N, Math.cos(a)), mul(Bn, Math.sin(a))); R.v(add(p, mul(d, rr)), d); }
    }
    for (i = 0; i < rings - 1; i++) for (k = 0; k < sides; k++) { var e = i * (sides + 1) + k, f = e + sides + 1; R.i.push(e, e + 1, f, e + 1, f + 1, f); }
    if (!closed) [0, rings - 1].forEach(function (ri) {
      var tt = mul(tan(ri), ri ? 1 : -1), c = R.v(pts[ri], tt), b = R.p.length / 3;
      for (k = 0; k <= sides; k++) { var s = (ri * (sides + 1) + k) * 3; R.v([R.p[s], R.p[s + 1], R.p[s + 2]], tt); }
      for (k = 0; k < sides; k++) { if (ri) R.i.push(c, b + k, b + k + 1); else R.i.push(c, b + k + 1, b + k); }
    });
    return R;
  }
  /* 板の切り抜き：外形 [[x,y]…]、穴は {c,r}（丸）か {b:[x,y,幅,高さ,角R]} か 点の並び */
  function rrect(P, x, y, w, h, r) {
    r = Math.min(r || 0, w / 2, h / 2); var l = x - w / 2, b = y - h / 2, R = x + w / 2, t = y + h / 2;
    P.moveTo(l + r, b); P.lineTo(R - r, b); if (r) P.absarc(R - r, b + r, r, -Math.PI / 2, 0, false); P.lineTo(R, t - r); if (r) P.absarc(R - r, t - r, r, 0, Math.PI / 2, false);
    P.lineTo(l + r, t); if (r) P.absarc(l + r, t - r, r, Math.PI / 2, Math.PI, false); P.lineTo(l, b + r); if (r) P.absarc(l + r, b + r, r, Math.PI, Math.PI * 1.5, false);
    return P;
  }
  function trace(P, o) {
    if (o.b) return rrect(P, o.b[0], o.b[1], o.b[2], o.b[3], o.b[4]);
    if (o.c) { P.absarc(o.c[0], o.c[1], o.r, 0, Math.PI * 2, false); return P; }
    o.forEach(function (p, i) { if (i) P.lineTo(p[0], p[1]); else P.moveTo(p[0], p[1]); }); return P;
  }
  function plate(out, holes, depth, bv) {
    var sh = trace(new T.Shape(), out); (holes || []).forEach(function (h) { sh.holes.push(trace(new T.Path(), h)); });
    bv = bv === undefined ? Math.min(depth * 0.2, 0.02) : bv;
    var g = new T.ExtrudeGeometry(sh, { depth: Math.max(1e-4, depth - 2 * bv), bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 1, curveSegments: 14 });
    g.translate(0, 0, -depth / 2 + bv);
    var R = new Raw(), P = g.attributes.position.array, N = g.attributes.normal.array;
    R.p = Array.prototype.slice.call(P); R.n = Array.prototype.slice.call(N); for (var i = 0; i < P.length / 3; i++) R.i.push(i);
    g.dispose(); return R;
  }
  function curve(pts, n, closed) {
    var out = [], m = pts.length, seg = closed ? m : m - 1;
    if (m < 2) return pts.slice();
    for (var i = 0; i < seg; i++) {
      var p0 = pts[closed ? (i - 1 + m) % m : Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[(i + 1) % m], p3 = pts[closed ? (i + 2) % m : Math.min(i + 2, m - 1)];
      for (var s = 0; s < n; s++) {
        var t = s / n, t2 = t * t, t3 = t2 * t, q = [];
        for (var d = 0; d < 3; d++) q.push(0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3));
        out.push(q);
      }
    }
    if (!closed) out.push(pts[m - 1]);
    return out;
  }
  function helixPts(r, L, turns, per) {
    var pts = [], n = Math.max(16, Math.round(turns * (per || 18)));
    for (var i = 0; i <= n; i++) { var t = i / n, a = t * turns * Math.PI * 2; pts.push([r * Math.cos(a), (t - 0.5) * L, r * Math.sin(a)]); }
    return pts;
  }
  /* 長さで等分した道すじ */
  function arc(path, closed) {
    var P = closed ? path.concat([path[0]]) : path, s = [0], i;
    for (i = 1; i < P.length; i++) s.push(s[i - 1] + len(sub(P[i], P[i - 1])));
    var L = s[s.length - 1] || 1;
    return { L: L, at: function (t) { t = clamp(t, 0, 1) * L; var lo = 0, hi = s.length - 1; while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (s[mid] <= t) lo = mid; else hi = mid; } var k = (t - s[lo]) / ((s[hi] - s[lo]) || 1), a = P[lo], b = P[hi]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; } };
  }

  /* ================= 形を並べる道具 G ================= */
  var GEO = {};                                              /* 使い回す形 */
  function geo(key, fn) { return GEO[key] || (GEO[key] = toBG(fn())); }
  var QX = [0, 0, -Math.SQRT1_2, Math.SQRT1_2], QZ = [Math.SQRT1_2, 0, 0, Math.SQRT1_2];
  function Builder(R, fixed) { this.items = []; this.flows = []; this.fluxes = []; this.R = R || 1; this.fixed = fixed || {}; this.top = T ? new T.Matrix4() : null; }
  var B = Builder.prototype, tq = T && new T.Quaternion(), tp = T && new T.Vector3(), ts = T && new T.Vector3(1, 1, 1), tm = T && new T.Matrix4();
  B.put = function (key, g, pos, q, col, m, own) {
    var mx = new T.Matrix4();
    if (q) tq.set(q[0], q[1], q[2], q[3]); else tq.set(0, 0, 0, 1);
    mx.compose(tp.set(pos[0], pos[1], pos[2]), tq, ts.set(1, 1, 1)).premultiply(this.top);
    this.items.push({ key: key, g: g, mx: mx, c: col, m: m || {}, own: own }); return this;
  };
  /* 中を (x,y,z) へ動かし、o.rx/ry/rz（ラジアン）で回して並べる */
  B.at = function (x, y, z, fn, o) {
    var old = this.top; o = o || {};
    tq.setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, o.order || 'XYZ')); var s = o.s || 1;
    this.top = old.clone().multiply(tm.compose(tp.set(x, y, z), tq, ts.set(s, s, s))); fn(this); this.top = old; return this;
  };
  /* a から b の向きを y 軸にして並べる（原点は a） */
  B.along = function (a, b, fn) {
    var d = sub(b, a), L = len(d) || 1, old = this.top, q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(d[0] / L, d[1] / L, d[2] / L));
    this.top = old.clone().multiply(new T.Matrix4().compose(new T.Vector3(a[0], a[1], a[2]), q, new T.Vector3(1, 1, 1))); fn(this, L); this.top = old; return this;
  };
  /* 名前を書いた箱（場面の説明用） */
  B.tagbox = function (w, h, d, x, y, z, lines, part, col, o) {
    o = o || {}; this.box(w, h, d, x, y, z, col || 0xdfe6ea, { part: part, mat: 'paint' }, Math.min(w, h, d) * 0.12);
    var ry = o.ry || 0; return this.decal(w * 0.9, h * 0.8, x + Math.sin(ry) * (d / 2 + 0.002 * this.R), y, z + (Math.cos(ry) || 0) * (d / 2 + 0.002 * this.R), { lines: lines, fg: o.fg || '#1a2a3a', px: 130, fs: o.fs || 0.7 }, { part: part }, { ry: ry });
  };
  /* 動かない部分を部品・材質ごとに1つへまとめる（key が同じなら前回の形を使う） */
  B.fix = function (key, fn) {
    var c = this.fixed[key], self = this;
    if (!c) {
      var g = new Builder(this.R, this.fixed), by = {}; g.q = this.q; fn(g); c = this.fixed[key] = [];
      g.items.forEach(function (it) {
        if (it.make) it.g = it.make();
        if (it.m.decal) { c.push({ g: it.g, c: it.c, m: it.m, mx: it.mx, key: it.key }); return; }
        var k = it.c + '|' + JSON.stringify(it.m), b = by[k]; if (!b) { b = by[k] = { raw: new Raw(), c: it.c, m: it.m }; }
        var r = it.g.raw, off = b.raw.p.length / 3, e = it.mx.elements, i;
        for (i = 0; i < r.p.length; i += 3) {
          var x = r.p[i], y = r.p[i + 1], z = r.p[i + 2], a = r.n[i], d = r.n[i + 1], f = r.n[i + 2];
          b.raw.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
          b.raw.n.push(e[0] * a + e[4] * d + e[8] * f, e[1] * a + e[5] * d + e[9] * f, e[2] * a + e[6] * d + e[10] * f);
        }
        for (i = 0; i < r.i.length; i++) b.raw.i.push(r.i[i] + off);
      });
      Object.keys(by).forEach(function (k, i) { c.push({ g: toBG(by[k].raw), c: by[k].c, m: by[k].m, key: 'F' + key + '#' + i }); });
    }
    c.forEach(function (e) { self.items.push({ key: e.key, g: e.g, mx: e.mx ? self.top.clone().multiply(e.mx) : self.top.clone(), c: e.c, m: e.m }); });
    return this;
  };
  /* ほかの機器のモデルを、1つの部品としてまるごと並べる（キュービクル全体の図で使う）。外から見える形だけを取り込む */
  B.embed = function (key, model, part, st, x, y, z, o) {
    var self = this, k0 = 'E' + key, c = this.fixed[k0];
    if (!c) {
      var S0 = Object.assign({}, JSON.parse(JSON.stringify(model.initial || {})), st || {}), bb = new T.Box3(), pass = function (R) { var g = new Builder(R, {}); g.q = o && o.q || 0; model.build(g, S0, o && o.mode || 'ext'); return g.items.filter(function (it) { return it.m.layer !== 'int' && !(it.m.modes && it.m.modes.indexOf('ext') < 0) && !(o && o.skip && o.skip.indexOf(it.m.part) >= 0) && !(o && o.only && o.only.indexOf(it.m.part) < 0); }); };
      pass(1).forEach(function (it) { var g = it.g || it.make(); bb.union(g.boundingBox.clone().applyMatrix4(it.mx)); }); var R1 = bb.getSize(new T.Vector3()).length() / 2; c = [];
      var by = {}; pass(R1 * (o && o.lod || 1)).forEach(function (it) {
        var m = { part: part, mat: matName(it) }; if (o && o.cond) m.cond = o.cond; if (o && o.lay) m.layer = o.lay; if (it.m.alpha) m.alpha = it.m.alpha; if (it.m.ds) m.ds = true; if (it.m.emit) m.emit = it.m.emit; if (it.m.decal) { m = Object.assign({}, it.m, { part: part }); delete m.layer; if (o && o.lay) m.layer = o.lay; } var g = it.g || it.make();
        if (it.m.decal) { c.push({ g: g, c: it.c, m: m, mx: it.mx, key: k0 + it.key }); return; }
        var k = it.c + '|' + JSON.stringify(m), b = by[k] || (by[k] = { raw: new Raw(), c: it.c, m: m }), P = g.attributes.position, N = g.attributes.normal, I = g.index, off = b.raw.p.length / 3, v = new T.Vector3(), n3 = new T.Matrix3().getNormalMatrix(it.mx), i;
        for (i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(it.mx); b.raw.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); b.raw.n.push(v.x, v.y, v.z); }
        if (I) for (i = 0; i < I.count; i++) b.raw.i.push(I.getX(i) + off); else for (i = 0; i < P.count; i++) b.raw.i.push(i + off);
      });
      Object.keys(by).forEach(function (k, i) { c.push({ g: toBG(by[k].raw), c: by[k].c, m: by[k].m, key: k0 + '#' + i }); }); this.fixed[k0] = c; c.bb = bb;
    }
    o = o || {}; var q = c.bb.getCenter(new T.Vector3()), s = o.s || 1;
    /* 底の中心を (x,y,z) に合わせて置く（raw なら、もとの原点を合わせる） */
    this.at(x, y, z, function () { self.at(o.raw ? 0 : -q.x, o.raw ? 0 : -c.bb.min.y, o.raw ? 0 : -q.z, function () { c.forEach(function (e) { self.items.push({ key: e.key, g: e.g, mx: e.mx ? self.top.clone().multiply(e.mx) : self.top.clone(), c: e.c, m: e.m }); }); }); }, { s: s, ry: o.ry, rx: o.rx, rz: o.rz }); return this;
  };
  B.box = function (w, h, d, x, y, z, col, m, r) {
    var mn = Math.min(w, h, d); r = Math.min(mn * 0.49, r === undefined ? Math.min(mn * 0.16, this.R * 0.02) : r);
    if (this.q && mn < this.R * 0.03) r = 1e-4; var sg = r > this.R * 0.03 && !this.q ? 3 : 1, k = 'B' + [w, h, d, r].map(r4) + ',' + sg;
    return this.put(k, geo(k, function () { return rbox(w, h, d, r, sg); }), [x, y, z], null, col, m);
  };
  /* 板厚 t の空洞の箱（切り開くと板の断面が見える） */
  B.can = function (w, h, d, t, x, y, z, col, m, r) {
    r = r === undefined ? Math.min(w, h, d) * 0.04 : r; var k = 'K' + [w, h, d, t, r].map(r4);
    return this.put(k, geo(k, function () { var A = rbox(w, h, d, r, 2), C = rbox(w - 2 * t, h - 2 * t, d - 2 * t, Math.max(1e-3, r - t * 0.5), 2), o = A.p.length / 3, i; A.p = A.p.concat(C.p); A.n = A.n.concat(C.n.map(function (v) { return -v; })); for (i = 0; i < C.i.length; i += 3) A.i.push(C.i[i] + o, C.i[i + 2] + o, C.i[i + 1] + o); return A; }), [x, y, z], null, col, m);
  };
  B.cyl = function (r, L, x, y, z, col, axis, m, o) {
    o = o || {}; var r2 = o.r2 === undefined ? r : o.r2, hex = o.seg && o.seg <= 6, seg = hex ? o.seg : r > this.R * 0.12 ? 44 : r > this.R * 0.03 ? 28 : 16; if (this.q && !hex) seg = Math.max(8, Math.round(seg * this.q));
    var k = 'C' + [r, r2, L].map(r4) + ',' + seg + (o.open ? 'o' : '') + (hex ? 'h' : '');
    return this.put(k, geo(k, function () { return lathe(cylProf(r, r2, L, o.open), seg, hex); }), [x, y, z], axis === 'x' ? QX : axis === 'z' ? QZ : null, col, m);
  };
  /* 回転体（軸は y。o.axis で x/z へ） */
  B.lathe = function (prof, x, y, z, col, m, o) {
    o = o || {}; var seg = this.q ? Math.max(o.seg <= 8 ? o.seg : 9, Math.round((o.seg || 40) * this.q)) : o.seg || 40, k = 'L' + prof.map(function (p) { return r4(p[0]) + ' ' + r4(p[1]); }).join() + ',' + seg + (o.a0 !== undefined ? '/' + r4(o.a0) + '/' + r4(o.a1) : '');
    if (o.dyn) { var n = this.items.length; this.put(k, null, [x, y, z], o.axis === 'x' ? QX : o.axis === 'z' ? QZ : null, col, m, true); this.items[n].make = function () { return toBG(lathe(prof, seg, o.flat)); }; return this; }
    return this.put(k, geo(k, function () { return lathe(prof, seg, o.flat, o.a0, o.a1); }), [x, y, z], o.axis === 'x' ? QX : o.axis === 'z' ? QZ : null, col, m);
  };
  /* ひだ付きのがいし：芯の半径 r、ひだの半径 R、長さ L（中心基準）、ひだ n 枚 */
  B.ins = function (r, R, L, n, x, y, z, col, m, o) {
    o = o || {}; var p = [[0, -L / 2], [r * 0.96, -L / 2], [r, -L / 2 + r * 0.05]], pit = L * (o.span || 0.92) / n, y0 = -L / 2 + L * (1 - (o.span || 0.92)) / 2, tp = o.tip || pit * 0.16, R2 = o.r2 || R;
    for (var i = 0; i < n; i++) {
      var b = y0 + pit * (i + 0.3), q = R + (R2 - R) * (n > 1 ? i / (n - 1) : 0); if (o.alt && i % 2) q = r + (q - r) * o.alt;
      p.push([r, b - pit * 0.1], [r + (q - r) * 0.25, b], [q - tp, b + pit * 0.02], [q - tp * 0.25, b + tp * 0.4], [q, b + tp], [q - tp * 0.3, b + tp * 1.7], [q - tp, b + tp * 2.1], [r + (q - r) * 0.35, b + pit * 0.42], [r, b + pit * 0.55]);
    }
    p.push([r, L / 2 - r * 0.05], [r * 0.96, L / 2], [0, L / 2]);
    if (o.bore) { p[0] = [o.bore, -L / 2]; p[p.length - 1] = [o.bore, L / 2]; p.push([o.bore, -L / 2]); }
    return this.lathe(p, x, y, z, col, m, { axis: o.axis, seg: o.seg || 40 });
  };
  /* 2点を結ぶ棒。sides 4 は角棒 */
  B.rod = function (a, b, r, col, m, sides, r2) {
    var d = sub(b, a), L = len(d); if (L < 1e-5) return this;
    var q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(d[0] / L, d[1] / L, d[2] / L)), c = mul(add(a, b), 0.5), k, st = this.R * 0.01, Lq = Math.max(st, Math.round(L / st) * st), mx = new T.Matrix4().compose(new T.Vector3(c[0], c[1], c[2]), q, new T.Vector3(1, L / Lq, 1)).premultiply(this.top), g;
    if (sides === 4) { k = 'B' + [r * 1.5, Lq, r * 1.5, r * 0.2].map(r4) + ',1'; g = geo(k, function () { return rbox(r * 1.5, Lq, r * 1.5, r * 0.2, 1); }); }
    else { var seg = this.q ? 8 : r > this.R * 0.05 ? 28 : 14; r2 = r2 === undefined ? r : r2; k = 'C' + [r, r2, Lq].map(r4) + ',' + seg; g = geo(k, function () { return lathe(cylProf(r, r2, Lq), seg); }); }
    this.items.push({ key: k, g: g, mx: mx, c: col, m: m || {} }); return this;
  };
  B.plate = function (out, holes, depth, x, y, z, col, m, o) {
    o = o || {}; var k = 'P' + JSON.stringify([out, holes, r4(depth), o.bv]);
    return this.put(k, geo(k, function () { return plate(out, holes, depth, o.bv); }), [x, y, z], o.axis === 'x' ? [0, Math.SQRT1_2, 0, Math.SQRT1_2] : o.axis === 'y' ? [-Math.SQRT1_2, 0, 0, Math.SQRT1_2] : null, col, m);
  };
  B.bolt = function (r, h, x, y, z, axis, m, col) {              /* 六角ボルトの頭＋座金 */
    var s = axis === '-x' || axis === '-y' || axis === '-z' ? -1 : 1, ax = axis.replace('-', ''), v = ax === 'x' ? [1, 0, 0] : ax === 'y' ? [0, 1, 0] : [0, 0, 1], c = col || 0xb8bcc0; if (this.q) return this.cyl(r * 1.2, h, x + v[0] * s * h * 0.5, y + v[1] * s * h * 0.5, z + v[2] * s * h * 0.5, c, ax, m, { seg: 6 });
    this.cyl(r * 1.5, h * 0.25, x + v[0] * s * h * 0.12, y + v[1] * s * h * 0.12, z + v[2] * s * h * 0.12, c, ax, m);
    return this.cyl(r, h * 0.75, x + v[0] * s * h * 0.6, y + v[1] * s * h * 0.6, z + v[2] * s * h * 0.6, c, ax, m, { seg: 6 });
  };
  /* 太さ r の管（線は直線のまま、o.smooth で曲線） */
  B.tube = function (pts, r, col, m, o) {
    o = o || {}; var self = this, p = o.smooth === false ? pts : curve(pts, this.q ? 4 : o.n || 8, !!o.closed), sd = this.q ? Math.max(5, Math.round((o.sides || 8) * 0.6)) : o.sides || 8; p = p.map(function (q) { return self.pt(q); });
    var k = 'T' + r4(r) + (o.closed ? 'c' : '') + (this.q ? 'q' + sd : o.sides || '') + ';' + p.map(function (q) { return (q[0] * 1e3 | 0) + ',' + (q[1] * 1e3 | 0) + ',' + (q[2] * 1e3 | 0); }).join(' ');
    this.items.push({ key: k, make: function () { return toBG(tube(p, r, sd, o.closed, o.rf)); }, mx: new T.Matrix4(), c: col, m: m || {}, own: true, wire: true, ctr: p[p.length >> 1] });
    return this;
  };
  B.pt = function (q) { tp.set(q[0], q[1], q[2]).applyMatrix4(this.top); return [tp.x, tp.y, tp.z]; };
  /* 電線：w は見た目の太さ（1〜6） */
  B.wire = function (pts, col, w, m, smooth) { if (NAME[col] === 'arc') w *= 0.5; return this.tube(pts, Math.max(1.2, w) * this.R * 0.0036, col, m, { smooth: smooth, sides: w > 4 ? 10 : 7 }); };
  /* ばね：2点の間。端の座も描く */
  B.spring = function (a, b, r, turns, wr, col, m) {
    var d = sub(b, a), L = len(d), u = mul(d, 1 / (L || 1)), t = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], p = norm(cross(u, t)), q = cross(u, p), n = Math.round(turns * (this.q ? 8 : 16)), pts = [];
    for (var i = 0; i <= n; i++) { var k = i / n, e = clamp((k * turns - 0.8) / (turns - 1.6), 0, 1), an = k * turns * Math.PI * 2, s = wr + (L - 2 * wr) * e; pts.push(add(add(add(a, mul(u, s)), mul(p, Math.cos(an) * r)), mul(q, Math.sin(an) * r))); }
    return this.tube(pts, wr, col, m, { smooth: false, sides: 7 });
  };
  B.helix = function (c, axis, r, L, turns, col, w, m) {
    var self = this, pts = helixPts(r, L, turns).map(function (q) { return axis === 'x' ? [c[0] + q[1], c[1] + q[0], c[2] + q[2]] : axis === 'z' ? [c[0] + q[0], c[1] + q[2], c[2] + q[1]] : [c[0] + q[0], c[1] + q[1], c[2] + q[2]]; });
    return self.tube(pts, Math.max(1.4, w) * this.R * 0.0036, col, m, { smooth: false, sides: 6 });
  };
  B.poly = function (pts, col, m) {
    var self = this, P = pts.map(function (q) { return self.pt(q); }), k = 'Y' + P.map(function (q) { return q.map(r4).join(); }).join(' ');
    this.items.push({ key: k, make: function () { var R = new Raw(), n = norm(cross(sub(P[1], P[0]), sub(P[2], P[0]))); [1, -1].forEach(function (s) { var b = P.map(function (q) { return R.v(q, mul(n, s)); }); for (var i = 1; i < b.length - 1; i++) if (s > 0) R.i.push(b[0], b[i], b[i + 1]); else R.i.push(b[0], b[i + 1], b[i]); }); return toBG(R); }, mx: new T.Matrix4(), c: col, m: m || {}, own: true, ctr: P[0] });
    return this;
  };
  /* 文字や銘板：中心 (x,y,z)、向きは o.ry / o.rx。d = {t|lines, bg, fg, fs, border, r, draw} */
  B.decal = function (w, h, x, y, z, d, m, o) {
    o = o || {}; var k = 'D' + r4(w) + ',' + r4(h), mm = Object.assign({}, m, { decal: d.id || JSON.stringify(d), dd: d, da: w / h }), self = this;
    return this.at(x, y, z, function () { self.put(k, geo(k, function () { var R = new Raw(), a = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]; a.forEach(function (q) { R.v([q[0], q[1], 0], [0, 0, 1]); }); R.i = [0, 1, 2, 0, 2, 3]; R.u = [0, 0, 1, 0, 1, 1, 0, 1]; return R; }), [0, 0, 0], null, 0xffffff, mm); }, { rx: o.rx, ry: o.ry, rz: o.rz });
  };
  /* 電流の粒：pts は流れる向きに並べる */
  B.flow = function (pts, o) { o = o || {}; var self = this, p = curve(pts.map(function (q) { return self.pt(q); }), 6, !!o.closed); this.flows.push({ a: arc(p, o.closed), n: o.n, sp: o.speed || 0.5, bad: o.col === 'bad', ac: !!o.ac, m: o.m || {} }); return this; };
  B.flux = function (pts, o) { o = o || {}; var self = this, p = curve(pts.map(function (q) { return self.pt(q); }), 6, !o.open); this.fluxes.push({ p: p, open: !!o.open, a: arc(p, !o.open), sp: o.speed || 0.6, w: o.w || 2.2, rev: o.rev, m: o.m || {} }); return this; };

  /* ================= 材質 ================= */
  var TABLE = {
    cu: 'c9874a b07a3a b8743f', coil: '9c6b3c 8a5a2a 7a4a24', silver: 'c9cacc b8b8b4 a9adb1 b8bcc0 9aa1a7 d9d4c7 a9abad dedede 8e8e8a',
    steel: '8c939a 9aa0a4 8d9296 7f8a90 6f7479 55595e 7c8186 6f757a 7a7a76 9a9a96 6f777c b4b9bd 7c8a96 555555 9aa2a8',
    ceramic: 'e9e9e4 f2f0ea e8e4da e2e2de 8d8f8a 6d7f8c 7e8b92 6f7c84', epoxy: '8a4b2e 7a4027 8a6e4e 7a5a3a 8a6a4c 2a2c30 3f4a52 55626b 5a6670',
    rubber: '2c2c2a 3a3a38 1f1f1d 1f2326 23272b', core: '5e6266 7d8085', paper: 'd8c9a3 d9c9a3 e9dfc8 e9d9a8 d9d3c6', zinc: 'd9a227', arc: 'b38cff'
  }, NAME = {};
  Object.keys(TABLE).forEach(function (k) { TABLE[k].split(' ').forEach(function (h) { NAME[parseInt(h, 16)] = k; }); });
  /* [金属らしさ, 粗さ, 映り込み, 明るさの倍率] */
  var PBR = { cu: [1, 0.3, 1.25, 1.45], coil: [0.75, 0.42, 1, 1.15], silver: [1, 0.3, 1.15, 1.15], steel: [0.85, 0.44, 1, 1.25], paint: [0.05, 0.46, 0.9, 1], ceramic: [0, 0.14, 1.15, 1], epoxy: [0, 0.3, 1, 1], plastic: [0, 0.5, 0.8, 1], rubber: [0, 0.68, 0.7, 1.1], cable: [0, 0.48, 0.8, 1], core: [0.55, 0.55, 0.9, 1.15], paper: [0, 0.88, 0.6, 1], zinc: [0.7, 0.36, 1, 1.1], glass: [0, 0.05, 1.4, 1], oil: [0, 0.1, 1, 1] };
  function matName(it) {
    if (it.m.mat) return it.m.mat;
    var n = NAME[it.c];
    if (it.wire) return n === 'arc' ? 'arc' : n === 'cu' || n === 'coil' || n === 'silver' || n === 'steel' ? n : 'cable';
    if (it.m.shell && (n === 'steel' || n === 'silver')) return 'paint';
    return n || 'plastic';
  }
  var SHELL_F = '#ifdef HV_XRAY\nfloat hvF=pow(1.-abs(dot(normalize(vViewPosition),normal)),1.8);gl_FragColor.a=clamp(hvA+hvF*hvE,0.,.92);\n#endif\n#ifdef HV_CAP\nif(!gl_FrontFacing){float hvH=mod(gl_FragCoord.x+gl_FragCoord.y,hvP);gl_FragColor=vec4(mix(hvC,hvC*.62,step(hvP*.72,hvH)),1.);}\n#endif\n#include <tonemapping_fragment>';
  /* 重なりの奥行きだけ手前へずらす（見える位置は変わらない） */
  var BIAS_V = '#include <project_vertex>\nfloat hvK=1.-hvB/max(.001,-mvPosition.z);vec4 hvQ=projectionMatrix*vec4(mvPosition.xyz*hvK,1.);gl_Position.z=hvQ.z/hvQ.w*gl_Position.w;';
  function decalTexture(d, asp) {
    var h = d.px || 160, w = Math.round(h * asp); if (w > 1024) { h = Math.round(h * 1024 / w); w = 1024; }
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var c = cv.getContext('2d'), F = '"Hiragino Sans","Noto Sans JP","Yu Gothic",system-ui,sans-serif';
    if (d.bg) { c.fillStyle = d.bg; c.fillRect(0, 0, w, h); }
    if (d.border) { c.strokeStyle = d.border; c.lineWidth = h * 0.05; c.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1); }
    if (d.draw) d.draw(c, w, h, F);
    var L = d.lines || (d.t !== undefined ? [d.t] : []), fs = (d.fs || 0.62) * h / Math.max(1, L.length * 0.92);
    c.textAlign = d.al || 'center'; c.textBaseline = 'middle'; c.fillStyle = d.fg || '#111';
    L.forEach(function (t, i) { var f = fs; c.font = (d.b === 0 ? '500 ' : '800 ') + f + 'px ' + F; var tw = c.measureText(t).width; if (tw > w * 0.92) { f *= w * 0.92 / tw; c.font = (d.b === 0 ? '500 ' : '800 ') + f + 'px ' + F; } c.fillText(t, d.al === 'left' ? h * 0.12 : w / 2, h * (i + 0.5) / L.length + h * 0.02); });
    var t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  }
  function Mats(plane) {
    var pool = {}, self = this; this.arcs = []; this.dark = false;
    this.arcTheme = function () { self.arcs.forEach(function (M) { M.color.set(self.dark ? 0xd9ccff : 0x6a35ff); M.color.convertSRGBToLinear(); if (self.dark) M.color.multiplyScalar(2.2); M.blending = self.dark ? T.AdditiveBlending : T.NormalBlending; M.needsUpdate = true; }); }; this.un = { hvB: { value: 0.1 }, hvP: { value: 11 } };
    function lin(c, k) { var o = new T.Color(c); o.convertSRGBToLinear(); if (k) o.multiplyScalar(k); return o; }
    function patch(m, tag, defs, un, vert) {
      m.defines = Object.assign(m.defines || {}, defs || {});
      m.onBeforeCompile = function (s) {
        Object.assign(s.uniforms, un || {});
        var decl = Object.keys(un || {}).map(function (k) { return 'uniform ' + (un[k].value && un[k].value.isColor ? 'vec3 ' : 'float ') + k + ';\n'; }).join('');
        s.fragmentShader = decl + s.fragmentShader.replace('#include <tonemapping_fragment>', SHELL_F);
        if (vert) s.vertexShader = decl + s.vertexShader.replace('#include <project_vertex>', BIAS_V);
        if (defs && defs.HV_LAM) {
          s.vertexShader = 'varying vec3 hvL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nhvL=position;');
          s.fragmentShader = 'varying vec3 hvL;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat hvS=fract(' + (defs.HV_LAM === 1 ? 'hvL.x' : defs.HV_LAM === 2 ? 'hvL.y' : 'hvL.z') + '*hvN),hvW=fwidth(' + (defs.HV_LAM === 1 ? 'hvL.x' : defs.HV_LAM === 2 ? 'hvL.y' : 'hvL.z') + '*hvN);diffuseColor.rgb*=1.-.42*smoothstep(.62,.72,hvS)*(1.-smoothstep(.25,.7,hvW));');
        }
      };
      m.customProgramCacheKey = function () { return 'hv' + tag; };
      return m;
    }
    /* how: solid | xray | cut | ghost */
    this.get = function (it, how, tint, lam) {
      var n = matName(it), m = it.m, key = n + it.c + how + (m.alpha || '') + (how === 'xray' ? m.shellAlpha || '' : '') + (tint ? tint.c + '/' + tint.k : '') + (m.decal || '') + (m.emit || '') + (m.solid ? 's' : '') + (m.ds ? 'd' : ''), M = pool[key];
      if (M) return M;
      if (n === 'arc') { M = new T.MeshBasicMaterial({ color: lin(0xffffff), transparent: true, opacity: 0.95, depthWrite: false }); patch(M, 'arc', null, { hvB: self.un.hvB }, true); M.toneMapped = false; self.arcs.push(M); self.arcTheme(); return pool[key] = M; }
      if (n === 'glow') { M = new T.MeshBasicMaterial({ color: lin(it.c, m.emit || 1.6) }); return pool[key] = M; }
      if (m.decal) { M = new T.MeshStandardMaterial({ map: decalTexture(m.dd, m.da), roughness: 0.6, metalness: 0, envMapIntensity: 0.6, transparent: !m.dd.bg, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); if (how === 'cut') M.clippingPlanes = [plane]; if (m.dd.glow) { M.emissive = new T.Color(1, 1, 1); M.emissiveMap = M.map; M.emissiveIntensity = m.dd.glow; } return pool[key] = M; }
      var P = PBR[n] || PBR.plastic, c = lin(it.c, P[3]);
      M = new T.MeshStandardMaterial({ color: c, metalness: P[0], roughness: P[1], envMapIntensity: P[2], side: m.ds ? T.DoubleSide : T.FrontSide });
      if (tint) { var volt = tint.c[0] === 240 && tint.c[1] === 153, tc = lin(volt ? 0xff7426 : (tint.c[0] << 16) | (tint.c[1] << 8) | tint.c[2]); M.color.lerp(tc, tint.k * (volt ? 0.85 : 1)); M.emissive.copy(tc).multiplyScalar(tint.k * 0.5); M.metalness *= 1 - tint.k * 0.6; }
      if (m.emit) { M.emissive.copy(lin(it.c)); M.emissiveIntensity = m.emit; }
      var defs = {}, un = {}, tag = '', vb = false;
      if (n === 'core' || lam) { defs.HV_LAM = m.lam === 'x' ? 1 : m.lam === 'y' ? 2 : 3; un.hvN = { value: m.lamN || self.lamN || 30 }; tag += 'L' + defs.HV_LAM; }
      if (how === 'xray') { M.transparent = true; M.depthWrite = false; defs.HV_XRAY = 1; un.hvA = { value: (m.shellAlpha || 0.12) * 0.55 }; un.hvE = { value: 0.5 }; tag += 'X'; M.side = T.FrontSide; }
      else if (how === 'cut') { if (m.shell) M.side = T.DoubleSide; M.clippingPlanes = [plane]; if (m.solid) { defs.HV_CAP = 1; un.hvC = { value: lin(it.c).lerp(new T.Color(1, 1, 1), 0.28) }; un.hvP = self.un.hvP; tag += 'C'; } }
      else if (m.alpha) { M.transparent = true; M.opacity = m.alpha; M.depthWrite = false; }
      patch(M, tag || 'n', defs, un, vb);
      return pool[key] = M;
    };
    this.over = patch(new T.MeshBasicMaterial({ color: 0x12b5c6, transparent: true, opacity: 0.24, depthTest: false, depthWrite: false }), 'ov');
    this.line = new T.MeshBasicMaterial({ color: 0x12c5d6, side: T.BackSide, transparent: true, opacity: 0.95 });
    this.line.onBeforeCompile = function (s) { s.uniforms.hvO = self.outline; s.vertexShader = 'uniform vec2 hvO;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec3 hvN3=normalize(normalMatrix*normal);gl_Position.xy+=normalize(hvN3.xy+vec2(1e-5))*hvO*gl_Position.w;'); };
    this.outline = { value: new T.Vector2(0.005, 0.005) };
    this.dot = patch(new T.MeshStandardMaterial({ color: lin(0xffc02a), emissive: lin(0xffa800), emissiveIntensity: 0.75, roughness: 0.35 }), 'dot', null, { hvB: self.un.hvB }, true);
    this.bad = patch(new T.MeshStandardMaterial({ color: lin(0xff4a3a), emissive: lin(0xff2a1a), emissiveIntensity: 0.9, roughness: 0.35 }), 'dot', null, { hvB: self.un.hvB }, true);
    this.flux = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { hvB: self.un.hvB, t: { value: 0 }, c: { value: new T.Color(0x2f7fe8) } }, vertexShader: 'attribute float s;uniform float hvB;varying float vS;void main(){vS=s;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;float k=1.-hvB/max(.001,-mvPosition.z);vec4 q=projectionMatrix*vec4(mvPosition.xyz*k,1.);gl_Position.z=q.z/q.w*gl_Position.w;}', fragmentShader: 'uniform float t;uniform vec3 c;varying float vS;void main(){float f=fract(vS-t);if(f>.58)discard;gl_FragColor=vec4(c,.95);}' });
    this.cone = patch(new T.MeshStandardMaterial({ color: lin(0x3a8cff), emissive: lin(0x2f6fd0), emissiveIntensity: 0.6, roughness: 0.4 }), 'dot', null, { hvB: self.un.hvB }, true);
  }
  /* 映り込み用の撮影スタジオ */
  function studioEnv(renderer, dark) {
    var s = new T.Scene(), g = new T.BoxGeometry(1, 1, 1);
    function p(x, y, z, w, h, d, v, c) { var m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(c || 0xffffff).multiplyScalar(v) })); m.position.set(x, y, z); m.scale.set(w, h, d); s.add(m); }
    var room = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(dark ? 0x1b2636 : 0xb9c4ce).multiplyScalar(dark ? 0.55 : 0.62), side: T.BackSide })); room.scale.set(20, 12, 20); s.add(room);
    p(0, -5.8, 0, 20, 0.1, 20, dark ? 0.12 : 0.55, dark ? 0x223044 : 0xc9cfd4);
    p(0, 5.7, 1, 9, 0.1, 6, dark ? 7 : 6.5); p(-9.6, 1.5, 2, 0.1, 6, 5, dark ? 4.5 : 3.6, 0xdcebff); p(9.6, 0.5, -1, 0.1, 7, 3, dark ? 3.4 : 2.6, 0xfff0de);
    p(3, 1.5, 9.6, 5, 5, 0.1, dark ? 1.4 : 1.7); p(-4, 0, -9.6, 2, 8, 0.1, 2.4, 0xeaf3ff); p(5, 3, -9.6, 3, 2, 0.1, 2);
    var pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.035); pm.dispose(); return rt.texture;
  }
  /* ================= 注目の表現 =================
     まわりを薄くし、選んだ部品だけを手前に描き直して、縁を光らせる。くぼみの影（AO）もここで重ねる */
  var FS_V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  function Focus(renderer, scene, cam, mats, plane) {
    var fsc = new T.Scene(), fcam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneBufferGeometry(2, 2)), rtM = null, rtN = null, rtA = null, rtB = null, W = 1, H = 1, D = 1, aoKey = '', self = this;
    quad.frustumCulled = false; fsc.add(quad); this.ao = true;
    function mat(frag, un, bl) { return new T.ShaderMaterial(Object.assign({ vertexShader: FS_V, fragmentShader: frag, uniforms: un, depthTest: false, depthWrite: false, transparent: true, blending: T.NoBlending }, bl || {})); }
    function full(m, rt) { quad.material = m; renderer.setRenderTarget(rt || null); renderer.render(fsc, fcam); }
    var fade = mat('uniform float a;void main(){gl_FragColor=vec4(0.,0.,0.,a);}', { a: { value: 0 } }, { blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
    var glow = mat('uniform sampler2D t;uniform vec2 px;uniform float k,sw,gl;uniform vec3 c,c2;uniform vec4 bb;varying vec2 u;void main(){float m=texture2D(t,u).r,a=0.,g=0.,e=0.;' +
      'for(int i=0;i<16;i++){float q=float(i)*.3926991;vec2 d=vec2(cos(q),sin(q))*px;a=max(a,texture2D(t,u+d*2.3).r);e+=texture2D(t,u-d*2.).r;g+=texture2D(t,u+d*6.).r*.5+texture2D(t,u+d*12.).r*.32+texture2D(t,u+d*20.).r*.18;}' +
      'g/=16.;e=1.-e/16.;float li=a*(1.-m),x=dot((u-bb.xy)/max(bb.zw,vec2(1e-3)),vec2(.5))-sw,s=exp(-x*x*150.)*m;' +
      'float al=clamp(li*.98+g*(1.-m)*gl+m*e*.3+s*.34,0.,1.)*k;vec3 cc=mix(c,c2,clamp(s*1.6+m*e*.4,0.,.9));gl_FragColor=vec4(cc*al,al);}',
      { t: { value: null }, px: { value: new T.Vector2() }, k: { value: 1 }, sw: { value: -1 }, gl: { value: 0.7 }, c: { value: new T.Color() }, c2: { value: new T.Color(1, 1, 1) }, bb: { value: new T.Vector4(0, 0, 1, 1) } }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
    var aoM = mat('uniform sampler2D n,d;uniform mat4 pi;uniform float rad,f,asp,st;varying vec2 u;vec3 P(vec2 q){vec4 p=pi*vec4(q*2.-1.,texture2D(d,q).r*2.-1.,1.);return p.xyz/p.w;}' +
      'void main(){if(texture2D(d,u).r>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=P(u),nn=normalize(texture2D(n,u).xyz*2.-1.);float an=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.2832,pr=min(rad*f/max(.001,-p.z),.22),s=0.;' +
      'for(int i=0;i<14;i++){float a=(float(i)+.5)/14.,th=an+a*21.;vec3 v=(P(u+vec2(cos(th)/asp,sin(th))*a*pr)-p)/rad;float vv=dot(v,v),q=max(1.-vv,0.);s+=q*q*q*max((dot(v,nn)-.03)/(vv+.02),0.);}' +
      'gl_FragColor=vec4(vec3(clamp(1.-s/14.*st,0.,1.)),1.);}', { n: { value: null }, d: { value: null }, pi: { value: new T.Matrix4() }, rad: { value: 1 }, f: { value: 1 }, asp: { value: 1 }, st: { value: 2.5 } });
    var blur = mat('uniform sampler2D t,d;uniform vec2 px;uniform float nr,fr;varying vec2 u;float Z(vec2 q){float z=texture2D(d,q).r*2.-1.;return 2.*nr*fr/(fr+nr-z*(fr-nr));}' +
      'void main(){float z=Z(u),s=texture2D(t,u).r,w=1.;for(int i=1;i<5;i++){vec2 o=px*float(i);float k=exp(-float(i*i)*.09);vec2 a=u+o,b=u-o;float wa=k*step(abs(Z(a)-z),z*.012),wb=k*step(abs(Z(b)-z),z*.012);s+=texture2D(t,a).r*wa+texture2D(t,b).r*wb;w+=wa+wb;}gl_FragColor=vec4(vec3(s/w),1.);}', { t: { value: null }, d: { value: null }, px: { value: new T.Vector2() }, nr: { value: 1 }, fr: { value: 10 } });
    var aoC = mat('uniform sampler2D t;varying vec2 u;void main(){float a=texture2D(t,u).r;gl_FragColor=vec4(mix(vec3(.16,.2,.27),vec3(1.),a),1.);}', { t: { value: null } }, { blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor });
    var white = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, toneMapped: false }), whiteC = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, toneMapped: false, clippingPlanes: [plane] }), nrm = new T.MeshNormalMaterial(), nrmC = new T.MeshNormalMaterial({ side: T.DoubleSide, clippingPlanes: [plane] });
    function tgt(w, h, depth, tex) { var r = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: !!depth, stencilBuffer: false }); if (tex) { r.depthTexture = new T.DepthTexture(w, h); r.depthTexture.type = T.UnsignedIntType; } return r; }
    this.size = function (w, h, dpr) {
      W = w; H = h; D = dpr; [rtM, rtN, rtA, rtB].forEach(function (r) { if (r) { if (r.depthTexture) r.depthTexture.dispose(); r.dispose(); } });
      var mw = Math.max(2, Math.round(w * Math.min(dpr, 1.6))), mh = Math.max(2, Math.round(h * Math.min(dpr, 1.6))), aw = Math.max(2, Math.round(w * dpr * 0.6)), ah = Math.max(2, Math.round(h * dpr * 0.6));
      rtM = tgt(mw, mh, false); aoKey = ''; if (self.ao && renderer.capabilities.isWebGL2) { rtN = tgt(aw, ah, true, true); rtA = tgt(aw, ah); rtB = tgt(aw, ah); } else rtN = rtA = rtB = null;
      glow.uniforms.px.value.set(1 / w, 1 / h);
    };
    function swap(list, a, b, layer, rt) {
      var old = list.map(function (s) { var m = s.mesh.material; s.mesh.material = s.how === 'cut' ? b : a; return m; }), lm = cam.layers.mask; cam.layers.set(layer); renderer.setRenderTarget(rt); renderer.clear(true, true, false); renderer.render(scene, cam); renderer.setRenderTarget(null); cam.layers.mask = lm; list.forEach(function (s, i) { s.mesh.material = old[i]; });
    }
    /* くぼみの影：視点か形が変わったときだけ計算し直す */
    this.occlude = function (list, rad, ver) {
      if (!rtN) return; var k = ver + ':' + cam.matrixWorld.elements.concat(cam.projectionMatrix.elements).map(function (x) { return x.toFixed(4); }).join();
      renderer.autoClear = false;
      if (k !== aoKey) {
        aoKey = k; swap(list, nrm, nrmC, 3, rtN); var U = aoM.uniforms; U.n.value = rtN.texture; U.d.value = rtN.depthTexture; U.pi.value.copy(cam.projectionMatrixInverse); U.rad.value = rad; U.f.value = cam.projectionMatrix.elements[5] * 0.5; U.asp.value = W / H; full(aoM, rtA);
        var B = blur.uniforms; B.d.value = rtN.depthTexture; B.nr.value = cam.near; B.fr.value = cam.far; B.t.value = rtA.texture; B.px.value.set(1 / rtN.width, 0); full(blur, rtB); B.t.value = rtB.texture; B.px.value.set(0, 1 / rtN.height); full(blur, rtA);
        if (!self.okd) { self.okd = 1; var px4 = new Uint8Array(4); try { renderer.readRenderTargetPixels(rtA, 0, 0, 1, 1, px4); } catch (e) { px4[0] = 0; } if (px4[0] < 24) { self.ao = false; self.bad = true; rtN = null; renderer.autoClear = true; return; } }
      }
      aoC.uniforms.t.value = rtA.texture; full(aoC); renderer.autoClear = true;
    };
    /* 1段目＝まわり、2段目＝つながる相手、3段目＝選んだ部品 */
    this.spot = function (k, hasLink, solo) {
      if (k < 0.01) return; renderer.autoClear = false; var lm = cam.layers.mask;
      fade.uniforms.a.value = solo ? k : k * (hasLink ? 0.74 : 0.86); full(fade);
      if (hasLink && !solo) { renderer.clearDepth(); cam.layers.set(2); renderer.render(scene, cam); fade.uniforms.a.value = k * 0.52; full(fade); }
      renderer.clearDepth(); cam.layers.set(1); renderer.render(scene, cam); cam.layers.mask = lm; renderer.autoClear = true;
    };
    this.outline = function (list, box, k, sweep, dark) {
      if (k < 0.01 || !list.length || !box) return; var U = glow.uniforms; renderer.autoClear = false; swap(list, white, whiteC, 1, rtM);
      U.t.value = rtM.texture; U.k.value = k; U.sw.value = sweep; U.gl.value = dark ? 0.95 : 0.62; U.c.value.set(dark ? 0x35e6ff : 0x00a7c4); U.bb.value.set(box[0] / W, 1 - (box[1] + box[3]) / H, box[2] / W, box[3] / H);
      var x = Math.max(0, box[0] - 24), y = Math.max(0, box[1] - 24), x1 = Math.min(W, box[0] + box[2] + 24), y1 = Math.min(H, box[1] + box[3] + 24); if (x1 > x && y1 > y) { renderer.setScissorTest(true); renderer.setScissor(x, H - y1, x1 - x, y1 - y); full(glow); renderer.setScissorTest(false); }
      renderer.autoClear = true;
    };
  }


  /* ================= 立体の舞台 ================= */
  var FOV = 26;
  function Stage(cwrap, model, S, ui) {
    var self = this, W = 1, H = 1, renderer, cv = el('canvas', { 'aria-label': model.title + 'の3Dモデル。ドラッグで回転、2本指で拡大、部品の名前や形をタップで説明' });
    renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__hvkeep });
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.localClippingEnabled = true; renderer.setClearColor(0, 0);
    cwrap.insertBefore(cv, cwrap.firstChild);
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, 0.1, 100), root = new T.Group(), over = new T.Group(), fx = new T.Group();
    scene.add(root); scene.add(over); scene.add(fx);
    var plane = new T.Plane(new T.Vector3(0, 0, -1), 0), mats = new Mats(plane), envs = {}, dark = null;
    var key = new T.DirectionalLight(0xfff4e6, 1.5), rim = new T.DirectionalLight(0xcfe2ff, 0.55), amb = new T.AmbientLight(0xffffff, 0.05), arcL = new T.PointLight(0xb39bff, 0, 0, 2);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.radius = 5; key.shadow.normalBias = 0;
    scene.add(key); scene.add(key.target); scene.add(rim); scene.add(amb); scene.add(arcL);
    var floor = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShadowMaterial({ opacity: 0.3 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    /* 床のぼんやりした影 */
    var bc = document.createElement('canvas'); bc.width = bc.height = 128; var bx = bc.getContext('2d'), gr = bx.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(8,18,30,.62)'); gr.addColorStop(0.45, 'rgba(8,18,30,.3)'); gr.addColorStop(1, 'rgba(8,18,30,0)'); bx.fillStyle = gr; bx.fillRect(0, 0, 128, 128);
    var blob = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(bc), transparent: true, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.renderOrder = -2; floor.renderOrder = -1; scene.add(blob);
    /* アークのまわりの光 */
    var gc = document.createElement('canvas'); gc.width = gc.height = 64; var gx = gc.getContext('2d'), gg = gx.createRadialGradient(32, 32, 2, 32, 32, 32); gg.addColorStop(0, 'rgba(255,255,255,.95)'); gg.addColorStop(0.25, 'rgba(255,255,255,.5)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); gx.fillStyle = gg; gx.fillRect(0, 0, 64, 64);
    var glow = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(gc), transparent: true, depthWrite: false, depthTest: false, opacity: 0.8 })), glows = [glow]; glow.renderOrder = 7; glow.visible = false; scene.add(glow);
    /* 粒 */
    var MAXD = 700, dotG = new T.SphereBufferGeometry(1, 10, 8), coneG = new T.ConeBufferGeometry(1, 2.3, 12);
    function inst(g, m) { var o = new T.InstancedMesh(g, m, MAXD); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.frustumCulled = false; o.count = 0; fx.add(o); return o; }
    var iDot = inst(dotG, mats.dot), iDotB = inst(dotG, mats.bad), iCone = inst(coneG, mats.dot), iConeB = inst(coneG, mats.bad), iFx = inst(coneG, mats.cone), fluxM = [];

    var foc = new Focus(renderer, scene, cam, mats, plane), F = { main: [], link: [], solid: [], ver: 0 }; [key, rim, amb, arcL].forEach(function (l) { l.layers.enableAll(); }); over.visible = false;
    var slots = [], overs = [], fixed = {}, G = null, R0 = 1, bounds = new T.Box3(), box0 = new T.Box3(), v = new T.Vector3(), v2 = new T.Vector3(), m4 = new T.Matrix4(), q4 = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3();
    self.cv = cv; self.cam = cam; self.S = S; self.mats = mats; self.renderer = renderer;

    /* 大きさの基準（電線の太さなどに使う） */
    var outer0 = {};
    (function () {
      var g = new Builder(1, {}); model.build(g, S.st, 'ext');
      g.items.forEach(function (it) { if (it.m.layer === 'int') return; if (it.m.part) outer0[it.m.part] = 1; var ge = it.g || it.make(); box0.union(ge.boundingBox.clone().applyMatrix4(it.mx)); if (it.own) ge.dispose(); });
      R0 = Math.max(0.05, box0.getSize(v).length() / 2);
    })();
    self.R = R0; self.outer = outer0;
    mats.un.hvB.value = R0 * 0.16; mats.lamN = 55 / R0;

    function vis(m) {
      if (m.modes && m.modes.indexOf(S.mode) < 0) return false;
      if (S.mode === 'exp') return m.noex ? false : true;
      if (m.layer === 'int' && S.mode === 'ext') return false;
      if (m.layer === 'ext-only' && S.mode !== 'ext' && !(S.cut && S.mode === 'int')) return false;
      return true;
    }
    function exOf(it, ctr) {
      var X = model.explode, o = null;
      if (typeof X === 'function') o = X(it.m.part, it.m, ctr); else if (X) o = X[it.m.ex || it.m.part];
      if (o === false) return null; return o || [0, 0, 0];
    }
    self.exOf = exOf;
    var bm = { ext: 'ext', int: 'int', exp: 'int', op: 'op', wire: 'op' };
    self.rebuild = function () {
      G = new Builder(R0, fixed); model.build(G, S.vis || S.st, bm[S.mode]);
      var n = 0, arcs = [];
      G.items.forEach(function (it) {
        var m = it.m, s = slots[n];
        if (!vis(m)) return;
        if (S.mode === 'exp' && it.wire && !m.ex && matName(it) === 'cable') return;
        if (!s) { s = slots[n] = { mesh: new T.Mesh(), key: null }; s.mesh.matrixAutoUpdate = false; root.add(s.mesh); }
        n++;
        if (s.key !== it.key) { if (s.own) s.mesh.geometry.dispose(); s.mesh.geometry = it.g || it.make(); s.own = !!it.own; s.key = it.key; }
        s.it = it; s.mesh.matrix.copy(it.mx);
        if (it.ctr) s.ctr = it.ctr; else { s.mesh.geometry.boundingBox.getCenter(v).applyMatrix4(it.mx); s.ctr = [v.x, v.y, v.z]; }
        if (S.mode === 'exp' && S.ex > 0) { var o = exOf(it, s.ctr); if (!o) { n--; s.mesh.visible = false; return; } s.off = mul(o, ease(S.ex)); s.mesh.matrix.premultiply(m4.makeTranslation(s.off[0], s.off[1], s.off[2])); s.ctr = add(s.ctr, s.off); } else s.off = null;
        var how = m.shell && (S.mode === 'int' || S.mode === 'op' || S.mode === 'wire') ? (S.cut && S.mode === 'int' ? 'cut' : 'xray') : S.cut && S.mode === 'int' && m.layer === 'ext-only' ? 'cut' : 'solid';
        var tn = model.tint && S.mode !== 'exp' ? model.tint(m, S.vis || S.st, bm[S.mode]) : null;
        s.mesh.material = mats.get(it, how, tn); s.how = how;
        s.arc = matName(it) === 'arc'; if (s.arc) arcs.push(s);
        s.mesh.castShadow = how !== 'xray' && !s.arc && !m.alpha && !m.decal; s.mesh.receiveShadow = !s.arc && how !== 'xray';
        s.mesh.renderOrder = how === 'xray' ? 5 : s.arc ? 8 : m.alpha ? 4 : 0;
        s.mesh.visible = true; s.mesh.matrixWorldNeedsUpdate = true; s.m = m;
      });
      for (var i = n; i < slots.length; i++) slots[i].mesh.visible = false;
      self.n = n; self.arcs = arcs;
      /* 磁束の輪 */
      var fl = S.mode === 'ext' || S.mode === 'exp' ? [] : G.fluxes.filter(function (f) { return vis(f.m); });
      fl.forEach(function (f, i) {
        var M = fluxM[i]; if (!M) { M = fluxM[i] = { mesh: new T.Mesh(new T.BufferGeometry(), mats.flux.clone()) }; M.mesh.material.uniforms.hvB = mats.un.hvB; M.mesh.frustumCulled = false; M.mesh.renderOrder = 6; fx.add(M.mesh); }
        var k = f.w.toFixed(2) + f.p.map(function (p) { return p.map(r4).join(); }).join(' ');
        if (M.k !== k) { M.k = k; var raw = tube(f.p, f.w * R0 * 0.0042, 6, !f.open), a = [], ns = raw.p.length / 3, seg = f.p.length, rep = Math.max(3, Math.round(f.a.L / (R0 * 0.13))); for (var j = 0; j < ns; j++) a.push(Math.floor(j / 7) / seg * rep); M.mesh.geometry.dispose(); M.mesh.geometry = toBG(raw); M.mesh.geometry.setAttribute('s', new T.BufferAttribute(new Float32Array(a), 1)); M.rep = rep; }
        M.f = f; M.mesh.visible = true;
      });
      for (i = fl.length; i < fluxM.length; i++) fluxM[i].mesh.visible = false;
      self.nfx = fl.length; self.flows = S.mode === 'ext' || S.mode === 'exp' ? [] : G.flows.filter(function (f) { return vis(f.m); });
      if (S.mode === 'op' && !(self.flows.length || self.nfx)) self.particles(0);
      self.hi(); renderer.shadowMap.needsUpdate = true; S.dirty = true;
    };
    /* 選んだ部品（とつながる相手）を集める */
    self.hi = function () {
      var k = 0, id = S.hi || S.sel || S.hov, lk = S.sel && !S.hi ? S.links || [] : []; F.main = []; F.link = []; F.solid = []; F.ver++;
      for (var i = 0; i < self.n; i++) {
        var s = slots[i], ma = 1; if (!s.m) continue;
        if (!s.arc && s.how !== 'xray' && !s.m.alpha && !s.m.decal) { ma |= 8; F.solid.push(s); }
        if (id && s.m.part === id && !s.arc) { ma |= 2; F.main.push(s); } else if (s.m.part && lk.indexOf(s.m.part) >= 0 && !s.arc) { ma |= 4; F.link.push(s); }
        s.mesh.layers.mask = ma;
        if (ma & 2) [mats.over, mats.line].forEach(function (mt) { var o = overs[k]; if (!o) { o = overs[k] = new T.Mesh(); o.matrixAutoUpdate = false; over.add(o); } k++; o.geometry = s.mesh.geometry; o.matrix.copy(s.mesh.matrix); o.matrixWorldNeedsUpdate = true; o.material = mt; o.renderOrder = mt === mats.over ? 20 : 19; o.visible = !(mt === mats.line && (s.how === 'cut' || s.m.decal)); });
      }
      for (; k < overs.length; k++) overs[k].visible = false; S.dirty = true;
    };
    /* 部品のかたまりの大きさ */
    self.partBox = function (id) {
      var b = new T.Box3(), all = new T.Box3(), i, s;
      for (i = 0; i < self.n; i++) { s = slots[i]; if (!s.m || s.m.part !== id || s.arc) continue; var g = s.mesh.geometry.boundingBox.clone().applyMatrix4(s.mesh.matrix); all.union(g); if (!s.m.nofit && !s.m.nolabel) b.union(g); }
      if (b.isEmpty()) b = all; return b.isEmpty() ? null : b;
    };
    self.screenBox = function (b) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (var i = 0; i < 8; i++) { var p = self.project([i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } return [x0, y0, x1 - x0, y1 - y0]; };
    self.ang = function (b) { return b.getSize(v).length() / (2 * self.r); };
    /* その部品がいちばん見やすい向きを選ぶ：広く見える・外側から見る・いまの向きから近い */
    self.bestView = function (id) {
      var b = self.partBox(id); if (!b) return null; var c = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()), o = [c.x - self.ctr[0], 0, c.z - self.ctr[2]], ol = len(o) / self.r, od = norm(o), best = null, mx = 1e-9, L = [];
      for (var i = 0; i < 16; i++) [0.12, 0.34, 0.62].forEach(function (p) { var y = S.yaw + (i - 8) * Math.PI / 8, d = [-Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)], a = Math.abs(d[0]) * z.y * z.z + Math.abs(d[1]) * z.x * z.z + Math.abs(d[2]) * z.x * z.y; mx = Math.max(mx, a); L.push({ y: y, p: p, a: a, o: dot(d, od) * Math.min(1, ol * 2.2), t: Math.abs(i - 8) / 8 }); });
      L.forEach(function (q) { q.v = q.a / mx * 0.8 + q.o * 0.75 - q.t * 0.62 - Math.abs(q.p - 0.26) * 0.55; if (!best || q.v > best.v) best = q; });
      return { yaw: best.y, pitch: best.p, target: [c.x, c.y, c.z], box: b };
    };
    /* その見かたで出てくる部品 */
    self.partsIn = function (mode) { var g = new Builder(R0, fixed), o = {}; model.build(g, S.st, mode); g.items.forEach(function (it) { var m = it.m; if (!m.part || m.nolabel || (mode === 'ext' && m.layer === 'int') || (mode !== 'ext' && m.layer === 'ext-only') || (m.modes && m.modes.indexOf(mode) < 0)) return; o[m.part] = 1; }); return o; };
    self.setBounds = function () {
      bounds.makeEmpty();
      for (var i = 0; i < self.n; i++) { var s = slots[i]; if (s.arc || s.m.nofit) continue; bounds.union(s.mesh.geometry.boundingBox.clone().applyMatrix4(s.mesh.matrix)); }
      if (bounds.isEmpty()) bounds.copy(box0);
      var c = bounds.getCenter(new T.Vector3()), r = bounds.getSize(v).length() / 2; self.ctr = [c.x, c.y, c.z]; self.r = r;
      key.position.set(c.x + r * 1.1, c.y + r * 2.1, c.z + r * 1.5); key.target.position.copy(c); var sc = key.shadow.camera; sc.left = sc.bottom = -r * 1.12; sc.right = sc.top = r * 1.12; sc.near = r * 0.2; sc.far = r * 5; sc.updateProjectionMatrix(); key.shadow.normalBias = r * 0.004;
      rim.position.set(c.x - r * 2, c.y + r, c.z - r * 2);
      var fy = bounds.min.y - R0 * 0.004, sz = bounds.getSize(v); floor.position.set(c.x, fy, c.z); floor.scale.set(r * 7, r * 7, 1); blob.position.set(c.x, fy + R0 * 0.001, c.z); blob.scale.set(sz.x * 1.5 + r * 0.35, sz.z * 1.7 + r * 0.35, 1);
      renderer.shadowMap.needsUpdate = true;
    };
    /* この向きで全体が入る距離 */
    self.fitDist = function (yaw, pitch, fx0, fy0, bx, tg, as) {
      var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), ty = Math.tan(FOV * Math.PI / 360), tx = ty * (as || W / H), d = 0, b = bx || bounds, q = tg || S.target;
      for (var i = 0; i < 8; i++) { var x = (i & 1 ? b.max.x : b.min.x) - q[0], y = (i & 2 ? b.max.y : b.min.y) - q[1], z = (i & 4 ? b.max.z : b.min.z) - q[2], x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp; d = Math.max(d, z2 + Math.abs(x1) / (tx * fx0), z2 + Math.abs(y1) / (ty * fy0)); }
      return Math.max(d, R0 * 0.4);
    };
    var right = [1, 0, 0], upv = [0, 1, 0], fwd = [0, 0, 1];
    function place() {
      var cy = Math.cos(S.yaw), sy = Math.sin(S.yaw), cp = Math.cos(S.pitch), sp = Math.sin(S.pitch);
      right = [cy, 0, sy]; fwd = [-sy * cp, sp, cy * cp]; upv = [sy * sp, cp, -cy * sp];
      var c = add(S.target, mul(fwd, S.dist));
      cam.position.set(c[0], c[1], c[2]); cam.up.set(upv[0], upv[1], upv[2]); cam.lookAt(S.target[0], S.target[1], S.target[2]);
      cam.near = Math.max(R0 * 0.02, S.dist - (self.r || R0) * 4); cam.far = S.dist + (self.r || R0) * 8; if (S.lx || S.ly) cam.setViewOffset(W, H, S.lx, S.ly, W, H); else { if (cam.view) cam.clearViewOffset(); cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
      if (S.cut) { var n = [sy, 0, -cy], o = S.cutPos * R0; plane.normal.set(n[0], 0, n[2]); var cr = S.cutRef || [(box0.min.x + box0.max.x) / 2, 0, (box0.min.z + box0.max.z) / 2]; plane.constant = -(n[0] * cr[0] + n[2] * cr[2]) + o; }
    }
    self.pan = function (dx, dy) { var k = 2 * S.dist * Math.tan(FOV * Math.PI / 360) / H; S.target = add(S.target, add(mul(right, -dx * k), mul(upv, dy * k))); };
    self.project = function (p) { v.set(p[0], p[1], p[2]).project(cam); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2, v.z]; };
    self.depth = function (p) { return dot(sub(p, S.target), fwd); };
    self.size = function () { return [W, H]; };
    self.lowres = false;
    self.resize = function () {
      var w = cwrap.clientWidth, h = cwrap.clientHeight; if (!w || !h) return false;
      W = w; H = h; var dpr = S.dpr || Math.min(window.devicePixelRatio || 1, 2); if (self.lowres) dpr = Math.min(dpr, S.dpr ? 1.4 : 1.15);
      renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); cam.aspect = W / H; mats.outline.value.set(3.4 / W, 3.4 / H); mats.un.hvP.value = 7 * dpr; foc.ao = !self.lowres && !window.__hvnoao && !foc.bad; foc.size(W, H, dpr); S.dirty = true; return true;
    };
    self.theme = function (d) {
      if (d === dark) return; dark = d; var k = d ? 'd' : 'l'; scene.environment = envs[k] || (envs[k] = studioEnv(renderer, d));
      key.intensity = d ? 1.25 : 1.55; rim.intensity = d ? 1.1 : 0.5; floor.material.opacity = d ? 0.5 : 0.26; blob.material.opacity = d ? 0.9 : 0.55; renderer.toneMappingExposure = d ? 0.98 : 1.0; mats.dark = d; mats.arcTheme(); glow.material.color.set(d ? 0xb9a2ff : 0x9b6bff); glow.material.blending = d ? T.AdditiveBlending : T.NormalBlending; glow.material.needsUpdate = true; S.dirty = true;
    };
    var lastT = 0;
    self.particles = function (t, dd) {
      var nd = [0, 0], nc = [0, 0], nf = 0, sz = (dd || S.dist) * 0.0046, eps = 0.004;
      function put(mesh, i, p, d, s) { if (i >= MAXD) return i; if (d) q4.setFromUnitVectors(up, v2.set(d[0], d[1], d[2])); else q4.set(0, 0, 0, 1); one.set(s, s, s); m4.compose(v.set(p[0], p[1], p[2]), q4, one); mesh.setMatrixAt(i, m4); return i + 1; }
      (self.flows || []).forEach(function (f) {
        var L = f.a.L, n = f.n || clamp(Math.round(L / (R0 * 0.17)), 4, 50), off = f.ac ? 0.5 + 0.5 * Math.sin(t * 3) * Math.min(0.5, 0.4 * R0 / L) : (t * f.sp * R0 * 0.62 / L) % 1, b = f.bad ? 1 : 0;
        for (var i = 0; i < n; i++) { var u = (i / n + off) % 1, p = f.a.at(u); if (i % 3) nd[b] = put(b ? iDotB : iDot, nd[b], p, null, sz); else { var q = f.a.at(Math.min(1, u + eps)), q0 = f.a.at(Math.max(0, u - eps)), d = norm(sub(q, q0)); if (f.ac && Math.cos(t * 3) < 0) d = mul(d, -1); nc[b] = put(b ? iConeB : iCone, nc[b], p, d, sz * 1.45); } }
      });
      for (var j = 0; j < self.nfx; j++) { var M = fluxM[j], f = M.f, dir = f.rev ? -1 : 1, o = t * f.sp * R0 * 0.5 / f.a.L; M.mesh.material.uniforms.t.value = dir * o * M.rep; for (var k = 0; k < 4; k++) { var u = (((k / 4 + dir * o) % 1) + 1) % 1, p = f.a.at(u), q = f.a.at((u + eps) % 1); nf = put(iFx, nf, p, mul(norm(sub(q, p)), dir), sz * (0.9 + f.w * 0.22)); } }
      [[iDot, nd[0]], [iDotB, nd[1]], [iCone, nc[0]], [iConeB, nc[1]], [iFx, nf]].forEach(function (a) { a[0].count = a[1]; a[0].instanceMatrix.needsUpdate = true; });
    };
    self.moving = function () { return !!((self.flows && self.flows.length) || self.nfx || (self.arcs && self.arcs.length) || S.hi || (S.sel && (S.lock < 6 || S.solo))); };
    self.render = function (t) {
      place(); lastT = S.reduce ? t * 0.35 : t; self.particles(lastT);
      var na = self.arcs ? self.arcs.length : 0, fl = 0.7 + 0.3 * Math.sin(t * 47) * Math.sin(t * 31), gi = 0;
      if (na) { var a = self.arcs[0].ctr; arcL.position.set(a[0], a[1], a[2]); arcL.intensity = 1.6 * fl; arcL.distance = R0 * 2.4; mats.arcs.forEach(function (M) { M.opacity = 0.75 + 0.25 * fl; }); } else arcL.intensity = 0;
      for (; gi < na && gi < 6; gi++) { var sp = glows[gi]; if (!sp) { sp = glows[gi] = new T.Sprite(glow.material); sp.renderOrder = 7; scene.add(sp); } var bs = self.arcs[gi].mesh.geometry.boundingSphere, c0 = self.arcs[gi].ctr, sc = Math.max(R0 * 0.16, bs.radius * 1.5) * (0.85 + 0.3 * fl); sp.position.set(c0[0], c0[1], c0[2]); sp.scale.set(sc, sc, 1); sp.visible = true; }
      for (; gi < glows.length; gi++) glows[gi].visible = false;
      over.visible = false; renderer.render(scene, cam); if (foc.ao && self.n) foc.occlude(F.solid, R0 * 0.085 * (model.ao || 1), F.ver);
      var id = S.hi || S.sel || S.hov, bx = id ? self.partBox(id) : null; self.sb = bx ? self.screenBox(bx) : null; self.sbc = bx ? bx.getCenter(new T.Vector3()) : null;
      foc.spot(S.fo, F.link.length > 0, S.solo); if (id && self.sb) { var sw = S.reduce ? -1 : (S.lock * 0.62) % 1.7 - 0.35; foc.outline(F.main, self.sb, S.sel || S.hi ? Math.max(0.35, Math.min(1, S.fo * 1.6)) : 0.75, sw, dark); }
      if (pip) drawPip();
    };
    /* 手元カメラ：いま動いている部品を、右上の小窓に大きく映す */
    var cam2 = new T.PerspectiveCamera(FOV, 1, 0.1, 100), pip = null;
    self.pip = function (part, box) {
      if (!part || !box) { pip = null; return; }
      var bb = new T.Box3(), a = null, bd = 1e9, i, s, c;
      for (i = 0; i < self.n; i++) { s = slots[i]; if (!s.m || s.m.part !== part || s.m.nolabel || s.m.nofit) continue; c = self.depth(s.ctr); if (-c < bd) { bd = -c; a = s; } }
      if (!a) { pip = null; return; }
      for (i = 0; i < self.n; i++) { s = slots[i]; if (s.m && s.m.part === part && s.m.ph === a.m.ph && !s.m.nolabel && !s.m.nofit && !s.arc) bb.union(s.mesh.geometry.boundingBox.clone().applyMatrix4(s.mesh.matrix)); }
      if (bb.isEmpty()) { pip = null; return; }
      bb.getCenter(v); var t = [v.x, v.y, v.z], r = clamp(bb.getSize(v).length() / 2, R0 * 0.1, R0 * 0.5), d = r * 5.2;
      if (pip && !pip.map && !S.reduce) { t = add(mul(pip.t, 0.72), mul(t, 0.28)); d = pip.d * 0.72 + d * 0.28; } pip = { t: t, d: d, b: box, r: r };
    };
    self.map = function (box) { var y = S.target; S.target = self.ctr; var d = self.fitDist(S.yaw, S.pitch, 0.95, 0.9, null, self.ctr, box[2] / box[3]); S.target = y; pip = { t: self.ctr, d: d, b: box, r: self.r * 3, map: 1 }; };
    function drawPip() {
      var b = pip.b, c = add(pip.t, mul(fwd, pip.d)); cam2.position.set(c[0], c[1], c[2]); cam2.up.copy(cam.up); cam2.lookAt(pip.t[0], pip.t[1], pip.t[2]); cam2.aspect = b[2] / b[3]; cam2.near = Math.max(pip.d * 0.1, pip.d - pip.r * 1.25); cam2.far = pip.d * 8; cam2.updateProjectionMatrix(); cam2.updateMatrixWorld(); self.mapPt = null; if (pip.map && self.sbc) { v.copy(self.sbc).project(cam2); self.mapPt = [b[0] + (v.x + 1) * b[2] / 2, b[1] + (1 - v.y) * b[3] / 2]; }
      renderer.setScissorTest(true); renderer.setScissor(b[0], H - b[1] - b[3], b[2], b[3]); renderer.setViewport(b[0], H - b[1] - b[3], b[2], b[3]); renderer.setClearColor(dark ? 0x1a2a42 : 0xf7fafc, 1); renderer.autoClear = true; var old = floor.visible; floor.visible = blob.visible = false; over.visible = true; mats.over.opacity = pip.map ? 0.85 : 0.16; var fv = fx.visible; if (pip.map) { fx.visible = false; mats.outline.value.set(3.2 / b[2], 3.2 / b[3]); } self.particles(lastT, pip.d * 1.15); renderer.render(scene, cam2); floor.visible = blob.visible = old; over.visible = false; fx.visible = fv; mats.outline.value.set(3.4 / W, 3.4 / H);
      renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.setClearColor(0, 0);
    }
    var ray = new T.Raycaster();
    self.pick = function (x, y, one) {
      var best = null, tries = one ? [[0, 0]] : [[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7], [5, 5], [-5, -5]];
      for (var k = 0; k < tries.length && !best; k++) {
        ray.setFromCamera({ x: (x + tries[k][0]) / W * 2 - 1, y: 1 - (y + tries[k][1]) / H * 2 }, cam);
        var L = []; for (var i = 0; i < self.n; i++) { var s = slots[i]; if (!s.m || !s.m.part || s.m.nopick || s.arc || s.how === 'xray' || (s.m.alpha && s.m.alpha < 0.3)) continue; L.push(s.mesh); s.mesh.userData.s = s; }
        var h = ray.intersectObjects(L, false);
        for (var j = 0; j < h.length; j++) { if (h[j].object.userData.s.how === 'cut' && plane.distanceToPoint(h[j].point) < 0) continue; best = h[j].object.userData.s.m.part; break; }
      }
      return best;
    };
    /* 名前の線の先が、部品の形の上に来るように直す（輪の穴や、離れた2つのあいだを指さない） */
    var tm = new T.Mesh(undefined, new T.MeshBasicMaterial({ side: T.DoubleSide })), AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    function onBody(s) {
      var g = s.mesh.geometry, u = g.userData; if (u.hvAt === undefined) {
        var c = g.boundingBox.getCenter(new T.Vector3()); u.hvAt = null; tm.geometry = g; var ok = AX.every(function (a) { return [1, -1].every(function (k) { ray.set(c, v.set(a[0] * k, a[1] * k, a[2] * k)); return ray.intersectObject(tm, false).length > 0; }); });
        if (!ok) { var P = g.attributes.position, bi = 0, bd = 1e18; for (var i = 0; i < P.count; i++) { var x = P.getX(i) - c.x, y = P.getY(i) - c.y, z = P.getZ(i) - c.z, d = x * x + y * y + z * z; if (d < bd) { bd = d; bi = i; } } u.hvAt = [P.getX(bi), P.getY(bi), P.getZ(bi)]; }
      }
      if (!u.hvAt) return s.ctr; v.set(u.hvAt[0], u.hvAt[1], u.hvAt[2]).applyMatrix4(s.mesh.matrix); return [v.x, v.y, v.z];
    }
    /* 部品の代表点：名前の線を結ぶ先 */
    self.anchor = function (part, near) {
      var best = null, bd = 1e9, ex = S.mode === 'exp', mo = 0; if (ex) for (var j = 0; j < self.n; j++) if (slots[j].m && slots[j].m.part === part && slots[j].off) mo = Math.max(mo, len(slots[j].off));
      for (var i = 0; i < self.n; i++) { var s = slots[i]; if (!s.m || s.m.part !== part || s.arc || s.m.nolabel || (mo > 0 && len(s.off || [0, 0, 0]) < mo * 0.98)) continue; var c = s.off ? sub(s.ctr, s.off) : s.ctr, d = near ? len(sub(c, near)) : -s.mesh.geometry.boundingSphere.radius; if (d < bd) { bd = d; best = s; } }
      return best ? onBody(best) : null;
    };
    /* 部品が決まっていない名前（U相など）は、指している場所にいちばん近い部品を選ぶ */
    self.near = function (p) { var best = null, bd = 1e9; v2.set(p[0], p[1], p[2]); for (var i = 0; i < self.n; i++) { var s = slots[i]; if (!s.m || !s.m.part || s.arc || s.m.nopick) continue; var b = s.mesh.geometry.boundingBox.clone().applyMatrix4(s.mesh.matrix), d = b.distanceToPoint(v2) + b.getSize(v).length() * 0.02; if (d < bd) { bd = d; best = s.m.part; } } return best; };
    self.snap = function (p, part) {
      var b = null, bd = 1e18, inv = new T.Matrix4(); for (var i = 0; i < self.n; i++) { var s = slots[i]; if (!s.m || s.m.part !== part || s.arc) continue; var P = s.mesh.geometry.attributes.position; inv.copy(s.mesh.matrix).invert(); v.set(p[0], p[1], p[2]).applyMatrix4(inv); for (var j = 0, st = P.count > 6000 ? 3 : 1; j < P.count; j += st) { var x = P.getX(j) - v.x, y = P.getY(j) - v.y, z = P.getZ(j) - v.z, d = x * x + y * y + z * z; if (d < bd) { bd = d; b = [P.getX(j), P.getY(j), P.getZ(j), s]; } } }
      if (!b) return p; v.set(b[0], b[1], b[2]).applyMatrix4(b[3].mesh.matrix); return [v.x, v.y, v.z];
    };
    self.has = function (part) { for (var i = 0; i < self.n; i++) if (slots[i].m && slots[i].m.part === part) return true; return false; };
    self.count = function () { return { ao: foc.ao, mesh: self.n, tri: renderer.info.render.triangles, calls: renderer.info.render.calls }; };
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); ui.lost(); });
  }

  /* ================= 画面 ================= */
  var MODES = [['ext', '外観'], ['int', '内部'], ['exp', '分解'], ['op', 'いじる'], ['wire', '結線']];
  var EVN = { doc: '資料で確認', simp: '簡略化・拡大', unk: '未確認（模式）' };
  function short(n) { return n.replace(/（.*$/, ''); }

  function mount(root, model) {
    var S = { mode: 'ext', yaw: model.view ? model.view.yaw : -0.6, pitch: model.view ? model.view.pitch : 0.3, dist: 5, zoom: 1, target: [0, 0, 0], auto: false, sel: null, hi: null, ex: 1, cut: false, cutPos: 0, cutRef: null, names: 1, fo: 0, lock: 9, links: [], hov: null, solo: false, lx: 0, ly: 0, st: JSON.parse(JSON.stringify(model.initial || {})), dirty: true, t: 0,
      reduce: !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) };
    var O = model.ops, SC = model.scenarios || [], parts = model.parts, order = model.partOrder || Object.keys(parts);
    var hv = el('div', { class: 'hv', 'data-mode': 'ext', 'data-no-term-help': '' }), tabs = el('div', { class: 'hv-tabs', role: 'group', 'aria-label': '見かたの切り替え' });
    MODES.forEach(function (m) { tabs.appendChild(el('button', { type: 'button', 'data-mode': m[0], 'aria-pressed': 'false' }, m[1])); });
    var stageBox = el('div', { class: 'hv-stage' }), cwrap = el('div', { class: 'hv-canvas' }), lead = el('canvas', { class: 'hv-lead', 'aria-hidden': 'true' }), lbls = el('div', { class: 'hv-lbls' }), banner = el('div', { class: 'hv-banner' }), cap = el('div', { class: 'hv-cap', hidden: '' }), pipEl = el('div', { class: 'hv-pip', hidden: '' }, '<span></span>'), msg = el('div', { class: 'hv-msg' }, 'この端末では立体表示を使えませんでした。「結線」と、下の部品の説明で同じ内容を確認できます。');
    var hint = el('div', { class: 'hv-hint' }, 'なぞって回す・2本指で拡大・部品か名前をタップで光る');
    var mapEl = el('button', { type: 'button', class: 'hv-map', hidden: '', 'aria-label': '全体にもどる' }, '<span>全体のここ</span>');
    [lead, lbls, banner, hint, pipEl, mapEl, cap, msg].forEach(function (e) { cwrap.appendChild(e); });
    var wire = el('div', { class: 'hv-wire' }), tools = el('div', { class: 'hv-tools' }), dock = el('div', { class: 'hv-dock' }), info = el('div', { class: 'hv-info', hidden: '', 'aria-live': 'polite' }), list = el('div', { class: 'hv-parts', 'aria-label': '部品の一覧' });
    var legend = el('div', { class: 'hv-legend' }, '<span><i class="volt"></i>電圧がかかっている</span><span><i class="cur"></i>電流（向き）</span><span><i class="bad"></i>異常な電流</span><span><i class="flux"></i>磁束</span><span><i class="gnd"></i>接地</span>');
    var side = el('div', { class: 'hv-side' }), main = el('div', { class: 'hv-main' });
    stageBox.appendChild(cwrap); stageBox.appendChild(wire); stageBox.appendChild(tools);
    main.appendChild(stageBox); var listD = el('details', { class: 'hv-list' }, '<summary>部品の一覧から選ぶ（' + order.length + '）</summary>'); listD.appendChild(list); if (window.innerWidth > 980) listD.open = true;
    [dock, legend, listD].forEach(function (e) { side.appendChild(e); }); cwrap.appendChild(info);
    hv.appendChild(tabs); hv.appendChild(main); hv.appendChild(side); root.innerHTML = ''; root.appendChild(hv);
    var svgSrc = model.svg && document.querySelector(model.svg), svg = svgSrc ? (svgSrc.content ? svgSrc.content.firstElementChild.cloneNode(true) : svgSrc) : null;
    if (svg) wire.appendChild(svg);

    var ui = { lost: function () { msg.style.display = 'flex'; dead = true; } }, dead = false, stage = null;
    try { if (!T) throw new Error('three'); stage = new Stage(cwrap, model, S, ui); } catch (e) { if (window.console) console.warn(e); ui.lost(); }
    /* スマホで「PC版サイト」表示のときは、全体が小さくなるので、立体の部分だけ大きく組み直す */
    function fitPhone() {
      var sw = Math.min(window.screen ? screen.width : 9999, window.screen ? screen.height : 9999), vv = window.visualViewport, touch = window.matchMedia && window.matchMedia('(pointer:coarse)').matches, big = window.innerWidth >= 700 && window.innerHeight > window.innerWidth && ((touch && sw < 600) || (vv && vv.scale < 0.72));
      var k = big ? clamp(window.innerWidth / 440, 1.4, 2.4) / (window.UkiwaZoom || 1) : 1; // ページ全体を拡大しているときは、その分を割り引く
      S.dpr = big ? 2.1 : 0; hv.classList.toggle('big', big); hv.style.zoom = big ? k.toFixed(2) : ''; hv.classList.toggle('two', !big && window.innerWidth >= 1000); fitCls(); return k;
    }
    function fitCls() { var w = cwrap.clientWidth || root.clientWidth; hv.classList.toggle('sm', w < 560); hv.classList.toggle('nar', w < 640); }
    fitPhone(); window.addEventListener('resize', fitPhone);
    function local(e) { var q = cwrap.getBoundingClientRect(), k = cwrap.clientWidth ? q.width / cwrap.clientWidth : 1; return [(e.clientX - q.left) / k, (e.clientY - q.top) / k, k]; }
    function isDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
    function theme() { hv.classList.toggle('dark', isDark()); if (stage) stage.theme(isDark()); }
    new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); theme();

    /* ---------- 名前と線 ---------- */
    var LB = {}, lctx = lead.getContext('2d'), used = [];
    function labelSet() {
      var out = [], seen = {}, all = S.names === 1, bmode = { ext: 'ext', int: 'int', exp: 'int', op: 'op', wire: 'op' }[S.mode], st = S.vis || S.st;
      if (quiz) return out;
      if (S.sel && !playing && !S.miss) {
        var m0 = stage.anchor(S.sel); if (m0) out.push({ id: 'p' + S.sel, t: short(parts[S.sel].name), part: S.sel, p: m0, pr: 9 });
        if (!S.solo) S.links.forEach(function (q) { var a = stage.has(q) && stage.anchor(q, m0); if (a) out.push({ id: 'p' + q, t: short(parts[q].name), part: q, lnk: 1, p: a, pr: 5 }); });
        return out;
      }
      if (S.mode === 'op' && O && sub_ === 'free' && !playing) O.list.forEach(function (o) { if (!o.at || (o.show && !o.show(L))) return; out.push({ id: 'op:' + o.id, t: o.tag || opText(o), op: o, p: typeof o.at === 'function' ? o.at(st) : o.at, pr: 3 }); });
      if (S.names === 2 && S.mode !== 'op') return out;
      (model.labels || []).forEach(function (o, i) {
        if (o.layer === 'int' && S.mode === 'ext') return; if (o.layer === 'ext-only' && !(S.mode === 'ext' || S.mode === 'exp')) return;
        if (o.modes && o.modes.indexOf(S.mode) < 0) return; if (o.when && !o.when(st, bmode)) return;
        if (S.mode === 'op' && sub_ === 'free' && !o.hot && !o.always) return;
        if (S.mode === 'exp' && !o.part) return;
        if (o.part && !stage.has(o.part)) return;
        var a = o.part && !o.a ? stage.anchor(o.part, o.p) : o.a || o.p; if (!a) return; if (!o.part && !o.a && !o.hot && !o.when) { o.sn = o.sn || {}; if (!o.sn[S.mode]) { var np = stage.near(o.p); o.sn[S.mode] = np ? stage.snap(o.p, np) : o.p; } a = o.sn[S.mode]; }
        out.push({ id: 'l' + i, t: o.t, part: o.part, hot: o.hot, p: a, pr: o.hot ? 4 : 2 }); if (o.part) seen[o.part] = 1;
      });
      if (S.mode === 'op') return out;
      if (all) order.forEach(function (id) { if (seen[id] || !stage.has(id) || (S.mode === 'int' && stage.outer[id])) return; var a = stage.anchor(id); if (a) out.push({ id: 'p' + id, t: short(parts[id].name), part: id, p: a, pr: 1 }); });
      if (stage.size()[0] < 640) { out.sort(function (a, b) { return b.pr - a.pr; }); out = out.slice(0, 26); }
      return out;
    }
    function layLabels(snap) {
      var wh = stage.size(), W = wh[0], H = wh[1], dpr = S.dpr || Math.min(window.devicePixelRatio || 1, 2), i;
      if (lead.width !== Math.round(W * dpr) || lead.height !== Math.round(H * dpr)) { lead.width = Math.round(W * dpr); lead.height = Math.round(H * dpr); }
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0); lctx.clearRect(0, 0, W, H);
      var set = S.mode === 'wire' ? [] : labelSet(), keep = {}, cx = stage.project(stage.ctr || S.target)[0], small = W < 640, gap = small ? 3 : 5, foc = !!S.sel && !playing && !S.miss, mw = mapEl.hidden ? 0 : mapEl.offsetWidth + 8, top = foc ? 9 : banner.offsetHeight + 12, bot = H - (!info.hidden && small ? info.offsetHeight + 16 : cap.hidden ? 26 : cap.offsetHeight + 14), RW = !info.hidden && !small ? W - info.offsetWidth - 14 : W, move = false;
      set.forEach(function (o) {
        var e = LB[o.id];
        if (!e) { e = LB[o.id] = { e: el(o.op ? 'button' : 'div', { class: 'hv-lb' }) }; if (o.op) e.e.type = 'button'; e.e.setAttribute('tabindex', '-1'); lbls.appendChild(e.e); }
        if (e.t !== o.t) { e.e.textContent = o.t; e.t = o.t; e.w = 0; }
        var cls = 'hv-lb' + (o.op ? ' op' : '') + (o.lnk ? ' lnk' : '') + (o.hot ? ' hot' : '') + (S.hov && o.part === S.hov ? ' hov' : '') + (o.part && o.part === (S.hi || S.sel) ? ' sel' : ''); if (e.cls !== cls) { e.e.className = e.cls = cls; e.w = 0; }
        e.e.style.display = 'block'; if (!e.w) { e.w = e.e.offsetWidth; e.h = e.e.offsetHeight; }
        e.o = o; keep[o.id] = 1; var s = stage.project(o.p); e.ax = s[0]; e.ay = s[1]; e.z = stage.depth(o.p);
        var sd = e.sd; if (!sd || Math.abs(e.ax - cx) > W * 0.07) sd = e.ax < cx ? -1 : 1; e.sd = sd; e.hide = e.ax < -40 || e.ax > W + 40 || e.ay < -40 || e.ay > H + 40;
      });
      for (i in LB) if (!keep[i] || LB[i].hide) { LB[i].e.style.display = 'none'; LB[i].x = undefined; if (!keep[i]) LB[i].sd = 0; }
      var act = set.map(function (o) { return LB[o.id]; }).filter(function (e) { return !e.hide; }), lh = act.length ? Math.max.apply(null, act.map(function (e) { return e.h; })) + gap : 20, capn = Math.max(1, Math.floor((bot - top) / lh));
      used = [];
      if (foc) reticle(set);
      function ink(e) { var o = e.o, sel = o.part && o.part === (S.hi || S.sel); return { sel: sel, col: o.op ? (dk() ? '#ffb84d' : '#c26a00') : o.hot ? '#d8412f' : sel ? '#0fa3b3' : dk() ? 'rgba(214,230,246,.72)' : 'rgba(40,66,86,.62)' }; }
      function put(e, tx, ty, line) {
        if (e.x === undefined || snap || S.reduce) { e.x = tx; e.y = ty; } else { e.x += (tx - e.x) * 0.3; e.y += (ty - e.y) * 0.3; if (Math.abs(tx - e.x) + Math.abs(ty - e.y) > 0.6) move = true; }
        e.e.style.transform = 'translate(' + e.x.toFixed(1) + 'px,' + e.y.toFixed(1) + 'px)';
        var o = e.o, k = ink(e); lctx.strokeStyle = k.col; lctx.lineWidth = k.sel || o.op ? 1.6 : 1; lctx.beginPath(); line(e); lctx.lineTo(e.ax, e.ay); lctx.stroke();
        lctx.beginPath(); lctx.arc(e.ax, e.ay, o.op ? 4 : k.sel ? 3.4 : 2.3, 0, 7); lctx.fillStyle = k.col; lctx.fill(); lctx.lineWidth = 1; lctx.strokeStyle = dk() ? 'rgba(10,20,34,.8)' : 'rgba(255,255,255,.9)'; lctx.stroke();
        if (o.op && !playing) { var pr = (S.t * 0.9) % 1; lctx.globalAlpha = (1 - pr) * 0.8; lctx.strokeStyle = k.col; lctx.lineWidth = 2; lctx.beginPath(); lctx.arc(e.ax, e.ay, 5 + pr * 13, 0, 7); lctx.stroke(); lctx.globalAlpha = 1; }
        used.push(e);
      }
      if (small) {
        /* せまい画面：名前を上と下の帯に並べ、機器は横いっぱいに見せる */
        var cyy = stage.project(stage.ctr || S.target)[1], room = Math.max(1, Math.floor((bot - top) * (S.mode === 'op' ? 0.7 : 0.44) / lh / 2)), tot = 0; act.sort(function (p, q) { return q.o.pr - p.o.pr; });
        act = act.filter(function (e) { tot += e.w + gap; if (!foc && tot > (W - 12) * room * 2 * 0.92) { e.e.style.display = 'none'; e.x = undefined; return false; } return true; });
        act.sort(function (p, q) { return p.ay - q.ay; }); var half = 0, all = act.reduce(function (s, e) { return s + e.w + gap; }, 0), up = [], dn = [];
        act.forEach(function (e) { var t = !playing && half < all * 0.5 && (e.ay < cyy + H * 0.12 || half < all * 0.34); half += e.w + gap; (t && !dn.length ? up : dn).push(e); });
        [up, dn].forEach(function (C, ci) {
          if (!C.length) return; var W = ci ? wh[0] : wh[0] - mw, tw = C.reduce(function (s, e) { return s + e.w + gap; }, 0), rn = Math.max(1, Math.ceil(tw / (W - 12) + 0.12)), rows = [], i; C.sort(function (p, q) { return p.ax - q.ax; });
          for (;;) { rows = []; for (i = 0; i < rn; i++) rows.push([]); C.forEach(function (e, j) { rows[j % rn].push(e); }); if (rn > 9 || rows.every(function (r) { return r.reduce(function (s, e) { return s + e.w + gap; }, 0) <= W - 8; })) break; rn++; }
          rows.forEach(function (r, ri) {
            var y = ci ? bot - lh * (rn - ri) + gap : top + lh * ri, x = 6; r.forEach(function (e) { e.tx = Math.max(x, e.ax - e.w / 2); x = e.tx + e.w + gap; }); var lim = W - 6; for (var j = r.length - 1; j >= 0; j--) { if (r[j].tx + r[j].w > lim) r[j].tx = lim - r[j].w; lim = r[j].tx - gap; }
            r.forEach(function (e) { put(e, e.tx, y, function (e) { lctx.moveTo(clamp(e.ax, e.x + 5, e.x + e.w - 5), ci ? e.y : e.y + e.h); }); });
          });
        });
        return move;
      }
      var A = act.filter(function (e) { return e.sd < 0; }), Bz = act.filter(function (e) { return e.sd > 0; });
      function shift(a, b) { a.sort(function (p, q) { return Math.abs(p.ax - cx) - Math.abs(q.ax - cx); }); var e = a.shift(); e.sd = -e.sd; b.push(e); }
      while (A.length - Bz.length > 2 && (A.length > capn || A.length > 4)) shift(A, Bz);
      while (Bz.length - A.length > 2 && (Bz.length > capn || Bz.length > 4)) shift(Bz, A);
      [A, Bz].forEach(function (C, ci) {
        if (C.length > capn) { C.sort(function (p, q) { return q.o.pr - p.o.pr || q.z - p.z; }); C.splice(capn).forEach(function (e) { e.e.style.display = 'none'; e.x = undefined; }); }
        C.sort(function (p, q) { return p.ay - q.ay; });
        var y = top; C.forEach(function (e) { e.ty = Math.max(y, e.ay - e.h / 2); y = e.ty + e.h + gap; });
        var lim = bot; for (var k = C.length - 1; k >= 0; k--) { if (C[k].ty + C[k].h > lim) C[k].ty = lim - C[k].h; lim = C[k].ty - gap; }
        C.forEach(function (e) {
          var tx = ci ? Math.min(RW - e.w - 7, Math.max(cx + W * (foc ? 0.2 : 0.3), RW - e.w - W * 0.08)) : Math.max(7, Math.min(cx - W * (foc ? 0.2 : 0.3) - e.w, W * 0.08));
          put(e, tx, e.ty, function (e) { var x0 = ci ? e.x : e.x + e.w, y0 = e.y + e.h / 2; lctx.moveTo(x0, y0); lctx.lineTo(ci ? Math.max(e.ax + 2, x0 - 12) : Math.min(e.ax - 2, x0 + 12), y0); });
        });
      });
      return move;
    }
    /* 選んだ部品をかぎかっこで囲み、つながる相手へ線をのばす */
    function reticle(set) {
      var b = stage.sb; if (!b || !set.length) return; var t = S.reduce ? 1 : clamp(S.lock / 0.55, 0, 1), k = 1 - Math.pow(1 - t, 3), pad = 9 + (1 - k) * 90, x0 = b[0] - pad, y0 = b[1] - pad, x1 = b[0] + b[2] + pad, y1 = b[1] + b[3] + pad, q = clamp(Math.min(x1 - x0, y1 - y0) * 0.22, 8, 22), col = dk() ? '#35e6ff' : '#0097b2';
      lctx.lineCap = 'round'; lctx.lineJoin = 'round';
      [[5, dk() ? 'rgba(8,18,34,.55)' : 'rgba(255,255,255,.85)'], [2.4, col]].forEach(function (z) { lctx.lineWidth = z[0]; lctx.strokeStyle = z[1]; lctx.globalAlpha = k; lctx.beginPath(); [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]].forEach(function (c) { lctx.moveTo(c[0] + c[2] * q, c[1]); lctx.lineTo(c[0], c[1]); lctx.lineTo(c[0], c[1] + c[3] * q); }); lctx.stroke(); });
      if (t < 1) { var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rr = Math.max(b[2], b[3]) * 0.5 + 10 + 70 * t; lctx.globalAlpha = (1 - t) * 0.7; lctx.lineWidth = 3; lctx.strokeStyle = col; lctx.beginPath(); lctx.arc(cx, cy, rr, 0, 7); lctx.stroke(); }
      lctx.globalAlpha = 1; var a = stage.project(set[0].p);
      if (S.lock > 0.35) set.slice(1).forEach(function (o) { var p = stage.project(o.p), dx = p[0] - a[0], dy = p[1] - a[1], L = Math.hypot(dx, dy) || 1, g = clamp((S.lock - 0.35) / 0.5, 0, 1); lctx.setLineDash([5, 6]); lctx.lineDashOffset = -S.t * 16; lctx.lineWidth = 1.8; lctx.strokeStyle = dk() ? 'rgba(120,235,255,.8)' : 'rgba(0,130,155,.75)'; lctx.globalAlpha = g; lctx.beginPath(); lctx.moveTo(a[0], a[1]); lctx.quadraticCurveTo((a[0] + p[0]) / 2 - dy / L * L * 0.16, (a[1] + p[1]) / 2 + dx / L * L * 0.16, p[0], p[1]); lctx.stroke(); lctx.setLineDash([]); lctx.globalAlpha = 1; });
      lctx.lineCap = 'butt'; var mp = !mapEl.hidden && stage.mapPt; if (mp) { var pu = S.reduce ? 0.5 : (S.t * 0.8) % 1; [[3, 1, '#e0452f'], [4 + pu * 13, 1 - pu, '#e0452f']].forEach(function (c, i) { lctx.globalAlpha = c[1]; lctx.beginPath(); lctx.arc(mp[0], mp[1], c[0], 0, 7); if (i) { lctx.lineWidth = 2; lctx.strokeStyle = c[2]; lctx.stroke(); } else { lctx.fillStyle = c[2]; lctx.fill(); lctx.lineWidth = 1.5; lctx.strokeStyle = '#fff'; lctx.stroke(); } }); lctx.globalAlpha = 1; }
    }
    function dk() { return hv.classList.contains('dark'); }

    /* ---------- 帯・部品の説明 ---------- */
    function setBanner() { var b = model.banner || {}, k = S.mode === 'exp' ? 'int' : S.mode, t = b[k] || []; banner.innerHTML = t.map(function (x) { return '<span class="' + (x[0] === '!' ? 'schem' : '') + '">' + x.replace(/^!/, '') + '</span>'; }).join(''); }
    order.forEach(function (id, i) { list.appendChild(el('button', { type: 'button', 'data-part': id, 'aria-pressed': 'false' }, '<i>' + (i + 1) + '</i>' + short(parts[id].name))); });
    function opsFor(id) { return O ? O.list.filter(function (o) { return o.part === id && (!o.show || o.show(L)); }) : []; }
    var back = null, tab_ = 'role';
    function select(id, from) {
      if (quiz && id) return; if (tour && from !== 'tour') stopTour(true);
      if (id && !parts[id]) id = null; var same = id && id === S.sel, had = S.sel;
      if (id && playing) flush();
      if (id && stage && S.mode !== 'wire' && !stage.has(id)) { S.sel = null; if (S.mode !== 'op') setMode(S.mode === 'ext' ? 'int' : stage.partsIn('ext')[id] ? 'ext' : 'op'); else if (!SC.length && stage.partsIn('ext')[id]) setMode('ext'); if (!stage.has(id) && S.mode !== 'op' && O) setMode('op'); if (!stage.has(id) && S.mode === 'op' && SC.length && sub_ === 'free') { setSub('scen'); stage.rebuild(); if (!stage.has(id)) { setSub('free'); stage.rebuild(); } stage.setBounds(); need = false; } }
      S.miss = !!id && !!stage && S.mode !== 'wire' && !stage.has(id);
      if (id && !had && stage && !same) back = { yaw: S.yaw, pitch: S.pitch, dist: S.dist, target: S.target.slice(), mode: S.mode };
      S.sel = id || null; S.hov = null; S.links = id ? (parts[id].links || []).filter(function (q) { return parts[q]; }) : []; if (!id) S.solo = false; if (!same) S.lock = 0; S.dirty = true;
      Array.prototype.forEach.call(list.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-part') === S.sel)); });
      if (svg) Array.prototype.forEach.call(svg.querySelectorAll('[data-part]'), function (n) { n.classList.toggle('hv-sel', n.getAttribute('data-part') === S.sel); });
      hv.classList.toggle('focus', !!id && S.mode !== 'wire'); if (stage) stage.hi();
      if (!id) { info.hidden = true; hush(); if (had && stage && S.mode !== 'wire' && from !== 'keep') { if (back && back.mode === S.mode) fly({ yaw: back.yaw, pitch: back.pitch, dist: back.dist, target: back.target, lx: 0, ly: 0 }); else home(); } back = null; return; }
      card(id); if (stage && S.mode !== 'wire') { if (S.miss) home(); else if (from !== 'stay') aim(id); if (from === 'list') { var q = cwrap.getBoundingClientRect(); if (q.top < -40 || q.top > innerHeight * 0.45) hv.scrollIntoView({ behavior: S.reduce ? 'auto' : 'smooth', block: 'start' }); } }
      if (voice && from !== 'tour') speak(id);
    }
    /* 名前を指でおさえた直後の「クリック」が、出てきたカードのボタンに当たらないようにする */
    var shown = 0; ['pointerdown', 'keydown'].forEach(function (t) { document.addEventListener(t, function () { shown = 0; }, true); }); info.addEventListener('click', function (e) { if (performance.now() - shown < 1500) { e.stopPropagation(); e.preventDefault(); } }, true);
    function card(id) {
      if (info.hidden) shown = performance.now() + 1;
      var P = parts[id], k = order.indexOf(id), ops = opsFor(id), T0 = [['role', '役割', P.role], ['touch', 'さわると', P.touch], ['trouble', 'こわれると', P.trouble], ['ev', '根拠', '<span class="hv-ev ' + (P.ev || 'unk') + '">' + EVN[P.ev || 'unk'] + '</span>' + (P.note || '')]].filter(function (t) { return t[2]; });
      info.className = 'hv-info card'; if (!T0.some(function (t) { return t[0] === tab_; }) || tab_ === 'ev') tab_ = 'role';
      info.innerHTML = '<div class="hd"><button type="button" class="nv" data-go="-1" aria-label="前の部品">◀</button><span class="no">' + (k + 1) + ' / ' + order.length + '</span><button type="button" class="nv" data-go="1" aria-label="次の部品">▶</button>' + (tour ? '<button type="button" class="nv tr" data-tour="p">' + (tour.pause ? '▶ 続ける' : '❚❚ 止める') + '</button>' : S.mode === 'wire' ? '' : '<button type="button" class="nv solo" aria-pressed="' + S.solo + '">これだけ見る</button>') + '<button type="button" class="nv vo" aria-pressed="' + voice + '" aria-label="読み上げ">' + (voice ? '🔊' : '🔈') + '</button><button type="button" class="x" aria-label="説明を閉じる">×</button></div>' + (tour ? '<i class="tbar"><i></i></i>' : '') + '<h3></h3><div class="tb" role="group">' + T0.map(function (t) { return '<button type="button" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><p class="role" aria-live="polite"></p>' + (S.miss ? '<p class="miss">操作や試験の途中でだけ使う道具です。いまの場面には出ていません。「いじる」で使うと、ここに現れます。</p>' : '') + (ops.length && !tour ? '<div class="hv-do"></div>' : '') + (P.url ? '<a class="hv-go" href="' + P.url + '">' + (P.urlt || 'この機器だけの3Dを見る') + ' →</a>' : '') + (S.mode === 'wire' && S.links.length ? '<p class="lk">つながる相手</p><div class="hv-links"></div>' : '');
      info.querySelector('h3').textContent = P.name;
      function show(t) { tab_ = t; T0.forEach(function (q) { if (q[0] === t) info.querySelector('.role').innerHTML = q[2]; }); info.querySelector('.role').scrollTop = 0; Array.prototype.forEach.call(info.querySelectorAll('[data-tab]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tab') === t)); }); }
      show(tab_); Array.prototype.forEach.call(info.querySelectorAll('[data-tab]'), function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-tab')); if (tour) tour.w += 4; }); });
      var lk = info.querySelector('.hv-links'); if (lk) S.links.forEach(function (q) { var b = el('button', { type: 'button' }); b.textContent = short(parts[q].name); b.addEventListener('click', function () { select(q); }); lk.appendChild(b); });
      var dq = info.querySelector('.hv-do'); if (dq) ops.slice(0, 3).forEach(function (o) { var b = el('button', { type: 'button' }); b.textContent = '▶ ' + opText(o); b.addEventListener('click', function () { select(null); setMode('op'); setSub('free'); run(o); }); dq.appendChild(b); });
      Array.prototype.forEach.call(info.querySelectorAll('[data-go]'), function (b) { b.addEventListener('click', function () { var d = +b.getAttribute('data-go'); if (tour) tourGo(tour.i + d); else select(order[(k + d + order.length) % order.length]); }); });
      var so = info.querySelector('.solo'); if (so) so.addEventListener('click', function () { S.solo = !S.solo; S.spin = S.solo; so.setAttribute('aria-pressed', String(S.solo)); S.lock = 0.6; aim(id); S.dirty = true; });
      var tp = info.querySelector('.tr'); if (tp) tp.addEventListener('click', function () { tour.pause = !tour.pause; tp.textContent = tour.pause ? '▶ 続ける' : '❚❚ 止める'; if (tour.pause) hush(); else if (voice) speak(id); });
      info.querySelector('.vo').addEventListener('click', function (e) { voice = !voice; try { localStorage.setItem('hv-voice', voice ? '1' : '0'); } catch (x) { /* 保存できなくても動く */ } e.currentTarget.setAttribute('aria-pressed', String(voice)); e.currentTarget.textContent = voice ? '🔊' : '🔈'; if (voice) speak(id); else hush(); });
      info.querySelector('.x').addEventListener('click', function () { select(null); });
      info.hidden = false;
    }
    /* その部品が、カードにかくれず、いちばん見やすくなる向きと距離へ */
    function aim(id, instant) {
      var v = stage.bestView(id); if (!v) return; var wh = stage.size(), W = wh[0], H = wh[1], sm = W < 640, ch = info.hidden ? 0 : info.offsetHeight + 12, cw = info.hidden || sm ? 0 : info.offsetWidth + 14; if (sm) cw = 0; else ch = 0;
      var hd = stage.fitDist(v.yaw, v.pitch, 0.93, 0.84, null, stage.ctr), rn = Math.max(0.3, (H - ch) / H), rw = (W - cw) / W, d = stage.fitDist(v.yaw, v.pitch, (S.solo ? 0.74 : 0.56) * rw, (S.solo ? 0.7 : 0.52) * rn, v.box, v.target); d = clamp(d, hd * (S.solo ? 0.12 : model.near || 0.36), hd * 1.25);
      if (stage.ang(v.box) < 0.6 && !S.solo && !model.near) d = Math.max(d, hd * 0.42); fly({ yaw: v.yaw, pitch: v.pitch, target: v.target, dist: d, lx: cw / 2, ly: ch / 2 }, instant);
    }
    function focus(id) { if (id === S.sel) aim(id); else select(id); }

    /* ---------- 読み上げ・おまかせ案内 ---------- */
    var voice = false, tour = null, say_ = null; try { voice = localStorage.getItem('hv-voice') === '1' && 'speechSynthesis' in window; } catch (e) { /* 使えないときは音なし */ }
    function yomi(t) { return String(t).replace(/<[^>]*>/g, '').replace(/（[^）]*）/g, '').replace(/→/g, '、').replace(/[・／]/g, '、').replace(/([0-9]),([0-9]{3})/g, '$1$2'); }
    function hush() { if ('speechSynthesis' in window) { say_ = null; try { speechSynthesis.cancel(); } catch (e) { /* 何もしない */ } } }
    function speak(id, cb) { if (!('speechSynthesis' in window)) return false; hush(); var P = parts[id], u = new SpeechSynthesisUtterance(yomi(short(P.name)) + '。' + yomi(P.role)); u.lang = 'ja-JP'; u.rate = 1.08; say_ = u; u.onend = u.onerror = function () { if (say_ === u) { say_ = null; if (cb) cb(); } }; try { speechSynthesis.speak(u); } catch (e) { return false; } return true; }
    function startTour() {
      if (quiz) endQuiz(); if (S.sel) select(null); var A = stage.partsIn('ext'), B = stage.partsIn('int'), q = [];
      order.forEach(function (id) { if (A[id]) q.push(['ext', id]); }); order.forEach(function (id) { if (!A[id] && B[id]) q.push(['int', id]); });
      tour = { q: q, i: -1, w: 0, d: 1, pause: false }; bTour.setAttribute('aria-pressed', 'true'); tourGo(0);
    }
    function tourGo(i) {
      if (!tour) return; if (i < 0) i = 0; if (i >= tour.q.length) return endTour(); tour.i = i; var m = tour.q[i][0], id = tour.q[i][1], P = parts[id];
      if (S.mode !== m) { S.sel = null; if (m === 'int') setCut(false); setMode(m); } S.solo = false; select(id, 'tour'); tour.d = tour.w = 2.6 + yomi(P.name + P.role).length * 0.088; tour.wait = false; if (voice && !tour.pause) { tour.wait = speak(id, function () { if (tour) { tour.wait = false; tour.w = Math.min(tour.w, 0.7); } }); }
    }
    function stopTour(keep) { tour = null; bTour.setAttribute('aria-pressed', 'false'); hush(); if (!keep) select(null); }
    function endTour() {
      var n = tour.q.length; stopTour(false); info.className = 'hv-info card'; info.innerHTML = '<div class="hd"><button type="button" class="x" aria-label="閉じる">×</button></div><h3>案内はここまで（' + n + '部品）</h3><p class="role">次は、動かして確かめるか、名前を覚えたか試せます。</p><div class="hv-do"><button type="button">▶ いじる</button><button type="button">名前テスト</button></div>'; info.hidden = false;
      info.querySelector('.x').addEventListener('click', function () { info.hidden = true; }); var b = info.querySelectorAll('.hv-do button'); b[0].addEventListener('click', function () { info.hidden = true; setMode('op'); }); b[1].addEventListener('click', function () { info.hidden = true; startQuiz(); });
    }
    list.addEventListener('click', function (e) { var b = e.target.closest('[data-part]'); if (b) { var id = b.getAttribute('data-part'); select(id === S.sel ? null : id, 'list'); } });
    if (svg) svg.addEventListener('click', function (e) { var n = e.target.closest('[data-part]'); select(n ? n.getAttribute('data-part') : null); });

    /* ---------- 視点 ---------- */
    var flying = null;
    function homeDist(yaw, pitch) {
      var wh = stage.size(), sm = wh[0] < 640, y = yaw === undefined ? S.yaw : yaw, p = pitch === undefined ? S.pitch : pitch, n = quiz || S.sel ? 0 : labelSet().length;
      if (!sm) return stage.fitDist(y, p, n ? 0.66 : 0.88, 0.84);
      var rows = Math.ceil(n * (S.mode === 'op' ? 108 : 90) / (wh[0] - 12) / 2 + 0.2), fr = 1 - 2 * (rows * (S.mode === 'op' ? 34 : 22) + 20) / wh[1]; return stage.fitDist(y, p, 0.93, clamp(fr, 0.4, 0.82));
    }
    function fly(to, instant) {
      if (S.reduce || instant) { for (var k in to) S[k] = k === 'target' ? to[k].slice() : to[k]; flying = null; S.dirty = true; return; }
      if (to.yaw !== undefined) { while (to.yaw - S.yaw > Math.PI) S.yaw += Math.PI * 2; while (S.yaw - to.yaw > Math.PI) S.yaw -= Math.PI * 2; }
      flying = { a: { yaw: S.yaw, pitch: S.pitch, dist: S.dist, target: S.target.slice(), lx: S.lx, ly: S.ly }, b: to, t: 0 };
    }
    function home(instant, vw) {
      if (!stage) return; stage.setBounds(); vw = vw || (model.modeView && model.modeView[S.mode === 'exp' ? 'exp' : S.mode]) || {};
      var yaw = vw.yaw === undefined ? S.yaw : vw.yaw, pitch = vw.pitch === undefined ? S.pitch : vw.pitch, tg = vw.target && vw.zoom > 1 ? vw.target : stage.ctr, old = S.target; S.target = tg.slice(); var d = homeDist(yaw, pitch); S.target = old;
      fly({ yaw: yaw, pitch: pitch, target: tg.slice(), dist: vw.target && vw.zoom > 1 ? d / vw.zoom : d, lx: 0, ly: 0 }, instant);
    }
    function tbtn(t, fn, on) { var b = el('button', { type: 'button' }); b.textContent = t; if (on !== undefined) b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', function () { fn(b); }); tools.appendChild(b); return b; }
    var views = model.views || {};
    var bTour = tbtn('▶ おまかせ案内', function () { tour ? stopTour() : startTour(); }, false); bTour.className = 'pri';
    tbtn('全体', function () { stopAuto(); if (S.sel) { back = null; select(null, 'keep'); } S.cutRef = null; home(false, model.view ? { yaw: model.view.yaw, pitch: model.view.pitch } : {}); });
    Object.keys(views).forEach(function (k) { tbtn(views[k].label, function () { stopAuto(); if (S.sel) select(null, 'keep'); var vk = views[k]; if (vk.mode && S.mode !== vk.mode) setMode(vk.mode); if (vk.cut) { S.cutRef = vk.target; ci.value = 0; S.cutPos = 0; setCut(true); stage.rebuild(); need = false; } home(false, vk); }); });
    var bAuto = tbtn('自動回転', function () { S.auto = !S.auto; bAuto.setAttribute('aria-pressed', String(S.auto)); }, false);
    var NM = ['主な名前', '名前すべて', '名前なし'], bNames = tbtn(NM[1], function () { S.names = (S.names + 1) % 3; bNames.textContent = NM[S.names]; S.dirty = true; });
    var bQuiz = tbtn('名前テスト', function () { quiz ? endQuiz() : startQuiz(); }, false);
    var bFull = tbtn('全画面', function () { var f = hv.classList.toggle('full'); bFull.textContent = f ? '全画面を終わる' : '全画面'; document.documentElement.classList.toggle('hv-lock', f); setTimeout(function () { if (stage && stage.resize()) home(true); }, 30); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && hv.classList.contains('full')) bFull.click(); });
    mapEl.addEventListener('click', function () { if (performance.now() - shown >= 1500) select(null); });
    function stopAuto() { S.auto = false; bAuto.setAttribute('aria-pressed', 'false'); }

    /* ---------- 名前テスト ---------- */
    var quiz = null;
    function startQuiz() {
      if (S.mode === 'op' || S.mode === 'wire') setMode('int');
      select(null); function seen() { return order.filter(function (id) { return stage && stage.has(id); }); } var pool = seen(); if (pool.length < 4 && S.mode !== 'int') { setMode('int'); pool = seen(); } if (pool.length < 4) return;
      for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
      quiz = { q: pool.slice(0, Math.min(8, pool.length)), all: pool, i: 0, ok: 0 }; bQuiz.setAttribute('aria-pressed', 'true'); ask();
    }
    function ask() {
      if (quiz.i >= quiz.q.length) { info.innerHTML = '<div class="hd"><button type="button" class="x" aria-label="閉じる">×</button></div><h3>' + quiz.q.length + '問中 ' + quiz.ok + '問 正解</h3><p class="role">' + (quiz.ok === quiz.q.length ? '全部正解。「いじる」で、動かすとどうなるかも確かめてください。' : 'まちがえた部品は、下の一覧から役割を見直せます。') + '</p><div class="hv-do"><button type="button">もう一度</button></div>'; info.querySelector('.x').addEventListener('click', endQuiz); info.querySelector('.hv-do button').addEventListener('click', function () { endQuiz(); startQuiz(); }); S.hi = null; stage.hi(); return; }
      var id = quiz.q[quiz.i], opt = [id], others = quiz.all.filter(function (x) { return short(parts[x].name) !== short(parts[id].name); }); while (opt.length < 4 && others.length) opt.push(others.splice(Math.floor(Math.random() * others.length), 1)[0]); opt.sort(function (a, b) { return short(parts[a].name) < short(parts[b].name) ? -1 : 1; });
      S.hi = id; S.lock = 0; S.links = []; stage.hi(); info.hidden = false; info.className = 'hv-info card quiz';
      info.innerHTML = '<div class="hd"><span class="no">名前テスト ' + (quiz.i + 1) + ' / ' + quiz.q.length + '</span><button type="button" class="x" aria-label="テストをやめる">×</button></div><h3>光っている部品の名前は？</h3><div class="hv-quiz"></div><p class="role" hidden></p>';
      info.querySelector('.x').addEventListener('click', endQuiz); var box = info.querySelector('.hv-quiz');
      opt.forEach(function (o) { var b = el('button', { type: 'button' }); b.textContent = short(parts[o].name); b.addEventListener('click', function () { if (quiz.done === quiz.i) return; quiz.done = quiz.i; var ok = o === id; if (ok) quiz.ok++; b.classList.add(ok ? 'ok' : 'ng'); if (!ok) Array.prototype.forEach.call(box.children, function (c) { if (c.textContent === short(parts[id].name)) c.classList.add('ok'); }); var r = info.querySelector('.role'); r.hidden = false; r.textContent = (ok ? '正解。' : '正解は「' + short(parts[id].name) + '」。') + parts[id].role; var n = el('button', { type: 'button', class: 'next' }, quiz.i + 1 < quiz.q.length ? '次へ ▶' : '結果を見る'); n.addEventListener('click', function () { quiz.i++; ask(); }); info.appendChild(n); }); box.appendChild(b); }); aim(id);
    }
    function endQuiz() { quiz = null; S.hi = null; if (stage && S.mode !== 'wire') home(); if (stage) stage.hi(); info.hidden = true; bQuiz.setAttribute('aria-pressed', 'false'); S.dirty = true; }

    /* ---------- 状態の動き ---------- */
    var anims = [], L = O ? JSON.parse(JSON.stringify(Object.assign({}, model.initial || {}, O.init || {}))) : {}, sub_ = O ? 'free' : 'scen', playing = null, queue = [], readT = 0;
    S.vis = JSON.parse(JSON.stringify(S.st));
    function patch(st, d) {
      for (var k in st) {
        for (var i = anims.length - 1; i >= 0; i--) if (anims[i].k === k) { anims.splice(i, 1); }
        if (typeof st[k] === 'number' && typeof S.vis[k] === 'number' && d > 0 && !S.reduce && st[k] !== S.vis[k]) anims.push({ k: k, a: S.vis[k], b: st[k], t: 0, d: d }); else S.vis[k] = st[k];
      }
      need = true;
    }
    var need = false;
    function settle(st) { anims = []; S.vis = JSON.parse(JSON.stringify(st)); need = true; }
    function updSvg() { if (model.svgUpdate) { if (svg) model.svgUpdate(svg, S.vis); if (svg2) model.svgUpdate(svg2, S.vis); } }

    /* ---------- いじる：自由操作 ---------- */
    var free = el('div', { class: 'hv-free' }), reads = el('ul', { class: 'hv-states' }), acts = el('div', { class: 'hv-acts' }), chainBox = el('div', { class: 'hv-chainbox', 'aria-live': 'polite' }), chain = el('ol', { class: 'hv-chain' }), chainD = el('details', { class: 'hv-chaind', hidden: '' }, '<summary></summary>'), result = el('div', { class: 'hv-step ok' }), tries = el('div', { class: 'hv-tries' }), circ = null, svg2 = null;
    function opText(o) { return typeof o.t === 'function' ? o.t(L) : o.t; }
    function drawReads() { if (O && O.read) { var h = O.read(S.vis).map(function (r) { return '<li' + (r[2] ? ' class="' + (r[2] === true ? 'on' : r[2]) + '"' : '') + '>' + r[0] + '：<b>' + r[1] + '</b></li>'; }).join(''); if (reads.h !== h) reads.innerHTML = reads.h = h; } }
    function drawActs() {
      if (!O) return; var g = {}, ord = [], h = '';
      O.list.forEach(function (o) { if (o.show && !o.show(L)) return; var k = o.g || 'さわる'; if (!g[k]) { g[k] = []; ord.push(k); } g[k].push(o); });
      ord.forEach(function (k) { h += '<fieldset' + (g[k][0].bad ? ' class="bad"' : '') + '><legend>' + k + '</legend><div>' + g[k].map(function (o) { return '<button type="button" data-op="' + o.id + '"' + (o.on ? ' aria-pressed="' + !!o.on(L) + '"' : '') + '>' + opText(o) + '</button>'; }).join('') + '</div></fieldset>'; });
      if (acts.h !== h) acts.innerHTML = acts.h = h;
    }
    function say(r) {
      if (!r) { result.className = 'hv-step ok'; result.innerHTML = '<b>' + (O.hello || '橙色の名前か、下のボタンを押してください') + '</b><p>' + (O.about || '押すと、部品が動く順番と、その結果が出ます。') + '</p>'; return; }
      result.className = 'hv-step ' + (r.s || 'ok'); result.innerHTML = '<b>' + r.t + '</b>' + (r.x ? '<p>' + r.x + '</p>' : '') + (r.hz ? '<p class="hv-hazard">⚠ ' + r.hz + '</p>' : '');
    }
    function run(o, auto) {
      if (typeof o === 'string') { var id = o; o = O.list.filter(function (q) { return q.id === id; })[0]; }
      if (!o) return; if (!auto) queue = []; if (playing) flush();
      if (S.mode !== 'op') { setMode('op'); } if (sub_ !== 'free') setSub('free');
      if (S.sel) select(null);
      play(o.do(L), auto, opText(o));
    }
    function play(r, keep, name) {
      if (!r) { need = true; drawActs(); return; } r.seq = r.seq || [];
      r.seq.forEach(function (e) { if (e.st) Object.assign(L, e.st); });
      if (!keep) chain.innerHTML = ''; else if (name && chain.children.length) chain.appendChild(el('li', { class: 'sep' }, name));
      chainD.hidden = !r.seq.length && !keep; playing = { r: r, i: -1, w: 0 }; result.className = 'hv-step wait'; result.innerHTML = '<b>' + (r.go || name || '') + '</b><p><i class="bar"><i></i></i></p>'; if (!r.seq.length) finish(); else next(); drawActs();
    }
    function next() {
      var p = playing; p.i++; if (p.i >= p.r.seq.length) return finish();
      var e = p.r.seq[p.i], d = e.d === undefined ? 0.5 : e.d; if (e.st) patch(e.st, d); S.hi = e.p || null; if (stage) stage.hi();
      Array.prototype.forEach.call(chain.children, function (c) { c.classList.remove('now'); });
      if (e.t) { chain.appendChild(el('li', { class: 'now ' + (e.s || '') }, e.t)); cap.innerHTML = e.t; cap.className = 'hv-cap ' + (e.s || ''); cap.hidden = false; hint.style.opacity = 0; }
      var bi = result.querySelector('.bar i'); if (bi) bi.style.width = Math.round((p.i + 1) / p.r.seq.length * 100) + '%'; chainD.firstChild.textContent = '動いた順番（' + chain.querySelectorAll('li:not(.sep)').length + '）';
      p.w = e.w === undefined ? Math.max(d + 0.45, e.t ? 0.6 + e.t.replace(/<[^>]*>/g, '').length * 0.045 : 0) : e.w; if (S.reduce) p.w = Math.min(p.w, 0.7); updSvg();
    }
    function finish() { var r = playing.r; playing = null; S.hi = null; if (stage) stage.hi(); cap.hidden = true; Array.prototype.forEach.call(chain.children, function (c) { c.classList.remove('now'); }); say(r); drawReads(); updSvg(); drawActs(); if (r.after) r.after(L); if (queue.length) { var q = queue.shift(); pend = true; setTimeout(function () { pend = false; if (!playing && S.mode === 'op' && q.k === qk) run(q.id, true); }, window.__hvstop ? 0 : 900); } }
    function flush() { while (playing) { var p = playing; anims.forEach(function (a) { S.vis[a.k] = a.b; }); anims = []; next(); if (playing === p && p.i >= p.r.seq.length) break; } anims.forEach(function (a) { S.vis[a.k] = a.b; }); anims = []; need = true; }
    var qk = 0, pend = false;
    function reset(set) { queue = []; qk++; playing = null; S.hi = null; cap.hidden = true; for (var k in L) delete L[k]; Object.assign(L, JSON.parse(JSON.stringify(Object.assign({}, model.initial || {}, O.init || {}, set || {})))); if (O.reset) O.reset(L); settle(L); chain.innerHTML = ''; chainD.hidden = true; say(null); drawReads(); drawActs(); if (stage) stage.hi(); updSvg(); }
    if (O) {
      if (O.tries) { tries.innerHTML = '<span>ためす</span>'; O.tries.forEach(function (t) { var b = el('button', { type: 'button' }); b.textContent = t.t; b.addEventListener('click', function () { reset(t.set); need = true; queue = t.ops.slice(1).map(function (x) { return { id: x, k: qk }; }); run(t.ops[0], true); }); tries.appendChild(b); }); }
      chainD.appendChild(chain); if (window.innerWidth > 980) chainD.open = true; chainBox.appendChild(result); chainBox.appendChild(chainD);
      var rs = el('button', { type: 'button', class: 'hv-reset' }, '↺ 最初の状態にもどす'); rs.addEventListener('click', function () { reset(); home(); });
      [reads, tries, chainBox, acts, rs].forEach(function (e) { free.appendChild(e); });
      if (svg && O.circuit !== false) { circ = el('details', { class: 'hv-circ' }, '<summary>回路図の動きも見る</summary>'); svg2 = svg.cloneNode(true); circ.appendChild(svg2); if (window.innerWidth > 980) circ.open = true; free.appendChild(circ); }
      acts.addEventListener('click', function (e) { var b = e.target.closest('[data-op]'); if (b) run(b.getAttribute('data-op')); });
      cap.addEventListener('click', function () { if (playing) flush(); });
    }

    /* ---------- いじる：順番に見る ---------- */
    var scenBox = el('div', { class: 'hv-op' }), scen = el('div', { class: 'hv-scen', role: 'group', 'aria-label': '場面' }), bar = el('div', { class: 'hv-stepbar' }), bPrev = el('button', { type: 'button', class: 'sub', 'aria-label': '前の段階' }, '◀'), bNext = el('button', { type: 'button', 'aria-label': '次の段階' }, '次へ ▶'), bReset = el('button', { type: 'button', class: 'sub' }, '↺ 最初から'), cnt = el('span', { class: 'cnt' }), stepBox = el('div', { class: 'hv-step ok', 'aria-live': 'polite' });
    [bPrev, bNext, bReset, cnt].forEach(function (e) { bar.appendChild(e); }); [scen, bar, stepBox].forEach(function (e) { scenBox.appendChild(e); });
    S.scen = 0; S.step = 0;
    SC.forEach(function (s, i) { var b = el('button', { type: 'button', 'aria-pressed': String(i === 0) }); b.textContent = s.name; b.addEventListener('click', function () { S.scen = i; goStep(0, true); }); scen.appendChild(b); });
    if (SC.length < 2) scen.style.display = 'none';
    function stepState(si, k) { var st = JSON.parse(JSON.stringify(model.initial || {})); for (var i = 0; i <= k; i++) { var d = SC[si].steps[i].st || {}; for (var q in d) st[q] = d[q]; } return st; }
    function goStep(k, instant) {
      if (!SC.length) return; S.step = k; var s = SC[S.scen], st = s.steps[k], to = stepState(S.scen, k);
      stepBox.className = 'hv-step ' + (st.s || 'ok');
      stepBox.innerHTML = '<b>' + (k + 1) + '. ' + st.t + '</b><p>' + st.x + '</p>' + (model.stateList ? '<ul class="hv-states">' + model.stateList(to).map(function (r) { return '<li' + (r[2] ? ' class="on"' : '') + '>' + r[0] + '：<b>' + r[1] + '</b></li>'; }).join('') + '</ul>' : '') + (st.hz ? '<p class="hv-hazard">⚠ ' + st.hz + '</p>' : '');
      cnt.textContent = (k + 1) + ' / ' + s.steps.length; bPrev.disabled = k === 0; bNext.disabled = k === s.steps.length - 1;
      Array.prototype.forEach.call(scen.children, function (b, i) { b.setAttribute('aria-pressed', String(i === S.scen)); });
      if (instant) settle(to); else patch(to, 0.8); updSvg();
    }
    bPrev.addEventListener('click', function () { if (S.step > 0) goStep(S.step - 1); }); bNext.addEventListener('click', function () { if (S.step < SC[S.scen].steps.length - 1) goStep(S.step + 1); }); bReset.addEventListener('click', function () { goStep(0, true); });

    /* ---------- 見かたごとの操作 ---------- */
    var exBox = el('label', { class: 'hv-range' }, '<span>ばらす</span><input type="range" min="0" max="100" value="100" aria-label="分解の広がり"><b>100%</b>'), exIn = exBox.querySelector('input');
    exIn.addEventListener('input', function () { S.ex = exIn.value / 100; exBox.querySelector('b').textContent = exIn.value + '%'; exT = null; need = true; });
    var cutBox = el('div', { class: 'hv-cut' }, '<div class="hv-seg"><button type="button" aria-pressed="true">透かして見る</button><button type="button" aria-pressed="false">切り開いて見る</button></div><label class="hv-range" hidden><span>切る位置</span><input type="range" min="-100" max="100" value="0" aria-label="切る位置"></label>'), cb = cutBox.querySelectorAll('.hv-seg button'), cr = cutBox.querySelector('.hv-range'), ci = cr.querySelector('input');
    function setCut(on) { S.cut = on; cb[0].setAttribute('aria-pressed', String(!on)); cb[1].setAttribute('aria-pressed', String(on)); cr.hidden = !on; need = true; }
    cb[0].addEventListener('click', function () { setCut(false); }); cb[1].addEventListener('click', function () { setCut(true); }); ci.addEventListener('input', function () { S.cutPos = ci.value / 100 * 0.8; S.dirty = true; });
    var subs = el('div', { class: 'hv-seg' }, '<button type="button" data-sub="free">自由にいじる</button><button type="button" data-sub="scen">順番に見る</button>');
    subs.addEventListener('click', function (e) { var b = e.target.closest('[data-sub]'); if (b) setSub(b.getAttribute('data-sub')); });
    function setSub(s) { if (playing) flush(); queue = []; sub_ = s; Array.prototype.forEach.call(subs.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-sub') === s)); }); free.hidden = s !== 'free'; scenBox.hidden = s !== 'scen'; if (s === 'free') { settle(L); drawReads(); drawActs(); if (!result.innerHTML) say(null); } else goStep(S.step, true); updSvg(); }
    var exT = null;
    function setMode(m) {
      if (quiz && (m === 'op' || m === 'wire')) endQuiz(); if (playing) flush();
      var was = S.mode, keepSel = S.sel; if (tour && !(m === 'ext' || m === 'int')) stopTour(true); S.hov = null; if (keepSel && (m === 'wire' || was === 'wire')) { S.sel = null; info.hidden = true; } back = null; S.mode = m; if (m === 'wire') side.insertBefore(info, legend); else if (info.parentNode !== cwrap) cwrap.appendChild(info); hv.setAttribute('data-mode', m); cap.hidden = true;
      Array.prototype.forEach.call(tabs.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === m)); });
      dock.innerHTML = ''; [exBox, cutBox, subs, free, scenBox].forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
      if (m === 'int') dock.appendChild(cutBox); if (m === 'exp') dock.appendChild(exBox);
      if (m === 'op') { if (O) { dock.appendChild(subs); dock.appendChild(free); } if (SC.length) dock.appendChild(scenBox); subs.hidden = !(O && SC.length); setSub(O ? sub_ : 'scen'); }
      else if (m === 'wire') { if (SC.length) { dock.appendChild(scenBox); scenBox.hidden = false; goStep(S.step, true); } }
      else if (was === 'op' || was === 'wire') settle(S.st);
      legend.style.display = m === 'op' ? '' : 'none'; setBanner(); S.dirty = true; if (stage) stage.rebuild(); need = false;
      if (stage && m !== 'wire') { if (m === 'exp') { S.ex = 1; stage.rebuild(); home(); S.ex = 0; exIn.value = 0; exT = S.reduce ? null : 0; if (S.reduce) { S.ex = 1; exIn.value = 100; } stage.rebuild(); } else home(was === 'wire'); }
      for (var i in LB) LB[i].x = undefined; updSvg();
      if (S.sel) { if (stage && stage.has(S.sel)) { stage.hi(); aim(S.sel); } else { S.sel = null; S.solo = false; info.hidden = true; if (stage) stage.hi(); } } hv.classList.toggle('focus', !!S.sel);
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-mode]'); if (!b) return; var m = b.getAttribute('data-mode'); if (S.sel && m === 'op') select(null, 'keep'); setMode(m); });

    /* ---------- 指とマウス ---------- */
    var ptr = {}, last = null, pin = null, moved = 0, downT = null;
    function pts() { return Object.keys(ptr).map(function (k) { return ptr[k]; }); }
    cwrap.addEventListener('pointerdown', function (e) { if (dead || e.target.closest('.hv-cap,.hv-info,.hv-map')) return; S.spin = false; if (S.hov) { S.hov = null; stage.hi(); } ptr[e.pointerId] = [e.clientX, e.clientY]; if (e.target === stage.cv || e.pointerType !== 'mouse') try { cwrap.setPointerCapture(e.pointerId); } catch (x) { /* 取れなくても動く */ } var p = pts(); last = [e.clientX, e.clientY]; if (p.length === 1) { moved = 0; downT = e.target; } else { moved = 99; pin = null; } flying = null; hint.style.opacity = 0; });
    cwrap.addEventListener('pointermove', function (e) {
      if (!ptr[e.pointerId]) { if (e.pointerType === 'mouse') hover(e); return; } ptr[e.pointerId] = [e.clientX, e.clientY]; var p = pts(), zk = local(e)[2];
      if (p.length >= 2) { var c = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2], d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); if (pin) { S.dist = clamp(S.dist * pin.d / d, stage.R * 0.5, stage.R * 24); stage.pan((c[0] - pin.c[0]) / zk, (c[1] - pin.c[1]) / zk); } pin = { c: c, d: d }; }
      else { moved += Math.abs(e.clientX - last[0]) + Math.abs(e.clientY - last[1]); if (moved > 8) { stopAuto(); if (e.shiftKey || e.buttons === 2) stage.pan((e.clientX - last[0]) / zk, (e.clientY - last[1]) / zk); else { S.yaw += (e.clientX - last[0]) / zk * 0.0095; S.pitch = clamp(S.pitch + (e.clientY - last[1]) / zk * 0.0085, -1.45, 1.5); } } last = [e.clientX, e.clientY]; }
      S.dirty = true; S.busy = 1;
    });
    function up(e) {
      if (!ptr[e.pointerId]) return; delete ptr[e.pointerId]; pin = null; var p = pts(); last = p.length ? p[0].slice() : null;
      if (e.type === 'pointerup' && !p.length && moved <= 8) {
        var lb = downT && downT.closest ? downT.closest('.hv-lb') : null, r = local(e);
        if (lb) { for (var i in LB) if (LB[i].e === lb) { var o = LB[i].o; if (o.op) run(o.op); else { var tp = o.part || stage.near(o.p); if (tp) select(tp === S.sel ? null : tp); } } }
        else { var id = stage.pick(r[0], r[1]); if (S.mode === 'op' && sub_ === 'free' && id) { var os = opsFor(id); if (os.length === 1 && !S.sel) { run(os[0]); return; } } select(id === S.sel ? null : id); }
      }
    }
    /* マウスを重ねた部品の縁を光らせる */
    var hovT = 0;
    function hover(e) {
      if (S.sel || playing || quiz || dead || S.mode === 'wire') return; var t = performance.now(); if (t - hovT < 70) return; hovT = t; var lb = e.target.closest && e.target.closest('.hv-lb'), id = null;
      if (lb) { for (var i in LB) if (LB[i].e === lb) id = LB[i].o.part || null; } else if (e.target.closest('.hv-cap,.hv-info,.hv-map')) id = null; else { var q = local(e); id = stage.pick(q[0], q[1], true); }
      if (id !== S.hov) { S.hov = id; S.lock = 0; stage.hi(); cwrap.style.cursor = id ? 'pointer' : ''; }
    }
    cwrap.addEventListener('pointerleave', function () { if (S.hov) { S.hov = null; stage.hi(); cwrap.style.cursor = ''; } });
    cwrap.addEventListener('pointerup', up); cwrap.addEventListener('pointercancel', up); cwrap.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    cwrap.addEventListener('wheel', function (e) { if (dead || e.target.closest('.hv-info')) return; e.preventDefault(); flying = null; S.dist = clamp(S.dist * (e.deltaY > 0 ? 1.09 : 0.92), stage.R * 0.5, stage.R * 24); S.dirty = true; }, { passive: false });

    /* ---------- 時間 ---------- */
    var seen = true, slow = 0, idle = 0, moveL = false;
    function step(dt) {
      S.t += dt;
      if (exT !== null && S.mode === 'exp') { exT = Math.min(1, exT + dt / 1.3); S.ex = exT; exIn.value = Math.round(exT * 100); exBox.querySelector('b').textContent = exIn.value + '%'; need = true; if (exT >= 1) exT = null; }
      if (anims.length) { for (var i = anims.length - 1; i >= 0; i--) { var a = anims[i]; a.t = Math.min(1, a.t + dt / a.d); S.vis[a.k] = a.a + (a.b - a.a) * ease(a.t); if (a.t >= 1) { S.vis[a.k] = a.b; anims.splice(i, 1); } } need = true; }
      if (playing) { playing.w -= dt; if (playing.w <= 0) next(); }
      if (O && S.mode === 'op' && sub_ === 'free' && O.tick) { var ev = O.tick(L, S.vis, dt, !!playing); if (ev === true) need = true; else if (ev && !playing) play(ev, false); }
      if ((readT -= dt) < 0 && O && S.mode === 'op' && sub_ === 'free') { readT = 0.15; drawReads(); }
      if (S.auto) { S.yaw += dt * 0.35; S.dirty = true; } if (S.solo && S.spin && !flying && !S.reduce) { S.yaw += dt * 0.5; S.dirty = true; }
      if (S.lock < 9) { if (S.lock < 1.2) S.dirty = true; S.lock += dt; }
      var ft = playing ? (S.hi ? 0.4 : 0) : quiz && S.hi ? 0.85 : S.sel && !S.miss ? 1 : 0; if (S.fo !== ft) { S.fo += (ft - S.fo) * (S.reduce ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(S.fo - ft) < 0.004) S.fo = ft; S.dirty = true; }
      if (tour && !tour.pause) { if (!tour.wait) tour.w -= dt; else tour.w = Math.max(tour.w - dt * 0.8, 0.8); var tb = info.querySelector('.tbar i'); if (tb) tb.style.width = Math.round((tour.i + 1 - clamp(tour.w / tour.d, 0, 1)) / tour.q.length * 100) + '%'; if (tour.w <= 0) tourGo(tour.i + 1); }
      if (flying) { flying.t = Math.min(1, flying.t + dt / 0.75); var k = ease(flying.t), A = flying.a, Z = flying.b; ['yaw', 'pitch', 'dist', 'lx', 'ly'].forEach(function (q) { if (Z[q] !== undefined) S[q] = A[q] + (Z[q] - A[q]) * k; }); if (Z.target) S.target = [0, 1, 2].map(function (j) { return A.target[j] + (Z.target[j] - A.target[j]) * k; }); if (flying.t >= 1) flying = null; S.dirty = true; }
      if (need && stage) { stage.rebuild(); need = false; }
    }
    function setPip() {
      var on = playing && S.hi && S.mode === 'op'; if (!on) {
        if (!pipEl.hidden) { pipEl.hidden = true; } stage.pip(null); var W0 = stage.size()[0], mz = Math.round(clamp(W0 * 0.27, 92, 170)), mo = S.sel && !S.solo && !stage.lowres; if (mo) { var y0 = S.target; S.target = stage.ctr; mo = S.dist < stage.fitDist(S.yaw, S.pitch, 0.93, 0.84) * 0.72; S.target = y0; }
        mapEl.hidden = !mo; if (mo) { var mh = Math.round(mz * 0.8), rx = info.hidden || W0 < 640 ? 8 : info.offsetWidth + 18; mapEl.style.cssText = 'width:' + mz + 'px;height:' + mh + 'px;top:8px;right:' + rx + 'px'; stage.map([W0 - mz - rx, 8, mz, mh]); } return;
      } mapEl.hidden = true;
      var W = stage.size()[0], w = Math.min(230, Math.round(W * 0.44)), h = Math.round(w * 0.86), y = banner.offsetHeight + 14; pipEl.hidden = false; pipEl.style.cssText = 'width:' + w + 'px;height:' + h + 'px;top:' + y + 'px;right:8px'; var n = parts[S.hi] ? short(parts[S.hi].name) : ''; if (pipEl.n !== n) { pipEl.firstChild.textContent = n; pipEl.n = n; }
      stage.pip(S.hi, [W - w - 8, y, w, h]);
    }
    function frame(snap) { if (S.mode === 'wire' || dead) return; setPip(); stage.render(S.t); moveL = layLabels(snap); S.dirty = false; }
    var prev = 0, acc = 0;
    function loop(ts) {
      requestAnimationFrame(loop); var dt = prev ? (ts - prev) / 1000 : 0.016; prev = ts; if (!seen || dead || document.hidden) return; dt = Math.min(dt, 0.06);
      step(dt); acc += dt; var ani = stage.moving() || (S.mode === 'op' && O && sub_ === 'free');
      if (S.dirty || moveL || (ani && acc > 0.03)) { frame(); acc = 0; var act = S.busy || S.auto || flying || anims.length; if (act && !stage.lowres) { slow = dt > 0.042 ? slow + 1 : Math.max(0, slow - 1); if (slow > 10) { stage.lowres = true; stage.resize(); } } S.busy = 0; idle = 0; }
      else if (stage.lowres && (idle += dt) > 0.5 && !ani) { stage.lowres = false; slow = 6; stage.resize(); frame(); stage.lowres = false; idle = 0; }
    }
    if (stage) {
      if (window.IntersectionObserver) new IntersectionObserver(function (en) { seen = en[0].isIntersecting; }, { rootMargin: '80px' }).observe(stageBox);
      stage.resize(); goStep(0, true); S.st = SC.length ? stepState(0, 0) : S.st; settle(S.st); setMode('ext'); step(0); home(true, model.view); frame(true);
      if (window.ResizeObserver) new ResizeObserver(function () { var w = stage.size()[0], h = stage.size()[1]; if (cwrap.clientWidth && (cwrap.clientWidth !== w || cwrap.clientHeight !== h) && stage.resize()) { fitCls(); if (S.sel || (quiz && S.hi)) aim(S.sel || S.hi, true); else home(true); frame(true); } }).observe(cwrap);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { for (var i in LB) LB[i].w = 0; S.dirty = true; });
      if (!window.__hvstop) requestAnimationFrame(loop);
    } else { setMode('wire'); goStep(0, true); }
    var api = { S: S, L: L, stage: stage, model: model, select: select, setMode: setMode, setSub: setSub, setCut: setCut, run: run, reset: function (s) { reset(s); }, flush: flush, goStep: goStep, setScen: function (i) { S.scen = i; goStep(0, true); }, home: home, focus: focus, tour: startTour, tourAt: function () { return tour && tour.i; }, quiz: startQuiz, step: step, frame: frame, playing: function () { return !!playing; }, queue: function () { return queue.length + (pend ? 1 : 0); }, labels: function () { return used.length; }, view: function (y, p, z, t) { flying = null; S.yaw = y; S.pitch = p; if (t) S.target = t; S.dist = homeDist() / (z || 1); S.dirty = true; } };
    root.hv = api; return api;
  }
  window.HV3D = { mount: mount };
  /* 計算や状態の動きだけを確かめるテスト用 */
  if (typeof module !== 'undefined' && module.exports) module.exports = { lathe: lathe, rbox: rbox, tube: tube, curve: curve, arc: arc };
})();
