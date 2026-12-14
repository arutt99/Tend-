const feelings=['Stress','Boredom','Celebration','Loneliness','Social pressure','Habit','Exhaustion','Contentment']
const letters=['A stressful day','When I’m bored','Everyone else is drinking','I’ve earned a drink','Just one','A note for any evening']
const questions={
morning:['How do I want to show up for myself and the people I care about today?'],
evening:['What am I grateful for tonight?'],
again:['What was I looking for in that drink?','Did it give me what I was looking for?','What might I try differently next time?'],
weekly:['What surprised me this week?','When was I most tempted?','What helped me through it?','When was I particularly present with my family?','What would I like to bring into next week?']}
const titles={morning:'Morning intention',evening:'Evening gratitude',again:'Beginning Again',weekly:'Sunday reflection'}
function shift(k,num){let d=date(k);d.setDate(d.getDate()+num);return key(d)}
function sunday(){return shift(today,-date(today).getDay())}
function entry(k,type){
if(!editable(k)||locked)return
const vals=data.days[k]?.[type]||[]
show(pretty(k)+' · '+k.slice(0,4),'<h2>'+titles[type]+'</h2>'+
(type==='again'?'<p>This day belongs to your practice, too. Take a breath. There is something to learn here.</p>':'')+
(type==='morning'?'<blockquote>'+readings[indexDay()%53][1]+'</blockquote>'+btn(icon('bell')+' Ring the bell','ring()','link'):'')+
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
const action=type=>btn((d[type]?'Edit ':'')+titles[type],"entry('"+k+"','"+type+"')",'link')
return (d.passed?btn('Urges passed · '+Number(d.passed),"editUrges('"+k+"')",'link'):'')+(d.drink===1?action('again'):'')+(d.drink!=null||d.tags?.length?btn(icon('leaf')+(d.tags?.length?d.tags.map(i=>feelings[i]).join(' · '):'What was present?'),"tagDay('"+k+"')",'link'):'')+
(k===today&&page===0?'':action('morning')+action('evening')+(date(k).getDay()===0?action('weekly'):''))+
(d.again&&d.drink!==1?action('again'):'')
}
function tagDay(k){
let d=data.days[k]||{}
show(pretty(k),'<h2>What was present?</h2><p>Choose as many as feel right.</p><div class="chips">'+feelings.map((f,i)=>'<label><input type="checkbox" value="'+i+'" '+(d.tags?.includes(i)?'checked':'')+'><span>'+f+'</span></label>').join('')+'</div>'+btn('Save',"saveTags('"+k+"')",'primary'))
}
function saveTags(k){
(data.days[k]??={}).tags=Array.from(modal.querySelectorAll('input:checked'),el=>+el.value);commit()
}
function rituals(){
let early=new Date().getHours()<15
return '<article><small>'+icon('Today')+'Daily rituals</small>'+[early?'morning':'evening',early?'evening':'morning'].map(t=>row(titles[t]+(data.days[today]?.[t]?' · Saved':''),"entry('"+today+"','"+t+"')")).join('')+
row(sunday()===today?'Sunday reflection · Today':'Sunday reflection · '+sunday().slice(5),"entry('"+sunday()+"','weekly')")+row('Past reflections','archive()')+'</article>'
}
function archive(){
show('Journal','<h2>Past reflections</h2>'+ (Object.keys(data.days).filter(editable).sort().reverse().map(k=>Object.keys(titles).filter(t=>data.days[k][t]).map(t=>row(k+' · '+titles[t],"entry('"+k+"','"+t+"')")).join('')).join('')||'<p>Your saved reflections will appear here.</p>'))
}
function letterList(readOnly=false){
return letters.map((title,i)=>readOnly&&!data.letters?.[i]?'':row(title+(readOnly||!data.letters?.[i]?'':' · Saved'),'letter('+i+','+readOnly+')')).join('')
}
function letter(i,readOnly){
const value=esc(data.letters?.[i]||'')
if(readOnly){immerse('From my morning self','<h2>'+letters[i]+'</h2><blockquote class="preserve">'+value+'</blockquote>'+btn('Return to the lake','pause()','outline'));return}
show('Letters from my morning self','<h2>'+letters[i]+'</h2><label>What would you like to hear in this moment?<textarea rows="8" maxlength="5000" id="letter" placeholder="Tomorrow morning, I want to wake up and…">'+value+'</textarea></label>'+btn('Save letter','storeLetter('+i+')','primary'))
}
function storeLetter(i){
(data.letters??={})[i]=$('#letter').value.trim();commit()
}
function letterCard(){
return '<article><small>'+icon('edit')+'Letters from my morning self</small><p>Write to yourself on a clear morning. The letters you save will be waiting when you tap “I’m having a craving.”</p>'+letterList()+'</article>'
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
return '<article><small>Looking back · '+y+'</small><h3>'+(keys.length?Math.round(100*n/keys.length)+'% of logged days alcohol-free':'Your first check-in starts the picture')+'</h3><p>'+weekends+' full alcohol-free weekends · '+passed+' urges marked as passed without a drink</p><p class="sub">Weekends count when both Saturday and Sunday are logged alcohol-free in this year.</p>'+
(rate?'<h3>'+money(n*rate)+' estimated savings</h3>':'')+btn(rate?'Edit '+money(rate)+' daily estimate':'Add a savings estimate','costForm('+y+')','link')+
'<hr><small>Alcohol-free days by month</small><p class="sub">Only recorded days count.</p>'+monthly+
'<hr><small>Patterns</small>'+(frequent?'<p>You recorded drinking on '+frequent.drink+' of '+frequent.count+' logged '+frequent.name+'s.</p>':'')+(insights||'<p>Choose “What was present?” after a check-in to see how different days compare.</p>')+'</article>'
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
