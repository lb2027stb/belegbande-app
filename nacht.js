'use strict';
function seasonHome(){ location.hash='nacht' }
const NightCase=(()=>{

 const $=s=>document.querySelector(s),symbol=svg
 Object.assign(paths,{
   duo:'<circle cx="9" cy="8" r="3.3"/><path d="M2 20v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 4 5v1"/>',
   book:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18M3 8h4m-4 4h4m-4 4h4m5-9h5m-5 4h3"/>',
   play:'<path d="m6 3 14 9-14 9z" fill="currentColor"/>',pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
   lamp:'<path d="M8 16C8 13 5 13 5 9a7 7 0 0 1 14 0c0 4-3 4-3 7zM9 19h6m-5 3h4"/>',
   fish:'<path d="M2 7v10l6-5c4-5 9-6 14 0-5 6-10 5-14 0z"/><circle cx="17" cy="11.5" r=".7"/>',
   moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',
   star:'<path d="m12 2 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z"/>',
   left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
   box:'<path d="M4 8v12h16V8M2 3h20v5H2zm7 9h6"/>',
   card:'<path d="M3 15v6h18v-6m-9 1V2M6 10l6 6 6-6"/>',
   audio:'<path d="M2 10v4m4-8v12m4-15v18m4-13v8m4-11v14m4-9v4"/>',
   medal:'<circle cx="12" cy="9" r="6"/><path d="m8 14-2 8 6-3 6 3-2-8"/>'
 })
 const roles=['solo','tatort','archiv'], label={solo:'Solo',tatort:'Tatort',archiv:'Archiv'}
 const btn=(action,body,cls='',attrs='')=>`<button type="button" class="${cls}" data-n="${action}" ${attrs}>${body}</button>`
 const ic=(action,k,desc)=>btn(action,`${symbol(k)}<span>${desc}</span>`,'ni',`aria-label="${desc}" title="${desc}"`)
 const figure=(i,cls='')=>`<span aria-hidden="true" class="nf f${i} ${cls}"></span>`
 const pad=n=>String(n).padStart(2,'0')
 const hide=()=>pop.close()
 let mode='solo',g,side,stage,active=false,listening=false,trackTime=0,voice=null,invitation=''
 const other=m=>m==='tatort'?'archiv':'tatort'
 const soundbed=new Audio()
 soundbed.loop=true;soundbed.preload='none';soundbed.src='nachtmusik.mp3';soundbed.volume=.3
 const stopVoice=()=>{if(voice&&'speechSynthesis' in window)window.speechSynthesis.cancel();voice=null}
 function stopMedia(){
   stopVoice()
   const t=$('#tonband')
   if(t){trackTime=t.currentTime||0;t.pause()}
   listening=false
 }
 function playBed(){
   if(!active||!sound||listening||document.hidden){soundbed.pause();return}
   soundbed.play().catch(()=>{})
 }
 function tone(ok=true){(ok?[293.66,349.23,440,587.33]:[155.56,130.81]).forEach((v,i)=>note(v,.38,.04,i*.09))}
 function soundSwitch(){
   sound=!sound
   if(sound){
     try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();note(392,.2,.04)}catch{}
   }
   playBed()
   for(const e of document.querySelectorAll('[data-n="sound"]'))e.outerHTML=ic('sound',sound?'on':'off',sound?'Musik an':'Musik aus')
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMedia();playBed()})
 const id=m=>'belegbande:v3:nacht:'+m
 const mem=new Map()
 const blank=()=>({step:0,hints:[0,0,0,0,0],errors:0,seen:[],tab:0,choice:'',digits:'',order:[],answers:[],interviews:[],flipped:false,month:0,scan:0,adjust:[0,0],note:'',cleared:false,completed:false,updated:Date.now()})
 function get(m){
    let data=mem.get(m)
    try{data=JSON.parse(localStorage.getItem(id(m)))||data}catch{storageOK=false}
    if(!data||!Number.isInteger(data.step)||data.step<0||data.step>4||!Array.isArray(data.hints))return null
    return {...blank(),...data}
 }
 function write(){
    g.updated=Date.now();mem.set(mode,g)
    try{localStorage.setItem(id(mode),JSON.stringify(g))}catch{storageOK=false}
 }
 const head=(inGame=false)=>`<header class="nhead">
   ${btn(inGame?'leave':'about',symbol('paw',29)+'<span>Die Belegbande</span>','nbrand',inGame?'aria-label="Zur Fallauswahl"':'aria-label="Über die Belegbande"')}
   <nav>${inGame?ic('book','book','Fallakte'):''}
   ${ic('sound',sound?'on':'off',sound?'Musik an':'Musik aus')}
   ${inGame?ic('leave','home','Fallauswahl'):ic('share','share','Teilen')}</nav>
 </header>`
 function openDlg(title,body,eyebrow='Akte 02',extra=''){
   stopVoice()
   modal(`<section class="ndialog ${extra}">${closeButton()}<div class="over">${eyebrow}</div><h2>${title}</h2>${body}</section>`,title)
 }
 pop.addEventListener('close',()=>{if(active){stopVoice();playBed()}})
 function landing(){
   active=true;hide();stopMedia();trackTime=0;playBed()
   window.scrollTo(0,0)
   const m=roles.filter(v=>get(v)&&!get(v).completed).sort((a,b)=>get(b).updated-get(a).updated)[0]
   const old=FILES.findIndex((f,i)=>readSave(i))
   const done=roles.some(v=>get(v)?.completed)
   app.className='night launch'
   app.innerHTML=head()+`<div class="nart"><img src="nacht.webp" alt="Succi, Luzi, Fenri und Simba betrachten zwei Belege auf einer roten Mappe im nächtlichen Berlin."></div>
   <div class="nhero"><div class="ntag"><i></i> Fall 02 <b></b> Berlin-Spandau</div>
   <h1>Die doppelte<br><em>Rechnung</em></h1>
   <p>23:47 Uhr. Ein Beleg liegt doppelt vor. Um Mitternacht geht das Geld raus. Was haben vier Katzen damit zu tun?</p>
   <div class="ndata">${symbol('watch',17)} 10–15 Min. <s></s> ${symbol('duo',19)} 1–2 Personen</div>
   ${m?btn('enter:'+m,`${symbol('play',16)} Fortsetzen <small>${label[m]} · ${get(m).cleared?Math.min(get(m).step+2,5):get(m).step+1}/5</small>`,'nprimary wide'):''}
   <div class="nstart">${btn('enter:solo',symbol('glass')+(get('solo')?'Solofall':'Allein spielen'),m?'nsecondary':'nprimary')}${btn('duo',symbol('duo')+'Zu zweit','nsecondary')}</div>
   <div class="nextras">${!standalone()?btn('install',symbol('phone',17)+'Als App installieren','nlink'):''}${done?btn('awards',symbol('medal',17)+'Ergebnis','nlink'):btn('about',symbol('book',17)+'Spielregeln','nlink')}</div></div>
   <div class="nrail"><div class="nfiles"><a class="nclassic simbaTeaser" href="simba.html"><img src="simba-mini.webp" alt=""><span><small>${symbol('star',14)} Sonderfall · Solo</small><strong>Simba und der Stern im Fell</strong></span>${symbol('right',22)}</a>${btn('classic',`<img src="cover.webp" alt=""><span><small>Fall 01 &nbsp; / &nbsp; ${old>=0?'Spielstand vorhanden':'3–5 Min.'}</small><strong>Der fehlende Beleg</strong></span>${symbol('right',22)}`,'nclassic')}</div>
   <div class="cast">${names.map((n,i)=>btn('bio:'+i,figure(i)+n,'castItem')).join('')}</div></div>`
 }
 function about(){
  openDlg('So ermittelst du',`<p>Fünf Spuren führen durch die Nacht. Die Uhr gehört zur Geschichte. Du kannst dir Zeit lassen.</p>
  <h3>Allein</h3><p>Wechsle in jeder Runde zwischen Tatort und Archiv. Erst zusammen ergeben die Hinweise ein Bild.</p>
  <h3>Auf zwei Handys</h3><p>Wähle „Zu zweit“ und teile die zweite Rolle per Link oder QR-Code. Beschreibt euch eure Funde am Tisch oder am Telefon. Gebt die gleiche Lösung auf beiden Geräten ein.</p>
  <p>Die Fallakte sammelt eure Ergebnisse. Spielstände und Notizen bleiben auf dem jeweiligen Gerät. Es gibt keinen automatischen Abgleich.</p>${btn('close','Verstanden','nprimary wide')}`,'Spandau bei Nacht · Version 3.2')
 }
 function share(which,go=false){
   invitation=which
   const url=baseUrl+'#'+which
   const dual=which!=='nacht'
   openDlg(dual?'Einladung zum '+(which==='tatort'?'Tatort':'Archiv'):'Fall teilen',
     `<p>${dual?`Du übernimmst <b>${label[other(which)]}</b>. Dein Gegenüber scannt diesen Code oder öffnet den Link auf dem zweiten Gerät.`:'Vier Katzen. Ein nächtlicher Doppelgänger. Wer löst den Fall ohne Hinweis?'}</p>
     <div class="nqr"><img src="${which}.png" alt="QR-Code ${label[which]||'für den Fall'}"><div>
     ${typeof navigator.share==='function'?btn('send',symbol('share')+'Link teilen','nsecondary wide'):''}
     ${btn('copy',symbol('copy')+'Link kopieren','nsecondary wide')}
     <input readonly value="${url}" aria-label="Spiellink" onclick="this.select()"><span class="feedback" aria-live="polite"></span></div></div>
     ${dual?'<p class="fine">Sprecht miteinander und tragt die Lösungen jeweils selbst ein. Die Geräte speichern getrennt.</p>':''}
     ${go?btn('host:'+other(which), (get(other(which))?.completed?'Zum Ergebnis':get(other(which))?'Fortsetzen':'Meine Rolle starten')+' · '+label[other(which)],'nprimary wide'):btn('close','Zurück','nprimary wide')}`,
     dual?'Zwei Geräte · Zwei Rollen':'Die Belegbande')
 }
 function chooseDuo(){
   openDlg('Wer übernimmt was?',`<p>Wähle deine Rolle. Danach bekommst du den Link für die andere Person.</p>
   ${['tatort','archiv'].map((m,i)=>btn('invite:'+m,`<div class="roleicon">${symbol(i?'box':'glass',26)}</div><span><b>${label[m]}</b><small>${i?'Die Zahlungen prüfen, Stempel lesen und Zeiten abgleichen.':'Den Tisch durchsuchen, das Band abhören und die Katzen befragen.'}</small></span>${symbol('right')}`,'nrole')+(get(m)?btn('enter:'+m,label[m]+(get(m).completed?' · Ergebnis':' · Fortsetzen'),'nlink'):'' )).join('')}
   <p class="fine">Am besten am selben Tisch oder am Telefon. Keine Anmeldung nötig.</p>`,'Zu zweit ermitteln')
 }


 function route(){
   stopMedia();hide();trackTime=0;clearInterval(theme)
   const hash=location.hash.slice(1)
   if(/^fall-[123]$/.test(hash)){active=false;playBed();sound=false;round=fileFromURL();home();return}
   if(!active)sound=false
   active=true;act=0;playBed()
   if(!roles.includes(hash)){landing();return}
   mode=hash
   g=get(mode)
   if(!g&&mode!=='solo'){
      landing()
      openDlg('Du übernimmst '+(mode==='archiv'?'das Archiv':'den Tatort'),`<p>Deine zweite Person hat die anderen Hinweise. Sprecht euch nach jeder Spur ab und bestätigt die gemeinsame Lösung auf beiden Geräten.</p><p>23:47 Uhr. Die Kanzlei ist leer. In der roten Mappe liegt ein Beleg doppelt. Um Mitternacht läuft die Zahlung.</p>${btn('begin',symbol('play',16)+'Rolle starten','nprimary wide')}${btn('leave','Zur Fallauswahl','nlink')}`,'Einladung · Die doppelte Rechnung')
      return
   }
   g=g||blank()
   openCase()
 }
 function navigate(target){
   hide()
   if(location.hash==='#'+target)route()
   else location.hash=target
 }
 function openCase(){
   stopMedia();hide();window.scrollTo(0,0)
   if(g.completed){ending();return}
   stage=g.step;side=mode==='solo'?g.tab:Number(mode==='archiv')
   write()
   board()
   if(g.cleared)success()
 }
 const titles=['Die rote Mappe','Unsichtbare Tinte','Das Tonband','Vier Plätze','Der Durchschlag']
 const questions=['Welche Zahlung gehört zu dem bereits bezahlten Beleg?','Wie lautet der vierstellige Code auf der Mappe?','Wann schnappte die rote Mappe zu?','Wer saß wo, als die Mappe zuschnappte?','Was ist in dieser Nacht wirklich passiert?']
 const instructions=[
  ['Untersuche die vier Dinge auf dem Tisch. Suche Lieferant, Betrag und Lieferschein.','Öffne die Aufträge und vergleiche die Details mit den Funden am Tatort.'],
  ['Bewege das UV-Licht über das Papier. Merke dir Monat und Reihenfolge der beiden Zeichen.','Blättere zum passenden Monat. Lies die Werte der beiden Zeichen von links nach rechts ab.'],
  ['Zähle die Ballkontakte. Wie viel Zeit vergeht vom letzten Schlag bis zum Verschluss der Mappe?','Finde den passenden Ballwechsel. Addiere den Abstand vom letzten Schlag zum Verschluss.'],
  ['Befrage alle vier. Sie sagen die Wahrheit und beschreiben die Plätze aus deiner Sicht von links nach rechts.','Der Blitz hat nur das Spiegelbild erwischt. Stelle die echte Reihenfolge her und suche die Bälle.'],
  ['Bringe die beiden Passkreuze zur Deckung. Die Markierungen verraten, was die rote Mappe bedeutet.','Vergleiche die Herkunft der Belege. Welche Nummer steht auf dem Fundstück?']
 ]
 const conclusions=[
   ['Doppelt erfasst','A19 enthält die Lieferung LS-47 vom Papierspecht. Die 286,40 € sind bereits bezahlt. Auf der Rückseite der Mappe schimmert etwas.'],
   ['Band 36 gefunden','Fisch und Mond ergeben im November 17 und 36. Im Fach 17 liegt das Protokoll von Band 36. Der Rekorder am Tatort hat die Geräusche dazu.'],
   ['23:43:01 Uhr','Drei Ballkontakte enden um 23:42:56 Uhr. Fünf Sekunden später schnappt die Mappe zu. Das Foto aus diesem Moment zeigt vier Stühle.'],
   ['Fenri am Schreibtisch','Vom Fenster zur Tür saßen Luzi, Succi, Fenri und Simba. Nur Fenri kam von Platz 3 aus an die Mappe. Aber warum hat er den Beleg hineingeschoben?'],
   ['Akte geschlossen','']
 ]
 const clues=[
   ['Zwei Aufträge haben fast dieselbe Lieferscheinnummer. Vergleiche beide Ziffern in der richtigen Reihenfolge.','Das Notizbuch nennt den Papierspecht. Zum Betrag 286,40 € gehört der Lieferschein LS-47.','Im Archiv stimmt bei A19 jede Angabe überein.'],
   ['Unter UV-Licht ist auch der Monat zu sehen. Scanne bis ganz nach rechts.','Wähle November. Das Fischsymbol steht links vom Mond.','Lies erst 17, dann 36. Gib 1736 ein.'],
   ['Das Hörprotokoll nennt die Sekunden auch ohne Ton. Entscheidend ist der letzte Schlag.','Drei Schläge. Zwischen 00:04 und 00:09 liegen fünf Sekunden. Der letzte Treffer fiel um 23:42:56.','Denk an den Minutenwechsel. Die Lösung ist 23:43:01.'],
   ['Fenri saß auf einem der beiden Plätze mit Ball. Succi braucht den Platz direkt links neben ihm.','Fenri kann nicht auf Platz 1 sitzen. Er sitzt auf Platz 3, Succi auf Platz 2.','Vom Fenster zur Tür kommt zuerst Luzi, dann Succi, Fenri und Simba.'],
   ['Verschiebe die Folie in beiden Richtungen. Wenn beide Kreuze aufeinanderliegen, rastet sie ein.','Die rosa Kopie trägt K-614. Vergleiche die zwei Eingänge für diese Nummer und die Bedeutung der Farbe Rot.','K-614 wurde als Foto noch einmal eingelesen. Rot bedeutet, dass du diese Zahlung stoppen musst.']
 ]
 const errors=[
 'Die Nummer allein genügt nicht. Vergleiche Lieferant, Betrag und die Reihenfolge der Ziffern.',
 'Der Code passt nicht. Prüfe den Monat und lies die Symbole von links nach rechts.',
 'Der Zeitstempel stimmt noch nicht. Zähle ab dem letzten Ballkontakt und achte auf den Minutenwechsel.',
 'Die Plätze passen noch nicht zu allen Aussagen. Prüfe auch das Spiegelbild und die weißen Bälle.',
 'Eine Spur widerspricht deiner Erklärung. Kontrolliere die Belegnummer und die Bedeutung der roten Mappe.'
 ]
 const entries=[['A12','Papierspecht','286,40','LS-74'],['A16','Havelball','286,40','LS-47'],['A19','Papierspecht','286,40','LS-47'],['A23','Papierspecht','184,90','LS-51']]
 const statements=[
   'Fenri saß direkt rechts von mir. Er hat mir die ganze Zeit mit seinem Schwanz durchs Gesicht gewischt.',
   'Zwischen Fenri und mir war genau ein Stuhl. Zum Glück. Er schnurrt wie ein Aktenvernichter.',
   'Auf meinem Stuhl lag ein weißer Tischtennisball. Ich dachte, der gehört zum Sitzpolster.',
   'Ich saß ganz außen. Links oder rechts? Ich hatte beide Augen zu.'
 ]
 const shapes=['star','fish','moon','paw'],symbols=['Stern','Fisch','Mond','Pfote']
 const months=['Oktober','November','Dezember'],codes=[[17,62,81,36],[42,17,36,81],[36,81,42,17]]
 const things=[
   ['Rote Mappe','Kassenbeleg','<b>28. November</b><br>Lieferung LS-47<br><strong>286,40 €</strong><br>Der obere Rand mit dem Namen ist abgerissen. Auf der Rückseite klebt rosafarbenes Papier.'],
   ['Kassettenrekorder','Band 36','Am Bandzähler steht 00:00. Auf dem Etikett steht handschriftlich „November · Hallenton“. Das passende Protokoll liegt im Archiv.'],
   ['Notizbuch','Im letzten Eintrag','<span class="ink">„Papierspecht ist bezahlt! Die Originalquittung über 286,40 € liegt in der roten Mappe.“</span>'],
   ['Tischtennisschläger','Ein weißer Ball','Auf dem Griff ist eine 3 eingeritzt. Die Bälle springen von der Tischkante mit einem hellen, hölzernen Klack ab. Der Verschluss der Mappe klingt metallisch.']
 ]
 const shots=[['23:41:08','2'],['23:42:56','3'],['23:43:55','4'],['23:44:27','2']]
 const seats=['Fenster','Aktenwagen','Schreibtisch','Tür']
 function board(){
   app.className='night investigate'
   const tab=mode==='solo'?`<div class="ntabs">${['Tatort','Archiv'].map((t,i)=>btn('tab:'+i,symbol(i?'box':'glass',17)+t,side===i?'sel':'',`aria-pressed="${side===i}"`)).join('')}</div>`:
   `<div class="npair"><b>${symbol(side?'box':'glass',18)} ${label[mode]}</b>${btn('invite:'+mode,symbol('duo',17)+label[other(mode)]+' einladen','nlink')}</div>`
   app.innerHTML=head(true)+`<div class="nbody">
     <div class="nsteps"><span>Fall 02 &nbsp; / &nbsp; Spur ${pad(stage+1)} von 05</span><div>${titles.map((t,i)=>`<i class="${i<stage?'past':i===stage?'lit':''}"></i>`).join('')}</div></div>
     <h2>${titles[stage]}</h2><p class="nquestion">${questions[stage]}</p>
     <div class="investgrid"><section class="nevidence">${tab}<p class="instruct">${instructions[stage][side]}</p>
      <div id="object">${object()}</div></section>
      <section class="nsolve"><div class="nsolvehead"><span class="over">${['Auftrag markieren','Archivcode','Uhrzeit eintragen','Vom Fenster zur Tür','Schlussbericht'][stage]}</span>
      ${btn('hint',symbol('lamp',16)+'Hinweis'+(g.hints[stage]?' · '+g.hints[stage]:''),'nlink')}</div>
      <div id="puzzle">${puzzle()}</div><div id="problem" role="status"></div>
      ${btn('check',symbol('check')+(stage===4?'Fall auflösen':'Lösung prüfen'),'nprimary wide')}
      <p class="nsub">${mode==='solo'?'Wechsle zwischen Tatort und Archiv, um beide Spuren zu verbinden.':'Sprecht euch ab. Beide tragen die Lösung auf ihrem Gerät ein.'}</p>
      </section></div></div>`
   updatePuzzle()
   if(stage===2&&!side)bindTape()
   if(stage===1&&!side)uvPaint()
   if(stage===4&&!side)align()
   playBed()
 }


 const tag=t=>`<div class="over">${t}</div>`
 const documentCard=(heading,inner,small='')=>`<div class="npaper">${tag(heading)}${inner}${small?`<div class="paperline">${small}</div>`:''}</div>`
 function object(){
   if(stage===0){
    if(!side)return `<div class="nscene"><img src="tatort.webp" alt="Schreibtisch mit vier Gegenständen">${things.map(([item],i)=>btn('inspect:'+i,`<span>${g.seen.includes(i)?svg('check'):i+1}</span>`,`spot spot${i} ${g.seen.includes(i)?'found':''}`,`aria-label="${item} untersuchen"`)).join('')}</div>
    <div class="ncapt"><span>${g.seen.length} von 4 untersucht</span><span>Berlin · 23:47 Uhr</span></div>`
    return documentCard('Sammelauftrag &nbsp; / &nbsp; 00:00 Uhr',entries.map(([key,name,price,slip],i)=>`<details class="nentry"><summary><b>${key}</b> ${name}<span>${price} €</span>${symbol('right',17)}</summary><div>Lieferschein <b>${slip}</b> · ${['Ordner','Netz','Papier','Tinte'][i]}</div></details>`).join(''),'Vier Zahlungen vorgemerkt')
   }
   if(stage===1){
    if(!side)return `<div class="uvbox">${tag('Rückseite · UV-Untersuchung')}<div class="uvdoc"><div class="hatch"></div><div class="uvhidden">
      <span>${symbol('fish',48)}Fisch</span><span>${symbol('moon',44)}Mond</span><span>NOV<small>Monat</small></span></div><div class="uvbar"></div></div>
      <label class="meter">UV-Licht <input type="range" min="0" max="100" value="${g.scan}" id="uv" aria-label="UV-Licht verschieben"></label>
      <div id="scanReport" aria-live="polite"></div></div>`
    return documentCard('Schlüsselverzeichnis · Fach und Band',`<div class="nmonths">${btn('month:-1',symbol('left'),'roundbtn','aria-label="Vormonat"')}<b>${months[g.month]}</b>${btn('month:1',symbol('right'),'roundbtn','aria-label="Folgemonat"')}</div>
     <div class="glyphs">${shapes.map((k,i)=>`<div>${symbol(k,32)}<small>${symbols[i]}</small><b>${codes[g.month][i]}</b></div>`).join('')}</div>`,'1. Zeichen = Fach &nbsp; · &nbsp; 2. Zeichen = Band')
   }
   if(stage===2){
    if(side)return documentCard('Mitschrift · Hallentraining',`<div class="stamphead"><span>Ballkontakte</span><span>Letzter Schlag</span></div>`+shots.map(([t,num])=>`<div class="ntime"><span>${Array.from({length:+num},()=>'<i></i>').join('')} ${num}</span><b>${t}</b></div>`).join(''),'Die Funkuhr lief sekundengenau.')
    return `<div class="player">${tag('Tonband 36 · Hallenton')}<audio id="tonband" preload="metadata" playsinline src="tonband.mp3"></audio>
     <div class="cassette"><div class="casswindow"><i></i><b>A</b><i></i></div></div>
     <div class="pcontrols">${btn('play',symbol('play',18),'nplay','aria-label="Band abspielen"')}${btn('rewind',symbol('reset'),'roundbtn','aria-label="Zum Bandanfang"')}<input type="range" min="0" max="12" value="0" step=".05" id="scrub" aria-label="Band spulen"><output id="elapsed">00:00</output></div>
     <div class="listening" aria-live="polite"></div></div>
     <details id="transcript" class="protocol"><summary>Hörprotokoll lesen</summary><p>00:00 &nbsp; Regen<br>00:02,8 &nbsp; Erster Ballkontakt<br>00:03,4 &nbsp; Zweiter Ballkontakt<br>00:04 &nbsp; Dritter und letzter Schlag<br>00:07 &nbsp; Papier raschelt<br>00:09 &nbsp; Metallverschluss schnappt zu</p></details>`
   }
   if(stage===3){
    if(!side)return `<div class="nwitness">${names.map((n,i)=>btn('talk:'+i,figure(i)+`<span>${n}<small>${g.interviews.includes(i)?'Erneut befragen':'Befragen'}</small></span>${symbol(g.interviews.includes(i)?'check':'audio',19)}`,'witness')).join('')}</div><div class="ncapt">${g.interviews.length} von 4 Aussagen aufgenommen</div>`
    return `<div class="photo">${tag('Aufnahme · 23:43:01 Uhr')}<div class="photoSeats">${(g.flipped?[0,1,2,3]:[3,2,1,0]).map(i=>`<span><small>${seats[i]}</small><i class="chair">${i%2===0?'<b aria-label="Weißer Ball">●</b>':''}</i><small>${g.flipped?i+1:'?'}</small></span>`).join('')}</div>
    <div class="nmirror">${btn('flip',symbol('reset',16)+(g.flipped?'Zum Spiegelbild':'Bild spiegeln'),'nsecondary')}<small>${g.flipped?'Echte Ansicht':'Spiegelbild'}</small></div></div><p class="nsub">Nur der Stuhl am Schreibtisch ist nah genug an der Mappe. Die weißen Punkte sind Tischtennisbälle.</p>`
   }
   if(!side)return `<div class="alignbox">${tag('Durchlicht · Zwei Papierlagen')}<div class="alignview">
    <i class="reg"></i><div class="overlay"><i class="reg"></i></div><div class="marktext"><small>ROSABOGEN · DURCHSCHRIFT</small><b>K-614</b><span>ROT = ZAHLUNG STOPPEN</span></div></div>
    ${['Waagerecht','Senkrecht'].map((l,i)=>`<label class="meter">${l}<input id="pos${i}" aria-label="${l}" type="range" min="0" max="100" value="${g.adjust[i]}"></label>`).join('')}
    <div id="aligned" aria-live="polite"></div></div>`
   return documentCard('Eingangsregister · 28. November',[
     ['08:10','K-614','Original · bezahlt'],['15:02','K-641','Neue Lieferung · offen'],['23:12','K-614','Fotoimport · rosa Blatt'],['23:13','K-641','Original · geprüft']
    ].map(a=>`<div class="journal"><span>${a[0]}</span><b>${a[1]}</b><span>${a[2]}</span></div>`).join(''),'Fotos erzeugen automatisch einen neuen Auftrag. Die Farbe der Mappe zeigt, was mit ihm passieren soll.')
 }
 function uvPaint(){
   let x=g.scan,el=$('.uvdoc')
   el.style.setProperty('--beam',x+'%')
   const part=x<34?'Fisch':x<68?'Mond':'November'
   $('#uv').setAttribute('aria-valuetext',part)
   $('#scanReport').textContent='Im Licht sichtbar · '+part
 }
 function align(){
    const dx=g.adjust[0]-68,dy=g.adjust[1]-31,ok=Math.abs(dx)<=4&&Math.abs(dy)<=4
    let a=$('.alignview')
    a.classList.toggle('match',ok)
    a.style.setProperty('--dx',(Math.abs(dx)<=4?0:dx*.57)+'%')
    a.style.setProperty('--dy',(Math.abs(dy)<=4?0:dy*.55)+'%')
    $('#aligned').textContent=ok?'Deckung erreicht · K-614 · Rot stoppt die Zahlung':`Versatz · ${Math.abs(dx)<=4?'passt':dx<0?'nach rechts':'nach links'} / ${Math.abs(dy)<=4?'passt':dy<0?'nach unten':'nach oben'}`
 }


 function bindTape(){
   const a=$('#tonband'), range=$('#scrub'), button=$('[data-n="play"]')
   const refresh=()=>{
     const t=a.currentTime
     range.value=t;$('#elapsed').textContent='00:'+pad(Math.min(12,Math.floor(t)))
     $('.listening').textContent=t<.02?'12 Sekunden · mit Ton abspielen':t<2.8?'Regen':t<3.4?'Klack':t<4?'Klack · Klack':t<5.4?'Klack · Klack · Klack':t<7?'Grollen':t<9?'Papier raschelt':t<11?'Metallverschluss':'Bandende'
   }
   const toggle=()=>{
     if(!a.isConnected)return
     listening=!a.paused
     $('.cassette').classList.toggle('turn',listening)
     button.setAttribute('aria-label',listening?'Band pausieren':'Band abspielen')
     button.innerHTML=symbol(listening?'pause':'play',18)
     playBed()
   }
   a.onloadedmetadata=()=>{if(a.isConnected&&trackTime>0)a.currentTime=trackTime}
   a.onplay=a.onpause=a.onended=toggle
   a.ontimeupdate=()=>{if(a.isConnected)refresh()}
   range.oninput=()=>{a.currentTime=Number(range.value);refresh()}
 }
 const report=[['Welche Nummer trägt das rosa Blatt?','K-641','K-614'],['Wie entstand der zweite Auftrag?','Fotoimport','Neue Lieferung'],['Was bedeutet die rote Mappe für den Auftrag?','Bezahlen','Stoppen']]
 const pickButton=(k,t,selected,cls='')=>btn(k,t,'option '+cls+(selected?' chosen':''),`aria-pressed="${selected}"`)
 function puzzle(){
   if(!stage)return `<div class="nchoices">${entries.map(([k])=>pickButton('choose:'+k,k,g.choice===k)).join('')}</div>`
   if(stage===1||stage===2){
     const isTime=stage===2
     return `<div class="pinbox">${isTime?'<b>23</b><i>:</i>':''}${[0,1,2,3].map(i=>(isTime&&i===2?'<i>:</i>':'')+`<span>${g.digits[i]||'–'}</span>`).join('')}</div>
     <div class="pad">${[1,2,3,4,5,6,7,8,9,'C',0,'⌫'].map(k=>btn('digit:'+k,k,'keycap',k==='⌫'?'aria-label="Eine Ziffer löschen"':k==='C'?'aria-label="Alle Ziffern löschen"':'')).join('')}</div>`
   }
   if(stage===3)return `<div class="slotrow">${[0,1,2,3].map(i=>btn('unslot:'+i,'<span>'+(i+1)+'</span>'+(g.order[i]!=null?figure(g.order[i])+`<b>${names[g.order[i]]}</b>`:'<i>+</i>'),'slot',g.order[i]!=null?`aria-label="Platz ${i+1} leeren"`:'disabled')).join('')}</div>
   <div class="nchoices">${names.map((n,i)=>btn('seat:'+i,figure(i)+n,'option seat',g.order.includes(i)?'disabled':'')).join('')}</div><p class="nsub">Tippe die Katzen der Reihe nach an. Tippe auf einen besetzten Platz, um ihn zu leeren.</p>`
   return report.map(([q,...opts],i)=>`<div class="nreport">${q}<div class="nchoices">${opts.map((t,j)=>pickButton('answer:'+i+':'+j,t,g.answers[i]===j)).join('')}</div></div>`).join('')
 }
 function solution(){
    return [g.choice,g.digits,g.digits,g.order.join(''),g.answers.join('')][stage]
 }
 const solutions=['A19','1736','4301','1023','101']
 function updatePuzzle(repaint=false){
   if(repaint)$('#puzzle').innerHTML=puzzle()
   const checkBtn=$('[data-n="check"]')
   checkBtn.disabled=solution().length!==solutions[stage].length&&!g.cleared
   if(g.cleared){checkBtn.textContent='Zur nächsten Spur'}
   $('#problem').textContent=''
 }
 function say(i){
   const el=$('[data-n^="say:"]')
   if(!el)return
   if(voice){stopVoice();el.textContent='Vorlesen';playBed();return}
   soundbed.pause()
   const txt=new SpeechSynthesisUtterance(statements[i])
   voice=txt;txt.lang='de-DE';txt.pitch=[1.29,.94,.84,.72][i];txt.rate=[1.04,1.12,.97,.86][i]
   const voices=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('de'))
   if(voices.length)txt.voice=voices[i%voices.length]
   txt.onend=txt.onerror=e=>{if(voice!==txt)return;voice=null;el.textContent=e.type==='error'?'Stimme nicht verfügbar':'Erneut vorlesen';playBed()}
   el.textContent='Vorlesen stoppen'
   speechSynthesis.speak(txt)
 }
 function showCat(i,interview=false){
   let bios=['Succi sieht im Halbdunkel jede Bewegung. Besonders dann, wenn jemand eine Schublade mit Leckerlis öffnet.','Luzi kennt jeden Weg durch die Kanzlei. Sie trägt selbst zum Nachtdienst Smoking.','Fenri ist der Größte im Team. Er sortiert Papier mit den Zähnen und hält den Drucker für eine Art Vogel.','Simba bewacht die Ablage. Das tut er am liebsten mit geschlossenen Augen und vollem Körpereinsatz.']
   openDlg(names[i],`${figure(i,'big')}<p class="quote">${interview?'„'+statements[i]+'“':bios[i]}</p>
    ${interview&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window?btn('say:'+i,symbol('audio')+'Vorlesen','nsecondary wide'):''}
    ${!interview&&i===3?'<a class="nsecondary wide" href="simba.html">Simbas Abenteuer spielen</a>':''}
    ${btn('close',interview?'Aussage notiert':'Schließen','nprimary wide')}`,interview?'Befragung · '+pad(i+1):'Die Belegbande · Steckbrief','catdlg')
 }
 function hintDialog(){
   if(!g.hints[stage])g.hints[stage]=1
   const n=g.hints[stage]
   write()
   $('[data-n="hint"]').innerHTML=symbol('lamp',16)+'Hinweis · '+n
   openDlg('Hinweis '+n,clues[stage].slice(0,n).map(t=>`<p>${t}</p>`).join('')+(n<3?btn('more',n===2?'Lösung anzeigen':'Nächster Hinweis','nsecondary wide'):'')+btn('close','Weiter ermitteln','nprimary wide'),titles[stage]+' · '+n+'/3')
 }
 function noteBook(){
   const solved=conclusions.slice(0,g.completed?4:g.step+Number(g.cleared))
   const collected=solved.map(([a,b])=>`<details><summary>${a}</summary><p>${b}</p></details>`).join('')
   openDlg('Deine Fallakte',`<div class="nlog">${collected}${g.seen.map(i=>`<details><summary>${things[i][0]}</summary><p>${things[i][2]}</p></details>`).join('')}${g.interviews.map(i=>`<details><summary>${names[i]}</summary><p>${statements[i]}</p></details>`).join('')}</div>
   <label for="memo">Deine Notizen</label><textarea id="memo" rows="4" placeholder="Betrag, Uhrzeit, Verdacht …" maxlength="1600"></textarea><p class="fine">${storageOK?'Nur auf diesem Gerät gespeichert.':'Nur für diese Sitzung verfügbar.'}</p>
   ${btn('close','Zurück','nprimary wide')}${btn('replay',symbol('reset',16)+'Diese Rolle neu starten','nlink')}`,`Fall 02 · ${label[mode]}`)
   $('#memo').value=g.note
 }
 function success(){
   const [a,b]=conclusions[stage]
   openDlg(a,`<p>${b}</p>${btn('next',symbol('check')+'Weiter ermitteln','nprimary wide')}`,'Spur '+pad(stage+1)+' · Geklärt','resolved')
 }
 function verify(){
   if(g.cleared){success();return}
   if(solution().length!==solutions[stage].length)return
   if(solution()!==solutions[stage]){
     g.errors++;write();tone(false)
     const err=$('#problem')
     err.textContent=errors[stage]
     err.scrollIntoView({block:'nearest'});return
   }
   stopMedia();tone()
   if(stage===4){g.completed=true;write();ending();return}
   g.cleared=true;write();updatePuzzle();success()
 }


 const hintCount=()=>g.hints.reduce((a,b)=>a+b,0)
 const rank=()=>hintCount()===0&&g.errors===0?'Meisterdetektiv':hintCount()<=3?'Spürnase':'Ermittlungsteam'
 function ending(){
   hide();stopMedia();playBed();window.scrollTo(0,0)
   app.className='night endgame'
   app.innerHTML=head(true)+`<div class="nfinish"><div class="epilogue"><img src="morgen.webp" width="1360" height="907" alt="Fenri schläft mit dem Tischtennisball auf der roten Mappe. In Berlin geht die Sonne auf."><div class="photoNote">Berlin-Spandau, 07:12 Uhr</div></div><div>
   ${tag('Fall gelöst · 286,40 € gerettet')}<h2>Fenri war’s.<br><em>Zum Glück.</em></h2>
   <p>Der rosa Durchschlag von K-614 wurde als Foto ein zweites Mal eingelesen. Fenri schob ihn in die rote Stoppmappe. Du hast A19 rechtzeitig aus dem Zahlungslauf genommen.</p>
   <p class="ink">„Ich wollte nur an den Ball.“</p>
   <div class="nperf">${symbol('medal',32)}<div><b>${rank()}</b><small>${label[mode]} · ${hintCount()} ${hintCount()===1?'Hinweis':'Hinweise'} · ${g.errors} ${g.errors===1?'Fehlversuch':'Fehlversuche'}</small></div></div>
   ${btn('reward',symbol('card')+'Ermittlerkarte erstellen','nprimary wide')}
   <div class="nextras">${btn('share',symbol('share',17)+'Fall teilen','nlink')}${btn('replay',symbol('reset',16)+'Neu spielen','nlink')}${btn('leave','Fallauswahl','nlink')}</div></div></div>`
 }
 async function reward(){
   openDlg('Ermittlerkarte','<p>Die Karte wird entwickelt …</p>','Fall 02 · Ohne Spoiler')
   const cvs=document.createElement('canvas'),cx=cvs.getContext('2d')
   cvs.width=1080;cvs.height=1350
   const image=new Image();image.src='nacht.webp'
   try{
    await Promise.all([image.decode(),document.fonts.load('90px Bebas'),document.fonts.load('32px Mono')])
    cx.fillStyle='#061316';cx.fillRect(0,0,1080,1350);cx.drawImage(image,0,0,1080,720)
    const v=cx.createLinearGradient(0,450,0,725);v.addColorStop(0,'#06131600');v.addColorStop(1,'#061316')
    cx.fillStyle=v;cx.fillRect(0,450,1080,290)
    cx.fillStyle='#ffbe56';cx.font='36px Mono';cx.fillText('DIE BELEGBANDE   /   FALL 02',60,733)
    cx.fillStyle='#fff0d4';cx.font='116px Bebas';cx.fillText('Die doppelte Rechnung',57,864,960)
    cx.strokeStyle='#ffbe56';cx.lineWidth=3;cx.strokeRect(60,915,960,232)
    cx.fillStyle='#ffbe56';cx.font='80px Bebas';cx.fillText(rank(),94,1015)
    cx.fillStyle='#ffeaca';cx.font='32px Mono';cx.fillText(`${label[mode]}  /  ${hintCount()} ${hintCount()===1?'Tipp':'Tipps'}  /  ${g.errors} ${g.errors===1?'Fehlversuch':'Fehlversuche'}`,96,1091,875)
    cx.font='39px Mono';cx.fillText('FALL GELÖST · BERLIN-SPANDAU',60,1232)
    cx.font='28px Mono';cx.fillText(baseUrl.replace('https://',''),60,1290)
    const uri=cvs.toDataURL('image/jpeg',.91)
    let shareCard
    if(navigator.canShare&&navigator.share&&cvs.toBlob){
      try{
       const blob=await new Promise(resolve=>cvs.toBlob(resolve,'image/jpeg',.91))
       if(blob){
        const files=[new File([blob],'Belegbande-Fall-02.jpg',{type:blob.type})]
        if(navigator.canShare({files}))shareCard={files,title:'Meine Ermittlerkarte'}
       }
      }catch{}
    }
    if(!pop.open)return
    openDlg('Akte geschlossen',`<img class="rewardpic" src="${uri}" alt="Spoilerfreie Ermittlerkarte mit dem Rang ${rank()}">${shareCard?btn('sharecard',symbol('share')+'Karte teilen','nprimary wide'):''}<a class="${shareCard?'nsecondary':'nprimary'} wide" download="Belegbande-Fall-02.jpg" href="${uri}">Karte speichern</a><p class="fine">Auf dem Handy kannst du das Bild auch gedrückt halten.</p>`,'Ermittlerkarte · Ohne Spoiler')
    if(shareCard)pop.querySelector('[data-n="sharecard"]').onclick=async()=>{
      try{await navigator.share(shareCard)}
      catch(e){if(e.name!=='AbortError'&&pop.open&&pop.querySelector('.fine'))pop.querySelector('.fine').textContent='Speichere die Karte und teile sie aus deiner Fotomediathek.'}
    }
   }catch{openDlg('Dein Ergebnis',`<p>${rank()} · ${hintCount()} Hinweise · ${g.errors} Fehlversuche</p>`)}
 }
 function digit(k){
   g.digits=k==='C'?'':k==='⌫'?g.digits.slice(0,-1):(g.digits+k).slice(0,4)
   note(340+(Number(k)||0)*29,.09,.04)
   updatePuzzle(true);write()
 }
 document.addEventListener('keydown',e=>{
   if(!active||pop.open||!$('#puzzle')||![1,2].includes(stage)||e.ctrlKey||e.altKey||e.metaKey)return
   if(/^\d$/.test(e.key)||e.key==='Backspace'){e.preventDefault();digit(e.key==='Backspace'?'⌫':e.key)}
   if(e.key==='Enter'&&document.activeElement===document.body)verify()
 })
 document.addEventListener('input',e=>{
   if(!active)return
   const t=e.target
   if(t.id==='memo')g.note=t.value
   else if(t.id==='uv'){g.scan=+t.value;uvPaint()}
   else if(/^pos[01]$/.test(t.id)){g.adjust[+t.id[3]]=+t.value;align()}
   else return
   write()
 })
 document.addEventListener('click',async e=>{
   const el=e.target.closest('button[data-n]')
   if(!el||!active||el.disabled)return
   const [key,x,y]=el.dataset.n.split(':'),n=Number(x)
   switch(key){
     case 'sound':soundSwitch();break
     case 'host':
       mode=x
       if(!get(x)){g=blank();write()}
       navigate(x);break
     case 'enter':navigate(x);break
     case 'begin':g=blank();openCase();break
     case 'leave':navigate('nacht');break
     case 'classic':navigate('fall-'+(FILES.find(f=>readSave(f.id-1))?.id||1));break
     case 'close':hide();break
     case 'about':about();break
     case 'duo':chooseDuo();break
     case 'bio':showCat(n);break
     case 'install':installPanel();break
     case 'invite':share(other(x),app.classList.contains('launch'));break
     case 'share':share('nacht');break
     case 'copy':await copyLink();break
     case 'send':
      try{await navigator.share({title:'Die Belegbande',text:invitation==='nacht'?'Wer löst den Fall ohne Hilfe?':'Ermittle mit mir! Du übernimmst die Rolle „'+label[invitation]+'“.',url:baseUrl+'#'+invitation})}
      catch(err){if(err.name!=='AbortError')await copyLink()}
      break
     case 'awards':navigate(roles.find(m=>get(m)?.completed));break
     case 'reward':reward();break
     case 'replay':
       openDlg('Neu ermitteln?',`<p>Der Spielstand und die Notizen für „${label[mode]}“ werden auf diesem Gerät zurückgesetzt. Alle anderen Rollen bleiben erhalten.</p>${btn('reset','Neu beginnen','nprimary wide')}${btn('close','Abbrechen','nsecondary wide')}`)
       break
     case 'reset':g=blank();trackTime=0;openCase();break
     case 'book':stopMedia();noteBook();break
     case 'tab':if(n!==side){stopMedia();side=n;g.tab=n;write();board()}break
     case 'inspect':
       if(!g.seen.includes(n))g.seen.push(n)
       write();$('#object').innerHTML=object();note(395,.11,.05)
       openDlg(things[n][0],`<div class="nfragment part${n}"></div>`+documentCard(things[n][1],`<p>${things[n][2]}</p>`)+btn('close','Zurück zum Tisch','nprimary wide'),'Fundstück '+pad(n+1))
       break
     case 'talk':
       if(!g.interviews.includes(n))g.interviews.push(n)
       write();$('#object').innerHTML=object();showCat(n,true);break
     case 'say':say(n);break
     case 'month':g.month=(g.month+n+3)%3;write();$('#object').innerHTML=object();note(560,.07,.03);break
     case 'flip':g.flipped=!g.flipped;write();$('#object').innerHTML=object();break
     case 'play':{
       const a=$('#tonband')
       if(a.paused){try{await a.play()}catch{$('#transcript').open=true}}else a.pause()
       break
     }
     case 'rewind':$('#tonband').currentTime=0;trackTime=0;break
     case 'digit':digit(x);break
     case 'choose':g.choice=x;updatePuzzle(true);write();break
     case 'answer':g.answers[n]=+y;updatePuzzle(true);write();break
     case 'seat':{
       let free=[0,1,2,3].find(i=>g.order[i]==null)
       if(free!=null&&!g.order.includes(n))g.order[free]=n
       updatePuzzle(true);write();break
     }
     case 'unslot':g.order[n]=null;updatePuzzle(true);write();break
     case 'hint':hintDialog();break
     case 'more':g.hints[stage]=Math.min(3,g.hints[stage]+1);hintDialog();break
     case 'check':verify();break
     case 'next':
       if(!g.cleared||g.step>=4)break
       g.step++;g.cleared=false;g.tab=0;g.digits='';g.choice='';openCase();break
   }
 })
 window.addEventListener('hashchange',route)
 route()

})();
