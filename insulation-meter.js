/* 絶縁抵抗測定の原理：回路と絶縁抵抗を選ぶと、メガーの電圧・電流と法令の下限との比較が出る。
   数値の出どころ
   ・下限 0.1／0.2／0.4MΩ … 電気設備技術基準（省令）第58条
   ・レンジの例 … JIS C 1302 解説の使用例（共立電気計器ガイドブック）
   ・定格電流1〜1.2mA、短絡電流1.2mA以下、最大表示値 … HIOKI IR4052 取扱説明書 */
(() => {
  'use strict';
  const CIRCUITS = {
    s100: { name: '単相100V', earth: 100, limit: 0.1, range: 125 },
    s200: { name: '単相200V（単相3線）', earth: 100, limit: 0.1, range: 250 },
    t200: { name: '三相200V', earth: 200, limit: 0.2, range: 250 },
    t400: { name: '400V級', earth: 400, limit: 0.4, range: 500 }
  };
  const MAX = { 125: 250, 250: 500, 500: 2000 };
  const fix = (n, d) => String(Number(n.toFixed(d)));
  const ohm = r => r === 0 ? '0' : r < 1 ? r.toFixed(2) : r < 10 ? r.toFixed(1) : String(Math.round(r));
  const amp = ua => ua >= 1000 ? fix(ua / 1000, ua >= 10000 ? 0 : 1) + 'mA' : ua >= 10 ? Math.round(ua) + 'μA' : fix(ua, ua >= 1 ? 1 : 2) + 'μA';
  // 抵抗が「レンジの電圧÷1mA」より小さいと、電流が1〜1.2mAで頭打ちになり、電圧が下がる
  function measure(key, r) {
    const c = CIRCUITS[key], hold = c.range / 1000, over = r > MAX[c.range], ok = r >= c.limit;
    const low = r < hold, vLow = r * 1000, vHigh = Math.min(r * 1200, c.range * 1.2);
    return {
      c, r, ok, over, low, hold,
      volt: r === 0 ? '0V' : low ? `約${Math.round(vLow)}〜${Math.round(vHigh)}V` : `約${c.range}V`,
      current: r === 0 ? '1.2mA以下' : low ? '約1〜1.2mA' : '約' + amp(c.range / r),
      leak: r === 0 ? null : amp(c.earth / r * 1), leakUa: r === 0 ? Infinity : c.earth / r
    };
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { CIRCUITS, MAX, measure, ohm, amp }; return; }
  const box = document.getElementById('ir-meter'); if (!box) return;
  const $ = s => box.querySelector(s), slide = $('#ir-r');
  let key = 't200', r = 0.2;
  const toR = v => v <= 0 ? 0 : Math.pow(10, -2 + 5.5 * v / 100);
  const toV = x => x <= 0 ? 0 : Math.max(1, Math.min(100, (Math.log10(x) + 2) / 5.5 * 100));
  const round = x => x === 0 ? 0 : x < 1 ? Math.round(x * 100) / 100 : x < 10 ? Math.round(x * 10) / 10 : x < 100 ? Math.round(x) : Number(x.toPrecision(2));
  function draw() {
    const m = measure(key, r), c = m.c;
    box.querySelectorAll('[data-circuit]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.circuit === key)));
    $('#ir-now').textContent = (m.over ? c.range + 'Vレンジの上限超え' : ohm(r) + 'MΩ');
    slide.setAttribute('aria-valuetext', ohm(r) + 'メガオーム');
    $('#ir-lcd').textContent = m.over ? MAX[c.range] + '（点滅）' : ohm(r);
    $('#ir-lcd').style.fontSize = m.over ? '19px' : '31px';
    $('#ir-range').textContent = c.range + 'Vレンジ';
    $('#ir-fig-v').textContent = m.volt; $('#ir-fig-i').textContent = m.over ? '上限以下' : m.current;
    const s = $('#ir-flow'), strength = m.over ? 0.15 : r === 0 ? 1 : Math.max(0.15, Math.min(1, 1 - (Math.log10(Math.max(r, 0.1)) + 1) / 5));
    s.style.strokeWidth = (2 + 5 * strength).toFixed(1); s.style.animationDuration = (0.7 + 3.4 * (1 - strength)).toFixed(2) + 's';
    $('#ir-ins').setAttribute('fill', m.ok ? '#d7eedd' : '#f8cfc4');
    const v = $('#ir-verdict'); v.className = 'irV ' + (m.ok ? 'ok' : 'ng');
    v.innerHTML = m.ok ? `<b>法令の下限 ${c.limit}MΩ 以上</b>` : `<b>法令の下限 ${c.limit}MΩ に足りない</b>`;
    $('#ir-volt').textContent = m.volt; $('#ir-cur').textContent = m.over ? '小さすぎて表示の範囲外' : m.current;
    $('#ir-leak').textContent = r === 0 ? '地絡（つながっている）' : '約' + m.leak;
    const n = [];
    if (r === 0) n.push('0MΩでは電圧がかからない。電線が大地につながっている。外し忘れた接地（B種接地線や短絡接地器具）も疑う。');
    else if (m.low) n.push(`${c.range}Vレンジで電圧を保てるのは${m.hold}MΩまで。それより小さいと、電流が1〜1.2mAで頭打ちになり、電圧のほうが下がる。`);
    if (m.over) n.push(`${MAX[c.range]}MΩを超えると、IR4052は表示が点滅する。無限大という意味ではない。リードの断線や、開いた接点の手前で測っていないかも確かめる。`);
    if (m.ok && r < 1) n.push('IR4052の判定は、買ったときの設定が1MΩ。法令の下限以上でも、不合格側の表示になる。');
    if (key === 't400') n.push('400V級の漏れ電流は、対地400Vとして大きめに計算。中性点を接地した400V級なら、これより小さい。');
    $('#ir-note').textContent = n.join(' ');
  }
  function set(x) { r = x; slide.value = String(toV(x)); draw(); }
  slide.addEventListener('input', () => { r = round(toR(Number(slide.value))); draw(); });
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.circuit) { const at = r === CIRCUITS[key].limit; key = b.dataset.circuit; if (at) set(CIRCUITS[key].limit); else draw(); }
    else if (b.dataset.r) set(b.dataset.r === 'limit' ? CIRCUITS[key].limit : Number(b.dataset.r));
  });
  box.hidden = false; set(r);
})();
