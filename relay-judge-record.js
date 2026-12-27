/* リレーの良否を計算：測定値の判定と、記録（文章・表）を作る部分。画面の処理は relay-judge-range.html */
(function (root) {
  'use strict';
  var KEY = 'ukiwa-judge';
  function plain(h) { return String(h === undefined || h === null ? '' : h).replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); }
  // 範囲とくらべる。'' は未入力か、範囲が決まっていない
  function verdict(value, lo, hi) {
    var v = parseFloat(value), a = lo === undefined || lo === '' ? -Infinity : Number(lo), b = hi === undefined || hi === '' ? Infinity : Number(hi);
    if (!isFinite(v) || (!isFinite(a) && !isFinite(b))) return '';
    return v < a - 1e-9 ? 'low' : v > b + 1e-9 ? 'high' : 'ok';
  }
  var ranged = function (r) { return r.lo !== undefined || r.hi !== undefined; };
  // 数字の範囲がない項目（不動作試験・位相特性・復帰電圧など）は、自分で良・否を選ぶ。整定が空・ロックの項目は記録しない
  function manual(r) { return !ranged(r) && !!r.range && !/入力|ロック|^—$/.test(plain(r.range)); }
  function items(rows, measured) {
    return rows.filter(function (r) { return ranged(r) || manual(r); }).map(function (r) {
      var v = String((ranged(r) ? measured[r.key] : measured[r.key + '#v']) || '').trim(), j = ranged(r) ? verdict(v, r.lo, r.hi) : { '良': 'ok', '否': 'ng' }[measured[r.key + '#j']] || '';
      return { title: plain(r.title), cond: /<b>/.test(r.cond || '') ? plain(r.cond) : '', range: plain(r.range), value: v ? v + (r.unit && /^[-+.\d]+$/.test(v) ? ' ' + plain(r.unit) : '') : '', state: j, result: { ok: '良', low: '否（範囲より小さい）', high: '否（範囲より大きい）', ng: '否' }[j] || (v ? '判定なし' : '未測定') };
    });
  }
  function summary(list) { var done = list.filter(function (x) { return x.value || x.state; }), ng = list.filter(function (x) { return x.state && x.state !== 'ok'; }); return { all: list.length, done: done.length, ng: ng.map(function (x) { return x.title; }) }; }
  function head(d) { return [['試験日', d.date], ['場所', d.place], ['型式・製番', d.type], ['整定', d.settings]].filter(function (x) { return x[1]; }); }
  function text(d) {
    return [d.name + '　試験記録'].concat(head(d).map(function (x) { return x[0] + '：' + x[1]; }), d.list.map(function (x) { return '・' + x.title + (x.cond ? '\n　' + x.cond : '') + '\n　' + (x.value ? '測定 ' + x.value + '　' : '') + '判定範囲 ' + x.range + '　→ ' + x.result; }), d.memo ? ['所見：' + d.memo] : [], d.src ? ['判定の根拠：' + d.src] : []).join('\n');
  }
  var cell = function (s) { return String(s).replace(/[\t\r\n]+/g, ' '); };
  function table(d) {
    return [[d.name]].concat(head(d), [['試験項目', '試験条件', '判定範囲', '測定値', '判定']], d.list.map(function (x) { return [x.title, x.cond, x.range, x.value, x.result]; }), d.memo ? [['所見', d.memo]] : [], d.src ? [['判定の根拠', d.src]] : []).map(function (r) { return r.map(cell).join('\t'); }).join('\n');
  }
  function load() { try { var o = JSON.parse(root.localStorage.getItem(KEY) || 'null'); return o && typeof o === 'object' && o.f && o.m && o.info ? o : null; } catch (e) { return null; } }
  function save(o) { try { root.localStorage.setItem(KEY, JSON.stringify(o)); root.localStorage.removeItem('ukiwa-judge-free'); return true; } catch (e) { return false; } }
  var api = { plain: plain, verdict: verdict, manual: manual, items: items, summary: summary, text: text, table: table, load: load, save: save };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RelayRecord = api;
})(typeof window !== 'undefined' ? window : globalThis);
