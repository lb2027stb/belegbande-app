'use strict';
// All monetary values in cents. Keep these IDs stable for shared links and local saves.
const FILES=[
  {id:1, missing:5, clock:18, culprit:1, other:3, paper:3570},
  {id:2, missing:7, clock:32, culprit:0, other:1, paper:5710},
  {id:3, missing:3, clock:41, culprit:3, other:0, paper:2720}
];
const tape=[14850,3720,20000,1995,125000,8640,31200,4725];
const names=['Succi','Luzi','Fenri','Simba'];
const faces=['3% 35%','28% 35%','60.8% 26.4%','93% 32%'];
const money=n=>(n/100).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2});
const time=n=>'21:'+String(n).padStart(2,'0');
function makeCase(idx){
  const {id,missing,clock,culprit,other,paper:split1}=FILES[idx];
  const split2=tape[0]-split1;
  const witness=[0,1,3].find(v=>v!==culprit&&v!==other);
  const owner=['Bürobedarf','Kurier','Schlüsseldienst','Kabel','Bürostuhl','Druckertoner','Regal','Kaffeerösterei'][missing];
  const slips=[['Bürostuhl',125000],['Papier',split1],['Kabel',1995],['Regal',31200],['Kurier',3720],['Schlüssel',20000],['Kaffee',4725],['Ordner',split2],['Druckertoner',8640]].filter(a=>a[1]!==tape[missing]);
  const times=[clock+7,clock-7,clock+14,clock];
  const statements=[];
  statements[witness]=names[culprit]+' war am Scanner.';
  statements[culprit]=names[other]+' war am Scanner.';
  statements[2]='Ich hatte nur die Rechenrolle im Maul.';
  statements[other]=names[culprit]+' lügt.';
  return {id,missing,clock,culprit,other,witness,owner,split1,split2,slips,
    times:times.slice(idx).concat(times.slice(0,idx)),statements};
}
if(typeof module!=='undefined') module.exports={makeCase,tape,names,FILES};
