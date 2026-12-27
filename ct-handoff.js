/* 「CT比を選ぶ」→「OCRのタップを計算」へ、変圧器・電圧・CT比の候補を渡す。端末の中だけで渡し、URLには入れない。 */
(root => {
  'use strict';
  const KEY = 'ukiwa-ct-to-ocr', PAIR = { RS: 'R–S', ST: 'S–T', TR: 'R–T' }, pos = v => Number.isFinite(Number(v)) && Number(v) > 0, fmt = n => Number(n).toLocaleString('ja-JP', { maximumFractionDigits: 2 });
  function save(data) { try { root.localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* 保存できない端末 */ } }
  function read() { try { return toOcr(JSON.parse(root.localStorage.getItem(KEY) || 'null')); } catch { return null; } }
  // 受け取った中身を確かめて、OCRのページの形に直す。1つでもおかしければ使わない
  function toOcr(h) {
    if (!h || !pos(h.v) || !Array.isArray(h.rows) || !h.rows.length || h.rows.length > 30) return null;
    const sum = { three: 0, RS: 0, ST: 0, TR: 0 }, each = []; let assumed = '', units = 0;
    for (const r of h.rows) {
      const n = Number(r?.n); if (!r || !pos(r.k) || !Number.isInteger(n) || n < 1 || n > 99 || !['single', 'three'].includes(r.p)) return null;
      let c = r.c; if (r.p === 'single' && !PAIR[c]) { if (!PAIR[h.worst]) return null; c = assumed = h.worst; }
      sum[r.p === 'three' ? 'three' : c] += Number(r.k) * n; units += n; for (let i = 0; i < n && each.length <= 10; i++) each.push(r.p === 'three' ? { type: '3ph', conn: 'RS', kva: String(Number(r.k)) } : { type: '1ph', conn: c, kva: String(Number(r.k)) });
    }
    // 台数が多いときは、同じ相間を1つにまとめる（電流は同じ）
    const trs = units <= 10 ? each : [...(sum.three ? [{ type: '3ph', conn: 'RS', kva: String(sum.three) }] : []), ...Object.keys(PAIR).filter(k => sum[k]).map(k => ({ type: '1ph', conn: k, kva: String(sum[k]) }))];
    const ct = Array.isArray(h.ct) && pos(h.ct[0]) && [1, 5].includes(Number(h.ct[1])) ? h.ct.map(Number) : null;
    const list = [...(sum.three ? [`三相 ${fmt(sum.three)}kVA`] : []), ...Object.keys(PAIR).filter(k => sum[k]).map(k => `単相 ${PAIR[k]}間 ${fmt(sum[k])}kVA`)];
    return { voltage: Number(h.v) / 1000, ct, trs, units, merged: units > 10, assumed: assumed && PAIR[assumed], sample: !!h.sample, list };
  }
  const api = { save, read, toOcr }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.UkiwaCtHandoff = api;
})(typeof window !== 'undefined' ? window : globalThis);
