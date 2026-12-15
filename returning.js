const seasons=[
 ['Beginning','What am I choosing?','Notice the moment before a familiar choice.','Place a glass of water where you usually set a drink. Pause there for one breath.','Let the first sound of the morning remind you of one thing you want to be awake for.','Write one sentence you want to carry into the next season.'],
 ['Tending','What is worth continuing?','The same small act can mean something different in April.','Recall one ordinary evening that was easier because of a choice you made earlier.','Pick one difficult part of your evening. Give it five quiet minutes before deciding what comes next.','Ask someone you love what they enjoyed this week. Listen all the way to the end.'],
 ['Deepening','What is changing in me?','Some changes are easiest to see in company.','Notice how you greet the people you live with. Try putting everything down first.','During a familiar walk, pause in the shade. Feel your feet, then listen for a distant sound.','What can you do more easily now? Name a small example from this week.'],
 ['Reflecting','What have I learned?','An ordinary day can tell you a great deal.','Think of a hard day you came back from. What made the return possible?','Remember a person who helped you. If you like, tell them exactly what they did.','Picture a morning next year. Choose one thing from this year to bring with you.']
]
const seasonIndex=()=>Math.floor(date(today).getMonth()/3)
const currentSeason=()=>seasons[seasonIndex()]
function seasonalCard(){
 const [name,q,text]=currentSeason()
 return `<article class="season"><small>${icon('leaf')}${name} · ${year}</small><h3>${q}</h3><p>${text}</p><p>${currentSeason()[3+date(today).getMonth()%3]}</p>${row('Seven days of returning','retreatMenu()')}${row('Looking Back · Monthly journal','journalMonths()')}</article>`
}
function visit(){
 if(locked||data.lastVisit===today)return
 if(data.lastVisit&&data.lastVisit<=shift(today,-14))data.welcome=today
 data.lastVisit=today;save()
}
function greeting(){
 return data.welcome===today?'<div class="welcome"><h3>Welcome back.</h3><p>There is nothing to catch up on. We can begin with today.</p>'+btn('Begin','delete data.welcome;commit()','link')+'</div>':''
}
function simpleToggle(){
 return row(data.simple?'Return to full Today':'Just Today · Simplify Today','data.simple=!data.simple;commit()')
}
function simpleHome(){
 return `<section class="hero"><small>${pretty(today)}</small><h1>Just for today.</h1><p>${esc(data.why)}</p><div class="heroBtns">${btn(icon('lotus')+' I’m having a craving','pause()','primary')}</div></section><div class="grid"><article>${greeting()}${check(today,true)}</article><article><small>${currentSeason()[0]}</small><blockquote>${currentSeason()[1]}</blockquote>${btn(icon('bell')+' Sit for a minute','sit(60)','outline')}${simpleToggle()}</article></div>`
}
function invitations(){
 const m=monthOf(today),prev=offsetMonth(m,-1),day=+today.slice(8)
 const due=(data.post||[]).findIndex(l=>l.due<=today&&!l.opened)
 let link=''
 if(due>=0)link=btn(icon('envelope')+' A letter from your past self','openPost('+due+')','rowbtn envelope')
 else if(m.endsWith('-01')&&!data.post?.some(l=>l.sent.startsWith(year+'-')))link=row('Write to your May self','composePost()')
 else if((m.endsWith('-05')||m.endsWith('-04')&&day>=24)&&!springDays.every((_,i)=>data.spring?.[year]?.[i]))link=row('Spring retreat · Seven days of returning','retreatMenu()')
 const review=monthOf(shift(today,1))!==m?m:day<=7?prev:null
 if(review&&!data.reviews?.[review]&&hasMonth(review))link+=row('Looking Back · '+monthTitle(review),"lookBack('"+review+"')")
 return link
}
function postBox(){
 return '<article><small>'+icon('envelope')+' Future letters</small><h3>A letter to yourself</h3>'+btn('Write a letter','composePost()','outline')+(data.post||[]).map((l,i)=>l.due<=today?row((l.opened?'Read again':'Open letter')+' · '+l.due,'openPost('+i+')'):'<p>Sealed until '+esc(l.due)+'</p>').join('')+'</article>'
}
function composePost(){
 const may=(today<year+'-05-01'?year:year+1)+'-05-01'
 show('Future letters',`<h2>What will you want to remember?</h2><p>Think of an ordinary evening in May. What would you like to tell yourself when the excitement of starting has worn off?</p><form onsubmit="event.preventDefault();sealPost(this)"><label>Dear future me<textarea required maxlength="6000" name="words"></textarea></label><label>Open on<input type="date" name="due" required min="${shift(today,1)}" value="${may}"></label><p class="sub">Sealed letters appear in My why and on full Today when due. Open Tend in this browser to receive yours.</p><button class="primary">Seal letter</button></form>`)
}
function sealPost(f){
 const words=f.words.value.trim(),due=f.due.value
 if(!words||due<=today||key(date(due))!==due)return alert('Add a message and a future date.')
 ;(data.post??=[]).push({sent:today,due,words});commit()
}
function openPost(i){
 const l=data.post[i];if(l.due>today)return
 l.opened=true;save();render()
 show('Written '+esc(l.sent),'<h2>Dear future me,</h2><p class="paperletter">'+esc(l.words)+'</p>'+btn('Close letter','modal.close()','outline'))
}
function hasMonth(m){
 return [data.days,data.care,data.reviews,data.sitting].some(obj=>Object.keys(obj||{}).some(k=>monthOf(k)===m))
}
function journalMonths(){
 const months=[...new Set([monthOf(today),...([data.days,data.care,data.reviews,data.sitting].flatMap(o=>Object.keys(o||{}).map(monthOf)))])].filter(m=>editable(m+'-01')).sort().reverse()
 show('Looking Back','<h2>Monthly journal</h2>'+months.map(m=>row(monthTitle(m)+(data.reviews?.[m]?' · Saved':''),"lookBack('"+m+"')")).join(''))
}
const reviewPrompts=['What felt easier this month?','What would you like to carry forward?','What might you be ready to release?']
function lookBack(m){
 if(!editable(m+'-01'))return
 const s=careStats(m),drinks=Object.entries(data.days).filter(([k,d])=>monthOf(k)===m&&d.drink!=null)
 const time=Object.entries(data.sitting||{}).reduce((sum,[k,v])=>sum+(monthOf(k)===m?v:0),0)
 const prev=m==='2027-01'?null:careStats(offsetMonth(m,-1)).avg
 const lines=[drinks.length?amount(drinks.filter(([,d])=>d.drink===0).length,'alcohol-free day')+' across '+amount(drinks.length,'check-in')+'.':'No alcohol check-ins recorded.',
 shown('movement')&&s.count&&amount(s.active,'active day')+' · '+amount(s.count,'exercise session')+'.',
 shown('food')&&(s.free+s.meat)&&amount(s.free,'meat-free day')+' out of '+(s.free+s.meat)+' recorded.',
 time&&rounded(time/60)+' minutes of completed quiet sitting.',
 shown('weight')&&data.preferences?.average&&s.avg!=null&&rounded(s.avg)+' lb average'+(prev!=null?' · '+rounded(prev)+' lb last month':'')+'.']
 show('Looking Back'+(m<'2027'?' · Practice':''),`<h2>${monthTitle(m)}</h2><div class="season">${lines.filter(Boolean).map(l=>'<p>'+l+'</p>').join('')}</div><form onsubmit="event.preventDefault();saveReview('${m}',this)">${reviewPrompts.map((q,i)=>'<label>'+q+'<textarea maxlength="3000">'+esc(data.reviews?.[m]?.[i]||'')+'</textarea></label>').join('')}<button class="primary">Save reflection</button></form>${row('Monthly journal','journalMonths()')}`)
}
function saveReview(m,f){(data.reviews??={})[m]=Array.from(f.querySelectorAll('textarea'),x=>x.value.trim());commit()}
const springDays=[
 ['Remember why','Think of the morning you first wanted something to change. Picture the room and the light.','Which part of your reason still feels alive?'],
 ['Notice a change','Bring to mind a small moment you might once have missed. Stay with the details.','What have you been here for?'],
 ['Meet the hard part','Notice where effort gathers in your body. Let the chair hold a little more of your weight.','When is it hardest to keep going? What would help then?'],
 ['Set something down','On each out-breath, let your hands soften. Imagine setting down one demand you make of yourself.','Which expectation could you release for a week?'],
 ['Come closer','Picture someone you love doing something ordinary. Notice what you appreciate about them.','How could you give them your full attention today?'],
 ['Choose one small act','Imagine the next difficult moment in your day. Rehearse one small, kind choice you could make.','What will you do, and when?'],
 ['Begin again','Listen until one sound fades and another appears. Let this breath be a fresh beginning.','What would you like to remember on an ordinary Wednesday?']
]
function retreatMenu(){
 show('Spring retreat · '+year,'<h2>Seven days of returning</h2><p>Take about five minutes each day. Read slowly, sit for three minutes, then write a few words. Come back whenever you like.</p>'+springDays.map(([t],i)=>row((i+1)+' · '+t+(data.spring?.[year]?.[i]?' ✓':''),'springPage('+i+')')).join('')+Object.keys(data.spring||{}).filter(y=>/^\d{4}$/.test(y)&&+y!==year).map(y=>row('Revisit '+y,'pastSpring('+y+')')).join(''))
}
function pastSpring(y){
 show('Spring retreat · '+y,springDays.map(([t],i)=>data.spring[y][i]?'<h3>'+t+'</h3><p class="paperletter">'+esc(data.spring[y][i].words)+'</p>':'').join(''))
}
function springPage(i,draft){
 const [title,cue,q]=springDays[i],saved=data.spring?.[year]?.[i]
 show('Spring retreat · Day '+(i+1),'<h2>'+title+'</h2><blockquote>'+cue+'</blockquote>'+(i===0?'<p>'+esc(data.why)+'</p>':'')+btn(icon('bell')+' Sit for three minutes','springSit('+i+')','outline')+'<label>'+q+'<textarea id="springWords" maxlength="3000" placeholder="Optional">'+esc(draft??saved?.words??'')+'</textarea></label>'+btn(saved?'Save changes':'Close the day','springFinish('+i+')','primary')+row('All seven days','retreatMenu()'))
}
function springSit(i){
 const draft=$('#springWords').value
 sit(180,'silent',()=>{finishSession();springPage(i,draft)})
 $('#cue').textContent=springDays[i][1]
}
function springFinish(i){
 const days=(data.spring??={})[year]??={}
 days[i]={words:$('#springWords').value.trim(),date:today}
 ring();commit()
}
