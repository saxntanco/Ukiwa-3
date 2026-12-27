(()=>{'use strict';if(window.ukiwaAnalyticsLoaded)return;window.ukiwaAnalyticsLoaded=true;const id='G-8CLJE1SNL0',key='ukiwa-analytics-consent';let enabled=false,loaded=false;let choice='';try{choice=localStorage.getItem(key)||''}catch{}
const send=(name)=>{if(enabled&&location.hostname==='saxntanco.github.io')window.gtag('event',name,{page_location:location.origin+location.pathname,page_referrer:document.referrer?new URL(document.referrer).origin:''})};
window.ukiwaTrack=name=>{if(['game_start','game_island_day','game_island_sunset','game_island_moon','game_capture','game_complete'].includes(name))send(name)};
function start(){if(enabled)return;enabled=true;if(location.hostname!=='saxntanco.github.io')return;window['ga-disable-'+id]=false;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};if(!loaded){loaded=true;window.gtag('js',new Date());window.gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname,page_referrer:document.referrer?new URL(document.referrer).origin:'',send_page_view:true});const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(s)}send('theme_'+(['light','sunset','dark'].includes(document.documentElement.dataset.theme)?document.documentElement.dataset.theme:'light'));if(location.pathname.endsWith('/island-game.html'))send('game_start')}
function stop(){enabled=false;window['ga-disable-'+id]=true;for(const part of document.cookie.split(';')){const name=part.trim().split('=')[0];if(name==='_ga'||name.startsWith('_ga_'))for(const path of['/','/Ukiwa-3/'])for(const domain of['',';domain='+location.hostname])document.cookie=name+'=;Max-Age=0;path='+path+domain}}
/* 確認の出し方：data-consent-slot がある所（トップ）では、その場所に流し込む。ほかのページでは下の案内のすぐ上に細く出す。
   どちらも、検索欄や入力欄にかぶせない。文字を打っているあいだは、細い帯をかくす */
const css=`
.uaAsk{box-sizing:border-box;margin:0;color:#263d43!important;background:#fffaf1!important;border:1px solid #bacbc9;font:13px/1.5 "Hiragino Sans","Noto Sans JP","Yu Gothic",Meiryo,system-ui,sans-serif;text-align:left}
.uaAsk b,.uaAsk span{display:block;margin:0;color:inherit!important}.uaAsk b{font-size:14px;font-weight:700}.uaAsk a{color:#0a5f75!important;text-decoration:underline}
.uaAsk div{display:flex;gap:6px}.uaAsk button{flex:none;min-height:44px;margin:0;padding:0 12px;border:1px solid #7f9f92;border-radius:12px;background:#edf3ed!important;color:#263d43!important;font-family:inherit;font-size:13px;font-weight:700;line-height:1.2;white-space:nowrap;cursor:pointer}
.uaAsk button:focus-visible,.uaAsk a:focus-visible{outline:3px solid #ffb33f;outline-offset:2px}
.uaAsk.bar{position:fixed;z-index:70;left:0;right:0;bottom:0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:7px 12px;border-width:1px 0 0;box-shadow:0 -4px 16px #0002}
.uaAsk.bar b{font-size:13px}.uaAsk.bar a{white-space:nowrap}
.uaAsk.bar.nav{bottom:calc(62px + env(safe-area-inset-bottom,0px))}
.uaAsk.card{display:grid;gap:12px;margin:0 0 32px;padding:16px;border-radius:18px;font-size:14px;line-height:1.7}.uaAsk.card b{font-size:16px}.uaAsk.card button{flex:1;font-size:14px}
:root[data-theme="dark"] .uaAsk{color:#e6f3fb!important;background:#14304a!important;border-color:#40657f}:root[data-theme="dark"] .uaAsk a{color:#9fd8ff!important}:root[data-theme="dark"] .uaAsk button{background:#1f4362!important;color:#f2f9ff!important;border-color:#5d86a3}
@media(max-width:999px){:root:has(input:not([type=checkbox],[type=radio],[type=range],[type=button],[type=submit]):focus,textarea:focus) .uaAsk.bar{visibility:hidden}}
@media(min-width:1000px){.uaAsk.bar,.uaAsk.bar.nav{left:16px;right:auto;bottom:16px;max-width:520px;border-width:1px;border-radius:16px;padding:12px 14px}.uaAsk.card{grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:20px}.uaAsk.card button{flex:none;padding:0 20px}}
@media print{.uaAsk{display:none!important}}`;
function ready(){
  const style=document.createElement('style');style.textContent=css;document.head.append(style);
  const slot=document.querySelector('[data-consent-slot]'),box=document.createElement('aside');box.setAttribute('aria-label','アクセス解析の設定');
  const settings=document.createElement('button');
  const close=()=>{box.remove();settings.style.marginBottom='90px'};
  function open(place){
    const card=place==='slot'&&slot;box.className='uaAsk '+(card?'card':'bar'+(document.querySelector('.siteNav,.mobileNav')?' nav':''));
    box.innerHTML=(card?'<p style="margin:0"><b>アクセス解析を許可しますか？</b><span>Google Analyticsで訪問数と利用ページを集計します。許可するとCookieを使用します。計算の入力値や検索語は送信しません。<a href="analytics-info.html">詳しく見る</a></span></p>':'<p style="margin:0"><b>アクセス解析の許可</b><span>Google・Cookie使用 <a href="analytics-info.html">詳しく</a></span></p>')+'<div><button type="button" data-choice="no">許可しない</button><button type="button" data-choice="yes">許可する</button></div>';
    box.querySelectorAll('button').forEach(b=>{b.onclick=()=>{choice=b.dataset.choice;try{localStorage.setItem(key,choice)}catch{}close();if(choice==='yes')start();else stop()}});
    if(card)slot.append(box);else{document.body.append(box);settings.style.marginBottom='140px'}
  }
  settings.type='button';settings.textContent='プライバシー・アクセス解析設定';settings.style.cssText='display:block;position:relative;margin:18px auto 90px;border:0;background:transparent;color:inherit;padding:8px;text-decoration:underline;font-size:13px;cursor:pointer';settings.onclick=()=>{open('bar');box.querySelector('button').focus({preventScroll:true})};document.body.append(settings);
  if(!choice)open('slot');if(choice==='yes')start();
  document.getElementById('sceneSelect')?.addEventListener('change',e=>{if(['light','sunset','dark'].includes(e.target.value))send('theme_'+e.target.value)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
