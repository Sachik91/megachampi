/* input.js : joystick flottant (gauche), regard par glisser (droite), bouton d'action (maintenir). Multi-touch via pointerId. */
(function(){const FB=window.FB,$=id=>document.getElementById(id);
const In=FB.In={mx:0,mz:0,dyaw:0,dpit:0,act:false,jump:false,run:false,sens:1};
const jz=$('jz'),jb=$('jb'),jt=$('jt');let jid=null,o={x:0,y:0};
const jm=e=>{let dx=e.clientX-o.x,dy=e.clientY-o.y;const l=Math.hypot(dx,dy);if(l>50){dx*=50/l;dy*=50/l}In.mx=dx/50;In.mz=dy/50;jt.style.transform='translate('+dx+'px,'+dy+'px)'};
jz.addEventListener('pointerdown',e=>{if(jid!==null)return;jid=e.pointerId;jz.setPointerCapture(jid);o={x:e.clientX,y:e.clientY};
 jb.style.left=o.x-60+'px';jb.style.top=o.y-60+'px';jb.style.bottom='auto';jb.style.opacity=1;jm(e)});
jz.addEventListener('pointermove',e=>{if(e.pointerId===jid)jm(e)});
const je=e=>{if(e.pointerId!==jid)return;jid=null;In.mx=In.mz=0;jt.style.transform='';jb.style.cssText='';};
jz.addEventListener('pointerup',je);jz.addEventListener('pointercancel',je);
const lz=$('lz');let lid=null,lx=0,ly=0;
lz.addEventListener('pointerdown',e=>{if(lid!==null)return;lid=e.pointerId;lz.setPointerCapture(lid);lx=e.clientX;ly=e.clientY});
lz.addEventListener('pointermove',e=>{if(e.pointerId!==lid)return;In.dyaw+=(e.clientX-lx)*.006*In.sens;In.dpit+=(e.clientY-ly)*.006*In.sens;lx=e.clientX;ly=e.clientY});
const le=e=>{if(e.pointerId===lid)lid=null};lz.addEventListener('pointerup',le);lz.addEventListener('pointercancel',le);
const a=$('act');a.addEventListener('pointerdown',e=>{In.act=true;try{a.setPointerCapture(e.pointerId)}catch(_){}});
const ae=()=>{In.act=false};a.addEventListener('pointerup',ae);a.addEventListener('pointercancel',ae);
const bj=$('jump'),br=$('run');bj.addEventListener('pointerdown',()=>{In.jump=true});
br.addEventListener('pointerdown',e=>{In.run=true;try{br.setPointerCapture(e.pointerId)}catch(_){}});const re=()=>{In.run=false};br.addEventListener('pointerup',re);br.addEventListener('pointercancel',re);
document.addEventListener('contextmenu',e=>e.preventDefault());})();
