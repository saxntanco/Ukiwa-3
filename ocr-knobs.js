/* OCRの3つのつまみを動かす図（学習用の架空の設備）。時間の式は、同じページの OCRCore（K2OCの公称式）を使う */
(function (root, make) {
  const api = make();
  if (typeof module === 'object' && module.exports) module.exports = api; else { root.UkiwaOcrKnobs = api; api.start(); }
})(typeof window === 'object' ? window : globalThis, function () {
  'use strict';
  // CT 50/5A・契約200kW・力率0.90（見本と同じ数字）
  const SITE = { r: 10, load: 19.4, avoid: 200, pick: 500, at: 90, down: .5, limit: 3, margin: .2, vcb: .06 };
  const low = SITE.down + SITE.margin, high = +(SITE.limit - SITE.margin - SITE.vcb).toFixed(2);
  const START = { tap: 3, inst: 20, dial: 2 };
  function check(v, time) {
    const pick = v.tap * SITE.r, cut = v.inst * SITE.r, t = time(SITE.at / pick, v.dial), s = t.toFixed(t < 1 ? 2 : 1);
    return { t, rows: [
      { key: 'load', ok: pick >= SITE.load * 1.2, text: `ふだんの負荷${SITE.load}Aでは動かない（${pick}Aから）`, fix: '限時タップを上げる' },
      { key: 'avoid', ok: cut > SITE.avoid, text: `突入電流${SITE.avoid}Aでは、待たずに切らない（${cut}Aから）`, fix: `瞬時タップを上げる：${cut}Aからだと、変圧器を入れたときの突入${SITE.avoid}Aで切れてしまいます` },
      { key: 'pick', ok: cut <= SITE.pick, text: `短絡電流${SITE.pick}Aなら、待たずに切る（${cut}Aから）`, fix: `瞬時タップを下げる：${cut}Aからだと、短絡の${SITE.pick}Aでも待ってしまいます` },
      { key: 'time', ok: t >= low && t <= high, text: `${SITE.at}Aで、下位のあと・上限の前に切る（${s}秒）`, fix: t < low ? `ダイヤルを上げる：${s}秒だと、下位の機器を待てません` : `ダイヤルを下げる：${s}秒だと、上限に間に合いません` },
    ] };
  }
  function start() {
    const box = document.getElementById('ocrKnobs'), core = window.OCRCore; if (!box || !core) return;
    const $ = s => box.querySelector(s), time = (M, D) => core.nominalTime('EI', M, D), scale = { tap: core.K2OC.taps, inst: core.K2OC.inst, dial: core.K2OC.dials.filter(d => d >= .5 && d <= 10) };
    const L = 44, R = 350, T = 34, B = 236, X = a => L + (R - L) * Math.log10(a / 10) / 2, Y = s => B - (B - T) * Math.log10(s / .05) / 3, n = v => v.toFixed(1);
    const line = (x1, y1, x2, y2, c) => `<line class="${c}" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}"/>`, label = (x, y, t, c = '', a = 'middle') => `<text class="${c}" x="${n(x)}" y="${n(y)}" text-anchor="${a}">${t}</text>`;
    $('.knBase').innerHTML = [10, 30, 100, 300, 1000].map(a => line(X(a), T, X(a), B, 'knGrid') + label(X(a), B + 17, a === 1000 ? '1000A' : a + 'A', '', a === 1000 ? 'end' : 'middle')).join('') + [.1, 1, 10].map(s => line(L, Y(s), R, Y(s), 'knGrid') + label(L - 5, Y(s) + 4, s + '秒', '', 'end')).join('')
      + `<rect class="knLoad" x="${L}" y="${T}" width="${n(X(SITE.load) - L)}" height="${B - T}"/><rect class="knSafe" x="${n(X(SITE.avoid))}" y="${T}" width="${n(X(SITE.pick) - X(SITE.avoid))}" height="${B - T}"/>`
      + `<rect class="knGoal" x="${n(X(SITE.at) - 6)}" y="${n(Y(high))}" width="12" height="${n(Y(low) - Y(high))}" rx="3"/>`
      + label(X(SITE.load), B + 36, '負荷', 'knSmall') + label(X(SITE.avoid), B + 36, '突入', 'knSmall') + label(X(SITE.pick), B + 36, '短絡', 'knSmall')
      + [SITE.load, SITE.avoid, SITE.pick].map(a => line(X(a), B, X(a), B + 23, 'knTick')).join('');
    function draw() {
      const v = {}; for (const k of ['tap', 'inst', 'dial']) { const i = $(`[data-knob="${k}"]`); v[k] = scale[k][+i.value]; const t = k === 'dial' ? 'D' + v[k] : v[k] + 'A'; $(`[data-out="${k}"]`).textContent = t; i.setAttribute('aria-valuetext', t); }
      const a0 = v.tap * SITE.r, a1 = v.inst * SITE.r, res = check(v, time); let d = '', end = B;
      for (let i = 0; i <= 140; i++) { const a = a0 * 1.004 * Math.pow(a1 / (a0 * 1.004), i / 140), s = time(a / a0, v.dial); if (!(s <= 50)) continue; end = Math.min(B, Y(s)); d += (d ? 'L' : 'M') + n(X(a)) + ' ' + n(end); }
      $('.knTap').setAttribute('d', `M${n(X(a0))} ${T}V${B}`); $('.knCurve').setAttribute('d', d || 'M0 0'); $('.knInst').setAttribute('d', `M${n(X(a1))} ${n(end)}V${B - 2}H${R}`);
      const p = $('.knPoint'); p.setAttribute('cx', n(X(SITE.at))); p.setAttribute('cy', n(Math.max(T, Math.min(B, Y(res.t)))));
      const bad = res.rows.filter(r => !r.ok);
      $('.knList').innerHTML = res.rows.map(r => `<li class="${r.ok ? 'ok' : 'ng'}"><b aria-hidden="true">${r.ok ? '✓' : '×'}</b><span>${r.text}<i class="knSr">${r.ok ? '：合っている' : '：合っていない'}</i></span></li>`).join('');
      $('.knSay').textContent = bad.length ? `あと${bad.length}つ。${bad[0].fix}。` : '4つとも合いました。'; $('.knSay').classList.toggle('ok', !bad.length);
    }
    const set = v => { for (const k in v) $(`[data-knob="${k}"]`).value = scale[k].indexOf(v[k]); draw(); };
    for (const k in scale) { const i = $(`[data-knob="${k}"]`); i.max = scale[k].length - 1; i.addEventListener('input', draw); }
    document.addEventListener('click', e => { const b = e.target.closest('[data-kn-set]'); if (!b) return; const [tap, inst, dial] = b.dataset.knSet.split(',').map(Number); set({ tap, inst, dial }); if (!box.contains(b)) box.scrollIntoView({ block: 'start' }); });
    set(START);
  }
  return { SITE, START, low, high, check, start };
});
