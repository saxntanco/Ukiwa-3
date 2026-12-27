/* 長い読みもの：見出しを押した所だけ開く（見た目は fold-guide.css）。
   HTMLには全文を置いたまま、data-fold の節をたたむ。リンク・検索・印刷からは自動で開く */
(() => {
  'use strict';
  const sections = [...document.querySelectorAll('[data-fold]')].filter(s => s.querySelector(':scope>[data-fh]'));
  if (!sections.length) return;
  const labels = new Map();
  document.querySelectorAll('[data-fold-nav] a[href^="#"]').forEach(a => labels.set(a.hash.slice(1), a.textContent.trim().replace(/^[①-⑳]|^\d+\.\s*/, '')));
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const buttons = new Map();
  const plain = t => t.replace(/[\s、。・「」『』？?！!：:（）()0-9①-⑳]/g, '');

  function set(section, on, keep) {
    section.toggleAttribute('data-fold-open', on);
    buttons.get(section).setAttribute('aria-expanded', String(on));
    if (on && !section.querySelector(':scope>.foldEnd')) {
      const end = document.createElement('button');
      end.type = 'button'; end.className = 'foldEnd'; end.textContent = 'ここをとじる';
      end.addEventListener('click', () => { set(section, false); section.scrollIntoView({ block: 'start', behavior: 'instant' }); buttons.get(section).focus({ preventScroll: true }); });
      section.append(end);
    }
    if (!keep && section.id) { try { history.replaceState(null, '', on ? '#' + section.id : location.pathname + location.search); } catch { /* 保存できなくても動く */ } }
    if (on) dispatchEvent(new Event('resize'));
    all.textContent = sections.every(s => s.hasAttribute('data-fold-open')) ? '全部とじる' : '全部ひらく';
  }
  function reveal(target) {
    for (let p = target; p; p = p.parentElement) {
      if (p.tagName === 'DETAILS') p.open = true;
      if (buttons.has(p) && !p.hasAttribute('data-fold-open')) set(p, true, true);
    }
  }
  const find = hash => { try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch { return null; } };

  const bar = document.createElement('div'), all = document.createElement('button');
  bar.className = 'foldAll'; bar.dataset.noTermHelp = ''; all.type = 'button';
  bar.append('見出しを押すと開きます', all);
  sections.forEach(section => {
    const head = section.querySelector(':scope>[data-fh]'), h2 = head.matches('h2') ? head : head.querySelector('h2');
    const button = document.createElement('button'), text = document.createElement('span');
    button.type = 'button'; button.className = 'fhBtn'; text.className = 'fhText';
    text.append(...h2.childNodes);
    const label = labels.get(section.id);
    if (label && !plain(text.textContent).includes(plain(label))) { const l = document.createElement('span'); l.className = 'fhLabel'; l.textContent = label; button.append(l); }
    button.append(text); h2.append(button); buttons.set(section, button);
    head.addEventListener('click', e => {
      if (e.target.closest('a,input,select,label') || (e.target.closest('button') && !e.target.closest('.fhBtn'))) return;
      const on = !section.hasAttribute('data-fold-open'), top = head.getBoundingClientRect().top;
      set(section, on);
      if (top < 0) section.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  });
  sections[0].before(bar);
  sections.forEach(s => set(s, s.hasAttribute('data-fold-open'), true));
  all.addEventListener('click', () => { const on = !sections.every(s => s.hasAttribute('data-fold-open')); sections.forEach(s => set(s, on, true)); });

  // ページの中のリンクと、外から来た「#場所」は、開いてから移動する
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || !a.hash || a.hash.length < 2) return; // 図の中のリンクには hash がない
    const target = find(a.hash); if (!target) return;
    reveal(target);
    if (a.hash === location.hash) { e.preventDefault(); target.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' }); }
  }, true);
  const byHash = () => { const target = location.hash.length > 1 && find(location.hash); if (target) { reveal(target); target.scrollIntoView({ block: 'start', behavior: 'instant' }); } };
  addEventListener('hashchange', byHash);
  let before = [];
  addEventListener('beforeprint', () => { before = sections.filter(s => !s.hasAttribute('data-fold-open')); before.forEach(s => s.setAttribute('data-fold-open', '')); });
  addEventListener('afterprint', () => before.forEach(s => s.removeAttribute('data-fold-open')));
  window.UkiwaFold = { open: reveal };
  byHash();
})();
