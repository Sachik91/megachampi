/* save.js : localStorage, versionné avec migration, export/import en texte. */
(function(){const FB=window.FB,C=FB.CFG,KEY='mc_save';
const fresh=()=>({v:C.version,money:0,sold:0,zones:0,msg:0,carried:0,cval:0,gone:[],items:[],lv:{tool:0,bag:0,legs:0,reach:0},opts:{vol:.7,sens:1,calm:false,mute:false},t:Date.now()});
function migrate(r){const f=fresh();r.lv=Object.assign(f.lv,r.lv||{});r.opts=Object.assign(f.opts,r.opts||{});r=Object.assign(f,r);/* if(r.v<2){ migration future } */r.v=C.version;return r}
FB.Save={load(){try{const r=JSON.parse(localStorage.getItem(KEY));return r?migrate(r):fresh()}catch(e){return fresh()}},
 save(S){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},
 exp(S){return btoa(unescape(encodeURIComponent(JSON.stringify(S))))},
 imp(c){return migrate(JSON.parse(decodeURIComponent(escape(atob(c.trim())))))}};})();
