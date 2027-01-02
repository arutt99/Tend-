// Today shows one day: check in, log habits, then a single suggestion.
function morningLine(k){return data.days[k]?.morning?.[0]||''}
function intention(k){
 const words=morningLine(k)
 return words?btn(icon('Today')+`<span><span class="sub">Morning intention</span><span class="excerpt">${esc(words)}</span></span>`+icon('edit'),`entry('${k}','morning')`,'intention'):''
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
 ${choices(k)}<div class="detailActions">${btn(icon('edit')+(d.note?'Read or edit note':'Add a note'),`note('${k}')`,'link')}${dailyExtras(k)}</div>${thoughtRows(k)}${row(icon('edit')+'Write a journal entry',`writeThought('${k}')`)}${habitRows(k,true)}${dayConnections(k)}`
}
function dayConnections(k){
 const d=data.days[k]||{},extra=[]
 if(data.sitting?.[k])extra.push(durationText(data.sitting[k])+' of quiet sitting')
 for(const [i,words] of Object.entries(d.responses||{})){
  if(words&&reflection(i))extra.push(row('On “'+reflection(i)[0]+'”',`respond(${idText(i)},'${k}')`))
 }
 extra.push(...steadyLines(k))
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
 const header=`<div class="row"><small>Daily check-in</small>${logged?btn(icon('edit')+' Edit',`editDay('${k}')`,'link'):''}</div>`
 if(simple)return `<article class="checkCard">${header}${body}${logged?btn('Undo check-in',`mark('${k}',null)`,'link'):''}${btn(icon('bell')+' Sit for a minute','sit(60)','intention')}</article>`
 if(logged)body+=`<div class="row follow">${btn(icon('edit')+(d.note?'Read your note':d.drink?'What led up to it?':'What helped today?'),`note('${k}')`,'link')}${btn(d.tags?.length?amount(d.tags.length,'tag'):'+ Feelings',`tagDay('${k}')`,'link')}</div>`
 return `<article class="checkCard">${header}${body}${weekStrip()}${intention(k)}</article>`
}
function home(){
 const hour=new Date().getHours(),time=hour<5?'evening':hour<12?'morning':hour<18?'afternoon':'evening'
 const n=clearDays(year).length,simple=data.simple
 const habits=simple?'':habitRows(today)
 const gardenLink=n&&!simple?btn(icon('leaf')+' '+amount(n,'alcohol-free day')+icon('chevron'),'go(2)','gardenBtn'):''
 return `<section class="hero"><small>${pretty(today)}</small><h1>Good ${time}.</h1>${gardenLink}</section>
 <div class="daily">
  <div class="dayColumn">${greeting()}${dayCard(simple)}${simple?'':journalDoor()}${calmDoor()}</div>
  ${simple?'':`<div class="dayColumn">${habits?`<article class="habitCard"><small>Habits</small>${habits}</article>`:''}${suggestion()}</div>${keepsake()}`}
 </div>`
}
// One thing at a time. "Not now" moves to the next idea for the rest of the day.
function ideas(){
 const d=data.days[today]||{},hour=new Date().getHours(),m=monthOf(today),day=+today.slice(8),list=[]
 const due=(data.post||[]).findIndex(l=>l.due<=today&&!l.opened)
 const review=monthOf(shift(today,1))!==m?m:day<=7?offsetMonth(m,-1):null
 const add=(id,name,title,text,label,action)=>list.push({id,name,title,text,label,action})
 if(due>=0)add('letter','envelope','A letter from your past self','You asked to open this today.','Open letter',`openPost(${due})`)
 if(d.drink===1&&!d.again)add('again','edit','Looking back on a drink','Three short questions, whenever you feel ready.','Take a look',`entry('${today}','again')`)
 if(hour>=5&&hour<12&&!morningLine(today))add('morning','Today','Set a morning intention',questions.morning[0],'Write intention',`entry('${today}','morning')`)
 if(hour>=12&&sunday()===today&&!d.weekly)add('weekly','Journal','Sunday reflection','Look back over the week before the next one starts.','Reflect',`entry('${today}','weekly')`)
 if(hour>=17&&!d.evening)add('evening','leaf','Evening gratitude',questions.evening[0],'Write it down',`entry('${today}','evening')`)
 if(review&&!data.reviews?.[review]&&hasMonth(review)&&!(review<'2027'&&today>='2027'))add('review','Journal','Look back on '+monthTitle(review),'See how the month went and keep what helped.','Review month',`lookBack('${review}')`)
 if(m.endsWith('-01')&&!data.post?.some(l=>l.sent.startsWith(year+'-')))add('may','envelope','Write to your May self','Leave yourself a few words for when the year is no longer new.','Write letter','composePost()')
 if((m.endsWith('-05')||m.endsWith('-04')&&day>=24)&&!springDays.every((_,i)=>data.spring?.[year]?.[i]))add('spring','lotus','Seven days of returning','A spring retreat, about five minutes a day.','See the days','retreatMenu()')
 if(!hasWhy())add('why','My why','What would you like to have more time for?','Your reason will be here, and in Steady me, when you need it.','Write your reason','editWhy()')
 return list
}
function suggestion(){
 const later=data.later?.day===today?data.later.ids:[]
 const idea=ideas().find(x=>!later.includes(x.id))
 if(!idea)return reading(indexDay())
 return `<article class="idea"><small>${icon(idea.name)}For now</small><h2>${idea.title}</h2><p>${idea.text}</p><div class="row">${btn(idea.label,idea.action,'outline')}${btn('Not now',`notNow('${idea.id}')`,'link sub')}</div></article>`
}
function notNow(id){
 if(locked)return
 if(data.later?.day!==today)data.later={day:today,ids:[]}
 data.later.ids.push(id);save();render()
}
function keepsake(){
 const last=recentNote()
 if(last)return `<button class="keepsake" onclick="note('${last[0]}')"><span class="sub">A note I kept</span><span class="excerpt">${esc(last[1].note)}</span></button>`
 if(hasWhy())return `<button class="keepsake" onclick="editWhy()"><span class="sub">My reason</span><span class="excerpt">${esc(data.why)}</span></button>`
 return ''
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
 <p class="sub">When you select this, the latest note you’ve kept this year appears on Today and in Steady me.</p>`+btn('Save note',`saveNote('${k}')`,'primary'))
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
function whyPanel(){
 const words=hasWhy()?`<blockquote class="preserve">${esc(data.why)}</blockquote>`:'<h3>What do you want to be free to do?</h3>'
 const plan=hasPlan()?`<hr><small>When I want a drink</small><p class="preserve">${esc(data.plan)}</p>`:'<p>Choose a first step for the moment you want a drink.</p>'
 return `<article class="memory"><small>${icon('My why')}My reason</small>${words}${plan}${btn(icon('edit')+(hasWhy()||hasPlan()?'Edit my words':'Write my reason'),'editWhy()','outline')}</article>`
}
function editWhy(){
 show('My why',`<h2>In my own words</h2><label>What do I want to remember?<textarea maxlength="320" id="why" placeholder="I want my Saturday mornings back.">${esc(hasWhy()?data.why:'')}</textarea></label><label>When I want a drink, what will I do first?<textarea id="plan" maxlength="500" placeholder="I’ll walk around the block before I decide.">${esc(hasPlan()?data.plan:'')}</textarea></label>${btn('Save my words','saveWhy()','primary')}<p class="sub">Your reason appears on Today unless you’ve chosen to keep a note close. Both appear in Steady me.</p>`)
}
function saveWhy(){
 data.why=$('#why').value.trim()
 data.plan=$('#plan').value.trim()
 commit()
}
