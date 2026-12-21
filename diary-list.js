// ぷかぷか日誌：記事カードの絞り込みと、1記事ずつの表示。
// JSが動かないときは、全カードと全記事がそのまま並ぶ。
(() => {
  'use strict';
  const CATS = [['fail', '失敗・つまずき'], ['relay', '継電器・連動'], ['withstand', '耐圧・竣工'], ['study', '研修・勉強会'], ['why', 'なんで？'], ['site', '現場・設備']];
  const PAGE = 10;
  const nav = document.querySelector('.diary-contents');
  const list = nav?.querySelector('ol');
  const articles = [...document.querySelectorAll('article.entry[id]')];
  if (!list || !articles.length) { document.documentElement.classList.remove('diary-js'); return; }
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const headOf = a => (a.querySelector('.date')?.textContent || '').trim();
  // data-cat の書き忘れがあっても、見出しの分類から拾う
  const guess = a => {
    const t = headOf(a), out = [];
    if (/継電器|連動|リレー/.test(t)) out.push('relay');
    if (/耐圧|耐力|竣工/.test(t)) out.push('withstand');
    if (/研修|勉強会/.test(t)) out.push('study');
    if (/なんで/.test(t)) out.push('why');
    return out.length ? out : ['site'];
  };
  const items = articles.map(article => {
    let li = [...list.children].find(x => x.querySelector('a')?.getAttribute('href') === '#' + article.id);
    if (!li) { li = make('li'); const a = make('a'); a.href = '#' + article.id; li.append(a); }
    const link = li.querySelector('a');
    if (!link.querySelector('b')) link.replaceChildren(make('b', '', link.textContent.trim() || article.querySelector('h2')?.textContent.trim()));
    let meta = link.querySelector('.dl-meta');
    if (!meta) { meta = make('span', 'dl-meta'); meta.append(make('time', '', headOf(article).split('｜')[0])); link.prepend(meta); }
    const known = (li.dataset.cat || '').split(/\s+/).filter(c => CATS.some(x => x[0] === c));
    const cats = known.length ? known : guess(article);
    meta.append(make('span', '', cats.map(c => CATS.find(x => x[0] === c)[1]).join('／')));
    list.append(li);
    return {article, li, cats, title: link.querySelector('b').textContent};
  });

  let cat = 'all', limit = PAGE, listY = 0, current = null;
  const filter = make('div', 'dl-filter'); filter.setAttribute('role', 'group'); filter.setAttribute('aria-label', '記事の絞り込み');
  const count = make('p', 'dl-count'); count.setAttribute('role', 'status');
  const more = make('button', 'dl-more'); more.type = 'button';
  const match = i => cat === 'all' || i.cats.includes(cat);
  function draw() {
    const hits = items.filter(match);
    items.forEach(i => { i.li.hidden = true; });
    hits.slice(0, limit).forEach(i => { i.li.hidden = false; });
    filter.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
    const rest = hits.length - limit;
    count.textContent = `${hits.length}件中 ${Math.min(limit, hits.length)}件を表示（新しい順）`;
    more.hidden = rest <= 0; more.textContent = `残り${rest}件も表示`;
  }
  [['all', 'すべて'], ...CATS].forEach(([key, name]) => {
    const n = key === 'all' ? items.length : items.filter(i => i.cats.includes(key)).length;
    if (!n) return;
    const b = make('button', '', `${name} ${n}`); b.type = 'button'; b.dataset.cat = key;
    b.addEventListener('click', () => { cat = key; limit = PAGE; draw(); });
    filter.append(b);
  });
  more.addEventListener('click', () => {
    const next = items.filter(match)[limit];
    limit = Infinity; draw(); next?.li.querySelector('a').focus({preventScroll: true});
  });
  list.before(filter, count); list.after(more);

  const back = make('a', 'dl-back', '← 記事一覧へ'); back.href = '#diary-list'; nav.after(back);
  const baseTitle = document.title;
  function pager(index) {
    const box = make('nav', 'dl-pager'); box.setAttribute('aria-label', '前後の記事');
    [[items[index - 1], '新しい記事'], [items[index + 1], '前の記事']].forEach(([item, label]) => {
      if (!item) return;
      const a = make('a'); a.href = '#' + item.article.id; a.append(make('small', '', label), item.title); box.append(a);
    });
    const a = make('a', '', '← 記事一覧へ'); a.href = '#diary-list'; box.append(a);
    return box;
  }
  function route() {
    let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (_) {}
    const target = id ? document.getElementById(id) : null;
    const article = target?.closest('article.entry') || null;
    const changed = article !== current;
    if (changed) {
      current?.classList.remove('is-open'); current?.querySelector(':scope > .dl-pager')?.remove();
      document.documentElement.classList.toggle('diary-reading', !!article);
      if (article) {
        article.classList.add('is-open');
        const index = articles.indexOf(article);
        // 要素の追加をきっかけに、visual-learning.js が図の拡大ボタンを付ける
        article.append(pager(index));
        document.title = `${items[index].title}｜ぷかぷか日誌`;
      } else document.title = baseTitle;
      current = article;
    }
    if (!article) { if (changed) requestAnimationFrame(() => scrollTo({top: listY, behavior: 'instant'})); return; }
    for (let d = target.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
    const jump = () => { if (target === article) scrollTo({top: 0, behavior: 'instant'}); else target.scrollIntoView({behavior: 'instant'}); };
    jump(); requestAnimationFrame(jump);
    if (changed && target === article) { const h = article.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({preventScroll: true}); } }
  }
  list.addEventListener('click', e => { if (e.target.closest('a')) listY = scrollY; });
  addEventListener('hashchange', route);
  draw(); route();
})();
