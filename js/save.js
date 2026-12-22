/* save.js : localStorage, versionné (v2) avec migration depuis la v1, export/import en texte. */
(function(){const FB=window.FB,C=FB.CFG,KEY='mc_save',z6=()=>[0,0,0,0,0,0];
const fresh=()=>({v:C.version,money:0,zs:z6(),keys:z6(),cb:z6(),cval:0,msg:0,gone:{},items:[],zone:-1,tool:0,jumps:0,ach:{},
 lv:{tool:0,bag:0,legs:0,reach:0,comb:0,bot:0,botspd:0},opts:{vol:.7,sens:1,calm:false,mute:false},t:Date.now()});
function migrate(r){const f=fresh();
 if((r.v||1)<2){r.gone={0:r.gone||[]};r.zs=[r.sold||0,0,0,0,0,0];r.keys=[r.zones?1:0,0,0,0,0,0];r.cb=[r.carried||0,0,0,0,0,0];r.items=[];r.zone=-1;delete r.sold;delete r.zones}
 r.lv=Object.assign(f.lv,r.lv||{});r.opts=Object.assign(f.opts,r.opts||{});r=Object.assign(f,r);r.v=C.version;return r}
FB.Save={load(){try{const r=JSON.parse(localStorage.getItem(KEY));return r?migrate(r):fresh()}catch(e){return fresh()}},
 save(S){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},
 exp(S){return btoa(unescape(encodeURIComponent(JSON.stringify(S))))},
 imp(c){return migrate(JSON.parse(decodeURIComponent(escape(atob(c.trim())))))}};})();
