/* トップの検索：ページ・用語・日誌を、ひとつの言葉でまとめてさがす（画面に出すのは home-island.js の find）
   用語は glossary-data.js、日誌は pukapuka-diary.html をその場で読むので、記事や用語を足しても、ここは直さなくてよい。 */
(function (root, make) {
  const api = make();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.UkiwaFind = api;
})(typeof window === 'object' ? window : globalThis, function () {
  'use strict';
  // 全角・半角、大文字・小文字、カタカナ・ひらがな、ハイフンや中黒のちがいを無視する
  const fold = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[\s・\-‐–−]/g, '');
  const words = q => String(q || '').split(/[\s　]+/).map(fold).filter(Boolean);
  const all = (text, ws) => ws.every(w => text.includes(w));
  const order = list => list.map((r, i) => [r[0], i, r[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(r => r[2]);

  function pages(contents, ws) {
    return order((contents || []).map(x => {
      const a = fold(x.title), h = [...String(x.tags || '').split(/\s+/), x.category, x.description].map(fold).join('|');
      let met = 0, score = 0; for (const w of ws) { const s = a.includes(w) ? 3 : h.includes(w) ? 1 : 0; if (s) met++; score += s; }
      return [-(met * 10 + score), x, met];
    }).filter(r => r[2]));
  }
  // 用語：名前がぴったり → 名前の先頭 → 名前の一部 → 意味の文
  let kept = null, keptFrom = null;
  function terms(glossary, extra, ws) {
    if (!glossary || !ws.length) return [];
    if (keptFrom !== glossary) {
      const more = new Map((extra || []).map(e => [e.id, e])); keptFrom = glossary;
      kept = glossary.map(([abbr, en, ja, kana, cat, desc, , id]) => {
        const e = more.get(id), names = [abbr, ja, ja.replace(/（.*?）/g, ''), kana, en, ...(e ? e.aliases : [])].filter(Boolean).map(fold);
        const text = e ? e.definition : desc;
        return { abbr, ja, kana, cat, id, desc: text, names, key: names.join('|'), text: fold(text) };
      });
    }
    const whole = ws.join('');
    return order(kept.map(x => {
      const r = x.names.includes(whole) ? 0 : x.names.some(n => n.startsWith(whole)) ? 1 : all(x.key, ws) ? 2 : all(x.key + '|' + x.text, ws) ? 3 : -1;
      return [r, Object.assign({ exact: r === 0 }, x)];
    }).filter(r => r[0] >= 0));
  }
  // 日誌：目次の題名 → 本文。どちらも新しい順
  function diary(entries, ws) {
    if (!ws.length) return [];
    return order((entries || []).map(x => { const inTitle = all(x.head, ws); return [inTitle ? 0 : all(x.head + '|' + x.body, ws) ? 1 : -1, Object.assign({}, x, { inTitle })]; }).filter(r => r[0] >= 0));
  }
  function readDiary(doc) {
    return [...doc.querySelectorAll('.diary-contents li a[href^="#"]')].map(a => {
      const id = a.getAttribute('href').slice(1), article = doc.getElementById(id); if (!article) return null;
      const title = (a.querySelector('b') || a).textContent.trim(), time = a.querySelector('time'), copy = article.cloneNode(true);
      copy.querySelectorAll('script,style,svg').forEach(n => n.remove());
      const raw = copy.textContent.replace(/\s+/g, ' ').trim(), h2 = article.querySelector('h2');
      return { href: 'pukapuka-diary.html#' + id, title, date: time ? time.textContent.trim() : '', raw, head: fold(title + '|' + (h2 ? h2.textContent : '')), body: fold(raw) };
    }).filter(Boolean);
  }
  // 見つかった言葉の前後を、1行ぶんだけ切り出す
  function snippet(raw, ws, size) {
    const at = []; let flat = '';
    for (let i = 0; i < raw.length; i++) { const f = fold(raw[i]); for (let k = 0; k < f.length; k++) at.push(i); flat += f; }
    const hit = ws.map(w => flat.indexOf(w)).filter(i => i >= 0); if (!hit.length) return '';
    const from = Math.max(0, at[Math.min(...hit)] - 10), to = Math.min(raw.length, from + (size || 44));
    return (from ? '…' : '') + raw.slice(from, to).trim() + (to < raw.length ? '…' : '');
  }
  function search(q, data) {
    const ws = words(q), t = terms(data.glossary, data.extra, ws), exact = t.filter(x => x.exact);
    let p = ws.length ? pages(data.pages, ws) : [];
    // ひらがなで打ったときは、用語の漢字に直してページをさがす（しゃだんき → 遮断器）
    if (!p.length && exact.length) p = pages(data.pages, [fold(exact[0].ja.replace(/（.*?）/g, ''))]);
    return { words: ws, pages: p, terms: t, exact, diary: diary(data.diary, ws) };
  }
  /* 言葉から直接開くページの手直し。型式の一覧（?q=）に、用語の名前をそのまま渡すと0件になることがある。
     継電器の名前は略語に直して渡し、それ以外の用語は用語の説明を先に出す。 */
  function route(d, exact) {
    if (!d || !exact.length || !d[0].includes('?q=')) return d;
    const relay = exact.find(x => x.cat === 'relay');
    if (relay && d[0].startsWith('protective-relay.html')) return relay.abbr ? ['protective-relay.html?q=' + encodeURIComponent(relay.abbr), '継電器の型式で「' + relay.abbr + '」'] : d;
    return null;
  }
  /* 日誌のページは大きいので、トップの更新欄と検索で同じ1回ぶんを使う。
     no-cache は「変わっていなければ手元のものを使う」。書き足した日誌は、すぐに出る */
  let page = null;
  const diaryPage = () => page || (page = fetch('pukapuka-diary.html', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
    .then(t => new DOMParser().parseFromString(t, 'text/html')).catch(e => { page = null; throw e; }));
  return { fold, words, pages, terms, diary, readDiary, diaryPage, snippet, search, route };
});
