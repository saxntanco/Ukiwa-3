/* 雷と停電の街：描画・操作。計算は lightning-town-grid.js、立体の描画に three.js r128（assets/three/） */
(()=>{
'use strict';
if(!window.THREE||!window.UkiwaTownGrid){const e=document.getElementById('load');if(e)e.textContent='立体の部品を読み込めませんでした。通信を確かめて、開き直してください。';return}
const {SYS,SITES,HOMES,FN,shortI,CURVE,CNAME,ocr,subT,Grid,makeWave}=window.UkiwaTownGrid;
/* ===== 立体を組み立てる道具 =====
   すべての建物・鉄塔・機器を1つの網目にまとめて、1回の描画で済ませる。
   aux = [電源グループ, 質感, 乱数, 追加値] */
let _s=20261222;const rnd=()=>(_s=_s*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),any=a=>a[rnd()*a.length|0];
const lin=h=>[h>>16&255,h>>8&255,h&255].map(v=>Math.pow(v/255,2.2));
const G_AUX=12,G_ON=13;                                      // 0-5 区間、6-11 需要家、12 変電所の所内電源、13 常時点灯
/* 質感 0:塗装 1:事務所の窓 2:大きな窓 3:発光 4:家の窓 5:金属 6:がいし 7:信号 8:航空障害灯 9:開閉表示灯 10:集合住宅の窓 11:葉 13:開閉する棒 14:冷却ファン 15:保護継電器の表示部 */
const CELL={1:[.46,.52],2:[.9,.95],4:[.55,.7],10:[.66,.575]};
const BLOCKS=[];
class Geo{
  constructor(){this.P=[];this.N=[];this.C=[];this.A=[];this.U=[];this.I=[];this.t={x:0,y:0,z:0,c:1,s:0,k:1};this.m(0xffffff)}
  m(c,style=0,group=G_ON,extra=0,seed=rnd()){this.col=typeof c==='number'?lin(c):c;this.ax=[group,style,seed,extra];return this}
  w(x,y,z){const t=this.t;return[(x*t.c+z*t.s)*t.k+t.x,y*t.k+t.y,(-x*t.s+z*t.c)*t.k+t.z]}
  v(x,y,z,nx,ny,nz,u=0,w=0){const t=this.t;this.P.push(...this.w(x,y,z));this.N.push(nx*t.c+nz*t.s,ny,-nx*t.s+nz*t.c);
    this.C.push(...this.col);this.A.push(...this.ax);this.U.push(u,w);return this.P.length/3-1}
  q(a,b,c,d){this.I.push(a,b,c,a,c,d)}
  at(x,y,z,rot,k,fn){const o=this.t,c=Math.cos(rot),s=Math.sin(rot),p=this.w(x,y,z);
    this.t={x:p[0],y:p[1],z:p[2],c:o.c*c-o.s*s,s:o.s*c+o.c*s,k:o.k*k};fn();this.t=o;return this}
  box(x,y,z,w,h,d){const S=CELL[this.ax[1]],W=w/2,D=d/2;
    if(y<.12&&h>.45&&w*d>.25){const p=this.w(x,0,z);BLOCKS.push([p[0],p[2],w*this.t.k,d*this.t.k,Math.atan2(this.t.s,this.t.c)])}   // 接地の陰を焼き込むための足跡
    for(const[nx,nz,len,off]of[[0,1,w,D],[1,0,d,W],[0,-1,w,D],[-1,0,d,W]]){
      const tx=nz,tz=-nx,L=len/2,nu=S?Math.max(1,Math.round(len/S[0])):len,nv=S?Math.max(1,Math.round(h/S[1])):h,
        cx=x+nx*off,cz=z+nz*off,a=this.v(cx-tx*L,y,cz-tz*L,nx,0,nz,0,0),b=this.v(cx+tx*L,y,cz+tz*L,nx,0,nz,nu,0),
        c=this.v(cx+tx*L,y+h,cz+tz*L,nx,0,nz,nu,nv),e=this.v(cx-tx*L,y+h,cz-tz*L,nx,0,nz,0,nv);this.q(a,b,c,e)}
    const T=(yy,s)=>{const p=[[-W,D*s],[W,D*s],[W,-D*s],[-W,-D*s]].map(([a,b])=>this.v(x+a,yy,z+b,0,s,0,a,b));this.q(...p)};
    T(y+h,1);if(y>.04)T(y,-1);return this}
  cyl(x,y,z,r1,r2,h,n=10,cap=true){const a=[],b=[],sl=(r1-r2)/h;
    for(let i=0;i<=n;i++){const t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t),l=Math.hypot(1,sl);
      a.push(this.v(x+c*r1,y,z+s*r1,c/l,sl/l,s/l,i/n,0));b.push(this.v(x+c*r2,y+h,z+s*r2,c/l,sl/l,s/l,i/n,1))}
    for(let i=0;i<n;i++)this.q(a[i+1],a[i],b[i],b[i+1]);
    if(cap){const o=this.v(x,y+h,z,0,1,0,0,0),r=[];for(let i=0;i<=n;i++){const t=i/n*Math.PI*2;r.push(this.v(x+Math.cos(t)*r2,y+h,z+Math.sin(t)*r2,0,1,0,Math.cos(t),Math.sin(t)))}
      for(let i=0;i<n;i++)this.I.push(o,r[i+1],r[i])}return this}
  tube(p,q,r,n=8,flat=false){let d=q.map((v,i)=>v-p[i]);const L=Math.hypot(...d)||1;d=d.map(v=>v/L);
    const u0=Math.abs(d[1])>.9?[1,0,0]:[0,1,0],dot=u0[0]*d[0]+u0[1]*d[1]+u0[2]*d[2];let u=u0.map((v,i)=>v-d[i]*dot);const l=Math.hypot(...u);u=u.map(v=>v/l);
    const w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],R=a=>u.map((v,i)=>v*Math.cos(a)+w[i]*Math.sin(a)),pt=(b,n,k)=>b.map((v,i)=>v+n[i]*r*k);
    for(let i=0;i<n;i++){const a=(i+(flat?.5:0))/n*2*Math.PI,b=(i+1+(flat?.5:0))/n*2*Math.PI,na=R(a),nb=R(b),nm=R((a+b)/2),k=1,
        A=this.v(...pt(p,na,k),...(flat?nm:na)),B=this.v(...pt(p,nb,k),...(flat?nm:nb)),C=this.v(...pt(q,nb,k),...(flat?nm:nb)),D=this.v(...pt(q,na,k),...(flat?nm:na));this.q(A,B,C,D)}return this}
  beam(p,q,w){return this.tube(p,q,w*.7071,4,true)}
  /* 回転体。がいしのひだ、ブッシング、コンサベータなど */
  lathe(x,y,z,prof,n=9){let prev=null;for(let j=0;j<prof.length;j++){const[r,h]=prof[j],a=prof[Math.max(0,j-1)],b=prof[Math.min(prof.length-1,j+1)];
      let ny=a[0]-b[0],nr=b[1]-a[1];const l=Math.hypot(ny,nr)||1;ny/=l;nr/=l;const ring=[];
      for(let i=0;i<=n;i++){const t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t);ring.push(this.v(x+c*r,y+h,z+s*r,c*nr,ny,s*nr,i/n,h))}
      if(prev)for(let i=0;i<n;i++)this.q(prev[i+1],prev[i],ring[i],ring[i+1]);prev=ring}return this}
  /* ひだ付きがいし */
  ins(x,y,z,h,r,sheds=6,n=9){const p=[];for(let i=0;i<sheds;i++){const a=i/sheds*h,s=h/sheds;p.push([r*.52,a],[r,a+s*.42],[r*.52,a+s*.62])}p.push([r*.45,h],[.001,h+.01]);return this.lathe(x,y,z,p,n)}
  poly(pts,u){const a=pts[0],b=pts[1],c=pts[2],e=b.map((v,i)=>v-a[i]),f=c.map((v,i)=>v-a[i]);
    const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)||1,ids=pts.map((p,i)=>this.v(...p,n[0]/l,n[1]/l,n[2]/l,...(u?u[i]:[0,0])));
    for(let i=1;i<ids.length-1;i++)this.I.push(ids[0],ids[i],ids[i+1]);return this}
  gable(x,y,z,w,h,d,wall){const W=w/2,D=d/2,o=.09,A=[x-W-o,y-.03,z+D+o],B=[x+W+o,y-.03,z+D+o],C=[x+W+o,y+h,z],E=[x-W-o,y+h,z],F=[x+W+o,y-.03,z-D-o],H=[x-W-o,y-.03,z-D-o];
    this.poly([A,B,C,E]);this.poly([F,H,E,C]);
    const s=this.col,a=this.ax;if(wall){this.m(wall,0,G_ON)}this.poly([[x+W,y,z+D],[x+W,y,z-D],[x+W,y+h-.03,z]]);this.poly([[x-W,y,z-D],[x-W,y,z+D],[x-W,y+h-.03,z]]);this.col=s;this.ax=a;return this}
  hip(x,y,z,w,h,d,o=.12){const W=w/2+o,D=d/2+o,r=Math.max(.05,W-D),A=[x-W,y,z+D],B=[x+W,y,z+D],C=[x+W,y,z-D],E=[x-W,y,z-D],R=[x+r,y+h,z],L=[x-r,y+h,z];
    this.poly([A,B,R,L]);this.poly([C,E,L,R]);this.poly([B,C,R]);this.poly([E,A,L]);this.poly([E,C,B,A]);return this}
  blob(x,y,z,r,sy=1){const f=(1+Math.sqrt(5))/2,b=[[-1,f,0],[1,f,0],[-1,-f,0],[1,-f,0],[0,-1,f],[0,1,f],[0,-1,-f],[0,1,-f],[f,0,-1],[f,0,1],[-f,0,-1],[-f,0,1]].map(p=>{const l=Math.hypot(...p);return p.map(v=>v/l)}),
      T=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]],mid={},V=[...b],F=[];
    const M=(i,j)=>{const k=i<j?i+'_'+j:j+'_'+i;if(mid[k]===undefined){const p=V[i].map((v,q)=>v+V[j][q]),l=Math.hypot(...p);mid[k]=V.push(p.map(v=>v/l))-1}return mid[k]};
    for(const[a,c,e]of T){const p=M(a,c),q=M(c,e),s=M(e,a);F.push([a,p,s],[c,q,p],[e,s,q],[p,q,s])}
    const id=V.map(p=>{const k=r*(.84+rnd()*.3);return this.v(x+p[0]*k,y+p[1]*k*sy,z+p[2]*k,p[0],p[1],p[2])});for(const t of F)this.I.push(id[t[0]],id[t[1]],id[t[2]]);return this}
}

/* ===== 街と変電所の設計図 ===== */
const XP=[-7,-4.4,-1.2,2,5.9,9.2,12.6,16,19,21.6],ZA=-6.7,ZB=5.2,RA=-8,RB=6.5,RV=[-6,4.5,14.5];   // 電柱、道路
const secOf=(x,z)=>(z<-1?0:3)+(x<4.5?0:x<14.5?1:2);
const TAPX=[0,-1.2,9.2,19,-1.2,9.2,19];
/* 開閉状態の番号 0,1:受電 2,3:配電線遮断器 4-7:配電線の開閉器 8:連系 9-14:PAS 15-20:需要家VCB */
const BR={rx:0,cb:2,sw:4,tie:8,pas:8,vcb:14};
const WIRES=[],LAMPS=[],GLOW=[],TOWERS=[],HV=[];
const wire=(a,b,sag=.12,w=.011,g=15,l=0)=>WIRES.push({a,b,sag,w,g,l});
const lamp=(x,y,z,g,r=3,i=1,c=[1,.68,.36],s=1)=>{LAMPS.push({x,z,r,i,g});GLOW.push({p:[x,y,z],c,s,g})};
const hvAt=(x,z,dir,h=3.5)=>[-.36,0,.36].map(q=>dir==='x'?[x,h-.07,z+q]:[x+q,h-.07,z]);

/* --- 遮断器の中身（真空バルブ3相）。開くと下の棒が下がる --- */
function vcbUnit(G,x,y,z,idx,g){
  for(const d of[-.2,0,.2]){
    G.m(0xb04a34,0).box(x+d,y+.56,z-.09,.13,.07,.2);G.m(0xf4f1e8,6).cyl(x+d,y+.33,z,.062,.062,.23,12);
    G.m(0xc9ced0,5).cyl(x+d,y+.545,z,.05,.05,.03,10).cyl(x+d,y+.305,z,.05,.05,.025,10);
    G.m(0xe09a52,13,G_ON,idx).cyl(x+d,y+.1,z,.026,.026,.215,8);G.m(0xb04a34,0).box(x+d,y+.02,z-.09,.13,.07,.2)}
  G.m(0xffe9c4,3,g,2.2).box(x,y+.71,z+.02,.62,.025,.05)}
const door=(G,x,y,z,w,h)=>{G.m(0x4c5653,0).box(x,y,z,w,.018,.02).box(x,y+h,z,w,.018,.02).box(x-w/2,y,z,.018,h,.02).box(x+w/2,y,z,.018,h,.02)};
const lampRG=(G,x,y,z,i)=>{G.m(0xff3a20,9,G_ON,i).cyl(x-.075,y,z,.035,.035,.03,8);G.m(0x36ff8a,9,G_ON,i+100).cyl(x+.075,y,z,.035,.035,.03,8)};

/* --- 送電鉄塔（2回線、腕金3段）。各相の取付点を返す --- */
function tower(G,x,z,h,rot){const P=[];G.at(x,0,z,rot,1,()=>{
  const W=y=>{const u=y/h;return u<.56?1.06-.72*u/.56:.34-.2*(u-.56)/.44},lv=[0,.15,.29,.41,.51,.59,.67,.75,.83,.91,.985].map(v=>v*h);
  for(let i=0;i<4;i++){const sx=i<2?1:-1,sz=i%2?1:-1;G.m(0x9c9f9a,0).box(sx*1.08,0,sz*1.08,.3,.14,.3)}
  G.m(0xa9b8ba,5);
  for(let i=0;i<lv.length-1;i++){const a=W(lv[i]),b=W(lv[i+1]),q=(r,y)=>[[r,y,r],[r,y,-r],[-r,y,-r],[-r,y,r]],p=q(a,lv[i]),t=q(b,lv[i+1]);
    for(let k=0;k<4;k++){const n=(k+1)%4;G.beam(p[k],t[k],.085-.004*i);G.beam(p[k],t[n],.036);G.beam(p[n],t[k],.036);G.beam(t[k],t[n],.036)}}
  G.beam([0,h*.985,0],[0,h*1.05,0],.05);
  for(const s of[-1,1])[[.66,1.6],[.78,1.95],[.9,1.5]].forEach(([u,L])=>{const y=u*h,w=W(y),tip=[s*L,y+.06,0];G.m(0xa9b8ba,5);
    for(const q of[-1,1]){G.beam([s*w,y,q*w],tip,.05);G.beam([s*w,y+.5,q*w*.8],tip,.045)}G.beam([s*(w+L)/2,y+.03,-w*.5],[s*(w+L)/2,y+.03,w*.5],.03);
    G.m(0xdfe8e2,6).ins(tip[0],y-.62,0,.66,.085,8,8);P.push(G.w(tip[0],y-.64,0))});
  P.push(G.w(0,h*1.05,0));G.m(0xff2a18,8,G_ON,rnd()*3).box(0,h*1.05,0,.16,.16,.16)});
  TOWERS.push({x,z,h,p:P});return P}

/* --- 変電所 --- */
const BAY=[-16.4,-11.8],PH=[-1.05,0,1.05];
function substation(G){
  const metal=0xb4c0c0,conc=0xa3a49e;
  // 塀と柵
  const X0=-21.2,X1=-7.7,Z0=-6.45,Z1=4.95;
  const run=(x0,z0,x1,z1)=>{const n=Math.round(Math.hypot(x1-x0,z1-z0)/.42);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;G.m(0xc6cfcd,5).box(x,.16,z,.035,.78,.035)}
    G.m(conc,0);const cx=(x0+x1)/2,cz=(z0+z1)/2,w=Math.abs(x1-x0)+.08,d=Math.abs(z1-z0)+.08;G.box(cx,0,cz,w,.16,d);G.m(0xc6cfcd,5).box(cx,.3,cz,w,.03,Math.max(.03,d-.05)).box(cx,.86,cz,w,.03,Math.max(.03,d-.05))};
  run(X0,Z0,X1,Z0);run(X0,Z0,X0,Z1);run(X1,Z0,X1,Z1);run(X0,Z1,-10.2,Z1);run(-8.6,Z1,X1,Z1);
  G.m(0xe8c63c,0).box(-14,.5,Z1+.05,.5,.3,.02);G.m(0xd8412c,0).box(-18,.5,Z1+.05,.5,.3,.02);
  // 引込鉄構
  const col=(x,z,h)=>{const w=.2,n=7;G.m(0xa9b8ba,5);for(let i=0;i<n;i++){const y=i*h/n,t=(i+1)*h/n,q=[[w,w],[w,-w],[-w,-w],[-w,w]];for(let k=0;k<4;k++){const m=(k+1)%4;G.beam([x+q[k][0],y,z+q[k][1]],[x+q[k][0],t,z+q[k][1]],.05);G.beam([x+q[k][0],y,z+q[k][1]],[x+q[m][0],t,z+q[m][1]],.028)}}
    G.beam([x,h,z],[x,h+1.15,z],.05)};
  const GZ=-5.6,GH=4.5;for(const x of[-18.7,-14.1,-9.5])col(x,GZ,GH);
  for(let i=0;i<20;i++){const x=-18.7+i*.46,x2=x+.46;for(const[y,z]of[[GH-.4,-.18],[GH-.4,.18],[GH,-.18],[GH,.18]])G.m(0xa9b8ba,5).beam([x,y,GZ+z],[x2,y,GZ+z],.04);G.beam([x,GH-.4,GZ-.18],[x2,GH,GZ-.18],.025);G.beam([x,GH,GZ+.18],[x2,GH-.4,GZ+.18],.025);G.beam([x,GH,GZ-.18],[x,GH,GZ+.18],.025)}
  const gan=[];
  BAY.forEach((bx,b)=>PH.forEach((q,i)=>{const x=bx+q;
    // 引留がいし（外向き）
    for(let j=0;j<7;j++)G.m(0xdfe8e2,6).tube([x,GH-.22-.02*j,GZ-.24-.1*j],[x,GH-.225-.02*j,GZ-.29-.1*j],.075,8);
    const tip=[x,GH-.38,GZ-.98];gan.push(tip);
    // 避雷器
    const lz=-4.75;G.m(metal,5).box(x,0,lz,.1,.62,.1).box(x,.6,lz,.24,.05,.24);G.m(0x8c4a35,6).ins(x,.65,lz,1.05,.12,10,10);G.m(metal,5).cyl(x,1.7,lz,.1,.1,.05,10);
    for(let a=0;a<10;a++){const t=a/10*6.283,u=(a+1)/10*6.283;G.beam([x+Math.cos(t)*.19,1.58,lz+Math.sin(t)*.19],[x+Math.cos(u)*.19,1.58,lz+Math.sin(u)*.19],.025)}
    // 断路器
    for(const z of[-4.2,-3.55]){G.m(metal,5).box(x,0,z,.09,.75,.09);G.m(0xdfe8e2,6).ins(x,.78,z,.75,.085,8,8);G.m(0xd9c9a0,5).box(x,1.55,z,.12,.06,.12)}
    G.m(metal,5).box(x,.74,-3.87,.12,.06,.85);G.m(0xd6a35c,5,12+0).tube([x,1.6,-4.2],[x,1.6,-3.55],.03,6);
    // ガス遮断器（タンク形）
    const cz=-2.62;G.m(0xc9d2cf,5).tube([x,.62,cz-.42],[x,.62,cz+.42],.2,14);for(const s of[-1,1]){G.m(0xaab5b3,5).tube([x,.62,cz+s*.42],[x,.62,cz+s*.47],.23,14);G.m(0x9aa5a3,5).cyl(x,.72,cz+s*.27,.11,.1,.16,10);G.m(0xdfe8e2,6).ins(x,.88,cz+s*.27,.8,.1,9,9)}
    G.m(metal,5).box(x-.13,0,cz,.06,.45,.6).box(x+.13,0,cz,.06,.45,.6);
    // 母線支持がいし
    G.m(metal,5).box(x,0,-1.68,.08,1.35,.08);G.m(0xdfe8e2,6).ins(x,1.35,-1.68+.0,.72,.085,8,8);
    const g=12+b,L=0;wire(tip,[x,1.76,lz],.02,.014,g);wire([x,1.76,lz],[x,1.64,-4.2],.05,.014,g);wire([x,1.64,-3.55],[x,1.72,cz-.27],.05,.014,g);wire([x,1.72,cz+.27],[x,2.12,-1.68],.04,.014,14)}));
  BAY.forEach((bx,b)=>{G.m(0xb9c0b6,0).box(bx+1.62,0,-2.62,.42,.95,.36);lampRG(G,bx+1.62,.72,-2.42,BR.rx+b);G.m(conc,0).box(bx,0,-2.62,3,.05,1.3).box(bx,0,-4.3,3,.05,1.6)});
  // 66kV母線（アルミパイプ3本）
  [0,1,2].forEach(i=>G.m(0xd4dcdc,5).tube([BAY[0]+PH[0]-.25+i*0,2.12+i*0,-1.68+(i-1)*.0],[BAY[1]+PH[2]+.25,2.12,-1.68],i===1?.045:.001,8));
  for(const x of[-14.6,-13.6])G.m(metal,5).box(x,0,-1.68,.08,1.35,.08).m(0xdfe8e2,6).ins(x,1.35,-1.68,.72,.085,8,8);
  // 主変圧器 2台
  BAY.forEach((bx,b)=>{G.m(conc,0).box(bx,0,.2,3.9,.1,2.5);G.m(0x6f7672,0).box(bx,.1,.2,3.6,.02,2.2);const c=b?0x98a5a2:0xa7b4b0;
    G.m(c,5).box(bx,.22,.2,1.75,1.45,1.15).box(bx,1.67,.2,1.62,.1,1.02);G.m(0x7d8886,5).box(bx,.12,.2,1.6,.1,.9);
    for(let i=0;i<7;i++)G.m(c,5).box(bx-.78+i*.26,.3,.2,.05,1.28,1.25);
    for(const s of[-1,1]){for(let i=0;i<9;i++)G.m(0x8f9d9a,5).box(bx+s*1.32,.34,-.32+i*.13,.5,1.2,.035);G.m(0x8f9d9a,5).tube([bx+s*.85,1.5,.2],[bx+s*1.34,1.5,.2],.06,8).tube([bx+s*.85,.42,.2],[bx+s*1.34,.42,.2],.06,8).tube([bx+s*1.32,1.56,-.36],[bx+s*1.32,1.56,.76],.05,8).tube([bx+s*1.32,.34,-.36],[bx+s*1.32,.34,.76],.05,8);
      for(const y of[.62,1.16])G.m(0x4b5553,14,G_AUX,b?0:1).tube([bx+s*1.58,y,.2-.0],[bx+s*1.64,y,.2],.25,14);
      for(const y of[.62,1.16]){const X=bx+s*1.645,n=14,o=G.m(0x39413f,14,G_AUX,b?0:1).v(X,y,.2,s,0,0,0,0),r=[];for(let i=0;i<=n;i++){const t=i/n*6.2832;r.push(G.v(X,y+Math.sin(t)*.25,.2+Math.cos(t)*.25,s,0,0,Math.cos(t),Math.sin(t)))}for(let i=0;i<n;i++)s>0?G.I.push(o,r[i+1],r[i]):G.I.push(o,r[i],r[i+1])}}
    // コンサベータ
    G.m(0xb8c4c0,5).tube([bx-.72,2.18,.62],[bx+.72,2.18,.62],.2,14).tube([bx-.74,2.18,.62],[bx-.72,2.18,.62],.21,14).tube([bx+.72,2.18,.62],[bx+.74,2.18,.62],.21,14).beam([bx-.5,1.75,.62],[bx-.5,2,.62],.06).beam([bx+.5,1.75,.62],[bx+.5,2,.62],.06);
    // 66kVブッシングと6.6kVブッシング
    [-.5,0,.5].forEach((q,i)=>{G.m(0xaab5b3,5).cyl(bx+q,1.75,-.15,.1,.09,.12,10);G.m(0x9c5a3c,6).ins(bx+q,1.86,-.15,.92,.1,11,10);G.m(0xd9c9a0,5).cyl(bx+q,2.78,-.15,.03,.03,.1,6);
      wire([bx+q,2.86,-.15],[bx+PH[i],2.16,-1.68],.04,.014,14);G.m(0xdfe8e2,6).ins(bx+q*.7,1.75,.32,.3,.06,4,8)});
    G.m(0x8d9894,5).box(bx,1.98,.32,1.1,.2,.2).box(bx,1.98,1.3,.36,.2,1.9).box(bx,1.7,2.55,.36,.42,.5);
    G.m(0xf2efe2,0).box(bx-.55,1.0,.82,.36,.22,.02)});
  G.m(0x9d9f99,0).box(-14.1,0,.2,.2,2.7,2.7);                                    // 防火壁
  // 6.6kV配電盤：主変二次、A配電線、B配電線…。A・Bは中が見える
  const N=7,PW=1.12,px=i=>-17.4+i*PW,PZ=3.05,FZ=PZ+.52;
  G.m(conc,0).box(px(3),0,PZ+.05,N*PW+.5,.1,1.5);G.m(0xd8dcd2,0).box(px(3),1.98,PZ+.12,N*PW+.3,.07,1.6);G.m(0xfff0cf,3,G_AUX,5).box(px(3),1.95,FZ+.3,N*PW-.2,.025,.05);
  for(let i=0;i<N;i++){const x=px(i),glass=i===2||i===4;
    if(!glass){G.m(0xc3c8bb,0).box(x,.1,PZ,PW-.03,1.86,1.04);door(G,x,.18,FZ+.005,PW-.14,1.02);door(G,x,1.28,FZ+.005,PW-.14,.6);
      G.m(0xf6f4ea,0).box(x-.22,1.48,FZ,.24,.24,.03).box(x+.2,1.48,FZ,.24,.24,.03);G.m(0x222826,0).box(x-.22,1.52,FZ+.03,.02,.14,.01);G.m(0x3c4543,0).box(x+.36,.6,FZ,.05,.16,.05);for(let j=0;j<4;j++)G.m(0x8f978c,0).box(x,.26+j*.06,FZ,.5,.02,.02);lampRG(G,x,1.79,FZ,i===1?BR.rx:i===5?BR.rx+1:i===3?BR.rx:BR.rx)}
    else{const idx=BR.cb+(i===2?0:1);                                             // 透明扉の遮断器盤
      G.m(0xc3c8bb,0).box(x-PW/2+.04,.1,PZ,.06,1.86,1.04).box(x+PW/2-.04,.1,PZ,.06,1.86,1.04).box(x,.1,PZ-.42,PW-.1,1.86,.2).box(x,1.3,PZ,PW-.1,.66,1.04).box(x,.1,PZ,PW-.1,.2,1.04);
      vcbUnit(G,x,.38,PZ+.28,idx,G_AUX);door(G,x,.3,FZ+.005,PW-.12,1);
      G.m(0x1d2422,0).box(x-.2,1.42,FZ,.34,.36,.05);G.m(0x9fe8c8,15,G_ON,idx).box(x-.2,1.555,FZ+.045,.27,.18,.012);   // 保護継電器の表示部
      G.m(0xf6f4ea,0).box(x+.24,1.42,FZ,.26,.26,.03);G.m(0x222826,0).box(x+.24,1.46,FZ+.03,.02,.16,.01);lampRG(G,x+.24,1.83,FZ,idx);
      G.m(i===2?0xffc46b:0x7fd6ff,3,G_AUX,1.4).box(x-.2,1.84,FZ,.34,.07,.02)}}
  // 制御室
  G.m(0xc9c4b4,0).box(-19.75,0,1.7,2.1,2.05,5);G.m(0xb8b3a4,0).box(-19.75,2.05,1.7,2.3,.12,5.2);
  G.m(0xc9c4b4,2,G_ON).box(-18.72,.62,.7,.05,.95,1.9).box(-18.72,.62,2.95,.05,.95,.95);G.m(0x5d6a68,0).box(-18.68,0,3.75,.06,1.35,.6);G.m(0xc9c4b4,2,G_ON).box(-19.75,.62,4.2,1.4,.95,.05);
  G.m(0xa9b8ba,5).beam([-20.4,2.1,0],[-20.4,4.6,0],.05);for(let i=0;i<3;i++)G.beam([-20.75,3.7+i*.3,0],[-20.05,3.7+i*.3,0],.025);G.m(0xd6dcda,0).cyl(-19.2,2.17,.4,.28,.28,.3,12).box(-20.2,2.17,3,.6,.34,.42);
  // 投光器
  for(const[x,z]of[[-20.9,-6.1],[-8.1,-6.1],[-20.9,4.6],[-8.1,4.6]]){G.m(0x9aa6a6,5).cyl(x,0,z,.08,.05,4.9,8);const s=x<-14?1:-1,q=z<0?1:-1;G.m(0xe6f4ff,3,G_AUX,9).box(x+s*.22,4.82,z+q*.16,.34,.1,.24);GLOW.push({p:[x+s*.22,4.8,z+q*.16],c:[.75,.92,1],s:2.6,g:G_AUX})}
  for(const[x,z]of[[-16.4,-1],[-11.8,-1],[-14,3.6],[-18,-4],[-10,-4]])GLOW.push({p:[x,.02,z],c:[0,0,0],s:0,g:G_AUX});
  // 構内の作業車
  G.at(-9.2,0,2.4,0,1,()=>{G.m(0xf0efe8,0).box(0,.16,0,.62,.55,1.5);G.m(0x2c3a3e,0).box(0,.45,.77,.52,.22,.02);G.m(0x1a1d1c,0);for(const[a,b]of[[-.3,.45],[.3,.45],[-.3,-.45],[.3,-.45]])G.tube([a-.04,.14,b],[a+.04,.14,b],.14,10)});
  return gan}

/* --- 配電用の電柱 --- */
function pole(G,x,z,o={}){const h=o.h||3.5,L=o.dir==='z';G.m(0x9ea09b,0).cyl(x,0,z,.09,.055,h,8);
  const arm=(y,l,c=0x7d8a8c)=>L?G.m(c,5).box(x,y,z+.06,l,.055,.055):G.m(c,5).box(x+.06,y,z,.055,.055,l);arm(h-.3,.9);if(!o.end)arm(h-.8,.56);
  for(const q of[-.36,0,.36])G.m(0xe4eae4,6).ins(L?x+q:x,h-.25,L?z:z+q,.17,.048,2,7);
  if(o.tr){G.m(0x95a19f,5).cyl(x+(L?0:-.02),h-1.5,z+(L?.24:-.24)*(o.side||1),.16,.16,.42,12).cyl(x+(L?0:-.02),h-1.08,z+(L?.24:-.24)*(o.side||1),.17,.17,.03,12);G.m(0xe4eae4,6).ins(x,h-1.05,z+(L?.24:-.24)*(o.side||1),.12,.03,2,6)}
  if(o.lamp){const s=o.lamp;G.m(0x8b9796,5).tube([x,2.42,z],[L?x+s*.75:x,2.55,L?z:z+s*.75],.022,6);G.m(0xffdca6,3,o.g,8).box(L?x+s*.8:x,2.5,L?z:z+s*.8,L?.26:.12,.05,L?.12:.26);lamp(L?x+s*.8:x,2.48,L?z:z+s*.8,o.g,3.3,1)}
  if(o.sw!==undefined){G.m(0xb9c4c2,5).box(x,h-1.5,z+(o.side||1)*.0+.3,.5,.3,.34);for(const s of[-1,1])for(const q of[-.1,0,.1])G.m(0xe4eae4,6).tube([x+s*.25,h-1.35,z+.3+q],[x+s*.42,h-1.27,z+.3+q],.028,6);lampRG(G,x,h-1.56,z+.48,o.sw)}
  return hvAt(x,z,o.dir||'x',h)}

/* --- 需要家の引込柱（PAS）とキュービクル --- */
function service(G,k,pz){const x=TAPX[k],s=SITES[k],A=s.f===0,g=6+k-1,sg=A?-1:1,zp=A?ZA:ZB;
  pole(G,x,pz,{dir:'z',end:1});const h=3.5,y=2.15,zz=pz+.34;
  G.m(0xc4cdca,5).box(x,y,zz,.56,.34,.36).box(x,y+.34,zz,.5,.05,.3);G.m(0x8b9796,5).box(x,y+.42,pz+.16,.6,.05,.4);
  for(const q of[-.17,0,.17])for(const e of[-1,1]){G.m(0x7d3c30,6).tube([x+q,y+.2,zz+e*.18],[x+q,y+.3,zz+e*.38],.035,7);wire([x+q,y+.3,zz+e*.38],[x+q*2.1,h-.2,pz],.06,.009,g)}
  lampRG(G,x,y-.05,zz+.2,BR.pas+k);G.m(0x5c6664,0).tube([x+.1,0,pz],[x+.1,y,pz],.045,7);
  const a=hvAt(x,zp,'z'),b=hvAt(x,pz,'z');for(let i=0;i<3;i++)wire(a[i],b[i],.14,.011,g,(x+7));return[x,y,zz]}
const CUB=[];
function cubicle(G,k,x,z,rot){const g=6+k-1;G.at(x,0,z,rot,1,()=>{
  G.m(0xa3a49e,0).box(0,0,0,2.1,.1,1.2);G.m(0xd3cfba,0).box(-.44,.1,0,.96,1.25,.96).box(.94,.1,0,.08,1.25,.96).box(.51,.1,-.4,.94,1.25,.16).box(.51,1.12,0,.94,.23,.96).box(.51,.1,0,.94,.16,.96).box(.25,1.35,0,2.05,.05,1.06);
  door(G,-.44,.2,.485,.8,1.05);for(let j=0;j<4;j++)G.m(0xa29e8c,0).box(-.44,.3+j*.06,.48,.5,.02,.02);G.m(0xf2c230,0).box(-.24,.95,.48,.2,.17,.015);G.m(0x1d2422,0).box(-.62,.9,.47,.3,.26,.03);G.m(0x9fe8c8,15,G_ON,BR.vcb+k).box(-.62,.96,.495,.23,.15,.01);
  vcbUnit(G,.5,.3,.18,BR.vcb+k,g);lampRG(G,.5,1.24,.48,BR.vcb+k);CUB[k]=G.w(.5,.6,.3)})}

/* --- 小物 --- */
const tree=(G,x,z,r=.55,c=0x3b6a3a)=>{G.m(0x4a3a2c,0).cyl(x,0,z,.07,.05,r*1.3,6);G.m(c,11).blob(x,r*1.75,z,r,.95);if(r>.5)G.m(c,11).blob(x+r*.5,r*1.4,z+r*.25,r*.62)};
const pine=(G,x,z,h=1.6)=>{G.m(0x4a3528,0).cyl(x,0,z,.07,.04,h*.6,6);for(let i=0;i<3;i++)G.m(0x2f5a3c,11).cyl(x,h*(.28+i*.23),z,h*(.3-i*.07),.02,h*.34,8,false)};
const NEON=[0xff5a7a,0x37d6ff,0x5fe0a0,0xffb13d,0xe8f3ff,0xff7043,0xffd23d];
function house(G,x,z,rot,g){G.at(x,0,z,rot,1,()=>{const w=rr(1.15,1.5),d=rr(1,1.25),h=rr(1.02,1.2),wall=any([0xc9c1b0,0xb9b2a4,0xa9b0ad,0xd3cbb8,0x9c948a,0xb7a993]),rf=any([0x3b4c55,0x6b4238,0x39434a,0x4c5a52,0x56454a,0x2f3d48]);
  G.m(wall,4,g).box(0,0,0,w,h,d);if(rnd()<.6)G.m(rf,0).gable(0,h,0,w,rr(.36,.5),d,wall);else G.m(rf,0).hip(0,h,0,w,rr(.34,.46),d);
  if(rnd()<.55){const a=rnd()<.5?1:-1;G.m(wall,4,g).box(a*.2,0,d/2+.22,w*.55,.56,.46);G.m(rf,0).hip(a*.2,.56,d/2+.22,w*.55,.16,.46,.08)}
  if(rnd()<.5)G.m(0xd8d6cc,0).box(-w*.2,h*.5,d/2+.08,w*.5,.2,.16);G.m(0xdadcd6,0).box(w/2+.08,.1,-d*.2,.12,.22,.28);G.m(0x9a9a90,0).box(0,0,d/2+.62,w+.4,.22,.05);
  if(rnd()<.35)G.m(0xffe2b0,3,g,3).box(w*.32,.52,d/2+.03,.08,.07,.05)});LAMPS.push({x,z,r:1.9,i:.24,g});if(rnd()<.35)tree(G,x+rr(-.8,.8),z+rr(.75,.95),rr(.24,.36),any([0x3b6a3a,0x4a7440,0x2f5f45]))}
function shop(G,x,z,w,d,h,g,fz=1){const wall=any([0xa8adab,0xb7ab9a,0x8f9aa0,0xc2b8a4,0x9c8f86]);G.m(0xd9d2c0,2,g).box(x,0,z,w,.8,d);G.m(wall,rnd()<.5?1:10,g).box(x,.8,z,w,h,d);
  G.m(0x8a8f8c,0).box(x,.8+h,z,w+.06,.1,d+.06);G.m(0xc6cbc7,0).box(x-w*.2,.9+h,z,.36,.24,.3).box(x+w*.22,.9+h,z-.2,.3,.2,.3);const c=any(NEON),e=any(NEON);
  G.m(c,3,g,2.6).box(x,.76,z+fz*(d/2+.05),w*.86,.17,.05);if(h>1)G.m(e,3,g,2.4).box(x+(rnd()<.5?1:-1)*(w/2-.1),1.15,z+fz*(d/2+.14),.09,Math.min(1.3,h*.7),.26);
  if(rnd()<.6)G.m(0xe8f3ff,3,g,2.6).box(x-w*.4,.05,z+fz*(d/2+.14),.2,.4,.16);LAMPS.push({x,z:z+fz*(d/2+.7),r:2.3,i:.75,g})}

function buildTown(G){
  const gan=substation(G);
  // 送電鉄塔の列。山のほうから変電所へ
  const line=[[-15,-14.6,10.5],[-22,-33,11.5],[-31,-54,11.5],[-42,-79,12],[-55,-110,12],[-70,-148,12]];
  const pts=line.map(([x,z,h],i)=>{const a=i?line[i-1]:[-14.1,GZ_,0],r=Math.atan2(a[0]-x,a[1]-z);return tower(G,x,z,h,r)});
  let len=0;for(let i=pts.length-1;i>0;i--){for(let p=0;p<7;p++)wire(pts[i][p],pts[i-1][p],p<6?1.5:.7,p<6?.02:.011,p<3?12:p<6?13:15,len);len+=24}
  for(let p=0;p<6;p++)wire(pts[0][p],gan[p],.5,.02,p<3?12:13,len);wire(pts[0][6],[-14.1,5.65,-5.6],.25,.011,15);
  wire([-18.7,5.65,-5.6],[-14.1,5.65,-5.6],.1,.011,15);wire([-14.1,5.65,-5.6],[-9.5,5.65,-5.6],.1,.011,15);
  // 配電線 A・B
  for(const f of[0,1]){const z=f?ZB:ZA,L=XP.map((x,i)=>{const s=i<4?0:i<7?1:2,g=f*3+s;
      const p=pole(G,x,z,{lamp:f?1:-1,g,tr:[2,3,5,6,8].includes(i),side:f?1:-1,sw:i===4?BR.sw+f*2:i===7?BR.sw+f*2+1:undefined});HV.push({x,z,f,s,i});return p});
    for(let i=0;i<XP.length-1;i++){const g=f*3+(i<4?0:i<7?1:2);for(let q=0;q<3;q++)wire(L[i][q],L[i+1][q],.13,.011,g,XP[i]+7);
      for(let q=0;q<3;q++)wire([XP[i]+.06,2.79,z-.2+q*.2],[XP[i+1]+.06,2.79,z-.2+q*.2],.16,.009,g,XP[i]+7);wire([XP[i],2.3,z],[XP[i+1],2.3,z],.14,.016,15)}
    // 変電所からの立上り
    const c=L[0];for(let q=0;q<3;q++){G.m(0x5c6664,0).tube([-7+(q-1)*.07,0,z+(f?-.12:.12)],[-7+(q-1)*.07,2.6,z+(f?-.12:.12)],.035,6);wire([-7+(q-1)*.07,2.6,z+(f?-.12:.12)],c[q],.02,.01,f*3)}}
  // 連系線（A末端 - B末端）
  const eA=hvAt(21.6,ZA,'z'),mid=pole(G,21.6,-.75,{dir:'z',sw:BR.tie}),m2=pole(G,21.6,-3.8,{dir:'z'}),m3=pole(G,21.6,2.3,{dir:'z'}),eB=hvAt(21.6,ZB,'z');
  for(let q=0;q<3;q++){wire(eA[q],m2[q],.12,.011,2);wire(m2[q],mid[q],.12,.011,2);wire(mid[q],m3[q],.12,.011,5);wire(m3[q],eB[q],.12,.011,5)}
  // 需要家
  for(let k=1;k<7;k++)service(G,k,SITES[k].f?8.15:-9.65);
  factory(G);hospital(G);mansion(G);market(G);school(G);onsen(G);
  // 家並み
  const blk=(x0,x1,z0,z1,skip)=>{for(let x=x0+.95;x<x1-.6;x+=2.02)for(let z=z0+1;z<z1-.6;z+=2.12){const px=x+rr(-.12,.12),pz=z+rr(-.12,.12);if(skip&&skip(px,pz))continue;const g=secOf(px,pz);if(rnd()<.05){tree(G,px,pz,.6);tree(G,px+.7,pz+.5,.45);continue}house(G,px,pz,any([0,Math.PI/2,Math.PI,-Math.PI/2])+rr(-.05,.05),g)}};
  const nearTower=(x,z)=>Math.hypot(x+15,z+14.6)<2.5;
  blk(-21.5,-7.1,-17.8,-9.4,nearTower);blk(-21.5,-7.1,7.8,15.2);
  blk(-4.9,3.5,-3.9,-1.4);blk(-4.9,3.5,-.4,3.2);blk(5.6,13.6,-3.9,-1.4);blk(5.6,13.6,-.4,3.2);blk(15.5,21,-3.9,-1.4);blk(15.5,21,-.4,3.2);
  // 表通りの店
  const row=(z,f,g0)=>{for(const[x0,x1]of[[-4.9,3.5],[5.6,13.6],[15.5,21]]){let x=x0;while(x<x1-1){const w=Math.min(rr(1.25,1.9),x1-x);shop(G,x+w/2,z,w-.1,1.3,rr(.5,2.3),secOf(x+w/2,f>0?1:-2),f);x+=w}}};
  row(4.05,1);row(-5.45,-1);
  // 信号機
  [[4.5,RA],[4.5,RB]].forEach(([x,z],n)=>{for(const[sx,sz]of[[1,1],[-1,-1]]){const px=x+sx*1.25,pz=z+sz*1.35;G.m(0x8b9796,5).cyl(px,0,pz,.05,.04,2.5,7).tube([px,2.42,pz],[px-sx*1.3,2.42,pz],.028,6).tube([px,2.25,pz],[px,2.25,pz-sz*1.3],.028,6);
      const S=(cx,cz,ew)=>{G.m(0x30383a,0).box(cx,2.3,cz,ew?.12:.5,.18,ew?.5:.12);[0,1,2].forEach(c=>{const q=(c-1)*.155,col=[0xff3018,0xffb020,0x20ffb0][c];for(const e of[-1,1])G.m(col,7,n?3:0,(n*10)+(ew?0:3)+c).box(cx+(ew?e*.07:q),2.33,cz+(ew?q:e*.07),ew?.02:.11,.11,ew?.11:.02)})};
      S(px-sx*1.2,pz,false);S(px,pz-sz*1.2,true)}});
  // 街路灯（南北の通り）
  for(const x of RV)for(const z of[-16,-12,-3.6,.6,10.2,13.6]){const s=x>10?-1:1,px=x+s*1.05;G.m(0x8b9796,5).cyl(px,0,z,.045,.03,2.3,6).tube([px,2.28,z],[px-s*.45,2.36,z],.02,6);const g=secOf(x-.1,z);G.m(0xffe2b8,3,g,8).box(px-s*.5,2.32,z,.24,.05,.1);lamp(px-s*.5,2.3,z,g,2.9,.9)}
  // 川の堤防と橋
  const bank=(z0,z1,z2,z3)=>{for(let x=-90;x<90;x+=6){const a=x,b=x+6;G.m(0x4c5b43,0);const f=(p,h,q,j)=>G.poly([[a,h,p],[a,j,q],[b,j,q],[b,h,p]]);f(z0,-.02,z1,.52);f(z1,.52,z2,.52);f(z2,.52,z3,-.1)}};
  bank(15.5,16.1,16.8,17.7);bank(26.9,27.8,28.5,29.2);
  G.m(0x9a9c98,0).box(4.5,.44,22.3,2.3,.16,13.4);G.poly([[3.45,.02,13.6],[5.55,.02,13.6],[5.55,.6,15.7],[3.45,.6,15.7]]);for(const z of[19.5,25.1])G.box(4.5,-.4,z,2,.9,.5);
  for(const s of[-1,1]){const x=4.5+s*1.18,q=i=>{const u=i/16;return[x,.6+2.75*Math.sin(Math.PI*u),17+u*10.6]};for(let i=0;i<16;i++){G.m(0xd9e4e2,5).beam(q(i),q(i+1),.17);const p=q(i);if(i)G.beam([x,.6,p[2]],p,.04)}G.m(0xc9d4d2,5).box(x,.92,22.3,.04,.04,13.2);for(let i=0;i<34;i++)G.box(x,.6,15.8+i*.4,.03,.34,.03)
    for(let i=1;i<16;i+=2){const p=q(i);G.m(0xffe6bd,3,3,6).box(p[0]-s*.05,p[1]-.14,p[2],.06,.05,.12);GLOW.push({p:[p[0],p[1]-.12,p[2]],c:[1,.8,.5],s:.7,g:3})}}
  for(let i=5;i<12;i++){const u=i/16,y=.6+2.75*Math.sin(Math.PI*u),z=17+u*10.6;G.m(0xd9e4e2,5).beam([3.32,y,z],[5.68,y,z],.07)}
  for(let x=-24;x<=26;x+=5){if(Math.abs(x-4.5)<2.5)continue;G.m(0x8b9796,5).cyl(x,.52,16.45,.04,.03,1.5,6);const g=3+(x<4.5?0:x<14.5?1:2);G.m(0xffe2b8,3,g,8).box(x,2,16.45,.13,.1,.13);lamp(x,2.05,16.45,g,2.7,.9)}
  for(let x=-27;x<=28;x+=2.4)if(Math.abs(x-4.5)>2.2)G.at(0,.3,0,0,1,()=>tree(G,x+rr(-.4,.4),15.75+rr(-.1,.1),rr(.42,.62),any([0x3f6e3c,0x4b7a45,0x35623f])));
  for(let x=-60;x<=60;x+=3.1)if(Math.abs(x-4.5)>2.2)G.at(0,.25,0,0,1,()=>tree(G,x+rr(-1,1),29.6+rr(0,1.6),rr(.5,.9),any([0x2f5a35,0x3b6a3a])));
  // 郊外の家と林
  for(let i=0;i<46;i++){const a=rnd()*6.283,r=rr(31,96),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(z-22)<11||Math.abs(x-4.5)<2.5||Math.abs(z-RA)<2.4||Math.abs(z-RB)<2.4)continue;for(let j=0;j<4;j++){const hx=x+rr(-3,3),hz=z+rr(-3,3);house(G,hx,hz,rnd()*3,G_ON)}for(let j=0;j<5;j++)tree(G,x+rr(-4,4),z+rr(-4,4),rr(.6,1.1),0x2f5a35)}
  LAMPS.splice(0,LAMPS.length,...LAMPS.filter(l=>Math.abs(l.x)<27&&Math.abs(l.z)<21));
}
const GZ_=-5.6;

/* --- 需要家の建物 --- */
function factory(G){const g=6,s=(c,st=0,e=0)=>G.m(c,st,g,e);
  s(0x8f9da0,2).box(-1.2,0,-14.6,6,1.9,3.8);for(let i=0;i<6;i++){const x=-4.2+i;G.m(0x5a6f78,0).poly([[x,1.9,-12.7],[x+1,1.9,-12.7],[x,2.75,-12.7]]).poly([[x+1,1.9,-16.5],[x,1.9,-16.5],[x,2.75,-16.5]]).poly([[x+1,1.9,-12.7],[x+1,1.9,-16.5],[x,2.75,-16.5],[x,2.75,-12.7]]);s(0xffd9a0,2).box(x+.02,1.95,-14.6,.03,.72,3.6)}
  for(const[x,z,h]of[[2.9,-16.6,7.2],[1.9,-17,6.1]]){G.m(0xb5aba0,0).cyl(x,0,z,.34,.2,h,12);for(let i=0;i<3;i++)G.m(i%2?0xe8e6df:0xc23b2c,0).cyl(x,h-1.5+i*.5,z,.245-i*.012,.235-i*.012,.5,12);G.m(0xff2a18,8,G_ON,rnd()*3).box(x,h,z,.13,.13,.13)}
  for(const[x,z]of[[2.7,-14.2],[2.7,-12.8]]){G.m(0xc4cecc,5).cyl(x,0,z,.58,.58,2,16);G.m(0xb4bebc,5).cyl(x,2,z,.58,.1,.22,16);for(let i=0;i<8;i++)G.beam([x+.6,i*.27,z],[x+.72,i*.27+.05,z+.1],.02)}
  G.m(0x9fb0b0,5).tube([1.8,1.5,-14.2],[2.3,1.5,-14.2],.07,8).tube([1.8,1.25,-12.8],[2.3,1.25,-12.8],.07,8).tube([2.4,2.3,-14.2],[2.8,2.3,-16.4],.06,8);
  s(0xb9b8ac,1).box(-3.6,0,-11,1.7,1.6,1.4);G.m(0xffd08a,3,g,3).box(-1.2,1.55,-12.66,3.4,.1,.05);LAMPS.push({x:-1.2,z:-11.6,r:3.2,i:.9,g});cubicle(G,1,.7,-10.9,0)}
function hospital(G){const g=7,s=(c,st=0,e=0)=>G.m(c,st,g,e);
  s(0xd8dad4,1).box(9.6,0,-15,6.4,3.8,2.6);s(0xcfd3ce,1).box(12,0,-12.7,1.9,2.4,2.2);s(0xd8dad4,1).box(8.6,3.8,-15.2,2.8,1.05,1.9);
  G.m(0x9aa29e,0).box(9.6,3.8,-15,6.5,.1,2.7).box(8.6,4.85,-15.2,2.9,.08,2);G.m(0x6f7a78,0).cyl(11.4,3.9,-15,.95,.95,.14,20);for(let i=0;i<10;i++){const t=i/10*6.283;s(0xb8ffd8,3,4).box(11.4+Math.cos(t)*.88,4.04,-15+Math.sin(t)*.88,.07,.05,.07)}
  s(0xf4f6f0,3,.8).box(11.25,4.05,-15,.1,.02,.7).box(11.6,4.05,-15,.1,.02,.7).box(11.42,4.05,-15,.35,.02,.1);
  s(0x38e08c,3,3.4).box(8.6,3.98,-14.2,.22,.72,.05).box(8.6,4.23,-14.2,.72,.22,.05);
  s(0xe4e6e0,0).box(9.2,.95,-13.2,2.4,.08,1.2);s(0xffe6bd,3,4).box(9.2,.92,-13.2,1.9,.03,.7);G.m(0xb9bfba,0).box(8.15,0,-12.7,.08,.95,.08).box(10.25,0,-12.7,.08,.95,.08);LAMPS.push({x:9.2,z:-12.4,r:2.8,i:1.1,g},{x:12,z:-11,r:2,i:.6,g});
  G.at(10.7,0,-11.7,Math.PI/2,1,()=>{G.m(0xf3f3ee,0).box(0,.14,0,.44,.46,.98);G.m(0xd8342a,0).box(0,.3,0,.46,.06,1);G.m(0xff3020,3,g,3).box(0,.6,.2,.34,.06,.1)});
  G.m(0x8d9a92,0).box(6.7,0,-12.9,1.3,1,1);G.m(0x6a7470,5).cyl(6.4,1,-13.1,.07,.07,.8,8);cubicle(G,2,6.9,-10.95,0);for(const x of[11.4,12.6,13.3])tree(G,x,-10.3,.42);for(let i=0;i<4;i++)tree(G,6.2+i*2,-17.2,.5)}
function mansion(G){const g=8,s=(c,st=0,e=0)=>G.m(c,st,g,e),T=(x,z,h,c)=>{s(c,10).box(x,0,z,2.5,h,2.3);const n=Math.round(h/.575);for(let i=1;i<n;i++)G.m(0xd9d5c8,0).box(x,i*h/n-.03,z+1.26,2.42,.045,.24).box(x,i*h/n+.0,z+1.37,2.42,.17,.02);G.m(0xb5b1a4,0).box(x-1.28,0,z+.2,.06,h,1.9);
    G.m(0x8d918c,0).box(x,h,z,2.6,.12,2.4).box(x+.3,h+.12,z-.3,1,.62,.9);G.m(0xc9d2d0,5).cyl(x-.7,h+.12,z+.3,.32,.32,.5,12);G.m(0xa9b8ba,5).beam([x+.3,h+.7,z-.3],[x+.3,h+1.7,z-.3],.04);G.m(0xff2a18,8,G_ON,rnd()*3).box(x+.3,h+1.7,z-.3,.12,.12,.12)};
  T(17.1,-14.6,9.7,0xc4b9a6);T(20.3,-13.3,7.6,0xb3aea6);s(0xe0d8c4,2).box(18.7,0,-12.6,1.6,.85,1.8);s(0xffe2b0,3,4).box(18.7,.8,-11.68,1.4,.05,.05);LAMPS.push({x:18.6,z:-11.2,r:2.8,i:.9,g});cubicle(G,3,16.7,-10.95,0);for(const x of[18.1,19.2,20.4,21.2])tree(G,x,-10.4,.4)}
function market(G){const g=9,s=(c,st=0,e=0)=>G.m(c,st,g,e);
  s(0xe6dfcc,2).box(-1.9,0,12.7,5.6,1.15,3.2);s(0xd9d3c4,0).box(-1.9,1.15,12.7,5.7,.62,3.3);for(const[z,r]of[[14.37,1],[11.03,-1]]){s(0xff6a2a,3,2.2).box(-1.9,1.24,z,5.7,.12,.04);s(0xfff2da,3,2.4).box(-1.9,1.42,z,2.6,.26,.05)}s(0xff6a2a,3,2.2).box(.97,1.24,12.7,.04,.12,3.3);s(0xfff2da,3,2.4).box(.98,1.42,12.7,.05,.26,1.5);
  for(let i=0;i<4;i++)G.m(0xb9c0bc,0).box(-3.8+i*1.3,1.77,12.6,.62,.32,.62);
  G.m(0x9aa6a6,5).cyl(2.9,0,14.4,.07,.07,3.4,8);s(0xff6a2a,3,2.4).box(2.9,3,14.4,1.05,.5,.16);s(0xfff2da,3,2.6).box(2.9,2.55,14.4,1.05,.36,.16);
  LAMPS.push({x:-1.9,z:14.9,r:3.4,i:1.1,g},{x:2,z:12.6,r:3.2,i:1,g},{x:-1.9,z:10.5,r:3,i:.9,g});cubicle(G,4,-4.1,10,Math.PI);
  for(const[x,z,c]of[[1.9,10.6,0x9a2f2a],[2.6,10.6,0xd9dcda],[3.3,10.6,0x39506a],[1.9,12.6,0xc9c4b4],[3.3,12.6,0x2f3a3c]])car(G,x,z,0,c)}
function school(G){const g=10,s=(c,st=0,e=0)=>G.m(c,st,g,e);
  s(0xd9d0bb,1).box(8.9,0,13.7,6.6,2.7,1.35);G.m(0x9c978a,0).box(8.9,2.7,13.7,6.7,.12,1.45);s(0xd9d0bb,1).box(8.9,0,13.9,1.25,3.9,1.6);G.m(0x6a4b40,0).hip(8.9,3.9,13.9,1.25,.5,1.6);
  for(const z of[14.72,13.07])s(0xfff3d0,3,2.6).tube([8.9,3.35,z],[8.9,3.35,z+.03],.27,16);s(0xfff3d0,3,2.6).box(8.9,3.1,14.72,.5,.5,.02);G.m(0x222826,0).box(8.9,3.35,14.75,.03,.2,.02).box(8.97,3.34,14.75,.16,.03,.02);
  s(0xb7b9b0,2).box(12.7,0,11.3,1.6,1.35,3.2);for(let i=0;i<8;i++){const a=i/8*Math.PI,b=(i+1)/8*Math.PI;G.m(0x4d7282,5).poly([[12.7+Math.cos(a)*.9,1.35+Math.sin(a)*.5,13],[12.7+Math.cos(a)*.9,1.35+Math.sin(a)*.5,9.6],[12.7+Math.cos(b)*.9,1.35+Math.sin(b)*.5,9.6],[12.7+Math.cos(b)*.9,1.35+Math.sin(b)*.5,13]])}
  LAMPS.push({x:8.9,z:12.4,r:3,i:.6,g});cubicle(G,5,6.2,9.9,Math.PI);for(const x of[5.8,7.4,10.6,11.6])tree(G,x,15.1,.42);
  for(const x of[7.6,10.9]){G.m(0xe6e8e2,0).beam([x-.0,0,10.9],[x,.55,10.9],.035).beam([x,0,11.7],[x,.55,11.7],.035).beam([x,.55,10.9],[x,.55,11.7],.035)}}
function onsen(G){const g=11,s=(c,st=0,e=0)=>G.m(c,st,g,e),R=0x3a4a50;
  s(0xa9825c,4).box(18.7,0,13,4.4,1.15,2.5);G.m(R,0).hip(18.7,1.15,13,4.4,.55,2.5,.34);s(0xa9825c,4).box(18.7,1.45,13,2.9,1.05,1.7);G.m(R,0).hip(18.7,2.5,13,2.9,.4,1.7,.36).gable(18.7,2.78,13,1.7,.5,.9,0xe0d6c0);
  s(0xa9825c,4).box(16.4,0,11.6,1.3,.95,2.2);G.m(R,0).hip(16.4,.95,11.6,1.3,.4,2.2,.22);s(0x7a4a34,0).box(18.7,.86,11.55,1.5,.1,.6);
  for(let i=0;i<9;i++)for(const z of[14.42,11.6])s(0xff6a34,3,3.2).lathe(16.9+i*.45,.72,z,[[.03,0],[.075,.05],[.075,.15],[.03,.2]],8);
  G.m(0x7a7f78,0);for(let i=0;i<13;i++){const t=i/13*6.283;G.blob(20.6+Math.cos(t)*.78,.06,10.1+Math.sin(t)*.6,.17,.8)}s(0x7fd8d0,3,.75).cyl(20.6,.05,10.1,.68,.68,.03,16);
  for(const[x,z]of[[19.6,9.7],[21.7,10.6],[21.6,9.2],[17.6,10]]){G.m(0x9aa098,0).box(x,0,z,.13,.34,.13);s(0xffb060,3,4).box(x,.34,z,.12,.12,.12);G.m(0x6c7470,0).hip(x,.46,z,.2,.1,.2,.04);LAMPS.push({x,z,r:1.6,i:.6,g})}
  LAMPS.push({x:18.7,z:15,r:2.6,i:.8,g},{x:18.7,z:10.8,r:2.6,i:.8,g});pine(G,21.7,12.3,2);pine(G,21.9,14.2,1.7);pine(G,15.6,14.4,1.9);pine(G,19,9.3,1.3);cubicle(G,6,15.95,9.55,Math.PI)}
const car=(G,x,z,r,c)=>G.at(x,0,z,r,1,()=>{G.m(c,5).box(0,.1,0,.44,.22,.98);G.m(0x1f282b,5).box(0,.32,-.04,.4,.17,.52);G.m(0x15191a,0).box(0,.03,.3,.46,.14,.17).box(0,.03,-.3,.46,.14,.17)});

/* ===== 光の計算（シェーダー） ===== */
const V3=THREE.Vector3;
const U={time:{value:0},flash:{value:0},LP:{value:new V3(0,14,0)},shM:{value:new THREE.Matrix4()},tSh:{value:null},cam:{value:new V3()},tLM:{value:null},tRef:{value:null},
  res:{value:new THREE.Vector2(1,1)},pw:{value:Array(14).fill(1)},br:{value:Array(24).fill(1)},wl:{value:Array(16).fill(1)},wh:{value:Array(16).fill(0)},
  dip:{value:1},gen:{value:0},glow:{value:1},clear:{value:0},arc:{value:new THREE.Vector4(0,0,0,0)},bea:{value:new THREE.Vector4(0,0,0,0)},ring:{value:new THREE.Vector4(0,0,0,0)},key:{value:new THREE.Vector4(0,0,0,0)},far:{value:new THREE.Vector2(0,0)},beaA:{value:0},torch:{value:0},rain:{value:1},proj:{value:1}};
/* smoothstepは端が逆順だと未定義なので、自前の補間を使う */
const GLS=`float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}vec2 ss(vec2 a,vec2 b,vec2 x){vec2 t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}`;
const GL0=GLS+`
uniform float time,flash,dip,glow,clear,flip,beaA,torch,gen;uniform vec3 cam,LP;uniform mat4 shM;uniform sampler2D tSh,tLM;uniform vec4 arc,bea,key;
vec3 enc(vec3 c){c=max(c,vec3(0.));return sqrt(c/(1.+c));}
vec3 dec(vec3 e){vec3 t=min(e*e,vec3(.996));return t/(1.-t);}
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
vec3 haze(){return vec3(.0052,.0195,.0285)*(1.-clear*.5)+vec3(.036,.019,.007)*glow*.26+vec3(.10,.17,.21)*flash*.020;}
vec3 fog(vec3 c,vec3 w){float d=distance(w,cam);float f=(1.-exp(-d*d*.000045))*exp(-max(w.y,0.)*.028);return mix(c,haze(),f);}
float shad(vec3 w){vec4 s=shM*vec4(w,1.);if(s.w<=0.)return 1.;vec2 n=s.xy/s.w*.5+.5;if(n.x<0.||n.y<0.||n.x>1.||n.y>1.)return 1.;
  float d=distance(w,LP)/90.-.0024,r=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.6:.6,(i==0||i==2)?-.6:.6)/2048.;r+=step(d,dot(texture2D(tSh,n+o),vec4(1.,1./255.,1./65025.,1./16581375.)));}return r*.25;}
vec3 flashL(vec3 w,vec3 N){vec3 l=LP-w;float d2=dot(l,l),nl=max(dot(N,l)*inversesqrt(d2),0.);return vec3(.60,.82,1.)*flash*(nl*shad(w+N*.07)*80./(30.+d2*.62)+.011*(1.+.5*N.y));}
vec3 locals(vec3 w,vec3 N){vec3 c=vec3(0.);
  if(key.w>.001){vec3 l=key.xyz-w;float d2=dot(l,l);c+=vec3(1.,.95,.86)*key.w*max(dot(N,l)*inversesqrt(d2),0.)*exp(-d2*.035);}
  if(arc.w>.001){vec3 l=arc.xyz-w;float d2=dot(l,l);c+=vec3(.50,.74,1.)*arc.w*(.25+max(dot(N,l)*inversesqrt(d2),0.))/(.5+d2);}
  if(bea.w>.001){vec3 l=bea.xyz-w;float d2=dot(l,l),a=atan(l.z,l.x);float q=abs(mod(a-beaA+1.5708,3.14159)-1.5708);c+=vec3(1.,.66,.10)*bea.w*ss(.42,.05,q)*(.3+max(dot(N,l)*inversesqrt(d2),0.))*16./(6.+d2);}
  return c;}
`;
const GLV=`uniform float pw[14];
float onAt(float g,vec3 p,float seed){int i=int(g+.5);float P=pw[i];if(g>12.5)return 1.;float t=0.;
  if(g<5.5){float s=mod(g+.01,3.);t=s<.5?(p.x+21.)/25.5:s<1.5?(p.x-4.5)/10.:(p.x-14.5)/7.;t=clamp(t,0.,1.)*.6;}
  t+=seed*.2;return ss(t,t+.18,P)*(g<12.5?dip*dip:1.);}
float secAt(vec2 p){return (p.y<-1.?0.:3.)+(p.x<4.5?0.:p.x<14.5?1.:2.);}
`;
/* --- 建物・機器・鉄塔 --- */
const WORLD_VS=GL0+GLV+`
attribute vec3 color;attribute vec4 aux;attribute vec2 fuv;uniform float br[24];
varying vec3 vW,vN,vC;varying vec4 vA;varying vec2 vU;varying vec4 vP;
void main(){vec3 p=position;float st=floor(aux.y+.5),k=1.;
  if(st==13.)p.y-=(1.-br[int(aux.w+.5)])*.085;
  if(st==11.){p.x+=sin(time*1.7+position.x*2.+position.z)*.02*position.y;}
  if(st==9.||st==15.){float i=aux.w;k=i>99.?1.-br[int(i-99.5)]:br[int(i+.5)];}
  vW=p;vN=normal;vC=color;vA=aux;vU=fuv;float s=secAt(p.xz);
  vP=vec4(onAt(aux.x,p,aux.z),onAt(s,p,.3),onAt(s+6.,p,.3),(st==9.||st==15.)?k:pw[12]);
  p.y*=flip;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const WORLD_FS=GL0+`
varying vec3 vW,vN,vC;varying vec4 vA;varying vec2 vU;varying vec4 vP;
void main(){
  float st=floor(vA.y+.5),g=floor(vA.x+.5);vec3 N=normalize(vN),V=normalize(cam-vW);float on=vP.x;
  vec2 luv=(vW.xz+N.xz*.5+vec2(26.,20.))/vec2(52.,40.);vec4 lm=(luv.x>0.&&luv.x<1.&&luv.y>0.&&luv.y<1.)?texture2D(tLM,luv):vec4(0.,0.,0.,1.);
  float hy=exp(-max(vW.y-.3,0.)*.46),side=N.y>.5?.55:1.,yd=(st==9.||st==15.)?1.:vP.w;
  vec3 L=vec3(.0165,.034,.042)*(.66+.34*N.y)*(1.-clear*.35)+vec3(.030,.017,.007)*glow*(.62-.38*N.y);
  L+=vec3(1.,.60,.27)*min(lm.r*vP.y*1.55+lm.g*vP.z*1.7,1.15)*hy*side;
  L*=mix(1.,lm.a,exp(-vW.y*2.2)*.8);
  vec3 sp=vec3(0.);
  bool yard=vW.x>-22.&&vW.x<-7.&&vW.z>-7.2&&vW.z<5.6;
  if((yard||((st==5.||st==6.)&&vW.x<-4.&&vW.x>-24.&&vW.z<7.&&vW.z>-19.))&&yd>.001){
    float e=st==6.?70.:st==5.?26.:12.,k=st==6.?1.5:st==5.?.75:.05,fl=0.,s=0.;
    for(int i=0;i<4;i++){vec3 l=vec3(i<2?-20.7:-8.3,4.75,(i==0||i==2)?-5.9:4.4)-vW;float d2=dot(l,l);l*=inversesqrt(d2);float a=24./(12.+d2);fl+=max(dot(N,l)*.85+.15,0.)*a;s+=pow(max(dot(N,normalize(l+V)),0.),e)*a;}
    L+=vec3(.84,.95,1.)*fl*yd*.62;sp+=vec3(.9,.97,1.)*s*k*yd;}
  vec3 F=flashL(vW,N);L+=F+locals(vW,N);
  if(st==5.||st==6.){vec3 l=normalize(LP-vW);sp+=vec3(.7,.88,1.)*flash*.25*pow(max(dot(N,normalize(l+V)),0.),30.);sp+=vec3(.02,.04,.05)*pow(clamp(1.-dot(N,V),0.,1.),3.)*(1.+flash*2.);}
  vec3 c=vC*L+sp*(st==5.?mix(vec3(1.),vC,.3):vec3(1.));
  if((st==1.||st==2.||st==4.||st==10.)&&abs(N.y)<.5){
    vec2 cell=st==1.?vec2(.46,.52):st==2.?vec2(.9,.95):st==4.?vec2(.55,.7):vec2(.66,.575);
    vec4 m=st==1.?vec4(.1,.24,.9,.86):st==2.?vec4(.04,.06,.96,.9):st==4.?vec4(.18,.34,.82,.8):vec4(.1,.06,.9,.78);
    float lit=st==1.?.60:st==2.?.95:st==4.?.55:.62,dep=st==2.?1.2:.62;
    vec2 q=vU,id=floor(q),f=q-id,fw=fwidth(q)+1e-4;float fm=max(fw.x,fw.y),lod=ss(.22,.7,fm),lod2=ss(.6,1.5,fm);
    float r=h1(id+floor(vA.z*997.)+N.xz*13.),r2=h1(id.yx*1.7+floor(vA.z*613.)+N.zx*7.);
    vec2 a=ss(m.xy-fw*.7,m.xy+fw*.7,f)*(1.-ss(m.zw-fw*.7,m.zw+fw*.7,f));
    float bar=1.-ss(.014,.014+fw.x,abs(fract(f.x*(st==2.?3.:1.)+(st==2.?0.:0.))-.5)/(st==2.?3.:1.));float w=a.x*a.y*(1.-bar*.85);
    vec3 T=vec3(N.z,0.,-N.x),d=-V,rd=vec3(dot(d,T),d.y,max(-dot(d,N),.06));rd.xy+=(1.-step(vec2(.002),abs(rd.xy)))*.004;
    vec2 hs=cell*.5,ro=(f-.5)*cell,tt=(sign(rd.xy)*hs-ro)/rd.xy;float tz=dep/rd.z,t=min(min(tt.x,tt.y),tz);vec3 h=vec3(ro,0.)+rd*t;
    float fc=t==tz?0.:t==tt.x?1.:rd.y>0.?2.:3.;
    vec3 rc=mix(vec3(.86,.78,.64),vec3(.66,.76,.76),step(.6,fract(r2*7.3)))*(fc<.5?.85:fc<1.5?.62:fc<2.5?1.05:.30);
    vec3 lp=vec3(0.,hs.y*.8,dep*.45)-h;rc*=.34+.30/(.16+dot(lp,lp)*3.2);
    if(fc<.5&&h.y<-hs.y*(.1+.5*fract(r2*3.1))&&abs(h.x-(r2-.5)*cell.x*.6)<cell.x*.2)rc*=.3;
    if(fc>2.5&&abs(h.x+(r-.5)*cell.x*.5)<cell.x*.22&&abs(h.z-dep*.5)<dep*.25)rc=vec3(.30,.20,.12);
    float cu=step(fract(r2*13.7),(st==4.||st==10.)?.42:st==1.?.18:0.);
    rc=mix(rc,mix(vec3(.95,.76,.52),vec3(.80,.58,.46),fract(r2*5.))*(.46+.1*sin(f.x*74.)),cu);
    vec3 tint=st==2.?mix(vec3(1.,.80,.54),vec3(.92,.97,1.),step(.5,fract(vA.z*7.))):st==1.?mix(vec3(1.,.78,.50),vec3(.80,.93,1.),step(.55,fract(vA.z*5.+r2*.35))):mix(vec3(1.,.62,.30),vec3(1.,.80,.54),step(.6,fract(r2*3.7)));
    float K=st==2.?1.75:1.7;vec3 lc=mix(rc*tint*K,tint*K*.46,lod);
    float ln=mix(step(1.-lit,r),lit,lod2)*on;
    vec3 fr=(haze()*(.8+3.4*pow(clamp(1.-dot(N,V),0.,1.),3.))+vec3(.006,.006,.006))+flash*vec3(.02,.03,.036);
    float tc=step(.962,r)*torch*(1.-on)*(.7+.3*sin(time*(3.+r2*3.)+r*40.));
    vec3 wc=mix(fr,lc,ln)+vec3(1.,.72,.40)*tc*.45*mix(rc.r,.5,lod);
    c=mix(c,wc,mix(w,(m.z-m.x)*(m.w-m.y)*.9,lod));
  }else if(st==3.){c=vC*(L*.5+on*vA.w);}
  else if(st==7.){float e=floor(vA.w+.5),n=floor(e/10.),x=e-n*10.,ax=floor(x/3.),k=x-ax*3.,ph=mod(time+n*5.,18.);
    float s=ax<.5?(ph<8.?2.:ph<9.5?1.:0.):(ph>10.5&&ph<15.5?2.:ph>=15.5&&ph<17.?1.:0.);c=vC*(L*.35+(abs(s-k)<.5?6.5*on:.0));}
  else if(st==8.){float b=pow(max(0.,sin(time*1.5+vA.w*2.)),5.);c=vC*(.25+b*9.);}
  else if(st==9.){c=vC*(L*.4+.05+vP.w*5.);}
  else if(st==11.){c*=.55+.8*ns(vW.xz*7.+vW.y*6.);c+=vC*.25*L*max(0.,1.-abs(dot(N,V)));}
  else if(st==14.){float ra=length(vU),an=atan(vU.y,vU.x)+time*9.*yd*vA.w;c*=ra>.9?1.8:ra<.2?1.4:.35+1.1*ss(-.2,.5,sin(an*5.+ra*2.));}
  else if(st==15.&&N.z*N.z>.5){vec2 q=vU/vec2(.0135,.036);float tr=1.-vP.w,ink=step(.30,h1(floor(q)+floor(vA.z*50.)))*step(.18,fract(q.y))*step(fract(q.y),.78)*step(.15,fract(q.x));if(q.y>3.)ink=step(.2,fract(q.y))*step(vU.x,.10+.12*tr);
    vec3 bg=mix(vec3(.10,.30,.24),vec3(.55,.05,.03)*(.75+.25*sin(time*7.)),tr);c=bg*1.5+mix(vec3(.6,1.,.85),vec3(1.,.82,.72),tr)*ink*1.7;}
  gl_FragColor=vec4(enc(fog(c,vW)),clamp(distance(vW,cam)/160.,0.,1.));}`;
/* --- 地面・濡れた道・川 --- */
const GROUND_FS=GL0+GLV+`
varying vec3 vW;uniform sampler2D tRef;uniform vec2 res;uniform float rain;uniform vec4 ring;
float band(float d,float w,float a){return 1.-ss(w-a,w+a,abs(d));}
vec2 rings(vec2 p){vec2 n=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(k==0?1.5:2.3)+float(k)*3.7,i=floor(q);float r=h1(i+float(k)*17.),t=fract(time*(.8+r*.4)+r*9.);vec2 c=q-i-.5-(vec2(h1(i+3.),h1(i+7.))-.5)*.5;float d=length(c)+1e-3,e=d-t*.46;n+=c/d*sin(e*46.)*ss(.07,0.,abs(e))*(1.-t);}return n;}
vec3 ref(vec2 uv,float b){return dec(texture2D(tRef,clamp(uv,vec2(.001),vec2(.999)),b).rgb);}
void main(){
  vec2 p=vW.xz;vec3 V=cam-vW;float D=length(V);V/=D;vec3 N=vec3(0.,1.,0.);float a=max(max(fwidth(p.x),fwidth(p.y))*.75,.004),fine=1.-ss(.04,.22,a);
  float n1=ns(p*.8),n2=ns(p*3.3),n3=ns(p*14.);
  bool town=abs(p.x)<23.4&&p.y>-18.4&&p.y<15.5;
  float water=ss(17.3,17.5,p.y)*(1.-ss(26.95,27.15,p.y));
  vec3 alb=mix(vec3(.030,.044,.022),vec3(.052,.058,.030),n1)*(.7+.6*n2*fine);float F=.03,rough=3.5,pud=0.;
  if(!town){ // 田んぼとあぜ
    vec2 q=p/vec2(9.,6.5);vec2 f=fract(q),e=min(f,1.-f)*vec2(9.,6.5);float az=min(e.x,e.y),fl=step(.35,h1(floor(q)+4.));float in0=ss(.28,.5,az);
    alb=mix(vec3(.040,.055,.026),mix(vec3(.020,.036,.018),vec3(.012,.020,.016),fl),in0);F=mix(.02,.34*fl+.05,in0);rough=1.2;pud=.4*fl*in0;}
  else{ // 宅地
    alb=mix(vec3(.050,.052,.046),vec3(.040,.056,.032),ss(.35,.7,n1));F=.05;rough=3.2;
    if(p.x>-21.2&&p.x<-7.7&&p.y>-6.45&&p.y<4.95){alb=vec3(.135,.138,.130)*(.62+.55*n3*fine+.2*n2);F=.045;float tr=min(band(p.y-1.75,.16,a)+band(p.x+14.1,.14,a),1.);alb=mix(alb,vec3(.10),tr*.8);if(abs(p.y-4.3)<.55||(p.x>-9.6&&p.y>-1.))alb=vec3(.045)*(.8+.4*n3),F=.16,pud=ss(.5,.75,n1);}
    float lt=0.;
    if(p.x>-5.&&p.x<3.6&&p.y>-17.9&&p.y<-9.3)lt=1.;if(p.x>5.6&&p.x<13.7&&p.y>-17.9&&p.y<-9.3)lt=1.;if(p.x>15.4&&p.y<-9.3)lt=1.;
    if(p.x>-5.&&p.x<3.6&&p.y>7.8)lt=2.;if(p.x>5.6&&p.x<13.7&&p.y>7.8)lt=3.;if(p.x>15.4&&p.y>7.8)lt=4.;
    if(lt==1.)alb=vec3(.060,.062,.060)*(.8+.4*n2),F=.10,pud=ss(.55,.78,n1);
    if(lt==2.){alb=vec3(.036)*(.8+.4*n3);F=.16;pud=ss(.5,.75,n1);float ln=band(fract(p.x/.7+.07)-.5,.03/.7*1.2,a/.7)*step(1.35,p.x)*step(p.x,3.6)*(band(p.y-10.6,.62,a)+band(p.y-12.6,.62,a));alb=mix(alb,vec3(.42),min(ln,1.)*.8);}
    if(lt==3.){alb=vec3(.150,.118,.078)*(.75+.35*n2);F=.06;vec2 q=p-vec2(9.2,11.1);float tk=length(vec2(max(abs(q.x)-1.3,0.),q.y));alb=mix(alb,vec3(.5),band(tk-1.05,.02,a)*.7+band(tk-1.4,.02,a)*.7);pud=ss(.6,.8,n1)*.6;}
    if(lt==4.){alb=vec3(.085,.080,.068)*(.7+.6*n3*fine);float st=ns(p*2.2);alb*=.8+.4*step(.5,st);F=.09;}
  }
  // 道路
  float rA=band(p.y+8.,1.02,a),rB=band(p.y-6.5,1.02,a),v1=band(p.x+6.,.82,a)*step(-90.,p.y)*step(p.y,15.3),v2=band(p.x-4.5,.92,a)*(step(p.y,15.6)+step(29.,p.y)),v3=band(p.x-14.5,.78,a)*step(-18.4,p.y)*step(p.y,15.3),md=band(p.y+1.,.42,a)*step(-5.2,p.x)*step(p.x,21.9);
  float rd=max(max(max(rA,rB),max(v1,v2)),max(v3,md)),wk=0.;
  if(town)wk=max(max(band(p.y+8.,1.3,a),band(p.y-6.5,1.3,a)),max(max(band(p.x+6.,1.08,a),band(p.x-4.5,1.18,a)),band(p.x-14.5,1.02,a)))*(1.-rd);
  alb=mix(alb,vec3(.105,.105,.098)*(.85+.3*step(.5,fract(p.x*1.6+floor(p.y*1.6)*.5))*fine),wk);F=mix(F,.09,wk);
  if(rd>.001){vec3 as=vec3(.030,.033,.035)*(.75+.5*n3*fine+.2*n2);float pd=ss(.42,.72,ns(p*.55+3.)*.75+n2*.3);
    float A=max(rA,rB),zc=p.y<0.?p.y+8.:p.y-6.5,inx=min(min(abs(p.x+6.),abs(p.x-4.5)),abs(p.x-14.5));float mk=0.;
    if(A>.5&&inx>1.7)mk=band(zc,.028,a)*step(.42,fract(p.x*.62))+band(abs(zc)-.9,.02,a);
    if(v2>.5&&A<.5&&min(abs(p.y+8.),abs(p.y-6.5))>1.9)mk=band(p.x-4.5,.025,a)*step(.42,fract(p.y*.62));
    if(abs(p.x-4.5)<1.9&&abs(zc)<2.){float ex=abs(p.x-4.5),ez=abs(zc);if(ex>1.12&&ex<1.58&&ez<.92)mk=band(fract(p.y*3.4)-.5,.25,a*3.4);if(ez>1.2&&ez<1.66&&ex<.8)mk=band(fract(p.x*3.4)-.5,.25,a*3.4);}
    as=mix(as,vec3(.46),clamp(mk,0.,1.)*.75);alb=mix(alb,as,rd);F=mix(F,mix(.13,.42,pd),rd);rough=mix(rough,mix(2.6,.4,pd),rd);pud=mix(pud,pd,rd);}
  vec2 luv=(p+vec2(26.,20.))/vec2(52.,40.);vec4 lm=(luv.x>0.&&luv.x<1.&&luv.y>0.&&luv.y<1.)?texture2D(tLM,luv):vec4(0.,0.,0.,1.);
  float s=secAt(p),sO=onAt(s,vW,.3),cO=onAt(s+6.,vW,.3);
  vec3 L=vec3(.0165,.034,.042)*(1.-clear*.35)+vec3(.012,.007,.003)*glow+vec3(1.,.60,.27)*(lm.r*sO*3.0+lm.g*cO*2.8)+vec3(.80,.94,1.)*lm.b*pw[12]*1.15;
  L=L*lm.a+flashL(vW,N)+locals(vW,N);
  vec3 c=alb*L;
  // 映り込み
  vec2 w=vec2(0.);float near=1.-ss(20.,52.,D);
  if(water>.0){vec2 q=p*vec2(1.,1.5);w=vec2(ns(q*1.1+vec2(time*.5,time*.13))-.5,ns(q*1.1+vec2(9.-time*.35,time*.4))-.5)*1.15+(vec2(ns(q*4.2+time*1.1),ns(q*4.2+7.-time*.9))-.5)*.55;}
  if(near>0.)w+=rings(p)*near*rain*mix(pud*.6,1.,water)*.8;
  vec2 uv=gl_FragCoord.xy/res;float k=mix(.010,.034,water)*clamp(34./D,.45,1.7);vec2 o=vec2(w.x*k*.40,w.y*k*2.);
  float b=mix(rough,.6,water);float sv=mix(.006+rough*.0035,.020,water);vec3 R=ref(uv+o,b)*.36+ref(uv+o+vec2(0.,sv),b+.4)*.22+ref(uv+o-vec2(0.,sv),b+.4)*.2+ref(uv+o+vec2(0.,sv*2.3),b+1.)*.12+ref(uv+o-vec2(0.,sv*2.1),b+1.)*.10;
  float fr=pow(clamp(1.-V.y,0.,1.),5.);
  c=mix(c,vec3(.0028,.0095,.0125)+flash*vec3(.0025,.004,.005),water);
  float K=mix(F+(1.-F)*fr*.6,.56+.42*fr,water);c=c*(1.-K)+R*K;
  if(ring.w>.002){float q=length(p-ring.xy),z=q-ring.z,an=atan(p.y-ring.y,p.x-ring.x);float ln=ns(vec2(an*5.,q*.8))*.8+ns(vec2(an*17.,q*2.))*.5;c+=vec3(.30,.70,1.)*ring.w*(exp(-z*z*2.5)*1.6+step(q,ring.z)*ss(.62,.80,ln)*exp(-q*.35)*3.);}
  gl_FragColor=vec4(enc(fog(c,vW))+(h1(gl_FragCoord.xy+time)-.5)/255.,clamp(D/160.,0.,1.));}`;
/* --- 空：雲、山、停電すると見える天の川 --- */
const SKY_FS=GL0+`varying vec3 vD;uniform vec2 far;
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*ns(p);p=p*2.07+vec2(3.1,1.7);a*=.5;}return v;}
float ridge(vec2 a,float s,float h,float k){a*=s;return h*(.55+.45*ns(a+k))*(.7+.5*ns(a*2.7+k+5.))+h*.16*ns(a*9.+k)+h*.05*ns(a*31.+k);}
void main(){vec3 d=normalize(vD);float az=atan(d.z,d.x)+3.14159,e=max(d.y,0.);
  vec3 c=mix(vec3(.0125,.036,.044),vec3(.0022,.0085,.0135),ss(0.,.55,e))*(1.-clear*.35);c+=vec3(.055,.030,.012)*glow*exp(-e*5.5)*.75;
  vec2 q=d.xz/(e+.2);float f=fb(q*.75+vec2(time*.010,0.)+fb(q*1.3)*.5);float cl=ss(.38,.80,f)*(1.-clear*.96)*ss(.0,.09,e);
  vec3 cc=vec3(.0085,.031,.043)*(.30+1.8*f)+vec3(.125,.060,.022)*glow*exp(-e*3.)*(.2+1.1*f);c=mix(c,cc,cl*.94);
  float fz=exp(-pow(abs(mod(az-far.y+3.14159,6.28318)-3.14159)*1.9,2.))*exp(-e*2.2)*far.x;c+=vec3(.42,.68,.92)*fz*(.12+f*f*1.7)*(1.-clear*.6);
  vec3 fd=normalize(LP+vec3(0.,16.,0.)-cam);float near=pow(max(dot(d,fd),0.),5.);c+=vec3(.52,.74,.92)*flash*(.010+.12*near*(.35+f*1.2)+.05*cl*f);
  if(clear>.01){float el=asin(clamp(d.y,-1.,1.)),ax=dot(d,vec3(.778,-.469,-.415)),lo=dot(d,vec3(.564,.814,.138));
    vec2 mp=vec2(lo*3.2,ax*5.);float wr=fb(mp*1.6+4.),n1=fb(mp*2.1+wr*1.3),n2=fb(mp*5.5+wr*2.+9.);
    float band=exp(-ax*ax*(26.+14.*wr)),core=exp(-ax*ax*95.)*(.35+1.*exp(-pow((lo-.10)*2.3,2.)));
    float dust=ss(.42,.66,n1*.62+n2*.45)*exp(-pow((ax+.015+(wr-.5)*.10)*13.,2.));
    vec3 mw=(vec3(.018,.030,.050)*band*(.25+1.4*n1)+vec3(.078,.060,.052)*core*(.2+1.35*n2*n2*1.6))*(1.-.90*dust);
    vec2 sg=vec2(az*58.*cos(el*.6),el*58.),si=floor(sg);float sr=h1(si);vec2 so=vec2(h1(si+5.3),h1(si+9.1))*.7+.15;float mg=pow(fract(sr*17.3),7.);
    float r0=length(fract(sg)-so),st=ss(.10+.07*mg,.0,r0)*step(.70-band*.25,sr);
    vec2 s2=sg*2.7+7.,i2=floor(s2);float q2=h1(i2),st2=ss(.20,.0,length(fract(s2)-.2-.6*vec2(h1(i2+1.7),h1(i2+8.3))))*step(.80-band*.62,q2)*(.25+pow(fract(q2*43.),3.)*1.6);
    vec3 tc=mix(mix(vec3(.62,.78,1.),vec3(1.,.97,.92),fract(sr*31.)),vec3(1.,.74,.50),step(.86,fract(sr*51.)));
    c+=clear*ss(.015,.13,e)*(mw*1.5+tc*st*(.10+5.*mg)*(.78+.22*sin(time*(2.+sr*3.)+sr*80.))+vec3(.70,.82,1.)*st2*(.10+.16*band)*(1.-.6*dust));}
  float w=fwidth(d.y)+.0005;vec3 hz=haze();
  vec2 hd=normalize(d.xz+vec2(1e-5));float m3=ridge(hd,2.2,.150,11.),m2=ridge(hd,3.1,.095,23.),m1=ridge(hd,4.7,.048,37.);
  vec3 rim=vec3(.35,.5,.62)*flash*.018*(.4+near*2.)+vec3(.04,.07,.09)*fz*.35;
  c=mix(c,mix(hz,c,.25)*.62+rim,ss(w,-w,d.y-m3));c=mix(c,hz*.62+rim*.6,ss(w,-w,d.y-m2));c=mix(c,hz*.74+rim*.3,ss(w,-w,d.y-m1));
  c=mix(hz,c,ss(-.01,.03,d.y));
  gl_FragColor=vec4(enc(c)+(h1(gl_FragCoord.xy+time)-.5)/255.,1.);}`;
/* --- 電線：太さを画面上で保ち、電気の流れを光で見せる --- */
const WIRE_VS=GL0+`attribute vec3 other;attribute vec4 w;uniform float wl[16];uniform float wh[16];uniform vec2 res;uniform float proj;varying vec4 vI;varying vec3 vW;varying float vS;
void main(){vec3 a=position,b=other;vW=a;a.y*=flip;b.y*=flip;vec4 A=projectionMatrix*viewMatrix*vec4(a,1.),B=projectionMatrix*viewMatrix*vec4(b,1.);int g=int(w.z+.5);
  if(A.w<.15||B.w<.15){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec2 d=(B.xy/B.w-A.xy/A.w)*res;d/=max(length(d),1e-4);vec2 n=vec2(-d.y,d.x)*w.x;float px=w.y*proj/A.w,m=max(px,.62);
  A.xy+=n*m*2./res*A.w;vS=w.x;vI=vec4(min(1.,px/.62),wl[g],wh[g],w.w);gl_Position=A;}`;
const WIRE_FS=GL0+`varying vec4 vI;varying vec3 vW;varying float vS;
void main(){vec3 L=vec3(.05,.085,.10)+vec3(.05,.032,.014)*glow+vec3(.6,.8,1.)*flash*.16*(120./(120.+dot(LP-vW,LP-vW)))+locals(vW,vec3(0.,1.,0.))*.3;
  float s=fract(vI.w*.045-time*.55),p=ss(.86,1.,s)*(1.-ss(.985,1.,s));float s2=fract(vI.w*.10-time*2.6),q=ss(.55,1.,s2);
  vec3 c=L*.55+vec3(.55,.92,1.)*p*vI.y*1.5+vec3(1.,.42,.16)*vI.z*(1.1+5.*q);
  c=fog(c,vW);gl_FragColor=vec4(enc(c),vI.x*(1.-ss(.7,1.,abs(vS))*.35));}`;
/* --- 光のにじみ点 --- */
const GLOW_VS=GL0+GLV+`attribute vec3 color;attribute vec3 k;uniform float proj;varying vec3 vC;
void main(){vec3 p=position;float o=k.y>19.5?k.z:onAt(k.y,p,k.z);p.y*=flip;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(k.x*proj*2./max(-m.z,.5),0.,300.);
  float d=distance(position,cam);vC=color*o*exp(-d*d*.000028);if(o<.004)gl_Position=vec4(2.,2.,2.,1.);}`;
const GLOW_FS=`varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=pow(1.-r,3.2)*.42+pow(max(1.-r*3.2,0.),2.)*.8;gl_FragColor=vec4(vC*a,1.);}`;

/* --- 稲妻・アーク --- */
const BOLT_VS=GL0+`attribute vec2 e;varying vec2 vE;void main(){vE=e;vec3 p=position;p.y*=flip;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const BOLT_FS=GLS+`uniform float k,grow;uniform vec3 tint;varying vec2 vE;void main(){if(vE.y>grow)discard;float a=abs(vE.x);float tip=ss(grow-.10,grow,vE.y)*step(grow,.999);
  float c=ss(.20,.05,a),g=pow(max(1.-a,0.),2.6);gl_FragColor=vec4((vec3(1.)*c*1.1+tint*g*.55)*(k+tip*.8),1.);}`;
/* --- 雨 --- */
const RAIN_VS=GL0+`attribute vec3 b;uniform float rain;varying float vR;void main(){vec3 L=vec3(40.,26.,40.);vec3 q=mod(position+vec3(time*1.2,-time*24.,0.)-cam,L)+cam-L*.5;q+=vec3(-.045,.9,0.)*b.x;vR=b.y*rain;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);if(q.y<0.)gl_Position=vec4(2.,2.,2.,1.);}`;
const RAIN_FS=GL0+`varying float vR;void main(){gl_FragColor=vec4((vec3(.30,.44,.50)+vec3(.10,.05,.0)*glow+flash*.05)*vR*.26,1.);}`;
/* --- 湯気・煙 --- */
const PUFF_VS=GL0+`attribute vec4 a;uniform float proj;varying vec4 vA;varying vec3 vW;void main(){vA=a;vW=position;vec3 p=position;p.y*=flip;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(a.x*proj*2./max(-m.z,.5),0.,420.);if(a.y<.004)gl_Position=vec4(2.,2.,2.,1.);}`;
const PUFF_FS=GL0+`varying vec4 vA;varying vec3 vW;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;if(r>1.)discard;float n=ns(q*4.+vA.w*30.)*.6+ns(q*9.+vA.w*70.)*.4;float a=vA.y*ss(1.,.15,r+n*.5-.2);
  vec3 c=mix(vec3(.05,.055,.06),vec3(.16,.19,.20),vA.z)+vec3(.05,.028,.010)*glow+vec3(.5,.66,.8)*flash*.10+locals(vW,vec3(0.,1.,0.))*.5;gl_FragColor=vec4(enc(fog(c,vW)),a);}`;
/* --- 前照灯が路面を照らす光 --- */
const BEAM_VS=GL0+`attribute vec3 b;varying vec3 vB;varying vec3 vW;void main(){vB=b;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
const BEAM_FS=GL0+`varying vec3 vB;varying vec3 vW;void main(){float x=abs(vB.x),y=vB.y;float a=ss(1.,.1,x)*ss(0.,.16,y)*pow(max(1.-y,0.),1.6);a*=.6+.7*ns(vW.xz*3.);gl_FragColor=vec4(vec3(1.,.90,.70)*a*vB.z*.30,1.);}`;

/* ===== 描画：映り込み → 本体 → ぼけ → にじみ → 仕上げ ===== */
const additive={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendEquationAlpha:THREE.AddEquation,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor};
const alphaKeep={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquationAlpha:THREE.AddEquation,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor};
const SM=(vs,fs,o={},u={})=>new THREE.ShaderMaterial(Object.assign({uniforms:Object.assign({},U,{flip:{value:1}},u),vertexShader:vs,fragmentShader:fs,extensions:{derivatives:true}},o));
class Gfx{
  constructor(host){
    const R=this.R=new THREE.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance',stencil:false});
    R.setPixelRatio(1);R.autoClear=true;host.prepend(R.domElement);this.gl2=R.capabilities.isWebGL2;
    this.S=new THREE.Scene();this.C=new THREE.PerspectiveCamera(48,1,.25,420);this.host=host;this.q=1;this.dof=1;this.focus=40;this.ap=.5;this.expo=1;this.frames=[];
    this.fs=new THREE.Scene();this.fc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));this.quad=new THREE.Mesh(tri);this.quad.frustumCulled=false;this.fs.add(this.quad);
    const vs='varying vec2 uv0;void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',P=(fs,u)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'varying vec2 uv0;vec3 enc(vec3 c){c=max(c,vec3(0.));return sqrt(c/(1.+c));}vec3 dec(vec3 e){vec3 t=min(e*e,vec3(.996));return t/(1.-t);}'+fs,depthTest:false,depthWrite:false});
    const T=()=>({value:null}),v2=()=>({value:new THREE.Vector2()});
    this.pBright=P('uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 c=dec(texture2D(t,uv0+o*px).rgb);float l=max(c.r,max(c.g,c.b));s+=min(c*smoothstep(.45,1.7,l),vec3(14.));}gl_FragColor=vec4(enc(s*.25),1.);}',{t:T(),px:v2()});
    this.pDown=P('uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);s+=dec(texture2D(t,uv0+o*px).rgb);}gl_FragColor=vec4(enc(s*.25),1.);}',{t:T(),px:v2()});
    this.pBlur=P('uniform sampler2D t;uniform vec2 d;void main(){vec3 s=dec(texture2D(t,uv0).rgb)*.227;s+=(dec(texture2D(t,uv0+d*1.385).rgb)+dec(texture2D(t,uv0-d*1.385).rgb))*.3162;s+=(dec(texture2D(t,uv0+d*3.231).rgb)+dec(texture2D(t,uv0-d*3.231).rgb))*.0703;gl_FragColor=vec4(enc(s),1.);}',{t:T(),d:v2()});
    const COC='uniform float focus,ap,mx;float coc(float z){z*=160.;return clamp(abs(z-focus)/max(z,.3)*ap,0.,1.)*mx;}';
    this.pDof=P(COC+'uniform sampler2D t;uniform vec2 px;void main(){vec4 c0=texture2D(t,uv0);float z0=c0.a,s0=coc(z0);vec3 s=dec(c0.rgb);float n=1.,r=.6;for(int i=0;i<38;i++){float a=float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*r;vec4 c=texture2D(t,uv0+o*px);float k=coc(c.a);if(c.a>z0)k=min(k,s0*2.);float m=smoothstep(r-.6,r+.6,k);s+=mix(s/n,min(dec(c.rgb),vec3(9.)),m);n+=1.;r+=.95/r*mx*mx*.028;if(r>mx)break;}gl_FragColor=vec4(enc(s/n),s0/max(mx,.01));}',{t:T(),px:v2(),focus:{value:40},ap:{value:.5},mx:{value:6}});
    this.pOut=P('uniform sampler2D t,td,b0,b1,b2,b3;uniform float time,expo,dofOn,fade,flash;uniform vec2 asp;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}'
      +'void main(){vec3 c=dec(texture2D(t,uv0).rgb);if(dofOn>.5){vec4 d=texture2D(td,uv0);c=mix(c,dec(d.rgb),smoothstep(.10,.32,d.a));}'
      +'vec3 g=dec(texture2D(b0,uv0).rgb)*.34+dec(texture2D(b1,uv0).rgb)*.30+dec(texture2D(b2,uv0).rgb)*.30+dec(texture2D(b3,uv0).rgb)*.34;c+=g*.62;c*=expo;'
      +'vec2 v=(uv0-.5)*asp;c*=1.-.42*smoothstep(.25,1.05,length(v));c=aces(c*1.05);c=pow(c,vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.10);'
      +'float n=fract(sin(dot(gl_FragCoord.xy+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*.018;gl_FragColor=vec4(c*fade,1.);}',
      {t:T(),td:T(),b0:T(),b1:T(),b2:T(),b3:T(),time:U.time,flash:U.flash,expo:{value:1},dofOn:{value:1},fade:{value:1},asp:v2()});
    // 雷の影
    this.shC=new THREE.PerspectiveCamera(150,1,.5,120);this.shC.layers.set(2);this.shM=SM('varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}','varying vec3 vW;uniform vec3 LP;void main(){float d=clamp(distance(vW,LP)/90.,0.,.9999);vec4 p=fract(d*vec4(1.,255.,65025.,16581375.));p-=p.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=p;}',{side:THREE.DoubleSide});
    this.shT=new THREE.WebGLRenderTarget(2048,2048,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});U.tSh.value=this.shT.texture;
  }
  /* 本体用と映り込み用（上下反転）の2つを登録する */
  add(geo,vs,fs,o={},opt={}){
    const mk=(flip,layer,side)=>{const m=SM(vs,fs,Object.assign({},o,side!==undefined?{side}:{}));m.uniforms.flip={value:flip};const q=opt.points?new THREE.Points(geo,m):opt.lines?new THREE.LineSegments(geo,m):new THREE.Mesh(geo,m);q.frustumCulled=false;q.layers.set(layer);q.renderOrder=opt.order||0;this.S.add(q);return q};
    const a=mk(1,0);if(opt.reflect!==false)a.twin=mk(-1,1,opt.cull?THREE.BackSide:undefined);
    if(opt.shadow){const q=new THREE.Mesh(geo,this.shM);q.frustumCulled=false;q.layers.set(2);this.S.add(q)}return a}
  resize(){
    const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,2)*this.q,W=this.W=Math.max(2,Math.round(w*dpr)),H=this.H=Math.max(2,Math.round(h*dpr));
    this.w=w;this.h=h;this.R.setSize(W,H,false);Object.assign(this.R.domElement.style,{width:w+'px',height:h+'px'});this.C.aspect=w/h;
    for(const k of['rM','rR','rD','b'])if(this[k])[].concat(this[k]).forEach(t=>[].concat(t).forEach(x=>x.dispose()));
    const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,stencilBuffer:false};
    this.rM=this.gl2?new THREE.WebGLMultisampleRenderTarget(W,H,o):new THREE.WebGLRenderTarget(W,H,o);if(this.gl2)this.rM.samples=4;
    this.rR=new THREE.WebGLRenderTarget(W>>1,H>>1,Object.assign({},o,this.gl2?{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}:{}));U.tRef.value=this.rR.texture;
    const nd=Object.assign({depthBuffer:false},o);this.rD=new THREE.WebGLRenderTarget(W>>1,H>>1,nd);
    this.b=[4,8,16,32].map(d=>[0,1].map(()=>new THREE.WebGLRenderTarget(Math.max(2,W/d|0),Math.max(2,H/d|0),nd)));
    U.res.value.set(W,H);const s=Math.min(W,H);this.pOut.uniforms.asp.value.set(W/s,H/s).multiplyScalar(.8)}
  pass(m,rt){this.quad.material=m;this.R.setRenderTarget(rt);this.R.render(this.fs,this.fc)}
  castShadow(){const c=this.shC,p=U.LP.value;c.position.copy(p);c.up.set(0,0,1);c.lookAt(p.x,p.y-1,p.z);c.updateMatrixWorld();U.shM.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
    this.R.setClearColor(0xffffff,1);this.R.setRenderTarget(this.shT);this.R.clear();this.R.render(this.S,c);this.R.setClearColor(0,1)}
  render(){
    const R=this.R,C=this.C;C.updateProjectionMatrix();C.updateMatrixWorld();U.cam.value.copy(C.position);U.proj.value=this.H*.5/Math.tan(C.fov*Math.PI/360);
    C.layers.set(1);R.setRenderTarget(this.rR);R.render(this.S,C);
    C.layers.set(0);R.setRenderTarget(this.rM);R.render(this.S,C);
    const dof=this.dof&&this.ap>.02,mx=Math.min(15,this.H/2*.017)*Math.min(1,this.ap*1.6+.25);
    if(dof){const u=this.pDof.uniforms;u.t.value=this.rM.texture;u.px.value.set(2/this.W,2/this.H);u.focus.value=this.focus;u.ap.value=this.ap;u.mx.value=mx;this.pass(this.pDof,this.rD)}
    let s=this.rM;this.b.forEach((p,i)=>{const m=i?this.pDown:this.pBright;m.uniforms.t.value=s.texture;m.uniforms.px.value.set(1/s.width,1/s.height);this.pass(m,p[0]);
      const u=this.pBlur.uniforms;u.t.value=p[0].texture;u.d.value.set(1/p[0].width,0);this.pass(this.pBlur,p[1]);u.t.value=p[1].texture;u.d.value.set(0,1/p[0].height);this.pass(this.pBlur,p[0]);s=p[0]});
    const u=this.pOut.uniforms;u.t.value=this.rM.texture;u.td.value=this.rD.texture;u.dofOn.value=dof?1:0;u.expo.value=this.expo;[0,1,2,3].forEach(i=>u['b'+i].value=this.b[i][0].texture);this.pass(this.pOut,null)}
}

/* 街灯・店・投光器の光を真上から見た1枚の絵に焼き込む（R:街灯 G:需要家 B:変電所 A:接地の陰） */
function bakeLight(){
  const W=1040,H=800,K=20,mk=c=>{const e=document.createElement('canvas');e.width=W;e.height=H;const x=e.getContext('2d');x.fillStyle=c;x.fillRect(0,0,W,H);return x},r=mk('#000'),g=mk('#000'),b=mk('#000'),a=mk('#fff');
  for(const x of[r,g,b])x.globalCompositeOperation='lighter';
  for(const l of LAMPS){const x=l.g>5&&l.g<12?g:r,X=(l.x+26)*K,Y=(l.z+20)*K,R=l.r*K,gr=x.createRadialGradient(X,Y,0,X,Y,R);for(const[s,v]of[[0,1],[.14,.86],[.3,.5],[.5,.21],[.75,.05],[1,0]])gr.addColorStop(s,`rgba(255,255,255,${(v*l.i*.62).toFixed(3)})`);x.fillStyle=gr;x.fillRect(X-R,Y-R,R*2,R*2)}
  const off=4000,soft=(x,c,bl,f)=>{x.save();x.shadowColor=c;x.shadowBlur=bl;x.shadowOffsetX=off;x.fillStyle='#000';f(x);x.restore()};
  soft(b,'rgba(255,255,255,.62)',34,x=>x.fillRect((-20.4+26)*K-off,(-5.8+20)*K,12.1*K,10*K));
  for(const[x,z]of[[-20,-5.2],[-9,-5.2],[-20,3.8],[-9,3.8]]){const X=(x+26)*K,Y=(z+20)*K,q=b.createRadialGradient(X,Y,0,X,Y,90);q.addColorStop(0,'rgba(255,255,255,.4)');q.addColorStop(1,'rgba(255,255,255,0)');b.fillStyle=q;b.fillRect(X-90,Y-90,180,180)}
  for(const[x,z,w,d,t]of BLOCKS){if(Math.abs(x)>26||Math.abs(z)>20)continue;a.save();a.shadowColor='rgba(0,0,0,.72)';a.shadowBlur=11;a.shadowOffsetX=off;a.fillStyle='#000';a.translate((x+26)*K-off,(z+20)*K);a.rotate(-t);a.fillRect(-w*K/2,-d*K/2,w*K,d*K);a.restore()}
  const D=[r,g,b,a].map(x=>x.getImageData(0,0,W,H).data),o=new Uint8Array(W*H*4);for(let i=0;i<W*H;i++)for(let c=0;c<4;c++)o[i*4+c]=D[c][i*4];
  const t=new THREE.DataTexture(o,W,H,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}

function geoFrom(G){const g=new THREE.BufferGeometry(),A=(n,a,k)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));A('position',G.P,3);A('normal',G.N,3);A('color',G.C,3);A('aux',G.A,4);A('fuv',G.U,2);g.setIndex(new THREE.BufferAttribute(new Uint32Array(G.I),1));return g}
function wireGeo(){const P=[],O=[],W=[],I=[];let n=0;
  for(const w of WIRES){const L=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1],w.b[2]-w.a[2]),N=Math.max(1,Math.min(14,Math.ceil(L/(w.sag>.3?2.4:.75)))),at=i=>{const u=i/N;return[w.a[0]+(w.b[0]-w.a[0])*u,w.a[1]+(w.b[1]-w.a[1])*u-w.sag*4*u*(1-u),w.a[2]+(w.b[2]-w.a[2])*u]};
    for(let i=0;i<N;i++){const a=at(i),b=at(i+1),l0=w.l+L*i/N,l1=w.l+L*(i+1)/N;P.push(...a,...a,...b,...b);O.push(...b,...b,...a,...a);W.push(-1,w.w,w.g,l0, 1,w.w,w.g,l0, 1,w.w,w.g,l1, -1,w.w,w.g,l1);I.push(n,n+1,n+3,n,n+3,n+2);n+=4}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('other',new THREE.Float32BufferAttribute(O,3));g.setAttribute('w',new THREE.Float32BufferAttribute(W,4));g.setIndex(new THREE.BufferAttribute(new Uint32Array(I),1));return g}
function glowGeo(list){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(list.flatMap(o=>o.p),3));g.setAttribute('color',new THREE.Float32BufferAttribute(list.flatMap(o=>o.c),3));g.setAttribute('k',new THREE.Float32BufferAttribute(list.flatMap(o=>[o.s*.42,o.g,o.on===undefined?.2:o.on]),3));return g}

function buildScene(gfx){
  const G=new Geo();buildTown(G);U.tLM.value=bakeLight();
  gfx.add(geoFrom(G),WORLD_VS,WORLD_FS,{},{cull:true,shadow:true});
  const gp=new THREE.PlaneGeometry(1,1);gp.rotateX(-Math.PI/2);gp.scale(700,1,700);
  gfx.add(gp,'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',GROUND_FS,{},{reflect:false});
  gfx.add(new THREE.SphereGeometry(300,40,24),'varying vec3 vD;uniform float flip;void main(){vD=position;vec3 p=position;p.y*=flip;vec4 q=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.);gl_Position=q.xyww;}',SKY_FS,{side:THREE.DoubleSide,depthWrite:false},{order:-5});
  gfx.add(wireGeo(),WIRE_VS,WIRE_FS,Object.assign({side:THREE.DoubleSide},alphaKeep),{order:2});
  // 平野に広がる遠くの街あかり（別の変電所の受け持ちなので消えない）
  const farLight=(x,z,k,w)=>{const r=Math.hypot(x,z);if(r<44||r>235||Math.abs(z-22)<8&&r<90)return;const c=w<.62?[1,.66,.32]:w<.86?[1,.84,.62]:w<.95?[.78,.92,1]:[1,.36,.24];GLOW.push({p:[x,rr(.3,1.5),z],c:c.map(v=>v*k*(1.05+r/120)),s:rr(.36,.62)*(.8+r/110),g:G_ON})};
  for(let i=0;i<26;i++){const a=rnd()*6.283,R=rr(75,215),cx=Math.cos(a)*R,cz=Math.sin(a)*R,q=rnd()*3,n=rr(26,70)|0,e=rr(8,22);for(let j=0;j<n;j++){const u=(rnd()+rnd()-1)*e*1.6,v=(Math.round((rnd()-.5)*6)/6)*e*.7+rr(-.4,.4);farLight(cx+u*Math.cos(q)-v*Math.sin(q),cz+u*Math.sin(q)+v*Math.cos(q),rr(.35,1),rnd())}}
  for(let i=0;i<13;i++){let a=rnd()*6.283,x=Math.cos(a)*50,z=Math.sin(a)*50,h=a+rr(-.7,.7);for(let j=0;j<46;j++){x+=Math.cos(h)*3.6;z+=Math.sin(h)*3.6;h+=rr(-.07,.07);farLight(x,z,rr(.5,.9),rnd()*.6)}}
  for(let i=0;i<380;i++){const a=rnd()*6.283,r=rr(46,225);farLight(Math.cos(a)*r,Math.sin(a)*r,rr(.25,.8),rnd())}
  gfx.add(glowGeo(GLOW),GLOW_VS,GLOW_FS,additive,{points:true,order:5});
}

/* ===== 動くもの：稲妻、アーク、火花、車、作業車、雨、湯気 ===== */
const v3=(x,y,z)=>new V3(x,y,z),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mixf=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*t*(t*(t*6-15)+10);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
class Fx{
  constructor(gfx){
    this.g=gfx;this.t=0;this.flash=0;this.bk={value:0};this.bg={value:1};this.queue=[];this.shake=0;this.farT=3;
    const dyn=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0],3));return g};
    this.bolt=gfx.add(dyn(),BOLT_VS,BOLT_FS,Object.assign({side:THREE.DoubleSide},additive),{order:8});this.arc=gfx.add(dyn(),BOLT_VS,BOLT_FS,Object.assign({side:THREE.DoubleSide},additive),{order:8});
    this.ak={value:0};for(const m of[this.bolt,this.bolt.twin])Object.assign(m.material.uniforms,{k:this.bk,grow:this.bg,tint:{value:v3(.38,.62,1)}});
    for(const m of[this.arc,this.arc.twin])Object.assign(m.material.uniforms,{k:this.ak,grow:{value:2},tint:{value:v3(.42,.66,1)}});
    this.arcs=[];this.arcT=0;
    // 雨
    const N=1500,p=[],b=[],idx=[];for(let i=0;i<N;i++){const x=Math.random()*40,y=Math.random()*26,z=Math.random()*40,a=.25+Math.random()*.75;p.push(x,y,z,x,y,z);b.push(0,a,0,1,a*.25,0)}
    const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));rg.setAttribute('b',new THREE.Float32BufferAttribute(b,3));gfx.add(rg,RAIN_VS,RAIN_FS,additive,{lines:true,reflect:false,order:9});
    // 湯気・煙
    this.pf=[];const pg=this.pg=new THREE.BufferGeometry();this.pn=90;pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.pn*3),3));pg.setAttribute('a',new THREE.BufferAttribute(new Float32Array(this.pn*4),4));gfx.add(pg,PUFF_VS,PUFF_FS,alphaKeep,{points:true,order:6});
    // 火花・車の灯
    this.sn=120;this.sp=[];this.cn=64;const sg=this.sg=new THREE.BufferGeometry(),M=this.sn+this.cn;for(const[n,k]of[['position',3],['color',3],['k',3]])sg.setAttribute(n,new THREE.BufferAttribute(new Float32Array(M*k),k));gfx.add(sg,GLOW_VS,GLOW_FS,additive,{points:true,order:7});
    this.initCars()}
  /* 画面に向いた帯で稲妻を作る */
  ribbon(P,E,l,w,g0,g1,taper){const c=this.g.C.position;for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],s=b.clone().sub(a).cross(c.clone().sub(a)).normalize(),wa=w*(1-taper*(i-1)/l.length),wb=w*(1-taper*i/l.length),ga=mixf(g0,g1,(i-1)/(l.length-1)),gb=mixf(g0,g1,i/(l.length-1));
      const q=(p,k,e,g)=>{P.push(p.x+s.x*k,p.y+s.y*k,p.z+s.z*k);E.push(e,g)};q(a,wa,1,ga);q(a,-wa,-1,ga);q(b,wb,1,gb);q(b,wb,1,gb);q(a,-wa,-1,ga);q(b,-wb,-1,gb)}}
  jag(a,b,amp,n){let l=[a,b];while(n--){const m=[l[0]];for(let i=1;i<l.length;i++){const q=l[i-1].clone().lerp(l[i],.38+Math.random()*.24);q.x+=(Math.random()-.5)*amp;q.y+=(Math.random()-.5)*amp*.35;q.z+=(Math.random()-.5)*amp;m.push(q,l[i])}l=m;amp*=.53}return l}
  setGeo(o,P,E){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('e',new THREE.Float32BufferAttribute(E,2));o.geometry.dispose();o.geometry=g;o.twin.geometry=g}
  strike(t,hit){
    const P=[],E=[],top=v3(t.x+(Math.random()-.5)*10,34,t.z-3-Math.random()*5),d=this.g.C.position.distanceTo(t),w=clamp(d*.0135,.22,.72),main=this.jag(top,t.clone(),7,6);this.ribbon(P,E,main,w,0,1,.2);
    for(let i=0;i<9;i++){const j=5+Math.random()*44|0,s=main[j],e=s.clone().add(v3((Math.random()-.5)*13,-2.5-Math.random()*7,(Math.random()-.5)*9));e.y=Math.max(e.y,t.y+2);const g=j/64,b=this.jag(s.clone(),e,2.8,4);this.ribbon(P,E,b,w*.5,g,g+.3,.9);if(i<4){const m=b[8],f=m.clone().add(v3((Math.random()-.5)*5,-1-Math.random()*3,(Math.random()-.5)*4));this.ribbon(P,E,this.jag(m.clone(),f,1.4,3),w*.28,g+.15,g+.34,.9)}}
    this.setGeo(this.bolt,P,E);this.bg.value=0;this.bk.value=.22;
    this.queue.push({t:this.t,f:u=>{this.bg.value=u/.11;return u>=.11}},{t:this.t+.11,f:()=>{this.bg.value=2;this.bk.value=1;U.LP.value.set(t.x+2.2,t.y+9.5,t.z+2.6);this.g.castShadow();this.flash=calm?1.6:7;this.shake=calm?0:1;this.sparks(t,34,3.2);U.ring.value.set(t.x,t.z,.2,.5);hit&&hit();return true}});
    if(!calm)this.queue.push({t:this.t+.27,f:()=>{this.bk.value=.85;this.flash=Math.max(this.flash,3.4);return true}})}
  sparks(p,n,v,c=[1,.86,.62]){for(let i=0;i<n;i++){const a=Math.random()*6.283,e=Math.random()*1.4,s=v*(.3+Math.random());this.sp.push({p:[p.x,p.y,p.z],v:[Math.cos(a)*Math.cos(e)*s,Math.sin(e)*s+.6,Math.sin(a)*Math.cos(e)*s],l:0,L:.5+Math.random()*.9,c});if(this.sp.length>this.sn)this.sp.shift()}}
  /* 事故点で燃え続けるアーク */
  setArc(list){this.arcs=list;if(list.length)U.arc.value.set(...list[0].p,1)}
  puff(p,o){this.pf.push(Object.assign({p:[...p],v:[(Math.random()-.5)*.1,.5,0],l:0,L:4,s0:.25,s1:1.2,a:.3,b:.8,r:Math.random()},o));if(this.pf.length>this.pn)this.pf.shift()}
  initCars(){
    const cols=[0xd9dcda,0x2f3a3c,0x9a2f2a,0x39506a,0xb8bdb9,0x4c5a52,0xc9b27a,0xe9e9e4,0x20282c],G=new Geo(),mk=(c,van)=>{const a=G.P.length/3;
      if(van){G.m(0xf2f3ee,0).box(0,.12,0,.52,.52,1.16);G.m(0x20282b,5).box(0,.36,.56,.46,.2,.05).box(0,.38,.05,.54,.18,.66);G.m(0x2a7fc0,0).box(0,.24,0,.535,.07,1.17);G.m(0xffb31a,3,G_ON,7).box(0,.64,.2,.34,.08,.12);G.m(0xb9c4c2,5).box(0,.66,-.2,.3,.05,.6)}
      else{G.m(c,5).box(0,.09,0,.42,.2,.94);G.m(0x20282b,5).box(0,.29,-.05,.37,.16,.5);G.m(c,5).box(0,.45,-.05,.35,.02,.42)}
      G.m(0x111516,0).box(0,.02,.28,.44,.14,.17).box(0,.02,-.28,.44,.14,.17);const z=van?.585:.475;G.m(0xfff1d2,3,G_ON,9).box(-.15,.17,z,.09,.06,.02).box(.15,.17,z,.09,.06,.02);G.m(0xff2414,3,G_ON,3.2).box(-.15,.2,-z,.09,.05,.02).box(.15,.2,-z,.09,.05,.02);return[a,G.P.length/3]};
    this.cars=[];const lane=(ax,c,d,n)=>{for(let i=0;i<n;i++)this.cars.push({ax,c,d,s:-68+136*(i+Math.random()*.7)/n,v:2.2,vd:2+Math.random()*1.1,r:mk(cols[Math.random()*cols.length|0])})};
    lane('x',-8.5,1,6);lane('x',-7.5,-1,6);lane('x',6,1,6);lane('x',7,-1,6);lane('z',4.08,-1,3);lane('z',4.92,1,3);
    this.van={x:-9.4,z:6,a:Math.PI/2,on:false,path:[],r:mk(0,true)};
    const g=this.cg=geoFrom(G);this.cp0=new Float32Array(G.P);this.cn0=new Float32Array(G.N);this.g.add(g,WORLD_VS,WORLD_FS,{},{cull:true});
    const bg=this.bmg=new THREE.BufferGeometry(),n=this.cars.length+1;bg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*12),3));const b=[],ix=[];for(let i=0;i<n;i++){b.push(-1,0,1,1,0,1,1,1,1,-1,1,1);ix.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)}bg.setAttribute('b',new THREE.BufferAttribute(new Float32Array(b),3));bg.setIndex(ix);
    this.g.add(bg,BEAM_VS,BEAM_FS,Object.assign({side:THREE.DoubleSide},additive),{reflect:false,order:1})}
  sig(n,ew){const p=(this.t+n*5)%18;return ew?p<8:p>10.5&&p<15.5}
  place(i,r,x,z,a,y=0){const c=Math.cos(a),s=Math.sin(a),P=this.cg.attributes.position.array,N=this.cg.attributes.normal.array,p=this.cp0,n=this.cn0;for(let k=r[0]*3;k<r[1]*3;k+=3){P[k]=p[k]*c+p[k+2]*s+x;P[k+1]=p[k+1]+y;P[k+2]=-p[k]*s+p[k+2]*c+z;N[k]=n[k]*c+n[k+2]*s;N[k+1]=n[k+1];N[k+2]=-n[k]*s+n[k+2]*c}
    const B=this.bmg.attributes.position.array,q=[[-.24,.5],[.24,.5],[.75,3.6],[-.75,3.6]];q.forEach(([u,w],j)=>{const o=(i*4+j)*3;B[o]=u*c+w*s+x;B[o+1]=y<0?-9:.02+w*.003;B[o+2]=-u*s+w*c+z})}
  /* 道路に沿った道順 */
  route(tx,tz){const v=this.van,R=[RA,RB],near=z=>Math.abs(z-RA)<Math.abs(z-RB)?RA:RB,a=near(v.z),b=near(tz),p=[[v.x,a]];if(a!==b){const m=Math.abs(v.x+6)+Math.abs(tx+6)<Math.abs(v.x-4.5)+Math.abs(tx-4.5)?-6:4.5;p.push([m,a],[m,b])}p.push([tx,b]);v.path=p;v.on=true;let L=0,x=v.x,z=v.z;for(const q of p){L+=Math.hypot(q[0]-x,q[1]-z);[x,z]=q}v.sp=L/4.6}
  update(dt,pwOn){
    this.t+=dt;const T=this.t;U.time.value=T;
    this.queue=this.queue.filter(q=>T<q.t||!q.f(T-q.t));
    this.flash*=Math.exp(-dt*(this.flash>1?8:4));if(this.flash<.004)this.flash=0;U.flash.value=this.flash;this.shake=Math.max(0,this.shake-dt*2.6);
    if(this.bg.value>=1)this.bk.value=Math.max(0,this.bk.value-dt*2.2);const rg=U.ring.value;rg.z+=dt*9;rg.w*=Math.exp(-dt*3.2);
    // 遠雷
    this.farT-=dt;if(this.farT<0){this.farT=4+Math.random()*7;U.far.value.set(calm?.25:1,Math.random()*6.283)}U.far.value.x*=Math.exp(-dt*3.4);
    // アーク
    if(this.arcs.length){this.arcT-=dt;if(this.arcT<0){this.arcT=.05;const P=[],E=[];for(const a of this.arcs)for(let i=0;i<a.n;i++){const p=v3(...a.p),r=a.r;this.ribbon(P,E,this.jag(p.clone().add(v3((Math.random()-.5)*r,(Math.random()-.2)*r,(Math.random()-.5)*r)),p.clone().add(v3((Math.random()-.5)*r*1.6,(Math.random()+.1)*r,(Math.random()-.5)*r*1.6)),r*.6,3),a.w||.05,0,1,.4)}this.setGeo(this.arc,P,E);
        for(const a of this.arcs)if(Math.random()<.6)this.sparks(v3(...a.p),2,1.5,[.7,.86,1])}
      this.ak.value=.95;const a=this.arcs[0];U.arc.value.set(a.p[0],a.p[1],a.p[2]+.25,a.l*(.82+.18*Math.sin(T*23)*Math.sin(T*37)));if(Math.random()<dt*9)this.puff(a.p,{b:.05,a:.42,s0:.2,s1:1.5,L:3.2,v:[.12,.75,0]})}
    else{this.ak.value=0;U.arc.value.w*=Math.exp(-dt*9)}
    // 車
    const cars=this.cars,spG=this.sg.attributes,put=(i,x,y,z,s,c,k)=>{spG.position.setXYZ(i,x,y,z);spG.color.setXYZ(i,...c);spG.k.setXYZ(i,s,20,k)},cam=this.g.C.position;
    cars.forEach((c,i)=>{let gap=1e9;for(const o of cars)if(o!==c&&o.ax===c.ax&&o.c===c.c){let d=o.s-c.s;if(d<0)d+=140;gap=Math.min(gap,d-1.15)}
      const cross=c.ax==='x'?[[4.5,c.c<0?0:1]]:[[RA,0],[RB,1]];let vt=c.vd;for(const[q,n]of cross){const st=c.d*q-1.95-(c.s+.5),lit=pwOn(n?3:0);if(st>-.4&&st<7){if(lit){if(!this.sig(n,c.ax==='x'))gap=Math.min(gap,st)}else vt=Math.min(vt,.75)}}
      vt=Math.min(vt,Math.max(0,(gap-.25)*1.1));c.v+=clamp(vt-c.v,-dt*5,dt*1.4);c.s+=Math.max(0,c.v)*dt;if(c.s>70)c.s-=140;
      const p=c.s*c.d,x=c.ax==='x'?p:c.c,z=c.ax==='x'?c.c:p,a=c.ax==='x'?c.d*Math.PI/2:c.d>0?0:Math.PI,dx=Math.sin(a),dz=Math.cos(a);let y=0;if(c.ax==='z'&&z>13.6&&z<30.6)y=.6*Math.min(1,(z-13.6)/2,(30.6-z)/1.6);this.place(i,c.r,x,z,a,y);
      const f=((cam.x-x)*dx+(cam.z-z)*dz)/Math.hypot(cam.x-x,cam.z-z,cam.y);put(this.sn+i*2,x+dx*.52,y+.2,z+dz*.52,.36,[1,.92,.74],.25+Math.max(0,f)*1.1);put(this.sn+i*2+1,x-dx*.52,y+.23,z-dz*.52,.2,[1,.1,.05],.15+Math.max(0,-f)*.8)});
    // 作業車
    const v=this.van;if(v.on&&v.path.length){let d=v.sp*dt;while(d>0&&v.path.length){const q=v.path[0],ex=q[0]-v.x,ez=q[1]-v.z,L=Math.hypot(ex,ez);if(L>1e-4){const ta=Math.atan2(ex,ez);let da=((ta-v.a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;v.a+=da*Math.min(1,dt*7)}if(L<=d){[v.x,v.z]=q;v.path.shift();d-=L}else{v.x+=ex/L*d;v.z+=ez/L*d;d=0}}if(!v.path.length&&v.done){const f=v.done;v.done=null;f()}}
    const n=cars.length,off=v.z<0?-.5:-.5;v.X=v.x;v.Z=v.z+off*(Math.abs(Math.sin(v.a))>.5?1:0);this.place(n,v.r,v.X,v.Z,v.a,v.on?0:-60);
    U.beaA.value=T*5.2;U.bea.value.set(v.X,.75,v.Z,v.on?1:0);const dx=Math.sin(v.a),dz=Math.cos(v.a);put(this.sn+n*2,v.X,.7,v.Z,.75,[1,.62,.10],v.on?.75+.35*Math.sin(T*10.4):0);put(this.sn+n*2+1,v.X+dx*.62,.22,v.Z+dz*.62,.5,[1,.92,.74],v.on?.8:0);
    for(const a of['position','normal'])this.cg.attributes[a].needsUpdate=true;this.bmg.attributes.position.needsUpdate=true;
    // 火花
    this.sp=this.sp.filter(s=>(s.l+=dt)<s.L);for(let i=0;i<this.sn;i++){const s=this.sp[i];if(!s){spG.k.setXYZ(i,0,20,0);continue}s.v[1]-=5.5*dt;for(let k=0;k<3;k++)s.p[k]+=s.v[k]*dt;if(s.p[1]<.03){s.p[1]=.03;s.v[1]*=-.35;s.v[0]*=.6;s.v[2]*=.6}const k=1-s.l/s.L;put(i,...s.p,.10+.07*k,s.c,k*1.1)}
    for(const a of['position','color','k'])spG[a].needsUpdate=true;
    // 湯気・煙
    if(Math.random()<dt*1.6&&pwOn(6))this.puff(any([[2.9,7.3,-16.6],[1.9,6.2,-17]]),{v:[.35,.55,.05],s0:.3,s1:1.7,L:5.5,a:.20,b:.9});if(Math.random()<dt*2.6)this.puff([20.6+(Math.random()-.5),.15,10.1+(Math.random()-.5)*.7],{v:[.08,.42,0],s0:.25,s1:1,L:3.4,a:.16,b:1});
    if(U.gen.value>.3&&Math.random()<dt*5)this.puff([6.4,1.85,-13.1],{v:[.22,.8,.02],s0:.12,s1:.8,L:2.4,a:.3,b:.25});
    this.pf=this.pf.filter(p=>(p.l+=dt)<p.L);const pa=this.pg.attributes;for(let i=0;i<this.pn;i++){const p=this.pf[i];if(!p){pa.a.setXYZW(i,0,0,0,0);continue}for(let k=0;k<3;k++)p.p[k]+=p.v[k]*dt;const u=p.l/p.L;pa.position.setXYZ(i,...p.p);pa.a.setXYZW(i,mixf(p.s0,p.s1,u),p.a*Math.sin(Math.PI*Math.min(1,u*1.05))*(1-u*.4),p.b,p.r)}pa.position.needsUpdate=pa.a.needsUpdate=true}
}

/* ===== カメラの演出 ===== */
const CTR=[null,[-1.2,-14.4],[9.6,-14],[18.7,-13.6],[-1.9,12.7],[9.6,13],[18.6,12.6]],TOPY=[0,2.9,5,10.6,3.4,4.5,3.3];
const SHOT={town:{x:.2,y:3.4,z:-2.4,az:15,el:12.5,d:66,ap:.16,fit:1},sub:{x:-13.7,y:1.35,z:-.3,az:27,el:16,d:17,ap:.32},tower:{x:-15,y:6.4,z:-13.8,az:31,el:3,d:19,ap:.3},top:{x:.6,y:0,z:-2.6,az:0,el:70,d:66,ap:0,fit:1},
  star:{x:-2,y:12.2,z:-2,az:17,el:-8,d:49,ap:0,fit:1}};
const siteShot=k=>SITES[k].f?{x:CTR[k][0],y:1.6,z:CTR[k][1],az:28,el:17,d:16,ap:.3}:{x:CTR[k][0],y:1.9,z:CTR[k][1],az:22,el:21,d:17.5,ap:.3};
const cubShot=k=>{const p=CUB[k];return SITES[k].f?{x:p[0]-.1,y:p[1]+.05,z:p[2],az:196,el:12,d:3.3,ap:.6,key:1}:{x:p[0]-.1,y:p[1]+.05,z:p[2],az:-14,el:12,d:3.3,ap:.6,key:1}};
const panelShot=f=>({x:-17.4+(f?4:2)*1.12,y:.86,z:3.5,az:f?-14:16,el:31,d:3.3,ap:.6,key:.7});
class Cam{
  constructor(g){this.g=g;this.s=Object.assign({ap:.2,key:0},SHOT.town);this.fl=null;this.hold=false;this.idle=0;this.t=0;this.name='town';this.zoom=1}
  k(){return Math.pow(clamp(.80/this.g.C.aspect,.5,1.7),.82)}
  norm(q){const b=Object.assign({ap:.25,key:0},q);if(b.fit)b.d*=this.k();delete b.fit;return b}
  cut(q){this.s=this.norm(q);this.fl=null}
  fly(q,dur=2,delay=0,name=''){if(this.hold)return;const b=this.norm(q),a=Object.assign({},this.s);b.az=a.az+(((b.az-a.az+180)%360)+360)%360-180;this.fl={a,b,t:-delay,d:calm?Math.min(dur,.8):dur};this.name=name;this.zoom=1}
  /* 通過点をなめらかに結ぶ */
  path(keys,dur){const K=keys.map(q=>this.norm(q));this.fl={K,keys,t:0,d:dur};this.s=Object.assign({},K[0])}
  /* 画面の大きさが変わったら、引きの画角を合わせ直す */
  refit(){const F=this.fl;if(F&&F.keys)F.K=F.keys.map(q=>this.norm(q));else if(!F&&this.zoom===1&&SHOT[this.name])this.s=this.norm(SHOT[this.name])}
  stop(){this.fl=null;this.name='free'}
  update(dt){this.t+=dt;const F=this.fl,s=this.s;
    if(F){F.t+=dt;const u=clamp(F.t/F.d,0,1);
      if(F.K){const e=u*u*(3-2*u)*.5+u*.5,n=F.K.length-1,p=e*n,i=Math.min(n-1,p|0),f=p-i,g=j=>F.K[clamp(j,0,n)];for(const c of['x','y','z','az','el','d','ap','key']){const L=c==='d'?Math.log:v=>v,E=c==='d'?Math.exp:v=>v,p0=L(g(i-1)[c]),p1=L(g(i)[c]),p2=L(g(i+1)[c]),p3=L(g(i+2)[c]);s[c]=E(.5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f*f*f))}s.ap=clamp(s.ap,0,1)}
      else if(F.t>0){const e=ease(u);for(const c of['x','y','z','az','el','ap','key'])s[c]=mixf(F.a[c],F.b[c],e);s.d=Math.exp(mixf(Math.log(F.a.d),Math.log(F.b.d),e))}
      if(u>=1){this.fl=null;if(F.K)this.name='town'}}
    this.idle=F?0:Math.min(1,this.idle+dt*.4);
    const sw=calm||this.name==='free'?0:this.idle,az=(s.az+Math.sin(this.t*.12)*2.6*sw)*Math.PI/180,el=(s.el+Math.sin(this.t*.17)*.5*sw)*Math.PI/180,d=s.d*this.zoom,C=this.g.C;
    C.position.set(s.x+Math.sin(az)*Math.cos(el)*d,Math.max(.35,s.y+Math.sin(el)*d),s.z+Math.cos(az)*Math.cos(el)*d);C.lookAt(s.x,s.y,s.z);
    if(this.shake>0&&!calm){const k=this.shake*.006;C.rotation.x+=(Math.random()-.5)*k;C.rotation.y+=(Math.random()-.5)*k}
    this.g.focus=d;this.g.ap=s.ap;const p=C.position;U.key.value.set(p.x+Math.cos(az)*.8,p.y+1,p.z-Math.sin(az)*.8,s.key*.55)}
}

/* ===== 図：系統図・故障波形・協調曲線 ===== */
const INK='#eaf3f1',SUB='#9db7ba',LIVE='#ffcf8a',DEAD='#4c6368',RED='#ff5a47',GRN='#46d38c',CUST='#ffc46b',SKY='#8fd8ff';
const FONT=(w=700,s=13)=>`${w} ${s}px "Zen Kaku Gothic New","Hiragino Sans","Noto Sans CJK JP","Noto Sans JP",sans-serif`;
function prep(c){const w=c.clientWidth,h=c.clientHeight,k=Math.min(devicePixelRatio||1,3);if(!w||!h)return null;if(c.width!==Math.round(w*k)||c.height!==Math.round(h*k)){c.width=Math.round(w*k);c.height=Math.round(h*k)}const x=c.getContext('2d');x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,w,h);x.lineJoin=x.lineCap='round';return{x,w,h}}
const txt=(x,s,a,b,c=INK,al='left',f=FONT())=>{x.font=f;x.fillStyle=c;x.textAlign=al;x.textBaseline='middle';x.fillText(s,a,b)};
/* --- 系統図。開閉器はタップで入切 --- */
let SLDhit=[];
function drawSLD(cv,g,T,struck){
  const p=prep(cv);if(!p)return;const{x,w,h}=p,yA=h*.30,yB=h*.70,ym=h*.5,hit=[],F=g.flt;
  const ln=(pts,on,wd=2.5,c)=>{x.strokeStyle=c||(on?LIVE:DEAD);x.lineWidth=wd;x.beginPath();pts.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()};
  const br=(X,Y,on,id,lock)=>{const s=6;x.fillStyle=on?RED:'#0a1d23';x.strokeStyle=on?RED:GRN;x.lineWidth=2;x.beginPath();x.rect(X-s,Y-s,s*2,s*2);x.fill();x.stroke();if(lock){x.strokeStyle=GRN;x.beginPath();x.moveTo(X-s,Y-s);x.lineTo(X+s,Y+s);x.stroke()}hit.push({x:X,y:Y,id})};
  const l0=g.line[0],l1=g.line[1];
  ln([[4,yA],[36,yA]],l0);ln([[4,yB],[36,yB]],l1);ln([[36,yA],[58,yA],[58,ym]],l0&&g.rx[0]);ln([[36,yB],[58,yB],[58,ym]],l1&&g.rx[1]);ln([[58,ym],[66,ym]],g.bus);
  br(36,yA,g.rx[0],'r0');br(36,yB,g.rx[1],'r1');txt(x,'1号線',4,yA-17,l0?INK:RED);txt(x,'2号線',4,yB+17,l1?INK:RED);txt(x,'66kV',4,ym,SUB,'left',FONT(500));
  x.strokeStyle=g.bus?LIVE:DEAD;x.lineWidth=2.5;for(const q of[75,86]){x.beginPath();x.arc(q,ym,9,0,7);x.stroke()}ln([[95,ym],[106,ym]],g.bus);ln([[106,yA-9],[106,yB+9]],g.bus,5);
  const X0=136,X1=w-9,S=(X1-X0)/3;
  for(const f of[0,1]){const y=f?yB:yA,sg=f?1:-1;ln([[106,y],[122,y]],g.bus);ln([[122,y],[X0+8,y]],g.bus&&g.cb[f]);br(122,y,g.cb[f],'f'+f);txt(x,FN[f],122,y-sg*17,INK,'center');
    for(let s=0;s<3;s++){const on=g.sec[f*3+s],a=X0+S*s,b=a+S,cx=a+S*.52;ln([[a+(s?6:0),y],[b-(s<2?6:0),y]],on);txt(x,HOMES[f*3+s]+'軒',cx,y-sg*14,on?SUB:RED,'center',FONT(500));
      const k=1+f*3+s,c=g.c[k],lit=g.lit(k),ye=y+sg*h*.13;ln([[cx,y],[cx,ye]],on);ln([[cx,ye],[cx,ye+sg*5]],lit);br(cx,ye-sg*1,c.pas&&c.vcb,'c'+k);
      txt(x,SITES[k].name,cx,ye+sg*15,lit?INK:'#ff9486','center');
      if(c.bad){x.strokeStyle='#fff2b0';x.lineWidth=2;x.beginPath();const u=cx+15,v=ye-sg*1-7;x.moveTo(u+3,v);x.lineTo(u-3,v+7);x.lineTo(u+3,v+7);x.lineTo(u-2,v+14);x.stroke()}
      if(s<2){br(b,y,g.sw[f][s],'s'+f+s,g.lock[f][s]);if(g.lock[f][s])txt(x,'ロック',b,y-sg*16,GRN,'center');else if(!g.sw[f][s]&&g.tm[f][s]>0&&g.sec[f*3+s]!==g.sec[f*3+s+1]){x.strokeStyle=LIVE;x.lineWidth=2.5;x.beginPath();x.arc(b,y,12,-1.571,-1.571+g.tm[f][s]/SYS.xtime*6.283);x.stroke()}}}}
  const tl=g.sec[2]&&g.sec[5];ln([[X1,yA],[X1,ym-6]],g.sec[2]);ln([[X1,yB],[X1,ym+6]],g.sec[5]);br(X1-0,ym,g.tie,'t0');txt(x,'連系',X1-12,ym,SUB,'right',FONT(500));
  if(F){x.setLineDash([7,9]);x.lineDashOffset=-T*70;const R=(p)=>{x.strokeStyle='#ff7a3c';x.lineWidth=4;x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()};
    if(F.kind==='line'){const y=F.line?yB:yA;R([[4,y],[32,y]])}else{const y=F.f?yB:yA,sg=F.f?1:-1,cx=X0+S*(F.s+.52);R(F.k?[[106,ym],[106,y],[cx,y],[cx,y+sg*h*.13]]:[[106,ym],[106,y],[cx,y]])}x.setLineDash([])}
  SLDhit=hit}
/* --- 故障波形（オシログラム） --- */
function drawWave(cv,g,rt){
  const p=prep(cv);if(!p)return;const{x,w,h}=p,F=g.last;
  if(!F||!F.wave){txt(x,'雷を落とすと、変電所で見た電流と電圧を',w/2,h/2-11,SUB,'center',FONT(500,14));txt(x,'ここに記録します。',w/2,h/2+11,SUB,'center',FONT(500,14));return}
  const W=F.wave,t0=W.t0,t1=W.t1,X=t=>(t-t0)/(t1-t0)*w,now=clamp(rt,t0,t1),rows=h*.30,hI=h*.40,hV=h*.23,yI=hI/2+2,yV=hI+hV/2+4,yR=hI+hV+10;
  x.strokeStyle='#1d3a41';x.lineWidth=1;for(let t=0;t<t1;t+=.1){x.beginPath();x.moveTo(X(t),0);x.lineTo(X(t),h-13);x.stroke();txt(x,t?t.toFixed(1):'0秒',X(t)+(t?0:2),h-6,SUB,t?'center':'left',FONT(500))}
  const mx=F.kind==='short'?F.I*Math.SQRT2*1.55:F.I*Math.SQRT2*1.1,COL=['#ff6b58','#f3f7f6','#59b4ff'],n=W.n,m=Math.floor((now-t0)/(t1-t0)*(n-1));
  const tr=(a,y,k,c)=>{x.strokeStyle=c;x.lineWidth=1.5;x.beginPath();for(let i=0;i<=m;i+=1){const v=y-a[i]*k;i?x.lineTo(i/(n-1)*w,v):x.moveTo(0,v)}x.stroke()};
  for(const q of F.kind==='short'?[1,2,0]:[0])tr(W.i[q],yI,hI*.48/mx,COL[q]);for(const q of[1,2,0])tr(W.v[q],yV,hV*.46/(F.kind==='short'?1:1.75),COL[q]);
  const lab=(s,y)=>{x.font=FONT();const u=x.measureText(s).width;x.fillStyle='#0a1d23cc';x.fillRect(w-u-8,y-9,u+8,18);txt(x,s,w-3,y,INK,'right')};
  lab(F.kind==='short'?'電流 '+(F.I/1000).toFixed(1)+'kA':'零相電流 '+F.I+'A',11);lab(F.kind==='short'?'電圧 '+Math.round(F.dip*100)+'%に低下':'対地電圧 健全相が√3倍',hI+12);
  const lim=F.ok?F.open1:F.open2,bar=(y,a,b,c1,c2,s)=>{const e=Math.min(b,t1),now=clamp(rt,t0,Math.min(t1,Math.max(lim,a<lim?b:0))),miss=a>=lim;if(a<Infinity){x.fillStyle=c1+'44';x.fillRect(X(0),y,X(Math.min(a,t1))-X(0),13);x.fillStyle=c2+'44';if(a<t1)x.fillRect(X(a),y,X(e)-X(a),13);x.fillStyle=c1;x.fillRect(X(0),y,Math.max(0,X(Math.min(a,now,t1))-X(0)),13);x.fillStyle=c2;if(now>a)x.fillRect(X(a),y,X(Math.min(now,e))-X(a),13)}
    txt(x,s,X(0)+5,y+7,'#0a1416','left',FONT(900));const m=a===Infinity?'動作せず':miss?'動作まで'+a.toFixed(2)+'秒必要':b.toFixed(2)+'秒で遮断',far=X(e)>w-(miss?120:88);txt(x,m,far?w-3:X(miss?Math.max(e,lim):e)+6,y+7,INK,far?'right':'left')};
  if(F.k)bar(yR,F.T1,F.open1,CUST,'#b98238','需要家');bar(yR+17,F.T2,F.open2,RED,'#a83a2d','変電所');
  if(rt<t1){x.fillStyle='#fff';x.fillRect(X(now)-1,0,2,h-14)}}
/* --- 保護協調曲線（両対数） --- */
function drawTCC(cv,g,k,rt){
  const p=prep(cv);if(!p)return;const{x,w,h}=p,s=SITES[k],S=g.set,L=34,B=17,x0=Math.log10(30),x1=4,y0=-2,y1=1,X=I=>L+(Math.log10(I)-x0)/(x1-x0)*(w-L-4),Y=t=>(h-B)-(Math.log10(Math.max(t,1e-3))-y0)/(y1-y0)*(h-B-4);
  x.strokeStyle='#1d3a41';x.lineWidth=1;for(const t of[.01,.1,1,10]){x.beginPath();x.moveTo(L,Y(t));x.lineTo(w,Y(t));x.stroke();txt(x,t<.1?'0.01':String(t),L-4,clamp(Y(t),8,h),SUB,'right',FONT(500))}
  for(const I of[100,1000,10000]){x.beginPath();x.moveTo(X(I),0);x.lineTo(X(I),h-B);x.stroke();txt(x,I>=1000?I/1000+'kA':I+'A',I>5000?w-1:X(I),h-6,SUB,I>5000?'right':'center',FONT(500))}
  if(S.kind==='ground'){txt(x,'地絡は電流でなく時間差で協調します。',w/2,h*.28,SUB,'center',FONT(500,14));txt(x,'需要家 0.2秒 ＜ 変電所 0.5秒',w/2,h*.28+24,INK,'center',FONT(700,15));return}
  const z=shortI(s.km),pts=[];for(let e=x0;e<=x1;e+=.01){const I=10**e,r=ocr(I,s,S);if(r.t<60)pts.push([I,r.t])}
  x.save();x.beginPath();x.rect(L,0,w-L,h-B);x.clip();
  x.fillStyle=CUST+'38';x.beginPath();pts.forEach(([I,t],i)=>i?x.lineTo(X(I),Y(t)):x.moveTo(X(I),Y(t)));pts.slice().reverse().forEach(([I,t])=>x.lineTo(X(I),Y(t+SYS.cb)));x.fill();
  x.strokeStyle=CUST;x.lineWidth=2.5;x.beginPath();pts.forEach(([I,t],i)=>i?x.lineTo(X(I),Y(t)):x.moveTo(X(I),Y(t)));x.stroke();
  x.strokeStyle=RED;x.beginPath();x.moveTo(X(360),Y(10));x.lineTo(X(360),Y(.5));x.lineTo(X(720),Y(.5));x.lineTo(X(720),Y(.2));x.lineTo(X(1e4),Y(.2));x.stroke();
  const r=ocr(z.I,s,S),o=r.t+SYS.cb,ok=o<SYS.inertia*subT(z.I);x.strokeStyle=INK;x.lineWidth=1.5;x.setLineDash([4,5]);x.beginPath();x.moveTo(X(z.I),0);x.lineTo(X(z.I),h-B);x.stroke();x.setLineDash([]);
  if(rt>=0&&g.flt&&g.flt.k===k){x.fillStyle='#fff';x.beginPath();x.arc(X(z.I),Y(Math.max(.01,rt)),6,0,7);x.fill()}
  x.fillStyle=ok?GRN:RED;x.beginPath();x.arc(X(z.I),Y(o),5,0,7);x.fill();x.restore();
  txt(x,'変電所',X(365)+4,Y(3.2),RED);txt(x,s.name+' '+(z.I/1000).toFixed(1)+'kA',X(z.I)-6,9,INK,'right');
  const c=pts.find(q=>q[1]<4);if(c)txt(x,'需要家',Math.max(L+4,X(c[0])-48),Y(1.0)+0,CUST);txt(x,ok?'短絡電流では協調':'短絡電流で協調せず',L+6,h-B-9,ok?GRN:'#ff8d7d');
  const seg=[];let on=false;for(let I=360;I<z.I;I+=5){const b=ocr(I,s,S).t+SYS.cb>=SYS.inertia*subT(I);if(b&&!on)seg.push([I,I]);if(b)seg[seg.length-1][1]=I;on=b}if(ok&&seg.length)txt(x,seg.slice(0,2).map(v=>v.map(q=>Math.round(q/10)*10).join('〜')+'A').join('・')+'は変電所が先',L+6,h-B-24,LIVE)}

/* ===== 音：雨、変圧器のうなり、雷鳴、遮断器、発電機。停電するとうなりが消える ===== */
const Snd={on:false,ac:null,
  init(){
    const A=this.ac=new(window.AudioContext||webkitAudioContext)(),M=this.m=A.createGain();M.gain.value=.9;const lim=A.createDynamicsCompressor();M.connect(lim).connect(A.destination);
    const nb=this.nb=A.createBuffer(1,A.sampleRate*3,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const loop=(f,type,q,g)=>{const s=A.createBufferSource();s.buffer=nb;s.loop=true;const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const v=A.createGain();v.gain.value=g;s.connect(b).connect(v).connect(M);s.start();return v};
    this.rain=loop(3400,'bandpass',.5,.035);this.town=loop(240,'lowpass',.4,.05);
    this.hum=A.createGain();this.hum.gain.value=0;this.hum.connect(M);for(const[f,g]of[[100,.5],[200,.3],[300,.16],[600,.05]]){const o=A.createOscillator(),v=A.createGain();o.type='sine';o.frequency.value=f;v.gain.value=g;o.connect(v).connect(this.hum);o.start()}
    this.eng=A.createGain();this.eng.gain.value=0;this.eng.connect(M);const o=A.createOscillator(),l=A.createBiquadFilter();o.type='sawtooth';o.frequency.value=38;l.type='lowpass';l.frequency.value=190;o.connect(l).connect(this.eng);o.start();
    this.arc=loop(2600,'bandpass',.8,0);const am=A.createOscillator(),ag=A.createGain();am.type='square';am.frequency.value=100;ag.gain.value=0;this.ag=ag;am.connect(ag).connect(this.arc.gain);am.start()},
  toggle(){this.on=!this.on;if(this.on&&!this.ac)this.init();if(this.ac)this.on?this.ac.resume():this.ac.suspend();return this.on},
  thunder(k=1){if(!this.on)return;const A=this.ac,n=A.sampleRate*4,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const t=i/A.sampleRate,w=Math.random()*2-1;l+=(w-l)*(.02+.55*Math.exp(-t*13));d[i]=l*(Math.exp(-t*6)*1.5+Math.exp(-t*.95)*(1.3+Math.sin(t*8.3)*.5+Math.sin(t*21)*.35))}const s=A.createBufferSource(),g=A.createGain();g.gain.value=.95*k;s.buffer=b;s.connect(g).connect(this.m);s.start()},
  clunk(v=1){if(!this.on)return;const A=this.ac,t=A.currentTime,o=A.createOscillator(),g=A.createGain();o.type='triangle';o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);g.gain.setValueAtTime(.7*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.24);o.connect(g).connect(this.m);o.start();o.stop(t+.26);
    const s=A.createBufferSource(),f=A.createBiquadFilter(),h=A.createGain();s.buffer=this.nb;f.type='bandpass';f.frequency.value=1700;h.gain.setValueAtTime(.45*v,t);h.gain.exponentialRampToValueAtTime(.001,t+.07);s.connect(f).connect(h).connect(this.m);s.start(t,Math.random());s.stop(t+.09)},
  update(near,bus,live,gen,arc){if(!this.on||!this.ac)return;const t=this.ac.currentTime,s=(p,v)=>p.setTargetAtTime(v,t,.12);s(this.hum.gain,bus?.012+.11*near:0);s(this.town.gain,.02+.06*live);s(this.eng.gain,gen*.05);s(this.arc.gain,arc*.10);s(this.ag.gain,arc*.07)}};

/* ===== 進行・操作 ===== */
{
const $=i=>document.getElementById(i),stage=$('stage'),grid=new Grid(),S=grid.set;
let gfx=null,fx=null,cam=null,T=0,sel=1,tab=0,ctx=null,step=0,auto=false,later=[],van=false,intro=true,tDark=0,shown=0,autoTab=false,started=false,rt=-1;
const wait=(s,f)=>later.push({t:T+s,f}),clearLater=()=>{later=[]};
const say=h=>{$('msgt').innerHTML=h},pw=U.pw.value,br=U.br.value,ready=()=>gfx&&fx&&cam;
const fly=(...a)=>cam&&cam.fly(...a);
const brTarget=()=>[grid.rx[0],grid.rx[1],grid.cb[0],grid.cb[1],grid.sw[0][0],grid.sw[0][1],grid.sw[1][0],grid.sw[1][1],grid.tie,1,1,1,1,1,1,1,1,1,1,1,1].map((v,i)=>i<9?+v:i<15?+grid.c[i-8].pas:+grid.c[i-14].vcb);

/* --- 図の切替 --- */
const mq=matchMedia('(min-width:820px),(min-width:600px) and (max-height:480px)'),wide=()=>mq.matches;
function show(i){tab=i;[0,1,2,3].forEach(k=>$('p'+k).hidden=k!==i);document.querySelectorAll('#tabs button').forEach((b,k)=>b.setAttribute('aria-selected',k===i));draw(true)}
document.querySelectorAll('#tabs button').forEach((b,i)=>b.onclick=()=>{autoTab=false;show(i)});
let dn=0;
function draw(all){const w=wide();if(all||grid.busy||++dn%6===0){if(w||tab===0)drawSLD($('cs'),grid,T);if(w||tab===1)drawWave($('cw'),grid,rt<0?9:rt);if(w||tab===2)drawTCC($('ct'),grid,sel,rt)}}
$('cs').onclick=e=>{const b=$('cs').getBoundingClientRect(),z=window.UkiwaZoom||1,x=(e.clientX-b.left)/z,y=(e.clientY-b.top)/z;let q=null,d=26;for(const h of SLDhit){const v=Math.hypot(h.x-x,h.y-y);if(v<d){d=v;q=h}}
  if(!q)return say('系統図の四角は開閉器です。<b>赤が入、緑が切</b>。タップで入切できます。');if(grid.flt||van)return;skipIntro();
  if(q.id[0]==='c'){const k=+q.id[1];if(grid.c[k].bad)return say(SITES[k].name+'は修理前です。<b>復旧</b>を押すと作業車が向かいます。')}
  ctx={type:'manual'};grid.toggle(q.id);draw(true)};
$('ct').onclick=()=>{sel=sel%6+1;ui()};

/* --- 整定 --- */
const judge=()=>{if(S.kind==='ground')return S.sog?(S.dir?'GR付きPASが0.2秒で切り離します。変電所は0.5秒なので、先に切れます。':'方向性なし。構内ケーブルの長い<b>病院</b>は、よその地絡でも動くことがあります。'):'GR付きPASが無いので、地絡は変電所でしか切れません。';
  const r=ocr(shortI(SITES[sel].km).I,SITES[sel],S),o=r.t+SYS.cb;return SITES[sel].name+'は'+o.toFixed(2)+'秒で遮断。'+(o<.18?'変電所の0.2秒より先に切れます。':'変電所の0.2秒に<b>間に合いません</b>。')};
function ui(){
  document.querySelectorAll('#kind button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.kind));document.querySelectorAll('#curve button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.curve));
  const g=S.kind==='ground';$('curve').hidden=$('lv').hidden=$('inst').hidden=g;$('dir').hidden=!g;$('lever').value=S.lever;$('lvo').textContent=S.lever;
  const b=(i,on,t)=>{$(i).setAttribute('aria-pressed',on);$(i).textContent=t+(on?' 有':' 無')};b('inst',S.inst,'瞬時');b('sog',S.sog,g?'GR付きPAS':'SOG');b('dir',S.dir,'方向性');
  const lk=anyLock();$('next').textContent=van?'作業中です…':lk?'現場へ出動する':STEPS[step].l;$('auto').setAttribute('aria-pressed',auto);$('auto').textContent=auto?'停止':'自動';$('judge').innerHTML=judge();draw(true);
}
const setS=o=>{Object.assign(S,o);ui()};
$('kind').onclick=e=>{const v=e.target.dataset.v;if(v){setS({kind:v});say(v==='ground'?'<b>地絡</b>は、電線と大地がつながる事故。電流は小さく、明かりは暗くなりません。':'<b>短絡</b>は、電線どうしが直接つながる事故。大電流が流れ、街の電圧が下がります。')}};
$('curve').onclick=e=>{const v=e.target.dataset.v;if(v){setS({curve:v})}};
$('lever').oninput=e=>setS({lever:+e.target.value});
$('inst').onclick=()=>setS({inst:!S.inst});
$('sog').onclick=()=>{setS({sog:!S.sog});if(S.kind==='short')say('<b>SOG</b>は引込口の開閉器（PAS）の制御装置。短絡では開かずに待ち、停電してから開いて事故点を切り離します。')};
$('dir').onclick=()=>setS({dir:!S.dir});
$('snd').onclick=e=>{e.stopPropagation();const o=Snd.toggle();$('snd').textContent='音 '+(o?'入':'切');$('snd').setAttribute('aria-pressed',o)};

/* --- 案内役のボタン --- */
const STEPS=[
  {l:'工場に雷を落とす',s:{kind:'short',curve:'EI',lever:1,inst:true,sog:true},f:()=>hitSite(1)},
  {l:'瞬時要素を切って、病院に落とす',s:{kind:'short',curve:'EI',lever:10,inst:false,sog:true},f:()=>hitSite(2)},
  {l:'SOGも外して、学校に落とす',s:{kind:'short',curve:'VI',lever:10,inst:false,sog:false},f:()=>hitSite(5)},
  {l:'送電鉄塔に落とす',s:{kind:'short',curve:'EI',lever:1,inst:true,sog:true},f:()=>hitTower(0)},
  {l:'変電所に落とす',s:{},f:()=>hitSub()},
  {l:'地絡で、もらい動作を見る',s:{kind:'ground',sog:true,dir:false},f:()=>hitSite(1)},
  {l:'方向性を入れて、もう一度',s:{kind:'ground',sog:true,dir:true},f:()=>hitSite(1)}];
const broken=()=>[1,2,3,4,5,6].filter(k=>grid.c[k].bad||!grid.c[k].pas||!grid.c[k].vcb),anyLock=()=>grid.lock.some(l=>l.some(v=>v))||grid.cb.some(v=>!v);
function heal(){const keep=grid.set;if(anyLock()||grid.tie)grid.reset();for(const k of broken())Object.assign(grid.c[k],{bad:null,pas:true,vcb:true});grid.set=keep;grid.busy=false;grid.q=[];grid.solve()}
function next(){if(van||grid.busy)return;skipIntro();if(anyLock())return dispatch();heal();const s=STEPS[step];Object.assign(S,s.s);step=(step+1)%STEPS.length;ui();s.f()}
$('next').onclick=next;
$('auto').onclick=()=>{auto=!auto;ui();if(auto){if(!grid.busy&&!van)next()}else say('自動を止めました。好きな所をタップしてください。')};
$('fix').onclick=()=>{skipIntro();if(van){stopVan();heal();say('すべて元に戻しました。');ui();return}if(grid.flt)return;if(!broken().length&&!anyLock())return say('直す所はありません。雷を落としてみてください。');dispatch()};

/* --- 雷を落とす --- */
const blocked=()=>{if(van||grid.flt||(grid.busy&&ctx&&ctx.type!=='manual')||(fx&&fx.bk.value>.3)){say('いまの事故が片付くまで、少し待ってください。');return true}skipIntro();clearLater();return false};
const cast=(p,hit)=>{Snd.on&&setTimeout(()=>Snd.thunder(),130);if(fx)fx.strike(p,hit);else hit()};
function hitSite(k){
  if(blocked())return;const s=SITES[k],n=s.name,p=v3(CTR[k][0],TOPY[k],CTR[k][1]);sel=k;
  if(grid.c[k].bad){say(n+'は修理前です。<b>復旧</b>を押すと作業車が向かいます。');return}
  if(!grid.lit(k)){cast(p,()=>say(n+'には電気が来ていません。<b>短絡電流は流れません。</b>'));return}
  ctx={type:'cust',k,kind:S.kind};const c=CTR[k],m=[.42,.25,.13][s.s];fly({x:mixf(c[0],-14,m),y:2,z:mixf(c[1],1,m),az:s.f?20:16,el:s.f?17:20,d:31,ap:.18,fit:1},2.2,.35,'race');
  cast(p,()=>{grid.c[k].bad=S.kind;grid.begin({k,f:s.f,s:s.s,km:s.km,kind:S.kind})})}
function hitPole(h){if(blocked())return;const p=v3(h.x,3.75,h.z),i=h.f*3+h.s;if(!grid.sec[i]){cast(p,()=>say('この電線には電気が来ていません。'));return}
  ctx={type:'pole',f:h.f};fly({x:h.x,y:2.4,z:h.z,az:h.f?24:18,el:15,d:15,ap:.3},1.6,.3,'race');cast(p,()=>grid.begin({f:h.f,s:h.s,km:.25+(h.x+7)*.098,kind:'short',temp:true,p:[h.x,3.45,h.z]}))}
function hitTower(i){if(blocked())return;const t=TOWERS[i],p=v3(t.x,t.h*1.05,t.z);if(!grid.bus){cast(p,()=>say('送電線はいま止まっています。'));return}
  ctx={type:'line',i};fly(i?{x:t.x,y:6,z:t.z,az:24,el:6,d:24,ap:.2}:SHOT.tower,1.1,.1,'race');cast(p,()=>grid.strikeLine())}
function hitSub(){if(blocked())return;ctx={type:'sub'};fly(SHOT.sub,1.2,0,'race');
  cast(v3(-14.1,5.65,-5.6),()=>{const L=[];BAY.forEach(b=>PH.forEach(q=>L.push({p:[b+q,1.75,-4.75],n:1,r:.42,w:.05,l:1.6})));L.unshift({p:[-14.1,1.6,-4.7],n:0,r:.1,l:5});fx&&fx.setArc(L);U.ring.value.set(-14.1,-4.7,.3,2.4);U.dip.value=.7;wait(.55,()=>fx&&fx.setArc([]));
    say(grid.bus?'変電所に直撃。<b>避雷器が雷を大地へ逃がし、停電しませんでした。</b>赤茶のがいしが避雷器です。':'変電所に直撃。避雷器が雷を大地へ逃がしました。');wait(4.2,()=>finish())})}
function hitGround(x,z){if(blocked())return;ctx=null;cast(v3(x,.05,z),()=>say('地面に落ちました。設備は無事です。<b>建物・電柱・鉄塔・変電所</b>を狙ってみてください。'))}
function finish(){if(auto&&step===0&&!anyLock())auto=false;ui();if(auto&&!van)wait(4.2,()=>{if(auto&&!grid.busy)next()})}

/* --- 出来事ごとの説明と演出 --- */
const kA=I=>(I/1000).toFixed(1)+'kA';
grid.emit=(n,d)=>{
  if(n==='fault'){const F=d;F.wave=makeWave(F);if(!F.re&&(tab===0||tab===3)){show(1);autoTab=true}const nm=F.k?SITES[F.k].name:'';
    const p=F.k?(F.kind==='short'?CUB[F.k]:[TAPX[F.k]+.1,1.2,SITES[F.k].f?8.15:-9.65]):F.p;fx&&p&&fx.setArc([{p,n:F.kind==='short'?4:2,r:F.kind==='short'?.55:.3,w:.05,l:F.kind==='short'?3.4:1.2}]);
    if(F.re)say('<b>'+nm+'の区間で、また'+(F.kind==='short'?'短絡':'地絡')+'。</b>事故がまだ残っています。');
    else if(F.kind==='ground')say(nm+'で<b>地絡</b>。電流は約'+F.I+'Aと小さく、街の明かりは暗くなりません。');
    else say((F.k?nm:FN[F.f]+'配電線')+'で<b>短絡、'+kA(F.I)+'</b>。母線電圧は'+Math.round(F.dip*100)+'%に低下。'+F.slow+'倍スローで見ています。')}
  if(n==='cust'){fx&&fx.setArc([]);Snd.clunk(1);const nm=SITES[d.k].name,m=(d.extra||[]).map(k=>SITES[k].name);ctx&&(ctx.res='only');
    if(m.length)say('<b>'+m.join('・')+'まで停電。もらい動作です。</b>構内ケーブルが長いと、よその地絡でも自分の充電電流で0.2Aを超えます。');
    else if(d.kind==='ground')say('<b>'+nm+'だけの停電で済みました。</b>地絡継電器が0.2秒で働き、引込口のPASが開きました。変電所は0.5秒です。');
    else say('<b>'+nm+'だけの停電で済みました。</b>'+(d.by==='瞬時'?'瞬時要素が働き、':'')+d.open1.toFixed(2)+'秒で遮断。変電所の0.2秒より先でした。');
    if(d.kind==='short'){fly(cubShot(d.k),1.1,0,'race');wait(3.1,()=>fly(siteShot(d.k),1.8,0,'race'));wait(6,()=>fly(SHOT.town,2.6,0,'town'))}else{const k=m.length?2:d.k;fly(siteShot(k),1.4,0,'race');wait(4.6,()=>fly(SHOT.town,2.6,0,'town'))}}
  if(n==='feeder'){fx&&fx.setArc([]);Snd.clunk(1.4);const o=HOMES.slice(d.f*3,d.f*3+3).reduce((a,b)=>a+b),L=FN[d.f]+'配電線の約'+o.toLocaleString()+'軒が停電。';if(ctx)ctx.res='feeder';
    if(!d.re)say('<b>'+L+'</b>'+(d.k?(d.T1<d.open2?(Math.abs(d.open1-d.open2)<.02?'需要家もほぼ同時に遮断しましたが、間に合いませんでした。':'需要家の継電器も動きましたが、変電所のほうが先でした。'):'需要家の継電器が動く前に、変電所の遮断器が開きました。'):'電柱の事故は、変電所でしか切れません。'));else say('<b>再び遮断。</b>送電したばかりの区間に事故があると判定します。');
    fly(panelShot(d.f),.6,0,'race');wait(1.75,()=>{fly(SHOT.town,2.2,0,'town');if(autoTab&&tab===1)show(0);autoTab=false})}
  if(n==='pas')say(SITES[d.k].name+'の<b>PAS</b>（引込口の開閉器）が、停電の間に開いて事故点を切り離しました。1分後の再送電を待ちます。');
  if(n==='reclose'){Snd.clunk(.8);say(d.n>1?'<b>再々送電。</b>ロックした開閉器の手前まで、順に明かりが戻ります。':'<b>1分後、再送電。</b>7秒おきに、変電所に近い区間から明かりが戻ります。')}
  if(n==='sw')Snd.clunk(.35);
  if(n==='lock')say('事故区間の開閉器を<b>ロック</b>しました。'+(d.s?'もう一度、1分後に送電します。':'変電所のすぐ先の区間なので、変電所からは送れません。'));
  if(n==='tie'){Snd.clunk(.5);say('<b>隣の配電線から逆送電。</b>事故区間の先にも明かりが戻ります。')}
  if(n==='line'){const t=TOWERS[ctx&&ctx.i||0];fx&&fx.setArc([1,2,0].map(q=>({p:[t.p[q+(d.i?3:0)][0],t.p[q+(d.i?3:0)][1]+.3,t.p[q+(d.i?3:0)][2]],n:3,r:.8,w:.07,l:9})));if(tab===3||tab===1)show(0);say((d.i+1)+'号送電線に落雷。鉄塔のがいしを火花が飛び越えました。<b>66,000Vの事故です。</b>')}
  if(n==='dark'){fx&&fx.setArc([]);Snd.clunk(1.5);say('<b>約2,800軒、街が全部停電しました。</b>明かりが消えると、天の川が見えてきます。');wait(.5,()=>fly(SHOT.star,3.4,0,'race'))}
  if(n==='swap'){Snd.clunk(1.2);say('<b>'+(d.i+1)+'号線へ切り替えて、受電を再開。</b>7秒おきに、近い区間から順に戻ります。');fly(SHOT.town,3.2,0,'town')}
  if(n==='manual'){Snd.clunk(.8);const a=d.id[0],nm=a==='r'?(+d.id[1]+1)+'号線の受電遮断器':a==='f'?FN[+d.id[1]]+'配電線の遮断器':a==='s'?FN[+d.id[1]]+'配電線の開閉器':a==='t'?'連系開閉器':SITES[+d.id[1]].name+'の開閉器',o=grid.outage();
    say('<b>'+nm+'を'+(d.on?'入':'切')+'。</b>'+(o?'いま約'+o.toLocaleString()+'軒が停電しています。':'街全体に送電中です。'));if(!grid.bus)fly(SHOT.star,3,0,'race');else fly(SHOT.town,2,0,'town')}
  if(n==='isolated')say('<b>現場でPASを開き、事故点を切り離しました。</b>止まっていた区間に送電します。');
  if(n==='done'){if(van||!ctx)return ui();const c=ctx,dead=grid.sec.map((v,i)=>v?-1:i).filter(i=>i>=0);
    if(c.type==='cust'&&c.res==='feeder'){if(dead.length)say('<b>波及事故です。</b>'+SITES[c.k].name+'の区間、約'+dead.reduce((a,i)=>a+HOMES[i],0)+'軒が停電したまま。現場で切り離すまで戻りません。');else say('<b>'+SITES[c.k].name+'を残して復旧。</b>自動の再送電で戻ったので、法令上の供給支障事故にはあたりません。')}
    if(c.type==='pole')say('<b>全区間が復旧。</b>火花は停電で消えるので、再送電が成功しました。');if(c.type==='line')say('<b>街全体が復旧しました。</b>雷のあとも、街はもう片方の送電線で動いています。');
    if(c.type!=='manual')finish();else ui()}
  if(ready())draw(true)};

/* --- 作業車の出動 --- */
function stopVan(){van=false;clearLater();if(fx){fx.van.on=false;fx.van.path=[];Object.assign(fx.van,{x:-9.4,z:RB,a:Math.PI/2,done:null})}fly(SHOT.town,1.8,0,'town')}
function dispatch(){
  const L=broken().filter(k=>grid.c[k].bad);if(!L.length){heal();say('開いていた開閉器を戻しました。');return ui()}
  clearLater();van=true;ui();const lock=L.find(k=>{const s=SITES[k];return!grid.sec[grid.node(k)]}),k=lock||L[0],s=SITES[k],f=s.f?RB:RA;
  say('作業車が<b>'+s.name+'</b>へ向かいます。'+(lock?'停電した街で、動いているのは車の明かりだけです。':''));
  const go=()=>{if(!van)return;if(lock){grid.isolate(k);fly({x:TAPX[k],y:1.95,z:s.f?7.9:-9.3,az:s.f?101:79,el:5,d:5.4,ap:.4,key:.8},1.2,0,'race');wait(2.6,()=>fly(SHOT.town,2.4,0,'town'))}else{fly(cubShot(k),1.2,0,'race');say('現場に到着。<b>'+s.name+'</b>の壊れた機器を直しています。')}
    const fin=()=>{if(!van)return;if(grid.busy||grid.pending())return wait(.4,fin);fly(siteShot(k),1.6,0,'race');wait(1.2,()=>{grid.repair(k);Snd.clunk(.9);say('<b>修理が終わり、'+s.name+'に明かりが戻りました。</b>');wait(2.4,()=>{const r=broken().filter(q=>grid.c[q].bad);if(r.length){van=false;dispatch()}else{stopVan();heal();finish()}})})};wait(lock?6:3,fin)};
  if(fx){fx.van.on=true;fx.route(TAPX[k]-.6,f);fx.van.done=()=>wait(.7,go);cam.fl=null;cam.name='van'}else wait(1,go)}

/* --- 名札 --- */
const PARTS=[['引込鉄構',[-14.1,4.7,-5.6],'送電線を受け止める門形の鉄骨。山から来た66,000Vがここから構内へ入ります。',{x:-14.1,y:3.4,z:-5.6,az:30,el:10,d:9}],
  ['避雷器',[-17.4,1.9,-4.75],'雷の高い電圧が来た瞬間だけ電気を通し、大地へ逃がします。ふだんは電気を通しません。',{x:-16.4,y:1.3,z:-4.7,az:205,el:13,d:5}],
  ['断路器',[-10.8,1.75,-3.9],'電流を止めたあとに開き、切れている所を目で見て確かめるための開閉器です。',{x:-11.8,y:1.3,z:-3.9,az:97,el:16,d:5}],
  ['ガス遮断器',[-12.9,1.75,-2.6],'絶縁性の高いSF6ガスの中でアークを消し、事故の大電流を切ります。',{x:-11.8,y:.9,z:-2.6,az:125,el:15,d:4.6}],
  ['主変圧器',[-16.4,2.6,.2],'66,000Vを6,600Vに下げます。両脇の板は放熱器、上の筒は油の膨張を受けるコンサベータです。',{x:-16.4,y:1.4,z:.2,az:52,el:26,d:6.2}],
  ['配電線の遮断器',[-15.16,2.1,3.6],'A・B配電線の出口。白い筒は真空バルブで、事故のときは下の棒が落ちて電流を切ります。',{x:-14.04,y:.95,z:3.5,az:6,el:30,d:4.4}],
  ['制御室',[-19.7,2.4,1.7],'保護継電器が電流と電圧を見張る部屋。停電中も蓄電池で動き続けます。',{x:-19,y:1.2,z:2,az:48,el:18,d:7}]];
const tagBox=$('tags'),mk=(t,cls,f)=>{const b=document.createElement('button');b.className=cls;b.innerHTML='<span><i></i>'+t+'</span>';if(cls==='hit')b.setAttribute('aria-label',t+'に雷を落とす');b.onclick=e=>{e.stopPropagation();f()};tagBox.append(b);return b};
const TAG=[];for(let k=1;k<7;k++)TAG.push({k,p:[CTR[k][0],TOPY[k]+(k===1?1.4:.6),CTR[k][1]],b:mk(SITES[k].name,'hit',()=>hitSite(k))});
TAG.push({sub:1,p:[-18,4.6,2.4],b:mk('変電所','hit',()=>hitSub())},{tw:1,p:[-15,11.8,-14.6],b:mk('送電鉄塔','hit',()=>hitTower(0))});
PARTS.forEach(([t,p,h,q])=>TAG.push({part:1,p,b:mk(t,'part',()=>{if(grid.flt||van)return;clearLater();say('<b>'+t+'</b>　'+h);fly(Object.assign({ap:.45},q),1.3,0,'part')})}));
function tags(){
  const W=gfx.w,H=gfx.h,C=gfx.C,q=new V3(),near=cam.s.d*cam.zoom,F=grid.flt,sub=(cam.name==='sub'||cam.name==='part')&&!cam.fl,list=[];
  for(const t of TAG){let on;if(t.part)on=sub&&cam.name==='sub'&&!grid.busy;else on=!intro&&(F&&F.kind!=='line'&&cam.name==='race'?(t.k===F.k||t.sub):near>24&&!sub&&cam.name!=='van'&&cam.name!=='race');
    if(on){q.set(...t.p).project(C);on=q.z<1&&Math.abs(q.x)<1.02&&q.y>-1&&q.y<1}
    if(on&&!t.w){t.b.style.visibility='hidden';t.b.style.display='flex';t.w=t.b.offsetWidth}t.b.style.display=on?'flex':'none';if(!on)continue;t.b.style.visibility='';
    if(!t.part){const race=F&&F.kind!=='line'&&(t.sub||t.k===F.k),cls='hit'+(race?' race':(t.k?!grid.lit(t.k):!grid.bus)?' off':'');if(t.c!==cls){t.b.className=t.c=cls}
      if(race){const a=t.sub?F.T2:F.T1;t.b.style.setProperty('--p',a===Infinity?0:clamp((grid.t-F.t0)/a,0,1));t.b.style.setProperty('--c',t.sub?'#ff5a47':'#ffc46b')}}
    list.push([(1-q.y)/2*H-34,clamp((q.x+1)/2*W-t.w/2,3,W-t.w-3),t])}
  list.sort((a,b)=>b[0]-a[0]);const top=wide()?96:92;list.forEach((p,i)=>{let ok=false,g=9;while(!ok&&g--){ok=true;for(let j=0;j<i;j++){const o=list[j];if(p[1]<o[1]+o[2].w-8&&o[1]<p[1]+p[2].w-8&&Math.abs(o[0]-p[0])<25){p[0]=o[0]-25.5;ok=false}}}p[0]=Math.max(p[0],top);for(let j=0,m=0;j<i&&m<12;j++){const o=list[j];if(p[1]<o[1]+o[2].w-4&&o[1]<p[1]+p[2].w-4&&Math.abs(o[0]-p[0])<25){p[0]=o[0]+25.5;j=-1;m++}}if(p[0]>H-112)p[2].b.style.display='none';p[2].b.style.transform=`translate(${p[1]|0}px,${p[0]|0}px)`})}

/* --- 指の操作 --- */
const ptr=new Map();let moved=0,pinch=0;
const SBOX=[null,[-4.6,3.1,-17,-10.3,3.2],[6,13.4,-16.5,-10.3,5],[15.6,21.8,-16,-10.3,10],[-4.8,3.5,9.4,14.7,2.3],[5.7,13.7,9.4,15,4.2],[15.4,22,9,15,3.2]];
function tap(e){
  if(!ready())return;const b=stage.getBoundingClientRect(),rc=new THREE.Raycaster(),o=new V3();rc.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},gfx.C);const R=rc.ray,hits=[];
  const bx=(x0,x1,z0,z1,h,f)=>{if(R.intersectBox(new THREE.Box3(v3(x0,0,z0),v3(x1,h,z1)),o))hits.push([o.distanceTo(gfx.C.position),f])};
  for(let k=1;k<7;k++)bx(...SBOX[k],()=>hitSite(k));bx(-21.3,-7.7,-6.4,4.9,3,()=>hitSub());TOWERS.slice(0,4).forEach((t,i)=>bx(t.x-1.7,t.x+1.7,t.z-1.7,t.z+1.7,t.h,()=>hitTower(i)));
  hits.sort((a,b)=>a[0]-b[0]);
  const P=(y)=>R.intersectPlane(new THREE.Plane(v3(0,1,0),-y),o)?o.clone():null,a=P(3),near=a&&HV.map(h=>[Math.hypot(h.x-a.x,(h.z-a.z)*1.4),h]).sort((p,q)=>p[0]-q[0])[0];
  if(near&&near[0]<1.7&&Math.abs(near[1].z-a.z)<1&&!(hits[0]&&hits[0][0]<a.distanceTo(gfx.C.position)-3))return hitPole(near[1]);
  if(hits[0])return hits[0][1]();const g=P(0);if(!g||Math.hypot(g.x,g.z)>75)return say('空には落とせません。<b>建物・電柱・鉄塔・変電所</b>をタップしてください。');hitGround(g.x,g.z)}
stage.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1)moved=0;try{stage.setPointerCapture(e.pointerId)}catch(_){}});
stage.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p||!cam)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);
  if(ptr.size===1){if(moved>9){grab();cam.s.az-=dx*.28;cam.s.el=clamp(cam.s.el+dy*.2,2,84)}}
  else if(ptr.size===2){grab();const v=[...ptr.values()],d=Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]);if(pinch)cam.zoom=clamp(cam.zoom*pinch/Math.max(d,1),2.6/cam.s.d,110/cam.s.d);pinch=d;moved=99;const k=cam.s.d*cam.zoom*.0009,a=cam.s.az*Math.PI/180;cam.s.x=clamp(cam.s.x-(dx*Math.cos(a)+dy*Math.sin(a))*k,-45,30);cam.s.z=clamp(cam.s.z-(-dx*Math.sin(a)+dy*Math.cos(a))*k,-60,28)}
  ptr.set(e.pointerId,[e.clientX,e.clientY])});
const grab=()=>{skipIntro();if(cam.name!=='sub')cam.stop();else cam.fl=null;later=later.filter(l=>!l.cam);mark()};
const up=e=>{if(!ptr.delete(e.pointerId))return;pinch=0;if(e.type==='pointerup'&&moved<=9&&!ptr.size)tap(e)};stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('wheel',e=>{e.preventDefault();if(!cam)return;grab();cam.zoom=clamp(cam.zoom*(1+e.deltaY*.001),2.6/cam.s.d,110/cam.s.d)},{passive:false});
const mark=()=>document.querySelectorAll('#views [data-v]').forEach(b=>b.setAttribute('aria-pressed',!!cam&&cam.name===b.dataset.v));
document.querySelectorAll('#views [data-v]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(!cam||van)return;const v=b.dataset.v;intro=false;clearLater();fly(SHOT[v],v==='sub'?2.4:2,0,v);mark();
  if(!grid.busy)say(v==='sub'?'<b>配電用変電所。</b>名札をタップすると、近寄って機器を説明します。':v==='tower'?'<b>66,000Vの送電鉄塔。</b>右と左に1回線ずつ、3本の電線で運びます。':v==='top'?'真上から見た街。<b>北側がA配電線、南側がB配電線</b>の受け持ちです。':IDLE)});
const IDLE='好きな所をタップしてください。<b>そこに雷が落ちます。</b>';
function skipIntro(){if(!intro)return;intro=false;clearLater();if(cam&&cam.fl&&cam.fl.K){cam.fl=null;fly(SHOT.town,1.2,0,'town')}say(IDLE);mark()}

/* --- 毎フレーム --- */
const go=(a,b,r)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),r);
function sync(dt){
  const F=grid.flt;for(let i=0;i<6;i++)pw[i]=grid.sec[i]?Math.min(1,pw[i]+dt/1.15):0;for(let k=1;k<7;k++)pw[5+k]=grid.lit(k)&&pw[grid.node(k)]>.45?Math.min(1,pw[5+k]+dt/.6):0;pw[12]=grid.bus?Math.min(1,pw[12]+dt/.5):0;
  U.dip.value=go(U.dip.value,F?F.dip:1,dt*(F?9:4));const b=brTarget();for(let i=0;i<b.length;i++)br[i]=go(br[i],b[i],dt*9);
  const wl=U.wl.value,wh=U.wh.value;for(let i=0;i<6;i++){wl[i]=+grid.sec[i];wl[6+i]=+grid.sec[SITES[i+1].f*3+SITES[i+1].s]}wl[12]=+grid.line[0];wl[13]=+grid.line[1];wl[14]=+grid.bus;wl[15]=0;
  const h=Array(16).fill(0);if(F){if(F.kind==='line')h[12+F.line]=1;else{const a=F.kind==='short'?1:.28;for(let j=0;j<=F.s;j++)h[F.f*3+j]=a;if(F.k)h[5+F.k]=a;h[grid.rx[0]?12:13]=a*.3;h[14]=a*.4}}for(let i=0;i<16;i++)wh[i]=go(wh[i],h[i],dt*7);
  let live=0;for(let i=0;i<6;i++)live+=pw[i]*HOMES[i]/2800;U.glow.value+=(live*U.dip.value-U.glow.value)*Math.min(1,dt*6);const dark=1-live;tDark=dark>.05?tDark+dt:0;
  const c=dark>.95?1:dark*.30;U.clear.value+=(c-U.clear.value)*Math.min(1,dt*(c>U.clear.value?.75:1.3));U.rain.value=1-U.clear.value*.92;U.torch.value=go(U.torch.value,tDark>1.6?1:0,dt*.8);
  U.gen.value=go(U.gen.value,!grid.lit(2)&&tH>1.7?1:0,dt*1.4);tH=grid.lit(2)?0:tH+dt;if(gfx)gfx.expo=1.22+.75*U.clear.value;
  const o=grid.outage();if(shown!==o){shown=Math.abs(o-shown)<3?o:Math.round(shown+(o-shown)*Math.min(1,dt*9));$('outn').textContent=shown.toLocaleString()+'軒';$('out').className=shown?'on':''}
  rt=grid.last?grid.t-grid.last.t0:-1;if(grid.last&&grid.last.wave&&rt>grid.last.wave.t1)rt=-1;else if(!grid.last)rt=-1;
  // 時計
  const ck=grid.busy&&ctx&&ctx.type!=='manual'&&!van,e=$('clock');if(ck){if(!t0c)t0c={v:F?F.t0:grid.t};const s=grid.t-t0c.v;e.textContent=(s<3?s.toFixed(3)+'秒':s<60?s.toFixed(0)+'秒':(s/60|0)+'分'+String(s%60|0).padStart(2,'0')+'秒')+(grid.rate<.9?'　スロー':grid.rate>1.6?'　早送り':'')}else t0c=null;e.classList.toggle('on',!!ck)}
let tH=0,t0c=null,qa=[],qn=0,lastV='';
function tick(dt){
  T+=dt;const L=later;later=[];for(const l of L)T>=l.t?l.f():later.push(l);
  grid.step(dt);sync(dt);
  if(ready()){fx.update(dt,i=>pw[i]>.5);
    if(cam.name==='van'&&fx.van.on){const v=fx.van,s=cam.s,k=Math.min(1,dt*3.2);s.x+=(v.X-s.x)*k;s.z+=(v.Z-s.z)*k;s.y+=(.7-s.y)*k;s.d=Math.exp(mixf(Math.log(s.d),Math.log(5.4),k*.8));const w=v.a*180/Math.PI+180+9,da=(((w-s.az+180)%360)+360)%360-180;s.az+=da*Math.min(1,dt*2);s.el+=(9-s.el)*k;s.ap+=(.42-s.ap)*k;cam.zoom=1}
    cam.shake=fx.shake;cam.update(dt);if(cam.name!==lastV){lastV=cam.name;mark()}if(!window.__stop||window.__draw)gfx.render();tags();
    Snd.update(clamp(1-(gfx.C.position.distanceTo(v3(-14,1,0))-6)/30,0,1),grid.bus,U.glow.value,U.gen.value*clamp(1-gfx.C.position.distanceTo(v3(6.5,1,-13))/50,0,1),fx.arcs.length?1:0)}
  draw()}
function adapt(ms){if(ms>200||document.hidden)return;qa.push(ms);if(qa.length<45)return;const m=qa.sort((a,b)=>a-b)[22];qa=[];if(m>23&&qn<5){qn++;if(qn===3)gfx.dof=0;gfx.q=Math.max(.45,gfx.q*(m>40?.7:.84));gfx.resize()}}
let last=0,seen=true;if('IntersectionObserver'in window)new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting}).observe(stage);
/* 120Hzの端末でも60コマに抑えて発熱を防ぐ */
const loop=t=>{const ms=t-last;if((ms<14||!seen)&&!window.__stop){if(!seen)last=t;requestAnimationFrame(loop);return}last=t;if(started&&gfx)adapt(ms);tick(Math.min(.05,ms/1000||.016));started=true;if(!window.__stop)requestAnimationFrame(loop)};
function boot(d){
  if(d&&d.S){Object.assign(S,d.S);step=(d.step|0)%STEPS.length;sel=d.sel||1}
  show(0);ui();
  try{gfx=new Gfx(stage);buildScene(gfx);fx=new Fx(gfx);cam=new Cam(gfx);gfx.resize();const ro=new ResizeObserver(()=>{gfx.resize();cam.refit();if(started){cam.update(0);gfx.render()}});ro.observe(stage)}catch(e){gfx=fx=cam=null;console.error(e)}
  $('load').remove();draw(true);mark();
  if(!cam){intro=false;say('この端末では立体表示を開始できませんでした。下の<b>系統図と波形</b>は動きます。');started=true;requestAnimationFrame(loop);return}
  for(let i=0;i<50;i++)fx.update(.04,()=>true);
  if(calm||(d&&d.S)){intro=false;cam.cut(SHOT.town);say(IDLE)}
  else{cam.path([{x:-23,y:9.5,z:-34,az:204,el:4,d:15,ap:.3},{x:-17.5,y:6.5,z:-17,az:188,el:12,d:14,ap:.3},{x:-14.6,y:2.4,z:-4.6,az:148,el:17,d:12.5,ap:.36},{x:-13.6,y:1.6,z:-.4,az:84,el:16,d:12.5,ap:.36},{x:-13,y:1.6,z:.6,az:34,el:15,d:17,ap:.3},SHOT.town],10.5);
    say('山から来た<b>66,000V</b>が、鉄塔を渡ってきます。');wait(3.3,()=>say('<b>変電所。</b>主変圧器で6,600Vに下げ、2本の配電線に分けます。'));wait(7.4,()=>say('街の約2,800軒へ。<b>ここに、雷を落とします。</b>'));wait(10.6,()=>{intro=false;cam.name='town';say(IDLE);mark()})}
  requestAnimationFrame(loop)}
const start=d=>requestAnimationFrame(()=>setTimeout(()=>boot(d),30));
start();
if(window.__stop)window.__app={tick,grid,get cam(){return cam},get gfx(){return gfx},get fx(){return fx},hitSite,hitTower,hitSub,hitPole,next,dispatch,show,setS,HV,get van(){return van},say:()=>$('msgt').textContent,render:()=>gfx.render(),later:()=>later.length};
}

})();
