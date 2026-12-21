// config.js : TOUT l'équilibrage est ici. Couleurs en [r,g,b] de 0 à 1.
(window.FB=window.FB||{}).CFG={
  version:2,saveEvery:10,dayLen:150,
  pal:{sky:[.61,.88,1],dusk:[.98,.62,.55],grass:[.49,.85,.35],soil:[.45,.3,.2],cap:[1,.35,.37],stem:[1,.95,.84],gold:[1,.82,.25],wood:[.71,.45,.24],bot:[.55,.75,.95]},
  base:{price:3},                          // prix d'un champignon = 3 × taille × prix de zone
  // Zones : n champignons, size = demi-largeur, val = bonus de gains, pull = facteur de temps d'arrachage (bonus global une fois nettoyée)
  zones:[
   {name:'Prairie',n:60,size:11,seed:7,trees:5,grass:[.49,.85,.35],sky:[.61,.88,1],price:1,val:.1,bonus:'+10 % de gains',msg:"Clé obtenue ! +10 % de gains pour toujours. Direction le Hub !"},
   {name:'Forêt Rigolote',n:100,size:13,seed:21,trees:28,grass:[.3,.68,.42],sky:[.58,.82,.92],price:1.8,pull:.9,bonus:'arrachage 10 % plus rapide',msg:"Deuxième clé ! Tu arraches 10 % plus vite, pour toujours."}],
  soon:['Marais','Montagne','Désert','Volcan'],   // zones annoncées (prochains lots)
  // coût = base × g^niveau
  up:[{id:'tool',name:'Gants',icon:'🧤',base:8,g:1.5,max:8,desc:'Arrachent plus vite'},
      {id:'bag',name:'Sac',icon:'🎒',base:6,g:1.45,max:10,desc:'+2 champignons portés'},
      {id:'legs',name:'Bottes',icon:'👢',base:12,g:1.5,max:8,desc:'Courent plus vite'},
      {id:'reach',name:'Portée',icon:'🧲',base:10,g:1.5,max:8,desc:'Arrache et ramasse de plus loin'},
      {id:'comb',name:'Peigne',icon:'🪮',base:60,g:1.7,max:6,desc:'Nouvel outil : arrache un groupe d’un coup'},
      {id:'bot',name:'Boulon',icon:'🤖',base:90,g:1.8,max:6,desc:'Un robot de plus qui arrache pour toi'},
      {id:'botspd',name:'Turbo Boulon',icon:'⚡',base:70,g:1.6,max:8,desc:'Les robots arrachent plus vite'}],
  stats(l,k){let v=1,p=1;C.zones.forEach((z,i)=>{if(k[i]){v+=z.val||0;p*=z.pull||1}});
   return{pull:Math.pow(.85,l.tool)*p,bag:3+2*l.bag,speed:4+.4*l.legs,reach:2+.3*l.reach,mult:v,comb:l.comb>0?2+l.comb:1,bots:l.bot,botT:3/(1+.25*l.botspd)}},
  ach:[{id:'pop',n:'Premier pop'},{id:'combo',n:'Combo ×10'},{id:'sold50',n:'50 vendus'},{id:'sold500',n:'500 vendus'},{id:'comb',n:'Peigne débloqué'},
       {id:'bot',n:'Premier robot'},{id:'jump',n:'20 sauts'},{id:'z1',n:'Prairie nettoyée'},{id:'z2',n:'Forêt nettoyée'}],
  story:[{at:1,t:"Mon premier client ! Je t'offre mon plus beau sourire. Il est gluant."},
         {at:20,t:"Tu arraches vite. Les champignons commencent à avoir peur de toi."},
         {at:60,t:"Pssst : au Hub, la porte de la Forêt s'ouvre avec une clé. Je dis ça, je dis rien."},
         {at:150,t:"Mes clients disent que tes champignons sont « terreux ». C'est un compliment."}]
};
const C=window.FB.CFG;
