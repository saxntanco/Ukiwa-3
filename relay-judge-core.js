/* 継電器の判定範囲：OCR・GR・DGR 以外の継電器の計算（表示は relay-judge-range.html）
   値の出どころ
   [O1] オムロン K2OV/K2UV データシート CSM_K2OV_K2UV_DS_J_1_15 p.3-4・p.16
   [O2] オムロン K2ZC-N ユーザーズマニュアル p.82-83（OVGR ZPD形）・p.90（OVGR EVT形）・p.99（OVR）・p.105-106（UVR）・p.119-121（DSR）・p.127（UFR）・p.133（OFR）・p.140-141/148/155-156（RPR）・p.163-165/171/179-181（UPR）
   [O3] オムロン KP-PRRV-CPC 取扱説明書 5671766-2（サイト内のアンチョコで照合ずみ）
   [M1] 三菱電機 MELPRO-A カタログ K-K06-0-CA550 p.37-52・p.61-65
   [F1] 富士電機 DUT 取扱説明書（サイト内の DUT 試験シートで照合ずみ）
   [S1] サイト内の 3Eリレー試験シート（SE-KP1N・成績書の基準）  [O4] オムロン K2CM データシート DS_J_6_10 p.3・p.14-15  [O5] オムロン K6EL データシート DS_J_9_12 p.3・p.8 */
/* 行の c は「中心 ± 幅」で決まる項目の中心の値。表示は relay-judge-range.html が c と上限から ± を作る。
   資料が範囲だけを決めている項目（0.1〜0.3秒、105〜125% など）には付けない */
(function (root) {
  'use strict';
  var R3 = Math.sqrt(3), ok = function (v) { return typeof v === 'number' && isFinite(v) && v > 0; }, okz = function (v) { return typeof v === 'number' && isFinite(v) && v >= 0; };
  function f(v, d) { if (!isFinite(v)) return '—'; return Number(v.toPrecision(4)).toLocaleString('ja-JP', { maximumFractionDigits: d === undefined ? 4 : d }); }
  function b(x) { return '<b>' + x + '</b>'; }
  function rng(lo, hi, u) { return f(lo) + ' 〜 ' + f(hi) + ' ' + u; }
  /* 時間の許容：割合と最小誤差（秒）の大きいほう */
  function band(t, p, min) { var d = Math.max(t * p, min || 0); return [Math.max(0, t - d), t + d, d]; }
  function tRow(key, title, cond, t, tol) {
    if (!okz(t)) return { key: key, title: title, unit: 's', cond: cond, range: '時間整定を入力' };
    var r = tol(t); return { key: key, title: title, unit: 's', cond: cond, range: r.lo > 0 ? rng(r.lo, r.hi, 's') : f(r.hi) + ' s 以下', lo: r.lo, hi: r.hi, c: r.lo > 0 ? r.c : undefined, note: r.note };
  }
  function pctTol(p, min) { return function (t) { if (!ok(t)) return { lo: 0, hi: min || 0, note: '時間整定 0 秒の判定値は資料にない。取説で確認する。' }; var x = band(t, p, min); return { lo: x[0], hi: x[1], c: t, note: '整定 ' + f(t) + ' s の ±' + p * 100 + '%' + (min ? '（最小 ±' + min * 1000 + 'ms）' : '') + '。' }; }; }
  function dutTol(t) { return t > 0 ? { lo: Math.max(0, t - 0.07), hi: t + 0.07, c: t, note: '定限時（C00）の値。整定 ±0.07 s。' } : { lo: 0, hi: 0.07, note: '0 秒整定は 0.070 s 以下。' }; }
  function table(head, rows) { return { head: head, rows: rows }; }

  /* ---------- OVGR ---------- */
  var VO = {
    zpd: { n: 'オムロン K2GV-N□C・KP-PRRV（ZPD）', u: '%', taps: [2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7.5, 10, 12.5, 15, 20, 25, 30], tol: 0.25, time: pctTol(0.05, 0.05), src: 'K2ZC-N ユーザーズマニュアル p.82-83、KP-PRRV-CPC 取扱説明書', extra: 'KP-PRRV は 12% と 12.5% の表記が資料の中でも分かれているので、目盛は現物で確かめる。' },
    a3: { n: '三菱 MVG-A3（ZVT）', u: '%', taps: [2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 25, 30], tol: 0.25, time: melT, src: 'MELPRO-A カタログ p.48-52' },
    a4: { n: '三菱 MVG-A4（EVT）', u: '%', novolt: true, taps: [2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 25, 30], tol: 0.10, time: melT, src: 'MELPRO-A カタログ p.61-65' },
    nt: { n: 'オムロン K2ZC-K2GV-NT（EVT）', u: 'V', tol: 0.05, time: pctTol(0.10, 0.05), src: 'K2ZC-N ユーザーズマニュアル p.90' },
    dut: { n: '富士 DUT（EVT・定限時）', u: 'V', tol: 0.05, time: dutTol, src: 'DUT 取扱説明書', extra: '反限時（C1）で使う台は、<a href="dut-relay-test-sheet.html">DUT 試験シート</a>の早見表で見る。' }
  };
  function melT(t) { return t > 0 ? pctTol(0.10, 0)(t) : { lo: 0, hi: 0.06, note: '瞬時整定は 60ms 以下。' }; }
  function ovgr(v) {
    var m = VO[v.model], s = v.set, full = ok(v.sys) ? v.sys / R3 : NaN, prim = m.u === '%' && !m.novolt && isFinite(full), k = prim ? full / 100 : 1, u = prim ? 'V' : m.u, o = ok(s), lo = s * (1 - m.tol), hi = s * (1 + m.tol), F = function (x) { return prim ? f(x * k, 1) : f(x); }, G = function (a, z) { return F(a) + ' 〜 ' + F(z) + ' ' + u; }, r = [];
    r.push({ key: prim ? 'pickV' : 'pick', title: '最小動作電圧', unit: u, cond: '零相電圧を 0 から徐々に上げ、動作した値を読む。判定：整定値の ±' + m.tol * 100 + '%', range: o ? G(lo, hi) : '整定を入力', sub: o && prim ? '整定 ' + f(s) + '% ＝ ' + F(s) + ' V（一次側の値）。割合では ' + f(lo) + ' 〜 ' + f(hi) + '%' : '', lo: o ? lo * k : undefined, hi: o ? hi * k : undefined, c: o ? s * k : undefined, dp: prim ? 1 : 4 });
    r.push(tRow('time', '動作時間', o ? '0 V から ' + b(F(s * 1.5) + ' ' + u) + '（整定の150%' + (prim ? '＝' + f(s * 1.5) + '%' : '') + '）へ急変させる' : '整定を入力', v.time, m.time));
    return { rows: r, src: m.src, note: (prim ? '完全地絡電圧 ' + f(full, 0) + ' V ＝ 100%。電圧は、ZPD の一次側（3相一括）に加えるときの値で、試験端子や継電器の Y1・Y2 に加える値ではない。' : '継電器へ直接加える値。') + (m.extra || ''),
      table: m.taps ? table(['整定', '動作値の範囲', '時間試験の入力'], m.taps.map(function (t) { return [f(t) + '%', G(t * (1 - m.tol), t * (1 + m.tol)), F(t * 1.5) + ' ' + u]; })) : null, times: m.time };
  }

  /* ---------- OVR・UVR ---------- */
  function movT(t) { return t > 0 && t <= 0.2 ? { lo: Math.max(0, t - 0.05), hi: t + 0.05, c: t, note: '0.1・0.2 秒整定は ±50ms。' } : pctTol(0.10, 0)(t); }
  function muvT(t) { return t > 0 && t <= 0.1 ? { lo: Math.max(0, t - 0.02), hi: t + 0.02, c: t, note: '0.1 秒整定は ±20ms。' } : pctTol(0.10, 0)(t); }
  var VM = {
    omron: { n: 'オムロン K2OV・K2UV・K2ZC', ov: { from: '110 V', t: pctTol(0.10, 0.05), taps: [115, 120, 125, 130, 135, 140, 145, 150] }, uv: { from: '110 V', t: pctTol(0.10, 0.05), taps: [60, 65, 70, 75, 80, 85, 90, 95, 100] }, src: 'K2OV/K2UV データシート p.16、K2ZC-N ユーザーズマニュアル p.99・p.105-106' },
    mel: { n: '三菱 MOV-A3・MUV-A3', ov: { from: '0 V', t: movT, taps: [115, 120, 125, 130, 135, 140, 145, 150] }, uv: { from: '110 V（定格）', t: muvT, taps: [60, 65, 70, 75, 80, 85, 90, 95, 100] }, src: 'MELPRO-A カタログ p.37-47' },
    dut: { n: '富士 DUT（定限時）', ov: { from: '0 V', t: dutTol, taps: [115, 120, 125, 130, 135, 140, 145, 150] }, uv: { from: '110 V', t: dutTol, taps: [60, 65, 70, 75, 80, 85, 90, 95, 100] }, src: 'DUT 取扱説明書' }
  };
  function volt(v) {
    var m = VM[v.model], ov = v.kind === 'ov', k = ov ? m.ov : m.uv, s = v.set, o = ok(s), q = ov ? 1.2 : 0.7, r = [];
    r.push({ key: ov ? 'ovPick' : 'uvPick', title: ov ? '最小動作電圧' : '動作電圧', unit: 'V', cond: (ov ? '電圧を徐々に上げて' : '110 V から徐々に下げて') + '、動作した値を読む。判定：整定値の ±5%', range: o ? rng(s * 0.95, s * 1.05, 'V') : '整定を入力', lo: o ? s * 0.95 : undefined, hi: o ? s * 1.05 : undefined, c: o ? s : undefined });
    r.push(tRow(ov ? 'ovTime' : 'uvTime', '動作時間', o ? k.from + ' から ' + b(f(s * q) + ' V') + '（整定の' + q * 100 + '%）へ急変させる' : '整定を入力', v.time, k.t));
    r.push({ key: 'ret', title: '復帰電圧', unit: 'V', cond: '動作したあと、電圧を' + (ov ? '下げて' : '上げて') + '接点がもどる値を読む', range: '動作値の ' + (ov ? '95% 以上' : '105% 以下'), note: o ? '例：動作値が ' + f(s) + ' V なら、' + f(s * (ov ? 0.95 : 1.05)) + ' V ' + (ov ? '以上' : '以下') + '。' : '' });
    return { rows: r, src: m.src, note: v.model === 'dut' ? '反限時（C1）で使う台は、<a href="dut-relay-test-sheet.html">DUT 試験シート</a>の早見表で見る。' : '', table: table(['整定', '動作値の範囲', '時間試験の入力'], k.taps.map(function (t) { return [f(t) + ' V', rng(t * 0.95, t * 1.05, 'V'), f(t * q) + ' V']; })), times: k.t };
  }

  /* ---------- RPR・UPR（1相で試験するときの電流） ---------- */
  var PM = {
    nr: { n: 'RPR 三相平衡用 K2ZC-K2WR-NR', w: R3 * 110 * 5 / 2, c: 0.95, d: 0.05, from: 0, to: 1.05, ph: 0.3, time: pctTol(0.10, 0.05), taps: [0.25, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 10], src: 'K2ZC-N ユーザーズマニュアル p.140-141' },
    nt: { n: 'RPR 三相不平衡用 K2ZC-K2WR-NT', w: R3 * 110 * 5 / 2, c: 0.95, d: 0.10, from: 0, to: 1.10, ph: 0.3, time: pctTol(0.10, 0.05), taps: [0.25, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 10], src: 'K2ZC-N ユーザーズマニュアル p.155-156' },
    ns: { n: 'RPR 単相用 K2ZC-K2WR-NS', w: 550, c: 0.95, d: 0.05, from: 0, to: 1.05, ph: 0.3, time: pctTol(0.10, 0.05), taps: [0.25, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 10], src: 'K2ZC-N ユーザーズマニュアル p.148', extra: 'この形だけの取扱説明書には、もう一組の広い判定値（95 ±10%、時間 ±20%・最小 ±100ms）も載っている。ここでは狭いほうで計算しているので、外れたときは取説で試験の条件を確かめる。' },
    kp: { n: 'RPR KP-PRRV-CPC（専用CT）', w: R3 * 550, c: 1, d: 0.05, from: 0, to: 1.20, ph: 0, time: pctTol(0.05, 0.05), taps: [0.2, 0.4, 0.6, 0.8, 1, 1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10], src: 'KP-PRRV-CPC 取扱説明書', extra: '電流は、専用CTの一次側に流す値。継電器の端子へ直接入れない。くわしくは <a href="KP-PRRV-CPC_%E5%AE%9F%E6%A9%9F%E6%BA%96%E6%8B%A0%E3%82%A2%E3%83%B3%E3%83%81%E3%83%A7%E3%82%B3_%E3%82%B5%E3%82%A4%E3%83%88.html">KP-PRRV-CPC アンチョコ</a>。' },
    una: { n: 'UPR 三相平衡用 K2ZC-K2WU-NA', up: true, w: R3 * 110 * 5 / 2, c: 1.05, d: 0.05, from: 1.5, to: 0.95, ph: 0.3, time: pctTol(0.10, 0.05), taps: [0.5, 1, 1.5, 2, 3, 4, 6, 8, 10], src: 'K2ZC-N ユーザーズマニュアル p.163-165' },
    unt: { n: 'UPR 三相不平衡用 K2ZC-K2WU-NT', up: true, w: R3 * 110 * 5 / 2, c: 1.05, d: 0.10, from: 1.5, to: 0.90, ph: 0.3, time: pctTol(0.10, 0.05), taps: [0.5, 1, 1.5, 2, 3, 4, 6, 8, 10], src: 'K2ZC-N ユーザーズマニュアル p.179-181' },
    uns: { n: 'UPR 単相用 K2ZC-K2WU-NS', up: true, w: 550, c: 1.05, d: 0.05, ph: 0, time: pctTol(0.10, 0.05), taps: [1, 2, 4, 6, 8, 10], src: 'K2ZC-N ユーザーズマニュアル p.171' }
  };
  function power(v) {
    var m = PM[v.model], s = v.set, o = ok(s), I = function (p) { return m.w * p / 100 / 110; }, i = I(s), lo = i * (m.c - m.d), hi = i * (m.c + m.d), r = [], mA = function (a, z) { return f(a * 1000) + ' 〜 ' + f(z * 1000) + ' mA'; };
    r.push({ key: (m.up ? 'up' : 'rp') + 'Pick', title: m.up ? '動作電流（不足電力）' : '最小動作電流（逆電力）', unit: 'A', cond: '電圧 ' + b('110 V') + ' 一定、最大感度の位相で、電流を' + (m.up ? '徐々に下げる' : '徐々に上げる') + '。判定：整定値の ' + (m.c === 1 ? '±' + m.d * 100 + '%' : m.c * 100 + ' ±' + m.d * 100 + '%'), range: o ? rng(lo, hi, 'A') : '整定を入力', sub: o ? mA(lo, hi) + '・整定100%は ' + f(i) + ' A' : '', lo: o ? lo : undefined, hi: o ? hi : undefined, c: o ? i * m.c : undefined });
    if (m.ph) { var c = i * m.c; r.push({ key: (m.up ? 'up' : 'rp') + 'Ph', title: '位相特性（進み30°・遅れ30°）', unit: 'A', cond: '電圧 110 V のまま、位相を30°ずらして動作電流を読む。判定：力率1の動作値の ±30% 以下（現場試験の参考値）', range: o ? rng(c * 0.7, c * 1.3, 'A') : '整定を入力', sub: o ? '計算では ' + f(c / Math.cos(Math.PI / 6)) + ' A くらい。実測の動作値がわかれば、その ±30% で見る' : '', lo: o ? c * 0.7 : undefined, hi: o ? c * 1.3 : undefined, c: o ? c : undefined }); }
    else if (v.model === 'kp') r.push({ key: 'rpPh', title: '位相特性（±30°）', unit: 'A', cond: '電圧 110 V のまま、位相を30°ずらす', range: o ? '計算値 ' + f(i / Math.cos(Math.PI / 6)) + ' A' : '整定を入力', note: '許容幅は資料で確認できていないので、判定はしない。' });
    r.push(tRow((m.up ? 'up' : 'rp') + 'Time', '動作時間', o ? (m.to ? '電流を ' + (m.from ? b(f(i * m.from) + ' A') + '（整定の' + m.from * 100 + '%）' : '0') + ' から ' + b(f(i * m.to) + ' A') + '（整定の' + f(m.to * 100) + '%）へ急変させる' : '急変のさせ方は、単相用のページに記載がない。取説で確認する') : '整定を入力', v.time, m.time));
    return { rows: r, src: m.src, note: '定格 110V・5A で、1相だけに電圧と電流を入れるときの値。型式で、同じ%でも電流が2倍ちがうことがあるので、必ず型式を合わせる。' + (m.extra || ''),
      table: table(['整定', '動作電流の範囲', m.to ? '時間試験の電流' : '整定100%'], m.taps.map(function (t) { return [f(t) + '%', rng(I(t) * (m.c - m.d), I(t) * (m.c + m.d), 'A'), (m.to ? f(I(t) * m.to) : f(I(t))) + ' A']; })), times: m.time };
  }

  /* ---------- UFR・OFR ---------- */
  function freq(v) {
    var uf = v.kind === 'uf', s = v.set, o = ok(s), rate = Number(v.rate), t2 = uf ? s - 5 : s + 5, tt = pctTol(0.10, 0.05), bad = o && (uf ? s >= rate : s <= rate);
    return { rows: [
      { key: uf ? 'ufPick' : 'ofPick', title: '動作周波数', unit: 'Hz', cond: '定格 ' + rate + ' Hz から、周波数を徐々に' + (uf ? '下げる' : '上げる') + '。判定：整定値 ±0.1 Hz', range: !o ? '整定を入力' : bad ? (uf ? '定格より低い値を入力' : '定格より高い値を入力') : rng(Math.round((s - 0.1) * 1000) / 1000, Math.round((s + 0.1) * 1000) / 1000, 'Hz'), lo: o && !bad ? s - 0.1 : undefined, hi: o && !bad ? s + 0.1 : undefined, c: o && !bad ? s : undefined },
      tRow(uf ? 'ufTime' : 'ofTime', '動作時間', o && !bad ? b(rate + ' Hz') + ' から ' + b(f(t2) + ' Hz') + '（整定より 5 Hz ' + (uf ? '低い' : '高い') + '値）へ急変させる' : '整定を入力', v.time, tt)
    ], src: 'オムロン K2ZC-N ユーザーズマニュアル p.127・p.133（K2FU-N・K2FA-N）', note: '±0.1 Hz はオムロン K2ZC の値。ほかの型式（三菱 CPP など）は幅がちがうので、取説の値を「手入力」で使う。', times: tt };
  }

  /* ---------- DSR ---------- */
  function dsr(v) {
    var i = v.i, u = v.v, oi = ok(i), ou = ok(u), tt = pctTol(0.10, 0.05);
    return { rows: [
      { key: 'dI', title: '動作電流', unit: 'A', cond: '位相 進み180°、電圧は 20 V 以上で不足電圧の整定以下。電流を徐々に上げる。判定：整定値の ±10%', range: oi ? rng(i * 0.9, i * 1.1, 'A') : '電流整定を入力', lo: oi ? i * 0.9 : undefined, hi: oi ? i * 1.1 : undefined, c: oi ? i : undefined },
      { key: 'dV', title: '不足動作電圧', unit: 'V', cond: '電流を整定以上に流したまま、電圧を徐々に下げる。判定：整定値の ±10%', range: ou ? rng(u * 0.9, u * 1.1, 'V') : '電圧整定を入力', lo: ou ? u * 0.9 : undefined, hi: ou ? u * 1.1 : undefined, c: ou ? u : undefined },
      tRow('dT', '動作時間', oi && ou ? '電流 ' + b(f(i * 1.3) + ' A') + '（整定の130%）・電圧 ' + b(f(u * 0.7) + ' V') + '（整定の70%）・位相 進み180°を急に加える' : '整定を入力', v.time, tt),
      { key: 'dPa', title: '位相特性（進み側）', unit: '°', cond: '移相器で位相を回し、動作する境目を読む', range: '進み 115 〜 145 °', lo: 115, hi: 145, c: 130, note: '進み130° ±15°' }, { key: 'dPb', title: '位相特性（遅れ側）', unit: '°', cond: '反対側の境目を読む', range: '遅れ 75 〜 105 °', lo: 75, hi: 105, c: 90, note: '遅れ90° ±15°' }
    ], src: 'オムロン K2ZC-N ユーザーズマニュアル p.119-121（K2DS-N）', note: '電圧と電流の向きの取り方で、位相の表示が変わる。結線図と試験器の基準をそろえてから読む。', times: tt };
  }

  /* ---------- 3E ---------- */
  function motor(v) {
    var se = v.model === 'se', i = v.i, oi = ok(i), d = v.dial, x = Number(v.mul), T = ok(d) ? d * x : NaN, k2 = se ? 2.8 : 3, r = [], lo = se ? i * 1.15 * 0.9 : i * 1.05, hi = se ? i * 1.15 * 1.1 : i * 1.25, V = v.volt;
    r.push({ key: 'oc', title: '過負荷 動作値', unit: 'A', cond: se ? '整定電流から少しずつ上げる。判定：整定値×115% の ±10%' : '過負荷LEDが点滅しはじめる値を読む。判定：整定値の 105〜125%', range: oi ? rng(lo, hi, 'A') : '電流整定を入力', lo: oi ? lo : undefined, hi: oi ? hi : undefined, c: oi && se ? i * 1.15 : undefined });
    r.push({ key: 't6', title: '過負荷 動作時間（600%）', unit: 's', cond: oi ? '試験電流 ' + b(f(i * 6) + ' A') : '電流整定を入力', range: ok(T) ? rng(T * 0.9, T * 1.1, 's') : '時間目盛を入力', lo: ok(T) ? T * 0.9 : undefined, hi: ok(T) ? T * 1.1 : undefined, c: ok(T) ? T : undefined, note: ok(T) ? '整定 ' + f(d) + ' × ' + x + ' ＝ ' + f(T) + ' s の ±10%' : '' });
    r.push(se ? { key: 't2', title: '過負荷 動作時間（200%）', unit: 's', cond: oi ? '試験電流 ' + b(f(i * 2) + ' A') : '電流整定を入力', range: ok(T) ? rng(T * 2.8 * 0.7, T * 2.8 * 1.3, 's') : '時間目盛を入力', lo: ok(T) ? T * 2.8 * 0.7 : undefined, hi: ok(T) ? T * 2.8 * 1.3 : undefined, c: ok(T) ? T * 2.8 : undefined, note: '整定秒 × 2.8 の ±30%' } : { key: 't2', title: '過負荷 動作時間（200%）', unit: 's', cond: oi ? '試験電流 ' + b(f(i * 2) + ' A') : '電流整定を入力', range: ok(T) ? '目安 ' + f(T * 3) + ' s' : '時間目盛を入力', note: '整定秒 × 3 が目安。許容幅は資料にないので、判定は 600% で行う。' });
    r.push({ key: 'op', title: '欠相 動作値', unit: 'A', cond: se ? '1相を 0 にし、残りの2相の電流を上げて読む' : '1相を完全に欠相させて読む', range: oi ? f(i * (se ? 0.5 : 0.85)) + ' A 以下' : '電流整定を入力', lo: oi ? 0 : undefined, hi: oi ? i * (se ? 0.5 : 0.85) : undefined, note: '整定値の ' + (se ? '50' : '85') + '% 以下' });
    r.push(se && v.sens === 'L' ? { key: 'opT', title: '欠相 動作時間（感度L）', unit: 's', cond: oi ? '残りの2相に ' + b(f(i) + ' A') : '電流整定を入力', range: '2 〜 4 s', lo: 2, hi: 4, c: 3, note: '3 ±1 秒' } : { key: 'opT', title: '欠相 動作時間' + (se ? '（感度H）' : ''), unit: 's', cond: oi && se ? '残りの2相に ' + b(f(i) + ' A') : '1相を完全に欠相させる', range: '2 s 以下', lo: 0, hi: 2 });
    if (se || v.rev === 'v') r.push({ key: 'rv', title: '反相 動作値（電圧）', unit: 'V', cond: '反相の電圧を最小から上げて読む', range: ok(V) ? f(V * 0.8) + ' V 以下' : '定格電圧を入力', lo: ok(V) ? 0 : undefined, hi: ok(V) ? V * 0.8 : undefined, note: '定格電圧の 80% 以下' });
    else r.push({ key: 'rvI', title: '反相 動作値（電流）', unit: 'A', cond: '反相の電流を 0 から上げて読む', range: oi ? f(i * 0.5) + ' A 以下' : '電流整定を入力', lo: oi ? 0 : undefined, hi: oi ? i * 0.5 : undefined, note: '整定値の 50% 以下' });
    r.push({ key: 'rvT', title: '反相 動作時間', unit: 's', cond: se || v.rev === 'v' ? '定格電圧の反相を加える' : '反相の電流を流す', range: (se ? '0.5' : '1') + ' s 以下', lo: 0, hi: se ? 0.5 : 1 });
    return { rows: r, src: se ? '3Eリレー試験成績書の基準（<a href="3e-relay-test-sheet.html">3Eリレー 試験シート</a>と同じ値）' : 'オムロン K2CM データシート p.3・p.14-15', note: se ? 'SET-3A を使う台は、試験器の表示（アンペアターン）を巻数で割ってから比べる。' : 'K2CM の反限時形の値。起動ロック・瞬時動作の形（K2CM-Q）は動作のしかたがちがうので使わない。',
      table: table(['時間目盛', '×1（600%）', '×4（600%）'], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(function (n) { return se || n >= 2; }).map(function (n) { return [f(n), rng(n * 0.9, n * 1.1, 's'), rng(n * 3.6, n * 4.4, 's')]; })) };
  }

  /* ---------- ELR ---------- */
  function elr(v) {
    var i = v.i, o = ok(i), T = { h: [0, 0.1, '高速形は 0.1 秒以内'], a: [0.15, 0.45, '時延形 0.3 秒'], b: [0.6, 1.2, '時延形 0.8 秒'] }[v.type];
    return { rows: [
      { key: 'eI', title: '動作電流', unit: 'mA', cond: '漏れ電流を 0 から徐々に上げ、動作した値を読む。判定：定格感度電流の 50〜100%', range: o ? rng(i * 0.5, i, 'mA') : '感度電流を入力', lo: o ? i * 0.5 : undefined, hi: o ? i : undefined, note: o ? f(i * 0.5) + ' mA までは動作しないこと（定格不動作電流 50%）。' : '' },
      { key: 'eT', title: '動作時間', unit: 's', cond: o ? b(f(i) + ' mA') + '（定格感度電流）を急に流す' : '感度電流を入力', range: T[0] ? rng(T[0], T[1], 's') : f(T[1]) + ' s 以内', lo: T[0], hi: T[1], note: T[2] + '。流す電流の大きさは資料に書かれていないので、100% で試すときの値として見る。' }
    ].concat(v.type === 'h' ? [] : [{ key: 'eN', title: '慣性不動作', unit: '', cond: '時延形だけの確認', range: (v.type === 'a' ? '0.1' : '0.5') + ' s では動作しないこと' }]), src: 'オムロン K6EL データシート p.3・p.8（JIS C 8374 準拠）', note: 'ほかの型式は、時延形の時間の幅がちがう。取説の値を「手入力」で使う。',
      table: table(['定格感度電流', '動作電流の範囲', '動作しない範囲'], [30, 100, 200, 500, 1000].map(function (n) { return [f(n) + ' mA', rng(n / 2, n, 'mA'), f(n / 2) + ' mA 以下']; })) };
  }

  /* ---------- 手入力 ---------- */
  function free(v) {
    var s = v.set, o = ok(s), pl = v.lo, ph = okz(v.hi) ? v.hi : v.lo, u = v.unit, tt = v.time, okT = ok(tt), d = okT ? Math.max(tt * (okz(v.tp) ? v.tp : 0) / 100, (okz(v.tm) ? v.tm : 0) / 1000) : NaN, has = okz(pl);
    return { rows: [
      { key: 'fV', title: '動作値', unit: u, cond: has ? '判定：整定値の −' + f(pl) + '% 〜 ＋' + f(ph) + '%' : '許容差を入力', range: o && has ? rng(s * (1 - pl / 100), s * (1 + ph / 100), u) : '整定と許容差を入力', lo: o && has ? s * (1 - pl / 100) : undefined, hi: o && has ? s * (1 + ph / 100) : undefined, c: o && has && pl === ph ? s : undefined },
      { key: 'fT', title: '動作時間', unit: 's', cond: o && ok(v.mul) ? '試験入力 ' + b(f(s * v.mul / 100) + ' ' + u) + '（整定の' + f(v.mul) + '%）' : '試験入力の%を入れると、入力の値が出る', range: okT && (okz(v.tp) || okz(v.tm)) ? rng(Math.max(0, tt - d), tt + d, 's') : '時間整定と許容差を入力', lo: okT && (okz(v.tp) || okz(v.tm)) ? Math.max(0, tt - d) : undefined, hi: okT && (okz(v.tp) || okz(v.tm)) ? tt + d : undefined, c: okT && (okz(v.tp) || okz(v.tm)) && tt - d > 0 ? tt : undefined }
    ], src: '取扱説明書・成績書・社内の判定基準（自分で入力した値）', note: '比率差動・周波数変化率・三菱 CPP など、ここにない継電器はこの欄で計算する。入れた値は、この端末のブラウザーに残る。' };
  }

  function N(id, label, small, def, ph) { return { id: id, label: label, small: small, def: def, ph: ph }; }
  function S(id, label, opts, def) { return { id: id, label: label, opts: opts, def: def }; }
  function mo(o) { return Object.keys(o).map(function (k) { return [k, o[k].n]; }); }
  var DEFSET = { ovgr: { zpd: 10, a3: 10, a4: 10, nt: 15, dut: 20 } };
  var TABS = [
    { id: 'ovgr', code: 'OVGR', name: '地絡過電圧', h: 'OVGR（地絡過電圧継電器・64）', fields: [S('model', '型式', mo(VO), 'zpd'), N('set', '零相電圧整定', function (v) { return VO[v.model].u; }, 10), N('time', '動作時間整定', '秒（瞬時は 0）', 1), Object.assign(N('sys', '系統電圧', 'V（一次換算用）', 6600), { show: function (v) { return VO[v.model].u === '%' && !VO[v.model].novolt; } })], calc: ovgr, auto: function (v) { return DEFSET.ovgr[v.model]; }, unit: function (v) { return VO[v.model].u; } },
    { id: 'volt', code: 'OVR・UVR', name: '過電圧・不足電圧', h: 'OVR（過電圧・59）／UVR（不足電圧・27）', fields: [S('kind', '種類', [['ov', 'OVR 過電圧'], ['uv', 'UVR 不足電圧']], 'ov'), S('model', '型式', mo(VM), 'omron'), N('set', '電圧整定', 'V', 130), N('time', '動作時間整定', '秒', 1)], calc: volt, auto: function (v) { return v.kind === 'uv' ? 85 : 130; }, unit: function (v) { return v.kind; } },
    { id: 'power', code: 'RPR・UPR', name: '逆電力・不足電力', h: 'RPR（逆電力・67P）／UPR（不足電力・91L）', fields: [S('model', '型式', mo(PM), 'nr'), N('set', '電力整定', '%', 1), N('time', '動作時間整定', '秒', 1)], calc: power },
    { id: 'freq', code: 'UFR・OFR', name: '周波数', h: 'UFR（不足周波数・95L）／OFR（過周波数・95H）', fields: [S('kind', '種類', [['uf', 'UFR 不足周波数'], ['of', 'OFR 過周波数']], 'uf'), S('rate', '定格周波数', [['50', '50 Hz'], ['60', '60 Hz']], '50'), N('set', '周波数整定', 'Hz', 49), N('time', '動作時間整定', '秒', 1)], calc: freq, auto: function (v) { return Number(v.rate) + (v.kind === 'uf' ? -1 : 1); }, unit: function (v) { return v.kind + v.rate; } },
    { id: 'dsr', code: 'DSR', name: '短絡方向', h: 'DSR（短絡方向継電器・67S）', fields: [N('i', '電流整定', 'A', 1), N('v', '不足電圧整定', 'V', 90), N('time', '動作時間整定', '秒', 0.7)], calc: dsr },
    { id: 'motor', code: '3E', name: 'モータ保護', h: '3E（過負荷・欠相・反相）', fields: [S('model', '型式', [['se', 'オムロン SE-KP1N'], ['k2cm', 'オムロン K2CM（反限時形）']], 'se'), N('i', '電流整定', 'A', 3), N('dial', '時間目盛', '', 6), S('mul', '時間倍率', [['1', '×1'], ['4', '×4']], '1'), Object.assign(S('sens', '欠相感度', [['L', 'L'], ['H', 'H']], 'L'), { show: function (v) { return v.model === 'se'; } }), Object.assign(S('rev', '反相の検出', [['i', '電流反相'], ['v', '電圧反相（V形）']], 'i'), { show: function (v) { return v.model === 'k2cm'; } }), Object.assign(N('volt', '定格電圧', 'V', 110), { show: function (v) { return v.model === 'se' || v.rev === 'v'; } })], calc: motor },
    { id: 'elr', code: 'ELR', name: '漏電', h: 'ELR（漏電リレー・低圧）', fields: [N('i', '定格感度電流', 'mA', 200), S('type', '動作時間の種類', [['h', '高速形（0.1秒以内）'], ['a', '時延形 0.3秒'], ['b', '時延形 0.8秒']], 'h')], calc: elr },
    { id: 'free', code: '手入力', name: 'ほかの型式', h: '手入力（ここにない型式・社内の管理値）', fields: [N('set', '整定値', '', 100), S('unit', '単位', [['V', 'V'], ['A', 'A'], ['mA', 'mA'], ['%', '%'], ['Hz', 'Hz'], ['W', 'W'], ['°', '°']], 'V'), N('lo', '動作値の許容差（下）', '−%', 5), N('hi', '動作値の許容差（上）', '＋%（空欄＝下と同じ）', '', '5'), N('mul', '時間試験の入力', '整定の%', 120), N('time', '動作時間整定', '秒', 1), N('tp', '時間の許容差', '±%', 10), N('tm', '時間の最小誤差', '±ms', 50)], calc: free }
  ];
  var TIMES = [0.1, 0.2, 0.3, 0.4, 0.5, 0.7, 1, 1.5, 2, 2.5, 3, 4, 5];
  function timeTable(tol) { return table(['時間整定', '合格の範囲'], TIMES.map(function (t) { var r = tol(t); return [f(t) + ' 秒', r.lo > 0 ? rng(r.lo, r.hi, '秒') : f(r.hi) + ' 秒以下']; })); }
  var api = { TABS: TABS, timeTable: timeTable, fmt: f, defaults: function (id) { var t = TABS.filter(function (q) { return q.id === id; })[0], o = {}; t.fields.forEach(function (q) { o[q.id] = q.def === '' ? NaN : q.def; }); return o; }, calc: function (id, v) { return TABS.filter(function (q) { return q.id === id; })[0].calc(v); } };
  root.RelayJudge = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
