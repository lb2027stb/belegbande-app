'use strict';
const baseUrl=document.querySelector('meta[property="og:url"]').content;
const linkTo=idx=>baseUrl+'#fall-'+FILES[idx].id;
const fileFromURL=()=>Math.max(0,FILES.findIndex(f=>location.hash==='#fall-'+f.id));
const key=idx=>'belegbande:v2:'+FILES[idx].id;
const savedGames=new Map();
let storageOK=true, installEvent=null;
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
function readSave(idx){
 try{
   const data=JSON.parse(localStorage.getItem(key(idx)));
   if(data && [1,2,3].includes(data.act) && Number.isSafeInteger(data.misses) &&
      Array.isArray(data.ticks)&&Array.isArray(data.helped)) return data;
 }catch{ storageOK=false }
 return savedGames.get(idx);
}
function removeSave(idx){
 savedGames.delete(idx);
 try {localStorage.removeItem(key(idx))} catch {storageOK=false}
}
function save(){
 if(act<1||act>3)return;
 const data={act,misses,choice,ticks:[...document.querySelectorAll('.voucher')].map(e=>e.classList.contains('used')),helped:[...helped],hintVisible:!document.querySelector('#tip')?.hidden};
 savedGames.set(round,data);
 try{localStorage.setItem(key(round),JSON.stringify(data))}catch{storageOK=false}
}
function restore(mark){
 if(!mark)return;
 if(act===1)document.querySelectorAll('.voucher').forEach((el,i)=>{
  if(mark.ticks[i]===true){el.classList.add('used');el.setAttribute('aria-pressed','true')}
 });
 if(act===1)sumSlips();
 if(mark.choice>=0&&Number.isSafeInteger(mark.choice)&&document.querySelector('[data-answer="'+mark.choice+'"]'))pick(mark.choice);
 if(mark.hintVisible)help(false);
}
function closeButton(){
 return '<button class="close" aria-label="Schließen" onclick="pop.close()">'+svg('close')+'</button>';
}
function sharePanel(){
 const url=linkTo(round);
 const buttons=(typeof navigator.share==='function'?'<button class="main" onclick="sendLink()">'+svg('share')+'Link teilen</button>':'')+
 '<button class="'+(typeof navigator.share==='function'?'share-btn':'main')+'" onclick="copyLink()">'+svg('copy')+'Link kopieren</button>';
 modal('<section class="tool">'+closeButton()+'<div class="tiny">Die Belegbande</div><h2>Fall teilen</h2>'+
 '<p>Wer von euch löst den Fall ohne Hinweis?</p>'+
 '<img src="fall-'+FILES[round].id+'.png" class="qr" alt="QR-Code zur Fallvariante '+FILES[round].id+'">'+
 '<input type="text" readonly aria-label="Spiellink" value="'+url+'" onclick="this.select()">'+buttons+
 '<span class="feedback" aria-live="polite"></span><p class="subtle">Der Link öffnet dieselbe Variante. Deine Antworten und die Auflösung bleiben bei dir.</p></section>','Fall teilen');
}
async function sendLink(){
 const url=linkTo(round);
 const text=act===4?'Ich habe die Belegbande überführt! Knackst du denselben Fall ohne Hinweis?':'Vier Katzen, ein verschwundener Beleg. Wer lügt? Löse den Kanzleikrimi in drei Akten.';
 try{await navigator.share({title:'Die Belegbande',text,url})}
 catch(error){if(error.name!=='AbortError'&&pop.open)await copyLink()}
}
async function copyLink(){
 const input=pop.querySelector('input'),msg=pop.querySelector('.feedback');
 if(!input||!msg)return;
 let copied=false;
 try{await navigator.clipboard.writeText(input.value);copied=true}catch{
    input.focus();input.select();input.setSelectionRange(0,input.value.length);
    try{copied=document.execCommand('copy')}catch{}
 }
 msg.textContent=copied?'Link kopiert.':'Kopiere den markierten Link.';
}
function installPanel(){
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const android=/Android/.test(navigator.userAgent);
 const auto=installEvent?'<button class="main" id="install-now" onclick="requestInstall()">Jetzt installieren</button>':'';
 let tips=[
 ['iPhone und iPad','Öffne das Spiel in Safari. Tippe auf „Teilen“ und dann auf „Zu Home-Bildschirm hinzufügen“. Aktiviere „Als Web-App öffnen“ und tippe auf „Hinzufügen“.'],
 ['Android','Öffne das Spiel in Chrome. Wähle im Dreipunktmenü „Zum Startbildschirm hinzufügen“ und dann „Installieren“.'],
 ['Computer','Öffne den Link in Chrome oder Edge und wähle das Installationssymbol in der Adressleiste. Fehlt es, kannst du das Spiel als Lesezeichen speichern.']
 ];
 tips.unshift(...tips.splice(apple?0:android?1:2,1));
 modal('<section class="tool">'+closeButton()+'<img class="app-icon" alt="" src="icon-192.png"><h2>Als App öffnen</h2><p>Hol dir die Belegbande auf deinen Startbildschirm.</p>'+auto+
  tips.map(([device,steps],i)=>'<details '+(!i&&!auto?'open':'')+'><summary>'+device+'</summary><p>'+steps+'</p></details>').join('')+
  '<p class="subtle">Du kannst auch direkt im Browser spielen. Die App speichert deinen Fortschritt lokal.</p></section>','Als App installieren');
}
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installEvent=event});
window.addEventListener('appinstalled',()=>{
 installEvent=null;document.querySelector('.install')?.setAttribute('hidden','');
 if(pop.querySelector('#install-now'))pop.close();
});
async function requestInstall(){
 if(!installEvent){installPanel();return}
 const event=installEvent;installEvent=null;
 try{await event.prompt();await event.userChoice;pop.close()}catch{installPanel()}
}
if('serviceWorker' in navigator && (location.protocol==='https:' || ['localhost','127.0.0.1'].includes(location.hostname))){
 const worker=navigator.serviceWorker;
 let previous=worker.controller,refresh=false;
 // Do not interrupt a case or a modal. Saves remain in the same origin.
 const refreshHome=()=>{
   if(refresh && !document.hidden && !pop.open && app.classList.contains('launch')){
     refresh=false;
     location.reload();
   }
 };
 worker.addEventListener('controllerchange',()=>{
   if(previous && previous!==worker.controller)refresh=true;
   previous=worker.controller;
   refreshHome();
 });
 window.addEventListener('load',async()=>{
   try{
     const registration=await worker.register('./sw.js',{updateViaCache:'none'});
     const check=()=>{
       if(document.hidden)return;
       refreshHome();
       if(navigator.onLine)registration.update().catch(()=>{});
     };
     document.addEventListener('visibilitychange',check);
     window.addEventListener('online',check);
     window.addEventListener('pageshow',e=>{if(e.persisted)check()});
   }catch{}
 });
}
