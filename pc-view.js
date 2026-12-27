/* スマホの「PC版サイト」表示（画面は小さいのに、ページの幅が980pxなどになる）でも読めるように、
   ページ全体を大きくする。幅の区切り(@media)と vw・vh も同じ割合で直し、スマホ向けの段組みにする。
   ふつうのスマホ表示とパソコンでは、何もしない。トップは専用の仕組み（home-island の .big）を使う */
(() => {
  'use strict';
  const root = document.documentElement, native = window.matchMedia && window.matchMedia.bind(window), Z = 1.75, KEY = 'ukiwa-pc-size';
  if (!native || !('zoom' in root.style)) return;
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const isPcView = () => {
    const side = Math.min(screen.width, screen.height), view = window.visualViewport;
    return innerWidth >= 700 && innerWidth < 1100 && innerHeight > innerWidth && ((native('(pointer:coarse)').matches && side < 600) || !!(view && view.scale < .72));
  };
  let on = false, small = read() === 'small';
  const seen = new WeakSet(), jobs = []; // jobs：元の値を覚えて、向きを変えたら戻す
  const scalePx = (text, z) => text.replace(/([\d.]+)px/g, (_, n) => +(n * z).toFixed(2) + 'px');
  const scaleView = (text, z) => text.replace(/(-?[\d.]+)([dsl]?v(?:w|h|min|max))\b/g, (_, n, unit) => +(n / z).toFixed(3) + unit);
  const VIEW = /[\d.][dsl]?v(?:w|h|min|max)\b/;

  function put(job) {
    const z = on ? Z : 1;
    if (job.media) { try { job.media.mediaText = on ? scalePx(job.text, z) : job.text; } catch { /* 読めない条件はそのまま */ } }
    else job.style.setProperty(job.name, on ? scaleView(job.text, z) : job.text, job.important);
  }
  function add(job) { jobs.push(job); if (on) put(job); }
  function walk(rules) {
    for (const rule of rules) {
      if (rule.media && /px/.test(rule.media.mediaText)) add({ media: rule.media, text: rule.media.mediaText });
      if (rule.style && VIEW.test(rule.cssText)) for (const name of [...rule.style]) {
        const text = rule.style.getPropertyValue(name);
        if (VIEW.test(text)) add({ style: rule.style, name, text, important: rule.style.getPropertyPriority(name) });
      }
      if (rule.cssRules && rule.cssRules.length) walk(rule.cssRules);
    }
  }
  function scan() {
    for (const sheet of document.styleSheets) {
      if (seen.has(sheet)) continue;
      let rules; try { rules = sheet.cssRules; } catch { seen.add(sheet); continue; }
      if (!rules || !rules.length) continue;
      seen.add(sheet); walk(rules);
      if (sheet.media && /px/.test(sheet.media.mediaText)) add({ media: sheet.media, text: sheet.media.mediaText });
    }
  }
  function apply() {
    const next = isPcView(), use = next && !small;
    if (next || on) scan();
    if (use !== on) {
      on = use; root.style.zoom = on ? Z : ''; root.classList.toggle('pcview', on); window.UkiwaZoom = on ? Z : 1;
      jobs.forEach(put); if (document.body) dispatchEvent(new Event('resize'));
    }
    button(next);
  }
  // 大きすぎると感じたら、ふつうの大きさに戻せる
  function button(show) {
    const tools = document.querySelector('.siteBar .sbTools'); let b = document.getElementById('pcSize');
    if (!show || !tools) { if (b) b.hidden = true; return; }
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.id = 'pcSize'; b.className = 'pcSize';
      b.addEventListener('click', () => { small = !small; try { localStorage.setItem(KEY, small ? 'small' : 'large'); } catch { /* 今回だけ変える */ } apply(); });
      tools.append(b);
    }
    b.hidden = false; b.textContent = small ? '字を大きく' : '字を小さく';
  }
  window.UkiwaZoom = 1;
  window.matchMedia = query => native(on && /px/.test(query) ? scalePx(query, Z) : query);
  apply();
  const again = () => { if (on) scan(); apply(); };
  addEventListener('DOMContentLoaded', again); addEventListener('load', again);
  let timer = 0; addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if (isPcView() !== (on || small)) apply(); }, 200); });
  // あとから読み込まれる書式（検索の窓・用語の窓など）にも同じ割合を使う
  document.addEventListener('load', e => { if (on && e.target.tagName === 'LINK') scan(); }, true);
  new MutationObserver(list => { if (on && list.some(m => [...m.addedNodes].some(n => n.nodeName === 'STYLE'))) scan(); }).observe(root, { childList: true, subtree: true });
})();
