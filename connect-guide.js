/* 耐圧試験のつなぎ方：選んだ機器だけを出し、手順の番号を押すと図のその部分だけを濃くする。
   このファイルが読めないときは、全部の機器が順にならぶ */
(() => {
  'use strict';
  const panels = [...document.querySelectorAll('.wcP')], nav = document.querySelector('.which');
  if (!panels.length || !nav) return;
  document.documentElement.classList.add('wc-on');
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const at = hash => { try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch { return null; } };

  function show(panel, move) {
    panels.forEach(p => p.classList.toggle('on', p === panel));
    nav.querySelectorAll('a').forEach(a => { if (a.getAttribute('href') === '#' + panel.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    step(panel, 0);
    if (move) panel.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
  }
  function step(panel, n) {
    if (n) panel.dataset.step = n; else delete panel.dataset.step;
    panel.querySelectorAll('.wcBtns button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === String(n))));
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (a) {
      const to = a.getAttribute('href') || '', target = to.length > 1 && to[0] === '#' && at(to);
      if (target && target.matches('.wcP')) { e.preventDefault(); show(target, true); try { history.pushState(null, '', to); } catch { /* 移動だけする */ } }
      return;
    }
    const s = e.target.closest('.wcBtns button,.wcList li');
    if (s) { const p = s.closest('.wcP'); step(p, p.dataset.step === s.dataset.s ? 0 : s.dataset.s); }
  });
  const byHash = move => {
    const t = location.hash.length > 1 && at(location.hash), p = t && t.closest('.wcP');
    if (p) show(p, move); else if (!t) show(panels[0], false);
  };
  addEventListener('hashchange', () => byHash(true));
  addEventListener('popstate', () => byHash(true));
  show(panels[0], false); byHash(true);
  addEventListener('load', () => { const t = at(location.hash || '#'); if (t && t.matches('.wcP')) t.scrollIntoView({ block: 'start' }); });
})();
