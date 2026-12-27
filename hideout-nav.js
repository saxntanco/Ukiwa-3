/* 隠れ家の中のページの上の帯：入口へもどる・部屋を移る。見た目は hideout-room.css */
(()=>{'use strict';
const base=new URL('.',document.currentScript.src),room=document.documentElement.dataset.room;
if(!document.querySelector('link[href*="hideout-room.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('hideout-room.css?v=room-1',base);document.head.append(css)}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
const nav=el('nav','hideout-navigation');nav.setAttribute('aria-label','うきわの隠れ家メニュー');
const back=el('a');back.href=new URL('hidden-menu.html',base);back.append('←',el('span','','隠れ家'));back.setAttribute('aria-label','うきわの隠れ家へもどる');
const details=el('details'),summary=el('summary','','部屋を移る'),links=el('div','hideout-links');summary.append(el('i'));
for(const [key,path,label] of [['den','denken-study.html','電験二種 学習室'],['boi','energy-study.html','エネルギー管理士 学習室'],['oly','olympiad.html','オリンピックの間'],['lib','library.html','うきわ図書室'],['gre','unsung-greats.html','もっと評価されていい偉人'],['wor','kumi-calendar.html','組作業カレンダー'],['ter','island-game.html','幻想の島の図鑑']]){
  const a=el('a'),pic=el('img');a.href=new URL(path,base);pic.src=new URL('assets/hideout/thumb-'+key+'.webp?v=1',base);pic.alt='';pic.loading='lazy';pic.width=66;pic.height=44;a.append(pic,label);
  if(new URL(a.href).pathname===location.pathname)a.setAttribute('aria-current','page');else if(key===room)a.dataset.here='';links.append(a)}
details.append(summary,links);nav.append(back,details);document.body.prepend(nav);document.body.classList.add('has-hideout-nav');
document.addEventListener('click',e=>{if(!nav.contains(e.target))details.open=false});nav.addEventListener('keydown',e=>{if(e.key==='Escape'){details.open=false;summary.focus()}});
})();

/* Common glossary entry point, shared by public and private lessons. */
(() => {
  if (document.querySelector('script[data-ukiwa-term-loader]')) return;
  const script = document.createElement('script');
  script.dataset.ukiwaTermLoader = 'true';
  script.src = new URL('term-help.js?v=20261227d', document.currentScript.src);
  script.defer = true;
  document.head.append(script);
})();
