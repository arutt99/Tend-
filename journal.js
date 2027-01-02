const feelings=['Stress','Boredom','Celebration','Loneliness','Social pressure','Habit','Exhaustion','Contentment']
const letters=['A stressful day','When I’m bored','Everyone else is drinking','I’ve earned a drink','Just one','A note for any evening']
const questions={
morning:['What would I like to make time for today?'],
evening:['What moment from today am I glad I was here for?'],
again:['What was I looking for in that drink?','Did it give me what I was looking for?','What might I try differently next time?'],
weekly:['What surprised me this week?','When was I most tempted?','What helped me through it?','When was I particularly present with my family?','What would I like to bring into next week?']}
const titles={morning:'Morning intention',evening:'Evening gratitude',again:'Looking back on a drink',weekly:'Sunday reflection'}
function shift(k,num){let d=date(k);d.setDate(d.getDate()+num);return key(d)}
function sunday(){return shift(today,-date(today).getDay())}
function entry(k,type){
if(!editable(k)||locked)return
const vals=data.days[k]?.[type]||[]
show(pretty(k)+' · '+k.slice(0,4),'<h2>'+titles[type]+'</h2>'+
(type==='again'?'<p>Answer as much or as little as you like.</p>':'')+
(type==='morning'&&k===today?'<p>Your intention will be on Today and in Steady me for the rest of this day.</p>':'')+
(type==='evening'&&morningLine(k)?'<small>Morning intention</small><blockquote class="preserve">'+esc(morningLine(k))+'</blockquote>':'')+
(type==='weekly'?weekReview(k):'')+
questions[type].map((q,i)=>'<label>'+q+'<textarea maxlength="2400" id="answer'+i+'">'+esc(vals[i]||'')+'</textarea></label>').join('')+
btn('Save reflection',"storeEntry('"+k+"','"+type+"')",'primary'))
}
function commit(){
save().then(ok=>{if(ok)toast('Saved')});modal.close();render()
}
function storeEntry(k,type){
const answers=questions[type].map((_,i)=>$('#answer'+i).value.trim())
if(answers.some(Boolean))(data.days[k]??={})[type]=answers
else if(data.days[k])delete data.days[k][type]
commit()
}
function dailyExtras(k){
let d=data.days[k]||{}
const action=type=>btn(titles[type]+(d[type]?' · Saved':''),"entry('"+k+"','"+type+"')",'link')
return (d.passed?btn('Urges passed · '+Number(d.passed),"editUrges('"+k+"')",'link'):'')+(d.drink===1?action('again'):'')+(d.drink!=null||d.tags?.length?btn(icon('leaf')+(d.tags?.length?d.tags.map(i=>feelings[i]).join(' · '):'Feelings and circumstances'),"tagDay('"+k+"')",'link'):'')+
(action('morning')+action('evening')+(date(k).getDay()===0?action('weekly'):''))+
(d.again&&d.drink!==1?action('again'):'')
}
function tagDay(k){
let d=data.days[k]||{}
show(pretty(k),'<h2>Feelings and circumstances</h2><p>Choose any that fit. You can compare these days in Garden → Year.</p><div class="chips">'+feelings.map((f,i)=>'<label><input type="checkbox" value="'+i+'" '+(d.tags?.includes(i)?'checked':'')+'><span>'+f+'</span></label>').join('')+'</div>'+btn('Save',"saveTags('"+k+"')",'primary'))
}
function saveTags(k){
(data.days[k]??={}).tags=Array.from(modal.querySelectorAll('input:checked'),el=>+el.value);commit()
}
function weekReview(k){
 const days=Array.from({length:7},(_,i)=>shift(k,i-6)).filter(x=>(x<'2027')===(k<'2027'))
 const logged=days.filter(x=>data.days[x]?.drink!=null)
 const notes=days.filter(x=>data.days[x]?.note)
 return '<p>'+amount(logged.filter(x=>data.days[x].drink===0).length,'alcohol-free day')+' across '+amount(logged.length,'check-in')+' this week.</p>'+
 (notes.length?'<details><summary>Notes from this week</summary>'+notes.map(x=>'<p class="preserve">'+esc(data.days[x].note)+'</p>').join('')+'</details>':'')
}
// Free writing. A day can hold several entries, saved while you type so locking or closing never loses words.
let draft=null,draftTimer=null
function thoughtTitle(x){
 return x.at?'Journal · '+new Date('2027-01-01T'+x.at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):'Journal'
}
function writeThought(k,i=-1){
 if(!editable(k)||locked)return
 endThought()
 const now=new Date(),x=data.days[k]?.thoughts?.[i]||(k===today?{at:pad(now.getHours())+':'+pad(now.getMinutes()),words:''}:{words:''})
 show(pretty(k)+', '+k.slice(0,4),`<h2>${i<0?'What’s on your mind?':thoughtTitle(x)}</h2><textarea id="thought" class="freewrite" maxlength="50000" aria-label="Journal entry" placeholder="Start anywhere." oninput="keepThought(this.value)">${esc(x.words)}</textarea><p class="sub">Saves as you write.</p>${btn('Done','modal.close()','primary')}${i<0?'':btn('Remove entry','removeThought()','link')}`)
 draft={k,x}
}
function keepThought(words){
 if(!draft||locked)return
 const {k,x}=draft,d=data.days[k]??={},list=d.thoughts??=[],at=list.indexOf(x)
 x.words=words
 if(words.trim()&&at<0)list.push(x)
 else if(!words.trim()&&at>=0)list.splice(at,1)
 if(!list.length)delete d.thoughts
 if(!Object.keys(d).length)delete data.days[k]
 clearTimeout(draftTimer);draftTimer=setTimeout(flushThought,600)
}
function flushThought(){
 if(draftTimer==null)return
 clearTimeout(draftTimer);draftTimer=null;save()
}
function endThought(){
 if(!draft)return
 flushThought();draft=null
 if(!locked)render()
}
function removeThought(){
 if(!confirm('Remove this entry?'))return
 keepThought('');modal.close()
}
function thoughtRows(k){
 return (data.days[k]?.thoughts||[]).map((x,i)=>row(`<span><span class="sub">${thoughtTitle(x)}</span><span class="excerpt">${esc(x.words)}</span></span>`,`writeThought('${k}',${i})`)).join('')
}
function journalDoor(){
 return `<button class="calmDoor journalDoor" onclick="writeThought('${today}')">${icon('edit')}<span>Write in my journal<span class="sub">Whatever’s on your mind.</span></span>${icon('chevron')}</button>`
}
// Every kind of writing starts from this one menu.
function writeMenu(){
 const d=data.days[today]||{},week=sunday()
 const action=t=>row(titles[t]+(d[t]?' · Saved':''),"entry('"+today+"','"+t+"')")
 show('Write','<h2>What’s on your mind?</h2>'+
 row('Write freely',"writeThought('"+today+"')")+
 row(d.note?'Edit today’s note':'A note about today',"note('"+today+"')")+
 action('morning')+action('evening')+(d.drink===1||d.again?action('again'):'')+
 (week<'2027'&&today>='2027'?'':row('Sunday reflection'+(week===today?'':' · '+date(week).toLocaleDateString('en-US',{month:'short',day:'numeric'}))+(data.days[week]?.weekly?' · Saved':''),"entry('"+week+"','weekly')"))+
 row('A letter to open later','composePost()')+row('Another day','pastDay()'))
}
let journalShelf='Entries'
function switchJournal(s){journalShelf=s;render();scrollTo(0,0)}
function journalPage(){
 const contents=journalShelf==='My why'?whyPanel():journalShelf==='Letters'?letterCard()+postBox():journalEntries()
 return `<section class="page stack"><div class="row"><h1>Journal</h1>${btn(icon('edit')+' Write','writeMenu()','primary')}</div>
 ${segments(['Entries','Letters','My why'],journalShelf,'switchJournal')}${contents}${btn('Export my journal to Word',`exportMenu('${monthOf(today)}')`,'outline')}</section>`
}
function journalEntries(){
 const months=[...new Set([monthOf(today),...[data.days,data.care,data.reviews,data.sitting].flatMap(o=>Object.keys(o||{}).map(monthOf))])].filter(m=>editable(m+'-01')).sort().reverse()
 return months.map((m,i)=>{
  const rows=journalList(m),body=rows.slice(0,5).join('')+(rows.length>5?`<details><summary>Show ${rows.length-5} more</summary>${rows.slice(5).join('')}</details>`:'')+
   row((data.reviews?.[m]?'Monthly review · Saved':'Review this month'),`lookBack('${m}')`)+(rows.length||data.reviews?.[m]?row('Export to Word',`exportMenu('${m}')`):'')
  return i?`<details class="panel"><summary>${monthTitle(m)}</summary>${body}</details>`:
   `<article><small>${monthTitle(m)}</small>${rows.length?'':'<p>Your notes, reflections and reading responses will gather here.</p>'}${body}</article>`
 }).join('')
}
function letterList(readOnly=false){
return letters.map((title,i)=>readOnly&&!data.letters?.[i]?'':row(title+(readOnly||!data.letters?.[i]?'':' · Saved'),'letter('+i+','+readOnly+')')).join('')
}
function letter(i,readOnly){
const value=esc(data.letters?.[i]||'')
if(readOnly){immerse('A letter to myself','<h2>'+letters[i]+'</h2><blockquote class="preserve">'+value+'</blockquote>'+btn('Back to Steady me','backHelp()','outline'));return}
show('For a hard moment','<h2>'+letters[i]+'</h2><label>What would you like to hear in this moment?<textarea rows="8" maxlength="5000" id="letter" placeholder="Tomorrow morning, I want to wake up and…">'+value+'</textarea></label>'+btn('Save letter','storeLetter('+i+')','primary'))
}
function storeLetter(i){
(data.letters??={})[i]=$('#letter').value.trim();commit()
}
function letterCard(){
return '<article><small>'+icon('edit')+'For a hard moment</small><p>Write a letter for a particular situation. You can read it in Steady me when you want a drink.</p><details><summary>Letters for cravings</summary>'+letterList()+'</details></article>'
}
function stats(y){
const keys=daysFor(y),clear=clearDays(y),n=clear.length,passed=Object.keys(data.days).filter(k=>k.startsWith(y+'-')).reduce((a,k)=>a+(+data.days[k].passed||0),0)
let weekends=clear.filter(k=>date(k).getDay()===6&&clear.includes(shift(k,1))).length
const rate=data.cost?.[y]
const monthly=Array.from({length:12},(_,i)=>{
let list=keys.filter(k=>+k.slice(5,7)===i+1),a=list.filter(k=>!data.days[k].drink).length
return list.length?'<div class="monthline"><span>'+date(list[0]).toLocaleString('en-US',{month:'short'})+'</span><meter min="0" max="'+list.length+'" value="'+a+'"></meter><span>'+a+' of '+list.length+'</span></div>':''
}).join('')
const insights=feelings.map((f,i)=>{
let list=keys.filter(k=>data.days[k].tags?.includes(i))
return list.length?'<p>'+f+' · Alcohol-free on '+list.filter(k=>!data.days[k].drink).length+' of '+list.length+' tagged days.</p>':''
}).join('')
let frequent=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map((name,i)=>{
let list=keys.filter(k=>date(k).getDay()===i)
return {name,count:list.length,drink:list.filter(k=>data.days[k].drink).length}
}).filter(x=>x.count>=3&&x.drink>=2).sort((a,b)=>b.drink-a.drink)[0]
return '<article><small>Looking back · '+y+'</small><h3>'+(keys.length?Math.round(100*n/keys.length)+'% of logged days alcohol-free':'No check-ins yet')+'</h3><p>'+weekends+' full alcohol-free weekends · '+passed+' urges marked as passed without a drink</p><p class="sub">Weekends count when both Saturday and Sunday are logged alcohol-free in this year.</p>'+
(rate?'<h3>'+money(n*rate)+' estimated savings</h3>':'')+btn(rate?'Edit '+money(rate)+' daily estimate':'Add a savings estimate','costForm('+y+')','link')+
'<hr><small>Alcohol-free days by month</small><p class="sub">Only recorded days count.</p>'+monthly+
'<hr><small>Patterns</small>'+(frequent?'<p>You recorded drinking on '+frequent.drink+' of '+frequent.count+' logged '+frequent.name+'s.</p>':'')+(insights||'<p>Choose “Feelings” after a check-in to see how different days compare.</p>')+'</article>'
}
const money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD'})
function costForm(y){
show('Estimate · '+y,'<h2>Money saved</h2><p>Enter what you used to spend on alcohol per day, averaged over all days. We multiply this by your logged alcohol-free days. This is a rough estimate. Leave blank to remove.</p><form onsubmit="event.preventDefault();costSave('+y+')"><label>Daily average in dollars<input type="number" min="0" max="10000" inputmode="decimal" step=".01" id="cost" value="'+(data.cost?.[y]||'')+'"></label><button class="primary">Save</button></form>')
}
function costSave(y){(data.cost??={})[y]=Number($('#cost').value);commit()}

function editUrges(k){
show(pretty(k),'<h2>Urges that passed</h2><form id="correction"><label>How many passed without a drink?<input id="urges" type="number" required min="0" max="999" value="'+(data.days[k]?.passed||0)+'"></label><button class="primary">Save</button></form>')
$('#correction').onsubmit=e=>{e.preventDefault();data.days[k].passed=Number($('#urges').value);commit()}
}
