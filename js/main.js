/* main.js : monde, gameplay (arracher, ramasser, vendre), boutique, réglages, boucle de jeu. */
(function(){'use strict';
const FB=window.FB,C=FB.CFG,In=FB.In,Au=FB.Au,P=C.pal,$=id=>document.getElementById(id);
const cv=$('gl'),fx=$('fx'),f2=fx.getContext('2d');let R=null;
try{R=FB.Renderer(cv,3000)}catch(e){console.error(e)}
if(!R){$('err').hidden=false;return}
let S=FB.Save.load(),st=C.stats(S.lv,S.zones);
const fmt=n=>{if(n<1000)return Math.floor(n)+'';const e=Math.floor(Math.log10(n)/3);if(e>4)return n.toExponential(2).replace('.',',').replace('e+','e');
 return(+(n/Math.pow(1000,e)).toFixed(2)+['K','M','B','T'][e-1]).toString().replace('.',',')};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* ---------- Monde (généré par code, déterministe) ---------- */
const rnd=rng(C.field.seed),mush=[],grass=[],clouds=[],STAND={x:-7,z:9};
for(let i=0;i<C.field.n;i++)mush.push({i,x:(rnd()*2-1)*C.field.size,z:(rnd()*2-1)*C.field.size-4,s:.8+rnd()*.7,w:0,gone:S.gone.indexOf(i)>=0});
for(let i=0;i<260;i++)grass.push({x:(rnd()*2-1)*34,z:(rnd()*2-1)*34,h:.3+rnd()*.4,k:.85+rnd()*.3});
for(let i=0;i<6;i++)clouds.push({x:(rnd()*2-1)*40,y:14+rnd()*5,z:-25-rnd()*20,s:3+rnd()*3});
/* ---------- Pools (aucune allocation en jeu) ---------- */
const mkp=n=>Array.from({length:n},()=>({a:0})),items=mkp(64),parts=mkp(200),fl=mkp(20);
const get=p=>{for(const o of p)if(!o.a)return o;return null};
const pl={x:0,z:9,yaw:0,pit:0,bob:0};
let T=0,carried=S.carried,cval=S.cval,prog=0,tgt=null,combo=0,comboT=0,shk=0,slow=0,paused=false,lastFull=-9,shown=S.money,shopT=0,lm='',lb='',lf='',lastVP=null;
/* ---------- Effets ---------- */
function spawnItem(x,z,s,landed){const o=get(items);if(!o)return;o.a=1;o.x=x;o.z=z;o.s=s;o.land=landed?1:0;o.y=landed?.25:.6;o.vy=landed?0:7+Math.random()*2;o.vx=landed?0:(Math.random()-.5)*3;o.vz=landed?0:(Math.random()-.5)*3}
S.items.forEach(a=>spawnItem(a[0],a[1],a[2],true));
function burst(x,y,z,col,n,sp){sp=sp||3;if(S.opts.calm)n=Math.ceil(n/2);for(let i=0;i<n;i++){const o=get(parts);if(!o)return;const a=Math.random()*6.28;
 o.a=1;o.x=x;o.y=y;o.z=z;o.vx=Math.cos(a)*sp*Math.random();o.vz=Math.sin(a)*sp*Math.random();o.vy=2+Math.random()*sp;o.l=.7+Math.random()*.5;o.col=col}}
function floater(txt,col,x,y,z){const o=get(fl);if(!o)return;o.a=1;o.txt=txt;o.col=col;o.l=1.1;o.sc=x===undefined;o.x=o.sc?innerWidth/2:x;o.y=o.sc?innerHeight*.36:y;o.z=z}
function say(t){const e=$('talk');e.textContent='🐌 Gérard : '+t;e.className='';void e.offsetWidth;e.className='show'}
function banner(t){const e=$('banner');e.textContent=t;e.className='';void e.offsetWidth;e.className='show'}
function celebrate(){banner('🔑 PRAIRIE NETTOYÉE !');say("Clé obtenue ! Bonus global +10 %. Le Hub s'ouvrira à la prochaine livraison.");
 const cs=[P.cap,P.gold,P.grass,P.stem];for(let i=0;i<80;i++){const o=get(parts);if(!o)break;o.a=1;o.x=pl.x+(Math.random()-.5)*8;o.y=5+Math.random()*3;o.z=pl.z-2-Math.random()*6;o.vx=(Math.random()-.5)*2;o.vy=0;o.vz=(Math.random()-.5)*2;o.l=2+Math.random();o.col=cs[i%4]}
 slow=.6;shk=.3;Au.fan();Au.buzz(60)}
function save(){S.carried=carried;S.cval=cval;S.items=items.filter(o=>o.a).slice(0,60).map(o=>[+o.x.toFixed(1),+o.z.toFixed(1),+o.s.toFixed(2)]);FB.Save.save(S)}
/* ---------- Actions ---------- */
function pop(m){m.gone=true;S.gone.push(m.i);m.w=0;tgt=null;prog=0;spawnItem(m.x,m.z,m.s);
 burst(m.x,.3,m.z,P.soil,10);burst(m.x,.6,m.z,P.stem,6);Au.pop(combo);Au.buzz(15);combo++;comboT=3;if(!S.opts.calm)shk=Math.max(shk,.12);floater('Pop !','#fff1d6',m.x,1.2,m.z)}
const cost=u=>Math.floor(u.base*Math.pow(u.g,S.lv[u.id]));
const cheapest=()=>{let r=null;C.up.forEach(u=>{if(S.lv[u.id]<u.max&&(!r||cost(u)<cost(r)))r=u});return r};
function buy(u){if(S.lv[u.id]>=u.max)return;const c=cost(u);if(S.money<c){Au.tone(150,.12,'square',.08);return}
 S.money-=c;S.lv[u.id]++;st=C.stats(S.lv,S.zones);Au.buy();Au.buzz(15);burst(pl.x,1.2,pl.z,P.gold,16,4);shk=.1;shopRefresh();save()}
/* ---------- Mise à jour ---------- */
function update(dt){T+=dt;
 pl.yaw-=In.dyaw;pl.pit=Math.max(-1.2,Math.min(1.2,pl.pit-In.dpit));In.dyaw=In.dpit=0;
 const fx_=-Math.sin(pl.yaw),fz_=-Math.cos(pl.yaw),rx=Math.cos(pl.yaw),rz=-Math.sin(pl.yaw),mf=-In.mz,mr=In.mx;
 pl.x=Math.max(-33,Math.min(33,pl.x+(fx_*mf+rx*mr)*st.speed*dt));pl.z=Math.max(-33,Math.min(33,pl.z+(fz_*mf+rz*mr)*st.speed*dt));
 if(Math.hypot(mf,mr)>.1)pl.bob+=dt*9;
 let best=null,bd=1e9;
 for(const m of mush){if(m.gone)continue;const dx=m.x-pl.x,dz=m.z-pl.z,d=Math.hypot(dx,dz);if(d<st.reach+.5&&d<bd&&(dx*fx_+dz*fz_)/(d||1)>.55){bd=d;best=m}}
 if(best!==tgt){if(tgt)tgt.w=0;tgt=best;prog=0}
 if(tgt&&In.act){const p0=prog;prog+=dt/st.pull;tgt.w=Math.min(prog,1);if(Math.floor(prog*8)!==Math.floor(p0*8))Au.tick(Math.min(prog,1))}
 else{prog=Math.max(0,prog-dt*3);if(tgt)tgt.w=prog}
 if(tgt&&prog>=1)pop(tgt);
 comboT-=dt;if(comboT<=0)combo=0;
 for(const o of items){if(!o.a)continue;
  if(!o.land){o.vy-=22*dt;o.y+=o.vy*dt;o.x+=o.vx*dt;o.z+=o.vz*dt;if(o.y<.25&&o.vy<0){o.y=.25;o.vy=-o.vy*.45;o.vx*=.7;o.vz*=.7;if(o.vy<1.2){o.vy=0;o.land=1}}}
  const dx=pl.x-o.x,dz=pl.z-o.z,d=Math.hypot(dx,dz);
  if(o.land&&d<st.reach*.7+.6){if(carried<st.bag){if(d<.9){o.a=0;carried++;cval+=C.base.price*o.s;Au.get(combo);burst(o.x,.5,o.z,P.gold,3)}else{o.x+=dx/d*9*dt;o.z+=dz/d*9*dt}}
   else if(T-lastFull>2.5){lastFull=T;floater('Sac plein !','#ffd23f');say("Sac plein ! Apporte-moi ça au comptoir.")}}}
 if(carried>0&&Math.hypot(pl.x-STAND.x,pl.z-STAND.z)<3.4){const g=cval*st.mult;S.money+=g;S.sold+=carried;floater('+'+fmt(g)+' 🪙','#ffd23f');
  burst(STAND.x,2,STAND.z,P.gold,16,4);Au.sell();Au.buzz(25);carried=0;cval=0;shk=Math.max(shk,.06);
  const m=C.story[S.msg];if(m&&S.sold>=m.at){S.msg++;say(m.t)}
  if(S.sold>=C.field.n&&S.zones<1){S.zones=1;st=C.stats(S.lv,S.zones);celebrate()}save()}
 for(const o of parts){if(!o.a)continue;o.vy-=9*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.l-=dt;if(o.y<0){o.y=0;o.vy*=-.3}if(o.l<=0)o.a=0}
 for(const o of fl){if(!o.a)continue;o.l-=dt;if(o.sc)o.y-=40*dt;else o.y+=dt;if(o.l<=0)o.a=0}
 shk=Math.max(0,shk-dt*1.2);shown+=(S.money-shown)*Math.min(1,dt*8);
 const m1='🪙 '+fmt(Math.floor(shown)),b1='🎒 '+carried+'/'+st.bag,f1='🍄 '+S.sold+'/'+C.field.n+(S.zones?' 🔑':'');
 if(m1!==lm){lm=m1;$('money').textContent=m1}if(b1!==lb){lb=b1;$('bag').textContent=b1}if(f1!==lf){lf=f1;$('field').textContent=f1}
 shopT-=dt;if(shopT<=0){shopT=.4;shopRefresh()}}
/* ---------- Rendu ---------- */
function render(){const k=(Math.sin(T/C.dayLen*6.283)+1)/2*.7,sky=P.sky.map((v,i)=>v+(P.dusk[i]-v)*k),lum=1-k*.45,calm=S.opts.calm;
 R.begin();R.box(0,-.5,0,90,1,90,P.grass);
 for(let i=0;i<grass.length;i+=calm?2:1){const g=grass[i];R.box(g.x,g.h/2,g.z,.12,g.h,.12,P.grass,0,calm?0:.3,g.k)}
 for(const c of clouds){c.x+=.004;if(c.x>45)c.x=-45;R.box(c.x,c.y,c.z,c.s*1.6,c.s*.5,c.s,[1,1,1])}
 const sx=STAND.x,sz=STAND.z;R.box(sx,.5,sz,2.4,1,1.2,P.wood);R.box(sx-1.1,1.4,sz-.5,.15,2.8,.15,P.wood);R.box(sx+1.1,1.4,sz-.5,.15,2.8,.15,P.wood);R.box(sx,2.9,sz-.2,2.9,.18,1.7,P.cap);
 const gb=Math.sin(T*2)*.03;R.box(sx,.4+gb,sz-1.2,.5,.5,1.1,P.stem);R.box(sx,.85+gb,sz-1.35,.7,.7,.7,P.gold,T*.1);R.box(sx-.12,1.15+gb,sz-.7,.06,.3,.06,P.stem,0,.1);R.box(sx+.12,1.15+gb,sz-.7,.06,.3,.06,P.stem,0,.1);
 for(const m of mush){if(m.gone)continue;const s=m.s,w=m.w,sh=Math.sin(T*45)*.05*w*s,q=1+.3*w,lift=w*.25*s;
  R.box(m.x,.011,m.z,s*1.1,.02,s*1.1,P.grass,0,0,.7);R.box(m.x+sh,.25*s*q+lift,m.z,.3*s,.5*s*q,.3*s,P.stem);
  R.box(m.x+sh,.5*s*q+lift+.17*s,m.z,.95*s,.36*s,.95*s,P.cap);R.box(m.x+sh,.5*s*q+lift+.38*s,m.z,.3*s,.06*s,.3*s,P.stem)}
 for(const o of items)if(o.a){const s=o.s*.6,y=o.y+(o.land?Math.sin(T*3+o.x)*.05:0);R.box(o.x,y,o.z,.3*s,.5*s,.3*s,P.stem,T*2);R.box(o.x,y+.32*s,o.z,.95*s,.36*s,.95*s,P.cap,T*2)}
 for(const o of parts)if(o.a)R.box(o.x,o.y,o.z,.12,.12,.12,o.col);
 const sh=calm?0:shk,e=[pl.x+(Math.random()-.5)*sh,1.6+(calm?0:Math.sin(pl.bob)*.04)+(Math.random()-.5)*sh,pl.z],cp=Math.cos(pl.pit);
 const f3=[-Math.sin(pl.yaw)*cp,Math.sin(pl.pit),-Math.cos(pl.yaw)*cp],gs=.16+.012*S.lv.tool,pq=(tgt&&In.act)?Math.sin(T*50)*.01*prog:0;
 for(const sd of[-1,1])R.box(e[0]+f3[0]*.7+Math.cos(pl.yaw)*.3*sd+pq,e[1]+f3[1]*.7-.3+(In.act?.12*Math.min(prog,1):0),e[2]+f3[2]*.7-Math.sin(pl.yaw)*.3*sd,gs,gs,gs*1.5,P.gold,pl.yaw);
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
function ov(id,show){$(id).hidden=!show;paused=!$('shop').hidden||!$('set').hidden;In.act=false}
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
function frame(ts){if(!run)return;requestAnimationFrame(frame);if(S.opts.calm&&ts-last<32)return;
 let dt=Math.min((ts-last)/1000,.05);last=ts;if(slow>0){slow-=dt;dt*=.3}if(!paused)update(dt);render()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){run=false;save()}else if(!run){run=true;last=performance.now();requestAnimationFrame(frame)}});
addEventListener('pagehide',save);setInterval(save,C.saveEvery*1000);
addEventListener('pointerdown',()=>Au.unlock(),{passive:true});
(function(){const c=document.createElement('canvas');c.width=c.height=180;const x=c.getContext('2d');x.fillStyle='#9be0ff';x.fillRect(0,0,180,180);
 x.fillStyle='#fff1d6';x.fillRect(75,90,30,60);x.fillStyle='#ff5a5f';x.fillRect(40,55,100,45);x.strokeStyle='#2b3a4a';x.lineWidth=8;x.strokeRect(75,90,30,60);x.strokeRect(40,55,100,45);$('ti').href=c.toDataURL('image/png')})();
opts();shopRefresh();say("Maintiens ✊ devant un champignon pour l'arracher, ramasse-le, puis rapporte-le à mon comptoir !");
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
requestAnimationFrame(t=>{last=t;requestAnimationFrame(frame)});
})();
