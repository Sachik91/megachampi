/* main.js (lot 2) : hub, zones, outils, robots, succès, boutique, boucle de jeu. */
(function(){'use strict';
const FB=window.FB,C=FB.CFG,In=FB.In,Au=FB.Au,$=id=>document.getElementById(id);
const cv=$('gl'),fx=$('fx'),f2=fx.getContext('2d');let R=null;
try{R=FB.Renderer(cv,4000)}catch(e){console.error(e)}
if(!R){$('err').hidden=false;return}
let S=FB.Save.load(),st=C.stats(S.lv,S.keys);
const P=Object.assign({},C.pal),CAPS=[C.pal.cap,[1,.6,.25],[.7,.45,.9]],STAND={x:-7,z:9},RET={x:7,z:9};
const fmt=n=>{if(n<1000)return Math.floor(n)+'';const e=Math.floor(Math.log10(n)/3);if(e>4)return n.toExponential(2).replace('.',',').replace('e+','e');
 return(+(n/Math.pow(1000,e)).toFixed(2)+['K','M','B','T'][e-1]).toString().replace('.',',')};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mkp=n=>Array.from({length:n},()=>({a:0})),items=mkp(64),parts=mkp(200),fl=mkp(20);
const get=p=>{for(const o of p)if(!o.a)return o;return null};
let zone=-1,mush=[],trees=[],flowers=[],grass=[],portals=[],bots=[];
const clouds=[],cr=rng(5);for(let i=0;i<6;i++)clouds.push({x:(cr()*2-1)*40,y:14+cr()*5,z:-25-cr()*20,s:3+cr()*3});
const pl={x:0,z:6,y:0,vy:0,yaw:0,pit:0,bob:0},cb=S.cb.slice();
let T=0,cval=S.cval,carried=cb.reduce((a,b)=>a+b,0),prog=0,tgt=null,combo=0,comboT=0,shk=0,slow=0,paused=false,lastFull=-9,shown=S.money,shopT=0,lm='',lb='',lf='',lh='',lastVP=null;
const isOpen=i=>i<C.zones.length&&(i===0||!!S.keys[i-1]);
/* ---------- Construction d'une zone (déterministe) ---------- */
function build(zi){zone=zi;S.zone=zi;const Z=C.zones[zi]||{n:0,size:2,seed:3,trees:10,grass:[.62,.88,.5],sky:[.7,.9,1]};
 P.grass=Z.grass;P.sky=Z.sky;P.leaf=[Z.grass[0]*.7,Z.grass[1]*.8,Z.grass[2]*.7];const r=rng(Z.seed);
 mush=[];trees=[];flowers=[];grass=[];bots=[];portals=[];prog=0;tgt=null;const gl_=S.gone[zi]||(S.gone[zi]=[]);
 for(let i=0;i<Z.n;i++)mush.push({i,x:(r()*2-1)*Z.size,z:(r()*2-1)*Z.size-4,s:.8+r()*.7,w:0,gone:gl_.indexOf(i)>=0,k:Math.floor(r()*3)});
 const bad=(x,z)=>(Math.abs(x)<Z.size+2&&z>-Z.size-6&&z<Z.size-2)||(z>5&&Math.abs(x)<14)||(zi<0&&Math.abs(z+8)<3&&Math.abs(x)<14);
 for(let i=0;i<Z.trees;i++){let x,z,n=0;do{x=(r()*2-1)*32;z=(r()*2-1)*32}while(bad(x,z)&&++n<30);trees.push({x,z,h:2+r()*2})}
 for(let i=0;i<260;i++)grass.push({x:(r()*2-1)*34,z:(r()*2-1)*34,h:.3+r()*.4,k:.85+r()*.3});
 for(let i=0;i<40;i++)flowers.push({x:(r()*2-1)*30,z:(r()*2-1)*30,c:r()<.5?P.cap:P.gold});
 if(zi<0)for(let i=0;i<6;i++)portals.push({x:-10+i*4,z:-8,zi:i});
 pl.x=0;pl.z=zi<0?6:9;pl.yaw=0;pl.pit=0;if(zi>=0)banner(Z.name);else say("Bienvenue au Hub ! Chaque porte dorée mène à un champ. Les grises attendent une clé.");save()}
function leave(){for(const o of items)if(o.a){o.a=0;carried++;cval+=o.v;cb[zone]++}}
/* ---------- Effets ---------- */
function spawnItem(x,z,s,landed,v){const o=get(items);if(!o)return;o.a=1;o.x=x;o.z=z;o.s=s;o.v=v;o.land=landed?1:0;o.y=landed?.25:.6;o.vy=landed?0:7+Math.random()*2;o.vx=landed?0:(Math.random()-.5)*3;o.vz=landed?0:(Math.random()-.5)*3}
function burst(x,y,z,col,n,sp){sp=sp||3;if(S.opts.calm)n=Math.ceil(n/2);for(let i=0;i<n;i++){const o=get(parts);if(!o)return;const a=Math.random()*6.28;
 o.a=1;o.x=x;o.y=y;o.z=z;o.vx=Math.cos(a)*sp*Math.random();o.vz=Math.sin(a)*sp*Math.random();o.vy=2+Math.random()*sp;o.l=.7+Math.random()*.5;o.col=col}}
function floater(txt,col,x,y,z){const o=get(fl);if(!o)return;o.a=1;o.txt=txt;o.col=col;o.l=1.1;o.sc=x===undefined;o.x=o.sc?innerWidth/2:x;o.y=o.sc?innerHeight*.36:y;o.z=z}
function say(t){const e=$('talk');e.textContent='🐌 Gérard : '+t;e.className='';void e.offsetWidth;e.className='show'}
function banner(t){const e=$('banner');e.textContent=t;e.className='';void e.offsetWidth;e.className='show'}
function achUI(){$('achl').textContent='🏆 Succès '+C.ach.filter(a=>S.ach[a.id]).length+'/'+C.ach.length+' : '+C.ach.map(a=>(S.ach[a.id]?'✔ ':'🔒 ')+a.n).join(' · ')}
function ach(id){if(S.ach[id])return;S.ach[id]=1;banner('🏆 '+C.ach.find(a=>a.id===id).n);Au.fan();achUI()}
function celebrate(Z){banner('🔑 '+Z.name.toUpperCase()+' NETTOYÉE !');say(Z.msg);
 const cs=[P.cap,P.gold,P.grass,P.stem];for(let i=0;i<80;i++){const o=get(parts);if(!o)break;o.a=1;o.x=pl.x+(Math.random()-.5)*8;o.y=5+Math.random()*3;o.z=pl.z-2-Math.random()*6;o.vx=(Math.random()-.5)*2;o.vy=0;o.vz=(Math.random()-.5)*2;o.l=2+Math.random();o.col=cs[i%4]}
 slow=.6;shk=.3;Au.fan();Au.buzz(60)}
function save(){S.cb=cb.slice();S.cval=cval;S.items=items.filter(o=>o.a).slice(0,60).map(o=>[+o.x.toFixed(1),+o.z.toFixed(1),+o.s.toFixed(2),+o.v.toFixed(2)]);FB.Save.save(S)}
/* ---------- Actions ---------- */
function popOne(m){m.gone=true;(S.gone[zone]=S.gone[zone]||[]).push(m.i);m.w=0;if(tgt===m){tgt=null;prog=0}
 spawnItem(m.x,m.z,m.s,false,C.base.price*(C.zones[zone].price||1)*m.s);burst(m.x,.3,m.z,P.soil,10);burst(m.x,.6,m.z,P.stem,6)}
function pop(m){popOne(m);if(S.tool===1&&S.lv.comb>0)mush.filter(q=>!q.gone&&Math.hypot(q.x-m.x,q.z-m.z)<2.6).sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z)).slice(0,st.comb-1).forEach(popOne);
 Au.pop(combo);Au.buzz(15);combo++;comboT=3;if(combo>=10)ach('combo');ach('pop');if(!S.opts.calm)shk=Math.max(shk,.12);floater('Pop !','#fff1d6',m.x,1.2,m.z)}
const cost=u=>Math.floor(u.base*Math.pow(u.g,S.lv[u.id]));
const cheapest=()=>{let r=null;C.up.forEach(u=>{if(S.lv[u.id]<u.max&&(!r||cost(u)<cost(r)))r=u});return r};
function toolUI(){$('tool').hidden=S.lv.comb<1;$('tool').textContent=S.tool?'🪮':'🧤'}
function buy(u){if(S.lv[u.id]>=u.max)return;const c=cost(u);if(S.money<c){Au.tone(150,.12,'square',.08);return}
 S.money-=c;S.lv[u.id]++;st=C.stats(S.lv,S.keys);Au.buy();Au.buzz(15);burst(pl.x,1.2,pl.z,P.gold,16,4);shk=.1;
 if(u.id==='comb'&&S.lv.comb===1){S.tool=1;ach('comb')}if(u.id==='bot')ach('bot');toolUI();shopRefresh();save()}
/* ---------- Mise à jour ---------- */
function update(dt){T+=dt;
 pl.yaw-=In.dyaw;pl.pit=Math.max(-1.2,Math.min(1.2,pl.pit-In.dpit));In.dyaw=In.dpit=0;
 const fx_=-Math.sin(pl.yaw),fz_=-Math.cos(pl.yaw),rx=Math.cos(pl.yaw),rz=-Math.sin(pl.yaw),mf=-In.mz,mr=In.mx,sp=st.speed*(In.run?1.6:1),cl=v=>Math.max(-33,Math.min(33,v));
 pl.x=cl(pl.x+(fx_*mf+rx*mr)*sp*dt);pl.z=cl(pl.z+(fz_*mf+rz*mr)*sp*dt);
 if(In.jump&&pl.y===0){pl.vy=6.5;if(++S.jumps>=20)ach('jump')}In.jump=false;
 pl.vy-=20*dt;pl.y=Math.max(0,pl.y+pl.vy*dt);if(pl.y===0){pl.vy=0;if(Math.hypot(mf,mr)>.1)pl.bob+=dt*(In.run?13:9)}
 let best=null,bd=1e9;
 for(const m of mush){if(m.gone)continue;const dx=m.x-pl.x,dz=m.z-pl.z,d=Math.hypot(dx,dz);if(d<st.reach+.5&&d<bd&&(dx*fx_+dz*fz_)/(d||1)>.55){bd=d;best=m}}
 if(best!==tgt){if(tgt)tgt.w=0;tgt=best;prog=0}
 if(tgt&&In.act){const p0=prog;prog+=dt/st.pull;tgt.w=Math.min(prog,1);if(Math.floor(prog*8)!==Math.floor(p0*8))Au.tick(Math.min(prog,1))}
 else{prog=Math.max(0,prog-dt*3);if(tgt)tgt.w=prog}
 if(tgt&&prog>=1)pop(tgt);
 comboT-=dt;if(comboT<=0)combo=0;
 /* robots arracheurs : choisissent un champignon, y vont, l'arrachent */
 while(zone>=0&&bots.length<st.bots)bots.push({x:pl.x+Math.random()*3,z:pl.z+3,tg:null,t:0,r:0});
 for(const b of bots){if(b.tg&&b.tg.gone)b.tg=null;
  if(!b.tg){let bm=null,bd2=1e9;for(const m of mush)if(!m.gone&&!m.bot){const d=Math.hypot(m.x-b.x,m.z-b.z);if(d<bd2){bd2=d;bm=m}}if(bm){bm.bot=1;b.tg=bm;b.t=0}}
  if(b.tg){const dx=b.tg.x-b.x,dz=b.tg.z-b.z,d=Math.hypot(dx,dz);b.r=Math.atan2(dx,dz);
   if(d>.9){b.x+=dx/d*3.5*dt;b.z+=dz/d*3.5*dt}else{b.t+=dt;b.tg.w=Math.min(b.t/st.botT,1);if(b.t>=st.botT){popOne(b.tg);Au.get(0);b.tg=null}}}}
 /* objets au sol : rebond, aimant, ramassage */
 for(const o of items){if(!o.a)continue;
  if(!o.land){o.vy-=22*dt;o.y+=o.vy*dt;o.x+=o.vx*dt;o.z+=o.vz*dt;if(o.y<.25&&o.vy<0){o.y=.25;o.vy=-o.vy*.45;o.vx*=.7;o.vz*=.7;if(o.vy<1.2){o.vy=0;o.land=1}}}
  const dx=pl.x-o.x,dz=pl.z-o.z,d=Math.hypot(dx,dz);
  if(o.land&&d<st.reach*.7+.6){if(carried<st.bag){if(d<.9){o.a=0;carried++;cb[zone]++;cval+=o.v;Au.get(combo);burst(o.x,.5,o.z,P.gold,3)}else{o.x+=dx/d*9*dt;o.z+=dz/d*9*dt}}
   else if(T-lastFull>2.5){lastFull=T;floater('Sac plein !','#ffd23f');say("Sac plein ! Apporte-moi ça au comptoir.")}}}
 /* vente au comptoir de Gérard */
 if(carried>0&&Math.hypot(pl.x-STAND.x,pl.z-STAND.z)<3.4){const g=cval*st.mult;S.money+=g;for(let i=0;i<6;i++){S.zs[i]+=cb[i];cb[i]=0}
  floater('+'+fmt(g)+' 🪙','#ffd23f');burst(STAND.x,2,STAND.z,P.gold,16,4);Au.sell();Au.buzz(25);carried=0;cval=0;shk=Math.max(shk,.06);
  const tot=S.zs.reduce((a,b)=>a+b,0),m=C.story[S.msg];if(m&&tot>=m.at){S.msg++;say(m.t)}if(tot>=50)ach('sold50');if(tot>=500)ach('sold500');
  C.zones.forEach((Z,i)=>{if(!S.keys[i]&&S.zs[i]>=Z.n){S.keys[i]=1;st=C.stats(S.lv,S.keys);celebrate(Z);ach('z'+(i+1))}});save()}
 /* portails */
 let hint='';const nr=(x,z)=>Math.hypot(pl.x-x,pl.z-z);
 if(zone<0){for(const p of portals){const d=nr(p.x,p.z);if(d<3.2){const Z=C.zones[p.zi];
  hint=Z?(isOpen(p.zi)?Z.name+' · bonus : '+Z.bonus:'🔒 '+Z.name+' : nettoie la zone précédente'):'🔒 '+C.soon[p.zi-C.zones.length]+' : bientôt';
  if(d<1.3&&isOpen(p.zi)){leave();build(p.zi);break}}}}
 else if(nr(RET.x,RET.z)<3.2){hint='↩ Retour au Hub';if(nr(RET.x,RET.z)<1.3){leave();build(-1)}}
 if(hint!==lh){lh=hint;$('hint').textContent=hint}
 for(const o of parts){if(!o.a)continue;o.vy-=9*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.l-=dt;if(o.y<0){o.y=0;o.vy*=-.3}if(o.l<=0)o.a=0}
 for(const o of fl){if(!o.a)continue;o.l-=dt;if(o.sc)o.y-=40*dt;else o.y+=dt;if(o.l<=0)o.a=0}
 shk=Math.max(0,shk-dt*1.2);shown+=(S.money-shown)*Math.min(1,dt*8);
 const Z=C.zones[zone],m1='🪙 '+fmt(Math.floor(shown)),b1='🎒 '+carried+'/'+st.bag,
  f1=Z?'🍄 '+Z.name+' '+S.zs[zone]+'/'+Z.n+(S.keys[zone]?' 🔑':''):'🏠 Hub · 🔑 '+S.keys.reduce((a,b)=>a+b,0);
 if(m1!==lm){lm=m1;$('money').textContent=m1}if(b1!==lb){lb=b1;$('bag').textContent=b1}if(f1!==lf){lf=f1;$('field').textContent=f1}
 shopT-=dt;if(shopT<=0){shopT=.4;shopRefresh()}}
/* ---------- Rendu ---------- */
function render(){const k=(Math.sin(T/C.dayLen*6.283)+1)/2*.7,sky=P.sky.map((v,i)=>v+(P.dusk[i]-v)*k),lum=1-k*.45,calm=S.opts.calm;
 R.begin();R.box(0,-.5,0,90,1,90,P.grass);
 for(let i=0;i<grass.length;i+=calm?2:1){const g=grass[i];R.box(g.x,g.h/2,g.z,.12,g.h,.12,P.grass,0,calm?0:.3,g.k)}
 for(const f of flowers){R.box(f.x,.18,f.z,.05,.36,.05,P.leaf);R.box(f.x,.4,f.z,.2,.14,.2,f.c,0,calm?0:.2)}
 for(const t of trees){R.box(t.x,t.h*.3,t.z,.45,t.h*.6,.45,P.wood);R.box(t.x,t.h*.6+.5,t.z,2,1.3,2,P.leaf,0,calm?0:.05);R.box(t.x,t.h*.6+1.4,t.z,1.2,1,1.2,P.leaf,0,calm?0:.08)}
 for(const c of clouds){c.x+=.004;if(c.x>45)c.x=-45;R.box(c.x,c.y,c.z,c.s*1.6,c.s*.5,c.s,[1,1,1])}
 const sx=STAND.x,sz=STAND.z,gb=Math.sin(T*2)*.03;
 R.box(sx,.5,sz,2.4,1,1.2,P.wood);R.box(sx-1.1,1.4,sz-.5,.15,2.8,.15,P.wood);R.box(sx+1.1,1.4,sz-.5,.15,2.8,.15,P.wood);R.box(sx,2.9,sz-.2,2.9,.18,1.7,P.cap);R.box(sx,2.5,sz+.45,1.6,.4,.08,P.stem);
 R.box(sx,.4+gb,sz-1.2,.5,.5,1.1,P.stem);R.box(sx,.85+gb,sz-1.35,.7,.7,.7,P.gold,T*.1);R.box(sx-.12,1.15+gb,sz-.7,.06,.3,.06,P.stem,0,.1);R.box(sx+.12,1.15+gb,sz-.7,.06,.3,.06,P.stem,0,.1);
 const gate=(x,z,open)=>{const c=open?P.gold:[.62,.62,.66];R.box(x-1.1,1.3,z,.35,2.6,.35,c);R.box(x+1.1,1.3,z,.35,2.6,.35,c);R.box(x,2.7,z,2.6,.35,.35,c);if(open)R.box(x,1.3,z,1.8,2.4,.1,[.75,.55,1],0,0,.8+.2*Math.sin(T*3))};
 for(const p of portals)gate(p.x,p.z,isOpen(p.zi));if(zone>=0)gate(RET.x,RET.z,true);
 for(const m of mush){if(m.gone)continue;const s=m.s,w=m.w,sh=Math.sin(T*45)*.05*w*s,q=1+.3*w,lift=w*.25*s,y=.5*s*q+lift;
  R.box(m.x,.011,m.z,s*1.1,.02,s*1.1,P.grass,0,0,.7);R.box(m.x+sh,.25*s*q+lift,m.z,.3*s,.5*s*q,.3*s,P.stem);
  R.box(m.x+sh,y+.17*s,m.z,.95*s,.36*s,.95*s,CAPS[m.k]);R.box(m.x+sh,y+.38*s,m.z,.3*s,.06*s,.3*s,P.stem);R.box(m.x+sh+.3*s,y+.3*s,m.z+.2*s,.2*s,.2*s,.2*s,P.stem)}
 for(const o of items)if(o.a){const s=o.s*.6,y=o.y+(o.land?Math.sin(T*3+o.x)*.05:0);R.box(o.x,y,o.z,.3*s,.5*s,.3*s,P.stem,T*2);R.box(o.x,y+.32*s,o.z,.95*s,.36*s,.95*s,P.cap,T*2)}
 for(const b of bots){const sh=b.tg&&b.t>0?Math.sin(T*40)*.03:0;R.box(b.x+sh,.45+Math.abs(Math.sin(T*6))*.05,b.z,.5,.5,.5,P.bot,b.r);R.box(b.x+sh,.85,b.z,.38,.3,.38,P.bot,b.r);R.box(b.x,1.15,b.z,.05,.3,.05,P.cap,0,calm?0:.4);R.box(b.x+Math.sin(b.r)*.2,.88,b.z+Math.cos(b.r)*.2,.1,.1,.1,[1,1,1],b.r)}
 for(const o of parts)if(o.a)R.box(o.x,o.y,o.z,.12,.12,.12,o.col);
 const sh=calm?0:shk,e=[pl.x+(Math.random()-.5)*sh,1.6+pl.y+(calm?0:Math.sin(pl.bob)*.04)+(Math.random()-.5)*sh,pl.z],cp=Math.cos(pl.pit);
 const f3=[-Math.sin(pl.yaw)*cp,Math.sin(pl.pit),-Math.cos(pl.yaw)*cp],gs=.16+.012*S.lv.tool,pq=(tgt&&In.act)?Math.sin(T*50)*.01*prog:0,rx=Math.cos(pl.yaw),rz=-Math.sin(pl.yaw);
 const hy=e[1]+f3[1]*.7-.3+(In.act?.12*Math.min(prog,1):0);
 if(S.tool===1&&S.lv.comb>0){const hx=e[0]+f3[0]*.8+rx*.25+pq,hz=e[2]+f3[2]*.8+rz*.25;R.box(hx,hy,hz,.55,.08,.08,P.wood,pl.yaw);for(let i=-2;i<=2;i++)R.box(hx+rx*i*.12,hy-.12,hz+rz*i*.12,.04,.2,.04,P.gold,pl.yaw)}
 else for(const sd of[-1,1])R.box(e[0]+f3[0]*.7+rx*.3*sd+pq,hy,e[2]+f3[2]*.7+rz*.3*sd,gs,gs,gs*1.5,P.gold,pl.yaw);
 lastVP=FB.M.mul(FB.M.persp(1.15,cv.width/cv.height,.05,120),FB.M.view(e[0],e[1],e[2],pl.yaw,pl.pit));
 R.draw(lastVP,T,e,sky,lum);overlay()}
function overlay(){const w=innerWidth,h=innerHeight;f2.clearRect(0,0,w,h);f2.textAlign='center';f2.font='800 24px ui-rounded,system-ui';f2.lineWidth=6;f2.lineJoin='round';f2.strokeStyle='#2b3a4a';
 for(const o of fl)if(o.a){let x=o.x,y=o.y;if(!o.sc){const p=FB.M.proj(lastVP,o.x,o.y,o.z,w,h);if(!p)continue;x=p[0];y=p[1]}
  f2.globalAlpha=Math.min(1,o.l*2);f2.strokeText(o.txt,x,y);f2.fillStyle=o.col;f2.fillText(o.txt,x,y)}
 f2.globalAlpha=1;const cx=w/2,cy=h/2;f2.strokeStyle='#2b3a4a';f2.lineWidth=5;f2.beginPath();f2.arc(cx,cy,5,0,6.283);f2.stroke();f2.fillStyle='#fff1d6';f2.fill();
 if(prog>0){f2.lineWidth=12;f2.beginPath();f2.arc(cx,cy,30,0,6.283);f2.stroke();f2.strokeStyle='#ffd23f';f2.lineWidth=7;f2.beginPath();f2.arc(cx,cy,30,-1.57,-1.57+6.283*Math.min(prog,1));f2.stroke()}}
/* ---------- Boutique ---------- */
function shopRefresh(){C.up.forEach(u=>{const b=$('u_'+u.id),l=S.lv[u.id],c=cost(u),mx=l>=u.max,ok=!mx&&S.money>=c;b.className=ok?'ok':'';
  b.innerHTML=u.icon+' '+u.name+' · niv '+l+'/'+u.max+'<br><small>'+u.desc+' · '+(mx?'MAX':(ok?'▶ ':'🔒 ')+fmt(c)+' 🪙')+'</small>'});
 const u=cheapest();$('quick').textContent=!u?'✨ Tout est au maximum':S.money>=cost(u)?'⚡ Achat rapide : '+u.name+' ('+fmt(cost(u))+' 🪙)':'⏳ '+u.name+' : il manque '+fmt(cost(u)-S.money)+' 🪙';
 $('bShop').textContent=u&&S.money>=cost(u)?'🛒 Boutique (!)':'🛒 Boutique'}
C.up.forEach(u=>{const b=document.createElement('button');b.id='u_'+u.id;b.onclick=()=>buy(u);$('list').appendChild(b)});
$('quick').onclick=()=>{const u=cheapest();if(u)buy(u)};
$('tool').onclick=()=>{S.tool=S.tool?0:1;toolUI();Au.tone(400,.06,'triangle',.1);save()};
function ov(id,show){$(id).hidden=!show;paused=!$('shop').hidden||!$('set').hidden;In.act=false;In.run=false}
$('bShop').onclick=()=>{Au.unlock();shopRefresh();ov('shop',true)};$('shopX').onclick=()=>ov('shop',false);
/* ---------- Réglages ---------- */
function opts(){const o=S.opts;In.sens=o.sens;Au.set(o.vol,o.mute);$('rVol').value=o.vol;$('rSens').value=o.sens;
 $('tMute').textContent='Son : '+(o.mute?'coupé':'activé');$('tCalm').textContent='Économie d’énergie + animations réduites : '+(o.calm?'OUI':'NON');resize()}
$('rVol').oninput=e=>{S.opts.vol=+e.target.value;opts()};$('rSens').oninput=e=>{S.opts.sens=+e.target.value;opts()};
$('tMute').onclick=()=>{S.opts.mute=!S.opts.mute;opts();save()};$('tCalm').onclick=()=>{S.opts.calm=!S.opts.calm;opts();save()};
$('bSet').onclick=()=>{Au.unlock();$('msg').textContent='';ov('set',true)};$('setX').onclick=()=>ov('set',false);
$('ex').onclick=()=>{save();const c=$('code');c.value=FB.Save.exp(S);c.focus();c.select();$('msg').textContent='Copie ce code et garde-le.'};
$('im').onclick=()=>{try{FB.Save.save(FB.Save.imp($('code').value));location.reload()}catch(e){$('msg').textContent='Code invalide.'}};
/* ---------- Boucle, pause, démarrage ---------- */
function resize(){const calm=S.opts.calm,d=Math.min(devicePixelRatio||1,calm?1:2),sc=calm?.75:1;R.size(innerWidth*d*sc|0,innerHeight*d*sc|0);fx.width=innerWidth*d|0;fx.height=innerHeight*d|0;f2.setTransform(d,0,0,d,0,0)}
addEventListener('resize',resize);
let last=0,run=true;
function frame(ts){if(!run)return;window.FBready=true;requestAnimationFrame(frame);if(S.opts.calm&&ts-last<32)return;
 let dt=Math.min((ts-last)/1000,.05);last=ts;if(slow>0){slow-=dt;dt*=.3}if(!paused)update(dt);render()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){run=false;save()}else if(!run){run=true;last=performance.now();requestAnimationFrame(frame)}});
addEventListener('pagehide',save);setInterval(save,C.saveEvery*1000);
addEventListener('pointerdown',()=>Au.unlock(),{passive:true});
(function(){const c=document.createElement('canvas');c.width=c.height=180;const x=c.getContext('2d');x.fillStyle='#9be0ff';x.fillRect(0,0,180,180);
 x.fillStyle='#fff1d6';x.fillRect(75,90,30,60);x.fillStyle='#ff5a5f';x.fillRect(40,55,100,45);x.strokeStyle='#2b3a4a';x.lineWidth=8;x.strokeRect(75,90,30,60);x.strokeRect(40,55,100,45);$('ti').href=c.toDataURL('image/png')})();
build(S.zone);S.items.forEach(a=>spawnItem(a[0],a[1],a[2],true,a[3]));
opts();toolUI();achUI();shopRefresh();if(zone>=0)say("Maintiens ✊ devant un champignon pour l'arracher, ramasse-le, puis rapporte-le à mon comptoir !");
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
requestAnimationFrame(t=>{last=t;requestAnimationFrame(frame)});
})();
