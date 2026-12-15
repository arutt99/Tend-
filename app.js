const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const paths={
Tend:'M12 22Q13 9 20 6M12 15Q2 16 2 6Q11 5 12 15M13 11Q12 2 22 2Q23 12 13 11',
envelope:'M2 5h20v14H2zM2 5l10 8L22 5',
Today:'M2 18h20M5 21h14M6 15a6 6 0 0 1 12 0M12 2v4M3 6l3 3m15-3-3 3M1 14h2m18 0h2',
Year:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1',
Treasury:'M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14',
'My why':'M12 21C-9 7 7-2 12 7 17-2 33 7 12 21Z',
bell:'M4 17h16l-2-4V9A6 6 0 0 0 6 9v4zM10 20q2 3 4 0M12 1v2',
settings:'M10 2h4l.6 2.4 2.3 1.4 2.4-.7 2 3.5-1.8 1.8v3.2l1.8 1.8-2 3.5-2.4-.7-2.3 1.4L14 22h-4l-.6-2.4-2.3-1.4-2.4.7-2-3.5 1.8-1.8v-3.2L2.7 8.6l2-3.5 2.4.7 2.3-1.4zM15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0',
lotus:'M12 20Q3 12 12 3Q21 12 12 20ZM8 10L2 7Q1 20 12 20Q23 20 22 7L16 10M1 15q2 7 11 5 9 2 11-5',
leaf:'M4 17C0 5 14 7 21 3Q21 24 6 19M2 22l13-11',
drop:'M12 2C10 6 5 11 5 15a7 7 0 0 0 14 0c0-4-5-9-7-13Z',
book:'M6 3h12v18l-6-4-6 4Z',arrow:'M3 12h17m-7-7 7 7-7 7',x:'M5 5l14 14M19 5 5 19',edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
wave:'M2 9q3-3 6 0t6 0t8 0M2 15q3-3 6 0t6 0t8 0'
}
const icon=(name,fill=false)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
const enso=`<svg viewBox="0 0 50 50" aria-hidden="true"><path fill="#25352e" d="M40 13C26-3 5 10 8 29C10 46 36 49 42 30C44 23 42 19 39 15L42 17L40 12Q48 20 46 30C40 55 4 52 2 27C0 4 28-6 40 13M35 12C19 4 8 15 11 30C5 17 20 1 35 12M15 42Q32 51 43 34Q35 53 15 42"/><circle cx="39" cy="11" r="5" fill="#b55237"/></svg>`
const btn=(txt,action,c='',label='')=>`<button class="${c}" onclick="${action}" ${label?'aria-label="'+label+'"':''}>${txt}</button>`
const row=(s,a)=>btn(s+icon('arrow'),a,'rowbtn')
const link=(s,url)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${s}</a>`
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const pad=n=>String(n).padStart(2,'0'), key=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-'),date=k=>new Date(k+'T12:00:00'),pretty=k=>date(k).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})
const storageKey='stillwater.1'+location.pathname.replace(/index.html$/,'')
let today=key(new Date()), year=+today.slice(0,4),month=+today.slice(5,7)-1, page=0,timer,toastTimer,audio,secret,salt,raw
const blank=()=>({days:{},saved:[],why:'I want to be present for the people and moments that matter.',plan:'I’ll step away, pour a glass of water and reach out to someone I trust.'})
let data=blank()
const tabs=['Today','Year','Tend','Treasury','My why']
function show(label,body){
modal.className=""
clearInterval(timer)
modal.innerHTML=`<div class="row"><small>${label}</small>${btn(icon('x'),'modal.close()','','Close')}</div>`+body
if(!modal.open) modal.showModal()
modal.scrollTop=0
}
modal.onclose=()=>{if(!modal.open)finishSession()}
function toast(msg){clearTimeout(toastTimer);let el=$('[role=status]');el.textContent=msg;toastTimer=setTimeout(()=>el.textContent='',3000)}
function go(n){if(n===2)tendDay=today;if(n===1){viewedYear=year;month=date(today).getMonth()}page=n;finishSession();modal.close();render();scrollTo(0,0)}
function render(){
document.body.dataset.season=seasonIndex();document.body.className=page?'':'home'
$('header').innerHTML=btn(enso+'Tend','go(0)','brand')+'<nav>'+tabs.map((t,i)=>btn(icon(t)+t,'go('+i+')',page===i?'active':'')).join('')+'</nav><div class="actions">'+btn(icon('bell'),'ring()','','Ring meditation bell')+btn(icon('settings'),'settings()','','Settings')+'</div>'
main.innerHTML=[home,calendar,tend,treasury,why][page]()+`<footer>${page?btn(icon('lotus')+' I’m having a craving','pause()','primary'):''}${year<2027?'Practice mode · A fresh calendar starts January 1, 2027':''}</footer>`
if(!page)paintHome()
else $("#art").style.backgroundImage=""
}
function check(k,simple=false){
const d=data.days[k]||{}
return `<small>${icon('Today')}${k===today?'Daily check-in':pretty(k)}</small><h3>${k===today?'How was today?':'How was this day?'}</h3>
<div class="choices">${[0,1].map(i=>btn(icon(i?'drop':'leaf')+(i?'I drank':'No alcohol'),"mark('"+k+"',"+i+")",'choice '+(d.drink===i?'chosen':''))).join('')}</div>
${d.drink==null?'':`<p class="sub">${d.drink?'Day recorded. Your other days still count.':'Alcohol-free day recorded.'}</p>`}
${simple?(d.drink!=null?btn('Undo check-in',"mark('"+k+"',null)",'sub'):''):`<div class="row" style="margin-top:12px">${btn(icon('edit')+(d.note?'Read or edit note':'Add a note'),"note('"+k+"')",'link')}${d.drink!=null?btn('Undo check-in',"mark('"+k+"',null)",'sub'):''}</div>${dailyExtras(k)}`}`
}
function mark(k,v){
if(!editable(k))return
let d=data.days[k]??={}
d.drink=v
if(v===null){delete d.drink;if(!Object.keys(d).length)delete data.days[k]}
save();render()
if(modal.open)show('Check-in · '+k.slice(0,4),check(k)+btn('Done','modal.close()','primary'))
else if(v===0)toast('Alcohol-free day recorded')
}
function note(k){show(pretty(k)+", "+k.slice(0,4),`<h2>A moment to reflect</h2><label>What helped, or what made it hard?<textarea id="note" maxlength="3000" placeholder="One thing I noticed…">${esc(data.days[k]?.note||'')}</textarea></label>`+btn('Save note',"saveNote('"+k+"')",'primary'))}
function saveNote(k){(data.days[k]??={}).note=$('#note').value.trim();save();render();modal.close()}
function indexDay(){return Math.round((Date.UTC(year,+today.slice(5,7)-1,+today.slice(8))-Date.UTC(year,0,1))/86400000)}
function book(n){return btn(icon('book',data.saved.includes(n)),'bookmark('+n+')','book',data.saved.includes(n)?'Remove bookmark':'Bookmark reading')}
function bookmark(n){if(locked)return;let i=data.saved.indexOf(n);if(i<0)data.saved.push(n);else data.saved.splice(i,1);save();render();if(modal.open)read(n)}
function reading(n){return `<div class="row"><small>${icon('wave')}Daily reflection</small>${book(n)}</div><blockquote>${readings[n%53][1]}</blockquote>${btn('Explore the practice '+icon('arrow'),'read('+n+')','link')}`}
function home(){if(data.simple)return simpleHome();return `<section class="hero"><small>${pretty(today)}</small><h1>Just for today.</h1><p>${esc(data.why)}</p><div class="heroBtns">${btn(icon('lotus')+' I’m having a craving','pause()','primary')}${btn(icon('leaf')+' Garden','garden(year)','gardenBtn')}</div></section><div class="grid"><article>${greeting()}${check(today)}<div style="border-top:1px solid var(--line);margin-top:6px;padding-top:5px">${btn(icon('Year')+' Log a past day','pastDay()','link')}</div>${invitations()}</article><article>${reading(indexDay())}</article>${rituals()}${seasonalCard()}<article><small>${icon('leaf')}My garden · ${year}</small><h3>${clearDays(year).length?'A landscape in progress':'The first brushstroke'}</h3><p>Every alcohol-free day adds to your painting.</p>${btn('View & save my garden','garden(year)','outline')}</article></div>`}
function read(n){let [title,text]=readings[n%53],[practice,body]=practices[n%7]
show('Tend · '+(n+1),`<div class="row"><h2>${title}</h2>${book(n)}</div><blockquote>${text}</blockquote><hr><small>${practice}</small><p>${body}</p><div class="row">${btn(icon('bell')+' Sit for a minute','sit(60)','outline')}${btn('Next '+icon('arrow'),'read('+((n+1)%365)+')','link')}</div>`)}
function treasury(){
return `<div class="page stack"><h1>Treasury</h1>${seasonalCard()}<article>${reading(indexDay())}</article><article><small>Guided practices</small>${row('RAIN · Four steps','rain(0)')+row('Ride the urge · 90 seconds','sit(90)')+row('Quiet sitting · 5 minutes','sit(300)')}</article><article><small>Bookmarks</small>${data.saved.map(n=>row(readings[n%53][0]+' · '+practices[n%7][0],'read('+n+')')).join('')||'<p>Tap the bookmark on a reading to keep it here.</p>'}</article>${shelves()}<article><small>From the Dhammapada</small>${verses.map(([v,n])=>'<blockquote>“'+v+'”</blockquote><div class="sub">F. Max Müller · verse '+n+'</div>').join('')}<br>${link('Read the public-domain translation','https://www.gutenberg.org/files/2017/2017-h/2017-h.htm')}</article><article><small>All reflections</small><p>53 original passages paired with seven practices. A different pairing each day of 2027.</p>${readings.map(([t],i)=>row(t,'read('+i+')')).join('')}</article></div>`
}
function why(){return `<div class="page stack"><h1>My why</h1><article><label>What do I want to remember?<textarea maxlength="320" id="why">${esc(data.why)}</textarea></label><label>When I want a drink, what will I do first?<textarea id="plan" maxlength="500">${esc(data.plan)}</textarea></label>${btn('Save my words','saveWhy()','primary')}<p class="sub">Your reason appears on Today. Both appear during a craving.</p></article>${postBox()}${letterCard()}<article><small>Changing a family pattern</small><blockquote>I can love the people who raised me and choose what I pass on.</blockquote>${[1,19,29,41,49].map(i=>row(readings[i][0],'read('+i+')')).join('')}</article></div>`}
function saveWhy(){data.why=$('#why').value.trim()||blank().why;data.plan=$('#plan').value.trim()||blank().plan;save().then(ok=>{if(ok)toast('Your words are saved.')});render()}
let viewedYear=year
function changeYear(y){viewedYear=y;month=y===year?date(today).getMonth():11;render()}
function calendar(){
const year=viewedYear
let keys=Object.keys(data.days).filter(k=>k.startsWith(year+'-')&&data.days[k].drink!=null),clear=keys.filter(k=>!data.days[k].drink).length
const days=m=>Array.from({length:new Date(year,m+1,0).getDate()},(_,i)=>key(new Date(year,m,i+1)))
const state=k=>['yes','no'][data.days[k]?.drink]||''
const name=m=>new Date(year,m,1).toLocaleString('en-US',{month:'long'})
return `<section class="page stack"><div class="row">${btn('‹','changeYear('+(year-1)+')','','Previous year')}<h2>${year}${year<2027?' · Practice':''}</h2>${year<date(today).getFullYear()?btn('›','changeYear('+(year+1)+')','','Next year'):'<span style="width:30px"></span>'}</div><article><small>Year summary · ${year}</small><h2>${clear} alcohol-free day${clear===1?'':'s'}</h2><p>${keys.length} check-in${keys.length===1?'':'s'} · ${keys.length-clear} day${keys.length-clear===1?'':'s'} with alcohol</p>
${Array.from({length:12},(_,m)=>btn('<span>'+name(m).slice(0,3)+'</span><div class="dots">'+days(m).map(k=>'<i class="'+state(k)+'"></i>').join('')+'</div>','pickMonth('+m+')','month')).join('')}
<hr><div class="row sub"><span><i class="dot yes"></i>No alcohol</span><span><i class="dot no"></i>I drank</span><span><i class="dot"></i>Unmarked</span></div></article>
${btn(icon('leaf')+' View garden · '+year,'garden('+year+')','outline')}<article id="month"><div class="row">${btn('←','pickMonth('+(month+11)%12+')','','Previous month')}<h3>${name(month)}</h3>${btn('→','pickMonth('+(month+1)%12+')','','Next month')}</div><div class="calendar">${[...'SMTWTFS'].map(s=>'<span>'+s+'</span>').join('')+'<span></span>'.repeat(new Date(year,month,1).getDay())+days(month).map((k,i)=>`<button class="${state(k)}" aria-label="${pretty(k)} ${['No alcohol','I drank'][data.days[k]?.drink]||'Unmarked'}" ${k>today?'disabled':''} onclick="editDay('${k}')">${i+1}${data.days[k]?.note?'·':''}</button>`).join('')}</div><p class="sub">Tap a date to check in or edit. A dot beside a number means you left a note.</p></article>${stats(year)}</section>`
}
function pickMonth(m){month=m;render();$('#month').scrollIntoView({block:'center'})}
function pastDay(){
const d=date(today)
d.setDate(d.getDate()-1)
const yesterday=key(d)
show('Daily check-in',`<h2>Log a past day</h2><form onsubmit="event.preventDefault();editDay(this.elements.past.value)"><label>Choose a date<input name="past" type="date" required min="1000-01-01" max="${yesterday}" value="${yesterday}"></label><button class="primary">Continue</button></form>`)
}
function editable(k){return /^\d{4}-\d{2}-\d{2}$/.test(k)&&key(date(k))===k&&k<=today}
function editDay(k){
if(!editable(k))return
show('Check-in · '+k.slice(0,4),check(k))
}
function rain(i){
let [title,body]=[['Recognize','Name what’s here. Try saying, “I’m noticing an urge.” Is there a feeling underneath it?'],['Allow','Let the feeling be here for one breath. You can allow the urge without acting on it.'],['Investigate','Where do you feel this most clearly? Gently ask what would help right now. Rest? Food? Someone to listen?'],['Nurture','If it feels right, put a hand over your heart. Speak as you would to someone you love. “This is hard. I’m here with you.”']][i]
show('RAIN · '+(i+1)+' of 4','<h2>'+title+'</h2><blockquote>'+body+'</blockquote><p class="sub">Adapted in original words from Tara Brach’s RAIN practice. Stop or look around the room if this feels overwhelming.</p>'+btn(i===3?'Finish':'Continue',i===3?'after()':'rain('+(i+1)+')','primary'))
}
function ring(){
try{
audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()
const t=audio.currentTime
;[293.66,294.4,597,889,1390].forEach((f,i)=>{
let osc=audio.createOscillator(),g=audio.createGain()
osc.frequency.value=f;osc.connect(g);g.connect(audio.destination)
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime([.095,.055,.03,.012,.005][i],t+.04);g.gain.exponentialRampToValueAtTime(.00001,t+8-i)
osc.start();osc.stop(t+9)
})
}catch{toast('Bell unavailable on this device.')}
}
const encode=a=>btoa(Array.from(new Uint8Array(a),b=>String.fromCharCode(b)).join('')),decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),utf=s=>new TextEncoder().encode(s)
async function derive(p,s){
let base=await crypto.subtle.importKey('raw',utf(p),'PBKDF2',false,['deriveKey'])
return crypto.subtle.deriveKey({name:'PBKDF2',salt:decode(s),iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function wrap(str,k,s){
let iv=crypto.getRandomValues(new Uint8Array(12))
return JSON.stringify({salt:s,iv:encode(iv),cipher:encode(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,utf(str)))})
}
let pending=Promise.resolve(true)
function save(){if(locked)return Promise.resolve(false);
let snapshot=JSON.stringify(data),k=secret,s=salt
pending=pending.then(async()=>{
let next=k?await wrap(snapshot,k,s):snapshot
if(localStorage.getItem(storageKey)!==raw)throw Error()
localStorage.setItem(storageKey,next);raw=next;return true
}).catch(()=>{alert('Could not save. Storage may be blocked, full or changed in another tab. Copy your latest changes before reloading.');return false})
return pending
}
function settings(){
show('Tend',`<h2>Settings</h2>${simpleToggle()}${row('Customize Tend','careOptions()')}${row('Monthly journal','journalMonths()')}<p>Check-ins and notes stay in this browser. Clearing site data can erase them. No accounts, analytics or automatic sync.</p>
${secret?row('Lock now','lock()')+row('Download encrypted backup','backup()'):row('Set a passphrase','protect()')}
${row('Restore encrypted backup','restore()')}
<p class="sub">${secret?'Encrypted on this device. Locks when hidden.':'Unlocked. Anyone with access to this browser or scripts on this web origin may read your data. Set a passphrase for encryption.'} Use a dedicated web origin. External links open other services.</p><p class="sub">Through December 31, 2026, entries are for practice. A new calendar opens each January 1, using local time. Your words and bookmarks carry over. Use the Year tab to revisit previous years.</p>`)
}
function protect(){show('Privacy','<h2>Set a passphrase</h2><p>Use at least 10 characters. Keep it safe. Forgotten passphrases cannot be recovered.</p><input type="password" aria-label="New passphrase" placeholder="Passphrase" id="pw"><input type="password" aria-label="Repeat passphrase" placeholder="Repeat passphrase" id="again">'+btn('Enable encryption','secure()','primary'))}
async function secure(){
let p=$('#pw').value
if(p.length<10||p!==$('#again').value)return alert('Enter the same passphrase twice, at least 10 characters.')
try{
let s=encode(crypto.getRandomValues(new Uint8Array(16))),k=await derive(p,s)
secret=k;salt=s
if(await save())settings();else secret=null
}catch{alert('Encryption requires a current browser on HTTPS.')}
}
async function backup(){
if(!await save())return
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'application/octet-stream'}));a.download='tend-'+today+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function restore(){show('Restore','<h2>Open a backup</h2><p>This replaces all entries and the passphrase on this device. Make a backup first.</p><input type="file" id="file" aria-label="Encrypted backup"><input type="password" id="pw" placeholder="Backup passphrase" aria-label="Backup passphrase">'+btn('Restore','unlock(true)','primary'))}
let locked=false,paintReady=true
window.addEventListener("pagehide",()=>{if(secret)lock()})
function lock(){
locked=true;finishSession();$('#art').style.backgroundImage='';document.body.className='';modal.close();modal.innerHTML='';data=blank();secret=null;$('header').innerHTML=''
main.innerHTML='<section class="page"><article><h2>Tend</h2><form onsubmit="event.preventDefault();unlock(false)"><input id="pw" type="password" autocomplete="current-password" aria-label="Passphrase" placeholder="Passphrase"><button class="primary">Unlock</button></form>'+row('I’m having a craving','pause()')+row('Restore a backup','restore()')+'</article></section>'
}
async function unlock(importing){
try{
let p=$(importing?'dialog #pw':'main #pw').value
await pending
let str=importing?await $('#file').files[0].text():localStorage.getItem(storageKey),o=JSON.parse(str),k=await derive(p,o.salt)
let obj=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(o.iv)},k,decode(o.cipher))))
if(!obj.days||!Object.keys(obj.days).every(k=>/^\d{4}-\d{2}-\d{2}$/.test(k))||!Array.isArray(obj.saved)||!obj.saved.every(n=>Number.isInteger(n)&&n>=0&&n<=365)||typeof obj.why!=='string'||typeof obj.plan!=='string')throw Error()
if(importing){if(!confirm('Replace all local Tend data with this backup?'))return;localStorage.setItem(storageKey,str)}
raw=str;data=obj;secret=k;salt=o.salt;locked=false;visit();go(0)
}catch{alert('Could not unlock. Check your passphrase and backup.')}
}
function rollover(){
if(today!==key(new Date())){today=key(new Date());year=+today.slice(0,4);month=+today.slice(5,7)-1;if(!locked){visit();go(0)}}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&secret)lock();else {rollover();if(!document.hidden)paintHome()}})
setInterval(rollover,15000)
try{raw=localStorage.getItem(storageKey);if(raw&&JSON.parse(raw).cipher)lock();else{if(raw)data=JSON.parse(raw);render();visit()}}catch{render();alert('Storage unavailable. Changes may not be saved.')}
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline mode unavailable'))
