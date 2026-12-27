/* VCBを点検する：点検の流れ（一覧）→ 1項目ずつ。中が見えるVCBを1台だけ作り、開いている項目へ移して使う。
   数値の出どころは、ページ下の「根拠」。見本の測定値（きれい・汚れなど）は、判定の練習用に決めた値。 */
(() => {
  'use strict';
  /* ---------- 判定（記録の欄と試験で共通） ---------- */
  const RULE = {
    mitsubishi: { n: '三菱（VF・VPR）', low: 30, src: '三菱 VF-8B/13B メンテナンスマニュアル' },
    fuji: { n: '富士（MULTI.VCB・Auto.V）', low: 30, src: '富士 保守点検マニュアル FIN8570145' },
    toshiba: { n: '東芝（V4・V6）', low: 50, src: '東芝 V4C/V6C 保守点検説明書' },
    other: { n: 'そのほか（取説で確認）', low: 30, src: '三菱・富士の目安で表示' }
  };
  const num = v => { const n = parseFloat(String(v ?? '').normalize('NFKC').replace(/[,>＞以上]/g, '')); return Number.isFinite(n) ? n : null; };
  // 主回路の絶縁抵抗 → 0:よい 1:清掃して測り直す 2:取替
  function judgeIR(mohm, maker) { const m = num(mohm); if (m === null) return null; const low = (RULE[maker] || RULE.other).low; return m >= 500 ? 0 : m >= low ? 1 : 2; }
  const judgeCtl = m => { const v = num(m); return v === null ? null : v >= 2 ? 0 : 2; };
  function spread(list) { const v = list.map(num); if (v.some(x => x === null)) return null; return Math.max(...v) - Math.min(...v); }
  // 開極時間：定格の110%まで
  function judgeOpen(ms, rated) { const m = num(ms), r = num(rated); return m === null || !r ? null : m <= r * 1.1 + 1e-9 ? 0 : 2; }
  // 引外しの最低動作電圧：定格の60%以下で動けばよい
  function judgeTrip(v, rated) { const a = num(v), r = num(rated); return a === null || !r ? null : a <= r * 0.6 + 1e-9 ? 0 : 2; }
  const heat = (uohm, amp) => uohm * 1e-6 * amp * amp;
  if (typeof module !== 'undefined' && module.exports) { module.exports = { RULE, num, judgeIR, judgeCtl, spread, judgeOpen, judgeTrip, heat }; return; }

  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const panels = $$('.vcP'); if (!panels.length) return;
  const root = document.documentElement; root.classList.add('vc-on');
  const calm = matchMedia('(prefers-reduced-motion:reduce)');

  /* ---------- 中が見えるVCB ---------- */
  const PX = [88, 180, 272], PN = ['R', 'S', 'T'], GAP = 13;
  const pole = (x, i) => `<g class="pole" data-p="${i}"><g class="cu"><rect x="${x - 12}" y="24" width="24" height="29" rx="4"/><rect x="${x - 5}" y="52" width="10" height="12"/><rect x="${x - 17}" y="168" width="34" height="20" rx="4"/></g><circle cx="${x}" cy="34" r="4.5" class="hole"/><circle cx="${x}" cy="178" r="4.5" class="hole"/>
<g class="mv"><g class="rod"><rect x="${x - 7}" y="184" width="14" height="44" rx="4"/><path d="M${x - 11} 194h22M${x - 11} 203h22M${x - 11} 212h22"/></g><rect x="${x - 4}" y="108" width="8" height="76" class="cuS"/></g>
<rect x="${x - 27}" y="62" width="54" height="98" rx="12" class="tube"/><path d="M${x - 27} 82h54M${x - 27} 140h54" class="rib"/><rect x="${x - 20}" y="73" width="40" height="76" rx="8" class="vac"/>
<rect x="${x - 4}" y="62" width="8" height="34" class="cuS"/><rect x="${x - 14}" y="94" width="28" height="8" rx="2.5" class="tip"/>
<g class="mv"><rect x="${x - 4}" y="108" width="8" height="44" class="cuS"/><rect x="${x - 14}" y="102" width="28" height="8" rx="2.5" class="tip"/></g>
<path class="bel" d="M${x - 9} 148l4-4-4-4 4-4M${x + 9} 148l-4-4 4-4-4-4"/><path class="arc" d="M${x - 6} 102l6 4-7 4 9 5M${x + 6} 102l-4 5 5 3-6 5"/><path class="trk" d="M${x - 4} 190l5 6-7 5 8 5-5 6 4 6"/>
<g class="run"><path d="M${x} 38V176"/></g><rect class="hB" x="${x - 32}" y="57" width="64" height="108" rx="15"/><rect class="hR" x="${x - 17}" y="188" width="34" height="38" rx="9"/><g class="hT"><rect x="${x - 18}" y="18" width="36" height="38" rx="9"/><rect x="${x - 22}" y="163" width="44" height="30" rx="9"/></g><text x="${x + 22}" y="44" class="ph">${PN[i]}</text></g>`;
  const SVG = `<svg viewBox="0 0 360 398" role="img" aria-label="中が見える真空遮断器。上から、上の端子、真空バルブ、下の端子、絶縁ロッド、操作機構。"><defs><linearGradient id="vcT" x1="0" x2="1"><stop offset="0" stop-color="#d5dde2"/><stop offset=".35" stop-color="#ffffff"/><stop offset="1" stop-color="#c3ced5"/></linearGradient><linearGradient id="vcC" x1="0" x2="1"><stop offset="0" stop-color="#b9692f"/><stop offset=".4" stop-color="#f3b27a"/><stop offset="1" stop-color="#a5561f"/></linearGradient><linearGradient id="vcB" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8fa3b0"/><stop offset="1" stop-color="#667a88"/></linearGradient></defs>
<path class="gnd" d="M44 300V346M31 346H57M36 353H52M41 360H47"/>${PX.map(pole).join('')}
<rect x="26" y="224" width="308" height="78" rx="12" fill="url(#vcB)" class="mbox"/><rect class="hM" x="22" y="220" width="316" height="86" rx="15"/>
<g class="win"><rect x="38" y="234" width="56" height="32" rx="7" class="wS"/><text x="66" y="257" class="tS">切</text><text x="66" y="284" class="cap">表示</text><rect x="102" y="234" width="62" height="32" rx="7" class="wK"/><text x="133" y="256" class="tK">放勢</text><text x="133" y="284" class="cap">ばね</text><rect x="172" y="238" width="58" height="24" rx="5" class="wN"/><text x="201" y="256" class="tN">00412</text><text x="201" y="284" class="cap">回数</text></g>
<g class="pb" data-do="close" role="button" tabindex="0" aria-label="投入"><rect x="240" y="232" width="40" height="36" rx="9"/><text x="260" y="257">入</text></g><g class="pb" data-do="open" role="button" tabindex="0" aria-label="引外し"><rect x="286" y="232" width="40" height="36" rx="9"/><text x="306" y="257">切</text></g><text x="283" y="284" class="cap">押せます</text>
<g class="leads"><path class="ld ub"/><path class="ld ub"/><path class="ld ub"/><path class="ld ub"/><path class="ld b"/><path class="ld a"/><path class="ld p"/><path class="ld q"/></g><g class="btw"><path/><text x="0" y="0"></text></g>
<g class="mt"><rect x="84" y="330" width="250" height="60" rx="13" class="mC"/><rect x="94" y="339" width="132" height="42" rx="7" class="mL"/><text x="160" y="368" class="mV"></text><text x="280" y="357" class="mN"></text><text x="280" y="376" class="mS"></text></g></svg>`;
  const stage = document.createElement('div'); stage.className = 'vcStage'; stage.dataset.noTermHelp = ''; stage.innerHTML = `<div class="vcSvg">${SVG}</div><div class="vcOut" aria-live="polite"></div><div class="vcCtl"></div>`;
  const svg = $('svg', stage), ctl = $('.vcCtl', stage), out = $('.vcOut', stage), ld = $$('.leads .ld', svg);
  const S = { mode: '', closed: false, charged: false, count: 412, ph: 0 };
  let U = {}, anim = 0, timer = 0;

  const say = (kind, big, text) => { out.innerHTML = `<p class="vcV ${kind}"><b>${big}</b></p>${text ? `<p class="vcT">${text}</p>` : ''}`; };
  const meter = (v, n, s, on = true) => { $('.mt', svg).style.display = on ? '' : 'none'; svg.setAttribute('viewBox', on ? '0 0 360 398' : '0 0 360 368'); $('.mV', svg).textContent = v; $('.mV', svg).style.fontSize = v.length > 7 ? '17px' : v.length > 5 ? '21px' : ''; $('.mN', svg).textContent = n; $('.mS', svg).textContent = s; };
  const lead = (i, d) => { ld[i + 4].setAttribute('d', d || 'M0 0'); ld[i].setAttribute('d', d || 'M0 0'); };
  const clearLeads = () => { for (let i = 0; i < 4; i++) lead(i, ''); $('.btw path', svg).setAttribute('d', 'M0 0'); $('.btw text', svg).textContent = ''; };
  const top = (x, side) => side ? `M306 330V312H347V11H${x}V32` : `M112 330V312H13V11H${x}V32`;
  const low = x => `M306 330V312H347V200H${x + 9}V180`;
  const hot = (cls, list) => { $$('.pole', svg).forEach((g, i) => { g.classList.remove('oB', 'oR', 'oT', 'arcOn', 'runOn', 'trkOn'); if (list.includes(i)) cls.split(' ').forEach(c => c && g.classList.add(c)); }); svg.classList.remove('oM'); };
  const seg = (name, opts, now) => `<div class="vcSeg" role="group" aria-label="${name}"><span>${name}</span><div>${opts.map(([v, t]) => `<button type="button" data-k="${v}" data-g="${name}" aria-pressed="${String(v) === String(now)}">${t}</button>`).join('')}</div></div>`;
  const btn = (act, t, cls = '') => `<button type="button" class="vcGo ${cls}" data-act="${act}">${t}</button>`;
  const range = (label, id, min, max, step, val, unit) => `<label class="vcR"><span>${label}</span><b id="vcv-${id}">${val}${unit}</b><input type="range" data-r="${id}" data-u="${unit}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
  const phase = () => seg('相', PN.map((n, i) => [i, n]), S.ph);

  function body() {
    svg.classList.toggle('isC', S.closed); $('.tS', svg).textContent = S.closed ? '入' : '切'; $('.wS', svg).classList.toggle('on', S.closed);
    $('.tK', svg).textContent = S.charged ? '蓄勢' : '放勢'; $('.wK', svg).classList.toggle('on', S.charged); $('.tN', svg).textContent = String(S.count).padStart(5, '0');
  }
  function move(closed) { if (S.closed === closed) return; S.closed = closed; if (closed) S.count++; body(); }

  /* ---------- 項目ごとの動き ---------- */
  const M = {
    look: {
      init() { U = { at: 'rod', trk: 0 }; S.closed = false; },
      ctl() { return seg('見る所', [['term', '端子'], ['tube', 'バルブ'], ['rod', '絶縁ロッド'], ['mech', '機構・配線']], U.at) + seg('見本', [[0, 'きれい'], [1, '焦げ跡']], U.trk); },
      draw() {
        clearLeads(); meter('', '', '', false); hot({ term: 'oT', tube: 'oB', rod: 'oR', mech: '' }[U.at] + (U.trk ? ' trkOn' : ''), [0, 1, 2]); if (U.at === 'mech') svg.classList.add('oM');
        if (U.trk && U.at === 'rod') return say('ng', '黒い筋（トラッキング）→ 取替', '炭になった電気の通り道。ふいて黒さが残るなら、清掃では直らない。');
        const t = { term: ['変色・ゆるみを見る', '熱で色が変わっていないか。ゆるんでいれば、取説のトルクで締め直す。'], tube: ['ほこり・ひびを見る', '表面が汚れると、上と下の端子の間を電気がはう。乾いた布で、ほこりをふき取る。'], rod: ['ここがいちばん大事', '主回路と操作機構（大地）を隔てている棒。黒い筋・ひび・ほこりを、裏側まで見る。'], mech: ['さび・脱落・配線のゆるみを見る', '補助スイッチの割れ、端子のゆるみ、ばねや止め輪の抜けも見る。'] }[U.at]; say('', t[0], t[1]);
      }
    },
    ir: {
      init() { U = { w: 'e', c: 0 }; S.closed = true; },
      ctl() { return seg('測る所', [['e', '大地との間'], ['p', '相と相の間'], ['g', '同じ相の上と下']], U.w) + (U.w === 'p' ? '' : phase()) + seg('見本', [[0, 'きれい'], [1, 'ほこり・湿気'], [2, '焦げ跡']], U.c); },
      draw() {
        const x = PX[S.ph], j = (S.ph + 1) % 3, a = Math.min(S.ph, j), b = Math.max(S.ph, j); clearLeads(); $('.btw path', svg).setAttribute('d', 'M0 0');
        let v = [2000, 80, 8][U.c], txt = '';
        if (U.w === 'e') { lead(1, top(x, 0)); lead(0, 'M88 336H45'); hot('oR' + (U.c === 2 ? ' trkOn' : ''), S.closed ? [S.ph] : [S.ph]); if (!S.closed) txt = '「切」だと、上の端子につないでも下側は測れていない。「入」にするか、上と下の両方を測る。'; }
        else if (U.w === 'p') { lead(1, top(PX[a], 0)); lead(0, top(PX[b], 1)); hot('oB' + (U.c === 2 ? ' trkOn' : ''), [a, b]); $('.btw path', svg).setAttribute('d', `M${PX[a] + 36} 112H${PX[b] - 36}`); v = [2000, 150, 20][U.c]; txt = 'R–S、S–T、T–R の3回。'; }
        else { lead(1, top(x, 0)); lead(0, low(x)); hot('oB', [S.ph]); if (S.closed) { meter('0 MΩ', 'メガー', '1,000 V'); return say('ng', '「入」のままなので 0MΩ', '接点でつながっているだけ。VCBの「切」を押してから測る。'); } v = [2000, 200, 25][U.c]; txt = 'これで分かるのは、バルブ表面の汚れ。真空がぬけていても、メガーでは分からない。'; }
        meter(v >= 2000 ? '2000 MΩ' : v + ' MΩ', 'メガー', '1,000 V');
        const k = judgeIR(v, 'fuji'); say(['ok', 'wa', 'ng'][k], ['500MΩ以上 → 続けて使える', '30〜500MΩ → 清掃して測り直す', '30MΩ未満 → 取替を考える'][k], txt || (k === 1 ? '清掃しても500MΩにならないときは、焦げ跡がないことを確かめて使い、1年以内にもう一度測る。' : ''));
      }
    },
    vac: {
      init() { U = { a: 0, v: 0, t: 0, fo: 0 }; S.closed = false; },
      ctl() { return phase() + seg('バルブ', [[0, '真空'], [1, '空気が入った']], U.a) + range('電圧', 'v', 0, 22, 1, U.v, 'kV') + btn('hold', '22kVを10秒かける'); },
      draw() {
        const x = PX[S.ph]; clearLeads(); lead(1, top(x, 0)); lead(0, low(x)); hot('oB', [S.ph]); svg.classList.toggle('hv', U.v > 0 && !S.closed);
        if (S.closed) { meter('短絡', 'チェッカー', 'AC'); return say('ng', '「入」では試せない', '接点が閉じていて、極間に電圧がかからない。「切」にする。'); }
        if (U.fo || U.a && U.v >= 17) { U.fo = 1; hot('oB arcOn', [S.ph]); meter('放電', 'チェッカー', `${Math.min(U.v, 17)}kV付近`); return say('ng', '放電した → 真空がぬけている疑い', '空気が入ったバルブは、17kVくらいで放電する（東芝）。使わずに、バルブか本体を取り替える。'); }
        meter(U.v + ' kV', 'チェッカー', U.t ? `${U.t}秒` : '極間'); if (U.t >= 10) return say('ok', '10秒もった → よい', '3相とも同じように確かめる。'); say('', U.v < 22 ? 'ゆっくり22kVまで上げる' : 'そのまま10秒待つ', '電流計の針が急にふれたら、いったん下げて2〜3回上げ直す（東芝）。');
      },
      act() { if (S.closed) return this.draw(); clearInterval(timer); U.t = 0; U.fo = 0; let n = 0; timer = setInterval(() => { n++; if (n <= 11) U.v = Math.min(22, n * 2); else U.t = n - 11; const r = $('[data-r=v]', ctl); if (r) { r.value = U.v; $('#vcv-v').textContent = U.v + 'kV'; } this.draw(); if (U.fo || U.t >= 10 || S.mode !== 'vac') clearInterval(timer); }, calm.matches ? 60 : 190); }
    },
    res: {
      init() { U = { r: 82, w: 4 }; S.closed = true; },
      ctl() { return phase() + seg('つなぎ方', [[4, '4本（正しい）'], [2, '2本（だめ）']], U.w) + range('接触抵抗', 'r', 40, 400, 1, U.r, 'μΩ'); },
      draw() {
        const x = PX[S.ph]; clearLeads(); hot('oT', [S.ph]);
        lead(1, top(x, 0)); lead(0, low(x)); if (U.w === 4) { lead(2, `M98 330V321H22V58H${x - 9}`); lead(3, `M322 330V321H338V164H${x + 10}`); }
        if (!S.closed) { meter('測れない', '抵抗計', 'DC100A'); return say('ng', '「入」にしてから測る', '接点が開いていると、電流が流れない。'); }
        $$('.pole', svg)[S.ph].classList.add('runOn'); const w = heat(U.r, 600);
        if (U.w === 2) { meter('20.1 mΩ', '抵抗計', 'リード込み'); return say('ng', 'リード線の抵抗を測ってしまう', `接点の${U.r}μΩより、リード線とクリップの抵抗のほうが200倍くらい大きい。電流を流す線と、電圧を読む線を分ける。`); }
        meter(U.r + ' μΩ', '抵抗計', `100A → ${(U.r / 10).toFixed(1)}mV`);
        say(U.r <= 120 ? 'ok' : U.r <= 200 ? 'wa' : 'ng', `600A流すと、1相で ${w.toFixed(w < 100 ? 1 : 0)}W の熱`, `見本の色分けは、82μΩ（三菱VPR・630Aのカタログ値）の約1.5倍・2.5倍で変えた目安。本当の管理値は、その型式の取説で見る。`);
      }
    },
    oil: {
      init() { U = { at: 'ok' }; S.closed = false; S.charged = false; },
      ctl() { return seg('さす？ ささない？', [['ok', '軸・ローラー'], ['tc', '引外しコイル'], ['in', '絶縁物・バルブ']], U.at); },
      draw() { clearLeads(); meter('', '', '', false); hot(U.at === 'in' ? 'oB oR' : '', U.at === 'in' ? [0, 1, 2] : []); if (U.at !== 'in') svg.classList.add('oM'); const t = { ok: ['ok', 'さす：機構の軸・ローラー・ばねの掛かり', '指定の油を2〜3滴（東芝）。さしたら数回、開閉してなじませる。'], tc: ['ng', 'ささない：引外しコイルの鉄心', '富士は、注油しないよう書いている。油がほこりを集めて固まると、鉄心の動きが重くなる。'], in: ['ng', 'ささない：絶縁ロッド・バルブ', '油がほこりを集めて、電気の通り道になる。ついたらふき取る。'] }[U.at]; say(...t); }
    },
    op: {
      init() { U = { hold: 0, msg: ['', 'まず、ばねを蓄勢する', '「放勢」のままでは入らない。「蓄勢」を押してから「入」。'] }; S.closed = false; S.charged = false; },
      ctl() { return `<div class="vcBtns">${btn('charge', '蓄勢')}${btn('close', '入')}${btn('open', '切')}</div>` + seg('引外しの信号', [[0, 'なし'], [1, '出したまま']], U.hold); },
      draw() { clearLeads(); meter('', '', '', false); hot('', []); say(...U.msg); },
      act(a) {
        if (a === 'charge') { U.msg = S.charged ? ['', 'もう蓄勢している', 'それ以上ハンドルを回さない。'] : ['ok', '蓄勢した（黄色）', '投入ばねに力がたまった。「入」を押せる。']; S.charged = true; }
        if (a === 'close') {
          if (S.closed) U.msg = ['ng', '入っているVCBに、もう一度入れない', '機構を痛める（東芝）。'];
          else if (!S.charged) U.msg = ['wa', '入らない：ばねが放勢のまま', '手動ならハンドルで、電動ならモーターで蓄勢する。'];
          else { S.charged = false; move(true); if (U.hold) { U.msg = ['ok', '入っても、すぐ切れた（引外し自由）', '引外しの信号が残っている間は、入れても必ず切れる。事故のまま入れたときに身を守る、大事な動き。']; body(); setTimeout(() => { move(false); }, calm.matches ? 0 : 260); return this.draw(); } U.msg = ['ok', '入った。同時に、切るためのばねに力がたまる', '電動ばね操作なら、このあとモーターが投入ばねを巻き直す。']; }
        }
        if (a === 'open') { U.msg = S.closed ? ['ok', '切れた', '3相とも、表示が「切」になったかを見る。'] : ['', 'もう切れている', '']; move(false); }
        body(); this.draw();
      }
    },
    volt: {
      init() { U = { k: 't', b: 0, v: 60, msg: null }; S.closed = true; S.charged = false; },
      ctl() { return seg('試すコイル', [['t', '引外し'], ['c', '投入']], U.k) + seg('見本', [[0, '健全'], [1, 'グリースが固い']], U.b) + range('かける電圧（DC100V用）', 'v', 30, 110, 1, U.v, 'V') + btn('go', '1秒だけかける'); },
      draw() { clearLeads(); hot('', []); svg.classList.add('oM'); lead(1, 'M112 330V302'); lead(0, 'M306 330V302'); meter(U.v + ' V', 'DC電源', U.k === 't' ? '引外しコイル' : '投入コイル'); if (U.msg) say(...U.msg); else say('', U.k === 't' ? '60Vで切れれば合格' : '75Vで入れば合格（制御電圧）', '電圧を合わせてから、1回だけかける。じわじわ上げながら流し続けない。'); },
      act() {
        const t = U.k === 't', need = t ? [48, 71][U.b] : [63, 84][U.b], lim = t ? 60 : 75; S.closed = t; if (!t) S.charged = true; body();
        setTimeout(() => { const ok = U.v >= need; if (ok) { move(!t); if (!t) S.charged = false; } body(); U.msg = ok ? [U.v <= lim ? 'ok' : 'wa', `${U.v}Vで${t ? '切れた' : '入った'}`, U.v <= lim ? `定格の${t ? 60 : 75}%（${lim}V）以下で動いた。よい。` : `動いたが、${lim}Vより高い。電圧を下げて、${lim}Vでも動くか確かめる。`] : [U.v >= lim ? 'ng' : '', `${U.v}Vでは動かない`, U.v >= lim ? `${lim}Vで動かなければ不合格。機構の固着（注油切れ・固いグリース）、コイル、配線の電圧降下を調べる。` : `${lim}Vより低いので、動かなくても不合格ではない。`]; this.draw(); }, calm.matches ? 0 : 260);
      }
    },
    time: {
      init() { U = { b: 0, t: 0, run: 0 }; S.closed = true; },
      ctl() { return seg('見本', [[0, '健全'], [1, 'S相が遅い']], U.b) + btn('go', '引外す（スローで見る）'); },
      draw() {
        clearLeads(); hot('', []); svg.classList.add('oM'); const T = U.b ? [29.2, 34.1, 29.4] : [29.2, 29.6, 29.4]; meter(U.t ? Math.min(U.t, Math.max(...T)).toFixed(1) + ' ms' : '0 ms', 'タイマー', U.t > Math.max(...T) ? '開極時間' : U.run ? '計測中' : '引外しから');
        const done = U.t >= 60, row = (n, a) => `<div class="tb"><span>${n}</span><i><u style="width:${Math.min(U.t, a) / 60 * 100}%"></u>${U.t > a ? `<s style="left:${a / 60 * 100}%;width:${(Math.min(U.t, 48) - a) / 60 * 100}%"></s>` : ''}</i><b>${U.t >= a ? a.toFixed(1) : ''}</b></div>`;
        out.innerHTML = `<div class="tch">${T.map((a, i) => row(PN[i], a)).join('')}<p class="tax"><span>0</span><span>20</span><span>40</span><span>60ms</span></p><p class="vcT"><u class="k1"></u>接点が離れるまで（開極時間）</p><p class="vcT"><s class="k2"></s>電流が切れるまで（アーク）</p></div>` + (done ? `<p class="vcV ${U.b ? 'ng' : 'ok'}"><b>${U.b ? '34.1ms・差4.9ms → S相を調べる' : '29.6ms・差0.4ms → そろっている'}</b></p><p class="vcT">開極時間は、いちばん遅い相で読む。3相のずれは、早い相との差。${U.b ? '定格30msの110%（33ms）を超えた見本。' : ''}</p>` : '');
        svg.classList.toggle('arcs', U.t > 29 && U.t < 48); $$('.pole', svg).forEach((g, i) => g.classList.toggle('arcOn', U.t > T[i] && U.t < 48));
      },
      act() { cancelAnimationFrame(anim); S.closed = true; body(); U.t = 0; U.run = 1; const t0 = performance.now(), dur = calm.matches ? 1 : 2600; const f = n => { if (S.mode !== 'time') return; U.t = Math.min(60, Math.max(.1, (n - t0) / dur * 60)); if (U.t > 29 && S.closed) move(false); if (U.t >= 60) U.run = 0; this.draw(); if (U.t < 60) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); }
    },
    link: {
      init() { U = { b: 0, n: 0, t: 0 }; S.closed = true; },
      ctl() { return seg('見本', [[0, '健全'], [1, '引外しの線が外れている']], U.b) + btn('go', '試験電流を流す'); },
      draw() {
        clearLeads(); hot('', []); svg.classList.toggle('oM', U.n >= 3); meter(U.n >= 5 ? (U.b ? '止まらない' : '5.03 秒') : U.n ? U.t.toFixed(2) + ' 秒' : '0.00 秒', 'カウンタ', U.b && U.n >= 5 ? '' : 'VCBで止める');
        const c = ['試験器', '継電器', '接点が閉じる', '引外しコイル', 'VCBが切れる']; out.innerHTML = `<ol class="chain">${c.map((t, i) => `<li class="${U.n > i ? (U.b && i >= 3 ? 'x' : 'on') : ''}">${t}</li>`).join('')}</ol>` + (U.n >= 5 ? U.b ? '<p class="vcV ng"><b>継電器は動いたのに、VCBが切れない</b></p><p class="vcT">継電器だけの試験では見つからない不良。だから、VCBまで通して1回は確かめる。</p>' : '<p class="vcV ok"><b>5.03秒 ＝ 継電器 5.00秒 ＋ VCB 0.03秒</b></p><p class="vcT">連動で測ると、VCBの開極時間のぶん長く出る。富士は、測定値から0.03秒を引いて、継電器の時間とくらべている。</p>' : '<p class="vcT">押すと、信号が伝わる順に光ります。</p>');
      },
      act() { clearInterval(timer); S.closed = true; U.n = 1; U.t = 0; body(); this.draw(); let k = 0; timer = setInterval(() => { if (S.mode !== 'link') return clearInterval(timer); k++; U.t = Math.min(5, k * .5); U.n = k < 2 ? 1 : k < 10 ? 2 : k < 11 ? 3 : k < 12 ? 4 : 5; if (U.n === 5) { if (!U.b) move(false); clearInterval(timer); } this.draw(); }, calm.matches ? 20 : 150); }
    }
  };
  function render() { const m = M[S.mode]; ctl.innerHTML = m.ctl(); body(); m.draw(); }
  function setup(slot) { clearInterval(timer); cancelAnimationFrame(anim); if (!slot) { stage.remove(); S.mode = ''; return; } S.mode = slot.dataset.mode; S.ph = 0; svg.classList.remove('hv', 'arcs'); M[S.mode].init(); slot.append(stage); render(); }
  ctl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.act) return M[S.mode].act(b.dataset.act);
    const g = b.dataset.g, k = b.dataset.k; if (g === '相') S.ph = Number(k); else { const key = { ir: { '測る所': 'w', '見本': 'c' }, vac: { 'バルブ': 'a' }, res: { 'つなぎ方': 'w' }, look: { '見る所': 'at', '見本': 'trk' }, oil: { 'さす？ ささない？': 'at' }, op: { '引外しの信号': 'hold' }, volt: { '試すコイル': 'k', '見本': 'b' }, time: { '見本': 'b' }, link: { '見本': 'b' } }[S.mode][g]; U[key] = /^\d+$/.test(k) ? Number(k) : k; }
    if (S.mode === 'ir' && g === '測る所') S.closed = k !== 'g'; if (S.mode === 'vac') { U.v = 0; U.t = 0; U.fo = 0; clearInterval(timer); } if (S.mode === 'volt') { U.msg = null; S.closed = U.k === 't'; S.charged = U.k === 'c'; } if (S.mode === 'time') { cancelAnimationFrame(anim); U.t = 0; S.closed = true; } if (S.mode === 'link') { clearInterval(timer); U.n = 0; S.closed = true; }
    if (S.mode === 'look' && g === '見本') U.at = 'rod';
    render(); const again = $(`[data-g="${g}"][data-k="${k}"]`, ctl); if (again) again.focus({ preventScroll: true });
  });
  ctl.addEventListener('input', e => { const r = e.target.closest('[data-r]'); if (!r) return; U[r.dataset.r] = Number(r.value); $('#vcv-' + r.dataset.r).textContent = r.value + r.dataset.u; if (S.mode === 'vac') { clearInterval(timer); U.t = 0; if (U.v < 17) U.fo = 0; } if (S.mode === 'volt') U.msg = null; M[S.mode].draw(); });
  const press = a => { if (S.mode === 'op') return M.op.act(a); if (a === 'close') { S.charged = false; move(true); } else move(false); if (S.mode === 'time' || S.mode === 'link') return; if (S.mode === 'vac') { U.v = 0; U.t = 0; U.fo = 0; clearInterval(timer); render(); } else M[S.mode].draw(); };
  svg.addEventListener('click', e => { const b = e.target.closest('.pb'); if (b) press(b.dataset.do); });
  svg.addEventListener('keydown', e => { const b = e.target.closest('.pb'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); press(b.dataset.do); } });

  /* ---------- 一覧と項目の切り替え ---------- */
  const links = $$('.vcList a,.vcTools a'), at = h => { try { return h.length > 1 ? document.getElementById(decodeURIComponent(h.slice(1))) : null; } catch { return null; } };
  function show(p, how) {
    panels.forEach(q => q.classList.toggle('on', q === p)); links.forEach(a => { if (p && a.getAttribute('href') === '#' + p.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    setup(p && $('.vcSlot', p)); if (p && how) p.scrollIntoView({ block: 'start', behavior: how === 'jump' || calm.matches ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = at(a.getAttribute('href')); if (!t) return;
    if (t.matches('.vcP')) { e.preventDefault(); show(t, a.closest('.vcMove') ? 'jump' : 'go'); try { history.pushState(null, '', '#' + t.id); } catch { /* 移動だけする */ } }
  });
  const wide = matchMedia('(min-width:1000px)'), byHash = how => { const t = at(location.hash), p = t && t.closest('.vcP'); show(p || (wide.matches ? panels[0] : null), p ? how : ''); };
  addEventListener('popstate', () => byHash('jump')); byHash('');
  addEventListener('load', () => { const t = at(location.hash); if (t && t.matches('.vcP')) t.scrollIntoView({ block: 'start' }); });
  const lv = $$('.vcLv button'); lv.forEach(b => b.addEventListener('click', () => { lv.forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('.vcList').dataset.lv = b.dataset.lv; }));

  /* ---------- 記録と判定 ---------- */
  const form = $('#vcForm'); if (!form) return;
  const KEY = 'ukiwa-vcb-note', q = n => form.elements[n], val = n => (q(n) ? q(n).value.trim() : '');
  try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.keys(o).forEach(k => { if (q(k) && typeof o[k] === 'string') q(k).value = o[k]; }); } catch { /* 保存できない端末 */ }
  const W = ['良', '清掃して測り直す', '取替を検討'];
  function calc() {
    const mk = val('maker'), L = [], join = (v, n) => v.map((x, i) => `${n[i]} ${x || '—'}`).join(' / '), get = k => [0, 1, 2].map(i => val(k + i));
    const add = (k, t, v, j, w, sub) => L.push({ k, t, v, j, w: w || W, sub: sub || '' });
    [['e', '主回路–大地', PN], ['p', '相間', ['R–S', 'S–T', 'T–R']], ['g', '同じ相の上–下（切）', PN]].forEach(([k, t, n]) => { const v = get(k), j = v.map(x => judgeIR(x, mk)).filter(x => x !== null); if (j.length) { const m = Math.max(...j), at = n.filter((_, i) => judgeIR(v[i], mk) === m); add(k, '絶縁抵抗 ' + t, join(v, n) + ' MΩ', m, W, m ? at.join('・') + (n === PN ? '相' : '') : ''); } });
    if (judgeCtl(val('c')) !== null) add('c', '絶縁抵抗 制御回路–大地', val('c') + ' MΩ（500V）', judgeCtl(val('c')), ['良', '', '2MΩ未満。線を分けて調べる']);
    const vc = get('v'); if (vc.some(Boolean)) add('v', '真空度 22kV・10秒', join(vc, PN), vc.includes('否') ? 2 : vc.every(x => x === '良') ? 0 : null, ['良', '', '取替を検討'], vc.includes('否') ? PN.filter((_, i) => vc[i] === '否').join('・') + '相' : '');
    const r = get('r'), rn = r.map(num).filter(x => x !== null), lim = num(val('rl')); if (rn.length) add('r', '接触抵抗', join(r, PN) + ' μΩ', lim ? (Math.max(...rn) <= lim ? 0 : 2) : null, ['管理値以内', '', '管理値を超えた'], rn.length === 3 ? `最大は最小の ${(Math.max(...rn) / Math.min(...rn)).toFixed(2)}倍` : '');
    const o = get('o'), on = o.map(num).filter(x => x !== null), s = spread(o); if (on.length) add('o', '開極時間', join(o, PN) + ' ms', judgeOpen(Math.max(...on), val('or')), ['定格の110%以内', '', '定格の110%を超えた'], s === null ? '' : `3相のずれ ${s.toFixed(1)}ms`);
    if (num(val('tv')) !== null) add('t', '引外しの最低動作電圧', `${val('tv')} V（定格 ${val('tr') || '—'} V）`, judgeTrip(val('tv'), val('tr')), ['定格の60%以下で動いた', '', '60%では動かない']);
    return L;
  }
  function print() {
    const L = calc(), head = [['機器', val('name')], ['型式・製番', val('type')], ['製造年', val('year')], ['動作回数', val('cnt') && val('cnt') + ' 回'], ['天気・温湿度', val('wx')]].filter(x => x[1]);
    $$('.vcIn', form).forEach(p => { const x = L.find(y => y.k === p.dataset.k); p.replaceChildren(); if (!x) return; if (x.j !== null) { const e = document.createElement('em'); e.className = ['ok', 'wa', 'ng'][x.j]; e.textContent = x.w[x.j]; p.append(e); } if (x.sub) p.append(x.sub); });
    const note = val('memo'), t = $('#vcText'); t.value = L.length || head.length || note ? ['VCB点検 記録', ...head.map(x => x.join('：')), ...L.map(x => `${x.t}：${x.v}${x.sub ? `（${x.sub}）` : ''}${x.j === null ? '' : ' → ' + x.w[x.j]}`), ...(note ? ['所見：' + note] : []), ...(L.some(x => 'epg'.includes(x.k)) ? [`絶縁抵抗の目安：${(RULE[val('maker')] || RULE.other).src}`] : [])].join('\n') : ''; t.hidden = !t.value;
  }
  form.addEventListener('input', () => { print(); try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(new FormData(form)))); } catch { /* 保存できない端末 */ } });
  form.addEventListener('submit', e => e.preventDefault());
  $('#vcCopy').addEventListener('click', async e => { const b = e.currentTarget, t = $('#vcText'); if (!t.value) return; let ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch { t.focus(); t.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } } b.textContent = ok ? 'コピーしました' : '文字を長押しでコピー'; setTimeout(() => { b.textContent = '記録をコピー'; }, 1800); });
  let armed = 0; $('#vcClear').addEventListener('click', e => { const b = e.currentTarget; if (!armed) { armed = 1; b.textContent = 'もう一度押すと消えます'; setTimeout(() => { armed = 0; b.textContent = '全部消す'; }, 3000); return; } form.reset(); try { localStorage.removeItem(KEY); } catch { /* なし */ } armed = 0; b.textContent = '全部消す'; print(); });
  print();
})();
