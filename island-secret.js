// 浮き輪をすばやく3回タップ（またはクリック）すると、うきわの隠れ家（hidden-menu.html）へ。
// 海に浮かぶ浮き輪のほか、島の絵の中の赤白の浮き輪（data-secret-ring）でも同じ。
// 前のタップから 700ms 以内に続けて押すと数が進み、間があくと 0 に戻る。進み具合は輪の光で 1/3 ずつ表示する
(()=>{const main=document.querySelector('.characterFrame');if(!main)return;
const rings=[main,...document.querySelectorAll('[data-secret-ring]')],GAP=700,NEED=3;
main.setAttribute('role','button');main.setAttribute('tabindex','0');main.setAttribute('aria-label','浮き輪をすばやく3回タップでうきわの隠れ家。キーボードではEnterを3回。');
let count=0,timer=0,now=null;
function show(){for(const r of rings)r.style.setProperty('--secret-progress',(r===now?count/NEED*360:0)+'deg')}
function reset(){count=0;clearTimeout(timer);show()}
function tap(ring){if(ring!==now){now=ring;count=0}count++;clearTimeout(timer);show();
 if(count>=NEED){setTimeout(()=>{reset();(window.ukiwaNavigate||(u=>location.href=u))('hidden-menu.html')},120);return}
 timer=setTimeout(reset,GAP)}
for(const ring of rings){ring.addEventListener('click',()=>tap(ring));ring.addEventListener('contextmenu',e=>e.preventDefault())}
main.addEventListener('keydown',e=>{if((e.key==='Enter'||e.code==='Space')&&!e.repeat){e.preventDefault();tap(main)}});
document.addEventListener('visibilitychange',reset)})();
