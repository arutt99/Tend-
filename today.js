// Today and the date editor share the same day, even when entered from Habits.
function morningLine(k){return data.days[k]?.morning?.[0]||''}
function intention(k){
 const words=morningLine(k)
 if(!words&&k===today&&new Date().getHours()>=15)return ''
 return btn(icon('Today')+`<span>${words?`<span class="sub">Morning intention</span><span class="excerpt">${esc(words)}</span>`:'Set a morning intention'}</span>`+icon(words?'edit':'arrow'),`entry('${k}','morning')`,'intention')
}
function weekStrip(){
 return `<div class="week" aria-label="Last seven days">${Array.from({length:7},(_,i)=>{
  const k=shift(today,i-6),v=data.days[k]?.drink
  if(k<'2027'&&today>='2027')return '<button disabled aria-label="Before start of calendar">–</button>'
  const label=pretty(k)+' · '+(['No alcohol','I drank'][v]||'No check-in')
  return `<button aria-label="${label}" onclick="editDay('${k}')" ${k===today?'aria-current="date"':''}><span>${'SMTWTFS'[date(k).getDay()]}</span><b class="${['yes','no'][v]||''}">${date(k).getDate()}</b></button>`
 }).join('')}</div>`
}
function choices(k){
 return `<div class="choices">${[0,1].map(i=>`<button aria-pressed="${data.days[k]?.drink===i}" onclick="mark('${k}',${i})" class="choice ${data.days[k]?.drink===i?'chosen':''}">${icon(i?'drop':'leaf')}${i?'I drank':'No alcohol'}</button>`).join('')}</div>`
}
function check(k){
 const d=data.days[k]||{},logged=d.drink!=null
 return `<div class="row"><small>Alcohol check-in</small>${logged?btn('Undo check-in',`mark('${k}',null)`,'link sub'):''}</div><h3>${k===today?'How was today?':'How was this day?'}</h3>
 ${choices(k)}<div class="detailActions">${btn(icon('edit')+(d.note?'Read or edit note':'Add a note'),`note('${k}')`,'link')}${dailyExtras(k)}</div>${dayConnections(k)}`
}
function dayConnections(k){
 const d=data.days[k]||{},extra=[]
 if(data.sitting?.[k])extra.push(durationText(data.sitting[k])+' of quiet sitting')
 for(const [i,words] of Object.entries(d.responses||{})){
  if(words&&readings[i])extra.push(row('On “'+readings[i][0]+'”',`respond(${Number(i)},'${k}')`))
 }
 if(['movement','food','weight'].some(shown))extra.push(row('Habits'+(habitLine(k)?' · '+habitLine(k):''),`openHabits('${k}')`))
 return extra.length?'<div class="connections">'+extra.join('')+'</div>':''
}
function mark(k,v){
 if(!editable(k)||locked||![null,0,1].includes(v))return
 const d=data.days[k]??={}
 if(v==null){delete d.drink;if(!Object.keys(d).length)delete data.days[k]}
 else d.drink=v
 save();render()
 if(modal.open)editDay(k)
}
function dayCard(simple){
 const k=today,d=data.days[k]||{},logged=d.drink!=null
 let body=logged?`<h2 class="outcome">${icon(d.drink?'drop':'leaf')}${d.drink?'I drank today':'No alcohol today'}</h2>`:choices(k)
 const header=`<div class="row"><small>Daily check-in</small>${logged?btn(icon('edit')+' Edit',`editDay('${k}')`,'link'):simple?'':btn(icon('Year')+' Past day','pastDay()','link')}</div>`
 if(simple)return `<article class="checkCard">${header}${body}${logged?btn('Undo check-in',`mark('${k}',null)`,'link'):''}${btn(icon('bell')+' Sit for a minute','sit(60)','intention')}</article>`
 if(logged)body+=`<div class="row follow">${btn(icon('edit')+(d.note?'Read your note':d.drink?'What led up to it?':'What helped today?'),`note('${k}')`,'link')}${btn(d.tags?.length?amount(d.tags.length,'tag'):'+ Feelings',`tagDay('${k}')`,'link')}</div>`
 return `<article class="checkCard">${header}${body}${weekStrip()}${intention(k)}</article>`
}
function home(){
 const hour=new Date().getHours(),time=hour<5?'evening':hour<12?'morning':hour<18?'afternoon':'evening'
 const n=clearDays(year).length,simple=data.simple
 const gardenLink=btn(icon('leaf')+' My garden'+(n?' · '+amount(n,'day'):'')+icon('chevron'),'garden(year)','gardenBtn')
 const invite=simple?'':invitations()
 const welcome=greeting()
 return `<section class="hero"><small>${pretty(today)}</small><h1>Good ${time}.</h1>${simple?'':gardenLink}</section>
 <div class="daily">
  <div class="dayColumn">${welcome}${dayCard(simple)}
   <article><small>Quiet puzzle game</small>${row('Play Still Life','stillLife()')}</article>
   ${invite?`<aside class="invites">${invite}</aside>`:''}
   ${simple?simpleToggle():''}
  </div>
  ${simple?'':reading(indexDay())}
  ${simple?'':rituals()}
  ${simple?'':memoryCard()}
 </div>`
}
function memoryCard(){
 const last=recentNote()
 if(last){
  const [k,d]=last
  return `<article class="memory"><small>${icon('book')}From your journal</small><p class="excerpt">${esc(d.note)}</p>${row(pretty(k),`note('${k}')`)}</article>`
 }
 if(hasWhy())return `<article class="memory"><small>${icon('My why')}My reason</small><p class="excerpt">${esc(data.why)}</p>${row('My words and plan','go(4)')}</article>`
 return `<article class="memory"><small>${icon('My why')}My reason</small><h3>What would you like to have more time for?</h3>${row('Write your reason','go(4);editWhy()')}</article>`
}
function recentNote(){
 // Only resurface notes the writer explicitly chose to keep close.
 return Object.entries(data.days).filter(([k,d])=>editable(k)&&k.slice(0,4)===String(year)&&d.keep&&d.note).sort(([a],[b])=>b.localeCompare(a))[0]
}
function note(k){
 const d=data.days[k]||{}
 const q=d.drink===1?'What was happening before you had a drink?':d.drink===0?'What helped you go without alcohol?':'What do you want to remember?'
 show(pretty(k)+', '+k.slice(0,4),`<h2>A note for the day</h2>${morningLine(k)?'<p class="sub">Morning intention</p><blockquote class="preserve">'+esc(morningLine(k))+'</blockquote>':''}
 <label>${q}<textarea id="note" maxlength="3000" rows="5">${esc(d.note||'')}</textarea></label>
 <label class="toggle"><input type="checkbox" id="keep" ${d.keep?'checked':''}>Keep this note close</label>
 <p class="sub">When you select this, the latest note you’ve kept this year appears on Today and in Craving help.</p>`+btn('Save note',`saveNote('${k}')`,'primary'))
}
function saveNote(k){
 if(!editable(k)||locked)return
 const words=$('#note').value.trim(),d=data.days[k]??={}
 if(words)d.note=words
 else delete d.note
 if(words&&$('#keep').checked)d.keep=true
 else delete d.keep
 commit()
}
function hasWhy(){return data.why&&data.why!=='I want to be present for the people and moments that matter.'}
function hasPlan(){return data.plan&&data.plan!=='I’ll step away, pour a glass of water and reach out to someone I trust.'}
function why(){
 const words=hasWhy()?`<blockquote class="preserve">${esc(data.why)}</blockquote>`:'<h3>What do you want to be free to do?</h3>'
 const plan=hasPlan()?`<hr><small>When I want a drink</small><p class="preserve">${esc(data.plan)}</p>`:'<p>Choose a first step for the moment you want a drink.</p>'
 return `<section class="page stack"><h1>My why</h1><article class="memory"><small>${icon('My why')}My reason</small>${words}${plan}${btn(icon('edit')+(hasWhy()||hasPlan()?'Edit my words':'Write my reason'),'editWhy()','outline')}</article>
 ${letterCard()}${postBox()}<details class="panel"><summary>Changing a family pattern</summary>${[1,19,29,41,49].map(i=>row(readings[i][0],'read('+i+')')).join('')}</details></section>`
}
function editWhy(){
 show('My why',`<h2>In my own words</h2><label>What do I want to remember?<textarea maxlength="320" id="why" placeholder="I want my Saturday mornings back.">${esc(hasWhy()?data.why:'')}</textarea></label><label>When I want a drink, what will I do first?<textarea id="plan" maxlength="500" placeholder="I’ll walk around the block before I decide.">${esc(hasPlan()?data.plan:'')}</textarea></label>${btn('Save my words','saveWhy()','primary')}<p class="sub">Your reason appears on Today unless you’ve chosen to keep a note close. Both appear in Craving help.</p>`)
}
function saveWhy(){
 data.why=$('#why').value.trim()
 data.plan=$('#plan').value.trim()
 commit()
}
