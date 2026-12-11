/* 組作業カレンダー（うきわの隠れ家版）
   予定表は、この端末のブラウザの中だけで読みます。予定表の中身は外に送りません。
   所要時間を出す設定をオンにしたときだけ、住所と位置を国土地理院（住所検索）とOSRM（道のり）に送ります（ページのCSPでこの2つ以外への通信は止めています）。 */
(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var files=[], seq=0, book={};
var CLAUDE_URL='https://claude.ai/artifact/2WRQzoGQTFxQioXBsh3jhn';
var EXAMPLE=[
  {date:'2026-12-13',start:'08:30',end:'14:00',customer:'（例）○○工業 △△工場',addr:'（例）群馬県太田市○○町1-2',info:[{label:'受電容量',value:'300kVA'},{label:'事前確認品',value:'鍵・立会者の連絡先'}],names:['山田','佐藤','鈴木','高橋'],leader:'田中',work:'試験業務',on:true,ex:true},
  {date:'2026-12-18',start:'23:00',end:'05:00',customer:'（例）□□放送所',names:['山田','佐藤'],leader:'中村',work:'試験業務',on:true,ex:true}
];

/* ---------- 小道具 ---------- */
function norm(s){return String(s==null?'':s).normalize('NFKC').replace(/[\s　]+/g,'').toLowerCase();}
/* 「山田 12345」のように、名前と作業者番号をいくつでも入れられる（どれか1つに当たれば抽出） */
var codeBook={};   /* 作業者番号 → 名前（Excelから自動で覚える） */
function query(){
  var raw=String($('q').value||'').normalize('NFKC').split(/[\s,、・\/]+/).map(norm).filter(Boolean), out=raw.slice();
  /* 番号だけ入れても、Excelで分かった名前（名字）でPDFの作業も拾う */
  raw.forEach(function(t){ if(/^\d{4,6}$/.test(t)&&codeBook[t]){ var sur=codeBook[t].split(/[\s　]+/)[0]; if(sur&&out.indexOf(norm(sur))<0) out.push(norm(sur)); } });
  return out;
}
function cleanName(n){ return String(n||'').normalize('NFKC').replace(/[\s\u3000]+/g,'').trim(); }
function workers(r){ var seen={},out=[], ld=cleanName(r.leader);
  if(r.crew&&r.crew.length){ r.crew.forEach(function(p){ var c=cleanName(p.name), k=(p.code||'')+'|'+c; if(!c||seen[k]||(c===ld&&(!p.code||p.code===r.leaderCode))) return; seen[k]=1; out.push((p.code?p.code+' ':'')+c); }); return out; }
  (r.names||[]).forEach(function(n){ var c=cleanName(n); if(c&&c!==ld&&!seen[c]){ seen[c]=1; out.push(c); } }); return out; }
function pad(n){return (n<10?'0':'')+n;}
function toHM(v){
  if(v==null||v==='') return '';
  if(typeof v==='number'){ if(v<0) return ''; var f=v-Math.floor(v); if(v>=1&&f===0) return ''; var m=Math.round(f*1440); if(m>=1440) m=0; return pad(Math.floor(m/60))+':'+pad(m%60); }
  var s=String(v).normalize('NFKC').trim(); var mm=s.match(/^(\d{1,2})\s*[:時]\s*(\d{1,2})?/);
  if(!mm) return ''; var h=+mm[1], mi=+(mm[2]||0); if(h>24||mi>59) return ''; if(h===24) h=0; return pad(h)+':'+pad(mi);
}
function dateStr(y,m,d){ if(!y||!m||!d) return ''; return y+'-'+pad(m)+'-'+pad(d); }
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
/* 「2026年11月10日まで」のような締切の日付は年月に使わない */
function ymFromText(s){ var m=String(s||'').normalize('NFKC').match(/(20\d{2})\s*年\s*(\d{1,2})\s*月(?!\s*\d{1,2}\s*日)/); return m?{y:+m[1],m:+m[2]}:null; }
function hitOne(r,t){
  if(norm(r.leader).indexOf(t)>=0||(r.leaderCode&&norm(r.leaderCode)===t)) return true;
  if(r.crew){ for(var j=0;j<r.crew.length;j++){ if(r.crew[j].code===t||norm(r.crew[j].name).indexOf(t)>=0) return true; } }
  if(r.names){ for(var i=0;i<r.names.length;i++) if(norm(r.names[i]).indexOf(t)>=0) return true; }
  return !!r.match && norm(r.match).indexOf(t)>=0;
}
function rowMatches(r,q){ if(!q||!q.length) return true; for(var i=0;i<q.length;i++) if(hitOne(r,q[i])) return true; return false; }
function isHitName(n,q){ var k=norm(n); for(var i=0;i<q.length;i++) if(k.indexOf(q[i])>=0) return true; return false; }

/* ---------- Excel を端末内で読む ---------- */
function parseSheet(aoa,sheetName,fileName){
  var hr=-1,c={},R=Math.min(aoa.length,25);
  for(var r=0;r<R&&hr<0;r++){ var row=aoa[r]||[],s=-1,e=-1;
    for(var k=0;k<row.length;k++){ var t=norm(row[k]); if(t==='開始'||t==='開始時間'||t==='開始時刻') s=k; if(t==='終了'||t==='終了時間'||t==='終了時刻') e=k; }
    if(s>=0&&e>=0){ hr=r; c.start=s; c.end=e; } }
  if(hr<0) return null;
  for(var r2=Math.max(0,hr-2);r2<=Math.min(aoa.length-1,hr+1);r2++){ var hrow=aoa[r2]||[];
    for(var k2=0;k2<hrow.length;k2++){ var t2=norm(hrow[k2]); if(!t2) continue;
      if(c.day==null&&(t2==='日'||t2==='日付'||t2==='月日')) c.day=k2;
      if(c.no==null&&/お客(さま|様)番号|需要家番号/.test(t2)) c.no=k2;
      if(c.cust==null&&/お客(さま|様)名|需要家名|客先|現場名|事業場名/.test(t2)) c.cust=k2;
      if(c.dept==null&&/担当部(所|署)/.test(t2)) c.dept=k2;
      if(c.leader==null&&/担当者|作業責任者/.test(t2)) c.leader=k2;
      if(c.work==null&&/業務名|作業名|作業内容/.test(t2)) c.work=k2;
      if(c.addr==null&&/住所|所在地/.test(t2)) c.addr=k2;
    } }
  if(c.day==null) c.day=Math.max(0,c.start-2);
  if(c.cust==null) c.cust=c.end+2;
  var nameFrom=Math.max(c.work==null?c.cust:c.work, c.leader==null?0:c.leader)+1;
  /* 見出しのある列のうち、決まった列以外を「補足」として拾う（kVA・事前確認品・備考など） */
  var known={}; ['day','no','cust','dept','leader','work','addr','start','end'].forEach(function(k){ if(c[k]!=null) known[c[k]]=1; });
  var labels={}, width=0; for(var rw=Math.max(0,hr-3);rw<=hr;rw++) width=Math.max(width,(aoa[rw]||[]).length);
  for(var kc=0;kc<width;kc++){ if(known[kc]) continue; var parts=[];
    for(var rw2=Math.max(0,hr-3);rw2<=hr;rw2++){ var hv=String((aoa[rw2]||[])[kc]==null?'':(aoa[rw2]||[])[kc]).replace(/\s+/g,' ').trim(); if(hv&&parts.indexOf(hv)<0) parts.push(hv); }
    var lab=parts.join(' ').replace(/\s*[（(][^）)]*$/,'').trim();
    if(!lab||/^[\d\s]+$/.test(lab)||/曜|日付|^日$|割振|割当|乖離|乗車|乗組|作業予定時間|担当者|作業責任者/.test(lab.normalize('NFKC'))) continue;
    labels[kc]=lab; }
  var INFO_V=/kva|kw|kvar|容量|受電|台|電圧|人数|総員|課|東毛|渋川|外注/i;
  var ym=null;
  for(var r3=0;r3<Math.min(aoa.length,hr+1)&&!ym;r3++){ var tr=aoa[r3]||[]; for(var k3=0;k3<tr.length&&!ym;k3++) ym=ymFromText(tr[k3]); }
  if(!ym) ym=ymFromText(sheetName)||ymFromText(fileName);
  var rows=[],prev=null,lastDay=null;
  for(var r4=hr+1;r4<aoa.length;r4++){ var d=aoa[r4]||[]; var dv=d[c.day], day=null, full=null;
    if(typeof dv==='number'){ if(dv>=1&&dv<=31&&Math.floor(dv)===dv) day=dv; else if(dv>30000){ var o=XLSX.SSF.parse_date_code(dv); if(o){ day=o.d; full={y:o.y,m:o.m}; } } }
    else if(dv!=null&&dv!==''){ var ds=String(dv).normalize('NFKC'); var dm=ds.match(/(\d{1,2})\s*日?$/); var fm=ds.match(/(20\d{2})[\/年.-](\d{1,2})[\/月.-](\d{1,2})/); if(fm){ day=+fm[3]; full={y:+fm[1],m:+fm[2]}; } else if(dm&&+dm[1]>=1&&+dm[1]<=31) day=+dm[1]; }
    if(full&&!ym) ym=full;
    var st=toHM(d[c.start]), cust=String(d[c.cust]==null?'':d[c.cust]).replace(/\s*\n\s*/g,' ').trim();
    var names=[], info=[];
    for(var k4=nameFrom;k4<d.length;k4++){ if(labels[k4]) continue; var v=d[k4]; if(typeof v!=='string') continue;
      /* PDFで2行に折り返した名前は改行でつないであるので、1人ずつに分ける */
      String(v).split(/\n/).forEach(function(tv){ tv=tv.trim(); if(!tv) return; var nk=tv.normalize('NFKC');
        if(/kva|kw\b|kvar/i.test(nk)) info.push({label:'',value:tv});
        else if((!/\d/.test(nk)&&tv.length<=8)||/^[^\d\s]{1,8}-\d{1,2}$/.test(nk)) names.push(tv); }); }
    for(var kl in labels){ var lv=d[kl]; if(lv==null||lv==='') continue; var ls=(typeof lv==='number'&&lv>30000&&/日|期限/.test(labels[kl]))?(function(o){return o?o.m+'/'+o.d:String(lv);})(XLSX.SSF.parse_date_code(lv)):String(lv).trim();
      if(!ls||ls==='0') continue; if(/^[\d.]+$/.test(ls)&&!INFO_V.test(labels[kl])) continue; info.push({label:labels[kl],value:ls}); }
    var hasJob=st&&cust&&cust!=='0';
    if(hasJob){ if(day!=null) lastDay=day;
      prev={day:day!=null?day:lastDay,start:st,end:toHM(d[c.end]),no:String(c.no!=null&&d[c.no]!=null?d[c.no]:'').trim(),customer:cust,
        dept:String(c.dept!=null&&d[c.dept]!=null?d[c.dept]:'').trim(),leader:String(c.leader!=null&&d[c.leader]!=null?d[c.leader]:'').replace(/\n/g,' ').trim().replace(/^\d+\s*/,''),leaderCode:(String(c.leader!=null&&d[c.leader]!=null?d[c.leader]:'').normalize('NFKC').match(/^\s*(\d{4,6})\s/)||[])[1]||(c.leader>0&&/^\d{4,6}$/.test(String(d[c.leader-1]==null?'':d[c.leader-1]).trim())?String(d[c.leader-1]).trim():''),
        work:String(c.work!=null&&d[c.work]!=null?d[c.work]:'').trim(),addr:String(c.addr!=null&&d[c.addr]!=null?d[c.addr]:'').trim(),names:names,info:info};
      rows.push(prev);
    } else if((names.length||info.length)&&prev&&(day==null||day===prev.day)){ prev.names=prev.names.concat(names); prev.info=prev.info.concat(info); }
    else { if(day!=null){ lastDay=day; prev=null; } }
  }
  return {ym:ym,rows:rows};
}
/* ---------- 協会の「組作業予定表」（1件が縦5行のブロック）を読む ----------
   1行目：日・曜・組・開始～終了・お客さま番号・事業場名・kVA・区分開閉器・業務内容・担当者の番号・作業者の番号
   2行目：G kW・不安全・設備区分・担当者の名前・作業者の名前
   3行目：事業場住所・予G kVA・点検担当者の番号　4行目：点検担当者の名前
   作業者が6人以上のときは、次のブロックに番号と名前の行が続く */
function parseBlockSheet(aoa,sheetName,fileName){
  var hr=-1;
  for(var r=0;r<Math.min(aoa.length,30)&&hr<0;r++){ var row=aoa[r]||[]; for(var k=0;k<row.length;k++){ if(/開始[~～〜-]終了/.test(norm(row[k]))){ hr=r; break; } } }
  if(hr<0) return null;
  var H=aoa[hr], c={};
  for(var k2=0;k2<H.length;k2++){ var t=norm(H[k2]); if(!t) continue;
    if(t==='日') c.day=k2; else if(t==='曜') c.dow=k2; else if(t==='組') c.kumi=k2; else if(/開始[~～〜-]終了/.test(t)) c.time=k2;
    else if(/お客(さま|様)番号/.test(t)) c.no=k2; else if(/事業場名|お客(さま|様)名/.test(t)) c.cust=k2; else if(t==='kva') c.kva=k2;
    else if(/区分開閉器/.test(t)) c.sw=k2; else if(/業務内容/.test(t)) c.work=k2; else if(/保安業務担当者/.test(t)) c.tanto=k2;
    else if(/作業責任者/.test(t)) c.leader=k2; else if(/^作業者$/.test(t)) c.w0=k2; else if(/車両/.test(t)) c.car=k2; else if(/備考/.test(t)) c.note=k2; }
  if(c.day==null||c.time==null||c.cust==null) return null;
  /* 作業者の列：見出しの下の段に 1,2,3… と並んでいる列 */
  var wcols=[];
  for(var r2=hr+1;r2<=Math.min(aoa.length-1,hr+3);r2++){ var hrow=aoa[r2]||[]; for(var k3=0;k3<hrow.length;k3++){ var v=hrow[k3]; if((typeof v==='number'||/^\d{1,2}$/.test(String(v)))&&+v>=1&&+v<=30&&k3>=(c.w0==null?0:c.w0)&&(c.car==null||k3<c.car)) wcols.push(k3); } if(wcols.length) break; }
  if(!wcols.length&&c.w0!=null){ for(var k4=c.w0;k4<(c.car==null?c.w0+5:c.car);k4++) wcols.push(k4); }
  var ym=null; for(var r3=0;r3<=hr&&!ym;r3++){ var tr=aoa[r3]||[]; for(var k5=0;k5<tr.length&&!ym;k5++) ym=ymFromText(tr[k5]); }
  if(!ym) ym=ymFromText(sheetName)||ymFromText(fileName);
  function g(rw,col){ if(col==null) return ''; var v=(aoa[rw]||[])[col]; return v==null?'':String(v).replace(/[\s　]+$/,'').replace(/^\s+/,''); }
  function code(v){ v=String(v||'').normalize('NFKC').trim(); return /^\d{4,6}$/.test(v)?v:''; }
  function nm(v){ return String(v||'').replace(/　/g,' ').replace(/\s+/g,' ').trim(); }
  function isJob(rw){ var d=String(g(rw,c.day)).normalize('NFKC').trim(); return /^\d{1,2}$/.test(d)&&+d>=1&&+d<=31&&/\d{1,2}:\d{2}/.test(String(g(rw,c.time)).normalize('NFKC')); }
  function isHead(rw){ var a=norm(g(rw,0)); return a==='組作業予定表'||a==='日'; }
  var rows=[];
  for(var j=hr+1;j<aoa.length;j++){
    if(!isJob(j)) continue;
    var tm=String(g(j,c.time)).normalize('NFKC').match(/(\d{1,2}:\d{2})\s*[~～〜-]\s*(\d{1,2}:\d{2})?/)||[];
    var crew=[], tbd=0;
    function addPair(cRow,nRow){ wcols.forEach(function(col){ var cd=code(g(cRow,col)), n=nm(g(nRow,col)), raw=norm(g(cRow,col));
      if(cd&&n){ crew.push({code:cd,name:n}); codeBook[cd]=n; }
      else if(raw==='zzzzz'||n==='作業者') tbd++;
      else if(n&&!cd&&!/\d/.test(n)) crew.push({code:'',name:n}); }); }
    addPair(j,j+1);
    /* 次の作業まで、続きの作業者（番号の行＋名前の行）を拾う。
       作業者が多いと次のページに続くので、ページの見出し（タイトル・列名の行）は飛ばして読み続ける */
    for(var x=j+2;x<aoa.length&&!isJob(x);x++){
      if(isHead(x)) continue;
      if(x<=j+3) continue;
      if(wcols.some(function(col){ return code(g(x,col))||norm(g(x,col))==='zzzzz'; })){ addPair(x,x+1); x++; } }
    var info=[];
    function add(label,v){ v=nm(v); if(v&&v!=='－'&&v!=='-'&&v!=='0'||(v==='0'&&/kva|kw/i.test(label))) info.push({label:label,value:v}); }
    add('受電容量',g(j,c.kva)&&!/^[－-]$/.test(nm(g(j,c.kva)))?g(j,c.kva)+' kVA':''); add('予備発電 G',g(j+1,c.kva)&&nm(g(j+1,c.kva))!=='－'?g(j+1,c.kva)+' kW':'');
    add('予G 容量',g(j+2,c.kva)&&nm(g(j+2,c.kva))!=='－'&&nm(g(j+2,c.kva))!=='0'?g(j+2,c.kva)+' kVA':'');
    add('区分開閉器',g(j,c.sw)); add('不安全',g(j+1,c.sw)); add('設備区分',g(j+1,c.work)); add('組',g(j,c.kumi));
    var tan=code(g(j,c.tanto)), tanN=nm(g(j+1,c.tanto)), ten=code(g(j+2,c.tanto)), tenN=nm(g(j+3,c.tanto));
    if(tanN) add('保安業務担当者',(tan?tan+' ':'')+tanN); if(tenN) add('点検担当者',(ten?ten+' ':'')+tenN);
    if(c.car!=null) add('車両',g(j,c.car)+' '+g(j+1,c.car));
    if(c.note!=null){ var nb=c.note;
      for(var y=j;y<=j+4;y++){ var lab=nm(g(y,nb)), val=nm(g(y,nb+1)), lab2=nm(g(y,nb+2)), val2=nm(g(y,nb+3));
        if(/^(希望人数|第[一二三]候補)$/.test(lab)){ if(val) add(lab,val); if(lab2&&val2) add(lab2,val2); }
        else if(lab&&!/^(備考)$/.test(lab.replace(/\s/g,''))&&!(ym&&lab===ym.y+'/'+pad(ym.m))) add('備考',lab+(val?' '+val:'')); } }
    if(tbd) add('作業者 未定',tbd+' 名');
    var lc=code(g(j,c.leader)), ln=nm(g(j+1,c.leader));
    rows.push({day:+String(g(j,c.day)).normalize('NFKC').trim(),start:toHM(tm[1]),end:toHM(tm[2]),no:nm(g(j,c.no)),customer:nm(g(j,c.cust)),
      dept:'',leader:ln,leaderCode:lc,work:[nm(g(j,c.work))].filter(Boolean).join(''),addr:nm(g(j+2,c.cust)),
      crew:crew,names:crew.map(function(p){return p.name;}),info:info});
  }
  /* 同じ日・同じ時刻・同じお客さま番号が2行ある（業務内容だけ違う）ときは1件にまとめる */
  var merged=[];
  rows.forEach(function(r){
    var m=merged.filter(function(k){ return k.day===r.day&&k.start===r.start&&k.end===r.end&&(r.no?k.no===r.no:k.customer===r.customer); })[0];
    if(!m){ merged.push(r); return; }
    r.crew.forEach(function(p){ if(!m.crew.some(function(q){return q.code===p.code&&q.name===p.name;})) m.crew.push(p); });
    m.names=m.crew.map(function(p){return p.name;});
    r.info.forEach(function(o){ var e=m.info.filter(function(q){return q.label===o.label;})[0];
      if(!e) m.info.push(o); else if(e.value!==o.value&&e.value.split('・').indexOf(o.value)<0) e.value+='・'+o.value; });
  });
  return {ym:ym,rows:merged};
}
function readExcel(f,buf){
  var wb=XLSX.read(buf,{type:'array'}), out=[], ym=null, failed=[];
  wb.SheetNames.forEach(function(sn){ var ws=wb.Sheets[sn]; if(!ws||!ws['!ref']) return;
    var aoa=XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:''});
    var p=parseBlockSheet(aoa,sn,f.file.name)||parseSheet(aoa,sn,f.file.name);
    if(!p){ if(aoa.length>3) failed.push({name:sn,aoa:aoa}); return; }
    p.rows.forEach(function(r){ r.ym=p.ym; r.sheet=sn; out.push(r); });
    if(!ym&&p.ym) ym=p.ym; });
  return {rows:out,ym:ym,failed:failed};
}

/* ---------- 文字入りPDF：文字の位置から表を組み立てる（端末内） ---------- */
function pdfLines(items){
  var its=items.filter(function(i){return i.str&&i.str.trim();}).map(function(i){ var w=i.width||0; return {x:i.transform[4],w:w,c:i.transform[4]+w/2,y:i.transform[5],s:i.str.trim()}; });
  its.sort(function(a,b){return b.y-a.y||a.x-b.x;});
  var lines=[],cur=null; its.forEach(function(i){ if(!cur||Math.abs(cur.y-i.y)>3){ cur={y:i.y,c:[]}; lines.push(cur); } cur.c.push(i); });
  /* 同じ行で、すき間なく続く文字は1つにつなぐ（「担当者」「(」「作業責任者」→「担当者(作業責任者」） */
  lines.forEach(function(l){ l.c.sort(function(a,b){return a.x-b.x;}); var m=[];
    l.c.forEach(function(x){ var p=m[m.length-1]; if(p&&x.x-(p.x+p.w)<1.2&&x.x>=p.x){ p.s+=x.s; p.w=Math.max(p.w,x.x+x.w-p.x); p.c=p.x+p.w/2; } else m.push({x:x.x,w:x.w,c:x.c,y:x.y,s:x.s}); });
    l.c=m; });
  return lines;
}
function aoaFromPdfLines(lines){
  var hi=-1;
  for(var i=0;i<lines.length&&hi<0;i++){ var t=lines[i].c.map(function(x){return norm(x.s);}); if(t.indexOf('開始')>=0&&t.indexOf('終了')>=0) hi=i; }
  if(hi<0) return null;
  var top=hi; while(top>0&&lines[top-1].y-lines[hi].y<34) top--;
  /* 「日」の見出しの位置。これより左寄りで数字から始まる行を、日付の行とみなす */
  var dayX=null; for(var h0=top;h0<=hi&&dayX==null;h0++) lines[h0].c.forEach(function(x){ if(dayX==null&&norm(x.s)==='日') dayX=x.x; });
  function rawDay(l){ var a=l.c[0]; return a&&/^\d{1,2}$/.test(a.s)&&+a.s>=1&&+a.s<=31&&l.c.length>=3&&(dayX==null||a.x<dayX+30); }
  /* 「開始・終了」の下にも見出しの段（作業員の 1,2,3… など）が続くので、最初の日付の行の手前までを見出しにする */
  var first0=hi+1; while(first0<lines.length&&!rawDay(lines[first0])) first0++;
  /* 見出しの文字の左端を列の始まりにする。上の段の「作業予定時間」のように、下の段の見出しを2つ以上またぐ見出しは列にしない */
  var low=[]; for(var hl0=hi;hl0<first0;hl0++) lines[hl0].c.forEach(function(x){ if(!/^[()（）\s・:：]+$/.test(x.s)) low.push(x); });
  var starts=[];
  for(var h=top;h<first0;h++) lines[h].c.forEach(function(x){
    if(/^[()（）\s・:：]+$/.test(x.s)) return;
    if(h<hi&&low.filter(function(y){ return y.c>=x.x-1&&y.c<=x.x+x.w+1; }).length>=2) return;
    starts.push(x.x); });
  starts.sort(function(a,b){return a-b;});
  var cols=[]; starts.forEach(function(a){ if(!cols.length||a-cols[cols.length-1]>6) cols.push(a); });
  var colLab=[]; for(var h2=top;h2<first0;h2++) lines[h2].c.forEach(function(x){ var k=0; for(var q=0;q<cols.length;q++){ if(cols[q]-4<=x.c) k=q; else break; } colLab[k]=(colLab[k]||'')+x.s; });
  /* 作業員の列（見出しが 1,2,3…）が始まる位置 */
  var wStart=null; for(var hl1=hi+1;hl1<first0;hl1++){ var dg=lines[hl1].c.filter(function(x){return /^\d{1,2}$/.test(x.s);}); if(dg.length>=3){ var mx=Math.min.apply(null,dg.map(function(x){return x.x;})); var k1=0; for(var q1=0;q1<cols.length;q1++){ if(cols[q1]-4<=mx+1) k1=q1; else break; } wStart=cols[k1]; } }
  /* 「山田 太郎 佐藤」のように、担当者の名前と作業員の名前が1つの文字の塊になっていることがある。
     作業員の列にかかる塊は、空白で区切って、文字の位置から1語ずつ列に入れる */
  function cw(ch){ return /[\u0000-\u00ff\uff61-\uff9f]/.test(ch)?0.5:1; }
  function pieces(x){
    if(wStart==null||x.x+x.w<wStart-2||!/\s/.test(x.s)) return [x];
    var total=0; for(var ch of x.s) total+=cw(ch); var pos=0, out=[];
    x.s.split(/(\s+)/).forEach(function(tok){ var w=0; for(var ch2 of tok) w+=cw(ch2);
      if(tok.trim()){ var px=x.x+x.w*pos/total, pw=x.w*w/total; out.push({x:px,w:pw,c:px+pw/2,y:x.y,s:tok}); }
      pos+=w; });
    return out; }
  function place(l){ var row=[]; [].concat.apply([],l.c.map(pieces)).forEach(function(x){ var best=0;
      for(var k=0;k<cols.length;k++){ if(cols[k]-4<=x.c) best=k; else break; }
      /* 「お客さま番号」の列に、数字のない文字（長いお客さま名の頭）が来たら、右のお客さま名の列へ */
      if(/番号/.test(colLab[best]||'')&&!/\d/.test(x.s)&&best+1<cols.length) best++;
      row[best]=row[best]?row[best]+' '+x.s:x.s; });
    for(var k3=0;k3<row.length;k3++) if(row[k3]==null) row[k3]=''; return row; }
  var aoa=[]; for(var j=0;j<top;j++) aoa.push([lines[j].c.map(function(x){return x.s;}).join(' ')]);
  for(var j1=top;j1<=hi;j1++) aoa.push(place(lines[j1]));
  /* 見出しが数字だけの列（作業員 1,2,3…）を名前の列とみなす */
  function colOf(x){ var k=0; for(var q=0;q<cols.length;q++){ if(cols[q]-4<=x.c) k=q; else break; } return k; }
  function dayLine(l){ var rw=place(l); return /^\d{1,2}$/.test(String(rw[0]||'').trim())&&+rw[0]>=1&&+rw[0]<=31&&rw.filter(Boolean).length>=2; }
  var first=first0;
  var digitCol={};
  for(var hl=hi+1;hl<first;hl++){ var ds=lines[hl].c.filter(function(x){return /^\d{1,2}$/.test(x.s);}); if(ds.length>=3) ds.forEach(function(x){ digitCol[colOf(x)]=1; }); }
  /* 日付の行と、その上下に折り返した名前の行を1つの作業にまとめる。
     名前が多いマスは文字が上下2〜3段に分かれるので、いちばん近い日付の行に付ける */
  var body=[], dayIdx=[];
  for(var j2=first;j2<lines.length;j2++){ var rw=place(lines[j2]), isDay=dayLine(lines[j2]);
    body.push({y:lines[j2].y,row:rw,day:isDay,extra:[]}); if(isDay) dayIdx.push(body.length-1); }
  body.forEach(function(b){ if(b.day) return; var best=-1,bd=1e9;
    dayIdx.forEach(function(i){ var dd=Math.abs(body[i].y-b.y); if(dd<bd){ bd=dd; best=i; } });
    if(best>=0&&bd<=15){ var dr=body[best].row, rest=[], any=false;
      b.row.forEach(function(v,k){ if(!v) return;
        if(digitCol[k]){ rest[k]=v; any=true; }
        else dr[k]=dr[k]?(b.y>body[best].y?v+' '+dr[k]:dr[k]+' '+v):v; });
      if(any){ for(var z=0;z<rest.length;z++) if(rest[z]==null) rest[z]=''; body[best].extra.push(rest); } } });
  body.forEach(function(b){ if(!b.day) return; for(var z=0;z<b.row.length;z++) if(b.row[z]==null) b.row[z]=''; aoa.push(b.row); b.extra.forEach(function(e){ aoa.push(e); }); });
  return aoa;
}
async function readPdf(f,buf){
  var pdf=await pdfjsLib.getDocument({data:new Uint8Array(buf),isEvalSupported:false,disableFontFace:true}).promise, rows=[], ym=null, image=0;
  for(var p=1;p<=pdf.numPages;p++){
    var page=await pdf.getPage(p), items=[];
    try{ items=(await page.getTextContent()).items; }catch(e){ items=[]; }
    var lines=pdfLines(items), jp=lines.reduce(function(n,l){ return n+l.c.reduce(function(m,x){ return m+(x.s.match(/[぀-ヿ一-鿿]/g)||[]).length; },0); },0);
    if(jp<40){ image++; continue; }
    var aoa=aoaFromPdfLines(lines), got=aoa&&parseSheet(aoa,'',f.file.name);
    if(got){ if(!ym&&got.ym) ym=got.ym; got.rows.forEach(function(r){ r.ym=got.ym; rows.push(r); }); }
  }
  return {rows:rows,ym:ym,image:image,pages:pdf.numPages};
}

/* ---------- 住所録：この端末のブラウザだけに保存 ---------- */
var BOOK_KEY='kumi.book.v1';
function hash(s){ var h=5381; for(var i=0;i<s.length;i++) h=((h*33)^s.charCodeAt(i))>>>0; return h.toString(36); }
function bookKey(r){ var n=norm(r.no).replace(/[^0-9a-z-]/g,''); return n?'n-'+n:(r.customer?'c-'+hash(norm(r.customer)):''); }
function loadBook(){ try{ var raw=localStorage.getItem(BOOK_KEY); var b=raw?JSON.parse(raw):{}; book=(b&&typeof b==='object')?b:{}; }catch(e){ book={}; } bookNote(); }
function storeBook(){ try{ localStorage.setItem(BOOK_KEY,JSON.stringify(book)); }catch(e){} bookNote(); }
function bookNote(){ var n=Object.keys(book).length; $('bookNote').textContent='この端末に覚えている住所：'+n+' 件'; $('bookClear').disabled=$('bookExport').disabled=!n; }
function saveAddr(r){
  var k=bookKey(r); if(!k) return; var a=String(r.addr||'').trim().slice(0,200);
  if(a) book[k]={no:String(r.no||'').slice(0,40),customer:String(r.customer||'').slice(0,120),addr:a}; else delete book[k];
  storeBook(); allRows().forEach(function(o){ if(o!==r&&bookKey(o)===k) o.addr=a; });
}
function fillAddr(f){ f.rows.forEach(function(r){ var k=bookKey(r); if(!k) return; if(r.addr){ if(!book[k]) saveAddr(r); } else if(book[k]) r.addr=book[k].addr; }); }

/* ---------- ファイルの受け取り ---------- */
function kindOf(file,head){
  var n=file.name.toLowerCase();
  if(head[0]===0x25&&head[1]===0x50&&head[2]===0x44&&head[3]===0x46) return 'pdf';
  if(head[0]===0x50&&head[1]===0x4b) return 'xlsx';
  if(head[0]===0xd0&&head[1]===0xcf) return 'xlsx';
  if((head[0]===0xff&&head[1]===0xd8)||(head[0]===0x89&&head[1]===0x50)||/\.(jpe?g|png|webp|heic)$/.test(n)) return 'img';
  return '';
}
var MAX_BYTES=25*1024*1024;
function setStatus(f,msg,cls,link){ f.msg=msg; f.cls=cls||''; f.link=!!link; renderFiles(); }
function applyYm(f){ f.rows.forEach(function(r){ var ym=f.ymUser||r.ym||f.ym; r.date=(ym&&r.day)?dateStr(ym.y,ym.m,r.day):''; }); }
async function process(f){
  f.busy=true; f.rows=[]; setStatus(f,'読み込み中…',''); render();
  try{
    if(f.file.size>MAX_BYTES){ f.busy=false; setStatus(f,'25MBより大きいファイルは読みません。','bad'); render(); return; }
    var buf=await f.file.arrayBuffer(), kind=kindOf(f.file,new Uint8Array(buf.slice(0,4))), how='';
    if(kind==='xlsx'){
      var ex=readExcel(f,buf); f.rows=ex.rows; f.ym=ex.ym; how='Excel';
      if(!ex.rows.length&&ex.failed.length){ f.busy=false; setStatus(f,'表の形が読めませんでした（「開始」「終了」の見出しが見つかりません）。','bad'); render(); return; }
    } else if(kind==='pdf'){
      var pr=await readPdf(f,buf); f.rows=pr.rows; f.ym=pr.ym; how='文字入りPDF';
      if(!pr.rows.length&&pr.image===pr.pages){ f.busy=false; setStatus(f,'スキャンした画像のPDFなので、この端末だけでは読めません。','warn',true); render(); return; }
      if(!pr.rows.length){ f.busy=false; setStatus(f,'文字は入っていますが、表の形が読めませんでした（「開始」「終了」の見出しが見つからないか、表が複数ページに分かれています）。','warn',true); render(); return; }
    } else if(kind==='img'){ f.busy=false; setStatus(f,'写真は、この端末だけでは読めません。','warn',true); render(); return; }
    else { f.busy=false; setStatus(f,'ExcelでもPDFでもないファイルです。','bad'); render(); return; }
    f.ym=f.ym||ymFromText(f.file.name); applyYm(f); fillAddr(f);
    var q=query(); f.rows.forEach(function(r){ r.on=rowMatches(r,q); });
    f.busy=false;
    if(!f.rows.length) setStatus(f,how+'：作業の行が見つかりませんでした。','warn');
    else statusCount(f,how);
  }catch(e){ f.busy=false; setStatus(f,'このファイルは読めませんでした。壊れているか、パスワードが付いている可能性があります。','bad'); }
  render();
}
function statusCount(f,how){
  var q=query(), hit=f.rows.filter(function(r){return rowMatches(r,q);}).length;
  setStatus(f,how+'：作業 '+f.rows.length+' 件'+(q.length?'、うち「'+$('q').value.trim()+'」は '+hit+' 件':'')+(f.ym?'':'。年月が読めなかったので、右の欄で選んでください'),f.ym?'ok':'warn');
  f.how=how;
}
function addFiles(list){
  Array.prototype.forEach.call(list,function(file){ var f={id:++seq,file:file,rows:[],msg:'',cls:'',ym:null,ymUser:null}; files.push(f); process(f); });
  renderFiles();
}

/* ---------- 画面 ---------- */
function renderFiles(){
  var ul=$('files'); ul.textContent='';
  files.forEach(function(f){
    var li=document.createElement('li'), ym=f.ymUser||f.ym, v=ym?(ym.y+'-'+pad(ym.m)):'';
    var nm=document.createElement('span'); nm.className='nm'; nm.textContent=f.file.name;
    var ctl=document.createElement('span'); ctl.className='ctl';
    ctl.innerHTML='<label class="hint" for="ym'+f.id+'">年月</label><input type="month" id="ym'+f.id+'" value="'+v+'"><button type="button" data-rm="'+f.id+'">外す</button>';
    var st=document.createElement('span'); st.className='st '+f.cls; st.textContent=f.msg;
    if(f.link){ var a=document.createElement('a'); a.href=CLAUDE_URL; a.target='_blank'; a.rel='noopener noreferrer'; a.textContent='Claude版で読む →'; st.appendChild(document.createTextNode(' ')); st.appendChild(a); }
    li.appendChild(nm); li.appendChild(ctl); li.appendChild(st); ul.appendChild(li);
    li.querySelector('input[type=month]').addEventListener('change',function(ev){ var m=ev.target.value.match(/^(\d{4})-(\d{2})$/); f.ymUser=m?{y:+m[1],m:+m[2]}:null; applyYm(f); render(); });
  });
}
function allRows(){ var a=[]; files.forEach(function(f){ f.rows.forEach(function(r){ r._f=f; a.push(r); }); }); return a; }
function markDups(){
  var kept=[];
  allRows().forEach(function(r){ r.twin=null; });
  allRows().forEach(function(r){
    var was=r.dup; r.dup=false; if(!r.date||!r.start) return;
    var d=kept.filter(function(k){ if(k._f===r._f||k.date!==r.date||k.start!==r.start) return false;
      var n1=norm(k.no),n2=norm(r.no),c1=norm(k.customer),c2=norm(r.customer);
      return (n1&&n2&&n1===n2)||c1.indexOf(c2.slice(0,5))>=0||c2.indexOf(c1.slice(0,5))>=0; })[0];
    if(d){ r.dup=true; r.twinOf=d; d.twin=r; if(!was) r.on=false; } else { r.twinOf=null; kept.push(r); }
  });
}
function td(cls){ var e=document.createElement('td'); if(cls) e.className=cls; return e; }
function inp(type,val,label,cls,dis){ var e=document.createElement('input'); e.type=type; e.value=val||''; e.setAttribute('aria-label',label); if(cls) e.className=cls; if(dis) e.disabled=true; return e; }
function line(parent,text,cls){ var s=document.createElement('span'); s.className=cls||'ln'; s.textContent=text; parent.appendChild(s); return s; }
function render(){
  markDups();
  var q=query(), rows=allRows(), ex=!files.length, tb=$('tb'), showAll=$('showAll').checked;
  if(ex) rows=EXAMPLE; else renderHealth();
  rows=rows.slice().sort(function(a,b){ return (a.date||'9999').localeCompare(b.date||'9999')||(a.start||'').localeCompare(b.start||''); });
  var shown=rows.filter(function(r){ return ex||showAll||rowMatches(r,q)||r.on; });
  tb.textContent='';
  if(!shown.length){ var tr0=document.createElement('tr'), c0=td(); c0.colSpan=6;
    c0.textContent=files.some(function(f){return f.busy;})?'読み込み中です…':(rows.length?'「'+$('q').value.trim()+'」が入っている作業は見つかりませんでした。「名前が入っていない作業も表示する」にチェックすると、全部の作業が出ます。':'作業が見つかりませんでした。');
    tr0.appendChild(c0); tb.appendChild(tr0); }
  shown.forEach(function(r){
    var tr=document.createElement('tr'), hit=!ex&&q.length&&rowMatches(r,q);
    tr.className=(hit?'hit ':'')+(r.on?'':'off');
    var c1=td(); if(ex){ line(c1,'例','tag ex'); } else { var cb=inp('checkbox','','この作業を入れる'); cb.checked=!!r.on; c1.appendChild(cb); cb.addEventListener('change',function(){ r.on=cb.checked; render(); }); }
    var c2=td(), di=inp('date',r.date,'日付','',ex); c2.appendChild(di); di.addEventListener('change',function(){ r.date=di.value; render(); });
    var c3=td(), si=inp('time',r.start,'開始','',ex); c3.appendChild(si); si.addEventListener('change',function(){ r.start=si.value; render(); });
    var c4=td(), ei=inp('time',r.end,'終了','',ex); c4.appendChild(ei); ei.addEventListener('change',function(){ r.end=ei.value; render(); });
    var c5=td('place'), ci=inp('text',r.customer,'お客さま名','cust',ex), ai=inp('text',r.addr,'住所','addr',ex); ai.placeholder='住所（入れると次から自動で入ります）'; ai.maxLength=200;
    c5.appendChild(ci); c5.appendChild(ai);
    ci.addEventListener('change',function(){ r.customer=ci.value; });
    ai.addEventListener('change',function(){ r.addr=ai.value.trim(); saveAddr(r); render(); });
    var c6=td('who');
    if(r.leader) line(c6,'責任者 '+(r.leaderCode?r.leaderCode+' ':'')+r.leader);
    var w=workers(r);
    if(w.length){ var det=document.createElement('details'), sm=document.createElement('summary'); sm.textContent='作業員 '+w.length+'名'; det.appendChild(sm);
      var wk=document.createElement('div'); wk.className='wk'; w.forEach(function(n,i){ if(i) wk.appendChild(document.createTextNode('、')); if(q.length&&isHitName(n,q)){ var b=document.createElement('b'); b.textContent=n; wk.appendChild(b); } else wk.appendChild(document.createTextNode(n)); });
      det.appendChild(wk); c6.appendChild(det); }
    if(r.dept||r.work) line(c6,[r.dept,r.work].filter(Boolean).join(' ／ '));
    if((r.info||[]).length){ var di2=document.createElement('details'), sm2=document.createElement('summary'); sm2.textContent='設備・補足 '+r.info.length+'件'; di2.appendChild(sm2);
      r.info.forEach(function(o){ line(di2,(o.label?o.label+'：':'')+o.value,'inf'); }); c6.appendChild(di2); }
    if(r.travel&&r.on){ var tl0=line(c6,'🚗 '+travelShort(r.travel)+(/住所が空/.test(r.travel.err||'')?'（左の住所の欄に入れると出ます）':''),r.travel.late||/通信|見つから/.test(r.travel.err||'')?'trv warn':(r.travel.err?'trv muted':'trv'));
      if(r.travel.map){ var ma=document.createElement('a'); ma.href=r.travel.map; ma.target='_blank'; ma.rel='noopener noreferrer'; ma.textContent='道順'; ma.className='maplink'; c6.appendChild(ma); } }
    if(r.on&&r.health&&r.health.length) r.health.forEach(function(x){ line(c6,(x.lv==='warn'?'⚠ ':'💤 ')+x.text,'hl '+x.lv); });
    if(r.dup) line(c6,'別のファイルと同じ作業（情報は上の行に足してカレンダーに入れます）','tag');
    if(r.twin) line(c6,'＋ '+r.twin._f.file.name+' の情報も入れます','tag');
    if(!ex&&r.date&&r.start){ var ga=document.createElement('a'); ga.className='gcal'; ga.href=gcalUrl(r); ga.target='_blank'; ga.rel='noopener noreferrer'; ga.textContent='Googleカレンダーに追加'; c6.appendChild(ga); }
    [c1,c2,c3,c4,c5,c6].forEach(function(c){ tr.appendChild(c); });
    tb.appendChild(tr);
  });
  summary();
}
function picked(){ return allRows().filter(function(r){return r.on;}); }
function summary(){
  var s=$('sum');
  if(!files.length){ s.textContent='まだファイルが入っていません。下は見本です。'; $('save').disabled=true; $('copy').disabled=true; $('ics').disabled=true; return; }
  var p=picked(), bad=p.filter(function(r){return !r.date||!r.start;}).length, busy=files.some(function(f){return f.busy;}), nd=allRows().filter(function(r){return r.dup&&!r.on;}).length;
  s.textContent=(busy?'読み込み中… ':'')+'カレンダーに入れる作業：'+p.length+' 件'+(bad?'（うち '+bad+' 件は日付か開始時刻が空なので、入れてください）':'')+(nd?'。別のファイルと同じ作業 '+nd+' 件は、二重にならないよう外してあります':'');
  $('save').disabled=$('copy').disabled=$('ics').disabled=!p.length||busy;
  if(!busy&&travelOn()) updateTravel();
}

/* ---------- 体調チェック：休みが短い・1日が長い・夜勤明け ----------
   カレンダーに入れる作業（チェックが入っているもの）を時刻順に並べて調べる */
var WD='日月火水木金土';
function absMin(d,hm){ return Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10),+hm.slice(0,2),+hm.slice(3,5))/60000; }
function md(d){ var t=new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10))); return (+d.slice(5,7))+'/'+(+d.slice(8,10))+'（'+WD[t.getUTCDay()]+'）'; }
function hmText(m){ m=Math.max(0,Math.round(m)); var h=Math.floor(m/60), mm=m%60; return h+'時間'+(mm?mm+'分':''); }
function restMin(){ var v=parseFloat($('restH').value); return (isFinite(v)&&v>0?v:11)*60; }
function longMin(){ var v=parseFloat($('longH').value); return (isFinite(v)&&v>0?v:12)*60; }
function dayStart(){ var v=String($('dayStart').value||'08:30'); return /^\d{2}:\d{2}$/.test(v)?v:'08:30'; }
function checkHealth(){
  var rows=ready().rows, list=[];
  rows.forEach(function(r){ r.health=[]; });
  var ev=rows.map(function(r){ var t=span(r); return {r:r,s:absMin(t.sd,t.st),e:absMin(t.ed,t.en),ed:t.ed,en:t.en}; });
  /* 同じ日に始まる作業と、間が4時間未満の作業はひとまとめ（同じ勤務）にして「1日の拘束」を出す */
  var blocks=[];
  ev.forEach(function(x){ var b=blocks[blocks.length-1];
    if(b&&(x.s-b.e<240||x.r.date===b.items[0].r.date)){ b.items.push(x); b.e=Math.max(b.e,x.e); if(x.e>=b.e){ b.ed=x.ed; b.en=x.en; } }
    else blocks.push({items:[x],s:x.s,e:x.e,ed:x.ed,en:x.en}); });
  blocks.forEach(function(b,i){
    var first=b.items[0].r, last=b.items[b.items.length-1].r;
    var len=b.e-b.s;
    if(len>longMin()){ var m='1日の拘束が長い：'+md(first.date)+' '+first.start+' ～ '+(b.ed!==first.date?md(b.ed)+' ':'')+b.en+'（'+hmText(len)+'）';
      list.push({lv:'warn',text:m}); b.items.forEach(function(x){ x.r.health.push({lv:'warn',text:'この日は拘束 '+hmText(len)}); }); }
    /* 同じ日の中で、作業と作業のあいだが2時間以上あいて再開する（例：日中の作業のあと夜にもう1件） */
    for(var k=1;k<b.items.length;k++){ var g=b.items[k].s-b.items[k-1].e;
      if(g>=120){ var r2=b.items[k].r; r2.health.push({lv:'note',text:'前の作業のあと '+hmText(g)+'あいて再開（1日の拘束に数えています）'}); } }
    var nb=blocks[i+1];
    if(nb){ var gap=nb.s-b.e, nr=nb.items[0].r;
      if(gap<restMin()){ var t='休みが短い：'+md(last.date)+' '+last.start+'～'+b.en+' のあと、'+md(nr.date)+' '+nr.start+' まで '+hmText(gap)+'（目安 '+hmText(restMin())+'）';
        list.push({lv:'warn',text:t}); nr.health.push({lv:'warn',text:'前の勤務から休み '+hmText(gap)+' しかない'}); } }
    /* 夜の作業（22時以降まで、または日付をまたぐ）の翌日：組作業が入っていなくても、ふだんの日勤があると休みが足りない */
    var endH=+b.en.slice(0,2), night=b.ed!==b.items[0].r.date||endH>=22||b.en==='00:00';
    if(night){
      var after=b.ed!==b.items[0].r.date?b.ed:addDay(b.ed), ds=dayStart(), ws=absMin(after,ds), rest=ws-b.e;
      var dow=new Date(Date.UTC(+after.slice(0,4),+after.slice(5,7)-1,+after.slice(8,10))).getUTCDay();
      if(rest<restMin()&&(!nb||nb.s>ws)&&dow!==0&&dow!==6){
        var t2='夜の作業の明け：'+md(last.date)+' の作業が '+(b.ed!==last.date?md(b.ed)+' ':'')+b.en+' に終わり、'+md(after)+' '+ds+' から日勤なら休みは '+hmText(Math.max(0,rest))+'（明け休みかどうか確認を）';
        list.push({lv:'note',text:t2}); last.health.push({lv:'note',text:'翌日 '+ds+' から日勤なら休み '+hmText(Math.max(0,rest))}); } }
  });
  return list;
}
function renderHealth(){
  var box=$('health'); if(!box) return; box.textContent='';
  if(!files.length){ box.hidden=true; return; }
  var list=checkHealth(); box.hidden=false;
  var h=document.createElement('p'); h.className='hh'; h.textContent=list.length?'体調チェック：気をつけたいところが '+list.length+' 件あります':'体調チェック：休みが短い日や、長すぎる日はありません（休み '+hmText(restMin())+'・1日 '+hmText(longMin())+' の目安）'; box.appendChild(h);
  if(list.length){ var ul=document.createElement('ul'); list.forEach(function(x){ var li=document.createElement('li'); li.className=x.lv; li.textContent=x.text; ul.appendChild(li); }); box.appendChild(ul); }
}
/* ---------- 次の現場までの所要時間（オンにしたときだけ） ----------
   住所 → 位置：国土地理院の住所検索。位置 → 道のりと時間：OSRM（OpenStreetMapの道路で計算、渋滞なしの目安）。
   どちらも登録やキーは要らない。調べた結果はこの端末に覚えておき、同じ住所は二度と送らない */
var BASE_DEFAULT='群馬県高崎市東町184-14', BASE_NAME_DEFAULT='群馬事業所';
var GEO_KEY='kumi.geo.v1', ROUTE_KEY='kumi.route.v1';
var geoCache={}, routeCache={}, travelSig='', travelPending='', travelBusy=false, travelRun=0;
try{ geoCache=JSON.parse(localStorage.getItem(GEO_KEY)||'{}')||{}; }catch(e){ geoCache={}; }
try{ routeCache=JSON.parse(localStorage.getItem(ROUTE_KEY)||'{}')||{}; }catch(e){ routeCache={}; }
function keepCache(){ try{ localStorage.setItem(GEO_KEY,JSON.stringify(geoCache)); localStorage.setItem(ROUTE_KEY,JSON.stringify(routeCache)); }catch(e){} }
function travelOn(){ return $('travelOn').checked; }
function baseAddr(){ return $('base').value.trim()||BASE_DEFAULT; }
function baseName(){ var b=baseAddr(); return norm(b)===norm(BASE_DEFAULT)?BASE_NAME_DEFAULT:'出発地'; }
function sleep(ms){ return new Promise(function(res){ setTimeout(res,ms); }); }
function addrKey(a){ return String(a||'').normalize('NFKC').replace(/\s+/g,'').trim(); }
async function geocode(a){
  var k=addrKey(a); if(!k) return null;
  if(Object.prototype.hasOwnProperty.call(geoCache,k)) return geoCache[k]||null;
  var tries=[k, k.replace(/[0-9０-９\-－ー番地号丁目]+$/,'')], out=0;
  for(var i=0;i<tries.length&&!out;i++){ var q=tries[i]; if(!q||(i&&q===tries[0])) continue;
    try{ var res=await fetch('https://msearch.gsi.go.jp/address-search/AddressSearch?q='+encodeURIComponent(q),{credentials:'omit',referrerPolicy:'no-referrer'});
      var js=await res.json(); var f=Array.isArray(js)&&js[0];
      if(f&&f.geometry&&Array.isArray(f.geometry.coordinates)) out={lon:+f.geometry.coordinates[0],lat:+f.geometry.coordinates[1],approx:i>0};
    }catch(e){ return undefined; } await sleep(250); }
  geoCache[k]=out; keepCache(); return out||null;
}
async function route(a,b){
  var k=[a.lon.toFixed(5),a.lat.toFixed(5),b.lon.toFixed(5),b.lat.toFixed(5)].join(',');
  if(routeCache[k]) return routeCache[k];
  try{ var res=await fetch('https://router.project-osrm.org/route/v1/driving/'+a.lon+','+a.lat+';'+b.lon+','+b.lat+'?overview=false',{credentials:'omit',referrerPolicy:'no-referrer'});
    var js=await res.json(); if(js.code!=='Ok'||!js.routes||!js.routes[0]) return null;
    var r={min:Math.round(js.routes[0].duration/60),km:Math.round(js.routes[0].distance/100)/10};
    routeCache[k]=r; keepCache(); await sleep(1100); return r; }catch(e){ return null; }
}
function hm2m(hm){ return (+hm.slice(0,2))*60+(+hm.slice(3,5)); }
function mapsUrl(from,to){ return 'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(from)+'&destination='+encodeURIComponent(to)+'&travelmode=driving'; }
/* その日の作業を時刻順に並べ、1件目は出発地から、2件目からは前の現場から */
function travelPlan(){
  var rows=ready().rows, plan=[];
  rows.forEach(function(r,i){ var prev=null;
    for(var j=i-1;j>=0;j--){ if(rows[j].date===r.date){ prev=rows[j]; break; } else break; }
    plan.push({r:r,prev:prev}); });
  return plan;
}
async function updateTravel(){
  allRows().forEach(function(r){ if(!travelOn()) r.travel=null; });
  if(!travelOn()||!files.length){ $('travelMsg').textContent=''; return; }
  var plan=travelPlan(), sig=baseAddr()+'|'+plan.map(function(p){ return p.r.date+p.r.start+addrKey(p.r.addr)+'<'+(p.prev?addrKey(p.prev.addr)+p.prev.end:''); }).join('|');
  if(sig===travelSig||sig===travelPending) return;
  var run=++travelRun; travelBusy=true; travelPending=sig;
  var base=null, netErr=0;
  for(var i=0;i<plan.length;i++){
    if(run!==travelRun) return;
    $('travelMsg').textContent='所要時間を調べています… '+(i+1)+' / '+plan.length;
    var p=plan[i], r=p.r, fromName, fromAddr, from;
    if(p.prev){ fromName='前の現場（'+p.prev.customer+'）'; fromAddr=p.prev.addr; }
    else { fromName=baseName(); fromAddr=baseAddr(); }
    if(!r.addr){ r.travel={err:'住所が空なので、所要時間を出せません'}; continue; }
    if(!fromAddr){ r.travel={err:'前の現場の住所が空なので、所要時間を出せません',fromName:fromName}; continue; }
    from=p.prev?await geocode(fromAddr):(base||(base=await geocode(baseAddr())));
    var to=await geocode(r.addr);
    if(from===undefined||to===undefined){ netErr++; r.travel={err:'通信できず、所要時間を出せませんでした',fromName:fromName,map:mapsUrl(fromAddr,r.addr)}; continue; }
    if(!from||!to){ r.travel={err:(!to?'この現場':fromName)+'の住所の場所が見つからず、所要時間を出せません',fromName:fromName,map:mapsUrl(fromAddr,r.addr)}; continue; }
    var rt=await route(from,to);
    if(!rt){ netErr++; r.travel={err:'道のりを計算できませんでした（通信をご確認ください）',fromName:fromName,map:mapsUrl(fromAddr,r.addr)}; continue; }
    var t={fromName:fromName,min:rt.min,km:rt.km,approx:!!(from.approx||to.approx),map:mapsUrl(fromAddr,r.addr)};
    if(p.prev&&p.prev.end&&p.prev.end>p.prev.start){ t.gap=hm2m(r.start)-hm2m(p.prev.end); t.late=t.gap<rt.min; }
    r.travel=t;
  }
  if(run!==travelRun) return;
  travelSig=sig; travelPending=''; travelBusy=false; $('travelMsg').textContent=netErr?'一部、通信できずに出せませんでした。チェックを外して入れ直すと、もう一度調べます。':'所要時間を出しました（渋滞なしの目安）。';
  render();
}
function travelShort(t){
  if(!t||t.err) return travelText(t);
  return (/^前の現場/.test(t.fromName)?'前の現場':t.fromName)+'から 約'+t.min+'分・'+t.km+'km'+(t.approx?'（概算）':'')+(t.gap!=null?(t.late?'\n※前の作業のあと '+t.gap+'分では足りない':'\n前の作業のあと '+t.gap+'分あり'):''); }
function travelText(t){
  if(!t) return '';
  if(t.err) return t.err;
  return (t.fromName||'')+'から 車で約'+t.min+'分・'+t.km+'km'+(t.approx?'（住所の一部で位置を出した概算）':'')+
    (t.gap!=null?(t.late?'　※前の作業の終わりから '+t.gap+'分しかありません':'　前の作業の終わりから '+t.gap+'分'):'');
}
/* ---------- CSV ---------- */
function ampm(hm){ var h=+hm.slice(0,2), m=hm.slice(3,5), ap=h<12?'AM':'PM', h12=h%12; if(h12===0) h12=12; return h12+':'+m+' '+ap; }
function mdy(d){ return d.slice(5,7)+'/'+d.slice(8,10)+'/'+d.slice(0,4); }
function addDay(d){ var t=new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10)+1)); return t.getUTCFullYear()+'-'+pad(t.getUTCMonth()+1)+'-'+pad(t.getUTCDate()); }
/* 表計算ソフトで開いたときに式として動かないよう、= + - @ で始まる値は先頭に ' を付ける */
function cell(s){ s=String(s==null?'':s); if(/^[=+\-@\t\r]/.test(s)) s="'"+s; return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }
function span(r){ var st=r.start, en=r.end, ed=r.date;
  if(!en){ var mins=(+st.slice(0,2))*60+(+st.slice(3,5))+60; if(mins>=1440){ mins-=1440; ed=addDay(ed); } en=pad(Math.floor(mins/60))+':'+pad(mins%60); }
  else if(en<=st) ed=addDay(ed);
  return {sd:r.date,st:st,ed:ed,en:en}; }
function title(r){ return '【組作業】'+r.customer; }
function describe(r){
    var eq=[],pre=[],etc=[];
    (r.info||[]).forEach(function(o){ var t=(o.label?o.label+'：':'')+o.value, k=(o.label+' '+o.value).normalize('NFKC');
      if(/事前|確認|持参|持ち物|持物|準備|必要|鍵|立会|連絡/.test(k)) pre.push('・'+t);
      else if(/kva|kw|kvar|容量|受電|変圧器|設備|電圧|台数|キュービクル|発電/i.test(k)) eq.push('・'+t);
      else etc.push('・'+t); });
    var blocks=[];
    blocks.push(['■ 作業',(r.work?'業務：'+r.work:''),(r.leader?'作業責任者：'+(r.leaderCode?r.leaderCode+' ':'')+r.leader+(r.dept?'（'+r.dept+'）':''):(r.dept?'担当部所：'+r.dept:'')),(r.no?'お客さま番号：'+r.no:''),'時間：'+r.start+'～'+(r.end||'')].filter(Boolean).join('\n'));
    if(r.travel&&!r.travel.err) blocks.push('■ 移動（渋滞なしの目安）\n'+travelText(r.travel)+'\n道順：'+r.travel.map);
    if(r.health&&r.health.length) blocks.push('■ 体調チェック\n'+r.health.map(function(x){ return '・'+x.text; }).join('\n'));
    var wl=workers(r); if(wl.length) blocks.push('■ 作業員（'+wl.length+'名）\n'+wl.join('、'));
    if(eq.length) blocks.push('■ 設備\n'+eq.join('\n'));
    if(pre.length) blocks.push('■ 事前確認・持ち物\n'+pre.join('\n'));
    if(etc.length) blocks.push('■ その他\n'+etc.join('\n'));
    /* 別の予定表（例：試験業務のPDF）にも同じ作業があれば、そちらの情報も足す */
    var tw=r.twin;
    if(tw){ var tl=['■ '+tw._f.file.name+' より', (tw.work?'業務：'+tw.work:''), (tw.dept?'担当部所：'+tw.dept:''), (tw.leader?'作業責任者：'+(tw.leaderCode?tw.leaderCode+' ':'')+tw.leader:'')].filter(Boolean);
      (tw.info||[]).forEach(function(o){ tl.push('・'+(o.label?o.label+'：':'')+o.value); });
      var tws=workers(tw); if(tws.length) tl.push('作業員（'+tws.length+'名）：'+tws.join('、'));
      blocks.push(tl.join('\n')); }
    blocks.push((r.addr?'住所：'+r.addr+'\n':'')+'元の予定表：'+r._f.file.name+(tw?'、'+tw._f.file.name:''));
    return blocks.join('\n\n');
}
function buildCsv(rows){
  var out=[['Subject','Start Date','Start Time','End Date','End Time','All Day Event','Description','Location'].join(',')];
  rows.forEach(function(r){ var t=span(r);
    out.push([cell(title(r)),mdy(t.sd),ampm(t.st),mdy(t.ed),ampm(t.en),'False',cell(describe(r)),cell(r.addr||r.customer)].join(','));
  });
  return out.join('\r\n')+'\r\n';
}
/* 日本時間（夏時間なし）→ UTC の 20270105T233000Z 形式 */
function utc(d,hm){ var t=Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10),+hm.slice(0,2)-9,+hm.slice(3,5)); var x=new Date(t);
  return x.getUTCFullYear()+pad(x.getUTCMonth()+1)+pad(x.getUTCDate())+'T'+pad(x.getUTCHours())+pad(x.getUTCMinutes())+'00Z'; }
function icsText(s){ return String(s==null?'':s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n'); }
function fold(l){ var out=[],cur='',n=0; for(var ch of l){ var b=new TextEncoder().encode(ch).length; if(n+b>73){ out.push(cur); cur=' '; n=1; } cur+=ch; n+=b; } out.push(cur); return out.join('\r\n'); }
function buildIcs(rows){
  var now=new Date(), st=now.getUTCFullYear()+pad(now.getUTCMonth()+1)+pad(now.getUTCDate())+'T'+pad(now.getUTCHours())+pad(now.getUTCMinutes())+'00Z';
  var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ukiwa//kumi-calendar//JA','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-TIMEZONE:Asia/Tokyo'];
  rows.forEach(function(r){ var t=span(r);
    /* 同じ作業を2回取り込んでも重ならないよう、日付・時刻・お客さま番号から決まったIDにする */
    var uid='kumi-'+hash(t.sd+t.st+norm(r.no)+norm(r.customer))+'@ukiwa';
    L.push('BEGIN:VEVENT','UID:'+uid,'DTSTAMP:'+st,'DTSTART:'+utc(t.sd,t.st),'DTEND:'+utc(t.ed,t.en),
      'SUMMARY:'+icsText(title(r)),'LOCATION:'+icsText(r.addr||r.customer),'DESCRIPTION:'+icsText(describe(r)),'END:VEVENT'); });
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n')+'\r\n';
}
function gcalUrl(r){ var t=span(r), d=describe(r); if(d.length>1500) d=d.slice(0,1500)+'…';
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(title(r))+'&dates='+utc(t.sd,t.st)+'/'+utc(t.ed,t.en)+'&details='+encodeURIComponent(d)+'&location='+encodeURIComponent(r.addr||r.customer); }
function ready(){
  var p=picked().filter(function(r){return r.date&&r.start;}), skipped=picked().length-p.length;
  p.sort(function(a,b){return a.date.localeCompare(b.date)||a.start.localeCompare(b.start);});
  return {rows:p,skipped:skipped};
}
function say(t,cls){ var m=$('msg'); m.textContent=t; m.className='msg '+(cls||''); }
function saveText(name,text,type){
  var url=URL.createObjectURL(new Blob([text],{type:type})), a=document.createElement('a');
  a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(url); },2000);
}
$('save').addEventListener('click',function(){
  var r=ready(); if(!r.rows.length){ say('日付と開始時刻が入っている作業がありません。','bad'); return; }
  var nm=($('q').value.trim()||'全員').replace(/[\\\/:*?"<>|]/g,'');
  saveText('組作業_'+nm+'_'+r.rows[0].date.slice(0,7)+'.csv',buildCsv(r.rows),'text/csv;charset=utf-8');
  say(r.rows.length+' 件をCSVに保存しました。'+(r.skipped?'日付か開始時刻が空の '+r.skipped+' 件は入れていません。':''),'ok');
});
$('ics').addEventListener('click',function(){
  var r=ready(); if(!r.rows.length){ say('日付と開始時刻が入っている作業がありません。','bad'); return; }
  var nm=($('q').value.trim()||'全員').replace(/[\\\/:*?"<>|\s]+/g,'_');
  saveText('組作業_'+nm+'_'+r.rows[0].date.slice(0,7)+'.ics',buildIcs(r.rows),'text/calendar;charset=utf-8');
  say(r.rows.length+' 件をカレンダー用ファイル（.ics）に保存しました。ファイルを開くと、カレンダーアプリにまとめて入ります。'+(r.skipped?'日付か開始時刻が空の '+r.skipped+' 件は入れていません。':''),'ok');
});
$('copy').addEventListener('click',function(){
  var r=ready(); if(!r.rows.length){ say('日付と開始時刻が入っている作業がありません。','bad'); return; }
  var csv=buildCsv(r.rows);
  (navigator.clipboard?navigator.clipboard.writeText(csv):Promise.reject()).then(function(){ say(r.rows.length+' 件ぶんのCSVをコピーしました。','ok'); },function(){ say('コピーできませんでした。「CSVを保存」を使ってください。','bad'); });
});

/* ---------- 住所録の書き出し・読み込み・消去 ---------- */
$('bookExport').addEventListener('click',function(){ saveText('組作業_住所録.json',JSON.stringify(book,null,1),'application/json'); });
$('bookImport').addEventListener('click',function(){ $('bookFile').click(); });
$('bookFile').addEventListener('change',function(){
  var file=this.files[0]; this.value=''; if(!file) return;
  if(file.size>1024*1024){ say('住所録のファイルが大きすぎます。','bad'); return; }
  file.text().then(function(t){ var o=JSON.parse(t), n=0;
    Object.keys(o).forEach(function(k){ var v=o[k]; if(/^[nc]-[0-9a-z-]{1,40}$/.test(k)&&v&&typeof v.addr==='string'&&v.addr.trim()){ book[k]={no:String(v.no||'').slice(0,40),customer:String(v.customer||'').slice(0,120),addr:v.addr.trim().slice(0,200)}; n++; } });
    storeBook(); files.forEach(fillAddr); render(); say('住所録から '+n+' 件を読み込みました。','ok');
  }).catch(function(){ say('住所録のファイルが読めませんでした。','bad'); });
});
$('bookClear').addEventListener('click',function(){
  var b=$('bookClear');
  if(b.dataset.armed!=='1'){ b.dataset.armed='1'; b.textContent='本当に消す（もう一度押す）'; setTimeout(function(){ b.dataset.armed=''; b.textContent='この端末の住所録を消す'; },4000); return; }
  b.dataset.armed=''; b.textContent='この端末の住所録を消す';
  book={}; try{ localStorage.removeItem(BOOK_KEY); }catch(e){} bookNote(); say('この端末の住所録を消しました。','ok');
});

/* ---------- 操作 ---------- */
function applyName(){
  try{ localStorage.setItem('kumi.name',$('q').value.slice(0,40)); }catch(e){}
  var q=query();
  files.forEach(function(f){ if(f.busy) return; f.rows.forEach(function(r){ r.on=rowMatches(r,q); }); if(f.rows.length&&f.how) statusCount(f,f.how); });
  render();
}
$('apply').addEventListener('click',applyName);
$('q').addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); applyName(); } });
$('showAll').addEventListener('change',render);
var drop=$('drop'), pick=$('pick');
drop.addEventListener('click',function(){ pick.click(); });
drop.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); pick.click(); } });
pick.addEventListener('change',function(){ if(pick.files.length) addFiles(pick.files); pick.value=''; });
['dragenter','dragover'].forEach(function(n){ document.addEventListener(n,function(e){ e.preventDefault(); drop.classList.add('over'); }); });
['dragleave','drop'].forEach(function(n){ document.addEventListener(n,function(e){ e.preventDefault(); drop.classList.remove('over'); }); });
document.addEventListener('drop',function(e){ if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length) addFiles(e.dataTransfer.files); });
$('files').addEventListener('click',function(e){
  var b=e.target.closest('button[data-rm]'); if(!b) return;
  var id=+b.getAttribute('data-rm'); files=files.filter(function(x){return x.id!==id;}); renderFiles(); render();
});
$('claudeLink').href=CLAUDE_URL;
try{ var saved=localStorage.getItem('kumi.name'); if(saved!=null) $('q').value=saved; }catch(e){}
pdfjsLib.GlobalWorkerOptions.workerSrc='assets/kumi/pdf.worker.min.js';
try{ $('travelOn').checked=localStorage.getItem('kumi.travel.on')==='1'; var sb=localStorage.getItem('kumi.travel.base'); $('base').value=sb||BASE_DEFAULT; }catch(e){ $('base').value=BASE_DEFAULT; }
$('travelOn').addEventListener('change',function(){ try{ localStorage.setItem('kumi.travel.on',travelOn()?'1':'0'); }catch(e){} travelSig=''; travelPending=''; travelRun++; if(!travelOn()){ allRows().forEach(function(r){ r.travel=null; }); $('travelMsg').textContent=''; } render(); });
$('base').addEventListener('change',function(){ try{ localStorage.setItem('kumi.travel.base',$('base').value.trim().slice(0,200)); }catch(e){} travelSig=''; travelPending=''; render(); });
['restH','longH','dayStart'].forEach(function(id){ try{ var v=localStorage.getItem('kumi.'+id); if(v) $(id).value=v; }catch(e){}
  $(id).addEventListener('change',function(){ try{ localStorage.setItem('kumi.'+id,String($(id).value).slice(0,8)); }catch(e){} render(); }); });
loadBook(); render();
window.__kumi={files:function(){return files;},buildCsv:buildCsv,buildIcs:buildIcs,query:query};
})();
