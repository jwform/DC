/* STORY · 스마트 바구니 디스플레이 — 하나의 매장 장면이 스크롤로 이어지는 3D 스토리
   window.Story(canvas, hudEl, {glbVar, glbScript}) → { setBeat(i,f), resize(), setVisible(b), ready:Promise }
   beat: 0 INTRO · 1 사람으로 가득 · 2 한글 간판 · 3 직원에게 닿지 않음 · 4 CONCEPT · 5 다이얼 · 6 아이콘 · 7 호출 · 8 제품 */
(function(){
var T=window.THREE,P=window.POST;
var LIME=0xc5ff35,VIO=0x7628f5;
function rnd(a,b){return a+Math.random()*(b-a)}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function ease(k,dt){return 1-Math.exp(-k*dt)}
function angDiff(a,b){return ((a-b+Math.PI*3)%(Math.PI*2))-Math.PI}

window.Story=function(canvas,hud,opt){
opt=opt||{};
var R=new T.WebGLRenderer({canvas:canvas,antialias:false,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.92;R.outputColorSpace=T.SRGBColorSpace;
var S=new T.Scene();S.background=new T.Color('#0c0720');S.fog=new T.FogExp2('#261046',.022);
var pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new window.RoomEnvironment(),0.04).texture;S.environmentIntensity=.18;
var cam=new T.PerspectiveCamera(50,1,.05,90);
var comp=new P.EffectComposer(R),rp=new P.RenderPass(S,cam),bl=new P.UnrealBloomPass(new T.Vector2(512,512),.5,.55,.82),op=new P.OutputPass();
comp.addPass(rp);comp.addPass(bl);comp.addPass(op);

function M(c,o){o=o||{};return new T.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:0},o))}
function E(c,i){return new T.MeshStandardMaterial({color:0x000000,emissive:c,emissiveIntensity:i||1.6,toneMapped:false})}

/* ---------- 조명 ---------- */
S.add(new T.HemisphereLight(0xc9a6ff,0x4a2070,.95));
var key=new T.DirectionalLight(0xcdbfff,.35);key.position.set(-6,14,8);S.add(key);
function plight(c,i,d,x,y,z){var l=new T.PointLight(c,i,d,1.7);l.position.set(x,y,z);S.add(l);return l}
plight(0xb06fff,30,22,-8,5,-4);plight(0xb06fff,30,22,8,5,-4);plight(0xefe6ff,18,18,0,5.5,4);plight(0x9a45f0,22,20,0,4,-8);
var lightT=plight(LIME,4,5,0,2.6,0),lightS=plight(0x8fe05a,3,4,0,2.6,0);

/* ---------- 바닥/벽 ---------- */
function floorTex(){var c=document.createElement('canvas');c.width=c.height=1024;var g=c.getContext('2d');g.fillStyle='#4d2b83';g.fillRect(0,0,1024,1024);var gr=g.createLinearGradient(0,0,1024,1024);gr.addColorStop(0,'rgba(255,255,255,.07)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,1024,1024);
 for(var i=0;i<2200;i++){g.fillStyle='rgba(255,255,255,'+(Math.random()*.035)+')';g.fillRect(Math.random()*1024,Math.random()*1024,2,2)}
 g.strokeStyle='rgba(215,198,255,.34)';g.lineWidth=3;g.strokeRect(1,1,1022,1022);
 var t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(6,5);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
var floor=new T.Mesh(new T.PlaneGeometry(36,28),M('#ffffff',{map:floorTex(),roughness:.16,metalness:.45,envMapIntensity:.8}));floor.rotation.x=-Math.PI/2;S.add(floor);
var wallM=M('#55308f',{roughness:.85});
[[0,3.5,-10,36,7,.5],[-16,3.5,0,.5,7,28],[16,3.5,0,.5,7,28]].forEach(function(w){var m=new T.Mesh(new T.BoxGeometry(w[3],w[4],w[5]),wallM);m.position.set(w[0],w[1],w[2]);S.add(m)});
/* 천장 조명 띠 */
var ceilG=new T.Group();S.add(ceilG);for(var i=-3;i<=3;i++){var st=new T.Mesh(new T.BoxGeometry(.18,.05,26),E(0xcdbfff,.7));st.position.set(i*4.2,6.2,0);ceilG.add(st)}
var ceil=new T.Mesh(new T.PlaneGeometry(36,28),M('#150b30',{roughness:1}));ceil.rotation.x=Math.PI/2;ceil.position.y=6.4;ceilG.add(ceil);

/* ---------- 진열대 (실제 드럭스토어 매대: 하부장 · 라이트 선반 · 가격표 레일 · 다양한 포장 · 프로모션 라이트박스) ---------- */
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var R7=rng(7);
var PALS=[['#ffffff','#b79cff'],['#f3eeff','#8f6cf0'],['#efe6ff','#d1b8ff'],['#e4eaff','#7a8cf0'],['#ffffff','#c5ff35'],['#dcd0ff','#7b57e6'],['#ffffff','#9d7cff'],['#f3eeff','#c5ff35']];
var TAGC=['#c5ff35','#ffffff','#c9b6ff','#9d7cff'];
function G0(geo,y){geo.translate(0,y,0);return geo}
var PG={
 carton:G0(new T.BoxGeometry(.15,.3,.075),.15), cartonL:G0(new T.BoxGeometry(.1,.07,.008),0).translate(0,.17,.041),
 bottle:G0(new T.CylinderGeometry(.048,.052,.26,14),.13), bottleCap:G0(new T.CylinderGeometry(.034,.034,.05,12),.285), bottleL:new T.BoxGeometry(.065,.09,.006).translate(0,.12,.05),
 tall:G0(new T.CylinderGeometry(.04,.04,.31,14),.155), tallCap:G0(new T.CylinderGeometry(.028,.028,.045,12),.333),
 pump:G0(new T.CylinderGeometry(.052,.052,.22,16),.11), pumpStem:G0(new T.CylinderGeometry(.011,.011,.07,8),.255), pumpHead:new T.BoxGeometry(.08,.026,.03).translate(.02,.295,0),
 tube:G0(new T.CylinderGeometry(.05,.032,.22,14),.11), tubeCap:G0(new T.CylinderGeometry(.031,.031,.04,12),-.0),
 jar:G0(new T.CylinderGeometry(.09,.09,.1,20),.05), jarLid:G0(new T.CylinderGeometry(.093,.093,.035,20),.117),
 tag:new T.BoxGeometry(.12,.036,.012)};
PG.tubeCap.translate(0,.02,0);
var LITM=new T.MeshStandardMaterial({color:0xffffff,roughness:.36,metalness:.04});
LITM.onBeforeCompile=function(sh){sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb*0.4;')};
LITM.customProgramCacheKey=function(){return 'litm1'};
function Builder(){this.it={}}
Builder.prototype.add=function(k,x,y,z,col,sy){(this.it[k]=this.it[k]||[]).push([x,y,z,col,sy||1])};
Builder.prototype.prod=function(type,x,y,z,pal,sy){var b=this;
 if(type==='carton'){b.add('carton',x,y,z,pal[0],sy);b.add('cartonL',x,y,z,pal[1],sy)}
 else if(type==='bottle'){b.add('bottle',x,y,z,pal[0],sy);b.add('bottleCap',x,y,z,pal[1],sy);b.add('bottleL',x,y,z,pal[1],sy)}
 else if(type==='tall'){b.add('tall',x,y,z,pal[0],sy);b.add('tallCap',x,y,z,pal[1],sy)}
 else if(type==='pump'){b.add('pump',x,y,z,pal[0],sy);b.add('pumpStem',x,y,z,pal[1],sy);b.add('pumpHead',x,y,z,pal[1],sy)}
 else if(type==='tube'){b.add('tube',x,y,z,pal[0],sy);b.add('tubeCap',x,y,z,pal[1],sy)}
 else{b.add('jar',x,y,z,pal[0],sy);b.add('jarLid',x,y,z,pal[1],sy)}};
Builder.prototype.build=function(){var g=new T.Group(),c=new T.Color(),d=new T.Object3D();
 for(var k in this.it){var arr=this.it[k],im=new T.InstancedMesh(PG[k],LITM,arr.length);
  for(var i=0;i<arr.length;i++){var a=arr[i];d.position.set(a[0],a[1],a[2]);d.scale.set(1,a[4],1);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,c.set(a[3]))}
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;g.add(im)}
 return g};
/* 프로모션 라이트박스 (글자 없는 추상 포스터) */
var POST=[];
function posterTex(k){var c=document.createElement('canvas');c.width=512;c.height=170;var g=c.getContext('2d');
 var gr=g.createLinearGradient(0,0,512,170);gr.addColorStop(0,['#8e68f2','#b7a0ff','#7b57e6','#c9b6ff'][k%4]);gr.addColorStop(1,['#d9ccff','#8f6cf0','#e3d9ff','#7b57e6'][k%4]);g.fillStyle=gr;g.fillRect(0,0,512,170);
 g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(120+k*60,95,92,0,7);g.fill();g.beginPath();g.arc(400-k*40,40,60,0,7);g.fill();
 function bot(x,h,w){g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.roundRect?g.roundRect(x,170-h-18,w,h,w*.28):g.rect(x,170-h-18,w,h);g.fill();g.fillStyle='#c5ff35';g.fillRect(x+w*.12,170-h*.55-18,w*.76,h*.2);g.fillStyle='rgba(255,255,255,.95)';g.fillRect(x+w*.3,170-h-18-14,w*.4,14)}
 bot(250+k*8,92,46);bot(310+k*8,120,50);bot(376+k*8,78,42);
 g.fillStyle='#c5ff35';g.fillRect(0,160,512,10);
 var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
for(var pi=0;pi<4;pi++)POST.push(new T.MeshBasicMaterial({map:posterTex(pi),toneMapped:false}));
function shelf(x,z,w,ry,LO){var g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry||0;
 var H=LO||3.7,bays=Math.max(1,Math.round(w/1.55)),bw=w/bays,B=new Builder(),R=rng(Math.floor(x*13+z*7+w*3));
 /* 뒷판(은은히 빛나는 라일락) + 기둥 */
 var back=new T.Mesh(new T.BoxGeometry(w,H,.06),new T.MeshStandardMaterial({color:'#2b2056',emissive:'#7a56e6',emissiveIntensity:.42,roughness:.5}));back.position.set(0,H/2,-.33);g.add(back);
 var post=new T.MeshStandardMaterial({color:'#201748',roughness:.35,metalness:.55});
 for(var i=0;i<=bays;i++){var p=new T.Mesh(new T.BoxGeometry(.045,H,.52),post);p.position.set(-w/2+i*bw,H/2,-.08);g.add(p)}
 /* 하부장 + 라임 킥 라인 */
 var cab=new T.Mesh(new T.BoxGeometry(w,LO?.42:.78,.62),new T.MeshStandardMaterial({color:'#2d2358',roughness:.3,metalness:.35}));cab.position.set(0,LO?.21:.39,-.02);g.add(cab);
 var kick=new T.Mesh(new T.BoxGeometry(w,.04,.04),E(LIME,1.4));kick.position.set(0,.06,.3);g.add(kick);
 var seam=new T.MeshStandardMaterial({color:'#4d3f8c',roughness:.6});
 for(var j=0;j<=bays;j++){var sm=new T.Mesh(new T.BoxGeometry(.012,LO?.34:.7,.012),seam);sm.position.set(-w/2+j*bw,LO?.22:.4,.3);g.add(sm)}
 /* 선반 4단: 흰 보드 + 아래 LED + 앞 가격표 레일 */
 var board=new T.MeshStandardMaterial({color:'#e0d6ff',emissive:'#a98cff',emissiveIntensity:.6,roughness:.35});
 var rows=LO?[.56,.96,1.36]:[.92,1.54,2.16,2.78],TY=LO?[['jar','tube','pump'],['pump','bottle','tube'],['carton','bottle','carton']]:[['jar','tube','pump'],['pump','bottle','tube'],['carton','bottle','carton'],['carton','tall','carton']];
 rows.forEach(function(y,r){
  var bd=new T.Mesh(new T.BoxGeometry(w-.05,.03,.54),board);bd.position.set(0,y,-.07);g.add(bd);
  var led=new T.Mesh(new T.BoxGeometry(w-.1,.012,.42),E(0xf1ebff,1.3));led.position.set(0,y-.03,-.07);g.add(led);
  var rail=new T.Mesh(new T.BoxGeometry(w-.05,.045,.02),new T.MeshStandardMaterial({color:'#cfc3f5',roughness:.3}));rail.position.set(0,y+.012,.205);g.add(rail);
  /* 같은 브랜드 묶음(4~7칸)을 같은 간격으로 */
  var n=Math.floor((w-.3)/.17),k=0;
  while(k<n){var run=4+Math.floor(R()*4),pal=PALS[Math.floor(R()*PALS.length)],ty=TY[r][Math.floor(R()*3)];
   for(var q=0;q<run&&k<n;q++,k++){var px=-(n-1)*.085+k*.17;
    B.prod(ty,px,y+.015,.03,pal,1);
    if(ty==='carton'||ty==='tall'||ty==='tube')B.prod(ty,px,y+.015,-.14,pal,1.1);
    if(q%2===0)B.add('tag',px+.0,y+.012,.218,TAGC[Math.floor(R()*TAGC.length)],1)}
   k+=0}
 });
 /* 맨 위: 프로모션 라이트박스 + 상단 조명 */
 for(var b2=0;b2<(LO?0:bays);b2++){var pm=new T.Mesh(new T.PlaneGeometry(bw-.1,.46),POST[(b2+Math.floor(Math.abs(x)))%4]);pm.position.set(-w/2+(b2+.5)*bw,3.45,-.29);g.add(pm)}
 var cove=new T.Mesh(new T.BoxGeometry(w,.06,.5),E(LO?LIME:0xf4efff,LO?1.1:1.4));cove.position.set(0,H,-.06);g.add(cove);
 g.add(B.build());S.add(g);return g}
for(var i=0;i<5;i++)shelf(-12.8+i*6.4,-9.5,6.2,0);
shelf(-15.2,0,14,Math.PI/2);shelf(15.2,0,14,-Math.PI/2);
var ISL=[[4.6,-3.2],[-6.8,-3.6],[7.8,3.2]];
/* ---------- 올리브영 스타일 요소: 중앙 통로 석재 · 후면 LED 띠 · 포스터 스탠드 ---------- */
(function(){
 var at=floorTex();at.repeat.set(3,3.2);var aisle=new T.Mesh(new T.PlaneGeometry(10.5,19),M('#a58be6',{map:at,roughness:.14,metalness:.5}));aisle.rotation.x=-Math.PI/2;aisle.position.set(0,.006,-.2);S.add(aisle);
 var c=document.createElement('canvas');c.width=2048;c.height=128;var g=c.getContext('2d');g.fillStyle='#b8ff3a';g.fillRect(0,0,2048,128);
 g.fillStyle='rgba(20,60,0,.28)';for(var i=0;i<64;i++){g.beginPath();g.arc(16+i*32,64,5,0,7);g.fill()}
 g.fillStyle='rgba(255,255,255,.55)';g.fillRect(0,6,2048,5);
 var bt=new T.CanvasTexture(c);bt.colorSpace=T.SRGBColorSpace;
 var band=new T.Mesh(new T.PlaneGeometry(31,.42),new T.MeshBasicMaterial({map:bt,toneMapped:false,color:0xb8b8b8}));band.position.set(0,5.25,-9.72);S.add(band);
 var bandL=plight(0xc5ff35,5,9,0,5,-8.6);
 function stand(x,z,ry,pi){var g2=new T.Group();g2.position.set(x,0,z);g2.rotation.y=ry;
  var base=new T.Mesh(new T.BoxGeometry(.95,.05,.34),M('#e9e4fb',{roughness:.4}));base.position.y=.025;g2.add(base);
  var body=new T.Mesh(new T.BoxGeometry(.9,1.9,.1),M('#f4f1ff',{roughness:.35}));body.position.y=1.0;g2.add(body);
  var tp=new T.Mesh(new T.BoxGeometry(.9,.06,.12),E(0xc5ff35,1.2));tp.position.y=1.97;g2.add(tp);
  [1,-1].forEach(function(sd){var pm=new T.Mesh(new T.PlaneGeometry(.78,1.55),POST[(pi+(sd>0?0:1))%4]);pm.position.set(0,1.02,sd*.052);if(sd<0)pm.rotation.y=Math.PI;g2.add(pm)});
  S.add(g2)}
 stand(-12.4,4.6,Math.PI/2-.2,2);stand(12.4,-5.4,-Math.PI/2+.2,3);stand(-9.5,-6.2,.1,1);
})();

function island(x,z){var g=new T.Group();g.position.set(x,0,z);var B=new Builder(),R=rng(Math.floor(x*17+z*5));
 function oval(rad,h,y,col,met){var m=new T.Mesh(new T.CylinderGeometry(1,1,h,64),new T.MeshStandardMaterial({color:col,roughness:.3,metalness:met||.1}));m.scale.set(1.75*rad,1,.82*rad);m.position.y=y;g.add(m);return m}
 function ring(rad,y,col,em,t){var r=new T.Mesh(new T.TorusGeometry(1,t||.03,10,80),E(col,em));r.rotation.x=Math.PI/2;r.scale.set(1.75*rad,.82*rad,1);r.position.y=y;g.add(r)}
 oval(1,.5,.25,'#f1edfb');oval(.72,.46,.73,'#e4dcf8');
 ring(1,.51,LIME,1.3,.035);ring(.72,.97,LIME,1.1,.028);ring(1,.04,0x9d7cff,1.1,.03);
 function loop(n,rx,rz,y,types,off){for(var i=0;i<n;i++){var a=i/n*Math.PI*2+(off||0);B.prod(types[i%types.length],Math.cos(a)*rx,y,Math.sin(a)*rz,PALS[(i*3+Math.floor(R()*3))%PALS.length],1)}}
 loop(15,1.48,.6,.52,['pump','bottle','carton','jar'],0);
 loop(9,1.0,.4,.97,['carton','tall','pump'],.3);
 /* 중앙 기둥 + 작은 라이트박스 */
 var col=new T.Mesh(new T.CylinderGeometry(.07,.07,1.1,14),new T.MeshStandardMaterial({color:'#d3cbe8',metalness:.4,roughness:.4}));col.position.y=1.5;g.add(col);
 var hb=new T.Mesh(new T.BoxGeometry(.9,.42,.05),new T.MeshStandardMaterial({color:'#ffffff',emissive:'#cdbfff',emissiveIntensity:.5}));hb.position.y=2.2;g.add(hb);
 var hp=new T.Mesh(new T.PlaneGeometry(.84,.36),POST[Math.floor(Math.abs(x))%4]);hp.position.set(0,2.2,.03);g.add(hp);var hp2=hp.clone();hp2.position.z=-.03;hp2.rotation.y=Math.PI;g.add(hp2);
 g.add(B.build());g.userData.keep=[col,hb,hp,hp2];S.add(g);ISG.push(g)}
var ISG=[];
ISL.forEach(function(p){shelf(p[0],p[1]+.34,3.6,0,1.62);shelf(p[0],p[1]-.34,3.6,Math.PI,1.62)});

/* ---------- 간판 (한글 → 아이콘) ---------- */
var SIGN=[['스킨케어','skin',-9.6],['메이크업','make',-3.2],['헤어케어','hair',3.2],['향수','perf',9.6]];
var ICON={
 skin:['M24 5C24 5 10 20 10 30a14 14 0 0 0 28 0C38 20 24 5 24 5Z','M17 31a7 7 0 0 0 7 7'],
 make:['M15 42V29a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v13Z','M18 27V19h12v8','M18 19V13L30 7V19'],
 hair:['M18 10h12a8 8 0 0 1 0 16H18a8 8 0 0 1 0-16Z','M10 14H5v8h5','M21 26l-2 15h8l2-15'],
 perf:['M19 7h10v6H19Z','M21 13v5M27 13v5','M13 18h22a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V21a3 3 0 0 1 3-3Z','M19 26h10v8H19Z']};
function icon(g,k,cx,cy,s){g.save();g.translate(cx,cy);g.scale(s,s);g.translate(-24,-24);g.strokeStyle='#fff';g.lineWidth=2.4;g.lineCap=g.lineJoin='round';
 (ICON[k]||[]).forEach(function(d){g.stroke(new Path2D(d))});g.restore()}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function alien(g,seed,cx,cy,n,size){var R=rng(seed),gap=size*1.14,x0=cx-(n-1)*gap/2,st=size*.36;
 g.save();g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=size*.085;g.lineCap=g.lineJoin='round';
 for(var k=0;k<n;k++){var x=x0+k*gap,ci=Math.floor(R()*3),cj=Math.floor(R()*3),m=3+Math.floor(R()*3);
  g.beginPath();g.moveTo(x+(ci-1)*st,cy+(cj-1)*st);
  for(var q=0;q<m;q++){var ni,nj;do{ni=Math.floor(R()*3);nj=Math.floor(R()*3)}while(ni===ci&&nj===cj);ci=ni;cj=nj;g.lineTo(x+(ci-1)*st,cy+(cj-1)*st)}
  g.stroke();
  var r=R();if(r<.45){g.beginPath();g.arc(x+(Math.floor(R()*3)-1)*st,cy-st*1.5,size*.065,0,7);g.fill()}
  else if(r<.75){g.beginPath();g.arc(x,cy+st*1.55,size*.07,0,7);g.stroke()}}
 g.restore()}
function signTex(i,mode){var c=document.createElement('canvas');c.width=768;c.height=240;var g=c.getContext('2d');
 var gr=g.createLinearGradient(0,0,0,240);gr.addColorStop(0,'#7a52e0');gr.addColorStop(1,'#43299a');
 g.fillStyle=gr;rr(g,6,6,756,206,34);g.fill();g.strokeStyle='rgba(225,210,255,.55)';g.lineWidth=4;g.stroke();
 g.fillStyle='#c5ff35';rr(g,40,196,688,16,8);g.fill();
 g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
 if(mode==='icon'){icon(g,SIGN[i][1],180,100,3.3);g.font='800 70px "Pretendard","Noto Sans KR",sans-serif';g.fillText(SIGN[i][0],500,104)}
 else{if(mode==='bad'){g.fillStyle='#ff4d5e';rr(g,92,38,584,136,28);g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.setLineDash([16,10]);rr(g,92,38,584,136,28);g.stroke();g.setLineDash([]);alien(g,31+i*17,384,106,5,92)}else{g.font='900 112px "Pretendard","Noto Sans KR","Malgun Gothic",sans-serif';g.fillText(SIGN[i][0],384,104)}}
 var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
var signs=SIGN.map(function(s,i){var m=new T.Mesh(new T.PlaneGeometry(3.8,1.19),new T.MeshBasicMaterial({map:signTex(i,'ko'),toneMapped:false}));
 m.position.set(s[2],4.4,-8.7);S.add(m);
 var h1=new T.Mesh(new T.CylinderGeometry(.02,.02,2,6),M('#6a5a95'));h1.position.set(s[2]-1.5,5.4,-8.7);S.add(h1);var h2=h1.clone();h2.position.x=s[2]+1.5;S.add(h2);return m});
function setSigns(mode){signs.forEach(function(m,i){m.material.map=signTex(i,mode);m.material.needsUpdate=true})}

/* ---------- 사람 ---------- */
var CAP=T.CapsuleGeometry,GEO={};
function G(k,f){return GEO[k]||(GEO[k]=f())}
var SKIN=['#f0cfb4','#e3b996','#d9a784','#f2d6bf'],HAIR=['#17110e','#2a1a12','#3a2418','#0e0e12'],TOPS=['#6b5aa6','#c9c2e6','#4a4472','#8f86b8','#5b6aa0','#a99ccf','#7a7298','#9b84d6'],BOTS=['#1b1730','#26233f','#322d52','#141222','#3d3560'];
var SHT=null;
function shadowTex(){if(SHT)return SHT;var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return SHT=new T.CanvasTexture(c)}
var SHM=null;
function human(o){
 var g=new T.Group(),hs=o.h||1,legs=[],arms=[],em=o.glow==null?.2:o.glow;
 function mat(c,e){return new T.MeshStandardMaterial({color:c,roughness:.5,metalness:0,emissive:c,emissiveIntensity:e==null?em:e,toneMapped:false})}
 var top=o.top,bot=o.bottom||new T.Color(top).multiplyScalar(.45),mT=mat(top,em),mB=mat(bot,em*.85),mH=mat(o.head||'#efe8ff',em*.9);
 for(var s=-1;s<=1;s+=2){var l=new T.Group();l.position.set(s*.09,.9*hs,0);
  var lm=new T.Mesh(G('leg'+hs,function(){return new CAP(.058,.64*hs,6,14)}),mB);lm.position.y=-.43*hs;l.add(lm);g.add(l);legs.push(l)}
 var tor=new T.Mesh(G('tor'+hs,function(){return new CAP(.15,.36*hs,6,16)}),mT);tor.position.y=1.17*hs;tor.scale.z=.72;g.add(tor);
 var sh=new T.Mesh(G('sho',function(){return new CAP(.062,.2,6,12)}),mT);sh.rotation.z=Math.PI/2;sh.position.y=1.4*hs;sh.scale.z=.8;g.add(sh);
 for(var s2=-1;s2<=1;s2+=2){var a=new T.Group();a.position.set(s2*.228,1.4*hs,0);
  var am=new T.Mesh(G('arm'+hs,function(){return new CAP(.045,.48*hs,6,12)}),mT);am.position.y=-.29*hs;a.add(am);g.add(a);arms.push(a)}
 var head=new T.Mesh(G('head',function(){return new T.SphereGeometry(.12,28,20)}),mH);head.position.y=1.7*hs;g.add(head);
 if(o.hair){var mh=mat(o.hair,em*.8);
  var cap=new T.Mesh(G('hcap',function(){return new T.SphereGeometry(.132,28,20,0,Math.PI*2,0,Math.PI*.58)}),mh);cap.position.set(0,1.71*hs,-.01);cap.rotation.x=-.28;g.add(cap);
  if(o.style==='long'){var hl=new T.Mesh(G('hl',function(){return new CAP(.1,.3,6,14)}),mh);hl.position.set(0,1.52*hs,-.07);hl.scale.set(1.1,1,.55);g.add(hl)}
  if(o.style==='pony'){var pn=new T.Mesh(new CAP(.035,.2,6,10),mh);pn.position.set(0,1.62*hs,-.15);pn.rotation.x=.5;g.add(pn)}}
 if(o.vest){var v=new T.Mesh(new CAP(.162,.3*hs,6,16),mat(new T.Color(o.vest),.5));v.position.y=1.2*hs;v.scale.z=.78;g.add(v)}
 if(o.bag){var bg=new T.Mesh(new T.BoxGeometry(.2,.24,.09),mat(new T.Color(o.bag),.4));bg.position.set(.25,.98*hs,.03);g.add(bg)}
 if(!SHM)SHM=new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,toneMapped:false});
 var shd=new T.Mesh(new T.PlaneGeometry(.95,.95),SHM);shd.rotation.x=-Math.PI/2;shd.position.y=.012;g.add(shd);
 g.userData={legs:legs,arms:arms,ph:Math.random()*6};S.add(g);return g}
var DT=.016;
var FC=0;function walk(h,sp,t){var u=h.userData;if(u.char){if(u.skip&&(FC&1))return;h.updateMatrixWorld(true);u.char.update(sp,DT*(u.skip?2:1));return}var k=Math.sin(t*sp*6.2+u.ph)*Math.min(.42,sp*.5);u.legs[0].rotation.x=k;u.legs[1].rotation.x=-k;u.arms[0].rotation.x=-k*.8;u.arms[1].rotation.x=k*.8}

/* 주인공 & 직원 */
var TX=-3,TZ=3.4;
var tourist=human({top:'#c9e83a',bottom:'#5d7bc4',head:'#f6dcc8',hair:'#e9c77a',style:'long',bag:'#f1e6d2',glow:.38});
tourist.position.set(TX,0,TZ);
var staff=human({top:'#f3f1fa',bottom:'#2d2850',head:'#f0d2bd',hair:'#2a1c18',style:'pony',vest:'#a5d63a',glow:.32});
var sx=-1,sz=-6.4;staff.position.set(sx,0,sz);

/* ---------- 바구니 + 디스플레이 (실제 3D 모델) ---------- */
var basket=new T.Group();tourist.add(basket);basket.position.set(.34,.6,.12);basket.rotation.y=Math.PI/2;
var devParts=[],dialMesh=null,callMats=[],modelReady=false;
function loadModel(){
 var V=opt.glbVar||'__GLB_B64_BASKET',build=window.__buildGLB;
 return new Promise(function(res,rej){
  function go(ab){try{var buf=ab||build.b64ToBuf(window[V]),g=build.parseGLB(buf),root=build.buildModel(g,function(){});
   root.traverse(function(m){if(!m.isMesh)return;m.castShadow=false;m.receiveShadow=false;var n=m.name;
    if(/^basket_/.test(n)){}else if(n==='display_frame'||/^(display|dial|dial_|body|hook|rear|usb|camera|call)/.test(n)||/png/.test(n)){devParts.push(m)}
    if(n==='dial'){dialMesh=m}
    if(/^call_(ring|pad|bell)/.test(n)&&m.material)callMats.push(m.material)});
   if(dialMesh){var gm=dialMesh.geometry;gm.computeBoundingBox();var c=gm.boundingBox.getCenter(new T.Vector3());gm.translate(-c.x,-c.y,-c.z);dialMesh.position.copy(c)}
   basket.add(root);modelReady=true;setDev(devOn);res()}catch(e){rej(e)}}
  function viaScript(){if(window[V])return go();var s=document.createElement('script');s.src=opt.glbScript;s.onload=function(){go()};s.onerror=function(){rej(new Error('glb'))};document.head.appendChild(s)}
  if(opt.glbUrl&&window.fetch){fetch(opt.glbUrl).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(ab){go(ab)}).catch(viaScript)}else viaScript()})}

var devOn=false;function setDev(v){devOn=v;devParts.forEach(function(m){m.visible=v})}
var base=opt.base||'';
function loadScript(src){return new Promise(function(res,rej){var el=document.createElement('script');el.src=src;el.onload=res;el.onerror=function(){rej(new Error(src))};document.head.appendChild(el)})}
var BOT2=['#2c2160','#3a2a78','#241a52'],CHD=[],CRC=['#9a86ee','#7f6ce0','#b3a3f6','#8b78e8','#a496f2','#7a68d8'];
function charBuf(url){var n=url.split('/').pop().replace(/\.glb.*$/,'');
 function viaJs(){return loadScript(base+'models/'+n+'.glb.js?v=4').then(function(){return window.Chars.b64ToBuf(window['__CHM_'+n])})}
 if(location.protocol==='file:'||!window.fetch)return viaJs();
 return fetch(url).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).catch(viaJs)}
function applyChars(){var C=window.Chars;if(!C)return Promise.resolve();
 return Promise.all(['char_tourist','char_staff','crowd_a','crowd_b'].map(function(n){return charBuf(base+'models/'+n+'.glb?v=4')})).then(function(bs){
 var d=bs.map(function(b){return C.parse(b)});
 function put(g,inst){g.children.slice().forEach(function(c){c.visible=false});g.add(inst.root);g.userData.char=inst}
 put(tourist,C.make(d[0],{tint:'#bfae86',emis:.2}));put(staff,C.make(d[1],{tint:'#7fb3a6',emis:.2}));
 crowd.forEach(function(c,i){var col=CRC[i%CRC.length];c.h.userData.skip=1;put(c.h,C.make(d[2+i%2],{tint:col,emis:.16,scale:rnd(.94,1.06),sx:rnd(.9,1.12)}))})})}

/* ---------- Kenney Mini Market 선반 (CC0) ---------- */
var KM={ready:false,cache:{}};
function kmParse(buf){var dv=new DataView(buf),jl=dv.getUint32(12,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl)));
 var bo=20+jl+8,bin=buf.slice(bo,bo+dv.getUint32(20+jl,true));
 var CT={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},NC={SCALAR:1,VEC2:2,VEC3:3};
 function acc(i){var a=J.accessors[i],v=J.bufferViews[a.bufferView],C=CT[a.componentType],n=NC[a.type],off=(v.byteOffset||0)+(a.byteOffset||0);return new C(bin.slice(off,off+a.count*n*C.BYTES_PER_ELEMENT))}
 function pal(u,v){var c=Math.round((u-.094)/.125);
  if(c===0)return u<.1&&v<.4?'#4a3d86':'#5b4aa6';if(c===1)return '#33295c';
  if(c===2){return v<.55?'#c5ff35':v<.62?'#e4dcff':v<.7?'#b79cff':'#ffffff'}
  if(c===3){return v<.8?'#9d8ff0':v<.9?'#d9d2f7':'#e9e4fb'}
  if(c===4){return v<.6?'#c5ff35':v<.7?'#b79cff':v<.8?'#e4dcff':v<.9?'#cfc6f0':'#b4a8ea'}
  if(c===5)return v>.8?'#c5ff35':'#a99df0';
  return v<.6?'#7ec8ff':v<.7?'#9d7cff':'#ffffff'}
 var mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.05,emissive:0xffffff,emissiveIntensity:0});
 mat.onBeforeCompile=function(sh){sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb*0.35;')};
 var objs=J.nodes.map(function(n){var o;if(n.mesh!=null){var pr=J.meshes[n.mesh].primitives[0],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(acc(pr.attributes.POSITION),3));g.setAttribute('normal',new T.BufferAttribute(acc(pr.attributes.NORMAL),3));var uv=acc(pr.attributes.TEXCOORD_0),cl=new Float32Array(uv.length/2*3),cc=new T.Color();for(var q=0;q<uv.length/2;q++){cc.set(pal(uv[q*2],uv[q*2+1]));cl[q*3]=cc.r;cl[q*3+1]=cc.g;cl[q*3+2]=cc.b}g.setAttribute('color',new T.BufferAttribute(cl,3));g.setIndex(new T.BufferAttribute(acc(pr.indices),1));o=new T.Mesh(g,mat)}else o=new T.Group();
  if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);return o});
 J.nodes.forEach(function(n,i){(n.children||[]).forEach(function(c){objs[i].add(objs[c])})});return objs[J.scenes[0].nodes[0]]}
function kmBuf(n){function viaJs(){return loadScript(base+'models/km_shelves.js?v=1').then(function(){return window.Chars?window.Chars.b64ToBuf(window.__KM[n]):(function(b){var s=atob(b),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer})(window.__KM[n])})}
 if(location.protocol==='file:'||!window.fetch)return viaJs();return fetch(base+'models/km_'+n+'.glb?v=1').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).catch(viaJs)}
function kmIsland(g,x,z){var names=['shelf-boxes','shelf-bags','shelf-end'];
 return Promise.all(names.map(kmBuf)).then(function(bs){var P=bs.map(kmParse);var SC=1.7,W=.8*SC,D=.35*SC;
  var seq=(Math.floor(Math.abs(x*3+z))%3);
  for(var side=0;side<2;side++)for(var k=-1;k<=1;k++){var m=P[(k+1+side*2+seq)%3].clone();m.scale.setScalar(SC);m.position.set(k*W,.02,(side?-1:1)*D*1.06);m.rotation.y=side?Math.PI:0;m.userData.km=1;g.add(m)}})}

ISG.forEach(function(g){kmIsland(g,g.position.x,g.position.z).then(function(){g.children.slice().forEach(function(c){if(g.userData.keep.indexOf(c)<0&&!c.userData.km)c.visible=false})}).catch(function(e){console.warn('km',e)})});
var ready=loadModel().catch(function(e){console.warn('model',e)});
loadScript(base+'lib/chars.js?v=4').then(function(){return applyChars()}).catch(function(e){console.warn('chars',e)});


/* ---------- 손님들 ---------- */
var crowd=[],N=18,JJ=0;for(var q=0;q<N;q++)if(q%3!==0)JJ++;
function inIsl(x,z,m){for(var k=0;k<ISL.length;k++){if(Math.abs(x-ISL[k][0])<1.9+m&&Math.abs(z-ISL[k][1])<1+m)return true}return false}
var jam=false,open=false;
function outIsl(o){for(var k=0;k<ISL.length;k++){var dx=o.x-ISL[k][0],dz=o.z-ISL[k][1],px=1.9+.25-Math.abs(dx),pz=1+.25-Math.abs(dz);if(px>0&&pz>0){if(px<pz)o.x+=(dx<0?-1:1)*px;else o.z+=(dz<0?-1:1)*pz}}}
function lineZ(x){var d=(sx-TX)||1,u=clamp((x-TX)/d,0,1);return TZ+(sz-TZ)*u}
function pickT(c){for(var n=0;n<14;n++){var x,z;
  if(jam&&c.jam){x=rnd(-4.5,-.5);z=rnd(-2.6,1.8)}else{x=rnd(-12,12);z=rnd(-7,9)}
  if(open&&Math.abs(z-lineZ(x))<1.7&&x>-3.8&&x<6.5)continue;
  if(!inIsl(x,z,.5)&&!(Math.abs(x-TX)<1.5&&Math.abs(z-TZ)<1.5)){c.tx=x;c.tz=z;return}}
 c.tx=rnd(-9,9);c.tz=rnd(5,8)}
for(var i=0;i<N;i++){var h=human({top:CRC[i%CRC.length],bottom:BOT2[i%BOT2.length],head:'#e9e2ff',hair:i%2?'#f1ecff':'',style:i%5===0?'long':'',h:rnd(.95,1.05),glow:.26});
 var c={h:h,x:rnd(-12,12),z:rnd(-7,9),tx:0,tz:0,sp:rnd(.7,1.15),wait:0,yaw:rnd(0,6.28),v:0,jam:i%3!==0};outIsl(c);pickT(c);h.position.set(c.x,0,c.z);crowd.push(c)}

/* ---------- 경로선 (다이얼로 고른 코너까지) ---------- */
var PTS=[[TX,.06,TZ-.9],[TX,.06,.9],[-9.2,.06,.9],[-9.6,.06,-6.2]].map(function(p){return new T.Vector3(p[0],p[1],p[2])});
var curve=new T.CatmullRomCurve3(PTS,false,'catmullrom',.15),SEG=160,RAD=8;
var tube=new T.Mesh(new T.TubeGeometry(curve,SEG,.05,RAD,false),new T.MeshBasicMaterial({color:LIME,toneMapped:false}));tube.geometry.setDrawRange(0,0);S.add(tube);
var pathHead=new T.Mesh(new T.ConeGeometry(.2,.5,16),new T.MeshBasicMaterial({color:LIME,toneMapped:false}));pathHead.visible=false;S.add(pathHead);
var goal=new T.Mesh(new T.RingGeometry(.7,.9,48),new T.MeshBasicMaterial({color:LIME,toneMapped:false,transparent:true,opacity:.0,side:T.DoubleSide}));goal.rotation.x=-Math.PI/2;goal.position.set(-9.6,.07,-6.2);S.add(goal);
var pingM=[0,1,2].map(function(){var m=new T.Mesh(new T.RingGeometry(.95,1,64),new T.MeshBasicMaterial({color:0xff8a1f,toneMapped:false,transparent:true,opacity:0,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;S.add(m);return m});
var ringT=new T.Mesh(new T.RingGeometry(.7,.78,48),new T.MeshBasicMaterial({color:LIME,toneMapped:false,transparent:true,opacity:.9,side:T.DoubleSide}));ringT.rotation.x=-Math.PI/2;ringT.position.y=.06;S.add(ringT);
var ringS=ringT.clone();ringS.material=ringT.material.clone();ringS.material.color.set(0x8fe05a);S.add(ringS);

/* ---------- HUD (화면 위 표시) ---------- */
hud.innerHTML='<div class="h-dens" data-h="dens"><span>매장 안 손님</span><b>'+(N+1)+'</b><span>직원</span><b class="g">1</b></div>'+
 '<div class="h-tag" data-h="tour">외국인 관광객</div><div class="h-tag g" data-h="staff">매장 직원</div>'+
 '<div class="h-tag r h-pb" data-h="q0">외국인은 뭔지 알 수 없어요</div><div class="h-tag r h-pb" data-h="q1">외국인은 뭔지 알 수 없어요</div><div class="h-tag r h-pb" data-h="q2">외국인은 뭔지 알 수 없어요</div>'+
 '<svg class="h-line" data-h="line"><line x1="0" y1="0" x2="0" y2="0"/></svg><div class="h-x" data-h="x">✕</div><div class="h-tag r" data-h="cut">사이에 사람 '+JJ+'명</div>'+
 '<div class="h-tag s" data-h="dev"></div><div class="h-tag s" data-h="goal">스킨케어 코너</div><div class="h-say" data-h="say">도움 필요하시면 말씀해주세요~</div><div class="h-say t" data-h="exc">Excuse me!</div>';
var H={};[].forEach.call(hud.querySelectorAll('[data-h]'),function(e){H[e.dataset.h]=e});
var v3=new T.Vector3();
function proj(x,y,z){v3.set(x,y,z).project(cam);return{x:(v3.x*.5+.5)*W,y:(-v3.y*.5+.5)*Hh,ok:v3.z<1&&v3.z>-1}}
function place(el,p,on,dx,dy){if(!el)return;var vis=on&&p.ok&&p.x>-60&&p.x<W+60&&p.y>-60&&p.y<Hh+60;el.classList.toggle('on',vis);if(vis){var x=p.x+(dx||0),y=p.y+(dy||0),w=el.offsetWidth||0,h=el.offsetHeight||0,m=8;if(w&&W>w+2*m)x=Math.max(w/2+m,Math.min(W-w/2-m,x));if(h&&Hh>h+2*m)y=Math.max(h/2+(W<900?64:m),Math.min(Hh-h/2-m,y));el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)'}}

/* ---------- 카메라 샷 ---------- */
var W=1,Hh=1,beat=0,bt=0,bf=0,first=true;
var SH=[
 {p:[0,13.5,14],l:[0,.5,-1],f:40,sh:0},
 {p:[0,10.5,12.5],l:[0,0,-.5],f:46,sh:.14},
 {p:[-3.1,1.75,6.1],l:[-1.7,3.1,-6],f:60,sh:.16},
 {p:[-1.7,2.55,10.2],l:[-1.5,1.15,-.9],f:60,sh:.15},
 {loc:[.5,.5,.8],at:[.08,.22,.1],f:34,sh:.25},
 {loc:[.42,.46,.58],at:[.1,.2,.12],f:32,sh:.27},
 {p:[-4.6,2.3,8.6],l:[-4.2,2.4,-6],f:56,sh:.15},
 {p:[-2.4,2.6,7.6],l:[-2.4,1.1,.8],f:46,sh:.15},
 {loc:[.8,.62,1.1],at:[0,.2,0],f:36,sh:.27}];
var cp=new T.Vector3(),cl=new T.Vector3(),cf=40,csh=0,tp=new T.Vector3(),tl=new T.Vector3(),vv=new T.Vector3();
function shot(){var s=SH[beat];
 if(s.loc){tourist.updateMatrixWorld(true);basket.updateMatrixWorld(true);tp.set(s.loc[0],s.loc[1],s.loc[2]);basket.localToWorld(tp);tl.set(s.at[0],s.at[1],s.at[2]);basket.localToWorld(tl)}
 else{tp.set(s.p[0],s.p[1],s.p[2]);tl.set(s.l[0],s.l[1],s.l[2])}
 /* 같은 장면 안에서 아주 천천히 흐르는 카메라 */
 var dr=Math.sin(bt*.35)*.12+bf*.25;tp.x+=dr;
 if(!s.loc&&W<Hh*.9){var PX={0:-1.3,1:-1.3,2:-3,3:-2.5,6:-3.3,7:-2.6}[beat];if(PX!==undefined){tl.x=PX+(tl.x-tp.x)*.0;tp.x=PX+dr}}if(beat===0){tp.x+=Math.sin(bt*.25)*2.4;tp.y+=Math.sin(bt*.2)*.4}}

/* ---------- 루프 ---------- */
var clk=new T.Clock(),vis=true,raf=0,sTime=0,pingT=-1,callT=-1,dialA=0;
function setBeat(i,f){if(i!==beat){beat=i;bt=0;jam=i===3;open=i>=7;crowd.forEach(function(c){c.wait=0;pickT(c)});sPick();
  ceilG.visible=i>1;setDev(i>=4);setSigns('ko');if(i===7){callT=-1;pingT=-1}}
 bf=f||0}
var sw={tx:-1,tz:-6.4,yaw:0,wait:0,st:0};
function sPick(){sw.st=0;if(beat<7){sw.tx=-1+rnd(-1.2,1.2);sw.tz=-6.4+rnd(-.6,.6);return}for(var n=0;n<30;n++){var x=rnd(-11,11),z=rnd(-7,8.5);if(inIsl(x,z,.6))continue;if(beat<=3&&Math.hypot(x-TX,z-TZ)<6.5)continue;sw.tx=x;sw.tz=z;return}sw.tx=7;sw.tz=-6}
function frame(){raf=requestAnimationFrame(frame);if(!vis)return;
 FC++;var dt=Math.min(clk.getDelta(),.05),t=clk.elapsedTime;bt+=dt;DT=dt;
 /* 손님 */
 for(var k=0;k<crowd.length;k++){var c=crowd[k],h=c.h;
  if(c.wait>0){c.wait-=dt;c.v*=.9;walk(h,0,t);if(c.wait<=0)pickT(c);continue}
  var dx=c.tx-c.x,dz=c.tz-c.z,d=Math.hypot(dx,dz);if(d<.9){c.wait=rnd(.6,2.6);c.stk=0;continue}
  c.stk=(c.stk||0)+dt;if(c.stk>2.2){if(c.bd===undefined||d>c.bd-.25){c.wait=rnd(.4,1.2);pickT(c);c.stk=0;c.bd=undefined;continue}c.bd=d;c.stk=0}else if(c.bd===undefined)c.bd=d;
  var ad=angDiff(Math.atan2(dx,dz),c.yaw);c.yaw+=clamp(ad*ease(4,dt),-2.4*dt,2.4*dt);
  var sp=c.sp*(jam&&c.jam?.55:1)*Math.max(.15,Math.cos(Math.min(1.4,Math.abs(ad))));c.v+=(sp-c.v)*ease(3,dt);
  var nx=c.x+Math.sin(c.yaw)*c.v*dt*1.25,nz=c.z+Math.cos(c.yaw)*c.v*dt*1.25;
  if(inIsl(nx,nz,.12)){pickT(c);c.stk=0;c.bd=undefined}else{c.x=nx;c.z=nz}
  for(var j=0;j<crowd.length;j++){var o=crowd[j];if(o===c)continue;var ax=c.x-o.x,az=c.z-o.z,dd=ax*ax+az*az;if(dd<.36&&dd>1e-4){var m=.6/Math.sqrt(dd)*dt*.9;c.x+=ax*m;c.z+=az*m}}
  outIsl(c);
  var tdx=c.x-TX,tdz=c.z-TZ;if(tdx*tdx+tdz*tdz<1.2){c.x+=tdx*dt*1.4;c.z+=tdz*dt*1.4}
  if(open){var lz=lineZ(c.x);if(Math.abs(c.z-lz)<1.1&&c.x>-3.6&&c.x<6.2)c.z+=(c.z>lz?1:-1)*dt*2.4}
  h.position.set(c.x,0,c.z);h.rotation.y=c.yaw;walk(h,c.v,t)}
 /* 직원 */
 var walking=false;
 if(beat<7){if(sw.wait>0){sw.wait-=dt}else{var ddx=sw.tx-sx,ddz=sw.tz-sz,dd=Math.hypot(ddx,ddz);
   if(dd<.7){sw.wait=rnd(.8,2.4);sPick()}
   else{var ya=Math.atan2(ddx,ddz),ad2=angDiff(ya,sw.yaw);sw.yaw+=clamp(ad2*ease(4,dt),-2.2*dt,2.2*dt);
    var spd=1.15*Math.max(.2,Math.cos(Math.min(1.4,Math.abs(ad2))));var nx2=sx+Math.sin(sw.yaw)*spd*dt*1.2,nz2=sz+Math.cos(sw.yaw)*spd*dt*1.2;
    if(inIsl(nx2,nz2,.12)){sPick()}else{sx=nx2;sz=nz2;walking=true}
    sw.st=(sw.st||0)+dt;if(sw.st>9){sw.st=0;sPick()}}}
  staff.rotation.y=sw.yaw}
 else{var go=callT>=0&&bt-callT>.6,gx2=-1.6,gz2=2.5,dx2=gx2-sx,dz2=gz2-sz,d2=Math.hypot(dx2,dz2);
  if(go&&d2>.2){var sp2=2.6;sx+=dx2/d2*sp2*dt;sz+=dz2/d2*sp2*dt;staff.rotation.y+=angDiff(Math.atan2(dx2,dz2),staff.rotation.y)*ease(6,dt);walking=true}
  else if(go){staff.rotation.y+=angDiff(Math.atan2(TX-sx,TZ-sz),staff.rotation.y)*ease(6,dt)}}
 if(beat>=7)sw.yaw=staff.rotation.y;
 var so={x:sx,z:sz};outIsl(so);sx=so.x;sz=so.z;staff.position.set(sx,0,sz);walk(staff,walking?1.2:0,t);
 /* 주인공 */
 var ty=beat<=2?Math.PI:beat===3?Math.PI/2+.4:beat===6?Math.PI:beat===7?(callT>=0?Math.atan2(sx-TX,sz-TZ):Math.atan2(2,-3)):-Math.PI/2;
 tourist.rotation.y+=angDiff(ty,tourist.rotation.y)*ease(3,dt);tourist.position.set(TX,0,TZ);
 var A=tourist.userData.arms;if(!tourist.userData.char){A[0].rotation.x+=((beat===3?-Math.PI+.35+Math.sin(t*5)*.2:beat===2?-1.25:0)-A[0].rotation.x)*ease(6,dt);A[1].rotation.x+=((beat>=4?-.75:0)-A[1].rotation.x)*ease(6,dt)}
 walk(tourist,0,t);
 if(tourist.userData.char){tourist.updateMatrixWorld(true);var ch=tourist.userData.char,wv=tourist.userData.wv||0;wv+=(0-wv)*ease(6,dt);tourist.userData.wv=wv;
  if(wv>.02){var yw=tourist.rotation.y,swv=Math.sin(t*6)*.5;
   function LW(x,y,z){return new T.Vector3(x,y,z).applyAxisAngle(new T.Vector3(0,1,0),yw)}
   ch.aim('RightArm',LW(-.8,.55,.2),wv);ch.aim('RightForeArm',LW(-.3+swv,1,.15),wv)}}
 
 lightT.position.set(TX+.6,2.4,TZ+.6);lightS.position.set(sx+.6,2.4,sz+.6);
 /* 기기 상호작용 */
 if(dialMesh){var tgt=beat===5?Math.sin(bt*.9)*1.1:beat>5?.8:0;dialA+=(tgt-dialA)*ease(4,dt);dialMesh.rotation.z=dialA}
 if(beat===7&&callT<0&&bt>1.4){callT=bt;pingT=bt}
 callMats.forEach(function(m){if(m.emissive){m.emissiveIntensity=(beat===7&&callT>=0?2.4+Math.sin(t*14)*1.2:1)}});
 var onp=beat===7&&callT>=0;pingM.forEach(function(m,i){m.visible=onp;if(onp){var u=((bt-callT)*.55+i/3)%1;m.position.set(TX+.3,.08,TZ+.1);var s=.5+u*9;m.scale.set(s,s,1);m.material.opacity=.95*(1-u)}});
 /* 경로 */
 var pp=beat===5?clamp((bt-.8)/2.6,0,1):beat>5&&beat<7?1:beat>=7?0:0;
 tube.geometry.setDrawRange(0,Math.floor(pp*SEG)*RAD*6);tube.visible=beat>=5&&beat<=6||(beat===5);
 pathHead.visible=beat===5&&pp>0&&pp<1;if(pathHead.visible){var q=curve.getPointAt(pp),q2=curve.getPointAt(Math.min(1,pp+.01));pathHead.position.copy(q);pathHead.position.y=.3;vv.copy(q2).sub(q);pathHead.rotation.set(0,Math.atan2(vv.x,vv.z),0);pathHead.rotateX(Math.PI/2)}
 goal.material.opacity=(beat===5&&pp>=1||beat===6)?.6+.35*Math.sin(t*4):0;
 ringT.position.set(TX,.06,TZ);ringT.material.opacity=0;ringS.position.set(sx,.06,sz);ringS.material.opacity=0;
 /* 카메라 */
 shot();var k2=first?1:ease(beat===5||beat===4||beat===8||beat===6?2.2:2.6,dt);first=false;cp.lerp(tp,k2);cl.lerp(tl,k2);cf+=(SH[beat].f-cf)*k2;csh+=(SH[beat].sh-csh)*k2;
 crowd.forEach(function(c){if(beat<2){c.h.visible=true;return}var px=c.h.position.x-cp.x,pz=c.h.position.z-cp.z,d=Math.hypot(px,pz),dx=cl.x-cp.x,dz=cl.z-cp.z,dl=Math.hypot(dx,dz)||1,al=(px*dx+pz*dz)/dl,pe=Math.abs(px*dz-pz*dx)/dl;c.h.visible=!(al>-.5&&al<(beat>=4&&beat!==6&&beat!==7?4:3.2)&&pe<1.1&&d<4.5)});
 ceilG.visible=beat>1&&cp.y<5.8; cam.position.copy(cp);cam.lookAt(cl);cam.fov=cf*(W<Hh*.9?1.35:1);cam.updateProjectionMatrix();var por=W<Hh*.9;cam.setViewOffset(W,Hh,por?0:-csh*W,por?Hh*.13:0,W,Hh);cam.updateMatrixWorld();
 /* HUD */
 var pt=proj(TX,2.05,TZ),ps=proj(sx,2.2,sz),pm2=proj((TX+sx)/2,1.5,(TZ+sz)/2);
 place(H.dens,{x:W-150,y:120,ok:true},beat===1);
 place(H.tour,pt,beat===1||beat===3,-20,-18);place(H.staff,ps,beat===1||beat===3,0,-18);
 for(var qi=0;qi<3;qi++){var sp3=SIGN[qi],pq=proj(sp3[2],5.35,-8.7);var q0=H['q'+qi];place(q0,pq,qi===1&&(beat===2||beat===6),0,-40);if(q0){q0.textContent=beat===6?'✓ 아이콘으로 바로 이해':'외국인은 뭔지 알 수 없어요';q0.classList.toggle('r',beat!==6);q0.classList.toggle('s',beat===6)}}

 var pxA=proj(TX,1.5,TZ),pxB=proj(sx,1.4,sz);
 if(H.line){var on3=beat===3&&pxA.ok&&pxB.ok;H.line.classList.toggle('on',on3);if(on3){var ln=H.line.firstChild;ln.setAttribute('x1',pxA.x);ln.setAttribute('y1',pxA.y);ln.setAttribute('x2',pxB.x);ln.setAttribute('y2',pxB.y)}}
 place(H.x,pm2,beat===3);place(H.cut,pm2,beat===3,0,52);
 var pd=proj.apply(null,(function(){basket.updateMatrixWorld(true);var v=new T.Vector3(.0,.2,.14);basket.localToWorld(v);return[v.x,v.y,v.z]})());
 if(H.dev){H.dev.textContent=beat===5?'다이얼 · 코너 선택':beat===6?'아이콘 + 화살표':beat===7?'호출 버튼':'';place(H.dev,pd,(beat===5||beat===6||beat===7),0,-110)}
 place(H.goal,proj(-9.6,.6,-6.2),beat===5&&pp>=1);
 place(H.exc,pt,beat===3,10,-66);
 place(H.say,proj(sx,2.3,sz),beat===7&&callT>=0&&Math.hypot(sx+1.6,sz-2.5)<.6,0,-24);
 comp.render()}
function resize(){var w=canvas.clientWidth||canvas.parentNode.clientWidth,h=canvas.clientHeight||canvas.parentNode.clientHeight;if(!w||!h)return;W=w;Hh=h;
 var pr=Math.min(window.devicePixelRatio||1,w<800?1:1.25);R.setPixelRatio(pr);R.setSize(w,h,false);comp.setPixelRatio(pr);comp.setSize(w,h);cam.aspect=w/h;
 var asp=w/h;bl.setSize(w*.5,h*.5);cam.updateProjectionMatrix()}
resize();frame();
return{_crowd:crowd,setBeat:setBeat,resize:resize,setVisible:function(v){if(v===vis)return;vis=v;if(v){clk.getDelta()}},ready:ready}
};
})();
