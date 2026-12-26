// 浮き輪をすばやく3回タップ（クリック）すると、隠しページへ。押しても見た目は変えない（まわりに気づかれないように）。
// 海に浮かぶ浮き輪のほか、島の絵の中の赤白の浮き輪（data-secret-ring）でも同じ。
// 前のタップから 700ms 以内に続けて押すと数が進み、間があくと 0 に戻る
(()=>{const main=document.querySelector('.characterFrame');if(!main)return;
const rings=[main,...document.querySelectorAll('[data-secret-ring]')],GAP=700,NEED=3;
let count=0,timer=0,now=null;
function reset(){count=0;clearTimeout(timer)}
function tap(ring){if(ring!==now){now=ring;count=0}count++;clearTimeout(timer);
 if(count>=NEED){reset();(window.ukiwaNavigate||(u=>location.href=u))('hidden-menu.html');return}
 timer=setTimeout(reset,GAP)}
for(const ring of rings){ring.addEventListener('click',()=>tap(ring));ring.addEventListener('contextmenu',e=>e.preventDefault())}
document.addEventListener('visibilitychange',reset)})();
