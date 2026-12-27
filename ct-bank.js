/* CT比を選ぶ：変圧器を1台ずつ入れて合計する。電流の合成と候補選びは、ページ内の UkiwaCT を使う。 */
(() => {
  'use strict';
  const PAIR = { RS: 'R–S', ST: 'S–T', TR: 'R–T' }, KEYS = Object.keys(PAIR);
  // 入力の行 → 合計（三相の合計、単相の相間ごとの合計、相間が分からない単相の合計）
  function totals(rows) {
    const t = { three: 0, RS: 0, ST: 0, TR: 0, unknown: 0, units: 0 };
    for (const r of rows) { const k = Number(r.k) * Number(r.n); t.units += Number(r.n); if (r.p === 'three') t.three += k; else if (KEYS.includes(r.c)) t[r.c] += k; else t.unknown += k; }
    return t;
  }
  // 相間が分からない単相は、3つの相間に寄せて計算し、最大の相電流がいちばん大きいものを使う
  function solve(CT, voltage, rows) {
    const to = c => rows.map(r => ({ phase: r.p, capacity: r.k, count: r.n, connection: r.p === 'three' ? undefined : KEYS.includes(r.c) ? r.c : c }));
    const unknown = rows.some(r => r.p !== 'three' && !KEYS.includes(r.c)); let best = null;
    for (const c of unknown ? KEYS : ['RS']) { const load = CT.load({ voltage, mode: 'rated', rows: to(c) }); if (load.errors.length || load.missing.length) throw Error([...load.errors, ...load.missing].join(' ')); if (!best || load.max > best.load.max + 1e-9) best = { load, worst: unknown ? c : null }; }
    return best;
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { PAIR, totals, solve }; return; }

  const $ = id => document.getElementById(id), CT = window.UkiwaCT, form = $('ct-form'), list = $('bank'); if (!form || !list) return;
  const fmt = (n, d = 1) => n.toLocaleString('ja-JP', { maximumFractionDigits: d }), plain = v => String(v ?? '').normalize('NFKC').replace(/,/g, '').trim();
  const START = [{ p: 'single', c: 'RS', k: '100', n: '1' }, { p: 'three', c: 'RS', k: '300', n: '1' }], KEY = 'ukiwa-ct-bank';
  const copyOf = a => a.map(r => ({ ...r }));
  let rows = copyOf(START), sample = true;
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && Array.isArray(s.rows) && s.rows.length <= 30) { rows = s.rows.filter(r => r && ['single', 'three'].includes(r.p)).map(r => ({ p: r.p, c: [...KEYS, '?'].includes(r.c) ? r.c : '?', k: String(r.k ?? ''), n: String(r.n ?? '1') })); sample = false; if (s.v) $('v').value = s.v; } } catch { /* 保存できない端末 */ }
  const save = () => { sample = false; try { localStorage.setItem(KEY, JSON.stringify({ rows, v: $('v').value })); } catch { /* 保存できない端末 */ } };

  const seg = (i, key, opts, now, label) => `<div class="ctSeg" role="group" aria-label="${label}">${opts.map(([v, t]) => `<button type="button" data-i="${i}" data-key="${key}" data-v="${v}" aria-pressed="${v === now}">${t}</button>`).join('')}</div>`;
  function draw(focus) {
    list.innerHTML = rows.map((r, i) => `<li class="ctRow ${r.p}"><div class="ctTop"><b>${i + 1}</b>${seg(i, 'p', [['single', '単相'], ['three', '三相']], r.p, `変圧器${i + 1}の相数`)}<button type="button" class="ctDel" data-del="${i}" aria-label="変圧器${i + 1}を消す">×</button></div>
<div class="ctNum"><label for="k${i}">1台の容量<span class="unit"><input id="k${i}" data-i="${i}" data-key="k" inputmode="decimal" autocomplete="off"><span>kVA</span></span></label><div class="ctCnt" role="group" aria-label="変圧器${i + 1}の台数"><span>台数</span><div><button type="button" data-i="${i}" data-step="-1" aria-label="1台へらす">−</button><output>${r.n}</output><button type="button" data-i="${i}" data-step="1" aria-label="1台ふやす">＋</button></div></div></div>
${r.p === 'single' ? `<p class="ctL">つながっている相間</p>${seg(i, 'c', [...KEYS.map(k => [k, PAIR[k]]), ['?', '不明']], r.c, `変圧器${i + 1}の相間`)}` : ''}</li>`).join('');
    rows.forEach((r, i) => { $('k' + i).value = r.k; });
    $('bankNote').hidden = !sample; if (focus) { const f = list.querySelector(focus) || $(focus.replace('#', '')); if (f) f.focus({ preventScroll: false }); }
    calc();
  }
  function hold(text, error) { $('result').innerHTML = `<h2>CT比の候補</h2><p class="ctWait">${text}</p>`; $('result').classList.toggle('bad', !!error); window.UkiwaCTRecord?.clear(); }
  function calc() {
    $('condition-title').textContent = `選ぶ条件：余裕${$('margin').value || '—'}倍・二次${$('sec').value}A`; $('custom').hidden = $('source').value !== 'custom';
    document.querySelectorAll('[data-v].volt').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === plain($('v').value))));
    if (!rows.length) return hold('変圧器を足すと、ここに答えが出ます。');
    const empty = rows.findIndex(r => !plain(r.k)); if (empty >= 0) return hold(`変圧器${empty + 1}の容量を入れると、ここに答えが出ます。`);
    const clean = rows.map(r => ({ ...r, k: plain(r.k) })); let x, t;
    try { x = solve(CT, plain($('v').value), clean); t = totals(clean); } catch (e) { return hold(e.message, true); }
    const L = x.load, single = KEYS.filter(k => t[k]).map(k => `${PAIR[k]} <b>${fmt(t[k])}</b>kVA`), peak = L.max;
    const sum = [t.three ? `三相 <b>${fmt(t.three)}</b>kVA` : '', ...single.map(s => '単相 ' + s), t.unknown ? `単相 相間不明 <b>${fmt(t.unknown)}</b>kVA` : ''].filter(Boolean).map(s => `<li>${s}</li>`).join('');
    const phases = `<div class="ctBars">${['R', 'S', 'T'].map((n, i) => `<div class="${L.lines[i] > peak - 1e-6 ? 'top' : ''}"><span>${n}相</span><i><u style="width:${(L.lines[i] / peak * 100).toFixed(1)}%"></u></i><b>${fmt(L.lines[i])}A</b></div>`).join('')}</div>`;
    const worst = x.worst ? `<p class="ctWarn">相間が不明の単相は、<b>いちばん偏ったつなぎ方</b>（全部が${PAIR[x.worst]}間）で計算しています。単線結線図で相間が分かれば、CTを小さくできることがあります。</p>` : '';
    const total = `<h3>合計（${fmt(t.units)}台）</h3><ul class="ctSum">${sum}</ul><h3>一次側の電流</h3>${phases}${worst}`;
    const v = Object.fromEntries(['margin', 'sec', 'source', 'series', 'ref'].map(id => [id, $(id).value])); v.v = plain($('v').value); v.rows = clean; v.worst = x.worst && PAIR[x.worst];
    let c; try { c = CT.candidates({ current: peak, margin: v.margin, secondary: v.sec, voltage: v.v, source: v.source, customSeries: v.series, customReference: v.ref }); } catch (e) { $('result').classList.remove('bad'); $('result').innerHTML = `<h2>CT比の候補</h2><p class="ctWait"></p>${total}`; $('result').querySelector('.ctWait').textContent = e.message; window.UkiwaCTRecord.capture(L, null, e.message, v); return; }
    $('result').classList.remove('bad');
    $('result').innerHTML = `<h2>CT比の候補</h2>${c.first ? `<div class="ratio">${fmt(c.first)} / ${c.secondary} <span>A</span></div>` : '<p class="ctWait">候補の中に、足りる大きさのCTがありません。</p>'}<p class="ctWhy">いちばん大きい相 <b>${fmt(peak)}A</b> × ${fmt(c.margin, 2)}倍 ＝ <b>${fmt(c.target)}A</b>${c.first ? `<br>それ以上で、いちばん小さい定格が <b>${fmt(c.first)}A</b>` : `<br>一次定格が${fmt(c.target)}A以上のCTを、資料で探します。`}</p><ol class="ctPick" aria-label="一次定格の一覧">${c.series.map(p => `<li class="${p === c.first ? 'on' : p < c.target ? 'low' : ''}">${fmt(p)}</li>`).join('')}</ol>${total}${c.first ? `<p class="ctSec">全部が定格いっぱいのとき、CT二次は約 <b>${fmt(peak * c.secondary / c.first, 2)}A</b></p>` : ''}<a class="ctGo" href="ocr-tap-calculator.html?from=ct#commonPanel">この変圧器でOCRのタップを計算 →</a>`;
    window.UkiwaCtHandoff?.save({ v: v.v, rows: clean, ct: c.first ? [c.first, c.secondary] : null, worst: x.worst, sample }); window.UkiwaCTRecord.capture(L, c, '', v);
  }
  list.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.del) { rows.splice(Number(b.dataset.del), 1); save(); return draw(rows.length ? `[data-del="${Math.min(Number(b.dataset.del), rows.length - 1)}"]` : ''); }
    const i = Number(b.dataset.i), r = rows[i];
    if (b.dataset.step) { r.n = String(Math.min(99, Math.max(1, Number(r.n) + Number(b.dataset.step)))); save(); return draw(`[data-i="${i}"][data-step="${b.dataset.step}"]`); }
    if (b.dataset.key) { r[b.dataset.key] = b.dataset.v; save(); draw(`[data-i="${i}"][data-key="${b.dataset.key}"][data-v="${b.dataset.v}"]`); }
  });
  list.addEventListener('input', e => { const i = e.target.dataset.i; if (i === undefined) return; rows[i].k = e.target.value; save(); $('bankNote').hidden = true; calc(); });
  document.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => { if (rows.length >= 30) return; rows.push({ p: b.dataset.add, c: '?', k: '', n: '1' }); save(); draw('#k' + (rows.length - 1)); }));
  document.querySelectorAll('.volt').forEach(b => b.addEventListener('click', () => { $('v').value = b.dataset.v; save(); calc(); }));
  form.addEventListener('input', e => { if (e.target.closest('#bank')) return; if (e.target.id === 'v') save(); calc(); });
  form.addEventListener('change', e => { if (!e.target.closest('#bank')) calc(); });
  form.addEventListener('submit', e => e.preventDefault());
  let armed = 0; $('bankClear').addEventListener('click', e => { const b = e.currentTarget; if (!armed) { armed = 1; b.textContent = 'もう一度押すと消えます'; setTimeout(() => { armed = 0; b.textContent = '全部消す'; }, 3000); return; } armed = 0; b.textContent = '全部消す'; rows = []; sample = false; try { localStorage.removeItem(KEY); } catch { /* なし */ } draw(); });
  const EX = { spread: [['single', 'RS', 100], ['single', 'ST', 100], ['single', 'TR', 100]], lump: [['single', 'RS', 100, 3]], mixed: [['single', 'RS', 100], ['single', 'TR', 50], ['three', 'RS', 200], ['three', 'RS', 100]] };
  document.querySelectorAll('[data-ct-example]').forEach(b => b.addEventListener('click', () => { rows = EX[b.dataset.ctExample].map(([p, c, k, n]) => ({ p, c, k: String(k), n: String(n || 1) })); save(); draw(); list.scrollIntoView({ block: 'start' }); }));
  draw();
})();
