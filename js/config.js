// config.js : TOUT l'équilibrage est ici. Couleurs en [r,g,b] de 0 à 1.
(window.FB=window.FB||{}).CFG={
  version:1,saveEvery:10,dayLen:150,
  pal:{sky:[.61,.88,1],dusk:[.98,.62,.55],grass:[.49,.85,.35],soil:[.45,.3,.2],cap:[1,.35,.37],stem:[1,.95,.84],gold:[1,.82,.25],wood:[.71,.45,.24]},
  field:{n:60,size:11,seed:7},            // zone 1 : nombre de champignons, demi-largeur
  base:{price:3},                         // prix d'un champignon (× sa taille)
  zoneBonus:.10,                          // +10 % global par zone nettoyée
  // coût = base × g^niveau
  up:[{id:'tool',name:'Gants',icon:'🧤',base:8,g:1.5,max:8,desc:'Arrachent plus vite'},
      {id:'bag',name:'Sac',icon:'🎒',base:6,g:1.45,max:10,desc:'+2 champignons portés'},
      {id:'legs',name:'Bottes',icon:'👢',base:12,g:1.5,max:8,desc:'Courent plus vite'},
      {id:'reach',name:'Portée',icon:'🧲',base:10,g:1.5,max:8,desc:'Arrache et ramasse de plus loin'}],
  stats(l,z){return{pull:Math.pow(.85,l.tool),bag:3+2*l.bag,speed:4+.4*l.legs,reach:2+.3*l.reach,mult:1+C.zoneBonus*z}},
  story:[{at:1,t:"Mon premier client ! Je t'offre mon plus beau sourire. Il est gluant."},
         {at:20,t:"Tu arraches vite. Les champignons commencent à avoir peur de toi."},
         {at:40,t:"Plus que quelques-uns. Ils se cachent derrière leurs chapeaux."}]
};
const C=window.FB.CFG;
