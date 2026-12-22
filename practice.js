let shelf='Read'
function indexDay(k=today){
 return Math.round((Date.UTC(+k.slice(0,4),+k.slice(5,7)-1,+k.slice(8))-Date.UTC(+k.slice(0,4),0,1))/86400000)
}
function book(i){
 const saved=data.pins?.includes(i)
 return btn(icon('book',saved),`bookmark(${i})`,'book',saved?'Remove bookmark':'Bookmark reading')
}
function bookmark(i){
 if(locked)return
 const pins=data.pins??=[],at=pins.indexOf(i)
 if(at<0)pins.push(i)
 else pins.splice(at,1)
 save();render()
 if(modal.open)read(i)
}
function reading(n){
 const i=n%readings.length,[title,text]=readings[i]
 return `<article class="reading"><div class="row"><small>${icon('wave')}Daily reading</small>${book(i)}</div>
 <h2>${title}</h2><p>${text}</p>${btn((data.days[today]?.responses?.[i]?'Read your response':'Reflect on this')+icon('arrow'),'read('+i+')','link')}</article>`
}
function earlierResponse(i,k){
 const last=Object.keys(data.days).filter(day=>day<k&&(day<'2027')===(k<'2027')&&data.days[day]?.responses?.[i]).sort().pop()
 if(!last)return ''
 const label=date(last).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
 return `<details class="previous"><summary>What you wrote on ${label}</summary><p class="preserve">${esc(data.days[last].responses[i])}</p></details>`
}
function read(i){
 const [title,text,q]=readings[i]
 show('Reading',`<div class="row"><h2>${title}</h2>${book(i)}</div><blockquote>${text}</blockquote>
 ${earlierResponse(i,today)}
 <div class="prompt"><small>A question for today</small><p>${q}</p>
 ${btn(icon('edit')+(data.days[today]?.responses?.[i]?'Edit your response':'Write a response'),`respond(${i},'${today}')`,'link')}</div>
 ${btn(icon('bell')+' Sit with this for a minute',`sit(60,'silent',()=>{finishSession();read(${i})})`,'outline')}
 ${i===12?btn(icon('bell')+' Ring the bell','ring()','link'):''}
 ${row('Next reading',`read(${(i+1)%readings.length})`)}`)
}
function respond(i,k){
 if(!editable(k)||!readings[i])return
 const [title,text,q]=readings[i]
 show(pretty(k)+', '+k.slice(0,4),`<h2>${title}</h2><p>${text}</p>${earlierResponse(i,k)}<label>${q}<textarea id="response" maxlength="3000" rows="5">${esc(data.days[k]?.responses?.[i]||'')}</textarea></label>`+btn('Save to journal',`saveResponse(${i},'${k}')`,'primary'))
}
function saveResponse(i,k){
 if(!editable(k)||locked||!readings[i])return
 const words=$('#response').value.trim()
 if(words)((data.days[k]??={}).responses??={})[i]=words
 else if(data.days[k]?.responses)delete data.days[k].responses[i]
 commit()
}
function legacyPage(n){
 const [title,text]=legacyReadings[n%legacyReadings.length],[practice,body]=legacyPractices[n%legacyPractices.length]
 show('Saved reading',`<h2>${title}</h2><blockquote>${text}</blockquote><hr><small>${practice}</small><p>${body}</p>`+btn('Remove bookmark',`removeLegacy(${n})`,'link'))
}
function removeLegacy(n){
 if(!confirm('Remove this original passage? It will no longer be available in Saved.'))return
 data.saved=data.saved.filter(x=>x!==n);commit()
}
function switchShelf(s){shelf=s;render();scrollTo(0,0)}
function segments(labels,selected,action){
 return '<div class="segments">'+labels.map(label=>`<button aria-pressed="${label===selected}" onclick="${action}('${label}')">${label}</button>`).join('')+'</div>'
}
function practicePage(){
 let contents=''
 if(shelf==='Saved'){
  const saved=(data.pins||[]).filter(i=>readings[i]).map(i=>row(readings[i][0],`read(${i})`)).join('')
  const old=data.saved.map(n=>row(legacyReadings[n%legacyReadings.length][0]+' · '+legacyPractices[n%legacyPractices.length][0],`legacyPage(${n})`)).join('')
  contents=`<article><small>Bookmarks</small>${saved||old?'':'<p>Use the bookmark beside a reading to keep it here.</p>'}${saved}${old?'<h3>Earlier edition</h3>'+old:''}</article>`
 }else if(shelf==='Play'){
  contents=`<button class="place" onclick="stillLife()"><img src="tea-house.webp" alt="" width="780" height="780"><span><span class="placeTitle">Still Life</span><span class="sub">Five quiet places, with small puzzles to solve in each.</span><span class="placeGo">Visit ${icon('arrow')}</span></span></button>`
 }else if(shelf==='Sit'){
  contents=`<article><small>${icon('bell')}Quiet sitting</small><h3>How long do you have?</h3>${[1,5,10,20].map(n=>row(amount(n,'minute'),`sit(${n*60})`)).join('')}<p class="sub">Completed time appears in your journal. Keep Tend open to hear the closing bell.</p>${btn(icon('bell')+' Ring the bell','ring()','link')}</article>
   <article><small>Guided practices</small>${row('RAIN · Four steps','rain(0)')+row('Ride the urge · 90 seconds','sit(90)')+row('Seven days of returning','retreatMenu()')}</article>${seasonalCard()}`
 }else{
  contents=reading(indexDay())+shelves()+
   `<details class="panel"><summary>All ${readings.length} Tend readings</summary>${readings.map(([t],i)=>row(t,'read('+i+')')).join('')}</details>
   <details class="panel"><summary>From the Dhammapada</summary>${verses.map(([v,n])=>'<blockquote>“'+v+'”</blockquote><p class="sub">F. Max Müller · verse '+n+'</p>').join('')}${link('Read the public-domain translation','https://www.gutenberg.org/files/2017/2017-h/2017-h.htm')}</details>`
 }
 return `<section class="page stack"><h1>Practice</h1>${segments(['Read','Sit','Play','Saved'],shelf,'switchShelf')}${contents}</section>`
}
