(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.UkiwaTownGrid = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
'use strict';
/* ===== 系統の計算（画面とは独立） =====
   短絡電流はインピーダンスから、継電器は特性式から、復旧は時限順送の手順から求める。値は学習用の例。 */
const SYS={V:6600,E:6600/Math.sqrt(3),R:.30,X:.37,           // 配電線 Ω/km
  cb:.06,inst:.05,                                           // 遮断器3サイクル(50Hz)、瞬時要素
  stage:[{I:360,T:.5},{I:720,T:.2}],inertia:.9,              // 変電所の過電流継電器（2段の例）と慣性係数
  reclose:60,xtime:7,                                        // 再送電まで、配電線の開閉器の投入間隔
  grT:.2,pasT:.06,dgrT:.5,Ig:10,Ic:1.149,                    // 地絡：需要家0.2秒、変電所0.5秒。充電電流A/km＝3ωCE（CVT38mm²の0.32µF/km、50Hz、E=3,810V）
  swap:10};                                                  // 送電線の切替
{const zb=SYS.V**2/20e6;SYS.Xs=zb*.15+SYS.V**2/1500e6;SYS.Rs=SYS.Xs*.04}   // 主変20MVA %Z15 ＋ 66kV側1500MVA

/* f:配電線(0=A,1=B) s:区間 km:変電所から ct:変流比/5 tap:限時タップA inst:瞬時タップA cable:構内ケーブルkm */
const SITES=[null,
 {name:'工場',      f:0,s:0,km:.8, ct:100,tap:5,inst:40,cable:.08},
 {name:'病院',      f:0,s:1,km:1.6,ct:100,tap:4,inst:35,cable:.30},
 {name:'マンション',f:0,s:2,km:2.4,ct:50, tap:4,inst:40,cable:.05},
 {name:'スーパー',  f:1,s:0,km:.7, ct:75, tap:5,inst:40,cable:.06},
 {name:'学校',      f:1,s:1,km:1.5,ct:40, tap:4,inst:40,cable:.10},
 {name:'温泉宿',    f:1,s:2,km:3.0,ct:50, tap:4,inst:40,cable:.07}];
const HOMES=[640,480,260,590,510,320];                       // 区間ごとの軒数
const FN=['A','B'];

function shortI(km){const r=SYS.Rs+SYS.R*km,x=SYS.Xs+SYS.X*km,z=Math.hypot(r,x);
  return{I:SYS.E/z,v:Math.hypot(SYS.R*km,SYS.X*km)/z,tau:x/r/(2*Math.PI*50),ph:Math.atan2(x,r)}}
const CURVE={NI:m=>.14/(Math.pow(m,.02)-1),VI:m=>13.5/(m-1),EI:m=>80/(m*m-1),DT:()=>2};
const CNAME={NI:'反限時',VI:'強反限時',EI:'超反限時',DT:'定限時'};
function ocr(I,s,set){
  const M=I/(s.ct/5*s.tap),m=Math.min(M,20);                 // 20倍で頭打ち
  if(M<=1)return{t:Infinity,M,by:''};
  let t=Math.max(.05,CURVE[set.curve](m)*set.lever/10),by='限時';
  if(set.inst&&I>=s.ct/5*s.inst){t=Math.min(t,SYS.inst);by='瞬時'}
  return{t,M,by}}
const subT=I=>SYS.stage.reduce((a,p)=>I>=p.I?Math.min(a,p.T):a,Infinity);

class Grid{
  constructor(){this.set={kind:'short',curve:'EI',lever:1,inst:true,sog:true,dir:true};this.emit=()=>{};this.reset()}
  reset(){
    Object.assign(this,{t:0,q:[],rate:1,busy:false,flt:null,last:null,line:[true,true],rx:[true,false],cb:[true,true],
      sw:[[true,true],[true,true]],lock:[[false,false],[false,false]],tm:[[0,0],[0,0]],tie:false,tries:[0,0]});
    this.c=SITES.map(s=>s&&{pas:true,vcb:true,bad:null});this.solve()}
  at(dt,fn,wall){this.q.push({t:this.t+dt,s:this.t,fn,wall});this.q.sort((a,b)=>a.t-b.t);this.busy=true}
  /* どの区間がどの配電線から充電されているか */
  solve(){
    this.bus=(this.line[0]&&this.rx[0])||(this.line[1]&&this.rx[1]);
    const by=[0,0,0,0,0,0];
    for(const f of[0,1]){if(!this.bus||!this.cb[f])continue;const st=[f*3];
      while(st.length){const n=st.pop();if(by[n]>>f&1)continue;by[n]|=1<<f;const g=n/3|0,j=n%3;
        if(j<2&&this.sw[g][j])st.push(n+1);if(j&&this.sw[g][j-1])st.push(n-1);if(j===2&&this.tie)st.push((1-g)*3+2)}}
    this.by=by;this.sec=by.map(b=>b>0)}
  node(k){return SITES[k].f*3+SITES[k].s}
  lit(k){return this.sec[this.node(k)]&&this.c[k].pas&&this.c[k].vcb}
  outage(){let n=0;for(let i=0;i<6;i++)if(!this.sec[i])n+=HOMES[i]+1;for(let k=1;k<7;k++)if(this.sec[this.node(k)]&&!this.lit(k))n++;return n}
  hot(k){const c=this.c[k];return c.bad&&this.sec[this.node(k)]&&c.pas&&(c.bad==='ground'||c.vcb)}
  check(){if(this.flt)return;for(let k=1;k<7;k++)if(this.hot(k)){const s=SITES[k];this.begin({k,f:s.f,s:s.s,km:s.km,kind:this.c[k].bad,re:true});return}}

  /* 事故の開始：需要家と変電所の継電器が同時に数え始める */
  begin(o){
    const S=this.set,F=this.flt=this.last=Object.assign({t0:this.t,open1:Infinity,open2:Infinity,T1:Infinity,T2:Infinity,dip:1},o);
    if(F.kind==='short'){
      const z=shortI(F.km);F.I=z.I;F.z=z;F.dip=z.v;F.T2=subT(F.I);F.open2=F.T2+SYS.cb;
      if(F.k){const r=ocr(F.I,SITES[F.k],S);F.T1=r.t;F.by=r.by;F.M=r.M;F.open1=r.t+SYS.cb}
      F.ok=F.open1<SYS.inertia*F.T2;
      if(F.ok)this.at(F.open1,()=>this.custOpen(F));
      else{this.at(F.open2,()=>this.feederOpen(F));if(F.k&&F.T1<F.open2)this.at(F.open1,()=>this.custOpen(F,true))}
    }else{
      F.I=SYS.Ig;F.T2=SYS.dgrT;F.open2=F.T2+SYS.cb;
      if(F.k&&S.sog){F.T1=SYS.grT;F.open1=F.T1+SYS.pasT}
      F.ok=F.open1<SYS.inertia*F.T2;
      F.extra=F.ok&&!S.dir?SITES.map((s,k)=>k).filter(k=>k&&k!==F.k&&this.lit(k)&&SITES[k].cable*SYS.Ic>=.2):[];
      this.at(F.ok?F.open1:F.open2,()=>F.ok?this.custOpen(F):this.feederOpen(F));
    }
    F.slow=F.kind==='short'?20:F.ok?15:10;this.rate=F.re?.16:1/F.slow;this.emit('fault',F)}
  custOpen(F,late){
    const c=this.c[F.k];if(F.kind==='ground')c.pas=false;else c.vcb=false;
    for(const k of F.extra||[])this.c[k].pas=false;
    if(!late){F.end=this.t;this.flt=null}
    this.solve();this.emit(late?'late':'cust',F);this.at(1.2,()=>{})}
  feederOpen(F){
    const f=F.f,bits=this.by[F.f*3+F.s];
    for(const g of[0,1])if(bits>>g&1)this.cb[g]=false;
    F.end=this.t;this.flt=null;this.tries[f]++;this.solve();this.emit('feeder',F);
    if(F.k&&F.kind==='short'&&this.set.sog)this.at(1.2,()=>{this.c[F.k].pas=false;this.emit('pas',F)},2.9);
    if(this.tries[f]<2)this.at(SYS.reclose,()=>this.reclose(f),3.2);
    else{                                                    // 再送電でまた落ちた：事故区間の両側をロック
      if(F.s)this.lock[f][F.s-1]=true;if(F.s<2)this.lock[f][F.s]=true;
      this.at(1.4,()=>this.emit('lock',F),2.6);
      if(F.s)this.at(SYS.reclose,()=>this.reclose(f),5.2);
      if(F.s<2){const w=(F.s?SYS.reclose:0)+25,q=F.s?8.6:5.6;this.at(w,()=>{if(this.sec[(1-f)*3+2]){this.tie=true;this.solve();this.emit('tie',F);this.check();this.at(8,()=>{},2.8)}},q)}
    }}
  reclose(f){this.cb[f]=true;this.solve();this.emit('reclose',{f,n:this.tries[f]});this.check()}

  /* 送電線・変電所への落雷 */
  strikeLine(){const i=this.rx[0]?0:1;this.last=null;
    this.flt={kind:'line',t0:this.t,dip:.2,line:i,open2:.1,open1:Infinity,slow:20};this.rate=.05;this.emit('line',{i});
    this.at(.1,()=>{this.flt=null;this.line[i]=false;this.solve();this.emit('dark',{i});
      this.at(SYS.swap,()=>{this.rx=[i===1,i===0];this.solve();this.emit('swap',{i:1-i});this.check()},7.5)})}

  /* 現場作業 */
  isolate(k){const{f,s}=SITES[k];this.c[k].pas=false;if(s)this.lock[f][s-1]=false;if(s<2)this.lock[f][s]=false;
    this.cb[f]=true;this.tries[f]=0;this.solve();this.emit('isolated',{k});
    if(this.tie)this.at(9,()=>{this.sw[f]=[true,true];this.tie=false;this.solve();this.emit('untie',{f})},1.6);else this.busy=true}
  repair(k){Object.assign(this.c[k],{bad:null,pas:true,vcb:true});this.solve();this.emit('repaired',{k})}

  /* 手動操作（系統図から） */
  toggle(id){
    const a=id[0],i=+id[1],j=+id[2];let on;
    if(a==='r')on=this.rx[i]=!this.rx[i];
    if(a==='f'){on=this.cb[i]=!this.cb[i];this.tries[i]=0}
    if(a==='s'){on=this.sw[i][j]=!this.sw[i][j];this.lock[i][j]=!on;this.tm[i][j]=0}
    if(a==='t')on=this.tie=!this.tie;
    if(a==='c'){const c=this.c[i];on=!(c.pas&&c.vcb);c.pas=c.vcb=on}
    this.busy=true;this.solve();this.emit('manual',{id,on});this.check()}

  pending(){for(const f of[0,1])for(const j of[0,1])if(!this.sw[f][j]&&!this.lock[f][j]&&this.sec[f*3+j]!==this.sec[f*3+j+1])return true;return false}
  /* 配電線の開閉器：電気が来なくなると開き、片側に電気が来て7秒で入る */
  poll(h){for(const f of[0,1])for(const j of[0,1]){const a=this.sec[f*3+j],b=this.sec[f*3+j+1],T=this.tm[f];
      if(this.sw[f][j]){T[j]=!a&&!b?T[j]+h:0;if(T[j]>=.4){this.sw[f][j]=false;T[j]=0;this.solve()}}
      else if(!this.lock[f][j]&&a!==b){T[j]+=h;if(T[j]>=SYS.xtime){this.sw[f][j]=true;T[j]=0;this.solve();this.emit('sw',{f,j});this.check()}}
      else T[j]=0}}
  want(){if(this.flt)return this.flt.re?.16:1/this.flt.slow;let r=99;
    for(const e of this.q)r=Math.min(r,e.wall?(e.t-e.s)/e.wall:1);
    if(this.pending())r=Math.min(r,SYS.xtime/1.8);return r===99?1:r}
  step(dt){
    if(!this.busy){this.t+=dt;this.rate=1;return}
    const w=this.want();this.rate+=(w-this.rate)*(this.flt?1:Math.min(1,dt*7));
    let d=dt*this.rate,guard=400;
    while(d>1e-9&&guard--){
      const e=this.q[0],h=Math.min(d,e?Math.max(0,e.t-this.t):d,this.flt?1:.1),had=this.flt;
      this.t+=h;d-=h;if(!this.flt)this.poll(h);
      if(e&&this.q[0]===e&&this.t>=e.t-1e-9){this.t=Math.max(this.t,e.t);this.q.shift();e.fn()}
      if(this.flt!==had)break}
    if(!this.q.length&&!this.flt&&!this.pending()){this.busy=false;this.tries=[0,0];this.line=[true,true];this.emit('done',{})}}
}

/* 故障記録の波形：-0.04秒から。変電所の配電線引出口で見た電流と母線電圧 */
function makeWave(F){
  const w=2*Math.PI*50,n=900,t0=-.04,t1=Math.max(F.ok?F.open1:F.open2,.2)+.09,out={t0,t1,n,i:[[],[],[]],v:[[],[],[]]};
  const tc=F.ok?F.open1:F.open2,al=.9,IL=180*Math.SQRT2,done=[0,0,0];
  for(let k=0;k<n;k++){const t=t0+(t1-t0)*k/(n-1);
    for(let p=0;p<3;p++){const th=p*2*Math.PI/3,load=IL*Math.sin(w*t+al-th-.35);let i,v;
      if(F.kind==='short'){const A=F.I*Math.SQRT2;
        if(t<0)i=load;else{i=A*(Math.sin(w*t+al-th-F.z.ph)-Math.sin(al-th-F.z.ph)*Math.exp(-t/F.z.tau));
          const prev=out.i[p][k-1]||0;if(t>=tc&&(done[p]||prev*i<=0)){done[p]=1;i=F.ok?load*.75:0}}
        v=Math.sin(w*t+al-th)*(t<0||done[p]?1:F.dip)}
      else{const on=t>=0&&t<tc;i=p?0:on?F.I*Math.SQRT2*Math.sin(w*t+al-1.4):0;
        v=on?(p?Math.sqrt(3)*Math.sin(w*t+al-(p===1?Math.PI*5/6:-Math.PI*5/6)):0):Math.sin(w*t+al-th)}
      out.i[p].push(i);out.v[p].push(v)}}
  return out}

return {SYS,SITES,HOMES,FN,shortI,CURVE,CNAME,ocr,subT,Grid,makeWave};
});
