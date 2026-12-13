'use strict';
const app=document.querySelector('#app'),pop=document.querySelector('#pop');
const paths={
 share:'<path d="M12 15V2m0 0L7 7m5-5 5 5M6 10H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-2"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
 home:'<path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 paw:'<g fill="currentColor" stroke="none"><ellipse cx="4.3" cy="10" rx="2.4" ry="3.3" transform="rotate(-20 4 10)"/><ellipse cx="9" cy="5.6" rx="2.3" ry="3.6"/><ellipse cx="15.5" cy="5.8" rx="2.3" ry="3.5"/><ellipse cx="20" cy="10.3" rx="2.2" ry="3.2" transform="rotate(19 20 10)"/><path d="M5 18C5 15 9 10 12 10S19 15 19 18C19 21 16 22 13 21Q12 20 11 21C8 22 5 21 5 18"/></g>',
 off:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
 on:'<path d="M11 4 5 9H2v6h3l6 5zM15 8q5 4 0 8m3-11q8 7 0 14"/>',
 image:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="m4 17 6-7 4 5 2-2 4 5M14 7h1"/>',
 glass:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6"/>',
 watch:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 paper:'<path d="M4 3h16v18l-4-2-4 2-4-2-4 2zM8 8h8M8 12h8"/>',
 reset:'<path d="M4 9a9 9 0 1 1 1 9M4 3v6h6"/>',
 check:'<path d="m4 12 5 5L20 6"/>'
};
const svg=(k,w=20)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[k]+'</svg>';
let act=0,choice=-1,misses=0,helped=new Set(),ctx,sound=false,theme,round=fileFromURL();
const icon=(k,t,fn)=>'<button aria-label="'+t+'" class="icon" onclick="'+fn+'()">'+svg(k)+'<span>'+t+'</span></button>';
function header(){
 return '<header><div class="brand">'+svg('paw')+(act?'Die Belegbande':'Fall 01')+'</div><div class="controls">'+(act?icon('home','Startseite','home'):icon('home','Fallauswahl','seasonHome'))+icon('image','Plakat','poster')+'<div id="audio">'+audioButton()+'</div></div></header>'
}
const audioButton=()=>icon(sound?'on':'off',sound?'Ton an':'Ton aus','volume');
function note(hz,dur=.15,vol=.08,delay=0,wave='sine'){
 if(!sound||!ctx)return;
 let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
 o.type=wave;o.frequency.value=hz;o.connect(g);g.connect(ctx.destination);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.start(t);o.stop(t+dur+.01)
}
function music(){
 if(!sound||document.hidden)return;
 const tune=[146.83,220,293.66,349.23,329.63,220,261.63,246.94];
 tune.forEach((v,i)=>{note(v,.54,.028,i*.34,'triangle');if(i%2===0)note(v/2,.7,.039,i*.34)});
}
function volume(){
 try{
 ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
 sound=!sound;clearInterval(theme);
 if(sound){ctx.resume();music();theme=setInterval(music,4900)}else ctx.suspend();
 document.querySelector('#audio').innerHTML=audioButton();
 }catch(e){document.querySelector('#audio').textContent='Kein Ton verfügbar'}
}
function modal(markup,kind){
 pop.innerHTML=markup;pop.setAttribute('aria-label',kind);if(!pop.open)pop.showModal();pop.scrollTop=0
}
pop.addEventListener('click',e=>{if(e.target===pop&&pop.querySelector('img'))pop.close()});
function poster(){modal('<img src="plakat.webp" alt="Die vier Katzen auf dem Schreibtisch. Fenri hält die Rechenrolle im Maul."><button class="close" aria-label="Schließen" onclick="pop.close()">'+svg('close')+'</button>','Kinoplakat')}
function restart(){
 modal('<div class="result"><h2>Neu ermitteln?</h2><p>Wenn du neu beginnst, wird dein bisheriger Spielstand für diese Variante gelöscht.</p><button class="main" onclick="start(true)">Neu beginnen</button><button class="plain" onclick="pop.close()">Abbrechen</button></div>','Neu ermitteln');
}
function home(){
 pop.close();act=0;window.scrollTo(0,0);
 const mark=readSave(round);
 app.className='cover';
 const savedLinks=FILES.map((f,i)=>i===round||!readSave(i)?'':'<button class="plain" onclick="resumeCase('+i+')">Variante '+f.id+' fortsetzen</button>').join('');
 const install=standalone()?'':'<button class="install" onclick="installPanel()">'+svg('phone',18)+'Als App installieren</button>';
 app.innerHTML=header()+'<div class="still"><img src="cover.webp" fetchpriority="high" alt="Succi, Luzi, Fenri und Simba zwischen den Kanzleiakten"></div>'+
 '<section class="intro"><div class="mini">Fall 01 · Der fehlende Beleg</div><h1><span>Die</span> Belegbande</h1><p>Vier Katzen, acht Zahlungen und ein verschwundener Beleg. Wer hat ihn aus dem Scanner gefischt?</p>'+
 (mark?'<div class="saved">Akt '+['','I','II','III'][mark.act]+' von III · '+(storageOK?'Spielstand gespeichert':'Diese Sitzung')+'<button class="plain" onclick="restart()">Neu starten</button></div>':'')+
 '<div class="home-actions"><button class="main" onclick="start()">'+svg('glass',22)+(mark?'Weiterspielen':'Ermittlung starten')+'</button>'+
 '<button class="share-btn" onclick="sharePanel()">'+svg('share',19)+'Teilen</button></div>'+
 '<div class="under"><div class="counter">'+svg('watch',17)+'3–5 Minuten</div>'+install+'</div>'+(savedLinks?'<div class="under">'+savedLinks+'</div>':'')+'</section>'+
 '<div class="foot"><span>Succi &nbsp; · &nbsp; Luzi &nbsp; · &nbsp; Fenri &nbsp; · &nbsp; Simba</span><span>Berlin-Spandau, nach Feierabend</span></div>'
}
let slips,missing,clock,culprit,witness,other,split1,split2,owner,times,statements;
function start(fresh=false){
 if(fresh)removeSave(round);
 const mark=readSave(round);
 ({slips,missing,clock,culprit,witness,other,split1,split2,owner,times,statements}=makeCase(round));
 misses=mark?.misses||0;helped=new Set(mark?.helped||[]);
 go(mark?.act||1,mark);
}
function nextCase(){
 resumeCase((round+1)%FILES.length)
}
function resumeCase(index){
 round=index;
 history.replaceState(null,'',location.pathname+'#fall-'+FILES[round].id);
 start()
}

function voucher(){
 return '<div class="cols"><div><div class="paper"><div class="row"><h3>Rechenrolle</h3><span class="note">Blatt 01</span></div><div class="line note"><span>Abgänge in €</span><span>Pos. 01–08</span></div><div class="ticket">'+tape.map((n,i)=>'<button data-answer="'+i+'" aria-pressed="false" onclick="pick('+i+')"><span>0'+(i+1)+'</span>'+money(n)+'</button>').join('')+'</div><div class="row line"><span>Summe</span><b>'+money(tape.reduce((a,b)=>a+b))+' €</b></div></div></div>'+
 '<div><div class="sect">'+svg('paper',24)+'Belege im Ordner</div><p class="muted">Tippe zugeordnete Belege zum Abhaken an.</p><div class="vouchers">'+slips.map(([n,v])=>'<button class="voucher" aria-pressed="false" onclick="tick(this)"><small>'+n+'</small>'+money(v)+' €</button>').join('')+'</div><div class="row" style="margin-top:13px;font-size:15px;color:var(--low)"><span>Abgehakt</span><span id="sum">0 von 8</span></div></div></div>'
}
function tick(el){
 const used=el.classList.toggle('used');
 el.setAttribute('aria-pressed',String(used));
 sumSlips();save();note(used?670:430,.09,.04)
}
function sumSlips(){
 let count=0,total=0;
 document.querySelectorAll('.voucher').forEach((el,i)=>{
  if(el.classList.contains('used')){total+=slips[i][1];count++}
 });
 document.querySelector('#sum').textContent=count+' von 8 · '+money(total)+' €';
}
function timing(){
 return '<div class="cols"><div class="paper"><div class="row"><h3>Scanner 02</h3><span class="note">Protokoll</span></div><div class="line note">Ausgabefach · Beleg 0'+(missing+1)+'</div><div class="number">'+time(clock+7)+'</div>Blatt entnommen<div class="line note"><span>Testscan</span><b>21:14 Uhr</b></div></div>'+
 '<div><div class="sect">'+svg('watch',23)+'Notiz vom Testlauf</div><p class="muted">Der Testscan startete laut Funkuhr um 21:07 Uhr. Die Abweichung der Scanneruhr blieb den ganzen Abend gleich.</p><h3 class="prompt">Wann verschwand der Beleg wirklich?</h3><div class="ticketTime vouchers">'+times.map(n=>'<button class="opt" aria-pressed="false" data-answer="'+n+'" onclick="pick('+n+')">'+time(n)+'</button>').join('')+'</div></div></div>'
}
function lineup(){
 return '<div class="cats">'+names.map((n,i)=>'<button class="cat" data-answer="'+i+'" aria-pressed="false" onclick="pick('+i+')"><span class="face" style="--pos:'+faces[i]+'"></span><span class="testimony"><b>'+n+'</b>„'+statements[i]+'“</span></button>').join('')+'</div>'
}
function go(n,mark){
 pop.close();act=n;choice=-1;app.className='desk';window.scrollTo(0,0);
 if(n===4){removeSave(round);finish();return}
 const a=[null,['Der fehlende Beleg','Fenri hält den Streifen der Rechenmaschine fest. Zu einer der ersten acht Zahlungen fehlt der Beleg. Zwei Belege wurden zusammen bezahlt. Wähle die ungeklärte Zahlung auf der Rolle.',voucher,'Betrag prüfen'],['Die falsche Uhr','Der Beleg über '+money(tape[missing])+' € war schon im Scanner. Das Gerät vermerkte die Entnahme, aber seine Uhr geht falsch. Vergleiche die beiden Zeiten des Testscans.',timing,'Uhrzeit prüfen'],['Vier Alibis','Um '+time(clock)+' Uhr war genau eine Katze am Scanner. Sie hat den Beleg genommen und lügt als Einzige. Alle anderen sagen die Wahrheit. Wen überführst du?',lineup,'Fall auflösen']][n];
 app.innerHTML=header()+'<section class="sheet"><div class="steps"><span>Akt '+['','I','II','III'][n]+' von III</span>'+[1,2,3].map(i=>'<i class="'+(i<=n?'on':'')+'"></i>').join('')+'</div><h2>'+a[0]+'</h2><p class="desc">'+a[1]+'</p>'+a[2]()+'<div class="action"><button id="submit" class="main" disabled onclick="check()">'+svg('check')+a[3]+'</button><button class="hint" id="hint" onclick="help()">Hinweis</button></div><div id="status" role="status"></div><div class="tip" hidden id="tip"></div></section>';
 restore(mark);save();note(261,.16);note(392,.25,.06,.12)
}
function pick(i){
 choice=i;document.querySelectorAll('[data-answer]').forEach(e=>{let b=+e.dataset.answer===i;e.classList.toggle('chosen',b);e.setAttribute('aria-pressed',String(b))});
 const submit=document.querySelector('#submit');submit.disabled=false;submit.innerHTML=svg('check')+['',money(tape[i]||0)+' € prüfen',time(i)+' prüfen',names[i]+' überführen'][act];
 document.querySelector('#status').textContent='';save();note(450,.12,.06)
}
function help(scroll=true){
 const el=document.querySelector('#tip'),btn=document.querySelector('#hint');
 if(!el.textContent){helped.add(act);el.textContent=['','Papier und Ordner wurden zusammen bezahlt. Oder ziehe die Summe aller acht Belege von der Summe auf der Rolle ab.','Die Scanneruhr zeigt beim Test eine spätere Zeit an. Ziehe die Differenz von der protokollierten Entnahme ab.','Die Aussagen von '+names[culprit]+' und '+names[other]+' widersprechen sich. Eine davon ist also die einzige Lüge. Was folgt daraus für die Aussage von '+names[witness]+'?'][act]}
 el.hidden=!el.hidden;btn.textContent=el.hidden?'Hinweis':'Ausblenden';
 save();if(!el.hidden&&scroll)el.scrollIntoView({block:'nearest',behavior:'smooth'})
}
function check(){
 if(choice<0)return;
 if(choice!==[null,missing,clock,culprit][act]){
 misses++;save();note(150,.25);note(110,.29,.06,.16);
 const st=document.querySelector('#status');
 st.textContent=['',choice===0?'Für diese Zahlung gehören zwei Belege zusammen.':'Für diesen Betrag gibt es einen einzelnen Beleg im Ordner.','Prüfe, welche der beiden Uhren beim Test vorausging.','Dann könnten die anderen drei Aussagen nicht alle wahr sein. Versuch es noch einmal.'][act];st.scrollIntoView({block:'nearest'});return}
 [293.66,369.99,440,587.33].forEach((v,i)=>note(v,.45,.075,i*.09));
 if(act===3){go(4);return}
 const b=act===1?['Richtig zugeordnet',money(tape[missing])+' Euro','Papier und Ordner ergeben zusammen '+money(split1)+' € + '+money(split2)+' € = 148,50 €. Nur Position 0'+(missing+1)+' fehlt. In der Scanliste findest du dazu den Eintrag „'+owner+'“.','Zum Scanner']:['Zeit abgeglichen',time(clock)+' Uhr','Die Scanneruhr geht sieben Minuten vor. Auf dem Foto von '+time(clock)+' Uhr hat Fenri die Rechenrolle im Maul. Aber wer hat das Original aus dem Scanner gezogen?','Katzen befragen'];
 modal('<div class="result"><div class="stamp">'+b[0]+'</div><h2>'+b[1]+'</h2><p>'+b[2]+'</p><button class="main" onclick="go('+(act+1)+')">'+b[3]+'</button></div>',b[0])
}
function finish(){
 const story=['Succi hat ihn in der Schublade unter dem Stempelkissen verstaut.','Luzi hat den Beleg unter den Tischtennisball geschoben. Als der Ball wegrollt, kommt das Original zum Vorschein.','','Simba hat ihn als Kopfkissen benutzt. Unter dem flauschigen Kinn liegt das Original.'];
 app.innerHTML=header()+'<section class="finish"><img src="plakat.webp" alt="Die Belegbande"><div><div class="mini">Fall gelöst · '+time(clock)+' Uhr</div><h2>'+names[culprit]+' war’s.</h2><p>'+story[culprit]+'</p><p>'+names[culprit]+' und '+names[other]+' widersprechen sich. Genau eine der beiden Aussagen ist die Lüge. Also sagt '+names[witness]+' die Wahrheit und überführt '+names[culprit]+'.</p><p style="font:30px/1.1 Hand;color:var(--gold)">„Den Beleg habe ich doch längst eingereicht.“</p><div class="counter">Variante '+FILES[round].id+' · '+helped.size+(helped.size===1?' Hinweis':' Hinweise')+' · '+misses+(misses===1?' Fehlversuch':' Fehlversuche')+'</div><button class="main" onclick="sharePanel()">'+svg('share')+'Fall teilen</button><button class="share-btn" onclick="nextCase()">'+svg('reset')+'Nächste Fallvariante</button><button class="hint" onclick="home()">Zur Startseite</button> <button class="hint" onclick="seasonHome()">Weiter zu Fall 02</button></div></section>';
}
