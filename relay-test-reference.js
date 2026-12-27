/* Manufacturer reference, checked 2026-09-19. Company criteria are not inferred. */
(() => {
const togami='https://www.togami-elec.co.jp/product/sog_seigyo/product_202.php';
const omron='https://www.fa.omron.co.jp/products/family/3660/specification/';
const mitsubishi='https://www.mitsubishielectric.co.jp/dl/fa/document/catalog/pror/k-k06-0-ca550/melpro-na.pdf';
const models=[];
const test=(name,value,condition,note='')=>({name,value,condition,note});
for(const [model,shape,pc] of [['LTR-R-D','屋内・表面形',false],['LTR-R-DO','屋外・樹脂ケース',false],['LTR-R-DF','屋内・埋込形',false],['LTR-R-DOT','屋外・VT内蔵PAS用',false],['LTR-R-DB','屋内・表面形／PC接地地区',true],['LTR-R-DOB','屋外・樹脂ケース／PC接地地区',true]]){
 const angle=pc?'進み30°':'進み45°';
 models.push({model,maker:'戸上電機製作所',kind:'SOG・方向性／デジタル形',power:'AC100/110V・50/60Hz',trip:'適合するSOG開閉器と組み合わせ',scope:shape+'。以下はLTR-R方向性シリーズの共通性能。位相は零相電圧Voを基準とした零相電流Ioの進み・遅れです。標準仕様の試験位相は進み45°（遅れ45°は動作範囲の境界）。B付きのPC接地地区仕様は進み30°です。PCとはペテルゼンコイル（消弧リアクトル。戸上資料では「ペデルセンコイル」と表記）のことです。電力系統の中性点を、このコイルを介して大地につなぐ方式を採用した地区をPC接地地区と呼びます。GCR-miniの画面上の符号・設定名称は未確認のため、この位相角をそのまま符号付き数値へ置き換えないでください。',tests:[
 test('最小動作電流','整定値の ±10%','零相電圧150%・位相'+angle+'。Io整定：0.2 / 0.3 / 0.4 / 0.6A。'),
 test('最小動作電圧','整定値の ±25%','零相電流を整定値の130%で固定し、零相電圧を変化させて動作値を確認。位相'+angle+'。Vo整定：2 / 5 / 7.5 / 10%。','電圧の基準は完全地絡電圧。注入箇所と試験器の換算を公式資料で照合。'),
 test('動作時間・単体','整定時間の ±20%','Vo150%・Io130%および400%・位相'+angle+'。','開閉器連動の上限は、制御装置単体の上限に0.1秒を加算。単体値と連動値を混同しない。'),
 test('位相特性',pc?'遅れ60° / 進み120°、各 ±15°':'遅れ45° / 進み135°、各 ±15°','Vo150%・Io2A。2Aを出力できない試験器の扱いは公式資料の注記を参照。')],
 trouble:[["PC接地地区・B付きって何？","①何のため？ 電線と大地の間には静電容量があり、1線地絡時には容量性の電流が流れます。消弧リアクトルは、それを打ち消す向きの誘導性電流を流し、地絡点の電流を小さくしてアークが消えやすくなるようにします。実際の地絡電流が必ずゼロになるという意味ではありません。 ②なぜB付き？ 地絡時の電流の大きさ・位相が非接地系統とは変わるため、系統に適合する方向性保護が必要です。LTR-R-DBなどのBは戸上LTR-RのPC接地地区仕様を表し、試験位相はVoに対してIoが進み30°。標準のLTR-R-Dは進み45°です。この30°はメーカー指定の試験条件で、コイルの名称だけから決める値ではありません。 ③どこの話？ 戸上は主に四国電力管内と説明しています。ただし住所だけで決めず、供給系統・開閉器との組み合わせ・銘板の完全な型式で確認します。需要家の低圧変圧器のB種接地とは別の話で、B種接地があるからB付きにするわけではありません。"],['動作電圧が安定しない','系統側の残留電圧が試験電圧に重なる場合があります。注入位置・残留電圧・試験条件を確認します。'],['連動時間だけ長い','単体接点と開閉器を含む測定は別です。電圧消失で停止する試験器では、負荷側の残留電圧が計時に影響しないか確認します。'],['位相試験の結果が合わない','B付きの地区仕様と試験位相を確認。試験器と制御電源の周波数もそろっているか照合します。']],
 replacement:'LTR-PをLTR-Rへ一律に置き換えることはできません。GLT20形はLTR-Pとの組み合わせ指定があります。開閉器の形式、地区仕様、VTの有無、ケース・配線を一組で確認してください。',sources:[['PC接地地区と形式の選定（戸上）','https://www.togami-elec.co.jp/document/catalogs/104c.pdf'],['消弧リアクトル接地の原理（日本電気技術者協会）','https://www.jeea.or.jp/course/contents/04102/'],['LTR：定格・性能・試験の注意',togami],['形式と組み合わせ（202c）','https://www.togami-elec.co.jp/document/catalogs/202c.pdf'],['PAS試験のFAQ（101t）','https://www.togami-elec.co.jp/document/catalogs/101t.pdf']]});
}
for(const model of ['K2OC-ACN','K2OC-AVN'])models.push({model,maker:'オムロン',kind:'OCR／デジタル形',power:'入力電流から供給・50/60Hz切替',trip:model.endsWith('ACN')?'CT二次電流引き外し':'電圧・無電圧・直流引き外し',scope:'K2OC共通の試験判定基準（公式データシート21ページ）。製品性能欄の±5％・±7％とは別です。ACNとAVNは引き外し回路が異なります。',tests:[
 test('限時・最小動作電流','整定値の ±10%' ,'試験電流を徐々に増加し、始動LED点灯時の電流を測定。限時電流タップ：3 / 3.5 / 4 / 4.5 / 5 / 6A。'),
 test('瞬時・最小動作電流','整定値の ±15%','限時ロックスイッチを押し、試験電流を迅速に増加。瞬時動作表示を確認する公式手順を使用。'),
 test('限時動作時間','300%：±17% / 700%：±12%','3A・時間目盛10の試験判定表。EI：10 / 1.67秒、VI：6.75 / 2.25秒、NI：6.3 / 3.53秒、DT：2 / 2秒（300% / 700%の順）。','別の時間整定や特性に、この秒数をそのまま使わない。K2CA-DO特性は公式表の別行を参照。'),
 test('瞬時動作時間','200%：50ms以下','瞬時整定10Aに対して200%（20A）を急に入力。'),
 test('復帰電流（製品性能）','整定値の80%以上','限時・瞬時とも。接点は自動復帰、動作表示器は手動復帰。')],
 trouble:[['試験電流を入れても動かない','入力電流を制御電源として使います。試験接続、通電相、周波数設定、LOCKの有無を取説と照合します。'],['時間が計算と合わない','EI・VI・NI・DTと時間整定を確認。3段特性が有効か、限時より先に瞬時要素が動作していないかを確認します。'],['表示が戻らない','出力接点の復帰と表示器の復帰は別です。表示器は手動復帰の仕様です。']],
 replacement:model.endsWith('ACN')?'メーカー更新資料にK2CA-DOからK2OC-ACNへの例があります。旧機種の特性、端子配線、引き外し方式を照合し、対応するK2CA-DO特性の設定も確認します。':'電流引き外しのACNと同じ配線では扱えません。置換元の型式を特定し、AVNの接点・引き外し電源・端子配線を照合してください。',sources:[['試験方法と判定基準（PDF 21ページ）','https://www.fa.omron.co.jp/data_pdf/cat/k2oc_ds_j_2_4.pdf?id=3660#page=21'],['製品性能（試験判定と区別）',omron],['K2OC データシート','https://www.fa.omron.co.jp/data_pdf/cat/k2oc_ds_j_2_3.pdf'],['メーカー更新ガイド','https://www.fa.omron.co.jp/data_pdf/cat/protective_relays_replace_sasp-035b-web2.pdf?id=3660']]});
models.push({model:'MOC-A3V-R',maker:'三菱電機',kind:'OCR／デジタル形',power:'CT二次入力から供給・50/60Hz切替',trip:'電圧引き外し',scope:'MOC-A3V-R用。MOC-A3の全末尾形式に適用する表ではありません。',tests:[
test('限時・最小動作電流','整定値の ±10%','該当電流タップで確認。メーカー性能表の条件を適用。'),
test('瞬時・最小動作電流','整定値の ±15%','瞬時要素を確認。オムロンK2OCの製品性能±7%とは表の目的が異なります。K2OCの試験方法・判定基準では瞬時±15%なので、同じ条件の表同士を照合してください。'),
test('限時動作時間','300%：±17% / 700%：±12%','3A。EI・ダイヤル6：6 / 1秒。VI・6：4.05 / 1.35秒。NI・4：2.52 / 1.41秒。DT・9：1.8 / 1.8秒（300% / 700%）。','性能表の試験点です。特性ごとにダイヤルが違います。'),
test('瞬時動作時間','200%：50ms以下','瞬時整定値の200%を入力。'),test('復帰電流','整定値の80%以上','メーカー性能表の復帰値。')],trouble:[['時間が合わない','特性と時間ダイヤルを確認。性能表のEI・VIは6、NIは4、DTは9であり、すべて10ではありません。'],['別機種の基準で不合格になった','同じOCRでもメーカーの性能値は違います。型式末尾と参照している性能表を確認します。']],replacement:'メーカーは旧A1・EシリーズからA3シリーズへの更新情報を公開しています。取付穴が共通でも、端子・整定・引き外し回路まで同一とは限りません。具体的な置換元型式ごとに更新資料を照合します。',sources:[['MELPRO-A 定格（PDF 8ページ）',mitsubishi+'#page=8'],['MOC 性能（PDF 9ページ）',mitsubishi+'#page=9'],['メーカー更新案内','https://www.mitsubishielectric.co.jp/fa/products/mvd/pror/ex/renew/renewal/index.html']]});
models.push({model:'MDG-A3V-R',maker:'三菱電機',kind:'DGR／デジタル形',power:'AC110V・50/60Hz',trip:'電圧引き外し',scope:'MZT形ZCT・MPD-3形ZVTとの組み合わせ。T端子注入と一次換算の電圧を区別します。',tests:[
test('最小動作電流','整定値の ±10%','Vo整定2%・時間は瞬時・Vo150%・最大感度角。'),
test('最小動作電圧','整定値の ±25%','Io整定0.1A・時間は瞬時・Io150%・最大感度角。'),
test('動作時間','瞬時：50〜100ms','Vo150%・Io130%または400%を同時に急変、最大感度角。','0.2秒整定：130%で0.1〜0.3秒、400%で0.1〜0.2秒。0.3秒以上：130%で±20%、400%で±10%。'),
test('復帰値','実測動作値の90%以上','電流・電圧とも、自動復帰設定で確認。「整定値の90%」ではありません。'),
test('位相特性','最大感度角45° / 10°で別基準','45°設定：遅れ45°・進み135°、各±20°。Io整定0.1A・Vo整定2%・時間は瞬時、Io1A・Vo150%。','10°設定の非対称な許容範囲は公式性能表を参照。45°の範囲を流用しない。')],trouble:[['試験電圧が一桁違う','MPD-3のT端子試験電圧は三相一括一次印加電圧の1/10です。試験器の表示が一次換算か実出力かを確認します。'],['接点は動いたが表示が変わらない','強制動作用スイッチによる接点試験では動作表示器は動作しません。保護入力による試験と区別します。'],['電流を入れても動かない','DGRは電流だけでなく電圧と位相の条件も必要です。VoのLOCK設定でGRに変わるわけではありません。']],replacement:'旧機種からの更新はZCT・ZVTも含めて確認します。MZT・MPD-3との組み合わせ指定があるため、既設の検出器を無条件で流用できるとは判断しません。',sources:[['MDG 定格（PDF 19ページ）',mitsubishi+'#page=19'],['MDG 性能（PDF 20ページ）',mitsubishi+'#page=20'],['MDG 設定・機能（PDF 23ページ）',mitsubishi+'#page=23']]});
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const select=document.getElementById('model');
select.innerHTML=models.map(m=>`<option value="${m.model}">${m.maker} ／ ${m.model}</option>`).join('');
const requested=new URLSearchParams(location.search).get('model');
if(models.some(m=>m.model===requested))select.value=requested;
function pickupCard(m){
 if(!['K2OC-AVN','K2OC-ACN'].includes(m.model))return '';
 return `<section class="panel pickup-calc" aria-labelledby="pickup-title"><p class="tag">整定値 → CT二次の確認範囲</p><h2 id="pickup-title">限時の最小動作電流を換算</h2><p>銘板の形番と、承認済み整定表の限時タップを照合して入力します。</p><label for="k2ocTap">限時電流タップ（CT二次A）</label><select id="k2ocTap"><option value="">実際の整定値を選ぶ</option>${UkiwaRelayTest.taps.map(t=>`<option value="${t}">${t.toFixed(1)} A</option>`).join('')}</select><div id="k2ocRange" class="pickup-result" role="status"><p>整定値を選ぶと、メーカーの試験判定範囲を表示します。</p></div><p class="muted">この値はリレーへ入るCT二次電流です。一次Aや瞬時タップの値ではありません。実測値は入力していないため、合否は判定していません。</p><details><summary>適用条件・根拠を確認する</summary><p>対象：K2OC-AVN／K2OC-ACN。試験器の電流を徐々に増加させた際の、始動LEDが点灯する電流を確認する項目です。接点動作の時間試験とは区別します。</p><p>メーカーの「試験方法と判定基準」p.21にある整定値の±10%を換算しています。p.2の製品性能±5%とは別です。社内の管理値は登録していません。</p><p>資料：オムロン CSM_K2OC_DS_J_2_4（2026年6月）、p.2（タップ値）・p.21（試験判定）。確認日：2026年10月11日。</p><p><a href="https://www.fa.omron.co.jp/data_pdf/cat/k2oc_ds_j_2_4.pdf?id=3660#page=21" target="_blank" rel="noopener">原典の21ページを開く ↗</a></p></details><p class="scope">実試験には遮断器の誤動作やCT二次開放の危険があります。現場責任者・社内手順・操作票・系統状態と必要な無電圧確認・誤投入防止措置を確認し、実機取扱説明書に従います。</p></section>`;
}
function mountPickup(m){
 const input=document.getElementById('k2ocTap');if(!input)return;
 input.addEventListener('change',()=>{
  const r=UkiwaRelayTest.pickupRange(m.model,input.value),out=document.getElementById('k2ocRange');
  out.innerHTML=r?`<p>メーカーの試験判定範囲（CT二次）</p><strong>${r.low.toFixed(2)} ～ ${r.high.toFixed(2)} A</strong><p>整定 ${r.tap.toFixed(1)} A × 0.90 ～ × 1.10</p><p>下限 ${r.low.toFixed(2)} A、上限 ${r.high.toFixed(2)} A。整定値に対して±10%。</p>`:'<p>整定値を選ぶと、メーカーの試験判定範囲を表示します。</p>';
 });
}
function render(){const m=models.find(m=>m.model===select.value);document.getElementById('reference').innerHTML=`${pickupCard(m)}<section class="panel"><p class="tag">${m.maker}</p><h2>${m.model}</h2><div class="facts">${[['動作方式',m.kind],['制御電源',m.power],['引き外し',m.trip]].map(([k,v])=>`<div class="fact"><small>${k}</small><b>${v}</b></div>`).join('')}</div><p class="scope">${m.scope}</p></section><section class="panel"><p class="tag">01 · 試験早見表</p><h2>何を測る？ 基準はいくつ？</h2><p>項目を開くと試験条件が見られます。すべてメーカー基準です。</p><div class="tests">${m.tests.map(t=>`<details><summary>${t.name}<span>${t.value}</span></summary><p class="condition"><b>適用条件</b><br>${t.condition}</p>${t.note?`<p>${t.note}</p>`:''}</details>`).join('')}</div><div class="flow" aria-label="試験入力、継電器接点、遮断器の順に動作"><span>試験入力</span>→<span>継電器接点</span>→<span>遮断器・開閉器</span></div><p class="muted">単体試験は継電器まで。連動試験は開閉器の動作も含みます。計時を止める対象を記録してください。</p></section><section class="panel"><p class="tag">02 · 困ったとき</p><h2>症状から、確認するところへ</h2><div class="trouble">${m.trouble.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section><section class="panel"><p class="tag">03 · 更新・置き換え</p><h2>似た型番でも、ここを照合</h2><p>${m.replacement}</p></section><section class="panel"><h3>根拠を確認する</h3><ul class="sources">${m.sources.map(([t,u])=>`<li><a href="${escape(u)}" target="_blank" rel="noopener">${t} ↗</a></li>`).join('')}</ul><p class="muted">確認日：2026/09/19。掲載は10型式・4系列です。同系列の共通性能を使う型式もあります。社内管理値・現場固有の整定は、この表には含めていません。</p></section>`;document.title=m.model+'｜10型式の試験早見表｜うきわメモ';mountPickup(m);}
select.addEventListener('change',()=>{const u=new URL(location.href);u.searchParams.set('model',select.value);history.replaceState(null,'',u);render();});render();
})();
