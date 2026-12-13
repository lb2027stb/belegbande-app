
'use strict'
const $=s=>document.querySelector(s),root=$('#stage'),pop=$('#popup'),score=$('#score')
const shareURL=$('[property="og:url"]').content
const key='belegbande:simba:1'
const initial=()=>({step:0,found:[],verse:0,path:[0],end:'',unlocked:[]})
let s=initial(),sound=true,storage=true
try{
 const old=JSON.parse(localStorage.getItem(key))
 if(old&&[0,1,2,3,4,5].includes(old.step))s={...s,...old}
 sound=localStorage.getItem(key+'-sound')!=='0'
}catch{storage=false}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{storage=false}}
const scenes={
 sprung:'Simba berührt mit seinem flauschigen Pfötchen einen Lichtfunken am Fenster.',
 nah:'Simba liegt auf der karierten Decke, die rosigen Pfötchen vor der Nase.',
 reise:'Simba schaut über Berge aus kariertem Stoff auf das nächtliche Berlin.',
 lied:'Mit geschlossenen Augen hält Simba das warme Sternenlicht zwischen seinen Pfoten.',
 traum:'Simba schläft auf dem Rücken. Seine Vorderpfötchen sind eingerollt, seine Schwanzspitze leuchtet.',
 himmel:'Simba streckt die Pfote nach dem Sternenhimmel über Berlin aus.'
}
const files=k=>'simba-'+k+'.webp'
const art=(k,c='')=>`<img class="${c}" src="${files(k)}" width="1536" height="1024" alt="${scenes[k]}" draggable="false">`
const icons={
 moon:'<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/><path d="M17 3v6m-3-3h6"/>',
 star:'<path d="M12 1C13.6 9 15 10.3 23 12 15 13.6 13.6 15 12 23 10.2 15 9 13.6 1 12 9 10.2 10.2 9 12 1Z"/>',
 paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.2" ry="3.1" transform="rotate(-20 4 10)"/><ellipse cx="9.3" cy="6" rx="2.25" ry="3.4"/><ellipse cx="15.3" cy="6" rx="2.25" ry="3.4"/><ellipse cx="20" cy="10" rx="2.15" ry="3" transform="rotate(18 20 10)"/><path d="M5 18Q12 4 19 18C21 25 14 20 12 21S3 24 5 18Z"/></g>',
 heart:'<path d="M12 21 3.9 13C-2 6 6 0 12 6.7 18 0 26 6 20.1 13Z"/>',
 play:'<path d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z" fill="currentColor" stroke="none"/>',
 right:'<path d="M3 12h17m-6-6 6 6-6 6"/>',back:'<path d="M21 12H4m7-7-7 7 7 7"/>',
 share:'<path d="M12 15V2m-5 5 5-5 5 5M6 10H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-2"/>',
 on:'<path d="M2 9v6h4l5 4V5L6 9zM15 8q4 4 0 8m3-11q7 7 0 14"/>',
 off:'<path d="M2 9v6h4l5 4V5L6 9zM16 9l6 6m-6 0 6-6"/>',
 hint:'<path d="M8 17C8 13 5 13 5 9a7 7 0 0 1 14 0c0 4-3 4-3 8ZM9 21h6"/>',
 replay:'<path d="M4 10a8.3 8.3 0 1 1 1 7M4 4v6h6"/>',
 close:'<path d="M5 5l14 14m0-14L5 19"/>',undo:'<path d="M9 5 3 11l6 6m-6-6h10q8 0 8 8"/>',
 picture:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m3 18 5-4 3 2 5-5 5 5"/>'
}
const icon=(k,n=20)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`
const btn=(a,html,cl='gold',other='')=>`<button type="button" class="${cl}" data-go="${a}" ${other}>${html}</button>`
const serifStar=`<span class="starline">${icon('star',15)}</span>`
const successButton=(name)=>btn('next',name+icon('right'),'gold full')
let page='title',generation=0,taskTimers=[],audio=null,filmStart=0,filmUntil=0,toastId
function after(ms,fn){const n=generation;taskTimers.push(setTimeout(()=>{if(n===generation)fn()},ms))}
function resetTimers(){generation++;taskTimers.forEach(clearTimeout);taskTimers=[]}
function toast(msg){
 const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastId)
 toastId=setTimeout(()=>t.classList.remove('show'),2550)
}
function modal(title,markup){
 pop.innerHTML=`${btn('dismiss',icon('close'),'round','aria-label="Schließen"')}<h2 id="modalHeading">${title}</h2>${markup}`
 if(!pop.open)pop.showModal()
}
function soundUI(){
 $('#sound').innerHTML=icon(sound?'on':'off')+`<span>Ton ${sound?'an':'aus'}</span>`
 $('#sound').setAttribute('aria-label',sound?'Ton ausschalten':'Ton einschalten')
 $('#sound').setAttribute('aria-pressed',String(sound))
}
function soundOn(){
 if(!sound||document.hidden)return
 try{
  if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
 score.volume=page==='echo'?.15:.85
 if(page!=='echo')score.play().catch(()=>{})
}
function toggle(){
 sound=!sound
 if(sound)soundOn()
 else{score.pause();if(audio)audio.suspend().catch(()=>{})}
 try{localStorage.setItem(key+'-sound',sound?'1':'0')}catch{}
 soundUI()
}
function tone(hz,when=0,dur=1.3,vol=.09){
 if(!audio||!sound||document.hidden)return
 const t=audio.currentTime+when
 for(const [ratio,amp] of [[1,1],[2.001,.25],[3.99,.062]]){
  const o=audio.createOscillator(),g=audio.createGain()
  o.frequency.value=hz*ratio;o.connect(g);g.connect(audio.destination)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp*vol,t+.018)
  g.gain.exponentialRampToValueAtTime(.0001,t+dur/Math.sqrt(ratio))
  o.start(t);o.stop(t+dur+.06)
 }
}
function flourish(){[293.665,440,554.36,659.26,880,1174.66].forEach((f,i)=>tone(f,i*.095,2.1,.048))}
let lastPurr=-4000
function purr(){
 if(!sound||!audio||performance.now()-lastPurr<1750)return
 lastPurr=performance.now()
 const rate=audio.sampleRate,b=audio.createBuffer(1,Math.floor(rate*2.35),rate),a=b.getChannelData(0)
 let phase=0,noise=0
 for(let i=0;i<a.length;i++){
   let t=i/rate,breathe=Math.sin(t*3.1)
   phase+=Math.PI*2*(25+1.4*breathe+Math.random()*.15)/rate
   noise=.90*noise+.1*(Math.random()-.5)
   const throat=Math.sin(phase*3)*.33+Math.sin(phase*4+.9)*.26+Math.sin(phase*6+.4)*.12+noise*1.1
   a[i]=throat*(.32+.68*Math.pow(.5+.5*Math.cos(phase),4))*(.25+.75*Math.abs(breathe))*.31*Math.sin(Math.PI*i/a.length)
 }
 const player=audio.createBufferSource();player.buffer=b;player.connect(audio.destination);player.start()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){score.pause();audio?.suspend().catch(()=>{})}
 else if(page!=='title')soundOn()
})
window.addEventListener('pagehide',()=>{score.pause();audio?.suspend().catch(()=>{})})
window.addEventListener('pageshow',e=>{if(e.persisted&&page!=='title')soundOn()})
$('#sound').onclick=toggle
$('[data-go="share"]').innerHTML=icon('share')
soundUI()

// Luminous dust in perspective and ballistic particles when a spark is found.
const canvas=$('#dust'),cx=canvas.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let W=0,H=0,dpr=1,particles=[],origin=performance.now()
const rand=Math.random,tau=Math.PI*2
const field=Array.from({length:105},()=>({x:rand(),y:rand(),z:rand(),phase:rand()*tau}))
const sprite=document.createElement('canvas');sprite.width=sprite.height=96
const brush=sprite.getContext('2d'),grad=brush.createRadialGradient(48,48,0,48,48,47)
for(const [r,col] of [[0,'#ffffee'],[.067,'#ffecab'],[.15,'#ffc36da0'],[.36,'#ffae4338'],[1,'#ffbc5f00']])grad.addColorStop(r,col)
brush.fillStyle=grad;brush.fillRect(0,0,96,96)
function resize(){
 dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight
 canvas.width=W*dpr;canvas.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)
}
resize();window.addEventListener('resize',resize)
function burst(x,y,n=26,speed=110){
 if(reduced)return
 const at=performance.now()
 for(let j=0;j<n;j++){
  const a=rand()*tau,mag=(.2+.8*rand())*speed
  particles.push({x,y,vx:Math.cos(a)*mag,vy:Math.sin(a)*mag-speed*.45,at,life:rand()*.95+.45,size:5+rand()*12})
 }
}
function glow(x,y,r,alpha=1){cx.globalAlpha=Math.min(1,Math.max(0,alpha));cx.drawImage(sprite,x-r,y-r,2*r,2*r)}
function shoot(progress){
 const v=progress, x=W*(.06+.7*v),y=H*(.07+.33*v*v)
 for(let k=1;k<80;k++){
  const u=Math.max(0,v-k*.0037)
  glow(W*(.06+.7*u),H*(.07+.33*u*u),3+12*k/80,(1-k/80)*.8*Math.sin(v*Math.PI))
 }
 glow(x,y,60,Math.sin(v*Math.PI))
}
let frameTime=-99
function render(now){
 requestAnimationFrame(render)
 if(document.hidden||now-frameTime<1000/(page==='film'||particles.length?56:30))return
 frameTime=now;cx.clearRect(0,0,W,H)
 if(reduced)return
 cx.globalCompositeOperation='lighter'
 const t=(now-origin)/1000
 for(const st of field){
  const z=st.z,drift=Math.sin(st.phase+t*(.24+.15*z))
  const y=((st.y*H-t*(2+11*z))%H+H)%H,x=st.x*W+14*drift
  const factor=page==='film'||page==='title'||page==='end'?.94:.43
  glow(x,y,2.4+z*z*9,factor*(.19+.45*Math.pow(Math.sin(st.phase+t*.9),4)))
 }
 if(page==='film'){
    const u=(now-filmStart)/1000
    if(u>.75&&u<3.65)shoot((u-.75)/2.9)
    if(u>4.06&&u<4.68)glow(.62*W,.42*H,1.35*Math.max(W,H),Math.sin((u-4.06)/.62*Math.PI)*.65)
 }
 if(page==='end'&&s.end==='himmel'&&t%8<2)shoot(t%8/2)
 particles=particles.filter(p=>{
  const dt=Math.max(0,(now-p.at)/1000)
  if(dt>p.life)return false
  let k=(1-Math.exp(-1.35*dt))/1.35
  glow(p.x+p.vx*k,p.y+p.vy*k+54*dt*dt,p.size*(1-.5*dt/p.life),1-Math.pow(dt/p.life,2))
  return true
 })
}
if(!reduced)requestAnimationFrame(render)
function stage(name,body){
 resetTimers();pop.close();page=name;document.body.dataset.page=name
 $('#toast').classList.remove('show')
 $('#back').innerHTML=name==='title'?`<a href="spiel.html#nacht" class="under">${icon('back',17)} Fallauswahl</a>`:
   name==='film'?btn('skip','Überspringen '+icon('right',17),'under'):btn('title',icon('back',17)+' Simba','under')
 root.className=name;root.innerHTML=body;window.scrollTo(0,0)
 if(name==='echo'||name==='title')score.pause()
 else soundOn()
}


function title(){
 const button=s.step===0?'Traum beginnen':s.step===5?'Mein Ende ansehen':'Traum fortsetzen'
 stage('title',`<div class="keyart">${art('sprung')}</div>
  <div class="billboard"><div class="kicker">Die Belegbande · Sonderfall</div>
  <h1>Simba<span>und der Stern im Fell</span></h1>${serifStar}
  <p>Über Berlin fehlt ein Stern. Der einzige Zeuge hat gerade seine eigene Pfote gefangen.</p>
  ${btn('begin',icon('play',18)+button,'gold begin')}
  <div class="meta">3 Rätsel <i></i> 2 Enden <i></i> 1 kleiner Kater</div>
  ${s.step>0?btn('restart',icon('replay',16)+'Von vorn beginnen','textbtn'):''}
  ${!storage?'<p class="tiny">Dein Fortschritt bleibt nur in dieser Sitzung erhalten.</p>':''}</div>`)
}
function intro(){
 score.currentTime=0
 filmStart=performance.now()
 stage('film',`<div class="cinema">
 ${['reise','sprung','nah'].map((k,i)=>`<div class="shot sh${i}">${art(k)}</div>`).join('')}
 <div class="bars"></div>
 <div class="caption"><div class="kicker">Berlin &nbsp; · &nbsp; 02:17 Uhr</div><p>Eine Sternschnuppe verfehlt den Himmel.</p></div>
 <div class="filmline"></div></div>`)
 function still(index){
  if(reduced)document.querySelectorAll('.shot').forEach((el,i)=>el.style.opacity=String(+(i===index)))
 }
 still(0)
 function cut(index,tag,line){$('.caption').classList.add('gone')
   after(480,()=>{
    still(index)
    $('.caption').innerHTML=`<div class="kicker">${tag}</div><p>${line}</p>`
    $('.caption').classList.remove('gone')
   })
 }
 after(3700,()=>{cut(1,'Landeplatz · Sofa','Und landet auf der kleinsten Pfote Berlins.');flourish()})
 after(8250,()=>{cut(2,'Eine Rolle rückwärts später','Drei Funken stecken im Flaum. Und irgendwo dazwischen ein Stern.');purr()})
 after(13700,()=>advanceTo(1))
}
function advanceTo(step){
 s.step=step;save()
 if(step===1)hunt()
 else if(step===2)echo()
 else if(step===3)sky()
 else if(step===4)wish()
 else ending()
}
const chapterWords=['Der Fund','Das Echo','Die Heimreise']
function chapter(n,title,desc,left,content){
 stage(['hunt','echo','sky'][n-1],`
   <div class="puzzle">
   <div class="scene">${left}</div><div class="panel">
   <div class="progress"><div class="kicker">0${n} &nbsp; / &nbsp; 03 &nbsp; · &nbsp; ${chapterWords[n-1]}</div>
   ${btn('hint',icon('hint',17)+'Tipp','textbtn')}</div>
   <h2>${title}</h2><p class="desc">${desc}</p>${content}</div>
   </div>`)
}
const spots=[
 {x:23,y:39,ico:'moon',name:'Mond',note:293.665,msg:'Ein Mond am Ohr. Das erklärt, warum er nachts so gut hört, wenn eine Tüte raschelt.'},
 {x:63,y:54,ico:'paw',name:'Pfote',note:369.99,msg:'Zwischen den rosa Ballen vibriert ein Ton. Die Pfote gehört eindeutig zum Beweismaterial.'},
 {x:80,y:26,ico:'heart',name:'Herz',note:440,msg:'Ein Herz tief im Flaum. Simba behauptet, er sei dort gar nicht kitzelig.'}
]
function hunt(){
 chapter(1,'Im weichen Versteck','Streiche mit dem Licht über Simbas Fell. Finde die drei goldenen Funken.',`
  <div class="search" id="search">${art('nah')}<div class="lamp"></div>
  ${spots.map((p,i)=>btn('find-'+i,`<span>${icon(p.ico,21)}</span>`,'spark',`aria-label="Funke ${i+1} suchen" style="left:${p.x}%;top:${p.y}%;--delay:${-1.42*i}s"`)).join('')}
  <div class="zoom"></div></div>`,
  `<div class="collected">${spots.map(p=>`<div>${icon(p.ico,25)}<span>${p.name}</span></div>`).join('')}</div>
  <div class="response" id="huntInfo" role="status"></div><div id="next"></div>`)
 const board=$('#search')
 function aim(e){
   let b=board.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
   const css=board.style
   css.setProperty('--posX',x+'px');css.setProperty('--posY',y+'px')
   css.setProperty('--bw',b.width*1.8+'px')
   css.setProperty('--bx',(-1.8*x)+'px');css.setProperty('--by',(-1.8*y)+'px')
   const zoom=board.querySelector('.zoom')
   zoom.style.left=Math.max(42,Math.min(x,b.width-42))+'px'
   zoom.style.top=(y<90?Math.min(b.height-42,y+75):y-69)+'px'
   for(let i=0;i<spots.length;i++){
    const p=spots[i],dx=x-b.width*p.x/100,dy=y-b.height*p.y/100
    if(Math.hypot(dx,dy)<Math.max(23,.06*b.width))find(i)
   }
 }
 board.onpointerdown=e=>{board.setPointerCapture?.(e.pointerId);board.classList.add('moving');aim(e)}
 board.onpointermove=e=>{if(board.hasPointerCapture?.(e.pointerId))aim(e)}
 board.onlostpointercapture=board.onpointercancel=()=>board.classList.remove('moving')
 foundState()
}
function find(i){
 if(s.found.includes(i))return
 s.found.push(i);save();foundState()
 const r=document.querySelectorAll('.spark')[i].getBoundingClientRect()
 burst(r.left+r.width/2,r.top+r.height/2,36)
 tone(spots[i].note,0,1.9);tone(spots[i].note*2,.1,1.6,.044)
 if(s.found.length===3)after(400,flourish)
}
function foundState(){
 const cnt=s.found.length
 for(let i=0;i<3;i++){
  const seen=s.found.includes(i)
  const el=document.querySelectorAll('.spark')[i]
  el.classList.toggle('found',seen)
  el.setAttribute('aria-label',seen?spots[i].name+' entdeckt':'Funke '+(i+1)+' suchen')
  document.querySelectorAll('.collected>div')[i].classList.toggle('lit',seen)
 }
 $('#huntInfo').innerHTML=cnt===3?'Alle drei Funken leuchten. Simba schließt die Augen. Unter seinen Pfoten fängt der Stern an zu summen.':cnt?spots[s.found.at(-1)].msg:'Ein Funkeln im Ohr? Halte den Finger aufs Bild, um die Lupe zu bewegen.'
 if(cnt===3)$('#next').innerHTML=successButton('Dem Summen folgen')
}
const tunes=[[0,1,2],[2,1,0,1],[0,2,1,0,2]]
let listening=false,current=[],lesson=false,missed=false,serial=0
function echo(){
 const bars=Array.from({length:44},(_,j)=>`<i style="--h:${(3+rand()*22).toFixed(1)}px;--d:${-.12*j}s"></i>`).join('')
 chapter(2,'Simbas Schlaflied','Die Funken spielen eine Melodie. Merke dir die leuchtenden Zeichen und tippe sie in derselben Reihenfolge an.',
 `<div class="portrait">${art('lied')}<div class="wave">${bars}</div></div>`,
 `<div id="scoreline"></div>
 <div class="keys">${spots.map((p,i)=>btn('note-'+i,icon(p.ico,33)+`<span>${p.name}</span>`,'pad')).join('')}</div>
 <div id="musicInfo" class="response" role="status"></div><div id="next"></div>`)
 current=[];listening=false;lesson=false;missed=false
 purr();showTune()
}
function showTune(){
 const a=tunes[s.verse]
 if(!a){
  $('#scoreline').innerHTML=`<div class="measure">Schlaflied vollendet ${icon('star')}</div>`
  $('.keys').hidden=true
  $('#musicInfo').textContent='Der letzte Ton schwebt bis ans Fenster. Unter Simbas Pfoten türmt sich die Decke zu Bergen auf.'
  $('#next').innerHTML=successButton('Über die Wolken')
  return
 }
 $('#scoreline').innerHTML=`<div class="measure">Strophe ${s.verse+1} / 3 <div class="beats">${a.map((p,i)=>`<span class="${current.length>i?'lit':''}">${current.length>i||lesson?icon(spots[p].ico,18):'·'}</span>`).join('')}</div></div>`
 document.querySelectorAll('.pad').forEach(el=>{el.disabled=listening})
 $('#musicInfo').textContent=listening?'Schau auf die Zeichen …':missed?'Fast. Versuch es ab dem letzten richtigen Ton noch einmal.':current.length?'Weiter so …':lesson?'Die Zeichen stehen über den Tasten. Spiele sie von links nach rechts.':'Wenn du bereit bist, spiele die Melodie ab.'
 $('#next').innerHTML=btn('listen',icon('play',17)+(listening?(sound?'Hör gut hin …':'Schau genau hin …'):'Melodie abspielen'),'gold full',listening?'disabled':'')
}
function flash(i){
 const p=document.querySelectorAll('.pad')[i]
 p.classList.add('active')
 tone(spots[i].note,0,.91,.125)
 if(!reduced){const b=p.getBoundingClientRect();burst(b.x+b.width/2,b.y+12,9,47)}
 after(390,()=>p.classList.remove('active'))
}
function listen(){
 if(listening||s.verse>=tunes.length)return
 const a=tunes[s.verse],timing=lesson?980:735
 current=[];listening=true;missed=false;serial++;showTune()
 const ticket=serial
 a.forEach((v,i)=>after(220+i*timing,()=>{
  if(serial!==ticket)return
  flash(v)
  const beat=document.querySelectorAll('.beats span')[i]
  beat.classList.add('lit')
  $('#musicInfo').textContent=spots[v].name
 }))
 after(timing*a.length+300,()=>{
  if(serial!==ticket)return
  listening=false;showTune()
  $('#musicInfo').textContent='Jetzt du. Spiele die Strophe nach.'
 })
}
function sing(i){
 if(listening||s.verse===tunes.length)return
 const a=tunes[s.verse]
 if(a[current.length]!==i){missed=true;showTune();tone(164.8,0,.32,.067);return}
 flash(i);missed=false;current.push(i);showTune()
 if(current.length===a.length){
   s.verse++;save();listening=true;current=[]
   $('[data-go=hint]').disabled=true
   $('#musicInfo').textContent='Genau richtig. Simba schnurrt.'
   $('#next').innerHTML='';purr()
   after(800,()=>{$('[data-go=hint]').disabled=false;current=[];listening=false;lesson=false;showTune();if(s.verse===tunes.length)flourish()})
 }
}


const points=[[280,58],[327,101],[310,163],[247,201],[153,204],[56,205],[102,138],[40,100],[36,32],[99,60],[162,32],[166,101],[205,141]]
const edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,3],[6,3],[6,11]]
const edgeId=(a,b)=>edges.findIndex(([i,j])=>i===a&&j===b||j===a&&i===b)
const used=path=>path.slice(1).map((v,i)=>edgeId(path[i],v))
function choices(path){
 const node=path.at(-1),past=used(path)
 return edges.flatMap(([a,b],i)=>past.includes(i)?[]:a===node?[b]:b===node?[a]:[])
}
function complete(path){
 if(path.length===edges.length+1)return path
 for(const n of choices(path)){
   const result=complete(path.concat(n))
   if(result)return result
 }
 return null
}
function sky(){
 chapter(3,'Die Himmelsleiter','Beginne am goldenen Stern. Ziehe jede Linie genau einmal nach. Du darfst einen Stern mehrmals besuchen.',
  `<div class="portrait">${art('reise')}</div>`,
  `<div class="map" id="map"><svg viewBox="0 0 360 236" aria-hidden="true">${edges.map(([a,b],i)=>`<line id="l${i}" x1="${points[a][0]}" y1="${points[a][1]}" x2="${points[b][0]}" y2="${points[b][1]}"/>`).join('')}</svg>
  ${points.map(([x,y],i)=>btn('node-'+i,icon('star',18),'node',`aria-label="Stern ${i+1}" style="top:${y/2.36}%;left:${x/3.6}%"`)).join('')}</div>
  <div class="mapbottom"><span id="edgeCount"></span>${btn('undo',icon('undo',18)+'Zurück','textbtn')}${btn('clear',icon('replay',16)+'Neu','textbtn')}</div>
  <div id="mapInfo" class="response" role="status"></div><div id="next"></div>`)
 const board=$('#map')
 function locate(e){
   const b=board.getBoundingClientRect()
   const x=(e.clientX-b.left)/b.width*360,y=(e.clientY-b.top)/b.height*236
   const i=points.findIndex(([a,b])=>Math.hypot(a-x,b-y)<22)
   if(i>=0&&i!==s.path.at(-1))join(i,true)
 }
 board.onpointerdown=e=>{board.setPointerCapture?.(e.pointerId);locate(e)}
 board.onpointermove=e=>{if(board.hasPointerCapture?.(e.pointerId))locate(e)}
 drawMap()
}
function drawMap(note=''){
 const ids=used(s.path),next=choices(s.path),done=ids.length===edges.length
 document.querySelectorAll('.map line').forEach((el,i)=>el.classList.toggle('drawn',ids.includes(i)))
 document.querySelectorAll('.node').forEach((el,i)=>{
  el.className='node'+(s.path.includes(i)?' past':'')+(i===s.path.at(-1)?' here':'')+(next.includes(i)?' available':'')
  el.setAttribute('aria-label','Stern '+(i+1)+(s.path.at(-1)===i?' · du bist hier':next.includes(i)?' · erreichbar':''))
 })
 $('#edgeCount').textContent=ids.length+' / '+edges.length
 $('[data-go=undo]').disabled=$('[data-go=clear]').disabled=ids.length===0
 $('#mapInfo').textContent=note||(done?'Zwei spitze Ohren und ein viel zu großer Schwanz. Der Himmel hat ein Bild von Simba gemalt.':!next.length?'Sackgasse. Geh einen Schritt zurück oder lass dir den Weg zeigen.':'Tippe den nächsten Stern an oder ziehe mit dem Finger von Stern zu Stern.')
 $('#next').innerHTML=done?successButton('Den Stern begleiten'):''
 $('#map').classList.toggle('done',done)
}
function join(i,quiet=false){
 if(i===s.path.at(-1)||s.path.length===edges.length+1)return
 if(!choices(s.path).includes(i)){
   if(!quiet)drawMap('Folge einer freien Linie, die direkt am goldenen Stern beginnt.')
   return
 }
 s.path.push(i);save();drawMap()
 const b=document.querySelectorAll('.node')[i].getBoundingClientRect()
 burst(b.x+b.width/2,b.y+b.height/2,13,72)
 tone([293.665,369.99,440,554.36,493.88,440,587.33][(s.path.length-2)%7],0,.87,.084)
 if(s.path.length===edges.length+1){after(230,flourish);burst(b.x+b.width/2,b.y+b.height/2,110,212)}
}
function help(){
 if(page==='hunt'){
  const i=spots.findIndex((a,k)=>!s.found.includes(k))
  if(i<0){toast('Du hast alle drei Funken.');return}
  const el=document.querySelectorAll('.spark')[i];el.classList.add('guide')
  after(5800,()=>el.classList.remove('guide'))
  $('#huntInfo').textContent=['Am linken Bildrand glänzt etwas im oberen Ohr.','Schau dir den rosa Pfotenballen ganz genau an.','Such rechts oben im flauschigen Fell.'][i]
 }else if(page==='echo'){
   if(s.verse===tunes.length){toast('Alle Strophen sind geschafft.');return}
   lesson=true;missed=false;serial++;listening=false;showTune()
 }else if(page==='sky'&&s.path.length<=edges.length){
   const prev=s.path.length
   let result=complete(s.path)
   while(!result&&s.path.length>1){s.path.pop();result=complete(s.path)}
   save()
   const next=result[s.path.length]
   drawMap((prev===s.path.length?'':'Zurück bis zur letzten offenen Abzweigung. ')+'Folge dem Stern mit dem goldenen Ring.')
   document.querySelectorAll('.node')[next].classList.add('guide')
 }
}
const endings={
 himmel:{name:'Zurück in den Himmel',title:'Ein Stern namens Simba',tag:'03:04 Uhr · Über Berlin',story:'Der Stern klettert an Simbas Schnurrhaar hinauf. Ganz oben bleibt er stehen. Von unten sieht es aus, als hätte der Himmel jetzt zwei spitze Ohren.',coda:'Simba blinzelt. Der Himmel blinzelt zurück.'},
 traum:{name:'Unter die Decke',title:'Fünf Minuten noch',tag:'06:51 Uhr · Auf dem Sofa',story:'Simba schiebt den Stern unter seine Schwanzspitze. Dort ist es warm. Zum ersten Mal seit ein paar Millionen Jahren darf sich auch ein Stern ausschlafen.',coda:'Dann schnurrt das ganze Sofa.'}
}
function wish(){
 stage('wish',`<div class="keyart">${art('reise')}</div><div class="billboard"><div class="kicker">Über den Dächern von Berlin</div><h2>Ein kleiner Wunsch</h2>${serifStar}
 <p>Der Weg ist frei. Doch der Stern gähnt genauso herzhaft wie Simba. Wohin soll die Reise gehen?</p>
 <div class="options">${Object.entries(endings).map(([v,f],i)=>btn('end-'+v,icon(i?'moon':'star',21)+f.name+(s.unlocked.includes(v)?'<small>✓</small>':''),i?'glass full':'gold full')).join('')}</div></div>`)
}
function chooseEnd(which){
 s.end=which
 if(!s.unlocked.includes(which))s.unlocked.push(which)
 s.step=5;save();ending(true)
}
function ending(first=false){
 const f=endings[s.end]||endings.traum
 const k=s.end||'traum'
 stage('end',`<div class="keyart ending ${k}">${art(k)}
 ${btn('pet','', 'pet','aria-label="Simba streicheln"')}</div>
 <div class="billboard ${first?'arrival':''}"><div class="kicker">${f.tag}</div>
 <h2>${f.title}</h2><p>${f.story}</p>
 <p class="coda">${f.coda}</p>
 <div class="kicker unlock">${icon('paw',16)} ${s.unlocked.length} von 2 Enden entdeckt</div>
 ${btn('card',icon('picture')+'Kinoposter gestalten','gold full')}
 <div class="row">${btn('wish',icon('replay',16)+'Andere Wahl','textbtn')}${btn('title','Zum Titel'+icon('right',16),'textbtn')}</div>
 <div class="tiny">Streichle Simba im Bild.</div></div>`)
 if(first){
   if(!reduced){for(let i=0;i<5;i++)after(i*280,()=>burst(W*(.27+.54*rand()),H*(.18+.28*rand()),50,220))}
   if(k==='himmel')flourish();else purr()
 }
 const p=$('.pet')
 let prev=0
 function touch(e){
  if(e.type==='pointermove'&&!e.buttons)return
  if(performance.now()-prev>85){burst(e.clientX,e.clientY,5,50);prev=performance.now()}
  purr()
 }
 p.onpointerdown=touch;p.onpointermove=touch
}
let posterGeneration=0
async function card(){
 const id=++posterGeneration
 const scene=s.end
 modal('Dein Kinoposter',`<div id="print"><p>Ein Augenblick …</p></div>`)
 const image=new Image();image.src=files(scene)
 try{
   await image.decode()
   await document.fonts.ready
   if(!pop.open||id!==posterGeneration||!$('#print'))return
   const c=document.createElement('canvas'),g=c.getContext('2d')
   const w=c.width=1200,h=c.height=1980
   function design(subtitle){
    const dark='#080e1b'
    g.fillStyle=dark;g.fillRect(0,0,w,h)
    let top=96,height=1515,width=height*1.5
    g.drawImage(image,(w-width)*(scene==='traum'?.505:.52),top,width,height)
    let shade=g.createLinearGradient(0,top,0,top+height)
    shade.addColorStop(0,dark);shade.addColorStop(.14,dark+'00');shade.addColorStop(.62,dark+'00');shade.addColorStop(1,dark)
    g.fillStyle=shade;g.fillRect(0,top,w,height+2)
    g.textAlign='center';g.fillStyle='#ffdc9b';g.font='34px Mono,monospace'
    g.fillText('D I E   B E L E G B A N D E',600,121)
    g.font='195px Georgia,serif';g.fillStyle='#fff0c8';g.fillText('S I M B A',600,1508,1020)
    g.font='italic 65px Georgia,serif';g.fillText('und der Stern im Fell',600,1602)
    g.fillStyle='#ffcf89';g.fillRect(460,1681,280,2)
    g.font='46px Sans,sans-serif';g.fillText(subtitle,600,1793,1044)
    g.font='30px Mono,monospace';g.fillStyle='#d5c3a4';g.fillText('B E R L I N   ·   S O N D E R F A L L',600,1909)
   }
   $('#print').innerHTML=`<img class="preview" alt="Simbas Kinoposter"><label for="dedication">Deine Widmung</label><input id="dedication" type="text" maxlength="45" autocomplete="off" placeholder="Für meinen Lieblingsmenschen"><div id="download"></div><p class="tiny">Deine Widmung steht mit im Bild. Zum Speichern kannst du es auch gedrückt halten.</p>`
   const field=$('#dedication')
   const preview=$('.preview')
   const download=$('#download')
   download.innerHTML=`<a class="gold full" download="Simba-${scene}.jpg">Poster speichern</a>`
   const anchor=download.querySelector('a')
   let printFile=null,last=null,delay
   function redraw(){
    if(!field.isConnected||!pop.open||last===field.value)return
    last=field.value
    design(last.trim()||endings[scene].title)
    const data=c.toDataURL('image/jpeg',.925)
    preview.src=data
    const raw=atob(data.split(',')[1])
    const bytes=new Uint8Array(raw.length)
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
    printFile=new File([bytes],anchor.download,{type:'image/jpeg'})
    if(anchor.href.startsWith('blob:'))URL.revokeObjectURL(anchor.href)
    anchor.href=URL.createObjectURL(printFile)
    if(navigator.share&&navigator.canShare){
     try{
      if(!download.querySelector('button')&&navigator.canShare({files:[printFile]})){
       download.insertAdjacentHTML('beforeend',btn('postcard',icon('share',18)+'Poster teilen','glass full'))
       download.querySelector('button').onclick=()=>navigator.share({files:[printFile]}).catch(()=>{})
      }
     }catch{download.querySelector('button')?.remove()}
    }
   }
   field.oninput=()=>{clearTimeout(delay);delay=setTimeout(redraw,210)}
   field.onchange=()=>{clearTimeout(delay);redraw()}
   download.addEventListener('click',redraw,true)
   pop.addEventListener('close',()=>{
    clearTimeout(delay)
    const link=anchor.href
    setTimeout(()=>URL.revokeObjectURL(link),30000)
   },{once:true})
   redraw()
 }catch{if($('#print'))$('#print').textContent='Das Bild konnte nicht geladen werden. Öffne das Poster noch einmal mit Internetverbindung.'}
}
async function share(){
 if(navigator.share){
  try{await navigator.share({title:document.title,text:'Kannst du Simbas Stern wiederfinden?',url:shareURL});return}
  catch(e){if(e.name==='AbortError')return}
 }
 modal('Abenteuer teilen',`<p>Teile den Anfang der Geschichte. Deine Spielstände und deine Widmung bleiben bei dir.</p><input aria-label="Spiellink" readonly value="${shareURL}">${btn('copy','Link kopieren','gold full')}<p role="status" id="done"></p>`)
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('button[data-go]')
 if(!el||el.disabled)return
 const [action,value]=el.dataset.go.split('-')
 if(!['share','copy','postcard','dismiss','title','restart'].includes(action))soundOn()
 switch(action){
  case 'begin':if(s.step===0)intro();else advanceTo(s.step);break
  case 'skip':advanceTo(1);break
  case 'title':title();break
  case 'restart':modal('Noch einmal träumen?',`<p>Du beginnst beim Vorspann. Die entdeckten Enden bleiben erhalten.</p>${btn('reset','Von vorn beginnen','gold full')}${btn('dismiss','Abbrechen','glass full')}`);break
  case 'reset':s={...initial(),unlocked:s.unlocked};save();intro();break
  case 'dismiss':pop.close();break
  case 'share':await share();break
  case 'copy':
   try{await navigator.clipboard.writeText(shareURL);$('#done').textContent='Link kopiert.'}
   catch{$('dialog input').select();$('#done').textContent='Kopiere den markierten Link.'}
   break
  case 'next':advanceTo(s.step+1);break
  case 'hint':help();break
  case 'find':find(+value);break
  case 'listen':listen();break
  case 'note':sing(+value);break
  case 'node':join(+value);break
  case 'undo':if(s.path.length>1){s.path.pop();save();drawMap()}break
  case 'clear':s.path=[0];save();drawMap();break
  case 'end':chooseEnd(value);break
  case 'pet':purr();toast('Mrrrrp.');break
  case 'wish':advanceTo(4);break
  case 'card':card();break
 }
})
document.addEventListener('keydown',e=>{
 if(pop.open)return
 if(e.key==='Escape'){if(page==='film')advanceTo(1);else if(page!=='title')title()}
})
title()
window.addEventListener('load',()=>{
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})
 for(const k of Object.keys(scenes)){const img=new Image();img.src=files(k)}
})

